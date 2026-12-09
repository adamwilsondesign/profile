"""Ghost (bleed-through) photographs for the paper background (D-039).

  python3 tools/media/paper/ghosts.py   -> public/media/paper/ghost-{1..6}.jpg

Each is a soft greyscale print of an image already on the site (ASSET-MANIFEST: LEAD-01…04, HIST-MEDIA-01),
softened as if seen through the sheet. It is composited with mix-blend-mode: multiply (white = no ink), the strength
is set in CSS (opacity), and the layer is mirrored in CSS, as a reverse-side page would be.
"""
from PIL import Image, ImageFilter, ImageOps
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3] / 'public/media'
SRC = ['leadership/p1-large.jpg', 'history/ch3-large.jpg', 'leadership/p2-large.jpg',
       'leadership/p3-large.jpg', 'history/ch1-large.jpg', 'leadership/p4-large.jpg']
for i, s in enumerate(SRC, 1):
    im = ImageOps.fit(Image.open(ROOT / s).convert('L'), (640, 480), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1).filter(ImageFilter.GaussianBlur(1.4))
    out = ROOT / f'paper/ghost-{i}.jpg'; im.save(out, quality=68, optimize=True, progressive=True)
    print(out.name, out.stat().st_size // 1024, 'KB')
