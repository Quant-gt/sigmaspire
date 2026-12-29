"""Aviary Runtime Execution Loop.

Implements:
- Idempotent job queuing backed by SQLite (`jobs` table)
- Cached crawling backed by `crawl_cache` (avoids repeat work)
- Explicit retry with exponential backoff and dead-letter (`failed`) status
- Structured event logging in `events` table
- Safe dry-run outreach guardrails (never sends emails automatically)
"""

import csv
import json
import urllib.parse
from pathlib import Path
from typing import Any, Dict, List, Optional

from aviary.agency.registry import PersonaRegistry
from aviary.config import DEFAULT_PERSONA, PROJECT_ROOT
from aviary.intelligence.scraper import CompanyIntel, WebIntelligence
from aviary.outreach.bridge import AviaryOutreachBridge
from aviary.outreach.safety_bridge import AviarySafetyBridge
from aviary.outreach.gate_bridge import AviaryGateBridge
from aviary.synthesis.synthesizer import OutreachSynthesizer
from harness.guardrails import HarnessEngine

INBOX_DIR = PROJECT_ROOT / "inbox" / "leads"
PROCESSED_DIR = INBOX_DIR / "processed"


def _normalize_domain(url: str) -> str:
    if not url.startswith(("http://", "https://")):
        url = f"https://{url}"
    return urllib.parse.urlparse(url).netloc.lower().replace("www.", "")


