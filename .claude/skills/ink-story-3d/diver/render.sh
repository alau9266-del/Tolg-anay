#!/bin/bash
# bash render.sh <framedir> <scale> : all frames, resumable. .5 = 540x960 preview, 1.5 = 1080x1920 final (drawn larger, scaled down)
# final: about 2 s a frame with four browsers on 4 cores, so about an hour for 60 s. Only when the user says so.
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);mkdir -p "$1" out
for k in 0 1 2 3;do (for a in 1 2 3 4;do N=$k/4 node shoot.js "$1" "$2" >out/r$k.log 2>&1;grep -q "^DONE" out/r$k.log&&break;sleep 3;done)&done;wait
grep -h ERR out/r?.log|head -5;ls "$1"/*.jpg|wc -l
