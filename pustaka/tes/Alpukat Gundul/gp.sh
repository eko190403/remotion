# gp.sh <html> <Anim> <awalan> <n> <lebar> rentang... : potret beberapa rentang shot paralel
h=$1;a=$2;p=$3;n=$4;l=$5;shift 5
for r in "$@"; do (timeout 115 node lembar.js $h $a _cuplik/$p${r%%-*}.jpg ${r%%-*} ${r##*-} $n $l 2>&1 | head -6) & done; wait
