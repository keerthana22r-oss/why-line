# M1 — Django + DRF skeleton

The first application code. It holds the content schema as models, imports the
prototype's authored lessons, and renders one class page from the database.

## Run it

```bash
cd app
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py import_content     # needs node, reads ../prototype/assets
.venv/bin/python manage.py runserver 8000
```

Open <http://localhost:8000/>. `admin/` needs a superuser
(`manage.py createsuperuser`).

## Routes

| Route | What it does |
|---|---|
| `/` | The six classes, with counts from the database |
| `/class/<n>/?lang=<id>` | One class: prose, the language sample, the trap, the task, terms and the read-only check |
| `/api/concepts/` | All concepts, with `sampled` for `?lang=` |
| `/api/concepts/<slug>/` | One concept with every variant and question |
| `/api/courses/<lang>/` | The six classes for a language |
| `POST /api/attempts/` | Records one answer and returns the authored feedback |

## How the import works

`scripts/dump_content.js` loads `prototype/assets/curriculum.js` and the
language catalog from `app.js` in node, and prints JSON. The
`import_content` command projects that JSON onto the models:

- `Concept` ← `classes[]` (prose, trap, task, terms, takeaway)
- `Variant` ← `samples[lang][class]` (102 rows: 42 first programs, 12 for classes 2–6)
- `Question` ← each class check: one base (Python's form), one neutral form where
  the class has `shared`, and one per language in `checkBy` (30 questions)
- `Option` ← the authored choices with their `why` text (120 rows)

The prototype stays the source of truth for M1, so the two cannot disagree.
A re-import replaces a concept's variants and questions instead of duplicating
them. Move authoring into YAML when M2 starts.

## What is real

- Models match [content-schema.md](../docs/product/content-schema.md); the
  migration is checked in.
- The class page reads concepts, variants, questions and options from SQLite.
  A language with no sample shows the labelled Python version, as the
  prototype does. A language with its own check gets its own question.
- `POST /api/attempts/` stores the answer with the explanation it showed, and
  returns 201. No score is stored.

## Not built yet (on purpose)

- No submit button on the page and no feedback panel; saving from the page is M3.
- No accounts: `learner_key` is a device string for now.
- Every option has `misconception = null`; the prototype does not carry keys, so
  they arrive with the M2 authoring pass. The schema and the field exist.
- No tests, no Postgres, no deploy config.

## Checks run

```bash
.venv/bin/python manage.py check
.venv/bin/python manage.py import_content          # 42 languages, 6 concepts, 102 variants, 30 questions, 120 options
```

All six class pages, the index and the three read endpoints returned 200; the
attempt route returned 201 with the authored `why` text.
