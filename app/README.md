# Whyline app — Django + DRF

The application code. It holds the content schema as models, projects the YAML
content into the database, and renders the class pages. M3 adds the check:
submit an answer, read the authored feedback, save the attempt and update
mastery.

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
| `/class/<n>/?lang=<id>` | One class: prose, the language sample, the trap, the task, terms and the reasoning check |
| `POST /class/<n>/?lang=<id>` | Saves the check answer, shows the authored feedback and updates mastery |
| `/class/<n>/lab/?lang=<id>&step=<k>` | The authored step-through lab, one step per page |
| `/progress/` | Mastery per class, the due review queue and the next class |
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
duplicate concept or question, every code line is text (a line that ends in a
colon parses as a mapping unless it is quoted), and every language present in
`languages.yaml`.

### Misconception keys

Twenty-six keys are authored, and all 90 wrong options carry one: the six base
checks, the two neutral checks and every language variant. Every question also
has a "not sure" answer with two blocks of help. `lint_content` reports 0
errors and 0 warnings.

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
  prototype does. A language with its own check gets its own question; one
  without it gets the neutral form.
- Submitting the check saves an `Attempt` with the explanation it showed and
  the misconception key when one applies. A wrong answer shows the option's
  `why`, the misconception name and repair, and the rule to keep.
- Mastery is held in `ConceptState` per device and concept: a wrong or unsure
  answer makes it shaky; a correct answer makes it shaky with high confidence;
  a correct answer on another day makes it solid. No score is stored.
- A question with authored hints shows them one at a time through a link. The
  number revealed is saved with the attempt (`hints_used`). The solution reveal
  appears only after every hint, so the ladder keeps its order.
- The same answer is one record per day. Submitting it again shows the feedback
  without a duplicate; another day counts as a new attempt, which mastery needs.
- All six classes have a step-through lab: the code, the current line, the
  variables, the output and one note per step. Python and JavaScript adapters
  are authored for all six; a language without one gets the Python trace with a
  clear note. Every control is
  a link, so the lab works with the keyboard and without JavaScript.
- `/progress/` reads the learner's states and attempts. It lists the due review
  queue (wrong answers first, then classes not yet started), classes due later,
  and one next class. A class with an unmet prerequisite is never recommended.
  Dates follow each concept's `review_after_days`.
- The class page shows one cue from the same rule: new, due today, late, due
  from a date, or solid. So the date on the class page and `/progress/` agree.
- `/progress/export.json` downloads the same facts as JSON: the summary and one
  row per class with its state, review date and last answer. It holds no score.
- Keyboard use holds up: the skip link moves focus into `main`, and after a hint,
  a lab step or a check submit focus moves to the part that changed, so a `Tab`
  user keeps their place. A class page also has a link past its language list.
  The results are in [keyboard-pass.md](../docs/product/keyboard-pass.md).
- Every code block is a focusable, named region, so a long line that scrolls
  sideways is reachable from the keyboard. An axe scan of all 14 pages and the
  three moved states reports no violation; see
  [axe-scan.md](../docs/product/axe-scan.md).
- `POST /api/attempts/` stores the answer with the explanation it showed, and
  returns 201.

## Deploy settings (M6 gate)

Development needs no setup. A real host sets these variables, and the app
refuses to start if the secret or the host list is missing:

