#!/bin/bash
# bash preview.sh <from s> <to s> <out.mp4> : half-size moving preview with sound (needs master.wav)
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);D=$(mktemp -d);T=($(python3 -c "print(*['%.4f'%(i/30+.0005) for i in range(round($1*30),round($2*30))])"));n=${#T[@]};k=$(((n+2)/3))
for i in 0 1 2;do node shoot.js $D .5 "${T[@]:$((i*k)):$k}" 2>&1|grep -E "ERR"&done;wait
j=0;for t in "${T[@]}";do ln -s "$D/f_$(printf '%5s' $t|tr ' ' 0).jpg" $D/p$(printf %05d $j).jpg;j=$((j+1));done
ffmpeg -v error -y -framerate 30 -i $D/p%05d.jpg -ss $1 -i master.wav -t $(python3 -c "print($n/30)") -vf scale=540:-2 -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$3";rm -r $D;ls -la "$3"
