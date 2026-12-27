#!/bin/bash
# bash encode.sh <framedir> <out.mp4> <width> : frames + master.wav, then technical checks. Send only after it has finished
cd "$(dirname "$0")";W=$3;[ "$W" = 1080 ]&&Q="-crf 16 -maxrate 20M -bufsize 30M"||Q="-crf 21 -maxrate 4M -bufsize 6M"
ffmpeg -v error -y -framerate 30 -i "$1"/%05d.jpg -i master.wav -af alimiter=limit=0.84:level=0,loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -vf scale=$W:-2:in_range=pc:out_range=tv:out_color_matrix=bt709 -c:v libx264 -preset slow -profile:v high $Q -g 30 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -shortest -movflags +faststart "$2"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,nb_read_packets,duration -of csv=p=0 "$2"
ffmpeg -hide_banner -nostats -i "$2" -vf scale=270:-2,freezedetect=n=0.0005:d=0.15,blackdetect=d=0.1 -af ebur128=peak=true -f null - 2>&1|grep -E "freeze_start|black_start|^ +(I|Peak):"
