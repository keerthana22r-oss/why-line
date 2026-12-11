#!/usr/bin/env python3
"""Build Whyline's raster brand assets from the shared trace-mark geometry.

Outputs (all committed, so the site never rasterises at runtime):
  prototype/assets/icons/icon-192.png
  prototype/assets/icons/icon-512.png
  prototype/assets/icons/icon-512-maskable.png
  prototype/assets/icons/icon-1024.png
  prototype/assets/icons/favicon-32.png
  prototype/assets/apple-touch-icon.png
  prototype/assets/social/whyline-share-1200x630.png
  prototype/assets/social/whyline-share-dark-1200x630.png

The mark is the same stepped trace + dot used by the inline header SVG and
favicon.svg: points (5,24) (11,24) (15,17) (20,17) (25,9), dot (26,7.6) r2.8
in a 32-unit box. Colours come from docs/design/tokens.json: the light export
uses the light roles, the dark share card uses the dark roles and the inverse
mark (light-teal tile, dark trace).

Requirements: Pillow and the variable Fraunces TTF vendored in scripts/assets.
Usage: python3 scripts/build_brand_assets.py
"""

from __future__ import annotations

import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOKENS = ROOT / "docs" / "design" / "tokens.json"
FONT_PATH = ROOT / "scripts" / "assets" / "Fraunces-Variable.ttf"
ASSETS = ROOT / "prototype" / "assets"

# Mark geometry in the 32-unit favicon box.
PATH = [(5, 24), (11, 24), (15, 17), (20, 17), (25, 9)]
DOT = (26, 7.6, 2.8)
STROKE = 3.0
TILE_RADIUS = 7.0

SS = 4  # supersampling for icons


def colour(name: str, theme: str = "light") -> str:
    palette = json.loads(TOKENS.read_text(encoding="utf-8"))["color"][theme]
    return palette[name]


def font(size: int, weight: int = 600, opsz: int | None = None) -> ImageFont.FreeTypeFont:
    face = ImageFont.truetype(str(FONT_PATH), size)
    # Axis order in Fraunces: Optical Size, Weight, Softness, Wonky.
    face.set_variation_by_axes([opsz or size, weight, 0, 0])
    return face


def mark_tile(size: int, inset: float = 1.0, rounded: bool = True, theme: str = "light") -> Image.Image:
    """Teal tile with the trace mark, drawn at 4x then downsampled."""
    px = size * SS
    img = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    tile_bg, mark = colour("brand", theme), colour("on-brand", theme)
    if rounded:
        draw.rounded_rectangle([0, 0, px - 1, px - 1], radius=px * TILE_RADIUS / 32, fill=tile_bg)
    else:
        draw.rectangle([0, 0, px, px], fill=tile_bg)

    k = px / 32 * inset
    offset = (px - 32 * k) / 2
    points = [(offset + x * k, offset + y * k) for x, y in PATH]
    width = max(1, round(STROKE * k))
    draw.line(points, fill=mark, width=width, joint="curve")
    # Round the start cap; the end is covered by the dot.
    r = width / 2
    draw.ellipse([points[0][0] - r, points[0][1] - r, points[0][0] + r, points[0][1] + r], fill=mark)
    cx, cy, cr = offset + DOT[0] * k, offset + DOT[1] * k, DOT[2] * k
    draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=mark)
    return img.resize((size, size), Image.LANCZOS)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, max_width: float) -> list[str]:
    words, lines, current = text.split(), [], ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if draw.textlength(candidate, font=face) <= max_width or not current:
            current = candidate
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def share_card(theme: str = "light") -> Image.Image:
    w, h, scale = 1200, 630, 2
    img = Image.new("RGB", (w * scale, h * scale), colour("bg-subtle", theme))
    draw = ImageDraw.Draw(img)

    def s(v: float) -> float:
        return v * scale

    panel_bg = colour("brand-subtle", theme) if theme == "dark" else colour("brand", theme)
    trace = colour("brand", theme) if theme == "dark" else colour("on-brand", theme)
    caption = colour("text-secondary", theme) if theme == "dark" else colour("on-brand", theme)

    # Brand tile + wordmark. The dark card inverts the mark onto light teal.
    tile = mark_tile(72 * scale, theme=theme)
    img.paste(tile, (int(s(80)), int(s(64))), tile)
    draw.text((s(168), s(126)), "Whyline", font=font(56 * scale, 600, 56), fill=colour("text", theme), anchor="ls")

    draw.line([s(80), s(212), s(700), s(212)], fill=colour("border", theme), width=max(1, scale))

    draw.text((s(80), s(300)), "Every answer", font=font(54 * scale, 600, 54), fill=colour("text", theme), anchor="ls")
    draw.text((s(80), s(372)), "has a reason.", font=font(54 * scale, 600, 54), fill=colour("text", theme), anchor="ls")
    draw.text((s(80), s(444)), "Find yours.", font=font(54 * scale, 600, 54), fill=colour("brand", theme), anchor="ls")

    body = font(25 * scale, 400, 25)
    lines = wrap(draw, "Whyline names the misconception behind your answer, then keeps you on the concept until you can prove it.", body, s(600))
    y = s(486)
    for line in lines:
        draw.text((s(80), y), line, font=body, fill=colour("text-secondary", theme), anchor="ls")
        y += s(32)

    draw.text((s(80), s(604)), "42 languages  ·  mastery-gated  ·  no scores", font=font(20 * scale, 500, 20), fill=colour("text-muted", theme), anchor="ls")

    # Oversized trace illustration on a brand panel.
    panel = [s(772), s(60), s(1120), s(570)]
    draw.rounded_rectangle(
        panel,
        radius=s(32),
        fill=panel_bg,
        outline=colour("border", theme) if theme == "dark" else None,
        width=max(1, scale) if theme == "dark" else 0,
    )
    pts = [(s(822), s(452)), (s(892), s(452)), (s(944), s(340)), (s(1002), s(340)), (s(1084), s(200))]
    draw.line(pts, fill=trace, width=s(11), joint="curve")
    r = s(5.5)
    draw.ellipse([pts[0][0] - r, pts[0][1] - r, pts[0][0] + r, pts[0][1] + r], fill=trace)
    cx, cy, cr = s(1094), s(190), s(13)
    draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=trace)
    draw.text((s(822), s(510)), "diagnose  ·  repair  ·  master", font=font(22 * scale, 500, 22), fill=caption, anchor="ls")

    return img.resize((w, h), Image.LANCZOS)


def main() -> None:
    icons = ASSETS / "icons"
    social = ASSETS / "social"
    icons.mkdir(parents=True, exist_ok=True)
    social.mkdir(parents=True, exist_ok=True)

    targets = {
        icons / "icon-192.png": mark_tile(192),
        icons / "icon-512.png": mark_tile(512),
        icons / "icon-512-maskable.png": mark_tile(512, inset=0.76, rounded=False),
        icons / "icon-1024.png": mark_tile(1024),
        icons / "favicon-32.png": mark_tile(32),
        ASSETS / "apple-touch-icon.png": mark_tile(180, inset=0.86, rounded=False),
    }
    for path, image in targets.items():
        image.save(path, optimize=True)
        print(f"wrote {path.relative_to(ROOT)} ({image.width}x{image.height})")

    for theme, name in (("light", "whyline-share-1200x630.png"), ("dark", "whyline-share-dark-1200x630.png")):
        card = share_card(theme)
        card_path = social / name
        card.save(card_path, optimize=True)
        print(f"wrote {card_path.relative_to(ROOT)} ({card.width}x{card.height})")


if __name__ == "__main__":
    main()
