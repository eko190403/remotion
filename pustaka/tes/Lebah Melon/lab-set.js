/* LAB SET "LEBAH MELON": node lembar.js LabSet.html LabSetLebah _cek/set.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3 } = K, P = Math.PI, S = SetLebah.buat(K), T = S.T, N = {}, KARTU = [];
  ["wulan", "wulan_seragam", "wulan_hujan", "pak_harjo", "satpam", "tengkulak", "ibu_kantin", "buruh_a", "buruh_b", "buruh_c", "penjual_lebah"].forEach((n) => (N[n] = K.tk(n)));
  const lepas = () => Object.values(N).forEach((k) => (k.root.visible = false));
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const kartu = (n, w, p, l, mm, q, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }),
    a: (s, t) => { lepas(); S.atur(q); S.update(t); if (a) a(s, t); } }, ex || {}));
  kartu("S1 kebun muda + kotak pinggir (pagi)", "pagi", [-2, 2.6, 4.6], [0.5, 0.3, -4], 34, { daun: 0.45, kenikir: 0 }, (s, t) => diri(N.wulan, -1.2, 0.9, 0.3, t, "senang"));
  kartu("S2 kebun berbunga, kenikir, kotak tengah", "siang", [-3.5, 2.2, 1.6], [1.0, 0.3, -6], 30, { daun: 1, bunga: 1, kotak: "tengah", kaleng: true }, (s, t) => diri(N.wulan, -1.0, -3.15, 0.4, t, "senang"));
  kartu("S3 berbuah: sisi timur bengkok + pagar + kebun Harjo", "siang", [3.2, 3.4, 1.8], [8.5, 0.2, -6], 30, { daun: 1, buah: 1, bengkok: true, kotak: "tengah", kaleng: true }, (s, t) => diri(N.pak_harjo, 10.4, -3.15, -1.2, t, "licik"));
  kartu("S4 gubuk dalam: seragam, kaleng, meja, tumpukan", "senja", [-9.6, 1.55, -0.6], [-10.6, 1.0, -5.0], 30, { tumpuk: 1 }, (s, t) => diri(N.wulan, -10.0, -3.4, 0.2, t, "sedih"), { m: "hangat" });
  kartu("S5 gubuk luar + pikap + jalan masuk", "siang", [-4.6, 1.9, 6.2], [-9.6, 1.0, -2.4], 30, { daun: 1, buah: 1, bengkok: true, tumpuk: 1 }, (s, t) => diri(N.tengkulak, -7.2, -0.2, 0.6, t, "kalem"));
  kartu("S6 gerbang pabrik + pos satpam", "siang", [57.2, 1.5, 7.2], [61.5, 1.6, -1.5], 30, {}, (s, t) => { diri(N.wulan_seragam, 60.6, 0.6, P, t, "kalem"); diri(N.satpam, 65.0, -0.2, -P / 2, t, "kalem"); diri(N.buruh_a, 58.6, -3.6, 0.4, t, "kaget"); });
  kartu("S7 kantin pabrik", "siang", [54.8, 1.6, -3.0], [53.5, 1.1, -9.2], 32, {}, (s, t) => { diri(N.ibu_kantin, 53.5, -9.8, 0, t, "senang"); diri(N.buruh_b, 52.6, -7.2, P, t, "senang"); diri(N.buruh_c, 54.2, -6.6, P, t, "kalem"); });
  kartu("S8 lapak penjual lebah", "siang", [44.8, 1.5, 2.8], [46, 1.0, 6.6], 30, {}, (s, t) => { diri(N.penjual_lebah, 46, 7.1, P, t, "senang"); diri(N.wulan_seragam, 46.2, 5.5, 0, t, "kalem"); });
  kartu("S9 jalan kampung subuh + rumah", "subuh", [16, 1.5, 0.6], [24, 1.2, 8], 30, {}, (s, t) => diri(N.wulan, 20, 4.0, 1.2, t, "senang"), { m: "redup" });
  kartu("S10 dunia penjelas", "siang", [0, 0.9, 121.6], [0, 0.55, 120], 34, {}, (s, t) => { S.penjelas.jantan.userData.mekar(1); S.penjelas.betina.userData.mekar(1); S.penjelas.betina.userData.serbuk(0.6); }, { m: "penjelas" });
  kartu("S11 hujan di kebun, kotak tengah", "hujan", [-2, 1.6, -0.6], [1, 0.6, -6], 30, { daun: 1, bunga: 1, kotak: "tengah", basah: 1 }, (s, t) => diri(N.wulan_hujan, -0.2, -3.15, 0.2, t, "sedih"), { m: "hujan", hujan: 0.8 });
  kartu("S12 drone: kebun + gubuk + kebun Harjo + jalan", "siang", [2, 17, 12], [2, 0, -6], 30, { daun: 1, bunga: 0.5, buah: 1, bengkok: true, kotak: "tengah" });
  kartu("S14 dekat: sulur & tangkai muda", "siang", [0.4, 0.75, -1.4], [1.4, 0.2, -2.6], 34, { daun: 0.5 });
  kartu("S15 dekat: tanaman berbuah", "siang", [0.4, 0.95, -1.2], [1.6, 0.25, -2.6], 34, { daun: 1, bunga: 1, buah: 1 });
  kartu("S16 sedang: bedengan dari pinggir", "siang", [-6.8, 1.1, -3.2], [-2, 0.2, -3.6], 32, { daun: 1, buah: 1 });
  kartu("S13 musim 2: lahan luas", "siang", [-1, 12, 6], [0, 0, -10], 30, { daun: 1, bunga: 1, luas: true, kotak: "tengah" });
  K.mulai({ nama: "LabSetLebah", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, SUB: { kata: 2 }, kabut: [40, 200],
    GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.6, vig: 0.28 }, redup: { sat: 0.9, kon: 1.06, suhu: -0.06, exp: 0.7, vig: 0.3 }, hujan: { sat: 0.86, kon: 1.05, suhu: -0.05, exp: 0.7, vig: 0.34 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.6, vig: 0.22 } }, reset() {} });
  window.LabSetLebah.SHOT = KARTU; window.LabSetLebah.K = K;
})();
