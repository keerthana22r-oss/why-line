"""M6 gate: the production settings must pass Django's own deploy check.

Each test starts a fresh process, because settings are read once at import.
"""

import os
import pathlib
import subprocess
import sys

from django.test import SimpleTestCase

APP_DIR = pathlib.Path(__file__).resolve().parent.parent

PRODUCTION = {
    "WHYLINE_DEBUG": "0",
    "WHYLINE_SECRET_KEY": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "WHYLINE_ALLOWED_HOSTS": "whyline.example,www.whyline.example",
    "WHYLINE_CSRF_TRUSTED_ORIGINS": "https://whyline.example",
}


def run_check(overrides: dict) -> subprocess.CompletedProcess:
    env = {key: value for key, value in os.environ.items() if not key.startswith("WHYLINE_")}
    env.update(overrides)
    return subprocess.run(
        [sys.executable, "manage.py", "check", "--deploy"],
        cwd=APP_DIR,
        env=env,
        capture_output=True,
        text=True,
    )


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
