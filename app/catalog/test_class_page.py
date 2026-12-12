"""M3: the class check saves an attempt and shows the authored feedback."""

from datetime import timedelta
from io import StringIO

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from django.utils.html import escape

from . import models


class ClassPageTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_content", stdout=StringIO())

    def test_every_class_renders_in_python(self):
        for number in range(1, 7):
            response = self.client.get(f"/class/{number}/?lang=python")
            self.assertEqual(response.status_code, 200)

    def test_language_without_its_own_check_gets_the_neutral_form(self):
        response = self.client.get("/class/5/?lang=c")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "A function prints 7 and returns nothing")
        self.assertNotContains(response, "What is x after this runs?")

    def test_wrong_answer_saves_and_shows_the_authored_repair(self):
        response = self.client.post("/class/6/?lang=typescript", {"choice": "1"})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "That is not right yet.")
        self.assertContains(response, "You used the length as the last position.")
        self.assertContains(response, "Positions start at 0, so the last index is length")
        self.assertContains(response, "The rule to keep.")

        attempt = models.Attempt.objects.get()
        self.assertFalse(attempt.correct)
        self.assertEqual(attempt.language_id, "typescript")
        self.assertEqual(attempt.explanation["misconception"], "count_as_last_index")

        state = models.ConceptState.objects.get()
        self.assertEqual(state.state, "shaky")
        self.assertEqual(state.confidence, "low")

    def test_correct_answer_on_two_days_makes_the_concept_solid(self):
        self.client.post("/class/6/?lang=typescript", {"choice": "0"})
        state = models.ConceptState.objects.get()
        self.assertEqual(state.state, "shaky")
        self.assertEqual(state.confidence, "high")

        models.Attempt.objects.update(created_at=timezone.now() - timedelta(days=1))
        self.client.post("/class/6/?lang=typescript", {"choice": "0"})
        state.refresh_from_db()
        self.assertEqual(state.state, "solid")
        self.assertEqual(state.confidence, "high")
        self.assertEqual(models.Attempt.objects.count(), 2)

    def test_unsure_answer_saves_and_shows_the_starting_help(self):
        response = self.client.post("/class/6/?lang=typescript", {"choice": "unsure"})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "You are not sure yet.")
        self.assertContains(response, "Write the three items with their positions")
        attempt = models.Attempt.objects.get()
        self.assertTrue(attempt.unsure)
        self.assertFalse(attempt.correct)

    def test_submit_without_a_choice_saves_nothing(self):
        response = self.client.post("/class/6/?lang=typescript", {"choice": ""})
        self.assertContains(response, "Pick an answer first.")
        self.assertEqual(models.Attempt.objects.count(), 0)

    def test_every_language_check_shows_its_authored_feedback(self):
        questions = models.Question.objects.filter(kind="language").select_related("concept")
        self.assertEqual(questions.count(), 22)
        for question in questions:
            wrong = question.options.filter(correct=False).select_related("misconception").first()
            response = self.client.post(
                f"/class/{question.concept.number}/?lang={question.language_id}",
                {"choice": str(wrong.position)},
            )
            self.assertEqual(response.status_code, 200, f"{question.concept.slug}/{question.language_id}")
            body = response.content.decode()
            self.assertIn(escape(wrong.why), body, f"{question.concept.slug}/{question.language_id} why")
            self.assertIsNotNone(wrong.misconception)
            self.assertIn(escape(wrong.misconception.repair), body, f"{question.concept.slug}/{question.language_id} repair")

    def test_hint_ladder_reveals_hints_one_at_a_time(self):
        response = self.client.get("/class/4/?lang=python")
        self.assertContains(response, "Show hint 1 of 3")
        self.assertNotContains(response, "Write the values the counter takes")

        response = self.client.get("/class/4/?lang=python&hint=1")
        self.assertContains(response, "Write the values the counter takes")
        self.assertContains(response, "Show hint 2 of 3")

        response = self.client.get("/class/4/?lang=python&hint=99")
        self.assertContains(response, "All 3 hints are shown.")

    def test_repeating_the_same_answer_does_not_add_a_record(self):
        self.client.post("/class/4/?lang=python", {"choice": "1"})
        response = self.client.post("/class/4/?lang=python", {"choice": "1"})
        self.assertContains(response, "That is not right yet.")
        self.assertEqual(models.Attempt.objects.count(), 1)

    def test_solution_waits_until_every_hint_is_shown(self):
        response = self.client.get("/class/4/?lang=python&hint=99")
        self.assertContains(response, "All 3 hints are shown.")
        self.assertContains(response, "Show the solution")
        self.assertNotContains(response, "The count is stop")

        response = self.client.get("/class/4/?lang=python&hint=99&solution=1")
        self.assertContains(response, "The solution")
        self.assertContains(response, "The count is stop")

    def test_solution_is_not_shown_before_the_hints(self):
        response = self.client.get("/class/4/?lang=python&hint=1&solution=1")
        self.assertNotContains(response, "The count is stop")

    def test_hints_used_are_saved_with_the_attempt(self):
        response = self.client.post(
            "/class/4/?lang=python",
            {"choice": "1", "hints_used": "2"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "The stop value is a boundary")
        attempt = models.Attempt.objects.get()
        self.assertEqual(attempt.hints_used, 2)
