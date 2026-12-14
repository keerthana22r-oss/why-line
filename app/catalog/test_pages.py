"""Every page: one h1, landmarks, a skip link, and a focus target after a move."""

import re
from io import StringIO

from django.core.management import call_command
from django.test import TestCase

PAGES = (
    "/",
    "/class/1/?lang=python",
    "/class/2/?lang=python",
    "/class/3/?lang=python",
    "/class/4/?lang=python",
    "/class/5/?lang=python",
    "/class/6/?lang=python",
    "/class/1/lab/?lang=python",
    "/class/2/lab/?lang=python",
    "/class/3/lab/?lang=python",
    "/class/4/lab/?lang=python",
    "/class/5/lab/?lang=python",
    "/class/6/lab/?lang=python",
    "/progress/",
)


class PageLandmarkTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_content", stdout=StringIO())

    def test_every_page_has_one_h1_and_the_landmarks(self):
        for path in PAGES:
            body = self.client.get(path).content.decode()
            self.assertEqual(body.count("<h1"), 1, f"{path}: h1 count")
            for landmark in ("<header", "<main", "<footer"):
                self.assertIn(landmark, body, f"{path}: {landmark}")
            self.assertIn('class="skip-link" href="#main"', body, f"{path}: skip link")

    def test_the_page_list_covers_every_class_with_a_lab(self):
        for number in (1, 2, 3, 4, 5, 6):
            self.assertIn(f"/class/{number}/lab/?lang=python", PAGES)

    def test_the_skip_link_target_can_take_focus(self):
        body = self.client.get("/class/4/?lang=python").content.decode()
        self.assertIn('<main id="main" class="wrap page" tabindex="-1">', body)
        self.assertIn("catalog/focus.js", body)

    def test_every_code_block_can_take_focus_and_has_a_name(self):
        for path in PAGES:
            body = self.client.get(path).content.decode()
            blocks = re.findall(r'<pre class="code[^"]*"[^>]*>', body)
            for block in blocks:
                self.assertIn('tabindex="0"', block, f"{path}: {block}")
                self.assertIn("aria-label=", block, f"{path}: {block}")

    def test_the_language_list_can_be_skipped(self):
        for number in range(1, 7):
            body = self.client.get(f"/class/{number}/?lang=python").content.decode()
            self.assertIn('<a href="#lesson">Skip the language list</a>', body, f"class {number}")
            self.assertIn('id="lesson" tabindex="-1"', body, f"class {number}")

    def test_a_hint_navigation_moves_focus_to_the_hint_ladder(self):
        body = self.client.get("/class/4/?lang=python").content.decode()
        self.assertNotIn('id="hints" tabindex="-1" data-focus', body)

        body = self.client.get("/class/4/?lang=python&hint=1").content.decode()
        self.assertIn('id="hints" tabindex="-1" data-focus', body)

        body = self.client.get("/class/4/?lang=python&hint=99&solution=1").content.decode()
        self.assertIn('id="hints" tabindex="-1" data-focus', body)

    def test_a_check_answer_moves_focus_to_the_feedback(self):
        body = self.client.post("/class/6/?lang=typescript", {"choice": "1"}).content.decode()
        self.assertIn('role="status" tabindex="-1" data-focus', body)

    def test_a_lab_step_moves_focus_to_the_step_heading(self):
        body = self.client.get("/class/4/lab/?lang=python").content.decode()
        self.assertNotIn("data-focus", body)

        body = self.client.get("/class/4/lab/?lang=python&step=2").content.decode()
        self.assertIn('id="step-title" tabindex="-1" data-focus', body)
