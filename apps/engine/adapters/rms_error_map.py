# apps/engine/adapters/rms_error_map.py
# Normalized Broker RMS Rejection & Execution Error Decoder

from __future__ import annotations
import re
from typing import Dict, Optional
from pydantic import BaseModel


class NormalizedRMSError(BaseModel):
    raw_message: str
    error_code: str
    actionable_remedy: str
    is_terminal_rejection: bool
    should_auto_retry: bool


class BrokerRMSErrorNormalizer:
    """
    Decodes cryptic, non-standardized error strings from Zerodha Kite, DhanHQ,
    Fyers, and Finvasia Shoonya into actionable operational diagnostics.
    """

    PATTERNS: Dict[str, Dict[str, str]] = {
        "MARGIN_SHORTFALL": {
            "regex": r"(insufficient\s+funds|margin\s+required|insufficient\s+margin|shortfall|not\s+enough\s+balance)",
            "remedy": "Deposit funds or roll short position to lower margin requirement.",
            "auto_retry": "false",
        },
        "FREEZE_LIMIT_BREACH": {
            "regex": r"(freeze\s+quantity|exceeds\s+maximum\s+allowable|quantity\s+limit\s+breached|freeze\s+limit)",
            "remedy": "Route order through ExchangeFreezeSlicer to split into sub-freeze tranches.",
            "auto_retry": "true",
        },
        "CIRCUIT_LIMIT_BREACH": {
            "regex": r"(circuit\s+limit|price\s+band|dpr\s+range|out\s+of\s+range|limit\s+price\s+beyond)",
            "remedy": "Order price is outside daily price band. Adjust limit price within current DPR.",
            "auto_retry": "false",
        },
        "NSE_FO_BAN_BREACH": {
            "regex": r"(ban\s+period|mwpl|market\s+wide\s+position\s+limit|security\s+is\s+in\s+ban)",
            "remedy": "Symbol is in NSE F&O ban. New positions blocked; square-off/exit allowed.",
            "auto_retry": "false",
        },
        "RATE_LIMIT_EXCEEDED": {
            "regex": r"(too\s+many\s+requests|rate\s+limit|429|exceeded\s+allowed\s+requests)",
            "remedy": "API order throttling active. Throttling through TokenBucketRateLimiter.",
            "auto_retry": "true",
        },
        "SESSION_EXPIRED": {
            "regex": r"(token\s+expired|session\s+invalid|unauthorized|invalid\s+api\s+key|401\s+unauthorized)",
            "remedy": "Broker session token expired. Run 08:35 AM headless TOTP renewal.",
            "auto_retry": "false",
        },
    }

    @classmethod
    def normalize_rejection(cls, raw_error: str) -> NormalizedRMSError:
        msg = str(raw_error).strip()
        msg_lower = msg.lower()

        for code, meta in cls.PATTERNS.items():
            if re.search(meta["regex"], msg_lower):
                return NormalizedRMSError(
                    raw_message=msg,
                    error_code=code,
                    actionable_remedy=meta["remedy"],
                    is_terminal_rejection=(meta["auto_retry"] == "false"),
                    should_auto_retry=(meta["auto_retry"] == "true"),
                )

        return NormalizedRMSError(
            raw_message=msg,
            error_code="GENERIC_BROKER_REJECTION",
            actionable_remedy="Check broker RMS terminal logs for specific exchange code.",
            is_terminal_rejection=True,
            should_auto_retry=False,
        )
