#!/bin/bash
# Render cek 720p30 di awan, dipecah per 20 dtk; bagian yang sudah jadi dilewati kalau dijalankan ulang. Lalu digabung + audio utuh.
cd "$(dirname "$0")/.."; F="Sabut Kelapa"; D=117.5; export NODE_OPTIONS="--require $PWD/awan-gl.js" PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=${PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH:-/usr/bin/google-chrome}
for i in 0 1 2 3 4 5; do o="bagian_$i.mp4"; [ -f "$F/$o" ] && continue; a=$((i*20)); d=20; [ $i = 5 ] && d=17.5; node rekam-cek.js "$F/Sabut_Kelapa.html" SabutKelapa "$F/vo/vo_final.mp3" $d --dari $a --p 2 --keluar "_$o" && mv "$F/_$o" "$F/$o"; done
cd "$F"; for i in 0 1 2 3 4 5; do echo "file 'bagian_$i.mp4'"; done > _daftar.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i _daftar.txt -i "${AUDIO:-vo/vo_final.mp3}" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -t $D -movflags +faststart sabut_kelapa_cek.mp4 && echo RAMPUNG
