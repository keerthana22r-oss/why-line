# Final content schema — concept, variant, question, misconception

**Status:** final for M1. This is the schema the application is built on. The prototype hard-codes the same shape in `prototype/assets/curriculum.js`; M1 moves it into YAML and a database without changing the fields.

The rule behind it: **one concept, many language variants.** A concept is authored once. A variant is the part that changes with the language. Nothing else is duplicated.

---

## 1. Entities

```mermaid
erDiagram
  CONCEPT ||--o{ VARIANT : "has per language"
  CONCEPT ||--o{ QUESTION : "checked by"
  QUESTION ||--o{ OPTION : "offers"
  OPTION }o--|| MISCONCEPTION : "maps to"
  CONCEPT }o--o{ CONCEPT : "requires"
  ATTEMPT }o--|| QUESTION : "answers"
  ATTEMPT }o--|| LEARNER : "belongs to"
```

| Entity | Holds | Never holds |
|---|---|---|
| `concept` | id, title, goal, two paragraphs, trap, task, takeaway, terms, prerequisites | any language syntax |
| `variant` | language id, code, note, optional per-language question override | teaching prose |
| `question` | prompt, answer type, options, keys, hint ladder, solution note | a score |
| `option` | label, correctness, `why`, optional blocks, misconception key | a percentage |
| `misconception` | key, name, repair, first seen, recurrence count | free text |
| `attempt` | learner, question, variant, choice, correct, unsure, hints used, timestamp | the learner's identity in the clear |

## 2. Files in the repository

```
content/
  concepts/
    loops.off_by_one.yaml
  questions/
    loops.off_by_one.q01.yaml
  variants/
    loops.off_by_one.python.yaml
    loops.off_by_one.javascript.yaml
    loops.off_by_one.java.yaml
    loops.off_by_one.cpp.yaml
  misconceptions/
    boundary_confusion.yaml
  schema/
    concept.schema.json
    question.schema.json
```

Content is authored in git. The database is a projection of these files, rebuilt by `manage.py import_content`, never edited by hand in production.

**M2 status:** the YAML exists. One concept file holds its concept, its variants and its questions — not one file per entity, because a class and its answer then share a diff. `content/languages.yaml` and `content/misconceptions.yaml` are single files, because every concept reads them.

```
content/languages.yaml        42 rows: id, name, tier
content/misconceptions.yaml   17 keys: key, name, repair
content/concepts/1-start.yaml one concept: prose, variants, questions, options
```

`manage.py lint_content` enforces §5 below. `import_content` reads YAML by default; `--from-prototype` reads `curriculum.js` through `scripts/dump_content.js` instead. `export_content` writes the database back out, so drift between the prototype and the YAML is visible in a diff.

**Authoring progress:** all 18 wrong options on the six base checks carry a key. The 72 wrong options on the language and neutral variants are unkeyed and reported as lint warnings.

## 3. Concept file

```yaml
id: loops.off_by_one
title: "The boundary value"
class: 4                 # 1..6 in the beginner path
goal: "Predict which values a loop actually runs."
notes:
  - "A loop runs while its test is true, so the test value is checked but not run."
  - "Change the test, not the body, when the count is wrong."
trap: "A loop from 1 to 5 runs five times, not six."
task: "Write a loop that prints 1 to 5, then change it to print 1 to 6."
takeaway: "The boundary is decided by the test, one step before the body."
terms:
  - ["boundary", "The value where the test changes from true to false."]
prerequisites: [variables.assignment]
review_after_days: 3
```

## 4. Variant file

```yaml
concept: loops.off_by_one
language: python
code:
  - "for i in range(1, 5):"
  - "    print(i)"
note: "range(1, 5) stops before 5."
reference: python-3.12     # interpreter the sample was checked against
checked: 2026-12-12
```

A variant may override the question where the language changes the answer — the collections check is the working example: `IndexError` in Python, `undefined` in JavaScript, a panic in Go. The override replaces `options` only. The prompt, hints and takeaway stay with the concept.

