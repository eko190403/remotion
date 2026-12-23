/* HUKUM JALAN RAYA — adegan final 9:16. Naskah milik user (NASKAH.md). Waktu kalimat dari kata-jalan.js (buat-audio-jalan.py).
   Dunia = SetJalanRaya (sumbu Z; arah +Z memakai x > 0). Shot S1 (Senin) dan S8 (Selasa) memakai fungsi sKena yang sama: bingkai, waktu, dan bunyi "kreek" identik.
   Di dalam bus: bus diam di titik asal dengan lantai y 0, dunia (JR.grup) yang bergeser. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.28, ambang: 1.5 } }), { T3, cl, ss, lerp, v3, scene, add, tk } = K, P = Math.PI, GK = GerakKendara, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));
  const B = {}; window.BARIS_JALAN.forEach((b) => (B[b.id] = b)); const { KENA1, KENA2, DUR } = window.WAKTU_JALAN;
  const JR = SetJalanRaya.buat(scene, { z0: -75, z1: 125, zebra: 60 }), Y = JR.titik.tinggiTrotoar, ZB = 60;

  // ---------------- TOKOH ----------------
  const joni = tk("joni_jaket"), jM = tk("joni_jaket"), jO = tk("joni_jaket"), jB = tk("joni_jaket"), bapak = tk("bapak_ketiak"), sopirBiru = tk("warga_pemuda"), figur = ["warga_peci", "warga_ibu_biru", "warga_topi", "warga_ibu_ungu"].map(tk);
  joni.D.label = "Joni"; const hijau = GK.wajahHijau(joni), MERAH = [joni, jM, jO, jB].map((k) => [k, GK.wajahHijau(k, "#e2412a")]), asap = EfekCerita.asapKepala(scene), noda = PR.noda(joni);

  // ---------------- KENDARAAN & BENDA ----------------
  const mobil = add(PR.mobil({ warna: "#f0642e", plat: "B 1 NI" }), "mobil Joni"), biru = add(PR.mobil({ warna: "#3a7bd5", plat: "B 4 CK" }), "mobil biru"), bus = add(PR.bus(), "bus"), motor = add(PR.motorMatic({ warna: "#d8281e", plat: "B 1 NI" }), "motor");
  const helm = add(PR.helmKaca({ warna: "#e8322a" }), "helm"), hp = add(PR.hp({}), "hp"), gen = add(PR.genangan({ r: 1.0, lumpur: true }), "genangan"), cip = add(PR.cipratan({ arah: v3(1, 0, 0.3), kuat: 1.4, n: 1700, lumpur: true, sebar: 0.6 }), "cipratan"), bau = add(PR.bau(), "bau");
  motor.children.forEach((c) => { if (c.isMesh) c.visible = false; });   // standar samping dilipat saat jalan
  const parkir = [["#e8c030", -5.4, 18], ["#f4f4f0", -5.4, -16], ["#8a4ab0", -5.2, 41], ["#2fa36b", -5.4, 78]].map(([w, x, z], i) => { const m = add(PR.mobil({ warna: w, plat: "B 2" + i + " RA" }), "mobil parkir"); m.userData.x = x; m.userData.z = z; return m; });
  const BENDA = [mobil, biru, bus, motor, helm, hp, gen, cip, bau, ...parkir];

  // ---------------- EKSPRESI ----------------
  const EX = {
    santai: { senyum: 0.6, kelopak: 0.35 }, kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.55, lebar: 0.5, buka: 0.9, senyum: -0.1 },
    ngamuk: { alis: 0.62, alisT: -0.004, kelopak: 0.06, pupil: 0.62, lebar: 1.1, senyum: -0.45, buka: 0.35, gigi: 1, pipi: 0 }, dongkol: { alis: 0.4, alisT: -0.01, kelopak: 0.4, pupil: 0.9, lebar: 0.5, senyum: -0.7 },
    sayang: { alis: -0.4, alisT: 0.01, kelopak: 0.35, senyum: -0.6, lebar: 0.4 }, gerah: { alis: -0.3, kelopak: 0.55, senyum: -0.4, buka: 0.4, lebar: 0.5, lidah: 0.9 },
    mual: { alis: -0.35, alisT: 0.01, kelopak: 0.45, pupil: 0.6, senyum: -0.9, lebar: 0.7, buka: 0.05, pipi: 0 }, merem: { alis: 0.3, kelopak: 1, senyum: -0.8, lebar: 0.9, buka: 0.1, gigi: 1 },
    murka: { alis: 0.8, alisT: -0.016, kelopak: 0, pupil: 0.42, lebar: 1.2, senyum: -0.5, buka: 0.95, gigi: 1, pipi: 0 },
    polos: { alis: -0.1, alisT: 0.02, kelopak: 0.05, pupil: 0.8, senyum: -0.05, lebar: 0.3 }, datar: { alis: 0.05, kelopak: 0.5, senyum: -0.25, lebar: 0.4 }, ramah: { alis: -0.1, senyum: 0.8, kelopak: 0.35, lebar: 0.6, pipi: 0.5 }
  };
  for (const n in EX) EX[n] = Object.assign({}, Rig3D.EKSPRESI.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a], C = EX[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(C)]).forEach((c) => (o[c] = lerp(A[c] || 0, C[c] || 0, q))); k.setEkspresiLangsung(o); };

  // ---------------- PEMBANTU GERAK ----------------
  let NEMPEL = [], waktu = 0;
  const RL = K.RL, AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const tel = (k, s, ujung, jari, normal, bentuk, pole, w, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.075 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const kepal = (k, s, p, atas, pole, w) => tel(k, s, p, atas, AK(k, s === "L" ? -1 : 1, 0, 0.2), "kepal", pole, w, 0.05);
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  const arahMotor = (x, z, miring, y) => { motor.visible = true; motor.position.set(x, y || 0, z); motor.rotation.set(0, -P / 2, 0); motor.rotateX(miring || 0); motor.userData.putarRoda(z); motor.updateMatrixWorld(true); };
  const naik = (k, o) => { k.root.visible = true; GerakMotor.duduk(k, motor, Object.assign({ x: -0.3, y: 0.82, tangan: "stang", condong: 0.12 }, o || {})); };
  const getar = (t, g) => v3(Math.sin(t * 57), Math.sin(t * 71 + 1), 0).multiplyScalar(g), gebrak = (s, a, b) => (s > a && s < b ? Math.max(0, Math.sin((s - a) * 13)) : 0);
  const rambut = (k, b) => { k.topi(false); k.root.getObjectByName("rambutAtas").visible = b; };
  const pakaiHelm = (k, buka) => { helm.visible = true; helm.userData.kaca(buka || 0); rambut(k, false); NEMPEL.push(() => PR.tempelHelm(helm, k)); };
  const naikTrotoar = (k) => { k.root.position.y += Y; k.root.updateMatrixWorld(true); };
  // jarak tempuh: melaju v lalu ngerem habis dalam tb detik mulai tR
  const laju = (s, v, tR, tb) => { if (s < tR) return v * s; const q = Math.min(s - tR, tb); return v * tR + v * (q - (q * q) / (2 * tb)); };
  const cR = (o, p0, p1, l0, l1, mm, gg) => (s, u) => { const b = typeof o === "function" ? o(s) : o, q = ss(u); return { p: v3(...p0).lerp(v3(...(p1 || p0)), q).add(b), l: v3(...l0).lerp(v3(...(l1 || l0)), q).add(b), mm, gg: gg == null ? 0.12 : gg }; };
  function marahSopir(k, kend, s, a, b, o) {   // sopir memarahi dari balik setir: kepalan + hentakan
    o = o || {}; const am = seg(s, a, a + 0.2), hn = am * gebrak(s, a, b), y = k.U.pinggul; k.root.visible = true;
    GK.sopir(k, kend, { condong: 0.05 + 0.28 * am + 0.06 * hn, samping: 0.1 * am, kepala: [0.06 * hn, o.yaw || 0, 0.04 * Math.sin(s * 30) * hn], lepas: am > 0 ? "R" : "" });
    if (am > 0) kepal(k, "R", RL(k, -0.27, y + 0.58 + 0.07 * hn, 0.36), AK(k, 0, 1, 0.1), RL(k, -0.75, y + 0.1, 0.1), am);
  }

  // ---------------- S1 & S8: motor menyenggol spion (identik) ----------------
  const XL = 1.95, TK = KENA1, zM = (s) => 4.2 * s;
  function sKena(s, t, z0, kend, sopir, kaca) {   // hook: motor sudah terlihat sejak frame pertama (mendekat 3 m/dtk), sesudah kena melesat 6,5 m/dtk
    const z = z0 + zM(s), rel = 0.48 - 0.31 + (s - TK) * (s < TK ? 3.0 : 6.5), bl = Math.exp(-(((rel + 0.4) / 1.6) ** 2)), k = GK.sentak(s - TK, 3);
    taruh(kend, XL, 0, z); kend.userData.putarRoda(z); kend.userData.spion.R.rotation.set(0, s > TK ? 0.75 + 0.4 * k : 0, 0.15 * k); kend.userData.kabin.rotation.z = 0.012 * k;
    GK.sopir(sopir, kend, { condong: 0.05 - 0.18 * seg(s, TK, TK + 0.1) }); sopir.root.visible = true; muka(sopir, s < TK ? "santai" : "kaget"); sopir.lihat(s < TK ? v3(XL, 1.2, z + 9) : kend.userData.spionTitik("R"));
    arahMotor(XL - 1.36 - 0.35 * (1 - bl), z + rel, 0.16 * Math.sin(cl(rel * 0.7, -P, P))); naik(jO, { condong: 0.25 }); pakaiHelm(jO, kaca || 0);
  }
  const cKena = (z0) => (s) => { const g = getar(s, 0.02 * Math.max(0, GK.sentak(s - TK, 3))); return { p: v3(XL - 2.75 + g.x, 1.2 + g.y, z0 + zM(s) + 3.7), l: v3(XL - 0.95, 1.0, z0 + zM(s) + 0.1), mm: 35, gg: 0 }; };

  // ---------------- DALAM BUS ----------------
  const lampuBus = new T3.PointLight(0xfff0d8, 0, 9, 1.2); lampuBus.position.set(1.7, 1.75, 0.9); scene.add(lampuBus);
  const ring = (s, z) => bus.userData.gantungan.find((q) => q.s === s && Math.abs(q.z - z) < 0.05);
  function dalamBus(t, jalan, ayun, L) {
    lampuBus.intensity = 1.5;
    taruh(bus, 0, -bus.userData.lantai, 0); JR.grup.position.set(-5.25, -bus.userData.lantai, -jalan); bus.userData.ayun(ayun); bus.updateMatrixWorld(true);
    [[figur[0], 0.12, -2.45, -1, -2.4], [figur[2], -0.1, -3.05, 1, -3.0]].forEach(([k, x, z, sr, rz], i) => { k.root.visible = true; GK.gantung(k, t + i, { asal: [x, z], arah: 0, s: sr < 0 ? "R" : "L", ring: ring(sr, rz).titik(), sumbu: v3(0, 0, 1), goyang: ayun * 2, lempar: 0.3 * L }); muka(k, L > 0.4 ? "kaget" : "datar"); });
    [[figur[1], -0.78, 0.12], [figur[3], -0.78, -1.6]].forEach(([k, x, z], i) => { k.root.visible = true; Gerak.duduk(k, t + 5 + i, { kursi: [x, z], arah: 0, dudukY: 0.44, tDuduk: t - 5 }); k.J.perut.rotation.x += 0.35 * L; muka(k, L > 0.4 ? "kaget" : "datar"); });
  }

  // S10: s = waktu asli adegan (rem di 1.45), Lp = paksa derajat nyusruk 0..1
  const KETIAK = () => bapak.posisi("bahuL").add(v3(0.07, -0.19, -0.06));
  function diBus(s, t, Lp) { const tR = 1.45, L = Lp == null ? seg(s, tR, tR + 0.16) : Lp, g = 0.5 * Math.sin(s * 2.4) * (1 - seg(s, 1.1, tR)), D = bus.userData.dinding; dalamBus(t, laju(s, 7, tR, 0.35), 0.12 * g + 0.5 * GK.sentak(s - tR, 1.2), L); D.kiri.visible = D.kursiKiri.visible = false; bus.userData.gantungan.forEach((q) => { if (q.s > 0 && q.z > -1.5) q.grup.visible = false; });
        bapak.root.visible = true; GK.gantung(bapak, t, { asal: [-0.05, 0.5], arah: P / 2, s: "L", ring: ring(-1, 0).titik(), sumbu: v3(0, 0, 1), goyang: 0 }); const tl = seg(s, 2.15, 2.5); bapak.J.kepala.rotation.y += 0.55 * tl; bapak.J.kepala.rotation.x += 0.25 * tl; muka(bapak, "datar", "ramah", (s - 2.3) / 0.3);
        joni.root.visible = true; GK.gantung(joni, t, { asal: [-0.02, -0.52], arah: 0, s: "R", ring: L > 0.35 ? null : ring(-1, -0.6).titik(), sumbu: v3(0, 0, 1), goyang: g, lempar: L, kepalaTahan: 0.5 }); joni.J.kepala.rotation.z += 0.03 * Math.sin(s * 24) * seg(s, 2.3, 2.5); if (s > 2.0) bapak.lihat(RL(joni, 0, 1.2, 0.5));
        if (L > 0) tel(joni, "L", RL(joni, 0.32, 1.2 + 0.05 * Math.sin(s * 20), 0.42), AK(joni, 0.3, 0.8, 0.5), AK(joni, 0, 0, 1), "buka", RL(joni, 0.9, 0.8, 0), L); if (L > 0.35) tel(joni, "R", RL(joni, -0.42, 1.28 + 0.05 * Math.sin(s * 22), -0.05), AK(joni, -0.5, 0.8, 0), AK(joni, 0, 0, 1), "buka", RL(joni, -0.9, 0.8, -0.2), 1);
        muka(joni, s < tR ? "datar" : s < tR + 0.14 ? "kaget" : "merem"); hijau(0.75 * seg(s, 2.2, 3.3)); NEMPEL.push(() => { bau.visible = true; bau.position.copy(bapak.posisi("bahuL")).add(v3(0.42, 0.16, -0.02)); bau.rotation.set(0, P / 2, 0); bau.userData.update(t, seg(s, 1.9, 2.3)); }); }
  const LB = (t) => 17.65 + (t - 17.65) * 0.22;   // gerak lambat: waktu seisi bus dilambatkan
  const kBus = (s) => { const q = getar(s, 0.02 * Math.max(0, GK.sentak(s - 1.45, 4))), k = seg(s, 1.6, 3.2); return { p: v3(2.55 - 0.5 * k + q.x, 1.3 + q.y, 0.3 - 0.1 * k), l: v3(0, lerp(1.2, 1.32, k), lerp(0.05, 0.12, k)), mm: 35, gg: 0.12 }; };

  // ---------------- TWIST: tiga kendaraan di zebra ----------------
  const HENTI = { mobil: [1.7, 57.3], motor: [3.5, 58.4], bus: [5.35, 54.9] }, XJ = 3.3;
  function zebraKendaraan(q, tanpaHelm) {   // q = detik sejak awal S15; 99 = sudah berhenti
    const sisa = (tR, v, tb) => laju(q, v, tR, tb) - laju(99, v, tR, tb), ng = (tR) => (q >= 99 ? 0 : GK.sentak(q - tR - 0.12, 4));
    const a = taruh(mobil, HENTI.mobil[0], 0, HENTI.mobil[1] + sisa(1.3, 11, 0.4)); a.userData.kabin.rotation.x = 0.035 * ng(1.3); a.userData.putarRoda(a.position.z); a.updateMatrixWorld(true);
    arahMotor(HENTI.motor[0], HENTI.motor[1] + sisa(1.72, 11, 0.36), 0); motor.rotateZ(-0.07 * Math.max(0, ng(1.72))); motor.updateMatrixWorld(true);
    const b = taruh(bus, HENTI.bus[0], 0, HENTI.bus[1] + sisa(2.1, 10, 0.45)); b.userData.kabin.rotation.x = 0.012 * ng(2.1); b.userData.ayun(0.4 * ng(2.1)); b.userData.putarRoda(b.position.z); b.updateMatrixWorld(true);
    [[jM, mobil], [jB, bus]].forEach(([k, v]) => { k.root.visible = true; GK.sopir(k, v, { condong: 0.08 }); muka(k, "dongkol"); }); naik(jO, { condong: 0.1 }); if (!tanpaHelm) pakaiHelm(jO, 0);
  }
  // tiga kendaraan menerjang: sisa jarak (m) masing-masing ke titik berhenti, n = moncong menukik 0..1
  function menerjang(sm, sk, sb, n) {
    const a = taruh(mobil, HENTI.mobil[0], 0, HENTI.mobil[1] - sm); a.userData.kabin.rotation.x = 0.06 * n; a.userData.putarRoda(a.position.z); a.updateMatrixWorld(true);
    const an = 0.4 * n; arahMotor(HENTI.motor[0], HENTI.motor[1] - sk + 0.66 * (1 - Math.cos(an)), 0, 0.66 * Math.sin(an)); motor.rotateZ(-an); motor.updateMatrixWorld(true);
    const b = taruh(bus, HENTI.bus[0], 0, HENTI.bus[1] - sb); b.userData.kabin.rotation.x = 0.03 * n; b.userData.ayun(0.5 * n); b.userData.putarRoda(b.position.z); b.updateMatrixWorld(true);
    naik(jO, { condong: 0.15 + 0.35 * n }); pakaiHelm(jO, 0);
  }
  // kaca depan silau: menyembunyikan wajah sopir sampai S16 (twist tak boleh bocor)
  const silau = (induk, q) => { const c = document.createElement("canvas"); c.width = 256; c.height = 160; const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, "#cfe9f7"); gr.addColorStop(1, "#6f9fbd"); x.fillStyle = gr; x.fillRect(0, 0, 256, 160); x.fillStyle = "rgba(255,255,255,.75)"; [[40, 46], [104, 16], [186, 30]].forEach(([a, w]) => { x.beginPath(); x.moveTo(a + 50, 0); x.lineTo(a + 50 + w, 0); x.lineTo(a - 20 + w, 160); x.lineTo(a - 20, 160); x.fill(); });
    const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute([...q[0], ...q[1], ...q[2], ...q[3]], 3)); g.setAttribute("uv", new T3.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ map: t, side: T3.DoubleSide })); m.visible = false; induk.add(m); return m; };
  const SILAU = [silau(mobil.userData.kabin, [[-0.8, 0.96, 0.885], [0.8, 0.96, 0.885], [0.71, 1.69, 0.325], [-0.71, 1.69, 0.325]]), silau(bus.userData.kabin, [[-1.12, 1.54, 4.035], [1.12, 1.54, 4.035], [1.12, 2.52, 4.035], [-1.12, 2.52, 4.035]])];
  const ROEM = () => [[HENTI.mobil[0] + 0.7, mobil.position.z + 1.1], [HENTI.motor[0], motor.position.z + 0.6], [HENTI.bus[0] - 1, bus.position.z + 2.4], [HENTI.mobil[0] - 0.7, mobil.position.z + 1.1], [HENTI.bus[0] + 1, bus.position.z + 2.4], [HENTI.motor[0], motor.position.z + 0.5]];
  function helmDiPangkuan(satuTangan) {
    rambut(jO, true); helm.visible = true; helm.userData.kaca(0); helm.position.copy(RL(jO, 0, 0.88, 0.36)); helm.quaternion.copy(jO.root.quaternion); helm.updateMatrixWorld(true); jO.st.tembus = true;
    for (const [s, sx] of [["L", 1], ["R", -1]]) if (s === "L" || !satuTangan) tel(jO, s, helm.localToWorld(v3(sx * 0.36, -0.06, 0.02)), AK(jO, -sx * 0.1, 1, 0.2), AK(jO, -sx, 0, 0), "santai", RL(jO, sx, 0.8, -0.1), 1, 0.02);
  }
  // kena lumpur: tm = menamengi muka (tangan di depan wajah, badan mengelak dari jalan), bs = berdiri basah: menunduk lihat jaket, tangan mengibas
  function badanBasah(tm, bs, s) {
    const J = joni.J, kb = Math.sin(s * 34) * 0.035 * bs * (Math.sin(s * 5) > -0.2 ? 1 : 0); J.perut.rotation.x += 0.2 * tm + 0.1 * bs; J.perut.rotation.z -= 0.16 * tm; J.kepala.rotation.x += 0.22 * tm + 0.4 * bs; J.kepala.rotation.y += 0.25 * tm + 0.2 * Math.sin(s * 3.2) * bs; J.kepala.rotation.z -= 0.14 * tm; joni.root.updateMatrixWorld(true);
    if (tm > 0.02) { tel(joni, "R", RL(joni, -0.2, 1.42, 0.4), AK(joni, 0.35, 0.9, 0.1), AK(joni, -0.75, 0, 0.65), "buka", RL(joni, -0.9, 0.9, 0.1), tm); tel(joni, "L", RL(joni, 0.06, 1.28, 0.42), AK(joni, -0.3, 0.9, 0.1), AK(joni, -0.2, 0, 1), "buka", RL(joni, 0.8, 0.8, 0.1), tm); }
    else if (bs > 0.02) for (const [q, sx] of [["L", 1], ["R", -1]]) tel(joni, q, RL(joni, sx * 0.36, 0.8 + kb, 0.24), AK(joni, sx * 0.5, -0.5, 0.6), AK(joni, 0, -0.75, -0.6), "buka", RL(joni, sx * 0.8, 0.8, -0.4), bs);
  }
  function mainHP(k, an) {   // an 1 = menunduk mengetik dua tangan, 0 = HP ditahan satu tangan, wajah lurus
    k.root.updateMatrixWorld(true); k.J.kepala.rotation.x += 0.3 * an; const c = RL(k, -0.05, 1.0, 0.33); hp.visible = true; hp.position.copy(c); hp.quaternion.copy(k.root.quaternion); hp.rotateY(P); hp.rotateX(0.65); hp.updateMatrixWorld(true);
    const nz = hp.localToWorld(v3(0, 0, 1)).sub(hp.position).normalize();
    tel(k, "R", hp.localToWorld(v3(0.015, 0.02, -0.022)), AK(k, 0.45, 0.75, 0.3), nz, { jari: [0.35, 0.4, 0.45, 0.5], jempol: 0.35, sebar: 0 }, RL(k, -0.7, 0.5, 0), 1, 0.06);
    if (an > 0) tel(k, "L", hp.localToWorld(v3(-0.015, 0.012 * Math.sin(waktu * 14), 0.03)), AK(k, -0.7, 0.3, 0.4), nz.clone().negate(), "tunjuk", RL(k, 0.7, 0.5, 0), an, 0.09);
    k.lihat(an > 0.5 ? c : null);
  }
  const jalanKe = (u, x, z, arah) => { joni.root.visible = true; Gerak.jalan(joni, u, { asal: [x, z], arah, gaya: "santai" }); return joni.root.position; };

  // ---------------- REM MENDADAK (S6): efek-aksi3d.js (guncang, gelombang, impak) + asap & bekas ban ----------------
  const TS = 0.36, TJ = 0.72, seg2 = (u, a, b) => cl((u - a) / (b - a), 0, 1), T0R = 9.6, CELAH = 3.0, TZ = 0.36;   // TS: roda berhenti sejengkal dari bemper, TJ: ekor jatuh
  const gel = EfekAksi.gelombang(scene, { warna: "#fff4dc" }), layarAksi = EfekAksi.layar(), bekas = new T3.Mesh(new T3.PlaneGeometry(0.1, 1), new T3.MeshBasicMaterial({ color: 0x15151a, transparent: true, opacity: 0.75 })); bekas.geometry.rotateX(-P / 2); scene.add(bekas);
  const ASAP = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), q = x.createRadialGradient(32, 32, 3, 32, 32, 31); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.5, "rgba(255,255,255,.6)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const tx = new T3.CanvasTexture(c); return Array.from({ length: 36 }, () => { const m = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: 0xf2efe8, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; }); })();
  function asapBan(u, titik, kuat) { ASAP.forEach((m, i) => { const h = (n) => { const x = Math.sin((i + n) * 127.1) * 43758.5; return x - Math.floor(x); }, f = u - 0.018 * i; m.visible = f > 0 && f < 0.75; if (!m.visible) return; const p = titik[i % titik.length]; m.position.set(p[0] + (h(1) - 0.5) * 0.9 * f * 2 - 0.1, 0.06 + (0.3 + 0.7 * h(2)) * f, p[1] - (0.5 + 1.4 * h(3)) * f); m.scale.setScalar((0.16 + 0.9 * f) * kuat * (0.7 + 0.6 * h(4))); m.material.opacity = 0.75 * Math.min(1, f / 0.05) * (1 - f / 0.75); }); }
  function remBiru(dz, k) { const z = Z7 + CELAH + dz; taruh(biru, XL, 0, z); biru.userData.rem(2.2 * k); biru.userData.putarRoda(z); biru.userData.kabin.rotation.x = 0.045 * k; biru.updateMatrixWorld(true); sopirBiru.root.visible = true; GK.sopir(sopirBiru, biru, { condong: 0.1 + 0.2 * k }); }

  // ---------------- SHOT ----------------
  const PAG = "pagi", SI = "siang", hari = (n) => [0.05, 1.55, n, "judul"];
  const ZS = -30, VR = 6, zSel = (s) => 4 + VR * s, Z6 = zSel(2.0), Z7 = Z6 + laju(9, VR, 0.52, 0.3), ZK = 24, O3 = v3(XL, 0, -20);
  const SHOT = [
    { t: 0, n: "S1 HOOK: motor jaket kuning nyelip, spion kena (kreek)", w: PAG, m: "cerah", sisip: true, teks: [[0, 4.4, "SENIN", "judul"]], a: (s, t) => sKena(s, t, ZS, mobil, joni), c: cKena(ZS) },
    { t: 1.5, n: "S2 \"🤬 ni motor!\" frontal lewat kaca depan", w: PAG, m: "cerah", subjek: () => joni, bicara: () => joni,
      a(s, t) { const z = ZS + zM(1.5) + laju(s, 3, 0.2, 0.8); taruh(mobil, XL, 0, z); mobil.userData.spion.R.rotation.y = 0.8 + 0.08 * Math.sin(t * 20) * Math.exp(-s * 2); marahSopir(joni, mobil, s, B.A.t0 - 1.55, B.A.t1 - 1.4); muka(joni, "kaget", "ngamuk", s / 0.15); joni.lihat(v3(XL - 0.4, 1.2, z + 8)); },
      c: (s, u) => { const z = mobil.position.z; return { p: v3(XL - 0.5, 1.28, z + 2.95 - 0.3 * ss(u)), l: v3(XL - 0.42, 1.2, z), mm: 52, gg: 0.15 }; } },
    { t: 2.9, n: "S3 SENIN: ngelus spion \"Nyelip kayak kecoa!\"", w: PAG, m: "cerah", subjek: () => joni, bicara: () => joni,
      a(s) { taruh(mobil, XL, 0, -20); const sp = mobil.userData.spion.R, usap = Math.sin(s * 5); sp.rotation.set(0, -0.75, -0.05); mobil.updateMatrixWorld(true);
        GK.sopir(joni, mobil, { geser: [-0.17, 0.07, -0.02], condong: 0.3, samping: 0.3, putar: -0.3, kepala: [0.05, -0.45, 0.1 * usap], lepas: "R" }); joni.root.visible = true;
        const a = sp.getObjectByName("rumah").localToWorld(v3(-0.02 + 0.05 * usap, 0.12, 0.06)); tel(joni, "R", a, v3(-0.9, -0.15, 0.3), v3(0.1, -1, 0), "santai", RL(joni, -0.8, 0.6, 0.1), 1, 0.06); joni.lihat(a); muka(joni, "sayang", "dongkol", (s - 0.3) / 0.4); },
      c: cR(O3, [-2.9, 1.6, 1.75], [-2.6, 1.55, 1.6], [-0.55, 1.22, 0.2], null, 48) },
    { t: 5.0, n: "S4 motor kabur ke arah kamera, Joni melongok \"Semoga ban lu bocor!\"", w: PAG, m: "cerah", subjek: () => joni, bicara: () => joni,
      a(s) { taruh(mobil, XL, 0, -20); mobil.userData.spion.R.rotation.set(0, 0.2, -0.05); const hn = gebrak(s, 0.35, 1.9);
        GK.sopir(joni, mobil, { geser: [-0.3, 0.1, 0], condong: 0.2 + 0.05 * hn, samping: 0.42, kepala: [0.05 * hn, 0, 0.16], lepas: "R" }); joni.root.visible = true; kepal(joni, "R", RL(joni, -0.5, 1.3 + 0.08 * hn, 0.28), AK(joni, 0, 1, 0.1), RL(joni, -1, 0.7, 0), seg(s, 0, 0.2)); muka(joni, "ngamuk"); joni.lihat(v3(XL - 2, 1.2, -8));
        if (s < 1.1) { arahMotor(XL - 1.45 - 0.5 * s, -18.6 + 8.5 * s, -0.1); naik(jO, { condong: 0.28 }); pakaiHelm(jO, 0); } },
      c: cR(O3, [-1.15, 1.3, 5.2], [-1.0, 1.3, 4.0], [-0.6, 1.2, 0.2], null, 45, 0.2) },
    { t: 7.2, n: "S5 SELASA: Joni naik motor, kepanasan", w: SI, m: "terik", subjek: () => joni, teks: [[0.05, 1.45, "SELASA", "judul"]],
      a(s) { arahMotor(XL, zSel(s), 0.04 * Math.sin(s * 2.2)); const lap = seg(s, 0.15, 0.4) * (1 - seg(s, 1.2, 1.42)); naik(joni, { condong: 0.1, angguk: 0.1 * lap, toleh: 0.08 * Math.sin(s * 2), lepasL: lap > 0 });
        if (lap > 0) { joni.st.tembus = true; const kp = joni.J.tengkorak; kp.updateWorldMatrix(true, false); tel(joni, "L", motor.localToWorld(v3(0.31, 1.0, -0.29)).lerp(kp.localToWorld(v3(0.04 + 0.09 * Math.sin(s * 9), 0.04, 0.35)), lap), AK(joni, -1, 0.15, 0), AK(joni, 0, -0.1, -1), "santai", RL(joni, 0.8, 0.8, 0.4), 1, 0.04); }
        pakaiHelm(joni, 1); muka(joni, "gerah"); joni.lihat(v3(XL, 1.2, zSel(s) + 8)); },
      c: cR((s) => v3(XL, 0, zSel(s)), [-1.5, 1.35, 3.3], [-1.1, 1.3, 2.9], [0, 1.05, 0], null, 42, 0.2) },
    { t: 8.7, n: "S6a REM: dari belakang Joni, lampu rem mobil menyala, jaraknya habis", w: SI, m: "terik", sisip: true,
      a(s) { const q = cl(s / 0.45, 0, 1), zm = Z7 - 5.0 + 5.2 * s; remBiru(-1.35 * (1 - q) * (1 - q), seg(s, 0.06, 0.1)); arahMotor(XL, zm, 0.05 * Math.sin(s * 30) * seg(s, 0.25, 0.4)); naik(joni, { condong: 0.15 + 0.15 * seg(s, 0.2, 0.4) }); pakaiHelm(joni, 1); asapBan(s - 0.08, [[XL + 0.7, biru.position.z - 1.3], [XL - 0.7, biru.position.z - 1.3]], 0.9); },
      c: (s) => { const zm = Z7 - 5.0 + 5.2 * s, g = EfekAksi.guncang(s, 0.1, 0.05, 4); return { p: v3(XL - 0.75 + g.x, 1.75 + g.y, zm - 2.1 + 0.5 * seg(s, 0, 0.5)), l: v3(XL - 0.05, 1.0, zm + 3), mm: 34, gg: 0.2 }; } },
    { t: 9.2, n: "S6b REM: muka Joni panik", w: SI, m: "terik", subjek: () => joni,
      a(s) { const zm = Z7 - 2.4 + 2.6 * s; arahMotor(XL, zm, 0.07 * Math.sin(s * 40)); naik(joni, { condong: 0.12 + 0.2 * seg(s, 0, 0.2), angguk: -0.12 }); pakaiHelm(joni, 1); muka(joni, "kaget"); joni.lihat(v3(XL, 1.0, zm + 3)); joni.st.simbolMulut = "teriak"; joni.st.kedipManual = 0; },
      c: (s) => { const zm = Z7 - 2.4 + 2.6 * s, g = getar(s, 0.018); return { p: v3(XL - 0.3 + g.x, 1.32 + g.y, zm + 2.3 - 0.9 * seg(s, 0, 0.35)), l: v3(XL - 0.02, 1.33, zm), mm: 46, gg: 0 }; } },
    { t: 9.6, n: "S6c REM: samping rendah, gerak lambat, roda depan berhenti sejengkal dari bemper, ekor terangkat lalu jatuh", w: SI, m: "terik", lebar: true, subjek: () => joni,
      a(s) { const q = cl(s / TS, 0, 1), sisa = 1.9 * Math.pow(1 - q, 2.2), an = 0.46 * seg(s, 0.1, TS + 0.06) * (1 - Math.pow(seg2(s, TS + 0.16, TJ), 2)), pn = GK.sentak(s - TJ, 7); remBiru(0, 1); biru.userData.kabin.rotation.x = 0.03 * Math.max(0, GK.sentak(s, 4));
        arahMotor(XL, Z7 - sisa + 0.66 * (1 - Math.cos(an)), 0, 0.66 * Math.sin(an)); motor.rotateZ(-an); motor.position.y += 0.03 * Math.max(0, pn); motor.updateMatrixWorld(true);
        naik(joni, { condong: 0.12 + 0.5 * seg(s, 0.05, TS) * (1 - seg(s, TJ - 0.05, TJ + 0.12)) - 0.12 * Math.max(0, pn), angguk: -0.2 * seg(s, 0.1, TS) }); pakaiHelm(joni, 1); muka(joni, "kaget"); joni.st.kedipManual = 0; if (s < TJ) joni.st.simbolMulut = "teriak";
        bekas.visible = true; bekas.position.set(XL, 0.008, Z7 - 1.7 + 0.66 - sisa / 2); bekas.scale.set(1, 1, Math.max(0.01, 1.9 * 1.6 - sisa)); asapBan(s + 0.25, [[XL, Z7 - sisa + 0.6]], 1.1); gel.update(s - TJ, v3(XL, 0.02, Z7 - 0.6)); },
      c: (s, u) => { const g = EfekAksi.guncang(s, TS, 0.05, 6).add(EfekAksi.guncang(s, TJ, 0.09, 7)), k = seg(s, 0, TS); return { p: v3(XL - 3.5 + 0.45 * k + g.x, 0.5 + g.y, Z7 + 1.9 - 0.5 * k), l: v3(XL, 0.85 + g.y, Z7 + 0.55 + 0.25 * k), mm: 33, gg: 0 }; } },
    { t: 10.5, n: "S7 \"🤬 ni mobil! Jalan punya nenek lu?!\"", w: SI, m: "terik", subjek: () => joni, bicara: () => joni, punch: 0.12,
      a(s) { const hn = gebrak(s, 0.15, 1.2) + gebrak(s, 1.5, 2.6); arahMotor(XL, Z7, 0); naik(joni, { condong: 0.24 + 0.06 * hn, angguk: 0.06 * hn, toleh: 0.07 * Math.sin(s * 3), lepasR: true }); kepal(joni, "R", RL(joni, -0.32, 1.26 + 0.08 * hn, 0.33), AK(joni, 0, 1, 0.1), RL(joni, -0.8, 0.7, 0), 1); pakaiHelm(joni, 1); muka(joni, "ngamuk"); joni.lihat(v3(XL - 0.2, 1.15, Z7 + 6)); },
      c: (s, u) => ({ p: v3(XL - 0.5, 1.25, Z7 + 2.65 - 0.35 * ss(u)), l: v3(XL - 0.04, 1.2, Z7), mm: 45, gg: 0.2 }) },
    { t: 13.3, n: "S8 Joni nyelip, spion mobil itu kena: sama persis dengan S1", w: SI, m: "terik", sisip: true, a: (s, t) => sKena(s, t, 20, biru, sopirBiru, 1), c: cKena(20) },   // kaca helm terbuka, sama dengan S5–S7
    { t: 14.9, n: "S9a RABU: bus kota lewat (jembatan)", w: PAG, m: "cerah", sisip: true, teks: [hari("RABU")],
      a(s, t) { const z = -8 + 7 * s; taruh(bus, 5.0, 0, z); bus.userData.putarRoda(z); bus.userData.ayun(0.08 * Math.sin(s * 4)); figur.slice(0, 3).forEach((k, i) => { k.root.visible = true; GK.gantung(k, t + i, { asal: [5.1 - 0.1 * i, z - 1.5 + i * 1.2], arah: 0, goyang: 0 }); k.root.position.y += bus.userData.lantai; }); },
      c: (s) => ({ p: v3(-1.2, 1.5, 5.5 + 2.2 * s), l: v3(4.6, 1.55, -5 + 6.2 * s), mm: 32, gg: 0.1 }) },
    { t: 16.2, n: "S10a dalam bus: bergelantungan, ngantuk di samping bapak-bapak", w: PAG, m: "cerah", subjek: () => bapak, a: (s, t) => diBus(s, t), c: kBus },
    { t: 17.3, n: "S10b bus ngerem mendadak (luar)", w: PAG, m: "cerah", sisip: true,
      a(s) { const z = 10 + laju(s, 9, 0, 0.42); taruh(bus, 5.0, 0, z); bus.userData.kabin.rotation.x = 0.035 * seg(s, 0, 0.1); bus.userData.putarRoda(z); bus.updateMatrixWorld(true); SILAU[1].visible = true; asapBan(s + 0.15, [[4.0, z + 2.4], [6.0, z + 2.4]], 1.3); },
      c: (s) => { const g = getar(s, 0.03), z = bus.position.z; return { p: v3(3.7 + g.x, 0.4 + g.y, z + 7.8 - 2.2 * s), l: v3(4.6, 1.7, z + 3.6), mm: 35, gg: 0 }; } },
    { t: 17.65, n: "S10c gerak lambat: pegangan lepas, Joni melayang panik", w: PAG, m: "tegang", subjek: () => joni,
      a(s, t) { diBus(1.5 + 0.05 * s, LB(t), 0.1 + 0.52 * s); bau.visible = false; muka(joni, "kaget"); joni.st.simbolMulut = "teriak"; joni.st.kedipManual = 0; joni.J.kepala.rotation.x -= 0.35; bapak.root.visible = false; joni.root.updateMatrixWorld(true); for (const [q, sx] of [["L", 1], ["R", -1]]) tel(joni, q, RL(joni, sx * 0.5, 1.32 + 0.07 * Math.sin(s * 6 + sx), 0.3), AK(joni, sx * 0.3, 0.9, 0.3), AK(joni, 0, 0, 1), "buka", RL(joni, sx, 0.8, -0.1), 1); },
      c: (s) => { const g = getar(s * 0.2, 0.006), h = joni.posisi("kepala"); return { p: v3(0.55 - 0.3 * s + g.x, 1.22 + 0.12 * s + g.y, 1.0 - 0.06 * s), l: h, mm: 34, gg: 0 }; } },
    { t: 18.65, n: "S10d mata Joni: ketiak bapak makin dekat, makin dekat...", w: PAG, m: "tegang", sisip: true,
      a(s, t) { diBus(1.5, LB(t), 0.3); joni.root.visible = false; muka(bapak, "datar"); NEMPEL.push(() => { bau.visible = true; bau.position.copy(KETIAK()).add(v3(0.12, 0.02, -0.1)); bau.rotation.set(0, P / 2 + 0.6, 0); bau.userData.update(t * 0.5, 1); }); },
      c: (s) => { const g = v3(0.02 * Math.sin(s * 5), 0.015 * Math.sin(s * 7), 0), k = KETIAK(), q = Math.pow(cl(s / 0.9, 0, 1), 1.5); return { p: v3(0.62, 1.3, -0.75).lerp(k.clone().add(v3(0.2, -0.02, -0.17)), q).add(g), l: k.clone().add(v3(0, 0.1 * (1 - q), 0)), mm: 30, gg: 0 }; } },
    { t: 19.55, n: "S10e PLOK: nyusruk di ketiak, bleh, muka menghijau", w: PAG, m: "cerah", subjek: () => bapak, a: (s, t) => diBus(s + 1.85, t, 1), c: (s) => { const c = kBus(s + 1.85), g = EfekAksi.guncang(s, 0, 0.09, 6); c.p.add(g); c.l.add(g); c.mm *= 1 + 0.3 * Math.exp(-s * 5) + 0.12 * seg(s, 0.3, 1.1); return c; } },
    { t: 20.7, n: "S11 muka hijau: \"Motor 🤬! Mobil 🤬! Sopir bus juga 🤬!\"", w: PAG, m: "cerah", subjek: () => joni, bicara: () => joni,
      a(s, t) { const T = [B.F.t0, B.G.t0, B.H.t0].map((x) => x - 20.7), n = T.reduce((a, b) => a + Math.max(0, GK.sentak(s - b, 5)), 0), g = 0.15 * Math.sin(s * 2.4); dalamBus(t, 4 * s, 0.1 * g, 0); figur[1].root.visible = false; joni.root.visible = true;
        GK.gantung(joni, t, { asal: [0, -0.52], arah: 0, s: "R", ring: ring(-1, -0.6).titik(), sumbu: v3(0, 0, 1), goyang: g, lempar: 0.12 + 0.12 * n, kepalaTahan: 0.3 }); joni.J.kepala.rotation.y = 0.28 - 0.56 * seg(s, T[1] - 0.2, T[1]) + 0.28 * seg(s, T[2] - 0.2, T[2]); joni.J.kepala.rotation.x += 0.1 * n;
        tel(joni, "L", RL(joni, 0.12, 0.98 + 0.02 * Math.sin(s * 6), 0.2), AK(joni, -1, 0.1, 0), AK(joni, 0, 0, -1), "santai", RL(joni, 0.7, 0.6, 0), 1, 0.05); muka(joni, "mual", "ngamuk", s > T[0] - 0.05 && s < 4.0 ? 0.8 + n : 0); hijau(0.75); },
      c: (s, u) => ({ p: v3(0.1, 1.36, 1.35 - 0.3 * ss(u)), l: v3(0, 1.36, -0.5), mm: 45, gg: 0.12 }) },
    { t: 24.9, n: "S12 KAMIS: jalan kaki, mobil menerjang genangan", w: SI, m: "cerah", subjek: () => joni, teks: [hari("KAMIS")],
      a(s, t) { const tC = 1.2, ks = s - tC, x = 8.35; taruh(gen, 6.1, 0, ZK + 1.25, P / 2); taruh(biru, 5.0, 0, ZK + 0.9 + ks * 8); biru.userData.putarRoda(ks * 8); sopirBiru.root.visible = true; GK.sopir(sopirBiru, biru, {});
        const z = jalanKe(Math.min(s, tC + 0.02) + 0.3, x, ZK, 0).z, nol = seg(ks, -0.45, -0.2), tm = seg(ks, -0.06, 0.12) * (1 - seg(ks, 0.5, 0.78)), bs = seg(ks, 0.55, 0.85);
        if (ks < 0.02) naikTrotoar(joni); else { const md = seg(ks, 0.02, 0.2); Gerak.diam(joni, t, { asal: [x + 0.16 * md, z + 0.05], arah: 0.75 * tm + 0.1 * bs }); naikTrotoar(joni); joni.root.position.y += 0.05 * Math.sin(P * md); }
        badanBasah(tm, bs, s); if (tm < 0.05 && bs < 0.05) { joni.J.kepala.rotation.y -= 0.75 * nol; }
        cip.position.set(7.0, 0.05, ZK + 1.4); cip.userData.update(ks); noda.set(seg(ks, 0.25, 0.5)); if (ks < -0.3) muka(joni, "santai"); else if (ks < 0.06) muka(joni, "kaget"); else if (ks < 0.62) muka(joni, "merem"); else muka(joni, "merem", "dongkol", (ks - 0.62) / 0.2); },
      c: () => ({ p: v3(9.3, 1.35, ZK + 5.3), l: v3(7.7, 1.0, ZK + 0.8), mm: 36, gg: 0.12 }) },
    { t: 27.2, n: "S13 diklakson motor di trotoar, terlonjak", w: SI, m: "cerah", subjek: () => joni,
      a(s, t) {   // menunduk lihat jaket kotor -> TIN! bahu tersentak -> menoleh & berbalik ke motor -> TIN! mundur selangkah -> balik lagi, menahan marah, mendongak (nyambung ke S14)
        noda.set(1); const z = ZK + 1.6, j1 = GK.sentak(s - 0.36, 9), j2 = GK.sentak(s - 0.63, 9), p1 = Math.max(0, j1), p2 = Math.max(0, j2), kejut = Math.max(0, 1 - Math.abs(s - 0.43) / 0.09) + 0.7 * Math.max(0, 1 - Math.abs(s - 0.7) / 0.08), hd = seg(s, 0.42, 0.62) * (1 - seg(s, 0.95, 1.22)), bs = 1 - seg(s, 0.34, 0.44), geram = seg(s, 1.0, 1.35);
        const zm = z - 1.25 - 2.6 * Math.pow(1 - cl(s / 0.34, 0, 1), 1.6); arahMotor(7.75, zm + 0.05 * (p1 + p2), 0, Y); motor.rotateZ(-0.05 * GK.sentak(s - 0.3, 5)); motor.updateMatrixWorld(true); naik(jO, { condong: 0.14 + 0.1 * (p1 + p2), angguk: 0.12 * (p1 + p2) }); pakaiHelm(jO, 0);
        joni.root.visible = true; Gerak.diam(joni, t, { asal: [8.55 + 0.14 * seg(s, 0.62, 0.74) * (1 - geram), z], arah: 0.1 * bs - 0.95 * hd + 0.05 }); naikTrotoar(joni); joni.root.position.y += 0.075 * kejut; joni.J.perut.rotation.x += -0.14 * kejut + 0.05 * geram; joni.J.kepala.rotation.y -= 0.3 * hd; joni.J.kepala.rotation.x += -0.1 * kejut + 0.12 * geram * (1 - seg(s, 1.25, 1.4)); joni.root.updateMatrixWorld(true);
        if (bs > 0.02) badanBasah(0, bs, s + 2.3);
        const ag = seg(s, 0.37, 0.44) * (1 - seg(s, 0.8, 1.05)); if (ag > 0) for (const [q, sx] of [["L", 1], ["R", -1]]) tel(joni, q, RL(joni, sx * (0.34 + 0.05 * kejut), 1.02 + 0.14 * kejut, 0.24), AK(joni, sx * 0.35, 0.85, 0.35), AK(joni, 0, 0, 1), "buka", RL(joni, sx * 0.8, 0.7, -0.2), ag);
        if (geram > 0) for (const [q, sx] of [["L", 1], ["R", -1]]) kepal(joni, q, RL(joni, sx * 0.3, 0.86 + 0.012 * Math.sin(s * 60), 0.2), AK(joni, sx * 0.1, 0.5, 0.9), RL(joni, sx * 0.8, 0.7, -0.4), geram);
        if (s < 0.36) muka(joni, "dongkol"); else if (s < 0.95) { muka(joni, "kaget"); joni.st.kedipManual = 0; } else muka(joni, "dongkol", "ngamuk", (s - 1.0) / 0.2); if (hd > 0.3) joni.lihat(jO.posisi("kepala")); },
      c: (s, u) => ({ p: v3(7.1, 1.45, ZK + 5.4 - 0.2 * u), l: v3(8.2, 1.15, ZK + 1.1), mm: 36, gg: 0.12 }) },
    { t: 28.6, n: "S14 teriak ke langit \"SEMUA KENDARAAN 🤬!!!\" (kamera naik)", w: SI, m: "cerah", subjek: () => joni, bicara: () => joni,
      a(s, t) { noda.set(1); const w = seg(s, 0.05, 0.3), h = w * (s < 2.2 ? 1 : 0), z = ZK + 1.6, g = 0.015 * Math.sin(s * 40) * h; joni.root.visible = true; Gerak.diam(joni, t, { asal: [8.55, z], arah: 0.05 }); naikTrotoar(joni); joni.J.perut.rotation.x -= 0.2 * w; joni.J.dada.rotation.x -= 0.12 * w; joni.J.kepala.rotation.x -= 0.42 * w; joni.J.kepala.rotation.z += 0.04 * Math.sin(s * 31) * h; joni.root.updateMatrixWorld(true);
        for (const [q, sx] of [["L", 1], ["R", -1]]) kepal(joni, q, RL(joni, sx * 0.43, 1.4 + g, 0.16), AK(joni, sx * 0.15, 1, 0.1), RL(joni, sx * 0.9, 0.6, -0.1), w); muka(joni, "ngamuk"); joni.lihat(v3(8.6, 6, z + 5)); arahMotor(7.75, z - 1.25, 0, Y); naik(jO); pakaiHelm(jO, 0); },
      c: (s) => { const k = seg(s, 0.1, 2.0); return { p: v3(8.7, lerp(2.0, 3.6, k), ZK + lerp(4.1, 4.3, k)), l: v3(8.45, lerp(1.35, 1.1, k), ZK + 1.6), mm: 40, gg: 0.2 }; } },
    { t: 31.2, n: "S15a TWIST: Joni nyebrang, senyum-senyum ke HP", w: SI, m: "cerah", subjek: () => joni,
      a(s) { noda.set(0.8); jalanKe(s + 0.3, 5.2, ZB, -P / 2); mainHP(joni, 1); muka(joni, "ramah"); },
      c: (s) => { const x = joni.root.position.x; return { p: v3(x - 2.3, 1.2, ZB + 1.5), l: v3(x, 1.08, ZB), mm: 40, gg: 0.15 }; } },
    { t: 31.85, n: "S15b dari aspal: kaki Joni santai, tiga kendaraan menerjang", w: SI, m: "cerah", sisip: true, teks: [[0, 1.45, "JUMAT", "judul"]],   // JUMAT di sini: latar atas langit, tak menimpa papan toko S15a
      a(s) { noda.set(0.8); const d = 15 - 19 * s; menerjang(d, d + 1.5, d + 1, 0); jalanKe(s + 0.5, 4.3, ZB, -P / 2); mainHP(joni, 1); muka(joni, "ramah"); },
      c: (s) => { const g = getar(s, 0.012 + 0.03 * s); return { p: v3(3.35 + g.x, 0.32 + g.y, ZB + 2.6), l: v3(3.55, 0.95, 50), mm: 30, gg: 0 }; } },
    { t: 32.3, n: "S15c sopir mobil banting rem", w: SI, m: "cerah", sisip: true,
      a(s) { menerjang(3.4 - 6 * s, 6, 9, seg(s, 0, 0.1)); asapBan(s + 0.2, [[1.0, mobil.position.z + 1.1], [2.4, mobil.position.z + 1.1]], 1.1); },
      c: (s) => { const g = getar(s, 0.025), z = mobil.position.z; return { p: v3(0.75 + g.x, 0.6 + g.y, z + 4.5 - 1.6 * s), l: v3(1.6, 1.0, z + 0.6), mm: 40, gg: 0 }; } },
    { t: 32.6, n: "S15d pengendara motor banting rem, ekor terangkat", w: SI, m: "cerah", sisip: true,
      a(s) { menerjang(1.6, 2.9 - 5.5 * s, 5, 0.3 + 0.7 * seg(s, 0, 0.2)); asapBan(s + 0.2, [[3.5, motor.position.z + 0.6]], 1.2); },
      c: (s) => { const g = getar(s, 0.025), z = motor.position.z; return { p: v3(2.75 + g.x, 0.45 + g.y, z + 3.5 - 1.4 * s), l: v3(3.5, 1.0, z + 0.2), mm: 40, gg: 0 }; } },
    { t: 32.9, n: "S15e bus kota menjulang ngerem", w: SI, m: "cerah", sisip: true,
      a(s) { menerjang(0.9, 1.1, 3.2 - 5.5 * s, 1); asapBan(s + 0.2, [[4.35, bus.position.z + 2.4], [6.35, bus.position.z + 2.4]], 1.3); },
      c: (s) => { const g = getar(s, 0.03), z = bus.position.z; return { p: v3(4.3 + g.x, 0.35 + g.y, z + 7.6 - 1.8 * s), l: v3(5.0, 1.75, z + 3.6), mm: 36, gg: 0 }; } },
    { t: 33.2, n: "S15f gerak lambat: ketiganya berhenti sejengkal dari Joni, Joni tetap main HP", w: SI, m: "cerah", lebar: true, subjek: () => joni,
      a(s, t) { const q = cl(s / TZ, 0, 1), d = Math.pow(1 - q, 2), n = 1 - seg(s, TZ + 0.1, TZ + 0.28); menerjang(1.0 * d, 1.4 * d, 1.6 * d, n); asapBan(s + 0.3, ROEM(), 1.5); gel.update(s - TZ, v3(XJ, 0.02, ZB - 0.4)); noda.set(0.8); joni.root.visible = true; Gerak.diam(joni, t, { asal: [XJ, ZB + 0.1], arah: -P / 2 + 0.5 }); mainHP(joni, 1); muka(joni, "ramah"); },
      c: (s) => { const g = EfekAksi.guncang(s, TZ, 0.1, 6), k = seg(s, 0, 0.8); return { p: v3(0.7 + g.x, 1.55 + g.y, ZB + 4.9 - 0.5 * k), l: v3(2.75, 0.8 + g.y, ZB - 0.4), mm: 37 + 3 * k, gg: 0 }; } },
    { t: 34, n: "S16a sopir mobil: JONI", w: SI, m: "cerah", subjek: () => jM, punch: 0.15,
      a(s) { zebraKendaraan(99); marahSopir(jM, mobil, s, 0.1, 0.85); muka(jM, "kaget", "ngamuk", s / 0.2); jM.lihat(v3(XJ, 1.3, ZB)); }, c: cR(v3(HENTI.mobil[0], 0, HENTI.mobil[1]), [-0.15, 1.28, 2.95], [-0.2, 1.27, 2.75], [-0.36, 1.18, 0], null, 50) },
    { t: 34.9, n: "S16b pengendara motor buka helm: JONI", w: SI, m: "cerah", subjek: () => jO,
      a(s) { zebraKendaraan(99, true); const pg = seg(s, 0.0, 0.2), ak = seg(s, 0.28, 0.6), tr = seg(s, 0.65, 1.0); naik(jO, { condong: 0.05 + 0.1 * tr, lepasL: true, lepasR: true }); helm.visible = true; helm.userData.kaca(0); rambut(jO, ak > 0.35); PR.tempelHelm(helm, jO);
        const p0 = helm.position.clone(); helm.position.lerp(p0.clone().add(v3(0, 0.4, 0.2)), ak).lerp(RL(jO, 0, 0.88, 0.36), tr); helm.updateMatrixWorld(true); jO.st.tembus = true;
        for (const [q, sx] of [["L", 1], ["R", -1]]) tel(jO, q, motor.localToWorld(v3(0.31, 1.0, -sx * 0.29)).lerp(helm.localToWorld(v3(sx * 0.36, -0.06, 0.02)), pg), AK(jO, -sx * 0.1, 1, 0.2), AK(jO, -sx, 0, 0), "santai", RL(jO, sx, 0.8, -0.1), 1, 0.02); muka(jO, "dongkol", "ngamuk", (s - 1.0) / 0.2); jO.lihat(v3(XJ, 1.3, ZB)); },
      c: cR(v3(HENTI.motor[0], 0, HENTI.motor[1]), [0.45, 1.55, 2.8], [0.35, 1.5, 2.6], [0, 1.25, 0], null, 45) },
    { t: 36.7, n: "S16c sopir bus: JONI", w: SI, m: "cerah", subjek: () => jB,
      a(s) { zebraKendaraan(99, true); helmDiPangkuan(); marahSopir(jB, bus, s, 0.1, 1.0); muka(jB, "kaget", "ngamuk", s / 0.2); jB.lihat(v3(XJ, 1.3, ZB)); }, c: cR(v3(HENTI.bus[0], 0, HENTI.bus[1]), [-0.45, 2.0, 6.3], [-0.5, 1.98, 6.1], [-0.6, 1.95, 3], null, 50) },
    { t: 37.7, n: "S17a semua Joni: \"🤬 NI ORANG!!!\"", w: SI, m: "cerah", lebar: true, subjek: () => jO, punch: 0.1,
      a(s, t) { zebraKendaraan(99, true); const hn = gebrak(s, 0.15, 1.4); marahSopir(jM, mobil, s + 0.2, 0.1, 1.6); marahSopir(jB, bus, s + 0.2, 0.15, 1.6); naik(jO, { condong: 0.12 + 0.06 * hn, lepasL: true, lepasR: true }); helmDiPangkuan(true); kepal(jO, "R", RL(jO, -0.36, 1.32 + 0.08 * hn, 0.3), AK(jO, 0, 1, 0.1), RL(jO, -0.9, 0.7, 0), 1); [jM, jO, jB].forEach((k) => { muka(k, "ngamuk"); k.lihat(v3(XJ, 1.3, ZB)); });
        },
      c: (s, u) => { const g = getar(s, 0.015 * (s > 0.15 && s < 1.4 ? 1 : 0)); return { p: v3(3.25 + g.x, 2.15 + g.y, 67.0 - 0.4 * ss(u)), l: v3(3.45, 1.1, 58.4), mm: 34, gg: 0.1 }; } },
    { t: 39.2, n: "S17b Joni diam, kedip dua kali", w: SI, m: "cerah", subjek: () => joni,
      a(s, t) { noda.set(0.8); joni.root.visible = true; Gerak.diam(joni, t, { asal: [XJ, ZB + 0.3], arah: P }); mainHP(joni, 0); joni.lihat(v3(XJ, 1.4, 50)); muka(joni, "polos"); const kd = (a) => (s > a && s < a + 0.17 ? Math.sin(((s - a) / 0.17) * P) : 0); joni.st.kedipManual = Math.max(kd(0.6), kd(1.1)); },
      c: cR(v3(XJ, 0, ZB + 0.3), [0.05, 1.42, -2.2], [0.04, 1.42, -1.95], [0, 1.38, 0], null, 55, 0.05) },
    { t: 41.1, n: "S18 PENUTUP: Joni lanjut main HP & jalan, kamera naik", w: SI, m: "hangat", lebar: true, subjek: () => joni, teks: [[2.9, 5.2, "Kamu Joni<br>yang mana? 👇", "judul"]],
      a(s, t) { zebraKendaraan(99, true); helmDiPangkuan(); [jM, jO, jB].forEach((k) => muka(k, "dongkol")); noda.set(0.8); const tj = 1.0, x = XJ; if (s < tj) { joni.root.visible = true; Gerak.diam(joni, t, { asal: [x, ZB + 0.3], arah: lerp(-P, -P / 2, seg(s, 0.5, 0.95)) }); } else jalanKe((s - tj) * 0.8, x, ZB + 0.3, -P / 2); mainHP(joni, seg(s, 0.2, 0.5)); muka(joni, "polos", "santai", (s - 0.3) / 0.4); [jM, jO, jB].forEach((k) => k.lihat(RL(joni, 0, 1.3, 0))); },
      c: (s, u) => { const k = ss(u); return { p: v3(lerp(3.0, 2.2, k), lerp(2.2, 4.6, k), lerp(67.6, 70.6, k)), l: v3(lerp(3.1, 2.4, k), lerp(0.95, 0.5, k), 59.5), mm: 32, gg: 0.1 }; } }
  ];

  // ---------------- LIP-SYNC ----------------
  const LS = Lipsinkron.buat({ baris: window.BARIS_JALAN, amplop: window.AMPLOP_JALAN }), PENUTUR = [[joni, "Joni"], [jM, "Semua"], [jO, "Semua"], [jB, "Semua"]];
  // ---------------- GREGET: tiap umpatan menghantam tepat di huruf K (waktu & kekuatan dari WAKTU_JALAN.MAKI) ----------------
  const MAKI = window.WAKTU_JALAN.MAKI, maki = (t) => MAKI.find((m) => t >= m.t - 0.22 && t < m.t1 + 0.45) || null;
  const kuatMaki = (m, t) => seg(t, m.t - 0.02, m.t + 0.05) * (1 - seg(t, m.t1 + 0.05, m.t1 + (m.id === "I" ? 0.55 : 0.4)));   // 0..1: menganga, merah, kamera dekat
  const garis = document.createElement("canvas"); garis.width = 540; garis.height = 960; garis.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none"; document.body.appendChild(garis); const gx = garis.getContext("2d"), acak = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function greget(t) {   // garis ledakan komik di tepi bingkai + subtitle meloncat
    gx.clearRect(0, 0, 540, 960); const m = maki(t), sub = document.querySelector(".ov.sub"), x = m ? t - m.t : -1;
    if (sub) { const q = x >= 0 ? Math.exp(-x * 7) : 0; sub.style.transform = q > 0.01 ? `translateX(-50%) scale(${(1 + (m.id === "I" ? 0.16 : 0.4) * q * Math.min(1, m.g)).toFixed(3)}) rotate(${(4 * q * Math.sin(x * 60)).toFixed(2)}deg)` : ""; }
    const AKSI = [[9.2, T0R + TS], [17.3, 17.65], [19.25, 19.55], [32.3, 33.2 + TZ]], rem = AKSI.reduce((w, [a, b]) => (t >= a && t < b + 0.3 ? 1 - seg(t, b + 0.1, b + 0.3) : w), 0); layarAksi.impak(AKSI.some(([, b]) => b !== 17.65 && t >= b && t < b + 0.07) ? 1 : 0, 1);   // rem mendadak: garis panik + satu kejap impact frame saat roda hampir menyentuh bemper
    if (!rem && (!m || x < 0 || m.g < 0.55)) return; const w = rem || Math.min(1, m.g) * (1 - seg(t, m.t1 - 0.1, m.t1 + 0.1)), f = Math.floor(t * 15), n = 46; if (w <= 0) return;
    for (let i = 0; i < n; i++) { const a = ((i + acak(i + f * 7)) / n) * P * 2, d = 0.012 + 0.03 * acak(i * 3 + f), r0 = 1.0 - 0.3 * w * acak(i * 5 + f * 3), X = (q, rr) => [270 + Math.cos(q) * 330 * rr, 400 + Math.sin(q) * 560 * rr]; gx.fillStyle = i % 4 ? "rgba(255,255,255,.92)" : "rgba(255,210,26,.95)"; gx.beginPath(); gx.moveTo(...X(a, r0)); gx.lineTo(...X(a - d, 2.2)); gx.lineTo(...X(a + d, 2.2)); gx.fill(); }
  }
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => {
      waktu = t; a0(s, t); const m = maki(t), e = m ? kuatMaki(m, t) : 0, x = m ? t - m.t : 0; asap.sembunyi();
      for (const [k, nm] of PENUTUR) {
        if (!k.root.visible) continue; const v = LS.visem(t, nm); if (!v) continue; v.lebar = Math.min(1.15, v.lebar * 1.25); v.buka = Math.min(1, v.buka * 1.35);
        if (e > 0 && x >= 0) { const g = Math.min(1, m.g), q = e * (1 - seg(t, m.t1 - 0.04, m.t1 + 0.04)); muka(k, "ngamuk", "murka", e); v.buka = lerp(v.buka, (0.6 + 0.4 * g) * (0.78 + 0.22 * Math.abs(Math.sin(x * 19))), q); v.lebar = lerp(v.lebar, 1.05, q); v.gigi = lerp(v.gigi || 0, 1, q); v.bulat = lerp(v.bulat || 0, 0, q); v.bicara = Math.max(v.bicara, q); if (q > 0.5) k.st.simbolMulut = "teriak"; k.J.kepala.rotation.x += (m.id === "I" ? -0.06 : 0.13) * g * Math.exp(-x * 6); k.J.kepala.rotation.z += 0.05 * g * e * Math.sin(x * 46); }
        k.st.visem = v; k.J.kepala.rotation.x += v.energi * 0.05;
        if (m && !(t >= 16.2 && t < 24.9)) { MERAH.find((q) => q[0] === k)[1](0.62 * Math.min(1, m.g) * e); }
      }
      if (m && (m.id === "D" || m.id === "I")) { const k = joni; NEMPEL.push(() => asap.update(t, k, e * m.g)); }
      if (m && m.id === "J") NEMPEL.push(() => asap.update(t, jO, e));
    };
    sh.c = (s, u) => {
      const c = c0(s, u), t = s + sh.t, m = maki(t); if (!m || sh.n.startsWith("S17b")) return c; const x = t - m.t, g = Math.min(1.1, m.g), e = kuatMaki(m, t), lebar = m.id === "J";
      const z = x < 0 ? -0.05 * seg(t, m.t - 0.2, m.t - 0.02) : e * ({ I: 1.15, J: 0.42 }[m.id] || 0.12 + 0.2 * g + 0.1 * g * Math.exp(-x * 8));   // ancang mundur sedikit, lalu menyentak masuk
      const kp = lebar ? v3(2.88, 1.2, 57.9) : joni.posisi("kepala"), l = c.l.clone().lerp(kp, (m.id === "I" || lebar ? 0.9 : 0.55) * e), gt = x >= 0 ? 0.035 * g * Math.exp(-x * 5) * c.p.distanceTo(l) / 2.6 : 0;
      l.x += gt * Math.sin(x * 83); l.y += gt * Math.sin(x * 97 + 1); return Object.assign({}, c, { l, mm: c.mm * (1 + z) });
    };
  });

  const ledak = (t, d, teks, di, geser, besar) => ({ t, d, jenis: "ledak", teks, di, geser, besar });
  K.mulai({
    nama: "HukumJalanRaya", DUR, SHOT, BENDA, pusatZ: true, kabut: [60, 260],
    GRADE: { cerah: { sat: 1.0, kon: 1.03, suhu: 0.04, exp: 1.02, vig: 0.14 }, terik: { sat: 1.04, kon: 1.05, suhu: 0.13, exp: 1.08, vig: 0.16 }, tegang: { sat: 0.82, kon: 1.1, suhu: 0.02, exp: 0.96, vig: 0.5 }, hangat: { sat: 1.02, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.2 } },
    env: ["pagi", "siang"], KATA: window.KATA_JALAN.map((k) => (k[0] === "nenek" || k[0] === "lu?!" ? [k[0], k[1], k[2], 5.5, k[4]] : k)), /* "Jalan punya" | "nenek lu?!" */ LUNCUR: 0, SUB: { kata: 3, kapital: false }, KUNING: new Set(["K****NG", "🤬", "KECOA", "BOCOR", "NENEK", "JONI"]),
    EFEK: [ledak(KENA1, 0.5, "KREEK!", () => mobil.userData.spionTitik("R"), [0.12, -0.27], 0.17), ledak(KENA2, 0.5, "KREEK!", () => biru.userData.spionTitik("R"), [0.12, -0.27], 0.17), ledak(8.8, 0.4, "CIIIT!", () => biru.localToWorld(v3(0, 1.0, -1.9)), [0.12, -0.2], 0.18), ledak(19.95, 0.7, "BLEH!", () => joni.posisi("kepala"), [0.2, 0.28], 0.17), ledak(27.56, 0.6, "TIN TIN!", () => motor.localToWorld(v3(0.5, 1.1, 0)), [-0.05, 0.12], 0.17)],
    reset(t) {
      NEMPEL = []; SILAU.forEach((m) => (m.visible = t >= 31.2 && t < 34)); MERAH.forEach((q) => q[1](0)); JR.grup.position.set(0, 0, 0); hijau(0); noda.set(0); cip.userData.update(-1); bau.visible = false; bekas.visible = false; ASAP.forEach((m) => (m.visible = false)); gel.update(-1, v3(0, 0, 0)); lampuBus.intensity = 0; bus.userData.gantungan.forEach((q) => (q.grup.visible = true));
      for (const m of [mobil, biru]) { m.userData.spion.R.rotation.set(0, 0, 0); m.userData.setir.rotation.z = 0; m.userData.kabin.rotation.set(0, 0, 0); m.userData.rem(0); }
      bus.userData.kabin.rotation.set(0, 0, 0); bus.userData.ayun(0); for (const d in bus.userData.dinding) bus.userData.dinding[d].visible = true;
      const dalam = t >= 16.2 && t < 24.9; parkir.forEach((m) => { m.visible = !dalam; m.position.set(m.userData.x, 0, m.userData.z); m.rotation.set(0, P, 0); });
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; k.topi(true); }
    },
    setelahAksi(t) { NEMPEL.forEach((f) => f()); greget(t); }, awal: 1.0
  });
})();
