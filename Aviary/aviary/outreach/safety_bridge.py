"""Aviary Outreach Safety, Deliverability & Signals Bridge.

Wraps the local outreach engine inside `outreach/` for:
1. Kill switch & quiet hours / send window (`KILL_SWITCH` file guard + timezone window)
2. Read-only DNS deliverability checks (MX, SPF, DMARC)
3. 29 Buying Signals catalog
4. Optional handoff to the local mailbox/inbox CLI
"""

from __future__ import annotations

import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from aviary.config import OUTREACH_DIR

KILL_SWITCH_FILE = OUTREACH_DIR / "data" / "KILL_SWITCH"


def _ensure_outreach_on_path() -> None:
    outreach_str = str(OUTREACH_DIR)
    if outreach_str not in sys.path:
        sys.path.insert(0, outreach_str)


class AviarySafetyBridge:
    """Thin adapter exposing safety, deliverability, signal, and mailbox controls to Aviary."""

    def __init__(self, outreach_dir: Path = OUTREACH_DIR):
        self.outreach_dir = outreach_dir
        self.kill_switch_file = outreach_dir / "data" / "KILL_SWITCH"

    # ------------------------------------------------------------------
    # 1. Kill Switch & Quiet Hours / Send Window
    # ------------------------------------------------------------------

    def is_killed(self) -> bool:
        return self.kill_switch_file.exists()

    def set_kill_switch(self, enabled: bool, reason: str = "paused by operator") -> None:
        self.kill_switch_file.parent.mkdir(parents=True, exist_ok=True)
        if enabled:
            ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
            self.kill_switch_file.write_text(f"{ts} | {reason}\n", encoding="utf-8")
        elif self.kill_switch_file.exists():
            self.kill_switch_file.unlink()

    def kill_switch_reason(self) -> str:
        if not self.kill_switch_file.exists():
            return ""
        return self.kill_switch_file.read_text(encoding="utf-8", errors="ignore").strip()

    def in_send_window(
        self,
        now_utc: Optional[datetime] = None,
        start_hour: int = 8,
        end_hour: int = 17,
        weekdays_only: bool = True,
        tz_name: str = "UTC",
    ) -> Dict[str, Any]:
        """Check whether `now_utc` is inside the allowed sending window."""
        now_utc = now_utc or datetime.now(timezone.utc)
        try:
            import pytz
            tz = pytz.timezone(tz_name)
            local_dt = now_utc.astimezone(tz)
        except Exception:
            local_dt = now_utc
            tz_name = "UTC"

        is_weekday = local_dt.weekday() < 5
        in_hours = start_hour <= local_dt.hour < end_hour
        allowed = (is_weekday if weekdays_only else True) and in_hours
        return {
            "allowed": allowed,
            "timezone": tz_name,
            "local_time": local_dt.strftime("%Y-%m-%d %H:%M"),
            "weekday": is_weekday,
            "in_hours": in_hours,
        }

    # ------------------------------------------------------------------
    # 2. Deliverability & MX Verification
    # ------------------------------------------------------------------

    def check_domain_deliverability(self, domain: str) -> Dict[str, Any]:
        """Run free read-only MX, SPF, and DMARC checks on a domain."""
        _ensure_outreach_on_path()
        try:
            from sellbird import deliverability as dlv

            checks = [
                dlv.check_mx(domain),
                dlv.check_spf(domain),
            ]
            if hasattr(dlv, "check_dmarc"):
                checks.append(dlv.check_dmarc(domain))
            return {
                "ok": all(c.status != dlv.FAIL for c in checks),
                "domain": domain,
                "checks": [
                    {"name": c.name, "status": c.status, "detail": c.detail, "unknown": c.unknown}
                    for c in checks
                ],
            }
        except Exception as exc:
            return {"ok": False, "domain": domain, "error": str(exc), "checks": []}

    def verify_recipient_mx(self, email: str) -> Dict[str, Any]:
        """Quick MX verification for a recipient address before staging."""
        if not email or "@" not in email:
            return {"ok": False, "status": "fail", "detail": "Invalid email format"}
        domain = email.split("@", 1)[1].strip().lower()
        _ensure_outreach_on_path()
        try:
            from sellbird import deliverability as dlv

            res = dlv.check_mx(domain)
            return {
                "ok": res.status != dlv.FAIL,
                "status": res.status,
                "detail": res.detail,
                "unknown": res.unknown,
                "domain": domain,
            }
        except Exception as exc:
            return {"ok": True, "status": "unknown", "detail": f"MX check skipped: {exc}", "unknown": True, "domain": domain}

    # ------------------------------------------------------------------
    # 3. 29 Buying Signals Catalog
    # ------------------------------------------------------------------

    def get_signal_catalog(self, category: Optional[str] = None) -> List[Dict[str, Any]]:
        """Return Aviary's buying signal definitions (filterable by category)."""
        _ensure_outreach_on_path()
        from sellbird.signals import SIGNAL_CATALOG

        if category:
            return [s for s in SIGNAL_CATALOG if s.get("category") == category]
        return list(SIGNAL_CATALOG)

    # ------------------------------------------------------------------
    # 4. Optional Live Handoff to Local Outreach Engine CLI
    # ------------------------------------------------------------------

    def run_inboxes(self, args: List[str]) -> subprocess.CompletedProcess:
        """Delegate inbox management commands (`list`, `test`, `pause`, `resume`)."""
        return subprocess.run(
            [sys.executable, "-m", "sellbird.cli", "inboxes", *args],
            cwd=str(self.outreach_dir),
            capture_output=False,
        )

    def run_send_tick(self, timeout_seconds: int = 120) -> Dict[str, Any]:
        """Run one outreach heartbeat check if NOT halted by the kill switch."""
        if self.is_killed():
            return {"ok": False, "skipped": True, "reason": f"kill_switch_active: {self.kill_switch_reason()}"}
        try:
            proc = subprocess.run(
                [sys.executable, "-m", "sellbird.cli", "status"],
                cwd=str(self.outreach_dir),
                capture_output=True,
                text=True,
                timeout=timeout_seconds,
            )
            return {
                "ok": proc.returncode == 0,
                "returncode": proc.returncode,
                "stdout": (proc.stdout or "")[-1000:],
                "stderr": (proc.stderr or "")[-500:],
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}
