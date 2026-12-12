# Whyline — static prototype: six core screens, a six-class course and beginner bridge pages

A dependency-free, token-driven prototype of the screens specified in [`docs/design/core-screens.md`](../docs/design/core-screens.md). It exists so the design can be reviewed in a browser **before** the application skeleton is built.

**Product name:** Whyline. **Internal codename:** Concept Lab — still used in repo identifiers, file names and CSS/JS names, but never in learner-facing copy.

## Run it

From the repository root:

```bash
python3 scripts/build_tokens.py          # regenerates assets/tokens.css from docs/design/tokens.json
cd prototype && python3 -m http.server 3000 --bind 0.0.0.0
```

Then open <http://localhost:3000/>. The index page links to all six screens plus light/dark and demo-state controls.

No install, no build tool, no framework, no network calls.

Once one page has loaded, `sw.js` keeps the twelve pages at install and every other file a page loads on first use, so the prototype also opens with no connection. HTML is network-first and assets are cache-first with a background refresh, so a new build shows at once. A link with `?concept=…` or `?lang=…` opens the same cached page offline, because the query stays in the address bar and the page reads it.

## Screens

| Page | Spec | What to review |
|---|---|---|
| `index.html` | — | Hub, what is real vs demo, design decisions |
| `start.html` | §1, §6.2 | Full 42-language catalog with filter, no-account promise; each tile opens its introduction |
| `language.html` | bridge | Class 1 for all 42: what it is, uses, a first program in that language, and the six-class list |
| `course.html` | bridge | The tutor spine: the same six classes for any language, one class at a time with code, the common trap, a misconception-keyed check, and skip-ahead |
| `topic.html` | bridge | Five non-language topics — Docker, Kubernetes, Git, HTTP and APIs, testing — each with a two-minute hands-on task and one reasoning check, so a search lands somewhere honest and active |
| `placement.html` | §2 | Six questions, one per class, in the chosen language; skip anything unused |
| `start-result.html` | §2 | Three groups from the placement record, no score anywhere, strengths first |
| `variables.html` | §7.1 | First concept primer: variables, assignment/rebinding, worked trace, common trap, the same misconception-keyed check as class 2 |
| `intro.html` | §7.1 | Loops primer: model, worked trace, common trap, key terms, then practice |
| `lesson.html` | §3, §6.2 | Depth switch, language tabs + full picker, trace lab, focus card, trust strip |
| `practice.html` | §4 | Misconception feedback, hint ladder, solution gating |
| `dashboard.html` | §5 | Next-up reasoning, no gamification, new-learner state |

## Orientation on every screen

Each page carries one line under its title saying what happens here and on the next click — “What you'll do: answer up to six questions…”, “What happens next: you choose one of 42 languages…”. The line is written once, in HTML (`.page-intent`, rendered by JS only where a page rebuilds its own header: the class list, a class page and a topic), so a reader who lands mid-flow from a search result or a shared link knows what the screen is for. Where a state would falsify the line, the page rewrites just the sentence with `setIntent()`, keeping its bold label: `start-result.html` names a shaky class, a blank one or none at all; `placement.html` adds that a saved placement will be replaced; `dashboard.html` describes the new-learner view, which hides the demo cards. `scripts/check_prototype.js` fails if a page loses the line.

## Chrome added in v2

Every page shares three pieces of chrome, added from the founder sketch and specified in `core-screens.md` §6:

- **Global search** in the header. Press `/` anywhere and type a language, a class, or a topic — “variables in Java” and “Docker” both work; `↑`/`↓` moves, `Enter` opens, `Esc` closes. Results are links with a visible kind: language, class, topic, concept, screen.
- **Language catalog**, 42 languages in three honest tiers: **interactive today** (Python — the lab and practice walk through it), **reading mode** (11 languages with a code sample for all six classes), and **first program only** (the other 30). Every tile opens class 1 with a first program authored for that language; 12 languages carry code from variables through collections. A class with no sample for the selected language says so instead of faking one. The tier each language claims is checked against the samples it actually has (`scripts/check_prototype.js`). The choice persists (`cl-lang`) and travels in `?lang=`.
- **Lock-in dialog** (“How long are you going to lock in?”). 15/30/60 minutes, native `<dialog>`, timer in the header, survives navigation via `cl-session`, no streak or penalty. Also opened from the lesson rail.

## Primer → practice → saved results

