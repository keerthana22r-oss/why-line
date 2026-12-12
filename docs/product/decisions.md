# Phase 2 sign-off — the five decisions

**Status:** decided. These are the answers to the five questions in the root README and in [04 §12](../research/04-mvp-and-technical-plan.md). They close Phase 2. Change one only with a dated note at the bottom.

| # | Decision | Answer | Why |
|---|---|---|---|
| 1 | Tier-0 languages | **Python and JavaScript executable; Java and C++ read-only** | The two executable languages cover the largest beginner demand and share one runtime model. Java and C++ prove the variant model without a compiled-language judge, which is the expensive part. |
| 2 | Second axis of breadth | **Non-language tracks after the first path**, in this order: DSA → databases → OS → networks | A non-language track needs content only, no execution adapter. That is the cheapest breadth the plan can buy, so it comes before more programming languages. |
| 3 | Build shape | **Django + DRF + Next.js**, 14 weeks part-time | The plan is 13+ weeks either way; the split lets the content pipeline run in Python next to the schema. HTMX stays the fallback if the date slips below 8 weeks. |
| 4 | Localisation policy | **English UI at launch.** Translate feedback before lesson prose, and only where traffic shows demand | The feedback is the product. Translating it first tests the claim that the wedge travels; translating prose first would only test marketing. |
| 5 | Pilot shape | **Private pilot, 10–20 learners, 3 countries**, then public with outcome data | A private pilot keeps the promise honest: no public score, no public failure, and a report we can publish without spin. |

## What each decision fixes

1. **Tier-0 languages** sets the adapter list in [04 §6](../research/04-mvp-and-technical-plan.md) and the language tabs in the lesson page. The prototype already shows all four as real screens: Python runs, the other three are labelled reading mode.
2. **Second axis** sets the order after the pilot in [04 §10](../research/04-mvp-and-technical-plan.md). No track starts before Module 1 has a pilot report.
3. **Build shape** sets the repository layout in [content-schema.md](content-schema.md): content in git as YAML, Django owns the schema and the API, Next.js renders the lesson.
4. **Localisation** sets the i18n schema fields now (a `locale` on every user-visible string) and the rollout in [06 §6](../research/06-global-and-language-strategy.md).
5. **Pilot** sets the M6 acceptance test: 15 learners, 3 countries, pre/post inventory, written report.

## Released by these decisions

The Phase 2 release criteria in [PRD §11](PRD.md) are met:

- Four journeys accepted (PRD §5), persona-to-component matrix unchanged.
- Concept, variant, question and misconception schema finalised in [content-schema.md](content-schema.md).
- Diagnostic instrument specified to item level: six class anchors in the prototype, expanding to 12 anchors × 4 modules (48 items) for M2.
- Design tokens, components and the three high-fidelity screens exist, measured, in `prototype/`.
- Build shape decided above; the stack spike is the first task of M1.

## Still open (tracked, not blocking M1)

- Whether confidence capture is required or optional — test it in the M1 spike, default on.
- Whether the diagnostic shows a progress range — prototype shows a count; keep it until pilot data.
- Deep-dive layer item reuse — same concept, harder surface.
- Deep-dive layer labels — *In a minute* / *Standard* / *Deep dive*; never ability words.

## Changes to this page

- 2026-12-12 — first signed-off version; all five answers as recommended.
