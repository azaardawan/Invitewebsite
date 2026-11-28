"""
shape_text.py - Arabic and Kurdish lettering for the film.

Blender's text objects place one glyph per character, left to right: Arabic letters would come
out unjoined and backwards. So texts with Arabic letters are shaped here first with HarfBuzz
(the shaping engine browsers use: joined letters, right to left, ligatures, marks) in Amiri,
merged into one outline without overlaps (skia-pathops) and written as an SVG. render_invite.py presses
that SVG into the card exactly where, and at the size, the Latin text would have been.

Runs in the server's Python (uharfbuzz, fontTools, skia-pathops), not inside Blender.
"""

import os
import re

ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]")
FONT_FILE = "Amiri-Regular.ttf"


def has_arabic(text: str) -> bool:
    return bool(ARABIC.search(text or ""))


def shape_to_svg(text: str, out_path: str, font_path: str) -> dict:
    """Shape `text` and write it as an SVG in font units. Returns the ink box and the em size."""
    import pathops
    import uharfbuzz as hb
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont

    with open(font_path, "rb") as fh:
        data = fh.read()
    face = hb.Face(data)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()          # script and direction (RTL for Arabic) from the text
    hb.shape(font, buf, {"kern": True, "liga": True})

    tt = TTFont(font_path)
    glyphs = tt.getGlyphSet()
    order = tt.getGlyphOrder()
    upem = tt["head"].unitsPerEm

    # Every glyph into one outline; joined letters and marks overlap, so they are merged into
    # one clean shape (no overlaps, holes kept) that Blender can cut into the card.
    outline, x = pathops.Path(), 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        dx, dy = x + pos.x_offset, pos.y_offset
        # Font units are y-up; SVG is y-down.
        glyphs[order[info.codepoint]].draw(TransformPen(outline.getPen(glyphSet=glyphs), (1, 0, 0, -1, dx, -dy)))
        x += pos.x_advance
    outline.simplify(fix_winding=True)
    if outline.bounds == (0, 0, 0, 0):
        raise ValueError(f"nothing to draw for {text!r}")
    pen = SVGPathPen(None)
    outline.draw(pen)
    paths = [pen.getCommands()]
    x0, y0, x1, y1 = outline.bounds
    pad = upem * 0.01
    vb = (x0 - pad, y0 - pad, (x1 - x0) + 2 * pad, (y1 - y0) + 2 * pad)
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.1f} {vb[1]:.1f} {vb[2]:.1f} {vb[3]:.1f}">\n')
        for d in paths:
            fh.write(f'  <path d="{d}"/>\n')
        fh.write("</svg>\n")
    return {"svg": os.path.abspath(out_path), "width_em": vb[2] / upem, "height_em": vb[3] / upem}


# Arabic lettering is much taller for its width than the Latin it replaces (Amiri's tall letters and dots): a name
# set only by its width stood 0.13-0.16 m tall where an English name stands 0.09 m, and ran into the lines above and
# below it (owner, 2026-11-28). Its height is held to this share of the text size as well.
MAX_HEIGHT_EM = 0.85


def shaped_width(info: dict, size: float, scale: float, max_width: float = 0.0) -> float:
    """The width (m) to press shaped text in at: `scale` times its natural width at `size`, no wider than
    `max_width` (when set) and no taller than MAX_HEIGHT_EM of `size`."""
    width = info["width_em"] * size * scale
    if max_width and width > max_width:
        width = max_width
    ratio = (info.get("height_em") or 0.0) / info["width_em"] if info.get("width_em") else 0.0
    if ratio and width * ratio > size * MAX_HEIGHT_EM:
        width = size * MAX_HEIGHT_EM / ratio
    return width
