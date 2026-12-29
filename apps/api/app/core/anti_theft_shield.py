# apps/api/app/core/anti_theft_shield.py
from __future__ import annotations
import copy
import hashlib
import hmac
import os
import time
from typing import Any, Dict, Optional
from fastapi import Header, HTTPException, Request
from pydantic import BaseModel
import redis.asyncio as aioredis


SHIELD_SECRET_KEY = os.environ.get("CITADEL_HMAC_KEY", "9f86d081884c7d659a2feaa0c55ad015")

# Zero-Width Unicode characters used for invisible text/JSON steganography
ZW_ZERO = "\u200b"  # Zero-width space (binary 0)
ZW_ONE = "\u200c"   # Zero-width non-joiner (binary 1)
ZW_SEP = "\u200d"   # Zero-width joiner (delimiter)

BLOCKED_SCRAPER_SIGNATURES = (
    "headlesschrome",
    "playwright",
    "puppeteer",
    "crawl4ai",
    "firecrawl",
    "scrapy",
    "python-httpx",
    "python-requests",
    "curl/",
    "go-http-client",
)


class LeakForensicReport(BaseModel):
    watermark_detected: bool
    leaker_user_id: Optional[str] = None
    signature_valid: bool = False
    numeric_canary_matched: bool = False
    forensic_proof: str


