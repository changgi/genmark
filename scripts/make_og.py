#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genmark 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (246, 243, 234)
CARD = (255, 253, 247)
INK = (27, 33, 26)
INK2 = (43, 51, 42)
MUT = (76, 84, 72)
FAINT = (95, 90, 74)
RULE = (216, 210, 194)
NAVY = (35, 75, 57)
SIGNAL = (138, 100, 16)
GREEN = (28, 92, 70)
TRACK = (228, 223, 210)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Genmark">\n'
    '<rect width="64" height="64" rx="13" fill="#234b39"/>\n'
    '<path d="M17 26l13-9 17 5v22l-17 5-13-9z" fill="none" stroke="#f3efe2" stroke-width="3" stroke-linejoin="round"/>\n'
    '<circle cx="27" cy="21.5" r="2.6" fill="#e3c778"/>\n'
    '<path d="M26 35l4 4 8-9" stroke="#e3c778" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '</svg>\n'
)


def tag(d, s, cx, cy, fill, stroke, width):
    """작은 태그 모양 — 네 꼭짓점을 s 배율로."""
    d.polygon([(cx - 10 * s, cy - 4 * s), (cx - 1 * s, cy - 11 * s), (cx + 13 * s, cy - 7 * s),
               (cx + 13 * s, cy + 11 * s), (cx - 1 * s, cy + 15 * s), (cx - 10 * s, cy + 8 * s)],
              fill=fill, outline=stroke, width=max(1, int(width)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        w = max(1, int(3 * s))
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        tag(d, s, 32 * s, 32 * s, None, (243, 239, 226), w)
        d.ellipse([25 * s, 18.9 * s, 30.2 * s, 24.1 * s], fill=(227, 199, 120))
        d.line([26 * s, 35 * s, 30 * s, 39 * s], fill=(227, 199, 120), width=w)
        d.line([30 * s, 39 * s, 38 * s, 30 * s], fill=(227, 199, 120), width=w)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 223), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 223), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    tag(d, 1.8, 91, 81, None, (243, 239, 226), 3)
    d.ellipse([86, 63, 95, 72], fill=(227, 199, 120))
    d.line([87.5, 89, 92, 94], fill=(227, 199, 120), width=3)
    d.line([92, 94, 102, 83], fill=(227, 199, 120), width=3)
    d.text((136, 50), "Genmark", font=serif_b(40), fill=INK)
    d.text((138, 106), "AI 생성물 표시 점검 · AI disclosure check", font=sans(17), fill=MUT)

    d.text((64, 168), "이 결과물은", font=serif_b(52), fill=INK)
    d.text((64, 234), "AI가 만들었다고 밝혔나", font=serif_b(50), fill=INK)
    d.text((64, 330), "사전 고지·표시·문구·기계 판독을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 다시 볼 결과물을 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛기록원 2026년", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(251, 243, 220), outline=SIGNAL, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "62.8", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.81, "bad"), (2, 0.80, "bad"), (3, 0.85, "mid"), (4, 0.89, "mid"),
            (5, 0.91, "ok"), (6, 0.70, "bad"), (7, 0.72, "bad"), (8, 0.84, "mid"),
            (9, 0.94, "ok"), (10, 0.98, "ok")]
    y = 300
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 8], radius=4, fill=col)
        y += 17
    d.text((770, 486), "표시 7/10 · 사전 고지 7/10 · 지적 16건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/genmark · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
