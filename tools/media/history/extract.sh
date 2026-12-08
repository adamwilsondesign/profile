#!/bin/bash
# History temporary media: stills + seamless loops from NASA JSC "Earth from Space in 4K – Expedition 65 Edition"
# (jsc2022m000172, public domain). Usage: SRC=<4K source mp4> ./extract.sh   (writes public/media/history)
set -e; S=${SRC:?set SRC to the NASA source file}; O=$(cd "$(dirname "$0")/../../.." && pwd)/public/media/history; T=${TMPDIR:-/tmp}/history-extract; mkdir -p $O $T
still() { # name time
  ffmpeg -v error -y -ss $2 -i $S -frames:v 1 -q:v 3 $O/$1-large.jpg
  ffmpeg -v error -y -ss $2 -i $S -frames:v 1 -vf "scale=1068:-2" -q:v 3 $O/$1-medium.jpg
  ffmpeg -v error -y -ss $2 -i $S -frames:v 1 -vf "crop=${3:-618}:1012:${4:-(iw-ow)/2}:0" -q:v 3 $O/$1-small.jpg; }
clip() { # name start dur
  ffmpeg -v error -y -ss $2 -i $S -t $(echo "$3+1.1" | bc) -an -c:v libx264 -crf 12 -preset fast $T/$1-seg.mp4
  ffmpeg -v error -y -i $T/$1-seg.mp4 -filter_complex "[0:v]trim=1:$(echo "$3+1.1" | bc),setpts=PTS-STARTPTS[a];[0:v]trim=0:1.1,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=1:offset=$(echo "$3-1" | bc),format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/$1-loop.mp4
  ffmpeg -v error -y -i $T/$1-loop.mp4 -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/$1-large.mp4
  ffmpeg -v error -y -i $T/$1-loop.mp4 -vf "scale=1068:-2" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/$1-medium.mp4
  ffmpeg -v error -y -i $T/$1-loop.mp4 -vf "crop=${4:-618}:1012:${5:-(iw-ow)/2}:0" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart -an $O/$1-small.mp4
  for s in large medium small; do ffmpeg -v error -y -i $O/$1-$s.mp4 -frames:v 1 -q:v 3 $O/$1-$s.jpg; done; }
still landing 870 618 1100
still ch1 780 618 1000
clip ch2 1138 8
still ch3 1980 618 400
still ch4 2280 618 1100
clip ch5 598 9
still ch6 2700 618 700
clip ch7 189 8