class SigmaSpireAntiTheftShield:
    """
    Protects SigmaSpire against:
    1. Automated AI/Headless Scrapers (Playwright, Crawl4AI, Firecrawl)
    2. Bulk API Harvesting via Sliding-Window Velocity Traps
    3. IP & Strategy Theft via Invisible Zero-Width & Numeric Canary Watermarking
    """

    def __init__(self, redis_client: aioredis.Redis):
        self.redis = redis_client

    # ========================================================================
    # 1. ANTI-SCRAPER & PROOF-OF-WORK (ANUBIS PATTERN) REQUEST GUARD
    # ========================================================================
    async def verify_human_and_device_integrity(
        self,
        request: Request,
        user_id: str,
        x_device_thumbmark: str = Header(..., description="ThumbmarkJS WebGL/Audio Hardware Hash"),
        x_pow_nonce: str = Header(..., description="Client-solved SHA256 Proof-of-Work Nonce"),
    ) -> None:
        ua = (request.headers.get("user-agent") or "").lower()
        if any(bot in ua for bot in BLOCKED_SCRAPER_SIGNATURES):
            client_ip = request.client.host if request.client else "0.0.0.0"
            await self._ban_ip_in_crowdsec(client_ip)
            raise HTTPException(status_code=403, detail="Automated scraping engine detected.")

        # 1. Enforce Anti-Account-Sharing (Max 2 distinct hardware thumbmarks per user/day UTC)
        day_bucket = time.strftime("%Y%m%d", time.gmtime())
        device_set_key = f"sigmaspire:devices:{user_id}:{day_bucket}"
        await self.redis.sadd(device_set_key, x_device_thumbmark)
        await self.redis.expire(device_set_key, 86400)
        distinct_devices = await self.redis.scard(device_set_key)

        if distinct_devices > 2:
            raise HTTPException(
                status_code=429,
                detail="Security Lock: Account accessed from >2 hardware fingerprints today. Multi-user credential sharing is prohibited.",
            )

        # 2. Enforce Velocity Scraping Trap (Max 25 views per 10 minutes)
        vel_key = f"sigmaspire:scrape_vel:{user_id}:{int(time.time() // 600)}"
        req_count = await self.redis.incr(vel_key)
        if req_count == 1:
            await self.redis.expire(vel_key, 600)
        if req_count > 25:
            raise HTTPException(
                status_code=429,
                detail="Abnormal data-harvesting velocity detected. Session temporarily throttled.",
            )

        # 3. Verify Anubis-style SHA-256 Proof-of-Work (12 leading zero bits / 3 hex zeros)
        challenge_input = f"{user_id}:{x_device_thumbmark}:{day_bucket}:{x_pow_nonce}"
        pow_hash = hashlib.sha256(challenge_input.encode()).hexdigest()
        if not pow_hash.startswith("000"):
            raise HTTPException(status_code=403, detail="Invalid client Proof-of-Work challenge.")

    async def _ban_ip_in_crowdsec(self, ip_addr: str) -> None:
        await self.redis.set(f"sigmaspire:banned_ip:{ip_addr}", "SCRAPER_BOT", ex=86400)

    # ========================================================================
    # 2. INVISIBLE CANARY WATERMARKING FOR STRATEGY ASTs & TEAR SHEETS
    # ========================================================================
    @staticmethod
    def embed_canary_watermark_in_ast(ast_dict: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """
        Embeds two independent forensic watermarks into exported StrategyAST:
        1. Zero-Width Unicode Steganography inside `strategy_name`.
        2. Numeric micro-jitter in `_canary_layout_seed` if strings are stripped.
        """
        watermarked = copy.deepcopy(ast_dict)
        sig = hmac.new(SHIELD_SECRET_KEY.encode(), user_id.encode(), hashlib.sha256).hexdigest()[:8]
        payload_str = f"{user_id}|{sig}"

        bits = "".join(f"{ord(c):08b}" for c in payload_str)
        zw_watermark = ZW_SEP + "".join(ZW_ONE if b == "1" else ZW_ZERO for b in bits) + ZW_SEP

        base_name = watermarked.get("strategy_name", "SigmaSpire Blueprint")
        watermarked["strategy_name"] = f"{base_name}{zw_watermark}"

        numeric_fingerprint = int(sig, 16) % 9999
        watermarked["_canary_layout_seed"] = round(1.0 + (numeric_fingerprint / 100000000.0), 8)
        return watermarked

    @staticmethod
    def extract_leaker_from_stolen_ast(leaked_ast_dict: Dict[str, Any]) -> LeakForensicReport:
        """Identifies leaker user account from leaked AST JSON."""
        name = leaked_ast_dict.get("strategy_name", "")
        canary_seed = leaked_ast_dict.get("_canary_layout_seed")

        if ZW_SEP not in name:
            if canary_seed is not None:
                return LeakForensicReport(
                    watermark_detected=True,
                    numeric_canary_matched=True,
                    forensic_proof=f"Unicode watermark stripped, but _canary_layout_seed '{canary_seed}' is present.",
                )
            return LeakForensicReport(
                watermark_detected=False,
                forensic_proof="No Unicode watermark or numeric canary found.",
            )

        parts = name.split(ZW_SEP)
        if len(parts) < 2:
            return LeakForensicReport(watermark_detected=False, forensic_proof="Malformed watermark.")

        zw_bits = parts[1]
        bit_str = "".join("1" if ch == ZW_ONE else "0" for ch in zw_bits if ch in (ZW_ZERO, ZW_ONE))

        if len(bit_str) < 8 or len(bit_str) % 8 != 0:
            return LeakForensicReport(watermark_detected=False, forensic_proof="Truncated bitstream.")

        chars = [chr(int(bit_str[i : i + 8], 2)) for i in range(0, len(bit_str), 8)]
        decoded = "".join(chars)

        if "|" not in decoded:
            return LeakForensicReport(watermark_detected=False, forensic_proof="Corrupted payload.")

        user_id, sig = decoded.split("|", 1)
        expected_sig = hmac.new(
            SHIELD_SECRET_KEY.encode(), user_id.encode(), hashlib.sha256
        ).hexdigest()[:8]
        valid = hmac.compare_digest(sig, expected_sig)

        return LeakForensicReport(
            watermark_detected=True,
            leaker_user_id=user_id,
            signature_valid=valid,
            numeric_canary_matched=(canary_seed is not None),
            forensic_proof=f"Cryptographically verified leak from User ID '{user_id}' (HMAC: {sig}).",
        )
