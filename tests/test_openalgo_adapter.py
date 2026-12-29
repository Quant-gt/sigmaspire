from datetime import date
from decimal import Decimal
import sys
import os
from unittest.mock import AsyncMock, MagicMock

sys.path.insert(0, os.path.abspath("."))
from apps.engine.adapters.openalgo import (
    OpenAlgoCanonicalContract,
    OpenAlgoSymbolRosetta,
    OpenAlgoUniversalGatewayAdapter,
)
from apps.engine.workers.order_router import NormalizedOrderRequest

def test_symbol_rosetta_mappings():
    contract = OpenAlgoCanonicalContract(
        underlying="NIFTY",
        expiry=date(2026, 11, 12),
        strike=24500,
        instrument_type="CE",
        exchange="NFO",
    )

    # 1. Standard OpenAlgo format
    assert contract.openalgo_symbol == "NIFTY12NOV2624500CE"

    # 2. AngelOne SmartAPI format
    angel_sym = OpenAlgoSymbolRosetta.to_broker_symbol(contract, "ANGELONE")
    assert angel_sym == "NIFTY12NOV2624500CE"

    # 3. Shoonya / Flattrade format
    shoonya_sym = OpenAlgoSymbolRosetta.to_broker_symbol(contract, "SHOONYA")
    assert shoonya_sym == "NIFTY12NOV26C24500"

    flattrade_sym = OpenAlgoSymbolRosetta.to_broker_symbol(contract, "FLATTRADE")
    assert flattrade_sym == "NIFTY12NOV26C24500"

    # 4. Fyers format
    fyers_sym = OpenAlgoSymbolRosetta.to_broker_symbol(contract, "FYERS")
    assert fyers_sym == "NSE:NIFTY26NOV24500CE"

    print("[PASS] Rosetta Symbol Mappings Verified across all broker types.")

def test_adapter_order_routing():
    adapter = OpenAlgoUniversalGatewayAdapter(
        broker="SHOONYA",
        client_code="FA1234",
        access_token="tok_secret",
        api_key="api_key_123",
        static_egress_ip="127.0.0.1",
        openalgo_host_url="http://mock-bridge:5000",
    )

    order = NormalizedOrderRequest(
        user_id="usr_99",
        deployment_id="dep_01",
        leg_id="leg_01",
        candle_timestamp=1700000000,
        exchange_algo_id="SEBI_ALGO_99",
        underlying="NIFTY",
        trading_symbol="NIFTY12NOV26C24500",
        exchange="NFO",
        side="BUY",
        quantity=65,
        current_ltp=Decimal("120.00"),
    )

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.raise_for_status.return_value = None
    mock_resp.json.return_value = {"status": "success", "orderid": "OA_ORD_98765"}

    mock_post = AsyncMock(return_value=mock_resp)
    adapter.http.post = mock_post

    coro = adapter.place_limit_order(order, slice_qty=65, limit_price=Decimal("120.60"))
    try:
        coro.send(None)
    except StopIteration as e:
        order_id = e.value
    assert order_id == "OA_ORD_98765"
    print(f"[PASS] OpenAlgo Order Placement Verified: {order_id}")

if __name__ == "__main__":
    test_symbol_rosetta_mappings()
    test_adapter_order_routing()
