#!/bin/bash
# Build 192-frame sequence (holds reuse their first frame), composite on white, encode three sizes + posters.
# Usage: FRAMES=<dir with f_NNNN.png from scene.py> ./assemble.sh  (writes public/media/information)
set -e; F=${FRAMES:?set FRAMES}; D=${TMPDIR:-/tmp}/info-assemble; O=$(cd "$(dirname "$0")/../../.." && pwd)/public/media/information; mkdir -p $D/seq; mkdir -p $D/seq $O; rm -f $D/seq/*
for f in $(seq 1 192); do k=$(( (f-1)/64 )); r=$(( (f-1)%64 )); if [ $r -lt 34 ]; then src=$((64*k+1)); else src=$f; fi
  ln -s $F/f_$(printf %04d $src).png $D/seq/s_$(printf %04d $f).png; done
ffmpeg -v error -y -f lavfi -i color=c=white:s=1440x600:r=24 -framerate 24 -i $D/seq/s_%04d.png -filter_complex "[0][1]overlay=shortest=1,format=yuv420p" -c:v libx264 -crf 12 -preset slow $D/master.mp4
ffmpeg -v error -y -i $D/master.mp4 -vf "scale=1440:606,setsar=1" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/objects-large.mp4
ffmpeg -v error -y -i $D/master.mp4 -vf "scale=1066:448,setsar=1" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/objects-medium.mp4
ffmpeg -v error -y -i $D/master.mp4 -vf "crop=1330:600,scale=632:286,setsar=1" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/objects-small.mp4
for s in large medium small; do ffmpeg -v error -y -i $O/objects-$s.mp4 -frames:v 1 -q:v 2 $O/objects-$s.jpg; done
ls -la $O
