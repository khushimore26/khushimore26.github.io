"""Build the favicon from the Devanagari monogram.

The mark is very wide (2.33:1), so on its own it reads as a thin dash at
16px. Wrapping it in a blue rounded tile — the same blue as the intro —
gives it the footprint of a normal app icon.
"""
import os
import re

PUB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public")

src = open(os.path.join(PUB, "logo-deva.svg"), encoding="utf-8").read()

m = re.search(r'viewBox="([\d.\-]+) ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)"', src)
x, y, w, h = (float(v) for v in m.groups())

SIZE = 100.0
PAD = 0.07
BG = "#68aef5"
FG = "#1b1c1e"
RADIUS = 22

avail = SIZE * (1 - 2 * PAD)
scale = min(avail / w, avail / h)
tx = (SIZE - w * scale) / 2 - x * scale
ty = (SIZE - h * scale) / 2 - y * scale

inner = src[src.index(">", src.index("<svg")) + 1: src.rindex("</svg>")].strip()

out = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(SIZE)} {int(SIZE)}" style="color:{FG}">
  <rect width="{int(SIZE)}" height="{int(SIZE)}" rx="{RADIUS}" fill="{BG}"/>
  <g transform="translate({tx:.3f} {ty:.3f}) scale({scale:.5f})">
    {inner}
  </g>
</svg>
'''

with open(os.path.join(PUB, "favicon.svg"), "w", encoding="utf-8", newline="\n") as f:
    f.write(out)

print("favicon.svg", len(out), "bytes; mark", round(w * scale, 1), "x", round(h * scale, 1))
