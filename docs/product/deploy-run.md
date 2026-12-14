# First deploy run (M6 gate)

What was run, what passed, and what a real host still needs. The local run
below is real: one gunicorn process, production settings, pages and static
files fetched over HTTP with the host proxy's `X-Forwarded-Proto: https`
header.

## What was built

| Piece | File |
|---|---|
| One-process start: migrate, import content, collect static, gunicorn | [app/deploy/start.sh](../../app/deploy/start.sh) |
| Static files served by the app, with a content hash in each name | `WhiteNoiseMiddleware` and `whitenoise.storage.CompressedManifestStaticFilesStorage` in [app/whyline/settings.py](../../app/whyline/settings.py) |
| A writable static folder for the host | `WHYLINE_STATIC_ROOT` (default `app/staticfiles`) |
| Container recipe | [Dockerfile](../../Dockerfile) and [.dockerignore](../../.dockerignore) |
| The checks that keep it true | `catalog/test_deploy.py` (11 tests) |

The two new packages are pinned in `app/requirements.txt`: `gunicorn==27.0.1`
and `whitenoise==6.12.0`.

## The run

```
cd app
WHYLINE_DEBUG=0
WHYLINE_SECRET_KEY=$(openssl rand -hex 32)
WHYLINE_ALLOWED_HOSTS=127.0.0.1,localhost
WHYLINE_CSRF_TRUSTED_ORIGINS=https://whyline.example
WHYLINE_PORT=3011 PYTHON=.venv/bin/python sh deploy/start.sh
```

Start log: migrations had nothing to apply, `import_content` reported 6
concepts, 102 variants, 30 questions and 120 options, `collectstatic` wrote 175
files and post-processed 487, then gunicorn 27.0.1 started two workers.

| Check | Result |
|---|---|
| `GET /` with `X-Forwarded-Proto: https` | 200, 3320 bytes |
| `GET /` without that header | 301 to `https://127.0.0.1/` |
| `GET /class/1/?lang=python` | 200 |
| `GET /class/1/lab/?lang=python` | 200 |
| `GET /progress/` | 200 |
| `GET /api/concepts/` | 200 |
| `GET /static/app.<hash>.css` | 200, `text/css`, 50967 bytes |
| `GET /static/tokens.<hash>.css` | 200, `text/css`, 8338 bytes |
| `GET /static/catalog/focus.<hash>.js` | 200, `text/javascript`, 528 bytes |
| Cache header on a hashed file | `max-age=315360000, public, immutable` |
| Response headers | `Strict-Transport-Security: max-age=3600; includeSubDomains; preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` |
| `POST /class/1/?lang=python` with the CSRF token and a matching `Origin` | 200, feedback region present |
| `manage.py check --deploy` with the same variables | no issues, exit 0 |
| `manage.py test catalog` | 67 tests, all pass |

The page names its four static files with the content hash, so a release cannot
serve an old stylesheet from a cache.

## What is not proven

- **No real host yet.** There is no account on a hosting provider, so nothing
  was deployed to a public URL. The run above is the same process and the same
  settings on this machine.
- **No real TLS.** The https above comes from the proxy header. A host must
  terminate TLS and set that header; the redirect and the secure cookies then
  behave as in the table.
- **Duration.** The run lasted minutes. Battery, memory and disk growth over a
  week of pilot use are unmeasured.
- **One instance only.** The SQLite file, the local static folder and the free
  database all assume one running process group, as decisions.md #5 allows for
  the pilot.

## What a host must do (not done)

The host is Render; [deploy-render.md](deploy-render.md) holds the config and the
steps. In short:

1. Push the repo to a Git provider the host can read.
2. Apply [render.yaml](../../render.yaml). It sets `WHYLINE_DEBUG=0`, generates
   the secret and runs `deploy/start.sh` on the free plan. A free service keeps
   no local files, so the database is a free Neon Postgres and the Postgres URL
   is pasted into the dashboard as `WHYLINE_DATABASE_URL`. The host list and the
   CSRF origins come from Render's own variables.
3. Run this file's table again against the public URL and check the log line,
   then mark the gate in [pilot-checklist.md](pilot-checklist.md) as done.
   [deploy-render.md](deploy-render.md) step 4 holds the commands for the table,
   run against the local production run and confirmed to return 200 with the
   feedback and a new `answer date=…` line.

Until step 5 passes, the checklist row stays open: a local run is evidence the
configuration works, not evidence that the pilot site is live.
