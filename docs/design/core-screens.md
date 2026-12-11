# Core Screens — Implementation Specification

**Product:** Whyline · **Internal codename:** Concept Lab
**Depends on:** [`design-system.md`](design-system.md) · [`tokens.json`](tokens.json) · [`PRD.md`](../product/PRD.md)
**Scope:** the minimum set of screens needed to prove the learning loop. Anything not listed here is out of scope for M1–M4.
**Wireframes are ASCII on purpose:** they specify hierarchy and behaviour, not pixels. Visual detail comes from tokens.

---

## Screen map

```mermaid
flowchart LR
  T[1. Topic picker] --> D[2. Diagnostic result]
  T --> L[3. Lesson]
  D --> L
  L --> P[4. Practice feedback]
  P --> L
  P --> H[5. Dashboard]
  H --> L
  H --> P
```

| # | Screen | Route | Auth | Primary action |
|---|---|---|---|---|
| 1 | Topic picker | `/start` | No | Check what I know |
| 2 | Diagnostic result | `/start/result` | Optional | Start at *[concept]* |
| 3 | Lesson | `/concepts/[slug]` | No (read), yes (save) | Answer the lab prediction |
| 4 | Practice feedback | `/practice/[item]` | Yes | Try a similar one |
| 5 | Dashboard | `/home` | Yes | Resume next concept |

---

## 1. Topic picker (`/start`)

**Purpose:** get a learner from cold arrival to their first meaningful interaction in under 3 minutes, with no account.
**Entry points:** homepage CTA, search result deep link, shared link with `?lang=java&concept=...` (pre-selects and skips this screen).
**Personas:** first screen for Priya and Chen; Dana and Umar usually bypass it via search.

### Layout (mobile-first, 640 px max)

```
┌────────────────────────────────────────────┐
│  Skip to content                           │
│                                            │
│  What do you want to understand?           │
│  Pick a topic and a language. No account   │
│  needed to start.                          │
│                                            │
│  Language                                  │
│  [ Python ] [ JavaScript ] [ Java ] [ C++ ]│
│                        reading mode ⓘ      │
│                                            │
│  Topic                                     │
│  ┌──────────────────────────────────────┐  │
│  │ Programming fundamentals          →  │  │
│  │ Variables, loops, functions, data     │  │
│  │ 24 concepts · ~4 hours               │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ More topics coming: DSA, DBMS, OS    │  │
│  │ [ Tell us what to add ]              │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  [ Check what I know · about 7 min ]  P    │
│  Start from zero instead              T    │
└────────────────────────────────────────────┘
```

### Content rules

- Headline is a question, not a brand statement.
- Language chips show availability honestly: `reading mode` for Java/C++ (no execution), `not yet` never silently hides a language.
- Two entry modes only: **check what I know** (primary) and **start from zero** (tertiary text link). No third option, no form.
- "No account needed to start" is visible above the fold — it is the promise that makes the first click cheap.

### States

| State | Behaviour |
|---|---|
| Default | Python selected; fundamentals topic focused |
| Deep link with `lang`/`concept` | Language and topic pre-selected; diagnostic CTA names the concept |
| Language unavailable | Chip visible, disabled, tooltip/helper "Reading mode — code runs in Python and JavaScript for now" |
| Loading topics | Skeleton cards matching final shape |
| Topic service error | Inline message + retry; the fundamentals path still loads from cache |

### Interaction & accessibility

- Language chips: `radiogroup` with roving tabindex; `←/→` changes selection; selection announced.
- Topic card is a link (not a div); entire card is the target.
- Keyboard order: skip link → language → topic → primary CTA → tertiary.
- No auto-advance; the learner chooses.
- 320 px: chips wrap to two rows; CTA full-width.

### Analytics

`start_viewed`, `language_selected`, `topic_selected`, `entry_mode_selected`.

### Acceptance criteria

1. Three interactions maximum to reach the diagnostic (language, topic, CTA).
2. Screen renders and is operable without JavaScript for topic selection (progressive enhancement) — the diagnostic itself may require JS.
3. No account prompt anywhere on this screen.
4. LCP <2.0 s on mid-range Android/4G; zero layout shift from font loading.
5. Greyscale pass: primary CTA still identifiable.

