"""The pictures of KOUP's Christmas tree, as in the owner's scan (2026-12-08):
- the gifts' wrapping papers: red with small white festive prints, white with red trees, sage green with white sprigs,
  dark green with cream wreaths, copper with dots; each tiles seamlessly (what crosses an edge is drawn again on the
  other side);
- the branches' sprigs (`sprigs.png`): two flocked fir sprigs, green needles with snow on them, on a clear background,
  drawn on small cards along the branches.

    python3 tours/koupup/models/tree/make_textures.py
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
N = 512


def tiled(draw_one, bg, items, seed):
    """Draws each item at (x, y) and again wherever it crosses the edge, so the picture repeats without seams."""
    random.seed(seed)
    im = Image.new('RGB', (N, N), bg)
    d = ImageDraw.Draw(im)
    for x, y, *rest in items:
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                draw_one(d, x + ox, y + oy, *rest)
    # paper grain: a little noise, then softened
    noise = Image.effect_noise((N, N), 10).convert('RGB')
    im = Image.blend(im, Image.composite(im, noise, Image.new('L', (N, N), 235)), 0.5)
    return im.filter(ImageFilter.SMOOTH)


def grid(step, jitter, seed):
    random.seed(seed)
    out = []
    rows = N // step
    for j in range(rows):
        for i in range(rows):
            x = i * step + (step / 2 if j % 2 else 0) + random.uniform(-jitter, jitter)
            y = j * step + random.uniform(-jitter, jitter)
            out.append((x % N, y % N, random.random(), random.random()))
    return out


def tree(d, x, y, s, fill, trunk=None):
    """A little fir: three stacked triangles and a stem."""
    for k, (w, top) in enumerate([(0.55, 0.0), (0.75, 0.3), (1.0, 0.58)]):
        d.polygon([(x, y - s + top * s), (x - w * s * 0.6, y - s + (top + 0.42) * s), (x + w * s * 0.6, y - s + (top + 0.42) * s)], fill=fill)
    d.rectangle([x - s * 0.08, y, x + s * 0.08, y + s * 0.18], fill=trunk or fill)


def red_print():
    def one(d, x, y, a, b):
        white = (250, 244, 238)
        if a < 0.4:
            tree(d, x, y, 22, white)
        elif a < 0.65:  # a star
            pts = []
            for k in range(10):
                r = 11 if k % 2 == 0 else 4.5
                t = -math.pi / 2 + k * math.pi / 5 + b
                pts.append((x + r * math.cos(t), y + r * math.sin(t)))
            d.polygon(pts, fill=white)
        elif a < 0.85:  # a candy cane
            d.arc([x - 7, y - 14, x + 7, y], 180, 360, fill=white, width=4)
            d.line([(x + 6, y - 7), (x + 6, y + 14)], fill=white, width=4)
        else:  # dots
            for k in range(3):
                d.ellipse([x - 3 + k * 9, y - 3, x + 3 + k * 9, y + 3], fill=white)
    return tiled(one, (192, 36, 42), grid(48, 9, 1), 1)


def white_trees():
    def one(d, x, y, a, b):
        col = (200, 40, 44) if a < 0.75 else (214, 120, 118)
        tree(d, x, y, 30 + 16 * b, col)
    return tiled(one, (243, 240, 236), grid(64, 12, 2), 2)


def sage():
    def one(d, x, y, a, b):
        col = (246, 246, 240)
        ang = a * math.tau
        L = 34
        x2, y2 = x + L * math.cos(ang), y + L * math.sin(ang)
        d.line([(x, y), (x2, y2)], fill=col, width=2)
        for k in range(1, 5):
            t = k / 5
            px, py = x + (x2 - x) * t, y + (y2 - y) * t
            for side in (-1, 1):
                la = ang + side * 0.7
                d.line([(px, py), (px + 9 * math.cos(la), py + 9 * math.sin(la))], fill=col, width=2)
        d.ellipse([x2 - 3, y2 - 3, x2 + 3, y2 + 3], fill=col)
    return tiled(one, (176, 194, 176), grid(64, 14, 3), 3)


def dark_green():
    def one(d, x, y, a, b):
        cream = (236, 226, 196)
        if a < 0.6:  # a wreath: a ring of little leaves with a bow
            for k in range(14):
                t = k * math.tau / 14 + b
                cx, cy = x + 20 * math.cos(t), y + 20 * math.sin(t)
                d.ellipse([cx - 4, cy - 2.5, cx + 4, cy + 2.5], fill=cream)
            d.polygon([(x, y + 20), (x - 7, y + 14), (x - 7, y + 26)], fill=cream)
            d.polygon([(x, y + 20), (x + 7, y + 14), (x + 7, y + 26)], fill=cream)
        else:  # a snowflake
            for k in range(6):
                t = k * math.pi / 3 + b
                d.line([(x, y), (x + 9 * math.cos(t), y + 9 * math.sin(t))], fill=cream, width=2)
    return tiled(one, (58, 74, 62), grid(80, 10, 4), 4)


def copper():
    def one(d, x, y, a, b):
        d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(250, 214, 160))
    return tiled(one, (206, 96, 40), grid(32, 4, 5), 5)


def sprigs():
    """Two fir sprigs, one above the other, each 512 x 256: a twig from the left edge to the tip on the right, needles all
    along it pointing forward, flocked white in patches."""
    random.seed(9)
    W, H = 512, 512
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for row in range(2):
        cy = 128 + 256 * row
        bend = random.uniform(-14, 14)
        twig = lambda x: cy + bend * (x / W) ** 2
        greens = [(34, 62, 42), (46, 78, 52), (62, 96, 66), (80, 112, 80)]
        snow = []
        x = 10
        while x < W - 14:
            y = twig(x)
            reach_ = 105 * (1 - 0.5 * x / W)
            for side in (-1, 1):
                for k in range(2):
                    ang = math.radians(random.uniform(38, 70))
                    L = reach_ * random.uniform(0.75, 1.05)
                    ex, ey = x + L * math.cos(ang), y + side * L * math.sin(ang)
                    d.line([(x, y), (ex, ey)], fill=(*random.choice(greens), 255), width=random.choice((3, 4)))
                    if random.random() < 0.62:
                        snow.append((ex - random.uniform(0, L * 0.5), ey - side * random.uniform(0, L * 0.25)))
            x += random.uniform(5, 8)
        d.line([(x0, twig(x0)) for x0 in range(0, W - 10, 8)], fill=(70, 62, 40, 255), width=3)
        # the flocking: soft white patches over the needles
        for sx, sy in snow:
            r = random.uniform(6, 13)
            c = random.randint(222, 245)
            d.ellipse([sx - r, sy - r * 0.7, sx + r, sy + r * 0.7], fill=(c, c, c - 4, 255))
    return im


if __name__ == '__main__':
    sprigs().save(os.path.join(HERE, 'sprigs.png'))
    print('sprigs')
    for name, f in [('red_print', red_print), ('white_trees', white_trees), ('sage', sage), ('dark_green', dark_green),
                    ('copper', copper)]:
        f().save(os.path.join(HERE, f'wrap_{name}.png'))
        print('wrap', name)
