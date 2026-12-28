#!/bin/bash
# pics.sh scale n... : stills in 4 parallel browsers, then contact sheet out/s.jpg
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g) NS=${NS:-1}; sc=$1; shift; printf '%s\n' "$@" | xargs -P4 -n $(( ($#+3)/4 )) node pic.cjs st $sc | grep -v DONE
A=(); for n in "$@"; do r=$(printf ../refB/r%02d.jpg $n); [ -f $r ] && A+=("$r[540x960!]"); A+=("st/$(printf %02d $n).jpg[540x960!]"); done; montage "${A[@]}" -tile ${COL:-4}x -geometry +3+3 -quality 88 out/s.jpg
