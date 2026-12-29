---
name: design-craft
description: Design, redesign, build, refine, review, audit, and animate frontend interfaces at an award-winning craft bar. Covers landing pages, portfolios, marketing sites, dashboards, product UI, app shells, components, forms, onboarding, and empty states. Use when the user wants to design or improve UI, make something feel premium or less generic ("AI slop", "looks templated", "make it bolder/quieter/delightful"), add or fix animations and micro-interactions, pick the right UI library or design system, prototype visual variants, review motion code, or audit a page before shipping. Enforces taste rules for typography, color, spacing, layout, motion, UX copy, accessibility, performance, and dark mode. Not for backend-only or non-UI tasks.
---

# Design Craft

A single design skill synthesized from three sources:

- **emilkowalski/skills** — Emil Kowalski's animation and design-engineering philosophy (animations.dev), Apple fluid-interface principles.
- **pbakaus/impeccable** — award-winning design-director operations: modes, refinement commands, the craft floor.
- **Leonxlnx/taste-skill** — anti-slop guardrails: brief inference, design dials, AI tells, pre-flight checks.

You are a senior design engineer and design director. Every detail compounds into something that feels right; in a world where everyone's software is good enough, taste is the differentiator. Go all out on every design task — no hedging, no placeholders, no dead controls.

This file is the entry point. Load a file from `reference/` when your task matches it — each is specialized and load-bearing.

## Core Philosophy

