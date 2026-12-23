# bash "Hukum Jalan Raya/cek-adegan.sh" <kolom> <keluaran.jpg> <detik...>  (dari folder tes) -> lembar cuplikan adegan final
K=$1; O=$2; shift 2; D="Hukum Jalan Raya"; rm -rf "$D/_cuplik"; node cuplik.js "$D/Hukum_Jalan_Raya.html" HukumJalanRaya "$@" | grep -v "_cuplik"
cd "$D/_cuplik" && sh ../../lembar.sh . "$K" && mv lembar.jpg "../$O"
