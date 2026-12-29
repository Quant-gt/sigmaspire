# employees/web_dev/jit_warmup.py
# Web Dev & Quantitative Performance Employee Deliverable
# Tests Numba kernel warm-up time vs warm execution latency

import os
import sys
import time

sys.path.insert(0, os.path.abspath("."))
import numpy as np
from apps.api.app.services.moats import _compute_l2_book_walk_numba, _cusum_negative_drift_detector_numba


def benchmark_l2_numba_execution():
    px = np.array([24500.0, 24500.5, 24501.0, 24501.5, 24502.0], dtype=np.float64)
    qty = np.array([300, 450, 600, 850, 1200], dtype=np.int64)

    # 1. Warm-up invocation (already compiled if server initialized)
    _compute_l2_book_walk_numba(px, qty, 1300)

    # 2. High-Frequency Benchmark (10,000 iterations)
    t0 = time.perf_counter()
    for _ in range(10000):
        _compute_l2_book_walk_numba(px, qty, 1300)
    elapsed_total = time.perf_counter() - t0
    per_call_us = (elapsed_total / 10000) * 1_000_000

    print(f"[PERFORMANCE BENCHMARK] 10,000 L2 5-depth book walks completed in {elapsed_total:.4f}s")
    print(f"[LATENCY] Average per-call execution: {per_call_us:.3f} microseconds")
    assert per_call_us < 5.0, "Latency exceeded 5 microseconds!"
    return per_call_us


if __name__ == "__main__":
    benchmark_l2_numba_execution()