class AviaryRunner:
    def __init__(
        self,
        bridge: Optional[AviaryOutreachBridge] = None,
        crawl_ttl_hours: int = 24,
        daily_send_cap: int = 25,
        verify_mx: bool = False,
        respect_send_window: bool = False,
    ):
        self.bridge = bridge or AviaryOutreachBridge()
        self.p1 = AviarySafetyBridge()
        self.p2 = AviaryGateBridge()
        self.registry = PersonaRegistry()
        self.scraper = WebIntelligence()
        self.synthesizer = OutreachSynthesizer()
        self.harness = HarnessEngine()
        self.crawl_ttl_hours = crawl_ttl_hours
        self.daily_send_cap = daily_send_cap
        self.verify_mx = verify_mx
        self.respect_send_window = respect_send_window

    def ingest_leads_folder(self, folder: Path = INBOX_DIR, persona: str = DEFAULT_PERSONA, offer: str = "") -> Dict[str, Any]:
        """Scan `inbox/leads/*.csv`, enqueue idempotent outreach jobs, and archive processed files."""
        folder.mkdir(parents=True, exist_ok=True)
        PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

        csv_files = sorted(p for p in folder.glob("*.csv") if p.is_file())
        queued = 0
        skipped = 0

        for csv_path in csv_files:
            with open(csv_path, mode="r", encoding="utf-8", errors="ignore") as f:
                rows = list(csv.DictReader(f))

            for row in rows:
                url = (row.get("url") or row.get("website") or row.get("domain") or "").strip()
                if not url:
                    skipped += 1
                    continue
                domain = _normalize_domain(url)
                name = (row.get("name") or row.get("first_name") or "there").strip()
                role = (row.get("role") or row.get("title") or "Founder").strip()
                email = (row.get("email") or "").strip()
                row_persona = (row.get("persona") or persona).strip()
                row_offer = (row.get("offer") or offer).strip()

                idem_key = f"lead_pipeline:{domain}:{email or 'auto'}:{row_persona}"
                res = self.bridge.enqueue_job(
                    job_type="lead_pipeline",
                    payload={
                        "url": url,
                        "domain": domain,
                        "name": name,
                        "role": role,
                        "email": email,
                        "persona": row_persona,
                        "offer": row_offer,
                        "source_file": csv_path.name,
                    },
                    idempotency_key=idem_key,
                )
                if res["created"]:
                    queued += 1
                else:
                    skipped += 1

            dest = PROCESSED_DIR / csv_path.name
            if dest.exists():
                dest = PROCESSED_DIR / f"{csv_path.stem}_{len(list(PROCESSED_DIR.glob('*')))}{csv_path.suffix}"
            csv_path.replace(dest)

            self.bridge.log_event(
                component="runner",
                event_type="csv_ingested",
                message=f"Ingested {csv_path.name}: {queued} queued, {skipped} deduplicated",
                details={"file": csv_path.name, "queued": queued, "skipped": skipped},
            )

        return {"files_processed": len(csv_files), "jobs_queued": queued, "jobs_skipped": skipped}

    def enqueue_lead(
        self,
        url: str,
        persona: str = DEFAULT_PERSONA,
        offer: str = "",
        name: str = "there",
        role: str = "Founder",
        email: str = "",
    ) -> Dict[str, Any]:
        domain = _normalize_domain(url)
        idem_key = f"lead_pipeline:{domain}:{email or 'auto'}:{persona}"
        return self.bridge.enqueue_job(
            job_type="lead_pipeline",
            payload={
                "url": url,
                "domain": domain,
                "name": name,
                "role": role,
                "email": email,
                "persona": persona,
                "offer": offer,
            },
            idempotency_key=idem_key,
        )

    def _get_or_crawl(self, url: str, domain: str) -> CompanyIntel:
        cached = self.bridge.get_cached_crawl(domain, ttl_hours=self.crawl_ttl_hours)
        if cached:
            return CompanyIntel(
                url=cached["url"],
                domain=cached["domain"],
                title=cached["title"],
                description=cached["description"],
                markdown_content=cached["markdown_content"],
                summary=cached["summary"],
                tech_stack=json.loads(cached.get("tech_stack_json") or "[]"),
                offerings=json.loads(cached.get("offerings_json") or "[]"),
                signals=json.loads(cached.get("signals_json") or "[]"),
                emails_found=json.loads(cached.get("emails_json") or "[]"),
                source=f"cache:{cached['source']}",
                ok=bool(cached.get("ok", 1)),
                error=cached.get("error") or "",
            )

        intel = self.scraper.analyze(url)
        if intel.ok:
            self.bridge.save_crawl_cache(intel)
        return intel

    def _handle_lead_pipeline(self, job: Dict[str, Any]) -> Dict[str, Any]:
        payload = job["payload"]
        url = payload["url"]
        domain = payload.get("domain") or _normalize_domain(url)
        persona_id = payload.get("persona") or DEFAULT_PERSONA
        persona = self.registry.get_persona(persona_id)
        if not persona:
            raise ValueError(f"Persona '{persona_id}' not found")

        intel = self._get_or_crawl(url, domain)
        if not intel.ok:
            raise RuntimeError(f"Crawl failed for {domain}: {intel.error}")

        sequence = self.synthesizer.generate_sequence(
            intel=intel,
            persona=persona,
            agency_offer=payload.get("offer", ""),
            prospect_name=payload.get("name", "there"),
            prospect_role=payload.get("role", "Founder"),
        )

        # Runtime guardrail check before staging into outbox
        target_email = payload.get("email") or (intel.emails_found[0] if intel.emails_found else f"contact@{intel.domain}")

        if self.bridge.is_suppressed(target_email):
            raise RuntimeError(f"Guardrail blocked staging: suppressed_email ({target_email})")

        if self.verify_mx:
            mx = self.p1.verify_recipient_mx(target_email)
            if not mx["ok"]:
                raise RuntimeError(f"Guardrail blocked staging: mx_failed ({mx['detail']})")

        sent_today = self.bridge.get_sent_today_count()
        guard = self.harness.validate_outreach(
            subject=sequence.subject,
            body=sequence.email_1_body,
            to_email=target_email,
            sent_today=sent_today,
            daily_cap=self.daily_send_cap,
        )
        if not guard["ok"]:
            raise RuntimeError(f"Guardrail blocked staging: {'; '.join(guard['issues'])}")

        gate_res = self.p2.check_gate(
            subject=sequence.subject,
            body=sequence.email_1_body,
            to_email=target_email,
        )
        if not gate_res["ok"]:
            raise RuntimeError(f"Pre-send gate blocked staging: {'; '.join(gate_res['reasons'])}")

        if sequence.generation_mode == "rule_based" and sequence.fallback_reason != "no_llm_api_key_configured":
            self.bridge.log_event(
                component="synthesizer",
                event_type="llm_fallback",
                level="WARNING",
                message=f"Fell back to rule-based draft for {domain}: {sequence.fallback_reason}",
                job_id=job["id"],
            )

        staged = self.bridge.sync_lead_and_outbox(
            intel=intel,
            sequence=sequence,
            contact_name=payload.get("name", "there"),
            contact_email=payload.get("email", ""),
            contact_title=payload.get("role", "Founder"),
        )
        return {
            "domain": domain,
            "source": intel.source,
            "generation_mode": sequence.generation_mode,
            "fallback_reason": sequence.fallback_reason,
            "outbox_status": staged["status"],
            "staged_count": len(staged["outbox_ids"]),
            "skipped_steps": staged.get("skipped_steps", []),
        }

    def _handle_security_scan(self, job: Dict[str, Any]) -> Dict[str, Any]:
        findings = self.harness.scan_security()
        if findings:
            self.bridge.log_event(
                component="guardrails",
                event_type="security_findings",
                level="WARNING",
                message=f"AgentShield detected {len(findings)} potential secret finding(s)",
                job_id=job["id"],
                details={"count": len(findings)},
            )
        return {"findings_count": len(findings)}

    def run_once(self, max_jobs: int = 20, ingest_inbox: bool = True) -> Dict[str, Any]:
        """Run one deterministic cycle: ingest inbox -> execute queued jobs -> record events."""
        summary: Dict[str, Any] = {
            "inbox": {"files_processed": 0, "jobs_queued": 0, "jobs_skipped": 0},
            "completed": 0,
            "retried": 0,
            "failed": 0,
            "halted": False,
            "halt_reason": "",
        }

        if self.p1.is_killed():
            reason = self.p1.kill_switch_reason() or "kill_switch_active"
            summary["halted"] = True
            summary["halt_reason"] = reason
            self.bridge.log_event(
                component="runner",
                event_type="halted_kill_switch",
                level="WARNING",
                message=f"Cycle skipped: {reason}",
            )
            return summary

        if self.respect_send_window:
            win = self.p1.in_send_window()
            if not win["allowed"]:
                reason = f"outside_send_window ({win['local_time']} {win['timezone']})"
                summary["halted"] = True
                summary["halt_reason"] = reason
                self.bridge.log_event(
                    component="runner",
                    event_type="halted_quiet_hours",
                    level="INFO",
                    message=f"Cycle skipped: {reason}",
                )
                return summary

        if ingest_inbox:
            summary["inbox"] = self.ingest_leads_folder()

        handlers = {
            "lead_pipeline": self._handle_lead_pipeline,
            "security_scan": self._handle_security_scan,
        }

        processed = 0
        while processed < max_jobs:
            job = self.bridge.claim_next_job()
            if not job:
                break
            processed += 1
            job_id = job["id"]
            handler = handlers.get(job["job_type"])
            if not handler:
                status = self.bridge.fail_job(job_id, f"Unknown job_type: {job['job_type']}", job["attempts"], job["max_attempts"])
                summary["failed" if status == "failed" else "retried"] += 1
                continue

            try:
                result = handler(job)
                self.bridge.complete_job(job_id, result)
                summary["completed"] += 1
                self.bridge.log_event(
                    component="runner",
                    event_type="job_completed",
                    message=f"{job['job_type']} completed",
                    job_id=job_id,
                    details=result,
                )
            except Exception as exc:
                new_status = self.bridge.fail_job(job_id, str(exc), job["attempts"], job["max_attempts"])
                if new_status == "failed":
                    summary["failed"] += 1
                    level = "ERROR"
                else:
                    summary["retried"] += 1
                    level = "WARNING"
                self.bridge.log_event(
                    component="runner",
                    event_type=f"job_{new_status}",
                    level=level,
                    message=f"{job['job_type']} {new_status} (attempt {job['attempts']}/{job['max_attempts']}): {exc}",
                    job_id=job_id,
                )

        return summary
