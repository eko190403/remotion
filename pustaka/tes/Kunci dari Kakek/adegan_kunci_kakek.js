// ==========================================================================
// ADEGAN-KUNCI-KAKEK.JS — "KUNCI DARI KAKEK" (55,0 dtk, 9:16, sinkron vo-kunci.m4a; shot = PRA-PRODUKSI.md). Pasang SETELAH kerangka-adegan.js.
// Zona dunia:  A (x=0) puncak mercusuar + laut + kapal   B (x=40) kamar penjaga   C (x=80) tangga gelap
// Semua deterministik dari t (aman untuk seek/render). Pemeriksa kamera: KunciDariKakek.cek(t)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, G = Gerak, GX = GerakX, GL = GerakLucu, P = Properti;
  const K = Kerangka.buat({ sinematik: { bloom: 0.45 } });
  const { v3, ss, cl, lerp, scene, S, W } = K;
  const kr = EfekCerita.keringat(scene);
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pulsa = (s, c) => Math.max(0, 1 - Math.abs(s - c) / 0.1);


  // ---------------- TOKOH (aset lama + nenek_joni) ----------------
  const joni = K.tk("joni"), darto = K.tk("pak_darto"), kakek = K.tk("pak_wiryo"), nenek = K.tk("nenek_joni");
  kakek.root.traverse((o) => { if (o.isMesh && !Array.isArray(o.material)) o.material = o.material.clone(); });   // materi sendiri agar bisa memudar
  { const bl = new T3.Mesh(new T3.SphereGeometry(0.16, 20, 14), M(Rig3D.TOKOH.nenek_joni.warna.baju, 0.85)); bl.position.set(0, 0.03, 0.1); bl.scale.set(1, 0.95, 0.9); bl.castShadow = true; nenek.J.perut.add(bl); }   // perut hamil
  const E0 = Rig3D.EKSPRESI.kalem, EX = { tekad: Object.assign({}, E0, { alis: 0.3, kelopak: 0.3, lebar: 0.5, senyum: -0.2 }), haru: Object.assign({}, Rig3D.EKSPRESI.sedih, { alis: -0.3, kelopak: 0.35, senyum: -0.05, pupil: 1.1 }), takut: Object.assign({}, Rig3D.EKSPRESI.sedih, { alis: -0.45, kelopak: 0.05, pupil: 0.8 }) };
  const muka = (k, eks, t, bic) => { k.setEkspresiLangsung(eks, t); k.st.bicara = bic && bic.some(([a, b]) => t >= a && t < b) ? 1 : 0; };
  const di = (k, x, z, arah, t, o) => { k.root.visible = true; return G.diam(k, t, Object.assign({ asal: [x, z], arah: arah || 0 }, o || {})); };
  const kutub = (k, s) => K.RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15);
  // ---------------- ZONA A: mercusuar, laut, karang ----------------
  const LAUT_Y = -32;
  const menara = new T3.Group(); scene.add(menara);
  const belang = kv(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#e8e4dc" : "#b8281e"; c.fillRect(0, (i * h) / 8, w, h / 8 + 1); } });
  mk(new T3.CylinderGeometry(2.4, 3.6, 36, 28), M("#ffffff", 0.8, { map: belang }), menara, 0, -18.2, 0);
  mk(new T3.CylinderGeometry(4.4, 4.4, 0.3, 36), M("#2a2c32", 0.7), menara, 0, -0.15, 0);
  mk(new T3.CylinderGeometry(4.4, 2.6, 0.8, 36), M("#2a2c32", 0.7), menara, 0, -0.7, 0);
  { const r1 = mk(new T3.TorusGeometry(4.3, 0.05, 6, 48), M("#1c1c22", 0.5), menara, 0, 1.1, 0); r1.rotation.x = PI / 2; const r2 = mk(new T3.TorusGeometry(4.3, 0.035, 6, 48), M("#1c1c22", 0.5), menara, 0, 0.55, 0); r2.rotation.x = PI / 2;
    for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; mk(new T3.CylinderGeometry(0.03, 0.03, 1.1, 5), M("#1c1c22", 0.5), menara, Math.sin(a) * 4.3, 0.55, Math.cos(a) * 4.3); } }
  mk(new T3.CylinderGeometry(1.6, 1.6, 0.9, 28), M("#2a2c32", 0.6), menara, 0, 0.45, 0);   // alas ruang lampu
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; mk(new T3.CylinderGeometry(0.05, 0.05, 2.6, 6), M("#c8a23a", 0.4, { metalness: 0.7 }), menara, Math.sin(a) * 1.6, 2.2, Math.cos(a) * 1.6); }
  mk(new T3.CylinderGeometry(1.6, 1.6, 2.4, 28, 1, true), new T3.MeshPhysicalMaterial({ color: lin("#bcd8e8"), roughness: 0.05, transparent: true, opacity: 0.12, side: T3.DoubleSide, depthWrite: false }), menara, 0, 2.2, 0).castShadow = false;
  mk(new T3.ConeGeometry(2.0, 1.1, 28), M("#b8281e", 0.6), menara, 0, 3.95, 0); mk(new T3.SphereGeometry(0.16, 12, 8), M("#c8a23a", 0.3, { metalness: 0.8 }), menara, 0, 4.65, 0);
  const lensa = new T3.Group(); lensa.position.set(0, 1.9, 0); menara.add(lensa);
  const kacaLensa = new T3.MeshPhysicalMaterial({ color: lin("#d8f0ff"), roughness: 0.08, transparent: true, opacity: 0.5, emissive: lin("#ffe8b0"), emissiveIntensity: 0 });
  mk(new T3.CylinderGeometry(0.7, 0.7, 1.5, 28, 1, true), kacaLensa, lensa).material.side = T3.DoubleSide;
  for (let i = 0; i < 6; i++) { const r = mk(new T3.TorusGeometry(0.7, 0.03, 6, 28), M("#c8a23a", 0.3, { metalness: 0.8 }), lensa, 0, -0.65 + i * 0.26, 0); r.rotation.x = PI / 2; }
  const bohlam = mk(new T3.SphereGeometry(0.17, 16, 12), new T3.MeshStandardMaterial({ color: lin("#fff4d0"), emissive: lin("#ffd890"), emissiveIntensity: 0.0 }), lensa);
  mk(new T3.BoxGeometry(0.62, 0.55, 0.62), M("#6a4a2a", 0.85), menara, -1.5, 0.275, 3.05);   // peti kecil (alas buku ending)
  const cahayaLensa = new T3.PointLight(0xffe0a0, 0, 20, 2); cahayaLensa.position.set(0, 2.1, 0.8); scene.add(cahayaLensa);
  // pulau + karang
  mk(new T3.CylinderGeometry(9, 15, 5, 24), M("#4a4a52", 0.95, { flatShading: true }), scene, 0, LAUT_Y + 0.8, 0);
  const batuMat = [M("#55555e", 0.95, { flatShading: true }), M("#6a6a72", 0.95, { flatShading: true })];
  for (let i = 0; i < 20; i++) { const a = hsh(i) * PI * 2, r = 7 + hsh(i + 9) * 7, b = mk(new T3.IcosahedronGeometry(1 + hsh(i + 3) * 1.6, 1), batuMat[i % 2], scene, Math.sin(a) * r, LAUT_Y + 0.6, Math.cos(a) * r); b.scale.y = 0.7; b.rotation.y = i; }
  for (let i = 0; i < 14; i++) { const b = mk(new T3.IcosahedronGeometry(1.4 + hsh(i + 40) * 2.2, 1), batuMat[i % 2], scene, -1 + hsh(i + 50) * 17, LAUT_Y + 0.2, 28.3 + hsh(i + 60) * 3); b.scale.y = 0.8; b.rotation.y = i * 2; }   // karang tempat kapal hampir menabrak
  // laut bergelombang
  const laut = new T3.Mesh(new T3.PlaneGeometry(600, 600, 90, 90), new T3.MeshStandardMaterial({ color: lin("#0e2a44"), roughness: 0.28, metalness: 0.15 })); laut.rotation.x = -PI / 2; laut.position.y = LAUT_Y; laut.receiveShadow = true; scene.add(laut);
  const lp = laut.geometry.attributes.position, lox = Float32Array.from({ length: lp.count }, (_, i) => lp.getX(i)), loy = Float32Array.from({ length: lp.count }, (_, i) => lp.getY(i));
  const gel = (x, y, t) => 0.7 * Math.sin(x * 0.09 + t * 1.3) + 0.5 * Math.sin(y * 0.12 + t * 1.7) + 0.3 * Math.sin((x + y) * 0.2 + t * 2.2);
  const ombak = (t) => { for (let i = 0; i < lp.count; i++) lp.setZ(i, gel(lox[i], loy[i], t)); lp.needsUpdate = true; laut.geometry.computeVertexNormals(); };

  // ---------------- KAPAL KM HARAPAN ----------------
  const kapal = new T3.Group(); kapal.rotation.order = "YXZ"; scene.add(kapal);
  { const sp = new T3.Shape(); [[-2.6, 8], [2.6, 8], [2.6, -3], [1.5, -7], [0, -9.5], [-1.5, -7], [-2.6, -3]].forEach(([x, y], i) => (i ? sp.lineTo(x, y) : sp.moveTo(x, y)));
    const h = mk(new T3.ExtrudeGeometry(sp, { depth: 2.2, bevelEnabled: false }), M("#8e2a22", 0.6), kapal, 0, -0.8, 0); h.rotation.x = -PI / 2;
    mk(new T3.BoxGeometry(4.6, 0.06, 0.1), M("#e8e4dc"), kapal, 0, 1.42, -7.9);
    mk(new T3.BoxGeometry(3.4, 2.2, 5), M("#ece8e0", 0.7), kapal, 0, 2.5, -3); mk(new T3.BoxGeometry(2.8, 1.3, 2.6), M("#ece8e0", 0.7), kapal, 0, 4.25, -2.4);
    mk(new T3.CylinderGeometry(0.55, 0.7, 2.2, 14), M("#e0a020", 0.6), kapal, 0, 5.2, -4.8); mk(new T3.CylinderGeometry(0.05, 0.05, 4, 6), M("#4a4a52"), kapal, 0, 6.2, 0.4);
    const lamp = (hx, x, y, z, r) => mk(new T3.SphereGeometry(r, 10, 8), new T3.MeshBasicMaterial({ color: new T3.Color(hx).multiplyScalar(2.4) }), kapal, x, y, z);
    lamp("#fff4d8", 0, 8.2, 0.4, 0.14); lamp("#ff3a2a", 1.4, 2.0, 4.4, 0.09); lamp("#3aff6a", -1.4, 2.0, 4.4, 0.09);
    for (let i = 0; i < 6; i++) mk(new T3.BoxGeometry(0.01, 0.4, 0.55), new T3.MeshBasicMaterial({ color: new T3.Color("#ffd890").multiplyScalar(1.6) }), kapal, i < 3 ? 1.71 : -1.71, 2.7, -4.4 + (i % 3) * 1.6);
    const nama = M("#ffffff", 0.6, { map: kv(1024, 160, (c, w, h) => { c.fillStyle = "#14161c"; c.fillRect(0, 0, w, h); c.fillStyle = "#f4f0e4"; c.font = "900 100px 'Arial Black',Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("KM HARAPAN – 1994", w / 2, h / 2 + 6, w - 40); }) });
    for (const sx of [1, -1]) { const pl = mk(new T3.PlaneGeometry(7, 1.1), nama, kapal, sx * 2.64, 0.5, -0.5); pl.rotation.y = sx * PI / 2; pl.castShadow = false; } }
  const T_BELOK = 40.3, T_DETAK = 44.3;   // kapal mulai berbelok · jam saku mulai berdetak
  const bagi = { th0: PI + 0.1 }, headK = (t) => bagi.th0 - 1.9 * ss((t - T_BELOK) / 4.2) + 0.035 * Math.sin(t * 0.6), lajuK = (t) => 2.6 - 1.5 * ss((t - T_BELOK) / 4.8);
  const mentah = (t) => { let x = 0, z = 0; const n = Math.max(1, Math.ceil(t / 0.1)), dt = t / n; for (let i = 0; i < n; i++) { const tt = i * dt, th = headK(tt), v = lajuK(tt); x += Math.sin(th) * v * dt; z += Math.cos(th) * v * dt; } return [x, z]; };
  const mBelok = mentah(T_BELOK), OFS = [4 - mBelok[0], 46 - mBelok[1]];
  const posK = (t) => { const m = mentah(t); return v3(m[0] + OFS[0], 0, m[1] + OFS[1]); };
  function aturKapal(t) { const p = posK(t); kapal.position.set(p.x, LAUT_Y + gel(p.x, -p.z, t) + 0.1, p.z); kapal.rotation.set(0.04 * Math.sin(t * 1.1), headK(t), 0.07 * Math.sin(t * 0.9 + 1)); kapal.updateMatrixWorld(true); return p; }
  const kapalDi = (x, y, z) => kapal.localToWorld(v3(x, y, z));
  { const P0 = M("#e8e4dc", 0.6), OR = M("#ff6a1a", 0.6), PT = M("#f4f0e8", 0.6), TL = M("#c8a870", 0.9);   // pagar dek, pelampung, sekoci, tali, jendela
    for (const sx of [1, -1]) { mk(new T3.BoxGeometry(0.05, 0.05, 10.8), P0, kapal, sx * 2.5, 2.05, -2.6); mk(new T3.BoxGeometry(0.04, 0.04, 10.8), P0, kapal, sx * 2.5, 1.75, -2.6);
      for (let z = -7.8; z <= 2.8; z += 0.9) mk(new T3.CylinderGeometry(0.025, 0.025, 0.65, 5), P0, kapal, sx * 2.5, 1.72, z);
      for (const z of [-1.4, -4.6]) { const b = new T3.Group(); b.position.set(sx * 1.74, 2.55, z); b.rotation.y = PI / 2; kapal.add(b); for (let i = 0; i < 4; i++) { const q = mk(new T3.TorusGeometry(0.3, 0.08, 8, 12, PI / 2), i % 2 ? PT : OR, b); q.rotation.z = (i * PI) / 2; } }
      for (let i = 0; i < 3; i++) mk(new T3.BoxGeometry(0.01, 0.32, 0.42), new T3.MeshBasicMaterial({ color: new T3.Color("#ffd890").multiplyScalar(1.6) }), kapal, sx * 1.41, 4.3, -3.3 + i * 0.85);
      const sk = mk(new T3.CylinderGeometry(0.32, 0.32, 2.2, 10), OR, kapal, sx * 1.05, 5.25, -2.4); sk.rotation.x = PI / 2; }
    const tl = mk(new T3.TorusGeometry(0.28, 0.07, 6, 16), TL, kapal, 0.7, 1.48, 6.2); tl.rotation.x = PI / 2; mk(new T3.TorusGeometry(0.18, 0.07, 6, 14), TL, kapal, 0.7, 1.6, 6.2).rotation.x = PI / 2;
    mk(new T3.BoxGeometry(0.9, 0.5, 0.6), M("#3a3a42", 0.6), kapal, -0.6, 1.65, 6.6); mk(new T3.CylinderGeometry(0.05, 0.05, 3.5, 6), M("#4a4a52"), kapal, 0, 3.1, 7.6); }
  aturKapal(0);

  // ---------------- cahaya sorot (mercusuar & senter HP) ----------------
  const geoSorot = new T3.CylinderGeometry(1, 0.08, 1, 24, 1, true); geoSorot.rotateX(PI / 2); geoSorot.translate(0, 0, 0.5);
  const matSorot = (c, o) => new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, fog: false });
  const sorot = new T3.Group(); sorot.position.set(0, 1.9, 0); scene.add(sorot);
  const sl1 = new T3.Mesh(geoSorot, matSorot(new T3.Color(1.5, 1.4, 1.0), 0)), sl2 = new T3.Mesh(geoSorot, matSorot(new T3.Color(2.2, 2.1, 1.7), 0)); sl1.userData.tanpaTinta = sl2.userData.tanpaTinta = true; sorot.add(sl1, sl2);
  const sorotHP = new T3.Mesh(geoSorot, matSorot(new T3.Color(1.4, 1.4, 1.5), 0.3)); sorotHP.userData.tanpaTinta = true; scene.add(sorotHP);
  const pecahan = new T3.Group(); scene.add(pecahan); const keping = [];
  for (let i = 0; i < 18; i++) { const m = mk(new T3.BoxGeometry(0.09, 0.14, 0.015), new T3.MeshStandardMaterial({ color: lin("#cfe8f4"), roughness: 0.05, transparent: true, opacity: 0.75 }), pecahan); keping.push([m, hsh(i) * PI * 2, 1.5 + hsh(i + 5) * 3.5, 2 + hsh(i + 9) * 3.5, hsh(i + 2) * 8]); }

  // ---------------- hujan & petir ----------------
  const NR = 700, rg = new T3.BufferGeometry(), rp = new Float32Array(NR * 6); rg.setAttribute("position", new T3.BufferAttribute(rp, 3));
  const hujan = new T3.LineSegments(rg, new T3.LineBasicMaterial({ color: 0xaec4e0, transparent: true, opacity: 0.4, fog: false })); hujan.frustumCulled = false; hujan.userData.tanpaTinta = true; scene.add(hujan);
  const jatuhHujan = (t, c) => { for (let i = 0; i < NR; i++) { const x = c.x + (hsh(i * 3.1) - 0.5) * 22, z = c.z + (hsh(i * 5.7) - 0.5) * 22, y = c.y + 9 - ((t * 1.6 + hsh(i * 9.3)) % 1) * 12; rp.set([x, y, z, x + 0.1, y + 0.65, z + 0.05], i * 6); } rg.attributes.position.needsUpdate = true; };
  const PETIR = [[0.9, 1], [1.8, 0.5], [14.8, 0.8], [26.2, 1], [37.7, 0.7], [41.2, 0.6], [56.0, 1], [56.15, 0.8]];
  const kilat = (t) => { let v = 0; for (const [a, k] of PETIR) { const d = t - a; if (d < 0 || d > 0.5) continue; v = Math.max(v, k * (d < 0.06 ? 1 : Math.exp(-(d - 0.06) * 9)) * (0.75 + 0.25 * Math.sin(d * 60))); } return v; };

  // ---------------- ZONA B: kamar penjaga ----------------
  { const dn = M("#3a2c24", 0.95), g = new T3.Group(); scene.add(g);
    mk(new T3.BoxGeometry(7, 0.1, 7), M("#5a4430", 0.9), g, 40, -0.05, 0); mk(new T3.BoxGeometry(7, 0.1, 7), dn, g, 40, 3.05, 0);
    mk(new T3.BoxGeometry(7, 3, 0.15), dn, g, 40, 1.5, 3.5); mk(new T3.BoxGeometry(7, 3, 0.15), dn, g, 40, 1.5, -3.5); mk(new T3.BoxGeometry(0.15, 3, 7), dn, g, 36.5, 1.5, 0); mk(new T3.BoxGeometry(0.15, 3, 7), dn, g, 43.5, 1.5, 0);
    mk(new T3.BoxGeometry(1.6, 0.04, 0.5), M("#6a4a2a"), g, 38.4, 1.4, -3.3); mk(new T3.BoxGeometry(1.2, 1.9, 0.5), M("#4a3626"), g, 42.6, 0.95, -3.2); }
  const pcB = new T3.PointLight(0xffb060, 1.4, 7, 2); pcB.position.set(40, 2.3, 0.2); scene.add(pcB);
  const apiLampu = new T3.PointLight(0xffa040, 0.9, 3.5, 2); scene.add(apiLampu);
  { const g = new T3.Group(); scene.add(g); const kayu = M("#5a3a22", 0.85), war = ["#8a2a22", "#2a4a6a", "#4a6a3a", "#b8902a", "#5a3a5a", "#2a2a32"];
    mk(new T3.BoxGeometry(1.6, 2.0, 0.35), kayu, g, 41.6, 1.0, -3.25); for (let r = 0; r < 4; r++) { mk(new T3.BoxGeometry(1.5, 0.04, 0.32), kayu, g, 41.6, 0.15 + r * 0.5, -3.22);
      let x = 40.9; for (let i = 0; x < 42.25; i++) { const w = 0.06 + hsh(r * 9 + i) * 0.06, h = 0.28 + hsh(r * 7 + i + 3) * 0.14; mk(new T3.BoxGeometry(w, h, 0.22), M(war[(r * 3 + i) % 6], 0.8), g, x + w / 2, 0.17 + r * 0.5 + h / 2, -3.2); x += w + 0.01; } }
    mk(new T3.BoxGeometry(1.1, 0.9, 0.06), M("#3a2a1a", 0.8), g, 39.0, 1.75, -3.42); mk(new T3.PlaneGeometry(0.96, 0.76), new T3.MeshBasicMaterial({ color: new T3.Color("#16284a") }), g, 39.0, 1.75, -3.38);
    mk(new T3.BoxGeometry(0.03, 0.8, 0.02), M("#3a2a1a"), g, 39.0, 1.75, -3.37); mk(new T3.BoxGeometry(1.0, 0.03, 0.02), M("#3a2a1a"), g, 39.0, 1.75, -3.37);
    mk(new T3.BoxGeometry(0.42, 0.55, 0.03), M("#6a4a2a"), g, 37.6, 1.7, -3.42); mk(new T3.PlaneGeometry(0.34, 0.47), M("#ffffff", 0.9, { map: kv(128, 170, (c, w, h) => { c.fillStyle = "#cdbf9a"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8281e"; c.fillRect(54, 30, 20, 110); c.fillStyle = "#e8e4dc"; for (let i = 0; i < 4; i++) c.fillRect(54, 40 + i * 26, 20, 11); c.fillStyle = "#3a4a6a"; c.fillRect(0, 140, w, 30); }) }), g, 37.6, 1.7, -3.4);
    mk(new T3.BoxGeometry(0.03, 2.2, 0.03), M("#6a5a4a"), g, 43.3, 1.1, -1.0); }
  const lampuMinyak = new T3.Group(); scene.add(lampuMinyak);
  { mk(new T3.CylinderGeometry(0.06, 0.07, 0.06, 14), M("#b8902a", 0.35, { metalness: 0.8 }), lampuMinyak, 0, 0.03, 0); mk(new T3.SphereGeometry(0.065, 14, 10), new T3.MeshPhysicalMaterial({ color: lin("#fff0d0"), roughness: 0.1, transparent: true, opacity: 0.35 }), lampuMinyak, 0, 0.13, 0).castShadow = false;
    mk(new T3.SphereGeometry(0.02, 8, 6), new T3.MeshBasicMaterial({ color: new T3.Color("#ffb040").multiplyScalar(3) }), lampuMinyak, 0, 0.12, 0).castShadow = false; mk(new T3.CylinderGeometry(0.03, 0.04, 0.08, 10), new T3.MeshPhysicalMaterial({ color: lin("#fff0d0"), transparent: true, opacity: 0.3 }), lampuMinyak, 0, 0.22, 0).castShadow = false; }
  const meja = P.meja({ lebar: 1.4, dalam: 0.62, tinggi: 0.78 }); meja.position.set(40, 0, 0.5); scene.add(meja); const AT = meja.userData.atas;
  const peti = new T3.Group(); peti.position.set(40, AT, 0.52); scene.add(peti);   // kotak kayu warisan
  mk(new T3.BoxGeometry(0.34, 0.13, 0.22), M("#7a5430", 0.85), peti, 0, 0.065, 0); mk(new T3.BoxGeometry(0.3, 0.01, 0.18), M("#2a1c12", 0.95), peti, 0, 0.128, 0);
  const engsel = new T3.Group(); engsel.position.set(0, 0.13, 0.11); peti.add(engsel); mk(new T3.BoxGeometry(0.34, 0.025, 0.22), M("#8a6038", 0.85), engsel, 0, 0.012, -0.11); mk(new T3.BoxGeometry(0.04, 0.03, 0.01), M("#b8902a", 0.3, { metalness: 0.8 }), engsel, 0, -0.005, -0.225);
  peti.userData.buka = (a) => { engsel.rotation.x = a; };
  { const kunci = new T3.Group(); kunci.position.set(0.08, 0.137, 0.02); kunci.rotation.y = 0.5; peti.add(kunci); const rs = M("#7a3a1e", 0.8, { metalness: 0.4 });
    mk(new T3.CylinderGeometry(0.004, 0.004, 0.09, 8), rs, kunci).rotation.z = PI / 2; mk(new T3.TorusGeometry(0.014, 0.004, 6, 14), rs, kunci, -0.05, 0, 0); mk(new T3.BoxGeometry(0.012, 0.016, 0.004), rs, kunci, 0.038, 0, -0.01);
    const kertas = mk(new T3.PlaneGeometry(0.1, 0.14), M("#ffffff", 0.9, { map: kv(256, 360, (c, w, h) => { c.fillStyle = "#efe2c0"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2a1a"; c.font = "bold 34px 'Segoe Print','Comic Sans MS',cursive"; c.textAlign = "center"; ["MERCUSUAR.", "3 DESEMBER."].forEach((l, i) => c.fillText(l, w / 2, 120 + i * 74)); }) }), peti, -0.07, 0.133, -0.01); kertas.rotation.set(-PI / 2, 0, 0.2); }
  function jamSaku() {
    const g = new T3.Group(), cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d"), tx = new T3.CanvasTexture(cv); tx.encoding = T3.sRGBEncoding; const kn = M("#b8902a", 0.3, { metalness: 0.8 });
    mk(new T3.CylinderGeometry(0.03, 0.03, 0.012, 32), kn, g).rotation.x = PI / 2; mk(new T3.CircleGeometry(0.0275, 32), new T3.MeshBasicMaterial({ map: tx }), g, 0, 0, 0.0066).castShadow = false;
    mk(new T3.TorusGeometry(0.008, 0.002, 6, 14), kn, g, 0, 0.038, 0); mk(new T3.CylinderGeometry(0.005, 0.005, 0.008, 8), kn, g, 0, 0.032, 0);
    mk(new T3.TubeGeometry(new T3.CatmullRomCurve3([v3(0, 0.046, 0), v3(0.02, 0.07, -0.005), v3(0.045, 0.05, -0.01), v3(0.06, 0.02, -0.012)]), 12, 0.0012, 5), kn, g);
    let kunciGambar = null;
    g.userData.gambar = (t) => { const detik = t < T_DETAK ? -1 : Math.floor((t - T_DETAK) * 2); if (detik === kunciGambar) return; kunciGambar = detik;
      c.fillStyle = "#f2ead0"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#2a2018"; c.fillStyle = "#2a2018"; c.lineCap = "round";
      for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2, r1 = i % 5 ? 112 : 100; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.sin(a) * 120, 128 - Math.cos(a) * 120); c.lineTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1); c.stroke(); }
      c.font = "bold 30px serif"; c.textAlign = "center"; c.textBaseline = "middle"; [["XII", 0], ["III", 90], ["VI", 180], ["IX", 270]].forEach(([s, d]) => c.fillText(s, 128 + Math.sin(d * PI / 180) * 80, 128 - Math.cos(d * PI / 180) * 80));
      const tangan = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(128 - Math.sin(a) * 14, 128 + Math.cos(a) * 14); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); };
      tangan(((11 + 58 / 60) / 12) * PI * 2, 52, 9, "#2a2018"); tangan((58 / 60) * PI * 2, 82, 6, "#2a2018"); tangan(detik < 0 ? 4.2 : (detik % 60) * PI / 30, 92, 3, "#b8281e"); tx.needsUpdate = true; };
    g.scale.setScalar(1.8); g.userData.gambar(0); return g; }
  const jam1 = jamSaku(), jam2 = jamSaku(); scene.add(jam1, jam2);
  function bukuTeks(teks) { const b = P.bukuCatatan(teks); b.scale.setScalar(2.2); scene.add(b); return b; }
  const buku1 = bukuTeks(["MALAM ITU", "AKU TERLAMBAT.", "JANGAN BIARKAN", "KAPAL ITU", "MENABRAK KARANG."]), buku2 = bukuTeks(["AKHIRNYA", "KITA BERTEMU,", "CU."]);
  buku1.position.set(40.45, AT, 0.45); buku2.position.set(-1.5, 0.55, 3.05); buku2.userData.buka(1);
  const hp = P.hp({ layar: { jam: "23:58", judul: "BATERAI LEMAH", isi: "Sisa 4%\nSenter menyala", warna: "#e8403a" } }); scene.add(hp);
  const foto = new T3.Mesh(new T3.PlaneGeometry(0.1, 0.13), new T3.MeshStandardMaterial({ roughness: 0.8, side: T3.DoubleSide, map: kv(256, 330, (c, w, h) => { c.fillStyle = "#f4ecd8"; c.fillRect(0, 0, w, h); c.fillStyle = "#8a7a5a"; c.fillRect(18, 18, w - 36, h - 70); c.fillStyle = "#a8b8b8"; c.fillRect(18, 18, w - 36, 90);
    c.fillStyle = "#5a8a5e"; c.beginPath(); c.arc(128, 100, 26, 0, PI * 2); c.fill(); c.fillStyle = "#a8442e"; c.beginPath(); c.ellipse(128, 190, 44, 60, 0, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(128, 205, 34, 34, 0, 0, PI * 2); c.fill(); c.strokeStyle = "#a8442e"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(94, 170); c.lineTo(70, 120); c.stroke(); c.fillStyle = "#6a5a3a"; c.font = "22px 'Segoe Print',cursive"; c.fillText("1994", 150, h - 24); }) })); foto.castShadow = true; scene.add(foto);
  const hpMati = P.hp({ layar: { jam: "23:59", judul: "BATERAI LEMAH", isi: "1%", warna: "#b8322a" } }); scene.add(hpMati); const hpPadam = new T3.Mesh(new T3.PlaneGeometry(0.07, 0.14), new T3.MeshBasicMaterial({ color: 0x050506, toneMapped: false })); hpPadam.position.z = 0.0049; hpMati.add(hpPadam); // layar padam: HP Darto mati tepat setelah menyelamatkan kapal
  { const fk = new T3.Mesh(foto.geometry, foto.material); fk.position.set(0.075, 0.136, -0.035); fk.rotation.set(-PI / 2, 0, -0.35); peti.add(fk); }   // TANAM: foto 1994 sudah ada di kotak warisan
  const BENDA = [jam1, jam2, buku1, buku2, hp, hpMati, foto, sorotHP, pecahan];
  const NP = 160, pg = new T3.BufferGeometry(), pp = new Float32Array(NP * 3); pg.setAttribute("position", new T3.BufferAttribute(pp, 3));
  const debu = new T3.Points(pg, new T3.PointsMaterial({ map: kv(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,230,160,.8)"); g.addColorStop(1, "rgba(255,200,100,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }), color: new T3.Color(2.0, 1.7, 1.0), size: 0.06, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, fog: false })); debu.frustumCulled = false; debu.userData.tanpaTinta = true; scene.add(debu);
  // mata berkaca-kaca: genangan bening di kelopak bawah + satu tetes pelan per mata (menempel di tengkorak Joni)
  // keringat dingin Darto: butir kecil mengilap di dahi & pelipis, meleleh pelan (menempel di tengkorak)
  const KERINGAT = (() => { const KP = darto.J.tengkorak, R = darto.U.kepalaR, mat = new T3.MeshPhysicalMaterial({ color: lin("#eef8ff"), roughness: 0.02, transparent: true, opacity: 0, clearcoat: 1, emissive: lin("#b8e2ff"), emissiveIntensity: 0.25, depthWrite: false });
    const TITIK = [[-0.28, 0.62, 0.73, 0], [0.18, 0.66, 0.73, 0.5], [-0.82, 0.25, 0.52, 0.25], [0.84, 0.22, 0.5, 0.9], [0.02, 0.7, 0.71, 1.3]];
    const O = TITIK.map(([x, y, z, fase]) => { const m = new T3.Mesh(new T3.SphereGeometry(1, 14, 10), mat); m.userData.tanpaTinta = m.userData.tanpaGaris = true; m.castShadow = false; m.renderOrder = 3; KP.add(m); return { x, y, z, fase, m }; });
    return { update(t, kuat) { mat.opacity = 0.7 * kuat; O.forEach((o) => { o.m.visible = kuat > 0.02; if (!o.m.visible) return; const q = ((t + o.fase) / 1.8) % 1, d = new V(o.x, o.y - 0.25 * ss(q), o.z).normalize().multiplyScalar(R * 1.01), g = (0.6 + 0.4 * ss(q / 0.3)) * (1 - ss((q - 0.85) / 0.15));
      o.m.position.copy(d); o.m.lookAt(d.clone().multiplyScalar(2)); o.m.scale.set(0.012 * g, 0.017 * g, 0.006); }); } }; })();
  const AIR = (() => { const KP = joni.J.tengkorak, R = joni.U.kepalaR, mr = joni.U.mataR, mat = new T3.MeshPhysicalMaterial({ color: lin("#e6f6ff"), roughness: 0.02, transparent: true, opacity: 0, clearcoat: 1, emissive: lin("#a8dcff"), emissiveIntensity: 0.3, depthWrite: false });
    const di = (x, y, z, r) => new V(x, y, z).normalize().multiplyScalar(r), O = [];
    for (const sx of [1, -1]) { const gen = new T3.Mesh(new T3.SphereGeometry(1, 20, 10), mat), tts = new T3.Mesh(new T3.SphereGeometry(1, 14, 10), mat);
      [gen, tts].forEach((m) => { m.userData.tanpaTinta = m.userData.tanpaGaris = true; m.castShadow = false; m.renderOrder = 3; KP.add(m); });
      gen.position.copy(di(sx * 0.34, 0.13 - (mr * 0.92) / R, 0.93, R * 1.012)); gen.lookAt(gen.position.clone().multiplyScalar(2)); gen.scale.set(mr * 0.8, mr * 0.14, 0.004); O.push({ sx, gen, tts }); }
    return { sembunyi() { mat.opacity = 0; O.forEach((o) => (o.gen.visible = o.tts.visible = false)); },
      update(t, kuat) { mat.opacity = 0.65 * kuat; O.forEach((o, i) => { o.gen.visible = kuat > 0.02; const q = ((t - 51.4 - i * 0.7) / 2.4) % 1, ada = t > 51.4 + i * 0.7 && kuat > 0.3;
        o.tts.visible = ada; if (ada) { o.tts.position.copy(di(o.sx * (0.34 + 0.03 * q), 0.13 - (mr * 0.95) / R - 0.42 * ss(q), 0.93 - 0.06 * q, R * 1.012)); o.tts.lookAt(o.tts.position.clone().multiplyScalar(2)); const g = 1 - ss((q - 0.8) / 0.2); o.tts.scale.set(0.011 * g, 0.017 * g, 0.006); } }); } }; })();

  // ---------------- ZONA C: tangga gelap ----------------
  { const g = new T3.Group(); scene.add(g); mk(new T3.CylinderGeometry(4.2, 4.2, 6, 32, 1, true), new T3.MeshStandardMaterial({ color: lin("#4a4a54"), roughness: 0.95, side: T3.BackSide }), g, 80, 3, 0).castShadow = false;
    mk(new T3.CylinderGeometry(4.2, 4.2, 0.2, 32), M("#3a3a42", 0.9), g, 80, -0.1, 0); mk(new T3.CylinderGeometry(4.2, 4.2, 0.2, 32), M("#2a2a32", 0.9), g, 80, 6.1, 0);
    for (let i = 0; i < 26; i++) { const a = i * 0.42, s = mk(new T3.BoxGeometry(1.0, 0.12, 0.45), M("#6a6a74", 0.9), g, 80 + Math.sin(a) * 3.6, 0.5 + i * 0.2, Math.cos(a) * 3.6); s.rotation.y = a; }
    mk(new T3.CylinderGeometry(0.5, 0.5, 6, 12), M("#2e2e36", 0.9), g, 80, 3, 4.0); }
  const pcC = new T3.PointLight(0x9ab4ff, 0.8, 10, 2); pcC.position.set(80, 2.8, -0.5); scene.add(pcC);


  // ---------------- KATA (subtitle per kata; detik ≥ 40,55 digeser +6,0 karena jeda penyelamatan) ----------------
  const kata = (s, a, b) => { const g = s.includes("|") ? s.split("|").map((x) => x.trim()) : (() => { const w = s.split(" "), o = []; for (let i = 0; i < w.length; i += 2) o.push(w.slice(i, i + 2).join(" ")); return o; })(); const d = (b - a) / g.length; return g.map((x, i) => [x, a + i * d, a + (i + 1) * d]); };
  const KATA = [].concat(
    kata("Malam ini|aku harus|menyelamatkan|kapal itu", 0.05, 2.40),
    kata("atau aku|nggak akan|pernah ada", 2.97, 4.87),
    kata("Kemarin aku dapat warisan dari kakek yang belum pernah kutemui", 5.37, 8.57),
    kata("Pesannya cuma satu", 9.03, 9.96),
    kata("Mercusuar|3 Desember", 10.52, 12.37),
    kata("Tenang|aku nggak|takut gelap", 12.78, 14.73),
    kata("Aku cuma takut kalau gelapnya ada penghuninya", 15.38, 17.93),
    kata("Halaman terakhir buku kakek terisi sendiri", 18.51, 20.78),
    kata("Malam itu|aku terlambat", 21.45, 23.13),
    kata("Jangan biarkan|kapal itu|menabrak karang", 23.67, 25.82),
    kata("Tapi lampunya|sudah hancur", 26.38, 27.89),
    kata("To|pinjam|senter HP-mu", 28.40, 29.96),
    kata("Senter HP?", 30.23, 31.24),
    kata("Mana kelihatan|dari laut?", 31.55, 32.93),
    kata("Baterainya|juga sekarat", 33.28, 34.68),
    kata("Lensa raksasa ini mengumpulkan cahaya sekecil apa pun jadi satu sorot yang terlihat jauh di laut", 35.02, 40.30),
    kata("Nenek?", 46.78, 47.30),
    kata("Akhirnya kita|bertemu, Cu", 49.05, 51.02)
  );
  const KUNING = new Set(["NENEK", "KAPAL ITU", "SENTER HP", "MERCUSUAR", "3 DESEMBER", "MENABRAK KARANG"]);
  const DARTO_B = [[12.78, 14.73], [15.38, 17.93], [30.23, 34.68]], JONI_B = [[28.40, 29.96], [46.78, 47.30]], KAKEK_B = [[47.65, 49.62]];

  // ---------------- pembantu gerak (sama dengan lab) ----------------
  const pegangTepi = (k, s, obj, naik, ke) => { GX.pegang(k, s, obj); const n = ke.clone().sub(obj.position).normalize(); obj.position.add(v3(0, naik, 0)).add(n.multiplyScalar(0.03)); obj.lookAt(ke); };
  const tangan = (k, s, tg, bentuk, w) => { k.ik("tangan" + s, tg, kutub(k, s)); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const dada = (k, s) => K.RL(k, s === "L" ? 0.08 : -0.08, k.U.pinggul + 0.3, 0.3);
  const ketuk = (k, s, jam, u, t1, t2, w) => { const dip = 0.018 * (pulsa(u, t1) + pulsa(u, t2)); const b = k.posisi("tangan" + s); tangan(k, s, b.lerp(jam.position.clone().add(v3(s === "L" ? 0.06 : -0.06, 0.095 - dip * 1.4, 0.035)), ss(w)), "tunjuk"); };
  const CAM = K.CAM, kep = K.kepala;
  const keLaut = (t) => posK(t).add(v3(0, LAUT_Y + 2, 0));

  // tata letak: kamar B — meja z 0.5, Joni (40, -0.06). Galeri A — Joni (3.0,-0.4) & Darto (3.0,0.45) saling berhadapan; pagar depan z≈4.27.
  const JB = [40, -0.06], JG = [3.0, -0.4], DG = [3.0, 0.45], JP = [-0.5, 3.85];
  const dimeja = (t) => { di(joni, JB[0], JB[1], 0, t); };
  const ruangJam = (t, s) => { dimeja(t); peti.userData.buka(1.9); jam1.visible = true; tangan(joni, "R", dada(joni, "R"), "cubit"); pegangTepi(joni, "R", jam1, 0.07, kep(joni).lerp(CAM(), 0.85)); ketuk(joni, "L", jam1, s, 0.8, 1.25, ss((s - 0.1) / 0.4)); muka(joni, "curiga", t); joni.lihat(jam1.position); };

  // ---------------- DAFTAR SHOT (0,00 – 55,00 dtk) — nomor = PRA-PRODUKSI.md ----------------
  const zA = "A", zB = "B", zC = "C";
  const HOOK0 = { p: v3(4, LAUT_Y + 6, 24), l: v3(-0.5, -6, 3.85) };
  const camHook = (s, u) => { const k = ss(s / 1.5); return { p: HOOK0.p.clone().lerp(v3(0.55, 0.95, 5.7), k).add(v3(0, 0, -0.15 * ss((s - 1.5) / 0.9))), l: HOOK0.l.clone().lerp(v3(-0.5, 1.45, 3.85), k), mm: lerp(22, 30, k), gg: 0.5 }; };
  const aHook = (s, t) => { di(joni, JP[0], JP[1], 0, t); const c = 0.06 * ss((s - 1.0) / 0.8) + 0.02 * Math.sin(t * 2.3); joni.J.perut.rotation.x += c;
    tangan(joni, "L", v3(JP[0] + 0.24, 1.08, 4.25), "genggam"); tangan(joni, "R", v3(JP[0] - 0.24, 1.08, 4.25), "genggam"); muka(joni, EX.tekad, t); joni.lihat(keLaut(t)); };
  const galeri = (t) => { di(joni, JG[0], JG[1], 0.55, t); di(darto, DG[0], DG[1], PI - 0.55, t); };
  const SHOT = [
    // 1 HOOK: crane dari laut ke puncak, berakhir low-angle Joni
    { t: 0, n: "hook", zona: zA, w: "malam", m: "tegang", lebar: true, teks: [[0.2, 2.3, "3 DESEMBER · 23.58", "tahun"]], a: aHook, c: camHook },
    // 2 OTS Joni ke kapal di kejauhan
    { t: 2.4, n: "ots", zona: zA, w: "malam", m: "tegang", lebar: true, a: aHook, c: (s, u) => ({ p: v3(JP[0] + 0.5, 1.95, JP[1] - 0.95), l: keLaut(2.4 + s), mm: lerp(34, 44, ss(u)), gg: 0.5 }) },
    // 3 buka kotak warisan
    { t: 4.95, n: "kotak", zona: zB, w: "malam", m: "redup", subjek: () => joni, a: (s, t) => { dimeja(t); const a = 1.9 * ss((s - 0.4) / 1.2), w = ss((s - 0.05) / 0.4) * (1 - ss((s - 1.65) / 0.25)); peti.userData.buka(a);
        const ujung = peti.localToWorld(v3(0, 0.13 + 0.22 * Math.sin(a) + 0.02, 0.11 - 0.22 * Math.cos(a) - 0.01)), b = joni.posisi("tanganL"); if (w > 0) tangan(joni, "L", b.lerp(ujung, w), "cubit");
        muka(joni, s < 1.8 ? "curiga" : "kaget", t); joni.lihat(peti.position.clone().add(v3(0, 0.1, 0))); }, c: K.cam([40.55, 1.5, 1.55], [40.45, 1.45, 1.35], [40, 0.98, 0.25], [40, 1.0, 0.25], 30, 34) },
    // 4 insert isi kotak (top-down)
    { t: 7.0, n: "isi", zona: zB, w: "malam", m: "redup", lebar: true, a: (s, t) => { dimeja(t); peti.userData.buka(1.9); muka(joni, "kaget", t); joni.lihat(peti.position); }, c: (s, u) => ({ p: v3(40, AT + 0.72 - 0.08 * ss(u), 0.5), l: v3(40, AT + 0.08, 0.41), mm: 40, gg: 0.1 }) },
    // 5a kertas pesan
    { t: 9.0, n: "kertas", zona: zB, w: "malam", m: "redup", lebar: true, a: (s, t) => { dimeja(t); peti.userData.buka(1.9); muka(joni, "curiga", t); }, c: (s, u) => ({ p: peti.localToWorld(v3(-0.05, 0.42 - 0.06 * ss(u), 0.12)), l: peti.localToWorld(v3(-0.07, 0.13, -0.01)), mm: 45, gg: 0.1 }) },
    // 5b jam saku 23.58, ketuk dua kali (TANAM)
    { t: 10.5, n: "jam", zona: zB, w: "malam", m: "redup", lebar: true, sisip: true, a: (s, t) => ruangJam(t, s), c: (s, u) => { const y = joni.U.pinggul + 0.37; return { p: v3(39.98, y + 0.1, 0.66 - 0.03 * ss(u)), l: v3(39.95, y + 0.06, 0.26), mm: 40, gg: 0.1 }; } },
    // 6 tangga: Darto sok berani
    { t: 12.6, n: "tangga", zona: zC, w: "malam", m: "dingin", subjek: () => darto, bicara: () => darto, a: (s, t) => walk(t), c: (s, u) => ({ p: v3(lerp(80.2, 80.35, u), 1.45, lerp(3.0, 2.6, u)), l: v3(80.1, 1.35, lerp(-1.5, -0.8, u)), mm: 30, gg: 0.5 }) },
    // 7 Darto membeku & berbisik takut (high-angle ringan)
    { t: 15.1, n: "takut", zona: zC, w: "malam", m: "dingin", subjek: () => darto, bicara: () => darto, a: (s, t) => walk(t), c: K.keKepala(darto, [0.4, 0.38, 1.2], [0.35, 0.33, 1.0], 42, [0, -0.08, 0], 0.4) },
    // 8 buku terbuka sendiri (low di meja, Joni di latar)
    { t: 18.2, n: "buku", zona: zB, w: "malam", m: "redup", lebar: true, a: (s, t) => { dimeja(t); buku1.visible = true; buku1.userData.buka(ss((s - 0.3) / 1.4)); muka(joni, s < 1.2 ? "curiga" : "kaget", t); joni.lihat(buku1.position); }, c: K.cam([40.2, AT + 0.14, 1.0], [40.15, AT + 0.16, 0.92], [39.95, AT + 0.3, 0.2], [39.95, AT + 0.32, 0.2], 30, 32) },
    // 9a halaman (CU, push-in)
    { t: 21.2, n: "halaman", zona: zB, w: "malam", m: "tegang", lebar: true, a: (s, t) => { dimeja(t); buku1.visible = true; buku1.userData.buka(1); muka(joni, "curiga", t); }, c: (s, u) => ({ p: v3(39.95, AT + 0.52 - 0.08 * ss(u), 0.66 - 0.04 * ss(u)), l: v3(39.95, AT, 0.42), mm: lerp(40, 48, ss(u)), gg: 0.1 }) },
    // 9b reaksi Joni: tersentak lalu mencondong
    { t: 23.6, n: "reaksi", zona: zB, w: "malam", m: "tegang", subjek: () => joni, a: (s, t) => { dimeja(t); buku1.visible = true; buku1.userData.buka(1); const sentak = 0.1 * GL.pegas(s - 0.2, 12, 6), baca = 0.15 * ss((s - 1.0) / 0.8); joni.J.perut.rotation.x += baca - sentak;
        muka(joni, s < 1.0 ? "kaget" : EX.haru, t); joni.lihat(buku1.position); }, c: K.keKepala(joni, [0.15, 0.0, 1.25], [0.12, -0.02, 1.05], 40, [0, -0.08, 0], 0.3) },
    // 10a lampu pecah: berdua merunduk
    { t: 26.1, n: "pecah", zona: zA, w: "malam", m: "tegang", lebar: true, a: (s, t) => { klimaks(t); }, c: K.cam([4.7, 1.55, 3.0], [4.5, 1.55, 2.8], [1.6, 1.75, 0], [1.7, 1.7, 0], 24, 26) },
    // 10b kapal makin dekat ke karang
    { t: 27.3, n: "kapalDekat", zona: zA, w: "malam", m: "tegang", lebar: true, a: (s, t) => { klimaks(t); }, c: (s, u) => ({ p: v3(1.5, 1.2, 4.0), l: keLaut(27.3 + s), mm: lerp(60, 75, ss(u)), gg: 0.5 }) },
    // 11 Joni: "To, pinjam senter HP-mu!"
    { t: 28.4, n: "minta", zona: zA, w: "malam", m: "tegang", subjek: () => joni, bicara: () => joni, a: (s, t) => { klimaks(t); }, c: K.keKepala(joni, [1.1, 0.0, 0.4], [0.95, 0.0, 0.35], 36, [0, -0.08, 0], 0.4) },
    // 12a Darto meremehkan (low-angle kecil)
    { t: 30.1, n: "remeh", zona: zA, w: "malam", m: "tegang", subjek: () => darto, bicara: () => darto, a: (s, t) => { klimaks(t); }, c: K.keKepala(darto, [1.25, -0.32, -0.45], [1.1, -0.3, -0.4], 32, [0, -0.08, 0], 0.4) },
    // 12b insert layar HP 4%
    { t: 32.95, n: "layar", zona: zA, w: "malam", m: "tegang", lebar: true, a: (s, t) => { klimaks(t); }, c: (s, u) => { const h = hp.position; return { p: h.clone().add(v3(0.32, 0.04, -0.1)), l: h.clone(), mm: 45, gg: 0.2 }; } },
    // 12c HP direbut Joni (two-shot)
    { t: 34.0, n: "rebut", zona: zA, w: "malam", m: "tegang", subjek: () => joni, a: (s, t) => { klimaks(t); }, c: K.cam([4.75, 1.45, 0.05], [4.6, 1.45, 0.05], [3.0, 1.35, 0.03], [3.0, 1.35, 0.03], 30, 32) },
    // 13 senter ke lensa + label LENSA FRESNEL (dari dalam ruang lampu)
    { t: 34.9, n: "lensa", zona: zA, w: "malam", m: "sorot", lebar: true, subjek: () => joni, label: [0.3, 2.6], labelTeks: "LENSA FRESNEL<small>cahaya kecil dikumpulkan jadi satu sorot</small>", a: (s, t) => { klimaks(t); }, c: K.cam([2.0, 1.62, -1.75], [2.05, 1.6, -1.65], [3.0, 1.5, -0.3], [3.0, 1.5, -0.3], 26, 28) },
    // 14 WOW: sorot menyapu laut
    { t: 37.6, n: "wow", zona: zA, w: "malam", m: "sorot", lebar: true, a: (s, t) => { klimaks(t); }, c: K.cam([-5, 3, 12], [-8, 2, 19], [0, 1.5, 0], [3, -3, 14], 24, 24, 0.4) },
    // 15 kapal berbelok tajam di karang (tanpa VO)
    { t: 40.55, n: "belok", zona: zA, w: "malam", m: "tegang", lebar: true, a: (s, t) => { klimaks(t); }, c: (s, u) => ({ p: v3(6.5, LAUT_Y + 2.7, 22.5), l: keLaut(40.55 + s).add(v3(0, 0.5, 0)), mm: 26, gg: 0.5 }) },
    // 16 Darto melongo (high-angle)
    { t: 43.0, n: "melongo", zona: zA, w: "malam", m: "sorot", subjek: () => darto, a: (s, t) => { lega(t); }, c: K.keKepala(darto, [0.3, 0.5, 0.95], [0.27, 0.45, 0.85], 38, [0, -0.1, 0], 0.4) },
    // 17 jam saku mulai berdetak (cocok bentuk dengan 5b)
    { t: 44.3, n: "detak", zona: zA, w: "malam", m: "hangat", lebar: true, sisip: true, teks: [[0.3, 1.0, "HP DARTO · 0%", "tahun"]], a: (s, t) => { lega(t); }, c: (s, u) => { const h = jam1.position; const l = h.clone().lerp(hpMati.position, 0.5); return { p: l.clone().add(v3(0.03, 0.05, 0.42 - 0.04 * ss(u))), l, mm: 40, gg: 0.1 }; } },
    // 18 KM HARAPAN 1994 + Nenek Joni muda melambai (telephoto)
    { t: 45.3, n: "kapal", zona: zA, w: "malam", m: "hangat", lebar: true, teks: [[0.05, 1.4, "KM HARAPAN · 1994", "tahun"]], a: (s, t) => { lega(t); nenekKapal(t); }, c: (s, u) => ({ p: kapalDi(-7.5, 3.2, 9.5 - 1.0 * ss(u)), l: kapalDi(-1.2, 2.0, 2.2), mm: 30, gg: 0.4 }) },
    // 19 "…Nenek?" — foto lama
    { t: 46.75, n: "foto", zona: zA, w: "malam", m: "kilas", subjek: () => joni, bicara: () => joni, a: (s, t) => { di(joni, JP[0], JP[1] - 0.45, 0, t); foto.visible = true; tangan(joni, "R", K.RL(joni, -0.02, joni.U.pinggul + 0.4, 0.33), "cubit", ss(s / 0.25)); pegangTepi(joni, "R", foto, 0.08, kep(joni).lerp(CAM(), 0.8));
        muka(joni, EX.haru, t, JONI_B); if (joni.st.bicara) joni.st.bicara = 0.4; joni.lihat(s < 0.5 ? foto.position : keLaut(t)); }, c: K.cam([-0.3, 1.36, 4.2], [-0.33, 1.36, 4.12], [-0.5, 1.24, 3.4], [-0.5, 1.26, 3.4], 30, 33) },
    // 19b ruang napas: Nenek muda melambai dari dek (cocok dengan foto)
    { t: 47.9, n: "kapal2", zona: zA, w: "malam", m: "kilas", lebar: true, a: (s, t) => { lega(t); nenekKapal(t); }, c: (s, u) => ({ p: kapalDi(-5.2, 2.7, 6.2 - 0.5 * ss(u)), l: kapalDi(-1.4, 2.3, 4.2), mm: 42, gg: 0.4 }) },
    // 20 Kakek: "Akhirnya kita bertemu, Cu." — ketuk jam dua kali (BAYAR)
    { t: 49.0, n: "kakek", zona: zA, w: "malam", m: "sedih", teks: [[0.15, 1.9, "KAKEK JONI", "tahun"]], subjek: () => kakek, bicara: () => kakek, a: (s, t) => akhir(t - 1.4), c: K.cam([-0.1, 1.5, 5.65], [-0.1, 1.48, 5.35], [-0.1, 1.38, 3.8], [-0.1, 1.4, 3.8], 30, 33) },
    // 21 Joni menatap jamnya, menoleh; Kakek memudar
    { t: 51.1, n: "pudar", zona: zA, w: "malam", m: "sedih", subjek: () => joni, a: (s, t) => akhir(t - 1.4), c: K.cam([1.0, 1.5, 5.4], [0.5, 1.5, 5.6], [-0.3, 1.38, 3.8], [-0.4, 1.4, 3.85], 34, 38) },
    // 22 mata berkaca-kaca
    { t: 53.6, n: "mata", zona: zA, w: "malam", m: "sedih", subjek: () => joni, a: (s, t) => akhir(t - 1.4), c: K.keKepala(joni, [0.1, 0.02, 1.05], [0.09, 0.02, 0.96], 48, [0, 0.02, 0], 0.2) },
    // 23 petir -> bingkai pembuka (LOOP)
    { t: 56.0, n: "loop", zona: zA, w: "malam", m: "tegang", lebar: true, a: aHook, c: () => ({ p: HOOK0.p.clone(), l: HOOK0.l.clone(), mm: 22, gg: 0.5 }) }
  ];

  // jalan di tangga: Joni di depan, Darto menyusul sok berani; bunyi aneh 14,8 -> Darto membeku, menoleh ke atas, berbisik
  function walk(t) { const s = t - 12.6; G.jalanBerhenti(joni, s, { tBerhenti: 2.8, gaya: "santai", asal: [79.65, -1.8], arah: 0 }); G.jalanBerhenti(darto, s, { tBerhenti: 2.2, gaya: "santai", asal: [80.45, -2.4], arah: 0 });
    joni.root.visible = darto.root.visible = true; muka(joni, s > 2.4 ? "kaget" : "curiga", t); joni.lihat(t < 14.8 ? v3(80, 2.6, 2) : kep(darto));
    const u = t - 14.8; muka(darto, u < 0 ? "senang" : u < 0.6 ? "kaget" : EX.takut, t, DARTO_B); if (t > 15.38) darto.st.bicara *= 0.45;
    if (u < 0) { darto.J.dada.rotation.x -= 0.08; darto.lihat(t < 13.8 ? kep(joni) : CAM()); }
    else { if (u < 1.1) GL.toleh(darto, u, v3(80.6, 4.5, 1.5), { maks: 0.8 }); GL.gepeng(darto, 1 + 0.07 * Math.exp(-u * 6) * Math.cos(u * 24)); darto.lihat(u < 1.1 ? v3(80.6, 4.5, 1.5) : kep(joni).lerp(CAM(), 0.6));
      if (u > 0.6) { const w = ss((u - 0.6) / 0.4), d = K.RL(darto, 0, darto.U.pinggul + 0.28, 0.26); tangan(darto, "L", darto.posisi("tanganL").lerp(d.clone().add(v3(0.03, 0, 0)), w), "buka"); tangan(darto, "R", darto.posisi("tanganR").lerp(d.clone().add(v3(-0.03, 0.02, 0)), w), "buka"); } } }

  // galeri: pecah (26,2) -> minta HP (28,4) -> Darto meremehkan, HP diangkat menjauh (30,1) -> diserahkan (34,2) -> senter ke lensa (34,9+)
  function klimaks(t) {
    const pecah = t >= 26.2, lensaP = v3(0, 1.9, 0);
    if (t < 28.4) {   // menghadap lensa, merunduk melindungi kepala
      di(joni, JG[0], JG[1], -PI / 2, t); di(darto, DG[0] + 0.1, DG[1], -PI / 2, t);
      [joni, darto].forEach((k) => { const w = pecah ? ss((t - 26.25) / 0.25) * (1 - 0.6 * ss((t - 27.6) / 0.6)) : 0; k.root.position.y -= 0.1 * w; k.J.perut.rotation.x += 0.35 * w; k.J.kepala.rotation.x += 0.2 * w;
        if (w > 0) { const h = k.posisi("kepala"); for (const [s, x] of [["L", 0.1], ["R", -0.1]]) tangan(k, s, k.posisi("tangan" + s).lerp(h.clone().add(K.RL(k, x, 0, 0).sub(K.RL(k, 0, 0, 0))).add(v3(0, 0.12, 0.05)), w), "buka"); }
        muka(k, pecah ? "kaget" : "curiga", t); k.lihat(lensaP); });
      return; }
    if (t < 34.9) {   // saling berhadapan: minta, meremehkan, menyerahkan
      galeri(t); hp.visible = true; const u = t - 28.4, kasih = t > 34.25;
      const jauh = K.RL(darto, 0.05, darto.U.pinggul + 0.55, 0.12), tengah = K.RL(joni, -0.1, joni.U.pinggul + 0.32, 0.42), goy = 0.03 * Math.sin(t * 7);
      if (!kasih) { const tg = t < 33.9 ? dada(darto, "R").lerp(jauh, ss((t - 30.4) / 0.5)).add(v3(0, 0, goy)) : jauh.clone().lerp(tengah, ss((t - 33.9) / 0.35)); tangan(darto, "R", darto.posisi("tanganR").lerp(tg, ss(u / 0.4)), "genggam"); GX.pegang(darto, "R", hp); hp.lookAt(t < 32.95 ? kep(darto) : (t < 34.0 ? CAM() : kep(joni))); }
      else { tangan(joni, "R", dada(joni, "R"), "genggam"); GX.pegang(joni, "R", hp); hp.lookAt(kep(joni)); tangan(darto, "R", darto.posisi("tanganR").lerp(K.RL(darto, -0.2, darto.U.pinggul, 0.05), ss((t - 34.25) / 0.4)), "buka"); }
      if (!kasih) { if (t < 30.1) tangan(joni, "R", joni.posisi("tanganR").lerp(K.RL(joni, -0.05, joni.U.pinggul + 0.3, 0.38), ss((u - 0.1) / 0.3)), "buka"); else if (t > 33.8) tangan(joni, "R", joni.posisi("tanganR").lerp(tengah, ss((t - 33.8) / 0.4)), "buka"); }
      muka(joni, t < 30.1 ? EX.tekad : t < 33.8 ? "kaget" : EX.tekad, t, JONI_B); joni.lihat(t < 30.1 || t > 34.4 ? kep(darto) : hp.position);
      muka(darto, t < 30.1 ? "curiga" : t < 34.0 ? "licik" : "datar", t, DARTO_B); darto.lihat(t < 33.9 ? kep(joni) : hp.position);
      return; }
    // senter ke lensa: Joni menghadap lensa, HP diangkat lurus ke pusat lensa; Darto di sampingnya
    di(joni, JG[0], JG[1], -PI / 2, t); di(darto, DG[0] + 0.1, DG[1], -PI / 2 + 0.3, t); hp.visible = true;
    tangan(joni, "R", dada(joni, "R").lerp(K.RL(joni, -0.06, joni.U.pinggul + 0.55, 0.55), ss((t - 34.95) / 0.6)), "genggam"); GX.pegang(joni, "R", hp); hp.lookAt(kep(joni));
    sorotHP.visible = t >= 35.6; if (sorotHP.visible) { sorotHP.position.copy(hp.position); sorotHP.lookAt(lensaP); sorotHP.scale.set(0.3, 0.3, hp.position.distanceTo(lensaP)); }
    muka(joni, EX.tekad, t); joni.lihat(lensaP); const lo = ss((t - 36.0) / 0.5); GX.gestur(darto, t, "melongo", lo, { asal: [DG[0] + 0.1, DG[1]], arah: -PI / 2 + 0.3 }); muka(darto, lo > 0.3 ? "kaget" : "curiga", t); darto.lihat(t < 37.6 ? lensaP : keLaut(t));
  }
  // setelah selamat: berdua di galeri menghadap laut; Joni memegang jam saku yang mulai berdetak
  function lega(t) { di(joni, JG[0] - 0.3, JG[1], 0.1, t); darto.root.visible = true; GX.gestur(darto, t, "melongo", 1, { asal: [DG[0], DG[1] + 0.15], arah: 0.1 }); muka(darto, "kaget", t); darto.lihat(keLaut(t));
    hpMati.visible = true; tangan(joni, "L", K.RL(joni, 0.13, joni.U.pinggul + 0.28, 0.3), "genggam"); pegangTepi(joni, "L", hpMati, -0.068, CAM()); hpPadam.visible = t > 44.55 || (t > 44.4 && Math.floor(t * 20) % 3 === 0);
    jam1.visible = true; tangan(joni, "R", dada(joni, "R"), "cubit"); pegangTepi(joni, "R", jam1, 0.07, kep(joni).lerp(CAM(), 0.85)); muka(joni, t < 44.3 ? EX.tekad : "kaget", t); joni.lihat(t < 44.3 ? keLaut(t) : jam1.position); }
  // twist: Nenek Joni muda (hamil) melambai di dek
  function nenekKapal(t) { const p = kapalDi(-1.4, 1.4, 4.2); di(nenek, p.x, p.z, headK(t) - PI / 2, t); nenek.root.position.y += p.y; muka(nenek, "senang", t);
    const w = K.RL(nenek, -0.28 + 0.12 * Math.sin(t * 6), 1.72 + 0.05 * Math.sin(t * 12), 0.18); tangan(nenek, "R", w, "buka"); tangan(nenek, "L", K.RL(nenek, 0.04, nenek.U.pinggul + 0.12, 0.24), "buka"); nenek.lihat(v3(0, 2, 0)); }
  function fade(k, a) { k.root.traverse((o) => { if (!o.isMesh || Array.isArray(o.material)) return; if (o.userData.garisTepi) { o.visible = a > 0.9; return; } const m = o.material, tr = a < 0.99; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = a; m.depthWrite = !tr; o.castShadow = a > 0.5; }); }
  // ending di pagar depan: Kakek mengetuk jamnya dua kali, jam Joni berdetak, Joni menoleh, Kakek memudar (50,3–51,4)
  function akhir(t) {
    const s = t - 47.6; di(joni, JP[0], JP[1], 0.35, t); di(kakek, JP[0] + 0.8, JP[1] - 0.1, -0.35, t); const a = 1 - ss((t - 50.3) / 1.1); kakek.root.visible = a > 0.02; fade(kakek, a);
    tangan(kakek, "R", dada(kakek, "R"), "cubit"); jam2.visible = a > 0.3; pegangTepi(kakek, "R", jam2, 0.07, CAM()); ketuk(kakek, "L", jam2, s, 0.35, 0.75, ss(s / 0.3));
    jam1.visible = true; tangan(joni, "R", joni.posisi("tanganR").lerp(dada(joni, "R"), ss((t - 49.3) / 0.4)), "cubit"); pegangTepi(joni, "R", jam1, 0.07, kep(joni).lerp(CAM(), 0.4));
    muka(kakek, "senang", t, KAKEK_B); if (kakek.st.bicara) kakek.st.bicara = 0.6; kakek.lihat(s < 0.9 ? jam2.position : kep(joni));
    muka(joni, t < 49.0 ? "kaget" : EX.haru, t); joni.lihat(t < 49.0 ? kep(kakek) : t < 50.4 ? jam1.position : (t < 51.6 ? kep(kakek) : CAM().lerp(kep(joni), 0.9).add(v3(0, 0, 0.5)))); }

  // ---------------- reset per frame: dunia hidup mengikuti t ----------------
  function reset(t, sh) {
    AIR.sembunyi(); lampuMinyak.position.set(39.45, AT, 0.62); apiLampu.position.set(39.45, AT + 0.25, 0.62); apiLampu.intensity = sh.zona === zB ? 0.9 + 0.12 * Math.sin(t * 13) * Math.sin(t * 4.1) : 0;
    fade(kakek, 1); const kp = aturKapal(t); ombak(t); jam1.userData.gambar(t); jam2.userData.gambar(t);
    peti.position.set(t < 18 ? 40 : 40.45, AT, t < 18 ? 0.42 : 0.55); buku1.position.set(39.95, AT, 0.42);
    const kilatT = kilat(t), glow = t < 26.1 ? 0 : t < 26.4 ? 1 - (t - 26.1) / 0.3 : Math.max(0, ss((t - 35.6) / 1.5));
    kacaLensa.emissiveIntensity = glow * 1.6; bohlam.visible = t < 26.2; bohlam.material.emissiveIntensity = t < 26.1 ? 0 : 3 * glow; cahayaLensa.intensity = 9 * glow + (t < 26.4 && t >= 26.1 ? 12 : 0);
    const az = Math.atan2(kp.x, kp.z) + (t < 38.0 ? 1.6 : 1.6 * (1 - ss((t - 38.0) / 2.0))) + (t > 40 ? 0.05 * Math.sin(t * 0.9) : 0), bk = ss((t - 35.6) / 1.5) * (t > 47.6 ? 0.85 : 1);
    sorot.rotation.order = "YXZ"; sorot.rotation.set(Math.atan2(1.9 - (LAUT_Y + 2), Math.hypot(kp.x, kp.z)), az, 0); sorot.visible = bk > 0.01 && sh.zona === zA; sl1.scale.set(9, 9, 170); sl2.scale.set(3.2, 3.2, 170); const redup = sh.n === "lensa" ? 0 : sh.n === "kapal" ? 0.25 : 1; sorot.visible = sorot.visible && redup > 0; sl1.material.opacity = 0.3 * bk * redup; sl2.material.opacity = 0.58 * bk * redup;
    pecahan.visible = t > 26.2 && t < 30.0 && sh.zona === zA; if (pecahan.visible) { const tau = t - 26.2; keping.forEach(([m, a, vh, vy, r]) => { m.position.set(Math.sin(a) * vh * tau * 0.6, Math.max(0.02, 1.9 + vy * tau - 4.9 * tau * tau), Math.cos(a) * vh * tau * 0.6); m.rotation.set(r * tau, r * tau * 0.7, 0); }); }
    pcB.intensity = 1.2 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.3); pcC.intensity = 0.6 + 0.35 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
    S.P.kilat = sh.zona === zA ? kilatT * 0.9 : kilatT * 0.25; S.P.warnaKilat = new T3.Color(0.75, 0.85, 1); if (W.P) W.sun.intensity = W.P.sunI + kilatT * 3;
    hujan.visible = sh.zona === zA;
  }
  function setelahAksi(t, sh) { const tA = t >= 49.0 ? t - 1.4 : 0; if (tA > 51.0 && tA < 54.6) AIR.update(tA, ss((tA - 51.0) / 0.8));
    { const a = ss((tA - 50.1) / 0.5) * (1 - ss((tA - 51.8) / 0.6)); debu.material.opacity = a; debu.visible = a > 0.01 && sh.zona === zA; if (debu.visible) { const c = kakek.root.position, u = tA - 50.1; for (let i = 0; i < NP; i++) { const h = hsh(i * 1.7), r = 0.12 + hsh(i * 3.3) * 0.25, an = hsh(i * 5.1) * PI * 2 + u * (0.6 + h), y = hsh(i * 7.9) * 1.5 + u * (0.25 + h * 0.5); pp.set([c.x + Math.cos(an) * r * (1 + u * 0.4), y, c.z + Math.sin(an) * r * (1 + u * 0.4)], i * 3); } pg.attributes.position.needsUpdate = true; } }
    kr.update(t, darto, 0); KERINGAT.update(t, sh.zona === zC && t >= 14.8 ? ss((t - 14.8) / 1.0) : 0); if (sh.zona === zA) { const s = t - sh.t0, c = sh.c(s, cl(s / sh.d, 0, 1)); jatuhHujan(t, c.p); } }

  K.mulai({ nama: "KunciDariKakek", DUR: 57.4, SHOT, BENDA, reset, setelahAksi, KATA, KUNING, env: ["malam"], flash: [[56.0, 0.2]], awal: 1.0,
    EFEK: [{ t: 14.8, d: 0.8, jenis: "kaget", di: () => [{ p: K.kepala(darto), r: 0.3 }] }, { t: 26.2, d: 0.9, jenis: "ledak", teks: "PRANG!", di: () => v3(0, 2.6, 0), geser: [0, -0.05], besar: 0.2 },
      { t: 44.4, d: 0.8, jenis: "ledak", teks: "TIK!", di: () => jam1.position.clone(), geser: [0.16, 0.1], besar: 0.12 }] });
})();
