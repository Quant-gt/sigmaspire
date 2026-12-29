"""Aviary Daemon Trigger.

Runs `AviaryRunner.run_once()` on a fixed interval so Aviary wakes up
automatically, ingests dropped CSV leads from `inbox/leads/`, processes
queued/retry jobs with backoff, and logs every cycle to `aviary.db`.
"""

import time
from datetime import datetime, timezone
from typing import Callable, Optional

from aviary.runtime.runner import AviaryRunner


def run_daemon(
    interval_seconds: int = 300,
    max_jobs_per_cycle: int = 20,
    security_scan_every_cycles: int = 12,
    on_cycle: Optional[Callable[[int, dict], None]] = None,
) -> None:
    runner = AviaryRunner()
    cycle = 0

    try:
        while True:
            cycle += 1
            if security_scan_every_cycles > 0 and cycle % security_scan_every_cycles == 0:
                hour_bucket = datetime.now(timezone.utc).strftime("%Y-%m-%d-%H")
                runner.bridge.enqueue_job(
                    job_type="security_scan",
                    payload={"source": "daemon"},
                    idempotency_key=f"security_scan:{hour_bucket}",
                )

            summary = runner.run_once(max_jobs=max_jobs_per_cycle, ingest_inbox=True)
            if on_cycle:
                on_cycle(cycle, summary)
            time.sleep(max(interval_seconds, 5))
    except KeyboardInterrupt:
        runner.bridge.log_event(
            component="daemon",
            event_type="stopped",
            message=f"Daemon stopped cleanly after {cycle} cycle(s)",
        )
