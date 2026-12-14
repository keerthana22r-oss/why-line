# Keyboard pass on the app

Run on 13 December 2026 against the Django app in `app/`, on all 14 pages it
renders, at a desktop window. Each page was loaded fresh, then `Tab` was pressed
until focus repeated a stop or left the document.

## What the pass found and fixed

| Finding | Fix | Checked by |
|---|---|---|
| The skip link moved the view but left focus on `body`, so the next `Tab` started at the top | `<main id="main" tabindex="-1">` | `catalog/test_pages.py`, and `Tab` after `Enter` lands on the first link in `main` |
| A hint link reloaded the page and focus went to `body` at the top | the hint ladder carries `tabindex="-1"` and `data-focus` when `?hint=` or `?solution=` is set; `catalog/focus.js` focuses it | `test_pages.py: test_a_hint_navigation_moves_focus_to_the_hint_ladder` |
| A check submit reloaded the page and focus went to `body` | the feedback block carries `tabindex="-1"` and `data-focus` | `test_pages.py: test_a_check_answer_moves_focus_to_the_feedback` |
| A lab step link reloaded the page and focus went to `body` | the step heading carries `data-focus` when `?step=` is set | `test_pages.py: test_a_lab_step_moves_focus_to_the_step_heading` |
| Class 1 has 42 language links before the lesson, so reaching the check took about 50 `Tab` presses | a "Skip the language list" link jumps to the first lesson paragraph | `test_pages.py: test_the_language_list_can_be_skipped` |

In the browser, after each fix, `Tab` moved on from the place the learner
arrived at: after the skip link, the first link in `main`; after a hint, "Show
hint 2 of 3"; after a step, the step heading; after a submit, the feedback.

## Result per page

| Page | `Tab` stops | Focus starts at | Focus ring |
|---|---|---|---|
| `/` | 11 | "Skip to content" | 2 px on every stop |
| `/class/1/?lang=python` | 54 | "Skip to content" | 2 px on every stop |
| `/class/2/?lang=python` | 25 | "Skip to content" | 2 px on every stop |
| `/class/3/?lang=python` | 25 | "Skip to content" | 2 px on every stop |
| `/class/4/?lang=python` | 26 | "Skip to content" | 2 px on every stop |
| `/class/5/?lang=python` | 25 | "Skip to content" | 2 px on every stop |
| `/class/6/?lang=python` | 24 | "Skip to content" | 2 px on every stop |
| `/class/1/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/class/2/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/class/3/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/class/4/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/class/5/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/class/6/lab/?lang=python` | 8 | "Skip to content" | 2 px on every stop |
| `/progress/` | 13 | "Skip to content" | 2 px on every stop |

The counts were measured again after the axe fix in [axe-scan.md](axe-scan.md),
which made each code block a focusable stop: one more per class page, two more
where the check also shows code.

No stop had a zero-size box, so nothing focusable is invisible. The radio
buttons of one question form a single `Tab` stop, as the browser intends;
arrow keys move between them. The class 1 count stays high because its 42
language links are the point of that page; the skip link is the way past them.

## Not covered

- No screen reader was run: there is none in this environment.
- The automated check is in [axe-scan.md](axe-scan.md): every page and the
  three moved states have no axe violation. This pass still cannot replace a
  person listening to the page.
