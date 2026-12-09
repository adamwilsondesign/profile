"""Procedural, seamless paper textures (own work, D-039).

  python3 tools/media/paper/make.py            -> public/media/paper/{paper-light,paper-charcoal}.webp

Every component is built from FFT-filtered noise on a periodic grid, so the tile repeats without seams. Spatial
frequencies below ~1/96 px are removed so there are no blotches, stains or gradients: only grain and tooth.
Colour and grain amplitude were matched to the user's two reference swatches (light: RGB ≈ 228/227/225, σ ≈ 7.6 incl.
ghost text; charcoal: ≈ 46/46/46, σ ≈ 8).
"""
import numpy as np
from PIL import Image
from pathlib import Path

N = 1024                      # tile size in px; shown at 512 CSS px (2× density)
OUT = Path(__file__).resolve().parents[3] / 'public/media/paper'
rng = np.random.default_rng(39)

fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
R = np.sqrt(fx * fx + fy * fy)


def band(lo_px, hi_px, slope=1.0):
    """Periodic noise containing only periods between lo_px and hi_px, 1/f^slope inside the band; unit σ."""
    w = rng.standard_normal((N, N))
    f = np.where((R >= 1 / hi_px) & (R <= 1 / lo_px), 1 / np.maximum(R, 1e-6) ** slope, 0)
    n = np.real(np.fft.ifft2(np.fft.fft2(w) * f))
    return n / n.std()


def shade(h, strength):
    """Emboss a height field with a raking light from the upper left (periodic gradients)."""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    s = -(gx * 0.7 + gy * 0.7)
    return s / s.std() * strength


def fibres(count, length, width_px, amp, light):
    """Short, faint, wrapped fibres (tileable)."""
    img = np.zeros((N, N))
    for _ in range(count):
        x, y = rng.uniform(0, N, 2); a = rng.uniform(0, np.pi); L = rng.uniform(*length)
        bend = rng.uniform(-0.6, 0.6)
        for t in np.linspace(0, 1, int(L * 2)):
            ang = a + bend * (t - .5)
            px = int(x + np.cos(ang) * L * (t - .5)) % N; py = int(y + np.sin(ang) * L * (t - .5)) % N
            for d in range(width_px):
                img[(py + d) % N, px] += amp * (1 if light else -1)
    return img


def save(name, lum, tint, q=82):   # low-amplitude grain needs a high quality, or WebP flattens it into blocks
    rgb = np.clip(np.stack([lum + t for t in tint], -1), 0, 255).astype(np.uint8)
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgb).save(OUT / f'{name}.webp', quality=q, method=6)
    print(name, rgb.reshape(-1, 3).mean(0).round(1), rgb.reshape(-1, 3).std(0).round(1), (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


# ── Light pulp paper: fine cold-press tooth + grain + sparse fibres. No low-frequency variation.
tooth = shade(band(2.5, 28, 0.6), 4.6)            # raking-light tooth, as in the reference
grain = band(1.2, 6, 0.0) * 1.6                    # fine pulp grain
mottle = band(24, 96, 0.8) * 0.9                   # very slight cloud, kept below 1 level
fl = fibres(260, (6, 22), 1, 3.0, light=False) * (rng.random((N, N)) > .3)
light = 240.0 + tooth + grain + mottle + fl      # D-040: +8 levels lighter (user: 'a little too dark')
save('paper-light', light, (0.4, -0.2, -1.6))      # warm neutral ≈ #f0efec

# ── Charcoal construction paper: fine felt, short fibres, a few soft specks, no bleed-through.
# D-040 (user: 'too light, too textured, texture too large'): darker base, about half the amplitude, features about
# a third of the size.
felt = band(2, 22, 0.8) * 1.3
fine = band(1.2, 3, 0.0) * 1.5
tooth_d = shade(band(1.5, 6, 0.3), 0.8)
fib = fibres(700, (4, 14), 1, 1.3, light=True) + fibres(500, (3, 12), 1, 1.2, light=False)
specks = np.zeros((N, N)); idx = rng.integers(0, N, (int(N * N / 60000), 2)); specks[idx[:, 0], idx[:, 1]] = 18
dark = 29.0 + felt + fine + tooth_d + fib + specks
save('paper-charcoal', dark, (0, 0, 0.5), q=95)         # ≈ #1d1d1e
