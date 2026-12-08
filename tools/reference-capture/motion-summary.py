"""Summarise a motion-inventory JSON (see motion-inventory.js) into per-section motion facts.
Usage: python3 motion-summary.py <inventory.json> [--json out.json]
Prints: scroll-triggered reveals (grouped by section/element/property with duration, delay, easing, trigger point),
staggers, animate-out on reverse scroll, scroll-linked (inline-style) elements, CSS/WAAPI animations, media starts,
and hover/press micro-interactions."""
import json, sys, collections, re

d = json.load(open(sys.argv[1]))
ms = lambda s: round(float(re.sub('[^0-9.]', '', s) or 0) * (1000 if s.strip().endswith('s') and not s.strip().endswith('ms') else 1))

def group(events, keyf):
    g = collections.OrderedDict()
    for e in events: g.setdefault(keyf(e), []).append(e)
    return g

out = {'url': d['url'], 'viewport': d['viewport'], 'docH': d['docH']}
scroll = [e for e in d['tr'] if e['phase'] in ('down', 'up')]
# reveals: transitions fired by scrolling (not by hover); one row per section+element+prop+phase
rows = []
for (sec, el, prop, ph), ev in group(scroll, lambda e: (e['sec'], e['el'], e['prop'], e['phase'])).items():
    durs = sorted({ms(e['dur']) for e in ev}); delays = sorted({ms(e['delay']) for e in ev}); eases = sorted({e['ease'] for e in ev})
    rows.append({'sec': sec, 'el': el, 'prop': prop, 'phase': ph, 'count': len(ev), 'durMs': durs, 'delayMs': delays[:8], 'ease': eases,
                 'triggerTop': round(sum(e['at']['top'] for e in ev) / len(ev), 2), 'firstY': ev[0]['y']})
out['scrollTransitions'] = rows
out['classChanges'] = [{k: c[k] for k in ('phase', 'y', 'el', 'sec', 'add', 'rem')} | {'atTop': c['at']['top']} for c in d['cls']][:400]
out['scrollLinked'] = [s for s in d['styleWrites'] if s['distinctScroll50px'] >= 4][:60]
out['cssAnimations'] = [{k: a[k] for k in ('phase', 'el', 'sec', 'name', 'dur', 'delay', 'ease', 'iter', 'timeline')} for a in d['an']][:200]
out['waapi'] = d['waapi'][:200]
out['media'] = [{k: m[k] for k in ('phase', 'y', 'el', 'sec', 'loop')} | {'atTop': m['at']['top']} for m in d['media']][:100]
out['micro'] = [{'k': m['k'], 'text': m['text'], 'cursor': m['cursor'],
                 'hover': sorted({f"{t['prop']} {ms(t['dur'])}ms {t['ease']}" for t in m['hover']}),
                 'press': sorted({f"{t['prop']} {ms(t['dur'])}ms {t['ease']}" for t in m['press']})} for m in d['micro']]
out['declaredTop'] = sorted(d['declared'].items(), key=lambda kv: -kv[1])[:40]

if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
P = print
P(f"# {d['url']} @ {d['viewport']}  docH {d['docH']}")
P(f"events: transitions {len(d['tr'])}, css animations {len(d['an'])}, waapi {len(d['waapi'])}, class changes {len(d['cls'])}, scroll-linked elements {len(out['scrollLinked'])}, media plays {len(d['media'])}")
P('\n## Scroll-fired transitions (sec | el | prop | phase | n | dur | delay | ease | trigger top/vh)')
for r in rows: P(f"{r['sec'][:40]:40} | {r['el'][:52]:52} | {r['prop'][:18]:18} | {r['phase']:4} | {r['count']:3} | {r['durMs']} | {r['delayMs']} | {','.join(r['ease'])[:60]} | {r['triggerTop']}")
P('\n## Class changes'); [P(f"{c['phase']:4} y{c['y']:6} {c['sec'][:34]:34} {c['el'][:50]:50} +{c['add']} -{c['rem']} @{c['atTop']}") for c in out['classChanges'][:160]]
P('\n## Scroll-linked (inline style rewritten across scroll)'); [P(f"{s['writes']:5} writes / {s['distinctScroll50px']:3} pos  {s['k'][:90]}  e.g. {s['samples'][len(s['samples'])//2] if s['samples'] else ''}") for s in out['scrollLinked']]
P('\n## CSS animations'); [P(f"{a['phase']:5} {a['sec'][:30]:30} {a['el'][:44]:44} {a['name']} {a['dur']} {a['delay']} {a['ease']} x{a['iter']} {a['timeline']}") for a in out['cssAnimations'][:80]]
P('\n## WAAPI'); [P(f"{w['phase']:5} {w['sec'][:30]:30} {w['el'][:44]:44} {w['props']} {w['dur']} +{w['delay']} {w['ease']} x{w['iter']}") for w in out['waapi'][:80]]
P('\n## Media starts'); [P(f"{m['phase']:5} y{m['y']:6} {m['sec'][:34]:34} {m['el'][:44]:44} loop={m['loop']} @{m['atTop']}") for m in out['media'][:60]]
P('\n## Micro-interactions (hover / press)'); [P(f"{m['k'][:46]:46} {m['text'][:24]:24} {m['cursor']:8} H:{m['hover']} P:{m['press']}") for m in out['micro']]
P('\n## Declared transitions (top)'); [P(f"{n:4}  {k[:150]}") for k, n in out['declaredTop'][:30]]
