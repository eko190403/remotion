/* LAB GERAK "AIR HUJAN": node lembar.js LabGerak.html LabGerakHujan _cek/gerak.jpg 1 99 2 300
   Tiap kartu 3 dtk, aksi dimulai di detik 0 kartu (u = s). Kamera dekat agar tangan terlihat. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PH = PropHujan, S = SetHujan.buat(K), GH = GerakHujan.buat(K), N = {};
  ["nala", "nala_almamater", "bu_darsih", "mang_ujo", "bu_yayuk", "wati"].forEach((n) => (N[n] = K.tk(n)));
  const nl = N.nala, dr = N.bu_darsih;
  const BENDA = {}, bd = (n, o) => { o.name = n; BENDA[n] = o; scene.add(o); return o; }, KARTU = [];
  const hp = bd("hp", PH.hpStory()), es = bd("es", PH.esBatu({ keruh: true, s: 1.4 })), esM = bd("esMeja", PH.esBatu({ keruh: true, s: 1.4 })), ul = bd("ulekan", PH.ulekan()), kp = bd("kepal", PH.serutan({ s: 0.7 })),
    kuas = bd("kuas", PH.kuasRoll()), sik = bd("sikat", PH.sikat()), cool = bd("cool", PH.coolBox({ isi: "keruh" })), jer = bd("jer", PropTelur.jeriken({})), uang = bd("uang", Properti.uang({ nominal: 50 })),
    pulpen = bd("pulpen", new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1f3f8a, roughness: 0.4 }))), drumBawa = bd("drumBawa", PH.drum()),
    ikan = bd("ikan", (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: 0xa8c4d4, roughness: 0.35 })); m.scale.set(2.4, 0.5, 0.8); return m; })());
  const sembunyi = () => { S.jaket.getObjectByName("badanJaket").position.set(0, -0.03, 0.05); Object.values(BENDA).forEach((o) => (o.visible = false)); Object.values(N).forEach((k) => (k.root.visible = false)); S.atur({}); };
  const kartu = (n, w, cam, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: w === "malam" ? "malam" : "cerah", sisip: true, lebar: true, luncur: false, isi: w === "malam" ? 0.4 : 1.3,
    c: (s) => { const c = typeof cam === "function" ? cam(s) : cam; return { p: v3(...c[0]), l: v3(...c[1]), mm: c[2], gg: 0 }; }, a: (s, t) => { sembunyi(); S.lampu(w === "malam" ? 1 : 0); a(s, t); } }, ex || {}));
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const dp = (x, z, a, off, d, h, lh, mm) => { const b = a + off; return [[x + Math.sin(b) * d, h, z + Math.cos(b) * d], [x, lh, z], mm || 36]; };
  // titik set
  const T = S.T, pk = T.paku, D0 = S.drum[0], D1 = S.drum[1], D2 = S.drum[2], D3 = S.drum[9];

  kartu("G1 gantung jaket di paku", "pagi", dp(pk.x - 0.1, pk.z + 0.42, P, -1.15, 1.6, 1.4, 1.3), (s, t) => { S.atur({ jaket: true }); GH.ada(nl, "kalem"); GH.gantungJaket(nl, t, s, o(pk.x - 0.1, pk.z + 0.42, P), { jaket: S.jaket, paku: S.paku }); });
  kartu("G2 ambil jaket dari paku (51a)", "pagi", dp(pk.x - 0.1, pk.z + 0.42, P, -1.15, 1.6, 1.4, 1.3), (s, t) => { S.atur({ jaket: true }); GH.ada(N.nala, "senang"); GH.gantungJaket(nl, t, s, o(pk.x - 0.1, pk.z + 0.42, P), { jaket: S.jaket, paku: S.paku, lepas: true }); });
  kartu("G3 jongkok buka keran", "pagi", dp(T.keran.x - 0.05, T.keran.z + 0.45, P, 1.25, 1.4, 0.8, 0.5, 40), (s, t) => { S.atur({ ff: 0.6 }); S.ff.userData.semburan(1, t); GH.ada(nl, "kalem"); GH.jongkokKeran(nl, t, s, o(T.keran.x - 0.05, T.keran.z + 0.45, P), { keran: T.keran }); });
  kartu("G4 tepuk paralon", "siang", dp(2.78, 0.5, 0.75, 1.0, 1.8, 1.3, 1.0), (s, t) => { GH.ada(nl, "senang"); GH.tepukParalon(nl, t, s, o(2.78, 0.5, 2.4), { titik: v3(3.02, 1.12, 0.15) }); });
  kartu("G5 buka tutup drum hijau", "siang", dp(D0.position.x, D0.position.z + 0.62, P, -1.1, 1.7, 1.4, 0.9), (s, t) => { S.atur({ isi: 0.8, airDrum: "hijau", lumut: 1 }); GH.ada(nl, "kaget"); GH.bukaTutup(nl, t, s, o(D0.position.x, D0.position.z + 0.62, P), { drum: D0 }); });
  kartu("G6 di dalam drum menyikat", "siang", dp(D2.position.x, D2.position.z, 0, 0.35, 1.7, 1.7, 1.0, 36), (s, t) => { S.atur({ isi: 0, lumut: 0.7 }); S.drum[2].userData.tutup(1); GH.ada(nl, "serius"); GH.dalamDrum(nl, t, s, { drum: D2, sikat: sik, arah: 0 }); });
  kartu("G7 bungkus karung", "mendung", dp(D3.position.x, D3.position.z - 0.62, 0, 1.0, 1.7, 1.1, 0.6), (s, t) => { S.atur({}); GH.ada(nl, "serius"); GH.bungkus(nl, t, s, o(D3.position.x, D3.position.z - 0.62, 0), { drum: D3, k: 0.15 + s / 3 }); });
  kartu("G8 cat hitam kuas roll", "mendung", dp(D3.position.x, D3.position.z - 0.5, 0, 1.0, 1.7, 1.1, 0.7), (s, t) => { S.atur({ karung: 1 }); GH.ada(nl, "serius"); GH.roll(nl, t, s, o(D3.position.x, D3.position.z - 0.5, 0), { drum: D3, kuas, k: s / 3 }); });
  kartu("G9 rentang tangan di depan drum", "siang", [[2.4, 1.0, 3.2], [3.6, 1.0, 0.2], 34], (s, t) => { S.atur({ karung: 1, cat: 1 }); GH.ada(nl, "senang"); GH.rentang(nl, t, s, o(3.0, 1.0, 0.3)); });
  kartu("G10 pegang HP (story)", "siang", dp(pk.x - 0.2, pk.z + 0.5, P + 0.4, 0.5, 1.3, 1.25, 1.1, 40), (s, t) => { GH.ada(nl, "sedih"); GH.pegangHP(nl, t, o(pk.x - 0.2, pk.z + 0.5, P + 0.4), { hp }); });
  kartu("G11 angkat es ke cahaya", "siang", dp(-4.2, -2.7, P, 0.4, 1.8, 0.8, 1.2), (s, t) => { S.atur({ nFreezer: 1 }); GH.ada(nl, "girang"); GH.angkatEs(nl, t, s, o(-4.2, -2.7, P), { es }); });
  kartu("G12 dorong gerobak cool box", "siang", dp(1.4, 4.0, P / 2, 0.9, 3.4, 1.3, 0.8), (s, t) => { GH.ada(nl, "senang"); GH.dorongGerobak(nl, s, o(-0.5, 4.0, P / 2), { gerobak: S.gerobak }); });
  kartu("G13 jinjing cool box", "siang", dp(1.2, 4.0, P / 2, 0.7, 2.4, 1.2, 0.8), (s, t) => { GH.ada(nl, "senang"); GH.jinjingCool(nl, s, o(0.0, 4.0, P / 2), { cool }); });
  kartu("G14 duduk menulis buku (malam)", "malam", [[-0.7, 1.4, 0.9], [-1.3, 0.9, -1.0], 40], (s, t) => { S.buku.userData.tulis([{ t: "Modal Rp4.000.000" }, { t: "1.000 × Rp2.000" }], 99, 1, 1); GH.ada(nl, "serius"); GH.tulis(nl, t, s, { meja: S.meja, pulpen }); });
  kartu("G15 ulek es keruh", "siang", dp(-1.3, -1.48, 0, 0.5, 1.4, 1.35, 1.0, 40), (s, t) => { S.meja.updateMatrixWorld(true); const m = S.meja.localToWorld(v3(0.12, 0.55, 0.12)); esM.visible = true; esM.position.copy(m); GH.ada(nl, "serius"); GH.ulek(nl, t, s, o(-1.3, -1.48, 0, 0.18), { es: esM, ulekan: ul }); });
  kartu("G16 kepal serutan", "siang", dp(-1.3, -1.48, 0, 0.5, 1.3, 1.35, 1.05, 42), (s, t) => { GH.ada(nl, "senang"); GH.kepal(nl, t, s, o(-1.3, -1.48, 0, 0.18), { kepal: kp }); });
  kartu("G17 serahkan uang di loket", "siang", dp(-70, 0.1, P, -1.2, 1.6, 1.3, 1.1), (s, t) => { GH.ada(N.nala_almamater, "senang"); GH.sodorUang(N.nala_almamater, t, s, o(-70, 0.1, P, 0.15), { uang }); });
  kartu("G18 semangat gaskeun", "siang", dp(-4.4, -2.3, P - 0.4, 0.0, 1.8, 1.0, 1.1), (s, t) => { S.atur({ nFreezer: 1 }); GH.ada(nl, "senang"); GH.semangat(nl, t, s, o(-4.4, -2.3, P - 0.4)); });
  kartu("G19 lempar pulpen", "siang", dp(-1.2, -0.2, 0.3, 0.0, 2.2, 1.2, 1.2), (s, t) => { GH.ada(nl, "senang"); GH.lemparPulpen(nl, t, s, o(-1.2, -0.2, 0.3, 0.18), { pulpen }); });
  kartu("G20 Bu Darsih ngakak menunjuk", "siang", [[-0.6, 1.2, 6.2], [-1.5, 1.0, 8.4], 36], (s, t) => { GH.ada(dr, "girang"); GH.ngakakTunjuk(dr, t, s, o(-1.5, 7.75, P, 0.36), { ke: v3(0, 1, 0) }); });
  kartu("G21 Bu Darsih tuang jeriken (ejek)", "siang", [[-0.4, 1.2, 6.2], [-1.5, 1.0, 8.4], 36], (s, t) => { GH.ada(dr, "licik"); GH.tuangJeriken(dr, t, s, o(-1.5, 7.75, P, 0.36), { jer, lihat: v3(0, 1.2, 0) }); });
  kartu("G22 angkat drum dari pikap berdua", "siang", dp(9.4, 4.25, 0, P / 2 + 0.3, 2.6, 1.3, 0.7), (s, t) => { S.atur({ pikap: true }); GH.ada(nl, "serius"); GH.ada(N.mang_ujo, "serius"); GH.angkatDrum(nl, N.mang_ujo, t, s, o(9.4, 3.62, 0), o(9.4, 4.88, P), { drum: drumBawa }); });
  kartu("G23 timbang ikan di TPI", "pagi", dp(-24.6, -4.65, P, 1.1, 1.6, 1.3, 1.0), (s, t) => { GH.ada(nl, "senang"); GH.timbang(nl, t, s, o(-24.6, -4.65, P), { timbangan: S.timbangan, ikan }); });

  K.mulai({ nama: "LabGerakHujan", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {}, setiap: (t) => S.update(t) });
  const LG = window.LabGerakHujan; LG.N = N; LG.S = S;
})();