- Selecting a language opens its **language introduction** first: class 1, with what the language is, what people use it for, and a first program authored for that language. The page then lists the **six classes** — first program, variables, decisions, loops, functions, collections — and each links to `course.html?lang=…&class=…`, so a learner can follow the order or skip to what they need.
- `course.html` is the tutor spine. One shared teaching script (`assets/curriculum.js`) supplies the goal, two paragraphs, the common trap, a hands-on task, a no-score reasoning check and key terms; per-language code is looked up by class. A missing sample is labelled and offers the Python version, never invented.
- The two deeper primers — **variables** and **range boundaries** — are linked from their classes as the slower read with a worked trace and key terms. Language choice persists, and every CTA carries `?lang=` and `?concept=`.
- **Placement** (`placement.html`) asks the six class checks once each, in the learner's language, and writes a single `cl-placement` record: the language, the timestamp and one entry per answered class (`choice` + `correct`). Leaving a question blank is allowed and reads as “not covered yet”. Submitting opens `start-result.html`, which is rendered from that record — solid, worth checking and not covered, in class order, with the first shaky class named as the place to start. With no record the page says so and offers the check instead of showing results.
- **Practice** is one drill for whichever class `?concept=` names, in whichever language `?lang=` names; with no concept it opens loops, and a concept that is not one of the six says so and opens loops anyway. The question, snippet and feedback come from the same curriculum check the class uses, plus the depth a class chooses to author: per-option blocks, an optional “not sure” answer, a hint ladder and a solution note shown with the learner's own snippet. A class with none of those gets its `why` and takeaway, so every class routes here honestly.
- Checking a practice answer writes a real record to `cl-results` on the device: concept, class title and number, language, answer, correctness, unsure flag, hints used, timestamp — and the explanation the learner was shown (the question, why the chosen answer fails, what is true instead, the rule to keep), so the dashboard can repeat it later. Re-submitting the same answer does not add a second record. The feedback panel names what was saved and what is still needed for mastery.
- A correct answer reveals the **next class** as the next stage (or the course page after collections). Mastery still needs two correct answers on different days.
- **Returning to the start page** shows “Continue class N · language” for the last class answered on the device, with a note naming it; choosing another language there switches the button back to that language's introduction.
- **The saved-data card** on the dashboard offers an **export** (one JSON file of answers, focus time and placement) and a **clear**. Clear asks for confirmation, then removes answers, focus time and placement from the browser; it cannot be undone.
- **The six-question check feeds the dashboard.** With no saved answers, the next-up card starts at the first class the check left shaky, then the first one left blank, in the language of the check, and says which it is.
- Every finished or ended lock-in appends to `cl-sessions`; the dialog and the dashboard show the **total time locked in this calendar month**.

## Diagrams for the idea

Every class and topic carries a diagram next to the prose, because some ideas survive a picture better than a paragraph. `assets/visuals.js` builds them from plain DOM, styled by tokens — no chart library, no canvas, no network.

- **Steppable traces**: variables (the name label moves from 10 to 12, the old value stays put), loops (six steps, a running total, and the boundary value that is reached but not run), and a language-agnostic `start` flow that shows your line, the runtime and the output.
- **Direct-manipulation figures**: decisions uses a slider across the 60 boundary, jump buttons for 59/60/61 and a `>=` / `>` switch, so one character visibly moves the boundary; collections lets you jump to index 0, the last valid index or one past the end.
- Steps are controlled by Back / Next / Restart with a six-segment progress track, and the loops trace writes its sentence under the counters, not only to screen readers.
- **Static diagrams** for functions (return vs print, side by side), Docker, Kubernetes, Git, HTTP and testing.
- Steppers use real buttons, `role="status"` announcements and no autoplay; the figures use text plus layout, so they survive dark mode and reduced motion.
- A diagram appears even when a language has no authored code sample for that class — the idea is language-agnostic, and the page still says the sample is missing.

## What is real

