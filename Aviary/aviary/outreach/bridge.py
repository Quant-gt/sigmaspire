import json
import os
import uuid
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional, List, Dict, Any

from aviary.config import AVIARY_DB_PATH
from aviary.intelligence.scraper import CompanyIntel
from aviary.synthesis.synthesizer import OutreachSequence

class AviaryOutreachBridge:
    def __init__(self, db_path: Path = AVIARY_DB_PATH):
        self.db_path = db_path
        self._ensure_db()

    def _get_connection(self) -> sqlite3.Connection:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(self.db_path), timeout=30.0)
        conn.row_factory = sqlite3.Row
        return conn

    def _ensure_db(self):
        """Ensure Aviary CRM & Outbox schema tables exist."""
        conn = self._get_connection()
        try:
            with conn:
                conn.execute("""
                CREATE TABLE IF NOT EXISTS companies (
                    id TEXT PRIMARY KEY,
                    name TEXT,
                    domain TEXT UNIQUE,
                    website TEXT,
                    description TEXT,
                    industry TEXT,
                    company_size TEXT,
                    location TEXT,
                    phone TEXT,
                    source TEXT,
                    source_url TEXT,
                    external_id TEXT,
                    notes TEXT,
                    tech_stack_json TEXT DEFAULT '[]',
                    signals_json TEXT DEFAULT '[]',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS prospects (
                    id TEXT PRIMARY KEY,
                    company_id TEXT,
                    first_name TEXT,
                    last_name TEXT,
                    email TEXT UNIQUE,
                    email_verified BOOLEAN DEFAULT 0,
                    email_status TEXT DEFAULT '',
                    phone TEXT,
                    phone_verified BOOLEAN DEFAULT 0,
                    linkedin_url TEXT,
                    title TEXT,
                    company TEXT,
                    seniority TEXT,
                    department TEXT,
                    source TEXT,
                    source_url TEXT,
                    status TEXT DEFAULT 'new',
                    score INTEGER DEFAULT 0,
                    personalization_notes TEXT,
                    timezone TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (company_id) REFERENCES companies (id)
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS outbox (
                    id TEXT PRIMARY KEY,
                    campaign_id TEXT DEFAULT 'aviary_outreach',
                    prospect_id TEXT DEFAULT '',
                    conversation_id TEXT DEFAULT '',
                    step INTEGER DEFAULT 1,
                    kind TEXT DEFAULT 'sequence',
                    to_email TEXT DEFAULT '',
                    subject TEXT DEFAULT '',
                    body TEXT DEFAULT '',
                    status TEXT DEFAULT 'pending_review',
                    send_at TIMESTAMP,
                    sent_at TIMESTAMP,
                    provider TEXT DEFAULT '',
                    message_id TEXT DEFAULT '',
                    thread_ref TEXT DEFAULT '',
                    in_reply_to TEXT DEFAULT '',
                    error TEXT DEFAULT '',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS jobs (
                    id TEXT PRIMARY KEY,
                    job_type TEXT NOT NULL,
                    payload_json TEXT NOT NULL DEFAULT '{}',
                    idempotency_key TEXT UNIQUE,
                    status TEXT NOT NULL DEFAULT 'queued',
                    attempts INTEGER NOT NULL DEFAULT 0,
                    max_attempts INTEGER NOT NULL DEFAULT 3,
                    next_run_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    last_error TEXT DEFAULT '',
                    result_json TEXT DEFAULT '{}',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    level TEXT NOT NULL DEFAULT 'INFO',
                    component TEXT NOT NULL,
                    event_type TEXT NOT NULL,
                    message TEXT NOT NULL,
                    job_id TEXT DEFAULT '',
                    details_json TEXT DEFAULT '{}',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS crawl_cache (
                    domain TEXT PRIMARY KEY,
                    url TEXT NOT NULL,
                    title TEXT DEFAULT '',
                    description TEXT DEFAULT '',
                    markdown_content TEXT DEFAULT '',
                    summary TEXT DEFAULT '',
                    tech_stack_json TEXT DEFAULT '[]',
                    offerings_json TEXT DEFAULT '[]',
                    signals_json TEXT DEFAULT '[]',
                    emails_json TEXT DEFAULT '[]',
                    source TEXT DEFAULT '',
                    ok BOOLEAN DEFAULT 1,
                    error TEXT DEFAULT '',
                    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
                conn.execute("""
                CREATE TABLE IF NOT EXISTS suppressions (
                    email TEXT PRIMARY KEY,
                    reason TEXT NOT NULL DEFAULT 'opt_out',
                    source TEXT DEFAULT 'manual',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                """)
        finally:
            conn.close()

    def sync_lead_and_outbox(
        self,
        intel: CompanyIntel,
        sequence: OutreachSequence,
        contact_name: str = "",
        contact_email: str = "",
        contact_title: str = "Founder"
    ) -> Dict[str, Any]:
        """Save company, prospect, and queue email sequence into Aviary Outbox."""
        conn = self._get_connection()
        company_id = str(uuid.uuid4())
        prospect_id = str(uuid.uuid4())
        outbox_ids = []

        parts = contact_name.strip().split(" ", 1)
        first_name = parts[0] if parts else "there"
        last_name = parts[1] if len(parts) > 1 else ""

        if not contact_email and intel.emails_found:
            contact_email = intel.emails_found[0]
        if not contact_email:
            contact_email = f"contact@{intel.domain}"

        try:
            with conn:
                # 1. Upsert Company
                existing = conn.execute("SELECT id FROM companies WHERE domain = ?", (intel.domain,)).fetchone()
                comp_name = intel.title.split("-")[0].split("|")[0].strip() or intel.domain
                if existing:
                    company_id = existing["id"]
                else:
                    import json
                    conn.execute("""
                    INSERT INTO companies (id, name, domain, website, description, tech_stack_json, signals_json, source, source_url)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        company_id,
                        comp_name,
                        intel.domain,
                        intel.url,
                        intel.description or intel.summary,
                        json.dumps(intel.tech_stack),
                        json.dumps(intel.signals),
                        f"crawler_{intel.source}",
                        intel.url
                    ))

                # 2. Upsert Prospect
                existing_p = conn.execute("SELECT id FROM prospects WHERE email = ?", (contact_email,)).fetchone()
                if existing_p:
                    prospect_id = existing_p["id"]
                else:
                    conn.execute("""
                    INSERT INTO prospects (id, company_id, first_name, last_name, email, title, company, source, personalization_notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        prospect_id,
                        company_id,
                        first_name,
                        last_name,
                        contact_email,
                        contact_title,
                        comp_name,
                        "aviary_engine",
                        sequence.rationale
                    ))

                now_dt = datetime.now(timezone.utc)
                touches = [
                    (1, sequence.subject, sequence.email_1_body, now_dt),
                    (2, f"Re: {sequence.subject}", sequence.email_2_body, now_dt + timedelta(days=3)),
                    (3, f"Re: {sequence.subject}", sequence.email_3_body, now_dt + timedelta(days=7)),
                ]

                skipped_steps = []
                for step_num, subj, body, send_dt in touches:
                    if not body:
                        continue
                    existing_msg = conn.execute(
                        """
                        SELECT id FROM outbox
                        WHERE prospect_id = ? AND campaign_id = ? AND step = ?
                          AND status IN ('pending_review', 'approved', 'sent')
                        LIMIT 1
                        """,
                        (prospect_id, "aviary_outreach", step_num),
                    ).fetchone()
                    if existing_msg:
                        skipped_steps.append(step_num)
                        continue

                    outbox_id = str(uuid.uuid4())
                    conn.execute("""
                    INSERT INTO outbox (id, campaign_id, prospect_id, step, kind, to_email, subject, body, status, send_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        outbox_id,
                        "aviary_outreach",
                        prospect_id,
                        step_num,
                        "sequence",
                        contact_email,
                        subj,
                        body,
                        "pending_review",
                        send_dt.strftime("%Y-%m-%d %H:%M:%S"),
                    ))
                    outbox_ids.append(outbox_id)

            return {
                "company_id": company_id,
                "prospect_id": prospect_id,
                "email": contact_email,
                "outbox_ids": outbox_ids,
                "skipped_steps": skipped_steps,
                "status": "deduplicated" if not outbox_ids and skipped_steps else "staged_in_aviary_outbox"
            }
        finally:
            conn.close()

    def get_stats(self) -> Dict[str, Any]:
        """Fetch Aviary local outreach engine database metrics."""
        conn = self._get_connection()
        try:
            with conn:
                companies_count = conn.execute("SELECT count(*) FROM companies").fetchone()[0]
                prospects_count = conn.execute("SELECT count(*) FROM prospects").fetchone()[0]
                pending_outbox = conn.execute("SELECT count(*) FROM outbox WHERE status = 'pending_review'").fetchone()[0]
                sent_outbox = conn.execute("SELECT count(*) FROM outbox WHERE status = 'sent'").fetchone()[0]
                return {
                    "total_companies": companies_count,
                    "total_prospects": prospects_count,
                    "outbox_pending_review": pending_outbox,
                    "outbox_sent": sent_outbox,
                    "db_path": str(self.db_path)
                }
        finally:
            conn.close()

    def get_pending_outbox(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Fetch pending review emails."""
        conn = self._get_connection()
        try:
            with conn:
                rows = conn.execute(
                    "SELECT * FROM outbox WHERE status = 'pending_review' ORDER BY created_at DESC LIMIT ?",
                    (limit,)
                ).fetchall()
                return [dict(r) for r in rows]
        finally:
            conn.close()

    def approve_outbox(self, outbox_id: Optional[str] = None) -> int:
        """Approve an email or all emails."""
        conn = self._get_connection()
        try:
            with conn:
                if outbox_id:
                    cursor = conn.execute(
                        "UPDATE outbox SET status = 'approved', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending_review'",
                        (outbox_id,)
                    )
                else:
                    cursor = conn.execute(
                        "UPDATE outbox SET status = 'approved', updated_at = CURRENT_TIMESTAMP WHERE status = 'pending_review'"
                    )
                return cursor.rowcount
        finally:
            conn.close()

    def reject_outbox(self, outbox_id: str) -> int:
        """Reject an outbox email."""
        conn = self._get_connection()
        try:
            with conn:
                cursor = conn.execute(
                    "UPDATE outbox SET status = 'rejected', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending_review'",
                    (outbox_id,)
                )
                return cursor.rowcount
        finally:
            conn.close()

    # ------------------------------------------------------------------
    # Persistent Memory, Job Queue & Event Audit Log
    # ------------------------------------------------------------------

    def log_event(
        self,
        component: str,
        event_type: str,
        message: str,
        level: str = "INFO",
        job_id: str = "",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        conn = self._get_connection()
        try:
            with conn:
                conn.execute(
                    """
                    INSERT INTO events (level, component, event_type, message, job_id, details_json)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (level.upper(), component, event_type, message, job_id, json.dumps(details or {})),
                )
        finally:
            conn.close()

    def list_events(self, limit: int = 25, level: Optional[str] = None) -> List[Dict[str, Any]]:
        conn = self._get_connection()
        try:
            if level:
                rows = conn.execute(
                    "SELECT * FROM events WHERE level = ? ORDER BY id DESC LIMIT ?",
                    (level.upper(), limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM events ORDER BY id DESC LIMIT ?",
                    (limit,),
                ).fetchall()
            return [dict(r) for r in rows]
        finally:
            conn.close()

    def get_cached_crawl(self, domain: str, ttl_hours: int = 24) -> Optional[Dict[str, Any]]:
        conn = self._get_connection()
        try:
            row = conn.execute("SELECT * FROM crawl_cache WHERE domain = ? AND ok = 1", (domain.lower(),)).fetchone()
            if not row:
                return None
            fetched_raw = row["fetched_at"]
            if fetched_raw:
                fetched_dt = datetime.strptime(str(fetched_raw)[:19], "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
                if datetime.now(timezone.utc) - fetched_dt > timedelta(hours=ttl_hours):
                    return None
            return dict(row)
        finally:
            conn.close()

    def save_crawl_cache(self, intel: CompanyIntel) -> None:
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        conn = self._get_connection()
        try:
            with conn:
                conn.execute(
                    """
                    INSERT INTO crawl_cache (
                        domain, url, title, description, markdown_content, summary,
                        tech_stack_json, offerings_json, signals_json, emails_json,
                        source, ok, error, fetched_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(domain) DO UPDATE SET
                        url=excluded.url,
                        title=excluded.title,
                        description=excluded.description,
                        markdown_content=excluded.markdown_content,
                        summary=excluded.summary,
                        tech_stack_json=excluded.tech_stack_json,
                        offerings_json=excluded.offerings_json,
                        signals_json=excluded.signals_json,
                        emails_json=excluded.emails_json,
                        source=excluded.source,
                        ok=excluded.ok,
                        error=excluded.error,
                        fetched_at=excluded.fetched_at
                    """,
                    (
                        intel.domain.lower(),
                        intel.url,
                        intel.title,
                        intel.description,
                        intel.markdown_content,
                        intel.summary,
                        json.dumps(intel.tech_stack),
                        json.dumps(intel.offerings),
                        json.dumps(intel.signals),
                        json.dumps(intel.emails_found),
                        intel.source,
                        1 if getattr(intel, "ok", True) else 0,
                        getattr(intel, "error", ""),
                        now_str,
                    ),
                )
        finally:
            conn.close()

    def enqueue_job(
        self,
        job_type: str,
        payload: Dict[str, Any],
        idempotency_key: Optional[str] = None,
        max_attempts: int = 3,
    ) -> Dict[str, Any]:
        job_id = str(uuid.uuid4())
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        conn = self._get_connection()
        try:
            with conn:
                if idempotency_key:
                    existing = conn.execute(
                        "SELECT id, status FROM jobs WHERE idempotency_key = ?",
                        (idempotency_key,),
                    ).fetchone()
                    if existing:
                        return {"id": existing["id"], "status": existing["status"], "created": False}

                conn.execute(
                    """
                    INSERT INTO jobs (id, job_type, payload_json, idempotency_key, status, attempts, max_attempts, next_run_at, created_at, updated_at)
                    VALUES (?, ?, ?, ?, 'queued', 0, ?, ?, ?, ?)
                    """,
                    (job_id, job_type, json.dumps(payload), idempotency_key, max_attempts, now_str, now_str, now_str),
                )
            return {"id": job_id, "status": "queued", "created": True}
        finally:
            conn.close()

    def claim_next_job(self) -> Optional[Dict[str, Any]]:
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        conn = self._get_connection()
        try:
            with conn:
                row = conn.execute(
                    """
                    SELECT * FROM jobs
                    WHERE status IN ('queued', 'retry') AND next_run_at <= ?
                    ORDER BY created_at ASC
                    LIMIT 1
                    """,
                    (now_str,),
                ).fetchone()
                if not row:
                    return None
                conn.execute(
                    """
                    UPDATE jobs
                    SET status = 'running', attempts = attempts + 1, updated_at = ?
                    WHERE id = ?
                    """,
                    (now_str, row["id"]),
                )
                job = dict(row)
                job["status"] = "running"
                job["attempts"] = int(row["attempts"]) + 1
                job["payload"] = json.loads(job.get("payload_json") or "{}")
                return job
        finally:
            conn.close()

    def complete_job(self, job_id: str, result: Optional[Dict[str, Any]] = None) -> None:
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        conn = self._get_connection()
        try:
            with conn:
                conn.execute(
                    """
                    UPDATE jobs
                    SET status = 'completed', result_json = ?, last_error = '', updated_at = ?
                    WHERE id = ?
                    """,
                    (json.dumps(result or {}), now_str, job_id),
                )
        finally:
            conn.close()

    def fail_job(self, job_id: str, error: str, attempts: int, max_attempts: int) -> str:
        now_dt = datetime.now(timezone.utc)
        if attempts >= max_attempts:
            new_status = "failed"
            next_run = now_dt
        else:
            new_status = "retry"
            backoff_seconds = min(30 * (2 ** (attempts - 1)), 900)
            next_run = now_dt + timedelta(seconds=backoff_seconds)

        conn = self._get_connection()
        try:
            with conn:
                conn.execute(
                    """
                    UPDATE jobs
                    SET status = ?, last_error = ?, next_run_at = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        new_status,
                        error[:1000],
                        next_run.strftime("%Y-%m-%d %H:%M:%S"),
                        now_dt.strftime("%Y-%m-%d %H:%M:%S"),
                        job_id,
                    ),
                )
        finally:
            conn.close()
        return new_status

    def list_jobs(self, limit: int = 25, status: Optional[str] = None) -> List[Dict[str, Any]]:
        conn = self._get_connection()
        try:
            if status:
                rows = conn.execute(
                    "SELECT * FROM jobs WHERE status = ? ORDER BY updated_at DESC LIMIT ?",
                    (status, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM jobs ORDER BY updated_at DESC LIMIT ?",
                    (limit,),
                ).fetchall()
            return [dict(r) for r in rows]
        finally:
            conn.close()

    def get_sent_today_count(self) -> int:
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        conn = self._get_connection()
        try:
            row = conn.execute(
                "SELECT count(*) FROM outbox WHERE status = 'sent' AND sent_at LIKE ?",
                (f"{today}%",),
            ).fetchone()
            return int(row[0]) if row else 0
        finally:
            conn.close()

    def get_job_counts(self) -> Dict[str, int]:
        conn = self._get_connection()
        try:
            rows = conn.execute("SELECT status, count(*) AS cnt FROM jobs GROUP BY status").fetchall()
            return {r["status"]: int(r["cnt"]) for r in rows}
        finally:
            conn.close()

    # ------------------------------------------------------------------
    # Suppressions & Stop-on-Reply Safety
    # ------------------------------------------------------------------

    def is_suppressed(self, email: str) -> bool:
        if not email:
            return False
        conn = self._get_connection()
        try:
            row = conn.execute(
                "SELECT 1 FROM suppressions WHERE lower(email) = lower(?) LIMIT 1",
                (email.strip(),),
            ).fetchone()
            return row is not None
        finally:
            conn.close()

    def add_suppression(self, email: str, reason: str = "opt_out", source: str = "manual") -> int:
        """Add an address to suppressions and cancel any unsent follow-ups for it."""
        clean_email = email.strip().lower()
        conn = self._get_connection()
        try:
            with conn:
                conn.execute(
                    """
                    INSERT INTO suppressions (email, reason, source)
                    VALUES (?, ?, ?)
                    ON CONFLICT(email) DO UPDATE SET reason=excluded.reason, source=excluded.source
                    """,
                    (clean_email, reason, source),
                )
                cur = conn.execute(
                    """
                    UPDATE outbox
                    SET status = 'cancelled_reply', error = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE lower(to_email) = ? AND status IN ('pending_review', 'approved')
                    """,
                    (f"suppressed: {reason}", clean_email),
                )
                return cur.rowcount
        finally:
            conn.close()

    def stop_on_reply(self, email: str, reason: str = "prospect_replied") -> int:
        """Halt all unsent sequence follow-ups when a prospect replies."""
        clean_email = email.strip().lower()
        conn = self._get_connection()
        try:
            with conn:
                cur = conn.execute(
                    """
                    UPDATE outbox
                    SET status = 'cancelled_reply', error = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE lower(to_email) = ? AND status IN ('pending_review', 'approved')
                    """,
                    (reason, clean_email),
                )
                return cur.rowcount
        finally:
            conn.close()

    def list_suppressions(self, limit: int = 50) -> List[Dict[str, Any]]:
        conn = self._get_connection()
        try:
            rows = conn.execute(
                "SELECT * FROM suppressions ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
            return [dict(r) for r in rows]
        finally:
            conn.close()
