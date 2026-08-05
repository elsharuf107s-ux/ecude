#!/usr/bin/env python3
"""Generate the vector + texture assets for the Grounded Brick & Stone site.

Produces:
  assets/logo-primary.svg   lockup: arch mark + wordmark
  assets/logo-mark.svg      arch mark only
  assets/favicon-512.png    dark tile with the mark
  assets/texture-brick.png  600x600 seamless running bond
  assets/icons/*.svg        6 line icons, 2px stroke

No third-party deps: PNGs are written by hand with zlib.
"""
import math, os, struct, zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
INK = (0x1C, 0x19, 0x17)
PAPER = (0xFA, 0xF8, 0xF5)
BRICK = (0x8B, 0x3A, 0x2B)
MORTAR = (0x6B, 0x65, 0x60)

INK_H = "#1C1917"
PAPER_H = "#FAF8F5"
BRICK_H = "#8B3A2B"


# --------------------------------------------------------------------------
# arch geometry, shared by the SVG mark and the rasterised favicon
# --------------------------------------------------------------------------
CX, CY = 100.0, 116.0     # springing point of the arch, in a 200x200 box
R_OUT, R_IN = 84.0, 46.0  # extrados / intrados
LEG_BOTTOM = 172.0        # where the piers stop
SEGMENTS = 7              # voussoirs across the semicircle
GAP_DEG = 3.2             # mortar joint between voussoirs
LEG_GAP = 5.0             # joint between springer and pier


def voussoir_spans():
    """Angle spans (degrees, 180 at left springing -> 0 at right) per voussoir."""
    step = 180.0 / SEGMENTS
    spans = []
    for i in range(SEGMENTS):
        a0 = 180.0 - i * step
        a1 = a0 - step
        spans.append((a0 - GAP_DEG / 2, a1 + GAP_DEG / 2))
    return spans


def polar(a_deg, r):
    a = math.radians(a_deg)
    return CX + r * math.cos(a), CY - r * math.sin(a)


def voussoir_path(a0, a1):
    x0o, y0o = polar(a0, R_OUT)
    x1o, y1o = polar(a1, R_OUT)
    x1i, y1i = polar(a1, R_IN)
    x0i, y0i = polar(a0, R_IN)
    return (
        "M{:.2f} {:.2f} A{:.2f} {:.2f} 0 0 1 {:.2f} {:.2f} "
        "L{:.2f} {:.2f} A{:.2f} {:.2f} 0 0 0 {:.2f} {:.2f} Z"
    ).format(x0o, y0o, R_OUT, R_OUT, x1o, y1o, x1i, y1i, R_IN, R_IN, x0i, y0i)


def leg_rect(side):
    """Pier under the springing. side: -1 left, +1 right."""
    if side < 0:
        x = CX - R_OUT
    else:
        x = CX + R_IN
    return x, CY + LEG_GAP, R_OUT - R_IN, LEG_BOTTOM - (CY + LEG_GAP)


# Trowel: blade is a rounded-tip triangle pointing down-left, handle up-right.
# Drawn inside the arch opening so it never collides with a voussoir.
TROWEL_ROT = -18.0
TROWEL_PIVOT = (100.0, 120.0)


def _rot(p, deg=TROWEL_ROT, pivot=TROWEL_PIVOT):
    a = math.radians(deg)
    dx, dy = p[0] - pivot[0], p[1] - pivot[1]
    return (pivot[0] + dx * math.cos(a) - dy * math.sin(a),
            pivot[1] + dx * math.sin(a) + dy * math.cos(a))


def trowel_svg(fill=INK_H):
    blade = ("M84 104 L116 104 Q115 126 103 150 Q100 155 97 150 "
             "Q85 126 84 104 Z")
    return (
        '<g transform="rotate({:.1f} {:.0f} {:.0f})" fill="{}">'
        '<path d="{}"/>'
        '<rect x="94.5" y="97" width="11" height="8"/>'
        '<rect x="92.5" y="80" width="15" height="19" rx="6"/>'
        '</g>'
    ).format(TROWEL_ROT, TROWEL_PIVOT[0], TROWEL_PIVOT[1], fill, blade)


# polygon stand-ins for the same shapes, used by the favicon rasteriser
TROWEL_POLYS = [[_rot(p) for p in poly] for poly in (
    [(84, 104), (116, 104), (112, 124), (104, 143),
     (100, 154), (96, 143), (88, 124)],
    [(94.5, 97), (105.5, 97), (105.5, 105), (94.5, 105)],
    [(92.5, 82), (94.5, 80), (105.5, 80), (107.5, 82),
     (107.5, 97), (105.5, 99), (94.5, 99), (92.5, 97)],
)]


