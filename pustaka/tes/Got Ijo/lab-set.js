/* LAB SET "GOT IJO": node lembar.js LabSet.html LabSetIjo _cek/set.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, S = SetIjo.buat(K), T = S.T, N = {};
  ["bimo", "bimo_kuli", "pak_darmo", "pengepul", "smp_a", "smp_c"].forEach((n) => (N[n] = K.tk(n)));
  const L = Lele.buat(scene, { n: 160 }), KARTU = [];
  const lepas = () => Object.values(N).forEach((k) => (k.root.visible = false));
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const kartu = (n, w, p, l, mm, q, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }),
    a: (s, t) => { lepas(); S.atur(q); S.update(t); const sel = []; S.kolam.forEach((k) => { if (!k.visible) return; const b = k.userData.batas, y = k.position.y + k.userData.mukaAir(); sel.push({ mode: "tenang", n: 12, pusat: v3(k.position.x, y, k.position.z), r: 0.5, y, batas: [b[0] + k.position.x, b[1] + k.position.x, b[2] + k.position.z, b[3] + k.position.z] }); }); L.atur(q.lele === false ? [] : sel); L.update(t); a && a(s, t); } });
  kartu("S1 garasi bata + motor (pagi, dari jalan)", "pagi", [3.2, 1.7, 7.0], [4.2, 1.2, -3.5], 30, { tahap: "garasi" }, (s, t) => diri(N.bimo, 3.6, -1.6, 0.4, t, "senang"));
  kartu("S2 bongkar: puing + godam, motor di teras", "siang", [6.8, 1.8, 3.4], [5.0, 0.6, -3.6], 30, { tahap: "bongkar" }, (s, t) => diri(N.bimo, 4.2, -2.2, 0.6, t, "kalem"));
  kartu("S3 4 kolam + kolam azolla (lebar)", "siang", [2.4, 3.2, 5.2], [5.6, 0.5, -2.4], 30, { tahap: "kolam4", azolla: 1 }, (s, t) => diri(N.bimo, 4.0, 0.4, 0.3, t, "senang"));
  kartu("S4 kemarau: azolla merah, tanpa peneduh", "siang", [5.5, 1.9, 2.4], [5.5, 0.4, -0.9], 34, { tahap: "kolam4", azolla: 0.9, merah: 0.75, kemarau: 0.7 }, (s, t) => diri(N.bimo, 7.2, -0.4, -1.2, t, "sedih"));
  kartu("S5 peneduh spanduk terbentang, azolla hijau lagi", "siang", [8.6, 1.7, 3.6], [5.5, 1.1, -0.9], 32, { tahap: "kolam4", azolla: 1, peneduh: 1 }, (s, t) => diri(N.bimo, 7.0, 0.3, -0.8, t, "senang"));
  kartu("S6 drone: 8 kolam", "siang", [7.6, 9.0, 6.5], [7.8, 0, -2.6], 30, { tahap: "kolam8", azolla: 1, peneduh: 1 });
  kartu("S7 garasi baru: atap lebar + motor + kolam azolla", "senja", [3.0, 1.8, 5.2], [5.2, 1.2, -0.8], 30, { tahap: "baru", azolla: 1 }, (s, t) => diri(N.bimo, 6.6, 0.9, -0.3, t, "senang"));
  kartu("S8 toko pelet Pak Darmo (dari halaman Bimo)", "siang", [1.0, 1.6, 0.2], [-2.0, 1.4, 8.0], 30, { tahap: "kolam4" }, (s, t) => diri(N.pak_darmo, -2.0, 6.8, P, t, "licik"));
  kartu("S9 Pak Darmo menertawakan di depan kolam", "siang", [3.0, 1.5, 3.4], [4.6, 1.0, -0.4], 32, { tahap: "kolam4", azolla: 1 }, (s, t) => { diri(N.pak_darmo, 3.3, 1.2, 0.9, t, "licik"); diri(N.bimo, 5.2, 0.5, -0.9, t, "kalem"); });
  kartu("S10 pasar: Bimo kuli angkut", "senja", [-58.5, 1.6, 4.5], [-60, 1.0, -2], 32, {}, (s, t) => diri(N.bimo_kuli, -59.5, 0.5, 0.2, t, "sedih"));
  kartu("S11 depan sekolah: lapak crispy + pelajar", "siang", [80.6, 1.5, 8.6], [80, 1.0, 3.2], 32, { lapak: 18 }, (s, t) => { diri(N.bimo, 80, 2.7, 0, t, "senang"); diri(N.smp_a, 79.4, 4.3, P - 0.3, t, "senang"); diri(N.smp_c, 80.7, 4.4, P + 0.4, t, "senang"); });
  kartu("S12 dunia penjelas", "siang", [-1.2, 1.3, 122.7], [-1.2, 1.25, 120], 32, {}, (s, t) => { S.penjelas.azolla.set({ zoom: 1, nitrogen: 1, protein: 1 }, t); S.penjelas.lipat.set({ hari: 6 }); });
  kartu("S13 drone kampung (rumah Bimo + jalan + toko)", "pagi", [2, 16, 20], [2, 0, 0], 32, { tahap: "kolam4" });
  K.mulai({ nama: "LabSetIjo", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabSetIjo.SHOT = KARTU; window.LabSetIjo.K = K;
})();
