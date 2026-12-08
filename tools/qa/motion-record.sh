#!/usr/bin/env bash
# Stage 17 interaction recordings: same plans before and after the motion fixes.
# Usage: tools/qa/motion-record.sh <before|after>   → docs/qa/recordings/motion-<label>-*.mp4
set -e; L=${1:-after}; cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g)
at() { echo "[\"eval\", \"(() => { const e = document.querySelector('$1'); scrollTo(0, e.getBoundingClientRect().top + scrollY + ($2)); })()\"]"; }
node record.js motion-$L-history-rapid 1440x900 "[$(at .history__stage -100), [\"wait\", 800], [\"click\", \"#history-pill-0\"], [\"wait\", 900], [\"click\", \".history__chev[data-dir='1']\"], [\"wait\", 180], [\"click\", \".history__chev[data-dir='1']\"], [\"wait\", 180], [\"click\", \".history__chev[data-dir='1']\"], [\"wait\", 180], [\"click\", \".history__chev[data-dir='1']\"], [\"wait\", 1600]]"
node record.js motion-$L-leadership-swipe-during-step 1440x900 "[$(at .lead__gallery -40), [\"wait\", 600], [\"click\", \".lead__paddle[data-dir='1']\"], [\"wait\", 120], [\"move\", \".lead__track\"], [\"hwheel\", -80, 3, 30], [\"wait\", 1400]]"
node record.js motion-$L-sidequests-swipe-during-jump 1440x900 "[$(at .sq__gallery -150), [\"wait\", 1200], [\"click\", \".sq__dot:nth-child(4)\"], [\"wait\", 200], [\"move\", \".sq__gallery\"], [\"hwheel\", -120, 6, 30], [\"wait\", 1600]]"
node record.js motion-$L-book-scroll 1440x900 "[$(at '#my-book' -300), [\"wait\", 1500], [40, 24, 140], [\"wait\", 600], [-40, 24, 140]]"
node record.js motion-$L-book-scroll-390 390x844 "[$(at '#my-book' -300), [\"wait\", 1500], [25, 24, 140], [\"wait\", 600], [-25, 24, 140]]"
