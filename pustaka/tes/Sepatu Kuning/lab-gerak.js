/* LAB GERAK "SEPATU KUNING": node lembar.js LabGerak.html LabGerakSepatu _cek/gerak.jpg 1 99 2 300
   Tiap kartu 3 dtk, aksi dimulai di detik 0 kartu (u = s). Kamera dekat agar tangan terlihat. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PS = PropSepatu, S = SetSepatu.buat(K), GS = GerakSepatu.buat(K), N = {};
  ["dafa", "dafa_rumah", "dafa_tabrakan", "om_jefri", "pak_rongsok", "mbah_sol", "teman_gendut", "teman_cewek", "sma_a"].forEach((n) => (N[n] = K.tk(n)));
  const df = N.dafa, dr = N.dafa_rumah;
  const BENDA = {}, bd = (n, o) => { o.name = n; BENDA[n] = o; scene.add(o); return o; }, KARTU = [];
  const sp = bd("sp", PS.sepatu({ warna: "#f4f2ec", aksen: "#e8403a", kuning: 1 })), sp2 = bd("sp2", PS.sepatu({ warna: "#2a5aa8", aksen: "#f2c230", kuning: 1 })), sk = bd("sikat", PS.sikat({ gigi: true })),
    py = bd("payung", PS.payung({})), jr = bd("jarum", PS.jarumSol()), kr = bd("karung", PS.karung({ isi: 3 })), uang = bd("uang", Properti.uang({ nominal: 50 })), uang2 = bd("uang2", Properti.uang({ nominal: 50 })),
    pulpen = bd("pulpen", new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1f3f8a, roughness: 0.4 }))),
    lempar = [0, 1, 2, 3].map((i) => bd("lempar" + i, PS.sepatu({ warna: PS.WARNA[i][0], aksen: PS.WARNA[i][1], kuning: 1, plastik: 1 })));
  const sembunyi = () => { Object.values(BENDA).forEach((o) => (o.visible = false)); Object.values(N).forEach((k) => { k.root.visible = false; PS.sarungTangan(k, false); }); S.atur({}); S.lemari.userData.pintu(0); };
  const kartu = (n, w, cam, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: w === "malam" ? "malam" : "cerah", sisip: true, lebar: true, luncur: false, isi: w === "malam" ? 0.4 : 1.3,
    c: (s) => { const c = typeof cam === "function" ? cam(s) : cam; return { p: v3(...c[0]), l: v3(...c[1]), mm: c[2], gg: 0 }; }, a: (s, t) => { sembunyi(); S.lampu(w === "malam" ? 1 : 0); a(s, t); } }, ex || {}));
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const dp = (x, z, a, off, d, h, lh, mm) => { const b = a + off; return [[x + Math.sin(b) * d, h, z + Math.cos(b) * d], [x, lh, z], mm || 36]; };
  const T = S.T, Tg = S.tangga, L = S.lemari;

  kartu("G1 pamer sepatu kuning (sol diputar ke kamera)", "siang", dp(2.0, 0.6, 0, 0.35, 1.2, 1.2, 1.05, 40), (s, t) => { GS.ada(dr, "curiga"); GS.pamerSepatu(dr, t, s, o(2.0, 0.6, 0), { sepatu: sp }); });
  kartu("G2 oles krim pakai sikat gigi (sarung tangan)", "siang", dp(4.8, -4.5, 0, 0.45, 1.1, 1.15, 0.85, 40), (s, t) => { GS.ada(dr, "kalem"); PS.sarungTangan(dr, true); GS.olesKrim(dr, t, s, o(4.8, -4.5, 0), { sepatu: sp, sikat: sk, k: Math.min(1, s / 2.5) }); });
  kartu("G3 bungkus plastik", "siang", dp(4.8, -4.5, 0, -0.45, 1.1, 1.15, 0.85, 40), (s, t) => { GS.ada(dr, "kalem"); PS.sarungTangan(dr, true); GS.bungkus(dr, t, s, o(4.8, -4.5, 0), { sepatu: sp }); });
  kartu("G4 jejer sepatu di tanah (jongkok)", "siang", dp(2.0, 0.6, 0, 0.9, 1.7, 1.0, 0.5), (s, t) => { GS.ada(dr, "kalem"); sp2.userData.set({ rusak: null }); GS.taruhSepatu(dr, t, s, o(2.0, 0.6, 0), { sepatu: sp2, ke: v3(2.0, 0.0, 1.05), turun: 0.75 }); });
  kartu("G5 naik tangga", "siang", dp(Tg.position.x, Tg.position.z, 0, 1.45, 2.8, 1.6, 1.3, 34), (s, t) => { GS.naikTangga(dr, t, s, { tangga: Tg, dari: 0, ke: 1.0, dur: 2.4, e: "kalem" }); });
  kartu("G6 di tangga taruh sepatu ke genteng", "siang", dp(Tg.position.x, Tg.position.z - 0.4, 0, 1.3, 2.4, 2.6, 2.2, 34), (s, t) => { S.atur({ jemur: 30 }); GS.diTangga(dr, t, s, { tangga: Tg, tinggi: 1.0, e: "senang", sepatu: sp, ke: v3(6.7, S.atapY(-3.35), -3.35), ry: 0.2 }); });
  kartu("G7 buka lemari UV", "siang", dp(6.3, -5.5, P, P - 0.55, 2.0, 1.45, 1.0), (s, t) => { S.atur({ lemariNyala: 1 }); GS.ada(dr, "kaget"); GS.bukaLemari(dr, t, s, o(6.3, -5.55, P), { lemari: L }); });
  kartu("G8 ojek payung jalan (memayungi ibu)", "mendung", (s) => dp(-52 + s * 0.62, 3.0, P / 2, -0.9, 3.0, 1.4, 1.0, 34), (s, t) => { S.atur({ basah: 1 }); GS.ada(df, "senang"); GS.payungi(df, s, o(-52, 3.0, P / 2), { payung: py, jalan: true, sisi: "L" }); GS.ada(N.teman_cewek, "senang"); Gerak.jalan(N.teman_cewek, s + 0.5, Object.assign({ gaya: "santai" }, o(-52, 2.45, P / 2))); });
  kartu("G9 Mbah Sol menjahit", "siang", () => { const c = S.sol.localToWorld(v3(-0.35, 0, 0.05)); return dp(c.x, c.z, -0.45, 0.5, 1.4, 0.9, 0.55, 38); }, (s, t) => { const c = S.sol.localToWorld(v3(-0.35, 0, 0.05)); GS.ada(N.mbah_sol, "kalem"); GS.jahit(N.mbah_sol, t, s, { kursi: [c.x, c.z], arah: -0.45, dudukY: 0.2, sepatu: sp2, jarum: jr }); });
  kartu("G10 pikul karung (dari lapak rongsok)", "siang", (s) => dp(T.rongsok.x + s * 0.62, 0.6, P / 2, -0.7, 3.0, 1.3, 1.0), (s, t) => { GS.ada(df, "senang"); GS.pikulKarung(df, s, o(T.rongsok.x, 0.6, P / 2), { karung: kr, jalan: true }); });
  kartu("G11 hitung uang", "siang", dp(2.0, 0.6, 0, 0.3, 1.1, 1.2, 1.0, 40), (s, t) => { GS.ada(df, "kalem"); GS.hitungUang(df, t, s, o(2.0, 0.6, 0), { uang }); });
  kartu("G12 murid acungkan uang (war mesen)", "siang", dp(T.lapak.x, T.lapak.z + 1.0, P, 0.2, 2.6, 1.4, 1.2, 34), (s, t) => { S.atur({ lapak: "tabrakan" }); GS.ada(N.sma_a, "senang"); GS.sodorUang(N.sma_a, t, s, o(T.lapak.x - 0.35, T.lapak.z + 1.0, P), { uang }); GS.ada(N.teman_gendut, "senang"); GS.sodorUang(N.teman_gendut, t, s + 0.4, o(T.lapak.x + 0.45, T.lapak.z + 1.1, P), { uang: uang2 }); GS.diri(df, T.penjual.x, T.penjual.z, 0, t, "kaget"); });
  kartu("G13 kepeleset bawa sepatu", "mendung", dp(3.0, 0.5, 0, 1.2, 2.6, 1.0, 0.6), (s, t) => { S.atur({ basah: 1 }); GS.ada(dr, "kaget"); GS.peleset(dr, t, s, o(3.0, 0.5, 0), { tumpukan: lempar }); });
  kartu("G14 Om Jefri ngakak menunjuk", "siang", dp(-0.6, 6.4, P, 0.3, 1.8, 1.4, 1.2), (s, t) => { GS.ada(N.om_jefri, "senang"); GS.ngakakTunjuk(N.om_jefri, t, s, o(-0.6, 6.4, P), { ke: v3(5, 2.6, -4.5) }); });
  kartu("G15 tulis buku di teras (malam)", "malam", dp(-1.3, -3.2, 0, 0.55, 1.3, 1.5, 0.95), (s, t) => { S.lampu(1); GS.ada(dr, "kalem"); GS.tulis(dr, t, s, { meja: S.meja, pulpen, jarak: 0.5, naik: 0.36 + 0.18 }); });
  kartu("G16 bayar Pak Rongsok", "siang", dp(T.rongsok.x, T.rongsok.z, P / 2, -1.2, 2.2, 1.3, 1.0), (s, t) => { GS.ada(df, "kalem"); GS.sodorUang(df, t, s, o(T.rongsok.x - 0.45, T.rongsok.z, P / 2), { uang }); GS.ada(N.pak_rongsok, "senang"); GA.terima(N.pak_rongsok, t, Math.min(1, s / 0.8), o(T.rongsok.x + 0.45, T.rongsok.z, -P / 2)); });
  kartu("G17 jalan pakai sepatu tabrakan", "pagi", (s) => dp(78 + s * 0.62, 5.6, P / 2, -0.45, 2.2, 0.55, 0.35, 34), (s, t) => { GS.ada(N.dafa_tabrakan, "senang"); Gerak.jalan(N.dafa_tabrakan, s, Object.assign({ gaya: "santai" }, o(78, 5.6, P / 2))); });
  K.mulai({ nama: "LabGerakSepatu", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabGerakSepatu.SHOT = KARTU; window.LabGerakSepatu.R = K.R; window.LabGerakSepatu.K = K;
})();
