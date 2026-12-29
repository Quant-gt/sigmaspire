import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.api.app.routers.us_filings_edge import (
    _compute_metrics,
    CustomFilingAnalysisRequest,
    analyze_filing_excerpt,
)

def test_filing_metrics_alpha():
    high_density_text = (
        "NVDA delivered record revenue with strong gross margins expanding across data center compute clusters. "
        "Free cash flow generation remained robust supporting accelerated capital return and R&D pipelines."
    )
    metrics = _compute_metrics(symbol="NVDA", filing_type="10-Q", text=high_density_text)
    assert metrics.symbol == "NVDA"
    assert metrics.lexical_density > 0.50
    assert metrics.conviction_signal in ["STRONG_BUY_ALPHA", "MOMENTUM_LONG"]
    print(f"[PASS] NVDA Metrics: Density={metrics.lexical_density}, Signal={metrics.conviction_signal}")

def test_filing_litigation_risk():
    litigious_text = (
        "The company is currently involved in extensive litigation, pending investigation subpoenas, "
        "and substantial defendant dispute liabilities which create indefinite operational uncertainty."
    )
    metrics = _compute_metrics(symbol="SPEC", filing_type="10-K", text=litigious_text)
    assert metrics.litigious_score > 2.0
    assert metrics.conviction_signal in ["AVOID_LITIGATION_RISK", "SHORT_UNCERTAINTY"]
    print(f"[PASS] Risk Metrics: Litigious={metrics.litigious_score}%, Signal={metrics.conviction_signal}")

if __name__ == "__main__":
    test_filing_metrics_alpha()
    test_filing_litigation_risk()
