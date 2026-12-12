"""Content tests: YAML is the only source, and a round trip must not change it."""

import pathlib
import tempfile
from io import StringIO

from django.conf import settings
from django.core.management import call_command
from django.test import TestCase


def tree(folder: pathlib.Path) -> dict:
    folder = pathlib.Path(folder)
    return {
        str(path.relative_to(folder)): path.read_bytes()
        for path in sorted(folder.rglob("*.yaml"))
        if path.is_file()
    }


class ContentRoundTripTests(TestCase):
    def test_import_lint_export_leaves_yaml_unchanged(self):
        out = StringIO()
        call_command("import_content", stdout=out)
        call_command("lint_content", stdout=out)  # warnings are allowed, errors are not
        with tempfile.TemporaryDirectory() as tmp:
            call_command("export_content", content_dir=tmp, stdout=out)
            self.assertEqual(tree(tmp), tree(settings.CONTENT_DIR))

    def test_prototype_curriculum_is_generated_from_yaml(self):
        call_command("build_curriculum", check=True, stdout=StringIO())
