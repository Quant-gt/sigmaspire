# Design skills — merged working reference

Distilled from four cloned repos. This file is the operative version; the repos under
`/home/user/skills/` are the source of truth for anything not captured here.

| Repo | Path | What it uniquely contributes |
|---|---|---|
| `emilkowalski/skills` | `skills/emil` | Motion. Decision *order*, exact curves/durations, interruption, review standards. |
| `pbakaus/impeccable` | `skills/impeccable` | Craft floor + **a working anti-pattern detector** (the 20k lines `design-craft` omitted). |
| `Leonxlnx/taste-skill` | `skills/taste` | Brief inference, three dials, anti-slop AI tells, redesign protocol. |
| `nextlevelbuilder/ui-ux-pro-max` | `skills/uiuxpromax` | Lookup CSVs (84 styles, 192 palettes, 74 pairings) + UX/a11y checklists. Use as a *menu*, never a default. |

---

## 0. The detector is the headline capability

`design-craft` documented a `reference/` tree it did not ship and explicitly excluded the
detector scripts. Both are present in `pbakaus/impeccable`. This converts design review from
opinion into a measurement.

### Setup (already done in this workspace; do not re-derive)

```bash
# puppeteer is an OPTIONAL dep, so npm silently skips it on failure.
# v25 requires Node >=22; this box runs Node 20 -> pin v23.
cd /home/user/skills/impeccable
PUPPETEER_SKIP_DOWNLOAD=1 npm install puppeteer@23 --save-optional
npx --no-install puppeteer browsers install chrome-headless-shell
pip install playwright && python3 -m playwright install-deps chromium   # supplies libnss3/libnspr4
```

### Run it

```bash
cd /home/user/skills/impeccable/.agents/skills/impeccable
export PUPPETEER_EXECUTABLE_PATH=/home/user/.cache/puppeteer/chrome-headless-shell/linux-131.0.6778.204/chrome-headless-shell-linux64/chrome-headless-shell

node scripts/detect.mjs <files-or-dirs>              # static: regex/CSS pass
node scripts/detect.mjs http://localhost:3000/       # browser: full computed-style pass
node scripts/detect.mjs <url> --viewport 390x844     # mobile pass — catches different bugs
node scripts/detect.mjs <url> --json --scope type    # machine-readable / domain-scoped
```

**Findings print to stderr.** Capture with `2>&1` or you will get an empty file.
The browser pass is worth ~25× the static pass (307 findings vs 2 on the same code).

### Rules it enforces that prose skills state but cannot check

`undersized-ui-text` (11px floor for functional text; 10px only for non-interactive legal
smallprint) · `low-contrast` (4.5:1 body, computed against the *actual* stacked background,
and it resolves opacity stacks) · `cream-palette` (warm off-white as the reflex "tasteful AI"
surface; fires when `min(r,g,b)≥209 ∧ r≥g≥b ∧ 6≤r-b≤48`) · `kicker-above-heading` (outright
ban) · `side-tab` (one-side border ≥3px, or ≥2px with radius) · `cramped-padding` ·
`line-length` · `tiny-text` · `all-caps-body` · `codex-grid-background` · `bounce-easing` ·
`oversized-h1`.

---

## 1. Order of operations

1. **Design Read** — one line: who, what job, what it must feel like. Then mode:
   *Persuade / Experience* (marketing) vs *Operate / Read* (product). Max one question.
2. **Dials, 1–10** — VARIANCE (how far from category norm), MOTION, DENSITY.
   Regulated/trust-first ≈ 3–4 / 2–3 / 4–5. Deviate deliberately, and say why.
3. **Commit the world** — type, colour, composition, texture. Bold goes here: it is static
   and cheap. This is how a low-motion product still reads as distinctive.
4. **Build.**
5. **Measure** — run the detector (desktop + mobile), then the a11y sweep. Fix. Re-run.
6. **Verify visually** — screenshot and actually look. The detector cannot see ugly.

---

## 2. Craft floor (impeccable)

- Contrast ≥4.5:1 body, ≥3:1 large. On coloured surfaces, tint secondary text from that
  hue — never neutral grey.
- Body measure 65–75ch. **`ch` overruns**: a `max-w-[75ch]` container measured ~104 real
  chars. Budget ~62–68ch when the detector is the judge.
- Tracking floor −0.04em; −0.02 to −0.03em usually reads better. Display max 6rem.
- **Border OR shadow, never both** (1px border under a soft shadow = the ghost card).
- Shadows need offset *and* blur. A zero-offset coloured halo is decoration.
- More space above a heading than below it.
- **Theme the browser surfaces you did not draw**: selection, caret, scrollbars, focus rings,
  underline offset, tabular numerals. Cheapest signal that a page was built, not assembled.
- Copy: controls name their action; errors name the problem *and* the recovery.

### Refuse (category defaults, not laws — the brief can earn them back)

Icon+heading+text card triplets as page structure · nested cards · hero-metric template ·
**kicker/eyebrow above a heading (hard ban, no brief earns it)** · decorative 01/02/03 section
numbers · gradient text · glass/blur as decoration · coloured side-border >1px · hard offset
shadows outside real neobrutalism · sparklines/progress-rings as filler · monospace as a
"technical" costume · system display faces (Impact, Arial Black) as a brand voice · emoji as
icons · **`feTurbulence` grain and sketch-style SVG** (reads amateur) · `repeating-linear-gradient`
stripes and grid overlays *unless* there is a real canvas/map/blueprint/measuring surface
under them · light-vs-dark chosen by category rather than by use scene.

