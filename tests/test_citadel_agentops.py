"""
Unit tests for Citadel AI Employees (markfulton/ai-employees enterprise integration).
Tests roster specifications, SEBI marketing compliance filter, and Chief of Staff morning brief.
"""
from decimal import Decimal
import pytest
from apps.api.app.routers.citadel_agentops import (
    SigmaSpireAIEmployeesEngine,
    EmployeeRoutineSpec,
    ChiefOfStaffMorningBrief,
)


def test_ai_employees_roster_integrity():
    roster = SigmaSpireAIEmployeesEngine.ROSTER
    assert len(roster) == 8

    expected_roles = {
        "GTM_ENGINEER",
        "SEO_AEO_EMPLOYEE",
        "WEB_DEV_EMPLOYEE",
        "SOCIAL_MEDIA_EMPLOYEE",
        "AD_MANAGER_EMPLOYEE",
        "SALES_EMPLOYEE",
        "CUSTOMER_SATISFACTION_EMPLOYEE",
        "CHIEF_OF_STAFF",
    }
    assert set(roster.keys()) == expected_roles

    total_routines = sum(spec.routines_count for spec in roster.values())
    assert total_routines == 60

    # Ensure every employee has an isolated folder scope
    for role, spec in roster.items():
        assert spec.folder_scope.startswith("employees/")
        assert len(spec.owned_deliverables) > 0


def test_sebi_marketing_compliance_filter():
    validate = SigmaSpireAIEmployeesEngine.validate_sebi_marketing_compliance

    # Prohibited claims (MUST FAIL)
    assert not validate("Get guaranteed returns on NIFTY options!")
    assert not validate("Join our risk-free trading algorithm today.")
    assert not validate("Get sure-shot calls for BANKNIFTY expiry.")
    assert not validate("Our strategy has a 100% win rate.")
    assert not validate("Enjoy guaranteed alpha with automated execution.")

    # Compliant claims (MUST PASS)
    assert validate("Execute systematic strategies with automated stop-loss protection.")
    assert validate("Hypothetical backtested simulation over 2024-2026 candles.")
    assert validate("Non-custodial algorithmic order routing via broker APIs.")


def test_chief_of_staff_morning_brief():
    brief = SigmaSpireAIEmployeesEngine.generate_chief_of_staff_morning_brief(
        monthly_ceiling_inr=Decimal("150000.00"),
        daily_cap_inr=Decimal("5000.00"),
    )
    assert isinstance(brief, ChiefOfStaffMorningBrief)
    assert brief.active_employees_count == 8
    assert brief.total_routines_scheduled == 60
    assert brief.monthly_ad_ceiling_inr == Decimal("150000.00")
    assert brief.daily_ad_cap_inr == Decimal("5000.00")
    assert len(brief.top_three_executive_moves) == 3
    assert len(brief.staged_actions_awaiting_click) == 3

    for action in brief.staged_actions_awaiting_click:
        assert action.sebi_compliance_passed is True
        assert action.requires_human_release is True
