/* LAB "NOL KILL": node lembar.js Lab.html LabNol _cuplik/aset.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.3, ambang: 1.3, ao: 0, ghost: 0 } }), { v3, scene } = K, P = Math.PI, S = SetArena.buat(K), H = {}; Object.keys(HeroNol.DEF).forEach((n) => (H[n] = HeroNol.buat(K, n)));
  const KL = [0, 1].map(() => HeroNol.buat(K, "ucup")), SEMUA = Object.values(H).concat(KL), BAR = {}; Object.keys(H).forEach((n) => { BAR[n] = AsetArena.barDarah({ ucup: "UCUP", jaka: "JAKA", dion: "KAPTEN" }[n] || n.toUpperCase(), ["ucup", "jaka", "rizal", "tegar", "galih"].includes(n) ? "biru" : "merah"); scene.add(BAR[n]); });
  const tb = AsetArena.tebas(); scene.add(tb);
  const KARTU = [], kartu = (n, w, p, l, mm, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { SEMUA.forEach((k) => { k.root.visible = false; k.senjata(false); }); Object.values(BAR).forEach((b) => (b.visible = false)); tb.visible = false; S.semakLain.forEach((q) => (q.visible = n[0] === 'A')); a(s, t); } }, ex || {}));
  const arahL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  // pose siaga per senjata
  const siaga = (k, x, z, a, t, e, bar) => { const n = k.kunci; GA.diri(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(GA.E[e] || e || "kalem"); const tel = (s, p, nn, j, pl) => GA.tel(k, s, p, nn, j, pl, 1); const A = (s, o, ar, dp, g) => HeroNol.pegangAlat(k, s, o, arahL(k, ...ar), arahL(k, ...dp), g);
    if (n === "ucup") { tel("R", [-0.3, 0.66, 0.16], [0.3, 0, 1], [0.2, 0.9, 0.4], [-0.8, 0.3, 0]); A("R", k.alat, [0.1, 1, 0.06], [0, 0, 1], 0.1); }
    else if (n === "jaka") { tel("R", [-0.14, 0.72, 0.22], [1, 0, 0.2], [0, 0.4, 1], [-0.7, 0.3, 0]); tel("L", [0.1, 0.74, 0.34], [-0.8, 0.5, 0], [-0.2, 0.3, 1], [0.7, 0.3, 0]); k.root.updateMatrixWorld(true); const o = k.alat, R = k.posisi("tanganR"), d = arahL(k, 0.45, 0.16, 1).normalize(); o.visible = true; o.position.copy(R).addScaledVector(d, 0.07).add(v3(0, 0.05, 0)); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(d, v3(0, 0, 0), v3(0, 1, 0))); k.tangan("R", "santai", "genggam", 1); k.tangan("L", "santai", "genggam", 0.7); }
    else if (n === "rizal") { tel("L", [0.2, 0.68, 0.34], [0, 0, 1], [0, 1, 0.1], [0.8, 0.3, 0]); A("L", k.alat, [0, 1, 0], [0.1, 0, 1], 0); k.alat.position.add(arahL(k, 0, 0.02, 0.07)); }
    else if (k.alat2) { tel("R", [-0.28, 0.72, 0.26], [0.2, 0, 1], [0.2, 0.9, 0.5], [-0.8, 0.3, 0]); tel("L", [0.28, 0.62, 0.24], [-0.2, 0, 1], [-0.2, 0.9, 0.5], [0.8, 0.3, 0]); A("R", k.alat, [-0.75, 1, 0.3], [0, 0, 1]); A("L", k.alat2, [0.75, 1, 0.3], [0, 0, 1]); }
    else { tel("R", [-0.3, 0.66, 0.18], [0.3, 0, 1], [0.2, 0.9, 0.4], [-0.8, 0.3, 0]); A("R", k.alat, [n === "togar" ? -0.5 : -0.06, 1, 0.1], [0, 0, 1], n === "togar" ? 0.05 : 0); }
    k.kibar(t, 0.35); if (bar != null) { const b = BAR[n]; b.visible = true; b.userData.set(bar); b.position.copy(k.posisi("kepala")).add(v3(0, n === "tegar" ? 1.0 : n === "ucup" ? 1.12 : 0.76, 0)); } };
  kartu("A1 arena lebar", "siang", [10, 8, 19], [14, 0.5, -4], 24, (s, t) => S.atur({ t }));
  kartu("A2 markas merah", "siang", [20, 3.2, 13], [26, 2.4, -1], 32, (s, t) => { S.atur({ t }); siaga(H.ucup, 23.6, 4.4, -0.3, t); });
  kartu("A3 markas retak", "siang", [23, 2.6, 10], [26, 2.4, -1], 34, (s, t) => S.atur({ t, markasM: { retak: 1 } }));
  kartu("A4 markas meledak", "siang", [20, 3.2, 14], [26, 2.4, -1], 30, (s, t) => S.atur({ t, markasM: { retak: 1, ledak: 0.1 + s / 12 } }));
  kartu("A5 menara utuh", "siang", [9.6, 1.5, 9.5], [12.5, 2.1, -1.1], 34, (s, t) => { S.atur({ t }); siaga(H.ucup, 11, 1.4, 0.2, t); });
  kartu("A6 menara retak", "siang", [10, 1.5, 7.5], [12.5, 2.1, -1.1], 34, (s, t) => S.atur({ t, menara: () => ({ rusak: 1 }) }));
  kartu("A7 menara roboh", "siang", [9.6, 2.2, 10], [12.5, 1.6, -1.1], 32, (s, t) => S.atur({ t, menara: () => ({ rusak: 1, roboh: s / 3 }) }));
  kartu("A8 semak ngumpet", "siang", [20.2, 1.15, 9.2], [20.5, 0.75, 4.2], 42, (s, t) => { S.atur({ t }); siaga(H.ucup, 20.5, 4.2, 0, t); });
  kartu("A9 peta 3D", "siang", [0, 5.2, 63.6], [0, 0, 60], 30, (s, t) => { S.atur({ t, peta: true }); S.peta.userData.titik([[-1.2, 0.2, "merah"], [-1.05, 0.02, "merah"], [-1.3, -0.1, "merah"], [-1.0, 0.3, "merah"], [-1.15, -0.25, "merah"], [-1.5, 0.15, "biru"], [1.6, 0.35, "emas"]], t); });
  kartu("A10 markas biru", "siang", [-19, 3, 12], [-26, 2.3, -1], 32, (s, t) => S.atur({ t }));
  kartu("H1 EVOSS", "siang", [-9, 1.3, 10], [-9, 0.85, 1.4], 46, (s, t) => { S.atur({ t }); ["galih", "jaka", "ucup", "rizal", "tegar"].forEach((n, i) => siaga(H[n], -10.1 + i * 0.55, i % 2 ? 1.0 : 1.9, 0, t, "kalem")); });
  kartu("H2 RRKuy", "siang", [9, 1.3, 10], [9, 0.85, 1.4], 46, (s, t) => { S.atur({ t }); ["bagas", "nia", "dion", "togar", "sinta"].forEach((n, i) => siaga(H[n], 7.9 + i * 0.55, i % 2 ? 1.0 : 1.9, 0, t, "jahil")); });
  const satu = (n, e, w) => kartu("H " + n, "siang", [w === "merah" ? 9.6 : -8.4, 1.15, 6.4], [w === "merah" ? 9 : -9, 0.92, 2], 46, (s, t) => { S.atur({ t }); siaga(H[n], w === "merah" ? 9 : -9, 2, 0.1, t, e, n === "ucup" ? 0.9 : 0.6); });
  satu("ucup", "lega"); kartu("H ucup belakang", "siang", [-8.6, 1.4, -1.8], [-9, 0.9, 2], 46, (s, t) => { S.atur({ t }); siaga(H.ucup, -9, 2, 0.1, t); }); satu("jaka", "serius"); satu("rizal", "serius"); satu("tegar", "kalem"); satu("galih", "jahil"); satu("dion", "jahil", "merah"); satu("togar", "serius", "merah"); satu("nia", "kalem", "merah"); satu("sinta", "kalem", "merah"); satu("bagas", "serius", "merah");
  kartu("E1 kembaran", "siang", [22.4, 1.6, 12], [22.6, 1.1, 3], 36, (s, t) => { S.atur({ t }); [KL[0], H.ucup, KL[1]].forEach((k, i) => siaga(k, 21.6 + i, i === 1 ? 3.4 : 2.8, 0, t, "girang")); });
  kartu("E2 recall", "siang", [8, 1.9, 8], [8.4, 0.8, 1], 40, (s, t) => { S.atur({ t }); ["dion", "togar", "nia"].forEach((n, i) => { const x = 7.3 + i * 1.15; siaga(H[n], x, 1, 0, t, "cemas"); const r = S.recall[i]; r.visible = true; r.position.set(x, 0.03, 1); r.userData.set(i === 0 ? { pecah: 0.1 + s / 3.5 } : { k: 0.3 + s / 4, t }); }); const p = S.peluru[0]; p.userData.antar(v3(4, 1, 4), v3(7.3, 0.8, 1.2), 0.2 + s / 4); });
  K.mulai({ nama: "LabNol", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, kabut: [40, 190], SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.1, kon: 1.06, suhu: 0.03, exp: 0.58, vig: 0.1 } }, reset() {} });
  window.LabNol.SHOT = KARTU; window.LabNol.K = K;
})();
