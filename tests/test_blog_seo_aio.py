# tests/test_blog_seo_aio.py
# Verification Test Suite for 10 New Humanized, AIO-ready, SEO-optimized Blogs

import json
import re
import subprocess
import pytest

def load_blogs_batch2():
    cmd = [
        "node",
        "-e",
        "const { blogsBatch2 } = require('./sigmaspire/frontend/lib/blogs_batch2.ts'); console.log(JSON.stringify(blogsBatch2));"
    ]
    raw = subprocess.check_output(cmd, text=True)
    return json.loads(raw)

blogsBatch2 = load_blogs_batch2()

BANNED_WORDS = [
    r"\bdelve\b", r"\btapestry\b", r"\bpivotal\b", r"\bunderscore\b", r"\blandscape\b",
    r"\bfoster\b", r"\btestament\b", r"\bcrucial\b", r"\brobust\b", r"\bseamless\b",
    r"\bcomprehensive\b", r"\bcutting-edge\b", r"\binnovative\b", r"\brevolutionary\b",
    r"\bleverage\b", r"\bmoreover\b", r"\bfurthermore\b", r"\bin conclusion\b",
    r"\bin summary\b", r"\bit's important to note\b", r"\bit's worth noting\b",
    r"\badditionally\b", r"\btherefore\b", r"\bthus\b"
]


def test_ten_blogs_count_and_uniqueness():
    assert len(blogsBatch2) == 10
    slugs = [b["slug"] for b in blogsBatch2]
    assert len(set(slugs)) == 10


def test_blog_word_counts_and_structure():
    for b in blogsBatch2:
        # Strip HTML tags
        clean_text = re.sub(r"<[^>]+>", " ", b["content"])
        words = [w for w in clean_text.split() if w.strip()]
        word_count = len(words)
        assert 800 <= word_count <= 1000, f"Blog '{b['slug']}' word count ({word_count}) not in 800-1000 range"

        # Check required metadata
        assert b["slug"].strip() != ""
        assert b["title"].strip() != ""
        assert b["excerpt"].strip() != ""
        assert b["seoTitle"].strip() != ""
        assert b["seoDesc"].strip() != ""
        assert len(b["keywords"]) >= 3
        assert 30 <= len(b["aeoAnswer"].split()) <= 75, f"AEO answer in '{b['slug']}' is not concise"
        assert len(b.get("faq", [])) >= 2


def test_zero_ai_tells_humanizer_compliance():
    for b in blogsBatch2:
        full_text = f"{b['title']} {b['excerpt']} {b['content']} {b['aeoAnswer']}".lower()
        for pattern in BANNED_WORDS:
            matches = re.findall(pattern, full_text)
            assert not matches, f"Blog '{b['slug']}' contains banned AI word '{matches[0]}'"


def test_randomized_dates_in_2026():
    dates = [b["date"] for b in blogsBatch2]
    # Check all are in 2026
    for d in dates:
        assert d.startswith("2026-"), f"Date {d} is not in 2026"
    # Ensure they are randomized across at least 8 distinct dates
    assert len(set(dates)) >= 8
