/* PROPERTI "POHON DIKULITI" (23 Des 2026) -> window.PropPohon. Pasang setelah properti3d.js + set-kampung3d.js (SetKampung.gumpal).
   Satuan meter, asal di tanah / titik pegang.
   pohon({ seed, skala }) pohon kelengkeng ±4,6 m. .userData.set({ kerat 0..1 (kulit terkupas melingkar, tumbuh mengelilingi batang), lebar m (0,005 rapi .. 0,05 kelebaran),
        lumpur 0..1 (tambalan), layu 0..1 (daun menguning), mati 0..1 (daun gugur, ranting gundul), bunga 0..1, buah 0..1 (tumbuh hijau→cokelat), panen 0..1 (dompol hilang) })
        .userData.keratY (tinggi cincin, lokal), .userData.keratR (jari batang di cincin), .userData.titikKerat(sudut) posisi dunia di permukaan cincin, .userData.potong(pw, r) sembunyikan daun dekat kepala
   dompol({ n, kecil, kering, keriput, seed })  dompolan kelengkeng di tangan/lapak (asal = pangkal tangkai, buah ke -Y)
   kelengkeng({ kupas 0..1, kering 0..1 })     satu buah makro (r ±1,3 cm): kulit cokelat, daging bening, biji hitam
   kulitKupas()  pisau()  alat() alat dua mata gergaji (gagang +X, mata ke +X, celah 0,5 cm)  emberLumpur()
   tumpuk({ n, keriput 0..1 }) tumpukan kelengkeng kecil di tanah · jemuran({ n, kering 0..1 }) terpal + kelengkeng dijemur
   kantong({}) kemasan kelengkeng kering · gelas() wedang kelengkeng · karung() · lapak({ mode: "segar"|"kering", teks })
   penjelas() -> { grup, set({ potong 0..1, alir t detik, numpuk 0..1, bunga 0..1, lapar 0..1 }) } x-ray batang: gula turun lewat kulit ke akar */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, TAU = P * 2, lin = (h) => new T3.Color(h).convertSRGBToLinear(), cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  const acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const kurva = (L) => new T3.CatmullRomCurve3(L.map((q) => new V(...q)));
  function tabung(K, rf, n, m) { const L = new T3.TubeGeometry(K, n, 1, m || 12, false), p = L.attributes.position, c = new V(), q = new V(); for (let i = 0; i <= n; i++) { K.getPointAt(i / n, c); const r = rf(i / n); for (let j = 0; j <= (m || 12); j++) { const k = i * ((m || 12) + 1) + j; q.set(p.getX(k), p.getY(k), p.getZ(k)).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, q.x, q.y, q.z); } } L.computeVertexNormals(); return L; }
  let TX = null;
  const tx = () => TX || (TX = {
    kulitKayu: kv(512, 1024, (c, w, h) => { const r = acak(71); c.fillStyle = "#7a5a40"; c.fillRect(0, 0, w, h); for (let i = 0; i < 340; i++) { let x = r() * w, y = r() * h; c.strokeStyle = ["#5a4030", "#6a4c36", "#9a7a5c", "#4a3424"][i % 4]; c.globalAlpha = 0.55; c.lineWidth = 2 + r() * 6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 22; y += 14 + r() * 30; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; for (let i = 0; i < 90; i++) { c.fillStyle = "rgba(150,160,120,.25)"; c.beginPath(); c.arc(r() * w, r() * h, 4 + r() * 10, 0, TAU); c.fill(); } }, 2, 1.5),
    kayuBasah: kv(512, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#c8b47a"); g.addColorStop(0.5, "#e8dca4"); g.addColorStop(1, "#c8b47a"); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = acak(13); c.strokeStyle = "rgba(150,120,60,.35)"; for (let i = 0; i < 70; i++) { const x = r() * w; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 8, h); c.stroke(); } c.fillStyle = "rgba(160,190,90,.25)"; c.fillRect(0, 0, w, h); }, 3, 1),
    kulitBuah: kv(256, 256, (c, w, h) => { c.fillStyle = "#f0e6d0"; c.fillRect(0, 0, w, h); const r = acak(29); for (let i = 0; i < 1600; i++) { c.fillStyle = ["#d8c8a8", "#fff8e8", "#c8b494", "#e8dcc4"][i % 4]; c.globalAlpha = 0.7; c.beginPath(); c.arc(r() * w, r() * h, 0.8 + r() * 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; }),
    keriput: kv(256, 256, (c, w, h) => { c.fillStyle = "#a06c3c"; c.fillRect(0, 0, w, h); const r = acak(31); c.strokeStyle = "rgba(60,34,14,.45)"; for (let i = 0; i < 60; i++) { let x = r() * w, y = r() * h; c.lineWidth = 1 + r() * 2.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; c.lineTo(x, y); } c.stroke(); } }),
    lumpur: kv(256, 256, (c, w, h) => { c.fillStyle = "#5a4028"; c.fillRect(0, 0, w, h); const r = acak(17); for (let i = 0; i < 900; i++) { c.fillStyle = ["#4a3220", "#6a4c30", "#3a2818", "#7a5a3a"][i % 4]; c.globalAlpha = 0.6; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 6, 0, TAU); c.fill(); } c.globalAlpha = 1; }, 2, 1),
    terpal: kv(256, 256, (c, w, h) => { c.fillStyle = "#2a6ab8"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, 3, 3),
    gigi: kv(512, 64, (c, w, h) => { c.fillStyle = "#c8ccd2"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a6e74"; for (let x = 0; x < w; x += 8) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 4, h - 14); c.lineTo(x + 8, h); c.fill(); } c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, 8, w, 4); }),
  });
  // ---------------- BUAH KELENGKENG ----------------
  const WB = (m) => new T3.Color("#8aa04a").lerp(new T3.Color("#c49a5e"), ss(0, 1, m)).convertSRGBToLinear();
  let GB = null; const geoB = () => GB || (GB = (() => { const g = new T3.SphereGeometry(1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * (y > 0 ? 0.94 : 1.02)); } g.computeVertexNormals(); return g; })());
  function kelengkeng(o) {
    o = o || {}; const g = new T3.Group(), R = 0.0135, kering = o.kering || 0, kupas = o.kupas || 0;
    const mk1 = new T3.MeshStandardMaterial({ map: kering > 0.5 ? tx().keriput : tx().kulitBuah, roughness: kering > 0.5 ? 0.9 : 0.75 }); if (kering <= 0.5) mk1.color.copy(WB(1));
    const daging = mk(new T3.SphereGeometry(R * 0.9, 24, 18), new T3.MeshPhysicalMaterial({ color: lin(kering > 0.5 ? "#8a5428" : "#f2eee0"), roughness: kering > 0.5 ? 0.5 : 0.15, transmission: kering > 0.5 ? 0 : 0.25, thickness: 0.01, clearcoat: 0.6 }), g, 0, -R, 0);
    mk(new T3.SphereGeometry(R * 0.42, 16, 12), mat("#1a120c", 0.2), daging, 0, 0, 0).scale.set(1, 1.05, 1);   // biji (terlihat menembus daging bening)
    const kulit = mk(new T3.SphereGeometry(R, 24, 18, 0, TAU, 0, P * (1 - 0.5 * kupas)), mk1, g, 0, -R, 0); kulit.material.side = T3.DoubleSide; kulit.rotation.x = P;   // kupas: tutup kulit terbuka dari atas
    if (kering > 0.5) { daging.scale.setScalar(0.82); kulit.scale.setScalar(0.92); }
    mk(new T3.CylinderGeometry(0.0012, 0.0016, 0.012, 5), mat("#6a5a30", 0.8), g, 0, 0.003, 0); g.userData.R = R; return g;
  }
  // dompolan: tangkai bercabang + buah instanced
  function dompol(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 26, r = acak((o.seed || 5) * 61 + 7), s = o.kecil ? 0.72 : 1, mt = new T3.MeshStandardMaterial({ map: o.keriput || o.kering ? tx().keriput : tx().kulitBuah, roughness: 0.75 }), mtk = mat("#7a6a3a", 0.85);
    if (o.kering && !o.keriput) mt.color.set(lin("#6a4426"));
    if (!o.keriput && !o.kering) mt.color.copy(WB(1)); const L = o.panjang || 0.24; mk(new T3.TubeGeometry(kurva([[0, 0.02, 0], [0.01, -L * 0.4, 0], [-0.005, -L, 0.005]]), 8, 0.0035, 5), mtk, g);
    const im = new T3.InstancedMesh(geoB(), mt, n), D = new T3.Object3D(); im.castShadow = true; g.add(im);
    for (let i = 0; i < n; i++) { const t = 0.15 + 0.85 * (i / n), a = i * 2.39996, rr = 0.012 + 0.05 * Math.sin(P * t) * (1 - 0.3 * t), y = -L * t - 0.01, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const kk = (o.keriput ? 0.8 : 1) * s * (0.9 + r() * 0.2), b = 0.0135 * kk;
      mk(new T3.TubeGeometry(kurva([[0, y + 0.02, 0], [x * 0.5, y + 0.012, z * 0.5], [x, y + b, z]]), 3, 0.0011, 4), mtk, g);
      D.position.set(x, y, z); D.scale.setScalar(b); D.rotation.set(r(), r(), r()); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
    g.userData.im = im; return g;
  }
  // ---------------- POHON KELENGKENG ----------------
  let GDAUN = null; const gDaun = () => GDAUN || (GDAUN = (() => { const g = new T3.PlaneGeometry(1, 1, 2, 6); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), sg = Math.sign(p.getX(i)), w = 0.16 * Math.pow(Math.sin(P * cl(y, 0.02, 0.99)), 0.7); p.setXYZ(i, sg * w, y, -0.2 * y * y + Math.abs(sg) * w * 0.4); } g.computeVertexNormals(); return g; })());
  const HIJAU = ["#24502a", "#2e5e30", "#1f4524", "#386a36", "#2a5a2c"], KUNING = "#b8a43a", COKLAT = "#8a6a3a";
  function pohon(o) {
    o = o || {}; const R = acak((o.seed || 9) * 47 + 3), G = new T3.Group(), s = o.skala || 1, mK = new T3.MeshStandardMaterial({ map: tx().kulitKayu, roughness: 0.95, bumpMap: tx().kulitKayu, bumpScale: 0.02 }), B = new T3.Group(); B.rotation.y = R() * TAU; B.scale.setScalar(s); G.add(B);
    const rf = (u) => lerp(0.17, 0.12, u) + 0.09 * Math.exp(-u * 12), y0 = -0.1, y1 = 1.5;
    mk(tabung(kurva([[0, y0, 0], [0.015, 0.55, 0.01], [-0.015, 1.05, 0], [0, y1, 0.01]]), rf, 26, 18), mK, B);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + R() * 0.4; mk(tabung(kurva([[Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12], [Math.cos(a) * 0.26, 0.03, Math.sin(a) * 0.26], [Math.cos(a) * 0.44, -0.04, Math.sin(a) * 0.44]]), (u) => 0.07 * (1 - 0.6 * u), 6, 8), mK, B); }
    // cincin kerat (lokal B; tinggi 0,78 m supaya terjangkau tangan berdiri/jongkok)
    const KY = 0.78, KR = rf((KY - y0) / (y1 - y0)) + 0.016;
    const mKy = new T3.MeshStandardMaterial({ map: tx().kayuBasah, roughness: 0.55, emissive: lin("#3a3418"), emissiveIntensity: 0.25 }), mBibir = mat("#3a2418", 0.9), mLp = new T3.MeshStandardMaterial({ map: tx().lumpur, roughness: 1, color: lin("#8a6a48") });
    const cincin = new T3.Group(); cincin.position.y = KY; B.add(cincin);
    let gK = null, gA = null, gB2 = null; const gLp = new T3.CylinderGeometry(KR + 0.012, KR + 0.016, 1, 22, 4, true); { const pp = gLp.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), y = pp.getY(i), a = Math.atan2(z, x), k = 1 + 0.12 * Math.sin(a * 7 + y * 9) * Math.sin(a * 3 + 1); pp.setXYZ(i, x * k, y, z * k); } gLp.computeVertexNormals(); } const lump = mk(gLp, mLp, cincin); lump.visible = false;
    const bikinCincin = (k, w) => { [gK, gA, gB2].forEach((m) => m && (cincin.remove(m), m.geometry.dispose())); if (k < 0.01) { gK = gA = gB2 = null; return; }
      const th = TAU * k; gK = mk(new T3.CylinderGeometry(KR, KR, w, 28, 1, true, 0, th), mKy, cincin); gK.material.side = T3.DoubleSide;
      gA = mk(new T3.TorusGeometry(KR + 0.002, 0.0035, 6, 28, th), mBibir, cincin, 0, w / 2, 0); gA.rotation.x = P / 2; gA.rotation.z = -P / 2;
      gB2 = mk(new T3.TorusGeometry(KR + 0.002, 0.0035, 6, 28, th), mBibir, cincin, 0, -w / 2, 0); gB2.rotation.x = P / 2; gB2.rotation.z = -P / 2; };
    // cabang + tajuk (kubah rapat khas kelengkeng)
    const GM = [], CB = 6; for (let i = 0; i < CB; i++) { const a = i / CB * TAU + R() * 0.5, e = new V(Math.cos(a) * (1.3 + R() * 0.3), 2.5 + R() * 0.4, Math.sin(a) * (1.3 + R() * 0.3));
      mk(tabung(kurva([[0, 1.3, 0], [Math.cos(a) * 0.4, 1.85, Math.sin(a) * 0.4], [e.x, e.y, e.z]]), (u) => lerp(0.1, 0.04, u), 10, 10), mK, B);
      const e2 = e.clone().add(new V(Math.cos(a + 0.8) * 0.5, 0.6, Math.sin(a + 0.8) * 0.5)); mk(tabung(kurva([[e.x * 0.6, 2.1, e.z * 0.6], [e.x * 0.8, 2.6, e.z * 0.8], [e2.x, e2.y, e2.z]]), (u) => lerp(0.05, 0.02, u), 8, 8), mK, B);
      GM.push([e.x * 1.05, e.y + 0.3, e.z * 1.05, 0.95 + R() * 0.2, true]); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; GM.push([Math.cos(a) * 0.7, 3.5 + R() * 0.3, Math.sin(a) * 0.7, 0.95 + R() * 0.15, false]); } GM.push([0, 3.3, 0, 1.3, false]); GM.push([0, 4.1, 0, 0.9, false]);
    const A = new T3.Group(); B.add(A); const mG = mat("#244a26", 0.95), GUM = [];
    GM.forEach(([x, y, z, r], i) => { const m = mk(SetKampung.gumpal(1, (o.seed || 9) * 7 + i * 3, 0.15, 18), mG, A, x, y, z); m.scale.set(r * 0.82, r * 0.66, r * 0.82); GUM.push(m); });
    const nD = o.daun || 5600, im = new T3.InstancedMesh(gDaun(), mat("#ffffff", 0.6, { side: T3.DoubleSide }), nD), D = new T3.Object3D(), c = new T3.Color(), WD = []; im.castShadow = true; im.receiveShadow = true; A.add(im);
    for (let i = 0; i < nD; i++) { const [x, y, z, r] = GM[i % GM.length], a = R() * TAU, u = 1 - 1.85 * R(), sq = Math.sqrt(1 - Math.min(1, u * u)), d = new V(Math.cos(a) * sq, u, Math.sin(a) * sq);
      D.position.set(x + d.x * r, y + d.y * r * 0.8, z + d.z * r); D.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().multiplyScalar(0.6).add(new V((R() - 0.5) * 0.9, -0.45 + R() * 0.3, (R() - 0.5) * 0.9)).normalize()); D.rotateY(R() * TAU); D.scale.setScalar(0.18 + R() * 0.08); D.updateMatrix(); im.setMatrixAt(i, D.matrix);
      WD.push([lin(HIJAU[i % 5]).clone().multiplyScalar(0.85 + 0.35 * R()), R()]); im.setColorAt(i, WD[i][0]); }
    const asli = im.instanceMatrix.array.slice(), nol = new T3.Matrix4().makeScale(0, 0, 0).elements; let kiniP = null, kiniM = -1, kiniL = -1;
    const gugur = (mati, pw, rr) => { const arr = im.instanceMatrix.array; arr.set(asli); if (mati > 0) for (let i = 0; i < nD; i++) if (WD[i][1] < mati) arr.set(nol, i * 16);
      if (pw) { G.updateMatrixWorld(true); const p = A.worldToLocal(pw.clone()), r2 = (rr / s) ** 2; for (let i = 0; i < nD; i++) { const q = i * 16; if ((asli[q + 12] - p.x) ** 2 + (asli[q + 13] - p.y) ** 2 + (asli[q + 14] - p.z) ** 2 < r2) arr.set(nol, q); } } im.instanceMatrix.needsUpdate = true; };
    // bunga (malai krem) & dompol buah di tepi tajuk
    const calon = []; GM.forEach(([x, y, z, r, tepi]) => { if (!tepi) return; for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + R() * 0.5; calon.push(new V(x + Math.cos(a) * r * 0.97, y - r * 0.22, z + Math.sin(a) * r * 0.97)); } });
    const nDm = Math.min(calon.length, o.nDompol || 36), DM = [], BG = [], mBg = mat("#f6eab0", 0.6, { emissive: lin("#6a5a20"), emissiveIntensity: 0.45 });
    for (let i = 0; i < nDm; i++) { const p = calon[Math.floor(i * calon.length / nDm)], d = dompol({ n: 22, seed: (o.seed || 9) * 131 + i, panjang: 0.22 + R() * 0.1 }); d.position.copy(p); d.rotation.y = R() * TAU; B.add(d); DM.push(d);
      const bg = new T3.Group(); bg.position.copy(p); B.add(bg); for (let k = 0; k < 14; k++) { const t = k / 14; mk(new T3.SphereGeometry(0.05 * (1 - 0.45 * t), 7, 6), mBg, bg, Math.sin(k * 2.4) * 0.09 * (1 - t), 0.06 - t * 0.32, Math.cos(k * 2.4) * 0.09 * (1 - t)).castShadow = false; } BG.push(bg); }
    let S = {};
    G.userData = { tajuk: A, dompol: DM, tinggi: 4.7 * s, keratY: KY * s, keratR: KR * s,
      titikKerat(a) { G.updateMatrixWorld(true); return B.localToWorld(new V(Math.sin(a || 0) * (KR + 0.01), KY, Math.cos(a || 0) * (KR + 0.01))); },
      potong(pw, r) { kiniP = pw ? [pw.x, pw.y, pw.z, r] : null; gugur(S.mati || 0, pw, r); },
      set(q) { S = Object.assign({ kerat: 0, lebar: 0.012, lumpur: 0, layu: 0, mati: 0, bunga: 0, buah: 0, panen: 0 }, q || {});
        const kc = Math.round(S.kerat * 40) / 40, kunci = kc + "|" + S.lebar; if (kunci !== G.userData._k) { G.userData._k = kunci; bikinCincin(kc, S.lebar); }
        lump.visible = S.lumpur > 0.01; lump.scale.set(1, S.lebar + 0.05, 1); lump.material.opacity = 1;
        const ly = Math.round(Math.max(S.layu, S.mati) * 20) / 20; if (ly !== kiniL) { kiniL = ly; for (let i = 0; i < nD; i++) { c.copy(WD[i][0]).lerp(lin(WD[i][1] < 0.5 ? KUNING : COKLAT), ss(WD[i][1] * 0.6, WD[i][1] * 0.6 + 0.4, ly)); im.setColorAt(i, c); } im.instanceColor.needsUpdate = true;
          mG.color.copy(lin("#244a26")).lerp(lin("#7a6a34"), ly); }
        if (S.mati !== kiniM) { kiniM = S.mati; GUM.forEach((m) => (m.visible = S.mati < 0.5)); gugur(S.mati, kiniP && new V(kiniP[0], kiniP[1], kiniP[2]), kiniP && kiniP[3]); }
        const hijau = 1 - ss(0.5, 1, S.buah); DM.forEach((d, i) => { const ada = S.buah > 0.02 && ((i * 7) % 10) / 10 >= S.panen && S.mati < 0.5; d.visible = ada; d.scale.setScalar(lerp(0.9, 2.3, ss(0, 0.6, S.buah))); d.userData.im.material.color.copy(WB(1 - hijau)); });
        BG.forEach((b, i) => { b.visible = S.bunga > 0.02 && S.mati < 0.5; b.scale.setScalar(ss(((i * 3) % 10) / 20, ((i * 3) % 10) / 20 + 0.5, S.bunga)); }); } };
    G.userData.set({}); return G;
  }
  // ---------------- ALAT & BENDA KECIL ----------------
  function kulitKupas() { const g = new T3.Group(), pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new V(Math.sin(t * 5) * 0.05 * t, 0.012, -0.18 + t * 0.36 + Math.cos(t * 5) * 0.02)); }
    const m = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 24, 0.009, 4), new T3.MeshStandardMaterial({ map: tx().kulitKayu, roughness: 0.95 }), g); m.scale.set(1, 0.5, 1); return g; }
  function pisau() { const g = new T3.Group(), sh = new T3.Shape(); sh.moveTo(0, 0); sh.lineTo(0.13, 0.004); sh.quadraticCurveTo(0.16, 0.01, 0.15, 0.028); sh.lineTo(0, 0.028); sh.lineTo(0, 0);
    const b = mk(new T3.ExtrudeGeometry(sh, { depth: 0.0025, bevelEnabled: false }), mat("#cfd4d8", 0.25, { metalness: 0.85 }), g, 0.01, -0.014, -0.00125);
    mk(new T3.CylinderGeometry(0.014, 0.016, 0.11, 10), mat("#5a3a20", 0.7), g, -0.05, 0, 0).rotation.z = P / 2; return g; }   // gagang di -X, mata ke +X
  function alat() {   // dua mata gergaji besi diikat karet ban di gagang kayu, celah 0,5 cm (jarak irisan tetap)
    const g = new T3.Group(), mG = new T3.MeshStandardMaterial({ map: tx().gigi, roughness: 0.3, metalness: 0.7 }), mKr = mat("#1a1a1c", 0.8);
    mk(new T3.BoxGeometry(0.2, 0.034, 0.042), mat("#8a5a30", 0.75), g, -0.06, 0, 0);
    for (const z of [-0.0035, 0.0035]) mk(new T3.BoxGeometry(0.26, 0.024, 0.0012), mG, g, 0.12, -0.002, z);
    for (const x of [-0.02, 0.025]) mk(new T3.BoxGeometry(0.018, 0.04, 0.05), mKr, g, x, 0, 0);
    mk(new T3.BoxGeometry(0.012, 0.026, 0.006), mat("#3a3a3e", 0.5, { metalness: 0.6 }), g, 0.25, -0.002, 0);   // pengganjal celah di ujung
    return g; }
  function emberLumpur() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.15, 0.12, 0.24, 20, 1, true), mat("#1e1e22", 0.6, { side: T3.DoubleSide }), g, 0, 0.12, 0); mk(new T3.CircleGeometry(0.12, 20), mat("#1e1e22", 0.6), g, 0, 0.002, 0).rotation.x = -P / 2;
    const l = mk(new T3.CircleGeometry(0.143, 20), new T3.MeshStandardMaterial({ map: tx().lumpur, roughness: 0.6 }), g, 0, 0.2, 0); l.rotation.x = -P / 2;
    const h = mk(new T3.TorusGeometry(0.15, 0.004, 5, 20, P), mat("#8a8a8e", 0.4, { metalness: 0.6 }), g, 0, 0.24, 0); h.rotation.y = P / 2; return g; }
  function gunduk(par, n, R, H, kering, s0, seed) { const r = acak(seed || 19), im = new T3.InstancedMesh(geoB(), new T3.MeshStandardMaterial({ map: kering ? tx().keriput : tx().kulitBuah, roughness: 0.8 }), n), D = new T3.Object3D(); if (!kering) im.material.color.copy(WB(1)); im.castShadow = true; im.receiveShadow = true; par.add(im);
    for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = R * Math.sqrt((i + 0.5) / n), h = H * (1 - (rr / R) ** 2) * (0.7 + 0.3 * r()), b = 0.0135 * (s0 || 1) * (0.85 + r() * 0.25); D.position.set(Math.cos(a) * rr, b + h, Math.sin(a) * rr); D.scale.setScalar(b); D.rotation.set(r(), r(), r()); D.updateMatrix(); im.setMatrixAt(i, D.matrix); } return im; }
  function tumpuk(o) { o = o || {}; const g = new T3.Group(), kr = (o.keriput || 0) > 0.5; gunduk(g, o.n || 420, o.jari || 0.32, o.tinggi || 0.12, kr, 0.8, o.seed);
    for (let i = 0; i < 4; i++) { const d = dompol({ n: 14, kecil: true, keriput: kr, seed: i + 3, panjang: 0.14 }), a = i * 1.7; d.position.set(Math.cos(a) * 0.14, 0.1, Math.sin(a) * 0.14); d.rotation.set(P / 2 - 0.25, a, 0.2); g.add(d); } return g; }
  function jemuran(o) { o = o || {}; const g = new T3.Group(), W = o.w || 1.6, L = o.l || 1.2, r = acak(o.seed || 23); const t = mk(new T3.PlaneGeometry(W, L), new T3.MeshStandardMaterial({ map: tx().terpal, roughness: 0.7 }), g, 0, 0.006, 0); t.rotation.x = -P / 2;
    const n = o.n || 720, im = new T3.InstancedMesh(geoB(), new T3.MeshStandardMaterial({ map: (o.kering || 0) > 0.5 ? tx().keriput : tx().kulitBuah, roughness: 0.8 }), n), D = new T3.Object3D(); im.castShadow = true; g.add(im);
    for (let i = 0; i < n; i++) { D.position.set((r() - 0.5) * W * 0.9, 0.018, (r() - 0.5) * L * 0.9); D.scale.setScalar(0.015 * (0.85 + r() * 0.2) * ((o.kering || 0) > 0.5 ? 0.88 : 1)); D.rotation.set(r(), r(), r()); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
    for (const [x, z] of [[-W / 2, -L / 2], [W / 2, -L / 2], [-W / 2, L / 2], [W / 2, L / 2]]) mk(new T3.DodecahedronGeometry(0.05, 0), mat("#8a8a84", 0.9), g, x, 0.03, z);   // batu pemberat
    g.userData.im = im; return g; }
  function label(teks, sub, w, h, bg, fg) { return kv(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; let fs = Math.round(H * 0.34); c.font = `900 ${fs}px Arial`; while (c.measureText(teks).width > W * 0.9 && fs > 8) { fs -= 2; c.font = `900 ${fs}px Arial`; } c.fillText(teks, W / 2, H * (sub ? 0.46 : 0.62)); if (sub) { c.font = `700 ${Math.round(H * 0.22)}px Arial`; c.fillText(sub, W / 2, H * 0.82); } }); }
  function kantong() { const g = new T3.Group(); mk(new T3.BoxGeometry(0.14, 0.2, 0.05), new T3.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }), g, 0, 0.1, 0);
    for (let i = 0; i < 18; i++) { const k = kelengkeng({ kering: 1 }); k.position.set(((i % 4) - 1.5) * 0.028, 0.03 + Math.floor(i / 4) * 0.026, ((i % 2) - 0.5) * 0.014); g.add(k); }
    const lb = mk(new T3.PlaneGeometry(0.12, 0.06), new T3.MeshStandardMaterial({ map: label("KELENGKENG", "KERING", 0.12, 0.06, "#f2d24a", "#5a2a10") }), g, 0, 0.15, 0.0255); lb.castShadow = false; return g; }
  function gelas() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.038, 0.032, 0.11, 20, 1, true), new T3.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0.05, side: T3.DoubleSide, depthWrite: false }), g, 0, 0.055, 0);
    mk(new T3.CylinderGeometry(0.035, 0.031, 0.085, 20), mat("#6a3410", 0.15, { emissive: lin("#2a0e02"), emissiveIntensity: 0.25 }), g, 0, 0.045, 0);
    for (let i = 0; i < 4; i++) { const k = kelengkeng({ kering: 1, kupas: 1 }); k.position.set(Math.cos(i * 1.6) * 0.016, 0.104, Math.sin(i * 1.6) * 0.016); g.add(k); } return g; }
  function karung() { const g = new T3.Group(), mK = new T3.MeshStandardMaterial({ map: kv(128, 128, (c, w, h) => { c.fillStyle = "#e6dfc6"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(120,100,60,.35)"; for (let i = 0; i < w; i += 4) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, 3, 3), roughness: 0.95 });
    const m = mk(new T3.CylinderGeometry(0.2, 0.22, 0.5, 16), mK, g, 0, 0.25, 0); const ik = mk(new T3.ConeGeometry(0.12, 0.14, 12), mK, g, 0, 0.56, 0); mk(new T3.TorusGeometry(0.05, 0.012, 6, 12), mat("#8a3a2a", 0.8), g, 0, 0.53, 0).rotation.x = P / 2; return g; }
  function lapak(o) { o = o || {}; const g = new T3.Group(), mKy = mat("#9a6a3c", 0.8), mTp = mat("#c8a060", 0.9);
    mk(new T3.BoxGeometry(1.6, 0.05, 0.8), mKy, g, 0, 0.78, 0); for (const [x, z] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) mk(new T3.BoxGeometry(0.05, 0.78, 0.05), mKy, g, x, 0.39, z);
    if (o.mode === "kering") { for (let i = 0; i < 6; i++) { const k = kantong(); k.position.set(-0.6 + (i % 3) * 0.18, 0.805, -0.12 + Math.floor(i / 3) * 0.16); g.add(k); } const t = new T3.Group(); t.position.set(0.38, 0.805, 0); g.add(t); mk(new T3.CylinderGeometry(0.3, 0.28, 0.03, 24), mTp, t, 0, 0.015, 0); gunduk(t, 360, 0.26, 0.08, true, 0.9, 7); }
    else { [-0.5, 0, 0.5].forEach((x, i) => { const t = new T3.Group(); t.position.set(x, 0.805, -0.05); g.add(t); mk(new T3.CylinderGeometry(0.24, 0.22, 0.03, 24), mTp, t, 0, 0.015, 0); gunduk(t, 260, 0.2, 0.09, false, o.kecil && i === 2 ? 0.72 : 1, 11 + i);
      for (let k = 0; k < 3; k++) { const d = dompol({ n: 18, seed: 40 + i * 3 + k, kecil: o.kecil && i === 2 }); d.position.set((k - 1) * 0.09, 0.11, 0.02 * k); d.rotation.set(P / 2 - 0.3, k * 1.3, 0); t.add(d); } }); }
    const pp = mk(new T3.PlaneGeometry(0.8, 0.26), new T3.MeshStandardMaterial({ map: label(o.teks || "KELENGKENG", o.sub || "30rb / kg", 0.8, 0.26, "#fff6d8", "#7a2a14"), side: T3.DoubleSide }), g, 0, 0.6, 0.43); pp.castShadow = false; return g; }
  // ---------------- PENJELAS X-RAY BATANG ----------------
  function penjelas() {
    const g = new T3.Group(), H = 1.6, R = 0.22, mKul = mat("#8a5a34", 0.7, { transparent: true, opacity: 0.38, depthWrite: false, side: T3.DoubleSide }), mKay = mat("#e8d8a8", 0.6, { transparent: true, opacity: 0.85 });
    const kayu = mk(new T3.CylinderGeometry(R * 0.78, R * 0.82, H, 32), mKay, g, 0, H / 2, 0);
    const atas = mk(new T3.CylinderGeometry(R, R, H * 0.42, 32, 1, true), mKul, g, 0, H * 0.79, 0), bawah = mk(new T3.CylinderGeometry(R * 1.02, R * 1.05, H * 0.42, 32, 1, true), mKul, g, 0, H * 0.21, 0), tengah = mk(new T3.CylinderGeometry(R, R * 1.01, H * 0.16, 32, 1, true), mKul, g, 0, H * 0.5, 0);
    const tajuk = new T3.Group(); tajuk.position.y = H + 0.35; g.add(tajuk); mk(new T3.SphereGeometry(0.55, 24, 16), mat("#2e6a30", 0.8), tajuk).scale.set(1.3, 0.75, 1.3);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, d = mk(gDaun(), mat("#3a8a3a", 0.6, { side: T3.DoubleSide }), tajuk, Math.cos(a) * 0.62, -0.05, Math.sin(a) * 0.62); d.scale.setScalar(0.4); d.lookAt(Math.cos(a) * 3, -1, Math.sin(a) * 3); }
    const bunga = new T3.Group(); tajuk.add(bunga); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = mk(new T3.SphereGeometry(0.06, 8, 6), mat("#f4e8a8", 0.6, { emissive: lin("#5a4a10"), emissiveIntensity: 0.4 }), bunga, Math.cos(a) * 0.7, -0.25, Math.sin(a) * 0.7); b.castShadow = false; }
    const akar = new T3.Group(); g.add(akar); const mAk = mat("#8a6a44", 0.8); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mk(tabung(kurva([[Math.cos(a) * 0.12, 0.04, Math.sin(a) * 0.12], [Math.cos(a) * 0.4, -0.12, Math.sin(a) * 0.4], [Math.cos(a) * 0.7, -0.3, Math.sin(a) * 0.7]]), (u) => 0.05 * (1 - 0.7 * u), 8, 8), mAk, akar); }
    const N = 90, mGl = new T3.MeshStandardMaterial({ color: lin("#ffd23a"), emissive: lin("#ffb800"), emissiveIntensity: 0.9, roughness: 0.3 }), im = new T3.InstancedMesh(new T3.SphereGeometry(0.022, 10, 8), mGl, N), D = new T3.Object3D(); im.castShadow = false; g.add(im);
    const BUT = []; for (let i = 0; i < N; i++) BUT.push([i / N, (i * 2.39996) % TAU]);
    const atur = (q) => { q = Object.assign({ potong: 0, alir: 0, numpuk: 0, bunga: 0, lapar: 0 }, q); tengah.visible = q.potong < 0.5; const yC = H * 0.5, gap = H * 0.08;
      for (let i = 0; i < N; i++) { let [f, a] = BUT[i]; let y = H + 0.1 - ((f + q.alir * 0.25) % 1) * (H + 0.3); const rr = R * 0.92;
        if (q.potong >= 0.5 && y < yC + gap) { const tumpukK = ss(0, 1, q.numpuk); y = yC + gap + 0.03 + (i % 12) * 0.035 * tumpukK + (1 - tumpukK) * Math.max(0, y - yC); a += i * 0.7; }
        D.position.set(Math.cos(a) * rr, Math.max(-0.05, y), Math.sin(a) * rr); D.scale.setScalar(y < 0.02 ? 0.001 : 1); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
      im.instanceMatrix.needsUpdate = true; bunga.scale.setScalar(Math.max(0.001, ss(0, 1, q.bunga))); mAk.color.copy(lin("#8a6a44")).lerp(lin("#5a5650"), q.lapar); };
    atur({}); return { grup: g, set: atur, tinggiPotong: H * 0.5 };
  }
  window.PropPohon = { pohon, dompol, kelengkeng, kulitKupas, pisau, alat, emberLumpur, tumpuk, jemuran, kantong, gelas, karung, lapak, penjelas };
})();
