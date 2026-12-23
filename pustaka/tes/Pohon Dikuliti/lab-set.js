/* LAB SET "POHON DIKULITI": node lembar.js LabSet.html LabSetPohon LEMBAR_ASET_SET.jpg 1 99 1 300 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, S = SetPohon.buat(K), N = {};
  ["galih", "galih_parkir", "togar_juragan", "pak_harso", "bu_yayuk", "nia", "tegar"].forEach((n) => (N[n] = K.tk(n)));
  const KARTU = [];
  const kartu = (n, w, p, l, mm, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m: w === "malam" ? "malam" : "cerah", sisip: true, lebar: true, luncur: false, isi: w === "malam" ? 0.3 : w === "mendung" ? 0.8 : 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { a && a(s, t); } });
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const LS = (fn) => (s, t) => { Object.values(N).forEach((k) => (k.root.visible = false)); S.lapakKering.visible = false; S.lapak.visible = true; S.jemuran.visible = S.jemuranKering.visible = false; S.atur({}); S.lampuGubuk(0); S.lampuPasar(0); fn(s, t); };
  const mati = (q, qm) => (i) => (S.MATI.includes(i) ? qm : q);
  kartu("S1 drone: kebun 30 pohon kelengkeng + gubuk", "siang", [-4, 21, 13], [-3, 0, -7], 40, LS(() => S.atur({})));
  kartu("S2 hook: Galih ngerat, Pak Harso ngusir", "siang", [1.6, 1.45, 3.8], [0.0, 1.0, -0.1], 38, LS((s, t) => { S.atur({ kerat: 0.7, lebar: 0.012 }); diri(N.galih, 0.3, -0.5, -0.54, t, "datar"); diri(N.pak_harso, -1.4, 1.2, 2.36, t, "marah"); }));
  kartu("S3 Togar ketawa di jalan + pikap", "siang", [5.0, 1.5, 13.0], [6.6, 1.1, 7.6], 38, LS((s, t) => diri(N.togar_juragan, 6.4, 7.0, -0.4, t, "senang")));
  kartu("S4 kebun: 4 pohon mati, sisanya hijau", "siang", [-3, 2.2, 9], [-7, 1.8, -3], 38, LS(() => S.atur(mati({ kerat: 1 }, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }))));
  kartu("S5 kebun berbunga serempak", "pagi", [6, 1.6, 8], [0, 2.4, -3], 38, LS(() => S.atur(mati({ kerat: 1, bunga: 1 }, { kerat: 1, lebar: 0.05, mati: 1 }))));
  kartu("S6 kebun berbuah (panen)", "siang", [3.5, 1.6, 7.0], [0, 2.0, -2], 38, LS((s, t) => { S.atur(mati({ kerat: 1, buah: 1 }, { kerat: 1, lebar: 0.05, mati: 1 })); diri(N.galih, 1.4, 1.8, 0.3, t, "senang"); }));
  kartu("S7 gubuk kebun (siang)", "siang", [-22.6, 1.6, 6.4], [-26, 1.0, 0.6], 38, LS((s, t) => { diri(N.galih, -25.6, 1.3, 0.3, t, "sedih"); N.galih.root.position.y = 0.51; }));
  kartu("S8 gubuk malam (lampu)", "malam", [-22.6, 1.6, 6.4], [-26, 1.0, 0.6], 38, LS((s, t) => { S.lampuGubuk(1); diri(N.galih, -25.6, 1.3, 0.3, t, "sedih"); N.galih.root.position.y = 0.51; }));
  kartu("S9 tumpukan buangan belakang gubuk", "senja", [-25.3, 1.1, -0.9], [-26.4, 0.15, -2.4], 38, LS(() => {}));
  kartu("S10 jemuran kelengkeng kering", "siang", [-20.0, 1.8, 7.6], [-22.4, 0.2, 4.2], 38, LS((s, t) => { S.jemuranKering.visible = true; diri(N.galih, -21.2, 3.0, -0.6, t, "senang"); }));
  kartu("S11 lapak pasar (segar)", "siang", [-39.2, 1.5, 3.6], [-42, 1.0, 0.6], 36, LS((s, t) => { diri(N.galih, -42, -0.1, 0, t, "senang"); diri(N.nia, -41.3, 1.8, P - 0.4, t, "kalem"); }));
  kartu("S12 lapak kering + antre", "siang", [-38.6, 1.6, 4.6], [-42, 1.0, 1.0], 36, LS((s, t) => { S.lapak.visible = false; S.lapakKering.visible = true; diri(N.galih, -42, -0.1, 0, t, "senang"); diri(N.bu_yayuk, -42.2, 1.8, P, t, "senang"); diri(N.tegar, -41.6, 2.6, P - 0.2, t, "kalem"); diri(N.togar_juragan, -41.0, 3.4, P - 0.4, t, "kaget"); }));
  kartu("S13 parkir pasar malam", "malam", [-32.8, 1.6, 8.6], [-36, 1.0, 3.8], 38, LS((s, t) => { S.lampuPasar(1); diri(N.galih_parkir, -35.6, 4.8, 0.4, t, "sedih"); }));
  kartu("S14 rumah Pak Harso + pohon belakang", "pagi", [13.2, 2.6, 3.6], [12.2, 3.4, 20], 24, LS((s, t) => diri(N.pak_harso, 13.4, 15.4, P + 0.3, t, "kalem")));
  kartu("S15 dunia penjelas", "siang", [0, 1.3, 124.2], [0, 1.1, 120], 40, LS((s, t) => S.penjelas.set({ potong: 1, alir: t, numpuk: 1, bunga: 1 })));
  K.mulai({ nama: "LabSetPohon", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabSetPohon.SHOT = KARTU; window.LabSetPohon.R = K.R; window.LabSetPohon.K = K;
})();
