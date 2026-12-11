# 04 — MVP Scope and Technical Plan

**Status:** proposal for Phase 2/4. No code yet.
**Revision note:** updated for a **global audience** and **many languages**, built on a concept-first model so each additional language costs ~20–35% of the first rather than a full curriculum ([06 §4](06-global-and-language-strategy.md)).

---

## 1. The MVP in one paragraph

> A learner opens one concept path (*Programming Fundamentals*), reads a short lesson, predicts what a code snippet does, steps through the real execution when they are wrong, completes faded Parsons and misconception-keyed questions, and is told what to study next. The same concept is available in **Python and JavaScript (executable)** and **Java and C++ (read-only variants)** — proving the multi-language model before it is scaled.

**Who it must work for:** any learner aged 16+ beginning a topic, with no assumed academic stage. The pilot deliberately mixes a school student, a university student, a career switcher and a working developer — the same lesson page has to serve all four, with depth inferred from performance rather than declared at signup.

**MVP success criterion (Phase 6):** 15 learners across at least 3 countries and mixed backgrounds complete Module 1 unaided; ≥10 can explain a misconception they held and corrected; ≥8 return within a week; pre/post gain on Module 1's concept inventory is measurable and positive; the second-language variant of a lesson is produced in ≤35% of the first language's authoring time.

### Scope: in

| Area | v1 scope | Numbers |
|---|---|---|
| Content model | Concept → misconception → per-language variant → question | Schema designed before any content is authored |
| Languages | **Python, JavaScript** executable; **Java, C++** read-only variants | 4 languages, 2 execution adapters |
| Content | 1 path, 4 modules, 24 lessons | Fundamentals → functions → collections → intro complexity |
| Labs | 2 lab types with a language-neutral trace protocol | (a) variable/reference state tracer, (b) loop/iteration stepper |
| Practice | 6 question types | MCQ (keyed), predict-output, faded Parsons, find-the-error, fill-in-blank, true/false + justification |
| Items | 150 reviewed questions | ≈6 per lesson, each with explanation, concept and misconception tags |
| Feedback | Authored misconception feedback + 3-step hint ladder | No AI needed for the core loop |
| Review | Spaced, interleaved queue scheduled by concept **× surface** | SM-2-lite, exam-date mode later |
| Progress | Concept mastery + error history + "what next" | Prerequisite graph drives recommendations |
| Auth | Email + password, verification, reset, 16+ gate | No social login |
| Admin | Django admin for questions; content authored in git | No custom CMS |
| i18n | ICU messages + locale routing, English shipped | Scaffolding from day one |
| Trust | Reviewer, last-reviewed, changelog, report-an-error | Visible on every lesson |
| AI (flagged) | "Explain my mistake" | Quota-limited, grounded, off by default |
| Deploy | Docker Compose on one VPS, Postgres, Redis, CDN, backups | Public pilot URL |

### Scope: out (with reasons)

