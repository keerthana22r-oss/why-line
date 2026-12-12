# Design System — Whyline

**Status:** proposed for implementation · **Source of truth:** [`tokens.json`](tokens.json) · **Screens:** [`core-screens.md`](core-screens.md)
**Target:** WCAG 2.2 AA, mobile-first from 320 px, dark mode, RTL-ready, no hard-coded visual values in components.

---

## 1. Principles

1. **Content is the interface.** Chrome recedes: no decorative gradients, no stock illustrations, no autoplay. Reading width 68ch, lesson body 18 px.
2. **Calm by default.** Motion only when it explains a change of state. No confetti, no streak animations, no bouncing.
3. **One primary action per screen.** Everything else is secondary or tertiary, and visually subordinate.
4. **State, not labels.** Depth comes from measured mastery, never from "beginner mode" a learner must admit to.
5. **Never shame.** No red-only errors, no "FAILED", no public comparison. The harshest word we use is "not yet".
6. **Fast on a cheap phone.** <150 KB JS for the reading route, no layout shift, system fonts first.
7. **Works without a mouse, without sound, without colour.** Every status has text and an icon.

---

## 2. Colour

Two themes, identical semantics. Tokens: `color.light.*` / `color.dark.*` in [`tokens.json`](tokens.json). Implement as CSS custom properties on `:root` and `[data-theme="dark"]`.

| Role | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#FFFFFF` | `#0B1117` | Page background |
| `bg-subtle` | `#F5F7FA` | `#111823` | Section wash, code gutter |
| `surface` | `#FFFFFF` | `#141C27` | Cards, panels |
| `surface-2` | `#F0F3F7` | `#1B2532` | Hover rows, inert chips |
| `border` | `#E1E6ED` | `#27313F` | Dividers, card outline |
| `border-strong` | `#C3CBD6` | `#3A4657` | Input outline (decorative) |
| `text` | `#0F172A` | `#E6EDF6` | Body, headings |
| `text-secondary` | `#475569` | `#A9B6C6` | Supporting copy |
| `text-muted` | `#64748B` | `#8795A8` | Meta, captions |
| `brand` | `#0E5A5A` | `#7FD8CD` | Primary action, links, mark tile |
| `brand-hover` | `#0A4646` | `#A7E8E0` | Hover/active brand |
| `brand-subtle` | `#E6F3F1` | `#0E2E2C` | Selected option, active nav |
| `brand-subtle` | `#EEF2FF` | `#1E2742` | Selected option, active nav |
| `success` / `-bg` | `#05603A` / `#ECFDF3` | `#6EE7B7` / `#07271D` | Correct answer, mastery |
| `danger` / `-bg` | `#B42318` / `#FEF3F2` | `#FDA4AF` / `#2A1114` | Incorrect, destructive |
| `warning` / `-bg` | `#93370D` / `#FFFAEB` | `#FCD34D` / `#2A1D07` | Hint, caution |
| `info` / `-bg` | `#175CD3` / `#EFF8FF` | `#93C5FD` / `#0B2239` | Neutral explanation |
| `focus` | `#0F766E` | `#7FD8CD` | Focus ring |

### Measured contrast (computed from `tokens.json`, not estimated)

| Pair | Light | Dark | Requirement |
|---|---:|---:|---|
| `text` on `bg` | **17.85** | **16.09** | 4.5 |
| `text-secondary` on `bg` | **7.58** | **9.21** | 4.5 |
| `text-muted` on `bg` | **4.76** | **6.23** | 4.5 |
| `brand` on `bg` | **7.99** | **11.39** | 4.5 |
| `on-brand` on `brand` | **7.99** | **11.39** | 4.5 |
| `success` on `success-bg` | **7.26** | **10.46** | 4.5 |
| `danger` on `danger-bg` | **6.05** | **9.34** | 4.5 |
| `warning` on `warning-bg` | **7.21** | **11.40** | 4.5 |
| `info` on `info-bg` | **5.57** | **8.94** | 4.5 |
| `focus` on `bg` (UI) | **5.47** | **11.39** | 3.0 |
| `text` on `brand-subtle` | **15.69** | **12.32** | 4.5 |
| `code-comment` on `bg-subtle` | **5.75** | **6.00** | 4.5 |
| `code-string` on `bg-subtle` | **7.27** | **11.69** | 4.5 |
| `code-number` on `bg-subtle` | **6.34** | **12.36** | 4.5 |
| `code-keyword` on `bg-subtle` | **7.44** | **10.69** | 4.5 |
| `code-function` on `bg-subtle` | **5.58** | **9.88** | 4.5 |

