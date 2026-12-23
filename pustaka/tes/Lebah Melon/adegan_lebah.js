/* LEBAH MELON — adegan 9:16 (naskah v5.2, VO vo/vo_susun.wav 139,5 dtk, DAFTAR_ADEGAN.md v1.1: 76 adegan, waktu mulai tiap adegan dari tabel).
   Set: set-lebah.js · properti: properti-lebah.js · gerak: GH (../Air Hujan/gerak-hujan.js) + GI (../Got Ijo/gerak-ijo.js) + GL (gerak-lebah.js) + GA + GerakJalan + GerakMotor.
   Cek: node lembar.js Lebah_Melon.html LebahMelon _cek/s1.jpg 1 20 1 270 · (dari tes) node cek-kamera.js "Lebah Melon/Lebah_Melon.html" LebahMelon 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, PL = PropLebah, S = SetLebah.buat(K), T = S.T;
  const GH = GerakHujan.buat(K), GI = GerakIjo.buat(K, GH), GL = GerakLebah.buat(K, GH), J = GerakJalan;
  const KATA = window.KATA_LEBAH, DUR = +(KATA[KATA.length - 1][2] + 0.45).toFixed(3);
  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const wl = tk("wulan", "wulan", "Wulan"), ws = tk("wulanS", "wulan_seragam", "Wulan"), wh = tk("wulanH", "wulan_hujan", "Wulan"), hj = tk("harjo", "pak_harjo", "Pak Harjo"),
    tg = tk("tengkulak", "tengkulak", "Tengkulak"), pj = tk("penjual", "penjual_lebah", "Penjual lebah"), sp = tk("satpam", "satpam", "Satpam"), ik = tk("kantin", "ibu_kantin", "Ibu kantin"),
    bu = ["buruh_a", "buruh_b", "buruh_c", "buruh_d"].map((n, i) => tk("buruh" + i, n, "Buruh")), wg = [tk("warga0", "bu_retno", "Warga"), tk("warga1", "mbah_giman", "Warga")];
  // kelopak mata menonjol & lebih kena cahaya -> tampak pucat saat berkedip di kulit sawo matang: gelapkan sedikit (khusus konten ini)
  [wl, ws, wh, hj, tg, pj, sp, ik, ...bu, ...wg].forEach((k) => { const ganti = new Map(); k.root.traverse((m) => { if (!m.isMesh || !m.parent || !m.parent.isMesh || m.parent.material === m.material || !/Sphere/.test(m.geometry.type) || !m.userData.tanpaGaris) return;
    if (!ganti.has(m.material)) { const c = m.material.clone(); c.map = null; c.roughness = 1; c.metalness = 0; c.envMapIntensity = 0; c.color.multiplyScalar(0.9); ganti.set(m.material, c); } m.material = ganti.get(m.material); }); });
  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; }, B = {};
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  B.kw = bd("lebah", PL.kawanan(70, { s: 1.7 })); B.kwM = bd("lebahMakro", PL.kawanan(6, { s: 2.2 })); B.lalat = bd("lalat", PL.kawanan(14, { s: 0.8 }));
  B.semut = bd("semut", PL.semut(46));
  B.tangki = bd("tangki", PL.tangkiSemprot());
  B.tongkat = bd("tongkat", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.009, 0.009, 0.78, 8), mat("#9aa0a6", 0.3, { metalness: 0.7 }), g, 0, 0.39, 0); mesh(new T3.ConeGeometry(0.02, 0.045, 10), mat("#2a2a2e", 0.6), g, 0, 0.8, 0); mesh(new T3.CylinderGeometry(0.016, 0.016, 0.1, 8), mat("#2a2a2e", 0.6), g, 0, 0.12, 0); const u = new T3.Object3D(); u.position.y = 0.83; g.add(u); g.userData.ujung = u; return g; })());
  B.kabut = bd("kabut", PL.kabut(50)); B.kabut2 = bd("kabutAngin", PL.kabut(70)); B.kabut2.children.forEach((m) => m.material.color.setHex(0xf2f6ee));
  B.kotakG = bd("kotakGerobak", (() => { const g = new T3.Group(), t = PL.tumpukKotak({ n: 10 }); t.scale.setScalar(0.62); g.add(t); return g; })());
  B.kotak1 = bd("kotakHero", PL.kotakLebah());
  B.tanH = bd("tanamanHero", PL.tanamanMelon({ daun: 1, bunga: 0, buah: 1, jenis: "mulus" }));
  B.mMulus = bd("melonMulus", PL.melon({ jenis: "mulus", s: 1.35 })); B.mBengkok = bd("melonBengkok", PL.melon({ jenis: "bengkok", s: 1.35 }));
  B.belah = [0, 1].map((i) => bd("belahan" + i, PL.melonBelah({ s: 1.35 }))); B.potong = bd("potongan", PL.melonBelah({ s: 0.5 }));
  B.pisau = bd("pisau", PL.pisau()); B.talenan = bd("talenan", PL.talenan()); B.mangkuk = bd("mangkuk", PL.mangkukHancur()); B.toples = bd("toples", PL.toplesMadu());
  B.sendok = bd("sendok", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.006, 0.006, 0.26, 8), mat("#c8a070", 0.6), g, 0, 0.13, 0); mesh(new T3.SphereGeometry(0.022, 10, 6), mat("#c8a070", 0.6), g, 0, 0.0, 0).scale.set(1, 0.4, 1.3); return g; })());
  B.cup = bd("cup", PL.cupPuding()); B.deret = bd("deretPuding", PL.deretPuding({ n: 8, m: 4 })); B.deretBesar = bd("deretBesar", PL.deretPuding({ n: 20, m: 10 }));
  B.tampah = bd("tampah", PL.tampahKue()); B.kue = bd("kue", (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.09, 0.04, 0.07), mat("#e8d8a8", 0.7), g, 0, 0, 0); return g; })());
  B.kaleng = bd("kalengTabungan", PL.kalengTabungan());
  B.uang = bd("uang", Properti.uang({ nominal: 50 }));
  B.amplop = bd("amplop", (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.2, 0.01, 0.11), mat("#c8a46a", 0.8), g, 0, 0, 0); return g; })());
  B.id1 = bd("kartuKaryawan", PL.kartuID({ teks: "KARYAWAN" })); B.id2 = bd("kartuPemasok", PL.kartuID({ teks: "PEMASOK" }));
  B.melonPikap = bd("melonPikap", PL.isiBak({ p: 2.0, l: 1.46 }));
  B.bibit = bd("bibit", PL.tanamanMelon({ daun: 0.15 })); B.bibitK = bd("bibitKenikir", PL.kenikir({ n: 3, tumbuh: 0.45 }));
  B.cool2 = bd("coolMotor", (() => { const g = PropHujan.gerobakCool(), c = g.userData.cool; g.remove(c); c.position.set(0, 0, 0); return c; })());
  B.mejaK = bd("mejaKecil", (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.9, 0.04, 0.55), mat("#d8d4c8", 0.6), g, 0, 0.74, 0); for (const x of [-0.4, 0.4]) for (const z of [-0.23, 0.23]) mesh(new T3.CylinderGeometry(0.015, 0.015, 0.74, 6), mat("#5a5a5a"), g, x, 0.37, z); return g; })());
  B.mati = bd("lebahMati", (() => { const g = new T3.Group(), m = mat("#2a1a0a", 0.6), s = mat("#e8c050", 0.6); for (let i = 0; i < 9; i++) { const b = mesh(new T3.SphereGeometry(0.012, 8, 6), i % 3 ? m : s, g, Math.sin(i * 2.3) * 0.14, 0.006, Math.cos(i * 1.7) * 0.1); b.scale.set(1.5, 0.7, 0.8); b.rotation.y = i; } return g; })());
  B.jatuh = bd("lebahJatuh", (() => { const g = new T3.Group(), m = mat("#2a1a0a", 0.6); for (let i = 0; i < 7; i++) { const b = mesh(new T3.SphereGeometry(0.016, 8, 6), m, g, 0, 0, 0); b.scale.set(1.5, 0.8, 0.8); b.userData.f = i / 7; b.userData.x = Math.sin(i * 2.1) * 0.5; b.userData.z = Math.cos(i * 1.3) * 0.4; } return g; })());
  B.bentol = bd("bentol", (() => { const g = new T3.Group(), m = mat("#e0504a", 0.6); for (let i = 0; i < 4; i++) mesh(new T3.SphereGeometry(0.007, 8, 6), m, g, 0, 0, 0); return g; })());
  B.hemi = bd("hemiPabrik", new T3.HemisphereLight(0xe6eeff, 0xa08a66, 0.9));
  // meja kerja gubuk: patokan untuk GH.tulis (atas meja = mejaRef + 0,55)
  const mejaRef = new T3.Object3D(); mejaRef.position.set(T.meja.x + 0.12, T.meja.y - 0.55, T.meja.z - 0.2);   // titik tulis = ujung baris di halaman kiri (buku menghadap Wulan)   // titik tulis di tepi meja: lengan Wulan sampai scene.add(mejaRef);
  const buku = PropHujan.buku(); scene.add(buku); BENDA.push(buku); buku.name = "buku"; B.pulpen = bd("pulpen", new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(P / 2), mat("#1f3f8a", 0.4)));
  const bukuDiMeja = () => { buku.visible = true; buku.position.set(T.meja.x, T.meja.y + 0.001, T.meja.z - 0.2); buku.rotation.set(0, P, 0); };   // tulisan menghadap Wulan bukuDiMeja(); buku.updateMatrixWorld(true);
  // ---------- bantu ----------
  const { tg: tgn, cekam, jari } = GH, EX = GA.E;
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const diri = (k, x, z, a, t, ex, y) => GH.diri(k, x, z, a, t, ex, y), ada = (k, e) => GH.ada(k, e);
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kp = (k) => k.posisi("kepala").add(v3(0, 0.08, 0));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  const tunjuk = (k, s, ke, w) => { k.root.updateMatrixWorld(true); const b = k.posisi("bahu" + s), d = ke.clone().sub(b).normalize(); tgn(k, s, b.clone().addScaledVector(d, J.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  const tutupHidung = (k, w) => { k.root.updateMatrixWorld(true); const h = k.posisi("kepala"), m = GL.maju(k); tgn(k, "R", h.clone().add(v3(0, -0.04, 0)).addScaledVector(m, 0.16), m.clone().negate(), v3(0, 1, 0), w); k.tangan("R", "santai", "kepal", 0.5); };
  const tepukTangan = (k, u) => { k.root.updateMatrixWorld(true); const y = J.tBahu(k), g = 0.03 + 0.07 * Math.abs(Math.sin(u * 7)); for (const [s, sx] of [["L", 1], ["R", -1]]) { tgn(k, s, J.lok(k, sx * g, y - 0.22, 0.32), GL.aL(k, -sx, 0, 0), v3(0, 1, 0), 1); k.tangan(s, "santai", "buka", 1); } };
  const dorong = (k, t, oo, isi) => { GH.dorongGerobak(k, t, oo, { gerobak: S.gerobak }); S.gerobak.userData.cool.visible = isi === "cool"; S.gerobak.updateMatrixWorld(true);
    if (isi === "kotak") { const p = S.gerobak.localToWorld(v3(0, 0.46, 0)); taruh(B.kotakG, p.x, p.y, p.z, S.gerobak.rotation.y + P / 2); } };
  const kotakDi = (i) => { const k = S.kotak[i]; k.updateMatrixWorld(true); return k; };
  // ---------- kamera ----------
  const cam = K.cam;
  const keWajah = (k, d0, d1, mm, off, dy) => (s, u) => { const h = kp(k).add(v3(0, dy || 0, 0)), a = K.hadap(k) + (off || 0), d = lerp(d0, d1, ss(u)); return { p: h.clone().add(v3(Math.sin(a) * d, 0.02, Math.cos(a) * d)), l: h, mm: mm || 45, gg: 0.08 }; };
  const orbit = (pusat, r, a0, a1, y0, y1, mm) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat; return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.clone(), mm, gg: 0.05 }; };
  const bukuDekat = (dx, dz, h0, h1, mm) => (s, u) => { const b = buku.localToWorld(v3(dx - 0.06, 0, dz)); const W = window.__BD || [-0.04, 0.04, -0.22]; return { p: b.clone().add(v3(W[0], lerp(h0, h1, ss(u)) + W[1], W[2])), l: b, mm: mm || 34, gg: 0.03 }; };   // dari sisi Wulan (atas lengan kiri): tulisan tegak
  // ---------- teks ----------
  const SIM = (d) => [0, d || 9, "Simulasi, hasil bisa beda", "catatan"], HIT = (a, b, h) => [a, b, h, "hitung"], GM = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], LB = (a, b, h) => [a, b, h, "lbl"], JUDUL = (b) => [0, b, "KELUAR PABRIK DEMI TAWON?!", "judul"];
  // ---------- buku ----------
  const BK = {
    rugi: [{ t: "700 buah × Rp10.000" }, { t: "= Rp7.000.000" }, { t: "Modal  Rp9.000.000" }, { t: "Tekor  −Rp2.000.000", merah: true }],
    untung: [{ t: "1.300 × Rp10.000" }, { t: "= Rp13.000.000" }, { t: "Puding 2.000 × Rp5.000" }, { t: "= Rp10.000.000" }, { t: "13 + 10 − biaya − rugi 2" }, { t: "MEGANG Rp10.000.000", merah: true }] };
  const tulisBuku = (b, n, q, ling, merah) => buku.userData.tulis(b, n, q, ling, merah);
  const diBuku = (k, t, s) => { bukuDiMeja(); ada(k, "serius"); const TJ = Object.assign({ jarak: 0.44, jepit: 0.08, kx: 0.2, ky: 0.005, kz: -0.08, jy: -0.55 }, window.__TJ);   /* lolos cek-tembus-rapat: telapak bertumpu di kertas, siku kiri di atas meja */ GH.tulis(k, t, s, { meja: mejaRef, pulpen: B.pulpen, naik: 0.21, jarak: TJ.jarak });
    /* pena seperti orang menulis: mata pena di kertas, batang miring ke atas-belakang-kanan, dijepit ujung jari ±5 cm di batang pena */
    const P0 = B.pulpen; P0.updateMatrixWorld(true); const tip = P0.localToWorld(v3(0, 0, -0.065)), d = GL.aL(k, -0.3, TJ.dy || 0.8, -0.5).normalize();
    { mejaRef.updateMatrixWorld(true); const m = mejaRef.localToWorld(v3(0, 0.55, 0)); cekam(k, "L", m.add(v3(TJ.kx, 0.005 + TJ.ky, -0.02 + TJ.kz)),   /* tangan kiri di meja, kiri buku */ v3(0, -1, 0), v3(-0.3, 0, 1), 0, 0.07); jari(k, "L", 0.06, 0.08, 0.1); }
    cekam(k, "R", tip.clone().addScaledVector(d, TJ.jepit), GL.aL(k, 0.45, -1, 0.1), GL.aL(k, -0.15, TJ.jy, 1), 0, 0.075); jari(k, "R", 0.85, 1.0, 0.7);
    P0.position.copy(tip).addScaledVector(d, 0.065); P0.quaternion.setFromUnitVectors(v3(0, 0, 1), d); P0.updateMatrixWorld(true); };
  // ---------- titik ----------
  const PJ = v3(0, 0, 120), bJ = S.penjelas.jantan, bB = S.penjelas.betina;
  const wPos = (o3) => { o3.updateMatrixWorld(true); return o3.getWorldPosition(v3(0, 0, 0)); };
  const kepalaBunga = (b) => wPos(b).add(v3(0, 0.1, 0)), bakal = () => wPos(bB.userData.bakal);
  const GER = v3(60, 0, -1.2), LOK = v3(64.42, 0.98, -0.9);
  // ---------- keadaan kebun ----------
  const MUDA = { daun: 0.4, kenikir: 0 }, MUDA_K = { daun: 0.55, kenikir: 1 }, MEKAR = { daun: 1, bunga: 1, kotak: "tengah" }, HUJAN = Object.assign({}, MEKAR, { basah: 1 }), KAL = Object.assign({}, MEKAR, { kaleng: true });
  const BUAH = { daun: 1, bunga: 0.1, buah: 1, bengkok: true, kotak: "tengah", kaleng: true }, PANEN = Object.assign({}, BUAH, { panen: 1, tumpuk: 1 }), M2 = Object.assign({}, KAL, { luas: true, motor: true, tumpuk: 0 });
  // ---------- shot ----------
  const Tm = [0.0, 1.7, 3.9, 5.0, 8.0, 10.1, 12.0, 13.2, 15.2, 17.2, 18.8, 20.1, 21.1, 23.6, 25.1, 27.1, 29.0, 31.6, 33.0, 35.7, 36.7, 38.8, 40.8, 42.4, 44.6, 47.0, 49.7, 52.2, 53.9, 56.0, 57.1, 58.1, 60.7, 62.1, 63.4, 65.9, 67.7, 69.4, 70.8, 71.9, 74.6, 76.5, 78.1, 79.4, 81.3, 82.8, 85.0, 87.3, 88.3, 89.8, 92.0, 93.5, 96.2, 98.8, 100.0, 102.4, 103.5, 104.5, 106.0, 107.8, 110.3, 112.1, 113.2, 115.2, 117.7, 120.2, 121.5, 123.5, 126.0, 127.5, 129.4, 131.1, 132.4, 134.4, 136.2, 137.9];
  const SHOT = [], X = (n, opt, a, c) => SHOT.push(Object.assign({ t: Tm[SHOT.length], n, w: "siang", m: "cerah", isi: 1.2, a, c }, opt));
  const kebunLebah = (q) => () => Object.assign({ mode: "kerubung", pusat: v3(0, 0.7, -6), r: 4, h: 0.6, n: 50 }, q);

  // ===== DEMO 1: hook, ejekan, siasat =====
  X("01 Wulan menaruh kartu karyawan di pos satpam", { m: "hook", teks: [JUDUL(1.7)] }, (s, t) => { B.hemi.visible = true; ada(ws, "kalem"); const L = LOK.clone().add(v3(0, 0.03, 0.08)); GI.tepuk(ws, t, s * 0.2, o(63.92, -0.82, P / 2), { titik: L.clone().add(v3(0, 0.03, 0)), s: "R" }); taruh(B.id1, L.x, L.y + 0.005, L.z, P / 2, -P / 2);
      diri(bu[0], 59.4, -3.4, had(59.4, -3.4, 63.9, -0.8), t, "kaget"); bu[0].lihat(kp(ws)); diri(bu[1], 60.6, -4.6, had(60.6, -4.6, 63.9, -0.8), t + 1, "kaget"); bu[1].lihat(kp(ws)); ws.lihat(L); },
    cam([64.95, 1.38, 1.15], [64.85, 1.36, 1.0], [63.9, 1.2, -0.84], [63.9, 1.24, -0.84], 30, 32));
  X("02 Tabungan sembilan juta buat lebah", { m: "hook", teks: [JUDUL(1)] }, (s, t) => { B.hemi.visible = true; ada(ws, "serius"); GH.sodorUang(ws, t, s, o(46, 5.55, 0), { uang: B.amplop }); ws.lihat(v3(46, 1.45, 7.15)); diri(pj, 46, 7.15, P, t, "senang"); pj.lihat(B.amplop.position); },
    (s, u) => ({ p: v3(46.4, lerp(1.6, 1.45, ss(u)), lerp(6.85, 7.0, ss(u))), l: v3(46.0, lerp(1.0, 1.3, ss(u)), 5.6), mm: 30, gg: 0.05 }));
  X("03 Dorong gerobak kotak lebah masuk kebun", { set: MUDA }, (s, t) => { ada(ws, "senang"); dorong(ws, s, Object.assign(o(1.2, 2.9, P - 0.35), { gaya: "santai" }), "kotak"); },
    (s, u) => { const h = ws.root.position; return { p: v3(h.x + 2.3, 1.25, h.z - 0.9), l: v3(h.x - 0.3, 1.0, h.z - 0.7), mm: 30, gg: 0.05 }; });
  const HJ0 = [9.4, -1.45];
  X("04 Pak Harjo menyemprot lalu tertawa", { set: MUDA }, (s, t) => { diri(ws, 6.85, -1.0, P / 2, t, "kalem"); ws.lihat(kp(hj)); taruh(S.gerobak, 5.7, 0, -0.75, -0.2); S.gerobak.userData.cool.visible = false; { S.gerobak.updateMatrixWorld(true); const p = S.gerobak.localToWorld(v3(0, 0.46, 0)); taruh(B.kotakG, p.x, p.y, p.z, -0.2 + P / 2); }
      if (s < 1.2) { ada(hj, "kalem"); GL.semprot(hj, t, s, o(...HJ0, P), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut, ke: v3(9.4, 0.25, -2.4), kuat: 1 - ss((s - 0.9) / 0.3) }); }
      else { ada(hj, "girang"); GA.ngakak(hj, t, s - 1.2, Object.assign(o(...HJ0, -P / 2 + 0.15), { tunjuk: kp(ws) })); GL.punggung(hj, B.tangki); } },
    cam([5.35, 1.72, -0.35], [7.2, 1.55, -0.2], [9.4, 1.35, -1.45], [9.4, 1.4, -1.45], 34, 38));
  X("05 Harjo: Keluar pabrik buat ngurus tawon?", { set: MUDA, subjek: () => hj, bicara: () => hj }, (s, t) => { diri(hj, ...HJ0, -P / 2 + 0.15, t, "licik"); GL.punggung(hj, B.tangki); tunjuk(hj, "R", v3(5.7, 0.7, -0.75), ss(s / 0.35)); hj.lihat(v3(6.85, 1.4, -1.0));
      taruh(S.gerobak, 5.7, 0, -0.75, -0.2); S.gerobak.userData.cool.visible = false; { S.gerobak.updateMatrixWorld(true); const p = S.gerobak.localToWorld(v3(0, 0.46, 0)); taruh(B.kotakG, p.x, p.y, p.z, -0.2 + P / 2); } },
    keWajah(hj, 2.5, 2.0, 34, 0.45, -0.22));
  X("06 Harjo: Melon itu disemprot obat, Lan", { set: MUDA, subjek: () => hj, bicara: () => hj }, (s, t) => { ada(hj, "licik"); GL.semprot(hj, t, s, o(...HJ0, P - 0.5), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut, ke: v3(8.9, 0.25, -2.4) }); hj.lihat(v3(6.85, 1.4, -1.0)); },
    orbit(v3(9.3, 1.3, -1.45), 2.5, P - 1.05, P - 0.25, 1.45, 1.55, 32));
  X("07 Harjo menirukan tawon, terbahak", { set: MUDA, subjek: () => hj, bicara: () => hj }, (s, t) => { ada(hj, "girang"); GL.buzz(hj, t, s, o(...HJ0, -P / 2 + 0.15)); GL.punggung(hj, B.tangki); },
    keWajah(hj, 1.5, 1.3, 32, 0.25, -0.06));
  X("08 Tapi Wulan punya cara: buka kotak", { set: MUDA, lebah: () => ({ mode: "kerubung", pusat: v3(5.8, 0.95, -0.35), r: 0.25 + 0.2 * 1, h: 0.22, n: 14 }) }, (s, t) => { S.kotak[9].visible = S.kotak[19].visible = false; const K1 = taruh(B.kotak1, 5.8, 0, -0.45, P); const b = ss(s / 0.8); K1.userData.buka(b); K1.updateMatrixWorld(true);
      ada(ws, "senang"); GA.diri(ws, t, o(5.8, 0.05, P), (Q) => { Q.perut[0] += 0.12; Q.kepala[0] += 0.15; }); ws.root.updateMatrixWorld(true); const at = K1.userData.atas;
      for (const [sd, sx] of [["L", -1], ["R", 1]]) { cekam(ws, sd, K1.localToWorld(v3(sx * 0.17, at + 0.03 + 0.14 * b, -0.17 - 0.05 * b)), v3(0, -1, 0), GL.maju(ws), 0, 0.06); jari(ws, sd, 0.4, 0.5, 0.3); } ws.lihat(K1.localToWorld(v3(0, at, 0))); },
    (s, u) => ({ p: v3(5.55, lerp(0.55, 0.62, ss(u)), lerp(-1.55, -1.4, ss(u))), l: v3(5.8, lerp(1.0, 1.25, ss(u)), 0.05), mm: 28, gg: 0.05 }));
  X("09 Seribu pohon melon (drone)", { set: MUDA, teks: [GM(0.2, 9, "1.000 POHON", "#ffffff")] }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(-1.5, 0.5, ss(u)), lerp(6.5, 5.2, ss(u)), lerp(5.0, 1.0, ss(u))), l: v3(0.4, 0, -8.5), mm: 28, gg: 0.04 }));
  X("10 Penjelas: bakal buah di pangkal bunga", { sisip: true, m: "penjelas" }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); bB.userData.serbuk(0); },
    (s, u) => { const b = bakal(); return { p: b.clone().add(v3(lerp(0.55, 0.3, ss(u)), lerp(0.55, 0.12, ss(u)), lerp(0.95, 0.62, ss(u)))), l: b, mm: 34, gg: 0.03 }; });
  X("11 Penjelas: serbuk bunga jantan", { sisip: true, m: "penjelas", teks: [LB(0.2, 9, "JANTAN")] }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); },
    (s, u) => { const h = kepalaBunga(bJ); return { p: h.clone().add(v3(lerp(0.15, 0.05, ss(u)), lerp(0.5, 0.3, ss(u)), lerp(0.9, 0.55, ss(u)))), l: h, mm: 34, gg: 0.03 }; });
  X("12 Penjelas: ke bunga betina", { sisip: true, m: "penjelas", teks: [LB(0.2, 9, "BETINA")] }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); bB.userData.serbuk(0); },
    (s, u) => { const a = kepalaBunga(bJ), b = kepalaBunga(bB), l = a.clone().lerp(b, ss(u)); return { p: l.clone().add(v3(0, 0.5, 1.9)), l, mm: 32, gg: 0.03 }; });
  X("13 Penjelas: lebah klanceng mengantar serbuk", { sisip: true, m: "penjelas", teks: [LB(0.3, 9, "LEBAH KLANCENG")] }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); bB.userData.serbuk(ss((s - 1.4) / 0.8));
      const a = kepalaBunga(bJ).add(v3(0, 0.06, 0)), b = kepalaBunga(bB).add(v3(0, 0.06, 0)), w = ss((s - 0.5) / 1.4); B.kwM.visible = true; B.kwM.userData.update(t, { mode: "kerubung", pusat: a.clone().lerp(b, w).add(v3(0, 0.12 * Math.sin(P * w), 0)), r: 0.02, h: 0.02, n: 1 }); },
    (s, u) => { const a = kepalaBunga(bJ), b = kepalaBunga(bB), l = a.clone().lerp(b, ss((s - 0.5) / 1.4)); return { p: l.clone().add(v3(0, 0.4, 1.6)), l: l.clone().add(v3(0, -0.02, 0)), mm: 32, gg: 0.03 }; });
  X("14 Lebah hinggap di jari Wulan", { set: MUDA, teks: [LB(0.3, 9, "NGGAK NYENGAT")] }, (s, t) => { ada(wl, "senang"); const uj = GL.tunjukLebah(wl, t, s + 0.6, o(-2.0, 0.75, 0)); B.kw.visible = true; B.kw.userData.update(t, { mode: "kerubung", pusat: uj.clone().add(v3(0, 0.015, 0)), r: 0.004, h: 0.003, n: 1 }); },
    (s, u) => { const h = kp(wl); return { p: h.clone().add(v3(-0.25, lerp(-0.35, -0.12, ss(u)), 0.95)), l: h.clone().add(v3(-0.08, lerp(-0.28, -0.08, ss(u)), 0.1)), mm: 34, gg: 0.06 }; });
  X("15 Penjelas: mak comblang melon", { sisip: true, m: "penjelas", teks: [GM(0.2, 9, "MAK COMBLANG!", "#ffd21a")] }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); bB.userData.serbuk(1); bB.userData.bakal.scale.setScalar(1 + 1.6 * ss((s - 0.4) / 1.4));
      const a = kepalaBunga(bJ).add(v3(0, 0.08, 0)), b = kepalaBunga(bB).add(v3(0, 0.08, 0)), w = 0.5 - 0.5 * Math.cos(s * 3); B.kwM.visible = true; B.kwM.userData.update(t, { mode: "kerubung", pusat: a.clone().lerp(b, w).add(v3(0, 0.1 * Math.sin(P * w), 0)), r: 0.03, h: 0.02, n: 2 }); },
    orbit(() => v3(0, 0.5, 120), 1.6, -0.5, 0.45, 0.95, 0.85, 30));
  X("16 Ini namanya penyerbukan", { set: MUDA, teks: [GM(0.2, 9, "PENYERBUKAN", "#ffffff")] }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(0.3, 0.6, ss(u)), lerp(0.55, 2.3, ss(u)), lerp(-1.55, 1.4, ss(u))), l: v3(0.1, lerp(0.25, 0.2, ss(u)), lerp(-2.4, -5, ss(u))), mm: 30, gg: 0.04 }));
  X("17 Belum berbunga, lebah bingung", { set: MUDA, lebah: () => ({ mode: "kerubung", pusat: v3(0.3, 0.65, -2.8), r: 1.1, h: 0.35, n: 22 }) }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(-3.0, -0.6, ss(u)), 0.48, -1.35), l: v3(lerp(-1.0, 1.4, ss(u)), 0.45, -3.0), mm: 28, gg: 0.04 }));
  X("18 Lebah kabur kelaparan, Wulan cemas", { set: MUDA, lebah: () => ({ mode: "jalur", dari: v3(-1.9, 0.75, -0.3), ke: [v3(-2.6, 1.8, 1.2), v3(-4.5, 3.6, 3.5)], v: 1.3, n: 26 }) }, (s, t) => { diri(wl, -1.15, 0.75, -0.5, t, "cemas"); wl.lihat(v3(-3.5, 3.2, 2.6)); },
    (s, u) => ({ p: v3(-0.6, lerp(1.0, 2.0, ss(u)), 3.1), l: v3(-1.6, lerp(1.25, 1.7, ss(u)), 0.5), mm: 28, gg: 0.05 }));
  X("19 Menanam kenikir di pinggir kebun", { set: Object.assign({}, MUDA, { kenikir: 0.05 }) }, (s, t) => { S.atur(Object.assign({}, MUDA, { kenikir: 0.05 + 0.95 * ss(s / 2.4) })); ada(wl, "senang"); GL.tanam(wl, t, s, o(-2.52, -0.55, P), { target: v3(-2.52, 0, -1.2), B: B.bibitK }); },
    (s, u) => ({ p: v3(lerp(-0.62, -0.42, ss(u)), 1.25, -0.85), l: v3(-2.52, 0.55, -0.95), mm: 28, gg: 0.05 }));
  X("20 Warung lebah", { set: MUDA_K, teks: [LB(0.15, 9, "WARUNG LEBAH")], lebah: () => ({ mode: "kerubung", pusat: v3(0.0, 0.78, -1.25), r: 0.35, h: 0.12, n: 26 }) }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(0.35, 0.2, ss(u)), 0.86, lerp(-0.45, -0.55, ss(u))), l: v3(0.0, 0.72, -1.25), mm: 30, gg: 0.03 }));
  X("21 Dua puluh kotak di dekat kenikir (derek naik)", { set: MUDA_K, lebah: () => ({ mode: "kerubung", pusat: v3(-1, 0.85, -1.2), r: 2.5, h: 0.3, n: 30 }) }, (s, t) => { ada(wl, "senang"); GL.angkatKotak(wl, s, Object.assign(o(-4.05, 0.85, P / 2), { jalan: true }), { kotak: B.kotak1 }); B.kotak1.userData.buka(0); },
    (s, u) => { const h = wl.root.position; return { p: v3(h.x + 1.2, lerp(1.3, 3.6, ss(u)), h.z + lerp(2.6, 3.4, ss(u))), l: v3(h.x + 0.4, lerp(1.0, 0.4, ss(u)), h.z - 0.6), mm: 30, gg: 0.05 }; });
  X("22 Melon mekar, kotak didorong ke tengah", { set: MEKAR, lebah: kebunLebah({ n: 40 }) }, (s, t) => { S.kotak.forEach((k, i) => { if (i % 4 === 0) k.visible = false; }); ada(wl, "senang"); dorong(wl, s, Object.assign(o(-6.4, -3.15, P / 2), { gaya: "santai" }), "kotak"); },
    (s, u) => { const h = wl.root.position; return { p: v3(h.x + 3.2, 1.15, h.z + 0.45), l: v3(h.x + 0.3, 1.0, h.z), mm: 30, gg: 0.05 }; });

  // ===== DEMO 2: rintangan semut + kaleng air =====
  const KI = 5, kx = () => kotakDi(KI).position.x, kz = () => kotakDi(KI).position.z;
  X("23 Musim hujan", { w: "hujan", m: "hujan", hujan: 0.8, set: HUJAN }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(-2.6, -2.2, ss(u)), 0.5, lerp(0.4, 0.1, ss(u))), l: v3(1.0, 0.6, -6), mm: 26, gg: 0.05 }));
  const jalurSemut = () => { const x = kx(), z = kz(); return [v3(x - 0.9, 0.005, z + 0.17), v3(x + 0.1, 0.005, z + 0.17), v3(x + 0.18, 0.02, z + 0.11), v3(x + 0.18, 0.5, z + 0.11), v3(x + 0.12, 0.54, z + 0.15), v3(x + 0.02, 0.6, z + 0.155)]; };
  X("24 Semut merah naik kaki kotak", { w: "hujan", m: "hujan", hujan: 0.5, set: HUJAN }, (s, t) => { B.semut.visible = true; B.semut.userData.update(t, { jalur: jalurSemut(), maju: 0.35 + 0.65 * ss(s / 2.0) }); },
    (s, u) => { const x = kx(), z = kz(); return { p: v3(x + 0.6, lerp(0.22, 0.42, ss(u)), z + 0.02), l: v3(x + 0.18, lerp(0.06, 0.45, ss(u)), z + 0.13), mm: 32, gg: 0.03 }; });
  X("25 Lebah ngumpet, bunga nganggur", { w: "hujan", m: "hujan", hujan: 0.5, set: HUJAN, lebah: (s) => (s < 1.2 ? { mode: "ngumpet", dari: kotakDi(KI).localToWorld(kotakDi(KI).userData.pintu.clone()), n: 12 } : null) }, (s, t) => { B.semut.visible = true; B.semut.userData.update(t, { jalur: jalurSemut(), maju: 1 }); },
    (s, u) => { if (s < 1.2) { const p = kotakDi(KI).localToWorld(kotakDi(KI).userData.pintu.clone()); return { p: p.clone().add(v3(0.15, 0.08, 0.55)), l: p, mm: 32, gg: 0.03 }; } return { p: v3(-0.9, 0.62, -2.95), l: v3(-0.6, 0.45, -3.9), mm: 34, gg: 0.03 }; });
  X("26 Wulan ngusir semut, tangan bentol", { w: "hujan", m: "hujan", hujan: 0.6, set: HUJAN }, (s, t) => { ada(wh, s > 1.1 ? "sakit" : "serius"); GL.kibasSemut(wh, t, s, o(kx() + 0.68, kz() + 0.02, -P / 2), { ke: v3(kx() + 0.2, 0.42, kz() + 0.08) }); B.semut.visible = true; B.semut.userData.update(t, { jalur: jalurSemut(), maju: 1 });
      const w = ss((s - 0.9) / 0.6); B.bentol.visible = w > 0.05; wh.root.updateMatrixWorld(true); B.bentol.children.forEach((b, i) => { const tl = wh.J["tangan" + (i % 2 ? "L" : "R")]; b.position.copy(tl.localToWorld(v3(0.012 * (i < 2 ? 1 : -1), -0.05, 0.022))); b.scale.setScalar(Math.max(0.01, w)); }); },
    (s, u) => ({ p: v3(kx() - lerp(0.8, 0.7, ss(u)), 1.12, kz() - lerp(0.95, 0.8, ss(u))), l: v3(kx() + 0.45, 0.78, kz() - 0.05), mm: 30, gg: 0.05 }));   // dari seberang kotak: wajah Wulan & tangan bentol terlihat
  X("27 Kaki kotak ditaruh di kaleng air", { w: "hujan", m: "hujan", hujan: 0.35, set: HUJAN }, (s, t) => { const k5 = kotakDi(KI), x = k5.position.x, z = k5.position.z; ada(wh, "serius");
      if (s < 1.35) { GL.angkatKotak(wh, t, o(x + 0.44, z, -P / 2), { kotak: k5, turun: lerp(0.42, 0.5, ss(s / 0.4)) }); k5.userData.kaleng(false);
        k5.rotation.set(0, 0, 0); k5.position.addScaledVector(GL.maju(wh), 0.02); k5.updateMatrixWorld(true); const c = k5.position.clone().add(v3(0, 0.62, 0));   // kotak tetap sejajar celah: pegang sisi pendek
        for (const [sd, sx] of [["L", 1], ["R", -1]]) { cekam(wh, sd, c.clone().add(GL.aL(wh, sx * 0.165, -0.02, 0)), GL.aL(wh, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(wh, sd, 0.5, 0.7, 0.3); } }
      else { k5.position.set(x, 0, z); k5.rotation.set(0, 0, 0); k5.userData.kaleng(true); diri(wh, x + 0.68, z + 0.02, -P / 2, t, "senang"); wh.lihat(v3(x, 0.1, z)); } },
    (s, u) => { const x = S.POS_TENGAH[KI][0], z = S.POS_TENGAH[KI][1]; return { p: v3(x - lerp(1.5, 1.3, ss(u)), lerp(0.55, 0.6, ss(u)), z + 0.05), l: v3(x, 0.45, z + 0.15), mm: 28, gg: 0.04 }; });
  X("28 Semut nggak bisa nyeberang air", { w: "mendung", m: "redup", set: Object.assign({}, HUJAN, { kaleng: true }) }, (s, t) => { const x = kx(), z = kz(); B.semut.visible = true; B.semut.userData.update(t, { jalur: [v3(x - 0.7, 0.005, z + 0.18), v3(x + 0.12, 0.005, z + 0.19), v3(x + 0.24, 0.11, z + 0.17)], maju: 1, balik: 2 }); },
    (s, u) => { const x = kx(), z = kz(); return { p: v3(x + lerp(0.75, 0.55, ss(u)), lerp(0.32, 0.26, ss(u)), z + 0.06), l: v3(x + 0.2, 0.07, z + 0.12), mm: 30, gg: 0.03 }; });
  X("29 Besoknya, lebah keluar lagi", { w: "pagi", set: Object.assign({}, KAL, { basah: 0.3 }), lebah: () => ({ mode: "jalur", dari: kotakDi(KI).localToWorld(kotakDi(KI).userData.pintu.clone()), ke: [kotakDi(KI).localToWorld(v3(0.4, 0.4, 1.2)), v3(2, 1.2, -4)], v: 0.8, n: 34 }) }, (s, t) => {},
    (s, u) => { const p = kotakDi(KI).localToWorld(kotakDi(KI).userData.pintu.clone()); return { p: p.clone().add(v3(0.45, lerp(0.3, 0.15, ss(u)), lerp(1.6, 0.9, ss(u)))), l: p, mm: 28, gg: 0.04 }; });
  X("30 Makin gacor! (derek naik)", { w: "pagi", m: "sorot", set: KAL, teks: [GM(0.15, 9, "GACOR!", "#ffd21a")], lebah: kebunLebah({ pusat: v3(-0.5, 0.75, -4.6), r: 3.2, n: 70 }) }, (s, t) => { ada(wl, "girang"); GH.rentang(wl, t, s, o(-1.15, -3.15, 0.15)); },
    (s, u) => ({ p: v3(lerp(-0.85, -0.35, ss(u)), lerp(0.75, 4.6, ss(u)), lerp(-1.4, 0.2, ss(u))), l: v3(-1.1, lerp(1.35, 0.6, ss(u)), lerp(-3.15, -4.4, ss(u))), mm: lerp(30, 26, ss(u)), gg: 0.05 }));

  // ===== DEMO 3: lompat waktu + gagal pertama =====
  const GBK = v3(-10.25, 0, -4.55);   // depan rak, menghadap +Z
  X("31 Tabungan ludes: kaleng kosong", { w: "senja", m: "sedih", set: KAL }, (s, t) => { S.kaleng.visible = false; ada(wl, s > 0.5 ? "sedih" : "cemas"); GH.angkatEs(wl, t, 0.6, o(GBK.x, GBK.z), { es: B.kaleng });
      { const c = B.kaleng.position.clone().add(v3(0, 0.07, 0)); B.kaleng.rotation.x = P * ss(s / 0.5); B.kaleng.updateMatrixWorld(true); B.kaleng.position.copy(c).sub(v3(0, 0.07, 0).applyQuaternion(B.kaleng.quaternion));   /* dibalik di titik tengah, bukan di dasar */
        for (const [sd, sx] of [["L", 1], ["R", -1]]) cekam(wl, sd, c.clone().add(GL.aL(wl, sx * 0.08, 0, 0)), GL.aL(wl, -sx, 0, 0), v3(0, 1, 0).addScaledVector(GL.maju(wl), 0.3), 0, 0.06); }   /* telapak di sisi kaleng (r 6 cm) */ },
    (s, u) => { const h = kp(wl); return { p: v3(GBK.x + 0.35, lerp(1.25, 1.5, ss(u)), GBK.z + lerp(1.0, 1.45, ss(u))), l: v3(GBK.x - 0.05, lerp(1.25, h.y - 0.05, ss(u)), GBK.z + 0.2), mm: 30, gg: 0.05 }; });
  X("32 Subuh jualan kue keliling", { w: "subuh", m: "redup", isi: 1.5 }, (s, t) => { ada(wl, "senang"); const x = 18.6 + 0.62 * s * 0.6;
      if (s < 1.3) GL.bawaTampah(wl, s, Object.assign(o(18.6, 5.0, P / 2), { jalan: true, gaya: "santai" }), { tampah: B.tampah }); else GL.sodorKue(wl, t, s - 1.3, o(18.6 + 0.62 * 1.3, 5.0, 0.6), { tampah: B.tampah, kue: B.kue });
      diri(wg[0], 19.9, 6.3, had(19.9, 6.3, 19.4, 5.0), t, "senang"); wg[0].lihat(kp(wl)); diri(wg[1], 20.8, 6.0, had(20.8, 6.0, 19.4, 5.0), t + 0.7, "kalem"); wg[1].lihat(B.tampah.position); },
    (s, u) => ({ p: v3(lerp(17.4, 18.2, ss(u)), 1.4, 8.0), l: v3(lerp(18.9, 19.5, ss(u)), 1.1, 5.2), mm: 30, gg: 0.05 }));
  X("33 Sebulan kemudian (siang-malam berganti)", { w: "siang", w2: "malam", wk: (s, u) => Math.abs(Math.sin(u * P * 1.5)), set: Object.assign({}, BUAH, { buah: 0.1 }) }, (s, t) => { S.atur(Object.assign({}, BUAH, { buah: 0.15 + 0.85 * ss(s / 1.3), bunga: 0.6 * (1 - ss(s / 1.3)) })); },
    cam([1.5, 3.4, 1.6], [1.5, 3.5, 1.4], [1.0, 0.3, -6.5], [1.0, 0.3, -6.5], 28, 28));
  const TH = v3(-2.0, 0.2, -2.25);
  X("34 Melonnya gede-gede!", { set: BUAH, m: "sorot", teks: [GM(0.5, 9, "GEDE-GEDE!", "#7aff7a")] }, (s, t) => { taruh(B.tanH, TH.x, TH.y, TH.z - 0.38, 0.4); B.tanH.userData.set({ daun: 0.7, bunga: 0, buah: 1.5, jenis: "mulus" }); B.tanH.userData.buahObj.position.set(-0.08, 0, -0.24);   // buah di sisi kamera, tidak tertutup daun
      if (s < 0.75) { ada(wl, "kaget"); GerakX.jongkokRaih(wl, t, Object.assign(o(-2.0, -1.45, P), { turun: 0.6, target: v3(TH.x - 0.05, 0.4, TH.z - 0.55), raih: ss(s / 0.4), lihat: v3(TH.x - 0.05, 0.3, TH.z - 0.6) })); }
      else { ada(wl, "girang"); GA.diri(wl, t, o(-2.0, -1.45, P)); J.naik(wl, 0.12 * Math.abs(Math.sin((s - 0.75) * 6))); wl.lihat(v3(TH.x - 0.05, 0.35, TH.z - 0.6)); } },
    (s, u) => ({ p: v3(-2.35, lerp(0.95, 1.0, ss(u)), lerp(-3.4, -3.5, ss(u))), l: v3(-2.12, lerp(0.42, 0.55, ss(u)), -2.0), mm: 26, gg: 0.05 }));
  X("35 Tengkulak datang, melon mulus diborong", { set: BUAH }, (s, t) => { S.atur(Object.assign({}, BUAH, { panen: 0.6 * ss(s / 2.4) })); const x = s < 1.3 ? lerp(3.5, -6.4, ss(s / 1.3)) : -6.4; taruh(S.pikap, x, 0, lerp(3.0, 1.15, ss((s - 0.6) / 0.7)), P);
      if (s > 1.3) { ada(tg, "kalem"); GI.bawaDua(tg, s - 1.3, Object.assign(o(-4.6, -1.0, had(-4.6, -1.0, -6.4, 1.15)), { jalan: true }), { benda: B.mMulus, turun: 0.4, maju: 0.42 }); } },
    (s, u) => ({ p: v3(lerp(-1.4, -1.9, ss(u)), 1.45, lerp(5.4, 4.8, ss(u))), l: v3(lerp(-3.0, -5.4, ss(u)), 0.9, lerp(2.2, 0.0, ss(u))), mm: 26, gg: 0.05 }));
  X("36 Tiga ratus yang bengkok dicuekin", { m: "redup", set: Object.assign({}, BUAH, { panen: 1, tumpuk: 0.05 }) }, (s, t) => { S.atur(Object.assign({}, BUAH, { panen: 1, tumpuk: 0.2 + 0.8 * ss(s / 1.5) })); taruh(S.pikap, -6.4, 0, 1.15, P);
      diri(tg, -8.15, -4.1, had(-8.15, -4.1, T.tumpuk.x, T.tumpuk.z), t, "datar"); GH.geleng(tg, s, 1); tunjuk(tg, "R", T.tumpuk.clone().add(v3(0, 0.2, 0)), ss(s / 0.4)); diri(wl, -10.05, -3.0, had(-10.05, -3.0, T.tumpuk.x, T.tumpuk.z), t, s > 0.7 ? "sedih" : "kalem"); wl.lihat(T.tumpuk); },
    (s, u) => ({ p: v3(lerp(-9.0, -9.2, ss(u)), lerp(1.9, 1.35, ss(u)), lerp(-2.3, -2.7, ss(u))), l: v3(T.tumpuk.x + 0.05, lerp(1.0, 0.45, ss(u)), T.tumpuk.z), mm: 28, gg: 0.04 }));   // depan, sedikit kanan: gunung melon tak tertutup dinding pendek
  const bak = () => { S.pikap.updateMatrixWorld(true); return S.pikap.localToWorld(S.pikap.userData.bak.clone()); };
  X("37 Laku tujuh ratus buah", { set: PANEN, teks: [HIT(0.2, 9, "Laku <b>700</b> buah"), SIM()] }, (s, t) => { taruh(S.pikap, -6.4, 0, 1.15, P); const b = bak(); taruh(B.melonPikap, b.x, b.y, b.z, 0); diri(tg, -3.95, 0.85, -P / 2 - 0.25, t, "senang"); tg.lihat(bak()); },
    (s, u) => { const b = bak(); return { p: b.clone().add(v3(1.2, lerp(0.6, 1.6, ss(u)), 1.9)), l: b.clone().add(v3(0, 0.2, 0)), mm: 30, gg: 0.04 }; });
  X("38 Satu buah sepuluh ribu", { set: PANEN, teks: [HIT(0.1, 9, "× <b>Rp10.000</b>"), SIM()] }, (s, t) => { taruh(S.pikap, -6.4, 0, 1.15, P); ada(tg, "senang"); GH.sodorUang(tg, t, s, o(-7.6, -1.3, had(-7.6, -1.3, -8.4, -2.3)), { uang: B.uang }); diri(wl, -8.4, -2.3, had(-8.4, -2.3, -7.6, -1.3), t, "senang"); GA.terima(wl, t, ss((s - 0.4) / 0.4), o(-8.4, -2.3, had(-8.4, -2.3, -7.6, -1.3))); wl.lihat(B.uang.position); },
    (s, u) => ({ p: v3(lerp(-6.5, -6.6, ss(u)), 1.5, lerp(-2.0, -2.1, ss(u))), l: v3(-8.1, 1.2, -1.9), mm: 30, gg: 0.05 }));
  X("39 Dapat tujuh juta", { w: "senja", m: "senja", isi: 0.6, sisip: true, set: PANEN, teks: [HIT(0.1, 9, "= <b>Rp7.000.000</b>"), SIM()] }, (s, t) => { tulisBuku(BK.rugi, 1, ss(s / 0.8)); diBuku(wl, t, s); }, bukuDekat(-0.06, -0.02, 0.42, 0.34));
  X("40 Modal sembilan juta, tekor dua juta", { w: "senja", m: "sedih", isi: 0.5, set: PANEN, teks: [GM(0.9, 9, "−Rp2.000.000", "#ff4a4a")] }, (s, t) => { tulisBuku(BK.rugi, s < 0.9 ? 2 : 3, s < 0.9 ? ss(s / 0.8) : 1, 0, s > 0.9); bukuDiMeja(); ada(wl, "sedih"); GH.tulis(wl, t, 0.3, { meja: mejaRef, naik: 0.21, jarak: 0.44 }); B.pulpen.visible = false; { mejaRef.updateMatrixWorld(true); const m = mejaRef.localToWorld(v3(0, 0.55, 0)); cekam(wl, "L", m.clone().add(v3(0.2, 0.01, -0.1)), v3(0, -1, 0), v3(-0.3, 0, 1), 0, 0.07); jari(wl, "L", 0.06, 0.08, 0.1); cekam(wl, "R", m.clone().add(v3(-0.14, 0.04, -0.06)), v3(0, -1, 0), v3(0.3, 0, 1), 0, 0.07); jari(wl, "R", 0.06, 0.08, 0.1); }   /* dua tangan lemas di atas buku */ },
    keWajah(wl, 1.7, 1.4, 30, 0.35, -0.15));
  X("41 Anehnya, yang bengkok semua di sisi timur", { w: "senja", m: "senja", set: PANEN }, (s, t) => { diri(wl, -8.45, -3.0, P / 2 - 0.2, t, "curiga"); wl.lihat(v3(6, 0.4, -6)); },
    (s, u) => ({ p: v3(lerp(-1.0, 5.2, ss(u)), 1.25, -1.3), l: v3(lerp(0.5, 6.4, ss(u)), 0.25, -4.6), mm: 28, gg: 0.04 }));
  X("42 Di balik pagar Pak Harjo menyemprot", { w: "senja", m: "senja", set: PANEN }, (s, t) => { ada(hj, "kalem"); GL.semprot(hj, t, s, o(9.6, -4.65, P), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut, ke: v3(9.6, 0.25, -5.4), kuat: 0.7, angin: v3(-0.6, 0, 0) }); },
    (s, u) => ({ p: v3(lerp(7.0, 7.3, ss(u)), lerp(0.8, 2.0, ss(u)), lerp(-6.5, -6.7, ss(u))), l: v3(9.5, 1.0, -5.0), mm: 30, gg: 0.04 }));

  // ===== DEMO 4: penemuan puding =====
  X("43 Seminggu numpuk (hari berganti)", { w: "siang", w2: "malam", wk: (s, u) => Math.abs(Math.sin(u * P * 1.2)), m: "redup", set: PANEN }, (s, t) => {},
    cam([-8.3, 1.2, -3.2], [-8.3, 1.2, -3.25], [T.tumpuk.x, 0.3, T.tumpuk.z], [T.tumpuk.x, 0.3, T.tumpuk.z], 30, 30));
  X("44 Melon bengkok kebanyakan busuk", { m: "redup", set: Object.assign({}, PANEN, { busuk: 1 }), lalat: () => ({ mode: "kerubung", pusat: T.tumpuk.clone().add(v3(0, 0.45, 0)), r: 0.35, h: 0.15, n: 14 }) }, (s, t) => { ada(wl, s > 0.6 ? "sakit" : "kaget"); GA.diri(wl, t, o(-9.05, -4.3, had(-9.05, -4.3, -9.9, -3.55))); tutupHidung(wl, ss((s - 0.4) / 0.4)); wl.lihat(T.tumpuk); },
    (s, u) => ({ p: v3(lerp(-9.95, -9.9, ss(u)), lerp(1.42, 1.38, ss(u)), lerp(-2.95, -3.05, ss(u))), l: v3(-9.4, 0.88, -4.6), mm: 28, gg: 0.04 }));   // Wulan di sisi kanan gubuk, gunung melon di belakangnya
  const MW = () => v3(T.meja.x, T.meja.y + 0.002, T.meja.z), WM = [T.meja.x, T.meja.z + 0.52];
  X("45 Wulan belah yang masih bagus", { m: "hangat", set: Object.assign({}, PANEN, { busuk: 1 }) }, (s, t) => { ada(wl, "serius"); GL.belah(wl, t, s, o(...WM, P), { meja: MW(), pisau: B.pisau, melon: B.mBengkok, belahan: B.belah, talenan: B.talenan }); },
    (s, u) => ({ p: v3(T.meja.x + lerp(0.62, 0.55, ss(u)), 1.12, T.meja.z - lerp(0.5, 0.42, ss(u))), l: v3(T.meja.x - 0.02, 0.88, T.meja.z + 0.12), mm: 30, gg: 0.04 }));   // dari samping kanan depan: bilah pisau terlihat
  X("46 Plot twist: manisnya sama aja!", { m: "sorot", set: Object.assign({}, PANEN, { busuk: 1 }), teks: [LB(0.1, 9, "PLOT TWIST")] }, (s, t) => { taruh(B.talenan, T.meja.x - 0.02, T.meja.y, T.meja.z, P); B.belah.forEach((b, i) => taruh(b, T.meja.x + (i ? 0.12 : -0.12), T.meja.y + 0.022, T.meja.z, 0, 0, (i ? -1 : 1) * P / 2 * 0)); ada(wl, s < 0.9 ? "kalem" : s < 1.5 ? "kaget" : "girang"); GI.gigit(wl, t, s * 0.9, o(...WM, P), { benda: B.potong }); },
    (s, u) => { if (s < 0.75) return { p: v3(T.meja.x + 0.15, T.meja.y + 0.32, T.meja.z - 0.3), l: v3(T.meja.x, T.meja.y + 0.05, T.meja.z), mm: 32, gg: 0.03 }; const h = kp(wl); return { p: h.clone().add(v3(0.35, -0.12, lerp(-1.3, -1.1, ss(u)))), l: h.clone().add(v3(0, -0.1, 0)), mm: 32, gg: 0.05 }; });
  X("47 Dihancurin, dicampur madu lebahnya", { m: "hangat", set: PANEN }, (s, t) => { const m = taruh(B.mangkuk, T.meja.x - 0.1, T.meja.y, T.meja.z, 0); ada(wl, "senang"); if (s < 1.0) GL.aduk(wl, t, s, o(...WM, P), { mangkuk: m, sendok: B.sendok }); else GL.tuang(wl, t, s - 1.0, o(...WM, P), { toples: B.toples, ke: m.position.clone().add(v3(0, 0.13, 0)) }); },
    (s, u) => ({ p: v3(T.meja.x + 0.45, lerp(1.6, 1.55, ss(u)), T.meja.z - 0.85), l: v3(T.meja.x - 0.1, T.meja.y + 0.3, T.meja.z + 0.15), mm: 30, gg: 0.03 }));
  X("48 Jadi puding melon", { m: "hangat", set: PANEN, teks: [GM(0.1, 9, "PUDING MELON", "#9aff6a")] }, (s, t) => { taruh(B.deret, T.meja.x, T.meja.y, T.meja.z, 0); },
    (s, u) => ({ p: v3(T.meja.x + lerp(-0.3, 0.2, ss(u)), T.meja.y + 0.22, T.meja.z + 0.5), l: v3(T.meja.x, T.meja.y + 0.04, T.meja.z), mm: 32, gg: 0.03 }));
  X("49 Dijual di gerbang pabrik", { set: PANEN }, (s, t) => { B.hemi.visible = true; ada(wl, "senang"); if (s < 1.0) dorong(wl, s, Object.assign(o(55.3, 1.0, P / 2), { gaya: "santai" }), "cool"); else { taruh(S.gerobak, 57.0, 0, 1.0, 0); S.gerobak.userData.cool.visible = true; GI.tepuk(wl, t, s, o(58.2, 1.35, P), { titik: v3(58.2, 0.78, 0.6), s: "R" }); } taruh(B.mejaK, 58.2, 0, 0.6, 0); taruh(B.deret, 58.2, 0.76, 0.6, 0).scale.setScalar(0.6); },
    (s, u) => ({ p: v3(lerp(53.0, 54.2, ss(u)), 1.35, lerp(4.6, 4.2, ss(u))), l: v3(lerp(56.2, 58.0, ss(u)), 0.95, 0.8), mm: 30, gg: 0.05 }));
  X("50 Eh, auto diantre temen-temen lamanya!", { set: PANEN, teks: [GM(0.6, 9, "AUTO DIANTRE!", "#ffd21a")] }, (s, t) => { B.hemi.visible = true; taruh(B.mejaK, 58.2, 0, 0.6, 0); taruh(B.deret, 58.2, 0.76, 0.6, 0).scale.setScalar(0.6); taruh(S.gerobak, 57.0, 0, 1.0, 0); S.gerobak.userData.cool.visible = true;
      diri(wl, 58.2, 0.05, 0, t, "girang"); GH.sodorUang(wl, t, (s * 1.2) % 1.1, o(58.2, 0.05, 0), { uang: B.cup }); B.cup.scale.setScalar(1);
      bu.forEach((k, i) => { const x = 58.35 + i * 0.12, z = 1.35 + i * 0.62 - Math.max(0, 0.6 - s) * 0.8; diri(k, x, z, had(x, z, 58.2, 0.05), t + i, i ? "senang" : "girang"); k.lihat(kp(wl)); }); },
    (s, u) => ({ p: v3(lerp(56.4, 55.4, ss(u)), lerp(1.6, 2.4, ss(u)), lerp(4.6, 6.6, ss(u))), l: v3(58.5, 1.0, 1.4), mm: 28, gg: 0.05 }));

  // ===== DEMO 5: penyebab, naik, rekap, penutup =====
  X("51 Wulan cek sisi yang bengkok", { set: PANEN }, (s, t) => { taruh(S.gerobak, 5.0, 0, -0.55, 0.3); S.gerobak.userData.cool.visible = false; taruh(B.mati, 6.65, 0.01, -1.55, 0); ada(wl, s > 0.8 ? "kaget" : "curiga"); GerakX.jongkokRaih(wl, t, Object.assign(o(6.6, -0.9, P), { turun: ss(s / 0.6) * 0.85, target: v3(6.65, 0.03, -1.55), raih: ss((s - 0.5) / 0.4), lihat: v3(6.65, 0, -1.55) })); },
    (s, u) => ({ p: v3(lerp(6.0, 6.05, ss(u)), lerp(0.6, 0.42, ss(u / 0.6)), lerp(-1.88, -1.84, ss(u))), l: v3(6.6, lerp(1.15, 0.5, ss(u / 0.6)), -1.0), mm: 22, gg: 0.04 }));
  X("52 Obat semprot Pak Harjo kebawa angin", { set: PANEN, teks: [LB(0.3, 9, "← KEBAWA ANGIN")] }, (s, t) => { ada(hj, "kalem"); GL.semprot(hj, t, s, o(9.1, -1.55, -P / 2 + 0.3), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut2, ke: v3(8.2, 0.45, -1.3), angin: v3(-1.6, 0.25, -0.2), jauh: 1.6, ayun: 0.12, skala: 1.7 }); diri(wl, 6.5, -0.9, P / 2 + 0.3, t, "kaget"); wl.lihat(v3(8, 1.0, -1.8)); },
    (s, u) => ({ p: v3(lerp(7.6, 6.9, ss(u)), 1.5, lerp(1.9, 1.7, ss(u))), l: v3(lerp(8.5, 7.4, ss(u)), 1.0, -1.5), mm: 26, gg: 0.04 }));
  X("53 Penjelas: bunga kurang serbuk", { sisip: true, m: "penjelas", teks: [LB(0.3, 9, "SERBUK SEDIKIT")] }, (s, t) => { bJ.userData.mekar(1); bB.userData.mekar(1); bB.userData.serbuk(0.15); bB.userData.bakal.scale.setScalar(1); },
    (s, u) => { const h = kepalaBunga(bB); return { p: h.clone().add(v3(lerp(-0.2, 0.05, ss(u)), lerp(0.45, 0.3, ss(u)), lerp(0.8, 0.55, ss(u)))), l: h, mm: 34, gg: 0.03 }; });
  X("54 Penjelas: buahnya jadi bengkok", { sisip: true, m: "penjelas", teks: [LB(0.2, 9, "BENGKOK")] }, (s, t) => { bJ.visible = bB.visible = false; S.penjelas.melon.visible = true; S.penjelas.mBengkok.rotation.set(0, P / 2, 0.4); S.penjelas.mBengkok.scale.set(1.28, 0.74, 0.95); },
    orbit(() => v3(0, 0.55, 120.2), 2.3, -0.45, 0.3, 1.0, 0.85, 30));
  X("55 Lebah liar juga mati di kebun Pak Harjo", { set: Object.assign({}, PANEN, { harjoBuah: 0.15 }) }, (s, t) => { ada(hj, "kalem"); GL.semprot(hj, t, s, o(12.0, -4.65, P), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut, ke: v3(12.0, 0.25, -5.4) });
      taruh(B.jatuh, 0, 0, 0); B.jatuh.children.forEach((b) => { const f = cl((s - b.userData.f * 1.6) / 0.5, 0, 1); b.position.set(11.0 + b.userData.x, lerp(1.1, 0.42, f * f), -3.9 + b.userData.z); b.rotation.set(f * 6, 0, f * 3); }); },
    (s, u) => ({ p: v3(lerp(10.0, 10.3, ss(u)), 1.35, lerp(-6.6, -6.8, ss(u))), l: v3(11.5, 0.85, -4.5), mm: 28, gg: 0.04 }));
  X("56 Melonnya jarang jadi", { m: "redup", set: Object.assign({}, PANEN, { harjoBuah: 0.12 }) }, (s, t) => { ada(hj, "cemas"); GL.garuk(hj, t, s, o(12.0, -4.65, P)); GL.punggung(hj, B.tangki); hj.lihat(v3(12, 0.2, -5.4)); },
    (s, u) => ({ p: v3(12.5, lerp(2.5, 2.3, ss(u)), lerp(-7.3, -7.1, ss(u))), l: v3(12.0, 1.05, -4.75), mm: 30, gg: 0.04 }));
  X("57 Skill issue", { m: "redup", set: Object.assign({}, PANEN, { harjoBuah: 0.12 }), teks: [GM(0.1, 9, "SKILL ISSUE", "#ff6a4a")] }, (s, t) => { diri(hj, 12.0, -4.65, 0.2, t, "bengong"); GL.punggung(hj, B.tangki); },
    keWajah(hj, 1.45, 1.25, 32, 0.1, -0.05));
  X("58 Musim berikutnya: tanam bibit di lahan baru", { set: Object.assign({}, M2, { daun: 0.9 }) }, (s, t) => { ada(wl, "senang"); GL.tanam(wl, t, s + 0.6, o(-3.0, -13.6, P), { target: v3(-3.0, 0.2, -14.35), B: B.bibit }); },
    (s, u) => ({ p: v3(lerp(-1.85, -1.75, ss(u)), 0.9, -14.85), l: v3(-3.0, lerp(0.7, 1.0, ss(u)), -13.65), mm: 28, gg: 0.04 }));
  X("59 Seribu enam ratus pohon (drone)", { set: M2, teks: [GM(0.2, 9, "1.600 POHON", "#ffffff")], lebah: kebunLebah({ pusat: v3(0, 0.8, -10), r: 6, n: 70 }) }, (s, t) => {},
    (s, u) => ({ p: v3(lerp(-3, 3, ss(u)), lerp(10, 13, ss(u)), lerp(5, 7, ss(u))), l: v3(0, 0, -10), mm: 30, gg: 0.04 }));
  X("60 Harjo masih nyemprot, Wulan santai", { set: M2 }, (s, t) => { if (s < 1.2) { ada(hj, "kalem"); GL.semprot(hj, t, s, o(9.6, -4.65, P), { tangki: B.tangki, tongkat: B.tongkat, kabut: B.kabut, ke: v3(9.6, 0.25, -5.4) }); }
      else { const m = taruh(B.mangkuk, T.meja.x - 0.1, T.meja.y, T.meja.z, 0); ada(wl, "senang"); GL.aduk(wl, t, s, o(...WM, P), { mangkuk: m, sendok: B.sendok }); wl.st.bicara = 0.3 * (0.5 + 0.5 * Math.sin(t * 5)); } },
    (s, u) => (s < 1.2 ? orbit(v3(9.6, 1.1, -4.65), 2.6, P + 0.9, P + 0.4, 1.4, 1.5, 30)(s, s / 1.2) : orbit(v3(T.meja.x, 1.1, T.meja.z + 0.3), 1.9, P + 0.5, P - 0.2, 1.4, 1.5, 30)(s, (s - 1.2) / 1.3)));
  X("61 Yang bengkok langsung jadi puding", { m: "hangat", set: M2 }, (s, t) => { taruh(B.deret, T.meja.x + 0.15, T.meja.y, T.meja.z, 0); B.deret.children.forEach((c, i) => (c.visible = i < 8 + 24 * ss(s / 1.6))); taruh(B.mBengkok, T.meja.x - 0.52, T.meja.y, T.meja.z + 0.1, 0.5); },
    (s, u) => ({ p: v3(T.meja.x, lerp(1.85, 1.7, ss(u)), T.meja.z + 0.1), l: v3(T.meja.x - 0.05, T.meja.y, T.meja.z - 0.02), mm: 30, gg: 0.03 }));
  X("62 Nggak ada yang kebuang", { m: "hangat", set: M2 }, (s, t) => { ada(wl, "girang"); GA.diri(wl, t, o(T.sampah.x - 0.65, T.sampah.z - 0.05, P / 2 - 0.4)); tepukTangan(wl, s); wl.lihat(T.sampah); },
    (s, u) => ({ p: v3(T.sampah.x + 0.45, lerp(1.6, 0.9, ss(u)), T.sampah.z + 0.95), l: v3(T.sampah.x - 0.2, lerp(1.1, 0.25, ss(u)), T.sampah.z), mm: 30, gg: 0.04 }));
  const gagangCool = () => { const r = []; B.cool2.traverse((m) => { const g = m.geometry; if (m.isMesh && g && g.type === "BoxGeometry" && g.parameters.width === 0.1 && g.parameters.height === 0.03) r.push(m); }); return r; };
  const motor = S.motor, rideX = (s) => lerp(-2.0, 6.0, s / 2.0);
  X("63 Beli motor buat nganter puding", { w: "siang", w2: "senja", wk: (s, u) => ss((u - 0.5) / 0.5), set: Object.assign({}, M2, { motor: true }) }, (s, t) => { const x = rideX(s); motor.visible = true; motor.position.set(x, 0, 3.0); motor.rotation.set(0, 0, 0); motor.updateMatrixWorld(true); if (motor.userData.putarRoda) motor.userData.putarRoda(x);
      wl.root.visible = true; wl.root.position.set(0, 0, 0); wl.root.quaternion.identity(); GerakMotor.duduk(wl, motor, { x: -0.2, y: 0.885, kakiMaju: 0.34, kakiY: 0.43, kakiZ: 0.21, lututZ: 0.7, tangan: "stang", condong: 0.12 }); wl.setEkspresiLangsung(EX.senang || "senang"); wl.lihat(v3(x + 5, 1.2, 3.0));
      const c = motor.localToWorld(v3(-0.62, 0.88, 0)); taruh(B.cool2, c.x, c.y, c.z, P / 2).scale.setScalar(0.75); },
    (s, u) => { const x = rideX(s); return { p: v3(x + 1.2, 1.25, 6.3), l: v3(x + 0.3, 1.0, 3.0), mm: 30, gg: 0.05 }; });
  X("64 Panen kedua, buka buku catatan", { w: "senja", m: "hangat", isi: 0.6, set: M2 }, (s, t) => { tulisBuku(BK.untung, 0, 0); diBuku(wl, t, s); },
    (s, u) => { const h = kp(wl); return { p: h.clone().add(v3(lerp(0.5, 0.4, ss(u)), 0.25, lerp(1.25, 1.1, ss(u)))), l: h.clone().lerp(v3(T.meja.x, T.meja.y, T.meja.z), 0.55), mm: 30, gg: 0.04 }; });
  X("65 Melon mulus laku seribu tiga ratus", { w: "senja", m: "hangat", isi: 0.55, sisip: true, set: M2, teks: [HIT(0.1, 9, "<b>1.300</b> × Rp10.000"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 0, ss(s / 1.6)); diBuku(wl, t, s); }, bukuDekat(-0.06, -0.05, 0.42, 0.34));
  X("66 Dapat tiga belas juta!", { w: "senja", m: "sorot", isi: 0.55, sisip: true, set: M2, teks: [HIT(0.1, 9, "= <b>Rp13.000.000</b>"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 1, ss(s / 0.6)); diBuku(wl, t, s); }, bukuDekat(-0.04, -0.02, 0.36, 0.28));
  X("67 Kilas balik: melon bengkok yang dicuekin", { m: "kilas", set: PANEN }, (s, t) => { diri(tg, -8.15, -4.1, had(-8.15, -4.1, T.tumpuk.x, T.tumpuk.z), t, "datar"); GH.geleng(tg, s, 0.7); },
    (s, u) => ({ p: v3(lerp(-9.0, -9.2, ss(u)), lerp(1.9, 1.35, ss(u)), lerp(-2.3, -2.7, ss(u))), l: v3(T.tumpuk.x + 0.05, lerp(1.0, 0.45, ss(u)), T.tumpuk.z), mm: 28, gg: 0.04 }));   // depan, sedikit kanan: gunung melon tak tertutup dinding pendek
  X("68 Jadi dua ribu cup puding", { m: "hangat", set: M2, teks: [HIT(0.1, 9, "<b>2.000</b> cup × Rp5.000"), SIM()] }, (s, t) => { taruh(B.deretBesar, -10.4, 0.013, -1.6, 0); diri(wl, -11.5, -1.0, 0.5, t, "senang"); wl.lihat(v3(-10.4, 0, -1.6)); },
    (s, u) => ({ p: v3(-10.1, lerp(0.45, 1.9, ss(u)), lerp(-0.6, 1.6, ss(u))), l: v3(-10.4, lerp(0.1, 0.3, ss(u)), -1.75), mm: 30, gg: 0.04 }));
  X("69 Nambah sepuluh juta!", { w: "senja", m: "sorot", isi: 0.55, set: M2, teks: [GM(0.1, 9, "+Rp10.000.000", "#4aff7a")] }, (s, t) => { tulisBuku(BK.untung, 3, ss(s / 0.6)); diBuku(wl, t, s); }, bukuDekat(-0.04, -0.03, 0.36, 0.3));
  X("70 Dipotong biaya sama rugi musim lalu", { w: "senja", m: "hangat", isi: 0.55, sisip: true, set: M2, teks: [SIM()] }, (s, t) => { tulisBuku(BK.untung, 4, ss(s / 1.5)); diBuku(wl, t, s); },
    (s, u) => { const b = buku.localToWorld(v3(lerp(-0.12, 0.02, ss(u)), 0, 0.05)); return { p: b.clone().add(v3(0.1, 0.28, -0.15)), l: b, mm: 40, gg: 0.03 }; });
  X("71 Masih megang sepuluh juta", { w: "senja", m: "sorot", isi: 0.55, set: M2, teks: [GM(0.3, 9, "Rp10.000.000", "#4aff7a"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 5, ss(s / 0.6), 0, true); if (s < 0.8) diBuku(wl, t, s); else { buku.visible = true; ada(wl, "haru"); GL.peluk(wl, t, o(T.meja.x, T.meja.z - 1.0, 0), { benda: buku }); } },
    (s, u) => { const h = kp(wl); return { p: h.clone().add(v3(0.2, lerp(-0.35, -0.2, ss(u)), lerp(1.6, 1.25, ss(u)))), l: h.clone().add(v3(0, 0.08, 0)), mm: 32, gg: 0.05 }; });
  X("72 Cuan, no debat!", { w: "senja", m: "sorot", isi: 0.6, set: M2, teks: [GM(0.1, 9, "CUAN, NO DEBAT!", "#ffd21a")], lebah: () => ({ mode: "kerubung", pusat: kp(wl).add(v3(0, 0.25, 0)), r: 0.45, h: 0.2, n: 14 }) }, (s, t) => { tulisBuku(BK.untung, 5, 1, 0, true); ada(wl, "girang"); GL.acung(wl, t, s, o(T.meja.x - 0.9, T.meja.z + 0.95, 0), { benda: buku, dx: window.__AX || 0.22, dz: window.__AZ || 0.26 });   /* buku jauh dari kepala (mata tak masuk buku) */ },
    (s, u) => { const h = kp(wl); return { p: h.clone().add(v3(0.3, -0.6, lerp(1.75, 1.55, ss(u)))), l: h.clone().add(v3(0, 0.32, 0)), mm: 30, gg: 0.06 }; });
  const motorGerbang = (s) => { const tb = 1.3, x = s < tb ? lerp(54.5, 62.9, 1 - (1 - s / tb) ** 2) : 62.9; motor.visible = true; motor.position.set(x, 0, 0.25); motor.rotation.set(0, 0, 0); motor.updateMatrixWorld(true); if (motor.userData.putarRoda) motor.userData.putarRoda(x); wl.root.visible = true; wl.root.position.set(0, 0, 0); wl.root.quaternion.identity(); GerakMotor.duduk(wl, motor, { x: -0.2, y: 0.885, kakiMaju: 0.34, kakiY: 0.43, kakiZ: 0.21, lututZ: 0.7, tangan: "stang", condong: 0.12, toleh: s > tb ? -0.6 : 0 }); const c = motor.localToWorld(v3(-0.62, 0.88, 0)); taruh(B.cool2, c.x, c.y, c.z, P / 2).scale.setScalar(0.75); return x; };
  X("73 Besoknya balik ke pabrik: kartu PEMASOK", { m: "hangat", set: M2 }, (s, t) => { B.hemi.visible = true; motorGerbang(s); wl.setEkspresiLangsung(EX.senang || "senang"); wl.lihat(kp(sp));
      const w = ss((s - 1.3) / 0.5); diri(sp, 63.75, 1.0, -P / 2 - 0.6, t, "senang"); sp.lihat(kp(wl)); wl.root.updateMatrixWorld(true); const leher = wl.posisi("kepala").add(v3(0, -0.16, 0)), tgn0 = v3(63.4, 1.25, 0.75);
      if (w < 0.98) { tunjuk(sp, "R", tgn0.clone().lerp(leher, w), 0.9); taruh(B.id2, tgn0.x + (leher.x - tgn0.x) * w, tgn0.y + (leher.y - tgn0.y) * w, tgn0.z + (leher.z - tgn0.z) * w, P / 2); } else taruh(B.id2, leher.x + 0.02, leher.y, leher.z, P / 2); },
    (s, u) => ({ p: v3(lerp(61.6, 62.3, ss(u)), lerp(1.2, 3.0, ss(u)), lerp(3.6, 4.4, ss(u))), l: v3(lerp(61.0, 63.5, ss(u)), 1.15, 0.25), mm: 30, gg: 0.05 }));
  X("74 Pemasok puding kantin", { m: "hangat", set: M2 }, (s, t) => { B.hemi.visible = true; ada(wl, "senang"); { const qb = { benda: B.cool2, turun: 0.45, maju: 0.47 }, a0 = Object.assign(o(51.55, -8.65, P / 2), { jalan: true }); if (s < 1.0) GI.bawaDua(wl, s * 0.6, a0, qb); else { GI.bawaDua(wl, 0.6, a0, qb); const p = wl.root.position.clone(); GI.bawaDua(wl, s * 0.6, o(p.x, p.z, P / 2), qb); }
        B.cool2.scale.setScalar(0.75); B.cool2.updateMatrixWorld(true); wl.root.updateMatrixWorld(true); const gg = gagangCool().map((m) => m.getWorldPosition(v3(0, 0, 0))).sort((a, b) => GL.aL(wl, 1, 0, 0).dot(b) - GL.aL(wl, 1, 0, 0).dot(a));   // [kiri tokoh, kanan tokoh]
        for (const [sd, sx, p] of [["L", 1, gg[0]], ["R", -1, gg[gg.length - 1]]]) { cekam(wl, sd, p.clone().add(v3(0, 0.012, 0)), v3(0, -1, 0), GL.maju(wl), 0, 0.05); jari(wl, sd, 0.85, 0.95, 0.6); } } B.cool2.scale.setScalar(0.75);
      diri(ik, 53.5, -10.1, 0, t, "girang"); ik.lihat(kp(wl)); taruh(B.id2, 0, 0, 0); wl.root.updateMatrixWorld(true); { const l = wl.posisi("kepala").add(v3(0, -0.16, 0)).addScaledVector(GL.maju(wl), 0.02); B.id2.position.copy(l); B.id2.rotation.set(0, GL.yaw(wl), 0); }
      bu.forEach((k, i) => { const x = 51.4 - i * 0.55, z = -6.8 + i * 0.15; diri(k, x, z, had(x, z, 53.5, -9.4), t + i, "senang"); }); },
    (s, u) => ({ p: v3(lerp(54.95, 54.75, ss(u)), 1.45, -8.75), l: v3(52.25, 1.1, -8.65), mm: 30, gg: 0.05 }));
  X("75 Di tiap tutupnya ada stiker", { m: "hangat", set: M2 }, (s, t) => { taruh(B.cup, 53.3, 0.775, -7.9, 0.2).scale.setScalar(1); taruh(B.deret, 53.7, 0.775, -7.9, 0).scale.setScalar(0.7); },
    (s, u) => ({ p: v3(53.3, lerp(0.98, 0.93, ss(u)), lerp(-7.75, -7.8, ss(u))), l: v3(53.3, 0.84, -7.9), mm: 34, gg: 0.03 }));
  X("76 Dijagain Tawon", { m: "sorot", set: M2, teks: [GM(0.3, 9, "DIJAGAIN TAWON", "#ffd21a")] }, (s, t) => { B.hemi.visible = true; taruh(B.cup, 53.3, 0.775, -7.9, 0.2).scale.setScalar(1); taruh(B.deret, 53.7, 0.775, -7.9, 0).scale.setScalar(0.7);
      diri(wl, 52.6, -8.65, 0.35, t, "senang"); if (s > 0.9) wl.st.kedipManual = s > 1.0 && s < 1.25 ? 1 : 0; wl.lihat(K.camera.position.clone()); diri(bu[0], 55.45, -7.35, -P / 2 - 0.5, t, "girang"); diri(bu[1], 54.1, -8.7, -0.35, t + 1, "senang"); diri(ik, 53.5, -10.1, 0, t, "senang"); },
    (s, u) => ({ p: v3(lerp(53.3, 54.4, ss(u)), lerp(0.98, 1.5, ss(u)), lerp(-7.78, -5.4, ss(u))), l: v3(lerp(53.3, 53.2, ss(u)), lerp(0.84, 1.1, ss(u)), lerp(-7.9, -7.8, ss(u))), mm: lerp(34, 30, ss(u)), gg: 0.04 }));

  SHOT.forEach((sh, i) => { const d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t; (sh.teks || []).forEach((x) => (x[1] = Math.min(x[1], d))); });
  // ---------- lipsinkron Pak Harjo (kata 21–33) ----------
  const iA = 21, iZ = 33, BARIS = [];
  KATA.forEach((k, i) => { const siapa = i >= iA && i <= iZ ? "harjo" : "narator", q = BARIS[BARIS.length - 1]; if (q && q.siapa === siapa && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_LEBAH });
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t);
    const q = sh.lebah ? sh.lebah(s) : null; B.kw.visible = !!q; if (q) B.kw.userData.update(t, q);
    const ql = sh.lalat ? sh.lalat(s) : null; B.lalat.visible = !!ql; if (ql) B.lalat.userData.update(t, ql);
    S.update(t); const v = LS.visem(t, "harjo"); if (hj.root.visible) { hj.st.visem = v; if (v) hj.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}"
    + ".ov.gm{top:20%;font:italic 900 min(11vw,6.2vh) 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.lbl{top:16%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}";
  document.head.appendChild(css);
  K.mulai({ nama: "LebahMelon", DUR, SHOT, KATA, EFEK: [], LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [40, 200],
    GRADE: { hook: { sat: 1.14, kon: 1.08, suhu: 0.05, exp: 0.6, vig: 0.26 }, cerah: { sat: 1.08, kon: 1.07, suhu: 0.04, exp: 0.5, vig: 0.26 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.52, vig: 0.28 }, hujan: { sat: 0.86, kon: 1.05, suhu: -0.05, exp: 0.66, vig: 0.34 }, redup: { sat: 0.84, kon: 1.08, suhu: -0.03, exp: 0.54, vig: 0.38 }, sedih: { sat: 0.75, kon: 1.06, suhu: -0.05, exp: 0.7, vig: 0.44 }, senja: { sat: 1.12, kon: 1.06, suhu: 0.14, exp: 0.62, vig: 0.3 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 0.5, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.55, vig: 0.22 }, kilas: { sat: 0.35, kon: 1.0, suhu: 0.12, exp: 0.6, vig: 0.5 } },
    KUNING: new Set(["WULAN", "SEMBILAN", "JUTA", "LEBAH", "MELON.", "HARJO,", "KETAWA,", "TAWON?", "OBAT,", "TAWON!\"", "CARA", "SERIBU", "SERBUK", "JANTAN", "BETINA.", "KLANCENG,", "NYENGAT.", "COMBLANG", "PENYERBUKAN.", "KELAPARAN.", "KENIKIR,", "WARUNG", "HUJAN,", "SEMUT", "MERAH", "BENTOL-BENTOL.", "KALENG", "AIR.", "GACOR!", "LUDES,", "KUE", "GEDE-GEDE!", "BENGKOK", "DICUEKIN.", "TUJUH", "RATUS", "SEPULUH", "RIBU,", "TEKOR", "DUA", "BUSUK.", "PLOT", "TWIST,", "MADU", "PUDING", "AUTO", "DIANTRE", "ANGIN.", "MATI,", "SKILL", "ISSUE.", "ENAM", "MOTOR", "TIGA", "BELAS", "CUP", "CUAN,", "NO", "DEBAT!", "PEMASOK", "STIKER:", "DIJAGAIN"]),
    reset(t, sh) { S.atur(Object.assign({}, MUDA, sh && sh.set)); S.kaleng.visible = true; bukuDiMeja(); buku.visible = false; bJ.visible = bB.visible = true; S.penjelas.melon.visible = false; bB.userData.bakal.scale.setScalar(1);
      B.deret.scale.setScalar(1); B.deret.children.forEach((c) => (c.visible = true)); B.hemi.visible = false; B.tangki.userData.tongkat.visible = true; S.gerobak.visible = false; S.pikap.position.set(-6.4, 0, 1.15); S.pikap.rotation.set(0, P, 0);
      Object.values(N).forEach((k) => { k.st.kedipManual = null; k.st.bicara = 0; }); },
    setelahAksi() {}, awal: 0 });
  const LM = window.LebahMelon; LM.SHOT = LM.SHOT || SHOT; LM.N = N; LM.R = K.R; LM.S = S; LM.DUR = DUR; LM.K = K;
})();
