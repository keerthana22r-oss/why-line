# Phase 2 — Product Requirements Document (v1)

**Product:** **Whyline** (internal prototype codename: *Concept Lab*)
**Status:** draft for sign-off. No application code until M1 is approved.
**Depends on:** [research 02 (evidence)](../research/02-learning-science-evidence.md), [04 (MVP + tech)](../research/04-mvp-and-technical-plan.md), [05 (differentiation)](../research/05-differentiation-playbook.md), [06 (global/multi-language)](../research/06-global-and-language-strategy.md)
**Scope of this document:** the learner-facing product for the MVP — one concept path, four languages, four learner types, one shared lesson page.

---

## 1. Problem and value proposition

**The problem, stated precisely:** learners can find explanations everywhere and practice problems almost everywhere. What they cannot find is a system that tells them **why their specific reasoning was wrong**, then makes them use the corrected model until it sticks. Existing platforms return a verdict ("wrong", "2 tests failed") or a static article. The learner is left to diagnose themselves — the exact skill beginners lack.

**Value proposition**

> Learn any technical topic by doing: every answer is diagnosed, every mistake is explained against your actual reasoning, and you move on only when you can prove you understand it — in whichever language you use.

**What "better" means, measurably**

| Dimension | Incumbent norm | Our target |
|---|---|---|
| Feedback | Correct/incorrect | Named misconception + repair + re-ask |
| Progression | Time- or streak-based | Mastery-gated (new surface, twice, spaced) |
| Audience fit | One declared level | Depth inferred from performance |
| Language | One silo per course | One concept, many language variants |
| Content trust | Undated, unvalidated | Reviewer, date, changelog, report |

---

## 2. Who it serves (and who it does not)

| Persona | Context | Job to be done | What "success" feels like |
|---|---|---|---|
| **P — Priya, 16, school student** | First programming course; phone-first; 20-minute sessions; low confidence | "Make the code do what I meant, and tell me why it didn't" | "I predicted it right this time." |
| **U — Umar, 20, university student** | Java for coursework, Python for a side project; deadlines; exam pressure | "Cover my syllabus without reading five sites, and fix my bugs fast" | "I know exactly what I got wrong before the exam." |
| **C — Chen, 27, career switcher** | 6–9 months to employability; studies at night; needs evidence of progress | "Tell me honestly whether I'm actually getting better" | "My weak areas are shrinking, and I can prove it." |
| **D — Dana, 34, working developer** | Revising fundamentals; 10-minute gaps between meetings; high prior knowledge | "Skip what I know, go deep on the one thing I keep getting wrong" | "That fixed a misconception I've had for years." |

**Not the v1 audience:** children under 16 (legal/consent burden), classroom teachers needing LMS administration (cohort mode is v3), and interview-cram learners wanting maximum problem volume (LeetCode serves that better; we should not pretend otherwise).

**Non-goals for v1:** video library, certificates, community, code judge for compiled languages, gamification, native apps, AI chat.

---

## 3. The one page that serves all four

Every learner lands on the **same** lesson page. Differences come from *state*, not from separate products.

| Layer of the page | What it is | How it adapts |
|---|---|---|
| **Orientation** | Where you are, what you'll be able to do, ~minutes | Wording only; no level label |
| **Depth switch** | *In a minute* / *Standard* / *Deep dive* | Default = inferred from mastery state; learner can override; choice remembered |
| **Concept + visual model** | Explanation, steppable diagram, worked example with subgoal labels | Deep-dive layer adds edge cases, language differences, complexity |
| **Language tabs** | Python · JavaScript · Java · C++ | Remembered per learner; concept text stays constant |
| **Predict-then-reveal lab** | Commit → step → compare | Beginners get more scaffolding steps; experts can jump to the divergence |
| **Practice** | 6 question types, misconception-keyed | Difficulty and surface chosen by mastery model |
| **Feedback + hint ladder** | Authored feedback, 3 hints, worked example, solution last | Depth of explanation matches chosen layer |
| **Review hand-off** | "This will come back in 3 days" | Interval from review scheduler |
| **Trust strip** | Reviewed by, last reviewed, sources, changelog, report | Same for everyone |

