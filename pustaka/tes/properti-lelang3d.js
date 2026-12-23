// ==========================================================================
// PROPERTI-LELANG3D.JS — properti "Lelang Uang" (pustaka bersama). Pasang setelah properti3d.js. Menambah ke window.Properti:
//   motorRongsok() -> g.userData { hidup(t, k 0..1), putarRoda(jarak m) (panggil setelah hidup), engkol(w 0..1), pedal() world, titik:{jok,stangL,stangR,knalpot,mesin} lokal }  (menghadap +X, standar tengah)
//   asap(scene,{n,warna}) -> { update(t, posWorld, kuat 0..1), sembunyi() }
//   paluLelang() (gagang sepanjang +Y, asal di pangkal gagang; kepala y=.26; userData.genggam) · alasPalu() (userData.atas)
//   plangNomor(nomor,{warna}) plang peserta lelang: gagang sepanjang +Y (asal di pangkal), muka bernomor dua sisi menghadap +-Z; userData.genggam
//   papanTawaran({lebar,tinggi,kaki}) -> userData.set({angka,nama,merah,judul}) · userData.denyut(k)
//   uangPajang() uang 100rb berdiri di dudukan kayu · tumpukanNota(n) · kunciInggris()
//   timbangan() -> userData { miring(a rad; + = kiri turun), taruh("L"|"R", obj) } · balokRugi(teks,{w,h,d,warna})
//   hpSlot() -> userData.set({putar 0..1, kalah}) · bingkaiRetak() foto pasangan retak ditambal selotip
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.userData = { x, w, h }; return t; };
  const teks = (c, s, x, y, px, w, maks, garis) => { c.font = "900 " + px + "px Arial Black, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const m = c.measureText(s).width, k = maks && m > maks ? maks / m : 1; c.save(); c.translate(x, y); c.scale(k, 1); if (garis) { c.lineJoin = "round"; c.lineWidth = px * 0.14; c.strokeStyle = garis; c.strokeText(s, 0, 0); } c.fillStyle = w; c.fillText(s, 0, 0); c.restore(); };
  let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pipa = (par, m, r, ...pts) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map((p) => new V(...p)), false, "catmullrom", 0.2), pts.length * 10, r, 10), m, par);
  const antara = (par, m, r, a, b) => { const A = new V(...a), B = new V(...b), o = mesh(new T3.CylinderGeometry(r, r, A.distanceTo(B), 12), m, par); o.position.copy(A).lerp(B, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize()); return o; };
  // pelat samping dari kontur 2D (x,y) tebal d, tepi membulat
  function pelat(par, m, kontur, d, bev) { const s = new T3.Shape(); const c = new T3.CatmullRomCurve3(kontur.map(([x, y]) => new V(x, y, 0)), true, "catmullrom", 0.35).getPoints(90); c.forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y))); const b = bev || 0.02, g = new T3.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelSize: b * 0.8, bevelThickness: b, bevelSegments: 4, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return mesh(g, m, par); }

  function catKarat(dasar, gelap, banyak) {
    const t = kanvas(512, 512, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { c.globalAlpha = 0.12; c.fillStyle = i % 2 ? gelap : "#ffffff"; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 70, 8 + rnd() * 24, rnd() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < banyak; i++) { const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 26; for (let j = 0; j < 9; j++) { c.globalAlpha = 0.55; c.fillStyle = ["#7a3a16", "#a8581e", "#4e2610"][j % 3]; c.beginPath(); c.arc(x + (rnd() - 0.5) * r * 1.8, y + (rnd() - 0.5) * r * 1.4, r * (0.2 + rnd() * 0.5), 0, 7); c.fill(); } c.globalAlpha = 0.28; c.fillStyle = "#8a4418"; c.fillRect(x - 4, y, 6, 30 + rnd() * 70); }
      c.globalAlpha = 1; });
    t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(1.6, 1.6); return t;
  }

  function motorRongsok() {
    const g = new T3.Group(), B = new T3.Group(); g.add(B);       // B = badan (bergetar), g = posisi
    const cat = mat("#ffffff", 0.55, { map: catKarat("#c8392c", "#7a1c14", 12), metalness: 0.15 }), krem = mat("#ffffff", 0.6, { map: catKarat("#d8cdb0", "#a09070", 9) });
    const besi = mat("#ffffff", 0.55, { map: catKarat("#8a8680", "#5a5650", 26), metalness: 0.5 }), karat = mat("#ffffff", 0.9, { map: catKarat("#8a4a22", "#5a2c12", 40) }), ban = mat("#1c1b1a", 0.95), hitam = mat("#24211f", 0.75);
    const roda = (par) => { const w = new T3.Group(); par.add(w); mesh(new T3.TorusGeometry(0.235, 0.046, 14, 48), ban, w); mesh(new T3.TorusGeometry(0.195, 0.014, 8, 40), besi, w);
      for (let i = 0; i < 36; i++) { const a = i / 36 * PI * 2, k = mesh(new T3.BoxGeometry(0.02, 0.01, 0.085), ban, w, Math.cos(a) * 0.279, Math.sin(a) * 0.279, 0); k.rotation.z = a + PI / 2; }
      const hb = mesh(new T3.CylinderGeometry(0.06, 0.06, 0.09, 24), besi, w); hb.rotation.x = PI / 2; for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, s = mesh(new T3.CylinderGeometry(0.0035, 0.0035, 0.15, 5), besi, w, Math.cos(a) * 0.125, Math.sin(a) * 0.125, (i % 2 ? 1 : -1) * 0.014); s.rotation.z = a - PI / 2; s.castShadow = false; } return w; };
    const rb = roda(B); rb.position.set(-0.56, 0.3, 0);
    // rangka + mesin
    pipa(B, hitam, 0.026, [0.43, 0.8, 0], [0.22, 0.5, 0], [-0.05, 0.45, 0], [-0.4, 0.6, 0], [-0.78, 0.68, 0]);
    for (const z of [-1, 1]) { antara(B, hitam, 0.02, [-0.12, 0.34, z * 0.07], [-0.56, 0.3, z * 0.075]); antara(B, besi, 0.016, [-0.44, 0.62, z * 0.12], [-0.54, 0.33, z * 0.11]);
      for (let i = 0; i < 9; i++) { const q = new V(-0.44, 0.62, z * 0.12).lerp(new V(-0.54, 0.33, z * 0.11), 0.15 + i * 0.075), r = mesh(new T3.TorusGeometry(0.03, 0.007, 6, 18), karat, B, q.x, q.y, q.z); r.rotation.set(PI / 2, 0, 0); } }
    mesh(P.kotakBulat(0.32, 0.2, 0.2, 0.05, 8), besi, B, -0.03, 0.31, 0); const sl = new T3.Group(); sl.position.set(0.2, 0.36, 0); sl.rotation.z = -1.35; B.add(sl);
    for (let i = 0; i < 6; i++) mesh(new T3.CylinderGeometry(0.075, 0.075, 0.012, 24), besi, sl, 0, -0.04 + i * 0.026, 0); mesh(new T3.CylinderGeometry(0.055, 0.055, 0.17, 20), hitam, sl, 0, 0.03, 0);
    for (const z of [-1, 1]) { const tb = mesh(new T3.CylinderGeometry(0.085, 0.085, 0.03, 28), karat, B, -0.05, 0.31, z * 0.11); tb.rotation.x = PI / 2; }
    // knalpot (sisi +Z) berkarat, diikat kawat
    pipa(B, karat, 0.02, [0.25, 0.32, 0.05], [0.2, 0.22, 0.12], [-0.05, 0.2, 0.15], [-0.3, 0.22, 0.16]); antara(B, karat, 0.045, [-0.3, 0.22, 0.16], [-0.82, 0.34, 0.17]); mesh(new T3.CylinderGeometry(0.03, 0.03, 0.02, 16), hitam, B, -0.83, 0.343, 0.17).rotation.z = PI / 2 - 0.2;
    for (let i = 0; i < 3; i++) { const k = mesh(new T3.TorusGeometry(0.05, 0.005, 6, 20), mat("#d8d4c8", 0.4, { metalness: 0.7 }), B, -0.52 - i * 0.014, 0.271 + i * 0.003, 0.165); k.rotation.y = PI / 2; }
    // bodi: sayap depan, tebeng samping, buntut, spakbor
    pelat(B, krem, [[0.5, 0.86], [0.4, 0.88], [0.29, 0.66], [0.2, 0.42], [0.12, 0.28], [0.2, 0.25], [0.3, 0.36], [0.41, 0.6]], 0.05, 0.02);
    for (const z of [-1, 1]) { const q = pelat(B, krem, [[0.5, 0.86], [0.38, 0.86], [0.26, 0.62], [0.17, 0.38], [0.1, 0.26], [0.2, 0.22], [0.32, 0.36], [0.45, 0.62]], 0.03, 0.012); q.position.z = z * 0.13; q.rotation.y = -z * 0.16; }
    pelat(B, cat, [[0.36, 0.66], [0.2, 0.62], [0.02, 0.6], [-0.1, 0.56], [0.0, 0.44], [0.18, 0.42], [0.3, 0.52]], 0.16, 0.05);
    pelat(B, cat, [[0.02, 0.7], [-0.3, 0.71], [-0.62, 0.73], [-0.88, 0.78], [-0.86, 0.68], [-0.66, 0.56], [-0.36, 0.46], [-0.1, 0.44], [0.0, 0.54]], 0.25, 0.07);
    const spakbor = (par, r, a0, a1, m) => { const o = mesh(new T3.TorusGeometry(r, 0.07, 8, 30, a1 - a0), m, par); o.rotation.z = a0; o.scale.z = 0.9; return o; };
    // jok sobek + busa + lakban
    const jok = mesh(P.kotakBulat(0.74, 0.11, 0.27, 0.05, 14), mat("#2a2422", 0.6), B, -0.34, 0.775, 0); { const p = jok.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + (x < -0.05 ? 0.035 * Math.min(1, (-0.05 - x) * 6) : 0)); p.setZ(i, p.getZ(i) * (x > 0.15 ? 1 - (x - 0.15) * 1.6 : 1)); } jok.geometry.computeVertexNormals(); }
    const busa = mesh(new T3.SphereGeometry(0.075, 16, 10), mat("#e8c878", 1), B, -0.24, 0.825, 0.06); busa.scale.set(1.2, 0.24, 0.7);
    for (const [x, ry] of [[-0.12, 0.4], [-0.36, -0.3]]) { const l = mesh(P.kotakBulat(0.055, 0.014, 0.25, 0.006, 4), mat("#b8bcc0", 0.35, { metalness: 0.4 }), B, x, x < -0.3 ? 0.862 : 0.838, 0.0); l.rotation.y = ry; }
    // plat nomor + lampu belakang menjuntai
    const pt = kanvas(400, 160, (c, w, h) => { c.fillStyle = "#17171a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e8e8e8"; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); teks(c, "K 4 PAL", w / 2, h / 2 + 4, 84, "#f4f4f4", w - 60); });
    const pl = mesh(new T3.BoxGeometry(0.02, 0.1, 0.24), [hitam, mat("#ffffff", 0.6, { map: pt }), hitam, hitam, hitam, hitam], B, -0.9, 0.6, 0); pl.rotation.set(0.14, 0, 0.12);
    const lb = new T3.Group(); lb.position.set(-0.9, 0.72, 0.03); B.add(lb); pipa(lb, hitam, 0.006, [0.02, 0.02, 0], [-0.03, -0.02, 0.01], [-0.04, -0.06, 0.02]); mesh(P.kotakBulat(0.05, 0.06, 0.12, 0.02, 6), mat("#b81a14", 0.25), lb, -0.04, -0.09, 0.02).rotation.x = 0.6;
    // kemudi depan (grup miring): garpu, roda, spakbor, lampu, stang, spion
    const K = new T3.Group(); K.position.set(0.44, 0.82, 0); K.rotation.z = 0.36; B.add(K);
    for (const z of [-1, 1]) antara(K, besi, 0.019, [0.0, -0.02, z * 0.075], [0.0, -0.56, z * 0.075]);
    const rd = roda(K); rd.position.set(0, -0.56, 0); const sd2 = spakbor(K, 0.28, 0.75, 2.5, cat); sd2.position.set(0, -0.56, 0); sd2.rotation.z = 0.35;
    pelat(K, cat, [[0.12, 0.12], [0.02, 0.2], [-0.09, 0.15], [-0.07, 0.0], [0.03, -0.06], [0.12, 0.0]], 0.24, 0.06);
    const lampu = new T3.Group(); lampu.position.set(0.165, 0.06, 0); lampu.rotation.set(0.22, 0, -0.35); K.add(lampu); mesh(new T3.CylinderGeometry(0.085, 0.07, 0.06, 32), besi, lampu).rotation.z = -PI / 2; const kc = mesh(new T3.SphereGeometry(0.078, 28, 14, 0, PI * 2, 0, PI / 2), new T3.MeshPhysicalMaterial({ color: lin("#f0e8c0"), roughness: 0.15, clearcoat: 1 }), lampu, 0.03, 0, 0); kc.rotation.z = -PI / 2; kc.scale.y = 0.4;
    for (const a of [0.5, 1.9, 3.6, 4.6]) antara(lampu, hitam, 0.0025, [0.062, 0.012, 0.01], [0.05, Math.cos(a) * 0.072, Math.sin(a) * 0.072]).castShadow = false;
    pipa(K, besi, 0.013, [-0.05, 0.2, 0.33], [-0.01, 0.22, 0.2], [0.0, 0.16, 0], [-0.01, 0.22, -0.2], [-0.05, 0.2, -0.33]); for (const z of [-1, 1]) antara(K, hitam, 0.021, [-0.035, 0.208, z * 0.25], [-0.055, 0.198, z * 0.36]);
    antara(K, besi, 0.006, [-0.01, 0.22, 0.2], [-0.02, 0.4, 0.26]); const s1 = mesh(new T3.SphereGeometry(0.055, 20, 14), hitam, K, -0.02, 0.43, 0.27); s1.scale.set(0.35, 0.75, 1.1); mesh(new T3.CircleGeometry(0.045, 24), mat("#b8d0e0", 0.05, { metalness: 0.9 }), K, -0.042, 0.43, 0.27).rotation.y = -PI / 2;
    antara(K, besi, 0.006, [-0.01, 0.22, -0.2], [0.06, 0.3, -0.34]);   // spion kanan tinggal tangkai
    // pedal engkol (sisi +Z) & standar tengah, pijakan
    const E = new T3.Group(); E.position.set(-0.12, 0.31, 0.135); B.add(E); antara(E, besi, 0.013, [0, 0, 0], [-0.04, 0.2, 0.03]); antara(E, hitam, 0.018, [-0.04, 0.2, 0.02], [-0.04, 0.2, 0.13]); E.rotation.z = 0.15;
    for (const z of [-1, 1]) { antara(g, hitam, 0.015, [-0.08, 0.26, z * 0.08], [-0.16, 0.015, z * 0.17]); antara(B, hitam, 0.016, [0.1, 0.23, z * 0.06], [0.1, 0.23, z * 0.24]); }
    // oli menetes
    const oli = mesh(new T3.CircleGeometry(0.17, 32), mat("#3a2c1c", 0.3, { transparent: true, opacity: 0.7 }), g, 0.02, 0.004, 0.02); oli.rotation.x = -PI / 2; oli.scale.set(0.75, 0.5, 1); oli.castShadow = false;
    g.userData = {
      hidup(t, k) { k = k || 0; B.position.set(Math.sin(t * 71) * 0.006 * k, Math.abs(Math.sin(t * 53)) * 0.014 * k, Math.sin(t * 61) * 0.005 * k); B.rotation.x = Math.sin(t * 47) * 0.02 * k; rb.rotation.z = -t * 9 * (k > 0.5 ? 1 : 0); lampu.rotation.x = 0.22 + Math.sin(t * 30) * 0.2 * k; lb.rotation.x = Math.sin(t * 23) * 0.5 * k; },
      putarRoda(d) { rb.rotation.z = -d / 0.28; rd.rotation.z = -d / 0.28; },   // d = jarak tempuh (m): kedua ban berputar tanpa selip
      engkol(w) { E.rotation.z = 0.15 + 1.35 * w; },
      pedal() { g.updateMatrixWorld(true); return E.localToWorld(new V(-0.04, 0.2, 0.085)); },
      titik: { jok: new V(-0.34, 0.84, 0), stangL: new V(0.33, 1.0, 0.31), stangR: new V(0.33, 1.0, -0.31), knalpot: new V(-0.85, 0.345, 0.17), mesin: new V(0.1, 0.45, 0) }
    };
    return g;
  }

  // ASAP: gumpalan transparan deterministik dari posisi sumber
  function asap(scene, o) {
    o = o || {}; const n = o.n || 22, grp = new T3.Group(); scene.add(grp);
    const tx = kanvas(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,.85)"); gr.addColorStop(0.5, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
    const L = []; for (let i = 0; i < n; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: lin(o.warna || "#4a4644"), transparent: true, depthWrite: false, opacity: 0 })); grp.add(s); L.push({ s, f: i / n, a: rnd() * 6.28, r: 0.6 + rnd() * 0.8 }); }
    const ar = o.arah || [-0.35, 0.75, 0.15];
    return { update(t, src, kuat) { grp.visible = kuat > 0.01; if (!grp.visible) return; for (const p of L) { const u = (t * 0.55 + p.f) % 1, q = 1 - (1 - u) * (1 - u); p.s.position.set(src.x + ar[0] * q + Math.sin(p.a + t) * 0.09 * u, src.y + ar[1] * q + Math.cos(p.a * 2 + t * 0.8) * 0.06 * u, src.z + ar[2] * q + Math.sin(p.a * 3) * 0.18 * u); p.s.scale.setScalar((0.09 + 0.5 * q) * p.r); p.s.material.opacity = 0.85 * kuat * Math.min(1, u * 8) * (1 - u); p.s.material.rotation = p.a + t * 0.5; } }, sembunyi() { grp.visible = false; } };
  }

  function paluLelang() {
    const g = new T3.Group(), kayu = mat("#7a3e1c", 0.4), terang = mat("#b87838", 0.4), emas = mat("#e0b040", 0.3, { metalness: 0.8 }), L2 = (a) => a.map(([r, y]) => new T3.Vector2(r, y));
    mesh(new T3.LatheGeometry(L2([[0, 0], [0.017, 0.004], [0.02, 0.02], [0.013, 0.06], [0.014, 0.12], [0.011, 0.24], [0, 0.25]]), 20), terang, g);
    mesh(new T3.LatheGeometry(L2([[0, -0.085], [0.044, -0.083], [0.05, -0.07], [0.05, -0.05], [0.038, -0.04], [0.038, 0.04], [0.05, 0.05], [0.05, 0.07], [0.044, 0.083], [0, 0.085]]), 32), kayu, g, 0, 0.26, 0).rotation.x = PI / 2;
    for (const z of [-0.03, 0.03]) mesh(new T3.TorusGeometry(0.039, 0.005, 8, 32), emas, g, 0, 0.26, z);
    g.userData = { genggam: 0.055, kepala: 0.26, muka: 0.085 }; return g;
  }
  function alasPalu() { const g = new T3.Group(); mesh(new T3.LatheGeometry([[0, 0], [0.1, 0], [0.105, 0.008], [0.095, 0.02], [0.095, 0.03], [0.085, 0.036], [0, 0.036]].map(([r, y]) => new T3.Vector2(r, y)), 40), mat("#6a3418", 0.4), g); g.userData = { atas: 0.036 }; return g; }

  function plangNomor(no, o) {
    o = o || {}; const g = new T3.Group(), wr = o.warna || "#d8302a", kayu = mat("#b87838", 0.5), R = 0.135, y = 0.3;
    mesh(new T3.CylinderGeometry(0.012, 0.015, 0.2, 14), kayu, g, 0, 0.1, 0);
    const tx = kanvas(512, 512, (c, w) => { c.fillStyle = wr; c.fillRect(0, 0, w, w); c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(256, 256, 205, 0, 7); c.fill(); c.strokeStyle = wr; c.lineWidth = 8; c.beginPath(); c.arc(256, 256, 186, 0, 7); c.stroke(); teks(c, String(no), 256, 268, 230, "#1a1a1a", 320); });
    mesh(new T3.CylinderGeometry(R, R, 0.016, 48), mat(wr, 0.5), g, 0, y, 0).rotation.x = PI / 2;
    for (const z of [1, -1]) { const m = mesh(new T3.CircleGeometry(R * 0.985, 48), mat("#ffffff", 0.6, { map: tx }), g, 0, y, z * 0.0086); if (z < 0) m.rotation.y = PI; m.castShadow = false; }
    g.userData = { genggam: 0.07, pusat: y }; return g;
  }
  function papanTawaran(o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 1.3, H = o.tinggi || 0.95, F = o.kaki == null ? 0.85 : o.kaki, pw = 1024, ph = Math.round(1024 * H / W), kayu = mat("#6a4224", 0.7), q = Math.min(1, W);
    const tx = kanvas(pw, ph, () => {}), c = tx.userData.x, mk = mat("#ffffff", 0.7, { map: tx, emissive: new T3.Color(0, 0, 0), emissiveMap: tx });
    const D = new T3.Group(); D.position.y = F + H / 2; g.add(D); mesh(new T3.BoxGeometry(W, H, 0.04), [kayu, kayu, kayu, kayu, mk, kayu], D);
    for (const s of [-1, 1]) { mesh(new T3.BoxGeometry(W + 0.1 * q, 0.06 * q, 0.07), kayu, D, 0, s * H / 2, 0); mesh(new T3.BoxGeometry(0.06 * q, H, 0.07), kayu, D, s * W / 2, 0, 0); mesh(new T3.BoxGeometry(0.055, F + H * 0.6, 0.05), kayu, g, s * W * 0.38, (F + H * 0.6) / 2, -0.07); }
    if (F > 0.2) mesh(new T3.BoxGeometry(W * 0.76, 0.05, 0.04), kayu, g, 0, F * 0.35, -0.07);
    let kunci = "";
    function set(n) { n = n || {}; const key = JSON.stringify(n); if (key === kunci) return; kunci = key; const mr = n.merah;
      c.fillStyle = mr ? "#c8201a" : "#1f5a3a"; c.fillRect(0, 0, pw, ph); c.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 12; i++) { c.save(); c.translate(pw / 2, ph * 0.55); c.rotate(i * PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(pw, -90); c.lineTo(pw, 90); c.fill(); c.restore(); }
      c.fillStyle = mr ? "#7a0c0a" : "#123a24"; c.fillRect(0, 0, pw, ph * 0.2); teks(c, n.judul || "TAWARAN", pw / 2, ph * 0.105, ph * 0.125, "#ffe9a8", pw * 0.9);
      teks(c, n.angka || "1.000", pw / 2, ph * 0.5, ph * 0.36, mr ? "#ffe020" : "#ffffff", pw * 0.92, mr ? "#4a0604" : "#0c2818");
      if (n.nama) { const px = ph * 0.13; c.font = "900 " + px + "px Arial Black, Arial"; const w2 = Math.min(pw * 0.86, c.measureText(n.nama).width + 70); c.fillStyle = "#ffd21a"; c.beginPath(); c.roundRect((pw - w2) / 2, ph * 0.74, w2, ph * 0.2, 24); c.fill(); teks(c, n.nama, pw / 2, ph * 0.845, px, "#1a1a1a", pw * 0.8); }
      const e = mr ? 0.22 : 0.1; mk.emissive.setRGB(e, e, e); tx.needsUpdate = true; }
    set({}); g.userData = { set, papan: D, denyut(k) { D.scale.setScalar(1 + 0.12 * k); D.rotation.z = 0.04 * k; }, tengah: new V(0, F + H / 2, 0) }; return g;
  }

  function uangPajang() {
    const g = new T3.Group(), k = mat("#7a4a28", 0.5); mesh(P.kotakBulat(0.3, 0.03, 0.1, 0.01, 6), k, g, 0, 0.015, 0); mesh(new T3.BoxGeometry(0.27, 0.02, 0.012), k, g, 0, 0.038, 0.016); mesh(new T3.BoxGeometry(0.27, 0.07, 0.012), k, g, 0, 0.06, -0.014);
    const u = P.uang(); u.scale.setScalar(1.7); u.rotation.x = PI / 2 - 0.12; u.position.set(0, 0.115, 0.002); g.add(u); g.userData = { uang: u, tengah: new V(0, 0.115, 0) }; return g;
  }
  function tumpukanNota(n) {
    const g = new T3.Group(), nilai = ["150.000", "85.000", "210.000", "120.000", "95.000", "175.000"];
    for (let i = 0; i < (n || 6); i++) { const tx = kanvas(300, 440, (c, w, h) => { c.fillStyle = ["#fffdf2", "#fff3e0", "#f4faff"][i % 3]; c.fillRect(0, 0, w, h); teks(c, "NOTA BENGKEL", w / 2, 46, 34, "#22408a", w - 30); c.strokeStyle = "#8aa0c8"; c.lineWidth = 2; for (let y = 90; y < 300; y += 38) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); } ["busi", "oli", "rantai", "karburator", "kampas"].forEach((s, j) => { c.font = "italic 26px Arial"; c.fillStyle = "#333"; c.textAlign = "left"; c.fillText(s, 28, 116 + j * 38); }); teks(c, "Rp" + nilai[i % 6], w / 2, 345, 54, "#c8201a", w - 30); c.save(); c.translate(200, 250); c.rotate(-0.35); c.strokeStyle = "rgba(30,140,60,.75)"; c.lineWidth = 6; c.strokeRect(-70, -30, 140, 60); teks(c, "LUNAS", 0, 2, 38, "rgba(30,140,60,.8)"); c.restore(); });
      const m = mesh(new T3.PlaneGeometry(0.12, 0.176), mat("#ffffff", 0.9, { map: tx, side: T3.DoubleSide }), g, (i % 3 - 1) * 0.07, 0.003 + i * 0.004, ((i * 7) % 5 - 2) * 0.022); m.rotation.set(-PI / 2, 0, ((i * 37) % 11 - 5) * 0.07); }
    return g;
  }
  function kunciInggris() { const g = new T3.Group(), b = mat("#b8bcc2", 0.35, { metalness: 0.75 }); mesh(P.kotakBulat(0.022, 0.2, 0.012, 0.005, 6), b, g, 0, 0.1, 0); for (const s of [-1, 1]) mesh(P.kotakBulat(0.022, 0.06, 0.016, 0.006, 4), b, g, s * 0.024, 0.232, 0).rotation.z = -s * 0.2; mesh(P.kotakBulat(0.064, 0.026, 0.016, 0.006, 4), b, g, 0, 0.204, 0); mesh(new T3.TorusGeometry(0.012, 0.005, 8, 18), b, g, 0, -0.004, 0); g.userData = { genggam: 0.05, ujung: 0.25 }; return g; }

  function timbangan() {
    const g = new T3.Group(), emas = mat("#e0b040", 0.28, { metalness: 0.85, side: T3.DoubleSide }), H = 1.25, L = 0.62, L2 = (a) => a.map(([r, y]) => new T3.Vector2(r, y));
    mesh(new T3.LatheGeometry(L2([[0, 0], [0.3, 0], [0.31, 0.03], [0.22, 0.06], [0.06, 0.1], [0.035, 0.2], [0.03, H - 0.06], [0.06, H - 0.03], [0.03, H + 0.04], [0.05, H + 0.1], [0, H + 0.14]]), 40), emas, g);
    const lg = new T3.Group(); lg.position.set(0, H, 0.06); g.add(lg); antara(lg, emas, 0.02, [-L, 0, 0], [L, 0, 0]); mesh(new T3.SphereGeometry(0.05, 24, 16), emas, lg); const pk = {};
    for (const [s, sx] of [["L", -1], ["R", 1]]) { const t = new T3.Group(); t.position.set(sx * L, 0, 0); lg.add(t); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; antara(t, emas, 0.005, [0, 0, 0], [Math.cos(a) * 0.26, -0.55, Math.sin(a) * 0.26]); } mesh(new T3.LatheGeometry(L2([[0, -0.6], [0.2, -0.59], [0.29, -0.55], [0.3, -0.545], [0.2, -0.575], [0, -0.585]]), 44), emas, t); pk[s] = t; }
    g.userData = { miring(a) { lg.rotation.z = a; pk.L.rotation.z = pk.R.rotation.z = -a; }, taruh(s, o) { o.position.set(0, -0.583, 0); pk[s].add(o); }, pk }; return g;
  }
  function balokRugi(t, o) {
    o = o || {}; const g = new T3.Group(), W = o.w || 0.4, H = o.h || 0.34, D = o.d || 0.26, pw = 512, ph = Math.round(512 * H / W), wr = o.warna || "#c8201a";
    const tx = kanvas(pw, ph, (c, w, h) => { c.fillStyle = wr; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28); const b = t.split("\n"); b.forEach((s, i) => teks(c, s, w / 2, h * (b.length > 1 ? 0.3 + 0.4 * i : 0.5), Math.min(h * 0.75 / b.length, 190), "#fff8e0", w - 60, "rgba(0,0,0,.45)")); });
    const m = mat(wr, 0.5); mesh(new T3.BoxGeometry(W, H, D), [m, m, m, m, mat("#ffffff", 0.5, { map: tx }), m], g, 0, H / 2, 0); return g;
  }
  function hpSlot() {
    const g = P.hp(), tx = kanvas(300, 600, () => {}), c = tx.userData.x; let l = null; g.traverse((m) => { if (m.isMesh && m.geometry.type === "PlaneGeometry") l = m; }); l.material = new T3.MeshBasicMaterial({ map: tx, toneMapped: false });
    const S = ["7", "★", "♦", "♣", "7", "♥"], W = ["#ff3a3a", "#ffb01a", "#1a8ae0", "#1aa85a", "#ff3a3a", "#ff4a98"]; let kunci = "";
    function set(n) { n = n || {}; const k = JSON.stringify(n); if (k === kunci) return; kunci = k; const gr = c.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#3a0a5a"); gr.addColorStop(1, "#12041e"); c.fillStyle = gr; c.fillRect(0, 0, 300, 600); teks(c, "SLOT", 150, 70, 60, "#ffd21a", 260, "#7a2a00");
      c.fillStyle = "#fff8e8"; c.fillRect(16, 140, 268, 150); for (let i = 0; i < 3; i++) { const p = n.kalah ? i : (n.putar || 0) * (3 + i) * 6, f = p % 1, j = Math.floor(p) + i * 2 + 1; c.save(); c.beginPath(); c.rect(20 + i * 89, 144, 82, 142); c.clip(); for (const d of [-1, 0, 1]) { const q = ((j + d) % 6 + 6) % 6; teks(c, S[q], 61 + i * 89, 218 + (d + f) * 120, 84, W[q]); } c.restore(); c.strokeStyle = "#c88a1a"; c.lineWidth = 6; c.strokeRect(18 + i * 89, 142, 86, 146); }
      if (n.kalah) teks(c, "KALAH!", 150, 360, 70, "#ff3a3a", 270, "#ffffff"); c.fillStyle = "#e8403a"; c.beginPath(); c.roundRect(24, 430, 252, 96, 26); c.fill(); teks(c, "PASANG LAGI?", 150, 480, 38, "#fff", 220); tx.needsUpdate = true; }
    set({}); g.userData.set = set; return g;
  }
  function bingkaiRetak() {
    const g = new T3.Group(), W = 0.36, H = 0.28, ky = mat("#8a5a34", 0.5);
    const tx = kanvas(720, 560, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#f8c0a0"); gr.addColorStop(1, "#e88a8a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe8b0"; c.beginPath(); c.arc(w / 2, 220, 120, 0, 7); c.fill();
      for (const [x, wr, sx] of [[250, "#4a3a5a", 1], [470, "#6a2a4a", -1]]) { c.fillStyle = wr; c.beginPath(); c.arc(x, 250, 76, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, 500, 120, 180, 0, 0, 7); c.fill(); if (sx < 0) { c.beginPath(); c.ellipse(x, 300, 88, 120, 0, 0, 7); c.fill(); } }
      c.lineJoin = "round"; for (const [a, l] of [["rgba(255,255,255,.95)", 12], ["rgba(60,40,40,.9)", 5]]) { c.strokeStyle = a; c.lineWidth = l; c.beginPath(); c.moveTo(380, 0); [[340, 90], [400, 170], [345, 260], [395, 350], [350, 450], [375, 560]].forEach((p) => c.lineTo(...p)); for (const [x, y, x2, y2] of [[400, 170, 560, 120], [345, 260, 180, 300], [395, 350, 540, 420], [350, 450, 220, 520]]) { c.moveTo(x, y); c.lineTo(x2, y2); } c.stroke(); } });
    mesh(new T3.BoxGeometry(W, H, 0.012), [ky, ky, ky, ky, mat("#ffffff", 0.25, { map: tx }), ky], g, 0, H / 2 + 0.03, 0);
    for (const s of [-1, 1]) { mesh(P.kotakBulat(W + 0.06, 0.032, 0.032, 0.008, 4), ky, g, 0, H / 2 + 0.03 + s * H / 2, 0); mesh(P.kotakBulat(0.032, H + 0.03, 0.032, 0.008, 4), ky, g, s * (W / 2 + 0.005), H / 2 + 0.03, 0); }
    const sl = new T3.MeshStandardMaterial({ color: lin("#e8e0b8"), roughness: 0.4, transparent: true, opacity: 0.8 }); for (const [x, y, r] of [[0.005, 0.24, 0.5], [0.01, 0.16, -0.4], [0.0, 0.085, 0.35]]) { const t = mesh(new T3.PlaneGeometry(0.11, 0.034), sl, g, x, y, 0.0085); t.rotation.z = r; t.castShadow = false; }
    mesh(new T3.BoxGeometry(0.06, 0.24, 0.012), ky, g, 0, 0.13, -0.06).rotation.x = 0.4; return g;
  }
  Object.assign(P, { motorRongsok, asap, paluLelang, alasPalu, plangNomor, papanTawaran, uangPajang, tumpukanNota, kunciInggris, timbangan, balokRugi, hpSlot, bingkaiRetak });
})();
