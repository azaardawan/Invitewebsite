# The props' pictures: the doctors' laptop screens, handwritten notebook pages, the books' covers, the architect's
# notepad sketch and his screen's frame (the interior itself is a Blender render, interior.py).
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
F = '/usr/share/fonts/opentype/inter/'
def font(w, size):
    return ImageFont.truetype(F + {'r': 'Inter-Regular.otf', 'm': 'Inter-Medium.otf', 'b': 'Inter-Bold.otf', 's': 'Inter-SemiBold.otf'}[w], size)
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

# ---------- handwriting: connected loops of a pen, words of random length ----------
def catmull(pts, n=6):
    out = []
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(pts[-1])
    return out

def word(d, x, base, xh, rng, ink, width):
    n = rng.randint(2, 8)
    pts = [(x, base)]
    slant = 0.25 * xh
    for i in range(n):
        tall = rng.random() < 0.22
        low = (not tall) and rng.random() < 0.12
        top = base - xh * (2.0 if tall else 1.0) * rng.uniform(0.85, 1.1)
        bottom = base + (xh * 0.9 if low else 0)
        step = xh * rng.uniform(0.7, 1.05)
        pts.append((x + step * 0.35 + slant, top))
        pts.append((x + step * 0.6, bottom))
        x += step
    pts.append((x + xh * 0.3, base - xh * 0.25))
    d.line(catmull(pts), fill=ink, width=width, joint='curve')
    if rng.random() < 0.3:  # a dot or a crossbar
        d.ellipse([x - xh, base - xh * 1.6, x - xh + width + 1, base - xh * 1.6 + width + 1], fill=ink)
    return x

def handwriting(d, box, line_h, rng, ink=(28, 40, 110), width=2, xh=None, headings=False):
    x0, y0, x1, y1 = box
    xh = xh or line_h * 0.24
    y = y0 + line_h
    li = 0
    while y < y1:
        x = x0 + (rng.uniform(0, line_h) if li == 0 else 0)
        end = x1 - rng.uniform(0, (x1 - x0) * (0.55 if rng.random() < 0.2 else 0.08))
        if headings and (li == 0 or rng.random() < 0.12):
            # a heading, underlined
            sx = x
            while x < x0 + (x1 - x0) * rng.uniform(0.3, 0.5):
                x = word(d, x, y, xh * 1.25, rng, ink, width + 1) + xh * 1.3
            d.line([(sx, y + xh * 0.6), (x - xh, y + xh * 0.45)], fill=ink, width=width)
        else:
            if rng.random() < 0.25:  # a bullet
                d.ellipse([x, y - xh * 0.7, x + xh * 0.5, y - xh * 0.2], fill=ink)
                x += xh * 1.4
            while x < end:
                x = word(d, x, y, xh, rng, ink, width) + xh * rng.uniform(0.9, 1.5)
        y += line_h * (2 if rng.random() < 0.15 else 1)
        li += 1

