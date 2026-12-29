from decimal import Decimal
import sys
import os
from unittest.mock import AsyncMock

sys.path.insert(0, os.path.abspath("."))
from apps.engine.workers.risk_budget_gate import (
    TraderRiskAndBudgetGate,
    BudgetSizingRequest,
    PreTradeGateRequest,
)

def test_calculate_position_budget_nifty():
    req = BudgetSizingRequest(
        account_equity=Decimal("1000000.00"),
        max_risk_pct_per_trade=Decimal("0.01"),  # 1% = 10,000
        entry_price=Decimal("24500.00"),
        stop_price=Decimal("24450.00"),          # 50 pts risk per unit
        lot_size=65,                             # 2026 NIFTY lot size
    )
    res = TraderRiskAndBudgetGate.calculate_position_budget(req)
    # 10,000 / 50 = 200 units -> 200 // 65 = 3 lots = 195 qty
    assert res.max_risk_capital == Decimal("10000.00")
    assert res.risk_per_share_or_unit == Decimal("50.00")
    assert res.approved_lots == 3
    assert res.approved_quantity == 195
    assert res.total_notional_exposure == Decimal("195") * Decimal("24500.00")
    print(f"[PASS] Sizing: {res.approved_lots} lots ({res.approved_quantity} units), Max Risk: Rs.{res.max_risk_capital}")

def test_exit_order_immunity():
    mock_redis = AsyncMock()
    gate = TraderRiskAndBudgetGate(mock_redis)
    req = PreTradeGateRequest(
        user_id="usr_test_01",
        market="INDIA_NSE",
        symbol="NIFTY",
        side="SELL",
        quantity=195,
        entry_price=Decimal("24600.00"),
        is_exit_or_square_off=True,
    )
    coro = gate.validate_and_fingerprint_order(req)
    try:
        coro.send(None)
    except StopIteration as e:
        receipt = e.value
    assert receipt.approved is True
    assert receipt.bypass_reason == "EXIT_OR_SQUARE_OFF_IMMUNITY_ACTIVE"
    assert len(receipt.order_fingerprint) == 64
    print("[PASS] Exit Immunity Verified.")

def test_missing_stop_loss_rejected():
    mock_redis = AsyncMock()
    mock_redis.get.return_value = None
    gate = TraderRiskAndBudgetGate(mock_redis)
    req = PreTradeGateRequest(
        user_id="usr_test_01",
        market="INDIA_NSE",
        symbol="NIFTY",
        side="BUY",
        quantity=195,
        entry_price=Decimal("24500.00"),
        stop_price=None,  # Missing stop-loss
        timemachine_expected_r=0.45,
    )
    coro = gate.validate_and_fingerprint_order(req)
    try:
        coro.send(None)
    except StopIteration as e:
        receipt = e.value
    assert receipt.approved is False
    assert "Unprotected trade without hard Stop-Loss" in receipt.rejection_reason
    print("[PASS] Stop-Loss Enforcement Verified.")

def test_time_machine_expectancy_gate():
    mock_redis = AsyncMock()
    mock_redis.get.return_value = None
    gate = TraderRiskAndBudgetGate(mock_redis)
    req = PreTradeGateRequest(
        user_id="usr_test_01",
        market="INDIA_NSE",
        symbol="NIFTY",
        side="BUY",
        quantity=195,
        entry_price=Decimal("24500.00"),
        stop_price=Decimal("24450.00"),
        timemachine_expected_r=0.08,  # Below 0.15 threshold
    )
    coro = gate.validate_and_fingerprint_order(req)
    try:
        coro.send(None)
    except StopIteration as e:
        receipt = e.value
    assert receipt.approved is False
    assert "Time Machine 10,000-path expectancy too low" in receipt.rejection_reason
    print("[PASS] Time Machine Expectancy Gate Verified.")

if __name__ == "__main__":
    test_calculate_position_budget_nifty()
    test_exit_order_immunity()
    test_missing_stop_loss_rejected()
    test_time_machine_expectancy_gate()
