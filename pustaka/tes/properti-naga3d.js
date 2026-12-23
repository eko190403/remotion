// ==========================================================================
// PROPERTI-NAGA3D.JS — properti "Lampu Buah Naga" (pustaka bersama). Pasang setelah properti3d.js (+ set-kampung3d.js untuk set).
//   Properti.tiangNaga({ seed, bunga, buah })  -> tiang beton + ban bekas + kaktus buah naga menjuntai (asal di tanah, tinggi tiang 1,55)
//        userData.set({ mekar 0..1, kuncup 0..1, buah 0..1, rimbun 0..1 }) · userData.ujung[] titik lokal ujung batang · userData.puncak
//   Properti.bungaNaga()      -> bunga putih besar (mekar malam). userData.set(mekar 0..1): 0 = kuncup lonjong, 1 = mekar lebar
//   Properti.buahNaga(o)      -> buah merah bersisik hijau, asal di pangkal (menempel batang), panjang ±0,11
//   Properti.lampuBohlam()    -> fitting + tudung seng putih + bohlam. userData.nyala(a 0..1) · halo (sprite) · genangan cahaya di tanah (userData.genangan, pasang ke tanah)
//   Properti.serangga(n)      -> kawanan laron/ngengat. userData.update(t, a, jatuh 0..1): beterbangan di sekitar asal, sebagian jatuh ke tanah (y lokal −asalY)
//   Properti.kurungan()       -> kurungan ayam bambu (kubah), Ø0,7 × 0,55
//   Properti.timbanganDuduk() -> timbangan jarum merah + piring. userData.set(kg 0..10)
//   Properti.keranjangBuah(n) -> keranjang bambu berisi n buah naga
//   SetKampung.kebunNaga(scene, asal, o) -> lihat di bawah
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const PR = window.Properti || (window.Properti = {});

  // ---------- bahan bersama ----------
  const TX = {};
  const txBeton = () => TX.beton || (TX.beton = kv(64, 256, (x, w, h) => { x.fillStyle = "#bdb6aa"; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const g = 150 + acak(i, 1) * 70; x.fillStyle = `rgba(${g},${g - 6},${g - 14},.5)`; x.fillRect(acak(i, 2) * w, acak(i, 3) * h, 2, 2); } x.fillStyle = "rgba(90,80,60,.25)"; x.fillRect(0, h * 0.86, w, h * 0.14); }));
  const txBatang = () => TX.batang || (TX.batang = kv(32, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#3f7f34"); g.addColorStop(0.5, "#5fa648"); g.addColorStop(1, "#3f7f34"); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 22) { x.fillStyle = "rgba(225,215,170,.9)"; x.beginPath(); x.arc(w / 2, y, 2, 0, P * 2); x.fill(); } }, [1, 6]));
  const MAT = {};
  const mat = (k, f) => MAT[k] || (MAT[k] = f());
  const mBeton = () => mat("beton", () => new T3.MeshStandardMaterial({ map: txBeton(), roughness: 0.95 }));
  const mBan = () => mat("ban", () => M("#1f1d1c", 0.92));
  const mBatang = () => mat("batang", () => new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: T3.DoubleSide }));
  const mTali = () => mat("tali", () => M("#c9b07a", 0.9));
  const mKelopak = () => mat("kelopak", () => M("#fbf8ee", 0.55, { side: T3.DoubleSide, emissive: lin("#fff6dc"), emissiveIntensity: 0.12 }));
  const mKelopakLuar = () => mat("kelopakLuar", () => M("#d8e4a0", 0.6, { side: T3.DoubleSide }));
  const mSari = () => mat("sari", () => M("#f4e27a", 0.5));
  const mBuah = () => mat("buah", () => M("#d4135e", 0.42));
  const mSisik = () => mat("sisik", () => M("#d4135e", 0.5, { side: T3.DoubleSide }));
  const mSisikUjung = () => mat("sisikUjung", () => M("#8ac43a", 0.5));

  // ---------- BUNGA (kelopak = bidang lengkung; mekar dengan membuka sudut) ----------
  const gKelopak = (() => { let g = null; return () => { if (g) return g; g = new T3.PlaneGeometry(0.05, 0.16, 2, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.08, x = p.getX(i), lebar = Math.sin(cl(y / 0.16, 0, 1) * P) * 0.9 + 0.1; p.setXYZ(i, x * lebar, y, -x * x * 6 + y * y * 0.6); } g.computeVertexNormals(); return g; }; })();
  PR.bungaNaga = function () {
    const g = new T3.Group(), tabung = mk(new T3.CylinderGeometry(0.03, 0.018, 0.14, 10), mKelopakLuar(), g, 0, 0.07, 0);
    for (let i = 0; i < 6; i++) { const s = mk(new T3.ConeGeometry(0.012, 0.06, 4), mSisikUjung(), g, 0, 0.03 + i * 0.018, 0); s.rotation.set(0.9, (i * 2.4) % (P * 2), 0); s.position.x = Math.sin(i * 2.4) * 0.026; s.position.z = Math.cos(i * 2.4) * 0.026; s.lookAt(s.position.x * 3, s.position.y + 0.1, s.position.z * 3); s.rotateX(P / 2); }
    const kepala = new T3.Group(); kepala.position.y = 0.14; g.add(kepala);
    const luar = [], dalam = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * P * 2, pv = new T3.Group(); pv.rotation.y = a; kepala.add(pv); const k = mk(gKelopak(), mKelopakLuar(), pv); k.scale.setScalar(1.1); luar.push(k); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * P * 2 + 0.2, pv = new T3.Group(); pv.rotation.y = a; kepala.add(pv); const k = mk(gKelopak(), mKelopak(), pv); dalam.push(k); }
    const sari = new T3.Group(); kepala.add(sari);
    const gS = new T3.CylinderGeometry(0.0012, 0.0012, 0.05, 3), gK = new T3.SphereGeometry(0.0032, 5, 4), mKs = M("#f6eaa0", 0.5);
    for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 0.006 + Math.sqrt(i / 70) * 0.03, mir = 0.25 + (r / 0.036) * 0.55, s = mk(gS, mSari(), sari, Math.cos(a) * r, 0.022, Math.sin(a) * r); s.rotation.set(Math.sin(a) * mir, 0, -Math.cos(a) * mir); mk(gK, mKs, s, 0, 0.026, 0); }
    mk(new T3.CylinderGeometry(0.003, 0.003, 0.085, 5), M("#eef0b0", 0.5), sari, 0, 0.042, 0);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * P * 2, l = mk(new T3.CylinderGeometry(0.0022, 0.0015, 0.024, 4), M("#e8f07a", 0.45), sari, Math.cos(a) * 0.01, 0.088, Math.sin(a) * 0.01); l.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
    g.traverse((o) => o.isMesh && (o.castShadow = false));
    g.userData.set = (m) => {
      m = cl(m, 0, 1); const e = ss(m);
      luar.forEach((k, i) => { k.rotation.x = 0.12 + e * (1.35 + (i % 2) * 0.2); k.scale.set(0.6, 1.05, 1); });
      dalam.forEach((k, i) => { k.rotation.x = 0.05 + e * (0.8 + (i % 3) * 0.1); k.scale.set(1.25 + 0.3 * e, 0.9 + 0.35 * e, 1); });
      sari.visible = m > 0.25; sari.scale.setScalar(0.5 + 0.5 * e);
      kepala.scale.setScalar(0.75 + 0.35 * e);
    };
    g.userData.set(1); return g;
  };

  // ---------- BUAH (lonjong, sisik daun pipih rebah ke kulit: pangkal magenta → ujung hijau) ----------
  const gSisik = (() => { let g = null; return () => { if (g) return g; g = new T3.ConeGeometry(0.015, 0.04, 5, 3); g.translate(0, 0.02, 0); g.scale(1.6, 1, 0.22); const p = g.attributes.position, c = []; const a = lin("#d4135e"), b = lin("#8cc43e");
      for (let i = 0; i < p.count; i++) { const w = ss((p.getY(i) - 0.01) / 0.022); c.push(a.r + (b.r - a.r) * w, a.g + (b.g - a.g) * w, a.b + (b.b - a.b) * w); } g.setAttribute("color", new T3.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }; })();
  const mSisikV = () => mat("sisikV", () => new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T3.DoubleSide }));
  PR.buahNaga = function (o) {
    o = o || {}; const g = new T3.Group(), b = mk(new T3.SphereGeometry(0.048, 20, 14), mBuah(), g, 0, 0.06, 0); b.scale.set(1, 1.22, 1);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) {
      const a = (i / 5) * P * 2 + r * 0.63, y = 0.022 + r * 0.026, rr = 0.048 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.06) / 0.0586) ** 2)) * 0.98;
      const s = mk(gSisik(), mSisikV(), g, Math.cos(a) * rr, y, Math.sin(a) * rr); s.rotation.set(0, -a + P / 2, 0); s.rotateX(-(0.16 + r * 0.08)); s.castShadow = false;
    }
    const pucuk = mk(new T3.ConeGeometry(0.012, 0.03, 6), mSisikV(), g, 0, 0.13, 0); pucuk.geometry = gSisik(); pucuk.scale.setScalar(0.7);
    g.traverse((x) => x.isMesh && (x.castShadow = false)); return g;
  };

  // batang kaktus bersayap tiga: penampang bintang 3 (sayap + lekuk dalam), tepi sayap bergerigi (areola), ujung meruncing tertutup. Warna verteks: tepi sayap lebih muda.
  function gKaktus(curve, r, sd) {
    const L = curve.getLength(), seg = Math.max(10, Math.round(L / 0.025)), fr = curve.computeFrenetFrames(seg, false), pos = [], col = [], idx = [];
    const cTepi = lin("#7cc05a"), cDalam = lin("#2f6a2c"), cAreola = lin("#9fb276"), rot = acak(sd, 3) * P;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, s = u * L, p = curve.getPointAt(u), N = fr.normals[i], B = fr.binormals[i];
      const ujung = u > 0.9 ? 1 - ss((u - 0.9) / 0.1) * 0.85 : 1, pangkal = u < 0.04 ? 0.7 + 0.3 * (u / 0.04) : 1;
      const gerigi = 0.78 + 0.22 * Math.pow(Math.abs(Math.sin((P * s) / 0.075)), 0.45), lekuk = Math.abs(Math.sin((P * s) / 0.075)) < 0.07;
      for (let k = 0; k < 6; k++) { const a = rot + (k * P) / 3, sayap = k % 2 === 0, rr = r * ujung * pangkal * (sayap ? gerigi : 0.34);
        pos.push(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * rr, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * rr, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * rr);
        const c = sayap ? (lekuk ? cAreola : cTepi) : cDalam; col.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < seg; i++) for (let k = 0; k < 6; k++) { const a = i * 6 + k, b = i * 6 + ((k + 1) % 6), c = a + 6, d = b + 6; idx.push(a, c, b, b, c, d); }
    const tip = curve.getPointAt(1).add(curve.getTangentAt(1).multiplyScalar(r * 0.6)), ti = pos.length / 3; pos.push(tip.x, tip.y, tip.z); col.push(cTepi.r, cTepi.g, cTepi.b);
    for (let k = 0; k < 6; k++) idx.push(seg * 6 + k, ti, seg * 6 + ((k + 1) % 6));
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T3.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // ---------- TIANG + KAKTUS ----------
  PR.tiangNaga = function (o) {
    o = o || {}; const sd = o.seed || 1, g = new T3.Group(), TINGGI = 1.55;
    mk(new T3.BoxGeometry(0.12, TINGGI, 0.12), mBeton(), g, 0, TINGGI / 2, 0);
    const ban = mk(new T3.TorusGeometry(0.3, 0.065, 8, 22), mBan(), g, 0, TINGGI + 0.02, 0); ban.rotation.x = P / 2;
    for (const r of [0, P / 2]) { const pl = mk(new T3.BoxGeometry(0.62, 0.035, 0.035), mBeton(), g, 0, TINGGI - 0.01, 0); pl.rotation.y = r; }   // palang beton penahan ban
    const tanah = mk(new T3.CylinderGeometry(0.3, 0.38, 0.06, 14), M("#6a4a30", 1), g, 0, 0.03, 0); tanah.castShadow = false;
    const batang = new T3.Group(); g.add(batang);
    const rimbunan = [], ujung = [];
    const tabung = (pts, r) => { const c = new T3.CatmullRomCurve3(pts), m = mk(gKaktus(c, r, sd), mBatang(), batang); return { m, c }; };
    // batang naik melilit tiang (2 batang), diikat tali
    for (let s = 0; s < 2; s++) { const pts = []; for (let j = 0; j <= 8; j++) { const y = 0.05 + (TINGGI - 0.05) * (j / 8), a = s * P + j * 0.5; pts.push(new V(Math.cos(a) * 0.095, y, Math.sin(a) * 0.095)); } tabung(pts, 0.036); }
    for (let j = 0; j < 4; j++) { const t = mk(new T3.TorusGeometry(0.1, 0.008, 4, 14), mTali(), g, 0, 0.35 + j * 0.33, 0); t.rotation.x = P / 2; }
    // tajuk: batang keluar dari puncak, melengkung di atas ban lalu menjuntai
    const nJ = 14;
    for (let i = 0; i < nJ; i++) {
      const a = (i / nJ) * P * 2 + acak(i, sd) * 0.5, jauh = 0.42 + acak(i, sd + 3) * 0.22, turun = 0.45 + acak(i, sd + 5) * 0.4, ca = Math.cos(a), sa = Math.sin(a), Y = TINGGI + 0.05;
      const pts = [new V(ca * 0.05, Y - 0.05, sa * 0.05), new V(ca * 0.2, Y + 0.12 + acak(i, sd + 7) * 0.08, sa * 0.2), new V(ca * (jauh - 0.06), Y + 0.08, sa * (jauh - 0.06)), new V(ca * jauh, Y - turun * 0.45, sa * jauh), new V(ca * (jauh + 0.04), Y - turun, sa * (jauh + 0.04))];
      const { m, c } = tabung(pts, 0.04 + acak(i, sd + 9) * 0.008); m.userData.a = a; rimbunan.push(m); ujung.push({ p: c.getPoint(1), arah: c.getTangent(1), a });
      // tunas pendek di punggung lengkung (agar tajuk tampak lebat)
      if (i % 2 === 0) { const p0 = c.getPoint(0.42), pts2 = [p0, p0.clone().add(new V(ca * 0.12 - sa * 0.08, 0.06, sa * 0.12 + ca * 0.08)), p0.clone().add(new V(ca * 0.2 - sa * 0.12, -0.12, sa * 0.2 + ca * 0.12))]; rimbunan.push(tabung(pts2, 0.034).m); }
    }
    // bunga di ujung batang tertentu, buah di batang lain
    const bunga = [], buah = [];
    ujung.forEach((u, i) => {
      if (i % 2 === 0) { const b = PR.bungaNaga(); b.position.copy(u.p); const ke = new V(Math.cos(u.a), 0.25, Math.sin(u.a)).normalize(); b.quaternion.setFromUnitVectors(new V(0, 1, 0), ke); g.add(b); bunga.push(b); }
      else { const f = PR.buahNaga(); f.position.copy(u.p).add(new V(0, 0.02, 0)); const ke = new V(Math.cos(u.a) * 0.6, -0.8, Math.sin(u.a) * 0.6).normalize(); f.quaternion.setFromUnitVectors(new V(0, 1, 0), ke); g.add(f); buah.push(f); }
    });
    g.userData = { puncak: new V(0, TINGGI + 0.1, 0), ujung: ujung.map((u) => u.p), bunga, buah, tinggi: TINGGI,
      set(p) { p = p || {}; const mekar = p.mekar || 0, kuncup = p.kuncup == null ? (mekar > 0 ? 1 : 0) : p.kuncup, bh = p.buah || 0;
        bunga.forEach((b, i) => { const ada = kuncup > 0.01 || mekar > 0.01; b.visible = ada; if (ada) { b.scale.setScalar(0.45 + 0.55 * Math.max(kuncup, mekar)); b.userData.set(cl(mekar * 1.15 - acak(i, sd) * 0.15, 0, 1)); } });
        buah.forEach((f) => { f.visible = bh > 0.01; f.scale.setScalar(0.3 + 0.7 * bh); });
        const rb = p.rimbun == null ? 1 : p.rimbun; rimbunan.forEach((m, i) => (m.visible = i < Math.round(rimbunan.length * (0.55 + 0.45 * rb)))); } };
    g.userData.set({});
    return g;
  };

  // ---------- LAMPU BOHLAM ----------
  const txHalo = () => TX.halo || (TX.halo = kv(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,235,180,1)"); g.addColorStop(0.18, "rgba(255,210,120,.55)"); g.addColorStop(0.5, "rgba(255,170,70,.12)"); g.addColorStop(1, "rgba(255,150,50,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
  const txGenang = () => TX.genang || (TX.genang = kv(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,214,140,.95)"); g.addColorStop(0.45, "rgba(255,190,100,.45)"); g.addColorStop(1, "rgba(255,170,80,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
  PR.lampuBohlam = function (o) {
    o = o || {}; const g = new T3.Group();
    const kabel = mk(new T3.CylinderGeometry(0.004, 0.004, o.kabel || 0.35, 4), M("#181818", 0.6), g, 0, (o.kabel || 0.35) / 2, 0);
    mk(new T3.CylinderGeometry(0.016, 0.02, 0.05, 10), M("#2a2a2a", 0.5), g, 0, -0.02, 0);
    const tudung = mk(new T3.ConeGeometry(0.13, 0.07, 20, 1, true), M("#f2f2ec", 0.35, { side: T3.DoubleSide }), g, 0, -0.045, 0); tudung.material = tudung.material.clone(); tudung.material.color.copy(lin("#e9ece8"));
    const bMati = M("#e8e4d8", 0.2, { transparent: true, opacity: 0.85 }), bNyala = new T3.MeshBasicMaterial({ color: new T3.Color(6, 4.6, 2.6) });
    const bohlam = mk(new T3.SphereGeometry(0.03, 14, 10), bMati, g, 0, -0.085, 0); bohlam.scale.y = 1.25; bohlam.castShadow = false; bohlam.userData.tanpaGaris = true;
    const halo = new T3.Sprite(new T3.SpriteMaterial({ map: txHalo(), color: 0xffffff, transparent: true, blending: T3.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.setScalar(0.9); halo.position.y = -0.085; g.add(halo); halo.userData.tanpaGaris = true;
    const genangan = new T3.Mesh(new T3.CircleGeometry(1, 28), new T3.MeshBasicMaterial({ map: txGenang(), transparent: true, blending: T3.AdditiveBlending, depthWrite: false, opacity: 0.6, fog: false })); genangan.rotation.x = -P / 2; genangan.userData.tanpaGaris = true; genangan.renderOrder = 2;
    g.userData = { genangan, bohlam, halo,
      nyala(a) { a = cl(a, 0, 1); bohlam.material = a > 0.02 ? bNyala : bMati; bNyala.color.setRGB(6 * a + 0.8, 4.6 * a + 0.75, 2.6 * a + 0.7); halo.visible = genangan.visible = a > 0.02; halo.material.opacity = a; genangan.material.opacity = 0.6 * a; } };
    g.userData.nyala(0); return g;
  };

  // ---------- SERANGGA ----------
  PR.serangga = function (n) {
    n = n || 26; const g = new T3.Group(), mS = new T3.MeshBasicMaterial({ color: lin("#efe2bc"), side: T3.DoubleSide }), mT = M("#4a3a28", 0.9), list = [], dasar = [];
    const gS = new T3.PlaneGeometry(0.05, 0.024);
    for (let i = 0; i < n; i++) { const s = new T3.Group(); const w1 = new T3.Mesh(gS, mS), w2 = new T3.Mesh(gS, mS); w1.position.x = 0.012; w2.position.x = -0.012; s.add(w1, w2); s.userData = { w1, w2 }; s.children.forEach((c) => (c.userData.tanpaGaris = true)); g.add(s); list.push(s); }
    for (let i = 0; i < n; i++) { const d = mk(new T3.SphereGeometry(0.011, 6, 4), mT, g); d.scale.set(1.6, 0.6, 1); d.castShadow = false; d.userData.tanpaGaris = true; dasar.push(d); }
    g.userData.update = (t, a, jatuh, tinggiTanah) => {
      a = a == null ? 1 : a; jatuh = jatuh || 0; const yT = tinggiTanah == null ? -2 : tinggiTanah;
      list.forEach((s, i) => { s.visible = a > 0.02 && i < n * a; const f = acak(i, 1) * 10, r = 0.12 + acak(i, 2) * 0.35, w = 1.2 + acak(i, 3) * 2.2;
        s.position.set(Math.cos(t * w + f) * r, Math.sin(t * w * 1.3 + f) * 0.12 - 0.05 + acak(i, 4) * 0.1, Math.sin(t * w + f) * r * 0.8);
        s.rotation.y = -(t * w + f); const k = Math.sin(t * 38 + i) * 0.9; s.userData.w1.rotation.y = k; s.userData.w2.rotation.y = -k; });
      dasar.forEach((d, i) => { d.visible = jatuh > 0.02 && i < n * jatuh; const a2 = acak(i, 6) * P * 2, r = Math.sqrt(acak(i, 7)) * 0.75; d.position.set(Math.cos(a2) * r, yT + 0.004, Math.sin(a2) * r); d.rotation.y = a2; });
    };
    g.userData.update(0, 0, 0); return g;
  };

  // ---------- KURUNGAN AYAM ----------
  PR.kurungan = function () {
    const g = new T3.Group(), bm = M("#c9a35a", 0.75), r = 0.35, h = 0.55;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * P; const c = new T3.EllipseCurve(0, 0, r, h, 0, P, false, 0), pts = c.getPoints(14).map((p) => new V(p.x, p.y, 0)); const tb = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 16, 0.008, 4, false), bm, g); tb.rotation.y = a; }
    for (const y of [0.04, 0.3]) { const rr = r * Math.sqrt(1 - (y / h) ** 2); const t = mk(new T3.TorusGeometry(rr, 0.01, 4, 24), bm, g, 0, y, 0); t.rotation.x = P / 2; }
    mk(new T3.TorusGeometry(0.03, 0.008, 4, 10), bm, g, 0, h + 0.02, 0);
    return g;
  };

  // ---------- TIMBANGAN DUDUK ----------
  PR.timbanganDuduk = function () {
    const g = new T3.Group(); mk(new T3.BoxGeometry(0.26, 0.24, 0.22), M("#d22a24", 0.5), g, 0, 0.12, 0);
    const muka = kv(256, 256, (x, w) => { x.fillStyle = "#f6f2e6"; x.beginPath(); x.arc(128, 128, 124, 0, P * 2); x.fill(); x.strokeStyle = "#222"; x.lineWidth = 4; x.stroke(); x.fillStyle = "#222"; x.font = "bold 26px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      for (let k = 0; k <= 10; k++) { const a = -P * 0.75 + (k / 10) * P * 1.5 - P / 2; x.fillRect(128 + Math.cos(a) * 100 - 2, 128 + Math.sin(a) * 100 - 2, 4, 4); if (k % 2 === 0) x.fillText(k, 128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78); } x.font = "bold 22px sans-serif"; x.fillText("kg", 128, 180); });
    const dial = mk(new T3.CircleGeometry(0.09, 32), new T3.MeshStandardMaterial({ map: muka, roughness: 0.5 }), g, 0, 0.13, 0.111);
    const jarum = new T3.Group(); jarum.position.set(0, 0.13, 0.113); g.add(jarum); mk(new T3.BoxGeometry(0.006, 0.075, 0.002), M("#c01818", 0.4), jarum, 0, 0.034, 0);
    mk(new T3.CylinderGeometry(0.02, 0.03, 0.04, 10), M("#888", 0.4, { metalness: 0.6 }), g, 0, 0.26, 0);
    const piring = mk(new T3.CylinderGeometry(0.17, 0.15, 0.03, 26), M("#c8c8c4", 0.3, { metalness: 0.7 }), g, 0, 0.29, 0);
    g.userData = { atas: 0.305, set(kg) { jarum.rotation.z = -(-P * 0.75 + (cl(kg, 0, 10) / 10) * P * 1.5); } }; g.userData.set(0); dial.castShadow = false; return g;
  };

  // ---------- KERANJANG BUAH ----------
  PR.keranjangBuah = function (n) {
    n = n == null ? 9 : n; const g = new T3.Group(), tx = kv(128, 64, (x, w, h) => { x.fillStyle = "#b88a48"; x.fillRect(0, 0, w, h); x.strokeStyle = "#7a5a2a"; x.lineWidth = 3; for (let i = 0; i < w; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 10, h); x.stroke(); } for (let j = 0; j < h; j += 10) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } }, [4, 1]);
    mk(new T3.CylinderGeometry(0.24, 0.18, 0.22, 20, 1, true), new T3.MeshStandardMaterial({ map: tx, roughness: 0.9, side: T3.DoubleSide }), g, 0, 0.11, 0); mk(new T3.CircleGeometry(0.18, 20), M("#8a6430", 0.9), g, 0, 0.005, 0).rotation.x = -P / 2;
    const isi = [], SUSUN = [];
    for (let i = 0; i < 6; i++) SUSUN.push([(i / 6) * P * 2, 0.115, 0.062]);   // cincin bawah: rebah menyinggung dinding (tangensial)
    for (let i = 0; i < 3; i++) SUSUN.push([(i / 3) * P * 2 + 0.5, 0.055, 0.135]);   // lapis atas, tumpuk di tengah
    for (let i = 0; i < Math.min(n, SUSUN.length); i++) { const [a, r, y] = SUSUN[i], f = PR.buahNaga(); f.position.set(Math.cos(a) * r, y, Math.sin(a) * r); f.rotation.set(0, -a, 0); f.rotateX(P / 2); f.translateY(-0.06); f.rotateY(acak(i, 3) * 2); g.add(f); isi.push(f); }
    g.userData = { isi, set(k) { isi.forEach((f, i) => (f.visible = i < k)); } }; return g;
  };

  // ==========================================================================
  // SetKampung.kebunNaga(scene, asal, o) — perlu set-kampung3d.js
  //   Kebun Pak Wiryo: 5 kolom × 8 baris tiang (x 0..6,4 · z −0,8..−13,4), lampu di tengah antara dua tiang satu kolom (z tiang − 0,9), digantung dari kabel memanjang tiap kolom.
  //   Jalan kampung di depan (z ≈ 2,2, sepanjang x). Pagar bambu rendah di sisi jalan (Bu Sanggul mengintip dari sini).
  //   Kebun tetangga di seberang kiri (x < −2,5): tiang tanpa lampu. Gubuk Pak Wiryo kanan-belakang. Tiang listrik di pinggir jalan.
  //   Lapak Bu Sanggul (tengkulak) kiri-depan di pinggir jalan: keranjang, timbangan, papan "TERIMA BUAH NAGA".
  //   Kembalian: { grup, titik, tiang[], lampu[], kurungan[], ayam[], serangga[], tetangga[], timbangan, keranjang[],
  //                setMalam(0..1) awan & gunung diredam, setLampu(jumlah, nyala), setTanaman({ mekar, kuncup, buah }), setTetangga({ buah, mekar }), setSerangga(a, jatuh), setLapak(isi 0..1), update(t) }
  // ==========================================================================
  if (window.SetKampung) SetKampung.kebunNaga = function (scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal || new V()); scene.add(G); G.updateMatrixWorld(true); const W = (x, y, z) => G.localToWorld(new V(x, y, z));
    const LJ = SetKampung.latarJauh(G, { kecuali: 16, rumah: [[-16, -20, 0.3], [14, -22, -0.4], [-20, 6, 1.4], [20, 8, -1.4]] });
    const mAwan = [], mGunung = []; LJ.grup.traverse((x) => { if (!x.isMesh) return; const m = x.material; if (m.isMeshBasicMaterial && m.color.r > 1 && !mAwan.includes(m)) { mAwan.push(m); m.userData.c0 = m.color.clone(); } else if (m.emissiveIntensity > 0 && !mGunung.includes(m)) { mGunung.push(m); m.userData.e0 = m.emissiveIntensity; } });
    const setMalam = (a) => { mAwan.forEach((m) => m.color.copy(m.userData.c0).multiplyScalar(1 - 0.88 * a).lerp(new T3.Color(0.05, 0.06, 0.12), a * 0.5)); mGunung.forEach((m) => (m.emissiveIntensity = m.userData.e0 * (1 - a))); };
    // tanah kebun (gembur, bedengan) + rumput pinggir + jalan
    const txT = kv(512, 512, (x, w, h) => { x.fillStyle = "#7a5636"; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const g = acak(i, 9); x.fillStyle = g > 0.5 ? "rgba(140,104,70,.5)" : "rgba(80,56,36,.5)"; x.fillRect(acak(i, 1) * w, acak(i, 2) * h, 3, 3); } }, [6, 8]);
    const tanah = mk(new T3.PlaneGeometry(26, 22), new T3.MeshStandardMaterial({ map: txT, roughness: 1 }), G, 0, 0, -6); tanah.rotation.x = -P / 2; tanah.castShadow = false;
    const txJ = kv(256, 256, (x, w, h) => { x.fillStyle = "#a89a86"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { const g = 120 + acak(i, 3) * 80; x.fillStyle = `rgb(${g},${g - 8},${g - 18})`; x.fillRect(acak(i, 4) * w, acak(i, 5) * h, 3, 3); } }, [12, 1]);
    const jalan = mk(new T3.PlaneGeometry(40, 2.6), new T3.MeshStandardMaterial({ map: txJ, roughness: 0.95 }), G, 0, 0.006, 2.4); jalan.rotation.x = -P / 2; jalan.castShadow = false;
    for (const z of [0.95, 3.85]) { const r = mk(new T3.PlaneGeometry(40, 0.5), M("#4e8a36", 1), G, 0, 0.004, z); r.rotation.x = -P / 2; r.castShadow = false; }
    // pagar bambu rendah sepanjang sisi jalan kebun Pak Wiryo (celah masuk di x≈3,2)
    const bm = M("#c8a65a", 0.7), bg = M("#9a7a3a", 0.75);
    for (let i = 0; i <= 36; i++) { const x = -1.2 + i * 0.24; if (Math.abs(x - 3.2) < 0.5) continue; mk(new T3.CylinderGeometry(0.028, 0.03, 0.9, 6), i % 2 ? bm : bg, G, x, 0.45, 0.7); }
    for (const y of [0.3, 0.72]) { for (const [a, b] of [[-1.2, 2.7], [3.7, 7.5]]) { const p = mk(new T3.CylinderGeometry(0.022, 0.022, b - a, 6), bm, G, (a + b) / 2, y, 0.7); p.rotation.z = P / 2; } }
    // TIANG Pak Wiryo + lampu
    const tiang = [], lampu = [], tiangLampu = [], KOL = 5, BAR = 8, DX = 1.6, DZ = 1.8;
    for (let b = 0; b < BAR; b++) for (let k = 0; k < KOL; k++) {
      const x = k * DX, z = -0.8 - b * DZ, t = PR.tiangNaga({ seed: 3 + b * 7 + k }); t.position.set(x, 0, z); t.rotation.y = acak(k, b) * 6; G.add(t); tiang.push(t);
    }
    // urutan nyala lampu: dari depan (dekat jalan) ke belakang, supaya "30 lampu" = 6 baris depan
    for (let b = 0; b < BAR; b++) for (let k = 0; k < KOL; k++) { const x = k * DX, z = -0.8 - b * DZ - DZ / 2, L = PR.lampuBohlam({ kabel: 0.3 }); L.position.set(x, 2.32, z); G.add(L); const gn = L.userData.genangan; gn.position.set(x, 0.012, z); gn.scale.setScalar(1.05); G.add(gn); lampu.push(L); }
    // tiang bambu + kabel memanjang tiap kolom (lampu tergantung dari kabel)
    const mKabel = M("#141414", 0.6);
    for (let k = 0; k < KOL; k++) { const x = k * DX, z0 = 0.15, z1 = -0.8 - BAR * DZ - 0.6;
      for (const z of [z0, z1]) mk(new T3.CylinderGeometry(0.035, 0.04, 2.75, 6), bg, G, x, 1.375, z);
      const pts = []; for (let j = 0; j <= 24; j++) { const u = j / 24, z = z0 + (z1 - z0) * u; pts.push(new V(x, 2.62 - Math.sin(u * P) * 0.04, z)); }
      mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, 0.005, 4, false), mKabel, G).castShadow = false; }
    // kabel dari tiang listrik ke kolom pertama
    const tiangPLN = new T3.Group(); tiangPLN.position.set(-1.6, 0, 3.9); G.add(tiangPLN); mk(new T3.CylinderGeometry(0.07, 0.09, 6.5, 8), M("#9a9a96", 0.6), tiangPLN, 0, 3.25, 0); mk(new T3.BoxGeometry(1.2, 0.06, 0.06), M("#6a6a66", 0.5), tiangPLN, 0, 6.1, 0);
    mk(new T3.BoxGeometry(0.16, 0.24, 0.1), M("#d8d8d0", 0.5), tiangPLN, 0.1, 1.6, 0.0);   // kotak meteran
    { const a = new V(-1.6, 6.0, 3.9), b = new V(0, 2.66, 0.15), pts = []; for (let j = 0; j <= 20; j++) { const u = j / 20; pts.push(a.clone().lerp(b, u).add(new V(0, -Math.sin(u * P) * 0.5, 0))); } mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 40, 0.006, 4, false), mKabel, G).castShadow = false; }
    // kurungan ayam di bawah beberapa lampu (petunjuk) + ayam
    const kurungan = [], ayam = [], posKur = [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [3, 4]];
    posKur.forEach(([k, b], i) => { const x = k * DX + 0.3, z = -0.8 - b * DZ - DZ / 2 + 0.15, c = PR.kurungan(); c.position.set(x, 0, z); G.add(c); kurungan.push(c);
      if (window.Hewan) for (let j = 0; j < 2; j++) { const ay = Hewan.ayam({ warna: ["#f6f2ea", "#c8742a", "#3a2a22"][(i + j) % 3], fase: i * 0.7 + j * 0.4 }); ay.root.position.set(x + (j ? 0.12 : -0.1), 0, z + (j ? -0.08 : 0.06)); ay.root.rotation.y = acak(i, j) * 6; ay.root.scale.setScalar(0.9); G.add(ay.root); ayam.push(ay); } });
    // serangga di lampu-lampu dekat kamera (kolom 0..2, baris 0..2)
    const serangga = []; for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) { const s = PR.serangga(22); const L = lampu[b * KOL + k]; s.position.copy(L.position).add(new V(0, -0.1, 0)); s.userData.lampuY = s.position.y; G.add(s); serangga.push(s); }
    // KEBUN TETANGGA (kiri, seberang selokan kecil): tiang tanpa lampu
    const tetangga = []; for (let b = 0; b < 7; b++) for (let k = 0; k < 3; k++) { const t = PR.tiangNaga({ seed: 50 + b * 5 + k }); t.position.set(-3.4 - k * 1.6, 0, -0.8 - b * 1.8); t.rotation.y = acak(k + 9, b) * 6; G.add(t); tetangga.push(t); }
    { const s = mk(new T3.PlaneGeometry(0.5, 16), M("#3a4a3a", 0.3), G, -2.3, 0.003, -6.8); s.rotation.x = -P / 2; s.castShadow = false; }
    // gubuk Pak Wiryo kanan-belakang + bale
    SetKampung.rumahKampung(G, 10.2, -5.5, -P / 2, ["#d8c49a", "#c8b48a"], { atap: "#6a4a32", kanopi: "#3a7a4a", lebar: 4.0, dalam: 3.4 });
    // lapak Bu Sanggul (tengkulak) di seberang jalan kiri-depan
    const lapak = new T3.Group(); lapak.position.set(-4.6, 0, 4.9); lapak.rotation.y = P; G.add(lapak);
    mk(new T3.BoxGeometry(2.2, 0.06, 0.9), M("#b88a50", 0.8), lapak, 0, 0.72, 0); for (const x of [-1.0, 1.0]) for (const z of [-0.38, 0.38]) mk(new T3.CylinderGeometry(0.035, 0.035, 0.72, 6), bg, lapak, x, 0.36, z);
    for (const x of [-1.1, 1.1]) mk(new T3.CylinderGeometry(0.035, 0.035, 2.2, 6), bg, lapak, x, 1.1, -0.45);
    const atapL = mk(new T3.BoxGeometry(2.6, 0.04, 1.3), M("#2a6ab8", 0.6), lapak, 0, 2.15, -0.1); atapL.rotation.x = 0.18;
    const papanL = mk(new T3.PlaneGeometry(1.4, 0.36), new T3.MeshStandardMaterial({ map: kv(512, 132, (x, w, h) => { x.fillStyle = "#f4e6c8"; x.fillRect(0, 0, w, h); x.strokeStyle = "#5a3a1a"; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = "#b8143e"; x.font = "bold 50px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TERIMA BUAH NAGA", w / 2, h / 2 + 2); }), roughness: 0.8 }), lapak, 0, 1.75, -0.43);
    const keranjang = []; for (let i = 0; i < 3; i++) { const kr = PR.keranjangBuah(9); kr.position.set(-0.7 + i * 0.6, 0.75, 0.05); lapak.add(kr); keranjang.push(kr); }
    for (let i = 0; i < 4; i++) { const kr = PR.keranjangBuah(9); kr.position.set(-1.4 + (i % 2) * 0.5, 0, 0.75 + Math.floor(i / 2) * 0.5); lapak.add(kr); keranjang.push(kr); }
    const timbangan = PR.timbanganDuduk(); timbangan.position.set(0.85, 0.75, 0.15); lapak.add(timbangan);
    // tanaman pinggir & latar
    SetKampung.kelapa(G, -9, -14, 7, 0.1); SetKampung.kelapa(G, 12.5, -12, 7.5, -0.12); SetKampung.kelapa(G, 13, 3.8, 6.5, 0.15); SetKampung.kelapa(G, -10, 4.6, 6.8, -0.1); SetKampung.pisang(G, 9.0, -1.4); SetKampung.pisang(G, -8.0, -3.0);
    for (const [x, z] of [[8.2, 0.2], [-2.0, 0.4], [7.6, -11], [-9, -8], [11.5, 1.2]]) SetKampung.semak(G, x, z, 0.8);
    // titik cahaya nyata (sedikit, agar ringan): diatur setLampu
    const titikTerang = [0, 1, 2, 5, 6, 7, 11, 12].map((i) => { const pl = new T3.PointLight(0xffc878, 0, 4.2, 2); pl.position.copy(lampu[i].position).add(new V(0, -0.15, 0)); G.add(pl); pl.userData.i = i; return pl; });
    let nLampu = 0, aLampu = 0;
    const setLampu = (n, a) => { nLampu = n; aLampu = a == null ? 1 : a; lampu.forEach((L, i) => L.userData.nyala(i < n ? aLampu : 0)); titikTerang.forEach((pl) => (pl.intensity = pl.userData.i < n ? 2.2 * aLampu : 0)); };
    const setTanaman = (p) => tiang.forEach((t) => t.userData.set(p));
    const setTetangga = (p) => tetangga.forEach((t) => t.userData.set(Object.assign({ rimbun: 0.8 }, p)));
    let aS = 0, jS = 0; const setSerangga = (a, j) => { aS = a; jS = j || 0; };
    const setLapak = (f) => keranjang.forEach((k) => k.userData.set(Math.round(9 * f)));
    setLampu(0); setTanaman({}); setTetangga({}); setLapak(1);
    G.updateMatrixWorld(true);
    const titik = {
      jalan: W(2, 0, 2.4), celahPagar: W(3.2, 0, 0.7), intip: W(1.4, 0, 1.15), lapak: lapak.getWorldPosition(new V()), timbangan: timbangan.getWorldPosition(new V()),
      tiangDepan: W(1.6, 0, -0.8), kurunganDepan: kurungan[0].getWorldPosition(new V()), gubuk: W(9.0, 0, -5.5), tiangPLN: W(-1.6, 0, 3.9), tetangga: W(-5, 0, -4), tengahKebun: W(3.2, 0, -6.3)
    };
    return { grup: G, titik, setMalam, tiang, lampu, kurungan, ayam, serangga, tetangga, timbangan, keranjang, setLampu, setTanaman, setTetangga, setSerangga, setLapak,
      update(t) {
        ayam.forEach((a) => a.update(t, { mode: "patuk" }));
        serangga.forEach((s, i) => s.userData.update(t + i * 1.3, nLampu > 0 ? aS : 0, jS, -s.userData.lampuY));
      } };
  };
})();
