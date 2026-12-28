# check.sh <film.mp4> [approved_preview.mp4] : size, length, black and frozen parts, jumps, loudness, and every frame against the approved preview
cd "$(dirname "$0")";T=$(mktemp -d);ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $1
(ffmpeg -nostats -hide_banner -i $1 -vf "scale=360:-2:flags=area,freezedetect=n=0.0003:d=0.2,blackdetect=d=0.03" -an -f null - 2>&1|grep -E 'freeze_|black_start|rror'>$T/a)&
(python3 jumps.py $1 >$T/b)&(ffmpeg -nostats -hide_banner -i $1 -vn -af ebur128=peak=true -f null - 2>&1|grep -E ' I:|Peak:'|tail -2 >$T/c)&
[ -n "$2" ]&&(python3 compare.py $1 $2 >$T/d)&
wait;cat $T/*;echo CHECKED