---

## 2. Diagnostic result (`/start/result`)

**Purpose:** convert a measurement into a decision the learner understands and trusts — without ever showing a score.
**Entry:** completion of the 12-item diagnostic, or early exit.
**Personas:** Chen expects this screen; Priya must not feel graded by it.

### Layout (720 px max)

```
┌────────────────────────────────────────────┐
│  Here's where to start                     │
│  Based on 9 answers. You can retake this   │
│  anytime — placement resets if you do.     │
│                                            │
│  ✓ You already know                        │
│    Variables · Types · Printing            │
│                                            │
│  ◐ Worth checking                          │
│    Loops — range boundaries      [start]   │
│    Functions — return values               │
│                                            │
│  — Not covered yet                         │
│    Collections · Complexity basics         │
│                                            │
│  [ Start at loops ]                        │
│  See the whole path                        │
│  Start from the very beginning             │
└────────────────────────────────────────────┘
```

### Content rules

- Three groups, always in this order: **already know → worth checking → not covered yet**.
- Never show: percentage, "score", time taken, comparison with others, celebratory confetti, "you're in the top X%".
- Every concept row carries a `MasteryBadge` (icon + word) and, where relevant, a one-line reason: "you answered 2 of 3 confidently but missed the boundary".
- Primary CTA names the concept, not "Continue".
- Retake disclaimer is explicit: placement resets.

### States

| State | Behaviour |
|---|---|
| Full result | Three groups + CTA |
| Early exit (<3 items) | "We'll adjust as you go" + start at lesson 1; no groups invented |
| All concepts solid | "You're solid across this module" + "Try the challenge items" + option to skip to module 3 |
| All unknown | Gentle framing: "Let's start at the beginning — no assumptions" |
| High-confidence error detected | Insert a fourth, non-alarming note: "One thing worth checking first — lots of people hit this" |
| Result fetch error | Retry + fall back to lesson 1 with a neutral message |

### Interaction & accessibility

- Groups are `h2` + `ul`; badges have text, not colour alone.
- On load, focus the `h1`; the result summary is announced once, politely.
- CTA is the only primary button; the two alternatives are secondary and tertiary.
- Keyboard: linear order; no custom widgets.

### Analytics

`diagnostic_completed` (duration, item count, per-concept state, placement), `diagnostic_exited_early`, `placement_cta_clicked`, `retake_started`.

### Acceptance criteria

1. No numeric score or percentage appears anywhere in the DOM (verified by test).
2. The first group rendered is always strengths.
3. Early-exit state never fabricates mastery data.
4. Screen works with a screen reader end-to-end; groups announced with counts.
5. Placement CTA is above the fold at 360 × 640.

---

## 3. Lesson, in three depth layers (`/concepts/[slug]`)

**Purpose:** one page that serves a first-timer and a senior developer without either feeling it was written for someone else.
**Entry:** diagnostic CTA, dashboard "next up", search, shared link.
**Personas:** all four; depth default differs, component set does not.

### Layout — desktop ≥1024 px

```
┌──────────────────────────────────────────────────────────────┐
│ ← Path   Module 1 · Variables        [In a minute|Std|Deep]  │
│                                       Python JS Java C++     │
├──────────────────────────────────┬───────────────────────────┤
│  Loops: why they stop one short  │  In this concept          │
│                                  │  · Predict the output     │
│  [body-lg prose, 68ch max]       │  · Step the loop          │
│                                  │  · 4 practice items       │
│  Worked example                  │                           │
│  ┌────────────────────────────┐  │  Review                   │
│  │ 1  read input   ← subgoal   │  │  Comes back in 3 days     │
│  │ 2  validate                 │  │                           │
│  └────────────────────────────┘  │  Reviewed by A. Sharma    │
│                                  │  12 Oct 2026 · Sources    │
│  [Predict lab]                   │  Changelog · Report       │
│                                  │                           │
│  [ Try 4 practice items ]        │                           │
└──────────────────────────────────┴───────────────────────────┘
```

