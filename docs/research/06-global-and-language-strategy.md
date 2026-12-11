# 06 — Global and Multi-Language Strategy

**Decision being recorded:** this is a global platform, not a regional one, and it will cover many languages and technical subjects — but breadth is earned through a **concept-first content model**, not by writing a separate curriculum per language.

---

## 1. What "global" actually changes

Global does not mean "same product everywhere". It changes six things, and only one of them is translation:

| Dimension | What varies | Product consequence |
|---|---|---|
| **Language of instruction** | English, Spanish, Portuguese, Hindi, Indonesian, Arabic, French… | UI i18n is cheap; *content* localisation is not. Sequence by demand (§6) |
| **Programming language** | Curricula differ by country: Java/C++ in universities, Python in AI/data, JS in web | Multi-language tracks over one concept graph (§4) |
| **Syllabus** | AP CSA (US), IB DP CS, A-Level (UK), CBSE/state boards (India), national CS1/CS2 | Concept-level curriculum tags (§9) |
| **Bandwidth & device** | Mid-range Android, metered data, shared devices | Text-first, PWA, <100 KB lesson, no autoplay media |
| **Price** | Purchasing power differs 4–6× between markets | PPP tiers + merchant of record (§7) |
| **Law** | GDPR/UK GDPR, India DPDP, Brazil LGPD, CCPA/CPRA, COPPA | Age gate, consent, export/delete, data residency plan (§8) |

**The trap:** treating "global" as "translate the UI and ship". The expensive, valuable work is language *coverage of concepts* and syllabus fit, not string tables.

### 1.1 No gatekeeping

There is **no assumed academic stage and no fixed curriculum boundary**. The platform is for anyone who wants to learn a topic — a 16-year-old beginner, a university student, a career switcher, a working developer revising fundamentals — and for any topic, not only what an undergraduate degree happens to include.

This is enforced in the product, not just the copy:

- **Every path opens with a diagnostic**, so prior knowledge is measured rather than assumed.
- **Progression is mastery-gated:** clear a concept (correct on a new surface, twice, spaced) and the next unlocks; clear a module's check and you skip the module.
- **No cohort, semester or intake model.** Term dates, class lists and enrolment windows are an institutional add-on, never a learner requirement.
- **No declared level.** A professional revising normalisation and a first-time learner use the same concept page at different depths; depth is inferred from performance, not from a signup form.
- **No topic prerequisites by credential.** Prerequisites are *concepts*, not degrees — the graph decides what you need, not your transcript.

---

## 2. Which languages, and why (evidence, not vibes)

Language rankings disagree because they measure different things — and that disagreement is useful:

