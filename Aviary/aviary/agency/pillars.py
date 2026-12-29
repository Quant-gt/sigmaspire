"""Aviary's seven-pillar model.

The 268 agency personas originate from 18 practice directories. Aviary
organizes those practices into seven product pillars. The mapping is Aviary's
own; the underlying persona files keep their original practice names.
"""

from __future__ import annotations
from typing import Dict, List, Any

PILLARS = [
    {
        "id": "sales",
        "title": "Sales",
        "practices": ["sales", "finance"],
        "summary": "Pipeline, discovery, deal strategy, and the revenue numbers behind them.",
    },
    {
        "id": "marketing",
        "title": "Marketing",
        "practices": ["marketing", "paid-media", "design"],
        "summary": "Brand, content, growth, and paid acquisition across every channel.",
    },
    {
        "id": "product",
        "title": "Product",
        "practices": ["product", "project-management", "support", "research"],
        "summary": "Discovery, delivery, and the operating rhythm that ships product.",
    },
    {
        "id": "engineering",
        "title": "Engineering",
        "practices": ["engineering", "game-development"],
        "summary": "Design, build, and maintain software architectures and infrastructure.",
    },
    {
        "id": "harness",
        "title": "Harness & Guardrails",
        "practices": ["testing", "security", "harness"],
        "summary": "Agent runtime performance, testing loops, security guardrails, and quality rulebooks.",
    },
    {
        "id": "scraper",
        "title": "Web Scraper & Crawler",
        "practices": ["gis", "spatial-computing"],
        "summary": "Acquire, parse, and structure web and spatial data at scale.",
    },
    {
        "id": "outreach",
        "title": "Outreach Engine & CRM",
        "practices": ["specialized", "academic", "healthcare"],
        "summary": "Find the right people, write the message, send it, and manage the relationship.",
    },
]

DIVISION_TO_PILLAR = {
    practice: pillar["id"] for pillar in PILLARS for practice in pillar["practices"]
}

NON_PERSONA_DIRS = {"examples", "strategy", "integrations"}


def pillar_for(division: str) -> str:
    return DIVISION_TO_PILLAR.get(division, "outreach")


def pillar_counts(personas: List[Any]) -> Dict[str, int]:
    counts = {p["id"]: 0 for p in PILLARS}
    for persona in personas:
        p_id = getattr(persona, "pillar", None) or pillar_for(getattr(persona, "category", ""))
        if p_id in counts:
            counts[p_id] += 1
        else:
            counts["outreach"] += 1
    return counts
