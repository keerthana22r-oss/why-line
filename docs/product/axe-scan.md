# axe scan on the app

Run on 14 December 2026 against the Django app in `app/`, on all 14 pages it
renders, plus the three states that appear after a keyboard move (a hint, the
solution, a submitted answer).

## Method

- `axe-core` 4.14.1 was installed in `/tmp/axe`, outside the repository, so the
  project keeps no new dependency. `npm install axe-core@4`; nothing is added to
  `package.json`, because there is none.
- The dev server ran on port 3000, and the browser opened each page over the
  preview host.
- On each page the script added `axe.min.js` to the DOM and ran
  `axe.run(document, { resultTypes: ["violations"] })` with every default rule
  and every impact level on. Nothing was disabled.
- The same script pressed `Tab` from `body` until focus returned to the first
  stop, so the stop count below is measured, not estimated.

## Result before the fix

One serious finding, on three pages:

| Rule | Impact | Pages | Target |
|---|---|---|---|
| `scrollable-region-focusable` | serious | `/class/4/`, `/class/5/`, `/class/6/` | the code sample `pre` under `#code-title` |

The code sample scrolls sideways when a line is wider than the column, because
`.code` sets `overflow-x: auto`. A keyboard user could not reach the part that
was cut off: the block could not take focus and holds no links. Class 1 to 3
did not fail only because their sample lines fit that window; the same block
would fail there on a narrower one.

## Fix

Every code block is now a focusable, named region: `tabindex="0"` plus an
`aria-label` ("Python sample", "Code for this question", "The solution code",
"The code, with the current line marked", "Output"). `catalog/test_pages.py`
checks it on every page: `test_every_code_block_can_take_focus_and_has_a_name`.

## Result after the fix

0 violations of any impact on all 14 pages, and 0 on the hint, the solution and
the feedback state. The scan was re-run after the template change, not before.

## `Tab` stops, measured

| Page | Stops |
|---|---|
| `/` | 11 |
| `/class/1/?lang=python` | 54 |
| `/class/2/?lang=python` | 25 |
| `/class/3/?lang=python` | 25 |
| `/class/4/?lang=python` | 26 |
| `/class/5/?lang=python` | 25 |
| `/class/6/?lang=python` | 24 |
| `/class/1/lab/?lang=python` | 8 |
| `/class/2/lab/?lang=python` | 8 |
| `/class/3/lab/?lang=python` | 8 |
| `/class/4/lab/?lang=python` | 8 |
| `/class/5/lab/?lang=python` | 8 |
| `/class/6/lab/?lang=python` | 8 |
| `/progress/` | 13 |

Each class page is one stop longer than before, and each lab two, because the
code blocks are now reachable.

## Not covered

- axe checks the rendered DOM of one window width. A serious finding can still
  appear at another width; the 320 px and 360 px sweep in
  [width-sweep.md](width-sweep.md) covers layout, not this rule.
- axe cannot judge whether the words make sense, and it does not replace a
  screen reader. No screen reader was run.
- The static prototype in `prototype/` was not scanned; this gate covers the
  app pages.