Mobile: single column; rail collapses into a "Details" disclosure above the practice CTA; practice CTA sticks to the bottom.

### The three layers (content contract)

| Layer | Blocks | Target time | Default when |
|---|---|---|---|
| **In a minute** | one-sentence definition · one code example · one predict question | ≤60 s | `unknown` mastery, or explicit choice |
| **Standard** | definition · why it matters (real-world) · mechanism (≤4 paragraphs) · worked example with subgoal labels · one predict lab · 2–3 items · review note | 3–6 min | `shaky`, or first visit |
| **Deep dive** | everything in Standard · edge cases/gotchas · language-difference table (4 languages) · complexity/performance note · sources · 2 harder items (apply/debug) | 8–12 min | `solid`, or returning high-mastery learner |

**Lint requirements (non-negotiable):**
- Every layer contains an explanation **and** an example **and** at least one item.
- No layer is the sole home of a core explanation; a learner must never have to switch layers to understand the concept.
- Deep dive must be *denser*, not longer: no padded prose, no repeated Standard text without added information.
- Every lesson has: reviewer, last-reviewed date, sources, changelog entry.

### Layer switch behaviour

- Switching preserves scroll position proportionally and does **not** reload the page or re-run the lab.
- The switch is a `tablist`; the selected layer is announced; focus stays on the switch.
- Choice persists per learner per concept; the default is recomputed only on mastery change.
- If a lab has been interacted with, switching layers keeps its state.

### States

| State | Behaviour |
|---|---|
| Loading | Prose skeleton with the correct measure and line count; no spinner |
| Language variant missing | Tab shows "not yet"; panel shows "Reading mode in Python for now" + link to switch |
| Lab unsupported for language | Hide run controls, keep prediction + Parsons; explain in one line |
| Offline | Cached lesson readable; practice queued; banner states it |
| Content flagged by another learner | Small note only if `status != published`; drafts are never public |
| Error | Inline error with retry; the path index remains navigable |

### Interaction & accessibility

- Single `h1` (lesson title); sections in `h2`/`h3` order; "In this concept" rail is a `nav` with an ordered list.
- Depth switch and language tabs are reachable before the prose in DOM order, with a skip link to "Practice".
- Lab is fully keyboard-operable (see design system §7.9); every state change is announced.
- Code blocks scroll horizontally inside their own container; the page never scrolls sideways at 320 px.
- Reading progress is not a sticky bar that covers text; if shown, it is a 2 px line at the top of the viewport.

### Analytics

`lesson_viewed` (concept, layer, language, referrer), `layer_switched`, `language_switched`, `lab_predict_submitted`, `lab_completed`, `practice_cta_clicked`, `trust_strip_opened`, `report_opened`.

### Acceptance criteria

1. Switching layer or language never loses scroll position or lab state.
2. All three layers pass lint (explanation, example, item).
3. Keyboard-only learner can read, run the lab, switch layers and reach practice.
4. At 320 px there is no horizontal page scroll; at 200% zoom the layout reflows cleanly.
5. Deep-dive layer contains a language-difference table with all four Tier-0 languages.
6. Trust strip is present and the report action works without an account.

---

## 4. Practice feedback (`/practice/[item]`)

**Purpose:** the moment the product earns its claim — turning a wrong answer into a corrected mental model.
**Entry:** lesson CTA, dashboard "next up", review queue, direct link.
**Personas:** all four; this screen is where Priya's confidence and Dana's respect are won or lost.

### Pre-submit layout

```
┌────────────────────────────────────────────┐
│  Loops · Predict          item 2 of 4      │
│                                            │
│  How many times does the body run?         │
│  ┌──────────────────────────────────────┐  │
│  │ total = 0                            │  │
│  │ for i in range(1, 5):                │  │
│  │     total += i                       │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  ( ) 5                                     │
│  ( ) 4                                     │
│  ( ) 3                                     │
│  Not sure yet          Need a hint? (1/3)  │
│                                            │
│  [ Check answer ]                          │
└────────────────────────────────────────────┘
```

