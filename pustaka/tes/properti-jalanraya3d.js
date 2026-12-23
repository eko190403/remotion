// ==========================================================================
// PROPERTI-JALANRAYA3D.JS — kendaraan & jalan raya (pustaka bersama; pertama dipakai konten Hukum Jalan Raya). Pasang setelah properti3d.js + tokoh-seri3d.js.
//   Properti.mobil({ warna, plat }) -> hatchback menghadap +Z, setir KANAN (sopir x<0), roda di y=0. Jendela sopir terbuka.
//     userData: kursi:V (dudukan sopir, y = tinggi jok) · setirTangan(s)->V dunia · setirSumbu(s) · setir (Group, rotation.z) · spion.R / spion.L (Group engsel, rotation.y + melipat spion R ke depan) · spionTitik(s)->V dunia
//               putarRoda(jarak) · rem(0..1) lampu rem · kabin (Group badan; rotation.x = menukik saat ngerem)
//   Properti.bus({ warna, trayek }) -> bus kota menghadap +Z, sopir x<0, lantai kabin y=LANTAI (userData.lantai)
//     userData: kursi, setirTangan(s), setirSumbu(s), setir, putarRoda, rem, kabin, gantungan[] ({ grup, titik()->V dunia cincin }), ayun(sudut), dinding {kiri, kanan, atap, depan, kursiKiri, kursiKanan} (.visible)
//   Properti.genangan({ r, lumpur }) · Properti.cipratan({ n, arah:V, lumpur })   (lumpur:true = air cokelat berlumpur) -> userData.update(u) (u = detik sejak cipratan, <0 sembunyi)
//   Properti.helmKaca({ warna }) helm berkaca gelap, userData.kaca(0..1 terbuka) · Properti.noda(k).set(0..1) bercak lumpur
//   Properti.bau() -> garis bau hijau bergelombang, userData.update(t, kuat)
//   Tokoh baru: "joni_jaket" (jaket kuning, sandal jepit merah & hijau), "bapak_ketiak" (kaos singlet basah keringat)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const cat = (h) => new T3.MeshPhysicalMaterial({ color: lin(h), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kb = (w, h, d, r, m, par, x, y, z) => mesh(P.kotakBulat(w, h, d, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001), 5), m, par, x, y, z);   // pusat di posisi
  const tabung = (a, b, r, m, par) => { const A = new V(...a), B = new V(...b), o = mesh(new T3.CylinderGeometry(r, r, A.distanceTo(B), 12), m, par); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize()); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const tulis = (w, h, s, px, warna, latar) => kanvas(w, h, (c) => { c.fillStyle = latar; c.fillRect(0, 0, w, h); c.fillStyle = warna; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${px}px "Arial Black", Arial, sans-serif`; c.fillText(s, w / 2, h / 2 + px * 0.05, w * 0.92); });
  const hs = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // profil (z, y) diekstrusi selebar `lebar` di sumbu X, berpusat di x
  function profil(titik, lebar, m, par, x, bevel, lubang) {
    const s = new T3.Shape(); titik.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath();
    (lubang || []).forEach((h) => { const q = new T3.Path(); h.forEach((p, i) => (i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); q.closePath(); s.holes.push(q); });
    const b = bevel || 0, g = new T3.ExtrudeGeometry(s, { depth: lebar - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(lebar - 2 * b) / 2);
    const o = mesh(g, m, par, x || 0, 0, 0); o.rotation.y = -PI / 2; return o;
  }
  const bidang = (pts, m, par) => { const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((i) => pts[i]), 3)); g.computeVertexNormals(); const o = new T3.Mesh(g, m); o.renderOrder = 4; par.add(o); return o; };
  const kaca = () => new T3.MeshPhysicalMaterial({ color: lin("#b8dcea"), roughness: 0.05, transparent: true, opacity: 0.045, side: T3.DoubleSide, depthWrite: false });
  const busur = (z, r, y0, n) => { const a = []; const a0 = Math.asin(Math.min(1, Math.max(-1, (y0 - r.y) / r.r))); for (let i = 0; i <= n; i++) { const t = a0 + (PI - 2 * a0) * (i / n); a.push([z + Math.cos(t) * r.r, r.y + Math.sin(t) * r.r]); } return a; };   // dari +z ke -z lewat atas

  function roda(par, x, y, z, r, lebar) {
    const w = new T3.Group(); w.position.set(x, y, z); par.add(w); const sx = Math.sign(x), b = mesh(new T3.CylinderGeometry(r, r, lebar, 36), mat("#17171a", 0.9), w); b.rotation.z = PI / 2;
    const v = mesh(new T3.CylinderGeometry(r * 0.64, r * 0.64, 0.02, 32), mat("#d4d8de", 0.3, { metalness: 0.7 }), w, sx * (lebar / 2 + 0.004), 0, 0); v.rotation.z = PI / 2;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2, l = mesh(new T3.BoxGeometry(0.01, r * 0.2, r * 0.3), mat("#2a2a30", 0.7), w, sx * (lebar / 2 + 0.016), Math.sin(a) * r * 0.4, Math.cos(a) * r * 0.4); l.rotation.x = -a; }
    mesh(new T3.SphereGeometry(r * 0.13, 14, 10), mat("#eceef2", 0.3, { metalness: 0.7 }), w, sx * (lebar / 2 + 0.014), 0, 0); return w;
  }
  function kemudi(par, x, y, z, miring, r) {
    const p = new T3.Group(); p.position.set(x, y, z); p.rotation.x = miring; par.add(p); const s = new T3.Group(); p.add(s); const h = mat("#1c1c20", 0.6);
    mesh(new T3.TorusGeometry(r, 0.017, 10, 40), h, s); for (const a of [-0.15, PI + 0.15, -PI / 2]) { const j = mesh(new T3.BoxGeometry(r, 0.026, 0.012), h, s, Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0); j.rotation.z = a; }
    const pusat = mesh(new T3.CylinderGeometry(r * 0.3, r * 0.3, 0.03, 24), mat("#2c2c32", 0.6), s); pusat.rotation.x = PI / 2; tabung([0, 0, 0.01], [0, 0, 0.1], 0.022, h, p);
    // sopir menghadap +Z: kiri sopir = +X
    const tangan = (sd) => { s.updateWorldMatrix(true, false); const a = sd === "L" ? 0.25 : PI - 0.25; return s.localToWorld(new V(Math.cos(a) * r, Math.sin(a) * r, 0)); };
    const sumbu = (sd) => { s.updateWorldMatrix(true, false); const a = sd === "L" ? 0.25 : PI - 0.25; return new V(-Math.sin(a), Math.cos(a), 0).transformDirection(s.matrixWorld).multiplyScalar(sd === "L" ? 1 : -1); };
    return { s, tangan, sumbu };
  }
  function jok(par, x, y, z, m, lebar) { const l = lebar || 0.5, g = new T3.Group(); g.position.set(x, y, z); par.add(g); kb(l, 0.12, 0.48, 0.05, m, g, 0, -0.06, 0.02); const s = kb(l, 0.6, 0.12, 0.05, m, g, 0, 0.28, -0.27); s.rotation.x = -0.14; return g; }

  // ======================= MOBIL =======================
  function mobil(o) {
    o = o || {}; const g = new T3.Group(), B = new T3.Group(); g.add(B); const c = cat(o.warna || "#e4572e"), htm = mat("#1b1b1f", 0.65), dalam = mat("#4a4a52", 0.85), krom = mat("#dfe3e8", 0.2, { metalness: 0.9 }), kc = kaca();
    const ZD = 1.2, ZB = -1.25, RR = 0.3, X = 0.85, A = 0.95;   // sumbu roda depan/belakang, jari-jari roda, setengah lebar, tinggi ambang jendela
    // sisi: bawah dengan lengkung roda
    const ld = busur(ZD, { r: 0.37, y: 0.3 }, 0.24, 14), lb = busur(ZB, { r: 0.37, y: 0.3 }, 0.24, 14);
    const sisi = [[-1.72, 0.24], [-1.83, 0.4], [-1.86, 0.75], [-1.78, A], [0.86, A], [1.35, 0.87], [1.68, 0.77], [1.8, 0.62], [1.8, 0.35], [1.72, 0.24], ...ld, ...lb];
    for (const s of [1, -1]) {
      profil(sisi, 0.07, c, B, s * (X - 0.035), 0.02); profil([[-0.86, 0.22], [-0.86, 0.3], [0.8, 0.3], [0.8, 0.22]], 0.05, htm, B, s * (X + 0.005));
      const gr = mesh(new T3.BoxGeometry(0.004, 0.6, 0.008), htm, B, s * (X + 0.001), 0.62, -0.36); gr.castShadow = false; kb(0.02, 0.028, 0.14, 0.009, krom, B, s * (X + 0.012), 0.83, -0.22);
      // ruang roda gelap
      for (const z of [ZD, ZB]) { const r = mesh(new T3.CylinderGeometry(0.385, 0.385, 0.26, 28, 1, false, 0, PI), mat("#101012", 1), B, s * 0.64, 0.3, z); r.rotation.set(0, 0, PI / 2); r.castShadow = false; }
      // pilar & rangka jendela
      tabung([s * 0.81, A, 0.86], [s * 0.72, 1.7, 0.3], 0.032, c, B); tabung([s * 0.82, A, -0.4], [s * 0.73, 1.7, -0.36], 0.034, c, B); tabung([s * 0.8, A, -1.7], [s * 0.71, 1.7, -1.32], 0.06, c, B);
      bidang([[s * 0.82, A, -0.43], [s * 0.8, A, -1.65], [s * 0.71, 1.68, -1.3], [s * 0.73, 1.68, -0.39]], kc, B); if (s > 0) bidang([[s * 0.81, A, 0.8], [s * 0.82, A, -0.37], [s * 0.73, 1.68, -0.33], [s * 0.72, 1.68, 0.28]], kc, B);
      // lampu depan & belakang
      const hl = mesh(new T3.SphereGeometry(1, 28, 18), mat("#fffdf0", 0.12, { emissive: lin("#fff2c0"), emissiveIntensity: 0.45 }), B, s * 0.62, 0.66, 1.755); hl.scale.set(0.15, 0.1, 0.07); kb(0.36, 0.24, 0.05, 0.02, htm, B, s * 0.62, 0.66, 1.75);
      hl.position.z = 1.775; const sn = mesh(new T3.SphereGeometry(1, 14, 10), mat("#ff9a1a", 0.3, { emissive: lin("#ff7a00"), emissiveIntensity: 0.25 }), B, s * 0.62, 0.45, 1.825); sn.scale.set(0.08, 0.03, 0.02);
    }
    // kap, atap, buritan, lantai
    profil([[0.84, A - 0.06], [0.84, A], [1.35, 0.885], [1.69, 0.78], [1.78, 0.66], [1.72, 0.64], [1.3, 0.8]], 1.6, c, B, 0, 0.012); kb(1.1, 0.5, 0.95, 0.04, htm, B, 0, 0.53, 1.28);
    kb(1.64, 0.5, 0.1, 0.045, c, B, 0, 0.6, 1.745); kb(1.72, 0.2, 0.14, 0.06, htm, B, 0, 0.35, 1.8); kb(0.74, 0.14, 0.03, 0.012, htm, B, 0, 0.64, 1.8); for (const y of [0.61, 0.67]) kb(0.68, 0.014, 0.02, 0.005, krom, B, 0, y, 1.815);
    profil([[-1.42, 1.68], [-1.3, 1.735], [-0.6, 1.77], [0.1, 1.745], [0.34, 1.69], [0.3, 1.665], [-1.36, 1.655]], 1.5, c, B, 0, 0.02);
    kb(1.66, 0.62, 0.1, 0.045, c, B, 0, 0.64, -1.8); kb(1.72, 0.2, 0.14, 0.06, htm, B, 0, 0.35, -1.84); kb(1.1, 0.5, 0.75, 0.04, htm, B, 0, 0.5, -1.4); kb(1.6, 0.06, 2.3, 0.02, dalam, B, 0, 0.28, -0.25);
    bidang([[0.79, A, 0.86], [-0.79, A, 0.86], [-0.7, 1.67, 0.32], [0.7, 1.67, 0.32]], kc, B); bidang([[0.76, A, -1.76], [-0.76, A, -1.76], [-0.68, 1.67, -1.4], [0.68, 1.67, -1.4]], kc, B);
    const lr = mat("#c01810", 0.2, { emissive: lin("#ff1a08"), emissiveIntensity: 0.15 }); for (const s of [1, -1]) kb(0.2, 0.22, 0.05, 0.02, lr, B, s * 0.7, 0.76, -1.85);
    const pt = mat("#ffffff", 0.6, { map: tulis(400, 130, o.plat || "B 1 NI", 84, "#141414", "#f4f4f0") }), hit = [htm, htm, htm, htm, htm, htm]; { const a = hit.slice(); a[4] = pt; mesh(new T3.BoxGeometry(0.4, 0.13, 0.015), a, B, 0, 0.42, 1.875); const b = hit.slice(); b[5] = pt; mesh(new T3.BoxGeometry(0.4, 0.13, 0.015), b, B, 0, 0.58, -1.86); }
    // interior
    profil([[0.46, 0.5], [0.42, 0.86], [0.5, 0.93], [0.84, 0.93], [0.84, 0.4]], 1.56, mat("#34343a", 0.85), B, 0, 0.02); const kain = mat("#6a6e78", 0.95); for (const s of [1, -1]) jok(B, s * 0.36, 0.45, -0.02, kain); kb(1.3, 0.14, 0.46, 0.05, kain, B, 0, 0.43, -1.02); const sb = kb(1.3, 0.55, 0.14, 0.05, kain, B, 0, 0.72, -1.3); sb.rotation.x = -0.15;
    const st = kemudi(B, -0.36, 0.86, 0.42, -0.42, 0.17);
    // gantungan dadu di kaca depan
    tabung([0, 1.66, 0.3], [0, 1.42, 0.31], 0.004, htm, B); kb(0.06, 0.06, 0.06, 0.01, mat("#ffffff", 0.5), B, 0, 1.4, 0.31).rotation.set(0.3, 0.5, 0.2);
    // spion: engsel di badan; spion.R.rotation.y > 0 = terdorong ke depan
    const spion = {}; for (const [n, s] of [["L", 1], ["R", -1]]) { const e = new T3.Group(); e.position.set(s * 0.84, 0.99, 0.48); B.add(e); tabung([0, 0, 0], [s * 0.1, 0.05, 0], 0.018, htm, e); const r = kb(0.23, 0.17, 0.09, 0.04, c, e, s * 0.17, 0.09, 0); r.name = "rumah"; const k = mesh(new T3.PlaneGeometry(0.19, 0.13), mat("#cfe6f2", 0.04, { metalness: 0.9 }), e, s * 0.17, 0.09, -0.047); k.rotation.y = PI; spion[n] = e; }
    const rd = [[X - 0.12, ZD], [-X + 0.12, ZD], [X - 0.12, ZB], [-X + 0.12, ZB]].map(([x, z]) => roda(g, x, RR, z, RR, 0.2));
    g.userData = { kabin: B, kursi: new V(-0.36, 0.45, 0.0), setir: st.s, setirTangan: st.tangan, setirSumbu: st.sumbu, spion, spionTitik: (n) => { const r = spion[n].getObjectByName("rumah"); r.updateWorldMatrix(true, false); return r.localToWorld(new V(0, 0.085, 0)); }, putarRoda: (d) => rd.forEach((w) => (w.rotation.x = d / RR)), rem: (k) => (lr.emissiveIntensity = 0.15 + 1.8 * k) };
    return g;
  }

  // ======================= BUS =======================
  function bus(o) {
    o = o || {}; const g = new T3.Group(), B = new T3.Group(); g.add(B); const c = cat(o.warna || "#2f8f5b"), krem = cat("#f3ead2"), htm = mat("#1b1b1f", 0.65), krom = mat("#dfe3e8", 0.25, { metalness: 0.85 }), kc = kaca(), kuning = mat("#f5c21a", 0.5);
    const X = 1.2, ZD = 4.0, ZB = -4.0, L = 0.75, H = 2.95, AM = 1.55, AT = 2.5, RR = 0.45, RZ = [2.7, -2.5];   // ambang jendela, atas jendela
    const dinding = { kiri: new T3.Group(), kanan: new T3.Group(), atap: new T3.Group(), depan: new T3.Group(), kursiKiri: new T3.Group(), kursiKanan: new T3.Group() }; Object.values(dinding).forEach((d) => B.add(d));
    kb(2 * X - 0.06, 0.1, ZD - ZB - 0.1, 0.02, mat("#7c7f86", 0.9), B, 0, L - 0.05, 0); for (let z = -3.4; z < 3.4; z += 0.5) mesh(new T3.BoxGeometry(0.62, 0.004, 0.03), mat("#5c5f66", 0.9), B, 0, L + 0.002, z);
    for (const [nm, s] of [["kiri", 1], ["kanan", -1]]) { const D = dinding[nm];
      const bawah = [[ZB + 0.05, 0.36], [ZB, 0.6], [ZB, AM], [ZD, AM], [ZD, 0.5], [ZD - 0.08, 0.36], ...busur(RZ[0], { r: 0.54, y: 0.45 }, 0.36, 14), ...busur(RZ[1], { r: 0.54, y: 0.45 }, 0.36, 14)];
      profil(bawah, 0.07, c, D, s * (X - 0.035), 0.015); kb(0.02, 0.16, 7.9, 0.008, krem, D, s * (X + 0.004), 1.4, 0);
      kb(0.07, H - AT - 0.1, 8, 0.02, c, D, s * (X - 0.035), (H + AT) / 2 - 0.06, 0); for (const z of [-3.96, -2.7, -1.4, -0.1, 1.2, 2.5, 3.96]) kb(0.07, AT - AM + 0.1, 0.09, 0.02, c, D, s * (X - 0.035), (AT + AM) / 2, z);
      if (s > 0) bidang([[s * 1.17, AM, 3.95], [s * 1.17, AM, -3.95], [s * 1.17, AT, -3.95], [s * 1.17, AT, 3.95]], kc, D); else bidang([[s * 1.17, AM, 2.45], [s * 1.17, AM, -3.95], [s * 1.17, AT, -3.95], [s * 1.17, AT, 2.45]], kc, D);   // jendela sopir terbuka
      for (const z of RZ) { const r = mesh(new T3.CylinderGeometry(0.55, 0.55, 0.36, 28, 1, false, 0, PI), mat("#101012", 1), D, s * 0.94, 0.45, z); r.rotation.z = PI / 2; r.castShadow = false; }
      if (s > 0) for (const z of [3.35, -0.8]) { kb(0.03, 1.95, 0.84, 0.01, krem, D, s * (X + 0.01), 1.45, z); kb(0.034, 1.25, 0.32, 0.01, htm, D, s * (X + 0.012), 1.68, z - 0.2); kb(0.034, 1.25, 0.32, 0.01, htm, D, s * (X + 0.012), 1.68, z + 0.2); }   // pintu penumpang (sisi kiri)
    }
    kb(2 * X, 0.1, 8, 0.045, krem, dinding.atap, 0, H - 0.05, 0); for (const z of [-2, 0.6]) kb(1.1, 0.16, 1.2, 0.06, krem, dinding.atap, 0, H + 0.06, z);
    // muka
    const D = dinding.depan; kb(2 * X, 1.2, 0.1, 0.045, c, D, 0, 0.95, ZD); kb(2 * X + 0.02, 0.22, 0.16, 0.06, htm, D, 0, 0.45, ZD + 0.02); kb(2 * X, 0.16, 0.03, 0.01, krem, D, 0, 1.4, ZD + 0.05); kb(2 * X, 0.4, 0.1, 0.045, c, D, 0, H - 0.22, ZD);
    bidang([[1.14, AM, ZD], [-1.14, AM, ZD], [-1.14, AT + 0.1, ZD], [1.14, AT + 0.1, ZD]], kc, D); for (const x of [-1.16, 1.16]) kb(0.08, 1.1, 0.1, 0.02, c, D, x, 2.05, ZD);
    const tr = [htm, htm, htm, htm, mat("#ffffff", 0.6, { map: tulis(900, 150, o.trayek || "PASAR - TERMINAL", 78, "#ffd21a", "#141416"), emissive: lin("#ffffff"), emissiveMap: null, emissiveIntensity: 0 }), htm]; mesh(new T3.BoxGeometry(1.7, 0.28, 0.02), tr, D, 0, H - 0.22, ZD + 0.056);
    for (const s of [1, -1]) { const l = mesh(new T3.CylinderGeometry(0.13, 0.13, 0.05, 28), mat("#fffdf0", 0.12, { emissive: lin("#fff2c0"), emissiveIntensity: 0.45 }), D, s * 0.86, 0.86, ZD + 0.06); l.rotation.x = PI / 2; const cc = mesh(new T3.TorusGeometry(0.14, 0.018, 8, 32), krom, D, s * 0.86, 0.86, ZD + 0.07); cc.castShadow = false; kb(0.1, 0.06, 0.03, 0.01, mat("#ff9a1a", 0.3), D, s * 0.6, 0.86, ZD + 0.06);
      tabung([s * 1.16, 2.5, ZD], [s * 1.34, 2.42, ZD + 0.26], 0.016, htm, D); kb(0.16, 0.34, 0.06, 0.025, htm, D, s * 1.34, 2.22, ZD + 0.26); }
    kb(0.95, 0.2, 0.02, 0.008, htm, D, 0, 0.86, ZD + 0.055); for (const y of [0.82, 0.9]) kb(0.9, 0.018, 0.015, 0.004, krom, D, 0, y, ZD + 0.068);
    { const a = [htm, htm, htm, htm, mat("#ffffff", 0.6, { map: tulis(400, 130, o.plat || "B 45 AH", 80, "#141414", "#ffd21a") }), htm]; mesh(new T3.BoxGeometry(0.42, 0.13, 0.015), a, D, 0, 0.6, ZD + 0.06); }
    // belakang
    kb(2 * X, 1.25, 0.1, 0.045, c, B, 0, 0.97, ZB); kb(2 * X, 1.0, 0.1, 0.045, c, B, 0, 2.4, ZB); bidang([[0.95, 1.55, ZB - 0.02], [-0.95, 1.55, ZB - 0.02], [-0.95, 1.95, ZB - 0.02], [0.95, 1.95, ZB - 0.02]], kc, B); const lr = mat("#c01810", 0.2, { emissive: lin("#ff1a08"), emissiveIntensity: 0.15 }); for (const s of [1, -1]) kb(0.18, 0.3, 0.04, 0.02, lr, B, s * 0.98, 0.95, ZB - 0.05);
    // dalam: kursi penumpang dua sisi, tiang, rel & gantungan
    const kainK = mat("#3a6fb0", 0.95); for (const s of [1, -1]) for (let z = -3.3; z <= 1.9; z += 0.86) { if (s > 0 && Math.abs(z + 0.8) < 0.4) continue; const k = jok(s > 0 ? dinding.kursiKiri : dinding.kursiKanan, s * 0.78, L + 0.44, z, kainK, 0.72); kb(0.66, 0.36, 0.36, 0.02, mat("#4a4e56", 0.8), k, 0, -0.28, 0); tabung([-s * 0.36, 0.55, -0.31], [-s * 0.36, 0.72, -0.31], 0.014, kuning, k); }
    const gantungan = []; for (const s of [1, -1]) { tabung([s * 0.34, L + 2.0, -3.7], [s * 0.34, L + 2.0, 2.4], 0.018, krom, B); for (const z of [-3.5, -0.4, 2.3]) tabung([s * 0.34, L + 2.0, z], [s * 0.34, H - 0.08, z], 0.014, krom, B);
      for (let z = -3.0; z <= 2.1; z += 0.6) { const e = new T3.Group(); e.position.set(s * 0.34, L + 2.0, z); B.add(e); kb(0.02, 0.3, 0.035, 0.008, mat("#e8e2d0", 0.8), e, 0, -0.16, 0); const t = mesh(new T3.TorusGeometry(0.06, 0.012, 10, 28), kuning, e, 0, -0.36, 0); t.rotation.y = PI / 2; gantungan.push({ grup: e, s, z, titik: () => { e.updateWorldMatrix(true, false); return e.localToWorld(new V(0, -0.42, 0)); } }); } }
    for (const z of [-2.2, 1.4]) tabung([0.42, L, z], [0.42, H - 0.08, z], 0.02, kuning, B);
    // ruang sopir
    kb(1.1, 0.85, 0.34, 0.06, mat("#34343a", 0.85), B, -0.6, L + 0.42, ZD - 0.26); const st = kemudi(B, -0.62, L + 0.94, 3.42, -0.85, 0.22); jok(B, -0.62, L + 0.5, 2.92, mat("#8a3a2a", 0.9)); kb(0.4, 0.4, 0.4, 0.03, htm, B, -0.62, L + 0.2, 2.94); kb(1.0, 1.0, 0.04, 0.015, mat("#8a8e96", 0.6), B, -0.68, L + 0.5, 2.46);
    const rd = []; for (const z of RZ) for (const s of [1, -1]) rd.push(roda(g, s * (X - 0.15), RR, z, RR, 0.26));
    g.userData = { lantai: L, kabin: B, dinding, kursi: new V(-0.62, L + 0.5, 2.95), setir: st.s, setirTangan: st.tangan, setirSumbu: st.sumbu, gantungan, ayun: (a) => gantungan.forEach((q, i) => (q.grup.rotation.x = -a * (0.9 + 0.2 * hs(i)))), putarRoda: (d) => rd.forEach((w) => (w.rotation.x = d / RR)), rem: (k) => (lr.emissiveIntensity = 0.15 + 1.8 * k) };
    return g;
  }

  // ======================= AIR =======================
  function genangan(o) {
    o = o || {}; const r = o.r || 0.8, s = new T3.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, q = r * (1 + 0.13 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2.2)); i ? s.lineTo(Math.cos(a) * q * 1.4, Math.sin(a) * q * 0.75) : s.moveTo(Math.cos(a) * q * 1.4, Math.sin(a) * q * 0.75); }
    const g = new T3.Group(), m = mesh(new T3.ShapeGeometry(s, 24), new T3.MeshPhysicalMaterial({ color: lin(o.lumpur ? "#7a5632" : "#7fa6b8"), roughness: o.lumpur ? 0.22 : 0.06, metalness: o.lumpur ? 0 : 0.25, clearcoat: o.lumpur ? 0.7 : 1, transparent: true, opacity: o.lumpur ? 1 : 0.92 }), g, 0, 0.006, 0); if (o.lumpur) { const tp = mesh(m.geometry, mat("#4e3820", 0.6), g, 0, 0.004, 0); tp.rotation.x = -PI / 2; tp.scale.set(1.1, 1.16, 1); tp.castShadow = false; } m.rotation.x = -PI / 2; m.castShadow = false; return g;
  }
  function cipratan(o) {
    o = o || {}; const n = o.n || 700, g = new T3.Group(), ar = (o.arah || new V(0, 0, 1)).clone().normalize(), sm = new V(0, 1, 0).cross(ar).normalize(), kuat = o.kuat || 1;
    const m = new T3.MeshPhysicalMaterial({ color: lin(o.warna || (o.lumpur ? "#5c3f22" : "#a9cfe0")), roughness: o.lumpur ? 0.2 : 0.08, clearcoat: 1, transparent: true, opacity: 0.9 }), im = new T3.InstancedMesh(new T3.SphereGeometry(1, 10, 8), m, n); im.frustumCulled = false; im.castShadow = true; g.add(im);
    const d = new T3.Object3D(), B = []; for (let i = 0; i < n; i++) { const maju = 1.2 + 2.6 * hs(i), naik = 2.2 + 3.2 * hs(i + 500), sp = (hs(i + 900) - 0.5) * 2; B.push({ v: ar.clone().multiplyScalar(maju * kuat).addScaledVector(sm, sp * 1.5 * kuat * (o.sebar || 1)).add(new V(0, naik * kuat, 0)), p: sm.clone().multiplyScalar(sp * 0.5), r: (0.005 + 0.017 * Math.pow(hs(i + 1300), 3)) * (o.lumpur ? 1.08 : 1), t: 0.12 * hs(i + 1700) }); }
    g.userData.update = (u) => { g.visible = u >= 0 && u < 1.6; if (!g.visible) return; for (let i = 0; i < n; i++) { const b = B[i], s = u - b.t; if (s < 0) { d.scale.setScalar(0); d.position.set(0, 0, 0); } else { d.position.copy(b.p).addScaledVector(b.v, s); d.position.y -= 4.9 * s * s; const hid = d.position.y > 0.005; const vy = b.v.y - 9.8 * s, vel = b.v.clone().setY(vy); d.quaternion.setFromUnitVectors(new V(0, 1, 0), vel.normalize()); const q = hid ? b.r : 0; d.scale.set(q, q * 3.6, q); } d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; };
    g.visible = false; return g;
  }
  function bau(o) {
    o = o || {}; const g = new T3.Group(), U = [0, 1, 2, 3].map((i) => { const m = new T3.MeshBasicMaterial({ color: lin("#8fce3a"), transparent: true, depthWrite: false, toneMapped: false }), x = new T3.Mesh(new T3.BufferGeometry(), m); x.renderOrder = 6; g.add(x); return { x, m, i }; });
    g.userData.update = (t, k) => { g.visible = k > 0.01; if (!g.visible) return; for (const { x, m, i } of U) { const f = (t * 0.55 + i * 0.25) % 1, pts = []; for (let j = 0; j <= 10; j++) { const s = j / 10; pts.push(new V((i - 1.5) * 0.11 + 0.028 * Math.sin(s * 8 + t * 5 + i * 2), f * 0.26 + s * 0.2, 0.01 * i)); } x.geometry.dispose(); x.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 24, 0.009, 6); m.opacity = 0.85 * k * Math.sin(f * PI); } };
    return g;
  }

  // helm 3/4 dengan kaca gelap menutup wajah; userData.kaca(0 tertutup .. 1 terbuka). Asal = pusat kepala (Properti.tempelHelm)
  function helmKaca(o) {
    o = o || {}; const g = new T3.Group(), r = 0.335, m = new T3.MeshPhysicalMaterial({ color: lin(o.warna || "#e8322a"), roughness: 0.25, clearcoat: 1, side: T3.DoubleSide }), h = mat("#1a1a1e", 0.6), DP = 1.2;
    mesh(new T3.SphereGeometry(r, 48, 20, 0, PI * 2, 0, 1.02), m, g); mesh(new T3.SphereGeometry(r, 48, 24, PI / 2 + DP, PI * 2 - 2 * DP, 1.0, 1.15), m, g);
    const s = mesh(new T3.SphereGeometry(r + 0.004, 48, 4, 0, PI * 2, 0.5, 0.1), mat("#ffffff", 0.4, { side: T3.DoubleSide }), g); s.castShadow = false;
    for (const q of [1, -1]) { const b = mesh(new T3.CylinderGeometry(0.035, 0.035, 0.024, 20), h, g, q * (r + 0.008), 0.02, 0); b.rotation.z = PI / 2; }
    const e = new T3.Group(); e.position.y = 0.02; g.add(e); const k = mesh(new T3.SphereGeometry(r + 0.014, 48, 24, PI / 2 - DP - 0.06, 2 * DP + 0.12, 1.0, 1.1), new T3.MeshPhysicalMaterial({ color: lin("#16181f"), roughness: 0.08, clearcoat: 1, side: T3.DoubleSide }), e); k.position.y = -0.02;
    g.userData = { r, kaca: (w) => (e.rotation.x = -1.25 * w) }; return g;
  }
  // bercak lumpur di wajah & jaket: noda(k) -> set(0..1)
  function noda(k) {
    const m = mat("#5e4a30", 0.35), D = []; const R = k.U.kepalaR; for (let i = 0; i < 16; i++) { const a = (hs(i + 20) - 0.5) * 1.9, b = (hs(i + 40) - 0.45) * 1.1, d = new V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), x = mesh(new T3.SphereGeometry(1, 14, 10), m, k.J.tengkorak); x.position.copy(d).multiplyScalar(R); x.quaternion.setFromUnitVectors(new V(0, 0, 1), d); const q = 0.012 + 0.026 * hs(i + 60); x.scale.set(q, q * (1 + 0.6 * hs(i + 80)), 0.006); D.push([x, x.scale.clone()]); }
    for (let i = 0; i < 12; i++) { const a = (hs(i + 120) - 0.5) * 2.2, y = 0.02 + 0.28 * hs(i + 140), x = mesh(new T3.SphereGeometry(1, 14, 10), m, k.J.perut), d = new V(Math.sin(a), 0, Math.cos(a) * k.U.dalam); x.position.set(d.x * 0.155, y, d.z * 0.155); x.quaternion.setFromUnitVectors(new V(0, 0, 1), d.normalize()); const q = 0.014 + 0.026 * hs(i + 160); x.scale.set(q, q * 1.3, 0.008); D.push([x, x.scale.clone()]); }
    const set = (w) => D.forEach(([x, s]) => { x.visible = w > 0.01; x.scale.copy(s).multiplyScalar(Math.max(0.01, w)); }); set(0); return { set };
  }

  // ======================= TOKOH =======================
  const J0 = Rig3D.TOKOH.joni;
  if (J0) {
    const U = JSON.parse(JSON.stringify(J0.ukuran)), KN = "#ffc81a", KG = "#d89a08"; U.lapis = { lenganAtas: KN, lenganBawah: KN }; U.lenganBaju = { panjang: 0.05, r: 0.056, gelap: KN };
    U.ototLengan = [0.05, 0.05, 0.043, 0.045, 0.039]; U.badan = U.badan.map(([y, r], i) => [y, r > 0.1 ? r + 0.014 : r]);
    Rig3D.TOKOH.joni_jaket = Object.assign({}, J0, {
      label: "Joni (jaket kuning)", ukuran: U, warna: Object.assign({}, J0.warna, { baju: KN, bajuGelap: KG }),
      lukisBadan(c, W, H, vDari, Wr) { const row = (y) => (1 - vDari(y)) * H; c.fillStyle = KN; c.fillRect(0, 0, W, H);
        c.fillStyle = "#f6f6ee"; c.fillRect(0, row(0.205), W, row(0.165) - row(0.205)); c.fillStyle = "rgba(120,120,120,.35)"; c.fillRect(0, row(0.207), W, 4); c.fillRect(0, row(0.165), W, 4);   // pita reflektor
        c.fillStyle = KG; c.fillRect(0, row(-0.02), W, row(-0.07) - row(-0.02)); c.fillStyle = Wr.celana; c.fillRect(0, row(-0.07), W, H);
        c.fillStyle = "#f4f4ee"; c.beginPath(); const x0 = W * 0.0; for (const x of [0, W]) { c.moveTo(x - 52, 0); c.lineTo(x + 52, 0); c.lineTo(x, row(0.3)); } c.fill();   // singlet di bukaan kerah (u=0 = depan)
        c.fillStyle = "#4a4a50"; for (const x of [0, W]) c.fillRect(x - 5, row(0.3), 10, row(-0.07) - row(0.3)); },
      aksesori(a) { J0.aksesori.call(this, a); const { J, mesh } = a, tpi = a.KP.getObjectByName("topi"); tpi.rotation.set(-0.3, 0, -0.14); tpi.position.set(0, 0.012, -0.02);   // topi didorong ke belakang supaya alis terbaca
        const kn = new T3.MeshStandardMaterial({ color: lin(KG), roughness: 0.8 });
        const kr = new T3.Mesh(new T3.TorusGeometry(0.074, 0.02, 10, 40, PI * 1.62), new T3.MeshStandardMaterial({ color: lin(KN), roughness: 0.8 })); kr.rotation.set(PI / 2 - 0.1, 0, PI / 2 + PI * 0.19); kr.position.set(0, J.leher.position.y - 0.02, 0); kr.castShadow = true; J.dada.add(kr);
        for (const [s, w] of [["L", "#e8322a"], ["R", "#1fa05a"]]) {
          const mn = new T3.Mesh(new T3.TorusGeometry(0.037, 0.009, 8, 28), kn); mn.rotation.x = PI / 2; mn.position.y = -U.lengan[1] + 0.018; J["siku" + s].add(mn);
          const sp = J["kaki" + s].getObjectByName("sepatu" + s); while (sp.children.length) sp.remove(sp.children[0]); const y0 = -U.mata_kaki, kulit = J.tengkorak.children.find((q) => q.isMesh).material;
          const kk = mesh(new T3.SphereGeometry(1, 28, 18), kulit, sp, 0, y0 + 0.042, 0.035); kk.scale.set(0.043, 0.03, 0.088); const tm = mesh(new T3.SphereGeometry(0.036, 20, 14), kulit, sp, 0, y0 + 0.052, -0.015); tm.scale.y = 0.95;
          const sx = s === "L" ? 1 : -1; [0.017, 0.014, 0.013, 0.012, 0.011].forEach((r, i) => mesh(new T3.SphereGeometry(r, 14, 10), kulit, sp, -sx * (0.028 - i * 0.0145), y0 + 0.033, 0.122 - i * i * 0.0022));
          const bt = new T3.Shape(); bt.absellipse(0, 0.04, 0.055, 0.115, 0, PI * 2); const sl = mesh(new T3.ExtrudeGeometry(bt, { depth: 0.014, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, curveSegments: 28 }), new T3.MeshStandardMaterial({ color: lin(w), roughness: 0.7 }), sp, 0, y0 + 0.018, 0); sl.rotation.x = PI / 2;
          const tl = new T3.MeshStandardMaterial({ color: lin(w).multiplyScalar(0.7), roughness: 0.6 }), pk = [-sx * 0.013, y0 + 0.05, 0.1]; for (const q of [1, -1]) { const cv = new T3.CatmullRomCurve3([new V(...pk), new V(q * 0.03, y0 + 0.077, 0.06), new V(q * 0.05, y0 + 0.024, 0.0)]); mesh(new T3.TubeGeometry(cv, 16, 0.0065, 8), tl, sp); }
          sp.children.forEach((q) => { if (q !== sl && q !== kk) q.userData.tanpaGaris = true; });
        } }
    });
  }
  const G0 = Rig3D.TOKOH.pak_darto; if (G0) {
    const U = JSON.parse(JSON.stringify(G0.ukuran)), KL = "#9c6440"; U.lenganBaju = null; U.lapis = { paha: "#5a5a62", betis: "#5a5a62" };
    const besar = (x) => (Array.isArray(x) ? x.map(besar) : x * 1.2); for (const n of ["pinggul", "badan", "panggul", "sabuk", "bahuX", "bahuY", "lengan", "rLengan", "ototLengan", "pahaX", "kaki", "rKaki", "ototKaki"]) U[n] = besar(U[n]); U.rCelana = 0.096; U.celanaPanjang = 0.1; U.leherR *= 1.2; U.kepalaR = 0.3;
    Rig3D.TOKOH.bapak_ketiak = { label: "Bapak ketiak", warna: { kulit: KL, baju: "#f0eee4", bajuGelap: "#c8c4b4", celana: "#5a5a62", celanaGelap: "#3c3c44", sepatu: "#3a2a1a" }, ukuran: U,
      lukisBadan(c, W, H, vDari, Wr) { const row = (y) => (1 - vDari(y)) * H, bump = (u, ctr, w) => { let d = Math.abs(u - ctr); d = Math.min(d, 1 - d); return Math.exp(-((d / w) ** 2)); }, pot = (u) => 0.42 - 0.11 * bump(u, 0, 0.07) - 0.06 * bump(u, 0.5, 0.07) - 0.18 * bump(u, 0.25, 0.06) - 0.18 * bump(u, 0.75, 0.06);
        c.fillStyle = Wr.kulit; c.fillRect(0, 0, W, H); c.fillStyle = Wr.baju; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 2) c.lineTo(x, row(pot(x / W))); c.lineTo(W, H); c.fill();
        for (const u of [0.25, 0.75]) { const x = u * W, y = row(0.17), gr = c.createRadialGradient(x, y, 10, x, y, 120); gr.addColorStop(0, "rgba(150,140,70,.75)"); gr.addColorStop(0.7, "rgba(160,150,90,.5)"); gr.addColorStop(1, "rgba(160,150,90,0)"); c.fillStyle = gr; c.fillRect(x - 130, y - 130, 260, 300);   // basah keringat
          c.strokeStyle = "#1a1210"; c.lineWidth = 3; for (let i = 0; i < 34; i++) { const a = x - 34 + hs(i) * 68, b = row(0.3) + hs(i + 50) * 50; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 6, b + 12, a + (hs(i + 90) - 0.5) * 26, b + 26); c.stroke(); } }   // bulu ketiak
        c.fillStyle = Wr.celana; c.fillRect(0, row(-0.03), W, H); },
      aksesori({ KP, R, mesh }) { const m = new T3.MeshStandardMaterial({ color: lin("#1a1612"), roughness: 0.85 }); const r = mesh(new T3.SphereGeometry(R + 0.008, 48, 20, 0, PI * 2, 0, 1.1), m, KP); r.rotation.x = -0.34;
        for (const sx of [1, -1]) { const d = new V(sx * 0.14, -0.2, 0.97).normalize().multiplyScalar(R + 0.006), k = mesh(new T3.SphereGeometry(1, 16, 10), m, KP, d.x, d.y, d.z); k.scale.set(0.062, 0.02, 0.02); k.rotation.set(0, sx * 0.25, sx * -0.25); } } };
  }
  Object.assign(P, { mobil, bus, genangan, cipratan, bau, helmKaca, noda });
})();
