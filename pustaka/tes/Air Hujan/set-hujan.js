/* SET "AIR HUJAN" — SetHujan.buat(K) -> { grup, T (titik dunia), ff, drum[10], freezer[3], teras, dapur, darsih, sumur, warungEs, tpi, sekolah, loket, penjelas, lampu(k), atur(q), update(t) }
   Kampung pesisir. Kamera utama dari +Z.
   Rumah Nala di tengah (x 0, dinding depan z -2,35), teras z -1,2 (talang di tepi depan atap teras, y 2,45, z 0,15).
   Alat first flush di sudut kanan depan teras (x 3,05, z 0,15), cabang +X ke drum pertama (x 3,85). 10 drum: 2 baris (x 3,85 dan 4,55), z 0,15 → -2,95.
   Paku + jaket di sisi kiri tiang teras KANAN (x 2,78, y 1,62, z -0,15, menghadap -X; keran first flush tepat di belakang tiang). Kalender di dinding (x -1,55).
   Dapur luar di kiri rumah (x -4,6, z -3,4): atap seng, meja kompor + panci, 3 freezer (x -5.6/-4.5/-3.4, z -4,6).
   Jalan pasir z 4. Rumah Bu Darsih di seberang (x -1,5, z 10,8, menghadap -Z): teras panggung y 0,36 z 7,15..8,55, bangku z 8,15, tumpukan jeriken x -3,3, gerobak air x 1,2.
   Sumur kampung x -8, z 1,4. Pantai z -9..-14, laut z < -14 (perahu). Kelapa di tepi pantai.
   Dermaga + warung es teh di kanan (x 22..32, z -6), toko kelontong x 20. Pasar ikan (TPI) di kiri (x -26, z -6).
   SD (SetKampung.depanSekolah) di x 80, z 6. Loket kampus di x -70, z 0 (loket menghadap +Z).
   Dunia penjelas di z 120 (drum, es, atap) — kamera menghadap -Z dari z ±124.
   atur({ kemarau 0..1, isi 0..1 (air semua drum), cat 0..1, karung 0..1, lumut 0..1, airDrum "bening"|"hijau", nDrum 1..10, nFreezer 1..3, jaket bool, pikap bool, gerobak bool (cool box Nala di jalan), antre 0..1 }) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PH = PropHujan;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 2219; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const papan = (teks, bg, fg, sub) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = sub ? 104 : 120; do c.font = `900 ${uk}px Arial Black, Arial`; while (c.measureText(teks).width > w - 80 && (uk -= 6) > 30); c.fillText(teks, w / 2, sub ? h * 0.4 : h / 2); if (sub) { c.font = "700 54px Arial"; c.fillText(sub, w / 2, h * 0.78); } });
  const sengTx = (rx) => kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#8f9aa2"); g.addColorStop(0.5, "#d8dee2"); g.addColorStop(1, "#8f9aa2"); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, rx || 4, 1);
  const lampu = [];
  function bohlam(par, x, y, z, warna, kuat, jarak) {
    const g = grup(par, x, y, z); mk(new T3.CylinderGeometry(0.004, 0.004, 0.3, 6), mat("#222"), g, 0, 0.15, 0, false);
    const bm = new T3.MeshStandardMaterial({ color: lin("#fff6dc"), emissive: lin(warna || "#ffd89a"), emissiveIntensity: 0 }); mk(new T3.SphereGeometry(0.045, 16, 12), bm, g, 0, -0.03, 0, false);
    const L = new T3.PointLight(new T3.Color(warna || "#ffcf8a"), 0, jarak || 7, 2); L.position.y = -0.1; g.add(L); lampu.push({ bm, L, kuat: kuat || 2.2 }); return g;
  }
  const atapSeng = (par, w, d, x, y, z, rx) => { const s = mk(new T3.BoxGeometry(w, 0.04, d), mat("#ffffff", 0.55, { metalness: 0.4, map: sengTx(w * 0.7) }), par, x, y, z); s.rotation.x = rx || 0; return s; };
  const tiang = (par, x, z, h, m) => mk(new T3.BoxGeometry(0.11, h, 0.11), m || mat("#7a4e2c", 0.8), par, x, h / 2, z);

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -16; c.right = c.top = 16; c.far = 60; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 60, rumah: [] });
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    // tanah: rumput pesisir (bisa mengering saat kemarau), pasir pantai, jalan pasir
    const rumputM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#ffffff", ["#e6e6e6", "#f6f6f6", "#d8d8d8"], 2600, 6), 28, 16), color: lin("#86b052"), roughness: 0.96 });
    datar(130, 22, rumputM, 0, 0, 3.0);
    const pasirM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#e2cc96", ["#d6be86", "#eedcaa", "#c8ae78", "#f2e4bc"], 2400, 5), 24, 6), roughness: 0.97 });
    datar(130, 8, pasirM, 0, 0.004, -10.5); datar(130, 14, pasirM, 0, -0.002, 16);
    { const j = datar(130, 3.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, (c, w, h) => { bintik("#d4b884", ["#c4a874", "#e0c896", "#b89a66"], 2600, 5)(c, w, h); c.globalAlpha = 0.3; c.fillStyle = "#a88a5a"; for (const y of [0.3, 0.7]) c.fillRect(0, h * (y - 0.06), w, h * 0.12); c.globalAlpha = 1; }, 16, 1), roughness: 0.96 }), 0, 0.016, 4); j.name = "jalan"; }
    const halaman = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#cdb07e", ["#bea070", "#dcc092", "#ae9060"], 1800, 5), 3, 2), roughness: 0.97 });
    datar(12, 4, halaman, 1.5, 0.012, 0.6); datar(5, 4, halaman, -4.5, 0.012, -3.2);
    const retak = datar(14, 6, new T3.MeshStandardMaterial({ map: kv(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(90,60,30,.75)"; c.lineWidth = 2; for (let i = 0; i < 70; i++) { let x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.5) * 30; c.lineTo(x, y); } c.stroke(); } }), transparent: true, opacity: 0, depthWrite: false }), -2, 0.02, 1.2);
    // laut
    const lautTx = kv(512, 512, (c, w, h) => { c.fillStyle = "#2a8ab4"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, l = 10 + rnd() * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 4, x + l, y); c.stroke(); } }, 60, 30);
    const laut = datar(900, 420, new T3.MeshStandardMaterial({ map: lautTx, roughness: 0.18, metalness: 0.15 }), 0, 0.03, -224); laut.receiveShadow = false;
    const buih = datar(130, 1.2, new T3.MeshStandardMaterial({ color: lin("#f4f8f8"), roughness: 0.5, transparent: true, opacity: 0.7 }), 0, 0.035, -14.1);
    const PRH = []; [[-6, -11.6, 0.4], [-1.5, -12.2, 1.9], [9, -11.8, -0.2]].forEach(([x, z, r]) => { const b = SetTeluk.perahu(); b.position.set(x, -0.08, z); b.rotation.set(0, r, 0.08); G.add(b); PRH.push(b); });
    [[-14, -34, 0.3], [6, -48, -0.5], [24, -40, 1.2], [-30, -60, 0.8]].forEach(([x, z, r]) => { const b = SetTeluk.perahu(); b.position.set(x, -0.25, z); b.rotation.y = r; G.add(b); PRH.push(b); });
    for (let i = 0; i < 12; i++) { const x = -40 + i * 7.3 + rnd() * 2; if (Math.abs(x - 2) < 6 || (x > 17 && x < 35) || (x < -20 && x > -32)) continue; SetKampung.kelapa(G, x, -8.4 - rnd() * 1.4, 6 + rnd() * 2, 0.18 + rnd() * 0.12); }

    // ---------- RUMAH + TERAS NALA ----------
    { const rm = SetKampung.rumahKampung(G, 0, -4.6, 0, ["#f2e6c8", "#e4d4b0"], { atap: "#2f6a8a", kanopi: "#2fa39a", rapi: true, tanpaPot: true }); rm.children.slice().forEach((o) => { if (o.position.z > 2.25 + 0.3 && o.position.y < 3.2) rm.remove(o); }); }
    const teras = grup(G, 0, 0, -1.2); const kayuT = mat("#7a4e2c", 0.8);
    const semen = mat("#ffffff", 0.9, { map: kv(512, 256, (c, w, h) => { c.fillStyle = "#c9c4ba"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(110,100,90,.35)"; c.lineWidth = 3; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }) });
    mk(new T3.BoxGeometry(6, 0.18, 2.3), semen, teras, 0, 0.09, 0); mk(new T3.BoxGeometry(1.2, 0.09, 0.4), semen, teras, 0, 0.045, 1.35);
    for (const x of [-2.85, 2.85]) mk(new T3.BoxGeometry(0.12, 2.5, 0.12), kayuT, teras, x, 1.25, 1.05);
    atapSeng(teras, 6.4, 2.7, 0, 2.6, 0.1, 0.09);
    // talang di tepi depan atap teras: x -3,1 .. 3,1, z dunia 0,15; turun lewat alat first flush di x 3,05
    { const tl = mk(new T3.CylinderGeometry(0.08, 0.08, 6.2, 20, 1, true, 0, P), mat("#b8bec2", 0.45, { metalness: 0.5, side: T3.DoubleSide }), teras, 0, 2.47, 1.35); tl.rotation.z = P / 2; tl.rotation.x = P; }
    const ff = PH.firstFlush({ tinggi: 2.47, cabang: 0.8 }); ff.position.set(3.05, 0, 0.15); G.add(ff); ff.children.slice(0, 4).forEach((o) => (o.visible = false));   // talang bawaan disembunyikan, pakai talang teras
    const paku = grup(G, 2.78, 1.82, -0.15, -P / 2); const jaket = PH.jaketGantung(); paku.add(jaket);
    const kal = PH.kalender10(); kal.position.set(-1.55, 1.55, -2.33); G.add(kal);
    bohlam(teras, 0, 2.3, 0.2, "#ffd18a", 2.4, 8);
    const mm = mat("#9a6a3c", 0.75);
    const meja = grup(teras, -1.3, 0.18, 0.2); mk(new T3.BoxGeometry(1.1, 0.05, 0.6), mm, meja, 0, 0.525, 0); for (const sx of [-0.5, 0.5]) for (const sz of [-0.25, 0.25]) mk(new T3.BoxGeometry(0.05, 0.525, 0.05), mm, meja, sx, 0.2625, sz);
    const kursi = grup(teras, -1.3, 0.18, -0.4); mk(new T3.BoxGeometry(0.42, 0.04, 0.4), mm, kursi, 0, 0.29, 0); for (const sx of [-0.18, 0.18]) for (const sz of [-0.17, 0.17]) mk(new T3.BoxGeometry(0.04, 0.29, 0.04), mm, kursi, sx, 0.145, sz); mk(new T3.BoxGeometry(0.42, 0.36, 0.04), mm, kursi, 0, 0.49, -0.19);
    const buku = PH.buku(); buku.position.set(-0.1, 0.551, -0.165); buku.rotation.y = Math.PI; meja.add(buku);   /* 23 Des: diputar 180° — tulisan tegak dibaca dari kursi Nala (dulu terbalik) */ const bukuT = PH.bukuTutup(); bukuT.position.set(0.35, 0.551, -0.1); meja.add(bukuT);
    // ---------- DRUM (2 baris × 5) + pipa luapan ----------
    const drum = []; for (let i = 0; i < 10; i++) { const d = PH.drum(); d.position.set(3.85 + (i % 2) * 0.7, 0, 0.15 - Math.floor(i / 2) * 0.78); G.add(d); drum.push(d); }
    { const pv = mat("#e6e8e4", 0.45); { const o = mk(new T3.CylinderGeometry(0.03, 0.03, 3.12, 12), pv, G, 4.2, 0.8, 0.15 - 1.56); o.rotation.x = P / 2; for (let i = 0; i < 10; i++) { const c = mk(new T3.CylinderGeometry(0.022, 0.022, 0.07, 10), pv, G, i % 2 ? 4.235 : 4.165, 0.8, 0.15 - Math.floor(i / 2) * 0.78); c.rotation.z = P / 2; } } }
    // ---------- DAPUR LUAR (kiri) ----------
    const dapur = grup(G, -4.6, 0, -3.4); for (const [x, z] of [[-1.5, 1.3], [1.5, 1.3], [-1.5, -1.6], [1.5, -1.6]]) tiang(dapur, x, z, 2.3); atapSeng(dapur, 3.6, 3.4, 0, 2.32, -0.15, -0.1);
    const mejaK = grup(dapur, 0.6, 0, 0.3); mk(new T3.BoxGeometry(1.2, 0.06, 0.6), mm, mejaK, 0, 0.78, 0); for (const sx of [-0.55, 0.55]) for (const sz of [-0.25, 0.25]) mk(new T3.BoxGeometry(0.05, 0.78, 0.05), mm, mejaK, sx, 0.39, sz);
    const kompor = Properti.komporGas ? Properti.komporGas({}) : null; if (kompor) { kompor.position.set(-0.2, 0.81, 0); mejaK.add(kompor); }
    const panci = PropRush.panciRebus({}); panci.position.set(-0.2, kompor ? 0.92 : 0.81, 0); mejaK.add(panci);
    const freezer = []; for (let i = 0; i < 3; i++) { const f = PH.freezer({ isi: 0.8 }); f.position.set(-1.0 + i * 1.1, 0, -1.2); dapur.add(f); freezer.push(f); }
    bohlam(dapur, 0, 2.1, 0, "#ffd18a", 2.2, 7);
    // ---------- RUMAH BU DARSIH (seberang) ----------
    SetKampung.rumahKampung(G, -1.5, 10.8, P, ["#f4c8d8", "#e8b4c8"], { atap: "#a8502c", kanopi: "#8a3ab8", rapi: true });
    const darsih = grup(G, -1.5, 0.36, 8.15, P); const bangku = grup(darsih, 0, 0, 0); mk(new T3.BoxGeometry(1.8, 0.05, 0.38), mm, bangku, 0, 0.44, 0); for (const sx of [-0.8, 0.8]) for (const sz of [-0.14, 0.14]) mk(new T3.BoxGeometry(0.05, 0.44, 0.05), mm, bangku, sx, 0.22, sz);
    const jeriken = []; for (let i = 0; i < 14; i++) { const j = PropTelur.jeriken({}); const lv = i < 6 ? 0 : i < 10 ? 1 : i < 13 ? 2 : 3, idx = i < 6 ? i : i < 10 ? i - 6 : i < 13 ? i - 10 : 0, n = [6, 4, 3, 1][lv]; j.position.set(-2.3 + (idx - (n - 1) / 2) * 0.3, lv * 0.36, 0.15 + (lv % 2) * 0.02); darsih.add(j); jeriken.push(j); }
    const gerobakAir = grup(G, 2.6, 0, 8.1, P + 0.25); Rincian.gerobak(gerobakAir, 0, 0, 0, "AIR BERSIH");
    // ---------- SUMUR KAMPUNG ----------
    const sumur = Properti.sumur({}); sumur.position.set(-8, 0, 1.4); G.add(sumur);
    // ---------- DERMAGA + WARUNG ES TEH + TOKO (kanan) ----------
    const warungEs = grup(G, 0, 0, 0); const kayuD = mat("#8a6a48", 0.85);
    { const d = grup(G, 30, 0, -14); for (let i = 0; i < 26; i++) mk(new T3.BoxGeometry(2.4, 0.08, 0.36), kayuD, d, 0, 0.62, -i * 0.42); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) mk(new T3.CylinderGeometry(0.09, 0.09, 1.6, 10), mat("#6a4a30"), d, s * 1.1, 0, -i * 1.8); }
    const gerobakEs = []; [[24.5, "#d8322a", "ES TEH"], [27.8, "#2a7ad8", "ES JERUK"], [31.1, "#2fa85a", "ES TEH MANIS"]].forEach(([x, w, t]) => { const gb = Properti.gerobakEs({ warna: w, teks: t, payung: true }); gb.position.set(x, 0, -6); G.add(gb); gerobakEs.push(gb); });
    const toko = grup(G, 20, 0, -6.6); Rincian.warung(toko, 0, 0, 0); toko.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[4] && o.material[4].map) o.material[4] = mat("#ffffff", 0.8, { map: papan("TOKO SRI", "#1f5fbf", "#ffffff", "KELONTONG") }); });
    let motor = null; if (Properti.motorMatic) { motor = Properti.motorMatic({ warna: "#2a7ad8" }); motor.position.set(21.6, 0, -3.9); motor.rotation.y = -0.4; G.add(motor); }
    // ---------- PASAR IKAN (TPI, kiri) ----------
    const tpi = grup(G, -26, 0, -6); for (const x of [-4, 0, 4]) for (const z of [-2, 2]) tiang(tpi, x, z, 3.2, mat("#8e8a84", 0.6)); atapSeng(tpi, 9.4, 5.2, 0, 3.25, 0, 0.06);
    mk(new T3.BoxGeometry(2.2, 0.35, 0.08), mat("#ffffff", 0.8, { map: papan("TPI", "#1f5fbf", "#ffffff", "TEMPAT PELELANGAN IKAN") }), tpi, 0, 2.95, 2.1);
    const ikanM = [mat("#a8c4d4", 0.35, { metalness: 0.2 }), mat("#e08a7a", 0.4, { metalness: 0.1 }), mat("#7a98b0", 0.35, { metalness: 0.2 })];
    for (const x of [-2.6, 0, 2.6]) { const m = grup(tpi, x, 0, 0.4); mk(new T3.BoxGeometry(1.8, 0.06, 0.9), mat("#d8dcdc", 0.4), m, 0, 0.82, 0); for (const sx of [-0.85, 0.85]) for (const sz of [-0.4, 0.4]) mk(new T3.BoxGeometry(0.05, 0.82, 0.05), mat("#8e8a84"), m, sx, 0.41, sz);
      for (let i = 0; i < 16; i++) { const f = mk(new T3.SphereGeometry(0.1, 12, 8), ikanM[i % 3], m, -0.7 + (i % 8) * 0.2, 0.9, -0.2 + Math.floor(i / 8) * 0.35); f.scale.set(1.3, 0.45, 0.7); f.rotation.y = P / 2; f.rotation.y = (rnd() - 0.5) * 0.5; const ek = mk(new T3.ConeGeometry(0.045, 0.07, 4), ikanM[i % 3], m, -0.7 + (i % 8) * 0.2, 0.9, -0.2 + Math.floor(i / 8) * 0.35 - 0.12); ek.rotation.x = -P / 2; } for (const b of [-0.6, 0.6]) { const bk = mk(new T3.CylinderGeometry(0.2, 0.16, 0.22, 16, 1, true), mat("#2a7ad8", 0.6, { side: T3.DoubleSide }), m, b, 0.11, 0.75); } }
    const timbangan = grup(tpi, 0.62, 0.85, 0.72);   /* 23 Des: dulu x 1,4 = melayang di celah antar-meja */ mk(new T3.BoxGeometry(0.3, 0.12, 0.3), mat("#d8322a", 0.5), timbangan, 0, 0.06, 0); mk(new T3.CylinderGeometry(0.17, 0.17, 0.02, 20), mat("#c8ccd0", 0.3, { metalness: 0.6 }), timbangan, 0, 0.14, 0);
    // ---------- SD ----------
    const sekolah = SetKampung.depanSekolah ? SetKampung.depanSekolah(scene, new V(80, 0, 6), {}) : null;
    // ---------- LOKET KAMPUS ----------
    const loket = grup(G, -70, 0, 0); { const tembok = mat("#ffffff", 0.85, { map: kv(512, 256, (c, w, h) => { c.fillStyle = "#efe2c4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f3f8a"; c.fillRect(0, h * 0.86, w, h * 0.14); c.fillStyle = "#d8c8a4"; c.fillRect(0, h * 0.83, w, 6); }, 3, 1) }), biru = mat("#1f3f8a", 0.6);
      for (const x of [-3.6, 3.6]) { mk(new T3.BoxGeometry(1.4, 1.2, 0.06), mat("#9fd0e8", 0.1, { metalness: 0.2 }), loket, x, 2.0, -1.03); mk(new T3.BoxGeometry(1.5, 1.3, 0.04), mat("#ffffff", 0.5), loket, x, 2.0, -1.06); }
      mk(new T3.PlaneGeometry(1.2, 0.8), mat("#ffffff", 0.8, { map: kv(256, 170, (c, w, h) => { c.fillStyle = "#fffbe8"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f3f8a"; c.font = "900 26px Arial"; c.fillText("JADWAL BAYAR UKT", 14, 36); c.font = "600 18px Arial"; ["Semester Ganjil", "1 - 15 Agustus", "Bawa kartu mahasiswa"].forEach((t, i) => c.fillText(t, 14, 76 + i * 30)); }) }), loket, 1.6, 1.6, -1.04, false);
      mk(new T3.BoxGeometry(10, 0.15, 6), mat("#d8d4cc", 0.8), loket, 0, 0.075, 0); for (const [w, h, x, y] of [[4.2, 4, -2.9, 2], [4.2, 4, 2.9, 2], [1.6, 1.0, 0, 0.5], [1.6, 2.1, 0, 2.95]]) mk(new T3.BoxGeometry(w, h, 0.3), tembok, loket, x, y, -1.2);   /* tembok berlubang jendela loket 1,6 x 0,9 */
      const jd = mk(new T3.BoxGeometry(1.6, 0.9, 0.05), mat("#bfe2ee", 0.05, { transparent: true, opacity: 0.35 }), loket, 0, 1.45, -1.03, false); mk(new T3.BoxGeometry(2.2, 0.08, 0.5), mat("#c8b090", 0.6), loket, 0, 1.0, -0.85); mk(new T3.BoxGeometry(1.0, 0.05, 0.6), mat("#c8b090", 0.6), loket, 0, 0.98, -1.5);
      mk(new T3.BoxGeometry(3.2, 0.5, 0.06), mat("#ffffff", 0.8, { map: papan("LOKET KEUANGAN", "#1f3f8a", "#ffffff", "PEMBAYARAN UKT") }), loket, 0, 2.5, -1.03);
      for (const x of [-3.5, 3.5]) { mk(new T3.BoxGeometry(1.2, 2.2, 0.06), mat("#7a5a3a", 0.6), loket, x, 1.1, -1.03); }
      for (let i = 0; i < 4; i++) { const k = grup(loket, -3 + i * 0.6, 0.15, 1.6); mk(new T3.BoxGeometry(0.42, 0.04, 0.4), biru, k, 0, 0.44, 0); mk(new T3.BoxGeometry(0.42, 0.4, 0.04), biru, k, 0, 0.66, -0.19); for (const sx of [-0.18, 0.18]) mk(new T3.BoxGeometry(0.04, 0.44, 0.04), mat("#555"), k, sx, 0.22, 0); }
      const tb = mk(new T3.CylinderGeometry(0.03, 0.03, 6, 8), mat("#c8ccd0", 0.3, { metalness: 0.6 }), loket, 4.6, 3, 1.5); mk(new T3.PlaneGeometry(1.2, 0.8), mat("#f2c62e", 0.8, { side: T3.DoubleSide }), loket, 5.2, 5.5, 1.5, false);
      mk(new T3.BoxGeometry(14, 6, 0.4), tembok, loket, 0, 3, -6); for (const x of [-5.4, 5.4]) SetKampung.pohonRapi(loket, x, 2.6, 3.2, 1.0); mk(new T3.PlaneGeometry(10, 1.2), mat("#9a9a96", 0.9), loket, 0, 0.16, 1.4, false).rotation.x = -P / 2; }
    // ---------- sekeliling ----------
    const bebas = (x, z, r) => !(z > 1.6 - r && z < 6.6 + r) && !(Math.abs(x) < 6 && z > -8 && z < 2.8) && !(x > -7.2 && x < -2 && z > -6 && z < 0) && !(Math.abs(x + 1.5) < 4.5 && z > 6 && z < 14) && !(Math.abs(x + 8) < 2 && Math.abs(z - 1.4) < 2) && z > -8;
    let n = 0; for (let i = 0; i < 900 && n < 40; i++) { const x = -40 + rnd() * 75, z = -8 + rnd() * 30; if (!bebas(x, z, 1.8) || (x > 17 && x < 36) || (x < -20 && x > -33)) continue; n++; SetKampung.pohonRapi(G, x, z, 3.0 + rnd() * 2.2, 0.9 + rnd() * 0.5); }
    n = 0; for (let i = 0; i < 900 && n < 40; i++) { const x = -30 + rnd() * 60, z = -7 + rnd() * 26; if (!bebas(x, z, 0.6) || (x > 17 && x < 36) || (x < -20 && x > -33)) continue; n++; SetKampung.semakRapi(G, x, z, 0.7 + rnd() * 0.8); }
    SetKampung.rumahKampung(G, -9.0, -4.6, 0.1, ["#c8e0a0", "#b4d088"], { atap: "#a8502c", kanopi: "#3a8ac8", rapi: true }); SetKampung.rumahKampung(G, 10.5, -4.8, -0.08, ["#a8d4e8", "#94c2d8"], { atap: "#8a3a2a", kanopi: "#d8803a", rapi: true }); SetKampung.rumahKampung(G, 7.5, 11.2, P, ["#f2cf8e", "#e6bd74"], { atap: "#b24a2a", kanopi: "#2f8a6a", rapi: true });
    Rincian.batu(G, [[-5.2, 2.3, 1], [6.6, 2.1, 1.2], [-12.6, 2.3, 1.1], [13.5, 2.2, 1]]);
    // ---------- PIKAP, GEROBAK COOL BOX (diatur adegan) ----------
    const pikap = PH.pikap({ warna: "#e8ecef" }); pikap.position.set(6.5, 0, 4.2); pikap.rotation.y = P; G.add(pikap);
    const gerobak = PH.gerobakCool(); gerobak.position.set(1.5, 0, 4.4); G.add(gerobak);
    // ---------- DUNIA PENJELAS (z 120) ----------
    const pj = grup(G, 0, 0, 120); const pjDrum = PH.penjelasDrum(), pjEs = PH.penjelasEs(), pjAtap = PH.penjelasAtap(); pjDrum.grup.position.set(0, 0, 0); pjEs.grup.position.set(-6, 0, 0); pjAtap.grup.position.set(6, 0, 0); pj.add(pjDrum.grup, pjEs.grup, pjAtap.grup);
    datar(30, 10, new T3.MeshStandardMaterial({ color: lin("#e8e2d0"), roughness: 0.95 }), 0, 0.01, 120);
    const penjelas = { drum: pjDrum, es: pjEs, atap: pjAtap, pusat: { drum: new V(0, 0.8, 120), es: new V(-6, 0.8, 120), atap: new V(6, 1, 120) } };

    const lampuAtur = (k) => lampu.forEach((l) => { l.L.intensity = l.kuat * k; l.bm.emissiveIntensity = 3 * k; });
    const HIJAU = lin("#86b052"), KERING = lin("#c4b06a");
    const atur = (q) => { q = q || {}; const km = q.kemarau || 0; rumputM.color.copy(HIJAU).lerp(KERING, km); retak.material.opacity = km;
      const nd = q.nDrum == null ? 10 : q.nDrum; drum.forEach((d, i) => { d.visible = i < nd; d.userData.isi(q.isi == null ? 0.75 : q.isi); d.userData.air(q.airDrum || "bening"); d.userData.lumut(q.lumut || 0); d.userData.karung(q.karung == null ? 0 : q.karung); d.userData.cat(q.cat == null ? 0 : q.cat); d.userData.tutup(0); });
      const nf = q.nFreezer == null ? 1 : q.nFreezer; freezer.forEach((f, i) => { f.visible = i < nf; f.userData.tutup(0); });
      jaket.userData.ada(q.jaket !== false); pikap.visible = !!q.pikap; gerobak.visible = !!q.gerobak; ff.userData.air(q.ff == null ? 0 : q.ff); ff.userData.semburan(0, 0); ff.userData.alir(0); ff.userData.potong(false); ff.userData.cabang(q.cabang !== false); };
    lampuAtur(0); atur({}); G.updateMatrixWorld(true);
    const W = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(new V(x, y, z)); };
    return { grup: G, teras, meja, kursi, buku, bukuT, ff, paku, jaket, drum, dapur, mejaK, panci, freezer, darsih, bangku, jeriken, gerobakAir, sumur, gerobakEs, toko, tpi, timbangan, sekolah, loket, pikap, gerobak, motor, perahu: PRH, kalender: kal, penjelas, lampu: lampuAtur, atur,
      T: { teras: W(teras, 0, 0.18, 0.5), paku: W(paku, 0, 0, 0), keran: W(ff, 0, 0.32, 0.1), drum0: W(drum[0], 0, 0, 0), meja: W(meja, 0, 0.55, 0), kursi: W(kursi, 0, 0.18, 0), dapur: W(mejaK, 0, 0.81, 0), freezer: W(freezer[0], 0, 0, 0.5), darsih: W(bangku, 0, 0, 0), sumur: new V(-8, 0, 1.4), jalan: new V(0, 0, 4), warungEs: new V(27.8, 0, -6), tpi: new V(-26, 0, -6), loket: W(loket, 0, 0.15, -0.4), sd: sekolah ? sekolah.titik.gerbang : new V(80, 0, 6), pantai: new V(0, 0, -11) },
      update(t) { lautTx.offset.set(t * 0.004, t * 0.002); buih.material.opacity = 0.55 + 0.2 * Math.sin(t * 1.3); sekolah && sekolah.update && sekolah.update(t); } };
  }
  window.SetHujan = { buat };
})();
