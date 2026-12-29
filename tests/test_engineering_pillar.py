import pytest
from pathlib import Path
from scripts.run_engineering_pillar import load_persona, TOP_PERSONAS, ENGINEERING_PRACTICES
from scripts.run_5_persona_audit import (
    audit_backend_architect,
    audit_appsec_engineer,
    audit_performance_benchmarker,
    audit_sre_engineer,
    audit_ai_code_auditor,
    REPO_ROOT
)

def test_engineering_practices_defined():
    assert "engineering" in ENGINEERING_PRACTICES
    assert "security" in ENGINEERING_PRACTICES
    assert "testing" in ENGINEERING_PRACTICES
    assert "game-development" in ENGINEERING_PRACTICES

def test_top_personas_loadable():
    for persona_id, _ in TOP_PERSONAS:
        p = load_persona(persona_id)
        assert p, f"Failed to load persona: {persona_id}"
        assert p["id"] == persona_id
        assert len(p["content"]) > 100

def test_five_persona_audit_passes():
    res_be = audit_backend_architect(REPO_ROOT)
    res_sec = audit_appsec_engineer(REPO_ROOT)
    res_perf = audit_performance_benchmarker(REPO_ROOT)
    res_sre = audit_sre_engineer(REPO_ROOT)
    res_ai = audit_ai_code_auditor(REPO_ROOT)

    assert res_be["score"] == 100
    assert res_sec["score"] == 100
    assert res_perf["score"] == 100
    assert res_sre["score"] == 100
    assert res_ai["score"] == 100
