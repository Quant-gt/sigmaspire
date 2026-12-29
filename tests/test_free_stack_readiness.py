# tests/test_free_stack_readiness.py
# Verification Suite for 100% Free-Tier Product Readiness Stack
import os
import sys
import struct
from decimal import Decimal
import pyotp

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath("."))

from apps.engine.workers.tick_ingestor import decode_dhan_binary_packet, generate_simulated_nse_ticks
from apps.engine.workers.order_router import ZerodhaKiteAdapter, AngelOneSmartAPIAdapter
from apps.api.app.routers.kyc import submit_pan_for_verification, PanSubmissionRequest
from apps.api.app.routers.broker_auth import (
    get_broker_login_url,
    handle_broker_oauth_callback,
    renew_morning_session_with_totp,
    BrokerCallbackRequest,
    MorningTotpRenewRequest,
)
from apps.api.app.routers.billing import (
    calculate_creator_payout_split,
    create_subscription_order,
    handle_razorpay_webhook,
    get_creator_payout_summary,
    CreateOrderRequest,
    WebhookPayload,
)


# ============================================================================
# 1. TEST FREE TICK-BY-TICK FEED (DHAN BINARY WEBSOCKET + SIMULATION)
# ============================================================================
def test_dhan_binary_packet_decoder():
    # Pack: Type 2 (Ticker), Length 16, Exchange 1 (NSE), SecId 1333, LTP 24850.50, Vol 50000
    pkt = struct.pack(">BHBIfI", 2, 16, 1, 1333, 24850.50, 50000)
    decoded = decode_dhan_binary_packet(pkt)
    assert decoded is not None
    assert decoded["securityId"] == "1333"
    assert decoded["ltp"] == 24850.50
    assert decoded["volume"] == 50000
    assert decoded["exchange"] == "NSE"


def test_nse_tick_simulation_generator():
    ticks = list(generate_simulated_nse_ticks(symbol="NIFTY", base_price=24800.0, count=5))
    assert len(ticks) == 5
    for t in ticks:
        assert t["symbol"] == "NIFTY"
        assert t["exchange"] == "NSE"
        assert 24500.0 <= t["ltp"] <= 25100.0


# ============================================================================
# 2. TEST FREE INSTANT PAN / KRA VERIFICATION ENGINE
# ============================================================================
def test_kra_instant_pan_auto_approval():
    req = PanSubmissionRequest(
        userId="usr_creator_99",
        fullName="Rajesh Sharma",
        email="rajesh@sharmacapital.in",
        panNumber="ABCPS1234F",
        dateOfBirth="1988-06-15",
        accountRole="CREATOR",
        sebiRaNumber="INH000016402",
    )
    res = submit_pan_for_verification(req)
    assert res["success"] is True
    assert res["panStatus"] == "VERIFIED"
    assert res["creatorStatus"] == "APPROVED"
    assert res["autoApproved"] is True


# ============================================================================
# 3. TEST STATIC IP PROXY SUPPORT & ANGELONE ADAPTER
# ============================================================================
def test_broker_adapter_proxy_configuration():
    # Adapter with dedicated free proxy URL
    test_proxy = "http://10.0.0.1:8888"
    adapter = ZerodhaKiteAdapter(
        client_code="ZS1029",
        access_token="tok123",
        api_key="key123",
        proxy_url=test_proxy,
    )
    assert adapter.proxy_url == test_proxy

    # AngelOne SmartAPI adapter initialization & headers
    angel = AngelOneSmartAPIAdapter(
        client_code="AG8821",
        access_token="jwt_angel_tok",
        api_key="angel_smart_api_key",
        static_egress_ip="13.235.12.44",
        proxy_url=test_proxy,
    )
    headers = angel._headers
    assert headers["Authorization"] == "Bearer jwt_angel_tok"
    assert headers["X-PrivateKey"] == "angel_smart_api_key"
    assert headers["X-ClientPublicIP"] == "13.235.12.44"


# ============================================================================
# 4. TEST BROKER OAUTH & HEADLESS 08:30 AM 2FA RENEWAL
# ============================================================================
def test_broker_oauth_login_urls():
    for broker in ["ZERODHA", "DHAN", "ANGELONE", "UPSTOX"]:
        res = get_broker_login_url(broker, api_key="test_api_key")
        assert res.broker == broker
        assert "http" in res.login_url


def test_broker_oauth_callback_exchange():
    req = BrokerCallbackRequest(
        broker="DHAN",
        client_code="DH1234",
        api_key="dhan_key",
        request_token="req_tok_999",
    )
    res = handle_broker_oauth_callback(req)
    assert res["success"] is True
    assert res["broker"] == "DHAN"
    assert "accessToken" in res
    assert "sessionValidUntil" in res


def test_morning_headless_totp_renewal():
    # Standard base32 secret
    secret = pyotp.random_base32()
    req = MorningTotpRenewRequest(
        broker="ZERODHA",
        client_code="ZS5544",
        api_key="kite_key",
        totp_secret=secret,
        pin="123456",
    )
    res = renew_morning_session_with_totp(req)
    assert res["success"] is True
    assert res["ritualStatus"] == "COMPLETED"
    assert res["status"] == "ARMED_FOR_MARKET_OPEN"
    assert len(res["accessToken"]) > 0


# ============================================================================
# 5. TEST RAZORPAY BILLING & 85/15 CREATOR PAYOUT ENGINE
# ============================================================================
def test_creator_payout_math():
    # Base ₹10,000 subscription
    split = calculate_creator_payout_split(Decimal("10000.00"))
    assert split["total_amount"] == Decimal("10000.00")
    assert split["platform_fee_15pct"] == Decimal("1500.00")  # 15%
    assert split["creator_gross_85pct"] == Decimal("8500.00")  # 85%
    assert split["tds_withheld_10pct"] == Decimal("850.00")    # 10% of 8500
    assert split["creator_net_payout"] == Decimal("7650.00")   # 8500 - 850


def test_subscription_order_creation_and_webhook_ledger():
    # 1. Create order
    order_req = CreateOrderRequest(
        userId="usr_trader_42",
        creatorId="creator_alpha_ra",
        strategyId="strat_banknifty_scalp",
        strategyName="BankNifty Institutional Scalper",
        amountInr=4999.00,
    )
    order_res = create_subscription_order(order_req)
    assert order_res.amountInr == 4999.00
    assert order_res.amountPaise == 499900
    assert order_res.orderId.startswith("order_")

    # 2. Process webhook event
    webhook_req = WebhookPayload(
        event="payment.captured",
        payload={
            "payment": {
                "entity": {
                    "id": "pay_test_9988",
                    "order_id": order_res.orderId,
                    "amount": 499900,
                    "notes": {"creator_id": "creator_alpha_ra"},
                }
            }
        },
    )
    webhook_res = handle_razorpay_webhook(webhook_req)
    assert webhook_res["status"] == "PROCESSED"
    assert webhook_res["split"]["totalAmountInr"] == 4999.00
    assert webhook_res["split"]["platformFeeInr"] == 749.85   # 15%
    assert webhook_res["split"]["creatorGrossInr"] == 4249.15 # 85%
    assert webhook_res["split"]["tdsWithheldInr"] == 424.92   # 10% TDS
    assert webhook_res["split"]["creatorNetInr"] == 3824.23   # Net payout

    # 3. Check Creator Ledger
    summary = get_creator_payout_summary("creator_alpha_ra")
    assert summary["creatorGrossInr"] == 4249.15
    assert summary["creatorNetPayoutInr"] == 3824.23
    assert summary["tdsWithheldInr"] == 424.92
    assert summary["payoutEligible"] is True
