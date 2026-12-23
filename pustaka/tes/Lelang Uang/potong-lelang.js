// POTONGAN v2 (maks 90 dtk): cabang cerita motor dilepas utuh. Waktu = detik vo-lelang-jeda.m4a (121,7 dtk), semua di tengah jeda hening.
// M(t) = waktu lama -> waktu baru · DI(t) = t jatuh di bagian yang dibuang. Dipakai adegan (browser) & pembuat audio (node).
(function (g) {
  const POTONG = [[6.6, 20.9], [92.21, 100.91], [108.58, 118.22]];
  const M = (t) => { let s = 0; for (const [a, b] of POTONG) s += t >= b ? b - a : t > a ? t - a : 0; return t - s; };
  const DI = (t) => POTONG.some(([a, b]) => t >= a && t < b);
  const X = { POTONG, M, DI, DUR: +(M(121.9) + 0.4).toFixed(2) };
  if (typeof module !== "undefined" && module.exports) module.exports = X; else g.POTONG_LELANG = X;
})(typeof window !== "undefined" ? window : globalThis);