def mark_svg_body(ink=INK_H, brick=BRICK_H, with_trowel=True):
    parts = []
    spans = voussoir_spans()
    for i, (a0, a1) in enumerate(spans):
        fill = ink if i < 4 else brick
        parts.append('<path d="{}" fill="{}"/>'.format(voussoir_path(a0, a1), fill))
    lx, ly, lw, lh = leg_rect(-1)
    parts.append('<rect x="{:.2f}" y="{:.2f}" width="{:.2f}" height="{:.2f}" fill="{}"/>'
                 .format(lx, ly, lw, lh, ink))
    rx, ry, rw, rh = leg_rect(1)
    parts.append('<rect x="{:.2f}" y="{:.2f}" width="{:.2f}" height="{:.2f}" fill="{}"/>'
                 .format(rx, ry, rw, rh, brick))
    if with_trowel:
        parts.append(trowel_svg())
    return "\n  ".join(parts)


def write_logo_mark():
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" '
        'width="200" height="200" role="img" '
        'aria-label="Grounded Brick and Stone mark: a masonry arch and trowel">\n  '
        + mark_svg_body() + "\n</svg>\n"
    )
    write(os.path.join(ROOT, "logo-mark.svg"), svg)


def write_logo_primary():
    """Mark at left, two-line wordmark at right. 520x200 viewBox."""
    body = mark_svg_body()
    # textLength + lengthAdjust pins the wordmark to an exact width, so the
    # lockup keeps its proportions even where the preferred font is missing.
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 200" width="660" height="200" role="img" aria-label="Grounded Brick &amp; Stone">
  <g>
  {body}
  </g>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
    <text x="228" y="108" font-size="58" font-weight="700" fill="{ink}" textLength="404" lengthAdjust="spacingAndGlyphs">GROUNDED</text>
    <text x="230" y="152" font-size="28" font-weight="600" fill="{brick}" textLength="398" lengthAdjust="spacingAndGlyphs">BRICK &amp; STONE</text>
  </g>