**One banned combination:** `text-muted` on `bg-subtle` measures **4.43** (light) — below 4.5. Use `text-secondary` (7.06) there. Disabled text is exempt under WCAG, but do not rely on the exemption.

### Colour rules

- **Never colour-only.** Correct/incorrect always carries an icon **and** a word ("Correct", "Not yet").
- Never signal error with red text alone; use `danger` + `danger-bg` + icon + text.
- Brand colour is for **actions and links**, not for large decorative areas.
- Charts/mastery maps must remain readable in greyscale and with deuteranopia; use icon + label, not hue.
- Max two accent colours visible per viewport.

### Code colour

Five roles colour code samples: `code-comment`, `code-string`, `code-number`, `code-keyword`, `code-function`. Every role clears 4.5:1 on `bg-subtle` in both themes (rows above), because code sits on that surface. The colours are decoration: the scanner only wraps existing characters in spans, so the text, the copy-paste result and the screen-reader output never change. Meaning never depends on hue — the words and punctuation carry it.

---

## 3. Typography

| Style | Size / line-height | Weight | Use |
|---|---|---|---|
| `display` | 40 / 48 | 700 | Landing hero only |
| `h1` | 32 / 40 | 700 | One per page |
| `h2` | 24 / 32 | 650 | Section headings |
| `h3` | 20 / 28 | 600 | Sub-sections, question stems |
| `body-lg` | 18 / 30 | 400 | **Lesson prose** |
| `body` | 16 / 26 | 400 | UI copy, options |
| `body-sm` | 14 / 22 | 400 | Meta, helper text |
| `caption` | 12 / 18 | 500 | Labels, badges (letter-spacing .01em) |
| `code` | 15 / 24 | 400 | Code blocks, output, identifiers |

Rules:
- Body text never below 16 px; lesson prose never below 18 px.
- Max measure: 68ch prose, 52ch forms. No justified text. No text in images.
- Line length shrinks before font size does on small screens.
- Headings use sentence case. All-caps only for `caption` labels, never for sentences.
- Use tabular numerals for progress counts and code output.
- Underlines always visible on inline links; colour alone is not a link signal.

**Display face.** The wordmark, `h1`, `h2` and the italic emphasis in the hero use **Fraunces** (variable, weight 400–700, roman and italic), self-hosted as two latin-subset WOFF2 files (~149 KB total) under the SIL Open Font License; the licence ships in `prototype/assets/fonts/OFL.txt`. Body, controls, captions and code stay on the system sans and monospace stacks so reading speed and the <150 KB JS budget are unaffected. Fraunces is a deliberate identity choice: a warm, confident serif for the *why* voice, while UI copy stays quiet and utilitarian. If the font fails to load, the stack falls back to Iowan Old Style, Georgia, serif before the generic serif — layout and contrast do not change. Only `h1`, `h2`, the wordmark and one hero italic use it; never body copy or code.

---

## 4. Space, layout, elevation

**Spacing scale (4 px base):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 (`space.1`–`space.9`).

| Layout | Value |
|---|---|
| Page gutters | 16 px (xs) · 24 px (md) · 32 px (lg) |
| Reading container | 680 px (`container.reading`) |
| App container | 1120 px (`container.app`) |
| Lesson grid ≥1024 px | prose 680 + rail 280 + 32 gap |
| Section rhythm | 32 px between blocks, 48 px between major sections |
| Card padding | 16 px (mobile) · 24 px (desktop) |
| Min tap target | 44 × 44 px |

**Elevation:** cards use a 1 px border, **not** a shadow. Shadows are reserved for overlays (menus, dialogs). This keeps the reading surface flat and calm.

**Radii:** 6 (inputs, badges) · 10 (buttons, options) · 14 (cards) · 20 (panels) · full (pills, avatars).

