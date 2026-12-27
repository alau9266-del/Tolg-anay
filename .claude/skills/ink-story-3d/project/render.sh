#!/bin/bash
# full 1080x1920 render into fr/, three browsers. Existing frames are skipped: to redo a part, move its frames away and run again.
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);mkdir -p fr;for k in 0 1 2;do N=$k/3 node shoot.js fr 1 >out/r$k.log 2>&1&done;wait;grep -hE "ERR|DONE" out/r*.log;ls fr/*.jpg|wc -l
