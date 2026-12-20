#!/usr/bin/env python3
"""The About picture: four of my photographs, cut into sheets and joined again,
with the joins left in (the method of panels joined into one picture; no one's
imagery but mine).

    python3 scripts/build-joined.py

Writes assets/about/joined-{wide,tall}-{full,half}.webp. Deterministic (seeded),
so a re-run gives the same sheets.
"""
import random
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "photography"
OUT = ROOT / "assets" / "about"
PAPER = (251, 249, 244)  # --paper, the About section's ground

# order: dry leaves, the white flower, full green, the olive under the lamp at night
PHOTOS = [
    ("DSC01034.JPG", 0.55),
    ("DSC01033.JPG", 0.70),
    ("DSC01035.JPG", 0.50),
    ("DE7A0564-CFA9-4C60-8882-51E2B5B8C99A.jpg", 0.46),
]


def crop_to(im, w, h, cx):
    """Crop im to aspect w:h around horizontal centre cx (0..1), then resize."""
    W, H = im.size
    if W / H > w / h:
        cw = round(H * w / h)
        x0 = min(max(0, round(cx * W - cw / 2)), W - cw)
        im = im.crop((x0, 0, x0 + cw, H))
    else:
        ch = round(W * h / w)
        im = im.crop((0, (H - ch) // 2, W, (H - ch) // 2 + ch))
    return im.resize((w, h), Image.LANCZOS)


def build(cols, rows, pw, ph, sx, sy, margin, gap, seed):
    """cols x rows photos, each pw x ph, each cut into sx x sy sheets."""
    rnd = random.Random(seed)
    W = margin * 2 + cols * pw + (cols * sx - 1) * gap
    H = margin * 2 + rows * ph + (rows * sy - 1) * gap
    canvas = Image.new("RGB", (W, H), PAPER)
    shadow = Image.new("L", (W, H), 0)
    sheets = []
    for i, (name, cx) in enumerate(PHOTOS[: cols * rows]):
        photo = ImageOps.exif_transpose(Image.open(SRC / name)).convert("RGB")
        photo = crop_to(photo, pw + 16, ph + 16, cx)  # a little extra for misregistration
        c, r = i % cols, i // cols
        sw, sh = pw // sx, ph // sy
        for j in range(sx):
            for k in range(sy):
                # each sheet is printed a few px off its neighbour: the picture doesn't quite meet
                dx, dy = rnd.randint(-5, 5), rnd.randint(-5, 5)
                piece = photo.crop((8 + j * sw + dx, 8 + k * sh + dy, 8 + j * sw + dx + sw, 8 + k * sh + dy + sh))
                # a faint unprinted edge on one or two sides, as a home printer leaves
                edge = Image.new("RGB", (sw, sh), PAPER)
                inset = [rnd.choice([0, 0, 3, 5]) for _ in range(4)]
                inner = piece.crop((inset[0], inset[1], sw - inset[2], sh - inset[3]))
                edge.paste(inner, (inset[0], inset[1]))
                angle = rnd.uniform(-0.35, 0.35)
                x = margin + c * (pw + sx * gap) + j * (sw + gap) + rnd.randint(-2, 2)
                y = margin + r * (ph + sy * gap) + k * (sh + gap) + rnd.randint(-2, 2)
                sheets.append((edge, angle, x, y))
    for edge, angle, x, y in sheets:
        mask = Image.new("L", edge.size, 255).rotate(angle, resample=Image.BICUBIC, expand=True)
        shadow.paste(mask, (x + 2, y + 4), mask)
    shadow = shadow.filter(ImageFilter.GaussianBlur(6)).point(lambda v: v * 0.16)
    canvas.paste(Image.new("RGB", (W, H), (60, 52, 40)), (0, 0), shadow)
    for edge, angle, x, y in sheets:
        rot = edge.rotate(angle, resample=Image.BICUBIC, expand=True, fillcolor=PAPER)
        mask = Image.new("L", edge.size, 255).rotate(angle, resample=Image.BICUBIC, expand=True)
        canvas.paste(rot, (x, y), mask)
    return canvas


def save(im, stem, widths):
    OUT.mkdir(parents=True, exist_ok=True)
    for tag, w in widths:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(OUT / f"{stem}-{tag}.webp", quality=82, method=6)
        print(f"{stem}-{tag}.webp {w}x{h}")


if __name__ == "__main__":
    # wide: the four side by side, each cut 2 x 2 (desktop)
    save(build(4, 1, 1200, 2000, 2, 2, 40, 10, 7), "joined-wide", [("full", 2400), ("half", 1200)])
    # tall: two over two, each cut 2 x 2 (phone)
    save(build(2, 2, 1200, 1500, 2, 2, 40, 10, 7), "joined-tall", [("full", 1200), ("half", 640)])
