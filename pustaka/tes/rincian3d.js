// ==========================================================================
// RINCIAN3D.JS — pemadat set (pustaka bersama): lantai paving, rumput berumpun, umbul-umbul, tiang + kabel listrik, batu, pot. Deterministik.
//   Rincian.paving(par, {x,z,lebar,dalam,warna}) · rumput(par, [[x,z],...], {n,tinggi}) · umbul(par, A, B, {turun,n}) · tiang(par, x, z, t) · kabel(par, A, B, turun) · batu(par, titik) · balok(par, ...)
//   Rincian.halamanBalai(scene, asal) -> halaman SetKampung.balaiRT versi padat { grup, update(t) }
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), mat = (h, o) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: 0.9 }, o || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

  function texPaving(rep, W) {
    const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d"), n = 8, s = 1024 / n;
    g.fillStyle = W.nat; g.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < n * 2; j++) for (let i = -1; i < n; i++) {
      const x = i * s + (j % 2) * s / 2, y = j * s / 2, d = (rnd() - 0.5) * 22, k = new T3.Color(W.bata).offsetHSL(0, 0, d / 255); g.fillStyle = "#" + k.getHexString();
      const draw = (xx) => { g.beginPath(); const r = 10, a = xx + 4, b = y + 4, w = s - 8, h = s / 2 - 8; g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + h, r); g.arcTo(a + w, b + h, a, b + h, r); g.arcTo(a, b + h, a, b, r); g.arcTo(a, b, a + w, b, r); g.fill(); if (rnd() < 0.14) { g.strokeStyle = W.nat; g.lineWidth = 2; g.beginPath(); g.moveTo(a + w * 0.2, b + h * 0.2); g.lineTo(a + w * 0.45, b + h * 0.55); g.lineTo(a + w * 0.4, b + h * 0.9); g.stroke(); } };
      draw(x); if (x + s > 1024) draw(x - 1024);
    }
    const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(...rep); return t;
  }
  function paving(par, o) {
    o = Object.assign({ x: 0, z: 0, lebar: 14, dalam: 6, y: 0.004, bata: "#c9a684", nat: "#5a4348" }, o); const m = new T3.MeshStandardMaterial({ map: texPaving([o.lebar / 2.2, o.dalam / 2.2], o), roughness: 0.95 });
    const p = mk(new T3.PlaneGeometry(o.lebar, o.dalam), m, par, o.x, o.y, o.z); p.rotation.x = -PI / 2; p.castShadow = false;
    const tp = mat("#8d8794"); for (const [w, d, x, z] of [[o.lebar, 0.14, o.x, o.z + o.dalam / 2], [0.14, o.dalam, o.x - o.lebar / 2, o.z], [0.14, o.dalam, o.x + o.lebar / 2, o.z]]) mk(new T3.BoxGeometry(w, 0.12, d), tp, par, x, 0.03, z);
    return p;
  }
  // rumput: tiap rumpun beberapa bilah segitiga melengkung (1 InstancedMesh)
  function rumput(par, titik, o) {
    o = Object.assign({ n: 7, tinggi: 0.34, sebar: 0.16 }, o); const g = new T3.BufferGeometry(), w = 0.022;
    g.setAttribute("position", new T3.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * 0.7, 0.5, 0.05, w * 0.7, 0.5, 0.05, 0, 1, 0.2], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]); g.computeVertexNormals();
    const N = titik.length * o.n, im = new T3.InstancedMesh(g, mat("#ffffff", { side: T3.DoubleSide }), N), D = new T3.Object3D(), W = ["#2f9a2c", "#4cb83a", "#1f7f2a", "#74cf46"].map(lin); let i = 0;
    for (const [x, z, s] of titik) for (let k = 0; k < o.n; k++) { D.position.set(x + (rnd() - 0.5) * o.sebar * 2, 0, z + (rnd() - 0.5) * o.sebar * 2); D.rotation.set((rnd() - 0.5) * 0.5, rnd() * PI * 2, (rnd() - 0.5) * 0.4); const h = o.tinggi * (0.6 + rnd() * 0.8) * (s || 1); D.scale.set(1.2 * (s || 1), h, h); D.updateMatrix(); im.setMatrixAt(i, D.matrix); im.setColorAt(i++, W[Math.floor(rnd() * 4)]); }
    im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; im.userData.tanpaTinta = true; par.add(im); return im;   // instanced dilewati pass tinta
  }
  const lengkung = (A, B, turun) => new T3.QuadraticBezierCurve3(A, A.clone().add(B).multiplyScalar(0.5).add(new V(0, -turun * 2, 0)), B);
  function kabel(par, A, B, turun, tebal) { return mk(new T3.TubeGeometry(lengkung(A, B, turun || 0.4), 24, tebal || 0.014, 5), mat("#15151c"), par); }
  function umbul(par, A, B, o) {
    o = Object.assign({ turun: 0.45, n: 14, w: 0.3, h: 0.42 }, o); kabel(par, A, B, o.turun, 0.01); const L = lengkung(A, B, o.turun), W = ["#e8322a", "#ffd21a", "#2a7ad8", "#25a85a", "#f07a1a", "#ffffff"], out = [];
    const s = new T3.Shape(); s.moveTo(-o.w / 2, 0); s.lineTo(o.w / 2, 0); s.lineTo(0, -o.h); const g = new T3.ShapeGeometry(s), M = W.map((w) => mat(w, { side: T3.DoubleSide }));
    for (let i = 0; i < o.n; i++) { const p = L.getPoint((i + 0.5) / o.n), d = L.getTangent((i + 0.5) / o.n), m = mk(g, M[i % 6], par, p.x, p.y, p.z); m.rotation.y = -Math.atan2(d.z, d.x); m.userData.f = i * 1.7; out.push(m); }
    return out;
  }
  function tiang(par, x, z, t) { const g = new T3.Group(); g.position.set(x, 0, z); par.add(g); mk(new T3.CylinderGeometry(0.07, 0.1, t, 10), mat("#5a5560"), g, 0, t / 2, 0); mk(new T3.BoxGeometry(1.3, 0.09, 0.09), mat("#4a3a34"), g, 0, t - 0.4, 0); for (const a of [-0.55, 0, 0.55]) mk(new T3.CylinderGeometry(0.035, 0.05, 0.14, 8), mat("#e8e4dc"), g, a, t - 0.28, 0); mk(new T3.BoxGeometry(0.3, 0.42, 0.22), mat("#e8b41a"), g, 0, t * 0.42, 0.14); return g; }
  function batu(par, titik) { const m = [mat("#8b8790", { flatShading: true }), mat("#a39c9a", { flatShading: true })]; titik.forEach(([x, z, s], i) => { const b = mk(new T3.IcosahedronGeometry(0.13 * (s || 1), 0), m[i % 2], par, x, 0.05 * (s || 1), z); b.rotation.set(rnd() * 3, rnd() * 3, 0); b.scale.y = 0.65; }); }
  function pot(par, x, z, s) { s = s || 1; mk(new T3.CylinderGeometry(0.2 * s, 0.14 * s, 0.32 * s, 14), mat("#c8582a"), par, x, 0.16 * s, z); mk(new T3.TorusGeometry(0.2 * s, 0.025 * s, 6, 18), mat("#a8451f"), par, x, 0.32 * s, z).rotation.x = PI / 2; for (let i = 0; i < 4; i++) mk(new T3.IcosahedronGeometry(0.16 * s, 1), mat(["#2f8f34", "#45a83e"][i % 2], { flatShading: true }), par, x + (rnd() - 0.5) * 0.2 * s, (0.44 + rnd() * 0.16) * s, z + (rnd() - 0.5) * 0.2 * s); for (let i = 0; i < 5; i++) mk(new T3.SphereGeometry(0.045 * s, 8, 6), mat(["#ff4a6a", "#ffd21a"][i % 2]), par, x + (rnd() - 0.5) * 0.34 * s, (0.55 + rnd() * 0.12) * s, z + 0.1 * s + rnd() * 0.06); }
  function peti(par, x, z, ry, n) { for (let i = 0; i < (n || 1); i++) { const g = new T3.Group(); g.position.set(x, i * 0.36, z); g.rotation.y = ry + i * 0.25; par.add(g); const k = mat("#b5793e"), k2 = mat("#8f5a2c"); mk(new T3.BoxGeometry(0.5, 0.34, 0.4), k2, g, 0, 0.17, 0); for (let j = 0; j < 3; j++) for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.54, 0.08, 0.02), k, g, 0, 0.06 + j * 0.11, s * 0.205); } }

  // warung kecil: lapak kayu, awning garis, sachet gantung, stoples, papan nama (menghadap +Z lokal)
  function kvs(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; }
  const papanNama = (teks, bg, fg) => kvs(768, 160, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = fg; c.font = "900 92px 'Arial Black',Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(teks, w / 2, h / 2 + 4, w - 60); });
  const awning = (a, b, n) => kvs(512, 128, (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i * w) / n, 0, w / n + 1, h); } });
  function warung(par, x, z, ry) {
    const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; par.add(g); const ky = mat("#9a6236"), tua = mat("#6e4426"), W6 = ["#e8322a", "#ffd21a", "#2a7ad8", "#25a85a", "#f07a1a", "#e84aa0"].map((w) => mat(w));
    mk(new T3.BoxGeometry(2.4, 0.9, 0.7), ky, g, 0, 0.45, 0.3); mk(new T3.BoxGeometry(2.5, 0.06, 0.85), tua, g, 0, 0.93, 0.34); mk(new T3.BoxGeometry(2.4, 2.2, 0.06), mat("#e8c98a"), g, 0, 1.1, -0.6); for (const s of [-1, 1]) { mk(new T3.BoxGeometry(0.09, 2.4, 0.09), tua, g, s * 1.18, 1.2, 0.6); mk(new T3.BoxGeometry(0.06, 2.1, 1.1), mat("#d8b878"), g, s * 1.2, 1.05, -0.05); }
    const at = mk(new T3.BoxGeometry(2.8, 0.05, 1.5), mat("#ffffff", { map: awning("#e8322a", "#ffffff", 10) }), g, 0, 2.42, 0.35); at.rotation.x = 0.28; for (let j = 0; j < 2; j++) { mk(new T3.BoxGeometry(2.2, 0.05, 0.3), tua, g, 0, 1.3 + j * 0.42, -0.42); for (let i = 0; i < 9; i++) mk(new T3.CylinderGeometry(0.08, 0.08, 0.2, 10), W6[(i + j) % 6], g, -0.95 + i * 0.24, 1.43 + j * 0.42, -0.42); }
    for (let i = 0; i < 13; i++) mk(new T3.BoxGeometry(0.11, 0.34, 0.02), W6[(i * 5) % 6], g, -1.02 + i * 0.17, 1.98, 0.75); for (let i = 0; i < 4; i++) { mk(new T3.CylinderGeometry(0.1, 0.1, 0.22, 12), mat("#cfe6ea"), g, -0.8 + i * 0.36, 1.07, 0.5); mk(new T3.CylinderGeometry(0.105, 0.105, 0.04, 12), W6[i], g, -0.8 + i * 0.36, 1.2, 0.5); }
    mk(new T3.BoxGeometry(2.0, 0.42, 0.04), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? mat("#ffffff", { map: papanNama("WARUNG BU TINI", "#ffd21a", "#8a1a12") }) : tua)), g, 0, 2.78, 0.95); mk(new T3.BoxGeometry(1.5, 0.06, 0.28), ky, g, 0, 0.45, 1.25); for (const s of [-0.65, 0.65]) mk(new T3.BoxGeometry(0.06, 0.45, 0.24), tua, g, s, 0.22, 1.25); return g;
  }
  function gerobak(par, x, z, ry, teks) {
    const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; par.add(g); const b = mat("#2a7ad8"), k = mat("#9a6236");
    mk(new T3.BoxGeometry(1.5, 0.62, 0.75), b, g, 0, 0.75, 0); mk(new T3.BoxGeometry(1.6, 0.06, 0.85), k, g, 0, 1.08, 0); mk(new T3.BoxGeometry(1.0, 0.62, 0.6), mat("#d6eef2", { transparent: true, opacity: 0.55 }), g, 0.2, 1.42, 0); for (const s of [-0.7, 0.7]) for (const q of [-0.34, 0.34]) mk(new T3.BoxGeometry(0.05, 1.0, 0.05), k, g, s, 1.58, q);
    const at = mk(new T3.BoxGeometry(1.9, 0.06, 1.2), mat("#ffffff", { map: awning("#2a9a5a", "#fff6d8", 8) }), g, 0, 2.1, 0); at.rotation.x = 0.1; mk(new T3.BoxGeometry(1.36, 0.36, 0.02), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? mat("#ffffff", { map: papanNama(teks || "BAKSO", "#fff4d0", "#c8201a") }) : b)), g, 0, 0.76, 0.39);
    for (const s of [-0.42, 0.42]) { const r = mk(new T3.TorusGeometry(0.3, 0.045, 8, 22), mat("#1c1a22"), g, s, 0.32, 0.42); for (let i = 0; i < 3; i++) { const j = mk(new T3.CylinderGeometry(0.015, 0.015, 0.56, 5), mat("#c8c4bc"), g, s, 0.32, 0.42); j.rotation.z = (i * PI) / 3; } } mk(new T3.CylinderGeometry(0.2, 0.17, 0.24, 14), mat("#c2c6cc"), g, -0.5, 1.22, 0.1); for (const q of [-0.3, 0.3]) { const t = mk(new T3.CylinderGeometry(0.025, 0.025, 0.7, 6), k, g, -1.05, 0.95, q); t.rotation.z = PI / 2; } return g;
  }
  function jemuran(par, x, z, ry) { const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; par.add(g); for (const s of [-1.4, 1.4]) mk(new T3.CylinderGeometry(0.04, 0.05, 2.1, 8), mat("#c8a65a"), g, s, 1.05, 0); kabel(g, new V(-1.4, 2, 0), new V(1.4, 2, 0), 0.06, 0.01); const B = []; [["#e8322a", -1.0, 0.5, 0.6], ["#ffffff", -0.4, 0.42, 0.5], ["#2a7ad8", 0.2, 0.55, 0.85], ["#ffd21a", 0.95, 0.5, 0.55]].forEach(([w, a, l, h]) => { const q = new T3.Group(); q.position.set(a, 1.93, 0); g.add(q); mk(new T3.PlaneGeometry(l, h), mat(w, { side: T3.DoubleSide }), q, 0, -h / 2, 0); B.push(q); }); g.userData.kain = B; return g; }

  function halamanBalai(scene, asal) {
    const G = new T3.Group(); G.position.copy(asal); scene.add(G);
    paving(G, { x: 0, z: 4.45, lebar: 9.4, dalam: 5.2 });
    const r = []; for (let i = 0; i < 46; i++) r.push([-8 + i * 0.36, 7.22 + (rnd() - 0.5) * 0.3, 1.1]); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) r.push([s * (4.85 + rnd() * 1.6), 1.2 + rnd() * 5.8, 0.9]); for (let i = 0; i < 18; i++) r.push([(rnd() < 0.5 ? -1 : 1) * (3.9 + rnd() * 2.6), -1.9 + rnd() * 1.6, 1]); rumput(G, r);
    batu(G, [[-4.95, 2.4], [-5.2, 4.1, 1.4], [5.0, 3.2, 1.2], [5.3, 5.6], [-4.9, 6.2, 0.8], [4.95, 6.6, 1.5]]);
    const t1 = [-4.75, 2.35], t2 = [4.75, 2.35], t3 = [-4.75, 6.85], t4 = [4.75, 6.85], ty = 3.5; for (const [x, z] of [t1, t2, t3, t4]) mk(new T3.CylinderGeometry(0.035, 0.045, ty, 8), mat("#d8b45a"), G, x, ty / 2, z);
    const DP = new T3.Group(); G.add(DP); const P = ([x, z]) => new V(x, ty - 0.05, z), B = [...umbul(G, P(t1), P(t3), { n: 11 }), ...umbul(G, P(t2), P(t4), { n: 11 }), ...umbul(DP, P(t3), P(t4), { n: 20, turun: 0.5 })];
    const a = tiang(G, -7.4, 8.6, 6.2), b = tiang(G, 7.4, 8.6, 6.2); for (const x of [-0.55, 0, 0.55]) { kabel(DP, new V(-7.4 + x, 6.0, 8.6), new V(7.4 + x, 6.0, 8.6), 0.6); kabel(DP, new V(7.4 + x, 6.0, 8.6), new V(20 + x, 6.2, 9), 0.6); kabel(DP, new V(-7.4 + x, 6.0, 8.6), new V(-20 + x, 6.2, 9), 0.6); }
    pot(G, -3.9, 1.95); pot(G, 3.9, 1.95); pot(G, -4.4, 5.2, 0.9); pot(G, 4.4, 4.6, 0.9); peti(G, 3.2, -0.6, 0.2, 3); peti(G, 2.75, -0.95, -0.3, 2); peti(G, 4.25, 2.7, 0.5, 2);
    warung(G, -3.5, 8.0, PI - 0.1); gerobak(G, 2.7, 8.0, PI + 0.15, "BAKSO"); const JM = jemuran(G, -0.4, 9.6, 0.1);
    const AY = window.Hewan ? [Hewan.ayam({ warna: "#c8582a" }), Hewan.ayam({ warna: "#f4efe2" })] : []; AY.forEach((a) => DP.add(a.root)); if (window.Properti && Properti.motorRongsok) { const m = Properti.motorRongsok(); m.position.set(-5.5, 0, 3.4); m.rotation.y = 0.9; G.add(m); }
    return { grup: G, depan: DP, ayam: AY, update(t) { JM.userData.kain.forEach((q, i) => (q.rotation.x = 0.14 * Math.sin(t * 1.8 + i))); AY.forEach((a, i) => { const jl = t * 0.05 + i * 0.4, sw = Math.sin(jl * 6); a.root.position.set(i ? -1.55 + 0.1 * sw : 0.1 + 0.12 * sw, 0, i ? 2.45 : 2.62); a.root.rotation.y = (i ? 1.2 : -0.9) + 0.4 * sw; a.update(t + i * 1.3, { mode: "patuk" }); }); B.forEach((m) => (m.rotation.x = 0.16 * Math.sin(t * 2.1 + m.userData.f))); } };
  }
  window.Rincian = { warung, gerobak, jemuran, paving, rumput, umbul, kabel, tiang, batu, pot, peti, halamanBalai };
})();
