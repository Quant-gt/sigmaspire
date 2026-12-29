from __future__ import annotations

import hashlib
import hmac
import logging
import os
import secrets
import time
from typing import Dict, Optional

from fastapi import APIRouter, Cookie, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import text

from packages.db.connection import get_session_factory

logger = logging.getLogger("SigmaSpire.Auth")

router = APIRouter(prefix="/api/v1/auth", tags=["Trader Authentication"])

AUTH_COOKIE_NAME = "sigmaspire_user_session"
_AUTH_SECRET = (
    os.environ.get("SIGMASPIRE_AUTH_SECRET")
    or os.environ.get("CITADEL_HMAC_KEY")
    or "sigmaspire-local-dev-auth-key"
)

# Local fallback store when PostgreSQL is offline during dev/unit tests
_FALLBACK_USERS: Dict[str, Dict[str, str]] = {}


class AuthCredentials(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=6, max_length=128)


class AuthSessionResponse(BaseModel):
    authenticated: bool
    email: str
    mode: str


def _hash_password(password: str, salt_hex: Optional[str] = None) -> tuple[str, str]:
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return digest.hex(), salt.hex()


def _sign_session(email: str, mode: str) -> str:
    exp = int(time.time()) + 604800  # 7 days
    payload = f"{email}|{mode}|{exp}"
    sig = hmac.new(_AUTH_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}|{sig}"


def _verify_session(token: str) -> Optional[tuple[str, str]]:
    try:
        email, mode, exp_str, sig = token.split("|")
        if int(exp_str) < int(time.time()):
            return None
        payload = f"{email}|{mode}|{exp_str}"
        expected = hmac.new(
            _AUTH_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        return email, mode
    except Exception:
        return None


def _set_auth_cookie(response: Response, email: str, mode: str) -> None:
    is_prod = os.environ.get("ENV", "development").lower() == "production"
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=_sign_session(email, mode),
        httponly=True,
        secure=is_prod,
        samesite="lax",
        max_age=604800,
    )


async def _ensure_users_table() -> bool:
    try:
        factory = get_session_factory()
        async with factory() as session:
            await session.execute(
                text(
                    """
                    CREATE TABLE IF NOT EXISTS trader_users (
                        id SERIAL PRIMARY KEY,
                        email VARCHAR(255) UNIQUE NOT NULL,
                        password_hash VARCHAR(128) NOT NULL,
                        salt VARCHAR(64) NOT NULL,
                        mode VARCHAR(32) NOT NULL DEFAULT 'STANDARD',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    )
                    """
                )
            )
            await session.commit()
        return True
    except Exception as exc:
        logger.debug("PostgreSQL unavailable for trader_users, using fallback store: %s", exc)
        return False


@router.post("/register", response_model=AuthSessionResponse)
async def register_trader(payload: AuthCredentials, response: Response) -> AuthSessionResponse:
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid email address.")

    pwd_hash, salt_hex = _hash_password(payload.password)

    if await _ensure_users_table():
        factory = get_session_factory()
        async with factory() as session:
            existing = await session.execute(
                text("SELECT id FROM trader_users WHERE email = :email"),
                {"email": email},
            )
            if existing.scalar_one_or_none() is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Account already exists. Please sign in.",
                )
            await session.execute(
                text(
                    "INSERT INTO trader_users (email, password_hash, salt, mode) VALUES (:email, :password_hash, :salt, 'STANDARD')"
                ),
                {"email": email, "password_hash": pwd_hash, "salt": salt_hex},
            )
            await session.commit()
    else:
        if email in _FALLBACK_USERS:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Account already exists. Please sign in.",
            )
        _FALLBACK_USERS[email] = {"password_hash": pwd_hash, "salt": salt_hex, "mode": "STANDARD"}

    _set_auth_cookie(response, email, "STANDARD")
    return AuthSessionResponse(authenticated=True, email=email, mode="STANDARD")


@router.post("/login", response_model=AuthSessionResponse)
async def login_trader(payload: AuthCredentials, response: Response) -> AuthSessionResponse:
    email = payload.email.strip().lower()
    record: Optional[Dict[str, str]] = None

    if await _ensure_users_table():
        factory = get_session_factory()
        async with factory() as session:
            row = (
                await session.execute(
                    text("SELECT password_hash, salt, mode FROM trader_users WHERE email = :email"),
                    {"email": email},
                )
            ).first()
            if row:
                record = {"password_hash": row[0], "salt": row[1], "mode": row[2]}
    else:
        record = _FALLBACK_USERS.get(email)

    if not record:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    candidate_hash, _ = _hash_password(payload.password, record["salt"])
    if not hmac.compare_digest(candidate_hash, record["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    _set_auth_cookie(response, email, record["mode"])
    return AuthSessionResponse(authenticated=True, email=email, mode=record["mode"])


@router.post("/sandbox", response_model=AuthSessionResponse)
async def start_paper_sandbox(response: Response) -> AuthSessionResponse:
    _set_auth_cookie(response, "sandbox@sigmaspire.com", "PAPER_SANDBOX")
    return AuthSessionResponse(authenticated=True, email="sandbox@sigmaspire.com", mode="PAPER_SANDBOX")


@router.get("/me", response_model=AuthSessionResponse)
async def get_current_trader(
    sigmaspire_user_session: Optional[str] = Cookie(None, alias=AUTH_COOKIE_NAME),
) -> AuthSessionResponse:
    if not sigmaspire_user_session:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated.")
    verified = _verify_session(sigmaspire_user_session)
    if not verified:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired or invalid.")
    email, mode = verified
    return AuthSessionResponse(authenticated=True, email=email, mode=mode)


@router.post("/logout")
async def logout_trader(response: Response) -> Dict[str, bool]:
    response.delete_cookie(key=AUTH_COOKIE_NAME)
    return {"success": True}