### Post-submit layout (the four mandatory blocks)

```
┌────────────────────────────────────────────┐
│  ✕ Not yet — here's what that tells us     │  ← focus lands here
│                                            │
│  You chose 5. That's what you'd get if     │
│  range included its stop value. It stops   │
│  one before.                               │
│                                            │
│  The rule: range(start, stop) covers       │
│  start … stop−1.                           │
│                                            │
│  See it                                    │
│  ┌──────────────────────────────────────┐  │
│  │ [ trace lab, opens at line 2 ]       │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  A simpler case: range(0, 2) runs twice.   │
│                                            │
│  [ Try a similar one ]                     │
│  Review this concept                       │
│  Show the full solution (after hints)      │
└────────────────────────────────────────────┘
```

### Feedback rules

1. **Never a bare verdict.** Incorrect always names the misconception behind the chosen option.
2. **Order is fixed:** what happened → the model → see it → simpler example → next action.
3. **Solution last.** "Show the full solution" appears only after all three hints are exhausted; it is styled as a quiet secondary, not a tempting primary.
4. **Correct answers still teach:** success panel states *why* it is correct and offers a harder item, never just "Great job!".
5. **No red-only signalling:** icon + word + colour on the verdict, and on every option after submission.
6. **"Not sure yet" is respected:** it is treated as `unknown`, not wrong; feedback is a short explanation plus a hint, not a full misconception lecture.

### Hint ladder behaviour

| Level | Reveals | Styling |
|---|---|---|
| 1 | The concept being tested | `warning-bg`, lightbulb |
| 2 | The specific rule that applies | `warning-bg` |
| 3 | The first step of the trace | `warning-bg` |
| After 3 | Worked example → full solution | neutral |

Hints stay visible once opened; the counter is honest ("2 of 3"); hint count is recorded.

### States

| State | Behaviour |
|---|---|
| Unanswered | Submit disabled + "Choose an answer to continue" |
| Selected | Submit enabled; change selection freely |
| Correct | Success panel + "Try a harder one" primary + "Next concept" secondary |
| Incorrect | Four-block panel + three actions |
| Hint open | Ladder expands in place; no layout jump (reserve space) |
| Hints exhausted | Worked example + solution unlocked |
| Offline | "Saved — we'll check when you're back online"; attempt queued locally |
| Submit error | Inline error + retry; selection preserved |
| Rate-limited | "Slow down for a moment" + retry timer; never loses the answer |

### Interaction & accessibility

- Options are `fieldset`/`legend` radios; arrow keys move within the group.
- On submit: `aria-live="polite"` announces the verdict in one sentence, then focus moves to the feedback heading.
- After acting on feedback ("Try a similar one"), focus moves to the new question stem.
- The trace lab deep-link carries the divergence step; when it opens, the banner is announced.
- Tap targets ≥44 px; on mobile the submit button sits in a sticky bar with safe-area padding.
- `prefers-reduced-motion`: no panel slide; instant state change with announcement.

### Analytics

`attempt_started`, `option_selected`, `attempt_submitted` (concept, surface, correct, misconception_hit, hints_used, latency), `hint_opened`, `solution_revealed`, `similar_item_clicked`, `concept_review_clicked`.

### Acceptance criteria

1. Every incorrect option in the content pack resolves to authored feedback; a missing misconception fails the build, not the UI.
2. Verdict is conveyed by icon + word + colour; greyscale screenshot still readable.
3. Focus moves to the feedback heading after submit and back to the stem after "Try a similar one".
4. Solution cannot be revealed before the third hint (verified by test).
5. Offline submission queues and replays exactly once (idempotency key).
6. No copy anywhere says "wrong", "failed", "incorrect" without a following explanation sentence.

---

## 5. Dashboard (`/home`)

**Purpose:** answer one question — *what should I learn next, and why* — above the fold, without vanity metrics.
**Entry:** login, return visit, email nudge.
**Personas:** Chen's home screen; Priya's default after one session; Umar checks it before assessments; Dana rarely uses it.

