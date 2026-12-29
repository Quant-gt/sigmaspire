import pytest
import re
from pathlib import Path
from scripts.run_product_pillar import load_persona, TOP_PRODUCT_PERSONAS, PRODUCT_PRACTICES, audit_product_readiness, REPO_ROOT

def test_product_practices_defined():
    assert "product" in PRODUCT_PRACTICES
    assert "project-management" in PRODUCT_PRACTICES
    assert "support" in PRODUCT_PRACTICES
    assert "research" in PRODUCT_PRACTICES

def test_top_product_personas_loadable():
    for persona_id, _ in TOP_PRODUCT_PERSONAS:
        p = load_persona(persona_id)
        assert p, f"Failed to load persona: {persona_id}"
        assert p["id"] == persona_id
        assert len(p["content"]) > 100

def test_product_audit_succeeds():
    code = audit_product_readiness(REPO_ROOT)
    assert code == 0
    report_file = REPO_ROOT / "apps" / "api" / "audit_report_product_pillar.json"
    assert report_file.exists()

def test_founder_confirmed_constants():
    constants_file = REPO_ROOT / "sigmaspire" / "frontend" / "lib" / "constants.ts"
    assert constants_file.exists()
    content = constants_file.read_text(encoding="utf-8")
    
    # 1. Broker OAuth Fastpath
    assert "OAUTH_FASTPATH" in content
    assert "zerodhaTotpDaemonEnabled: true" in content
    
    # 2. Freemium Strategy Cap (2 active strategies)
    assert "maxFreePaperStrategies: 2" in content
    assert "proMonthlyPriceInr: 2499" in content
    
    # 3. Safety Drawdown Guardrail (2% daily stop locked on)
    assert "lockedOnByDefault: true" in content
    assert "maxDailyLossPercent: 2.0" in content

    # 4. Institutional Desk Best Solutions (Founder-Skill & AI-Employee)
    assert "TWO_STAGE_SMART_FLATTEN" in content
    assert "ANGEL_ONE_SMARTAPI" in content
    assert "cohortSize: 5" in content
