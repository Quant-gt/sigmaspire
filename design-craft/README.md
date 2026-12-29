# Design Craft

A single design skill merged from three open-source design skills — one opinionated system for designing, refining, reviewing, and animating frontend interfaces at a high craft bar.

## Sources

| Repo | Author | What it contributed | License |
|---|---|---|---|
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski | Animation decision framework, easing/duration/spring values, gesture physics (Apple fluid interfaces), motion review/audit/opportunity workflows, component library picks, prototype-variant workflow, animation vocabulary | MIT |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Visitor modes (Persuade/Operate/Read/Experience), refinement commands (bolder, quieter, distill, colorize, typeset, layout, clarify, delight, overdrive…), the craft floor (verify/refuse), harden/onboard/adapt/polish operations | Apache-2.0 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | Brief inference / Design Read, the three dials (variance/motion/density), design-system map, anti-slop AI tells (em-dash ban, eyebrow restraint, theme lock…), scroll-motion skeletons, pre-flight checklist, redesign protocol | MIT |

Full attribution and license texts: [ATTRIBUTION.md](ATTRIBUTION.md).

## Structure

```
design-craft/
├── SKILL.md                              ← the skill: philosophy, brief reading, non-negotiables, routing, pre-flight
└── reference/                            ← progressive disclosure; load per task
    ├── motion.md                         ← full motion doctrine: gates, values, springs, gestures, scroll discipline
    ├── motion-recipes.md                 ← ready implementations: buttons, dropdowns, tooltips, modals, drawers, toasts, sticky-stack…
    ├── vocabulary.md                     ← "what's this effect called?" glossary + named UI patterns to design with
    ├── anti-patterns.md                  ← the craft floor (verify) + merged AI-slop tell list (refuse)
    ├── operations.md                     ← playbooks: new-work, bolder, quieter, distill, colorize, typeset, layout,
    │                                       clarify, delight, onboard, overdrive, harden, adapt, critique, polish,
    │                                       extract, redesign, loved-component principles
    ├── review-and-audit.md               ← diff-review format, codebase audit→plans workflow, opportunity finding
    ├── libraries-and-systems.md          ← curated library picks + official design-system map + stack defaults
    ├── prototyping.md                    ← divergent-variant picker workflow
    ├── image-to-code.md                  ← image-first workflow: generate → analyze → implement faithfully
    ├── brandkit.md                       ← brand-identity board & logo-system generation protocol
    └── styles/                           ← committed-aesthetic protocols (load on matching Design Read)
        ├── minimalist.md                 ← premium utilitarian / Notion-adjacent document style
        ├── brutalist.md                  ← Swiss industrial print & CRT tactical telemetry
        └── soft.md                       ← Awwwards-tier agency premium (double-bezel, cinematic glass)
```

## Use

Drop the `design-craft/` folder into your agent's skills directory (e.g. `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.gemini/skills/`), or paste `SKILL.md`'s content wherever your tool reads system instructions. The agent loads reference files on demand per task — start from SKILL.md and follow its routing table.

## What was deliberately left out

- **Impeccable's scripts** (browser-based anti-pattern detectors, live-iteration harness, context loaders ~20k lines, duplicated per platform). The merged skill is pure knowledge/rules that works in any harness. If you want automated deterministic detection and live browser mode, install [impeccable](https://github.com/pbakaus/impeccable) itself alongside — the rules those scripts enforce are already in `reference/anti-patterns.md`.
- **Taste-skill's style protocols and image workflows are INCLUDED** (user-selected) as `reference/styles/*.md`, `reference/image-to-code.md`, and `reference/brandkit.md` — condensed for repetition (not fidelity) and cross-linked to the merged core.
- **Repo/marketing assets** (banners, sponsor scripts, research notes, marketplace configs).

The design knowledge was merged and deduplicated, not concatenated: overlapping rules (e.g. eyebrows/kickers, gradient text, `transition: all`, GPU-only properties, reduced-motion) are stated once; complementary material (Emil's motion depth × Impeccable's command breadth × Taste's anti-slop guardrails) is cross-linked through a single routing table in SKILL.md.
