/* LAB SET "MANGGA MUDA": node lembar.js LabSet.html LabSetMangga _cek/set.jpg 1 99 1 300 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, S = SetMangga.buat(K), N = {};
  ["sekar", "sekar_kasir", "pak_bandi", "ibu_hamil_a", "ibu_hamil_b", "tengkulak_kota_a", "tengkulak_kota_b"].forEach((n) => (N[n] = K.tk(n)));
  const KARTU = [];
  const kartu = (n, w, p, l, mm, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m: w === "malam" ? "malam" : "cerah", sisip: true, lebar: true, luncur: false, isi: w === "malam" ? 0.3 : w === "mendung" ? 0.8 : 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { a && a(s, t); } });
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const LS = (fn) => (s, t) => { Object.values(N).forEach((k) => (k.root.visible = false)); S.lapakAsinan.visible = false; S.lapak.visible = true; S.atur({}); fn(s, t); };
  kartu("S1 drone: kebun 40 pohon", "siang", [-30, 15, 12], [6, 0, -9], 44, LS(() => S.atur({ jarang: 0 })));
  kartu("S2 hook: Sekar di lubang, Pak Bandi ketawa", "siang", [1.2, 1.5, 11.2], [2.2, 1.1, 5.2], 40, LS((s, t) => { diri(N.sekar, 3.0, 5.6, 0.5, t, "kalem"); diri(N.pak_bandi, 1.0, 6.6, 0.9, t, "senang"); }));
  kartu("S3 lubang + keranjang (dekat)", "siang", [4.6, 1.8, 7.6], [3.0, 0.2, 4.5], 36, LS(() => {}));
  kartu("S4 lorong kebun (eye-level)", "siang", [2.6, 1.5, 3.4], [-4, 1.6, -9], 38, LS((s, t) => { S.atur({ jarang: 1, bungkus: 0.6 }); diri(N.sekar, 0.8, 1.6, -0.4, t, "kalem"); }));
  kartu("S5 senja: kebun dibungkus", "senja", [6, 1.6, 8], [0, 2.2, -3], 38, LS(() => S.atur({ jarang: 1, besar: 1, bungkus: 1 })));
  kartu("S6 mendung: lalat & berulat", "mendung", [-3, 1.7, 6.5], [0, 2.0, -2], 38, LS(() => S.atur({ jarang: 1, besar: 0.6, bungkus: 0.5, ulat: 0.5 })));
  kartu("S7 lapak pinggir jalan", "siang", [-5.6, 1.5, 14.2], [-7, 1.0, 9.6], 36, LS((s, t) => { diri(N.sekar, -7, 8.7, 0, t, "senang"); diri(N.ibu_hamil_b, -6.0, 10.6, P - 0.5, t, "kalem"); }));
  kartu("S8 lapak asinan + antre", "siang", [-6.0, 1.5, 15.0], [-8.6, 1.0, 9.8], 36, LS((s, t) => { S.lapak.visible = false; S.lapakAsinan.visible = true; diri(N.sekar, -9.2, 8.7, 0, t, "senang"); diri(N.ibu_hamil_a, -9.0, 10.5, P, t, "senang"); diri(N.ibu_hamil_b, -8.4, 11.3, P - 0.2, t, "kalem"); }));
  kartu("S9 tengkulak kota + pikap", "siang", [0.5, 1.6, 17.5], [3.5, 1.1, 12.0], 36, LS((s, t) => { diri(N.tengkulak_kota_a, 2.6, 11.0, -0.6, t, "senang"); diri(N.tengkulak_kota_b, 3.6, 10.6, -0.9, t, "senang"); diri(N.sekar, 1.4, 10.0, 0.7, t, "senang"); }));
  kartu("S10 rumah Sekar", "pagi", [27, 1.7, 9], [33, 1.6, -2], 38, LS(() => {}));
  kartu("S11 kebun Pak Bandi", "siang", [-30, 1.6, 6], [-36, 1.8, -2], 38, LS((s, t) => { S.aturBandi({ jarang: 1, besar: 0.4 }); diri(N.pak_bandi, -32.5, 1.6, 0.4, t, "kalem"); }));
  kartu("S12 kasir minimarket (malam)", "malam", [300.6, 1.55, 2.8], [300, 1.25, -1.2], 38, LS((s, t) => { diri(N.sekar_kasir, 300, -1.1, 0, t, "kalem"); }));
  kartu("S13 kasir: lebar", "malam", [296.8, 2.0, 3.4], [300.6, 1.1, -1.0], 40, LS((s, t) => { diri(N.sekar_kasir, 300, -1.1, 0, t, "kalem"); diri(N.ibu_hamil_b, 300.2, 0.5, P, t, "kalem"); }));
  kartu("S14 dunia penjelas", "siang", [0, 2.7, 124], [0, 0.5, 120], 40, LS(() => S.penjelas.set({ n: 10, alir: 1 })));
  K.mulai({ nama: "LabSetMangga", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabSetMangga.SHOT = KARTU; window.LabSetMangga.R = K.R; window.LabSetMangga.K = K;
})();
