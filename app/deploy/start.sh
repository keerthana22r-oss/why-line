#!/bin/sh
# Start the app on a host. Run from the `app` directory, or set APP_DIR.
#
# One release is: migrate, import the authored content, collect the static
# files, start gunicorn. The content import is idempotent, so a restart of the
# same release does not duplicate rows.
#
# Reads these variables (see README.md, "Deploy settings"):
#   WHYLINE_SECRET_KEY, WHYLINE_ALLOWED_HOSTS, WHYLINE_CSRF_TRUSTED_ORIGINS
# Optional: WHYLINE_PORT (default: PORT, then 8000), WHYLINE_WORKERS
# (default 2), PYTHON (default: python3, then python).
set -eu

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$APP_DIR"

PYTHON="${PYTHON:-$(command -v python3 || command -v python)}"

"$PYTHON" manage.py migrate --noinput
"$PYTHON" manage.py import_content
"$PYTHON" manage.py collectstatic --noinput

# A host gives the port in PORT (Render: 10000). WHYLINE_PORT overrides it.
exec "$PYTHON" -m gunicorn whyline.wsgi:application \
  --bind "0.0.0.0:${WHYLINE_PORT:-${PORT:-8000}}" \
  --workers "${WHYLINE_WORKERS:-2}" \
  --access-logfile - \
  --error-logfile -
