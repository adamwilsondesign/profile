"""Vectorise the user's supplied signature (brush lettering) into a single-colour SVG path (fill=currentColor).
Usage: python3 signature.py <input image> <out.svg>   — needs Pillow, numpy, potracer (pure-Python potrace port)."""
import sys, numpy as np, potrace
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
rgba = Image.open(src).convert('RGBA')
# The supplied file is black brush on a transparent ground: ink = opaque and dark. Flatten onto white first.
flat = Image.new('RGBA', rgba.size, (255, 255, 255, 255)); flat.alpha_composite(rgba)
im = flat.convert('L').filter(ImageFilter.GaussianBlur(0.8))
a = np.array(im)
ink = a < 128
ys, xs = np.where(ink); pad = 6
y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad, max(xs.min() - pad, 0), xs.max() + pad
ink = ink[y0:y1, x0:x1]
h, w = ink.shape
bmp = potrace.Bitmap(~ink)   # potracer traces the False cells as foreground
path = bmp.trace(turdsize=6, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.25)
f = lambda p: f'{p.x:.1f} {p.y:.1f}'
d = []
for curve in path:
    d.append(f'M{f(curve.start_point)}')
    for s in curve.segments:
        d.append(f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}' if not s.is_corner else f'L{f(s.c)} {f(s.end_point)}')
    d.append('Z')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="currentColor" fill-rule="evenodd"><path d="{"".join(d)}"/></svg>\n'
open(out, 'w').write(svg); print(w, h, len(svg))