| Not in v1 | Reason |
|---|---|
| Multi-language **judge** (compiled execution) | Highest security/cost risk; read-only variants deliver most of the breadth value first |
| Tier 2/3 languages (TS, C#, Go, Rust, SQL, Kotlin…) | Schema must be proven first; each needs a variant pass, some an adapter |
| Code execution for Java/C++ | CheerpJ/Judge0 later; read-only + Parsons + prediction covers comprehension |
| Community, forums, comments | Empty-forum problem; permanent moderation cost, now in many languages |
| Projects module | Each needs a rubric and reviewer |
| Assessments/exams, proctoring | Needs item banks + integrity design |
| Certificates | Cannot compete with free verified certs |
| Native mobile apps | Responsive + PWA |
| Gamification | Anxiety risk, zero learning value, copied in a week |
| Custom CMS / rich editor | Django admin + git is enough for one author |
| Microservices, Kubernetes, GraphQL | No problem they solve at this scale |
| Full localisation of lesson content | Translate by measured demand, not hope ([06 §6](06-global-and-language-strategy.md)) |

---

## 2. Content model: the actual product

### 2.1 Repository layout (authoring in git)

```
content/
  languages.yaml                 # python, javascript, java, cpp: id, runtime, tier
  concepts/
    loops.off_by_one.yaml        # concept: explanation, prereqs, curricula tags
    data.reference_vs_value.yaml
  misconceptions/
    loop_stops_at_stop_value.yaml
  paths/python-fundamentals/path.yaml
  modules/01-variables-and-types/
    module.yaml
    lessons/01-what-is-a-variable/
      lesson.yaml
      blocks/02-predict.yaml
      blocks/03-trace.yaml
      questions/q01.yaml
      variants/
        python.md                # idiomatic commentary + code
        javascript.md
        java.md
        cpp.md
```

Why git for v1: reviewable diffs, history, no CMS to build, CI linting, and content survives any framework change. Trade-off: non-technical authors need a CMS later — acceptable for a solo author, and the import command means the CMS can be added without moving content.

### 2.2 Concept and variant schema (illustrative, not final)

```yaml
# concepts/loops.off_by_one.yaml
id: loops.off_by_one
title: "Why loops stop one short"
prereqs: [loops.for_range]
curricula:
  - { board: ap-csa, unit: 2 }
  - { board: cs1-generic, week: 3 }
visual_model: range_boundary   # references a lab template
related: [loops.while_vs_for]
```

```yaml
# questions/q01.yaml
concept: loops.off_by_one
difficulty: 2
surface: predict          # recall | trace | debug | apply
stem: |
  How many times does the body run?
variants:
  python:
    code: |
      total = 0
      for i in range(1, 5):
          total += i
    answer: 4
  javascript:
    code: |
      let total = 0;
      for (let i = 1; i < 5; i++) total += i;
    answer: 4
  java:   { code: "for (int i = 1; i < 5; i++) total += i;", answer: 4 }
  cpp:    { code: "for (int i = 1; i < 5; i++) total += i;", answer: 4 }
options:
  - { text: "4", correct: true }
  - { text: "5", misconception: loop_stops_at_stop_value }
  - { text: "3", misconception: loops.off_by_one_other_direction }
explanation_ref: misconceptions/loop_stops_at_stop_value
```

**The rule that makes this a product and not a quiz site:** an option without a `misconception` (or explicit `noise: true`) is a guess, not a diagnosis.

### 2.3 Lint rules enforced in CI

- `concept` exists; every cited misconception exists; `scope` matches the variant language
- every option is `correct` xor has `misconception`
- exactly one correct answer per variant
- explanation present and references the concept
- no "all/none of the above"; option length parity (±40%)
- every variant's answer verified by a recorded method (`manual:<reviewer>` or `exec:<runner-id>`)
- `reviewed_by` + `reviewed_at` present before `status: published`
- no duplicate stems within a concept

Failing any rule fails the build. This is how content quality survives without a review team — and how a second language can be added without quietly lowering standards.

---

## 3. Architecture

### 3.1 Stack

| Layer | Choice | Why | Rejected |
|---|---|---|---|
| Backend | **Django 5.x + DRF** | Known to you; auth, admin, ORM, migrations included; admin is a free content tool | FastAPI (no admin) |
| DB | **PostgreSQL 16** | Relational concept graph, JSONB for variant payloads, `tsvector` search | MySQL, MongoDB |
| Cache/queue | **Redis** | Rate limits, session cache, review-queue jobs | — |
| Frontend | **Next.js (App Router) + TypeScript + Tailwind + Radix** | SSR for SEO across languages/locales; React for labs; Radix for accessible primitives | Vite SPA (SEO), templates+HTMX (fallback) |
| i18n | **next-intl** (ICU) + locale routing | Message catalogs, pluralisation, `hreflang` | Hand-rolled strings |
| Diagrams | **Mermaid** (static) + **React Flow** (interactive graphs) + custom SVG state views | Mermaid is MIT, text-authored, diffable; render untrusted input in a sandboxed iframe | Canvas (inaccessible) |
| Editor (later) | **CodeMirror 6** | Smaller than Monaco, better mobile | Monaco |
| Async | **Defer Celery**; cron + management commands | Review rebuilds and emails don't need a broker yet | Celery now |
| Payments (later) | **Merchant of record** | Global VAT/GST + fraud handled | Stripe + DIY tax |
| Deploy | **Docker Compose, one VPS, Caddy, Cloudflare CDN** | Cheapest, simplest, portable | Kubernetes, serverless |

### 3.2 Build shape

**Option A — Django + DRF + Next.js (recommended, ≥13 weeks part-time).** SEO for lesson pages in multiple languages/locales is a real acquisition channel; labs need React anyway. Cost: two runtimes, auth plumbing, ~2–3 weeks of setup.

**Option B — Django templates + HTMX + React islands (<8 weeks).** One deployable, fast to a working loop, weaker for labs.

**Non-negotiable either way:** the **API contract, content schema and language-variant schema stay identical**, so the frontend can be swapped and languages can be added without rewriting content. Choosing Option A "to learn Next.js" is a bad reason; this project already has enough unknowns.

### 3.3 Runtime

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| CDN[CDN / Caddy]
  CDN --> N[Next.js]
  N -->|session cookie, same site| D[Django + DRF]
  D --> P[(PostgreSQL)]
  D --> R[(Redis)]
  D -.->|flagged| AI[LLM adapter + validators]
  G[Git content] --> L[Content lint CI]
  L -->|import| P
  N -->|locale routing| I[i18n messages]
  U -.->|Tier 0| W[Pyodide / JS sandbox in Worker]
  D -.->|Tier 1, later| X[Isolated judge VM + gVisor]
  D -.->|later| CJ[CheerpJ for Java in browser]
```

**Auth pattern:** Next.js is a thin BFF; the browser only talks to the Next origin. Django session cookie is `HttpOnly`, `Secure`, `SameSite=Lax`; CSRF double-submit. No JWTs in `localStorage`; no tokens spread across subdomains.

### 3.4 API surface (v1)

```
GET    /api/v1/languages
GET    /api/v1/concepts/{slug}?lang=python        # concept + variants + related
GET    /api/v1/paths | /paths/{slug}?lang=
GET    /api/v1/lessons/{slug}?lang=
POST   /api/v1/lessons/{slug}/complete
GET    /api/v1/practice/next?concept=&lang=&surface=
POST   /api/v1/attempts                            # answer + feedback
POST   /api/v1/attempts/{id}/hint                  # ladder step
GET    /api/v1/review/queue
POST   /api/v1/review/{item_id}/grade
GET    /api/v1/progress | /recommendations/next
POST   /api/v1/ai/hint                             # flagged, quota-limited
POST   /api/v1/reports                             # "this is wrong"
GET    /api/v1/me/export | DELETE /api/v1/me
```

Conventions: `Accept-Language` + explicit `lang` override, cursor pagination, `ETag` on public content, one error envelope, idempotency keys on submissions.

---

## 4. Data model

```mermaid
erDiagram
  USER ||--|| PROFILE : has
  USER ||--o{ ATTEMPT : makes
  USER ||--o{ REVIEW_ITEM : owns
  USER ||--o{ LESSON_PROGRESS : tracks
  LANGUAGE ||--o{ CONCEPT_VARIANT : renders
  CONCEPT ||--o{ CONCEPT_VARIANT : has
  CONCEPT ||--o{ CONCEPT_EDGE : prereq
  CONCEPT ||--o{ QUESTION : assesses
  CONCEPT ||--o{ CONCEPT_CURRICULUM : tagged
  MISCONCEPTION ||--o{ QUESTION_OPTION : explains
  QUESTION ||--o{ QUESTION_VARIANT : localised
  QUESTION_VARIANT }o--|| LANGUAGE : in
  QUESTION ||--o{ QUESTION_OPTION : has
  ATTEMPT ||--o{ RESPONSE : contains
  RESPONSE }o--|| QUESTION_OPTION : selects
  SUBJECT ||--o{ PATH : contains
  PATH ||--o{ MODULE : contains
  MODULE ||--o{ LESSON : contains
```

| Entity | Critical fields | Notes |
|---|---|---|
| `User` / `Profile` | email, Argon2 hash, role, verified_at, locale, level | 16+ gate; soft-delete with anonymisation |
| `Language` | id, name, tier, runtime (`pyodide`/`js`/`judge`/`none`), enabled | Drives UI, adapters and lint |
| `Concept` | id, title, explanation, prereqs, visual_model | Language-agnostic; the reusable core |
| `ConceptVariant` | concept, language, body_md, code, gotchas, verified_by | ~20–35% marginal cost per language |
| `ConceptEdge` | from, to, kind | Prerequisite graph |
| `Misconception` | id, name, description, remediation, scope (`universal`/`language`) | The taxonomy |
| `Question` | concept, difficulty, surface, stem, explanation | Language-neutral where possible |
| `QuestionVariant` | question, language, code, answer, verification_method | Answer must be machine-verified |
| `QuestionOption` | question, text, is_correct, misconception_id, noise | Constraint: one correct |
| `Attempt` / `Response` | user, question(+variant), duration, hint_count, misconception_hit | Hints are data |
| `ReviewItem` | user, concept, surface, due_at, interval, ease, lapses | Scheduled by concept × surface |
| `LessonProgress` | user, lesson, state, completed_at | |
| `ConceptCurriculum` | concept, board, unit | Syllabus coverage queries |
| `AIInteraction` | purpose, prompt_hash, tokens, model, flagged_reason | Redacted; cost audit |
| `ContentReport` | object, reason, status, locale | Trust layer |
| `AuditLog` | actor, action, object, ts | Publishes and role changes |

Deferred until scheduled: `Discussion`, `Project`, `Achievement`, `Assessment`, `Certificate`, `RegionPrice`.

---

## 5. Security, privacy, accessibility

### 5.1 Security checklist (gate before pilot)

- [ ] Argon2 hashing; min length 10; breach-list check (k-anonymity API); no composition rules
- [ ] Email verification + reset with single-use, time-limited tokens
- [ ] Session cookie `Secure`/`HttpOnly`/`SameSite=Lax`; rotation on login; 30-day max
- [ ] CSRF middleware + double-submit for the BFF; no JWT in browser storage
- [ ] RBAC `learner` / `reviewer` / `admin`, enforced server-side on every route
- [ ] Rate limits: login 5/min/IP, register 3/h/IP, attempts 60/min/user, AI 10/day/user (Redis)
- [ ] Validation at serializers **and** content lint at import
- [ ] XSS: server-side Markdown allowlist, CSP with nonces, no raw HTML from content or users
- [ ] Diagram injection: Mermaid rendered server-side or in a sandboxed iframe; never interpolate learner input into diagram source
- [ ] Dependency scanning (`pip-audit`, `npm audit`), pinned lockfiles
- [ ] Secrets in env/secret store; `.env` never committed
- [ ] Backups: nightly encrypted Postgres dump, off-host, restore tested monthly
- [ ] No untrusted code on the app host (§6)

### 5.2 Privacy and global compliance

- Collect the minimum: email, display name, learning events. No phone, no address, no birthdate.
- Cookie-less analytics where possible; no ad pixels.
- Export + delete endpoints from day one (GDPR/UK GDPR, India DPDP, LGPD, CCPA).
- Age gate: **16+ only** in v1 (avoids COPPA/parental-consent obligations).
- Retention: AI logs 90 days redacted; learning events for account lifetime; documented policy.
- Keep user/event tables free of cross-region foreign keys so an EU-region deployment is possible later.

### 5.3 Accessibility (WCAG 2.2 AA from the first component)

- Semantic HTML, landmarks, one `h1`, skip link
- Labs fully keyboard-operable (`←/→` step, `Space` play/pause, `Esc` reset), visible focus
- `aria-live="polite"` for execution output and feedback; never `assertive`
- Correctness conveyed by icon + text + colour, never colour alone
- Contrast ≥4.5:1 text, ≥3:1 UI, verified with a tool
- `prefers-reduced-motion` respected; all lab motion steppable
- Code blocks: monospace, resizable, keyboard-scrollable, `<pre><code>`
- `axe-core` in component tests; Lighthouse a11y budget ≥95; one keyboard-only and one screen-reader pass per release
- A written accessibility statement (needed for institutional procurement)

---

## 6. Code execution across languages

**The rule: never execute untrusted code on the application server.**

| Tier | Languages | Mechanism | Limits | Trade-off |
|---|---|---|---|---|
| **0 — MVP** | Python, JavaScript | Pyodide in a Web Worker inside a sandboxed iframe; native JS in a Worker with no DOM/network | 5 s CPU, 256 MB, terminate on timeout | No server cost, instant; Python only via WASM (no threads/sockets/multiprocessing — [Pyodide constraints](https://pyodide.org/en/stable/usage/wasm-constraints.html)); large first download |
| **1 — v1.1** | Java, C, C++ | **Judge0 CE** (71 language versions, GPL-3.0, self-host) on a **separate** host, containers under **gVisor** (`runsc`), no egress, read-only FS, non-root, CPU/PID/time limits | ~2 s CPU, 128 MB, 64 PIDs | Real grading; ops work, abuse controls, per-execution cost |
| **1b — optional** | Java | **CheerpJ** (OpenJDK compiled to WebAssembly, runs in the tab, `Runtime.exec` rejected, commercial licence for self-hosting beyond evaluation) | Browser tab limits | No server, but licensing and initial download |
| **2 — v2** | Tier 2/3 | Shared judge + per-language adapters; SQL gets a schema/query sandbox, not a binary | per-job budgets | Breadth without new infrastructure |
| **3 — later** | any | Firecracker-class microVMs | per-job | Strongest isolation, most engineering |

**Read-only variants are a deliberate design choice, not a compromise:** for Java and C++ the MVP ships code reading, predicted output, Parsons and bug-finding — all of which teach comprehension — with answers verified offline by the reviewer and recorded in `verification_method`.

---

## 7. AI integration (not a chatbot)

**Purpose:** adapt authored feedback to the learner's level and answer "why is my answer wrong?" within the current question. Not: generate the curriculum, not: arbitrary chat, not: reveal solutions.

```
submit → deterministic check → authored feedback for the misconception
       → [optional] AI rewrites it at the learner's level, grounded in
         concept + misconception + lesson excerpt + hint level
       → validators (schema, answer-leak, reading band, no new claims)
       → fallback: authored text (always available)
```

| Concern | Design |
|---|---|
| Provider independence | one `LLMProvider` interface, adapters per vendor, env-configured |
| Grounding | context = concept + misconception remediation + lesson excerpt; "use only this" |
| Output contract | JSON schema validated before display |
| Answer-leak guard | reject correct option verbatim, full solution code, "the answer is" below hint level 2 |
| Cost control | per-user daily quota, token cap, cache keyed by (question, misconception, level), global kill switch |
| Safety | no PII to the model; no free-form chat in v1; redacted logs |
| Quality | 50-prompt golden set + regression on every prompt/model change; weekly spot-check |
| Failure mode | validator rejection or provider error → authored feedback. The learner never sees an error screen |

**Why not a chat box:** Khanmigo's trial says usage, not access, is the constraint; un-grounded chat is where hallucination and answer-giving concentrate ([02 §5](02-learning-science-evidence.md)). A focused "explain my mistake" button is more useful and far cheaper to operate.

---

## 8. Cost model

All figures **[E]** and to be replaced by measurements.

| Driver | Pilot (~100 users) | 5,000 MAU |
|---|---|---|
| VPS (2 vCPU/4 GB) | $10–25/mo | $40–80/mo |
| Managed Postgres | $0–15/mo | $25–60/mo |
| CDN / storage | $0–5/mo | $5–20/mo |
| Domain + TLS | ~$15/yr | same |
| Email | free tier | $10–20/mo |
| AI (flagged, capped) | $5–20/mo | measure per learner |
| Backups | included | $5–15/mo |
| **Infra subtotal** | **$20–60/mo** | **$100–250/mo** |
| Content authoring | **100–200 h** for 24 lessons in language #1; +~35% for language #2; +~20% each for #3–4 | — |

**The real cost is content and your time, not servers.** At 5,000 MAU, depth — not infrastructure — is the constraint. Language #5 onward is only affordable because of the variant model.

---

## 9. Testing and verification

| Layer | Tool | Must prove |
|---|---|---|
| Content lint | Python script in CI | Every variant has a concept, misconception tags, a verified answer, a reviewer |
| Unit | `pytest` + `factory_boy` | Feedback selection, hint ladder, mastery update, review scheduling, variant fallback |
| API | `pytest-django` + DRF client | Auth, permissions, rate limits, `lang` fallback, error shapes |
| E2E (3 flows) | Playwright | Register → lesson → practice → feedback; review queue; account deletion |
| Accessibility | `axe-core` + manual keyboard | No critical violations on 5 core pages; lab fully keyboard-operable |
| Performance | Lighthouse + `k6` smoke | LCP <2.5 s on mid-range Android/4G; API p95 <300 ms |
| Security | `pip-audit`, `npm audit`, manual checklist | No high-severity findings before pilot |
| Learning | 20-item concept inventory, pre/post | Gain measurable; misconception recurrence drops |

No blanket coverage target. Cover the feedback engine, auth and variant resolution thoroughly; leave marketing pages alone.

---

## 10. Roadmap

| Master-prompt phase | Status | Output |
|---|---|---|
| 1. Deep research | **Done** | docs 01–06 |
| 2. Product definition | Next | PRD, 3 journeys, final concept/variant schema, language tier confirmation |
| 3. UI/UX design | Next | Tokens, 6 wireframes, 3 hi-fi screens, lab interaction spec, locale-aware components |
| 4. Architecture | Partly done | Final stack, ERD, API spec, threat model |
| 5. MVP development | M1–M5 | Working vertical slice, 2 executable + 2 read-only languages |
| 6. Testing & validation | M6 | Report + 15-learner, 3-country pilot |
| 7. Launch | after M6 | Public URL, monitoring, feedback loop, outcome data published |
| 8. Continuous improvement | ongoing | Language tiers, tracks, cohort mode — in that order of evidence |

| # | Milestone | Deliverable | Acceptance test | Est. |
|---|---|---|---|---|
| **M0** | Decisions + design system | Tokens, 6 components, 3 wireframes, locale rules | Contrast + focus checks pass; one component renders in 2 locales | 1 wk |
| **M1** | Skeleton + **language/variant schema** | Repo, CI, Compose, auth, concept/variant/question models, admin, one lesson rendered per language | Add a 5th language row and a variant without a migration; lint blocks an unverified answer | 2.5 wks |
| **M2** | Content pipeline + Module 1 | Lint rules, import command, 6 lessons × 4 language variants, 36 items | Second-language authoring measured ≤35% of first; CI rejects a keyless option | 2.5 wks |
| **M3** | Practice + feedback engine | Attempt API, keyed feedback, hint ladder, mastery update, variant fallback | Wrong answer produces authored misconception text in every language | 2 wks |
| **M4** | Interactive labs | Trace lab + loop stepper over the language-neutral protocol; Python + JS adapters | 10 manual runs; keyboard-only completion; axe clean; 360 px viewport | 2.5 wks |
| **M5** | Progress + review + "what next" | Dashboard, spaced queue by concept × surface, prerequisite-aware recommendation | Queue rebuilds correctly after a simulated 14 days; no recommendation violates a prereq | 1.5 wks |
| **M6** | Pilot | Security + a11y gates, deploy, 15 learners / 3 countries, pre/post instrument | Checklist complete; sessions observed; report written | 2 wks |

**Total ≈ 14 weeks part-time.** Add 30–50% for reality. If that is too long, cut modules 3–4 of the path — **never** cut the feedback engine or the variant schema; those are the product and the breadth economics.

### After the pilot, in evidence order

1. More content (depth beats features).
2. Java/C++ execution (judge under gVisor) and CheerpJ evaluation.
3. Debugging gym + polyglot concept pages ([05 D4, D5](05-differentiation-playbook.md)).
4. Non-language tracks: DSA, OS, DBMS, networks — zero adapter cost, real breadth.
5. AI hint assistant *if* pilot data shows learners get stuck without it.
6. Tier 2 languages (TypeScript, SQL, C#, Go, Rust), then cohort mode, then community.

---

## 11. Things in the master prompt I recommend against

| Proposal | Verdict | Reasoning |
|---|---|---|
| All languages simultaneously | **Stage it** | Breadth is a content-economics problem; the variant model must exist first |
| 20+ subjects at launch | Defer | Content cost is linear, quality is not |
| Community in v1 | Defer | Empty forums are negative social proof; moderation is permanent, now multilingual |
| Certificates | Defer | Free verified certs exist; competing here is a marketing war |
| AI assistant as headline | Demote | Commoditised, costly, engagement-constrained |
| Animated illustrations | Replace | Steppable state views win on evidence and cost |
| Full code judge in v1 | Defer | Security risk without learning payoff for a fundamentals path |
| Celery/K8s from day one | Defer | Redis yes; Celery when async work exists; K8s never at this scale |
| PostgreSQL *and* MySQL | Choose one | Postgres only |
| "Bootstrap or a modern UI framework" | Choose deliberately | Tailwind + Radix for an accessible custom system |
| Machine-translating all content at launch | Refuse | Technical terminology breaks; translate by demand behind review |
| Measuring success by scores | Replace | Measure error recurrence + pre/post gain |

---

## 12. Open decisions (blocking Phase 2)

1. **Tier-0 languages:** Python + JavaScript executable, Java + C++ read-only (recommended) — or a different four?
2. **Second axis of breadth:** more programming languages vs. non-language tracks (DSA/OS/DBMS/networks/system design) after the first path. *(Recommendation: non-language tracks — zero adapter cost.)*
3. **Build shape:** Django + Next.js (~14 wks) vs. Django + HTMX (~8 wks).
4. **Localisation policy:** English launch + demand-driven translation (recommended) vs. translate UI into 3 locales up front.
5. **Pilot shape:** private 15-learner, multi-country pilot (recommended) vs. public launch immediately.
