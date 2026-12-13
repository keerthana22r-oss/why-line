"""M4: the step-through lab reads its trace from the content YAML."""

from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from . import models


class LabTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_content", stdout=StringIO())

    def test_class_page_links_to_the_lab(self):
        response = self.client.get("/class/4/?lang=python")
        self.assertContains(response, "Step through the loop")

    def test_first_step_shows_the_first_line_and_no_variables(self):
        response = self.client.get("/class/4/lab/?lang=python")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 1 of 11")
        self.assertContains(response, "Start with an empty total")
        self.assertContains(response, "No variables hold a value yet.")
        self.assertContains(response, "code-line--current")

    def test_step_three_marks_the_body_line_and_holds_values(self):
        response = self.client.get("/class/4/lab/?lang=python&step=3")
        self.assertContains(response, "Step 3 of 11")
        self.assertContains(response, "Add the current i to the total")
        self.assertContains(response, "<dt>total</dt>", html=False)
        self.assertContains(response, "aria-current=\"step\"")

    def test_out_of_range_steps_are_clamped(self):
        response = self.client.get("/class/4/lab/?lang=python&step=99")
        self.assertContains(response, "Step 11 of 11")
        self.assertContains(response, "prints the total")
        self.assertContains(response, "<code>10")

        response = self.client.get("/class/4/lab/?lang=python&step=0")
        self.assertContains(response, "Step 1 of 11")

    def test_javascript_uses_its_own_adapter(self):
        response = self.client.get("/class/4/lab/?lang=javascript")
        self.assertContains(response, "let total = 0;")
        self.assertContains(response, "JavaScript code")
        self.assertNotContains(response, "No JavaScript adapter")

    def test_missing_adapter_falls_back_to_python_and_says_so(self):
        response = self.client.get("/class/4/lab/?lang=csharp")
        self.assertContains(response, "No C# adapter yet.")
        self.assertContains(response, "Python code")
        self.assertContains(response, "total = 0")

    def test_the_last_step_shows_the_full_output(self):
        response = self.client.get("/class/6/lab/?lang=python&step=13")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 13 of 13")
        self.assertContains(response, "prints done")
        self.assertContains(response, "9\ndone")

    def test_the_collections_lab_stops_at_the_length(self):
        response = self.client.get("/class/6/lab/?lang=python&step=12")
        self.assertContains(response, "3 is not less than 3")
        self.assertContains(response, "<dt>i</dt>", html=False)

    def test_the_collections_lab_has_a_javascript_adapter(self):
        response = self.client.get("/class/6/lab/?lang=javascript")
        self.assertContains(response, "const scores = [10, 12, 9];")
        self.assertContains(response, "JavaScript code")

    def test_collections_lab_falls_back_with_a_note(self):
        response = self.client.get("/class/6/lab/?lang=rust")
        self.assertContains(response, "No Rust adapter yet.")
        self.assertContains(response, "Python code")

    def test_class_six_links_to_its_lab(self):
        response = self.client.get("/class/6/?lang=python")
        self.assertContains(response, "Step through the list")

    def test_decisions_lab_shows_the_first_true_branch_winning(self):
        response = self.client.get("/class/3/lab/?lang=python")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 1 of 5")
        self.assertContains(response, "score")

        response = self.client.get("/class/3/lab/?lang=python&step=4")
        self.assertContains(response, "This test is never asked")

        response = self.client.get("/class/3/lab/?lang=python&step=5")
        self.assertContains(response, "top marks can never print")
        self.assertContains(response, "pass\ndone")

    def test_decisions_lab_has_a_javascript_adapter(self):
        response = self.client.get("/class/3/lab/?lang=javascript&step=5")
        self.assertContains(response, "const score = 72;")
        self.assertContains(response, "JavaScript code")
        self.assertContains(response, "top marks can never print")

    def test_decisions_lab_link_is_on_the_class_page(self):
        response = self.client.get("/class/3/?lang=python")
        self.assertContains(response, "Step through the branches")

    def test_first_program_lab_shows_the_quotes_deciding_the_output(self):
        response = self.client.get("/class/1/lab/?lang=python")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 1 of 4")
        self.assertContains(response, "prints the characters as they are")

        response = self.client.get("/class/1/lab/?lang=python&step=4")
        self.assertContains(response, "Step 4 of 4")
        self.assertContains(response, "The result is 5")
        self.assertContains(response, "2 + 3\n5")

    def test_first_program_lab_has_a_javascript_adapter(self):
        response = self.client.get("/class/1/lab/?lang=javascript&step=1")
        self.assertContains(response, "console.log(2 + 3);")
        self.assertContains(response, "JavaScript code")

    def test_first_program_lab_falls_back_with_a_note(self):
        response = self.client.get("/class/1/lab/?lang=rust")
        self.assertContains(response, "No Rust adapter yet.")
        self.assertContains(response, "Python code")

    def test_class_one_links_to_its_lab(self):
        response = self.client.get("/class/1/?lang=python")
        self.assertContains(response, "Step through one line")

    def test_variables_lab_moves_the_name_one_line_at_a_time(self):
        response = self.client.get("/class/2/lab/?lang=python&step=1")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 1 of 5")
        self.assertContains(response, "points holds 3")

        response = self.client.get("/class/2/lab/?lang=python&step=5")
        self.assertContains(response, "Step 5 of 5")
        self.assertContains(response, "The name now holds 10")
        self.assertContains(response, "<dt>points</dt>", html=False)

    def test_variables_lab_has_a_javascript_adapter(self):
        response = self.client.get("/class/2/lab/?lang=javascript&step=2")
        self.assertContains(response, "let points = 3;")
        self.assertContains(response, "JavaScript code")

    def test_variables_lab_falls_back_with_a_note(self):
        response = self.client.get("/class/2/lab/?lang=java")
        self.assertContains(response, "No Java adapter yet.")
        self.assertContains(response, "Python code")

    def test_class_two_links_to_its_lab(self):
        response = self.client.get("/class/2/?lang=python")
        self.assertContains(response, "Step through two assignments")

    def test_functions_lab_shows_a_printing_function_handing_back_nothing(self):
        response = self.client.get("/class/5/lab/?lang=python&step=1")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Step 1 of 5")
        self.assertContains(response, "two empty slots")

        response = self.client.get("/class/5/lab/?lang=python&step=5")
        self.assertContains(response, "Step 5 of 5")
        self.assertContains(response, "The last line prints None")
        self.assertContains(response, "5\nNone")

    def test_functions_lab_says_undefined_in_javascript(self):
        response = self.client.get("/class/5/lab/?lang=javascript&step=4")
        self.assertContains(response, "let total = add(2, 3);")
        self.assertContains(response, "JavaScript code")
        self.assertContains(response, "returns undefined")

    def test_functions_lab_falls_back_with_a_note(self):
        response = self.client.get("/class/5/lab/?lang=ruby")
        self.assertContains(response, "No Ruby adapter yet.")
        self.assertContains(response, "Python code")

    def test_class_five_links_to_its_lab(self):
        response = self.client.get("/class/5/?lang=python")
        self.assertContains(response, "Step through print and return")

    def test_every_class_has_a_lab(self):
        for number in range(1, 7):
            response = self.client.get(f"/class/{number}/lab/?lang=python")
            self.assertEqual(response.status_code, 200, f"class {number}")

    def test_a_class_without_a_lab_returns_404(self):
        concept = models.Concept.objects.get(number=5)
        concept.lab = {}
        concept.save()
        response = self.client.get("/class/5/lab/?lang=python")
        self.assertEqual(response.status_code, 404)