```mermaid
flowchart TD
  A[Landing / search hit] --> B{Returning?}
  B -->|No| C[Pick topic + language]
  C --> D{Know some of this?}
  D -->|"Start from zero"| E[Lesson 1, scaffolded]
  D -->|"Check what I know"| F[Diagnostic]
  F --> G[Placement + per-concept state]
  G --> E2[First concept with unknown/shaky state]
  B -->|Yes| H[Dashboard: next concept]
  E --> L[Lesson page]
  E2 --> L
  H --> L
  L --> P[Practice + feedback]
  P --> R[Review queue]
  R --> H
```

---

## 4. Onboarding diagnostic

### 4.1 Purpose

Place the learner at the right concept, seed the mastery model, and capture the *misconceptions* they already hold — in under 8 minutes, without feeling like a test.

**It is not:** an entrance exam, a grade, a certification, or a gate. It can be skipped entirely.

### 4.2 Design principles

1. **Concepts, not a score.** Output is a per-concept state, never "62%".
2. **"Not sure yet" is a first-class answer.** Distinguishes ignorance from misconception. Guessing pollutes the model.
3. **One-tap confidence** after each answer (*Sure* / *Guessing*). High-confidence errors are the dangerous ones and are treated differently from lucky guesses.
4. **Strengths first.** The result screen leads with what they already know.
5. **No timer pressure.** Latency is recorded for analytics only; nothing is timed out.
6. **Skippable and resumable.** "Start from zero" is always visible; progress is saved.
7. **Language-neutral concepts, language-specific items.** Questions run in the learner's chosen language; the concept measured is the same.

### 4.3 Instrument

| Property | Value |
|---|---|
| Length | 8–12 items, hard cap 12 |
| Time | Target 5–8 min; soft guidance, no cutoff |
| Blueprint | 1 anchor item per target concept across modules 1–4 (12 concepts) |
| Difficulty | 3 levels; start at level 2 for the module-1 anchor, branch up/down |
| Adaptation | Correct + *Sure* → jump up a level / next module anchor; wrong + *Sure* → probe the same concept once (high-confidence error flag); wrong + *Guessing* → step down |
| Stop rule | All target concepts resolved to `solid`/`shaky`/`unknown` with ≥1 observation, or 12 items |
| Answer types | MCQ (keyed), predict-output, faded Parsons (short), "not sure" |
| Order | Randomised option order; item order deterministic per learner for reproducibility |
| Hints | Disabled (hints would mask the signal) |
| Retake | Allowed after 7 days, or on demand with a warning that it resets placement |

**Item inventory needed:** 12 diagnostic items per module × 4 modules = **48 items**, each with a misconception map, in 2 executable languages (Python, JavaScript) and read-only variants for Java/C++. Practice items (150) are separate; diagnostic items never appear in practice (guessing prevention).

### 4.4 Scoring → placement

Each concept gets `state ∈ {unknown, shaky, solid}` plus `confidence ∈ {low, high}` and any `misconception_hits`.

| Pattern | Placement | UI framing |
|---|---|---|
| All `unknown` | Lesson 1, scaffolded mode | "Let's start at the beginning — no assumptions." |
| Some `solid`, some `unknown` | First `unknown`/`shaky` concept | "You already have variables and loops. Let's start at functions." |
| `solid` + high confidence | Offer module 3 start **and** a challenge item | "You look comfortable. Want to prove it and skip ahead?" |
| Wrong + *Sure* (high-confidence error) | Start **earlier** than the learner expects | "One thing worth checking first — lots of people hit this." |
| <3 items answered, then skipped | Lesson 1 | "We'll adjust as you go." |

**Cold-start honesty:** item difficulty is author-estimated at launch and recalibrated from real response data (p-value, discrimination) after ~200 responses per item. Until then, placement is fuzzy by design — the UI must never claim precision it doesn't have.

### 4.5 Result screen (the most important screen in onboarding)

```
You already know:        variables · types · printing
Worth checking:          loops (range boundaries)  →  start here
Not covered yet:         functions · collections · complexity

[ Start at loops ]   [ See the whole path ]   [ Start from the very beginning ]
```

No percentage, no "you failed", no comparison to other learners.

### 4.6 Diagnostic success metrics

