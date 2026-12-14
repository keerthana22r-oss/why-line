# Whyline

> **Mission:** help students move from confusion → understanding → practice → real-world confidence — for learners anywhere, in the languages they are actually expected to use.
>
> **Naming:** *Whyline* is the product name. *Concept Lab* survives only as the internal codename for the static prototype and repo identifiers — it is not learner-facing copy.

**Current status: Phase 1 (Deep Research) complete; Phase 2 (Product Definition) signed off — [PRD](docs/product/PRD.md) plus the five decisions in [decisions.md](docs/product/decisions.md); Phase 3 (UI/UX) delivered as the static prototype in [prototype/](prototype/README.md); Phase 4 (Architecture) fixes the stack, data model and content schema in [content-schema.md](docs/product/content-schema.md); Phase 5 has begun — **M1 is running in [app/](app/README.md)**: Django + DRF, the schema as models, the prototype content imported, and one class page rendered from the database. M2 is complete: content lives as YAML in [content/](content/), and that YAML is the only authoring source. `lint_content`, `import_content` and `export_content` sit around it, and `build_curriculum` generates the prototype's lesson file from it. 26 misconception keys are authored, every wrong option is keyed, and every question has a "not sure" answer. M3 is complete: the check saves an attempt, shows the authored repair, offers hints and a solution, and updates mastery. All six classes have a step-through lab in Python and JavaScript. M5 has started: a progress page shows mastery, the due review queue and the next class. The app now reads its secret key, hosts and secure-cookie flags from the environment, and `manage.py check --deploy` passes in that mode. The deploy path is now one command: `app/deploy/start.sh` migrates, imports the content, collects the static files and starts gunicorn, and the app serves its own hashed static files through WhiteNoise. `Dockerfile` builds the same process. The host is Render's free plan: [render.yaml](render.yaml) builds one free service with a generated secret and the host list taken from Render's own variables, and the database is a free Neon Postgres, so the pilot costs nothing. The code is on GitHub at `keerthana22r-oss/why-line`, on `main`. The site is not live yet: the free accounts and the Blueprint are the next steps.**

This repository holds the research and planning artefacts that should exist *before* the first line of product code. Phase 2 (Product Definition) needs a small number of decisions from you; they are at the end of this file.

---

## Documents

| Document | What it answers |
|---|---|
| [01-competitor-analysis.md](docs/research/01-competitor-analysis.md) | Who the competitors are, what they ship, what learners complain about, where the real gaps are |
| [02-learning-science-evidence.md](docs/research/02-learning-science-evidence.md) | What actually makes people learn (and what is decorative), including AI-tutoring evidence and its limits |
| [03-market-and-differentiation.md](docs/research/03-market-and-differentiation.md) | Market reality, demand signals, positioning, moat, business-model options, risks |
| [04-mvp-and-technical-plan.md](docs/research/04-mvp-and-technical-plan.md) | MVP wedge, scope in/out, content model, data model, API, stack, security, execution, AI, cost, roadmap |
| [05-differentiation-playbook.md](docs/research/05-differentiation-playbook.md) | **20 concrete ways to be better than the incumbents**, the eight worth building first, and cheap experiments to prove each |
| [06-global-and-language-strategy.md](docs/research/06-global-and-language-strategy.md) | Global audience, language tiers with evidence, the concept-first model that makes breadth affordable, i18n, compliance, PPP pricing |
| **[PRD.md](docs/product/PRD.md)** | **Phase 2 product definition:** four learner journeys, the shared lesson page, the onboarding diagnostic, functional requirements and release criteria |
| **[decisions.md](docs/product/decisions.md)** | **Phase 2 sign-off:** the five open decisions, answered, with what each one fixes |
| **[content-schema.md](docs/product/content-schema.md)** | **Final content schema:** concept, variant, question, misconception, tables and API — the contract M1 is built on |
| **[pilot-checklist.md](docs/product/pilot-checklist.md)** | **M6 gate:** what must pass before the pilot, the study protocol, and the open work with evidence for each item |
| **[pre-post.md](docs/product/pre-post.md)** | **Pilot instrument:** five reasoning questions in two forms, the answer key and what each wrong answer shows |
| **[consent.md](docs/product/consent.md)** | **Pilot consent:** one page, read aloud, with the way to stop and the way to delete |
| **[deploy-run.md](docs/product/deploy-run.md)** | **First deploy run:** the start script, the static file serving and the results of one production run, plus what a real host still needs |
| **[deploy-render.md](docs/product/deploy-render.md)** | **Render deploy:** what `render.yaml` sets, what was checked here, the steps that need the account, and the limits of this host |
| **[design-system.md](docs/design/design-system.md)** | **Design system:** tokens, measured contrast, typography, components, patterns, accessibility contract |
| **[core-screens.md](docs/design/core-screens.md)** | **Implementation spec for the core screens**, with wireframes, states, keyboard behaviour, acceptance criteria, the concept primer and stored-progress rules |
| **[app/](app/README.md)** | **M1 application skeleton:** Django + DRF, content models, the importer that reads the content YAML, and the first database-rendered class page |
| **[prototype/](prototype/README.md)** | **Clickable static prototype of the six core screens** — token-driven, dependency-free, plus global search, a 42-language catalog, a six-class tutor course (first program → variables → decisions → loops → functions → collections) with code in 12 languages, five tool topics (Docker, Kubernetes, Git, HTTP, testing), saved attempts, a focus-session dialog and a monthly locked-in total |

