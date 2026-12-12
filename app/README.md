# M1 — Django + DRF skeleton

The first application code. It holds the content schema as models, projects
the YAML content into the database, and renders one class page from the database.

## Run it

```bash
cd app
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py import_content     # reads ../content YAML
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
python manage.py build_curriculum # YAML -> prototype/assets/curriculum.js
python manage.py test catalog     # import, lint, export and the generated file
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

## YAML is the only source

The prototype keeps no lessons of its own. `build_curriculum` reads `content/`
and writes `prototype/assets/curriculum.js`, so the page and the database show
the same content. The generated file says so at the top; edit the YAML and run
the command again.

The import projects the YAML onto the models:

- `Concept` ← the concept file (prose, trap, task, terms, takeaway, deep link)
- `Variant` ← `variants[]` (102 rows: 42 first programs, 12 for classes 2–6)
- `Question` ← `questions[]`: one base, one neutral form where the class has one,
  and one per language form (30 questions)
- `Option` ← the authored choices with their `why` text (120 rows)

A language variant can carry `check_code`: the snippet the shared check shows
in that language when the code differs from the class sample. The generator
uses it for `codeBy`.

A re-import replaces a concept's variants and questions instead of duplicating
them.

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
- No Postgres, no deploy config.

## Checks run

```bash
.venv/bin/python manage.py check
.venv/bin/python manage.py import_content          # 42 languages, 6 concepts, 102 variants, 30 questions, 120 options
.venv/bin/python manage.py test catalog            # 2 tests: round trip, generated file
.venv/bin/python manage.py build_curriculum --check
```

The round-trip test imports the YAML, lints it and exports it to a temporary
folder. The exported tree must be byte-for-byte the same as `content/`.

All six class pages, the index and the three read endpoints returned 200; the
attempt route returned 201 with the authored `why` text.