---

## 5. Motion

| Token | Value | Use |
|---|---|---|
| `fast` | 120 ms | Hover, focus, small state changes |
| `base` | 180 ms | Panels, layer switch, options |
| `slow` | 240 ms | Route-level transitions (sparingly) |
| easing | `cubic-bezier(0.2, 0, 0, 1)` | Standard |

- Animate **opacity and transform only** (never height/width/top/left).
- Lab stepping is **user-triggered**; nothing auto-plays. No looping animation anywhere.
- `prefers-reduced-motion: reduce` → all durations 0 ms; state changes remain visible via instant style change.
- No motion may be the only indicator that something changed; pair with text or a live-region announcement.

---

## 6. Iconography

- 20 px default, 24 px in navigation, 16 px inline with `caption`.
- 1.75 px stroke, round caps, current-colour fill none.
- Required set: `check-circle`, `x-circle`, `alert-triangle`, `lightbulb`, `book-open`, `clock`, `arrow-right`, `arrow-left`, `rotate-ccw`, `chevron-down`, `panel-left`, `globe`, `code`, `eye`, `eye-off`, `external-link`, `flag`.
- **No emoji for status.** Emoji is never used as an icon in product UI.

**Brand mark.** The mark is a stepped “trace” line rising to a dot: the idea that a wrong answer has a path you can follow to the reason. It is inline SVG (24 viewBox, 2.2 stroke, round caps and joins, `currentColor`) inside the brand tile, so it inherits `brand`/`on-brand` in both themes and needs no image request. The favicon (`prototype/assets/favicon.svg`) is the same geometry on a 32 px rounded tile. Wordmark: “Whyline” in the display face at `body-lg`, weight 600; the `prototype` pill stays in caption type. Minimum mark size 20 px; never place the mark on a non-token colour or recolour the dot separately.

**Raster exports.** `python3 scripts/build_brand_assets.py` renders every raster asset from the same 32-unit geometry and the light-theme token colours, so the mark cannot drift between SVG and PNG. It requires Pillow and the OFL Fraunces variable TTF vendored in `scripts/assets/`.

| Asset | Size | Use |
|---|---|---|
| `icons/icon-192.png`, `icons/icon-512.png` | 192, 512 | Manifest / installable app, rounded tile on transparency |
| `icons/icon-512-maskable.png` | 512 | Android maskable icon: full-bleed tile, mark inset to 76% |
| `icons/icon-1024.png` | 1024 | Store listing / source export; not referenced by the manifest |
| `icons/favicon-32.png` | 32 | PNG favicon fallback for browsers without SVG favicons |
| `apple-touch-icon.png` | 180 | iOS home screen: full-bleed square, mark inset to 86% (iOS applies its own mask) |
| `social/whyline-share-1200x630.png` | 1200×630 | Open Graph / Twitter `summary_large_image` card |
| `social/whyline-share-dark-1200x630.png` | 1200×630 | Dark-surface alternate (dark feeds, newsletter, decks); the light card remains the default OG image |

The share cards use `bg-subtle`, `text`, `text-secondary`, `brand`, `border` and `on-brand`; they are editorial rather than promotional — wordmark, tagline (“Every answer has a reason. Find yours.”), one explanatory line and the trace as an oversized graphic. The dark variant swaps in the dark-theme roles and the inverse mark (light-teal tile, dark trace) so the mark keeps its contrast; it is the only asset that inverts the mark. `prototype/site.webmanifest` declares the app icons and mirrors `brand` as `theme_color`.
- Icons are `aria-hidden` when adjacent text carries the meaning; otherwise they need an accessible name.

---

## 7. Components

Every component below is specified with states and accessibility contract. Implementation must consume tokens; a lint rule should fail builds containing raw hex values in component files.

### 7.1 Button
- **Variants:** primary (filled `brand`), secondary (outline `border-strong`), ghost (text `brand`), danger (filled `danger`).
- **Sizes:** sm 32 px, md 40 px, lg 48 px; min width 88 px; 44 px min touch target via padding.
- **States:** default, hover, active, focus-visible (2 px `focus` ring, 2 px offset), loading (spinner + `aria-busy`, label unchanged), disabled (`opacity .5`, `aria-disabled`, no pointer events).
- **Rules:** one primary button per view. Loading never changes width. Never disable submit without an inline reason.

