/**
 * P3 · Tidewater — fictional ocean-data platform. A live, custom canvas animation (not a video):
 * streamlines advected through a smooth, time-varying flow field over temperature-anomaly contours.
 * Exposes play/pause/progress so the shared playback rules (offscreen suspension, manual pause) apply.
 */
export interface AnimationHandle { play(): void; pause(): void; readonly paused: boolean; readonly progress: number; readonly duration: number; seek(t: number): void; destroy(): void }

const LOOP = 12; // seconds — field phase is periodic, so the animation loops seamlessly

export function createTidewater(canvas: HTMLCanvasElement, opts: { reduced?: boolean } = {}): AnimationHandle {
  const ctx = canvas.getContext('2d')!;
  let w = 0, h = 0, dpr = 1, t = 0, last = 0, raf = 0, paused = true;
  // deterministic pseudo-random so every load looks the same
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  type P = { x: number; y: number; age: number; life: number };
  let parts: P[] = [];
  const field = (x: number, y: number, tt: number) => {
    const ph = (tt / LOOP) * Math.PI * 2;
    const a = Math.sin(x * 2.1 + Math.sin(y * 1.7 + ph) * 1.2) + Math.cos(y * 2.6 - ph) * .8 + Math.sin((x + y) * 1.3 + ph * 2) * .4;
    return a * Math.PI * .55 + .35;
  };
  const resize = () => {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, r.width); h = Math.max(1, r.height); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    seed = 7; parts = Array.from({ length: Math.round((w * h) / 520) }, () => ({ x: rnd() * w, y: rnd() * h, age: rnd() * 120, life: 80 + rnd() * 100 }));
    background(); 
  };
  let bg: HTMLCanvasElement | null = null;
  const background = () => {
    bg = document.createElement('canvas'); bg.width = canvas.width; bg.height = canvas.height; const g = bg.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, bg.width, bg.height); grd.addColorStop(0, '#04202b'); grd.addColorStop(1, '#021017'); g.fillStyle = grd; g.fillRect(0, 0, bg.width, bg.height);
    // temperature-anomaly contour bands
    g.lineWidth = 1 * dpr;
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = `rgba(${k > 9 ? '255,140,90' : '90,200,210'},${0.10 + (k % 3) * 0.03})`; g.beginPath();
      for (let x = 0; x <= bg.width; x += 6 * dpr) { const nx = x / bg.width; const y = (0.08 + k * 0.068 + Math.sin(nx * 5.2 + k * .7) * .03 + Math.sin(nx * 13 + k) * .008) * bg.height; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  };
  const step = (dt: number) => {
    t = (t + dt) % LOOP;
    ctx.save(); ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.075; ctx.drawImage(bg!, 0, 0, w, h); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.5;
    for (const p of parts) {
      const a = field(p.x / w * 3, p.y / h * 3, t); const sp = 1.15 * (60 * dt);
      const nx = p.x + Math.cos(a) * sp, ny = p.y + Math.sin(a) * sp;
      const warm = p.y / h > .62 ? 1 : 0; const al = Math.sin((p.age / p.life) * Math.PI) * .8;
      ctx.strokeStyle = warm ? `rgba(255,150,100,${al})` : `rgba(120,230,235,${al})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
      p.x = nx; p.y = ny; p.age++;
      if (p.age > p.life || nx < 0 || nx > w || ny < 0 || ny > h) { p.x = rnd() * w; p.y = rnd() * h; p.age = 0; }
    }
    ctx.restore();
  };
  const frame = (now: number) => { const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; step(dt); raf = paused ? 0 : requestAnimationFrame(frame); };
  const ro = new ResizeObserver(() => { resize(); for (let i = 0; i < 90; i++) step(1 / 60); }); ro.observe(canvas);
  resize(); for (let i = 0; i < 90; i++) step(1 / 60); // pre-roll so the poster state is already rich
  return {
    play() { if (!paused || opts.reduced) return; paused = false; last = 0; raf = requestAnimationFrame(frame); },
    pause() { paused = true; cancelAnimationFrame(raf); raf = 0; },
    get paused() { return paused; }, get progress() { return t / LOOP; }, duration: LOOP,
    seek(s: number) { const target = ((s % LOOP) + LOOP) % LOOP; resize(); t = 0; for (let x = 0; x < target * 60 + 90; x++) step(1 / 60); },
    destroy() { this.pause(); ro.disconnect(); },
  };
}
