"""The answer log: one plain line per saved answer, and nothing for a rejected one.

The pilot joins the pre/post questions to mastery from this line, so the fields
it promises are checked here.
"""

from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from . import models


def fields(line: str) -> dict[str, str]:
    """Split the logged line into its key=value parts."""
    return {
        part.split("=", 1)[0]: part.split("=", 1)[1]
        for part in line.split(" ")
        if "=" in part
    }


class AnswerLogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_content", stdout=StringIO())

    def test_a_saved_answer_writes_one_line_with_the_fields_the_pilot_needs(self):
        concept = models.Concept.objects.get(number=6)
        with self.assertLogs("whyline.answers", level="INFO") as logs:
            self.client.post("/class/6/?lang=typescript", {"choice": "1"})

        self.assertEqual(len(logs.records), 1)
        line = logs.output[0]
        self.assertIn("answer ", line)
        self.assertNotIn("\n", line)

        attempt = models.Attempt.objects.get()
        question = models.Question.objects.get(concept=concept, language="typescript")
        parsed = fields(line)
        self.assertEqual(parsed["date"], attempt.created_at.date().isoformat())
        self.assertEqual(parsed["learner"], attempt.learner_key)
        self.assertEqual(len(parsed["learner"]), 32)
        self.assertEqual(parsed["class"], concept.slug)
        self.assertEqual(parsed["question"], str(question.pk))
        self.assertEqual(parsed["language"], "typescript")
        self.assertEqual(parsed["choice"], "1")
        self.assertEqual(parsed["correct"], "0")
        self.assertEqual(parsed["mastery"], "shaky")
        self.assertEqual(len(parsed), 8)

    def test_a_correct_answer_says_so_and_names_the_mastery_state(self):
        with self.assertLogs("whyline.answers", level="INFO") as logs:
            self.client.post("/class/6/?lang=typescript", {"choice": "0"})

        parsed = fields(logs.output[0])
        self.assertEqual(parsed["correct"], "1")
        self.assertEqual(parsed["mastery"], "shaky")

    def test_the_same_answer_twice_on_one_day_writes_one_line(self):
        with self.assertLogs("whyline.answers", level="INFO") as logs:
            self.client.post("/class/6/?lang=typescript", {"choice": "1"})
            self.client.post("/class/6/?lang=typescript", {"choice": "1"})

        self.assertEqual(len(logs.records), 1)
        self.assertEqual(models.Attempt.objects.count(), 1)

    def test_a_rejected_submit_writes_no_line(self):
        with self.assertNoLogs("whyline.answers", level="INFO"):
            self.client.post("/class/6/?lang=typescript", {"choice": ""})
        self.assertEqual(models.Attempt.objects.count(), 0)

    def test_the_api_path_writes_a_line_with_no_mastery_state(self):
        question = models.Question.objects.get(
            concept__number=6, language="typescript"
        )
        with self.assertLogs("whyline.answers", level="INFO") as logs:
            response = self.client.post(
                "/api/attempts/",
                {
                    "question": question.pk,
                    # A key with a space and a newline must not break the line.
                    "learner_key": "abc 123\nforged",
                    "choice": "1",
                    "language": "typescript",
                },
            )

        self.assertIn(response.status_code, (200, 201))
        self.assertEqual(len(logs.records), 1)
        parsed = fields(logs.output[0])
        self.assertEqual(parsed["mastery"], "none")
        self.assertEqual(parsed["learner"], "abc_123_forged")