| Variable | Default in development | Meaning |
|---|---|---|
| `WHYLINE_DEBUG` | `1` | `0` turns on the production checks below |
| `WHYLINE_SECRET_KEY` | a throwaway dev key | Required when `WHYLINE_DEBUG=0` |
| `WHYLINE_ALLOWED_HOSTS` | `*` | Comma list; required when `WHYLINE_DEBUG=0` |
| `WHYLINE_CSRF_TRUSTED_ORIGINS` | the preview hosts | Comma list of the site's own origins |
| `WHYLINE_SSL_REDIRECT` | on when not debug | Sends http to https; TLS ends at the proxy |
| `WHYLINE_HSTS_SECONDS` | `3600` when not debug | `0` in development |
| `WHYLINE_HSTS_PRELOAD` | on when not debug | Only adds the header, not a browser submission |
| `WHYLINE_STATIC_ROOT` | `app/staticfiles` | Where `collectstatic` writes |
| `WHYLINE_DB_PATH` | `app/db.sqlite3` | The SQLite file, when no database URL is set |
| `WHYLINE_DATABASE_URL` | unset | A `postgresql://…` URL; replaces the SQLite file |
| `WHYLINE_PORT` | `8000` | The port gunicorn listens on |
| `WHYLINE_WORKERS` | `2` | gunicorn worker count |

With `WHYLINE_DEBUG=0`, secure cookies and the forwarded-proto header are on.
`manage.py check --deploy` passes with a long secret and a real host, and six
tests run the settings in a fresh process.

### Start it on a host

```bash
sh deploy/start.sh     # migrate, import_content, collectstatic, gunicorn
```

One process serves the app and its static files: `WhiteNoiseMiddleware` answers
`/static/`, and in production the file names carry a content hash with a long
cache time, so a release cannot serve a stale stylesheet. Development keeps the
plain storage and reads the files where they sit. A container host can use the
[Dockerfile](../Dockerfile) instead; it runs the same script.

No second web server and no CDN. The database is the SQLite file unless
`WHYLINE_DATABASE_URL` names a Postgres, which the free host needs because it
keeps no local files. The local production run and its results are in
[deploy-run.md](../docs/product/deploy-run.md).

### Render

[render.yaml](../render.yaml) is the host config: one free web service, a
generated secret, `WHYLINE_DEBUG=0` and `WHYLINE_DATABASE_URL` typed into the
dashboard. A free service keeps no local files, so the database is a free Neon
Postgres; Render sets `RENDER_EXTERNAL_HOSTNAME` and `RENDER_EXTERNAL_URL`, and
the app fills the host list and the CSRF origins from them, so the file names no
domain. The start, the free limits and the account steps are in
[deploy-render.md](../docs/product/deploy-render.md).

A restart imports the content again. A question keeps its row across that
import, so a saved answer and its mastery state survive; `catalog/tests.py`
checks it.

## Not built yet (on purpose)

- No accounts: `learner_key` comes from the `whyline-learner` cookie for now.
- Only two adapters (Python, JavaScript); every other language gets the labelled
  Python trace.
- The review queue uses a simple date rule, not a full spaced-repetition model.
- No deployment to a public host yet: the Render Blueprint, the start script, the
  container recipe and the static serving are tested locally, but no domain
  serves the pilot.
- No Postgres yet.

## Checks run

```bash
.venv/bin/python manage.py check
.venv/bin/python manage.py import_content          # 42 languages, 6 concepts, 102 variants, 30 questions, 120 options
.venv/bin/python manage.py test catalog            # 77 tests: content, class check, hints, lab, progress, export, pages, deploy, answer log
.venv/bin/python manage.py build_curriculum --check
```

The round-trip test imports the YAML, lints it and exports it to a temporary
folder. The exported tree must be byte-for-byte the same as `content/`.

The class-page tests cover a wrong answer (authored repair shown), an unsure
answer, an empty submit, a neutral fallback, mastery turning solid after two
correct answers on different days, the hint ladder, and a wrong answer on
every one of the 22 language checks. The lab tests cover the link, the current
line, values, output, step clamping, the JavaScript adapter, the fallback and a
class with no lab, for each of the six labs. The deploy tests start
`check --deploy` in a new process with production variables, and with each
required variable removed, plus `collectstatic` into a temporary folder and
the static backend in both modes. The progress tests cover an empty history, a wrong answer in
the queue, a correct answer due later, mastery turning solid, and a blocked
prerequisite. The page tests cover one `h1`, the landmarks, the skip link and a focusable
named code block on every page, and the focus target after each of the three
navigations.