---

## 3. Motion (emil)

**Gate first — the correct output is often zero lines.**

| Frequency | Decision |
|---|---|
| 100+/day (keyboard shortcuts, command palette) | **Never animate** |
| Tens/day (hover, list nav) | Near-imperceptible or nothing |
| Occasional (modal, drawer, toast) | Standard |
| Rare/first-run (onboarding, success) | The delight budget |

Keyboard-initiated actions are a disqualifier, not a judgment call. Then **name the purpose** —
feedback / spatial consistency / state indication / preventing a jarring change / explanation /
delight. Can't name it, don't build it. Data the user is reading must not move for style.

**Cheapest tool that works:** CSS transition → `@starting-style` → CSS animation (runs off the
main thread, beats JS under load) → WAAPI → Motion (springs, layout, exit, gestures).

```css
--ease-out:    cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

Press 100–160ms · tooltip 125–200ms · dropdown 150–250ms · modal/drawer 200–500ms.
**UI stays <300ms.** Never `ease-in` on UI. Never `scale(0)` — start 0.9–0.97 + opacity 0.
`transform`/`opacity` only (`clip-path` sanctioned; `height` tolerated for accordions).
`transform-origin` at the trigger for anchored popovers; modals exempt.
Transitions (not keyframes) for rapidly-fired elements — they retarget instead of restarting.
Exit the way you entered. Stagger 30–80ms. Springs: `bounce` 0.1–0.3, mostly avoid in UI.

**Ships with the animation, never as a follow-up:**
```css
@media (prefers-reduced-motion: reduce) { /* gentler, NOT zero — keep opacity, drop movement */ }
@media (hover: hover) and (pointer: fine) { /* touch fires false hovers on tap */ }
```

---

## 4. Anti-slop (taste)

No em-dashes in UI copy · one accent colour · no AI-purple gradients · no centered-hero-plus-
gradient-blob · no three equal icon cards · no gradient text · no nested cards · no emoji icons ·
no scroll cues · no `transition: all` · no scroll listeners · `min-h-[100dvh]` never `h-screen` ·
**never converge on Space Grotesk** (nor Inter/Roboto/Arial/system as the display voice).

---

## 5. UX + a11y checklist (ui-ux-pro-max)

Touch targets ≥44×44px ideal, **24px hard floor**, ≥8px apart — measure at 390px width, not
desktop. Never signal by colour alone (pair with icon, text, or shape). Sequential headings,
exactly one `h1` per page. `aria-label` on icon-only buttons. Labels tied to inputs.
`role=alert`/`aria-live` for errors. Tab order matches visual order. Respect
`prefers-reduced-motion`.

Its CSVs are a **menu to browse, not a source of defaults** — its top-ranked pairings are
Playfair+Inter and Space Grotesk+DM Sans, which the other three skills explicitly ban.

### Reusable audit script

`/tmp/a11y.py` — Playwright, 390×844, walks every route and reports undersized targets,
unlabelled controls, and heading-hierarchy skips.

---

## 6. Applied to SigmaSpire — what the audit actually changed

Baseline **307 findings** across 7 pages → **0** across 12 pages, desktop *and* mobile.

| Finding | Count | Root cause | Fix |
|---|---|---|---|
| `undersized-ui-text` | 211 | `.label`/`.chip` at 10px | → 11px, tracking eased .13→.12em |
| `low-contrast` | 74 | `--ink-3 #7D7867` = 3.3–3.8:1; `--accent`/`--down`/`--warn` failed as text | recomputed every token to clear 4.5:1 on **all three** paper stocks |
| `cramped-padding` | 8 | children flush against tape/rail/well borders | real vertical inset |
| `cream-palette` | 7 | `--paper #F2EFE6` (warmth 12) | → `#EDECE8` (warmth 5): cooler, closer to real newsprint, clears the rule |
| `side-tab` | 2 | 3px accent borders on legal notices + pricing | rule above **and** below; pricing 3px→2px |
| `kicker-above-heading` | 2 | "Lead Story" / "The Difference" | deleted; headings carry themselves |
| `line-length` | 2 | unbounded prose; `ch` overrun | explicit `max-w-[62ch]` |
| `all-caps-body` | 1 | `.label` uppercasing a 33-char dateline | normal-case mono |
| `tiny-text` | 1 | 11px legal meta line | → 12px |

Plus, beyond the detector: `feTurbulence` grain and the halftone block removed (named amateur
tells); disabled buttons re-expressed as muted ink on recessed stock instead of `opacity:.38`
(which crushed contrast to 1.1:1); marquee hover-pause gated behind `(hover: hover)`;
`SectionHead` promoted `h2`→`h1` so interior pages have a document title; marketplace `h3`→`h2`
to close a hierarchy skip; ~11 tap targets raised above 24px.

**Design verdict:** every change made it better. Dropping the kickers strengthened the
headlines, the cooler stock reads more like real newsprint than the warm cream did, and the
11px floor improved the scanner without weakening its hierarchy. The bans on grain and
sketch-SVG are also a useful correction to my prior instinct that "atmosphere" requires
applied texture — the paper colour, the hairline rules and the type carry it.

**Gates after all edits:** frontend `tsc --noEmit` clean · backend **147/147** · 17/17 static
routes build.
