# finish.sh <dir> <out.mp4> [width] : frames + poster (0.5 s) + master.wav. env PR preset, CRF
cd "$(dirname "$0")";D=$1;O=$2;W=${3:-2160};export NODE_PATH=$(npm root -g);[ -s $D/poster.jpg ]||FR=poster OS=${OS:-2} NS=4 node render.js $D ${SC:-2} 1 0
C="scale=$W:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p"
ffmpeg -v error -y -framerate 30 -start_number 0 -i $D/%05d.jpg -loop 1 -framerate 30 -t 0.5 -i $D/poster.jpg -i master.wav -filter_complex "[0:v]$C[a];[1:v]$C[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 2:a -c:v libx264 -preset ${PR:-medium} -crf ${CRF:-18} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart $O&&ls -l $O