| Metric | Target | Why |
|---|---|---|
| Start → completion | ≥70% | Below this, it's a wall, not a welcome |
| Median time | ≤8 min | Respect the learner's first session |
| Time-to-first-value (landing → completed interaction) | <3 min | Onboarding quality |
| Placement accuracy | ≥70% of placed learners pass their first module check first try | Over-placement is invisible and demoralising |
| Test-out pass rate | ≥80% | If lower, the gate is too hard or the diagnostic too generous |
| Skip rate | tracked | High skip + high early drop-off = the diagnostic is intimidating |

---

## 5. Journeys

Each journey starts at a different entry point and ends in the same loop. Format: trigger → first 5 minutes → steady state → what would make them leave → design constraints.

### 5.1 P — Priya, 16, school student

**Trigger:** searches *"why does my for loop print one extra number"*; lands on a polyglot concept page from search.

**First 5 minutes**
1. Reads the *In a minute* layer — one example, no jargon.
2. Sees a predict widget: "How many times will this run?" — guesses 5.
3. Steps the execution; the divergence is highlighted at the boundary; feedback names `loop_stops_at_stop_value`.
4. Re-asks the same idea with different numbers; she gets it.
5. Prompt: "Save this so it comes back in 3 days?" → account creation *after* value.

**Steady state:** 15–20 minute sessions, phone, one concept per session, review queue is the default home screen. No streaks, no leaderboards, no red X.

**Would leave if:** the first screen asks her to sign up, the diagnostic feels like an exam, explanations assume she knows what a "stack frame" is, or the page is heavy on mobile data.

**Constraints:** no signup before first interaction; text-first, <150 KB JS on the lesson route; tap targets ≥44 px; scaffolded lab mode (more intermediate steps); language defaults to Python but is switchable.

---

### 5.2 U — Umar, 20, university student

**Trigger:** course uses Java; searches *"java integer division wrong answer"*; lands on concept `numbers.integer_division`, Java variant.

**First 5 minutes**
1. Language tab already on Java (from the search URL / remembered choice).
2. Clicks **"I've done this"** → 3-item check → passes 2/3 → placed after the concept, with the third item's misconception queued for review.
3. Dashboard shows the module's remaining concepts, with the two he already knows greyed out.
4. Sees "Map to my syllabus" (v1.1) and "exam date" (v1.1) as visible-but-locked affordances — no dead links.

**Steady state:** uses it in the two weeks before assessments; wants coverage and speed; expects the code to look like his course's code (Java, not pseudocode).

**Would leave if:** the Java content feels translated from Python (wrong idioms, wrong error messages), skipping is impossible, or he can't tell what's left to cover.

**Constraints:** real per-language idioms and error messages (not transliterated code); Java/C++ read-only variants must be clearly labelled so he isn't confused when execution is unavailable; test-out always available.

---

### 5.3 C — Chen, 27, career switcher

**Trigger:** recommendation from a community thread; arrives with intent, not a specific bug.

**First 5 minutes**
1. Diagnostic (the only persona likely to *want* it) — 12 items, 7 minutes.
2. Result: strengths in JS, weak in references/recursion. Placement at `data.reference_vs_value`.
3. Dashboard answers "what should I learn next?" with a prerequisite-aware reason, not a streak.

**Steady state:** 30–45 minute evening sessions, 3–4 per week; needs **evidence of progress** more than encouragement; will use the debugging gym and polyglot pages; eventually wants an honest readiness signal (v2 assessment — do not fake it now).

**Would leave if:** progress is measured in XP instead of understanding, the platform can't tell him whether he's improving, or the content is too shallow to be job-relevant.

**Constraints:** progress view shows concepts mastered, error recurrence trend, and time-to-next-milestone; no fake readiness score; export of progress (data portability, and it doubles as a study record).

---

### 5.4 D — Dana, 34, working developer

**Trigger:** a production bug or a code review; searches a precise term (*"python mutable default argument"*); lands on the deep-dive layer.

**First 5 minutes**
1. Deep dive is the default for a returning/high-mastery signal, or she clicks it.
2. Sees a 10-line worked example, the gotcha, and the language comparison (Python vs JS default params).
3. Answers one hard item; gets it right; gets a harder follow-up (not a congratulation animation).
4. "Skip to the end of this module" is available and honest about what she'd miss.

**Steady state:** 5–10 minute bursts, search-driven, 1–2 concepts per visit, never uses review queue unless it surfaces something she got wrong.