## 5. Question file

```yaml
concept: loops.off_by_one
prompt: "How many lines does this loop print?"
code: [for i in range(1, 5):, "    print(i)"]
type: multiple_choice     # multiple_choice | predict_output | parsons | find_error | fill_blank
options:
  - label: "Five"
    correct: true
    why: "The test is checked for 5 and fails, so 5 is never printed."
  - label: "Six"
    why: "You counted the test value. It is checked, not run."
    misconception: boundary_confusion
  - label: "Four"
    why: "You dropped the first value. 1 passes the test."
    misconception: start_off_by_one
unsure:
  label: "I am not sure yet"
hints:
  - "Write the values the test sees."
  - "Which value makes the test false?"
  - "The body runs only while the test is true."
solution:
  code: [for i in range(1, 6):, "    print(i)"]
  note: "Move the boundary test, not the body."
takeaway: "Count the values the test accepts."
```

Rules the linter enforces:

1. Exactly one option has `correct: true`.
2. Every wrong option has `why` and a `misconception` key that exists in `misconceptions/`.
3. Every conflict-free item has an `unsure` option; the diagnostic requires it.
4. `hints` has three entries or none — never one or two.
5. `solution` is present only when `type` allows a worked answer.
6. A variant that overrides options passes rules 1–2 in every language.
7. No question appears in both the diagnostic pool and the practice pool.
8. Every `code` line is valid for the variant's language, or the item is marked `reasoning_only: true` and carries no snippet.

## 6. Database tables (M1)

| Table | Key columns |
|---|---|
| `concept` | `id`, `class_no`, `title`, `goal`, `trap`, `task`, `takeaway`, `review_after_days` |
| `variant` | `concept_id`, `language`, `code`, `note`, `reference`, `checked_on` |
| `question` | `id`, `concept_id`, `type`, `prompt`, `code`, `unsure_label`, `hints`, `solution` |
| `option` | `question_id`, `position`, `label`, `correct`, `why`, `misconception_key` |
| `misconception` | `key`, `name`, `repair` |
| `attempt` | `learner_id`, `question_id`, `language`, `choice`, `correct`, `unsure`, `hints_used`, `created_at` |
| `concept_state` | `learner_id`, `concept_id`, `state` (`unknown`/`shaky`/`solid`), `confidence`, `updated_at` |

The prototype's device records map straight onto these: `cl-results` → `attempt`, `cl-placement` → `concept_state`, `cl-sessions` → a later `focus_session` table.

## 7. API surface (v1)

| Method | Path | Returns |
|---|---|---|
| `GET` | `/api/concepts/{id}?lang=` | concept with one variant and its question |
| `GET` | `/api/courses/{lang}` | six classes, titles, sampled or reasoning-only |
| `POST` | `/api/attempts` | the recorded attempt plus authored feedback |
| `GET` | `/api/me/next?lang=` | next concept, with the reason it was chosen |
| `GET` | `/api/me/state` | per-concept state, no score |

`POST /api/attempts` writes only. Feedback text is returned from the question's authored `why`, never generated at request time.

## 8. What the prototype already proves

- The six classes and 42 languages fit this shape without a per-language curriculum.
- A missing sample can be labelled honestly and the check still runs as reasoning-only.
- Feedback keyed to a wrong option is enough to explain reasoning, and it survives a reload because the attempt stores it.
- The same check serves the class page, practice and placement, so the item bank is written once.

## 9. Left to author for M2

| Item | Count |
|---|---|
| Diagnostic items (12 concepts × 4 modules) | 48 |
| Module 1 lessons | 6 |
| Language variants of Module 1 | 4 each = 24 |
| Practice items | 150 |
| Misconception keys | about 60 |

Authoring is the long pole: 4–8 expert hours per lesson. Measure the second-language variant against the first; the plan's economics depend on it costing at most 35%.