- **Tokens are generated, not copied.** `assets/tokens.css` is produced from `docs/design/tokens.json`; the build fails if the light and dark palettes diverge.
- **The Whyline identity ships with the prototype.** A teal brand palette (contrast documented in `design-system.md`), a self-hosted Fraunces display face for headings and the wordmark (OFL, files in `assets/fonts/`), an inline SVG trace mark in every header, and `assets/favicon.svg` linked from all twelve pages.
- **Install and share assets are real files, generated from the mark.** `assets/icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `icon-1024.png`, `assets/icons/favicon-32.png`, `assets/apple-touch-icon.png`, `assets/social/whyline-share-1200x630.png` and the dark alternate `assets/social/whyline-share-dark-1200x630.png`; the installable manifest is `site.webmanifest`. Regenerate with `python3 scripts/build_brand_assets.py` (needs Pillow; the OFL font used for rasterising is vendored in `scripts/assets/`). The hub carries Open Graph and Twitter tags using the light card.
- **One deployment caveat:** `og:image` is a relative path so the static prototype works anywhere; a deployed host should rewrite it to an absolute URL for social scrapers.
- **Accessibility mechanics**: skip link, landmarks, one `h1`, native radios in `fieldset`/`legend`, roving-tabindex tabs with arrow keys, visible focus, `aria-live` announcements, 44 px targets, focus moved to feedback headings.
- **Responsive layout** from 320 px up, plus reduced-motion handling and dark mode (OS default, user override persisted).
- **The interactions that carry the product thesis**: prediction → divergence, misconception-specific feedback, hint ladder, solution gated behind three hints.
- **Search, language selection and the focus session** are working, not mockups: they read and write local storage, update every page, and handle keyboard input.
- **Saved attempts and focus time** are real on-device records, not mockups: a class check and a practice answer both write `cl-results`, and the dashboard's next step, counts, review button, path dots and resume link are computed from those records on every load. A wrong answer also keeps the reasoning that was shown with it, so the dashboard can still explain it after the learner leaves the page; a record from an older build says the explanation was not kept instead of inventing one.
- **Placement is real.** The questions are the authored class checks, not new copy; `cl-placement` drives every number and every class name on the starting-point page, and it sets the dashboard's first next-up when no answer is saved.
- **Offline is real.** `sw.js` caches the twelve pages and their assets after the first visit; there are no external requests at any time.
- **The device data is yours.** The dashboard exports it as JSON and clears it, so test data from the prototype never has to stay.

## What is demo data

- Curriculum prose, class checks, code samples and practice questions are authored content, not live data.
- The dashboard's next step, mastery count, progress bar, review count and button, path dots and resume link are computed from `cl-results` for the language of the most recent attempt. The “Demo learner” cards under them are the only made-up numbers, and the page says so.
- Placement is real: its groups, count and CTA come from the `cl-placement` record you just made.
- Pearson/teacher names, dates and item counts are placeholders.
- Only on-device records are real: attempts (`cl-results`), focus sessions by month (`cl-sessions`), the active session (`cl-session`), placement (`cl-placement`), language and theme.
- The trace lab runs a fixed 11-step script for one Python snippet; it does not execute code.

## Checks

`node scripts/check_prototype.js` from the repository root needs no dependencies: it validates every page's asset references and cache versions, the offline cache in `sw.js` (every page listed), the dashboard's export and clear controls, the start button's resume hooks, the shape of all six checks (and each per-language variant: exactly one correct option, real feedback, a caption on every shared/neutral variant), and that each catalog tier matches the samples behind it. It exits non-zero with a list of problems.

## Known gaps (deliberate)

- **Syntax colouring is a small local scanner, not a parser.** `app.js` wraps comments, strings, numbers, keywords and call names in spans with five token roles, each measured at 4.5:1 on the code background in both themes. It is deliberately shallow: no regex literals, no multi-line strings, no embedded languages. The text itself is untouched, so copy-paste and screen readers get exactly the sample.
- Practice has one wired question and one lab; every class page also ends with a reasoning check. The other question types (Parsons, find-the-error, fill-in-the-blank) are specified but not prototyped.
- Language switching changes the code sample but the lab stays Python; Java/C++ show a "reading mode" note as specified.
- No routing framework: each screen is its own HTML file, linked from the shared header.
- Print styles hide the chrome and keep cards whole, but no page has a dedicated print layout.
- All 42 languages have an authored **first program**. Twelve have a sample for every one of the six classes, collections included (Python, JavaScript, Java, C++, C#, Go, Rust, TypeScript, PHP, Ruby, Kotlin, Swift). Every other class state is labelled, never faked.
- Search is a client-side ranked match over a generated index (42 languages, 252 classes, 5 topics, screens), not the server-side search the spec calls for. It handles `concept + language` phrases but has no stemming or typo tolerance.
- Practice is one Python loop question; every class page now ends with its own reasoning check. The check's snippet is written in the language you are on wherever that language has a sample, and falls back to Python (with a note) where it does not. Collections is checked in the language itself for all twelve sampled languages, with its own question, choices and feedback in each, because what happens past the end differs enough everywhere that Python's choices would be false: `IndexError` in Python, `undefined` in JavaScript and TypeScript, `ArrayIndexOutOfBoundsException` in Java and Kotlin, `IndexOutOfRangeException` in C#, a runtime panic in Go, undefined behaviour in C++, `None` from `get` in Rust, a warning plus `null` in PHP, `nil` in Ruby, a trap in Swift. For the thirty unauthored languages the collections check is **reasoning only**: the same class-check slot, but with no snippet, choices that talk about positions rather than error names, and a caption saying plainly that no language is named — because the reaction past the end differs (an error, an empty value, an unchecked read) and none of it can be claimed for a language with no authored sample. Classes 2–5 still show the Python snippet with a caption saying so, since there the snippet genuinely is Python's; their questions, choices and feedback were audited and contain no Python-only wording (positions, branch letters, pass counts), and the loops feedback no longer names `range(1, 5)`, so a Java learner reading their own loop is not told about Python's function. Class 1 uses each language's own first-program sample, so its check needs no caption. Functions follows the same rule as collections — twelve authored versions and the reasoning-only fallback for the rest — and is checked in the language itself for all twelve sampled languages: the no-value reads `None` in Python, `undefined` in JavaScript, `null` in PHP and `nil` in Ruby, while Java, C++, C#, Go and TypeScript report the assignment as a compile error, Rust gives `()`, Kotlin `Unit` and Swift `Void`.
- Placement is six items — one per class — so it can point at a starting class but is not a validated instrument. It reuses the class checks rather than a separate item bank.
- Topics are introductions to five tools, not courses: each page has a short hands-on task and ends with one short reasoning check, but topic answers are not saved and do not count toward the six classes.
- Monthly focus totals are local to one browser; a signed-in account would sync them server-side.
