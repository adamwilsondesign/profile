#!/usr/bin/env python3
"""Summarise a scroll trace compactly: pinned ranges, transform/opacity change ranges, video playback ranges.
Usage: python3 analyze.py <section> <viewport>"""
import json, sys, os
sec, vp = sys.argv[1], sys.argv[2]
d = json.load(open(os.path.join(os.path.dirname(__file__), '../../docs/references', sec, 'data', vp + '.json')))
t = d.get('scrollTrace')
if not t: print('no trace', d.get('error')); sys.exit()
rows = t['rows']; top = t['sectionTop']
print(f"{sec} {vp}: section docTop={top} bottom={t['sectionBottom']} height={t['sectionBottom']-top} trace {t['from']}..{t['to']} step 40")
for k in [k for k in rows[0] if k != 'sy']:
    out = []
    # pinned: viewport top unchanged while scrolling
    run = None
    for i in range(1, len(rows)):
        a, b = rows[i-1].get(k), rows[i].get(k)
        if not a or not b: continue
        pinned = a['t'] == b['t'] and b['h'] > 0
        if pinned and run is None: run = [rows[i-1]['sy'], a['t']]
        if not pinned and run is not None: out.append(f"PINNED at vt={run[1]} sy {run[0]}..{rows[i-1]['sy']} (rel {run[0]-top}..{rows[i-1]['sy']-top}, {rows[i-1]['sy']-run[0]}px)"); run = None
    if run: out.append(f"PINNED at vt={run[1]} sy {run[0]}..end")
    for prop in ['tf', 'op', 'clip', 'sl', 'w', 'h', 'x']:
        vals = [(r['sy'], (r.get(k) or {}).get(prop)) for r in rows]
        ch = [(vals[i][0], vals[i-1][1], vals[i][1]) for i in range(1, len(vals)) if vals[i][1] != vals[i-1][1]]
        if ch and prop in ('w', 'h', 'x') and len(ch) > 40: continue
        if ch: out.append(f"{prop} changes {len(ch)}x sy {ch[0][0]}..{ch[-1][0]} (rel {ch[0][0]-top}..{ch[-1][0]-top}): {ch[0][1]} -> {ch[-1][2]}")
    if any('ct' in (r.get(k) or {}) for r in rows):
        play = [r['sy'] for r in rows if (r.get(k) or {}).get('paused') is False]
        if play: out.append(f"video playing sy {play[0]}..{play[-1]} (rel {play[0]-top}..{play[-1]-top}); vt at start {[(r.get(k) or {}).get('t') for r in rows if r['sy']==play[0]][0]}")
    print(' ', k, '|', ' ; '.join(out) or 'scrolls normally')