def paper(w, h, ruled=True, tint=(250, 248, 240), line=(160, 190, 220), margin=None, rule=48, grid=False):
    im = Image.new('RGB', (w, h), tint)
    d = ImageDraw.Draw(im)
    if grid:
        for x in range(0, w, rule // 2): d.line([(x, 0), (x, h)], fill=(215, 222, 232), width=1)
        for y in range(0, h, rule // 2): d.line([(0, y), (w, y)], fill=(215, 222, 232), width=1)
    elif ruled:
        for y in range(int(rule * 2.2), h, rule): d.line([(0, y), (w, y)], fill=line, width=2)
    if margin:
        d.line([(margin, 0), (margin, h)], fill=(230, 150, 150), width=2)
    # paper grain
    noise = Image.effect_noise((w, h), 7).convert('RGB')
    return Image.blend(im, noise, 0.035), rule

def notebook_spread(name, seed, ink, sketch=False):
    rng = random.Random(seed)
    W, H = 2048, 1400  # two pages side by side
    left, rule = paper(W // 2, H, margin=110)
    right, _ = paper(W // 2, H, margin=110)
    for pg, full in ((left, 1.0), (right, rng.uniform(0.45, 0.7))):
        d = ImageDraw.Draw(pg)
        handwriting(d, (130, rule * 1.2, W // 2 - 60, int(H * full)), rule, rng, ink=ink, headings=True)
        if sketch and pg is right:
            # a small diagram: the heart's chambers as a doodle in a box, arrows
            cx, cy = 560, int(H * 0.82)
            d.rounded_rectangle([cx - 230, cy - 150, cx + 230, cy + 150], 18, outline=ink, width=3)
            d.ellipse([cx - 150, cy - 110, cx, cy + 40], outline=ink, width=3)
            d.ellipse([cx - 20, cy - 110, cx + 150, cy + 60], outline=ink, width=3)
            d.line([(cx - 60, cy + 60), (cx + 10, cy + 130)], fill=ink, width=3)
            d.line([(cx + 170, cy - 60), (cx + 215, cy - 120)], fill=(200, 40, 50), width=4)
    im = Image.new('RGB', (W, H))
    im.paste(left, (0, 0)); im.paste(right, (W // 2, 0))
    # the gutter's shadow
    sh = Image.new('L', (W, H), 0)
    sd = ImageDraw.Draw(sh)
    for i in range(70):
        sd.line([(W // 2 - i, 0), (W // 2 - i, H)], fill=int(70 * (1 - i / 70) ** 2))
        sd.line([(W // 2 + i, 0), (W // 2 + i, H)], fill=int(70 * (1 - i / 70) ** 2))
    im = Image.composite(Image.new('RGB', (W, H), (60, 55, 50)), im, sh)
    im.save(f'{OUT}/{name}.png')

def legal_pad(name, seed):
    # the architect's pad: squared paper, a floor-plan sketch in pencil and a few notes
    rng = random.Random(seed)
    W, H = 1024, 1400
    im, rule = paper(W, H, grid=True, rule=56, tint=(252, 251, 246))
    d = ImageDraw.Draw(im)
    pencil = (70, 70, 78)
    # the plan: outer walls, rooms, doors' swings, a stair
    ox, oy = 120, 170
    pts = [(ox, oy), (ox + 760, oy), (ox + 760, oy + 520), (ox + 430, oy + 520), (ox + 430, oy + 640), (ox, oy + 640)]
    jit = lambda p: (p[0] + rng.uniform(-3, 3), p[1] + rng.uniform(-3, 3))
    for a, b in zip(pts, pts[1:] + pts[:1]):
        d.line([jit(a), jit(b)], fill=pencil, width=6)
    for seg in [((ox + 300, oy), (ox + 300, oy + 300)), ((ox, oy + 300), (ox + 220, oy + 300)), ((ox + 300, oy + 300), (ox + 760, oy + 300)),
                ((ox + 560, oy + 300), (ox + 560, oy + 520))]:
        d.line([jit(seg[0]), jit(seg[1])], fill=pencil, width=4)
    for cx, cy, r, a0 in [(ox + 220, oy + 300, 80, 270), (ox + 300, oy + 380, 70, 0), (ox + 560, oy + 400, 70, 180)]:
        d.arc([cx - r, cy - r, cx + r, cy + r], a0, a0 + 90, fill=pencil, width=2)
    for i in range(9):  # the stair
        d.line([(ox + 600 + i * 16, oy + 340), (ox + 600 + i * 16, oy + 500)], fill=pencil, width=2)
    d.line([(ox + 30, oy + 700), (ox + 760, oy + 700)], fill=pencil, width=2)  # a dimension line
    for x in (ox + 30, ox + 760): d.line([(x, oy + 685), (x, oy + 715)], fill=pencil, width=2)
    d.text((ox + 340, oy + 650), '12.40', font=font('m', 30), fill=pencil)
    handwriting(d, (110, oy + 760, W - 90, H - 80), 64, rng, ink=pencil, width=3)
    im.save(f'{OUT}/{name}.png')

def screen_notes(name, accent, title, lines, seed):
    # a study page in a browser: the doctors' revision notes
    rng = random.Random(seed)
    W, H = 1600, 1000
    im = Image.new('RGB', (W, H), (248, 249, 251))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 56], fill=(232, 234, 238))
    for i, c in enumerate([(237, 106, 94), (245, 191, 79), (98, 197, 84)]):
        d.ellipse([22 + i * 30, 20, 38 + i * 30, 36], fill=c)
    d.rounded_rectangle([170, 12, 980, 44], 10, fill=(255, 255, 255))
    d.text((190, 18), 'notes / ' + title.lower().replace(' ', '-'), font=font('r', 18), fill=(110, 115, 125))
    d.rectangle([0, 56, 300, H], fill=(240, 242, 246))
    for i, t in enumerate(['Cardiology', 'Pharmacology', 'Anatomy', 'Physiology', 'Microbiology', 'Case studies', 'Flashcards']):
        y = 100 + i * 52
        if i == 0: d.rounded_rectangle([16, y - 12, 284, y + 30], 8, fill=accent)
        d.text((36, y - 2), t, font=font('m', 22), fill=(255, 255, 255) if i == 0 else (60, 65, 75))
    d.text((360, 96), title, font=font('b', 46), fill=(25, 30, 40))
    d.text((362, 160), 'Lecture 12  ·  revision', font=font('r', 22), fill=(120, 125, 135))
    y = 220
    for kind, text in lines:
        if kind == 'h':
            y += 18
            d.text((360, y), text, font=font('s', 28), fill=accent); y += 50
        else:
            d.ellipse([368, y + 11, 378, y + 21], fill=(70, 75, 85))
            d.text((396, y), text, font=font('r', 23), fill=(50, 55, 65)); y += 40
    # a figure on the right: an ECG trace
    d.rounded_rectangle([1130, 230, 1560, 520], 14, fill=(255, 255, 255), outline=(220, 224, 230), width=2)
    pts = []
    for i in range(400):
        x = 1150 + i
        t = (i % 100) / 100
        yv = 380 - (60 * math.exp(-((t - 0.3) / 0.015) ** 2) - 14 * math.exp(-((t - 0.28) / 0.01) ** 2) * -1 + 18 * math.exp(-((t - 0.55) / 0.05) ** 2) + 8 * math.exp(-((t - 0.12) / 0.04) ** 2))
        pts.append((x, yv))
    d.line(pts, fill=(220, 50, 60), width=3)
    d.text((1150, 480), 'Fig. 3  Normal sinus rhythm', font=font('r', 18), fill=(120, 125, 135))
    im.save(f'{OUT}/{name}.png')

def cover(name, colour, title, sub, w=900, h=1200, spine=False):
    im = Image.new('RGB', (w, h), colour)
    d = ImageDraw.Draw(im)
    light = tuple(min(255, int(c * 1.6 + 40)) for c in colour)
    d.rectangle([60, 140, w - 60, 146], fill=light)
    d.text((70, 180), title, font=ImageFont.truetype(SERIF, 86), fill=(245, 240, 228))
    d.text((72, 300), sub, font=font('m', 38), fill=light)
    d.rectangle([60, h - 170, w - 60, h - 166], fill=light)
    noise = Image.effect_noise((w, h), 18).convert('RGB')
    Image.blend(im, noise, 0.05).save(f'{OUT}/{name}.png')

def spine(name, colour, title, w=200, h=1200):
    im = Image.new('RGB', (h, w), colour)  # drawn sideways, turned below
    d = ImageDraw.Draw(im)
    light = tuple(min(255, int(c * 1.6 + 40)) for c in colour)
    d.text((80, w // 2 - 34), title, font=ImageFont.truetype(SERIF, 56), fill=(245, 240, 228))
    d.rectangle([h - 150, 30, h - 140, w - 30], fill=light)
    im.rotate(90, expand=True).save(f'{OUT}/{name}.png')

notebook_spread('notebookA', 11, (25, 38, 105), sketch=True)
notebook_spread('notebookB', 23, (20, 20, 24))
legal_pad('notepad', 5)
screen_notes('screenA', (38, 78, 160), 'Cardiac cycle', [
    ('h', 'Phases'), ('b', 'Atrial systole: the last 20% of ventricular filling'), ('b', 'Isovolumetric contraction: all valves closed'),
    ('b', 'Ejection: aortic and pulmonary valves open'), ('b', 'Isovolumetric relaxation, then rapid filling'),
    ('h', 'Heart sounds'), ('b', 'S1: mitral and tricuspid valves closing'), ('b', 'S2: aortic and pulmonary valves closing'),
    ('b', 'S3 can be normal under 30'), ('h', 'To revise'), ('b', 'Pressure-volume loop, preload and afterload')], 1)
screen_notes('screenB', (28, 120, 86), 'Beta blockers', [
    ('h', 'How they work'), ('b', 'Block β1 receptors: slower heart rate, less force'), ('b', 'Lower renin release from the kidney'),
    ('h', 'Uses'), ('b', 'Angina, after a heart attack, heart failure'), ('b', 'Atrial fibrillation: rate control'),
    ('h', 'Side effects'), ('b', 'Tiredness, cold hands, slow pulse'), ('b', 'Careful in asthma: bronchospasm'),
    ('h', 'Exam tip'), ('b', 'Never stop suddenly: rebound tachycardia')], 2)
cover('bookA', (24, 52, 98), 'Clinical', 'MEDICINE  ·  8th edition')
cover('bookB', (122, 32, 40), 'Human', 'ANATOMY  ·  an atlas')
cover('bookC', (30, 92, 70), 'Pharma-', 'COLOGY  ·  essentials')
spine('spineA', (24, 52, 98), 'Clinical Medicine')
spine('spineB', (122, 32, 40), 'Human Anatomy')
spine('spineC', (30, 92, 70), 'Pharmacology')
print('ok')

# the architect's screen: the rendered room inside a 3D program's window
def arch_screen():
    W, H = 1600, 1000
    im = Image.new('RGB', (W, H), (38, 40, 44))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 44], fill=(28, 29, 32))
    for i, t in enumerate(['File', 'Edit', 'View', 'Model', 'Render', 'Window']):
        d.text((20 + i * 92, 12), t, font=font('r', 18), fill=(200, 202, 206))
    d.rectangle([0, 44, 250, H], fill=(46, 48, 53))
    d.text((18, 62), 'Layers', font=font('s', 18), fill=(230, 230, 232))
    for i, t in enumerate(['Walls', 'Floor  oak', 'Glazing', 'Sofa', 'Armchair', 'Table', 'Lighting', 'Plants', 'Art']):
        y = 100 + i * 34
        if i == 3: d.rectangle([8, y - 6, 242, y + 24], fill=(70, 110, 170))
        d.rectangle([22, y + 2, 34, y + 14], outline=(170, 172, 178), width=2)
        d.text((46, y - 2), t, font=font('r', 17), fill=(215, 216, 220))
    d.rectangle([W - 260, 44, W, H], fill=(46, 48, 53))
    d.text((W - 240, 62), 'Material', font=font('s', 18), fill=(230, 230, 232))
    for i, (t, c) in enumerate([('Linen', (200, 190, 170)), ('Oak', (150, 100, 60)), ('Terracotta', (160, 80, 55)), ('Steel', (30, 30, 30))]):
        y = 104 + i * 46
        d.rounded_rectangle([W - 240, y, W - 210, y + 30], 6, fill=c)
        d.text((W - 196, y + 4), t, font=font('r', 17), fill=(215, 216, 220))
    for i in range(6):
        y = 330 + i * 40
        d.text((W - 240, y), ['Roughness', 'Scale', 'Light', 'Sun angle', 'Exposure', 'Samples'][i], font=font('r', 15), fill=(170, 172, 178))
        d.rounded_rectangle([W - 240, y + 20, W - 20, y + 28], 4, fill=(70, 72, 78))
        d.rounded_rectangle([W - 240, y + 20, W - 240 + 40 + i * 27, y + 28], 4, fill=(90, 140, 210))
    view = Image.open(f'{OUT}/interior_raw.png').resize((W - 520, int((W - 520) * 800 / 1280)))
    im.paste(view, (260, 54))
    vy = 54 + view.height
    d.rectangle([260, vy, W - 260, H], fill=(32, 33, 37))
    d.text((276, vy + 14), 'Living room  ·  view 3  ·  rendered', font=font('r', 17), fill=(180, 182, 188))
    for i in range(4):
        thumb = view.resize((150, 94)).crop((0, 0, 150, 94))
        im.paste(thumb, (276 + i * 166, vy + 46))
    im.save(f'{OUT}/screenM.png')
arch_screen()
