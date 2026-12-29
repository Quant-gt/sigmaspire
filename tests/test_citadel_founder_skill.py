"""
Unit tests for Citadel Founder-Skill (Jakeschincariol/founder-skill 11-skill integration).
Tests 3-Lens Board pressure test, 100-buyer consumer panel, Van Westendorp price meter,
and SaaS CFO unit economics break-even calculations.
"""
from decimal import Decimal
import pytest
from apps.api.app.routers.citadel_founder_skill import (
    SigmaSpireFounderSkillEngine,
    FounderSkillFullSynthesis,
)


def test_founder_skill_11_skill_synthesis():
    synthesis: FounderSkillFullSynthesis = SigmaSpireFounderSkillEngine.run_11_skill_pressure_test(
        feature_or_tier_name="SigmaSpire Pro Systematic Tier",
        target_market="INDIA_FNO_PRO_TRADERS",
        proposed_price_input="2499",
        seed=2026,
    )

    # 1. Skill 01: 3-Lens Board
    assert len(synthesis.skill_01_board_votes) == 3
    lenses = [v.lens for v in synthesis.skill_01_board_votes]
    assert any("OFFERS_LENS" in l for l in lenses)
    assert any("MONOPOLY_LENS" in l for l in lenses)
    assert any("PRODUCT_LENS" in l for l in lenses)

    # 2. Skill 03: 100 Buyer Panel
    assert len(synthesis.skill_03_consumer_panel_100) == 3
    total_sample = sum(p.sample_size for p in synthesis.skill_03_consumer_panel_100)
    assert total_sample == 100

    # 3. Skill 04: Van Westendorp Pricing
    vw = synthesis.skill_04_van_westendorp_pricing
    assert vw.currency == "INR"
    assert vw.point_of_marginal_cheapness_pmc < vw.optimal_price_point_opp < vw.point_of_marginal_expensiveness_pme
    assert vw.point_of_marginal_cheapness_pmc < vw.indifference_price_point_ipp < vw.point_of_marginal_expensiveness_pme

    # 4. Skill 06: CFO Unit Economics
    cfo = synthesis.skill_06_cfo_unit_economics
    assert cfo.planned_monthly_price == Decimal("2499.00")
    assert cfo.gross_margin_pct > 70.0
    assert cfo.breakeven_active_subscribers < 300
    assert cfo.computed_plan_verdict == "PROFITABLE"
