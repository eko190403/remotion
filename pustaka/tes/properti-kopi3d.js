// ==========================================================================
// PROPERTI-KOPI3D.JS — properti "Kopi Jadi Motor" (pustaka bersama). Pasang setelah properti3d.js. Menambah ke window.Properti:
//   kedaiKopi({teks, sub}) -> meja kedai menghadap +Z, payung di kiri (x -0.55), spanduk, termos, toples.
//        userData { atas, setHari(teks), titik:{ penjual, gelas, kaleng, kalku, piramida } }  (titik lokal = dunia bila di asal)
//   motorMatic({warna, plat}) -> motor matic baru mengkilap, menghadap +X, cocok dengan GerakMotor.duduk (jok x -0.38 y .82, stang x .31 y 1.0 z ±.29, pijakan y .32)
//        userData { putarRoda(d), kilau(k 0..1) garis kilau menyapu bodi, titik:{jok, stangL, stangR} }
//   menaraGelas(scene, {maks}) -> tumpukan ratusan gelas kopi (InstancedMesh, murah).
//        .tinggi(h, asal V) tumpukan setinggi h meter · .runtuh(u, asal V, h, sasaran[V], skalaSasaran) runtuh lalu berputar ke titik sasaran · .sembunyi()
//   kalkulator() -> userData.setLayar(teks)  (muka layar menghadap +Y, ujung atas ke -Z)
//   titikPermukaan(obj, n, seed) -> n titik acak di permukaan mesh obj (dunia), untuk sasaran menaraGelas.runtuh
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const kilap = (h, ex) => new T3.MeshPhysicalMaterial(Object.assign({ color: lin(h), roughness: 0.28, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.userData = { x, w, h, c }; return t; };
  const teks = (c, s, x, y, px, warna, maks) => { c.font = "900 " + px + "px Arial Black, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const m = c.measureText(s).width, k = maks && m > maks ? maks / m : 1; c.save(); c.translate(x, y); c.scale(k, 1); c.fillStyle = warna; c.fillText(s, 0, 0); c.restore(); };
  const antara = (par, m, r, a, b) => { const A = new V(...a), B = new V(...b), o = mesh(new T3.CylinderGeometry(r, r, A.distanceTo(B), 12), m, par); o.position.copy(A).lerp(B, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize()); return o; };
  const pipa = (par, m, r, ...pts) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map((p) => new V(...p)), false, "catmullrom", 0.3), pts.length * 12, r, 10), m, par);
  // pelat dari kontur samping (x,y), tebal d (sumbu Z), tepi membulat
  function pelat(par, m, kontur, d, bev) {
    const s = new T3.Shape(), c = new T3.CatmullRomCurve3(kontur.map(([x, y]) => new V(x, y, 0)), true, "catmullrom", 0.4).getPoints(100);
    c.forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y))); const b = bev == null ? 0.02 : bev;
    const g = new T3.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -(d - 2 * b) / 2); g.computeVertexNormals();
    return mesh(g, m, par);
  }

  // ---------------- KEDAI KOPI ----------------
  function kedaiKopi(o) {
    o = o || {}; const g = new T3.Group(), meja = P.meja({ lebar: 1.3, dalam: 0.6, tinggi: 0.8, warna: "#7a4a28" }); g.add(meja); const AT = meja.userData.atas;
    const kayu = mat("#6a3e20", 0.7);
    // taplak krem-coklat
    const tp = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#f4e8d0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(120,70,30,.55)"; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 12, h); c.fillRect(0, i * 32, w, 12); } }); tp.wrapS = tp.wrapT = T3.RepeatWrapping; tp.repeat.set(2, 1);
    mesh(new T3.BoxGeometry(1.34, 0.006, 0.64), mat("#ffffff", 0.5, { map: tp }), g, 0, AT + 0.003, 0);
    // spanduk depan
    const sp = kanvas(1024, 300, (c, w, h) => { c.fillStyle = "#3a2214"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffd21a"; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24);
      teks(c, o.teks || "KOPI SUSU", w / 2, 112, 128, "#ffd21a", w - 80); teks(c, o.sub || "Rp25.000", w / 2, 228, 92, "#ffffff", w - 120); });
    mesh(new T3.PlaneGeometry(1.3, 0.38), mat("#ffffff", 0.7, { map: sp }), g, 0, AT - 0.22, 0.305).castShadow = false;
    // payung coklat-krem di kiri
    mesh(new T3.CylinderGeometry(0.02, 0.02, 2.35, 8), mat("#d8d4c8", 0.4, { metalness: 0.5 }), g, -0.62, 1.17, -0.32);
    const py = new T3.Mesh(new T3.ConeGeometry(1.1, 0.38, 16, 1, true), new T3.MeshStandardMaterial({ map: kanvas(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#7a4a28" : "#f4e4c4"; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } }), roughness: 0.7, side: T3.DoubleSide }));
    py.position.set(-0.5, 2.4, -0.2); py.castShadow = true; g.add(py);
    // papan hari (tergantung di tiang payung, menghadap +Z)
    const ph = kanvas(512, 256, () => {}); const papanHari = mesh(new T3.BoxGeometry(0.42, 0.21, 0.02), [kayu, kayu, kayu, kayu, mat("#ffffff", 0.6, { map: ph }), kayu], g, -0.62, 1.62, -0.29);
    const setHari = (s) => { if (ph.userData.s === s) return; ph.userData.s = s; const { x, w, h } = ph.userData; x.fillStyle = "#1e3a2a"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c8a060"; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16); teks(x, s, w / 2, h / 2 + 6, 110, "#ffffff", w - 60); ph.needsUpdate = true; };
    setHari("SENIN");
    // termos besar, toples kopi, tumpukan gelas kosong, papan menu
    mesh(new T3.CylinderGeometry(0.11, 0.11, 0.34, 24), mat("#c8281e", 0.35, { metalness: 0.2 }), g, -0.42, AT + 0.17, -0.12); mesh(new T3.CylinderGeometry(0.07, 0.09, 0.06, 20), mat("#f4f4f0", 0.4), g, -0.42, AT + 0.37, -0.12);
    mesh(new T3.CylinderGeometry(0.075, 0.075, 0.2, 24), new T3.MeshPhysicalMaterial({ color: lin("#ffffff"), roughness: 0.1, transparent: true, opacity: 0.35 }), g, -0.2, AT + 0.1, -0.18); mesh(new T3.CylinderGeometry(0.068, 0.068, 0.14, 20), mat("#3a1e10", 0.9), g, -0.2, AT + 0.07, -0.18); mesh(new T3.CylinderGeometry(0.08, 0.08, 0.03, 20), mat("#ffd21a", 0.5), g, -0.2, AT + 0.215, -0.18);
    for (let i = 0; i < 6; i++) mesh(new T3.CylinderGeometry(0.046, 0.035, 0.15, 18, 1, true), new T3.MeshPhysicalMaterial({ color: lin("#ffffff"), roughness: 0.15, transparent: true, opacity: 0.45, side: T3.DoubleSide }), g, -0.05, AT + 0.075 + i * 0.022, -0.2);
    const mn = kanvas(256, 320, (c, w, h) => { c.fillStyle = "#1c1c1a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a07a4a"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); teks(c, "MENU", w / 2, 50, 46, "#ffd21a"); ["KOPI SUSU", "KOPI AREN", "ES KOPI"].forEach((s, i) => teks(c, s, w / 2, 120 + i * 50, 30, "#ffffff", w - 40)); teks(c, "25RB", w / 2, 280, 44, "#ff7a5a"); });
    const papanMenu = new T3.Group(); papanMenu.position.set(-0.6, AT, 0.05); papanMenu.rotation.y = 0.35; g.add(papanMenu); const pm = mesh(new T3.BoxGeometry(0.2, 0.25, 0.015), [kayu, kayu, kayu, kayu, mat("#ffffff", 0.7, { map: mn }), kayu], papanMenu, 0, 0.13, 0); pm.rotation.x = -0.15;
    // bangku tinggi penjual di belakang
    mesh(new T3.CylinderGeometry(0.16, 0.16, 0.04, 20), kayu, g, 0.35, 0.62, -0.72); for (const a of [0, 2.1, 4.2]) antara(g, kayu, 0.018, [0.35 + Math.cos(a) * 0.08, 0.6, -0.72 + Math.sin(a) * 0.08], [0.35 + Math.cos(a) * 0.15, 0, -0.72 + Math.sin(a) * 0.15]);
    g.userData = { atas: AT, setHari, papanHari, titik: { penjual: new V(-0.1, 0, -0.6), gelas: new V(0.56, AT, 0.18), kaleng: new V(-0.38, AT, 0.1), kalku: new V(-0.12, AT, 0.08), piramida: new V(0.24, AT, -0.04) } };
    return g;
  }

  // ---------------- MOTOR MATIC (baru, mengkilap) ----------------
  function motorMatic(o) {
    o = o || {}; const g = new T3.Group(), B = new T3.Group(); g.add(B);
    const cat = kilap(o.warna || "#d8281e"), putih = kilap("#f4f4f0"), hitam = mat("#1c1c1e", 0.55), doff = mat("#2a2a2e", 0.7), krom = new T3.MeshStandardMaterial({ color: lin("#e8e8ec"), roughness: 0.15, metalness: 1 }), ban = mat("#151515", 0.92);
    const roda = (par, x) => { const w = new T3.Group(); w.position.set(x, 0.24, 0); par.add(w); mesh(new T3.TorusGeometry(0.19, 0.055, 16, 48), ban, w);
      const vl = mesh(new T3.CylinderGeometry(0.15, 0.15, 0.07, 32), krom, w); vl.rotation.x = PI / 2; const pusat = mesh(new T3.CylinderGeometry(0.05, 0.05, 0.1, 20), doff, w); pusat.rotation.x = PI / 2;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; for (const z of [-0.037, 0.037]) { const r = mesh(new T3.BoxGeometry(0.11, 0.028, 0.006), hitam, w, Math.cos(a) * 0.08, Math.sin(a) * 0.08, z); r.rotation.z = a; } }
      const cak = mesh(new T3.CylinderGeometry(0.09, 0.09, 0.006, 28), krom, w, 0, 0, 0.045); cak.rotation.x = PI / 2; return w; };
    const rb = roda(B, -0.6), rd = new T3.Group(); rd.position.set(0.66, 0, 0); B.add(rd); const rdw = roda(rd, 0);
    // rangka bawah & pijakan datar
    pelat(B, doff, [[0.34, 0.38], [0.3, 0.3], [-0.12, 0.27], [-0.22, 0.32], [-0.12, 0.36]], 0.3, 0.02);
    mesh(P.kotakBulat(0.46, 0.035, 0.3, 0.012, 4), mat("#242428", 0.8), B, 0.08, 0.34, 0);
    // tameng depan (leg shield) + sayap depan
    pelat(B, cat, [[0.5, 1.02], [0.38, 1.02], [0.33, 0.7], [0.3, 0.38], [0.4, 0.34], [0.46, 0.6], [0.54, 0.88]], 0.36, 0.05);
    pelat(B, putih, [[0.36, 0.96], [0.33, 0.68], [0.31, 0.42], [0.335, 0.42], [0.355, 0.7], [0.385, 0.96]], 0.38, 0.012);
    // bodi belakang (di bawah jok) + aksen putih
    pelat(B, cat, [[-0.1, 0.74], [-0.45, 0.76], [-0.82, 0.8], [-0.95, 0.74], [-0.88, 0.58], [-0.6, 0.5], [-0.3, 0.4], [-0.15, 0.38], [-0.08, 0.5]], 0.34, 0.07);
    pelat(B, putih, [[-0.3, 0.6], [-0.6, 0.66], [-0.85, 0.7], [-0.86, 0.66], [-0.6, 0.6], [-0.32, 0.54]], 0.36, 0.01);
    // mesin & CVT (sisi -Z), knalpot (sisi +Z)
    mesh(P.kotakBulat(0.42, 0.16, 0.12, 0.05, 6), doff, B, -0.4, 0.33, -0.12);
    antara(B, krom, 0.035, [-0.28, 0.3, 0.14], [-0.82, 0.38, 0.16]); mesh(P.kotakBulat(0.3, 0.1, 0.09, 0.04, 6), hitam, B, -0.66, 0.36, 0.16).rotation.z = -0.15;
    // spakbor
    const sb = mesh(new T3.TorusGeometry(0.26, 0.05, 8, 24, 1.6), cat, rd); sb.position.set(0, 0.24, 0); sb.rotation.z = 0.7; sb.scale.z = 1.3;
    const sbb = mesh(new T3.TorusGeometry(0.27, 0.04, 8, 20, 1.2), hitam, B); sbb.position.set(-0.6, 0.24, 0); sbb.rotation.z = 1.3;
    // garpu depan (miring), lampu & batok
    for (const z of [-0.07, 0.07]) antara(B, krom, 0.022, [0.47, 0.95, z], [0.66, 0.24, z]);
    pelat(B, cat, [[0.26, 1.08], [0.44, 1.12], [0.58, 1.04], [0.52, 0.94], [0.32, 0.96]], 0.4, 0.05);
    const lampu = mesh(new T3.SphereGeometry(0.075, 24, 14), new T3.MeshStandardMaterial({ color: lin("#fffbe8"), emissive: lin("#fff4c8"), emissiveIntensity: 0.6, roughness: 0.1 }), B, 0.61, 1.03, 0); lampu.scale.set(0.5, 0.6, 1.6);
    for (const z of [-0.17, 0.17]) { const s = mesh(new T3.SphereGeometry(0.03, 12, 8), mat("#ff9a1a", 0.3, { emissive: lin("#ff7a00"), emissiveIntensity: 0.3 }), B, 0.57, 1.02, z); s.scale.set(1.4, 0.7, 1); }
    // stang + handgrip + spion
    pipa(B, krom, 0.014, [0.3, 1.0, 0.3], [0.33, 1.06, 0.15], [0.35, 1.08, 0], [0.33, 1.06, -0.15], [0.3, 1.0, -0.3]);
    for (const z of [-1, 1]) { antara(B, hitam, 0.022, [0.31, 1.0, z * 0.24], [0.29, 0.99, z * 0.35]); antara(B, krom, 0.006, [0.33, 1.06, z * 0.17], [0.3, 1.3, z * 0.24]); const sp = mesh(new T3.SphereGeometry(0.06, 20, 12), hitam, B, 0.3, 1.33, z * 0.25); sp.scale.set(0.3, 0.6, 1.1); }
    // jok dua tingkat
    const jok = mesh(P.kotakBulat(0.72, 0.1, 0.3, 0.05, 14), mat("#141416", 0.45, { clearcoat: 0.4 }), B, -0.45, 0.8, 0); { const p = jok.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (p.getY(i) > 0) p.setY(i, p.getY(i) + (x < -0.05 ? 0.03 : 0)); } p.needsUpdate = true; jok.geometry.computeVertexNormals(); }
    // behel, lampu belakang, plat nomor
    pipa(B, krom, 0.012, [-0.62, 0.84, 0.17], [-0.9, 0.85, 0.15], [-0.96, 0.84, 0], [-0.9, 0.85, -0.15], [-0.62, 0.84, -0.17]);
    mesh(P.kotakBulat(0.05, 0.06, 0.2, 0.02, 6), mat("#b8100c", 0.15, { emissive: lin("#8a0000"), emissiveIntensity: 0.4 }), B, -0.95, 0.73, 0);
    const pt = kanvas(400, 140, (c, w, h) => { c.fillStyle = "#111114"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e8e8e8"; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); teks(c, o.plat || "J 0N1", w / 2, h / 2 + 4, 76, "#f4f4f4", w - 60); });
    mesh(new T3.BoxGeometry(0.015, 0.09, 0.24), [hitam, hitam, hitam, hitam, hitam, hitam].map((m, i) => (i === 1 ? mat("#ffffff", 0.6, { map: pt }) : m)), B, -0.97, 0.56, 0);
    // logo/stiker samping
    const st = kanvas(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); teks(c, "MATIC 125", w / 2, h / 2 + 2, 40, "#ffffff", w - 10); });
    for (const z of [-1, 1]) { const s = mesh(new T3.PlaneGeometry(0.3, 0.075), new T3.MeshStandardMaterial({ map: st, transparent: true, roughness: 0.4 }), B, -0.6, 0.66, z * 0.175); s.rotation.y = z > 0 ? 0 : PI; s.castShadow = false; }
    // standar samping
    antara(g, hitam, 0.012, [-0.15, 0.27, 0.13], [-0.25, 0.01, 0.28]);
    // garis kilau (bidang tipis, menyapu dari depan ke belakang)
    const kil = new T3.Mesh(new T3.PlaneGeometry(0.09, 1.2), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide, toneMapped: false })); kil.rotation.z = 0.5; kil.renderOrder = 5; B.add(kil);
    g.userData = {
      putarRoda(d) { rb.rotation.z = -d / 0.245; rdw.rotation.z = -d / 0.245; },
      kilau(k) { kil.visible = k > 0 && k < 1; kil.material.opacity = 0.75 * Math.sin(PI * Math.min(1, Math.max(0, k))); kil.position.set(0.6 - 1.6 * k, 0.72, 0.2); },
      titik: { jok: new V(-0.38, 0.82, 0), stangL: new V(0.31, 1.0, 0.29), stangR: new V(0.31, 1.0, -0.29) }
    };
    g.userData.kilau(0);
    return g;
  }

  // ---------------- MENARA GELAS (instanced) ----------------
  function menaraGelas(scene, o) {
    o = o || {}; const N = o.maks || 4200, H = 0.15, G = new T3.Group(); scene.add(G);
    const gBadan = new T3.CylinderGeometry(0.045, 0.034, H, 12); gBadan.translate(0, H / 2, 0);
    const gTutup = new T3.CylinderGeometry(0.048, 0.048, 0.012, 12); gTutup.translate(0, H + 0.006, 0);
    const gLabel = new T3.CylinderGeometry(0.0462, 0.04, 0.035, 12, 1, true); gLabel.translate(0, H * 0.5, 0);
    const mk = (geo, m) => { const im = new T3.InstancedMesh(geo, m, N); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; G.add(im); return im; };
    const A = mk(gBadan, mat("#9a6440", 0.35)), Bm = mk(gTutup, mat("#f8f8f4", 0.3)), C = mk(gLabel, mat("#2a1a10", 0.5));
    const dum = new T3.Object3D(), slot = [];
    // slot untuk tinggi h: lapisan cincin, jari-jari mengecil ke atas (tumpukan meruncing)
    function susun(h) {
      slot.length = 0; const n = Math.max(1, Math.ceil(h / H)), rB = Math.min(0.8, 0.14 + h * 0.055);
      for (let L = 0; L < n && slot.length < N; L++) {
        const r = Math.max(0.0, rB * (1 - 0.55 * L / n)), m = Math.max(1, Math.round((2 * PI * r) / 0.098)), off = (L % 2) * 0.5;
        for (let j = 0; j < m && slot.length < N; j++) { const a = ((j + off) / m) * 2 * PI; slot.push([Math.cos(a) * r, L * H, Math.sin(a) * r, a]); }
        if (r > 0.3) { const r2 = r - 0.12, m2 = Math.max(1, Math.round((2 * PI * r2) / 0.098)); for (let j = 0; j < m2 && slot.length < N; j++) { const a = ((j + 0.25) / m2) * 2 * PI; slot.push([Math.cos(a) * r2, L * H, Math.sin(a) * r2, a]); } }
      }
      return slot;
    }
    const tulis = (i, x, y, z, ry, rx, rz, s) => { dum.position.set(x, y, z); dum.rotation.set(rx || 0, ry || 0, rz || 0); dum.scale.setScalar(s == null ? 1 : s); dum.updateMatrix(); A.setMatrixAt(i, dum.matrix); Bm.setMatrixAt(i, dum.matrix); C.setMatrixAt(i, dum.matrix); };
    const selesai = (n) => { for (const im of [A, Bm, C]) { im.count = n; im.instanceMatrix.needsUpdate = true; } G.visible = n > 0; };
    const hs = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    return {
      grup: G,
      tinggi(h, asal) { const S = susun(h); S.forEach(([x, y, z, a], i) => tulis(i, asal.x + x, asal.y + y, asal.z + z, -a + PI / 2)); selesai(S.length); return S.length; },
      // u detik sejak runtuh; 0..0.45 terlempar & jatuh, 0.3..1.0 berputar menuju sasaran (sisanya mengecil hilang)
      runtuh(u, asal, h, sasaran, sk) {
        const S = susun(h), M = sasaran.length, langkah = Math.max(1, Math.floor(S.length / M)); let n = 0;
        S.forEach(([x, y, z, a], i) => {
          const keluar = new V(x, 0, z).normalize(), v = 1.2 + 2.2 * hs(i), tj = Math.min(u, 0.6), p = new V(asal.x + x + keluar.x * v * tj, asal.y + y + (1.5 * hs(i + 3)) * tj - 9.8 * 0.5 * tj * tj * (0.4 + y / h), asal.z + z + keluar.z * v * tj);
          const ti = i % langkah === 0 ? Math.floor(i / langkah) : -1, sasar = ti >= 0 && ti < M;
          if (sasar) {
            const w = Math.min(1, Math.max(0, (u - 0.3 - 0.25 * hs(i + 7)) / 0.5)), e = w * w * (3 - 2 * w), tgt = sasaran[ti], putar = (1 - e) * 2.5, d = p.clone().sub(tgt);
            const q = new V(Math.cos(putar) * d.x - Math.sin(putar) * d.z, d.y, Math.sin(putar) * d.x + Math.cos(putar) * d.z).multiplyScalar(1 - e).add(tgt);
            q.y = Math.max(q.y, 0.02); tulis(n++, q.x, q.y, q.z, a + u * 6 * (1 - e), (1 - e) * u * 5, 0, 1 + ((sk || 0.6) - 1) * e);
          } else { const s = Math.max(0, 1 - u / 0.7); if (s > 0.01) tulis(n++, p.x, Math.max(p.y, 0.02), p.z, a, u * 4 * hs(i), u * 3, s); }
        });
        selesai(n); return n;
      },
      sembunyi() { selesai(0); }
    };
  }

  // ---------------- KALKULATOR ----------------
  function kalkulator() {
    const g = new T3.Group(); mesh(P.kotakBulat(0.11, 0.018, 0.16, 0.008, 4), mat("#2a2c34", 0.5), g, 0, 0.009, 0);
    const tx = kanvas(512, 160, () => {}), ly = mesh(new T3.PlaneGeometry(0.09, 0.03), new T3.MeshBasicMaterial({ map: tx, toneMapped: false }), g, 0, 0.0185, -0.05); ly.rotation.x = -PI / 2; ly.castShadow = false;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) mesh(P.kotakBulat(0.018, 0.006, 0.016, 0.003, 2), mat(c === 3 ? "#e86a1a" : "#d8d8d4", 0.5), g, -0.033 + c * 0.022, 0.02, -0.012 + r * 0.022);
    const setLayar = (s) => { if (tx.userData.s === s) return; tx.userData.s = s; const { x, w, h } = tx.userData; x.fillStyle = "#b8c8a0"; x.fillRect(0, 0, w, h); x.font = "700 104px Consolas, monospace"; x.textAlign = "right"; x.textBaseline = "middle"; x.fillStyle = "#1a2214"; x.fillText(s, w - 22, h / 2 + 6); tx.needsUpdate = true; };
    setLayar("0"); g.userData = { setLayar }; return g;
  }

  // ---------------- titik di permukaan benda ----------------
  function titikPermukaan(obj, n, seed) {
    obj.updateMatrixWorld(true); const tri = []; let total = 0; const a = new V(), b = new V(), c = new V();
    obj.traverse((m) => { if (!m.isMesh || !m.geometry || !m.visible || (m.material && m.material.transparent)) return; const p = m.geometry.attributes.position, ix = m.geometry.index; const cnt = ix ? ix.count : p.count;
      for (let i = 0; i < cnt; i += 3) { const i0 = ix ? ix.getX(i) : i, i1 = ix ? ix.getX(i + 1) : i + 1, i2 = ix ? ix.getX(i + 2) : i + 2; a.fromBufferAttribute(p, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(p, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(p, i2).applyMatrix4(m.matrixWorld);
        const ar = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2; if (ar <= 0) continue; total += ar; tri.push([total, a.clone(), b.clone(), c.clone()]); } });
    let sd = seed || 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, out = [];
    for (let k = 0; k < n; k++) { const r = rnd() * total; let lo = 0, hi = tri.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (tri[mid][0] < r) lo = mid + 1; else hi = mid; } const [, A, Bv, Cv] = tri[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } out.push(A.clone().add(Bv.clone().sub(A).multiplyScalar(u)).add(Cv.clone().sub(A).multiplyScalar(v))); }
    return out;
  }

  Object.assign(P, { kedaiKopi, motorMatic, menaraGelas, kalkulator, titikPermukaan });
})();
