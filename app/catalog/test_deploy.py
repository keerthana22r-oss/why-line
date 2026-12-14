"""M6 gate: the production settings must pass Django's own deploy check, and
the production process must serve its own static files.

Each test starts a fresh process, because settings are read once at import.
"""

import json
import os
import pathlib
import subprocess
import sys
import tempfile

import yaml

from django.test import SimpleTestCase

APP_DIR = pathlib.Path(__file__).resolve().parent.parent

PRODUCTION = {
    "WHYLINE_DEBUG": "0",
    "WHYLINE_SECRET_KEY": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "WHYLINE_ALLOWED_HOSTS": "whyline.example,www.whyline.example",
    "WHYLINE_CSRF_TRUSTED_ORIGINS": "https://whyline.example",
}


def clean_env(overrides: dict) -> dict:
    env = {
        key: value
        for key, value in os.environ.items()
        if not key.startswith(("WHYLINE_", "RENDER_"))
    }
    env.update(overrides)
    return env


def run_manage(env: dict, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "manage.py", *args],
        cwd=APP_DIR,
        env=clean_env(env),
        capture_output=True,
        text=True,
    )


def run_check(overrides: dict) -> subprocess.CompletedProcess:
    return run_manage(overrides, "check", "--deploy")


SETTINGS_MARK = "SETTINGS_JSON "


