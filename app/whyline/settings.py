"""One Django process, SQLite, DRF and the catalog app.

Development needs no setup: DEBUG is on and a throwaway key is used. A real
deployment sets these environment variables, and the module refuses to start
when the secret or the hosts are missing:

    WHYLINE_DEBUG=0
    WHYLINE_SECRET_KEY=<long random value>
    WHYLINE_ALLOWED_HOSTS=whyline.example,www.whyline.example
    WHYLINE_CSRF_TRUSTED_ORIGINS=https://whyline.example   # optional
    WHYLINE_SSL_REDIRECT=1                                 # optional, on by default
    WHYLINE_HSTS_SECONDS=3600                              # optional
    WHYLINE_HSTS_PRELOAD=0                                 # optional, on by default
    WHYLINE_STATIC_ROOT=/app/app/staticfiles               # optional
    WHYLINE_DB_PATH=/var/data/whyline.sqlite3              # optional

On Render, RENDER_EXTERNAL_HOSTNAME and RENDER_EXTERNAL_URL fill the host list
and the CSRF origins, so the Blueprint does not name a domain.

`python manage.py check --deploy` must pass with that environment set.

Production also serves its own static files through WhiteNoise, so no second
web server is needed: run `collectstatic` once per release, then start gunicorn
with `deploy/start.sh`.
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
REPO = BASE_DIR.parent


def _flag(name: str, default: bool) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _list(name: str, default: list[str]) -> list[str]:
    raw = os.environ.get(name)
    if not raw:
        return default
    return [item.strip() for item in raw.split(",") if item.strip()]


DEBUG = _flag("WHYLINE_DEBUG", True)

SECRET_KEY = os.environ.get("WHYLINE_SECRET_KEY") or (
    "dev-only-not-a-secret" if DEBUG else ""
)
if not SECRET_KEY:
    raise ImproperlyConfigured("Set WHYLINE_SECRET_KEY when WHYLINE_DEBUG is 0.")

# Render sets the public host and URL for every web service. They fill the host
# list and the CSRF origins, so the host config names no domain of its own.
RENDER_HOST = os.environ.get("RENDER_EXTERNAL_HOSTNAME", "").strip()
RENDER_URL = os.environ.get("RENDER_EXTERNAL_URL", "").strip()

ALLOWED_HOSTS = _list(
    "WHYLINE_ALLOWED_HOSTS",
    [RENDER_HOST] if RENDER_HOST else (["*"] if DEBUG else []),
)
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured("Set WHYLINE_ALLOWED_HOSTS when WHYLINE_DEBUG is 0.")

# The preview proxy serves the app from its own host in development. A real host
# names its own origins; without them Django rejects every form POST.
CSRF_TRUSTED_ORIGINS = _list(
    "WHYLINE_CSRF_TRUSTED_ORIGINS",
    [RENDER_URL] if RENDER_URL else (
        ["https://*.freebuff.site", "https://*.agent37.app"] if DEBUG else []
    ),
)

# TLS ends at the proxy, so the request arrives as http with this header set.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = _flag("WHYLINE_SSL_REDIRECT", not DEBUG)
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SECURE_HSTS_SECONDS = int(os.environ.get("WHYLINE_HSTS_SECONDS", "0" if DEBUG else "3600"))
SECURE_HSTS_INCLUDE_SUBDOMAINS = not DEBUG
# The header only says the site is a candidate; submission to the browser
# preload list is a separate, deliberate step. Set WHYLINE_HSTS_PRELOAD=0 to
# leave the header out.
SECURE_HSTS_PRELOAD = _flag("WHYLINE_HSTS_PRELOAD", not DEBUG)

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "catalog",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # Serves the collected static files from the app itself, so one process
    # behind the host's proxy is enough. It sits after SecurityMiddleware.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "whyline.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "whyline.wsgi.application"

# A host puts the database on its persistent disk; development keeps it next to
# the code. One file, so the pilot needs no database server.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": Path(os.environ.get("WHYLINE_DB_PATH") or BASE_DIR / "db.sqlite3"),
    }
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

LANGUAGE_CODE = "en-gb"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
# A host may put the collected files on a writable volume.
STATIC_ROOT = Path(os.environ.get("WHYLINE_STATIC_ROOT") or BASE_DIR / "staticfiles")
# Development reads the files where they sit, so a change shows at once.
# Production serves the collected copies, with a content hash in each name and
# a long cache time; `collectstatic` must run before the app starts.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
            if DEBUG
            else "whitenoise.storage.CompressedManifestStaticFilesStorage"
        )
    },
}
# The generated tokens and the prototype stylesheet are the design system.
# Serving them here keeps one palette; the app adds no colour of its own.
STATICFILES_DIRS = [REPO / "prototype" / "assets"]

# Authored content lives in git; the database is rebuilt from it.
CONTENT_DIR = REPO / "content"

# One line per saved answer, so the pilot can join the pre/post questions to
# mastery from the host log. The line is plain text through a stream handler,
# which writes to stderr; every host keeps both streams. It holds the device key
# and no score. See catalog/answer_log.py.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"plain": {"format": "%(message)s"}},
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "plain"},
    },
    "loggers": {
        "whyline.answers": {
            "handlers": ["console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
}
