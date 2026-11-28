# ClearScope Security — Frontend Design Ethics

Applied from: WCAG 2.2 (W3C), GOV.UK / UK Ministry of Justice frontend principles,
Apple HIG *Inclusion/Motion/Accessibility*, Adobe Spectrum *Inclusive Design*,
NN/g *Inclusive Design* + *User Autonomy*, W3C *Dark Patterns* / EDPB guidance,
and the emerging *Ethical Interface Design* framework (arXiv 2506.10324;
UX Collective 2026).

## Core pillars
**Inclusion · Autonomy · Transparency · Privacy · Well-being**

## Accessibility (WCAG 2.2 — target AA, prefer AAA)
- **Perceivable**: 4.5:1 body contrast, 3:1 large-text + UI; **never rely on color alone**
  (severity carries text + icon + label; charts carry legend); alt/text equivalents;
  `prefers-contrast`; `prefers-color-scheme`; `prefers-reduced-transparency`.
- **Operable**: full keyboard; logical tab order; visible focus; **skip-to-content**;
  large targets; no time traps; no flashing >3/sec; **pause/stop/hide** moving content >5s;
  **`prefers-reduced-motion`**; responsive to **320px**.
- **Understandable**: semantic HTML; `<main>`, `<nav>`, `<aside>`, heading order;
  meaningful link text; plain language (~reading level 12–14); left-align; max ~80ch;
  no full-justify; consistent components; clear errors + recovery.
- **Robust**: **progressive enhancement**; works without JS where possible; no premature
  optimization; `aria-label`, `aria-current`, `aria-expanded`, `aria-live`, `role=dialog`.

## Motion (honest, purposeful, optional, cancellable)
- Add motion only to clarify, not decorate; don't animate frequently; don't animate near text.
- **Make motion optional**; never convey info only via motion; reduced-motion ≠ none
  (disable non-essential; keep essential); allow cancel; no parallax/spinning/large zooms;
  no infinite ongoing motion; color-fade/small-scale OK; no flashing.
- CSS `@media (prefers-reduced-motion: reduce)` + JS `matchMedia`.

## No dark patterns
No manipulation / false urgency / countdown timers / disguised ads / emotional steering /
hidden information / bad defaults / confirm-shaming / **friction-to-leave** / privacy maze /
overloading / skipping / stirring / hindering (EDPB). **User autonomy**; reversible actions;
honest defaults; no forced choices; clear exits. No pre-checked consent.

## Ethics
**Transparency**: distinguish content vs ads vs AI; explain recommendations.
**Privacy**: minimize data; no third-party data; honest (see ClearScope's own findings).
**Inclusion**: inclusive language; no assumptions; no reliance on ability; reflow;
adjustable scale/contrast/colors/font; support keyboard/AT; involve diverse users.
**Well-being**: avoid nausea/distraction; not addictive; respect preference; purposeful.
**Consistency**: reuse shadcn design-system components; common patterns; `cn`.

## Concrete (applied)
- `<html lang>`, `<main id="main">`, `<nav aria-label>`, `<aside>`, skip-link, semantic order.
- 17px body, 1.65 line-height, Geist, 12px floor, no opacity-washed text, readable pre/code.
- Contrast raised (`--muted-foreground`, `--border`, `--card`); `color-scheme: dark`.
- `@media prefers-reduced-motion: reduce` (all animations/transitions off; marquee/blink/spin stop).
- `@media prefers-contrast: more`; focus-visible; reduced-transparency-ready.
- No dark patterns; honest severity; no padding; "we say what we can't test"; no third-party data.
