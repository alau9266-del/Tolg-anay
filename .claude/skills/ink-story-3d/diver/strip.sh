# strip.sh from to step cols width out : moving-film contact sheet
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);D=$(mktemp -d);T=($(python3 -c "
a,b,s=$1,$2,$3
i=0
while a+i*s<b:print('%.3f'%(a+i*s));i+=1"));n=${#T[@]};k=$(((n+2)/3));for i in 0 1 2;do timeout 115 node shoot.js $D ${7:-.3} "${T[@]:$((i*k)):$k}" 2>&1|grep -E "ERR|^>"|head -5&done;wait
A=();for t in "${T[@]}";do A+=(-label $t "$D/f_$(printf '%5s' $t|tr ' ' 0).jpg");done;montage "${A[@]}" -resize $5x -tile $4x -geometry +3+3 $6;rm -r $D