### Layout (1120 px max, 12-col at ≥1024, single column below)

```
┌──────────────────────────────────────────────────────────────┐
│  Hi Chen                                     [theme] [menu]  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Next up                                               │  │
│  │  Range boundaries                                      │  │
│  │  You've missed this twice — it unlocks functions.      │  │
│  │  [ Start · 6 min ]                                     │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────────┐  │
│  │ Review due    │ │ Mastered      │ │ Weakest concepts  │  │
│  │ 7 concepts    │ │ 11 of 24      │ │ 1. References     │  │
│  │ [ Review ]    │ │ ▓▓▓▓▓░░░░░    │ │ 2. Loop bounds    │  │
│  └───────────────┘ └───────────────┘ └───────────────────┘  │
│                                                              │
│  Path progress                                               │
│  Module 1  ✓✓✓✓✓✓   Module 2  ✓✓◐○○○                        │
│  Module 3  ○○○○○○   Module 4  ○○○○○○                        │
│                                                              │
│  Recent                                                     │
│  · Loops: prediction — 2 days ago                           │
│  · Functions: return values — 3 days ago                    │
└──────────────────────────────────────────────────────────────┘
```

### Content rules

- **Next up is one card, one concept, one reason.** The reason is generated from data ("missed twice", "prerequisite for functions", "due for review"), never invented by a model.
- Progress is `concepts mastered / total`, plus a bar. No XP, no coins, no streak, no leaderboard, no "level".
- Weakest concepts list at most 3, each linking to the concept page.
- Review due shows a count and a single action; if nothing is due, the card becomes "Nothing due — want to go deeper?" with a harder-item action.
- Recent activity is a short, undecorated list; no badges.
- No red anywhere on this screen. "Weakest" uses `warning`, not `danger`.

### States

| State | Behaviour |
|---|---|
| New learner (no attempts) | Empty state: "Start with one concept — about 6 minutes" + path list; no fake charts |
| Nothing due, all caught up | "Nothing due. Strengthen a shaky concept?" + 2 suggestions |
| Mid-path | Next up + review due + progress |
| Post-mastery | Celebrate factually: "Module 1 complete" + next module CTA; no animation |
| Data error | Section-level error with retry; other sections still render |
| Offline | Cached summary + "last updated" timestamp |

### Interaction & accessibility

- Next-up card is a link with a descriptive accessible name ("Start Range boundaries, 6 minutes, recommended because you missed it twice").
- Progress bar has `role="progressbar"` with `aria-valuenow`/`aria-valuetext` ("11 of 24 concepts mastered").
- Module strips use text + icons, not colour-only; each concept is a link in a list.
- Heading order: `h1` greeting (visually hidden or visible), `h2` per section.
- Keyboard: next-up first in tab order after navigation; no drag interactions.

### Analytics

`dashboard_viewed`, `next_up_clicked` (reason), `review_started`, `weak_concept_clicked`, `path_opened`.

### Acceptance criteria

1. The "what next" answer and its reason are visible without scrolling at 360 × 640.
2. No gamification token (XP, streak, badge, leaderboard) exists in the DOM.
3. Progress is conveyed in text as well as a bar.
4. Empty state is shown for a learner with zero attempts, with exactly one primary action.
5. All numbers are locale-formatted.

---

## Cross-screen requirements

| Area | Requirement |
|---|---|
| Navigation | Persistent top bar: logo → dashboard, path switcher, language indicator, theme, account. Mobile: bottom bar with Dashboard · Review · Search. |
| Search | `/search?q=` matches concept titles, misconception names and language-specific gotchas; results are concept-level, not page-level. |
| Empty/error | Every screen defines both; no dead ends, always one way forward. |
| Loading | Skeletons only; no full-page spinners. |
| Focus | On route change, focus `h1` and announce the page title. |
| Auth | Reading is public; saving progress, review and dashboard require an account. Account creation is offered **after** the first successful interaction, never before. |
| Analytics | No PII; every event carries `locale`, `language`, `device_class`. |
| Performance | Lesson LCP <2.5 s; dashboard <2.0 s; interaction <100 ms on mid-range Android. |

