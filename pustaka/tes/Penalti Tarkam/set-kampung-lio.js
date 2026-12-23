/* SET KAMPUNG LIO "PENALTI TARKAM" (22 Des 2026) — SetLio.buat(K) -> { grup, T, buku, meja, kursi, motor[], update(t) }
   Jauh dari lapangan (lapangan di x 0). Dirakit dari pustaka bersama: SetKampung.rumahKampung / pasar / latarJauh, Rincian.warung, Properti.motorMatic, PropHujan.buku.
   Teras rumah Lio  : rumah di (70, -4.6) menghadap +Z, lantai teras (70, -1.2), meja + kursi plastik, buku catatan di meja (T.buku)
   Warung kopi      : (68.8, 8.6) menghadap -Z, bangku depan (T.bangku z 6.95). Jalan tanah z 4 di antaranya.
   Parkiran pasar   : bangunan PASAR (100, -3.2), deretan motor z 1..3, Lio jaga di T.parkir */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 5521; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const papan = (teks, bg, fg) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 120px Arial Black, Arial"; c.fillText(teks, w / 2, h / 2 + 6); });

  function buat(K) {
    const { scene } = K, G = new T3.Group(); G.name = "kampung Lio"; scene.add(G); const RAPI0 = SetKampung.rapi; SetKampung.rapi = true;
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    datar(90, 60, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#78ac4e", ["#6a9e42", "#8abc5c", "#5c9038", "#98c86a"], 2600, 6), 22, 14), roughness: 0.96 }), 88, -0.004, 0);
    datar(80, 3.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, bintik("#c49c68", ["#b48a56", "#d4ae7c", "#a47a48", "#dcc096"], 2600, 5), 16, 1), roughness: 0.97 }), 88, 0.004, 4);
    const halaman = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#b89468", ["#a8845a", "#c8a478", "#98744a"], 1800, 5), 3, 2), roughness: 0.97 });
    datar(8, 3.4, halaman, 70, 0.008, 0.9);

    // ---------- rumah + teras Lio ----------
    const rm = SetKampung.rumahKampung(G, 70, -4.6, 0, ["#f2d8a8", "#e2c490"], { atap: "#8a3a2a", kanopi: "#c84a3a", rapi: true, tanpaPot: true }); rm.children.slice().forEach((o) => { if (o.position.z > 2.25 + 0.3 && o.position.y < 3.2) rm.remove(o); });
    const teras = grup(G, 70, 0, -1.2), semen = mat("#ffffff", 0.9, { map: kv(512, 256, (c, w, h) => { c.fillStyle = "#c9c4ba"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(110,100,90,.35)"; c.lineWidth = 3; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, 3, 1) });
    mk(new T3.BoxGeometry(6, 0.18, 2.3), semen, teras, 0, 0.09, 0); mk(new T3.BoxGeometry(1.2, 0.09, 0.4), semen, teras, 0, 0.045, 1.35);
    const kayuT = mat("#7a4e2c", 0.8); for (const x of [-2.85, 2.85]) mk(new T3.BoxGeometry(0.12, 2.6, 0.12), kayuT, teras, x, 1.3, 1.05);
    mk(new T3.BoxGeometry(6.4, 0.04, 2.7), mat("#9aa4aa", 0.6, { metalness: 0.4 }), teras, 0, 2.62, 0.05);
    // meja kayu + kursi plastik merah + pot
    const meja = grup(teras, -0.6, 0.18, 0.15), mm = mat("#9a6a3c", 0.75); mk(new T3.BoxGeometry(1.1, 0.05, 0.62), mm, meja, 0, 0.56, 0); for (const sx of [-0.5, 0.5]) for (const sz of [-0.26, 0.26]) mk(new T3.BoxGeometry(0.05, 0.56, 0.05), mm, meja, sx, 0.28, sz);
    const kursi = grup(teras, -0.6, 0.18, -0.48), kp = mat("#d8302a", 0.5); kursi.scale.setScalar(0.8); mk(new T3.BoxGeometry(0.42, 0.04, 0.4), kp, kursi, 0, 0.44, 0); mk(new T3.BoxGeometry(0.42, 0.42, 0.03), kp, kursi, 0, 0.67, -0.2).rotation.x = -0.12; for (const sx of [-0.18, 0.18]) for (const sz of [-0.17, 0.17]) mk(new T3.CylinderGeometry(0.014, 0.02, 0.44, 8), kp, kursi, sx, 0.22, sz);
    const buku = PropHujan.buku({ sampul: "#2f5aa8", baris: [{ t: "CATATAN LIO" }] }); buku.position.set(0.08, 0.585, 0.04); buku.rotation.y = Math.PI; meja.add(buku);
    for (const [x, z, c] of [[2.4, -0.8, "#3a8a4a"], [-2.5, -0.8, "#c8602a"]]) { const pot = grup(teras, x, 0.18, z); mk(new T3.CylinderGeometry(0.16, 0.12, 0.26, 14), mat(c, 0.8), pot, 0, 0.13, 0); for (let i = 0; i < 7; i++) { const d = mk(new T3.SphereGeometry(0.1, 8, 6), mat("#4a9a3a", 0.8), pot, (rnd() - 0.5) * 0.18, 0.36 + rnd() * 0.12, (rnd() - 0.5) * 0.18); d.scale.y = 1.4; } }
    // pagar bambu depan
    const bb = mat("#c8a65a", 0.7); for (const [a, b] of [[62, 67.8], [72.2, 78]]) { for (let x = a; x <= b; x += 0.6) mk(new T3.CylinderGeometry(0.024, 0.03, 0.72, 8), bb, G, x, 0.36, 2.55).rotation.z = (rnd() - 0.5) * 0.08; for (const y of [0.28, 0.55]) mk(new T3.CylinderGeometry(0.02, 0.02, b - a, 6), bb, G, (a + b) / 2, y, 2.55).rotation.z = P / 2; }
    // rumah tetangga
    SetKampung.rumahKampung(G, 62.5, -5.2, 0.12, ["#a8d4e8", "#94c2d8"], { atap: "#4a4a52", rapi: true }); SetKampung.rumahKampung(G, 77.5, -5.0, -0.1, ["#e8b4c8", "#d8a0b8"], { atap: "#8a3a2a", rapi: true });

    // ---------- warung kopi di seberang jalan ----------
    const kopi = grup(G, 68.8, 0, 8.6, P); Rincian.warung(kopi, 0, 0, 0);
    kopi.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[4] && o.material[4].map) o.material[4] = mat("#ffffff", 0.8, { map: papan("WARUNG KOPI", "#3a2414", "#ffd28a") }); });
    const bangku = grup(kopi, 0, 0, 1.65); mk(new T3.BoxGeometry(2.2, 0.05, 0.36), mm, bangku, 0, 0.44, 0); for (const sx of [-0.95, 0.95]) for (const sz of [-0.13, 0.13]) mk(new T3.BoxGeometry(0.05, 0.44, 0.05), mm, bangku, sx, 0.22, sz);
    if (Properti.gelasKopi) { const g1 = Properti.gelasKopi(); g1.position.set(0.7, 0.47, 0); bangku.add(g1); }
    SetKampung.rumahKampung(G, 61.5, 11.5, P + 0.1, ["#c8e0a8", "#b4cc94"], { atap: "#8a3a2a", rapi: true }); SetKampung.rumahKampung(G, 76.5, 11.8, P - 0.1, ["#f2e2a8", "#e2cc90"], { atap: "#4a4a52", rapi: true });

    // ---------- parkiran pasar (pagi) ----------
    const pb = grup(G, 100, 0, -3.2); mk(new T3.BoxGeometry(14, 4.2, 3), mat("#ecdcc0", 0.85), pb, 0, 2.1, 0); mk(new T3.BoxGeometry(14.6, 0.5, 3.6), mat("#b24a2a", 0.7), pb, 0, 4.45, 0);
    mk(new T3.BoxGeometry(5, 0.9, 0.08), mat("#ffffff", 0.8, { map: papan("PASAR DESA", "#1f6a3a", "#ffffff") }), pb, 0, 3.55, 1.55); for (const x of [-4.5, -1.5, 1.5, 4.5]) mk(new T3.BoxGeometry(2, 2.4, 0.06), mat("#6a7078", 0.5, { metalness: 0.4 }), pb, x, 1.2, 1.53);
    datar(18, 7, mat("#8e8a84", 0.95), 100, 0.006, 1.8);   // pelataran semen parkir
    { const gs = mat("#f4f2ea", 0.8); for (let i = 0; i < 9; i++) mk(new T3.BoxGeometry(0.06, 0.005, 1.6), gs, G, 93.4 + i * 1.3, 0.011, 1.4, false); }
    mk(new T3.BoxGeometry(1.4, 0.4, 0.05), mat("#ffffff", 0.8, { map: papan("PARKIR", "#1f4fa8", "#ffffff") }), G, 92.4, 1.7, 0.9).rotation.y = 0.5; mk(new T3.CylinderGeometry(0.03, 0.03, 1.5, 8), mat("#6a6a6a"), G, 92.4, 0.75, 0.88);
    const motor = []; if (Properti.motorMatic) { const W = ["#d8302a", "#1f4fa8", "#1a1a1e", "#f4f4f0", "#2fa85a", "#e8a020", "#7a3ab8", "#d8302a"]; for (let i = 0; i < 8; i++) { const m = Properti.motorMatic({ warna: W[i] }); m.position.set(94.05 + i * 1.3, 0, 1.4); m.rotation.y = P / 2 + (rnd() - 0.5) * 0.1; G.add(m); motor.push(m); } }
    const lapak = (x, z, warna, isi) => { const g = grup(G, x, 0, z); mk(new T3.BoxGeometry(1.8, 0.05, 0.8), mm, g, 0, 0.8, 0); for (const sx of [-0.85, 0.85]) for (const sz of [-0.35, 0.35]) mk(new T3.BoxGeometry(0.05, 0.8, 0.05), mm, g, sx, 0.4, sz);
      for (const s of [-1, 1]) mk(new T3.CylinderGeometry(0.03, 0.03, 2.2, 8), mat("#7a4e2c"), g, s * 0.95, 1.1, -0.42); mk(new T3.BoxGeometry(2.3, 0.03, 1.3), mat(warna, 0.7), g, 0, 2.2, -0.1).rotation.x = 0.16;
      for (let i = 0; i < 14; i++) { const b = mk(new T3.SphereGeometry(0.07 + rnd() * 0.03, 10, 8), mat(isi[i % isi.length], 0.6), g, -0.75 + (i % 7) * 0.25, 0.88 + Math.floor(i / 7) * 0.08, -0.15 + Math.floor(i / 7) * 0.2); b.scale.y = 0.8; } return g; };
    lapak(108.6, 0.2, "#e86a2a", ["#e8322a", "#f2a23a", "#2fa85a"]); lapak(110.8, 0.3, "#2a7ad8", ["#f6e8c8", "#c8a070", "#e8d09a"]);
    // pepohonan rapi di belakang rumah & pasar (latar), tanpa memanggil latarJauh lagi
    if (SetKampung.pohonRapi) for (const [x, z, h] of [[58, -9, 5], [66, -10.5, 6], [74, -10, 5.5], [82, -9, 6.2], [57, 14, 5], [83, 14.5, 5.6], [92, -8, 5.4], [108, -8.5, 6], [115, -4, 5], [88, 6, 4.6]]) SetKampung.pohonRapi(G, x, z, h, 1.2);
    // benda latar lapangan (pohon/rumah/gunung latarJauh set-tarkam) yang jatuh di area kampung disembunyikan
    scene.updateMatrixWorld(true); const bx = new T3.Box3(), wp = new V(), area = new T3.Box3(new V(52, -1, -18), new V(122, 40, 24));
    scene.traverse((o) => { if (!o.isMesh || !o.visible) return; let q = o; while (q) { if (q === G) return; q = q.parent; } o.getWorldPosition(wp); if (wp.x < 20) return; bx.setFromObject(o); if (bx.intersectsBox(area) && bx.max.y > 0.3) o.visible = false; });
    SetKampung.rapi = RAPI0;
    const T = { teras: new V(70, 0.18, -1.2), meja: meja.getWorldPosition(new V()), kursi: new V(69.4, 0.18, -1.68), bangku: new V(68.8, 0, 6.95), warung: new V(68.8, 0, 8.6), parkir: new V(97.2, 0, 3.4), pasar: new V(100, 0, -3.2) };
    G.updateMatrixWorld(true); T.meja = meja.getWorldPosition(new V()); T.buku = buku.getWorldPosition(new V());
    return { grup: G, T, buku, meja, kursi, motor, update() {} };
  }
  window.SetLio = { buat };
})();