### 7.2 OptionCard (answer choice)
- Full-width card, 44 px min height, 16 px padding, 1 px border, radius 10.
- **States:** default · hover (`surface-2`) · selected (`brand-subtle` + 2 px `brand` border + check affordance) · correct (`success-bg` + `success-border` + check icon + "Correct") · incorrect (`danger-bg` + `danger-border` + x icon + "Not yet") · revealed-correct-when-wrong (outline only, labelled "Correct answer") · disabled.
- **Semantics:** native radio input inside `fieldset` + `legend` (the question stem). Never a div with `role="radio"` unless arrow-key handling is implemented.
- **Rule:** after submission the chosen wrong option stays visibly marked **and** the correct one is marked; both carry text labels.

### 7.3 QuestionCard
- Anatomy: surface card → concept chip → stem (`h3`) → optional `CodeBlock` → options → helper row ("Not sure yet" ghost action · "Need a hint?" ghost action) → submit bar.
- Submit disabled until a selection exists; the disabled state has helper text ("Choose an answer to continue").
- On mobile the submit bar sticks to the bottom with `env(safe-area-inset-bottom)`.

### 7.4 FeedbackPanel
Four blocks, always in this order:
1. **What happened** — "You chose 5. That's what you get if `range` includes its stop value."
2. **The model** — the correct rule, 1–3 sentences.
3. **See it** — slot for a trace lab or diagram, deep-linked to the divergence step.
4. **Try it** — a simpler example, then actions: *Try a similar one* (primary), *Review this concept* (secondary), *Show the full solution* (tertiary, only after the hint ladder is exhausted).
- Container gets `role="region"` + `aria-labelledby` on its heading; focus moves to the heading after submit.
- Never renders a bare "Incorrect." The misconception text is mandatory (content lint guarantees it exists).

### 7.5 HintLadder
- Levels 0–3. Button label exposes state: "Need a hint? (1 of 3)".
- Each hint reveals in place, previous hints stay visible, `warning-bg` surface, lightbulb icon, `aria-live="polite"`.
- After level 3: "Show a worked example" → "Show the solution" (destructive-secondary styling, not danger).
- Hint usage is recorded as data, not punished visually.

### 7.6 CodeBlock
- `pre > code`, monospace 15/24, `bg-subtle`, radius 10, horizontal scroll with visible affordance, copy button with `aria-label="Copy code"` and a 2 s "Copied" confirmation.
- Optional line numbers in a separate non-selectable column; highlighted line uses `warning-bg` + left border, never colour alone (add "line 4" in the caption).
- Syntax colours must meet 4.5:1 on `bg-subtle`; do not rely on syntax colour for meaning.
- No horizontal page scroll: the block scrolls, the page does not.

### 7.7 LanguageTabs
- `role="tablist"` with roving tabindex; `←/→/Home/End` switch; `aria-controls` the code panel; panel has `role="tabpanel"` and `tabindex="0"`.
- Shows availability: unavailable languages are present but marked "reading mode" or "not yet", never hidden silently.
- Changing language preserves scroll position and the current step in a lab.

### 7.8 DepthSwitch
- Segmented control, 3 options: **In a minute · Standard · Deep dive**.
- `role="tablist"` (it changes content in place), arrow-key navigation, selected state = `brand-subtle` + `brand` text + 2 px border.
- Labels are about **time and purpose, never ability**.
- Visible label: `aria-label="Explanation depth"`.

### 7.9 TraceLab
- Regions: prompt + predict input → controls → state panel (variables) → stack panel → heap panel (references) → output console → divergence banner.
- Controls: `Back`, `Step`, `Play/Pause`, `Reset`; keyboard `←` `→` `Space` `Esc`; play advances at 600 ms and stops at the divergence.
- State tables use `caption` + `th scope="col"`; changed values get `warning-bg` **and** the text "(changed)".
- Output console is `aria-live="polite"`, `role="log"`, max 200 lines, auto-scroll only when the user is already at the bottom.
- Divergence banner: "Your prediction: 5 · Actual: 4 · Diverged at line 3" — text, not just colour.

