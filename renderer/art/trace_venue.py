"""Traces the owner's venue artwork into renderer/venue.svg (the building engraved at the bottom of the film's card).

The renderer's SVG importer reads filled paths only, in a 1080 x 450 viewBox; this keeps the artwork's darker gold
(luminance under THRESHOLD, after a light blur that drops the texture's grain), traces it with potrace at 3x, and puts
the artwork's ground line at y = 441 like the earlier skyline. Needs potrace, numpy and Pillow.

    cd renderer/art && python trace_venue.py mosque-owner.webp 170 ../venue.svg

Owner's mosque artwork, 2027-01-02 (replaced the walled-city skyline).
"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
src, T, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
im = Image.open(src).convert("RGBA")
U = 3                                                      # trace at 3x for smooth curves
big = im.resize((im.width * U, im.height * U), Image.LANCZOS)
a = np.asarray(big)[..., 3].astype(float)
L = np.asarray(big.convert("RGB").convert("L").filter(ImageFilter.GaussianBlur(1.6))).astype(float)
ink = (a > 128) & (L < T)
Image.fromarray(np.where(ink, 0, 255).astype("uint8")).save("ink.pbm")
subprocess.run(["potrace", "ink.pbm", "-b", "geojson", "-o", "ink.json", "--turdsize", "40", "--alphamax", "1.0",
                "--opttolerance", "0.3"], check=True)
g = json.load(open("ink.json"))
VW, VH = 1080, 450
s = VW / (im.width * U)
# artwork's ground line (lowest ink row) sits where the old skyline's ground was, y = 441
rows = np.where(ink.any(axis=1))[0]
oy = 441 - (rows.max() + 1) * s
H = im.height * U
paths = []
for f in g["features"]:
    geom = f["geometry"]
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    for poly in polys:
        d = []
        for ring in poly:
            pts = ring[:-1] if ring[0] == ring[-1] else ring
            if len(pts) < 3:
                continue
            # potrace's geojson has y up from the bottom of the bitmap
            d.append("M" + "L".join(f"{x * s:.2f} {(H - y) * s + oy:.2f}" for x, y in pts) + "Z")
        if d:
            paths.append("".join(d))
with open(out, "w") as fh:
    fh.write('<?xml version="1.0" encoding="UTF-8"?>\n'
             f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VW} {VH}" width="{VW}" height="{VH}">\n'
             "  <title>Mosque (owner's artwork, 2027-01-02)</title>\n")
    for d in paths:
        fh.write(f'  <path fill="#B89356" stroke="none" fill-rule="evenodd" d="{d}"/>\n')
    fh.write("</svg>\n")
print(out, len(paths), "paths", round(oy, 1))
