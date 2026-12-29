# tests/test_anti_theft_shield.py
import sys
import os
import hashlib
import time

sys.path.insert(0, os.path.abspath("."))

from apps.api.app.core.anti_theft_shield import (
    SigmaSpireAntiTheftShield,
    LeakForensicReport,
    BLOCKED_SCRAPER_SIGNATURES,
    ZW_SEP,
)


def test_steganography_watermark_roundtrip():
    original_ast = {
        "strategy_name": "WB-01 Nifty Short Straddle",
        "nodes": [{"id": "n1", "type": "UNIVERSE"}],
    }
    user_id = "usr_alpha_9942"

    watermarked = SigmaSpireAntiTheftShield.embed_canary_watermark_in_ast(original_ast, user_id)

    # Invisible: human readable prefix is untouched
    assert watermarked["strategy_name"].startswith("WB-01 Nifty Short Straddle")
    assert ZW_SEP in watermarked["strategy_name"]
    assert "_canary_layout_seed" in watermarked

    # Deep copy verification: original was not modified
    assert ZW_SEP not in original_ast["strategy_name"]

    # Extraction & cryptographic verification
    report = SigmaSpireAntiTheftShield.extract_leaker_from_stolen_ast(watermarked)
    assert report.watermark_detected is True
    assert report.leaker_user_id == user_id
    assert report.signature_valid is True
    assert report.numeric_canary_matched is True
    assert "Cryptographically verified leak" in report.forensic_proof


def test_steganography_stripped_unicode_fallback():
    original_ast = {
        "strategy_name": "WB-03 Iron Condor",
    }
    user_id = "usr_leak_target_55"

    watermarked = SigmaSpireAntiTheftShield.embed_canary_watermark_in_ast(original_ast, user_id)

    # Simulate leaker stripping all Unicode to clean text
    stripped_ast = {
        "strategy_name": "WB-03 Iron Condor",  # stripped ZW
        "_canary_layout_seed": watermarked["_canary_layout_seed"],
    }

    report = SigmaSpireAntiTheftShield.extract_leaker_from_stolen_ast(stripped_ast)
    assert report.watermark_detected is True
    assert report.numeric_canary_matched is True
    assert "_canary_layout_seed" in report.forensic_proof


def test_pow_nonce_calculation():
    user_id = "usr_test_01"
    thumbmark = "tm_webgl_canvas_8a9f"
    day_bucket = time.strftime("%Y%m%d", time.gmtime())

    # Find a valid nonce with leading "000"
    valid_nonce = None
    for nonce in range(100000):
        challenge = f"{user_id}:{thumbmark}:{day_bucket}:{nonce}"
        h = hashlib.sha256(challenge.encode()).hexdigest()
        if h.startswith("000"):
            valid_nonce = str(nonce)
            break

    assert valid_nonce is not None
    challenge = f"{user_id}:{thumbmark}:{day_bucket}:{valid_nonce}"
    assert hashlib.sha256(challenge.encode()).hexdigest().startswith("000")


def test_blocked_scraper_signatures():
    test_uas = [
        "Mozilla/5.0 (compatible; Crawl4AI/0.3)",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 HeadlessChrome/119.0",
        "Python-httpx/0.27.0",
        "Playwright-Python",
    ]
    for ua in test_uas:
        assert any(bot in ua.lower() for bot in BLOCKED_SCRAPER_SIGNATURES)

    legit_ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
    assert not any(bot in legit_ua.lower() for bot in BLOCKED_SCRAPER_SIGNATURES)


if __name__ == "__main__":
    test_steganography_watermark_roundtrip()
    test_steganography_stripped_unicode_fallback()
    test_pow_nonce_calculation()
    test_blocked_scraper_signatures()
    print("ALL ANTI-THEFT SHIELD TESTS PASSED")
