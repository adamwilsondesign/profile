"""Composite the transparent Cycles frames (shadow catcher) on white and encode the site's WebP frame sets.
Usage: python3 assemble.py <frames dir with f_NNNN.png> [quality]   → public/media/book/{large,small}/fNNN.webp
large: 1400×875 (master, used for ≥735 px; the medium frame crops the sides by cover-fit)
small: centre crop to 1.353:1, 682×504 (2× the 341×252 phone frame)"""
import sys, os, glob
from PIL import Image
src = sys.argv[1]; q = int(sys.argv[2]) if len(sys.argv) > 2 else 80
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'public', 'media', 'book')
out = {k: os.path.join(root, k) for k in ('large', 'small')}
for d in out.values(): os.makedirs(d, exist_ok=True)
files = sorted(glob.glob(os.path.join(src, 'f_*.png')))
total = {'large': 0, 'small': 0}
for f in files:
    i = int(os.path.basename(f)[2:6])
    im = Image.open(f).convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3])
    W, H = bg.size
    large = bg if (W, H) == (1400, 875) else bg.resize((1400, 875), Image.LANCZOS)
    cw = round(H * 682 / 504); x0 = (W - cw) // 2
    small = bg.crop((x0, 0, x0 + cw, H)).resize((682, 504), Image.LANCZOS)
    for k, img in (('large', large), ('small', small)):
        p = os.path.join(out[k], f'f{i:03d}.webp'); img.save(p, 'WEBP', quality=q, method=6); total[k] += os.path.getsize(p)
print(len(files), 'frames;', {k: f'{v / 1024 / 1024:.2f} MiB' for k, v in total.items()})