## Screen → component → token map

| Screen | Components used | Primary tokens |
|---|---|---|
| Topic picker | Button, OptionCard (chips), Card, InlineError, Skeleton | `space.4–6`, `radius.lg`, `text.body`, `brand` |
| Diagnostic result | MasteryBadge, Button, Callout, List | `success`/`warning`/`text-muted`, `space.5` |
| Lesson | DepthSwitch, LanguageTabs, CodeBlock, TraceLab, ParsonsBoard, TrustStrip, Callout | `text.body-lg`, `container.reading`, `bg-subtle` |
| Practice feedback | QuestionCard, OptionCard, FeedbackPanel, HintLadder, CodeBlock, TraceLab | `success-bg`/`danger-bg`/`warning-bg`, `space.4` |
| Dashboard | Card, ProgressBar, MasteryBadge, List, EmptyState | `surface`, `border`, `space.5` |

## Definition of done (per screen)

1. All states in this document implemented and reachable in a dev toggle.
2. Keyboard-only completion recorded; screen-reader pass recorded (NVDA or VoiceOver).
3. `axe` clean; Lighthouse accessibility ≥95; contrast verified against §2 of the design system.
4. 320 px, 768 px, 1024 px, 1440 px reviewed; 200% zoom reviewed.
5. Dark mode and RTL spot-checked.
6. Analytics events fired once per action, verified in the network panel.
7. Copy reviewed against the tone rules (no "wrong", no "failed", no urgency).
8. No raw hex values; tokens only.

---

## 6. Global chrome additions (v2)

Added after the first design review, from the founder sketch: a global search field, a full language catalog, and a "how long are you going to lock in?" session dialog. They are chrome, not new screens — every screen inherits them.

### 6.1 Global search

```
┌────────────────────────────────────────────────────────────┐
│ W  Whyline       Start  Result  Lesson  Practice  Dashboard │
│                  [ Search languages, concepts…      / ]  ◐  │
│                         ┌──────────────────────────────┐    │
│                         │ Loop boundaries     Concept  │    │
│                         │ Loop boundaries     Lesson   │    │
│                         │ Rust              Language   │    │
│                         └──────────────────────────────┘    │
└────────────────────────────────────────────────────────────┘
```

- Same field on all six screens plus the hub. `/` focuses it; `Esc` closes; `↑`/`↓` move; `Enter` opens.
- Results: languages (deep-link to the concept primer with `?lang=`), concepts, screens. Kind is always visible as text, never colour alone.
- Max 8 results, local index in the prototype. No PII, no query logging in v1.
- Empty query does nothing (no dropdown on focus); no-match copy gives three example queries.

### 6.2 Language catalog

- The topic picker shows **all 42 catalogued languages**, grouped by honest availability:
  - **Runs in the browser** — Python, JavaScript.
  - **Reading mode** — Java, C++ (authored samples).
  - **Catalogued — request a variant** — the other 38.
- A filter field sits above the groups; filtering hides chips, hides empty groups, and reports "Showing all 42 languages" / the active filter.
- Selecting a chip stores the choice (`cl-lang`), updates every "start" CTA to `?lang=`, and is announced once.
- On the lesson, the same component appears compact: current language + "42 languages" + a popover with the same filter. Choosing an authored language activates its code tab; choosing an unauthored one keeps Python and shows a callout that names the language and says it is not authored yet.
- This is the rule the catalog exists to protect: **breadth is shown, never faked.**

### 6.3 Session dialog (lock-in)

```
┌────────────────────────────────────┐
│ Focus session                   ✕  │
│ How long are you going to lock in? │
│ [15 min] [30 min] [1 hr]           │
│ Lock in · 30 min     Not now       │
└────────────────────────────────────┘
```

