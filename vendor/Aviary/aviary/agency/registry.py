import re
from pathlib import Path
from dataclasses import dataclass
from typing import Optional, List, Dict
import yaml

from aviary.config import PERSONAS_DIR
from aviary.agency.pillars import pillar_for

@dataclass
class AviaryPersona:
    id: str
    name: str
    category: str
    description: str
    emoji: str = "🤖"
    vibe: str = ""
    color: str = "#4F46E5"
    prompt: str = ""
    file_path: Optional[Path] = None
    pillar: str = ""

class PersonaRegistry:
    def __init__(self, personas_dir: Path = PERSONAS_DIR):
        self.personas_dir = personas_dir
        self._cache: Dict[str, AviaryPersona] = {}
        self._load_all()

    def _load_all(self):
        if not self.personas_dir.exists():
            return

        for md_file in self.personas_dir.glob("*/*.md"):
            agent = self._parse_persona_file(md_file)
            if agent:
                self._cache[agent.id] = agent

    def _parse_persona_file(self, file_path: Path) -> Optional[AviaryPersona]:
        try:
            content = file_path.read_text(encoding="utf-8")
        except Exception:
            return None

        # Parse YAML frontmatter
        fm_match = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", content, re.DOTALL)
        if not fm_match:
            return None

        fm_text, body = fm_match.groups()
        try:
            meta = yaml.safe_load(fm_text) or {}
        except Exception:
            meta = {}

        agent_id = file_path.stem
        category = file_path.parent.name

        return AviaryPersona(
            id=agent_id,
            name=meta.get("name", agent_id),
            category=category,
            description=meta.get("description", "").strip(),
            emoji=meta.get("emoji", "🤖"),
            vibe=meta.get("vibe", "").strip(),
            color=meta.get("color", "#4F46E5"),
            prompt=body.strip(),
            file_path=file_path,
            pillar=pillar_for(category)
        )

    def list_personas(self, category: Optional[str] = None) -> List[AviaryPersona]:
        agents = list(self._cache.values())
        if category:
            agents = [a for a in agents if a.category.lower() == category.lower()]
        return sorted(agents, key=lambda a: (a.category, a.id))

    def get_persona(self, persona_id: str) -> Optional[AviaryPersona]:
        if persona_id in self._cache:
            return self._cache[persona_id]
        clean_id = persona_id.lower().replace(".md", "").strip()
        for k, v in self._cache.items():
            if k.lower() == clean_id or v.name.lower() == clean_id:
                return v
        return None

    def get_sales_personas(self) -> List[AviaryPersona]:
        return self.list_personas(category="sales")

    def get_categories(self) -> List[str]:
        return sorted(list({a.category for a in self._cache.values()}))
