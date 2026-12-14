"""M6 gate: the production settings must pass Django's own deploy check, and
the production process must serve its own static files.

Each test starts a fresh process, because settings are read once at import.
"""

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


def marked(stdout: str) -> list[str]:
    return [
        line.split("MARK", 1)[1].strip()
        for line in stdout.splitlines()
        if "MARK" in line
    ]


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
        # `shell` also prints an import notice, so the answer carries a marker.
        read = (
            "from django.conf import settings as s; "
            "print('MARK', s.STORAGES['staticfiles']['BACKEND']); "
            "print('MARK', 'whitenoise.middleware.WhiteNoiseMiddleware' in s.MIDDLEWARE)"
        )
        result = run_manage(PRODUCTION, "shell", "-c", read)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            marked(result.stdout),
            [
                "whitenoise.storage.CompressedManifestStaticFilesStorage",
                "True",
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

        read = (
            "from django.conf import settings as s; "
            "print('MARK', s.ALLOWED_HOSTS); print('MARK', s.CSRF_TRUSTED_ORIGINS)"
        )
        result = run_manage(env, "shell", "-c", read)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            marked(result.stdout),
            ["['whyline.onrender.com']", "['https://whyline.onrender.com']"],
        )

    def test_the_database_path_comes_from_the_environment(self):
        read = "from django.conf import settings as s; print('MARK', s.DATABASES['default']['NAME'])"
        env = dict(PRODUCTION)
        env["WHYLINE_DB_PATH"] = "/var/data/whyline.sqlite3"
        result = run_manage(env, "shell", "-c", read)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(marked(result.stdout), ["/var/data/whyline.sqlite3"])

    def test_the_blueprint_matches_the_app(self):
        # A guard against drift: the Blueprint's start command must exist, and
        # the database must sit on the disk the Blueprint mounts.
        blueprint = pathlib.Path(APP_DIR.parent / "render.yaml")
        spec = yaml.safe_load(blueprint.read_text())
        (service,) = spec["services"]
        self.assertEqual(service["type"], "web")
        self.assertEqual(service["runtime"], "python")

        script = service["startCommand"].split()[-1]
        self.assertTrue((APP_DIR.parent / script).exists(), script)

        env = {item["key"]: item.get("value") for item in service["envVars"]}
        self.assertEqual(env["WHYLINE_DEBUG"], "0")
        self.assertIn("WHYLINE_SECRET_KEY", [item["key"] for item in service["envVars"]])
        mount = service["disk"]["mountPath"].rstrip("/")
        self.assertTrue(
            env["WHYLINE_DB_PATH"].startswith(mount + "/"), env["WHYLINE_DB_PATH"]
        )

    def test_development_keeps_the_plain_static_storage(self):
        read = (
            "from django.conf import settings as s; "
            "print('MARK', s.STORAGES['staticfiles']['BACKEND'])"
        )
        result = run_manage({"WHYLINE_DEBUG": "1"}, "shell", "-c", read)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            marked(result.stdout),
            ["django.contrib.staticfiles.storage.StaticFilesStorage"],
        )
