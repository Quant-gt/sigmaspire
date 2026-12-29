"""Aviary Deterministic Pre-Send Gate, Prompt Fencing & MCP Bridge.

Provides:
1. Deterministic pre-send gate (banned phrases, word/subject/link caps, merge tags)
2. Untrusted content fencing (prompt-injection defense around scraped text)
3. Humanizer skill loader
4. MCP server launcher (`aviary mcp`)
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

from aviary.config import OUTREACH_DIR


def _ensure_outreach_on_path() -> None:
    outreach_str = str(OUTREACH_DIR)
    if outreach_str not in sys.path:
        sys.path.insert(0, outreach_str)


class AviaryGateBridge:
    """Thin adapter exposing Aviary's pre-send gate, prompt defense, humanizer, and MCP server."""

    def __init__(self, outreach_dir: Path = OUTREACH_DIR):
        self.outreach_dir = outreach_dir

    # ------------------------------------------------------------------
    # 1. Deterministic Pre-Send Gate
    # ------------------------------------------------------------------

    def check_gate(self, subject: str, body: str, to_email: str) -> Dict[str, Any]:
        """Run deterministic pre-send checks on a draft email."""
        _ensure_outreach_on_path()
        from sellbird import gate

        reasons: List[str] = []
        clean_email = (to_email or "").strip()
        if not gate.EMAIL_RE.match(clean_email):
            reasons.append(f"invalid_email ({clean_email})")

        clean_subj = (subject or "").strip()
        if not clean_subj:
            reasons.append("empty_subject")
        elif len(clean_subj) > gate.MAX_SUBJECT_LEN:
            reasons.append(f"subject_too_long ({len(clean_subj)}>{gate.MAX_SUBJECT_LEN})")

        clean_body = (body or "").strip()
        word_count = len(clean_body.split())
        if word_count > gate.MAX_BODY_WORDS:
            reasons.append(f"body_too_long ({word_count}>{gate.MAX_BODY_WORDS} words)")

        links = gate.URL_RE.findall(clean_body)
        if len(links) > gate.MAX_LINKS:
            reasons.append(f"too_many_links ({len(links)}>{gate.MAX_LINKS})")

        if gate.MERGE_TAG_RE.search(f"{clean_subj}\n{clean_body}"):
            reasons.append("unresolved_merge_tag")

        low = f"{clean_subj}\n{clean_body}".lower()
        for phrase in gate.BANNED_PHRASES:
            if phrase in low:
                reasons.append(f"banned_phrase ({phrase})")
                break

        return {"ok": len(reasons) == 0, "reasons": reasons, "word_count": word_count, "link_count": len(links)}

    # ------------------------------------------------------------------
    # 2. Untrusted-Content Fencing
    # ------------------------------------------------------------------

    def fence_untrusted(self, text: str, source: str = "website") -> str:
        """Wrap external scraped text so planted instructions cannot escape."""
        _ensure_outreach_on_path()
        from sellbird.untrusted import fence

        return fence(text, source=source)

    def untrusted_rule(self) -> str:
        _ensure_outreach_on_path()
        from sellbird.untrusted import UNTRUSTED_RULE

        return UNTRUSTED_RULE

    # ------------------------------------------------------------------
    # 3. Humanizer Skill Loader
    # ------------------------------------------------------------------

    def load_humanizer_skill(self, path: Optional[Path] = None) -> str:
        """Load the operator's Humanizer SKILL.md instructions (empty string if missing)."""
        _ensure_outreach_on_path()
        from sellbird.humanize import load_skill

        return load_skill(path=path)

    # ------------------------------------------------------------------
    # 4. MCP Server Launcher
    # ------------------------------------------------------------------

    def launch_mcp(self) -> subprocess.CompletedProcess:
        """Run Aviary's stdio MCP server for Claude Desktop / Cursor / Codex."""
        return subprocess.run(
            [sys.executable, "-m", "sellbird.cli", "mcp"],
            cwd=str(self.outreach_dir),
        )
