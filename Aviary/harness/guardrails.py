"""Aviary Harness & AgentShield Guardrails
Adapted from ECC (Agent Harness Performance Optimization System by Affaan Mustafa).

Provides:
- Security Guardrail: Secret leak detection (API keys, private keys, tokens)
- Rule Registry: Access to common and python coding standards
- Quality Scan: Syntax and integrity verification
"""

import os
import re
from pathlib import Path
from dataclasses import dataclass, field
from typing import List, Dict, Any

from aviary.config import PROJECT_ROOT

HARNESS_ROOT = PROJECT_ROOT / "harness"
RULES_DIR = HARNESS_ROOT / "rules"
SKILLS_DIR = HARNESS_ROOT / "skills"
COMMANDS_DIR = HARNESS_ROOT / "commands"
AGENTS_DIR = HARNESS_ROOT / "agents"

# Secret patterns for AgentShield security scanning
SECRET_PATTERNS = [
    (r"sk-[a-zA-Z0-9]{32,}", "OpenAI API Key"),
    (r"sk-ant-[a-zA-Z0-9_-]{32,}", "Anthropic API Key"),
    (r"AIza[0-9A-Za-z-_]{35}", "Google API Key"),
    (r"-----BEGIN [A-Z ]*PRIVATE KEY-----", "Private Key"),
    (r"ghp_[a-zA-Z0-9]{36}", "GitHub Personal Access Token"),
    (r"glpat-[a-zA-Z0-9_-]{20}", "GitLab Personal Access Token"),
    (r"fc-[a-zA-Z0-9_-]{32,}", "Firecrawl / Crawler API Key"),
]

# Paths to ignore during scanning
IGNORED_DIRS = {".git", ".venv", "venv", "__pycache__", "node_modules", "dist", "build", "temp_ecc", "personas", "crawler", "outreach", "LICENSES", "docs"}
IGNORED_FILES = {".env.example", "package-lock.json", "yarn.lock", "THIRD_PARTY_NOTICES.md"}

@dataclass
class ScanFinding:
    file_path: str
    line_number: int
    finding_type: str
    description: str
    severity: str = "HIGH"

class HarnessEngine:
    def __init__(self, root_dir: Path = PROJECT_ROOT):
        self.root_dir = root_dir
        self.rules_dir = RULES_DIR
        self.skills_dir = SKILLS_DIR

    def get_rules_summary(self) -> Dict[str, List[str]]:
        """Return all available harness rules."""
        summary = {}
        if not self.rules_dir.exists():
            return summary

        for category_dir in self.rules_dir.iterdir():
            if category_dir.is_dir():
                rules = [f.stem for f in category_dir.glob("*.md")]
                if rules:
                    summary[category_dir.name] = sorted(rules)
        return summary

    def get_skills_summary(self) -> List[str]:
        """Return all available harness skills."""
        if not self.skills_dir.exists():
            return []
        return sorted([d.name for d in self.skills_dir.iterdir() if d.is_dir()])

    def get_commands_summary(self) -> List[str]:
        """Return all available harness commands."""
        if not COMMANDS_DIR.exists():
            return []
        return sorted([f.stem for f in COMMANDS_DIR.glob("*.md")])

    def get_agents_summary(self) -> List[str]:
        """Return all available harness agents."""
        if not AGENTS_DIR.exists():
            return []
        return sorted([f.stem for f in AGENTS_DIR.glob("*.md")])

    def scan_security(self) -> List[ScanFinding]:
        """Scan workspace for secret leaks and security violations (AgentShield)."""
        findings = []

        for root, dirs, files in os.walk(self.root_dir):
            dirs[:] = [d for d in dirs if d not in IGNORED_DIRS]

            for file in files:
                if file in IGNORED_FILES or file.endswith((".pyc", ".png", ".jpg", ".svg", ".zip", ".db")):
                    continue

                full_path = Path(root) / file
                rel_path = full_path.relative_to(self.root_dir)

                # Flag committed .env files (non-example)
                if file == ".env" or (file.endswith(".env") and not file.endswith(".env.example")):
                    findings.append(ScanFinding(
                        file_path=str(rel_path),
                        line_number=1,
                        finding_type="Secret Exposure Risk",
                        description="Live .env file detected. Ensure it is excluded in .gitignore",
                        severity="CRITICAL"
                    ))
                    continue

                try:
                    content = full_path.read_text(encoding="utf-8", errors="ignore")
                except Exception:
                    continue

                for line_idx, line in enumerate(content.splitlines(), start=1):
                    # Skip commented examples
                    if line.strip().startswith("#") and "example" in line.lower():
                        continue

                    for pattern, label in SECRET_PATTERNS:
                        match = re.search(pattern, line)
                        if match:
                            findings.append(ScanFinding(
                                file_path=str(rel_path),
                                line_number=line_idx,
                                finding_type=label,
                                description=f"Potential live secret found matching {label}",
                                severity="HIGH"
                            ))

        return findings

    def validate_outreach(
        self,
        subject: str,
        body: str,
        to_email: str,
        sent_today: int = 0,
        daily_cap: int = 25,
    ) -> Dict[str, Any]:
        """Pre-staging runtime guardrail check for generated outreach."""
        issues: List[str] = []

        if sent_today >= daily_cap:
            issues.append(f"daily_cap_reached ({sent_today}/{daily_cap})")

        if not to_email or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", to_email):
            issues.append(f"invalid_email ({to_email!r})")

        if not subject or len(subject.strip()) < 3:
            issues.append("subject_too_short")

        if not body or len(body.strip()) < 20:
            issues.append("body_too_short")

        combined = f"{subject}\n{body}"
        for pattern, label in SECRET_PATTERNS:
            if re.search(pattern, combined):
                issues.append(f"secret_leak_in_draft ({label})")

        return {"ok": len(issues) == 0, "issues": issues}
