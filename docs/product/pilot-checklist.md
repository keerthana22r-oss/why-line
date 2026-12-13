# Pilot checklist (M6)

What must be true before 15 learners in three countries use Whyline, and what
is still open. Each item says how it is checked, so "done" means evidence, not
an opinion.

## 1. Gates

| Gate | How it is checked | Status |
|---|---|---|
| Content lint | `manage.py lint_content` — 0 errors, 0 warnings | Done |
| Content round trip | import, lint and export leave `content/` byte-identical | Done |
| Prototype | `node scripts/check_prototype.js` — `PROTOTYPE_OK` | Done |
| App tests | `manage.py test catalog` — 40 tests | Done |
| Deploy settings | `manage.py check --deploy` with `WHYLINE_DEBUG=0` — 0 warnings | Done |
| Secret and hosts from the environment | app refuses to start when either is missing | Done |
| Skip link and landmarks | every page has "Skip to content", one `h1`, `header`/`main`/`footer` | Done |
| Keyboard-only completion | tab through a class, check, hint ladder, solution, lab | Not done on the app |
| axe scan | no serious or critical findings on every route | Not started (no axe tooling installed) |
| 320 px and 360 px | no horizontal overflow on every route | Checked on five routes only |
| Screen reader read-through | one class, one lab, one wrong answer | Not possible in this VM |

## 2. Pilot deploy

- Host the app with a real secret, host list, CSRF origins and HTTPS redirect.
- Serve static files with a web server; `collectstatic` needs a host config.
- Run `migrate` and `import_content` on first boot.
- Keep SQLite for 15 learners; move to Postgres only after the pilot.
- Log one line per answer, so the pre/post result can be joined to mastery.

## 3. Study protocol

- 15 learners, three countries, beginner level, one language each.
- Pre-test: five reasoning questions from the six classes, unseen before.
- Sessions: two per learner, a week apart, on their own device.
- Post-test: the same five questions, new wording.
- Observe the first session of three learners; note where they stop and why.
- Ask one question after the second session: "what did you learn that you
  could not explain before?" The answer is the product claim, so record it
  word for word.
- Success signal: more learners move a class from wrong to right on a second
  day than move it the other way. No score is shown, so the study reads
  mastery states, not points.

## 4. Open work, in order

| Item | Why it matters | Estimate |
|---|---|---|
| Keyboard pass on the app, fix what it finds | M4 acceptance gate | 1 session |
| axe scan, fix serious findings | M4 acceptance gate | 1 session |
| 320 and 360 px sweep of all 9 app routes | M4 acceptance gate | 1 session |
| Labs for the remaining three classes | one lab per trap, not one per course | 3 sessions |
| Copy edit of all six classes with one outside reader | the tutor voice is the product | 1 session |
| Host config, static files, first deploy | M6 deploy gate | 1–2 sessions |
| Pre/post instrument and consent text | M6 pilot gate | 1 session |
| Pilot run and report | M6 | 2 weeks calendar |

Rough total before the pilot starts: 9–11 focused sessions, about two to three
weeks part-time. The pilot itself is two calendar weeks. A full spaced-
repetition model, accounts, Postgres and more languages are deliberately after
the pilot, and the plan says to decide them from the pilot data.

## 5. Deliberately out of scope for the pilot

- Accounts, notifications, email.
- Postgres and any second app server.
- Running learner code: the labs are authored traces, not an executor.
- More than six classes and more than 42 catalogued languages.
- Analytics beyond the answer log; no third-party tracker.