### 7.10 ParsonsBoard
- Two lists: "Code pieces" and "Your solution". Drag-and-drop **and** keyboard: `Space` picks up, arrows move, `Space` drops, with `aria-live` announcements ("Moved line 3 to position 2").
- Syntax-highlighted pieces; no line numbers (order is the answer).
- "Check order" is primary; partial credit is not shown as a percentage.

### 7.11 MasteryBadge
- Three states: `solid` (check icon, `success`), `shaky` (half-circle, `warning`), `unknown` (dash, `text-muted`).
- Always icon + word + colour. Legend appears wherever the badge is first used on a page.
- Never used to rank learners against each other.

### 7.12 TrustStrip
- One line: "Reviewed by A. Sharma · 12 Oct 2026 · Sources · Changelog · Report an issue".
- `body-sm`, `text-secondary`; report is a link to a short form, never a modal.
- Appears on every lesson and every question detail (collapsed on mobile behind "Details").

### 7.13 Callout / InlineError / EmptyState / Skeleton
- Callout: icon + title + body, `info`/`warning`/`success`/`danger` surfaces; `role="note"` (never `alert`, to avoid interrupting).
- InlineError: `danger` text + icon, `aria-describedby` on the field, focus moves to the first invalid field on submit.
- EmptyState: one sentence, one action, no illustration.
- Skeleton: matches final layout exactly; no spinner for content that has a known shape.

### 7.14 Dialogs and toasts
- **Dialogs only for destructive confirmation** (delete account, reset placement). Focus trap, `Esc` closes, focus returns to the trigger, `aria-modal="true"` + labelled title.
- **No toasts for errors** (they vanish); use inline messages. Toasts are allowed only for non-critical confirmations like "Copied".

### 7.15 GlobalSearch
- One field in the header on every screen; placeholder names the three things it finds: "Search languages, concepts…".
- Pressing `/` focuses it from anywhere that is not already a text field; `Esc` closes, `↑`/`↓` move through results, `Enter` opens the highlighted one.
- Results are **links, not commands**: every row names its kind (`Language`, `Concept`, `Screen`) in a pill, so the destination is predictable before the click.
- Maximum 8 results; no infinite scroll, no "did you mean", no personalised ranking in v1. No-match copy suggests three example queries instead of apologising.
- The index is local and static in the prototype; in the app it is a server query with the same result shape. Queries are not persisted.
- Accessibility: labelled input, `aria-controls` + `aria-expanded`, results are a list of links, focus visibly moves on arrow keys, results panel closes on blur/Escape.

### 7.16 LanguageCatalog / LanguagePicker
- **Every language the platform intends to support is listed and clickable.** Three honest tiers: `Runs in the browser` (executed), `Reading mode` (authored sample, no execution), `Catalogued — request a variant`.
- Never hide an unavailable language, and never render fake code for it. Selecting one with no authored variant shows a callout naming the language and saying the page is showing Python.
- Selection persists locally (`cl-lang`); deep links accept `?lang=` and win over the stored value.
- Two layouts from one component: a **catalog grid** with a filter field (onboarding) and a **compact picker** in a popover (lesson header). The compact picker repeats the filter.
- Chips are buttons with `aria-pressed`; the tier is visible text, not colour alone. Target height ≥44 px in the grid, 32 px in the compact popover.
- The count is always shown ("42 languages"), because breadth is the promise; the caveat sits next to it, because honesty is the other half.

### 7.17 SessionDialog (lock-in)
- Opened from the header session button or an in-page "Choose a length" trigger. Native `<dialog>` + `showModal()` for focus containment and `Esc`.
- Three durations only: 15 / 30 / 60 minutes, as radio cards. Default 30. The primary button repeats the choice ("Lock in · 30 min").
- While a session runs, the header shows `mm:ss` in tabular numerals, a success dot, and an accessible label with the remaining time. The dialog switches to "Session running" + **End session**; the duration cards are disabled, not hidden.
- The timer is a nudge, not a lock: leaving the page is always possible, and ending a session has no penalty and no confirmation step.
- Announce start and end once through the polite live region; never announce each tick, and never use urgency copy. No streak, no XP, no "you failed to focus".
- State is local (`cl-session` with an absolute `endsAt`), so it survives reloads and cross-page navigation in the prototype.

