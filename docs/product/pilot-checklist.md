# Pilot checklist (M6)

What must be true before 15 learners in three countries use Whyline (the pilot
shape in [decisions.md](decisions.md) #5), and what is still open. Each gate
names the command or file that proves it, so "done" means evidence, not an
opinion.

## 1. Gates

| Gate | How it is checked | Status |
|---|---|---|
| Content lint | `manage.py lint_content` — 0 errors, 0 warnings | Done: 6 concepts, 42 languages, 102 variants, 30 questions, 120 options |
| Content round trip | import, lint and export leave `content/` byte-identical (`catalog/tests.py`) | Done |
| Prototype | `node scripts/check_prototype.js` — `PROTOTYPE_OK` | Done |
| App tests | `manage.py test catalog` — 79 tests, all pass | Done |
| Deploy settings | `manage.py check --deploy` with `WHYLINE_DEBUG=0` — no warnings (`catalog/test_deploy.py`) | Done |
| Secret and hosts from the environment | the app refuses to start when either is missing (`catalog/test_deploy.py`) | Done |
| Static files in production | the app serves its own hashed static files with no second web server (`catalog/test_deploy.py`) | Done: 175 files collected, 4 fetched with 200 in the production run ([deploy-run.md](deploy-run.md)) |
| Render config | `render.yaml` matches the app: start command, free plan, secret, database URL ([deploy-render.md](deploy-render.md)) | Done, and a test fails when the two drift (`catalog/test_deploy.py`) |
| Saved answers survive a restart | import the content again; the answers and mastery states stay | Done: [deploy-render.md](deploy-render.md) records the check, and `catalog/tests.py` holds it. The host keeps no local files, so the data lives in a free Postgres outside the service |
| Answer log | one `answer ...` line per saved answer, and none for a rejected submit (`catalog/test_answer_log.py`) | Done: 5 tests |
| Pages over https on a real host | the host's public URL answers `GET /` with 200, and http redirects to https ([deploy-run.md](deploy-run.md)) | Not done: needs the repo on a Git provider and a Render account |
| Skip link and landmarks | every page has "Skip to content", one `h1`, `header`/`main`/`footer` (`catalog/test_pages.py`) | Done: 14 pages |
| Keyboard-only completion | `Tab` through every page; focus follows the hint, the feedback and the lab step ([keyboard-pass.md](keyboard-pass.md)) | Done, and the five problems it found are fixed |
| axe scan | no serious or critical findings on every page ([axe-scan.md](axe-scan.md)) | Done: 0 violations on 14 pages and the three moved states; one serious finding fixed |
| 320 px and 360 px | no horizontal overflow on every page ([width-sweep.md](width-sweep.md)) | Done: 14 pages at both widths |
| Pre/post instrument | five reasoning questions in two forms, covering all six classes ([pre-post.md](pre-post.md)) | Done: two forms, answer key and marking table |
| Consent text | one page, read aloud, with a way to stop and a way to delete ([consent.md](consent.md)) | Done: the contact line names the pilot team and brevilolabs@gmail.com |
| Screen reader read-through | one class, one lab, one wrong answer | Not possible in this environment |

## 2. Pilot deploy

- The host is Render's free plan: [render.yaml](../../render.yaml) builds one
  service with a generated secret and production settings, and the app takes the
  host list from Render's own variables. It costs nothing. A free service keeps
  no local files, so the database is a free Neon Postgres, named by
  `WHYLINE_DATABASE_URL`. The steps and the open points are in
  [deploy-render.md](deploy-render.md).
- Static files need no second web server: `deploy/start.sh` runs
  `collectstatic` and the app serves the hashed files through WhiteNoise
  (`WHYLINE_STATIC_ROOT`, default `app/staticfiles`). The same script runs
  `migrate` and `import_content` before it starts gunicorn. See
  [deploy-run.md](deploy-run.md) for the local production run and its results.
- A host takes either that script or the [Dockerfile](../../Dockerfile).
- SQLite stays the default off the host: development, the Docker image and the
  content tests need no database server. The host sets `WHYLINE_DATABASE_URL`
  (a free Neon Postgres), because a free service keeps no files of its own. The
  schema is the same either way; decisions.md #5 keeps the pilot small.
- Log one line per answer, so the pre/post result can be joined to mastery.
  Each saved answer writes one line through the `whyline.answers` logger
  (`catalog/answer_log.py`), which the `LOGGING` setting sends to the host log:

  ```
  answer date=<YYYY-MM-DD> learner=<key> class=<slug> question=<id> language=<id|none> choice=<choice> correct=0|1 mastery=<state|none>
  ```

  The line holds the device key, not a name, and no score. A submit with no
  choice, or the same answer twice on one day, writes nothing.

## 3. Study protocol

The shape comes from decisions.md #5: 15 learners, 3 countries, a pre/post
inventory and a written report.

- 15 learners, three countries, beginner level, one language each.
- Pre-test: five reasoning questions from the six classes, unseen before
  ([pre-post.md](pre-post.md)).
- Sessions: two per learner, a week apart, on their own device.
- Post-test: the same five questions, new wording ([pre-post.md](pre-post.md)).
- Observe the first session of three learners; note where they stop and why.
- Ask one question after the second session: "what did you learn that you
  could not explain before?" The answer is the product claim, so record it
  word for word.
- Success signal: more learners move a class from wrong to right on a second
  day than move it the other way. No score is shown, so the study reads
  mastery states, not points.

## 4. Open work, in gate order

No item carries a time estimate here: none can be checked, so none is claimed.
Each item is done when its evidence exists, as in the table above.

| Item | Why it matters | Done when |
|---|---|---|
| Copy edit of all six classes with one outside reader | the tutor voice is the product | the reader's notes are closed, lint still 0/0 |
| Apply the Blueprint with the free database, first deploy | M6 deploy gate | the [deploy-run.md](deploy-run.md) table passes against the public https URL; the Render config, the static serving, the restart check and the local production run are done. The repo is pushed |
| Pilot run and report | M6 | the report answers the success signal |

A full spaced-repetition model, accounts, Postgres and more languages are
deliberately after the pilot; the plan decides them from the pilot data.

## 5. Deliberately out of scope for the pilot

- Accounts, notifications, email.
- Postgres and any second app server.
- Running learner code: the labs are authored traces, not an executor.
- More than six classes and more than 42 catalogued languages.
- Analytics beyond the answer log; no third-party tracker.
