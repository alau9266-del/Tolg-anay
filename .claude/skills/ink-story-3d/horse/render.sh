# render.sh <dir> <scale> <workers> [frames] : whole film, resumable, frames already there are kept. env OS=2 -> 2160x3840, NS light samples, Q jpg quality
# Run it in the background; if it is stopped, run the same line again. Ends with ALLDONE or MISSING.
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);D=$1;SC=$2;P=$3;N=${4:-$(python3 -c "import json;print(round(json.load(open('src/film.json'))['end']*30))")};mkdir -p $D;date +%T
left(){ m=0;for c in $(seq 0 $(((N-1)/12)));do for i in $(seq $((c*12)) $((c*12+11)));do [ $i -lt $N ]&&[ ! -s $D/$(printf %05d $i).jpg ]&&{ rmdir $D/lk_$c 2>/dev/null;m=1;break;};done;done; }
work(){ sleep $(($1*4));f=0;while [ $f -lt 4 ];do o=$(node render.js $D $SC $1 $N 2>&1|tail -3);case "$o" in *NONE*)break;;*MORE*);;*)f=$((f+1));echo "FAIL $1 $(date +%T) ${o:0:200}";sleep 5;;esac;done; }
for pass in 1 2 3 4;do left;[ $m = 0 ]&&break;for k in $(seq $P);do work $k & done;wait;done
left;date +%T;ls $D/[0-9]*.jpg|wc -l;[ $m = 0 ]&&echo ALLDONE||echo MISSING