def read_settings(env: dict, *expressions: str) -> list:
    """Read settings in a fresh process, without `manage.py shell`.

    `shell` prints an autoload notice, and its wording changes between Django
    versions, so the values come back as one JSON line on stdout instead. Any
    other line a startup step prints is ignored.
    """
    script = (
        "import json, os\n"
        "os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whyline.settings')\n"
        "import django\n"
        "django.setup()\n"
        "from django.conf import settings as s\n"
        f"values = [{', '.join(expressions)}]\n"
        f"print({SETTINGS_MARK!r} + json.dumps(values))\n"
    )
    result = subprocess.run(
        [sys.executable, "-c", script],
        cwd=APP_DIR,
        env=clean_env(env),
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise AssertionError(result.stdout + result.stderr)
    for line in result.stdout.splitlines():
        if line.startswith(SETTINGS_MARK):
            return json.loads(line[len(SETTINGS_MARK):])
    raise AssertionError(f"no settings value in: {result.stdout}{result.stderr}")


class DeployCheckTests(SimpleTestCase):
    def test_production_settings_pass_the_deploy_check(self):
        result = run_check(PRODUCTION)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("security.W", result.stdout + result.stderr)

    def test_missing_secret_stops_the_process(self):
        env = dict(PRODUCTION)
        del env["WHYLINE_SECRET_KEY"]
        result = run_check(env)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("WHYLINE_SECRET_KEY", result.stderr)

    def test_missing_hosts_stops_the_process(self):
        env = dict(PRODUCTION)
        del env["WHYLINE_ALLOWED_HOSTS"]
        result = run_check(env)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("WHYLINE_ALLOWED_HOSTS", result.stderr)

    def test_production_serves_static_files_from_the_app(self):
        # Not debug: WhiteNoise answers /static/ and the names carry a hash.
        with tempfile.TemporaryDirectory() as root:
            env = dict(PRODUCTION)
            env["WHYLINE_STATIC_ROOT"] = root
            result = run_manage(env, "collectstatic", "--noinput")
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

            manifest = pathlib.Path(root) / "staticfiles.json"
            self.assertTrue(manifest.exists(), result.stdout)
            self.assertIn("tokens.css", manifest.read_text())
            self.assertTrue(list(pathlib.Path(root).glob("tokens.*.css")))

    def test_production_settings_name_the_static_middleware_and_storage(self):
        self.assertEqual(
            read_settings(
                PRODUCTION,
                "s.STORAGES['staticfiles']['BACKEND']",
                "'whitenoise.middleware.WhiteNoiseMiddleware' in s.MIDDLEWARE",
            ),
            [
                "whitenoise.storage.CompressedManifestStaticFilesStorage",
                True,
            ],
        )

    def test_render_names_the_host_and_the_csrf_origin(self):
        # The Blueprint sets no domain: Render's own variables fill both, so the
        # app starts and the deploy check passes without WHYLINE_ALLOWED_HOSTS.
        env = dict(PRODUCTION)
        del env["WHYLINE_ALLOWED_HOSTS"]
        del env["WHYLINE_CSRF_TRUSTED_ORIGINS"]
        env["RENDER_EXTERNAL_HOSTNAME"] = "whyline.onrender.com"
        env["RENDER_EXTERNAL_URL"] = "https://whyline.onrender.com"

        result = run_check(env)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

        self.assertEqual(
            read_settings(env, "s.ALLOWED_HOSTS", "s.CSRF_TRUSTED_ORIGINS"),
            [["whyline.onrender.com"], ["https://whyline.onrender.com"]],
        )

    def test_the_database_path_comes_from_the_environment(self):
        env = dict(PRODUCTION)
        env["WHYLINE_DB_PATH"] = "/var/data/whyline.sqlite3"
        self.assertEqual(
            read_settings(env, "str(s.DATABASES['default']['NAME'])"),
            ["/var/data/whyline.sqlite3"],
        )

    def test_the_blueprint_matches_the_app(self):
        # A guard against drift: the Blueprint's start command must exist, and a
        # free service must not keep the database as a file on itself.
        blueprint = pathlib.Path(APP_DIR.parent / "render.yaml")
        spec = yaml.safe_load(blueprint.read_text())
        (service,) = spec["services"]
        self.assertEqual(service["type"], "web")
        self.assertEqual(service["runtime"], "python")
        self.assertEqual(service["plan"], "free")
        self.assertNotIn("disk", service)

        script = service["startCommand"].split()[-1]
        self.assertTrue((APP_DIR.parent / script).exists(), script)

        by_key = {item["key"]: item for item in service["envVars"]}
        self.assertEqual(by_key["WHYLINE_DEBUG"]["value"], "0")
        self.assertIn("WHYLINE_SECRET_KEY", by_key)
        # A free service loses every local file, so no SQLite path, and the
        # database URL is typed into the dashboard, not read from the repo.
        self.assertNotIn("WHYLINE_DB_PATH", by_key)
        self.assertFalse(by_key["WHYLINE_DATABASE_URL"].get("sync", True))

    def test_a_database_url_names_a_postgres_database(self):
        env = dict(PRODUCTION)
        env["WHYLINE_DATABASE_URL"] = (
            "postgresql://learner:pw@ep-cool-1.eu-central-1.aws.neon.tech/whyline"
            "?sslmode=require"
        )
        self.assertEqual(
            read_settings(
                env,
                "s.DATABASES['default']['ENGINE']",
                "s.DATABASES['default']['NAME']",
                "s.DATABASES['default']['USER']",
                "s.DATABASES['default']['HOST']",
                "s.DATABASES['default']['OPTIONS']",
            ),
            [
                "django.db.backends.postgresql",
                "whyline",
                "learner",
                "ep-cool-1.eu-central-1.aws.neon.tech",
                {"sslmode": "require"},
            ],
        )

    def test_a_bad_database_url_stops_the_process(self):
        env = dict(PRODUCTION)
        env["WHYLINE_DATABASE_URL"] = "mysql://learner:pw@host/whyline"
        with self.assertRaises(AssertionError) as raised:
            read_settings(env, "s.DATABASES['default']['ENGINE']")
        self.assertIn("WHYLINE_DATABASE_URL", str(raised.exception))

    def test_development_keeps_the_plain_static_storage(self):
        self.assertEqual(
            read_settings(
                {"WHYLINE_DEBUG": "1"},
                "s.STORAGES['staticfiles']['BACKEND']",
            ),
            ["django.contrib.staticfiles.storage.StaticFilesStorage"],
        )