- Trigger: header button (label becomes the remaining time) and the lesson rail card.
- Native `<dialog>`; focus contained; `Esc` closes; focus returns to the trigger.
- 15 / 30 / 60 only, 30 default. While running: disabled duration cards, "End session" instead of "Lock in", no confirmation to stop.
- Persisted as `{ startedAt, endsAt, minutes }` in local storage so it survives navigation; expired sessions clear silently and announce completion once.
- Finishing or ending a session appends `{ startedAt, endedAt, plannedMinutes, minutes, status }` to `cl-sessions`; that log is the source of the calendar-month locked-in total shown in the dialog and on the dashboard.
- No streaks, XP, or loss framing. A session ending is not a failure.

### 6.4 Analytics and acceptance

| Event | When |
|---|---|
| `search_opened` | field focused or `/` pressed |
| `search_result_selected` | result link followed, with `kind` and `query_length` |
| `language_selected` | chip chosen, with `language` and `tier` |
| `session_started` / `session_ended` | dialog primary / end button, with `minutes` and `completed` |

1. Search is reachable and operable by keyboard on every screen; no result row relies on colour.
2. Every one of the 42 languages is clickable and produces an honest state.
3. Selecting a language updates the lesson code tab when a variant exists, and shows the "not authored" callout when it does not.
4. A session survives navigation; the header timer updates at most once per second and does not announce each tick.
5. 320 px: header stacks brand → nav → tools; search is full width; dialog fits without horizontal scroll.
6. No raw hex values; all new surfaces use tokens.

### 6.5 Open follow-ups

- `FR-13` (search), `FR-14` (session), `FR-15` (primer) and `FR-16` (stored progress) now exist in the PRD.
- A real search index needs server-side ranking, synonyms ("off by one" → loop boundaries) and locale handling; the prototype's substring match is a design placeholder.
- The primer template is authored once (range boundaries); later concepts reuse it.

---

## 7. Concept primer and stored progress (v3)

Added because selection must lead somewhere before a question: choosing a language or topic now opens a primer, and every answer and focus session is recorded.

### 7.1 Primer (`/concepts/[slug]/intro`)

```
┌──────────────────────────────────────────────┐
│ Loops · concept 2 of 24   Primer · 2 min  [▾]│
│ Range boundaries                             │
│ The bound is the first value that does not   │
│ run.                                         │
│ Why this is worth 2 minutes                  │
│ The model        [ code sample ]             │
│ Trace it before you run it (4 subgoals)      │
│ Where people slip  (named misconception)     │
│ After this, you can (3 outcomes)             │
│ [ Start with one question ]                  │
│ Open the lesson     I know this — test me    │
└──────────────────────────────────────────────┘
```

- One primary action: practice. The lesson is secondary; "test me" skips the reading, not the diagnosis.
- Language picker in the primer header keeps the choice; every CTA carries `?lang=` and `?concept=`.
- No video, no score, and no completion tick before an answer. The primer exists to make the first question fair.
- Authored once per concept and reviewed like a lesson (FR-10 trust strip applies on the real route).

### 7.2 Stored progress

| Key | Shape | Used by |
|---|---|---|
| `cl-results` | `{at, lang, concept, conceptTitle, item, answer, correct, unsure, hintsUsed}[]` | feedback confirmation, next stage, dashboard live card, mastery (2 correct on different days) |
| `cl-sessions` | `{startedAt, endedAt, plannedMinutes, minutes, status}[]` | monthly locked-in total in the dialog and dashboard |
| `cl-session` | `{startedAt, endsAt, minutes}` | header timer while a session runs |
| `cl-lang`, `cl-theme` | string | language and theme choice |

- A second check of the same answer in one page load does not create a duplicate record.
- Ending early counts elapsed minutes (minimum 1); expiry counts the planned minutes. No penalty either way.
- The monthly total is calendar-month, device-local, and labelled as such. It is not a streak, XP, or a public stat.

### 7.3 Acceptance

1. Checking an answer confirms what was saved and what is still needed for mastery.
2. The dashboard live card matches `cl-results` / `cl-sessions` after reload; the zero state is explicit, not blank.
3. A correct answer reveals the next stage; a wrong answer does not.
4. Focus time appears under the current month only, and ending early still records it.
- "Request a variant" currently only selects the language; the app needs a persisted interest signal per account.
