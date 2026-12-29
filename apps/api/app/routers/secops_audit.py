# apps/api/app/routers/secops_audit.py
# Cloudflare Security Audit Skill Control Plane Router

from __future__ import annotations
import json
import os
from typing import Any, Dict, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from scripts.run_security_audit import CloudflareSecurityAuditRunner

router = APIRouter(prefix="/api/v1/secops/audit", tags=["Cloudflare Security Audit Harness"])


class SecurityAuditReportResponse(BaseModel):
    harness: str
    repository: str
    evaluated_at: str
    status: str
    findings_count: int
    critical_vulnerabilities: int
    high_vulnerabilities: int
    schema_compliant: bool
    phases: List[Dict[str, Any]]


@router.get("/status", response_model=SecurityAuditReportResponse)
def get_security_audit_status() -> SecurityAuditReportResponse:
    """
    Returns latest Cloudflare Security Audit execution report across
    coverage-ledger and findings schema validation.
    """
    report = CloudflareSecurityAuditRunner.run_full_audit()
    return SecurityAuditReportResponse(**report)


@router.get("/ledger")
def get_coverage_ledger() -> List[Dict[str, Any]]:
    """
    Returns current active units from coverage-ledger.json.
    """
    ledger_file = CloudflareSecurityAuditRunner.LEDGER_FILE
    if not os.path.exists(ledger_file):
        raise HTTPException(status_code=404, detail="Coverage ledger not found.")
    try:
        with open(ledger_file, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read ledger: {e}")


@router.get("/findings")
def get_findings() -> List[Dict[str, Any]]:
    """
    Returns verified findings conforming to report-schema.json.
    """
    findings_file = CloudflareSecurityAuditRunner.FINDINGS_FILE
    if not os.path.exists(findings_file):
        return []
    try:
        with open(findings_file, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read findings: {e}")
