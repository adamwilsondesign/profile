#!/bin/bash
# Stage 21 — dedicated small-screen (square) cut of the Information loop. Frames come from scene.py with the portrait camera:
#   python scene.py -- out=<dir> w=900 h=900 spp=10 rx=0.95 ry=1.25 lens=140 camz=3.4 lookz=0.72 frames=1,35-65,99-129,163-192
#   FRAMES=<dir> ./assemble-small.sh   (writes public/media/information/objects-square.{mp4,jpg})
set -e; F=${FRAMES:?set FRAMES}; D=${TMPDIR:-/tmp}/info-assemble-sq; O=$(cd "$(dirname "$0")/../../.." && pwd)/public/media/information
mkdir -p $D/seq $O; find $D/seq -name 's_*.png' -delete
for f in $(seq 1 192); do k=$(( (f-1)/64 )); r=$(( (f-1)%64 )); if [ $r -lt 34 ]; then src=$((64*k+1)); else src=$f; fi
  ln -s $F/f_$(printf %04d $src).png $D/seq/s_$(printf %04d $f).png; done
ffmpeg -v error -y -f lavfi -i color=c=white:s=900x900:r=24 -framerate 24 -i $D/seq/s_%04d.png -filter_complex "[0][1]overlay=shortest=1,format=yuv420p" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/objects-square.mp4
ffmpeg -v error -y -i $O/objects-square.mp4 -frames:v 1 -q:v 2 $O/objects-square.jpg
ls -la $O/objects-square.*
