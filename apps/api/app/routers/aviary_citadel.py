# apps/api/app/routers/aviary_citadel.py
# Citadel-only integration exposing Aviary's 7 Pillars & Agency Personas.

from __future__ import annotations

from pathlib import Path
import sys
from typing import Optional
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/api/v1/citadel/aviary", tags=["Citadel Aviary"])

REPO_ROOT = Path(__file__).resolve().parents[4]
AVIARY_ROOT = REPO_ROOT / "Aviary"


def _load_aviary():
    if not AVIARY_ROOT.exists():
        raise HTTPException(
            status_code=503,
            detail="Aviary repository not found at workspace root.",
        )
    aviary_str = str(AVIARY_ROOT)
    if aviary_str not in sys.path:
        sys.path.insert(0, aviary_str)
    from aviary.agency.pillars import PILLARS, pillar_counts
    from aviary.agency.registry import PersonaRegistry

    return PILLARS, pillar_counts, PersonaRegistry


@router.get("/pillars")
async def get_aviary_pillars():
    """Returns Aviary's 7 product pillars with live persona counts."""
    PILLARS, pillar_counts, PersonaRegistry = _load_aviary()
    registry = PersonaRegistry(AVIARY_ROOT / "personas")
    personas = registry.list_personas()
    counts = pillar_counts(personas)
    return {
        "total_personas": len(personas),
        "pillars": [
            {
                **p,
                "persona_count": counts.get(p["id"], 0),
            }
            for p in PILLARS
        ],
    }


@router.get("/personas")
async def list_aviary_personas(
    pillar: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    limit: int = Query(default=24, ge=1, le=100),
):
    """Lists Aviary personas filtered by pillar and/or search query."""
    _, _, PersonaRegistry = _load_aviary()
    registry = PersonaRegistry(AVIARY_ROOT / "personas")
    personas = registry.list_personas()
    if pillar:
        personas = [p for p in personas if p.pillar.lower() == pillar.lower()]
    if q:
        needle = q.lower()
        personas = [
            p
            for p in personas
            if needle in p.id.lower()
            or needle in p.name.lower()
            or needle in p.description.lower()
        ]
    return {
        "total": len(personas),
        "personas": [
            {
                "id": p.id,
                "name": p.name,
                "pillar": p.pillar,
                "category": p.category,
                "emoji": p.emoji,
                "description": p.description,
                "vibe": p.vibe,
            }
            for p in personas[:limit]
        ],
    }


@router.get("/personas/{persona_id}")
async def get_aviary_persona(persona_id: str):
    """Returns a single Aviary persona including its directive prompt."""
    _, _, PersonaRegistry = _load_aviary()
    registry = PersonaRegistry(AVIARY_ROOT / "personas")
    persona = registry.get_persona(persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail=f"Persona '{persona_id}' not found")
    return {
        "id": persona.id,
        "name": persona.name,
        "pillar": persona.pillar,
        "category": persona.category,
        "emoji": persona.emoji,
        "description": persona.description,
        "vibe": persona.vibe,
        "prompt": persona.prompt,
    }