**Would leave if:** the page is gamified, explanations are condescending, the deep layer is just longer rather than denser, or she has to take a diagnostic to read a page.

**Constraints:** deep layer must be genuinely deeper (edge cases, performance, language differences, sources), not padded; diagnostic fully skippable; search lands on the exact concept, not the path intro.

---

### 5.5 Persona → component matrix

| Component | Priya | Umar | Chen | Dana |
|---|---|---|---|---|
| Diagnostic | optional, skippable | test-out instead | yes | skip |
| Default depth | In a minute | Standard | Standard → Deep | Deep |
| Default language | Python | Java | JavaScript | Python/TS |
| Signup timing | after first win | after test-out | before diagnostic (wants record) | never, until save needed |
| Primary surface | review queue | module map | dashboard | search |
| Session length | 15–20 min | 30–45 min | 30–45 min | 5–10 min |
| Gamification | none | none | none | none |

**The design test:** if a component only works for one column, it is a separate product and does not belong in v1.

---

## 6. Functional requirements

| ID | Requirement | Acceptance criteria |
|---|---|---|
| **FR-1** | Diagnostic entry with an explicit "start from zero" option | Both paths reachable in one tap from topic selection; skip returns to Lesson 1 with no penalty state |
| **FR-2** | Adaptive item selection per §4.3 | Given scripted response sets, placement outputs the expected state and stops within 12 items |
| **FR-3** | One-tap confidence capture | Stored per response; high-confidence errors flagged; optional to answer |
| **FR-4** | Per-concept placement output | Result screen shows strengths / to-check / not-covered; no percentage anywhere |
| **FR-5** | Mastery gate | A concept unlocks only after correct on a *different surface*, on two occasions, spaced ≥1 day; verified by a scripted learner timeline |
| **FR-6** | Depth adaptation | Default layer follows mastery state; manual override persists per learner; content parity across layers verified by lint (every layer has an explanation and a worked example) |
| **FR-7** | Language variant switching | Switching language preserves position and progress; variant always exists for the four Tier-0 languages; missing variant falls back visibly ("not yet in C++") |
| **FR-8** | Misconception feedback + 3-step hint ladder | Wrong option always yields named misconception text; hints are ordered, recorded, and the solution is last |
| **FR-9** | Review scheduling | Items scheduled by concept × surface; due queue is deterministic for a given history |
| **FR-10** | Trust strip | Reviewer, date, sources, changelog, and report action on every lesson and question |
| **FR-11** | Accessibility | Keyboard-only completion of the full loop; axe clean on 5 core pages; reduced-motion honoured |
| **FR-12** | Instrumentation | Events in §8 emitted with no PII; dashboards answer §9 questions |
| **FR-13** | Global search | `/` focuses search on every screen; results name their kind (language, concept, screen); max 8 results; fully keyboard operable; only query length is recorded, never query text |
| **FR-14** | Focus session (lock-in) | 15/30/60-minute session from a native dialog; remaining time visible in the header across navigation; ending is penalty-free; one polite announcement on start and end |
| **FR-15** | Concept primer before practice | Selecting a language, topic, dashboard next-up or search result opens a concept primer (model, worked trace, named trap, outcomes) with practice as the primary action; `?lang=` and `?concept=` are preserved on every CTA |
| **FR-16** | Stored attempts and focus time | Every checked answer records concept, language, answer, correctness, unsure flag, hints used and timestamp; every focus session records planned and elapsed minutes; the dashboard and session dialog show the calendar-month locked-in total; records survive reload and a repeated check of the same answer is not duplicated |

### Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Lesson route LCP <2.5 s on mid-range Android/4G; <150 KB JS for reading; labs lazy-loaded |
| Accessibility | WCAG 2.2 AA; screen-reader pass per release |
| Privacy | No PII beyond email/display name; export + delete endpoints; 16+ gate |
| i18n | ICU messages, locale routing, `hreflang`; English shipped, others demand-driven |
| Security | Rate limits, CSRF, CSP, no untrusted code on app host (see [04 §5–6](../research/04-mvp-and-technical-plan.md)) |
| Reliability | Daily backups with tested restore; public status page before public launch |

---

## 7. Content requirements for this release

