/* POHON DIKULITI — adegan 9:16 (naskah v1.4, VO vo/vo_susun.wav 128,4 dtk, DAFTAR_ADEGAN.md v1: 64 adegan / 76 potongan, PLAN_STILL.md v1).
   Set: set-pohon.js · properti: properti-pohon.js (+ PropMangga, PropHujan) · gerak: GP (gerak-pohon.js = GerakMangga + kerat/oles/lempar) + GI + GL + GA + Gerak.
   Cek: node lembar.js Pohon_Dikuliti.html PohonDikuliti _cek/s1.jpg 1 20 1 270 · (dari tes) node cek-kamera.js "Pohon Dikuliti/Pohon_Dikuliti.html" PohonDikuliti 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, PP = PropPohon, PM = PropMangga, S = SetPohon.buat(K), T = S.T;
  const GP = GerakPohon.buat(K), GH = GP, GI = GerakIjo.buat(K, GH), GL = GerakLebah.buat(K, GH);
  const KATA = window.KATA_POHON, DUR = +(KATA[KATA.length - 1][2] + 0.45).toFixed(3);
  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const gl = tk("galih", "galih", "Galih"), gp = tk("galihP", "galih_parkir", "Galih"), ph = tk("harso", "pak_harso", "Pak Harso"), tg_ = tk("togar", "togar_juragan", "Bang Togar"),
    yy = tk("yayuk", "bu_yayuk", "Bu Yayuk"), ni = tk("nia", "nia", "Nia"), te = tk("tegar", "tegar", "Tegar"), wg = [tk("w0", "bu_retno", "Warga"), tk("w1", "mbah_giman", "Warga")];
  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; }, tetap = (n, o) => { o.name = n; scene.add(o); return o; }, B = {};
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  B.pisau = bd("pisau", PP.pisau()); B.alat = bd("alat", PP.alat()); B.kulit = bd("kulit", PP.kulitKupas());
  B.tas = bd("tas", (() => { const g = new T3.Group(), km = mat("#7a8a5a", 0.95); const m = mesh(new T3.BoxGeometry(0.3, 0.32, 0.14), km, g, 0, 0, 0); m.scale.set(1, 1, 1);
    mesh(new T3.SphereGeometry(0.15, 12, 8, 0, P * 2, 0, P / 2), km, g, 0, 0.15, 0).scale.set(1, 0.35, 0.5); const tali = mesh(new T3.TorusGeometry(0.13, 0.012, 6, 20, P), mat("#5a6a3a", 0.9), g, 0, 0.17, 0); tali.rotation.z = 0;
    mesh(new T3.BoxGeometry(0.2, 0.012, 0.02), mat("#d8c8a0", 0.9), g, 0, 0.02, 0.071); return g; })());
  B.kayu = bd("kayuBakar", (() => { const g = new T3.Group(), km = mat("#7a5434", 0.9); for (let i = 0; i < 7; i++) { const c = mesh(new T3.CylinderGeometry(0.025, 0.03, 0.75, 6), km, g, (i % 3 - 1) * 0.045, 0, Math.floor(i / 3) * 0.04 - 0.04); c.rotation.z = 0.05 * (i - 3); }
    mesh(new T3.TorusGeometry(0.09, 0.01, 4, 14), mat("#c8b070", 0.9), g, 0, 0.1, 0).rotation.x = P / 2; return g; })());
  B.timb = bd("timbangan", PM.timbangan()); B.dompT = bd("dompolTimbang", PP.dompol({ n: 22, seed: 71 })); B.dompK = bd("dompolKecil", PP.dompol({ n: 14, kecil: true, seed: 72 }));
  B.uang = bd("uang", Properti.uang({ nominal: 50 })); B.uangT = bd("uangTipis", Properti.uang({ nominal: 5 })); B.receh = bd("receh", Properti.uang({ nominal: 2 }));
  B.karung = bd("karungPupuk", PP.karung()); B.karungK = bd("karungKering", PP.karung());
  B.amplop = bd("amplop", (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.2, 0.11, 0.006), mat("#f2ead6", 0.8), g, 0, 0, 0); mesh(new T3.BoxGeometry(0.2, 0.05, 0.007), mat("#e2d6b6", 0.8), g, 0, 0.035, 0.001).rotation.x = -0.4; return g; })());
  B.peluit = bd("peluit", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.014, 0.014, 0.05, 12).rotateZ(P / 2), mat("#ff7a1a", 0.4), g, 0, 0, 0); mesh(new T3.SphereGeometry(0.02, 12, 10), mat("#ff7a1a", 0.4), g, -0.02, -0.006, 0); return g; })());
  const kerIsi = (seed) => { const k = PM.keranjang({ seed, muda: false }); if (k.userData.isi) k.userData.isi(0); const t = PP.tumpuk({ n: 320, jari: 0.2, tinggi: 0.1, seed }); t.position.y = 0.1; k.add(t); return k; };
  B.ker = bd("keranjang", kerIsi(81)); B.kerK = bd("keranjangKeriput", (() => { const k = PM.keranjang({ seed: 82, muda: false }); if (k.userData.isi) k.userData.isi(0); const t = PP.tumpuk({ n: 300, jari: 0.2, tinggi: 0.1, keriput: 1, seed: 9 }); t.position.y = 0.1; k.add(t); return k; })());
  B.kerKosong = [0, 1, 2, 3, 4, 5].map((i) => { const k = bd("kerKosong" + i, PM.keranjang({ seed: 90 + i, muda: false })); if (k.userData.isi) k.userData.isi(0); return k; });
  B.jatuhK = Array.from({ length: 10 }, (_, i) => bd("keriputJatuh" + i, PP.dompol({ n: 8, kecil: true, keriput: true, seed: 100 + i })));
  B.buah = bd("buahKupas", PP.kelengkeng({ kupas: 0.6, kering: 1 })); B.buahM = bd("buahMakro", PP.kelengkeng({ kupas: 0.7, kering: 1 })); B.az = bd("segenggam", PP.dompol({ n: 10, kecil: true, seed: 5 }));
  B.kantong = bd("kantong", PP.kantong({})); B.gelas = bd("gelas", PP.gelas()); B.tumpukKantong = bd("tumpukKantong", (() => { const g = new T3.Group(); for (let i = 0; i < 9; i++) { const k = PP.kantong({}); k.position.set((i % 3) * 0.16 - 0.16, 0, Math.floor(i / 3) * 0.08 - 0.08); g.add(k); } return g; })());
  B.lapak40 = bd("lapak40", PP.lapak({ kecil: true, sub: "40rb / kg" })); B.lapakKosong = bd("lapakKosong", (() => { const g = new T3.Group(), kw = mat("#9a6a3c", 0.8); mesh(new T3.BoxGeometry(1.6, 0.05, 0.8), kw, g, 0, 0.78, 0); for (const x of [-0.75, 0.75]) for (const z of [-0.35, 0.35]) mesh(new T3.BoxGeometry(0.05, 0.78, 0.05), kw, g, x, 0.39, z);
    for (const x of [-0.5, 0, 0.5]) mesh(new T3.CylinderGeometry(0.24, 0.22, 0.03, 24), mat("#c8a060", 0.9), g, x, 0.82, -0.05); return g; })());
  B.gunung = [0, 1, 2].map((i) => bd("lapakGunung" + i, (() => { const L = PP.lapak({ teks: "KELENGKENG", sub: "obral!" }), t = PP.tumpuk({ n: 900, jari: 0.55, tinggi: 0.3, seed: 30 + i }); t.position.set(0, 0.81, -0.05); L.add(t); return L; })()));
  B.mejaJalan = bd("mejaJalan", (() => { const g = new T3.Group(), kw = mat("#9a7448", 0.8); mesh(new T3.BoxGeometry(1.2, 0.05, 0.6), kw, g, 0, 0.72, 0); for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) mesh(new T3.BoxGeometry(0.05, 0.72, 0.05), kw, g, x, 0.36, z); return g; })());
  B.ukur = bd("ukur", (() => { const g = new T3.Group(), m = mat("#ffd21a", 0.5, { emissive: new T3.Color("#ffb800"), emissiveIntensity: 0.5 }); mesh(new T3.BoxGeometry(0.006, 1, 0.006), m, g, 0, 0, 0); for (const y of [-0.5, 0.5]) mesh(new T3.BoxGeometry(0.03, 0.004, 0.004), m, g, 0, y, 0); g.traverse((c) => { if (c.isMesh) c.userData.tanpaTinta = true; }); return g; })());
  B.alatLepas = bd("alatLepas", (() => { const g = new T3.Group(), mG = mat("#b8bec4", 0.3, { metalness: 0.7 }); for (const z of [-0.03, 0.03]) mesh(new T3.BoxGeometry(0.26, 0.002, 0.024), mG, g, 0.12, 0.001, z); mesh(new T3.BoxGeometry(0.2, 0.034, 0.042), mat("#8a5a30", 0.75), g, -0.18, 0.017, 0.08); return g; })());
  B.isi = bd("isiWajah", new T3.PointLight(new T3.Color("#fff2dc"), 4, 3, 1.2));
  // meja + bangku di depan gubuk (menulis, merakit) — x −23, z 2,4
  const TR = v3(-23.0, 0, 2.4);
  B.teras = tetap("mejaGubuk", (() => { const g = new T3.Group(), kw = mat("#8a6440", 0.8); mesh(new T3.BoxGeometry(1.1, 0.04, 0.62), kw, g, 0, 0.73, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) mesh(new T3.BoxGeometry(0.05, 0.73, 0.05), kw, g, x, 0.365, z);
    const bk = new T3.Group(); bk.position.z = -0.62; g.add(bk); g.userData.bangku = bk; mesh(new T3.BoxGeometry(1.2, 0.04, 0.3), kw, bk, 0, 0.42, 0); for (const x of [-0.55, 0.55]) mesh(new T3.BoxGeometry(0.05, 0.42, 0.25), kw, bk, x, 0.21, 0);
    const L = new T3.PointLight(new T3.Color("#ffd8a0"), 0, 7, 1.6); L.position.set(0.2, 2.1, 0.4); g.add(L); g.userData.lampu = L; const bh = mesh(new T3.SphereGeometry(0.05, 12, 10), new T3.MeshStandardMaterial({ color: 0xfff6dc, emissive: new T3.Color("#ffd89a"), emissiveIntensity: 0 }), g, 0.2, 2.15, 0.4); g.userData.bohlam = bh;
    const tiang = mesh(new T3.CylinderGeometry(0.025, 0.03, 2.2, 8), mat("#9a7a3a", 0.8), g, 0.62, 1.1, 0.4); mesh(new T3.BoxGeometry(0.44, 0.03, 0.03), mat("#9a7a3a", 0.8), g, 0.41, 2.2, 0.4); return g; })());
  B.teras.position.copy(TR); const lampuMeja = (k) => { B.teras.userData.lampu.intensity = 3.0 * k; B.teras.userData.bohlam.material.emissiveIntensity = 2.5 * k; };
  const mejaRef = new T3.Object3D(); mejaRef.position.set(TR.x + 0.12, 0.75 - 0.55, TR.z - 0.2); scene.add(mejaRef); const MJ = v3(TR.x, 0.75, TR.z);
  const buku = PropHujan.buku(); scene.add(buku); BENDA.push(buku); buku.name = "buku"; B.pulpen = bd("pulpen", new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(P / 2), mat("#1f3f8a", 0.4)));
  const bukuDiMeja = () => { buku.visible = true; buku.position.set(TR.x, 0.751, TR.z - 0.12); buku.rotation.set(0, P, 0); };
  // ---------- bantu ----------
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const diri = (k, x, z, a, t, ex, y) => GH.diri(k, x, z, a, t, ex, y), ada = (k, e) => GH.ada(k, e);
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kp = (k) => k.posisi("kepala").add(v3(0, 0.08, 0));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  const tunjuk = (k, s, ke, w) => { k.root.updateMatrixWorld(true); const b = k.posisi("bahu" + s), d = ke.clone().sub(b).normalize(); GH.tg(k, s, b.clone().addScaledVector(d, GerakJalan.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  const cam = K.cam, wPos = GP.wpos;
  const keWajah = (k, d0, d1, mm, off, dy) => (s, u) => { const h = kp(k).add(v3(0, dy || 0, 0)), a = K.hadap(k) + (off || 0), d = lerp(d0, d1, ss(u)); return { p: h.clone().add(v3(Math.sin(a) * d, 0.02, Math.cos(a) * d)), l: h, mm: mm || 45, gg: 0.08 }; };
  const orbit = (pusat, r, a0, a1, y0, y1, mm) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat; return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.clone(), mm, gg: 0.05 }; };
  const ikut = (k, dx, dy, dz, ly, mm) => (s, u) => { const h = kp(k); return { p: h.clone().add(v3(dx, dy, dz)), l: h.clone().add(v3(0, ly || 0, 0)), mm: mm || 32, gg: 0.05 }; };
  const bahu = (k, ke, mundur, samping, naik, mm, ly) => (s, u) => { const h = kp(k), tj = typeof ke === 'function' ? ke() : ke, d = tj.clone().sub(h).setY(0).normalize(), sp = v3(d.z, 0, -d.x); return { p: h.clone().addScaledVector(d, -mundur).addScaledVector(sp, samping).add(v3(0, naik, 0)), l: tj.clone().add(v3(0, ly || 0, 0)), mm: mm || 36, gg: 0.05 }; };
  const jalan = (k, t, x, z, a, gaya) => Gerak.jalan(k, t, { asal: [x, z], arah: a, gaya: gaya || "santai" });
  // ---------- teks ----------
  const SIM = (d) => [0, d || 9, "Simulasi, hasil bisa beda", "catatan"], HIT = (a, b, h) => [a, b, h, "hitung"], GMT = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], LB = (a, b, h) => [a, b, h, "lbl"],
    LBS = (a, b, h) => [0, b, `<div style="font:700 .5em 'Poppins','Segoe UI',Arial,sans-serif;opacity:.9;margin-bottom:.35em">Simulasi, hasil bisa beda</div>${h}`, "lbl"], JUDUL = (b) => [0, b, "POHON DIKULITI?!", "judul"];
  // ---------- buku ----------
  const BK = {
    rugi: [{ t: "Laku 300 kg" }, { t: "× Rp30.000" }, { t: "= Rp9.000.000" }, { t: "Modal Rp11.000.000" }, { t: "Rugi −Rp2.000.000", merah: true }],
    untung: [{ t: "Segar 900 kg × Rp40.000" }, { t: "= Rp36.000.000" }, { t: "Kering 200 kg × Rp70.000" }, { t: "= +Rp14.000.000" }, { t: "Biaya −Rp10.000.000" }, { t: "Rugi lalu −Rp2.000.000" }, { t: "BERSIH Rp38.000.000", merah: true }] };
  const tulisBuku = (b, n, q, ling, merah) => buku.userData.tulis(b, n, q, ling, merah);
  const diBuku = (k, t, s) => { bukuDiMeja(); ada(k, "serius"); GP.tulis(k, t, s, { meja: mejaRef, pulpen: B.pulpen, naik: 0.235, jarak: 0.39, buku, tegak: 1.3, jepit: 0.066 }); };
  const camBahu = (s, u) => { buku.updateMatrixWorld(true); const c = buku.localToWorld(v3(0, 0, 0)); return { p: c.clone().add(v3(-0.6, lerp(0.42, 0.38, u), lerp(0.62, 0.55, u))), l: c.clone().lerp(kp(gl), 0.45), mm: 32, gg: 0.04 }; };
  const camBuku = (h0, h1, dz, dx) => (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(0, 0, dz || 0)).add(v3(0.07 + (dx ? lerp(dx[0], dx[1], ss(u)) : 0), 0, 0)); gl.J.kepala.visible = false; return { p: b.clone().add(v3(0.0, Math.min(0.3, lerp(h0, h1, ss(u)) - 0.06), -0.08)), l: b.clone().add(v3(0, 0, 0.01)), mm: 30, gg: 0.03 }; };
  // ---------- pohon & kebun ----------
  const U = S.utama, PP1 = S.mati[1], MATI = S.MATI, BY = (Ph) => Ph.children[0].rotation.y;
  const keratMaju = (Ph, a0, a, lebar, extra) => { Ph.rotation.y = a0 - BY(Ph); Ph.userData.set(Object.assign({ kerat: Math.max(0, (a - a0) / (2 * P)), lebar }, extra || {})); };   // cincin tumbuh dari sudut dunia a0 ke a (tepi cincin = ujung pisau)
  const GK = [0.5, 0.15], aGK = had(...GK, 0, 0), aR = GP.keArah(U, ...GK);
  const P1 = wPos(PP1), GK1 = [P1.x + 0.42, P1.z + 0.3], aGK1 = had(...GK1, P1.x, P1.z), aR1 = GP.keArah(PP1, ...GK1);
  const mati = (q, qm) => (i) => (MATI.includes(i) ? qm : q);
  const ST = { NOL: {}, HOOK: { kerat: 1, lebar: 0.012 }, KILAS: { buah: 1 }, PISAU: mati({}, { kerat: 1, lebar: 0.05 }), LAYU: mati({}, { kerat: 1, lebar: 0.05, layu: 0.65 }), LUMPUR: mati({}, { kerat: 1, lebar: 0.05, layu: 0.8, lumpur: 1 }),
    MATI: mati({}, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }), RAPI: mati({ kerat: 1, lebar: 0.005 }, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }), BUNGA: mati({ kerat: 1, lebar: 0.005, bunga: 1 }, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }),
    BUAH: mati({ kerat: 1, lebar: 0.005, buah: 1 }, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }), PANEN: mati({ kerat: 1, lebar: 0.005, buah: 1, panen: 1 }, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }) };
  const dompolDepan = (Ph) => { Ph.updateMatrixWorld(true); return Ph.userData.dompol.slice().sort((a, b) => wPos(b).z - wPos(a).z)[0]; };
  const D0 = dompolDepan(U), D0p = wPos(D0);
  // ---------- shot ----------
  const Tm = [0.0, 1.9, 4.3, 6.4, 7.9, 9.8, 12.2, 13.2, 15.2, 16.7, 18.3, 20.8, 23.0, 25.3, 27.5, 29.8,
    31.2, 32.6, 33.9, 36.4, 38.7, 40.9, 42.0, 43.7, 45.4, 47.0, 47.9, 49.9, 51.4, 53.0, 54.1,
    55.6, 57.8, 59.7, 60.9, 63.0, 65.1, 66.4, 67.7, 68.9, 70.4, 72.6, 74.6, 76.9, 78.0, 79.8,
    80.9, 82.6, 83.7, 85.4, 86.3, 88.3, 89.9, 91.4,
    93.1, 93.9, 95.7, 97.5, 99.6, 101.6, 103.0, 104.6, 106.0, 107.6, 109.5, 110.7, 112.0, 113.7, 115.3, 116.5, 117.9, 119.8, 121.8, 122.5, 124.6, 126.4];
  const SHOT = [], X = (n, opt, a, c) => { const i = SHOT.length, d = (Tm[i + 1] || DUR) - Tm[i], sh = Object.assign({ t: Tm[i], n, w: "siang", m: "cerah", isi: 1.25, a, c }, opt);
    if (sh.teks) sh.teks = sh.teks.map((x) => [x[0], Math.min(x[1], d), x[2], x[3]]); SHOT.push(sh); };
  const MALAM = { w: "malam", m: "malam" }, MURUNG = { w: "mendung", m: "murung" };
  const PH0 = [1.25, -0.95], TG0 = [1.6, 2.5], aTG0 = had(...TG0, ...GK);
  const pikapDi = (x, z, ry) => { S.pikap.position.set(x, 0, z); S.pikap.rotation.set(0, ry || 0, 0); };
  const dadaGalih = () => kp(gl).add(v3(0, -0.45, 0));

  // ===== DEMO 1: hook, ejekan, siasat pengeratan =====
  X("01 Galih menarik pita kulit, Pak Harso melempar tas", { m: "hook", set: ST.HOOK, teks: [JUDUL(2.5)], subjek: () => gl }, (s, t) => { ada(gl, "kaget"); GP.tarikKulit(gl, t, s + 0.3, o(...GK, aGK), { pohon: U, a: aR, kulit: B.kulit, dur: 1.1 }); if (s > 0.9) gl.lihat(kp(ph));
      ada(ph, "marah"); GP.lempar(ph, t, s + 0.32, o(...PH0, had(...PH0, ...GK)), { benda: B.tas, ke: v3(GK[0] + 0.25, 0.12, GK[1] + 0.45), tLepas: 0.35, terbang: 0.65, lihat: kp(gl) }); if (s > 1.05) tunjuk(ph, "R", v3(-3, 1.2, 7), ss((s - 1.05) / 0.3)); },
    cam([-1.0, 0.62, 2.3], [-0.95, 0.66, 2.2], [0.8, 0.95, -0.25], [0.8, 0.98, -0.25], 24, 25));
  X("02 Tiga puluh pohon dikuliti (naik)", { m: "hook", set: ST.HOOK, teks: [JUDUL(0.6), GMT(0.5, 9, "30 POHON", "#ffffff")] }, (s, t) => { diri(gl, ...GK, aGK, t, "kaget"); gl.lihat(kp(ph)); diri(ph, ...PH0, had(...PH0, ...GK), t, "marah"); tunjuk(ph, "R", v3(-3, 1.2, 7), 1); taruh(B.tas, GK[0] + 0.25, 0.12, GK[1] + 0.45, 0.8, P / 2); },
    cam([0.7, 0.85, 0.9], [3.0, 13.5, 15.0], [0.0, 0.8, 0.0], [-2.0, 0.0, -6.0], 26, 30));
  X("03 Bang Togar ketawa (lewat bahu Galih)", { set: ST.HOOK, subjek: () => tg_ }, (s, t) => { pikapDi(4.2, 7.6, 0); diri(gl, ...GK, had(...GK, ...TG0), t, "kalem"); gl.lihat(kp(tg_));
      ada(tg_, "senang"); GA.ngakak(tg_, t, s, Object.assign(o(...TG0, aTG0), { tunjuk: GP.cincin(U, aR).p })); },
    bahu(gl, () => kp(tg_).add(v3(0, -0.35, 0)), 1.05, 0.62, 0.02, 34));
  X("04 Togar: Pohon kok dikulitin!", { set: ST.HOOK, subjek: () => tg_, bicara: () => tg_ }, (s, t) => { pikapDi(4.2, 7.6, 0); diri(gl, ...GK, had(...GK, ...TG0), t, "kalem");
      diri(tg_, ...TG0, aTG0, t, "licik"); tunjuk(tg_, "R", GP.cincin(U, aR + 0.6 * Math.sin(s * 3)).p, ss(s / 0.3)); tg_.lihat(kp(gl)); },
    keWajah(tg_, 2.6, 2.1, 34, 0.38, -0.25));
  X("05 Togar memanggul kayu bakar, Galih kalem", { set: ST.HOOK, subjek: () => tg_, bicara: () => tg_ }, (s, t) => { pikapDi(4.2, 7.6, 0); ada(tg_, "senang"); GP.pikulKarung(tg_, t, o(...TG0, aTG0 + 0.3 * Math.sin(s * 2)), { karung: B.kayu }); tg_.lihat(kp(gl));
      diri(gl, ...GK, had(...GK, ...TG0), t, "kalem"); gl.lihat(kp(tg_)); },
    keWajah(tg_, 2.0, 1.75, 30, 0.95, -0.15));
  X("06 Kilas musim lalu: semua kelengkeng berbuah barengan", { m: "kilas", set: ST.KILAS }, (s, t) => {},
    (s, u) => { const w = ss(u), r = v3(D0p.x, 0, D0p.z).normalize(); return { p: D0p.clone().addScaledVector(r, lerp(1.1, 0.75, w)).add(v3(lerp(-0.4, 0.3, w), -0.25, 0)), l: D0p.clone().add(v3(0, -0.1, 0)), mm: 30, gg: 0.04 }; });
  const PG = v3(-49.0, 0, 2.6);
  X("07 Pasarnya banjir kelengkeng", { m: "kilas", set: ST.KILAS }, (s, t) => { S.lapak.visible = false; B.gunung.forEach((g, i) => taruh(g, PG.x - 2.0 + i * 2.0, 0, PG.z, 0)); wg.forEach((k, i) => { diri(k, PG.x - 2.0 + i * 2.0, PG.z - 0.75, 0, t, "datar"); GL.garuk(k, t, s + i, o(PG.x - 2.0 + i * 2.0, PG.z - 0.75, 0)); }); },
    cam([PG.x + 0.6, 3.2, PG.z + 4.2], [PG.x + 0.4, 1.7, PG.z + 2.9], [PG.x - 0.6, 0.9, PG.z], [PG.x - 0.8, 0.95, PG.z], 30, 32));
  const MT = v3(3.0, 0, 6.6);
  X("08 Togar nawar delapan ribu sekilo", { m: "kilas", set: ST.KILAS, teks: [LBS(0, 9, "Rp8.000/kg")], subjek: () => tg_ }, (s, t) => { pikapDi(3.6, 8.6, 0); taruh(B.mejaJalan, MT.x, 0, MT.z, 0); const tb = MT.clone().setY(0.745); taruh(B.timb, tb.x, tb.y, tb.z, 0);
      B.timb.userData.berat && B.timb.userData.berat(0.4 + 0.05 * Math.sin(s * 7) * (1 - ss(s / 0.8))); taruh(B.dompT, tb.x, tb.y + 0.33, tb.z, 0.4, P / 2 - 0.2);
      diri(tg_, tb.x - 0.1, tb.z + 0.62, P + 0.3, t, "datar"); tg_.lihat(s < 0.8 ? tb : kp(gl)); if (s < 1.0) GH.geleng(tg_, s, 1); else { ada(tg_, "licik"); GH.sodorUang(tg_, t, s - 1.0, o(tb.x - 0.1, tb.z + 0.62, P + 0.55), { uang: B.uangT }); }
      const sx = tb.x + 0.9, sz = tb.z - 0.1; diri(gl, sx, sz, had(sx, sz, tb.x - 0.1, tb.z + 0.62), t, "sedih"); gl.lihat(s < 1.0 ? tb : B.uangT.position); },
    cam([MT.x + 0.9, 1.25, MT.z - 2.0], [MT.x + 1.1, 1.22, MT.z - 1.85], [MT.x + 0.35, 1.0, MT.z], [MT.x + 0.5, 1.02, MT.z + 0.1], 26, 28));
  X("09 Tapi Galih punya cara (keluarkan pisau)", { set: ST.NOL, subjek: () => gl }, (s, t) => { const p = [P1.x + 0.6, P1.z + 0.8]; diri(gl, ...p, had(...p, P1.x - 1.6, P1.z + 3.0), t, "senang"); gl.root.updateMatrixWorld(true);
      const w = ss(s / 0.7), y = GerakJalan.tBahu(gl), tip = GerakJalan.lok(gl, -0.1, y - 0.42 + 0.22 * w, 0.2 + 0.18 * w); GP.alatDi(gl, "R", B.pisau, tip, v3(0, 0.5, 0).add(GP.maju(gl)).normalize(), v3(0, 1, 0), 0.14, -0.05, GP.aL(gl, 1, 0, 0)); gl.lihat(s < 0.8 ? B.pisau.position : wPos(PP1).add(v3(0, 1.2, 0))); },
    (s, u) => { const h = kp(gl), w = ss(u); return { p: h.clone().add(v3(-0.9, lerp(-0.85, -0.6, w), 1.55)), l: h.clone().add(v3(0.05, -0.12, 0)), mm: 30, gg: 0.05 }; });
  const LP = T.lapak;
  X("10 Biar panen pas kelengkeng langka (lapak kosong)", { set: ST.NOL, teks: [LB(0.2, 9, "pas musim kosong")], subjek: () => gl }, (s, t) => { S.lapak.visible = false; taruh(B.lapakKosong, LP.x, 0, LP.z, 0); const p = [LP.x + 1.3, LP.z + 0.7];
      diri(gl, ...p, had(...p, LP.x, LP.z), t, "senang"); tunjuk(gl, "R", v3(LP.x, 0.9, LP.z), ss(s / 0.4)); gl.lihat(v3(LP.x, 0.9, LP.z)); },
    cam([LP.x - 0.2, 1.5, LP.z + 4.0], [LP.x + 0.0, 1.45, LP.z + 3.2], [LP.x + 0.6, 1.0, LP.z + 0.3], [LP.x + 0.7, 1.0, LP.z + 0.3], 30, 32));
  X("11 Kulit batang diiris melingkar, lalu dikupas", { set: ST.NOL, subjek: () => gl }, (s, t) => { const a0 = aR1 - 0.9; ada(gl, "serius");
      if (s < 1.4) { const r = GP.kerat(gl, t, s, o(...GK1, aGK1), { pohon: PP1, alat: B.pisau, jenis: "pisau", a0, a1: aR1 + 0.9, per: 1.4, sekali: true }); keratMaju(PP1, a0, r.a, 0.05); }
      else { keratMaju(PP1, a0, aR1 + 0.9, 0.05); GP.tarikKulit(gl, t, s - 1.4, o(...GK1, aGK1), { pohon: PP1, a: aR1, kulit: B.kulit, dur: 0.9 }); } },
    orbit(() => GP.cincin(PP1, aR1).p, 0.62, aR1 + 1.0, aR1 + 1.35, 1.0, 0.96, 34));
  const PJ = T.penjelas;
  X("12 Penjelas: daun dapur pohon, masak gula", { m: "penjelas", teks: [LB(0.3, 9, "daun = dapur")] }, (s, t) => { S.penjelas.set({ potong: 0, alir: s * 0.4, numpuk: 0, bunga: 0, lapar: 0 }); },
    cam([PJ.x, 3.3, PJ.z + 3.2], [PJ.x, 2.5, PJ.z + 2.4], [PJ.x, 2.0, PJ.z], [PJ.x, 1.9, PJ.z], 30, 30));
  X("13 Gula turun lewat kulit ke akar", { m: "penjelas" }, (s, t) => { S.penjelas.set({ potong: 0, alir: 1 + s, numpuk: 0, bunga: 0, lapar: 0 }); },
    cam([PJ.x + 0.9, 1.9, PJ.z + 2.2], [PJ.x + 0.9, 0.6, PJ.z + 2.0], [PJ.x, 1.6, PJ.z], [PJ.x, 0.3, PJ.z], 32, 32));
  X("14 Kulit putus, gula ketahan di atas", { m: "penjelas" }, (s, t) => { S.penjelas.set({ potong: 1, alir: 3 + s, numpuk: ss(s / 1.8), bunga: 0, lapar: 0 }); },
    orbit(() => PJ.clone().add(v3(0, 0.82, 0)), 1.5, -0.55, 0.55, 1.0, 0.92, 34));
  X("15 Dipaksa berbunga walau bukan musimnya", { m: "penjelas", teks: [GMT(0.5, 9, "BERBUNGA!", "#ffffff")] }, (s, t) => { S.penjelas.set({ potong: 1, alir: 5 + s, numpuk: 1, bunga: ss(s / 1.4), lapar: 0 }); },
    cam([PJ.x, 0.9, PJ.z + 2.6], [PJ.x, 2.5, PJ.z + 3.3], [PJ.x, 0.9, PJ.z], [PJ.x, 2.1, PJ.z], 32, 30));
  X("16 Ini namanya pengeratan", { set: ST.PISAU, teks: [GMT(0.3, 9, "PENGERATAN", "#ffd21a")] }, (s, t) => { keratMaju(PP1, aR1 - 0.9, aR1 - 0.9 + 2 * P, 0.05); },
    (s, u) => { const w = ss(u), R = GP.cincin(PP1, aR1); return { p: R.p.clone().addScaledVector(R.rad, lerp(0.55, 2.6, w)).add(v3(0, lerp(0.15, 0.55, w), 0)), l: R.p.clone().add(v3(0, lerp(0, 0.6, w), 0)), mm: 30, gg: 0.04 }; });

  // ===== DEMO 2: layu, mati, diusir, alat dua gergaji =====
  X("17a Sebulan kemudian (kebun mendung)", Object.assign({ set: ST.PISAU, teks: [LB(0.1, 9, "sebulan kemudian")] }, MURUNG), (s, t) => {},
    cam([1.0, 2.3, 7.2], [-1.2, 2.3, 7.2], [-6.0, 1.6, -2.0], [-6.5, 1.6, -2.0], 30, 30));
  const LR0 = [P1.x + 2.2, P1.z + 3.6];
  X("17b Pohon pertama malah layu, Galih berlari", Object.assign({ set: ST.LAYU, subjek: () => gl }, MURUNG), (s, t) => { const a = had(...LR0, P1.x + 0.5, P1.z + 0.6); ada(gl, "cemas"); jalan(gl, s, ...LR0, a, "lari"); gl.lihat(wPos(PP1).add(v3(0, 2.2, 0))); },
    cam([P1.x + 1.6, 0.55, P1.z + 2.0], [P1.x + 1.3, 0.62, P1.z + 1.6], [P1.x, 2.0, P1.z], [P1.x, 2.2, P1.z], 26, 26));
  const aC1 = aR1 + 0.6;
  X("18 Irisan pisau kelebaran, kulit nggak nyambung", Object.assign({ set: ST.LAYU, teks: [GMT(0.3, 9, "5 cm", "#ffd21a")] }, MURUNG), (s, t) => { const R = GP.cincin(PP1, aC1, 0.02); taruh(B.ukur, R.p.x, R.p.y, R.p.z, 0); B.ukur.position.addScaledVector(R.tan, 0.04); B.ukur.scale.set(1, 0.05, 1); },
    (s, u) => { const R = GP.cincin(PP1, aC1), w = ss(u); return { p: R.p.clone().addScaledVector(R.rad, 0.42).addScaledVector(R.tan, lerp(-0.12, 0.12, w)).add(v3(0, 0.03, 0)), l: R.p.clone(), mm: 38, gg: 0.03 }; });
  X("19 Penjelas: akarnya kelaparan", { m: "penjelas", teks: [GMT(0.9, 9, "SKILL ISSUE!", "#ff5a4a")] }, (s, t) => { S.penjelas.set({ potong: 1, alir: 6 + s, numpuk: 1, bunga: 0, lapar: ss(s / 1.2) }); },
    cam([PJ.x + 0.6, 1.4, PJ.z + 1.9], [PJ.x + 0.5, 0.45, PJ.z + 1.7], [PJ.x, 1.0, PJ.z], [PJ.x, 0.2, PJ.z], 32, 32));
  X("20 Subuh: Galih nambal luka pakai lumpur", { w: "subuh", m: "subuh", set: ST.LUMPUR, subjek: () => gl }, (s, t) => { ada(gl, "lelah"); GP.oles(gl, t, s, o(...GK1, aGK1), { pohon: PP1, a: aR1 }); taruh(S.ember, GK1[0] + 0.25, 0, GK1[1] + 0.35, 0); },
    (s, u) => { const R = GP.cincin(PP1, aR1), w = ss(u); return { p: R.p.clone().addScaledVector(R.rad, 0.9).addScaledVector(R.tan, lerp(1.25, 1.05, w)).add(v3(0, 0.35, 0)), l: R.p.clone().addScaledVector(R.rad, 0.25).add(v3(0, 0.25, 0)), mm: 30, gg: 0.04 }; });
  X("21 Sampai kukunya item", { w: "subuh", m: "subuh", set: ST.LUMPUR, subjek: () => gl }, (s, t) => { ada(gl, "lelah"); if (s < 0.55) { GP.oles(gl, t, s + 2.2, o(...GK1, aGK1), { pohon: PP1, a: aR1 }); gl.tangan("R", "santai", "kepal", 0.6); } else GI.seka(gl, t, s - 0.55, o(...GK1, aGK1 + 0.5)); },
    (s, u) => { const w = ss((u - 0.45) / 0.25), R = GP.cincin(PP1, aR1), tR = gl.posisi("tanganR"), h = kp(gl); return { p: tR.clone().addScaledVector(R.rad, 0.3).addScaledVector(R.tan, 0.2).add(v3(0, 0.06, 0)).lerp(h.clone().add(v3(Math.sin(aGK1 + 0.5) * 1.1, 0, Math.cos(aGK1 + 0.5) * 1.1)), w), l: tR.clone().lerp(h, w), mm: 34, gg: 0.04 }; });
  X("22 Empat pohon telanjur mati", Object.assign({ set: ST.MATI, subjek: () => gl, m: "sedih" }, { w: "mendung" }), (s, t) => { ada(gl, "sedih"); GerakX.jongkokRaih(gl, t, { asal: [P1.x + 0.9, P1.z + 1.3], arah: had(P1.x + 0.9, P1.z + 1.3, P1.x, P1.z), turun: 1, target: null }); gl.J.kepala.rotation.x += 0.4; },
    cam([P1.x + 1.5, 7.2, P1.z + 6.2], [P1.x + 1.4, 5.6, P1.z + 5.2], [P1.x - 0.5, 0.4, P1.z - 1.5], [P1.x - 0.4, 0.3, P1.z - 1.2], 30, 30));
  const GU = [P1.x + 1.4, P1.z + 2.2], PHU = [P1.x + 2.9, P1.z + 3.8];
  X("23 Bapaknya ngamuk, Galih diusir", Object.assign({ set: ST.MATI, subjek: () => ph }, MURUNG), (s, t) => { ada(ph, "marah"); GP.lempar(ph, t, s, o(...PHU, had(...PHU, ...GU)), { benda: B.tas, ke: dadaGalih(), tLepas: 0.55, terbang: 0.4, lihat: kp(gl) });
      if (s < 0.5) tunjuk(ph, "L", wPos(PP1).add(v3(0, 1.5, 0)), 1); if (s > 1.05) tunjuk(ph, "R", v3(-20, 1.2, 6), ss((s - 1.05) / 0.3));
      if (s < 0.95) diri(gl, ...GU, had(...GU, ...PHU), t, "sedih"); else { ada(gl, "sedih"); GL.peluk(gl, t, o(...GU, had(...GU, ...PHU)), { benda: B.tas }); } gl.J.kepala.rotation.x += 0.3; },
    cam([GU[0] - 0.55, 1.38, GU[1] - 0.6], [GU[0] - 0.5, 1.4, GU[1] - 0.5], [PHU[0], 1.1, PHU[1]], [PHU[0], 1.12, PHU[1]], 34, 38));
  const JG0 = [-21.4, 4.2], aJG = had(-21.4, 4.2, -24.8, 2.2);
  X("24 Tinggal di gubuk kebun", Object.assign({ set: ST.MATI, subjek: () => gl }, MURUNG), (s, t) => { ada(gl, "sedih"); GP.pikulKarung(gl, s, Object.assign(o(...JG0, aJG), { gaya: "lesu" }), { karung: B.tas, jalan: true }); },
    ikut(gl, 1.8, -0.35, 1.7, -0.25, 30));
  const MJt = MJ.clone().add(v3(0, 0.02, 0.05)), GM0 = [TR.x + 0.05, TR.z + 0.62];
  X("25a Malam: dua mata gergaji di meja", Object.assign({ set: ST.MATI, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); taruh(B.alatLepas, MJt.x - 0.1, 0.752, MJt.z, 0.2); ada(gl, "serius");
      GP.ikat(gl, t, s * 0.4, o(...GM0, P), { titik: MJt.clone().add(v3(0, 0.03, 0)) }); },
    cam([TR.x + 1.4, 1.45, TR.z + 2.0], [TR.x + 1.2, 1.4, TR.z + 1.8], [TR.x, 0.95, TR.z + 0.3], [TR.x, 0.95, TR.z + 0.3], 32, 34));
  X("25b Diikat di satu gagang", Object.assign({ set: ST.MATI, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); taruh(B.alat, MJt.x - 0.05, 0.78, MJt.z, 0.15); ada(gl, "serius"); GP.ikat(gl, t, s, o(...GM0, P), { titik: MJt.clone().add(v3(-0.05, 0.04, 0)) }); },
    cam([TR.x - 0.6, 0.85, TR.z - 0.25], [TR.x - 0.5, 0.88, TR.z - 0.15], [TR.x - 0.05, 0.85, TR.z + 0.1], [TR.x, 0.9, TR.z + 0.2], 30, 30));
  X("26 Jaraknya pas setengah senti", Object.assign({ set: ST.MATI, teks: [GMT(0.3, 9, "0,5 cm", "#ffd21a")] }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); taruh(B.alat, MJt.x, 0.773, MJt.z, 0); B.alat.updateMatrixWorld(true);
      const u = B.alat.localToWorld(v3(0.25, 0.012, 0)); taruh(B.ukur, u.x + 0.015, u.y, u.z, 0, P / 2); B.ukur.scale.set(1, 0.007, 1); },
    (s, u) => { B.alat.updateMatrixWorld(true); const c = B.alat.localToWorld(v3(0.24, 0, 0)), w = ss(u); return { p: c.clone().add(v3(lerp(0.32, 0.16, w), lerp(0.1, 0.05, w), lerp(0.12, 0.05, w))), l: c, mm: 38, gg: 0.02 }; });
  X("27 Pagi: sisa pohon dikerat rapi pakai alat", { w: "pagi", m: "pagi", set: ST.MATI, subjek: () => gl }, (s, t) => { const a0 = aR - 0.85; ada(gl, "senang"); const r = GP.kerat(gl, t, s, o(...GK, aGK), { pohon: U, alat: B.alat, jenis: "alat", a0, a1: aR + 0.85, per: 1.6, sekali: true }); keratMaju(U, a0, r.a, 0.005); },
    orbit(() => GP.cincin(U, aR).p.add(v3(0, 0.2, 0)), 1.15, aR + 0.75, aR + 1.35, 1.05, 1.1, 30));
  X("28a Dua bulan kemudian: kuncup bermunculan", { w: "pagi", m: "pagi", set: ST.RAPI, teks: [LB(0.1, 9, "2 bulan kemudian")] }, (s, t) => { U.userData.set({ kerat: 1, lebar: 0.005, bunga: 0.15 + 0.45 * ss(s / 1.1) }); },
    cam([0.6, 1.7, 5.4], [0.6, 1.7, 5.4], [0.0, 2.8, 0.0], [0.0, 2.8, 0.0], 30, 30));
  const LG = [2.5, -3.0];
  X("28b Semuanya berbunga serempak!", { w: "pagi", m: "pagi", set: ST.BUNGA, subjek: () => gl }, (s, t) => { ada(gl, "senang"); GH.rentang(gl, t, s, o(...LG, 0.2)); },
    cam([LG[0] + 0.3, 1.0, LG[1] + 2.6], [LG[0] + 1.0, 6.5, LG[1] + 8.0], [LG[0], 1.2, LG[1]], [LG[0], 1.4, LG[1] - 2.0], 26, 28));

  // ===== DEMO 3: pupuk, jaga parkir, panen, rugi pertama =====
  const PU = [0.55, 0.85], aPU = had(...PU, 0, 0);
  X("29 Pupuk: tabungan tujuh juta habis", { set: ST.BUNGA, teks: [HIT(1.1, 9, "<i>−Rp7.000.000</i>")], subjek: () => gl }, (s, t) => { if (s < 1.25) { ada(gl, "serius"); GP.tumpah(gl, t, s + 0.2, o(...PU, aPU), { keranjang: B.karung, ke: v3(0.2, 0.05, 0.4) }); }
      else { ada(gl, "sedih"); GL.acung(gl, t, (s - 1.25) * 0.5, o(...PU, aPU + 0.9), { benda: B.amplop, dx: -0.05, dz: 0.3 }); } },
    (s, u) => { const h = kp(gl), w = ss(u); return { p: h.clone().add(v3(lerp(1.9, 1.6, w), -0.3, lerp(1.3, 1.6, w))), l: h.clone().add(v3(0, -0.45, 0)), mm: 30, gg: 0.05 }; });
  const PK = T.parkir;
  X("30 Malam jaga parkir pasar (peluit)", Object.assign({ subjek: () => gp }, MALAM), (s, t) => { S.lampuPasar(1); S.motor[2].position.z = 3.6 + 0.6 * ss(s / 1.8); ada(gp, "serius"); GI.gigit(gp, t, s, o(PK.x, PK.z, P - 0.4), { benda: B.peluit }); },
    cam([PK.x - 1.4, 0.75, PK.z - 2.6], [PK.x - 1.3, 0.8, PK.z - 2.4], [PK.x, 1.3, PK.z], [PK.x, 1.3, PK.z], 30, 30));
  X("31 Buat beli pupuk lagi (panggul karung)", Object.assign({ subjek: () => gp }, MALAM), (s, t) => { S.lampuPasar(1); ada(gp, "senang"); GP.pikulKarung(gp, s, o(PK.x + 0.2, PK.z + 0.3, P / 2 + 0.2), { karung: B.karung, jalan: true }); },
    (s, u) => { const h = kp(gp), w = ss(u); return { p: h.clone().add(v3(lerp(-2.0, 1.2, w), -0.3, lerp(1.6, 2.2, w))), l: h.clone().add(v3(0, -0.3, 0)), mm: 30, gg: 0.05 }; });
  X("32 Lima bulan kemudian (sudut tetap)", { set: ST.BUNGA, teks: [LB(0.1, 9, "5 bulan kemudian")] }, (s, t) => { const w = ss(s / 1.8); U.userData.set({ kerat: 1, lebar: 0.005, bunga: 1 - ss(s / 0.8), buah: w }); },
    cam([0.6, 1.7, 5.4], [0.6, 1.7, 5.4], [0.0, 2.8, 0.0], [0.0, 2.8, 0.0], 30, 30));
  const PN = [0.4, 1.35];
  X("33 Panen pas kelengkeng kosong. Worth it!", { set: ST.BUAH, subjek: () => gl }, (s, t) => { ada(gl, "senang"); if (s < 0.6) { diri(gl, ...PN, P, t, "senang"); gl.lihat(D0p); } else { Gerak.lompat(gl, s, 0.6, { asal: PN, arah: P + 0.2, tinggi: 0.2 }); gl.setEkspresiLangsung(GA.E.girang); } },
    (s, u) => { const h = kp(gl), w = ss(u); return { p: h.clone().add(v3(0.4, lerp(-1.0, -0.9, w), -1.2)), l: h.clone().add(v3(0, 0.55, 0)), mm: 24, gg: 0.05 }; });
  X("34a Ogah ditawar murah: Galih menggeleng ke Togar", { set: ST.BUAH, subjek: () => gl }, (s, t) => { pikapDi(3.6, 8.6, 0); diri(tg_, 2.6, 7.6, had(2.6, 7.6, 1.2, 6.0), t, "licik"); tg_.lihat(kp(gl)); tunjuk(tg_, "R", v3(1.2, 0.3, 5.8), 1);
      if (s < 0.75) { diri(gl, 1.2, 6.0, had(1.2, 6.0, 2.6, 7.6), t, "datar"); GH.geleng(gl, s, 1); gl.lihat(kp(tg_)); } else { ada(gl, "datar"); GP.angkatKeranjang(gl, t, o(1.2, 6.0, had(1.2, 6.0, -3, 7.4)), { keranjang: B.ker, turun: 1 - ss((s - 0.75) / 0.5) }); } },
    cam([0.2, 1.4, 8.6], [0.3, 1.42, 8.4], [1.9, 1.05, 6.8], [1.9, 1.05, 6.8], 30, 32));
  X("34b Jualan sendiri di pasar", { set: ST.BUAH, subjek: () => gl }, (s, t) => { ada(gl, "senang"); GP.angkatKeranjang(gl, s, { asal: [-38.4, 3.6], arah: had(-38.4, 3.6, LP.x + 0.6, LP.z - 0.3), jalan: true }, { keranjang: B.ker, turun: 0 });
      jalan(wg[0], s, -44, 5.4, P / 2, "santai"); jalan(wg[1], s, -39.5, 1.0, -P / 2 + 0.2, "santai"); },
    cam([-36.0, 1.5, 5.4], [-37.2, 1.5, 4.6], [-38.6, 1.1, 3.2], [-39.6, 1.1, 2.6], 28, 28));
  const LPP = T.penjual, LPB = T.pembeli, TBL = v3(LP.x + 0.55, 0.805, LP.z + 0.15);
  X("35 Yang gede cepat laku", { set: ST.BUAH, teks: [LB(0.2, 9, "Rp30.000/kg")], subjek: () => gl }, (s, t) => { taruh(B.timb, TBL.x, TBL.y, TBL.z, 0); ada(gl, "senang"); GH.timbang(gl, t, s, o(LPP.x + 0.4, LPP.z, 0), { timbangan: B.timb, ikan: B.dompT, ke: kp(ni).add(v3(0, -0.5, 0)) });
      ada(ni, "senang"); GH.sodorUang(ni, t, Math.max(0, s - 0.5), o(LPB.x + 0.45, LPB.z + 0.2, P), { uang: B.uang }); ni.lihat(B.dompT.position); },
    cam([LP.x + 1.6, 1.5, LP.z + 2.6], [LP.x + 1.45, 1.48, LP.z + 2.4], [LP.x + 0.4, 1.0, LP.z + 0.3], [LP.x + 0.4, 1.0, LP.z + 0.3], 30, 32));
  X("36 Yang kecil nggak ada yang mau", { set: ST.BUAH, subjek: () => te }, (s, t) => { diri(gl, LPP.x, LPP.z, 0, t, "bengong"); gl.lihat(B.dompK.position); ada(te, "datar");
      GP.tata(te, t, s, o(LPB.x - 0.4, LPB.z + 0.15, P), { benda: B.dompK, dari: v3(LP.x - 0.4, 1.25, LP.z + 0.5), ke: v3(LP.x + 0.5, 0.92, LP.z - 0.05) }); },
    cam([LP.x + 0.4, 1.7, LP.z + 1.5], [LP.x + 0.6, 1.3, LP.z + 1.2], [LP.x - 0.2, 1.0, LP.z], [LP.x + 0.45, 0.85, LP.z], 30, 30));
  const TU = T.tumpuk, GT = [TU.x + 0.75, TU.z + 0.65], aGT = had(...GT, TU.x, TU.z);
  X("37 Numpuk sampai keriput, dibuang ke belakang gubuk", { w: "senja", m: "senja", set: ST.BUAH, subjek: () => gl }, (s, t) => { ada(gl, "lelah"); const m = GP.tumpah(gl, t, s * 0.8, o(...GT, aGT), { keranjang: B.kerK, ke: TU.clone().add(v3(0, 0.1, 0)) });
      B.jatuhK.forEach((d, j) => { const tj = 0.5 + j * 0.06, dt = s * 0.8 - tj; if (dt < 0) return; const a = j * 2.4, e = Math.min(1, dt / 0.45), p = v3(GT[0], 0.75, GT[1]).lerp(TU.clone().add(v3(Math.cos(a) * 0.12 * (j % 3), 0.12, Math.sin(a) * 0.12 * (j % 3))), e); p.y += 0.25 * Math.sin(P * e); taruh(d, p.x, p.y, p.z, a, P / 2); }); },
    cam([TU.x - 0.6, 0.45, TU.z + 1.2], [TU.x - 0.5, 0.5, TU.z + 1.05], [TU.x + 0.3, 0.6, TU.z + 0.2], [TU.x + 0.3, 0.65, TU.z + 0.25], 26, 28));
  X("38 Malam: dia catat di buku", Object.assign({ set: ST.PANEN, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); diBuku(gl, t, s); ada(gl, "serius"); tulisBuku(BK.rugi, 0, 0); taruh(B.uang, TR.x + 0.32, 0.752, TR.z - 0.05, 0.4); }, camBahu);
  X("39 Laku 300 kilo, 30 ribu sekilo", Object.assign({ set: ST.PANEN, teks: [HIT(0.2, 9, "300 kg × Rp30.000")] }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); diBuku(gl, t, s); tulisBuku(BK.rugi, 0, ss(s / 2.0) * 2); }, camBuku(0.5, 0.42, -0.05));
  X("40 Dapat sembilan juta", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<b>= Rp9.000.000</b>")] }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); diBuku(gl, t, s); tulisBuku(BK.rugi, 2, ss(s / 0.9)); }, camBuku(0.42, 0.34, -0.03));
  X("41 Padahal modalnya sebelas juta", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "Modal Rp11.000.000")] }, MALAM), (s, t) => { S.lampuGubuk(1); lampuMeja(1); diBuku(gl, t, s); tulisBuku(BK.rugi, 3, ss(s / 1.4)); }, camBuku(0.4, 0.4, 0.0, [-0.05, 0.05]));
  X("42 Masih rugi dua juta", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<i>−Rp2.000.000</i>")], subjek: () => gl }, { w: "malam", m: "sedih" }), (s, t) => { S.lampuGubuk(0.6); lampuMeja(0.55); tulisBuku(BK.rugi, 5, 1); diBuku(gl, t, 0.1); ada(gl, "sedih"); gl.J.kepala.rotation.x += 0.18; },
    (s, u) => { const h = kp(gl), w = ss(u); return { p: h.clone().add(v3(0.12, lerp(0.02, 0.0, w), lerp(1.3, 1.1, w))), l: h.clone().add(v3(0, -0.06, 0)), mm: 34, gg: 0.04 }; });

  // ===== DEMO 4: penemuan kelengkeng keriput =====
  const GT2 = [TU.x + 0.55, TU.z + 0.75], aGT2 = had(...GT2, TU.x, TU.z);
  X("43a Malam, Galih kelaparan di tumpukan", Object.assign({ set: ST.PANEN, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); ada(gl, "lelah"); GP.perut(gl, t, s, o(...GT2, aGT2)); taruh(B.isi, kp(gl).x + 0.4, kp(gl).y + 0.3, kp(gl).z + 0.6, 0); },
    (s, u) => { const h = kp(gl), w = ss(u); return { p: h.clone().add(v3(lerp(0.9, 0.75, w), -0.2, lerp(1.5, 1.3, w))), l: h.clone().add(v3(0, -0.3, 0)), mm: 30, gg: 0.05 }; });
  X("43b Ngupas satu yang keriput", Object.assign({ set: ST.PANEN, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); ada(gl, "serius"); GP.kupasDepan(gl, t, s, o(...GT2, aGT2), { buah: B.buah }); taruh(B.isi, kp(gl).x + 0.4, kp(gl).y + 0.2, kp(gl).z + 0.6, 0); },
    (s, u) => { const c = B.buah.position.clone(), h = kp(gl); return { p: c.clone().lerp(h, 0.3).add(v3(0.45, 0.05, 0.7)), l: c.clone().lerp(h, 0.4), mm: 34, gg: 0.04 }; });
  X("44a Lah, dagingnya legit kayak kurma!", Object.assign({ set: ST.PANEN, teks: [LB(0.3, 9, "legit kayak kurma")] }, MALAM), (s, t) => { S.lampuGubuk(1); ada(gl, "kaget"); GP.kupasDepan(gl, t, 1.5, o(...GT2, aGT2), { buah: B.buahM }); B.buahM.rotation.set(0.4, s * 0.6, 0); taruh(B.isi, B.buahM.position.x + 0.15, B.buahM.position.y + 0.2, B.buahM.position.z + 0.25, 0); },
    (s, u) => { const c = B.buahM.position.clone(), w = ss(u), a = aGT2 + P + lerp(-0.3, 0.2, w); return { p: c.clone().add(v3(Math.sin(a) * 0.16, 0.04, Math.cos(a) * 0.16)), l: c, mm: 40, gg: 0.02 }; });
  X("44b Underrated (mengunyah, alis naik)", Object.assign({ set: ST.PANEN, subjek: () => gl }, MALAM), (s, t) => { S.lampuGubuk(1); ada(gl, "senang"); GI.gigit(gl, t, s + 0.4, o(...GT2, aGT2), { benda: B.buahM }); taruh(B.isi, kp(gl).x + 0.3, kp(gl).y + 0.2, kp(gl).z + 0.5, 0); },
    keWajah(gl, 1.15, 1.0, 34, 0.25, -0.04));
  const JM = T.jemur, GJ = [JM.x + 1.25, JM.z - 0.4], aGJ = had(...GJ, JM.x, JM.z);
  X("45 Sisanya dijemur sampai kulitnya keras", { m: "terik", set: ST.PANEN, subjek: () => gl }, (s, t) => { S.jemuran.visible = true; const im = S.jemuran.userData.im; im.count = Math.round(im.instanceMatrix.count * (0.35 + 0.65 * ss(s / 1.8)));
      ada(gl, "senang"); GI.tabur(gl, t, (s * 1.3) % 1.4, o(...GJ, aGJ), { az: B.az, ke: v3(JM.x + 0.3 * Math.sin(s * 2), 0.03, JM.z + 0.2) }); },
    cam([JM.x + 0.6, 5.2, JM.z + 1.4], [JM.x + 0.2, 5.0, JM.z + 0.9], [JM.x + 0.2, 0.0, JM.z], [JM.x + 0.1, 0.0, JM.z], 30, 30));
  X("46 Jadi kelengkeng kering buat wedang", { m: "hangat", set: ST.PANEN }, (s, t) => { taruh(B.kantong, MJ.x - 0.12, 0.752, MJ.z, 0.2); taruh(B.gelas, MJ.x + 0.14, 0.752, MJ.z + 0.04, 0); taruh(B.tumpukKantong, MJ.x - 0.32, 0.752, MJ.z - 0.12, 0); },
    (s, u) => { const w = ss(u); return { p: v3(MJ.x + lerp(-0.25, 0.18, w), 0.95, MJ.z + 0.55), l: v3(MJ.x + lerp(-0.12, 0.08, w), 0.84, MJ.z), mm: 34, gg: 0.03 }; });
  X("47 Begitu kering, dibawa ke pasar", { set: ST.PANEN, subjek: () => gl }, (s, t) => { ada(gl, "senang"); GP.pikulKarung(gl, s, o(-37.6, 4.6, had(-37.6, 4.6, LP.x + 0.5, LP.z - 0.4)), { karung: B.karungK, jalan: true }); },
    ikut(gl, -1.7, -0.3, 1.5, -0.25, 30));
  const ANTRE = () => [yy, te, ni, wg[0], wg[1]];
  X("48 Eh, malah itu yang diantre!", { set: ST.PANEN, subjek: () => gl }, (s, t) => { S.lapak.visible = false; S.lapakKering.visible = true; ada(gl, "senang"); GH.sodorUang(gl, t, (s * 1.4) % 1.2, o(LPP.x, LPP.z, 0), { uang: B.kantong });
      ANTRE().forEach((k, i) => { const z = LPB.z + 0.1 + i * 0.62, x = LP.x + 0.1 * Math.sin(i * 2); diri(k, x, z, P, t, i % 2 ? "senang" : "kalem"); k.lihat(v3(LP.x, 1.0, LP.z)); }); },
    cam([LP.x + 1.6, 1.5, LP.z + 2.6], [LP.x + 3.2, 2.6, LP.z + 5.6], [LP.x + 0.1, 1.0, LP.z + 1.2], [LP.x, 1.0, LP.z + 1.8], 28, 28));

  // ===== DEMO 5: naik, rekap, pulang =====
  X("49a Tahun ini: alat diangkat", { set: ST.PANEN, subjek: () => gl }, (s, t) => { lampuMeja(0); ada(gl, "senang"); taruh(B.alat, MJt.x, 0.773, MJt.z, 0.3); GP.ambil(gl, t, s * 1.2, o(...GM0, P), { ke: MJt.clone(), benda: B.alat }); },
    (s, u) => { const w = ss(u); return { p: v3(MJt.x + 0.35, lerp(0.95, 1.1, w), MJt.z + 0.5), l: v3(MJt.x, lerp(0.8, 1.0, w), MJt.z + 0.2), mm: 32, gg: 0.03 }; });
  const P5 = wPos(S.pohon[5]), GK5 = [P5.x + 0.5, P5.z + 0.15], aGK5 = had(...GK5, P5.x, P5.z), aR5 = GP.keArah(S.pohon[5], ...GK5);
  X("49b Semua pohon dikerat lagi pakai alat itu", { set: mati({}, { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }), subjek: () => gl }, (s, t) => { ada(gl, "senang"); const a0 = aR5 - 0.8, r = GP.kerat(gl, t, s, o(...GK5, aGK5), { pohon: S.pohon[5], alat: B.alat, jenis: "alat", a0, a1: aR5 + 0.8, per: 1.7, sekali: true }); keratMaju(S.pohon[5], a0, r.a, 0.005); [0, 1, 2, 3, 4].forEach((i) => !MATI.includes(i) && S.pohon[i].userData.set({ kerat: 1, lebar: 0.005 })); },
    cam([P5.x - 2.4, 1.3, P5.z + 2.6], [P5.x - 0.6, 1.3, P5.z + 2.4], [P5.x, 0.95, P5.z], [P5.x + 0.4, 0.95, P5.z], 30, 30));
  X("50 Pupuk cukup, hasil berlipat (drone)", { set: ST.BUAH }, (s, t) => {},
    cam([4.0, 16.0, 16.0], [-2.0, 17.0, 13.0], [0.0, 0.0, -5.0], [-3.0, 0.0, -6.0], 30, 30));
  X("51 Yang kecil langsung dijemur", { m: "terik", set: ST.BUAH, subjek: () => gl }, (s, t) => { S.jemuran.visible = S.jemuranKering.visible = true; S.jemuran.position.x = JM.x - 2.3; ada(gl, "senang"); GI.tabur(gl, t, (s * 1.3) % 1.4, o(JM.x - 1.1, JM.z - 1.05, 0), { az: B.az, ke: v3(JM.x - 1.6, 0.03, JM.z) }); },
    cam([JM.x - 2.8, 5.0, JM.z + 1.0], [JM.x + 0.6, 5.0, JM.z + 1.0], [JM.x - 2.0, 0.0, JM.z], [JM.x + 0.2, 0.0, JM.z], 30, 30));
  X("52 Kesohor, harganya naik", { set: ST.BUAH, teks: [GMT(1.0, 9, "Rp40.000/kg", "#ffd21a")] }, (s, t) => { const naik = s > 1.0; S.lapak.visible = !naik; if (naik) taruh(B.lapak40, LP.x, 0, LP.z, 0); diri(gl, LPP.x, LPP.z, 0, t, "senang");
      ANTRE().forEach((k, i) => { diri(k, LP.x + 0.6 * Math.sin(i * 1.7), LPB.z + 0.3 + i * 0.55, P, t, "kalem"); }); },
    (s, u) => { const w = ss(u); return { p: v3(LP.x + lerp(0.5, 0.15, w), lerp(0.95, 0.75, w), LP.z + lerp(2.8, 1.3, w)), l: v3(LP.x, 0.62, LP.z + 0.43), mm: 30, gg: 0.03 }; });
  const ZT = LPB.z + 0.3 + 5 * 0.55;
  X("53 Bang Togar sampai ikut antre", { set: ST.BUAH, subjek: () => tg_ }, (s, t) => { S.lapak.visible = false; taruh(B.lapak40, LP.x, 0, LP.z, 0); diri(gl, LPP.x, LPP.z, 0, t, "senang"); ANTRE().forEach((k, i) => diri(k, LP.x + 0.6 * Math.sin(i * 1.7), LPB.z + 0.3 + i * 0.55, P, t, "kalem"));
      if (s < 0.8) { ada(tg_, "malu"); Gerak.jalanBerhenti(tg_, s, { tBerhenti: 0.8, asal: [LP.x + 1.6, ZT + 0.6], arah: had(LP.x + 1.6, ZT + 0.6, LP.x + 0.2, ZT), gaya: "santai" }); } else { ada(tg_, "malu"); GL.garuk(tg_, t, s - 0.8, o(LP.x + 0.55, ZT + 0.25, P - 0.3)); } },
    cam([LP.x + 3.0, 1.45, ZT - 0.6], [LP.x + 2.8, 1.45, ZT - 0.3], [LP.x + 0.4, 1.1, ZT - 0.3], [LP.x + 0.5, 1.1, ZT], 30, 32));
  X("54 Takut kehabisan. FOMO!", { set: ST.BUAH, teks: [GMT(0.6, 9, "FOMO!", "#ff5a4a")], subjek: () => tg_ }, (s, t) => { S.lapak.visible = false; taruh(B.lapak40, LP.x, 0, LP.z, 0); diri(gl, LPP.x, LPP.z, 0, t, "senang"); ANTRE().forEach((k, i) => diri(k, LP.x + 0.6 * Math.sin(i * 1.7), LPB.z + 0.3 + i * 0.55, P, t, "kalem"));
      ada(tg_, "cemas"); GP.jinjit(tg_, t, s, o(LP.x + 0.55, ZT + 0.25, P - 0.3), { ke: v3(LP.x, 0.9, LP.z) }); },
    (s, u) => { const h = kp(tg_), w = ss(u); return { p: h.clone().add(v3(lerp(-0.6, -0.5, w), 0.55, lerp(-1.2, -1.0, w))), l: h.clone().add(v3(0, -0.1, 0)), mm: 30, gg: 0.04 }; });
  X("55 Pas panen tahun ini selesai", { w: "senja", m: "senja", set: ST.PANEN }, (s, t) => { B.kerKosong.forEach((k, i) => taruh(k, TR.x + 0.9 + (i % 3) * 0.12, Math.floor(i / 3) * 0.2, TR.z + 1.1 - (i % 3) * 0.05, i)); diri(gl, TR.x + 0.6, TR.z + 0.9, P - 0.6, t, "lega"); },
    cam([TR.x + 4.2, 3.4, TR.z + 5.4], [TR.x + 3.6, 2.2, TR.z + 4.6], [TR.x + 0.3, 0.7, TR.z + 0.6], [TR.x + 0.4, 0.8, TR.z + 0.7], 30, 30));
  const SJ = { w: "senja", m: "senja" };
  X("56 Galih buka buku catatannya lagi", Object.assign({ set: ST.PANEN, subjek: () => gl }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); ada(gl, "senang"); tulisBuku(BK.untung, 0, 0); }, camBahu);
  X("57a Segar laku 900 kilo", Object.assign({ set: ST.PANEN, teks: [HIT(0.2, 9, "900 kg")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 0, ss(s / 1.8) * 0.6); }, camBuku(0.5, 0.44, -0.05));
  X("57b Empat puluh ribu sekilo", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "900 kg × Rp40.000")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 0, 0.6 + ss(s / 1.1) * 0.4); }, camBuku(0.44, 0.44, -0.05, [-0.04, 0.06]));
  X("58 Tiga puluh enam juta!", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<b>= Rp36.000.000</b>")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 1, ss(s / 1.0)); }, camBuku(0.42, 0.32, -0.03));
  X("59 Terus yang kecil, yang dulu keriput?", { m: "hangat", set: ST.PANEN }, (s, t) => { lampuMeja(0.6); bukuDiMeja(); tulisBuku(BK.untung, 2, 0); taruh(B.tumpukKantong, MJ.x - 0.25, 0.752, MJ.z + 0.1, 0.15); taruh(B.gelas, MJ.x + 0.2, 0.752, MJ.z + 0.15, 0); },
    (s, u) => { const w = ss(u); return { p: v3(MJ.x + lerp(-0.5, -0.05, w), 0.98, MJ.z + 0.6), l: v3(MJ.x + lerp(-0.3, -0.1, w), 0.8, MJ.z + 0.08), mm: 32, gg: 0.03 }; });
  X("60a Dua ratus kilo kelengkeng kering", Object.assign({ set: ST.PANEN, teks: [HIT(0.2, 9, "200 kg kering")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 2, ss(s / 1.4) * 0.6); }, camBuku(0.44, 0.44, 0.0));
  X("60b Tujuh puluh ribu sekilo", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "200 kg × Rp70.000")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 2, 0.6 + ss(s / 1.0) * 0.4); }, camBuku(0.4, 0.5, 0.0));
  X("61 Nambah empat belas juta!", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<u>+Rp14.000.000</u>")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 3, ss(s / 1.0)); }, camBuku(0.44, 0.34, 0.0));
  X("62 Nutup biaya sama rugi kemarin", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<i>−Rp10.000.000</i><br><i>−Rp2.000.000</i>")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s); tulisBuku(BK.untung, 5, ss(s / 1.6)); },
    (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(lerp(-0.05, 0.05, ss(u)), 0, 0.02)); gl.J.kepala.visible = false; return { p: b.clone().add(v3(0.02, 0.36, -0.16)), l: b, mm: 34, gg: 0.03 }; });
  X("63a Galih masih pegang 38 juta", Object.assign({ set: ST.PANEN, teks: [HIT(0.1, 9, "<b>Rp38.000.000</b>")] }, SJ), (s, t) => { lampuMeja(0.6); diBuku(gl, t, s * 0.3); tulisBuku(BK.untung, 7, 1, ss(s / 1.2), true); }, camBuku(0.4, 0.3, 0.04));
  X("63b Bersih! (Galih tersenyum lebar)", Object.assign({ set: ST.PANEN, teks: [HIT(0, 9, "<b>Rp38.000.000</b><br><span style=\"color:#6ee07a;font-size:1.35em\">BERSIH!</span>")], subjek: () => gl }, SJ), (s, t) => { lampuMeja(0.6); tulisBuku(BK.untung, 7, 1, 1, true); bukuDiMeja(); B.teras.userData.bangku.position.z = -1.05; ada(gl, "girang"); GH.kepal(gl, t, s, o(mejaRef.position.x, TR.z - 0.75, 0), {}); },
    keWajah(gl, 1.3, 1.15, 32, 0.15, -0.05));
  const HS0 = [TR.x + 3.6, TR.z + 3.4], aHS = had(...HS0, TR.x + 0.9, TR.z + 1.0), GW = [TR.x + 0.5, TR.z + 0.7];
  X("64a Denger kabar itu, bapaknya datang ke gubuk", Object.assign({ set: ST.PANEN, subjek: () => ph }, SJ), (s, t) => { if (s < 1.4) { ada(ph, "malu"); Gerak.jalanBerhenti(ph, s, { tBerhenti: 1.4, asal: HS0, arah: aHS, gaya: "santai" }); } else { ada(ph, "malu"); GL.garuk(ph, t, s - 1.4, o(HS0[0] + Math.sin(aHS) * 0.85, HS0[1] + Math.cos(aHS) * 0.85, aHS)); }
      diri(gl, ...GW, had(...GW, ...HS0), t, "kaget"); gl.lihat(kp(ph)); },
    (s, u) => { const h = kp(ph); return { p: h.clone().add(v3(1.7, -0.25, 1.2)), l: h.clone().add(v3(-0.4, -0.3, -0.3)), mm: 30, gg: 0.05 }; });
  const HS1 = [HS0[0] + Math.sin(aHS) * 0.85, HS0[1] + Math.cos(aHS) * 0.85];
  X("64b Minta pohon belakang rumah dikulitin juga", Object.assign({ set: ST.PANEN, subjek: () => ph }, SJ), (s, t) => { diri(ph, ...HS1, had(...HS1, ...GW), t, "malu"); ph.lihat(kp(gl)); if (s > 0.5) tunjuk(ph, "R", v3(12, 2, 16), ss((s - 0.5) / 0.4));
      diri(gl, ...GW, had(...GW, ...HS1), t, "senang"); gl.lihat(kp(ph)); },
    keWajah(ph, 1.55, 1.35, 32, 0.45, -0.05));
  const PL0 = [8.6, 5.6], aPL = had(...PL0, 11.4, 14.0);
  X("64c Galih pulang, bawa gergajinya", Object.assign({ set: ST.PANEN, subjek: () => gl }, SJ), (s, t) => { ada(gl, "senang"); GP.pikulKarung(gl, s, o(...PL0, aPL), { karung: B.tas, jalan: true }); ada(ph, "senang"); jalan(ph, s, PL0[0] - 0.75, PL0[1] + 0.1, aPL); },
    cam([7.6, 1.2, 3.4], [6.4, 6.2, 1.6], [9.0, 1.2, 6.6], [11.0, 2.0, 15.0], 26, 26));

  // ===== EKOR (lipsinkron, gaya, mulai) =====
  if (SHOT.length < Tm.length) console.warn("SHOT baru " + SHOT.length + " dari " + Tm.length);
  const iA = 17, iZ = 26, BARIS = [];
  KATA.forEach((k, i) => { const siapa = i >= iA && i <= iZ ? "togar" : "narator", q = BARIS[BARIS.length - 1]; if (q && q.siapa === siapa && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_POHON });
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t); const v = LS.visem(t, "togar"); if (tg_.root.visible) { tg_.st.visem = v; if (v) tg_.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}.ov.hitung i{color:#ff5a4a;font-style:normal;font-size:1.25em}.ov.hitung u{color:#6ee07a;text-decoration:none;font-size:1.25em}"
    + ".ov.gm{top:20%;font:italic 900 min(11vw,6.2vh) 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.judul{top:14%;font:italic 900 min(10vw,5.6vh) 'Arial Black',Impact,sans-serif;color:#ffd21a;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;transform:rotate(-3deg);text-shadow:0 .08em 0 #101018}"
    + ".ov.lbl{top:16%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}";
  document.head.appendChild(css);
  const KUNING = new Set(["DIUSIR", "BAPAKNYA,", "TIGA", "PULUH", "POHON", "TOGAR,", "KETAWA,", "DIKULITIN!", "KAYU", "BAKAR,", "BANJIR.", "DELAPAN", "RIBU", "LANGKA.", "MELINGKAR,", "DIKUPAS.", "DAPUR", "GULA.", "AKAR.", "PUTUS,", "DIPAKSA", "BERBUNGA", "PENGERATAN.", "LAYU.", "KELEBARAN,", "KELAPARAN.", "SKILL", "ISSUE!", "LUMPUR", "ITEM.", "MATI.", "NGAMUK,", "DIUSIR,", "GUBUK", "ALAT,", "GERGAJI", "SETENGAH", "SENTI,", "SEREMPAK!", "TUJUH", "JUTA", "HABIS.", "PARKIR", "PANEN,", "KOSONG.", "WORTH", "IT!", "SENDIRI", "LAKU,", "KERIPUT,", "SEMBILAN", "JUTA.", "SEBELAS", "RUGI", "DUA", "KELAPARAN,", "KURMA!", "UNDERRATED.", "WEDANG.", "DIANTRE!", "BERLIPAT,", "KESOHOR,", "NAIK.", "ANTRE,", "FOMO!", "ENAM", "JUTA!", "EMPAT", "BELAS", "BERSIH!", "GERGAJINYA."]);
  K.mulai({ nama: "PohonDikuliti", DUR, SHOT, KATA, EFEK: [], LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [45, 220],
    GRADE: { hook: { sat: 1.14, kon: 1.08, suhu: 0.05, exp: 0.6, vig: 0.26 }, cerah: { sat: 1.08, kon: 1.07, suhu: 0.04, exp: 0.5, vig: 0.26 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.52, vig: 0.28 }, pagi: { sat: 1.1, kon: 1.05, suhu: 0.08, exp: 0.56, vig: 0.26 },
      terik: { sat: 1.12, kon: 1.08, suhu: 0.08, exp: 0.46, vig: 0.24 }, murung: { sat: 0.82, kon: 1.05, suhu: -0.05, exp: 0.66, vig: 0.36 }, subuh: { sat: 0.9, kon: 1.05, suhu: -0.06, exp: 0.7, vig: 0.36 }, sedih: { sat: 0.72, kon: 1.06, suhu: -0.05, exp: 0.7, vig: 0.44 }, senja: { sat: 1.12, kon: 1.06, suhu: 0.14, exp: 0.62, vig: 0.3 },
      malam: { sat: 1.0, kon: 1.06, suhu: 0.06, exp: 0.62, vig: 0.34 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.55, vig: 0.22 }, kilas: { sat: 0.45, kon: 1.0, suhu: 0.12, exp: 0.6, vig: 0.5 } },
    KUNING,
    reset(t, sh) { S.atur((sh && sh.set) || ST.NOL); S.pohon.forEach((p) => { p.rotation.y = 0; p.userData.potong(null); }); gl.J.kepala.visible = true; S.lampuGubuk(0); S.lampuPasar(0); lampuMeja(0); B.teras.userData.bangku.position.z = -0.62;
      S.lapak.visible = true; S.lapakKering.visible = false; S.jemuran.visible = S.jemuranKering.visible = false; S.jemuran.position.x = T.jemur.x; { const im = S.jemuran.userData.im; im.count = im.instanceMatrix.count; }
      S.motor.forEach((m, i) => m.position.set(-38 + i * 1.0, 0, 3.6)); S.ember.position.set(T.ember.x, 0, T.ember.z); pikapDi(T.pikap.x, T.pikap.z, 0); B.alat.scale.setScalar(1); B.pisau.scale.setScalar(1); B.ukur.scale.set(1, 1, 1);
      buku.visible = false; Object.values(N).forEach((k) => { k.st.kedipManual = null; k.st.bicara = 0; }); },
    setelahAksi() {}, awal: 0 });
  const PD = window.PohonDikuliti; PD.SHOT = PD.SHOT || SHOT; PD.N = N; PD.R = K.R; PD.S = S; PD.DUR = DUR; PD.K = K; PD.B = B; PD.dbg = { U, PP1, aR, aR1, GK, GK1, wPos, buku, mejaRef };
})();
