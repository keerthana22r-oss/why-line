"""M5: the progress page and its review queue."""

from datetime import timedelta
from io import StringIO

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from . import models


class ProgressTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_content", stdout=StringIO())

    def test_a_new_learner_sees_every_class_in_the_queue(self):
        response = self.client.get("/progress/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "0 solid · 0 worth checking · 6 not started.")
        self.assertContains(response, "Next up")
        self.assertContains(response, "Your first program")
        self.assertEqual(len(response.context["review"]), 6)
        self.assertNotContains(response, "%")

    def test_a_wrong_answer_appears_in_the_review_queue(self):
        self.client.post("/class/6/?lang=typescript", {"choice": "1"})
        response = self.client.get("/progress/")
        self.assertContains(response, "1 worth checking")
        titles = [row["concept"].title for row in response.context["review"]]
        self.assertIn("Collections", titles)
        self.assertContains(response, "due today")

    def test_a_correct_answer_is_scheduled_later(self):
        self.client.post("/class/6/?lang=typescript", {"choice": "0"})
        response = self.client.get("/progress/")
        self.assertNotIn("Collections", [row["concept"].title for row in response.context["review"]])
        self.assertEqual([row["concept"].title for row in response.context["later"]], ["Collections"])
        self.assertContains(response, "Scheduled later")
        self.assertContains(response, "from ")

    def test_two_correct_days_makes_a_class_solid(self):
        self.client.post("/class/6/?lang=typescript", {"choice": "0"})
        models.Attempt.objects.update(created_at=timezone.now() - timedelta(days=1))
        self.client.post("/class/6/?lang=typescript", {"choice": "0"})
        response = self.client.get("/progress/")
        self.assertContains(response, "1 solid")
        self.assertNotIn(
            "Collections",
            [row["concept"].title for row in response.context["review"] + response.context["later"]],
        )

    def test_next_class_skips_a_blocked_prerequisite(self):
        self.client.get("/progress/")  # sets the device cookie
        learner = self.client.cookies["whyline-learner"].value
        first, second, third = models.Concept.objects.order_by("number")[:3]
        models.ConceptState.objects.create(learner_key=learner, concept=first, state="solid", confidence="high")
        second.prerequisites.add(third)
        # The first class is solid; the second waits on the third, so the third is next.
        response = self.client.get("/progress/")
        self.assertEqual(response.context["next_row"]["concept"].number, 3)
