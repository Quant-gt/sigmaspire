# tests/test_cloudflare_security_audit.py
# Verification Test Suite for Cloudflare Security Audit Skill Integration

import os
import pytest

from scripts.run_security_audit import CloudflareSecurityAuditRunner, AuditPhaseResult
from apps.api.app.routers.secops_audit import get_security_audit_status, get_coverage_ledger, get_findings


def test_cloudflare_coverage_ledger_validation():
    result = CloudflareSecurityAuditRunner.validate_coverage_ledger()
    assert isinstance(result, AuditPhaseResult)
    assert result.status == "PASS"
    assert "coverage units valid" in result.output_summary
    assert result.duration_ms > 0


def test_cloudflare_findings_schema_validation():
    result = CloudflareSecurityAuditRunner.validate_findings_schema()
    assert isinstance(result, AuditPhaseResult)
    assert result.status == "PASS"
    assert "findings valid" in result.output_summary
    assert result.duration_ms > 0


def test_cloudflare_full_audit_contract():
    report = CloudflareSecurityAuditRunner.run_full_audit()
    assert report["harness"] == "Cloudflare Security Audit Skill v1.0"
    assert report["status"] == "PASS"
    assert report["critical_vulnerabilities"] == 0
    assert report["high_vulnerabilities"] == 0
    assert report["schema_compliant"] is True
    assert len(report["phases"]) == 2


def test_secops_audit_api_endpoints():
    status_resp = get_security_audit_status()
    assert status_resp.status == "PASS"
    assert status_resp.critical_vulnerabilities == 0
    assert status_resp.schema_compliant is True

    ledger = get_coverage_ledger()
    assert isinstance(ledger, list)
    assert len(ledger) >= 3

    findings = get_findings()
    assert isinstance(findings, list)
    assert len(findings) == 0  # 0 open vulnerabilities
