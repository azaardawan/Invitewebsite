"""
The entrance's own artwork taken apart by depth, so that a real camera can move before it: python3 layers.py <out folder>.
  wall.png   the doors, what stood before them filled in from round it
  front.png  the trees, presents and barriers, cut out (only the artwork's own pixels)
"""
import sys
from pathlib import Path
import cv2
import numpy as np

ART = Path(__file__).resolve().parents[3] / 'themes/christmas-museum/v4/assets/entrance/facade.webp'
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
img = cv2.imread(str(ART))
h, w = img.shape[:2]


def cut(sure, maybe):
    """What stands inside `maybe` (a rough outline), certainly holding `sure`."""
    mask = np.full((h, w), cv2.GC_BGD, np.uint8)
    cv2.fillPoly(mask, [np.array(maybe)], cv2.GC_PR_BGD)
    for s in sure:
        cv2.fillPoly(mask, [np.array(s)], cv2.GC_FGD)
    cv2.grabCut(img, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    return ((mask == 1) | (mask == 3)).astype(np.uint8)


star = [(275, 305), (286, 334), (316, 338), (293, 356), (302, 384), (275, 372), (249, 384), (257, 356), (235, 338), (266, 334)]
body = [(275, 385), (300, 420), (330, 500), (350, 580), (370, 650), (385, 720), (390, 770), (365, 800), (175, 800), (165, 745), (165, 680), (190, 600), (212, 520), (240, 430)]
rough = [(275, 298), (322, 332), (306, 388), (335, 430), (365, 540), (385, 610), (405, 690), (412, 765), (375, 805), (165, 808), (138, 755), (140, 680), (165, 590), (195, 490), (222, 420), (240, 388), (228, 332)]
flip = lambda p, dx=1254: [(dx - x, y) for x, y in p]
whole = np.zeros((h, w), np.uint8)
whole |= cut([star, body], rough)
whole |= cut([flip(star), flip(body)], flip(rough))
# The barriers: posts and ropes, straight from their outlines.
for x0, x1 in ((4, 27), (120, 143)):
    for f in (lambda x: x, lambda x: 1254 - x):
        a, b = sorted((f(x0), f(x1)))
        m = (a + b) // 2
        cv2.circle(whole, (m, 660), 9, 1, -1)
        cv2.rectangle(whole, (m - 6, 660), (m + 6, 786), 1, -1)
        cv2.rectangle(whole, (m - 11, 676), (m + 11, 694), 1, -1)
        cv2.ellipse(whole, (m, 794), (23, 8), 0, 0, 360, 1, -1)
rope = lambda pts: cv2.polylines(whole, [np.array(pts)], False, 1, 14, cv2.LINE_AA)
for f in (lambda p: p, flip):
    rope(f([(24, 686), (42, 708), (70, 722), (98, 712), (120, 688)]))
    rope(f([(140, 686), (155, 702)]))
whole = cv2.morphologyEx(whole, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, tags, stats, _ = cv2.connectedComponentsWithStats(whole)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 400:
        whole[tags == i] = 0
holes = 1 - whole
n, tags, stats, _ = cv2.connectedComponentsWithStats(holes)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 500:
        whole[tags == i] = 1
alpha = cv2.GaussianBlur(whole.astype(np.float32), (0, 0), 0.9)
# Behind them the wall goes on as it is above them: its lines are upright there. The landing they stand on is filled from round it.
gone = cv2.dilate(whole, np.ones((13, 13), np.uint8))
wall = img.copy()
for x in range(w):
    for y in range(1, 786):
        if gone[y, x]:
            wall[y, x] = wall[y - 1, x]
soft = cv2.GaussianBlur(wall, (0, 0), 1.2)
wall = np.where((gone > 0)[..., None] & (np.arange(h) < 786)[:, None, None], soft, wall)
low = gone.copy()
low[:786] = 0
wall = cv2.inpaint(wall, low, 5, cv2.INPAINT_TELEA)
big = lambda a: cv2.resize(a, (w * 2, h * 2), interpolation=cv2.INTER_LANCZOS4)
cv2.imwrite(str(out / 'wall.png'), big(wall))
cv2.imwrite(str(out / 'front.png'), np.dstack([np.clip(big(img), 0, 255).astype(np.uint8), np.clip(big(alpha) * 255, 0, 255).astype(np.uint8)]))
