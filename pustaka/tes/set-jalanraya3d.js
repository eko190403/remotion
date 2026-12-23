// ==========================================================================
// SET-JALANRAYA3D.JS — jalan raya kota kecil (pustaka bersama; pertama dipakai konten Hukum Jalan Raya). Pasang setelah set-kampung3d.js + rincian3d.js.
//   SetJalanRaya.buat(scene, { z0, z1, zebra }) -> { grup, titik }
//     Jalan memanjang sumbu Z (y 0), lebar x −7..7, garis tengah kuning x 0. Lalu lintas KIRI: arah +Z memakai x > 0 (lajur 1,75 & 5,25), arah −Z memakai x < 0.
//     Trotoar x 7..10,4 & −10,4..−7 (tinggi 0,12), kanstin hitam-putih, deretan ruko berpapan nama, pohon, tiang & kabel listrik, zebra cross + garis henti, lampu merah.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, PI = Math.PI;
  let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), MT = new Map();
  const mat = (h, r, ex) => { const k = h + "|" + r + JSON.stringify(ex || 0); if (!MT.has(k)) MT.set(k, new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}))); return MT.get(k); };
  const mk = (g, m, par, x, y, z, b) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = b !== false; o.receiveShadow = true; par.add(o); return o; };
  const kotak = (w, h, d, m, par, x, y, z, b) => mk(new T3.BoxGeometry(w, h, d), m, par, x, y, z, b);
  const kvs = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const NAMA = [["WARUNG BU TINI", "#d8281e", "#ffffff"], ["FOTOKOPI JAYA", "#1f5fb8", "#ffd21a"], ["BENGKEL MAJU", "#1a1a1e", "#ff8a1a"], ["PULSA & KUOTA", "#e83a8a", "#ffffff"], ["BAKSO PAK DE", "#1f9a4a", "#ffd21a"], ["TOKO SEPATU", "#f5c21a", "#1a1a1e"], ["LAUNDRY KILAT", "#2aa8c8", "#ffffff"], ["NASI PADANG", "#b81e1e", "#ffd21a"], ["CUKUR ASGAR", "#f4f4f0", "#1f3f8a"], ["APOTEK SEHAT", "#1f8a5a", "#ffffff"]];
  const CAT = [["#f2c078", "#b8783a"], ["#9fd0c8", "#3a8a80"], ["#f0a090", "#b0503a"], ["#d8d0f0", "#6a5ab0"], ["#f4ead0", "#a08a50"], ["#a8d08a", "#4a8a3a"], ["#f4b8c8", "#b04a6a"], ["#b8d4f0", "#3a6ab0"]];

  function ruko(par, x, z, sisi, i) {   // sisi +1: di x>0 menghadap −X
    const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = sisi > 0 ? -PI / 2 : PI / 2; par.add(g); const [c1, c2] = CAT[(i * 3 + (sisi > 0 ? 0 : 4)) % CAT.length], LB = 6, T = 6.2 + (i % 3) * 0.7, [nm, lt, tl] = NAMA[(i + (sisi > 0 ? 0 : 5)) % NAMA.length];
    kotak(LB - 0.06, T, 6, mat(c1, 0.9), g, 0, T / 2, -3); kotak(LB, 0.3, 0.5, mat(c2, 0.8), g, 0, T, -0.1); kotak(LB, 0.16, 0.3, mat(c2, 0.8), g, 0, 3.35, 0.05); for (const s of [-1, 1]) kotak(0.3, T, 0.24, mat(c2, 0.8), g, s * (LB / 2 - 0.15), T / 2, 0.02);
    // lantai dasar: toko terbuka (dalam gelap + rak warna) atau pintu gulung
    if (i % 4 === 3) { for (let y = 0.2; y < 2.7; y += 0.16) kotak(LB - 1.0, 0.13, 0.05, mat("#a8aeb8", 0.5), g, 0, y, 0.03, false); }
    else { kotak(LB - 0.9, 2.65, 0.04, mat("#3a3038", 1), g, 0, 1.33, 0.01, false); for (let r = 0; r < 3; r++) { kotak(LB - 1.4, 0.05, 0.3, mat("#8a6a4a", 0.8), g, 0, 0.55 + r * 0.7, 0.12, false); for (let k = 0; k < 8; k++) { const h = 0.22 + rnd() * 0.24; kotak(0.3 + rnd() * 0.16, h, 0.2, mat(["#e8403a", "#ffd21a", "#3a8ad8", "#4ab05a", "#f28a2a", "#f4f0e4"][(k + r * 2 + i) % 6], 0.7), g, -1.95 + k * 0.56, 0.58 + r * 0.7 + h / 2, 0.14, false); } } }
    // papan nama + kanopi bergaris
    const pt = new T3.MeshStandardMaterial({ roughness: 0.6, map: kvs(768, 128, (c, w, h) => { c.fillStyle = lt; c.fillRect(0, 0, w, h); c.strokeStyle = tl; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = tl; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '900 74px "Arial Black", Arial'; c.fillText(nm, w / 2, h / 2 + 6, w - 70); }) });
    const sm = mat(lt, 0.7); mk(new T3.BoxGeometry(4.9, 0.82, 0.12), [sm, sm, sm, sm, pt, sm], g, 0, 3.85, 0.2);
    for (let k = 0; k < 10; k++) { const a = kotak(0.52, 0.04, 1.3, mat(k % 2 ? "#ffffff" : c2, 0.8), g, -2.34 + k * 0.52, 2.95, 0.68); a.rotation.x = 0.28; }
    // lantai atas: jendela + AC
    for (const jx of [-1.7, 0, 1.7]) { kotak(1.15, 1.2, 0.06, mat("#f4f0e4", 0.7), g, jx, 5.05, 0.02, false); kotak(0.95, 1.0, 0.06, mat("#3a5a7a", 0.25), g, jx, 5.05, 0.05, false); kotak(0.05, 1.0, 0.07, mat("#f4f0e4", 0.7), g, jx, 5.05, 0.06, false); }
    if (i % 2) { kotak(0.8, 0.5, 0.35, mat("#e4e4e0", 0.7), g, 2.1, 4.3 - 0.02, 0.35); }
  }
  function pohon(par, x, z, s) { const g = new T3.Group(); g.position.set(x, 0.1, z); g.scale.setScalar(s); par.add(g); kotak(0.9, 0.16, 0.9, mat("#c8c0b4", 0.9), g, 0, 0.06, 0); mk(new T3.CylinderGeometry(0.1, 0.15, 2.6, 8), mat("#7a5636", 0.9), g, 0, 1.3, 0);
    for (const [a, b, c, r] of [[0, 3.2, 0, 1.0], [0.55, 2.85, 0.3, 0.72], [-0.5, 2.95, -0.3, 0.76], [0.1, 3.8, 0.1, 0.7]]) mk(new T3.IcosahedronGeometry(r, 2), mat(["#4a9a3e", "#3f8a38", "#57a848"][Math.floor(rnd() * 3)], 0.95), g, a, b, c); }

  function buat(scene, o) {
    o = o || {}; const G = new T3.Group(); G.name = "jalan raya"; scene.add(G); const z0 = o.z0 == null ? -70 : o.z0, z1 = o.z1 == null ? 110 : o.z1, L = z1 - z0, zt = (z0 + z1) / 2, ZB = o.zebra == null ? 60 : o.zebra;
    const lt = SetKampung.latarJauh(G, { kecuali: 400 }).grup; lt.scale.set(1.7, 1.2, 1.7); lt.children.filter((c) => c.isGroup && c.position.y < 5 && Math.abs(c.position.x * 1.7) < 24).forEach((c) => lt.remove(c));   // gunung & pohon latar dijauhkan dari jalan
    const as = kvs(1024, 1024, (c, w, h) => { c.fillStyle = "#62636b"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? "30,30,38" : "150,150,160"},${0.05 + rnd() * 0.1})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5); }
      for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(45,45,54,.35)"; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 70, 40 + rnd() * 80, 0, 0, 7); c.fill(); } }, [1, L / 14]);
    const jl = mk(new T3.PlaneGeometry(14, L), new T3.MeshStandardMaterial({ map: as, roughness: 0.95 }), G, 0, 0, zt, false); jl.rotation.x = -PI / 2; jl.name = "aspal";
    const cat = (w, d, x, z, h) => { const m = mk(new T3.PlaneGeometry(w, d), mat(h || "#f4f2ea", 0.8, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), G, x, 0.006, z, false); m.rotation.x = -PI / 2; return m; };
    const dekat = (z) => Math.abs(z - ZB) < 5.2; for (const x of [-0.12, 0.12]) { cat(0.12, ZB - 5 - z0, x, (z0 + ZB - 5) / 2, "#f5c21a"); cat(0.12, z1 - ZB - 5, x, (z1 + ZB + 5) / 2, "#f5c21a"); }
    for (let z = z0 + 2; z < z1; z += 5) if (!dekat(z)) for (const x of [-3.5, 3.5]) cat(0.14, 2.4, x, z);
    for (let x = -6.4; x <= 6.5; x += 1.07) cat(0.56, 3.2, x, ZB); cat(6.7, 0.35, 3.5, ZB - 2.9); cat(6.7, 0.35, -3.5, ZB + 2.9);
    // trotoar + kanstin belang
    for (const s of [1, -1]) { if (window.Rincian) { const pv = kvs(256, 256, (c, w) => { c.fillStyle = "#a89a90"; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { c.fillStyle = ["#c98f72", "#c08468", "#d29a7c"][(i + j * 2 + 9) % 3]; c.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } }, [2.4, L / 1.4]); const tr = mk(new T3.BoxGeometry(3.4, 0.12, L), [mat("#b8aca0"), mat("#b8aca0"), new T3.MeshStandardMaterial({ map: pv, roughness: 0.9 }), mat("#b8aca0"), mat("#b8aca0"), mat("#b8aca0")], G, s * 8.7, 0.06, zt, false); tr.name = "trotoar"; }
      const n = Math.floor(L), kg = new T3.BoxGeometry(0.22, 0.2, 0.98); for (const [w, b] of [["#f4f2ea", 0], ["#22222a", 1]]) { const im = new T3.InstancedMesh(kg, mat(w, 0.8), Math.ceil(n / 2)), d = new T3.Object3D(); for (let i = 0; i < Math.ceil(n / 2); i++) { const z = z0 + i * 2 + b + 0.5; d.position.set(s * 7.0, Math.abs(z - ZB) < 2 ? -0.02 : 0.08, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; G.add(im); }
      let i = 0; for (let z = z0 + 3; z < z1; z += 6.15, i++) ruko(G, s * 10.5, z, s, i);
      for (let z = z0 + 6; z < z1; z += 12.3) if (Math.abs(z - ZB) > 4) pohon(G, s * 7.75, z, 0.95 + rnd() * 0.25);
      if (window.Rincian) { const T = []; for (let z = z0 + 11; z < z1; z += 24.6) { Rincian.tiang(G, s * 7.55, z, 7.2); T.push(z); } for (let j = 1; j < T.length; j++) for (const dx of [-0.45, 0, 0.45]) Rincian.kabel(G, new T3.Vector3(s * 7.55 + dx, 7.0, T[j - 1]), new T3.Vector3(s * 7.55 + dx, 7.0, T[j]), 0.7); } }
    // lampu merah di sisi +X dan −X
    for (const s of [1, -1]) { const x = s * 7.3, z = ZB - s * 3.4, hm = mat("#22222a", 0.7); mk(new T3.CylinderGeometry(0.06, 0.08, 3.6, 10), hm, G, x, 1.8, z); kotak(0.34, 0.95, 0.26, hm, G, x, 3.7, z); [["#ff2a1a", 1.4], ["#5a4a12", 0], ["#164a22", 0]].forEach(([w, e], k) => { for (const q of [-1, 1]) { const l = mk(new T3.CylinderGeometry(0.1, 0.1, 0.03, 20), mat(w, 0.4, { emissive: lin(w), emissiveIntensity: e }), G, x, 4.0 - k * 0.3, z + q * 0.14, false); l.rotation.x = PI / 2; } }); }
    return { grup: G, titik: { lajurDalam: 1.75, lajurLuar: 5.25, trotoar: 8.6, tinggiTrotoar: 0.12, zebra: ZB } };
  }
  window.SetJalanRaya = { buat };
})();