</svg>
""".format(body=body, ink=INK_H, brick=BRICK_H)
    write(os.path.join(ROOT, "logo-primary.svg"), svg)


# --------------------------------------------------------------------------
# PNG writing
# --------------------------------------------------------------------------
def write_png(path, width, height, rows_rgba):
    raw = bytearray()
    for row in rows_rgba:
        raw.append(0)
        raw.extend(row)
    comp = zlib.compress(bytes(raw), 9)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr)
           + chunk(b"IDAT", comp) + chunk(b"IEND", b""))
    with open(path, "wb") as fh:
        fh.write(png)
    print("wrote", os.path.relpath(path, ROOT), width, "x", height)


def write_texture_brick(size=600):
    """Seamless running bond. 100x40 module, 6 per course, 15 courses."""
    bw, bh, joint = 100, 40, 7
    face = (0xE4, 0xD8, 0xC6)
    face_alt = (0xDC, 0xCE, 0xBA)
    joint_c = (0xB4, 0xA6, 0x92)
    rows = []
    for y in range(size):
        course = y // bh
        yin = y % bh
        offset = (course % 2) * (bw // 2)
        row = bytearray()
        for x in range(size):
            if yin < joint:
                px = joint_c
            else:
                xin = (x + offset) % bw
                if xin < joint:
                    px = joint_c
                else:
                    # deterministic per-brick tonal variation, no randomness
                    idx = (course * 7 + ((x + offset) // bw) * 3) % 5
                    px = face if idx % 2 == 0 else face_alt
                    shade = ((x * 31 + y * 17) % 11) - 5
                    px = tuple(max(0, min(255, c + shade)) for c in px)
            row.extend((px[0], px[1], px[2], 255))
        rows.append(row)
    write_png(os.path.join(ROOT, "texture-brick.png"), size, size, rows)


def _point_in_poly(px, py, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > py) != (yj > py):
            xint = (xj - xi) * (py - yi) / (yj - yi) + xi
            if px < xint:
                inside = not inside
        j = i
    return inside


def write_favicon(size=512):
    """Dark rounded tile with the arch mark, supersampled 3x."""
    ss = 3
    corner = 0.215 * size
    scale = size / 200.0
    pad = 0.0

    spans = voussoir_spans()
    lx, ly, lw, lh = leg_rect(-1)
    rx, ry, rw, rh = leg_rect(1)

    def sample(ux, uy):
        """Return colour at unit-space point, or None for tile background."""
        # legs
        if lx <= ux <= lx + lw and ly <= uy <= ly + lh:
            return PAPER
        if rx <= ux <= rx + rw and ry <= uy <= ry + rh:
            return BRICK
        # voussoirs
        dx, dy = ux - CX, CY - uy
        r = math.hypot(dx, dy)
        if R_IN <= r <= R_OUT and dy >= 0:
            a = math.degrees(math.atan2(dy, dx))
            for i, (a0, a1) in enumerate(spans):
                if a1 <= a <= a0:
                    return PAPER if i < 4 else BRICK
            return None
        return None

    rows = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            acc = [0, 0, 0, 0]
            hits = 0
            for sy in range(ss):
                for sx in range(ss):
                    fx = x + (sx + 0.5) / ss
                    fy = y + (sy + 0.5) / ss
                    # rounded-square mask
                    cxr = min(max(fx, corner), size - corner)
                    cyr = min(max(fy, corner), size - corner)
                    if math.hypot(fx - cxr, fy - cyr) > corner:
                        continue
                    hits += 1
                    ux, uy = (fx - pad) / scale, (fy - pad) / scale
                    col = sample(ux, uy)
                    if col is None:
                        if any(_point_in_poly(ux, uy, p) for p in TROWEL_POLYS):
                            col = PAPER
                        else:
                            col = INK
                    acc[0] += col[0]; acc[1] += col[1]; acc[2] += col[2]; acc[3] += 255
            total = ss * ss
            if hits == 0:
                row.extend((0, 0, 0, 0))
            else:
                a = int(round(255.0 * hits / total))
                row.extend((int(acc[0] / hits), int(acc[1] / hits),
                            int(acc[2] / hits), a))
        rows.append(row)
    write_png(os.path.join(ROOT, "favicon-512.png"), size, size, rows)


# --------------------------------------------------------------------------
# line icons
# --------------------------------------------------------------------------
ICON_HEAD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" '
             'width="32" height="32" fill="none" stroke="#6B6560" '
             'stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" '
             'aria-hidden="true" focusable="false">')

ICONS = {
    "trowel": '<path d="M6 26 L20 12"/><path d="M20 12 L26 6"/>'
              '<path d="M4 18 L14 28 L23 19 L13 9 Z"/>',
    "level": '<rect x="2" y="11" width="28" height="10"/>'
             '<rect x="13" y="13" width="6" height="6"/>'
             '<path d="M7 21 L7 17 M25 21 L25 17"/>',
    "chimney": '<path d="M2 30 L2 20 L16 10 L30 20 L30 30"/>'
               '<rect x="19" y="4" width="7" height="11"/>'
               '<path d="M17 4 L28 4"/>',
    "stone": '<path d="M2 6 L14 6 L17 15 L2 15 Z"/>'
             '<path d="M17 6 L30 6 L30 15 L17 15"/>'
             '<path d="M2 17 L11 17 L11 26 L2 26 Z"/>'
             '<path d="M13 17 L30 17 L27 26 L13 26 Z"/>',
    "brick": '<path d="M2 7 L30 7 M2 16 L30 16 M2 25 L30 25"/>'
             '<path d="M11 7 L11 16 M21 7 L21 16 M6 16 L6 25 M16 16 L16 25 '
             'M26 16 L26 25 M11 25 L11 30 M21 25 L21 30 M11 2 L11 7 M21 2 L21 7"/>',
    "arch": '<path d="M5 30 L5 16 A11 11 0 0 1 27 16 L27 30"/>'
            '<path d="M5 16 L11 16 M21 16 L27 16"/>'
            '<path d="M16 5 L16 11"/>',
}


def write_icons():
    d = os.path.join(ROOT, "icons")
    os.makedirs(d, exist_ok=True)
    for name, body in ICONS.items():
        write(os.path.join(d, name + ".svg"), ICON_HEAD + body + "</svg>\n")


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as fh:
        fh.write(text)
    print("wrote", os.path.relpath(path, ROOT))


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        ROOT = os.path.abspath(sys.argv[1])
    os.makedirs(ROOT, exist_ok=True)
    write_logo_mark()
    write_logo_primary()
    write_icons()
    write_texture_brick()
    write_favicon()
