"""Draws the app icons. Run: python tools/make_icons.py  (needs Pillow)
Licensed under the Apache License, Version 2.0."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "icons"
BLUE, YELLOW, WHITE = (15, 92, 140), (140, 210, 255), (255, 255, 255)

def font(size):
    for name in ("DejaVuSansMono-Bold.ttf", "consolab.ttf", "Menlo.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()

def draw(size, safe=1.0, rounded=True):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=size // 5, fill=BLUE)
    else:
        d.rectangle([0, 0, size, size], fill=BLUE)
    s = size * safe
    c = size / 2
    # water drop: a circle with a triangle on top
    r = s * 0.17
    cy = c - s * 0.02
    d.ellipse([c - r, cy - r, c + r, cy + r], fill=YELLOW)
    d.polygon([(c, cy - r * 2.3), (c - r * 0.93, cy - r * 0.37), (c + r * 0.93, cy - r * 0.37)], fill=YELLOW)
    fnt = font(int(s * 0.2))
    text = ">>>"
    w = d.textlength(text, font=fnt)
    d.text((c - w / 2, c + s * 0.2), text, font=fnt, fill=WHITE)
    return img

OUT.mkdir(exist_ok=True)
draw(192).save(OUT / "icon-192.png")
draw(512).save(OUT / "icon-512.png")
draw(512, safe=0.75, rounded=False).save(OUT / "icon-maskable-512.png")
draw(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
print("Icons written to", OUT)
