#!/bin/bash
# bash stills.sh <scale> <columns> <sheet.jpg> t1 t2 ... : test stills on one sheet (scale .4 is enough)
cd "$(dirname "$0")"; S=$1;C=$2;O=$3;shift 3;export NODE_PATH=$(npm root -g);D=$(mktemp -d);A=("$@");n=${#A[@]};k=$(((n+2)/3))
for i in 0 1 2;do p=("${A[@]:$((i*k)):$k}");[ ${#p[@]} -gt 0 ]&&node shoot.js $D $S "${p[@]}" 2>&1|grep -E "ERR|WARN"&done;wait
f=();for t in "$@";do f+=("$D/f_$(printf '%5s' "$t"|tr ' ' 0).jpg");done;py/bin/python sheet.py $O $C "${f[@]}";rm -r $D
