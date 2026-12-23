# bash "Temen Ambis vs Temen Nakal/cek.sh" <kolom> <keluaran.jpg> <detik...>  (dari folder tes) -> lembar cuplikan Lab_Gerak
K=$1; O=$2; shift 2; D="Temen Ambis vs Temen Nakal"; rm -rf "$D/_cuplik"; node cuplik.js "$D/Lab_Gerak.html" LabTemen "$@" | grep -v "_cuplik"
cd "$D/_cuplik" && sh ../../lembar.sh . "$K" && mv lembar.jpg "../$O"
