#!/usr/bin/env python3
"""Generate prototype/assets/tokens.css from docs/design/tokens.json.

The token file is the single source of truth. This script fails loudly if the
light and dark palettes diverge, so a theme can never silently lose a role.

Usage: python3 scripts/build_tokens.py
"""

from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "design" / "tokens.json"
OUT = ROOT / "prototype" / "assets" / "tokens.css"

BANNER = """/* GENERATED FILE — do not edit.
 * Source: docs/design/tokens.json
 * Regenerate: python3 scripts/build_tokens.py
 */
"""


def fail(message: str) -> None:
    print(f"build_tokens: {message}", file=sys.stderr)
    raise SystemExit(1)


def colour_block(palette: dict[str, str]) -> list[str]:
    return [f"  --color-{name}: {value};" for name, value in palette.items()]


def main() -> None:
    tokens = json.loads(SRC.read_text(encoding="utf-8"))

    light = tokens["color"]["light"]
    dark = tokens["color"]["dark"]
    only_light = sorted(set(light) - set(dark))
    only_dark = sorted(set(dark) - set(light))
    if only_light or only_dark:
        fail(f"palette mismatch: light-only={only_light} dark-only={only_dark}")

    lines: list[str] = [BANNER, ":root {"]
    lines.append("  color-scheme: light;")
    lines.append(f"  --font-display: {tokens['typography']['family']['display']};")
    lines.append(f"  --font-ui: {tokens['typography']['family']['ui']};")
    lines.append(f"  --font-reading: {tokens['typography']['family']['reading']};")
    lines.append(f"  --font-code: {tokens['typography']['family']['code']};")

    for name, spec in tokens["typography"]["scale"].items():
        lines.append(f"  --text-{name}: {spec['size']};")
        lines.append(f"  --leading-{name}: {spec['lineHeight']};")
        lines.append(f"  --weight-{name}: {spec['weight']};")
        lines.append(f"  --tracking-{name}: {spec['tracking']};")

    for name, value in tokens["typography"]["measure"].items():
        lines.append(f"  --measure-{name}: {value};")

    for name, value in tokens["space"].items():
        lines.append(f"  --space-{name}: {value};")

    for name, value in tokens["radius"].items():
        lines.append(f"  --radius-{name}: {value};")

    for name, value in tokens["borderWidth"].items():
        lines.append(f"  --border-{name}: {value};")

    for name, value in tokens["shadow"].items():
        lines.append(f"  --shadow-{name}: {value};")

    for group in ("duration", "easing"):
        for name, value in tokens["motion"][group].items():
            lines.append(f"  --{group if group == 'duration' else 'ease'}-{name}: {value};")
    lines.append(f"  --duration-reduced: {tokens['motion']['reduced']['duration']};")

    for name, value in tokens["container"].items():
        lines.append(f"  --container-{name}: {value};")

    for name, value in tokens["size"].items():
        lines.append(f"  --size-{name}: {value};")

    for name, value in tokens["zIndex"].items():
        lines.append(f"  --z-{name}: {value};")

    lines.append(f"  --focus-width: {tokens['borderWidth']['focus']};")
    lines.append(f"  --focus-offset: {tokens['size']['focusOffset']};")
    lines.extend(colour_block(light))
    lines.append("}")

    # Dark palette follows the OS preference unless the user chose light.
    lines.append("")
    lines.append("@media (prefers-color-scheme: dark) {")
    lines.append('  :root:not([data-theme="light"]) {')
    lines.append("    color-scheme: dark;")
    lines.extend("  " + line for line in colour_block(dark))
    lines.append("  }")
    lines.append("}")

    lines.append("")
    lines.append('[data-theme="dark"] {')
    lines.append("  color-scheme: dark;")
    lines.extend(colour_block(dark))
    lines.append("}")

    lines.append("")
    lines.append('[data-theme="light"] {')
    lines.append("  color-scheme: light;")
    lines.extend(colour_block(light))
    lines.append("}")

    # Type utility classes, also generated so sizes cannot drift.
    lines.append("")
    lines.append("/* Type utilities */")
    for name, spec in tokens["typography"]["scale"].items():
        lines.append(
            f".t-{name} {{ font-size: var(--text-{name}); line-height: var(--leading-{name}); "
            f"font-weight: var(--weight-{name}); letter-spacing: var(--tracking-{name}); }}"
        )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(
        f"build_tokens: wrote {OUT.relative_to(ROOT)} "
        f"({len(lines)} lines, {len(light)} colour roles, {len(tokens['typography']['scale'])} type styles)"
    )


if __name__ == "__main__":
    main()