| Source | What it measures | Latest reading |
|---|---|---|
| **Stack Overflow 2026** (n≈14,099 for languages) | What developers use | JavaScript 62%, SQL 58.4%, HTML/CSS 58%, Python 58%, TypeScript 43.8%, Bash 28.6%, Java 27.6%, C# 27.1%, C++ 24.3% |
| **TIOBE, Sep 2026** | Search/engineering chatter | Python 17.76% (#1), C 10.28% (#2), C++ 8.67% (#3), Java 7.54% (#4) |
| **GitHub Octoverse 2025** | Monthly contributors | TypeScript #1 (≈2.64M), growth >66% YoY, attributed partly to AI-assisted coding |
| **PYPL** | Tutorial searches = **learning intent** | Python #1, dominated by Python |

Sources: [Stack Overflow 2026](https://survey.stackoverflow.co/2026/technology/data.md), [SO 2026 press release](https://stackoverflow.co/company/press/archive/stack-overflow-annual-developer-survey-ai-trust-conditional), [TIOBE](https://www.tiobe.com/tiobe-index), [rankings comparison](https://business.daily.dev/resources/global-programming-language-rankings-explained/)

**Rules derived**

1. **Use PYPL/TIOBE for learning demand, Stack Overflow for usage, Octoverse for direction.** Do not rank by usage alone: C is #2 on TIOBE largely because of legacy code, but it is still a *teaching* language in many curricula — which matters to us.
2. **Python and JavaScript first.** Highest learning demand, and both run in the browser (Pyodide / native), so the first labs and exercises need no judge.
3. **Java, C, C++ next.** They dominate university CS1/CS2 worldwide, including the largest student populations. They need an isolated judge — a later milestone, not an MVP one.
4. **SQL is a special case.** 58.4% usage, universally taught, but "execution" means a database, not a binary. It needs a schema + query sandbox, which is a different adapter, not a different judge.
5. **TypeScript, Go, Rust, C#, Kotlin, Swift, PHP, Ruby** are Tier 2/3: valuable, lower urgency, and cheap to add *once* the variant model exists.

> Reach: **"every language students are interested in"** is the goal, but it is reached by making language #12 cost 20% of language #1 — not by authoring 12 curricula.

---

## 3. Language tiers

| Tier | Languages | Why now | Execution |
|---|---|---|---|
| **Tier 0 — MVP** | **Python, JavaScript** | Largest learning demand; browser-executable; cheapest labs and content | Pyodide in a Worker; native JS sandbox |
| **Tier 1 — v1.1 (≈3 months after pilot)** | **Java, C, C++** | University curricula globally; TIOBE top 4; placement interviews | Isolated judge (Judge0 CE under gVisor) or CheerpJ for Java-in-browser |
| **Tier 2 — v2** | TypeScript, SQL, C#, Go, Rust | Professional demand, second-language learners | Judge + SQL sandbox; TypeScript shares the JS runtime |
| **Tier 3 — community** | Kotlin, Swift, PHP, Ruby, R, Scala, Haskell, Lua, Dart, Elixir, Zig… | Long tail, high SEO value, low volume each | Read-only concept pages until a contributor supplies executable variants |
| **Non-language tracks (parallel, high priority)** | DSA, OOP, OS, DBMS, networks, system design, Git, SQL design, AI/ML basics | These are **language-agnostic** — they add real breadth without multiplying code runners | Diagrams + pseudocode; execution optional |

**Sequencing insight:** a "20 languages" promise is mostly a *content* promise. The non-language tracks (OS, DBMS, networks, system design) are where "more technical things" can be added fastest, because they need no execution adapter at all.

---

## 4. The concept-first content model (the core economic argument)

```mermaid
flowchart TD
  C[Concept: loops.off_by_one] --> M[Misconception: loop_stops_at_stop_value]
  C --> V1[Variant: Python]
  C --> V2[Variant: JavaScript]
  C --> V3[Variant: Java]
  C --> V4[Variant: C++]
  C --> Q[Question: language-neutral stem]
  Q --> QV1[Question variant: Python code]
  Q --> QV2[Question variant: Java code]
  M --> F[Authored feedback]
  V1 --> A1[Adapter: Pyodide trace]
  V2 --> A2[Adapter: JS trace]
  V3 --> A3[Adapter: CheerpJ / judge trace]
```

**Layers**

| Layer | Content | Authored once? |
|---|---|---|
| Concept | name, explanation, prerequisite edges, real-world context, visual model | ✅ once |
| Misconception | description, remediation, severity, `scope: universal \| language` | ✅ once (language-specific ones tagged) |
| Variant | idiomatic code, gotchas, notes, runnable tests | ❌ per language (~20–30% cost) |
| Question | stem + concept + difficulty + surface | ✅ ideally once |
| Question variant | code snippet / expected output / Parsons lines | ❌ per language (~15–25% cost) |
| Adapter | execution + trace protocol | ❌ per language (engineering, once per language family) |

**Cost model (estimate)**

| Language added | Relative authoring cost | Reason |
|---|---|---|
| First language (Python) | 100% | Concepts, misconceptions, labs, adapters all new |
| Second language (JS) | ~35% | Concepts and misconceptions reuse; new idioms and adapters |
| Third–fifth (Java, C, C++) | ~25% each | Adapter work amortised; judge shared |
| Sixth+ | ~15–20% | Mostly variants and gotchas |

This is the difference between a global platform and twenty parallel courses. It is also why **the schema must be designed before the second language is authored** — retrofitting language variants onto a single-language schema is a rewrite.

**Trace protocol (language-neutral)** — the interface every adapter implements:

```
step { index, source_line, frames[{name, locals}], heap[{id, type, value, refs}], stdout_delta, event }
```

Python adapter: `sys.settrace` or a restricted interpreter. JS adapter: a step-through with a proxy-wrapped scope or an instrumented interpreter. Java/C++: judge-side trace or a bounded emulator. If a language cannot produce a faithful trace cheaply, ship the lab in *prediction-only* mode and say so — never fake the state.

---

## 5. Internationalisation (i18n) architecture

**Split the problem in two.**

| Layer | Approach | Cost |
|---|---|---|
| **UI strings** | ICU MessageFormat, locale routing (`/en/`, `/es/`, `/hi/`), `hreflang`, RTL via CSS logical properties | Low, one-time |
| **Feedback text** | Translated per misconception (short, high value, reusable across questions) | Medium — this is the highest-leverage translation |
| **Lesson prose** | English first; community translation later, behind a review gate | High — do not machine-translate and publish |
| **Code & comments** | Code never translated; comments optional | Low |

**Rules**

1. **Glossary before translation.** `variable`, `reference`, `stack`, `commit` must map to one agreed term per language, or explanations become incoherent. Store a translation memory keyed by concept.
2. **Never auto-publish machine translation** of technical explanations. Show a per-locale status badge ("English · हिन्दी 40%") so learners are never surprised mid-lesson.
3. **Locale-aware everything:** dates, numbers, pluralisation, first day of week, timezone for the review queue.
4. **Fonts:** subset per script (Devanagari, Arabic, CJK); do not ship 8 MB of Noto to everyone. System font stack first, webfont only where needed.
5. **RTL:** logical CSS properties (`margin-inline-start`), mirrored code-block scroll affordances, no hard-coded `left/right`.
6. **English-first is a deliberate choice, not laziness:** English is the working language of code documentation; translating *content* before there is traffic is speculative spend. Translate by measured demand (§6).

---

## 6. Locale rollout: measure, don't guess

```
Launch: English (global)
Month 2–3: instrument locale of visitors + sign-ups + lessons completed
Month 3+: translate UI + misconception feedback for the top 2 locales by
           (engaged sessions × completion), then lessons for the top locale only
```

Candidate order is *hypothesis only* until traffic exists: Spanish, Portuguese (Brazil), Hindi, Indonesian, Arabic, French, Vietnamese. Do not translate a syllabus-specific path into a language whose syllabus does not use it.

---

## 7. Global payments and pricing

**Merchant of record (MoR) is the correct choice for a solo developer.** MoR providers (Paddle, Lemon Squeezy, Polar and similar) act as the seller, handling VAT/GST/sales tax registration and remittance in the customer's jurisdiction, plus fraud tooling. You pay a higher fee than raw Stripe; you avoid registering for VAT in dozens of jurisdictions. Verify current fees and covered jurisdictions before launch. ([OECD on platform VAT collection](https://www.oecd.org/content/dam/oecd/en/publications/reports/2019/06/the-role-of-digital-platforms-in-the-collection-of-vat-gst-on-online-sales_3896ff29/e0e2dd2d-en.pdf))

**PPP pricing**

| Approach | Trade-off |
|---|---|
| Flat global price | Simplest; structurally excludes most non-OECD students |
| Country-tier discount (e.g. Tier A 0%, Tier B −50%, Tier C −75%) | Transparent, defensible, needs billing-country verification and arbitrage controls |
| Per-country negotiated | Opaque; only viable for institutions |

Recommended: **country tiers, published as policy** ("we price by purchasing power"), verified against billing country, with the free tier genuinely complete so the price is never a gate on learning. Practical implementations expose this as a percentage of list price by country ([example](https://docs.dodopayments.com/features/purchasing-power-parity)); PPP factors come from World Bank/IMF data. Expect 4–6× gaps between a US price and a PPP-equivalent price in Vietnam or Indonesia ([analysis](https://appsops.store/blog/ios-pricing-emerging-markets-southeast-asia-2026)).

**Fraud/abuse:** require card + billing country match for a regional price; cap regional purchases per account; do not geoblock free content.

---

## 8. Compliance matrix (build the schema for it now, implement later)

| Regime | Applies when | Minimum we must do |
|---|---|---|
| **GDPR / UK GDPR** | Any EU/UK user | Lawful basis, consent for non-essential cookies, export + erasure, DPA list, breach process |
| **India DPDP Act 2023** | Indian users | Notice + consent, purpose limitation, erasure/correction, grievance contact |
| **Brazil LGPD** | Brazilian users | Similar to GDPR; legal basis, DSAR handling |
| **CCPA/CPRA** | California users above thresholds | Notice, opt-out of sale/share (we sell nothing — state it) |
| **COPPA / age limits** | Under-13 (US) / under-16 (some EU) | **Simplest v1 policy: 16+ only**, stated in ToS and enforced at signup |
| **Accessibility procurement** | University/institution sales | WCAG 2.2 AA conformance + a written accessibility statement/VPAT-style summary |

**Data residency:** not needed at MVP, but keep user and event tables free of cross-region foreign keys that would block a future EU-region deployment.

**Content licensing:** original content only; cite external sources; no scraped question banks; keep a licence register for any third-party diagram or dataset.

---

## 9. Curriculum mapping (a global feature, cheap to add)

Tag each concept with syllabus references rather than rewriting lessons per board:

```yaml
concepts:
  loops.for_range:
    curricula:
      - { board: ap-csa, unit: 2, topic: "2.4" }
      - { board: ib-dp-cs, unit: 1 }
      - { board: a-level, unit: "fundamentals of programming" }
      - { board: cbse-11, chapter: "flow of control" }
      - { board: cs1-generic, week: 3 }
```

Then: "I'm studying AP CSA → show my coverage" becomes a query, not a content fork. It also makes the product sellable to a department ("map to our syllabus") without a custom build per institution.

---

## 10. Delivery, performance, and low-bandwidth reality

- **CDN for static assets and public lesson pages**; cache lessons aggressively (`ETag`, `stale-while-revalidate`).
- **Performance budget:** lesson page JS < 150 KB gzipped for the reading experience; labs lazy-loaded; LCP < 2.5 s on a mid-range Android over 4G.
- **PWA:** cache the current lesson + review queue for offline review; sync attempts when back online. This is a real differentiator in low-connectivity markets and costs little.
- **No autoplay video, no heavy illustrations.** Text + steppable SVG scales to any device and any bandwidth.
- **Region choice:** single region is fine for a pilot; pick one near the largest early cohort, and keep the ability to add regions.

---

## 11. Risks specific to going global and broad

| Risk | Mitigation |
|---|---|
| Breadth without depth → 20 shallow courses | Concept-first model + complete one path end-to-end before adding a language |
| Translation cost explodes | UI + misconception feedback first; content by demand; community review gate |
| Inconsistent terminology across languages | Glossary + translation memory, reviewed by a native domain speaker |
| Tax/legal exposure from selling worldwide | Merchant of record; 16+ age gate; documented privacy policy |
| Price arbitrage | Billing-country verification, per-account limits, no geoblocking of free content |
| Support load across timezones | Async-only support at MVP; docs-first; status page |
| Moderation in many languages | No community in v1; when added, language-matched moderators or no forum for that locale |
| Execution infrastructure cost per language | Browser-WASM for Tier 0; one shared judge for compiled languages; per-user quotas |
| Curriculum mismatch complaints | Publish coverage maps per syllabus; never claim official endorsement |

---

## 12. What this changes in the MVP

| Before | Now |
|---|---|
| One path, Python only | One concept path, **Python + JavaScript** executable, **Java + C++** as read-only variants (code reading, Parsons, predict-output) |
| "Multi-language later" | **Variant schema in M1**, because retrofitting is a rewrite |
| India-first audience | Global audience, English-first, segmented by *language need* and syllabus |
| English UI only | i18n scaffolding from day one (ICU + locale routing), one locale shipped |
| Regional pricing TBD | Country-tier pricing policy decided before any payment code is written |
