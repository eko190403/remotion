/* SET "MANGGA MUDA" — SetMangga.buat(K) -> { grup, pohon[40], utama, atur(q | (i)=>q), lubang, keranjang, lapak, lapakAsinan, pikapKota, pikapBandi, kebunBandi[6], toko, lampuToko(k), penjelas, T, update }
   Kamera utama dari +Z.
   Kebun Sekar: 4 baris × 10 pohon (jarak 5 m), x −20..25, baris z 0 / −6 / −12 / −18. Pohon utama = baris depan i 4 (x 0, z 0). Baris depan rinci, baris belakang lebih ringan.
   Lubang sampah di depan kanan pohon utama (x 3,6, z 4,4; tanggul r 1,5) + keranjang di kirinya (x 1,4 z 5,4 & x 1,2 z 4,4).
   Jalan tanah kebun z 7,4 (lebar 2,6). Jalan aspal kampung z 12 (lebar 5, sumbu X).
   Lapak pinggir jalan x −7, z 9,4 (menghadap +Z, pembeli di z 10,4). Pikap tengkulak kota di aspal x 5, z 12,8. Pikap Pak Bandi x −15, z 12,8.
   Rumah Sekar di kanan kebun (x 33, z −2). Kebun Pak Bandi di kiri, dipisah pagar bambu (x −32..−44, 2 baris × 3).
   Minimarket (interior) di x 300, z 0: kasir menghadap +Z (Sekar berdiri x 300, z −1,1), pembeli z 0,4. Kamera dari z +3.
   Dunia penjelas di z 120 (piring nasi + buah). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PM = PropMangga;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 5153; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const tulisan = (teks, bg, fg, w, h, sub) => kv(w || 1024, h || 256, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = H * (sub ? 0.42 : 0.56); do c.font = `900 ${uk}px Arial`; while (c.measureText(teks).width > W * 0.9 && (uk -= 4) > 10); c.fillText(teks, W / 2, H * (sub ? 0.38 : 0.52)); if (sub) { c.font = `700 ${H * 0.24}px Arial`; c.fillText(sub, W / 2, H * 0.76); } });

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; c.far = 50; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 99, rumah: [] }); G.children[0].children.slice().forEach((o) => { if (o.isGroup && o.position.lengthSq() < 1) return; if (o.position.z > 9 && Math.abs(o.position.x) < 30) G.children[0].remove(o); });
    const datar = (w, d, m, x, y, z, par) => { const o = mk(new T3.PlaneGeometry(w, d), m, par || G, x, y, z, false); o.rotation.x = -P / 2; return o; };
    datar(160, 110, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#78ac4e", ["#6a9e42", "#8abc5c", "#5c9038", "#98c86a"], 2600, 6), 38, 26), roughness: 0.96 }), 0, 0, -10).name = "tanah";

    // ---------- KEBUN SEKAR ----------
    const mT = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#a87a4c", ["#976a3e", "#ba8c5c", "#86592f", "#c79c6c"], 2400, 6), 3, 3), roughness: 0.97 });
    const piring = (x, z, r) => { const s = new T3.Shape(); for (let i = 0; i < 40; i++) { const a = i / 40 * P * 2, k = r * (1 + 0.06 * Math.sin(a * 5 + x) + 0.04 * Math.sin(a * 9 + z)); s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k); } const g = new T3.ShapeGeometry(s), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 3, p.getY(i) / 3); const o = mk(g, mT, G, x, 0.012, z, false); o.rotation.x = -P / 2; return o; };   // piringan tanah di bawah tiap pohon
    const pohon = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const x = -20 + i * 5 + (r % 2) * 0.6 + (rnd() - 0.5) * 0.4, z = -6 * r + (rnd() - 0.5) * 0.4, utama = !r && i === 4;
      const p = PM.pohon(r === 0 ? { seed: 21 + i * 13 } : { seed: 21 + i * 13 + r * 97, nDompol: 10, n: 4, daun: 2600 }); p.position.set(utama ? 0 : x, 0, utama ? 0 : z); p.scale.setScalar(utama ? 1 : 0.9 + rnd() * 0.18); p.rotation.y = rnd() * 6; G.add(p); pohon.push(p); piring(p.position.x, p.position.z, 1.7); }
    const atur = (q) => pohon.forEach((p, i) => p.userData.set(typeof q === "function" ? q(i) : q));
    const jl = datar(160, 2.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, (c, w, h) => { bintik("#c49c68", ["#b48a56", "#d4ae7c", "#a47a48", "#dcc096"], 2600, 5)(c, w, h); c.globalAlpha = 0.35; c.fillStyle = "#8f683c"; for (const y of [0.3, 0.7]) c.fillRect(0, h * (y - 0.06), w, h * 0.12); c.globalAlpha = 1; }, 20, 1), roughness: 0.96 }), 0, 0.016, 7.4); jl.name = "jalanTanah";

    // lubang sampah + keranjang + cangkul
    const lubang = PM.lubang({ isi: 0.6 }); lubang.position.set(3.6, 0, 4.4); G.add(lubang);
    const keranjang = PM.keranjang({}); keranjang.position.set(1.4, 0, 5.4); G.add(keranjang);
    const keranjang2 = PM.keranjang({ seed: 43 }); keranjang2.position.set(1.2, 0, 4.4); G.add(keranjang2);
    if (Properti.cangkul) { const c = Properti.cangkul(); c.position.set(5.0, 0.02, 3.6); c.rotation.set(0, -0.6, P / 2 - 0.12); G.add(c); }

    // ---------- JALAN ASPAL + LAPAK ----------
    datar(160, 5, new T3.MeshStandardMaterial({ map: kv(1024, 128, (c, w, h) => { bintik("#4a4c50", ["#3e4044", "#56585c", "#46484c"], 3000, 3)(c, w, h); c.fillStyle = "#e8e4d4"; for (let x = 0; x < w; x += 64) c.fillRect(x, h / 2 - 2, 34, 4); }, 16, 1), roughness: 0.9 }), 0, 0.02, 12);
    for (const z of [9.45, 14.55]) datar(160, 0.3, mat("#b8a888", 0.95), 0, 0.022, z);
    const lapak = PM.lapak({}); lapak.position.set(-7, 0, 9.4); G.add(lapak);
    const lapakAsinan = PM.lapak({ mode: "asinan" }); lapakAsinan.position.set(-9.2, 0, 9.4); lapakAsinan.visible = false; G.add(lapakAsinan);
    const pikapKota = PropHujan.pikap({ warna: "#f2f2f0" }); pikapKota.position.set(5, 0, 12.8); G.add(pikapKota);
    const pikapBandi = PropHujan.pikap({ warna: "#3a6ab8" }); pikapBandi.position.set(-15, 0, 12.8); G.add(pikapBandi);
    { const pp = grup(G, -2.4, 0, 9.0); mk(new T3.CylinderGeometry(0.04, 0.04, 1.5, 8), mat("#7a5a3a"), pp, 0, 0.75, 0); const mP = new T3.MeshStandardMaterial({ map: tulisan("KEBUN MANGGA", "#f6eed8", "#2f6a1e", 1024, 440, "Bu Sekar"), roughness: 0.8 }); mk(new T3.PlaneGeometry(1.1, 0.5), mP, pp, 0, 1.4, 0.05); mk(new T3.PlaneGeometry(1.1, 0.5), mP, pp, 0, 1.4, 0.045).rotation.y = Math.PI; }   // 23 Des: dua sisi terbaca benar (DoubleSide bikin tulisan terbalik dari belakang)

    // ---------- RUMAH SEKAR + SEKELILING ----------
    const rumah = SetKampung.rumahKampung(G, 33, -2, -0.35, ["#f2cf8e", "#e6bd74"], { atap: "#b24a2a", kanopi: "#2f8a6a", rapi: true });
    SetKampung.rumahKampung(G, 40, 9.6, P + 0.1, ["#a8d4e8", "#94c2d8"], { atap: "#8a3a2a", kanopi: "#d8803a", rapi: true }); SetKampung.rumahKampung(G, -24, 21, P, ["#c8e0a0", "#b4d088"], { atap: "#a8502c", kanopi: "#3a8ac8", rapi: true }); SetKampung.rumahKampung(G, 14, 20.5, P - 0.06, ["#f0c0b0", "#e0ac9c"], { atap: "#7a3a2a", kanopi: "#3aa86a", rapi: true });
    Rincian.jemuran(G, 38, -6.4, -0.3);

    // ---------- KEBUN PAK BANDI (kiri, pagar bambu) ----------
    const bb = mat("#c8a65a", 0.7), kebunBandi = [];
    { const pg = grup(G); for (let i = 0; i < 34; i++) { const z = 4.4 - i * 0.7; mk(new T3.CylinderGeometry(0.024, 0.03, 0.9, 8), bb, pg, -27.5, 0.45, z).rotation.x = (rnd() - 0.5) * 0.08; } for (const y of [0.32, 0.68]) mk(new T3.CylinderGeometry(0.02, 0.02, 24, 6), bb, pg, -27.5, y, -7.2).rotation.x = P / 2; }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const p = PM.pohon({ seed: 401 + i * 19 + r * 7, nDompol: i === 1 && !r ? 28 : 12, n: 5, daun: i === 1 && !r ? 5200 : 3000 }); p.position.set(-32 - i * 5.4, 0, -1 - r * 6); p.rotation.y = rnd() * 6; p.scale.setScalar(0.95 + rnd() * 0.1); G.add(p); kebunBandi.push(p); piring(p.position.x, p.position.z, 1.7); }
    const aturBandi = (q) => kebunBandi.forEach((p, i) => p.userData.set(typeof q === "function" ? q(i) : q));

    // ---------- PELENGKAP: pohon latar, semak, rumput, batu ----------
    const bebas = (x, z, r) => !(x > -24 && x < 28 && z > -22 && z < 15.5) && !(x > -46 && x < -26 && z > -11 && z < 15.5) && !(x > 26 && x < 46 && z > -9 && z < 16) && !(z > 8.5 && z < 15.5) && !(x > -30 && x < 20 && z > 17 && z < 25);
    let n = 0; for (let i = 0; i < 900 && n < 70; i++) { const x = -60 + rnd() * 120, z = -48 + rnd() * 80; if (!bebas(x, z, 1.6)) continue; n++; SetKampung.pohonRapi(G, x, z, 3.2 + rnd() * 2.6, 0.95 + rnd() * 0.5); }
    n = 0; for (let i = 0; i < 900 && n < 60; i++) { const x = -45 + rnd() * 90, z = -30 + rnd() * 50; if (!bebas(x, z, 0.5)) continue; n++; SetKampung.semakRapi(G, x, z, 0.8 + rnd() * 0.9); }
    { const A = []; for (let i = 0; i < 3200; i++) { const x = -30 + rnd() * 62, z = -22 + rnd() * 30; if ((z > 6 && z < 15) || pohon.concat(kebunBandi).some((p) => Math.hypot(p.position.x - x, p.position.z - z) < 1.9) || Math.hypot(x - 3.6, z - 4.4) < 2 || Math.hypot(x - 1.3, z - 4.9) < 0.9) continue; A.push([x, z]); } Rincian.rumput(G, A, { n: 6, tinggi: 0.17, sebar: 0.2 }); }
    Rincian.batu(G, [[-12.6, 5.8, 1], [9.4, 5.6, 1.2], [18.6, 5.9, 1.1], [-4.6, 15.4, 1.0]]);

    // ---------- MINIMARKET (interior, x 80) ----------
    const toko = grup(G, 300, 0, 0), lampuT = [];
    { const lt = kv(512, 512, (c, w) => { c.fillStyle = "#ecebe6"; c.fillRect(0, 0, w, w); c.strokeStyle = "#c8c6c0"; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, w); c.moveTo(0, i * w / 4); c.lineTo(w, i * w / 4); c.stroke(); } }, 7, 6);
      datar(14, 12, new T3.MeshStandardMaterial({ map: lt, roughness: 0.35 }), 0, 0.005, 0, toko).receiveShadow = true;
      const dn = mat("#eee6d6", 0.85), pita = mat("#d8322a", 0.5);
      mk(new T3.BoxGeometry(14, 3.2, 0.15), dn, toko, 0, 1.6, -4); mk(new T3.BoxGeometry(0.15, 3.2, 8), dn, toko, -7, 1.6, 0); mk(new T3.BoxGeometry(0.15, 3.2, 8), dn, toko, 7, 1.6, 0);
      mk(new T3.BoxGeometry(14, 0.18, 0.02), pita, toko, 0, 2.45, -3.92); mk(new T3.BoxGeometry(14, 0.1, 8), mat("#f6f6f2", 0.9), toko, 0, 3.2, 0, false);
      for (const x of [-3.5, 0, 3.5]) for (const z of [-2, 1.5]) { const pn = mk(new T3.BoxGeometry(1.4, 0.04, 0.3), new T3.MeshStandardMaterial({ color: lin("#ffffff"), emissive: lin("#f4fbff"), emissiveIntensity: 1.6 }), toko, x, 3.14, z, false); pn.userData.tanpaTinta = true; }
      for (const [x, z] of [[-2.5, -1.5], [2.5, -1.5], [0, 2]]) { const L = new T3.PointLight(new T3.Color("#f6fbff"), 0, 14, 1.6); L.position.set(x, 2.9, z); toko.add(L); lampuT.push(L); }
      // meja kasir (Sekar di belakang, menghadap +Z)
      const kt = grup(toko, 0, 0, -0.4); mk(new T3.BoxGeometry(2.4, 0.8, 0.7), mat("#d8322a", 0.5), kt, 0, 0.4, 0); mk(new T3.BoxGeometry(2.5, 0.05, 0.8), mat("#3a3a3e", 0.3), kt, 0, 0.825, 0);
      mk(new T3.BoxGeometry(2.38, 0.2, 0.02), new T3.MeshStandardMaterial({ map: tulisan("SERBA ADA 24 JAM", "#d8322a", "#ffffff", 1024, 96), roughness: 0.5 }), kt, 0, 0.6, 0.352);
      const mesin = grup(kt, -0.5, 0.85, -0.12, P); mk(new T3.BoxGeometry(0.38, 0.1, 0.32), mat("#2a2a2e", 0.4), mesin, 0, 0.05, 0); const ly = mk(new T3.BoxGeometry(0.32, 0.22, 0.02), mat("#1a1a1e", 0.3), mesin, 0, 0.26, 0.02); ly.rotation.x = -0.25;
      mk(new T3.PlaneGeometry(0.29, 0.19), new T3.MeshStandardMaterial({ color: lin("#000"), emissive: lin("#6ac8ff"), emissiveIntensity: 1.4, map: tulisan("Rp 12.500", "#0a2a4a", "#9ae6ff", 256, 160) }), ly, 0, 0, 0.011, false).userData.tanpaTinta = true;
      mk(new T3.CylinderGeometry(0.025, 0.03, 0.14, 10), mat("#1a1a1e", 0.4), kt, -0.12, 0.92, 0.02).rotation.x = 0.5;   // pemindai
      mk(new T3.BoxGeometry(0.18, 0.1, 0.16), mat("#e8e8ea", 0.5), kt, 0.22, 0.9, -0.12);   // printer struk
      for (let i = 0; i < 5; i++) { const b = mk(new T3.BoxGeometry(0.08, 0.12, 0.05), mat(["#e8c23a", "#3a8ac8", "#e8582a", "#4aa84a", "#c83a8a"][i], 0.5), kt, 0.6 + (i % 3) * 0.1, 0.91, 0.18 - Math.floor(i / 3) * 0.08); }   // permen di meja
      // rak belakang kasir (dinding) + rak barang kanan + kulkas kiri
      const warna = ["#e8322a", "#f4c22a", "#2a7ad8", "#3aa84a", "#f47a2a", "#8a3ac8", "#ffffff", "#2ac8c8", "#d82a7a"];
      const rak = (par, x, z, ry, w, h, d) => { const g = grup(par, x, 0, z, ry), ab = mat("#c8ccd0", 0.4, { metalness: 0.5 }); mk(new T3.BoxGeometry(w, h, 0.03), mat("#e8e8ea", 0.6), g, 0, h / 2, -d / 2); for (const sx of [-1, 1]) mk(new T3.BoxGeometry(0.03, h, d), ab, g, sx * w / 2, h / 2, 0);
        const lv = Math.round(h / 0.42); for (let l = 0; l < lv; l++) { const y = 0.1 + l * (h - 0.15) / lv; mk(new T3.BoxGeometry(w, 0.025, d), ab, g, 0, y, 0); let x0 = -w / 2 + 0.04; while (x0 < w / 2 - 0.12) { const bw = 0.07 + rnd() * 0.1, bh = 0.1 + rnd() * 0.18, c = warna[Math.floor(rnd() * warna.length)]; const b = mk(rnd() < 0.3 ? new T3.CylinderGeometry(bw / 2, bw / 2, bh, 12) : new T3.BoxGeometry(bw, bh, d * 0.7), mat(c, 0.5), g, x0 + bw / 2, y + 0.0125 + bh / 2, 0, false); b.castShadow = false; x0 += bw + 0.012; } } return g; };
      rak(toko, 0, -3.72, 0, 3.2, 2.1, 0.45);
      for (const x of [3.2, 5.2]) { rak(toko, x, -0.4, P / 2, 4.6, 1.6, 0.5); rak(toko, x + 0.52, -0.4, -P / 2, 4.6, 1.6, 0.5); }
      for (let i = 0; i < 3; i++) { const kl = grup(toko, -6.55, 0, -2.4 + i * 1.3, P / 2); mk(new T3.BoxGeometry(1.2, 2.1, 0.7), mat("#e8e8ea", 0.4), kl, 0, 1.05, 0); const kc = mk(new T3.BoxGeometry(1.08, 1.8, 0.02), new T3.MeshPhysicalMaterial({ color: lin("#cfe8f4"), transparent: true, opacity: 0.35, roughness: 0.05 }), kl, 0, 1.12, 0.36, false); kc.renderOrder = 3;
        for (let l = 0; l < 4; l++) for (let k = 0; k < 7; k++) mk(new T3.CylinderGeometry(0.035, 0.035, 0.22, 10), new T3.MeshStandardMaterial({ color: lin(warna[(k + l + i) % warna.length]), emissive: lin(warna[(k + l + i) % warna.length]), emissiveIntensity: 0.15, roughness: 0.3 }), kl, -0.45 + k * 0.15, 0.4 + l * 0.42, 0.15, false);
        const lk = mk(new T3.BoxGeometry(1.08, 0.04, 0.02), new T3.MeshStandardMaterial({ color: lin("#fff"), emissive: lin("#eaf6ff"), emissiveIntensity: 2 }), kl, 0, 2.0, 0.35, false); lk.userData.tanpaTinta = true; }
      // dinding depan kaca + malam di luar + jam dinding 22.00
      for (const x of [-4.5, 4.5]) { const kc = mk(new T3.BoxGeometry(5, 3.2, 0.04), new T3.MeshPhysicalMaterial({ color: lin("#bcd8e8"), transparent: true, opacity: 0.18, roughness: 0.05 }), toko, x, 1.6, 4, false); kc.renderOrder = 3; }
      const luar = mk(new T3.PlaneGeometry(40, 14), new T3.MeshBasicMaterial({ map: kv(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a1430"); g.addColorStop(0.6, "#1a2a50"); g.addColorStop(1, "#2a2a34"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { c.fillStyle = rnd() < 0.5 ? "#ffd89a" : "#f4f0e0"; c.globalAlpha = 0.8; c.beginPath(); c.arc(rnd() * w, h * (0.55 + rnd() * 0.2), 2 + rnd() * 3, 0, 7); c.fill(); } }) }), toko, 0, 4, 9); luar.rotation.y = P; luar.userData.tanpaTinta = true;
      const jam = grup(toko, -2.6, 2.45, -3.9); mk(new T3.CylinderGeometry(0.22, 0.22, 0.04, 32), mat("#ffffff", 0.5), jam, 0, 0, 0).rotation.x = P / 2; { const r = mk(new T3.TorusGeometry(0.22, 0.02, 8, 32), mat("#1a1a1e", 0.4), jam, 0, 0, 0.01); }
      const jr = (L, a, w) => { const j = mk(new T3.BoxGeometry(w, L, 0.01), mat("#1a1a1e", 0.4), jam, Math.sin(a) * L / 2, Math.cos(a) * L / 2, 0.03, false); j.rotation.z = -a; }; jr(0.12, -P / 3, 0.02); jr(0.18, 0, 0.012);   // jam 10
      for (let i = 0; i < 12; i++) { const a = i / 12 * P * 2; mk(new T3.BoxGeometry(0.015, 0.035, 0.01), mat("#1a1a1e"), jam, Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.025, false); }
    }
    const lampuToko = (k) => lampuT.forEach((L) => (L.intensity = 1.5 * k));
    lampuToko(1);

    // ---------- DUNIA PENJELAS (z 120) ----------
    const pjG = grup(G, 0, 0, 120); const penjelas = PM.penjelas(); pjG.add(penjelas.grup);
    datar(40, 30, new T3.MeshStandardMaterial({ color: lin("#f2e6c4"), roughness: 0.95 }), 0, 0.01, 0, pjG);
    { const lt = mk(new T3.CylinderGeometry(14, 14, 14, 48, 1, true, P * 0.5, P), new T3.MeshBasicMaterial({ map: kv(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#9ad0f0"); g.addColorStop(0.7, "#f8eac8"); g.addColorStop(1, "#f2e2b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); }), side: T3.BackSide }), pjG, 0, 7, 0, false); lt.userData.tanpaTinta = true; lt.rotation.y = P; }

    G.updateMatrixWorld(true);
    return { grup: G, pohon, utama: pohon[4], atur, kebunBandi, aturBandi, lubang, keranjang, keranjang2, lapak, lapakAsinan, pikapKota, pikapBandi, rumah, toko, lampuToko, penjelas,
      T: { utama: new V(0, 0, 0), lubang: new V(3.6, 0, 4.4), keranjang: new V(1.4, 0, 5.4), lapak: new V(-7, 0, 9.4), pembeli: new V(-7, 0, 10.6), jalan: new V(0, 0, 12), rumah: new V(33, 0, -2), bandi: new V(-37.4, 0, -1), kasir: new V(300, 0, -1.1), pembeliKasir: new V(300, 0, 0.5), penjelas: new V(0, 0, 120) }, update() {} };
  }
  window.SetMangga = { buat };
})();
