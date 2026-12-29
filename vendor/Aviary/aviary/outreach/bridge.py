import os
import uuid
import sqlite3
from datetime import datetime, timezone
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

                now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

                # 3. Stage Email 1 into Outbox
                outbox_id_1 = str(uuid.uuid4())
                conn.execute("""
                INSERT INTO outbox (id, campaign_id, prospect_id, step, kind, to_email, subject, body, status, send_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    outbox_id_1,
                    "aviary_outreach",
                    prospect_id,
                    1,
                    "sequence",
                    contact_email,
                    sequence.subject,
                    sequence.email_1_body,
                    "pending_review",
                    now_str
                ))
                outbox_ids.append(outbox_id_1)

                # 4. Stage Follow-up Email 2 into Outbox
                outbox_id_2 = str(uuid.uuid4())
                conn.execute("""
                INSERT INTO outbox (id, campaign_id, prospect_id, step, kind, to_email, subject, body, status, send_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    outbox_id_2,
                    "aviary_outreach",
                    prospect_id,
                    2,
                    "sequence",
                    contact_email,
                    f"Re: {sequence.subject}",
                    sequence.email_2_body,
                    "pending_review",
                    now_str
                ))
                outbox_ids.append(outbox_id_2)

            return {
                "company_id": company_id,
                "prospect_id": prospect_id,
                "email": contact_email,
                "outbox_ids": outbox_ids,
                "status": "staged_in_aviary_outbox"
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
