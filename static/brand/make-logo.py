from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import math

font = instantiateVariableFont(TTFont("Fredoka.ttf"), {"wght": 600, "wdth": 100})
gs, cmap = font.getGlyphSet(), font.getBestCmap()
upm = font["head"].unitsPerEm

TEXT = "Scrabase"
SCALE = 120 / upm           # cap height ~ 120px-ish
TRACK = -10                 # tighter, chunky
# a playful bounce: (dy px, rotation deg) per letter
WOBBLE = [(-4, -6), (3, 4), (-2, -3), (4, 3), (-3, -4), (2, 3), (-4, -2), (3, 5)]

def letter_path(ch, x, base, dy, rot):
    g = gs[cmap[ord(ch)]]
    bp = BoundsPen(gs); g.draw(bp)
    xmin, ymin, xmax, ymax = bp.bounds
    cx, cy = (xmin + xmax) / 2, (ymin + ymax) / 2
    pen = SVGPathPen(gs)
    # font units (y up) -> svg (y down), rotate about the glyph centre
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    # matrix: translate(x,base+dy) * scale(S,-S) * rotate about centre
    S = SCALE
    # build: p' = T + S*flip*R*(p - ctr) + S*flip*ctr
    # flip = diag(1,-1)
    m = (S*c, -S*s*-1, S*-s, -S*c, 0, 0)  # placeholder, replaced below
    # explicit affine for R then flip then scale
    a11, a12, a21, a22 = c, -s, s, c
    f11, f12, f21, f22 = S*a11, S*a12, -S*a21, -S*a22
    tx = x + S*cx - (f11*cx + f12*cy)
    ty = base + dy - S*cy - (f21*cx + f22*cy)
    g.draw(TransformPen(pen, (f11, f21, f12, f22, tx, ty)))
    return pen.getCommands(), g.width * SCALE

x, base, paths = 0.0, 0.0, []
for ch, (dy, rot) in zip(TEXT, WOBBLE):
    d, w = letter_path(ch, x, base, dy, rot)
    paths.append(d)
    x += w + TRACK
width = x - TRACK

# Icon: a database whose layers are Scratch-style blocks (notch on top, bump below).
def block(y, h, w=96, x0=0):
    # rounded block with a puzzle notch on the top edge at 16-32, matching bump on the bottom
    r = 8
    return (f"M{x0+r},{y} H{x0+14} l4,5 h12 l4,-5 H{x0+w-r} a{r},{r} 0 0 1 {r},{r} "
            f"V{y+h-r} a{r},{r} 0 0 1 -{r},{r} H{x0+34} l-4,5 h-12 l-4,-5 H{x0+r} "
            f"a{r},{r} 0 0 1 -{r},-{r} V{y+r} a{r},{r} 0 0 1 {r},-{r} Z")

ICON_W = 96
icon_blocks = [block(0, 34), block(40, 34), block(80, 34)]

DARK, RED, LIGHT, HI = "#5c0f18", "#c0262f", "#e8545b", "#ffffff"

def wordmark(ox, oy, DARK=DARK, RED=RED, LIGHT=LIGHT, OUT=12, shine=True):
    out = [f'<g transform="translate({ox:.1f},{oy:.1f})">']
    out.append(f'<g fill="{DARK}" stroke="{DARK}" stroke-width="{OUT}" stroke-linejoin="round" stroke-linecap="round">'
               + "".join(f'<path d="{d}"/>' for d in paths) + "</g>")
    out.append(f'<g fill="{RED}" stroke="{LIGHT}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">'
               + "".join(f'<path d="{d}"/>' for d in paths) + "</g>")
    # soft highlight on the upper half of each letter
    if shine:
        out.append('<g fill="url(#shine)" clip-path="url(#letters)">'
                   + f'<rect x="-20" y="-160" width="{width+40:.0f}" height="200"/></g>')
    out.append("</g>")
    return "\n".join(out)

def icon(ox, oy, scale=1.0, simple=False, DARK=DARK):
    out = [f'<g transform="translate({ox},{oy}) scale({scale})">']
    out.append(f'<g fill="{DARK}" stroke="{DARK}" stroke-width="12" stroke-linejoin="round">'
               + "".join(f'<path d="{d}"/>' for d in icon_blocks) + "</g>")
    for i, d in enumerate(icon_blocks):
        fill = [RED, "#a81f28", "#8f1a22"][i]
        out.append(f'<path d="{d}" fill="{fill}" stroke="{LIGHT}" stroke-width="3" stroke-linejoin="round"/>')
        y = i * 40
        if simple:
            continue
        # a "row" stripe and two little value dots, like a record
        out.append(f'<rect x="12" y="{y+13}" width="46" height="8" rx="4" fill="#ffffff" opacity=".9"/>')
        out.append(f'<circle cx="72" cy="{y+17}" r="5" fill="#ffffff" opacity=".9"/>')
    out.append("</g>")
    return "\n".join(out)

defs = f'''<defs>
  <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".38"/>
    <stop offset=".55" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="letters">{"".join(f'<path d="{d}"/>' for d in paths)}</clipPath>
</defs>'''

pad = 24
H = 190
full_w = pad + ICON_W + 34 + width + pad
full = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {full_w:.0f} {H}" role="img" aria-label="Scrabase">
<title>Scrabase</title>
{defs}
{icon(pad, 30)}
{wordmark(pad + ICON_W + 34, 132)}
</svg>
'''
word = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -150 {width+40:.0f} 190" role="img" aria-label="Scrabase">
<title>Scrabase</title>
{defs}
{wordmark(0, 0)}
</svg>
'''
mark = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 120 138" role="img" aria-label="Scrabase">
<title>Scrabase</title>
{icon(0, 0)}
</svg>
'''
# White wordmark and logo for red backgrounds (the app's header bar).
WDARK, WFILL, WLIGHT = "#5c0f18", "#ffffff", "#ffd9dc"
full_white = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {full_w:.0f} {H}" role="img" aria-label="Scrabase">
<title>Scrabase</title>
{defs}
{icon(pad, 30)}
{wordmark(pad + ICON_W + 34, 132, DARK=WDARK, RED=WFILL, LIGHT=WLIGHT, shine=False)}
</svg>
'''
word_white = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -150 {width+40:.0f} 190" role="img" aria-label="Scrabase">
<title>Scrabase</title>
{wordmark(0, 0, DARK=WDARK, RED=WFILL, LIGHT=WLIGHT, shine=False)}
</svg>
'''
favicon = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 116 136">
{icon(0, 0, simple=True)}
</svg>
'''
open("scrabase-logo-white.svg", "w").write(full_white)
open("scrabase-wordmark-white.svg", "w").write(word_white)
open("favicon.svg", "w").write(favicon)
open("scrabase-logo.svg", "w").write(full)
open("scrabase-wordmark.svg", "w").write(word)
open("scrabase-mark.svg", "w").write(mark)
print("ok", round(full_w), "x", H)