---

## 8. Patterns

| Pattern | Rule |
|---|---|
| Feedback | Always the four blocks in 7.4. Solution last. |
| Correctness | Icon + word + colour, in that priority. |
| Focus after submit | Move to the feedback heading, not to the top of the page. |
| Focus after navigation | Move to the `h1`, announce the page title. |
| Live regions | One `polite` region per page for lab output and feedback; never `assertive`. |
| Forms | Labels above inputs, `autocomplete` set, inline errors, no placeholder-as-label. |
| Destructive | Type-to-confirm for account deletion; no dark-pattern defaults. |
| Loading | Skeletons for known shapes; button spinners for actions; never a full-page spinner. |
| Offline | Banner "You're offline — answers will sync", queue attempts locally. |
| Empty data | Say what will appear and offer the one action that creates it. |

---

## 9. Content and tone

- Second person, present tense, short sentences. Define a term before using it.
- Say **"not yet"**, never "wrong" alone or "failed".
- Praise strategy and effort, not intelligence ("You traced the loop correctly", not "You're smart").
- No urgency, no countdowns, no "last chance", no fake scarcity.
- Numbers and dates localised (`Intl`), code identifiers never localised.
- Microcopy examples:

| Situation | Copy |
|---|---|
| Submit disabled | "Choose an answer to continue" |
| Incorrect | "Not yet — here's what that answer tells us" |
| Hint available | "Need a hint? (1 of 3)" |
| Solution gate | "Show the full solution" |
| Empty dashboard | "Nothing due. Pick one concept to strengthen." |
| Placement | "You already know: variables, types" |

---

## 10. Accessibility contract

**Baseline:** WCAG 2.2 AA. Every component above ships with its states and keyboard behaviour; "we'll add a11y later" is not an accepted state.

- Contrast: measured table in §2; UI components/focus ≥3:1.
- Keyboard: every interactive element reachable and operable; no traps; visible focus at all times; skip link to main content.
- Zoom: usable at 200% and reflow-clean at 320 px width.
- Semantics: one `h1`, ordered headings, landmarks (`header`/`nav`/`main`/`footer`), lists for lists, `fieldset`/`legend` for option groups.
- Screen readers: `aria-live` for async output; `aria-describedby` for helper/error text; lab state tables announced with headers.
- Motion: `prefers-reduced-motion` honoured; no flashing; nothing auto-plays.
- Colour: never the sole carrier of meaning; greyscale legibility check per screen.
- Targets: 44 × 44 px minimum; 8 px spacing between adjacent targets.
- Testing: `axe-core` in component tests + Lighthouse a11y ≥95 + one keyboard-only pass and one screen-reader pass (NVDA or VoiceOver) per release.

---

## 11. Implementation notes

- **Token source:** [`tokens.json`](tokens.json) generates CSS custom properties (`--color-*`, `--space-*`, `--text-*`, `--radius-*`, `--duration-*`) and the Tailwind theme. Components reference variables only.
- **Theme:** `:root` = light; `[data-theme="dark"]` overrides; default follows `prefers-color-scheme`; user choice persists and is announced.
- **RTL:** logical properties only (`margin-inline`, `padding-inline`, `inset-inline-start`). No `left`/`right` for layout.
- **Fonts:** system stack first; `Inter` subset (latin, latin-ext) as `woff2` with `font-display: swap` and `size-adjust` fallback metrics to avoid CLS; `JetBrains Mono` subset for code only.
- **Budgets:** reading route <150 KB JS gzipped; lab components lazy-loaded; no icon font (inline SVG); images avoided in lessons (SVG diagrams only).
- **Guardrails:** lint forbids raw hex in components; a token diff requires a visual-regression run; adding a new component requires states + a11y notes in this file.
- **Definition of done for any component:** all states implemented, keyboard contract tested, axe clean, dark mode verified, RTL spot-checked, 320 px and 1440 px screenshots reviewed, tokens only.