---

## Run the prototype

```bash
python3 scripts/build_tokens.py                 # regenerate prototype/assets/tokens.css
cd prototype && python3 -m http.server 3000 --bind 0.0.0.0
```

Open <http://localhost:3000>. No dependencies and no build step; start at `index.html` for the review guide. `prototype/assets/tokens.css` is generated from `docs/design/tokens.json` — edit the JSON, not the CSS. `prototype/assets/curriculum.js` is generated from `content/` by the Django command `build_curriculum` — edit the YAML, not the JS.

---

## How to read the evidence

- **[V]** *Verified* — vendor page, official docs, peer-reviewed paper, primary dataset. Link included.
- **[R]** *Reported* — credible third party (review site, press, individual complaint). Signal, not proof of a pattern.
- **[E]** *Estimate* — my calculation; assumptions stated.
- **[H]** *Hypothesis* — a belief to test, not a finding.

Prices and feature sets were checked in **November 2026** and will drift. Re-check before quoting anything to a user.

---

## The short version

1. **The gap is diagnosis, not content or AI.** Every major platform tells you *that* you were wrong. Almost none tells you *why your specific reasoning* was wrong. That is the wedge.
2. **Visual learning is not automatically better.** Visualisation has a moderate effect (g ≈ 0.44), but a later meta-analysis found visualisations alone produce **no reliable overall advantage**. What works is **prediction and interaction**. Build predict-then-reveal, not animation.
3. **AI is infrastructure, not a differentiator.** Harvard's RCT showed large AI-tutoring gains; Khanmigo's two-year, 18-school trial showed ~0.06–0.08 SD/year and concluded the constraint is **engagement, not access**. Hint-first, grounded, deterministic-by-default.
4. **Breadth is affordable only through the content model.** One concept graph, many language variants: language #2 costs ~35% of #1, language #6 ~15–20%. Without that, "all languages" means twenty curricula and a dead project.
5. **The most expensive part is content, not code.** A defensible lesson with misconception-keyed questions costs 4–8 expert hours.
6. **Your feature list is ten products.** The MVP is one vertical slice — deliberately.

---

## The wedge

> **Misconception-aware, comprehension-first practice for anyone learning a technical topic** — one concept graph, many languages, starting executable in Python and JavaScript.

**Who it is for:** a 16-year-old writing their first loop, a university student between courses, a career switcher, and a working developer revising fundamentals. All four land on the same lesson page; the product adapts to what they can already do, not to what year they are in. There is no semester, intake or cohort model, and no topic is reserved for a particular qualification. **Progression is mastery-gated: clear a concept, move to the next.**

Three pillars, each tied to evidence in doc 02:

1. **"Why your answer was wrong"** — every distractor maps to an authored misconception; feedback names the model, then repairs it.
2. **Predict-then-reveal labs + faded Parsons problems** — commit to an outcome, step the real machine state; arrange and complete code rather than staring at it. Both are auto-gradable, cheap to author, mobile-friendly and language-portable.
3. **Prerequisite-aware "what next"** — mastery gates ("clear this concept, then move on") plus spaced, interleaved review of *code*, not flashcards.

Plus the trust layer (reviewer, last-reviewed, changelog, published item stats) that the incumbents cannot credibly claim.

Deliberately **not** in v1: community, certificates, a multi-language judge, video, gamification, a chat sidebar. Reasons in docs 04 and 05.

---

## Decisions settled (Phase 2 sign-off)

All five are answered in [decisions.md](docs/product/decisions.md):

| # | Decision | Answer |
|---|---|---|
| 1 | **Tier-0 languages** | Python + JavaScript executable; Java + C++ as read-only variants |
| 2 | **Second axis of breadth** | Non-language tracks after the first path — zero execution-adapter cost |
| 3 | **Build shape** | Django + DRF + Next.js, 14 weeks part-time; HTMX only if the date slips below 8 |
| 4 | **Localisation policy** | English at launch; feedback translated before prose, by measured demand |
| 5 | **Pilot shape** | Private pilot first (10–20 learners, 3 countries), then public with outcome data |

Phase 2 is complete: PRD, four journeys, design tokens and the final concept/variant schema exist. No product code yet — **M1** (skeleton plus schema) is the next milestone.
