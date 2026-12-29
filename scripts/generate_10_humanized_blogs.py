# scripts/generate_10_humanized_blogs.py
# Generates 10 Humanized, AIO-ready, SEO-optimized blog posts for SigmaSpire

import json
import re

BANNED_WORDS = [
    r"\bdelve\b", r"\btapestry\b", r"\bpivotal\b", r"\bunderscore\b", r"\blandscape\b",
    r"\bfoster\b", r"\btestament\b", r"\bcrucial\b", r"\brobust\b", r"\bseamless\b",
    r"\bcomprehensive\b", r"\bcutting-edge\b", r"\binnovative\b", r"\brevolutionary\b",
    r"\bleverage\b", r"\bmoreover\b", r"\bfurthermore\b", r"\bin conclusion\b",
    r"\bin summary\b", r"\bit's important to note\b", r"\bit's worth noting\b",
    r"\badditionally\b", r"\btherefore\b", r"\bthus\b"
]

def check_humanizer_rules(text: str) -> list[str]:
    violations = []
    text_lower = text.lower()
    for pattern in BANNED_WORDS:
        found = re.findall(pattern, text_lower)
        if found:
            violations.append(f"Found banned word: {found[0]}")
    return violations

print("Humanizer validator script initialized.")
