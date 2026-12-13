"""Content tests: YAML is the only source, and a round trip must not change it."""

import pathlib
import tempfile
from io import StringIO

from django.conf import settings
from django.core.management import call_command
from django.test import TestCase

from catalog.management.commands.lint_content import non_text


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


class CodeTextRuleTests(TestCase):
    def test_a_code_line_that_is_not_text_is_an_error(self):
        self.assertEqual(
            non_text(["a = 1", {"if x": None}], "start/lab/python"),
            ["start/lab/python: code line 2 is not text (quote it)"],
        )

    def test_text_lines_and_a_missing_list_pass(self):
        self.assertEqual(non_text(["a = 1", ""], "start/lab/python"), [])
        self.assertEqual(non_text(None, "start/lab/python"), [])

    def test_the_real_content_passes_the_linter(self):
        # lint_content raises CommandError when any code line is not text.
        call_command("lint_content", stdout=StringIO())