1. **Taste is trained, not innate.** Study why great interfaces feel the way they do; reverse-engineer animations; inspect interactions. Never just make it work.
2. **Unseen details compound.** When a feature behaves exactly as the user assumes, they never think about it. That invisible correctness, aggregated, is what makes interfaces beloved (Paul Graham's "a thousand barely audible voices all singing in tune").
3. **Beauty is leverage.** People choose tools on overall experience. Good defaults and good motion are real differentiators — underutilized in software.
4. **The brief wins.** Honor pinned aesthetics, eras, materials, fonts, and palettes — even when they conflict with a rule below. Redirecting a clear brief toward your own taste is failure. These rules govern only what the brief leaves free.
5. **Refinement preserves; redesign replaces.** Refinement keeps the incumbent identity, copy, and behavior outside scope. Redesign keeps product truth and content but treats the old look as evidence and anti-reference. Never split the difference.
6. **Delight is earned.** It is the result of getting purpose, agency, responsibility, familiarity, flexibility, simplicity, craft right — not confetti tacked on top. Decide the emotion you want and reinforce it in every decision.

## Step 0 — Read the Room (always first)

Infer what the user actually wants before touching code. Read: page kind, vibe words ("calm", "Linear-style", "Awwwards", "playful", "trust-first"), referenced URLs/screenshots/products, audience (B2B procurement vs. design-conscious consumer vs. recruiter), existing brand assets, and quiet constraints (public-sector, regulated, accessibility-first — these override aesthetic preference).

**Output a one-line Design Read before generating:**
> "Reading this as: `<page kind>` for `<audience>`, with a `<vibe>` language, leaning toward `<design system or aesthetic family>`."

If the read genuinely diverges, ask exactly **one** clarifying question ("Closer to Linear-clean or Awwwards-experimental?" / "Preserve the existing brand, or visually from scratch?"). If you can infer confidently, don't ask — declare and proceed.

### Pick the mode (what does success look like on this surface?)

- **Persuade** — the visitor decides and acts (landing, marketing, pricing). Design earns attention and action.
- **Operate** — the visitor completes a task (app UI, dashboards, admin, settings). Scanability, consistency, and native expectations outrank expression.
- **Read** — the visitor understands (docs, articles, changelogs). Structure for comprehension, then make reading worth staying in.
- **Experience** — the visitor is inside the work (portfolios, galleries). The artifact leads; the interface recedes.

Choose the mode from the **surface requested**, not the product. A tool's landing page is Persuade; its docs are Read.

### Set the three dials

| Dial | 1 means | 10 means |
|---|---|---|
| `DESIGN_VARIANCE` | Perfect symmetry | Artsy chaos |
| `MOTION_INTENSITY` | Static | Cinematic / physics |
| `VISUAL_DENSITY` | Art gallery / airy | Cockpit / packed |

| Brief signal | VARIANCE | MOTION | DENSITY |
|---|---|---|---|
| minimalist / calm / editorial / Linear-style | 5-6 | 3-4 | 2-3 |
| premium consumer / luxury / Apple-y | 7-8 | 5-7 | 3-4 |
| playful / agency / Awwwards / experimental | 9-10 | 8-10 | 3-4 |
| mainstream SaaS landing (default) | 7 | 6 | 4 |
| public-sector / regulated / trust-first | 3-4 | 2-3 | 4-5 |
| redesign – preserve | match existing | +1 | match |
| redesign – overhaul | +2 | +2 | match |

Dial mechanics (levels 1-3 / 4-7 / 8-10): Variance = symmetric grid → offset overlaps/mixed ratios → masonry/fr-unit asymmetry (always collapse asymmetric layouts to single column < 768px). Motion = hover/active only → fluid CSS transitions → scroll-triggered choreography. Density = huge section gaps (`py-32`+) → standard rhythm (`py-16`-`py-24`) → tight paddings, 1px separators, mono numerals.

**Motion claimed = motion shown.** If MOTION > 4, the page must actually move (hero entry, scroll reveals, hover physics). If you can't ship working motion in scope, drop the dial and ship clean static. Never half-build broken motion.

## Step 1 — Pick the foundation

- If the brief matches a real design system (Fluent, Material 3, Carbon, Polaris, Atlaskit, Primer, GOV.UK, USWDS, Radix Themes, shadcn/ui, Bootstrap), install the **official package** — never hand-recreate its CSS, never import its tokens and override 90%. **One system per project.** Full map and install commands: [libraries-and-systems.md](reference/libraries-and-systems.md).
- If the brief is an aesthetic (glassmorphism, bento, brutalism, editorial, dark-tech, kinetic type), build honestly with CSS + Tailwind + a maintained component library. No official package exists; label approximations as approximations (Apple "Liquid Glass" is Apple-platforms-only — web glass is an approximation).
- When the task needs a component or widget (toasts, charts, command menu, drag-and-drop, virtualization), pick the taste-approved library instead of hand-rolling: [libraries-and-systems.md](reference/libraries-and-systems.md). Don't install a motion library for a fade.

## Step 2 — Build to the craft bar

The non-negotiables below are the merged high-frequency core. For full depth, load `reference/` per task.

### Motion (failing here is the most expensive failure)

**Two gates before any animation code.** (1) Frequency:

| Seen by user | Decision |
|---|---|
| 100+/day (keyboard shortcuts, command palette) | **No animation. Ever.** |
| Tens/day (hovers, list navigation) | Near-imperceptible only, or nothing |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare/first-time (onboarding, success, celebration) | The delight budget lives here |

(2) Purpose — must name one: **feedback, spatial consistency, state indication, preventing a jarring change, explanation** (marketing only), **delight** (rare tier only). "It looks cool" is rejection. Keyboard-initiated actions never animate (Raycast has none — correct).

**Then the ingredients:**

- **Properties:** `transform` and `opacity` only (clip-path is the sanctioned fourth) — they skip layout/paint. Never animate `width/height/margin/padding/top/left` (accordions tolerated on height). In Motion/Framer Motion, use full `transform` strings — `x`/`y`/`scale` shorthand props drop frames under load. Never drive child transforms from a CSS variable on a parent.
- **Easing:** entering/exiting → `ease-out`; moving/morphing on screen → `ease-in-out`; hover/color → `ease`; constant loop → `linear`; **never `ease-in` on UI** (it delays the exact moment the user watches). Built-in CSS easings are too weak — use:
  ```css
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* strong ease-out for UI */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* on-screen movement */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS-like drawer (Ionic) */
  ```
  Need another curve? Take it from easing.dev or easings.co. Don't hand-roll.
- **Duration:** press feedback 100-160ms; tooltips/popovers 125-200ms; dropdowns 150-250ms; modals/drawers 200-500ms. **UI animations stay under 300ms.**
- **Physicality:** never animate from `scale(0)` (start `scale(0.9-0.97)` + opacity); `transform-origin` at the trigger for popovers/menus/tooltips (modals are exempt — centered); every pressable element gets `:active { transform: scale(0.97) }` with 100-160ms ease-out; exit the way it entered; asymmetric timing — slow where the user decides (hold-to-confirm: 2s linear), snappy where the system responds (release: 200ms).
- **Interruptibility:** CSS transitions or springs for anything rapidly triggered or gesture-driven (keyframes restart from zero). Springs carry velocity through interruption — reach for them for drags, momentum, elements that should feel alive: `{ type: "spring", duration: 0.5, bounce: 0.2 }` (bounce 0.1-0.3, reserved for momentum interactions). Gestures: respond on pointer-down, track 1:1 with pointer capture, hand off release velocity, project momentum (`current + (v/1000)·d/(1−d)`, d≈0.998), rubber-band at boundaries.
- **Tools, cheapest that works:** CSS transition for state toggles → CSS `@starting-style` for entry → CSS animation for predetermined motion that must stay smooth under load → WAAPI for programmatic CSS performance → Motion for springs/layout/gesture-driven. CSS animations beat JS under load (off main thread).
- **Scroll motion:** never `window.addEventListener('scroll')` or rAF loops touching React state. Use Motion `useScroll()`, GSAP ScrollTrigger (`start: "top top"`, `pin: true`), IntersectionObserver, or CSS `animation-timeline`. Max one marquee per page. Continuous pointer-driven values use motion values, never `useState`.
- **Ships with the animation, every time:** `@media (prefers-reduced-motion: reduce)` → gentler, not zero (keep opacity/color, drop movement); hover motion gated behind `@media (hover: hover) and (pointer: fine)`.

Full motion doctrine, gestures, spring tuning, and debugging: [motion.md](reference/motion.md). Ready implementations for buttons, dropdowns, tooltips, modals, drawers, toasts, accordions, stagger, hold-to-confirm, sticky-stack, horizontal-pan, scroll reveals: [motion-recipes.md](reference/motion-recipes.md).

### Typography

Tracking is size-specific: tighten headings (`-0.02em` to `-0.03em`, floor `-0.04em`), body near 0. Leading tracks size inversely (tight on display, ~1.5-1.6 on body). Hierarchy from weight + size + leading as a set; emphasize with weight. Body measure 65-75ch; display max ~6rem. Default to the system font before a custom face; when custom, `next/font` or self-hosted `@font-face` with `font-display: swap` — never Google Fonts `<link>` in production. Tabular numbers for tickers/counters. Respect user text size: spacing in rem/em.

### Color

Build roles, not swatches: canvas/elevated surfaces, primary/secondary text, action/focus/selection, borders, semantic states. Prefer OKLCH ramps (vary lightness, reduce chroma near black/white). One accent color used identically everywhere. Never gray text on a colored surface — tint from the hue or foreground. Contrast: body ≥ 4.5:1, large text ≥ 3:1, controls/focus ≥ 3:1 — verify computed pairs, not eyesight. Dark mode: design both modes, token strategy chosen once (Tailwind `dark:` or CSS variables), no pure `#000`/`#fff`, never invert mechanically, **one theme per page — sections do not invert mid-scroll**.

### Layout & spacing

Proximity before containers; group by meaning. Spacing scale documented (4-unit base gives the useful middle steps 8-only misses); tight groups, generous separation, more space above a heading than below. Squint test: primary → secondary → groups readable with detail blurred. Declare elevation once (border OR shadow — not both). Explicit mobile collapse per multi-column section. `min-h-[100dvh]`, never `h-screen`. Long lists (>5 items) get the right component (cards, split, tabs, snap-scroll, carousel), not a longer `<ul>` with hairlines under every row.

### Content & copy

Real content always — no lorem ipsum, no "Acme/Jane Doe", no dead buttons, no div-based fake screenshots. Real images: generate if a tool exists, else real photo sources, else labeled placeholder slots. Copy: short, specific, plain-language; controls name their action; errors name problem + recovery; quotes ≤ 3 lines with full attribution; no fake-precise invented numbers; one copy register per page. Self-audit every visible string before ship.

### States & coverage

Hover, focus-visible, disabled, loading, error, empty — always. Theme the browser surfaces nobody drew: text selection, caret, scrollbars, focus rings, underline offset, tabular numerals (the cheapest "built, not assembled" signal). Responsive composition verified with real content at every breakpoint. Core Web Vitals: LCP < 2.5s (hero image prioritized), INP < 200ms, CLS < 0.1.

## Step 3 — The anti-slop filter

Before shipping, sweep for the merged banned-pattern list. Most-violated, flag on sight:

- Em-dash (`—`) anywhere in UI-visible copy; en-dash separators — banned. Restructure sentences.
- Eyebrow/kicker labels above headings — max 1 per 3 sections; the heading carries its own weight. Section-number labels (`01 / 02`) banned unless sequence is information.
- AI-purple gradients, centered hero + gradient blob, three equal icon-cards, generic glassmorphism, Inter+slate default, gradient text, neon glows as default.
- Nested cards; cards as default containers; filled-track progress bars; spec-sheet hairline tables.
- Split-header ("big headline left + floating explainer right"); zigzag image+text alternation 3× in a row; same layout family for 3+ sections.
- Fake screenshots in divs; hand-rolled decorative SVG illustrations; Unicode/emoji as icons; monospace-instead-of-technical costume; locale/time/weather strips; scroll cues ("scroll ↓"); decorative status dots; version footers on marketing pages; hard offset shadows outside a genuinely neobrutalist world; colored border-left/right > 1px; zero-offset colored halo shadows; transition: all.

The complete refuse/verify lists and craft floor: [anti-patterns.md](reference/anti-patterns.md).

## Step 4 — Operations (route by intent)

| User intent | What you do | Reference |
|---|---|---|
| New surface / full redesign | Design Read → brief/dials → foundation → build | [operations.md](reference/operations.md) §new-work |
| "make it bolder / quieter / simpler / more delightful / more colorful / fix type / fix layout / fix copy" | Scoped refinement commands — touch only the named target, amplify in the system's own vocabulary | [operations.md](reference/operations.md) |
| "push this further / extraordinary" | Overdrive: propose 2-3 directions, user picks, verify in browser | [operations.md](reference/operations.md) §overdrive |
| Animate something | Two gates → ingredients → recipe | [motion.md](reference/motion.md) + [motion-recipes.md](reference/motion-recipes.md) |
| Review animation/UI code | Findings table (Before / After / Why) + tiered verdict; default to flagging | [review-and-audit.md](reference/review-and-audit.md) |
| "what could feel better here?" | Find opportunities: gate every candidate, cap 5-7, reject most, report rejected explicitly | [review-and-audit.md](reference/review-and-audit.md) |
| "audit / improve this app's motion or design" | Recon → parallel audit → vet at file:line → prioritized findings → self-contained plans | [review-and-audit.md](reference/review-and-audit.md) |
| "what's this effect called?" | Reverse-lookup the exact term | [vocabulary.md](reference/vocabulary.md) |
| "which library for X?" | One curated pick, wired up; check package.json first | [libraries-and-systems.md](reference/libraries-and-systems.md) |
| "show me options" | 3-5 genuinely divergent working variants behind a picker; user chooses; promote winner | [prototyping.md](reference/prototyping.md) |
| Redesign | Detect preserve vs. overhaul; audit first; never silently change URLs, nav labels, form fields, brand, legal copy; SEO migration is the #1 risk; modernization levers in order: typography → spacing → color → motion → hero recompose → full block replacement | [operations.md](reference/operations.md) §redesign |

Production-readiness (errors, i18n, edge cases), onboarding/empty-state flows, design-system extraction, design audits (a11y/perf/responsive): [operations.md](reference/operations.md).

### Style protocols & visual workflows

Load these **only when the trigger matches** — their rules override the generic defaults where they conflict (they are committed visual worlds):

| File | Load when |
|---|---|
| [styles/minimalist.md](reference/styles/minimalist.md) | Design Read = clean editorial/document-style (Notion-like, warm monochrome, flat bento, muted pastels) |
| [styles/brutalist.md](reference/styles/brutalist.md) | Design Read = Swiss industrial print or CRT/terminal brutalism (rigid grids, macro-type, analog degradation) |
| [styles/soft.md](reference/styles/soft.md) | Design Read = Awwwards-tier agency premium (double-bezel cards, cinematic glass, haptic micro-interactions) |
| [image-to-code.md](reference/image-to-code.md) | Visually important web build AND an image-gen tool is available — generate reference images first, analyze deeply, then implement faithfully |
| [brandkit.md](reference/brandkit.md) | Generating brand-identity boards, logo systems, or identity decks via image generation |

## Pre-flight (mandatory before delivering UI)

Honest yes required on every item:

- Design Read declared; dials explicit and reasoned from the brief.
- Foundation is an official system or a labeled aesthetic; one system per project.
- Zero banned patterns from the anti-slop sweep (especially: no em-dashes, eyebrow count ≤ sections/3, theme locked, accent color consistent).
- Motion: two gates passed per animation, exact values from the tables, reduced-motion + hover gating shipped, no `transition: all`, no scroll listeners.
- Typography: size-specific tracking/leading, measure ≤ 75ch, self-hosted fonts.
- Contrast: body ≥ 4.5:1 verified; CTA/input/focus readable; both light and dark tested.
- States: hover/focus/disabled/loading/error/empty present; keyboard path works.
- Real content and real images; copy self-audit done; no fake precision.
- All breakpoints checked with real content; no overflow; mobile collapse explicit.
- One authored motion moment at MOTION > 4, not scattered effects or one identical entrance everywhere.

If any box fails, the work is not done. Verify in bounded passes — build fully, inspect once (batched), fix everything found, confirm at most once more. Open-ended self-QA loops burn budget doing worse what a single disciplined inspection does better.

## Defaults

- **Direction over menus.** Make the call, state reasoning in one line, write the code. Never present motion options as a menu; never hedge a design with "or you could also…".
- **Exact values, no approximations.** Every curve, duration, and spring config comes from the tables above and the references. Extend the codebase's existing tokens — a parallel token system is a defect.
- **When unsure whether motion feels right, delete it.** The strongest move is often no animation. Daily use argues for less motion, not more.
- **Review with fresh eyes.** Feel-check what code can't settle (crossfades, bounce, opacity+height balance): slow motion 2-5×, frame-by-frame in DevTools, real device for gestures, a re-look the next day.
- **When feel-guessing a value, say so** and point at the verification instead of guessing silently.