| Item | Count | Notes |
|---|---|---|
| Modules | 4 | Fundamentals → functions → collections → intro complexity |
| Lessons | 24 | ≈6 per module, each 6–10 min |
| Practice items | 150 | 6 per lesson; every item keyed to a concept and a misconception |
| Diagnostic items | 48 | 12 per module × 4, never reused as practice |
| Lab templates | 2 | Variable/reference tracer, loop stepper — language-neutral protocol |
| Languages | 4 | Python + JavaScript executable; Java + C++ read-only variants |
| Reviewers | ≥1 named | Every published item has `reviewed_by`/`reviewed_at` |

**Authoring estimate:** 4–8 h per lesson in language #1, +~35% for language #2, +~20% each for #3–4; plus ~15 min per diagnostic item with verification. This is the critical path, not the code.

---

## 8. Instrumentation (events)

`diagnostic_started`, `diagnostic_item_answered` (concept, difficulty, correct, confidence, latency), `diagnostic_completed` (placement, duration), `diagnostic_skipped`,
`lesson_viewed` (concept, layer, language), `layer_switched`, `language_switched`,
`lab_predict_submitted`, `lab_step_viewed`, `lab_completed`,
`attempt_submitted` (surface, correct, misconception_hit, hint_count), `hint_opened` (level),
`concept_mastered`, `module_check_passed`, `review_due_shown`, `review_completed`,
`report_submitted`, `account_created`, `session_started/ended`.

No PII in events. Every event carries `locale`, `language`, `device_class`, and a pseudonymous learner id.

---

## 9. Success metrics for this release

| Metric | Target | Question it answers |
|---|---|---|
| Diagnostic completion | ≥70% of starters | Is onboarding a welcome or a wall? |
| Time-to-first-value | <3 min median | Does the product deliver before asking? |
| Placement accuracy | ≥70% first-try module-check pass | Does placement work? |
| Week-1 return | ≥40% (pilot) | Is there a reason to come back? |
| Error recurrence at 14 days | <25% same misconception | Does feedback change the model? |
| Test-out pass rate | ≥80% | Are gates honest? |
| Skip rate | monitored | Are we scaring beginners? |

**Guardrail:** if week-1 return is high but error recurrence is flat, we are building a habit, not learning. Fix the loop before adding features.

---

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Diagnostic feels like an exam and scares beginners | Skippable, no timer, no score, strengths-first result, "start from zero" always visible |
| Over-placement demoralises learners | Conservative placement; module check catches it; high-confidence errors place *earlier* |
| One page serves no one well | Persona→component matrix as a design test; pilot measures per-persona drop-off separately |
| Cold-start item difficulty is wrong | Author estimates + recalibrate after ~200 responses/item; never claim precision |
| Java/C++ read-only variants feel broken | Explicit "reading mode" label, hidden run button, Parsons/prediction only |
| Content authoring becomes the bottleneck | 24 lessons fixed; cut modules before cutting feedback; measure hours per lesson from lesson 2 onward |
| Depth layers drift out of sync | Lint requires explanation + worked example in every layer; content review checks parity |
| Diagnostic items leak into practice | Separate item pools enforced by schema and CI |

---

## 11. Release criteria (Phase 2 → M1)

Phase 2 is signed off when:

1. Four journeys above are accepted, with the persona→component matrix unchanged or explicitly amended.
2. The concept/variant/question/misconception schema is finalised (see [04 §2](../research/04-mvp-and-technical-plan.md)).
3. Diagnostic instrument is specified to item level (12 concepts × 4 modules) and the 48-item authoring plan is scheduled.
4. Design tokens, 6 components and 3 hi-fi screens exist for: diagnostic result, lesson page (3 layers), practice feedback.
5. Build shape decided (Django + Next.js vs Django + HTMX) and the stack spike scheduled.

---

## 12. Open questions

1. **Is confidence capture mandatory or optional?** Recommendation: default on, single tap, skippable — but measure whether it improves placement.
2. **Should the diagnostic show progress ("item 4 of ~10")?** Recommendation: yes, a range, not a countdown.
3. **Do we allow diagnostic retakes on demand?** Recommendation: yes, but warn that placement resets.
4. **Does the deep-dive layer need its own practice items, or harder variants of the same?** Recommendation: same concept, harder surface — not new content.
5. **How do we present the three depth layers without implying "dumb / normal / smart"?** Recommendation: label by time and purpose (*In a minute*, *Standard*, *Deep dive*), never by learner ability.
