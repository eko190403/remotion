// ==========================================================================
// PROPERTI-GORENGAN3D.JS — lapak gorengan kampung (pustaka bersama). Pasang setelah properti3d.js. Menambah ke window.Properti:
//   gorengan({ jenis: "bakwan" | "tempe" | "pisang", seed })  satu gorengan (asal di dasar)
//   piringKecil()  piring seng putih bertepi biru (asal di dasar; userData.isi = titik lokal taruh)
//   gelasTeh({ tawar })  gelas bening berisi teh (asal di dasar)
//   nasiKotak()  kotak nasi putih bertutup (asal di dasar)
//   sutil()  spatula gorengan (asal di pegangan, daun ke -Y)
//   lapakGorengan({ teks }) -> Group menghadap +Z (pembeli di +Z, penjual berdiri di z=-0.55):
//        meja, kompor + wajan berminyak, tampah penuh gorengan, payung besar, spanduk, bangku kecil di belakang.
//        userData.titik: { wajan, tampah, piring, bangku, penjual, pembeli } (LOKAL; ubah ke dunia dengan lapak.localToWorld)
//   uap(scene, { n, warna }) -> { update(t, posDunia, kuat 0..1), sembunyi() }
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const benjol = (geo, kuat, sd) => { const p = geo.attributes.position, v = new V(); let s = sd || 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const n = []; for (let i = 0; i < 9; i++) n.push([r() * 6, r() * 6, r() * 6, 0.5 + r()]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let d = 0; n.forEach(([a, b, c, f]) => (d += Math.sin(v.x * 40 * f + a) * Math.sin(v.y * 40 * f + b) * Math.sin(v.z * 40 * f + c))); v.multiplyScalar(1 + kuat * d / 9); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
  const kulit = (h) => mat(h, 0.55, { emissive: lin("#3a1a00"), emissiveIntensity: 0.08 });

  function gorengan(o) {
    o = o || {}; const g = new T3.Group(), j = o.jenis || "bakwan", sd = o.seed || 5;
    if (j === "bakwan") { const m = mesh(benjol(new T3.IcosahedronGeometry(0.05, 2), 0.55, sd), kulit("#c8862a"), g, 0, 0.018, 0); m.scale.set(1.15, 0.38, 1); for (let i = 0; i < 4; i++) { const s = mesh(new T3.BoxGeometry(0.03, 0.004, 0.006), mat("#e8a040", 0.6), g, Math.sin(i * 2.1 + sd) * 0.03, 0.028, Math.cos(i * 1.7 + sd) * 0.03); s.rotation.y = i * 1.3; } }
    else if (j === "tempe") { const m = mesh(benjol(P.kotakBulat(0.085, 0.022, 0.055, 0.01, 6), 0.08, sd), kulit("#b8741e"), g, 0, 0.012, 0); m.rotation.y = sd * 0.7; }
    else { const m = mesh(benjol(new T3.SphereGeometry(0.03, 16, 10), 0.3, sd), kulit("#d8962a"), g, 0, 0.016, 0); m.scale.set(2.2, 0.55, 0.9); m.rotation.y = sd * 0.9; }
    return g;
  }
  function piringKecil() {
    const g = new T3.Group(), pts = [[0, 0], [0.07, 0], [0.085, 0.01], [0.095, 0.018], [0.097, 0.02]].map(([x, y]) => new T3.Vector2(x, y));
    mesh(new T3.LatheGeometry(pts, 32), mat("#f4f4f0", 0.25, { side: T3.DoubleSide }), g, 0, 0.002, 0); mesh(new T3.TorusGeometry(0.096, 0.004, 6, 32), mat("#2a5ac8", 0.3), g, 0, 0.021, 0).rotation.x = PI / 2;
    g.userData = { isi: new V(0, 0.006, 0) }; return g;
  }
  function gelasTeh(o) {
    o = o || {}; const g = new T3.Group(), H = 0.11;
    mesh(new T3.CylinderGeometry(0.035, 0.03, H, 20, 1, true), new T3.MeshPhysicalMaterial({ color: lin("#ffffff"), roughness: 0.1, transparent: true, opacity: 0.3, side: T3.DoubleSide }), g, 0, H / 2, 0);
    mesh(new T3.CylinderGeometry(0.032, 0.028, H * 0.75, 20), new T3.MeshStandardMaterial({ color: lin(o.tawar === false ? "#7a3a12" : "#c8782a"), roughness: 0.2, transparent: true, opacity: 0.85 }), g, 0, H * 0.38, 0);
    return g;
  }
  function nasiKotak() {
    const g = new T3.Group(), tx = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3aa86a"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = "#3aa86a"; c.font = "900 46px Arial Black"; c.textAlign = "center"; c.fillText("NASI", w / 2, 120); c.fillText("KOTAK", w / 2, 175); });
    const m = mat("#ffffff", 0.7, { map: tx }); mesh(new T3.BoxGeometry(0.17, 0.07, 0.17), [mat("#f4f2ea"), mat("#f4f2ea"), m, mat("#f4f2ea"), mat("#f4f2ea"), mat("#f4f2ea")], g, 0, 0.035, 0); return g;
  }
  function sutil() { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.009, 0.011, 0.22, 8), mat("#6a3a1a", 0.6), g, 0, -0.11, 0); const d = mesh(new T3.BoxGeometry(0.075, 0.08, 0.005), mat("#9aa0a6", 0.3, { metalness: 0.7 }), g, 0, -0.26, 0); d.rotation.x = 0.15; return g; }

  function lapakGorengan(o) {
    o = o || {}; const g = new T3.Group(), kayu = mat("#8a5a32", 0.75), seng = mat("#9aa0a6", 0.4, { metalness: 0.5 });
    const meja = P.meja({ lebar: 1.3, dalam: 0.62, tinggi: 0.78 }); g.add(meja); const AT = meja.userData.atas;
    // taplak plastik kotak-kotak
    const tp = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(216,40,30,.75)"; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 16, h); c.fillRect(0, i * 32, w, 16); } }); tp.wrapS = tp.wrapT = T3.RepeatWrapping; tp.repeat.set(2, 1);
    mesh(new T3.BoxGeometry(1.34, 0.006, 0.66), mat("#ffffff", 0.5, { map: tp }), g, 0, AT + 0.003, 0); mesh(new T3.BoxGeometry(1.34, 0.16, 0.004), mat("#ffffff", 0.5, { map: tp }), g, 0, AT - 0.08, 0.33);
    // kompor + wajan (kanan, sisi -X dari pembeli = kanan penjual)
    const KX = -0.38; mesh(P.kotakBulat(0.34, 0.08, 0.3, 0.02, 4), mat("#3a6ac8", 0.4, { metalness: 0.3 }), g, KX, AT + 0.04, -0.08); mesh(new T3.TorusGeometry(0.07, 0.012, 8, 20), mat("#1a1a1a", 0.5), g, KX, AT + 0.085, -0.08).rotation.x = PI / 2;
    const api = mesh(new T3.ConeGeometry(0.06, 0.03, 16, 1, true), new T3.MeshBasicMaterial({ color: lin("#3a8aff"), transparent: true, opacity: 0.8, side: T3.DoubleSide }), g, KX, AT + 0.1, -0.08); api.castShadow = false;
    const wj = P.wajan({ besar: true }); wj.position.set(KX, AT + 0.09, -0.08); wj.rotation.y = PI * 0.9; g.add(wj);
    mesh(new T3.CircleGeometry(0.19, 28), new T3.MeshPhysicalMaterial({ color: lin("#c88a1a"), roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 }), g, KX, AT + 0.14, -0.08).rotation.x = -PI / 2;
    [["bakwan", -0.06, 0.03], ["tempe", 0.05, -0.05], ["pisang", 0.0, 0.08]].forEach(([j, x, z], i) => { const q = gorengan({ jenis: j, seed: 30 + i }); q.position.set(KX + x, AT + 0.13, -0.08 + z); g.add(q); });
    // tampah bambu penuh gorengan (kiri)
    const TX = 0.3, tb = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#d8b878"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(120,80,30,.5)"; c.lineWidth = 3; for (let i = 0; i < w; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });
    mesh(new T3.CylinderGeometry(0.26, 0.25, 0.02, 32), mat("#ffffff", 0.8, { map: tb }), g, TX, AT + 0.012, -0.02); mesh(new T3.TorusGeometry(0.26, 0.012, 6, 32), mat("#b8945a", 0.7), g, TX, AT + 0.024, -0.02).rotation.x = PI / 2;
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.05, q = gorengan({ jenis: ["bakwan", "tempe", "pisang"][i % 3], seed: i + 2 }); q.position.set(TX + Math.cos(a) * r, AT + 0.024 + (i > 10 ? 0.025 : 0), -0.02 + Math.sin(a) * r); q.rotation.y = a; g.add(q); }
    // payung besar oranye-hijau
    mesh(new T3.CylinderGeometry(0.02, 0.02, 2.3, 8), mat("#d8d4c8", 0.4, { metalness: 0.5 }), g, 0.72, 1.15, -0.36);
    const py = new T3.Mesh(new T3.ConeGeometry(1.15, 0.4, 16, 1, true), new T3.MeshStandardMaterial({ map: kanvas(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#f28a1a" : "#3aa86a"; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } }), roughness: 0.7, side: T3.DoubleSide }));
    py.position.set(0.45, 2.38, -0.15); py.castShadow = true; g.add(py);
    // spanduk
    const sp = kanvas(1024, 256, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = "#c81e1e"; c.font = "900 120px Arial Black, Impact"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.teks || "GORENGAN", w / 2, 108); c.fillStyle = "#1a1a1a"; c.font = "800 52px Arial"; c.fillText(o.sub || "Bakwan · Tempe · Pisang", w / 2, 205); });
    const spd = mesh(new T3.PlaneGeometry(1.3, 0.32), mat("#ffffff", 0.7, { map: sp }), g, 0, AT - 0.42, 0.34); spd.castShadow = false;
    // bangku kecil penjual
    mesh(new T3.BoxGeometry(0.36, 0.04, 0.28), kayu, g, -0.32, 0.4, -0.88); for (const [x, z] of [[-0.14, -0.11], [0.14, -0.11], [-0.14, 0.11], [0.14, 0.11]]) mesh(new T3.BoxGeometry(0.035, 0.4, 0.035), kayu, g, -0.32 + x, 0.2, -0.88 + z);
    g.userData = { titik: { wajan: new V(KX, AT + 0.14, -0.08), tampah: new V(TX, AT + 0.04, -0.02), piring: new V(0.0, AT + 0.006, 0.2), bangku: new V(-0.32, 0.42, -0.88), penjual: new V(-0.15, 0, -0.62), pembeli: new V(0.1, 0, 0.72) }, api };
    return g;
  }

  function uap(scene, o) {
    o = o || {}; const g = new T3.Group(); scene.add(g); const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(255,255,255,.8)"); gr.addColorStop(0.6, "rgba(255,255,255,.3)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const tx = new T3.CanvasTexture(c), N = o.n || 14, L = []; for (let i = 0; i < N; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: lin(o.warna || "#f4f0ea"), transparent: true, depthWrite: false })); g.add(s); L.push(s); }
    return { update(t, p, kuat) { g.visible = kuat > 0.01; if (!g.visible) return; L.forEach((s, i) => { const f = (t * 0.45 + i / N) % 1, a = i * 2.3; s.position.set(p.x + Math.cos(a) * 0.08 + Math.sin(t + i) * 0.03 * f, p.y + f * 0.6, p.z + Math.sin(a) * 0.08); s.scale.setScalar(0.06 + 0.22 * f); s.material.opacity = kuat * 0.5 * (f < 0.2 ? f / 0.2 : 1 - (f - 0.2) / 0.8); }); }, sembunyi: () => (g.visible = false) };
  }

  Object.assign(P, { gorengan, piringKecil, gelasTeh, nasiKotak, sutil, lapakGorengan, uap });
})();
