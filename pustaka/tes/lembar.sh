# lembar.sh <folder _cuplik> <kolom> -> lembar.jpg (urut menurut detik)
cd "$1"; files=$(ls t*.png | sort -t t -k2 -n); args=""; n=0; for f in $files; do args="$args -i $f"; n=$((n+1)); done
ffmpeg -y -loglevel error $args -filter_complex "concat=n=$n:v=1:a=0,tile=${2}x$(( (n+$2-1)/$2 )),scale=2000:-1" -frames:v 1 lembar.jpg && echo "lembar $n"
