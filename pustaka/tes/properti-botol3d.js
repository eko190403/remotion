// ==========================================================================
// PROPERTI-BOTOL3D.JS — properti & set "Lampu Botol" (pustaka bersama). Pasang setelah properti3d.js, set-kampung3d.js, sinematik.js.
//   Properti.botolLampu()      -> botol 1,5 L berlabel: userData.isi(0..1), userData.nyala(0..1)
//   Properti.gergaji() · gayung() · pemutih() · jarum() · benang() · bangku() · tongSampah() · tumpukanBaju()
//   Properti.dempulCincin()    -> userData.set(0..1) cincin dempul tumbuh melingkar (r 0,058)
//   Properti.kotakSekring()    -> userData.tuas (Group, rotation.x 0 naik .. 2,7 turun)
//   Properti.bohlamGantung(kabel) -> userData.set(a 0..1, watt) bohlam kecil + PointLight anak
//   Properti.mesinJahitKaki()  -> userData.putar(ph) pedal goyang + roda; userData.pedal, kain
//   SetKampung.rumahSeng(scene, asal, o) -> rumah papan beratap seng pelana (luar + dalam), pintu depan terbuka, jendela tertutup.
//        titik: lubang (world, di atap depan), pintu, sekring, mesin, meja, bohlam, dalam; atapY(z lokal); botol (Properti.botolLampu terpasang), sinar(a)
//   SetKampung.tokoBangunan(scene, asal, o) -> toko "BANGUNAN & LISTRIK DARTO" (muka terbuka), titik.depan/penjual; botolAtap (sembunyi)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const PR = window.Properti;

  // ---------- botol lampu ----------
  PR.botolLampu = function () {
    const g = new T3.Group(), kaca = new T3.MeshPhysicalMaterial({ color: lin("#e8f6ff"), roughness: 0.05, transparent: true, opacity: 0.38, side: T3.DoubleSide });
    mk(new T3.CylinderGeometry(0.045, 0.045, 0.24, 20, 1, true), kaca, g, 0, 0.12, 0); mk(new T3.CylinderGeometry(0.016, 0.045, 0.06, 20, 1, true), kaca, g, 0, 0.27, 0); mk(new T3.CylinderGeometry(0.016, 0.016, 0.03, 12, 1, true), kaca, g, 0, 0.315, 0);
    mk(new T3.CircleGeometry(0.045, 20), kaca, g, 0, 0.001, 0).rotation.x = -P / 2; mk(new T3.CylinderGeometry(0.0458, 0.0458, 0.06, 20, 1, true), M("#2a7fd4", 0.6), g, 0, 0.16, 0);
    const tutup = mk(new T3.CylinderGeometry(0.018, 0.018, 0.022, 12), M("#e8e8e8", 0.5), g, 0, 0.34, 0); tutup.visible = false;
    const air = mk(new T3.CylinderGeometry(0.041, 0.041, 1, 20), new T3.MeshStandardMaterial({ color: lin("#9fd8ff"), roughness: 0.1, transparent: true, opacity: 0.55, emissive: lin("#fff2c0"), emissiveIntensity: 0 }), g, 0, 0, 0);
    g.userData.isi = (a) => { air.visible = a > 0.01; air.scale.y = Math.max(0.001, a * 0.28); air.position.y = 0.004 + a * 0.14; };
    g.userData.nyala = (a) => { air.material.emissiveIntensity = a * 3; air.material.opacity = 0.55 + 0.35 * Math.min(1, a); };
    g.userData.tutup = tutup; g.userData.air = air; g.traverse((o) => { if (o.isMesh) o.userData.tanpaGaris = true; }); g.userData.isi(0); return g;
  };
  PR.gergaji = function () { const g = new T3.Group(); mk(new T3.BoxGeometry(0.004, 0.07, 0.34), M("#c8ccd2", 0.3, { metalness: 0.85 }), g, 0, -0.02, 0.2); mk(new T3.BoxGeometry(0.03, 0.09, 0.08), M("#c0392b", 0.6), g); return g; };
  PR.gayung = function () { const g = new T3.Group(), b = M("#2a8ad8", 0.5, { side: T3.DoubleSide }); mk(new T3.CylinderGeometry(0.07, 0.06, 0.09, 18, 1, true), b, g); mk(new T3.CircleGeometry(0.06, 18), b, g, 0, -0.045, 0).rotation.x = -P / 2; mk(new T3.BoxGeometry(0.02, 0.02, 0.16), b, g, 0, 0.02, -0.13); return g; };
  PR.pemutih = function () { const g = new T3.Group(); mk(new T3.BoxGeometry(0.09, 0.16, 0.06), M("#ffffff", 0.6, { map: kv(128, 220, (c, w, h) => { c.fillStyle = "#f4f7fa"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f6fd0"; c.fillRect(0, 70, w, 70); c.fillStyle = "#fff"; c.font = "bold 22px Arial"; c.textAlign = "center"; c.fillText("PEMUTIH", w / 2, 113); }) }), g); mk(new T3.CylinderGeometry(0.014, 0.014, 0.03, 10), M("#1f6fd0", 0.5), g, 0, 0.095, 0.015); return g; };
  PR.dempulCincin = function () { const g = new T3.Group(), R = []; for (let i = 0; i < 28; i++) { const a = -P / 2 + (i / 28) * P * 2, r = mk(new T3.SphereGeometry(0.014, 8, 6), M("#8a8478", 0.9), g, Math.cos(a) * 0.058, 0.012, Math.sin(a) * 0.058); r.scale.y = 0.6; R.push(r); } g.userData.set = (f) => R.forEach((r, j) => (r.visible = j / 28 < f)); return g; };
  PR.kotakSekring = function () { const g = new T3.Group(), tuas = new T3.Group(); mk(new T3.BoxGeometry(0.2, 0.26, 0.06), M("#e8e8e4", 0.6), g); mk(new T3.BoxGeometry(0.16, 0.05, 0.01), M("#2a2a2a", 0.5), g, 0, -0.08, 0.031);
    tuas.position.set(0, 0.02, 0.03); g.add(tuas); mk(new T3.BoxGeometry(0.035, 0.08, 0.03), M("#1a1a1a", 0.5), tuas, 0, 0.035, 0.012); g.userData.tuas = tuas; return g; };
  PR.bohlamGantung = function (kabel) { const g = new T3.Group(), L = kabel || 0.5; mk(new T3.CylinderGeometry(0.003, 0.003, L, 6), M("#222", 0.6), g, 0, L / 2, 0); mk(new T3.CylinderGeometry(0.014, 0.014, 0.03, 10), M("#3a3a3a", 0.5), g, 0, 0.012, 0);
    const kaca = mk(new T3.SphereGeometry(0.032, 14, 10), new T3.MeshStandardMaterial({ color: lin("#fff3c4"), emissive: lin("#ffc860"), emissiveIntensity: 1.2 }), g, 0, -0.025, 0); kaca.userData.tanpaGaris = true;
    const lampu = new T3.PointLight(0xffb860, 0, 3.0, 2); lampu.position.set(0, -0.06, 0); g.add(lampu);
    g.userData.set = (a, kuat) => { kaca.material.emissiveIntensity = 0.08 + 1.4 * a; lampu.intensity = (kuat == null ? 0.7 : kuat) * a; }; g.userData.set(1); return g; };
  PR.bangku = function () { const g = new T3.Group(); mk(new T3.BoxGeometry(0.34, 0.04, 0.3), M("#8a5a32", 0.8), g, 0, 0.43, 0); for (const [x, z] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) mk(new T3.BoxGeometry(0.03, 0.43, 0.03), M("#6a4224", 0.8), g, x, 0.215, z); return g; };
  PR.mesinJahitKaki = function () {
    const g = new T3.Group(), pedal = new T3.Group(), kain = new T3.Group(), roda = new T3.Group(), kayu = M("#7a4a26", 0.75), besi = M("#1c1c1e", 0.5, { metalness: 0.4 }), emas = M("#c8a23a", 0.35, { metalness: 0.8 });
    mk(new T3.BoxGeometry(0.85, 0.04, 0.42), kayu, g, 0, 0.74, 0);
    for (const x of [-0.36, 0.36]) { mk(new T3.BoxGeometry(0.04, 0.72, 0.09), besi, g, x, 0.36, 0); mk(new T3.BoxGeometry(0.04, 0.04, 0.38), besi, g, x, 0.05, 0); }
    mk(new T3.BoxGeometry(0.46, 0.09, 0.15), besi, g, 0.05, 0.805, 0); mk(new T3.BoxGeometry(0.09, 0.2, 0.13), besi, g, 0.24, 0.9, 0); mk(new T3.BoxGeometry(0.4, 0.07, 0.11), besi, g, 0.08, 1.0, 0); mk(new T3.BoxGeometry(0.06, 0.12, 0.08), besi, g, -0.13, 0.93, 0);
    mk(new T3.BoxGeometry(0.3, 0.012, 0.02), emas, g, 0.08, 1.0, 0.057);
    roda.position.set(0.31, 0.95, 0); g.add(roda); mk(new T3.CylinderGeometry(0.06, 0.06, 0.025, 18), besi, roda).rotation.z = P / 2; mk(new T3.BoxGeometry(0.03, 0.11, 0.01), emas, roda, 0.014, 0, 0);
    pedal.position.set(0, 0.07, 0.02); g.add(pedal); mk(new T3.BoxGeometry(0.42, 0.02, 0.24), besi, pedal);
    kain.position.set(-0.13, 0.765, 0.05); g.add(kain); mk(new T3.BoxGeometry(0.34, 0.006, 0.36), M("#3a6fb0", 0.9), kain);
    g.userData = { pedal, kain, roda, putar(ph) { pedal.rotation.x = 0.14 * Math.sin(ph); roda.rotation.x = ph * 1.4; kain.position.z = 0.05 - (0.004 * ph) % 0.12; } }; return g;
  };
  PR.jarum = function () { const g = new T3.Group(), b = M("#d8dce2", 0.2, { metalness: 0.9 }); mk(new T3.CylinderGeometry(0.0016, 0.0009, 0.05, 6), b, g); const lb = mk(new T3.TorusGeometry(0.0035, 0.001, 4, 10), b, g, 0, 0.021, 0); lb.rotation.y = P / 2; g.scale.setScalar(3); g.traverse((o) => (o.userData.tanpaGaris = true)); return g; };
  PR.benang = function () { const m = new T3.Mesh(new T3.CylinderGeometry(0.0022, 0.0022, 1, 5), M("#e03a3a", 0.8)); m.userData.tanpaGaris = true; return m; };
  PR.tongSampah = function () { const g = new T3.Group(), hj = M("#2f6b3a", 0.7, { side: T3.DoubleSide }); mk(new T3.CylinderGeometry(0.25, 0.22, 0.72, 22, 1, true), hj, g, 0, 0.36, 0); mk(new T3.CircleGeometry(0.22, 22), hj, g, 0, 0.02, 0).rotation.x = -P / 2; mk(new T3.TorusGeometry(0.25, 0.015, 6, 24), M("#244f2c", 0.6), g, 0, 0.72, 0).rotation.x = P / 2;
    for (let i = 0; i < 6; i++) mk(new T3.BoxGeometry(0.12, 0.08, 0.1), M(["#e8e2d0", "#b8a58a", "#5a7a4a"][i % 3], 0.9), g, (acak(i, 5) - 0.5) * 0.25, 0.55 + acak(i, 6) * 0.1, (acak(i, 7) - 0.5) * 0.25).rotation.set(acak(i, 8), acak(i, 9) * 3, 0); return g; };
  PR.tumpukanBaju = function (n) { const g = new T3.Group(); for (let i = 0; i < (n || 7); i++) mk(new T3.BoxGeometry(0.34, 0.035, 0.26), M(i % 2 ? "#f2f2ee" : "#e8eef8", 0.9), g, (acak(i, 1) - 0.5) * 0.03, 0.02 + i * 0.036, (acak(i, 2) - 0.5) * 0.03).rotation.y = (acak(i, 3) - 0.5) * 0.15; return g; };

  // ---------- tekstur seng bergelombang ----------
  const txSeng = (w0, rep, karat) => kv(256, 256, (c, w, h) => { for (let x = 0; x < w; x++) { const g = w0 + 30 * Math.sin((x / w) * P * 16); /* 55 -> 30: garis seng tak ramai */ c.fillStyle = `rgb(${g},${g + 4},${g + 9})`; c.fillRect(x, 0, 1, h); } c.fillStyle = `rgba(130,70,30,${karat})`; for (let i = 0; i < 50; i++) c.fillRect(acak(i, 1) * w, acak(i, 2) * h, 6 + acak(i, 3) * 26, 3 + acak(i, 4) * 8); }, rep);

  // ---------- RUMAH SENG (Joni) ----------
  // lokal: menghadap +Z, lebar W (x), dalam D (z), dinding H; atap pelana bubungan sejajar X di z=0, kemiringan s.
  SetKampung.rumahSeng = function (scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal); G.rotation.y = o.ry || 0; scene.add(G);
    const W = 5, D = 4, H = 2.4, s = 0.33, HR = H + s * 2, OV = 0.4, lantai = 0.12;
    const papan = new T3.MeshStandardMaterial({ map: SetKampung.papanTx("#c89a68", "#b88a58", [2, 1]), roughness: 0.9 }), papanD = new T3.MeshStandardMaterial({ map: SetKampung.papanTx("#8a6a48", "#7a5c3c", [3, 1.2], true), roughness: 0.95 });
    mk(new T3.BoxGeometry(W + 0.1, lantai, D + 0.1), M("#8a7a6a", 0.9), G, 0, lantai / 2, 0);
    mk(new T3.BoxGeometry(W - 0.2, 0.02, D - 0.2), new T3.MeshStandardMaterial({ map: SetKampung.papanTx("#9a7044", "#8a6440", [3, 2], true), roughness: 0.85 }), G, 0, lantai + 0.01, 0);
    const dinding = (w, h, x, y, z, ry) => { const m = mk(new T3.BoxGeometry(w, h, 0.1), papan, G, x, y, z); m.rotation.y = ry || 0; const d = mk(new T3.BoxGeometry(w - 0.02, h - 0.02, 0.01), papanD, G, x, y, z); d.rotation.y = ry || 0; d.position.add(new V(0, 0, z > 0 ? -0.056 : 0.056).applyAxisAngle(new V(0, 1, 0), ry || 0)); return m; };
    dinding(W, H, 0, H / 2, -D / 2); dinding(D, H, -W / 2, H / 2, 0, P / 2); dinding(D, H, W / 2, H / 2, 0, P / 2);
    // dinding depan: pintu (x -1.5..-0.6, y 0..2.0) + jendela kecil tertutup (x 1.0..1.8, y 1.0..1.8)
    const dp = (x0, x1, y0, y1) => { const m = mk(new T3.BoxGeometry(x1 - x0, y1 - y0, 0.1), papan, G, (x0 + x1) / 2, (y0 + y1) / 2, D / 2); mk(new T3.BoxGeometry(x1 - x0 - 0.01, y1 - y0 - 0.01, 0.01), papanD, G, (x0 + x1) / 2, (y0 + y1) / 2, D / 2 - 0.056); return m; };
    dp(-W / 2, -1.5, 0, H); dp(-1.5, -0.6, 2.0, H); dp(-0.6, 1.0, 0, H); dp(1.0, 1.8, 0, 1.0); dp(1.0, 1.8, 1.8, H); dp(1.8, W / 2, 0, H);
    const kusen = M("#5a3a1e", 0.7); for (const [x0, x1, y0, y1] of [[-1.5, -0.6, 0, 2.0], [1.0, 1.8, 1.0, 1.8]]) { mk(new T3.BoxGeometry(0.07, y1 - y0, 0.14), kusen, G, x0, (y0 + y1) / 2, D / 2); mk(new T3.BoxGeometry(0.07, y1 - y0, 0.14), kusen, G, x1, (y0 + y1) / 2, D / 2); mk(new T3.BoxGeometry(x1 - x0 + 0.07, 0.07, 0.14), kusen, G, (x0 + x1) / 2, y1, D / 2); }
    for (const sx of [0, 1]) mk(new T3.BoxGeometry(0.39, 0.78, 0.04), M("#3a6a5a", 0.7), G, 1.2 + sx * 0.4, 1.4, D / 2 + 0.04);   // daun jendela tertutup
    const daun = new T3.Group(); daun.position.set(-0.6, 0, D / 2 - 0.05); G.add(daun); mk(new T3.BoxGeometry(0.88, 1.98, 0.04), M("#7a4e2a", 0.75), daun, -0.44, 0.99, 0); daun.rotation.y = -1.9;   // pintu terbuka ke dalam
    // segitiga pelana kiri-kanan (menutup atap → dalam gelap)
    const seg = new T3.Shape(); seg.moveTo(-D / 2, 0); seg.lineTo(0, HR - H); seg.lineTo(D / 2, 0); seg.lineTo(-D / 2, 0);
    for (const sx of [-1, 1]) { const m = mk(new T3.ExtrudeGeometry(seg, { depth: 0.1, bevelEnabled: false }), papan, G, sx * W / 2 - 0.05, H, 0); m.rotation.y = P / 2; m.position.x = sx * W / 2 + (sx > 0 ? -0.05 : -0.05); }
    // atap seng dua bidang (atas terang, bawah gelap berkarat) + bubungan
    const L = Math.hypot(D / 2 + OV, s * (D / 2 + OV)), sud = Math.atan(s), atasM = M("#ffffff", 0.42, { metalness: 0.55, map: txSeng(165, [6, 2], 0.2) }), bawahM = M("#ffffff", 0.8, { metalness: 0.2, map: txSeng(70, [6, 2], 0.35) });
    for (const sz of [1, -1]) { const b = new T3.Group(); b.position.set(0, HR, 0); b.rotation.x = sz * sud; G.add(b);
      mk(new T3.BoxGeometry(W + 0.7, 0.012, L), atasM, b, 0, 0.012, sz * L / 2); mk(new T3.BoxGeometry(W + 0.7, 0.006, L), bawahM, b, 0, -0.003, sz * L / 2); }
    mk(new T3.BoxGeometry(W + 0.75, 0.06, 0.24), M("#9aa0a8", 0.45, { metalness: 0.6 }), G, 0, HR + 0.03, 0);
    mk(new T3.BoxGeometry(W - 0.3, 0.1, 0.1), M("#6a4a2a", 0.8), G, 0, HR - 0.06, 0);   // balok bubungan (dalam)
    const atapY = (zl) => HR - s * Math.abs(zl) + 0.018;
    // teras + undakan + kotak sekring di dinding depan (sisi kanan pintu)
    mk(new T3.BoxGeometry(W, 0.12, 1.2), M("#9a8a7a", 0.9), G, 0, 0.06, D / 2 + 0.6);
    const sekring = PR.kotakSekring(); sekring.position.set(-0.25, 1.55, D / 2 + 0.08); G.add(sekring);
    // lubang + botol di atap depan (x 0.5, z lokal 0.85)
    const LX = 0.5, LZ = 0.85, ly = atapY(LZ); const botol = PR.botolLampu(); botol.position.set(LX, ly - 0.2, LZ); botol.userData.isi(0.9); G.add(botol);
    const dempul = PR.dempulCincin(); dempul.position.set(LX, ly - 0.004, LZ); dempul.rotation.x = sud; G.add(dempul);
    const lubangGelap = mk(new T3.CircleGeometry(0.05, 16), new T3.MeshBasicMaterial({ color: 0x050505 }), G, LX, ly + 0.002, LZ); lubangGelap.rotation.x = -P / 2 + sud; lubangGelap.visible = false;
    // cahaya botol (dalam): PointLight + berkas kerucut ke lantai
    const terang = new T3.PointLight(0xfff0c8, 0, 7, 1.6); terang.position.set(LX, ly - 0.3, LZ); G.add(terang);
    const kerucut = Sinematik.berkas(G, new V(LX, ly - 0.2, LZ), new V(LX, lantai, LZ + 0.1), 0.05, 1.5, 0xfff0c0, 0); kerucut.visible = false;
    const bohlam = PR.bohlamGantung(0.55); bohlam.position.set(-1.0, HR - 0.62, -0.6); G.add(bohlam);
    G.updateMatrixWorld(true); const W2 = (x, y, z) => G.localToWorld(new V(x, y, z));
    const titik = { lubang: W2(LX, ly, LZ), pintu: W2(-1.05, lantai, D / 2), luarPintu: W2(-1.05, 0, D / 2 + 0.9), sekring: W2(-0.25, 1.55, D / 2 + 0.11), mesin: W2(-1.0, lantai, -1.2), meja: W2(1.3, lantai, -1.3), dalam: W2(0, lantai, 0), bohlam: W2(-1.0, HR - 0.67, -0.6), teras: W2(0, 0.12, D / 2 + 0.6), lantai };
    return { grup: G, titik, atapY, botol, dempul, lubangGelap, bohlam, sekring, daun, dimensi: { W, D, H, HR, s, sud, LX, LZ },
      sinar(a, kuat) { botol.userData.nyala(a); terang.intensity = (kuat == null ? 9 : kuat) * a; kerucut.visible = a > 0.02; kerucut.material.uniforms.kuat.value = 0.32 * a; } };
  };

  // ---------- TOKO BANGUNAN & LISTRIK DARTO ----------
  SetKampung.tokoBangunan = function (scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal); G.rotation.y = o.ry || 0; scene.add(G);
    const W = 4.2, D = 3.2, H = 2.7, cat = M("#e8d8a8", 0.85), catT = M("#c8b080", 0.85);
    mk(new T3.BoxGeometry(W + 0.1, 0.15, D + 0.1), M("#8a8a86", 0.9), G, 0, 0.075, 0);
    mk(new T3.BoxGeometry(W, H, 0.12), cat, G, 0, H / 2, -D / 2); for (const sx of [-1, 1]) mk(new T3.BoxGeometry(0.12, H, D), cat, G, sx * W / 2, H / 2, 0);
    mk(new T3.BoxGeometry(W + 0.12, 0.5, 0.14), catT, G, 0, H - 0.05, D / 2);   // lis atas muka toko
    // rolling door terangkat
    mk(new T3.CylinderGeometry(0.14, 0.14, W - 0.2, 14), M("#8a9098", 0.4, { metalness: 0.6 }), G, 0, H - 0.4, D / 2 - 0.12).rotation.z = P / 2;
    // atap seng pelana + botol (sembunyi, muncul di akhir)
    const s = 0.3, HR = H + s * (D / 2), L = Math.hypot(D / 2 + 0.4, s * (D / 2 + 0.4)), sud = Math.atan(s), aM = M("#ffffff", 0.42, { metalness: 0.55, map: txSeng(150, [5, 2], 0.3) });
    for (const sz of [1, -1]) { const b = new T3.Group(); b.position.set(0, HR, 0); b.rotation.x = sz * sud; G.add(b); mk(new T3.BoxGeometry(W + 0.6, 0.014, L), aM, b, 0, 0.01, sz * L / 2); }
    const seg = new T3.Shape(); seg.moveTo(-D / 2, 0); seg.lineTo(0, HR - H); seg.lineTo(D / 2, 0); seg.lineTo(-D / 2, 0); for (const sx of [-1, 1]) { const m = mk(new T3.ExtrudeGeometry(seg, { depth: 0.12, bevelEnabled: false }), cat, G, sx * W / 2 - 0.06, H, 0); m.rotation.y = P / 2; }
    const botolAtap = PR.botolLampu(); botolAtap.position.set(-0.8, HR - s * 0.9 - 0.2 + 0.018, 0.9); botolAtap.userData.isi(0.9); botolAtap.visible = false; G.add(botolAtap);
    // papan nama
    const papan = kv(1024, 256, (c, w, h) => { c.fillStyle = "#c8281e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "900 92px Arial Black, Arial"; c.fillText("TOKO DARTO", w / 2, 112); c.fillStyle = "#ffd21a"; c.font = "800 52px Arial"; c.fillText("BANGUNAN & LISTRIK", w / 2, 192); });
    mk(new T3.BoxGeometry(2.8, 0.7, 0.06), M("#ffffff", 0.6, { map: papan }), G, 0, H + 0.3, D / 2 + 0.12);
    // isi toko: rak seng berdiri, tumpukan genteng, rak bohlam, kaleng cat, kardus token
    const rak = M("#6a4a2a", 0.8);
    for (let i = 0; i < 6; i++) { const m = mk(new T3.BoxGeometry(0.9, 2.0, 0.01), M("#ffffff", 0.4, { metalness: 0.5, map: txSeng(150 + i * 6, [2, 4], 0.15) }), G, -1.55, 1.08, -1.1 + i * 0.06); m.rotation.x = -0.12; }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) mk(new T3.BoxGeometry(0.34, 0.05, 0.42), M("#b8502a", 0.7), G, -0.35 + c * 0.36, 0.18 + r * 0.055, -0.8);
    mk(new T3.BoxGeometry(1.5, 0.04, 0.4), rak, G, 1.15, 1.2, -1.35); mk(new T3.BoxGeometry(1.5, 0.04, 0.4), rak, G, 1.15, 1.7, -1.35);
    for (let i = 0; i < 12; i++) { const y = i < 6 ? 1.29 : 1.79, x = 0.55 + (i % 6) * 0.24; mk(new T3.BoxGeometry(0.11, 0.15, 0.11), M(["#ffd21a", "#ffffff", "#2a8ad8"][i % 3], 0.6), G, x, y, -1.35); }
    for (let i = 0; i < 5; i++) mk(new T3.CylinderGeometry(0.1, 0.1, 0.2, 14), M(["#e8403a", "#2a8ad8", "#3aa86a", "#ffffff", "#ffd21a"][i], 0.4, { metalness: 0.4 }), G, 0.8 + i * 0.22, 0.25, -0.4);
    const etalase = mk(new T3.BoxGeometry(1.6, 0.9, 0.5), M("#8a5a32", 0.7), G, 0.7, 0.6, 0.55); mk(new T3.BoxGeometry(1.6, 0.02, 0.5), M("#d8f0ff", 0.05, { transparent: true, opacity: 0.4 }), G, 0.7, 1.06, 0.55);
    G.updateMatrixWorld(true); const W2 = (x, y, z) => G.localToWorld(new V(x, y, z));
    return { grup: G, botolAtap, titik: { depan: W2(-0.6, 0.15, D / 2 + 0.6), penjual: W2(0.7, 0.15, 0.0), dalam: W2(0, 0.15, 0) } };
  };
})();
