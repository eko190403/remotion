// ==========================================================================
// PROPERTI-HELM3D.JS — properti jalanan (pustaka bersama). Pasang setelah properti3d.js. Menambah ke window.Properti:
//   helm({ r, warna, garis, teks, sub }) -> Group, asal = pusat kepala (tempel ke k.J.tengkorak). Tulisan teks/sub di BELAKANG (-Z).
//        Properti.tempelHelm(helm, k) salin transform tengkorak tokoh ke helm (helm berdiri sendiri di scene).
//   polisiTidur({ panjang })  gundukan belang kuning-hitam, memanjang di sumbu Z, asal di lantai.
//   jokPapan({ panjang })     papan kayu sambungan jok motorRongsok (tambahkan ke motor: motor.add(jokPapan())). Atas papan y=.82, x -.66 .. -.66-panjang.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

  function helm(o) {
    o = o || {}; const g = new T3.Group(), r = o.r || 0.31, C = new T3.Group(); g.add(C); C.rotation.x = o.miring == null ? -0.42 : o.miring; C.position.y = r * 0.07;
    const TB = 1.6;
    // cangkang: warna dasar + satu garis tengah dari depan ke belakang (u .25 = depan +Z, .75 = belakang)
    const tx = kanvas(1024, 256, (c, w, h) => { c.fillStyle = o.warna || "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = o.garis || "#1a1a1e";  });
    mesh(new T3.SphereGeometry(r, 48, 24, 0, PI * 2, 0, TB), new T3.MeshStandardMaterial({ map: tx, roughness: 0.3, side: T3.DoubleSide }), C);
    const lis = mesh(new T3.TorusGeometry(r * Math.sin(TB), r * 0.045, 10, 64), mat("#1a1a1e", 0.6), C, 0, r * Math.cos(TB), 0); lis.rotation.x = PI / 2;
    // pet depan (cincin miring sebagian)
    mesh(new T3.CylinderGeometry(r * 1.0, r * 1.22, r * 0.12, 40, 1, true, -0.95, 1.9), mat("#1a1a1e", 0.5, { side: T3.DoubleSide }), C, 0, r * Math.cos(TB) - r * 0.05, 0);
    // tulisan belakang (stiker melengkung)
    if (o.teks) {
      const tt = kanvas(1024, 400, (c, w, h) => {
        c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
        const tulis = (s, y, px, isi) => { c.font = `900 ${px}px "Arial Black", Impact, sans-serif`; let f = px; while (c.measureText(s).width > w * 0.94) { f -= 4; c.font = `900 ${f}px "Arial Black", Impact, sans-serif`; } c.lineWidth = f * 0.2; c.strokeStyle = "#ffffff"; c.strokeText(s, w / 2, y); c.fillStyle = isi; c.fillText(s, w / 2, y); };
        tulis(o.teks, 140, 170, "#d8201a"); if (o.sub) tulis(o.sub, 310, 120, "#141418");
      });
      mesh(new T3.SphereGeometry(r * 1.008, 48, 16, PI * 1.5 - 1.15, 2.3, 0.5, 0.95), new T3.MeshStandardMaterial({ map: tt, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), C).castShadow = false;
    }
    g.userData = { r };
    return g;
  }
  const _q = new T3.Quaternion(), _s = new V();
  function tempelHelm(h, k) { const kp = k.J.tengkorak; kp.updateWorldMatrix(true, false); kp.matrixWorld.decompose(h.position, h.quaternion, _s); h.scale.copy(_s); }

  function polisiTidur(o) {
    o = o || {}; const g = new T3.Group(), Pj = o.panjang || 2.4;
    const tx = kanvas(512, 64, (c, w, h) => { c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffcf1a"; for (let x = -64; x < w; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 64, 0); c.lineTo(x + 32, 0); c.fill(); } });
    tx.wrapS = T3.RepeatWrapping; tx.repeat.set(Pj / 1.2, 1);
    const b = mesh(P.kotakBulat(Pj, 0.1, 0.36, 0.045, 10), new T3.MeshStandardMaterial({ map: tx, roughness: 0.8 }), g, 0, 0.0, 0); b.rotation.y = PI / 2;
    return g;
  }

  function jokPapan(o) {
    o = o || {}; const g = new T3.Group(), Pj = o.panjang || 0.8, kayu = kanvas(256, 64, (c, w, h) => { c.fillStyle = "#a8743e"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,50,20,.45)"; c.lineWidth = 2; for (let y = 6; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 2); c.stroke(); } });
    const x0 = -0.66 - Pj / 2;
    mesh(P.kotakBulat(Pj, 0.045, 0.27, 0.012, 6), new T3.MeshStandardMaterial({ map: kayu, roughness: 0.8 }), g, x0, 0.797, 0);
    const besi = mat("#5a5650", 0.5, { metalness: 0.4 });
    for (const x of [-0.75, -0.66 - Pj + 0.1]) for (const z of [-1, 1]) { const a = new V(x, 0.78, z * 0.1), b = new V(-0.62, 0.6, z * 0.1), m = mesh(new T3.CylinderGeometry(0.012, 0.012, a.distanceTo(b), 6), besi, g); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); }
    for (let i = 0; i < 3; i++) mesh(new T3.TorusGeometry(0.02, 0.004, 6, 14), mat("#c8c4b8", 0.4, { metalness: 0.6 }), g, -0.68 - i * 0.012, 0.795, 0.13).rotation.y = PI / 2;   // kawat pengikat
    return g;
  }

  Object.assign(P, { helm, tempelHelm, polisiTidur, jokPapan });
})();
