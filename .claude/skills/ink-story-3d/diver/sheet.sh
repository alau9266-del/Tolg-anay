# sheet.sh out.jpg cols width t1 t2 ... : stills on one sheet (env S = scale, .6 is enough)
cd "$(dirname "$0")";export NODE_PATH=$(npm root -g);O=$1;C=$2;WW=$3;shift 3;D=$(mktemp -d);T=("$@");for k in 0 1 2;do L=();for((i=k;i<${#T[@]};i+=3));do L+=("${T[$i]}");done;[ ${#L[@]} -gt 0 ]&&timeout 115 node shoot.js $D ${S:-.35} "${L[@]}" 2>&1|grep -E "ERR|^>"|head -5&done;wait
A=();for t in "${T[@]}";do A+=(-label $t "$D/f_$(printf '%5s' $t|tr ' ' 0).jpg");done;montage "${A[@]}" -resize ${WW}x -tile ${C}x -geometry +3+3 $O;rm -r $D
