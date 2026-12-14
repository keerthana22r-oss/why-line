"""Content tests: YAML is the only source, and a round trip must not change it."""

import pathlib
import tempfile
from io import StringIO

from django.conf import settings
from django.core.management import call_command
from django.test import TestCase

from catalog import models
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


class ImportKeepsLearnerDataTests(TestCase):
    """A restart imports the content again. It must not erase saved answers."""

    def test_a_saved_answer_survives_a_second_import(self):
        out = StringIO()
        call_command("import_content", stdout=out)
        self.client.post("/class/6/?lang=typescript", {"choice": "1"})
        attempt = models.Attempt.objects.get()
        question = attempt.question
        state = models.ConceptState.objects.get()
        questions = models.Question.objects.count()

        call_command("import_content", stdout=out)

        self.assertEqual(models.Attempt.objects.count(), 1)
        self.assertEqual(models.Attempt.objects.get().question_id, question.pk)
        self.assertEqual(models.ConceptState.objects.get().pk, state.pk)
        self.assertEqual(models.Question.objects.count(), questions)

    def test_an_import_does_not_duplicate_the_catalog(self):
        out = StringIO()
        call_command("import_content", stdout=out)
        before = models.Question.objects.count(), models.Option.objects.count()
        call_command("import_content", stdout=out)
        self.assertEqual((models.Question.objects.count(), models.Option.objects.count()), before)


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
