# 320 px and 360 px sweep

Run on 13 December 2026 in the browser, against the Django app on the preview
host. Each of the 14 pages was loaded at 320 px wide and at 360 px wide, and the
page width was compared with the window width. A page fails when its own
document is wider than the window; code that scrolls inside its box is not a
failure.

## How it was measured

For each page and each width, the script read `document.documentElement.scrollWidth`
and `window.innerWidth`, then listed every element whose right edge passed the
window edge.

## Result

| Page | 320 px | 360 px |
|---|---|---|
| `/` | no overflow | no overflow |
| `/class/1/?lang=python` | no overflow | no overflow |
| `/class/2/?lang=python` | no overflow | no overflow |
| `/class/3/?lang=python` | no overflow | no overflow |
| `/class/4/?lang=python` | no overflow | no overflow |
| `/class/5/?lang=python` | no overflow | no overflow |
| `/class/6/?lang=python` | no overflow | no overflow |
| `/class/1/lab/?lang=python` | no overflow | no overflow |
| `/class/2/lab/?lang=python` | no overflow | no overflow |
| `/class/3/lab/?lang=python` | no overflow | no overflow |
| `/class/4/lab/?lang=python` | no overflow | no overflow |
| `/class/5/lab/?lang=python` | no overflow | no overflow |
| `/class/6/lab/?lang=python` | no overflow | no overflow |
| `/progress/` | no overflow | no overflow |

On four pages at 320 px, and three at 360 px, a `code` element is wider than the
window. It sits inside `.code`, which has `overflow-x: auto`, so the code box
scrolls and the page does not. That is the intended behaviour for a long line.

No page needed a fix.

## Not covered

- This is a width check, not a visual review of every screen at both widths.
- The screenshots from earlier checks are in the working tree only, not in git.
