/* SET "JANGAN RUSH" — SetRush.buat(K) -> { grup, T (titik dunia), teras, konter, warung, kopi, pasar, lapak, lampu(k), atur(q), update(t) }
   Satu kampung: rumah + teras Raka di tengah (x 0, teras z -1), jalan tanah di depan (z 4), warung kopi Broto di seberang (x -1.2, z 8.4, menghadap -Z),
   konter HP di kiri (x -11, z -0.6), warung jaga malam di kanan (x 11, z -0.6), pasar di kanan jauh (asal x 34, z -2; lapak Raka x 34, z 2.6).
   Kamera utama dari +Z. lampu(k): bohlam teras/warung/konter menyala (0 siang .. 1 malam).
   atur({ krat, ember, emberBuka, adonan, kalender, ramai }) mengatur isi teras: krat 0..6, ember 0..8, ramai 0..1 pembeli di lapak (diatur adegan). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PR = PropRush;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 9137; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const papan = (teks, bg, fg, sub) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = sub ? 104 : 120; do c.font = `900 ${uk}px 'Arial Black', Arial`; while (c.measureText(teks).width > w - 90 && (uk -= 4) > 40); c.fillText(teks, w / 2, sub ? h * 0.4 : h / 2); if (sub) { c.font = "700 50px Arial"; c.fillText(sub, w / 2, h * 0.78); } });
  const lampu = [];
  function bohlam(par, x, y, z, warna, kuat, jarak) {
    const g = grup(par, x, y, z); mk(new T3.CylinderGeometry(0.004, 0.004, 0.3, 6), mat("#222"), g, 0, 0.15, 0, false);
    const bm = new T3.MeshStandardMaterial({ color: lin("#fff6dc"), emissive: lin(warna || "#ffd89a"), emissiveIntensity: 0 }); mk(new T3.SphereGeometry(0.045, 16, 12), bm, g, 0, -0.03, 0, false);
    const L = new T3.PointLight(new T3.Color(warna || "#ffcf8a"), 0, jarak || 7, 2); L.position.y = -0.1; g.add(L); lampu.push({ bm, L, kuat: kuat || 2.2 }); return g;
  }

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -16; c.right = c.top = 16; c.far = 60; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 52, rumah: [] });
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    datar(120, 70, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#78ac4e", ["#6a9e42", "#8abc5c", "#5c9038", "#98c86a"], 2600, 6), 28, 16), roughness: 0.96 }), 10, 0, -4);
    { const j = datar(120, 3.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, (c, w, h) => { bintik("#c49c68", ["#b48a56", "#d4ae7c", "#a47a48", "#dcc096"], 2600, 5)(c, w, h); c.globalAlpha = 0.35; c.fillStyle = "#8f683c"; for (const y of [0.3, 0.7]) c.fillRect(0, h * (y - 0.06), w, h * 0.12); c.globalAlpha = 1; }, 16, 1), roughness: 0.96 }), 10, 0.016, 4); j.name = "jalan"; }
    const halaman = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#b89468", ["#a8845a", "#c8a478", "#98744a"], 1800, 5), 3, 2), roughness: 0.97 });
    datar(8, 3.4, halaman, 0, 0.012, 0.9); datar(5.4, 2.6, halaman, -11, 0.012, 1.4); datar(5.4, 2.6, halaman, 11, 0.012, 1.4);

    // ---------- RUMAH + TERAS RAKA ----------
    { const rm = SetKampung.rumahKampung(G, 0, -4.6, 0, ["#a8d4e8", "#94c2d8"], { atap: "#8a3a2a", kanopi: "#2f8a6a", rapi: true, tanpaPot: true }); rm.children.slice().forEach((o) => { if (o.position.z > 2.25 + 0.3 && o.position.y < 3.2) rm.remove(o); }); }   // teras bawaan rumah dibuang: diganti teras Raka
    const teras = grup(G, 0, 0, -1.2); const semen = mat("#ffffff", 0.9, { map: kv(512, 256, (c, w, h) => { c.fillStyle = "#c9c4ba"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(110,100,90,.35)"; c.lineWidth = 3; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(90,80,70,${0.05 + rnd() * 0.1})`; c.fillRect(rnd() * w, rnd() * h, 3, 3); } }) });
    mk(new T3.BoxGeometry(6, 0.18, 2.3), semen, teras, 0, 0.09, 0); mk(new T3.BoxGeometry(1.2, 0.09, 0.4), semen, teras, 0, 0.045, 1.35);   // lantai + undakan
    const kayuT = mat("#7a4e2c", 0.8); for (const x of [-2.85, 2.85]) mk(new T3.BoxGeometry(0.12, 2.6, 0.12), kayuT, teras, x, 1.3, 1.05);
    const seng = mk(new T3.BoxGeometry(6.4, 0.04, 2.7), mat("#ffffff", 0.6, { metalness: 0.4, map: kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#8f9aa2"); g.addColorStop(0.5, "#d8dee2"); g.addColorStop(1, "#8f9aa2"); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, 4, 1) }), teras, 0, 2.62, 0.1); seng.rotation.x = 0.09;
    const kal = PR.kalender(); kal.position.set(-1.55, 1.55, -1.02 + 1.2 - 1.2 + -0.13); teras.add(kal); kal.position.set(-1.55, 1.55, -1.04);   // di dinding depan rumah (dinding z -2,35 dunia)
    bohlam(teras, 0, 2.38, 0.2, "#ffd18a", 2.4, 8);
    // meja kerja + dingklik + perkakas
    const meja = grup(teras, 0.6, 0.18, 0.1); const mm = mat("#9a6a3c", 0.75); mk(new T3.BoxGeometry(1.3, 0.05, 0.7), mm, meja, 0, 0.72, 0); for (const sx of [-0.6, 0.6]) for (const sz of [-0.3, 0.3]) mk(new T3.BoxGeometry(0.05, 0.72, 0.05), mm, meja, sx, 0.36, sz);
    const dingklik = grup(teras, 0.6, 0.18, -0.52); mk(new T3.BoxGeometry(0.36, 0.04, 0.26), mm, dingklik, 0, 0.36, 0); for (const sx of [-0.15, 0.15]) mk(new T3.BoxGeometry(0.03, 0.36, 0.22), mm, dingklik, sx, 0.18, 0);
    const amplas = PR.amplas(); amplas.position.set(-0.2, 0.746, 0.12); amplas.rotation.y = 0.4; meja.add(amplas);
    const baskom = PR.baskomAdonan(); baskom.position.set(0.32, 0.745, 0.02); meja.add(baskom);
    const garam = PR.garam(); garam.position.set(0.55, 0.745, -0.22); meja.add(garam);
    const mejaTelur = []; for (let i = 0; i < 5; i++) { const e = PR.telur(); e.rotation.set(0, i, P / 2 + 0.05); e.position.set(-0.45 + i * 0.07, 0.745 + PR.JR, -0.15 + (i % 2) * 0.05); meja.add(e); mejaTelur.push(e); }
    const krat = []; for (let i = 0; i < 6; i++) { const k = PR.krat(); k.position.set(-2.4 + (i % 3) * 0.44, 0.18 + Math.floor(i / 3) * 0.27, -0.75); k.rotation.y = (rnd() - 0.5) * 0.08; teras.add(k); krat.push(k); }
    const ember = []; for (let i = 0; i < 8; i++) { const e = PR.emberPeram(); e.position.set(-2.4 + (i % 4) * 0.4, 0.18, 0.15 + Math.floor(i / 4) * 0.42); teras.add(e); ember.push(e); }
    const emberUtama = ember[0];

    // ---------- JALAN: pagar, tiang listrik, pepohonan ----------
    const bb = mat("#c8a65a", 0.7);
    for (const [a, b] of [[-8.2, -2.2], [2.2, 8.2]]) { for (let x = a; x <= b; x += 0.6) mk(new T3.CylinderGeometry(0.024, 0.03, 0.72, 8), bb, G, x, 0.36, 2.55).rotation.z = (rnd() - 0.5) * 0.08; for (const y of [0.28, 0.55]) mk(new T3.CylinderGeometry(0.02, 0.02, b - a, 8), bb, G, (a + b) / 2, y, 2.55).rotation.z = P / 2; }
    for (const x of [-6, 7]) { mk(new T3.CylinderGeometry(0.08, 0.1, 7, 10), mat("#8e8a84", 0.6), G, x, 3.5, 6.1); mk(new T3.BoxGeometry(1.1, 0.08, 0.08), mat("#5a5650"), G, x, 6.6, 6.1); }
    { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, x = -6 + 13 * u; pts.push(new V(x, 6.55 - 0.6 * Math.sin(u * P), 6.1)); } mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, 0.01, 5), mat("#1a1a1a"), G, 0, 0, 0, false); }

    // ---------- WARUNG KOPI (Broto) di seberang ----------
    const kopi = grup(G, -1.2, 0, 8.6, P); Rincian.warung(kopi, 0, 0, 0);
    kopi.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[4] && o.material[4].map) o.material[4] = mat("#ffffff", 0.8, { map: papan("WARUNG KOPI", "#3a2414", "#ffd28a") }); });
    const bangku = grup(kopi, 0, 0, 1.65); for (const [y, dz, w] of [[0.44, 0, 0.36]]) mk(new T3.BoxGeometry(2.2, 0.05, w), mm, bangku, 0, y, dz); for (const sx of [-0.95, 0.95]) for (const sz of [-0.13, 0.13]) mk(new T3.BoxGeometry(0.05, 0.44, 0.05), mm, bangku, sx, 0.22, sz);
    const gelas = Properti.gelasKopi ? Properti.gelasKopi() : null; if (gelas) { gelas.position.set(0.6, 0.47, 0); bangku.add(gelas); }

    // ---------- KONTER HP (kiri) ----------
    const konter = grup(G, -11, 0, -0.6); {
      const dd = mat("#f4f4f0", 0.7), kaca = mat("#cfeaf2", 0.05, { transparent: true, opacity: 0.28, depthWrite: false }), rk = mat("#2a2c33", 0.5);
      mk(new T3.BoxGeometry(3.6, 2.7, 0.1), dd, konter, 0, 1.35, -1.2); for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.1, 2.7, 1.4), dd, konter, s * 1.8, 1.35, -0.55);
      mk(new T3.BoxGeometry(3.8, 0.12, 1.7), mat("#e8e8e8", 0.6), konter, 0, 2.76, -0.45);
      mk(new T3.BoxGeometry(3.4, 0.5, 0.06), mat("#ffffff", 0.7, { map: papan("KONTER CELL", "#d8202a", "#ffffff", "HP • PULSA • SERVIS") }), konter, 0, 3.08, 0.42);
      const et = grup(konter, 0, 0, 0.05); mk(new T3.BoxGeometry(2.6, 0.75, 0.6), rk, et, 0, 0.375, 0); mk(new T3.BoxGeometry(2.6, 0.32, 0.6), kaca, et, 0, 0.91, 0, false); mk(new T3.BoxGeometry(2.64, 0.025, 0.64), mat("#e0e6ea", 0.2, { metalness: 0.6 }), et, 0, 1.08, 0);
      const W6 = ["#1b1c22", "#2a4a8a", "#e8e8ea", "#6a2a7a", "#c8a050", "#1b1c22"]; for (let i = 0; i < 6; i++) { const h = Properti.hp({}); h.rotation.x = -P / 2 + 0.25; h.position.set(-1.05 + i * 0.42, 0.79, 0.05); const b = h.children[0]; if (b) b.material = mat(W6[i], 0.35, { metalness: 0.3 }); et.add(h); }
      // rak dinding: kotak HP + aksesori, poster
      for (let r = 0; r < 3; r++) { mk(new T3.BoxGeometry(2.8, 0.03, 0.28), mat("#ffffff", 0.5), konter, 0, 1.25 + r * 0.42, -1.0); for (let i = 0; i < 7; i++) mk(new T3.BoxGeometry(0.2, 0.12 + (i % 3) * 0.03, 0.14), mat(["#f2f2f2", "#1e2a4a", "#e8402a", "#2fa85a"][(i + r) % 4], 0.6), konter, -1.2 + i * 0.4, 1.33 + r * 0.42 + (i % 3) * 0.015, -1.0); }
      mk(new T3.PlaneGeometry(0.9, 1.2), mat("#ffffff", 0.6, { map: kv(256, 340, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0e1a3a"); g.addColorStop(1, "#2fe07a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Arial Black"; c.textAlign = "center"; c.fillText("TERIMA", w / 2, 70); c.fillText("JUAL", w / 2, 120); c.fillText("HP BEKAS", w / 2, 170); c.fillStyle = "#ffd21a"; c.font = "900 30px Arial"; c.fillText("CASH CEPAT", w / 2, 280); }) }), konter, 1.25, 2.3, -1.14, false);
      bohlam(konter, -0.6, 2.62, -0.3, "#f2f6ff", 2, 6); bohlam(konter, 0.8, 2.62, -0.3, "#f2f6ff", 2, 6);
    }
    const hpRaka = PR.hp({ layar: "game" }); hpRaka.position.set(0.3, 1.1, 0.12); hpRaka.rotation.x = -P / 2; konter.add(hpRaka);

    // ---------- WARUNG JAGA MALAM (kanan) ----------
    const warung = grup(G, 11, 0, -0.6); Rincian.warung(warung, 0, 0, 0);
    warung.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[4] && o.material[4].map) o.material[4] = mat("#ffffff", 0.8, { map: papan("WARUNG BAROKAH", "#1f5fbf", "#ffffff") }); });
    // meja warung dimajukan 0,3 m supaya penjaga berdiri DI BELAKANG meja (dulu kakinya di dalam meja); stoples tengah digeser ke kanan
    (warung.children[0].children.length > 5 ? warung.children[0] : warung).children.forEach((o) => { const q = o.position; if (Math.abs(q.z - 0.3) < 0.005 || Math.abs(q.z - 0.34) < 0.005 || Math.abs(q.z - 0.5) < 0.005) { q.z += Math.abs(q.z - 0.5) < 0.005 && q.y > 1 && q.y < 1.3 ? 0.4 : 0.3; if (q.y > 1 && q.y < 1.3 && q.x > -0.2) q.x += 0.72; } });
    { const kaca = mat("#cfeaf2", 0.05, { transparent: true, opacity: 0.3, depthWrite: false }), et = grup(warung, -0.6, 0.96, 0.6); mk(new T3.BoxGeometry(0.9, 0.42, 0.4), kaca, et, 0, 0.21, 0, false); mk(new T3.BoxGeometry(0.92, 0.02, 0.42), mat("#9a6236"), et, 0, 0.43, 0);
      for (let i = 0; i < 6; i++) mk(new T3.BoxGeometry(0.12, 0.08, 0.1), mat(["#e8322a", "#ffd21a", "#2a7ad8", "#25a85a"][i % 4], 0.6), et, -0.33 + i * 0.13, 0.05, 0); }
    bohlam(warung, 0, 2.3, 0.75, "#ffcf8a", 2.6, 7);
    const mejaJual = grup(G, 11, 0, 1.6); mk(new T3.BoxGeometry(1.3, 0.05, 0.6), mm, mejaJual, 0, 0.76, 0); for (const sx of [-0.58, 0.58]) for (const sz of [-0.25, 0.25]) mk(new T3.BoxGeometry(0.05, 0.76, 0.05), mm, mejaJual, sx, 0.38, sz);   // meja depan warung (adegan belah telur)

    // ---------- PASAR (kanan jauh) + LAPAK RAKA ----------
    const pasar = { update() {} };
    // deretan lapak pasar (latar lapak Raka): atap terpal + meja + dagangan warna-warni, bangunan pasar di belakang
    const lapakPasar = (x, z, ry, warna, isi) => { const g = grup(G, x, 0, z, ry); mk(new T3.BoxGeometry(1.8, 0.05, 0.8), mm, g, 0, 0.8, 0); for (const sx of [-0.85, 0.85]) for (const sz of [-0.35, 0.35]) mk(new T3.BoxGeometry(0.05, 0.8, 0.05), mm, g, sx, 0.4, sz);
      for (const s of [-1, 1]) mk(new T3.CylinderGeometry(0.03, 0.03, 2.2, 8), mat("#7a4e2c"), g, s * 0.95, 1.1, -0.42); const tp = mk(new T3.BoxGeometry(2.3, 0.03, 1.3), mat(warna, 0.7), g, 0, 2.2, -0.1); tp.rotation.x = 0.16;
      for (let i = 0; i < 14; i++) { const b = mk(new T3.SphereGeometry(0.07 + rnd() * 0.03, 10, 8), mat(isi[i % isi.length], 0.6), g, -0.75 + (i % 7) * 0.25, 0.88 + Math.floor(i / 7) * 0.08, -0.15 + Math.floor(i / 7) * 0.2); b.scale.y = 0.8; } return g; };
    [[29.6, 2.4, "#e86a2a", ["#e8322a", "#f2a23a", "#2fa85a"]], [31.8, 2.5, "#2a7ad8", ["#f6e8c8", "#c8a070", "#e8d09a"]], [41.6, 2.5, "#d8302a", ["#7a3ab8", "#2fa85a", "#e8c83a"]], [43.8, 2.4, "#2fa85a", ["#e8322a", "#f6f0e0", "#f2c230"]]].forEach(([x, z, w, isi]) => lapakPasar(x, z, 0, w, isi));
    { const pb = grup(G, 34, 0, -3.2); mk(new T3.BoxGeometry(14, 4.2, 3), mat("#ecdcc0", 0.85), pb, 0, 2.1, 0); mk(new T3.BoxGeometry(14.6, 0.5, 3.6), mat("#b24a2a", 0.7), pb, 0, 4.45, 0);
      mk(new T3.BoxGeometry(5, 0.9, 0.08), mat("#ffffff", 0.8, { map: papan("PASAR DESA", "#1f6a3a", "#ffffff") }), pb, 0, 3.55, 1.55); for (const x of [-4.5, -1.5, 1.5, 4.5]) mk(new T3.BoxGeometry(2, 2.4, 0.06), mat("#6a7078", 0.5, { metalness: 0.4 }), pb, x, 1.2, 1.52); }
    const lapak = grup(G, 34, 0, 2.6); { const tm = mat("#2fa85a", 0.7);
      mk(new T3.BoxGeometry(1.8, 0.05, 0.8), mm, lapak, 0, 0.8, 0); for (const sx of [-0.85, 0.85]) for (const sz of [-0.35, 0.35]) mk(new T3.BoxGeometry(0.05, 0.8, 0.05), mm, lapak, sx, 0.4, sz);
      for (const s of [-1, 1]) mk(new T3.CylinderGeometry(0.03, 0.03, 2.2, 8), mat("#7a4e2c"), lapak, s * 0.95, 1.1, -0.42); const tp = mk(new T3.BoxGeometry(2.3, 0.03, 1.3), tm, lapak, 0, 2.2, -0.1); tp.rotation.x = 0.16;
      mk(new T3.BoxGeometry(1.8, 0.36, 0.03), mat("#ffffff", 0.8, { map: papan("TELUR ASIN", "#f2c230", "#7a2e10", "Rp5.000 / butir") }), lapak, 0, 0.6, 0.42);
      // gunungan telur asin rebus di tampah + 2 telur dibelah
      const tampah = mk(new T3.CylinderGeometry(0.34, 0.3, 0.04, 30), mat("#c89a5a", 0.9), lapak, -0.4, 0.845, 0); const L = []; for (let i = 0; i < 36; i++) { const e = PR.telur(); const a = rnd() * P * 2, r = rnd() * 0.24, h = (1 - r / 0.26) * 0.1; e.position.set(-0.4 + Math.cos(a) * r, 0.9 + h, Math.sin(a) * r); e.rotation.set(rnd() * 3, rnd() * 3, P / 2); lapak.add(e); L.push(e); }
      for (let i = 0; i < 2; i++) { const b = PR.belah(); b.position.set(0.25 + i * 0.12, 0.825 + PR.JR, 0.1); b.rotation.y = 0.4 - i * 0.8; lapak.add(b); }
      const gb = PR.gerobakAyam(); gb.position.set(2.2, 0, 0.1); gb.rotation.y = -0.15; lapak.add(gb); lapak.userData.gerobak = gb; lapak.userData.telur = L; }
    const gerobakTelur = (() => { const g = grup(G, 0, 0, 0); Rincian.gerobak(g, 0, 0, 0, "TELUR ASIN"); g.position.set(6, 0, 4.6); g.visible = false; return g; })();   // didorong di jalan (adegan 29a)
    let motor = null; if (Properti.motorMatic) { motor = Properti.motorMatic({ warna: "#d8302a" }); motor.position.set(30, 0, 4.4); G.add(motor); }

    // ---------- sekeliling: pohon, semak, batu ----------
    const bebas = (x, z, r) => !(z > 1.6 - r && z < 6.6 + r) && !(Math.abs(x) < 4.5 && z > -8.5 && z < 2.8) && !(Math.abs(x + 11) < 3 && z > -2.8 && z < 2.8) && !(Math.abs(x - 11) < 3 && z > -2.8 && z < 2.8) && !(x > -4.5 && x < 3 && z > 6 && z < 12) && !(x > 20 && x < 50 && z > -14 && z < 12);
    let n = 0; for (let i = 0; i < 900 && n < 70; i++) { const x = -40 + rnd() * 70, z = -36 + rnd() * 60; if (!bebas(x, z, 1.8)) continue; n++; SetKampung.pohonRapi(G, x, z, 3.2 + rnd() * 2.6, 0.95 + rnd() * 0.5); }
    n = 0; for (let i = 0; i < 900 && n < 60; i++) { const x = -30 + rnd() * 60, z = -20 + rnd() * 40; if (!bebas(x, z, 0.6)) continue; n++; SetKampung.semakRapi(G, x, z, 0.8 + rnd() * 0.9); }
    SetKampung.rumahKampung(G, -7.2, -5.6, 0.12, ["#f2cf8e", "#e6bd74"], { atap: "#b24a2a", kanopi: "#d8803a", rapi: true }); SetKampung.rumahKampung(G, 7.4, -5.8, -0.1, ["#c8e0a0", "#b4d088"], { atap: "#a8502c", kanopi: "#3a8ac8", rapi: true });
    Rincian.batu(G, [[-4.2, 2.2, 1], [4.6, 2.1, 1.2], [-13.6, 2.3, 1.1], [13.5, 2.2, 1]]);

    const penjelas = PR.penjelas(); penjelas.grup.position.set(0, 1.6, 70); G.add(penjelas.grup);   // dunia penjelas jauh di belakang kamera
    const lampuAtur = (k) => lampu.forEach((l) => { l.L.intensity = l.kuat * k; l.bm.emissiveIntensity = 3 * k; });
    const atur = (q) => { q = q || {}; const nk = q.krat == null ? 2 : q.krat, ne = q.ember == null ? 0 : q.ember; krat.forEach((k, i) => (k.visible = i < nk)); ember.forEach((e, i) => { e.visible = i < ne; e.userData.tutup(q.emberBuka && i === 0 ? q.emberBuka : 0); });
      baskom.visible = !!q.adonan || q.adonan == null; mejaTelur.forEach((e) => (e.visible = q.mejaTelur !== false)); gerobakTelur.visible = !!q.gerobak; };
    lampuAtur(0); atur({}); G.updateMatrixWorld(true);
    const W = (o, x, y, z) => o.localToWorld(new V(x, y, z));
    return { grup: G, teras, meja, dingklik, krat, ember, emberUtama, konter, hpRaka, warung, mejaJual, kopi, bangku, pasar, lapak, gerobakTelur, motor, penjelas, kalender: kal, lampu: lampuAtur, atur,
      T: { teras: W(teras, 0, 0.18, 0.5), kerja: W(dingklik, 0, 0.18, 0), meja: W(meja, 0, 0.75, 0), kopi: W(bangku, 0, 0, 0), konter: W(konter, 0, 0, 0.9), penjualHP: W(konter, 0, 0, -0.55), warung: W(warung, 0, 0, 0.0), mejaJual: W(mejaJual, 0, 0.78, 0), lapak: W(lapak, 0, 0, -0.75), pembeli: W(lapak, 0, 0, 0.9), jalan: new V(0, 0, 4) },
      update(t) { pasar.update && pasar.update(t); } };
  }
  window.SetRush = { buat };
})();
