#!/usr/bin/env python3
"""
Dewasite — build gambar (thumbnail portofolio, OG image, favicon, ikon).

Input :
  - folder screenshot (.webp / .png): <slug>-desktop.*, <slug>-mobile.*
  - images/logo.webp (atau images/logo.jpeg sebagai sumber)
Output:
  - images/portfolio/*.webp
  - images/og-image.webp
  - images/logo.webp, images/icon-192.webp, favicon.ico

Pemakaian:
    python3 tools/build_images.py screenshots
"""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.dirname(HERE)
SHOTS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(PUB, "screenshots")
OUT = os.path.join(PUB, "images", "portfolio")
os.makedirs(OUT, exist_ok=True)

C1, C2 = (109, 94, 252), (34, 211, 238)
INK = (11, 13, 23)


def font(size, bold=True):
    for path, idx in [("/System/Library/Fonts/Avenir Next.ttc", 2 if bold else 0),
                      ("/System/Library/Fonts/HelveticaNeue.ttc", 1 if bold else 0)]:
        try:
            return ImageFont.truetype(path, size, index=idx)
        except Exception:
            continue
    return ImageFont.load_default()


def gradient(w, h, c1=C1, c2=C2):
    g = Image.new("RGB", (w, h))
    px = g.load()
    for y in range(h):
        for x in range(w):
            t = (x / max(w - 1, 1) + y / max(h - 1, 1)) / 2
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    return g


def rounded(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius=r, fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im.convert("RGBA"), (0, 0), m)
    return out


def crop_square_tight(im, pad_ratio=0.14):
    """Perketat margin latar polos di sekitar logo agar tajam di ukuran kecil."""
    rgb = im.convert("RGB")
    bg_color = rgb.getpixel((10, 10))
    bg = Image.new("RGB", rgb.size, bg_color)
    diff = ImageChops.difference(rgb, bg).convert("L").point(lambda x: 255 if x > 18 else 0)
    bbox = diff.getbbox()
    if not bbox:
        return rgb
    x0, y0, x1, y1 = bbox
    side = max(x1 - x0, y1 - y0)
    pad = int(side * pad_ratio)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    half = side // 2 + pad
    left = max(0, cx - half)
    top = max(0, cy - half)
    right = min(rgb.width, cx + half)
    bottom = min(rgb.height, cy + half)
    s = min(right - left, bottom - top)
    return rgb.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s))


def load_logo_source():
    for name in ("logo.jpeg", "logo.jpg", "logo.png", "logo.webp"):
        p = os.path.join(PUB, "images", name)
        if os.path.exists(p):
            return Image.open(p).convert("RGB")
    raise FileNotFoundError("images/logo.webp atau images/logo.jpeg tidak ditemukan")


def logo(size, round_corners=True):
    p = os.path.join(PUB, "images", "logo.webp")
    im = (Image.open(p).convert("RGB") if os.path.exists(p) else load_logo_source()).resize((size, size), Image.LANCZOS)
    if round_corners:
        return rounded(im, max(2, int(size * 0.2)))
    return im.convert("RGBA")


def find_shot(base):
    for ext in (".webp", ".png", ".jpg", ".jpeg"):
        p = os.path.join(SHOTS, base + ext)
        if os.path.exists(p):
            return p
    return None


def thumbs():
    if not os.path.isdir(SHOTS):
        return
    n = 0
    for f in sorted(os.listdir(SHOTS)):
        if not f.lower().endswith((".png", ".webp", ".jpg", ".jpeg")):
            continue
        base = os.path.splitext(f)[0]
        if base.endswith("-desktop"):
            target = (1200, 750)
        elif base.endswith("-mobile"):
            target = (390, 844)
        else:
            continue
        im = Image.open(os.path.join(SHOTS, f)).convert("RGB")
        im = im.resize(target, Image.LANCZOS)
        im.save(os.path.join(OUT, base + ".webp"), "WEBP", quality=80, method=6)
        n += 1
    print(f"OK {n} thumbnail WebP -> {OUT}")


def og_image():
    W, H = 1200, 630
    bg = Image.new("RGB", (W, H), INK)
    glow = Image.new("RGB", (W, H), INK)
    gd = ImageDraw.Draw(glow)
    gd.ellipse([700, -320, 1400, 380], fill=(80, 66, 230))
    gd.ellipse([-260, 380, 300, 900], fill=(14, 120, 150))
    bg = Image.blend(bg, glow.filter(ImageFilter.GaussianBlur(120)), 0.75)

    shots = [
        ("gekko-tubing-bali-v2-desktop", (640, 120), 560, -4),
        ("suteja-wood-art-desktop", (730, 300), 470, 3),
    ]
    for base, pos, width, angle in shots:
        p = find_shot(base) or os.path.join(OUT, base + ".webp")
        if not os.path.exists(p):
            continue
        sh = Image.open(p).convert("RGB")
        sh = sh.resize((width, int(width * 900 / 1440)), Image.LANCZOS)
        bar = Image.new("RGB", (width, 26), (32, 36, 58))
        bd = ImageDraw.Draw(bar)
        for i, col in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
            bd.ellipse([12 + i * 16, 9, 21 + i * 16, 18], fill=col)
        frame = Image.new("RGB", (width, sh.size[1] + 26))
        frame.paste(bar, (0, 0))
        frame.paste(sh, (0, 26))
        frame = rounded(frame, 14).rotate(angle, expand=True, resample=Image.BICUBIC)
        shadow = Image.new("RGBA", (frame.size[0] + 80, frame.size[1] + 80), (0, 0, 0, 0))
        shadow.paste((0, 0, 0, 150), (40, 60), frame.split()[3])
        shadow = shadow.filter(ImageFilter.GaussianBlur(24))
        bg.paste(shadow, (pos[0] - 40, pos[1] - 40), shadow)
        bg.paste(frame, pos, frame)

    d = ImageDraw.Draw(bg)
    lg = logo(88, round_corners=True)
    bg.paste(lg, (72, 68), lg)
    d.text((178, 78), "Dewasite", font=font(44), fill="white")
    d.text((180, 128), "WEB DESIGN", font=font(17), fill=(170, 175, 200))
    y = 230
    for line in ["Website yang bikin", "bisnis Anda dipercaya", "& dipesan."]:
        d.text((72, y), line, font=font(54), fill="white")
        y += 66
    d.text((72, y + 26), "Jasa pembuatan website profesional di Bali", font=font(24, False), fill=(190, 195, 215))
    pill = font(22)
    txt = "www.dewasite.com"
    tw = d.textlength(txt, font=pill)
    px, py = 72, 530
    pg = rounded(gradient(int(tw + 48), 50), 25)
    bg.paste(pg, (px, py), pg)
    d.text((px + 24, py + 11), txt, font=pill, fill="white")
    bg.save(os.path.join(PUB, "images", "og-image.webp"), "WEBP", quality=85, method=6)
    print("OK og-image.webp")


def icons():
    src = load_logo_source()
    tight = crop_square_tight(src, pad_ratio=0.14)
    tight.resize((512, 512), Image.LANCZOS).save(os.path.join(PUB, "images", "logo.webp"), "WEBP", quality=88, method=6)
    tight.resize((192, 192), Image.LANCZOS).save(os.path.join(PUB, "images", "icon-192.webp"), "WEBP", quality=88, method=6)
    ico = rounded(tight.resize((256, 256), Image.LANCZOS), 48)
    ico.save(os.path.join(PUB, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print("OK logo.webp, icon-192.webp, favicon.ico")


if __name__ == "__main__":
    icons()
    thumbs()
    og_image()
