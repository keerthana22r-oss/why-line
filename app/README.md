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

## Content lives in `content/` (M2)

```
content/
  languages.yaml        42 languages and their tier
  misconceptions.yaml   the named misunderstandings, by key
  concepts/
    1-start.yaml        one file per concept: prose, variants, questions, options
    2-variables.yaml
    ...
```

One concept file holds its own variants and questions, so a change to a class
and its answer stay in one diff. The whole set is small enough to read: about
90 kB.

```bash
python manage.py lint_content     # check before import; non-zero on error
python manage.py lint_content --strict   # warnings become errors
python manage.py import_content   # YAML -> database
python manage.py export_content   # database -> YAML (overwrites the files)
```

The linter enforces the rules in [content-schema.md](../docs/product/content-schema.md) §5:
exactly one correct option, a `why` on every wrong one, a known misconception
key when one is set, three hints or none, no code on a neutral question, no
duplicate concept or question, and every language present in `languages.yaml`.

### Misconception keys

Seventeen keys are authored, and every wrong option on the six **base**
questions now carries one — the Python form a learner lands on when their
language has no variant. Seventy-two options on the language and neutral
variants are still unkeyed; `lint_content` reports them as warnings, so the gap
is visible instead of hidden. They are the next authoring job.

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
- 72 of the 90 wrong options still have no misconception key (see above).
- The prototype still holds a copy of the content; `export_content` is the way
  to see when the two drift. In M2's second half the prototype becomes
  read-only and YAML is the only source.
- No tests, no Postgres, no deploy config.

## Checks run

```bash
.venv/bin/python manage.py check
.venv/bin/python manage.py import_content          # 42 languages, 6 concepts, 102 variants, 30 questions, 120 options
```

All six class pages, the index and the three read endpoints returned 200; the
attempt route returned 201 with the authored `why` text.
