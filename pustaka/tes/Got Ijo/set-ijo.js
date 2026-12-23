/* SET "GOT IJO" — SetIjo.buat(K) -> { grup, T (titik dunia), kolam[8], kolamAz, peneduh, motor, garasi, toko, lapak, penjelas, atur(q), update(t) }
   Kampung darat. Kamera utama dari +Z.
   Rumah Bimo x 0, dinding depan z -3,75 (rumahKampung di z -6). Teras di depan rumah (z -3,4..-2,4).
   GARASI di kanan rumah: lantai semen x 3,4..7,6 · z -6,2..-2,2. Tahap (atur.tahap):
     "garasi"  garasi bata beratap seng, motor di dalam
     "bongkar" dinding & atap runtuh jadi puing, motor dipindah ke teras
     "kolam4"  4 kolam terpal 2×2 di bekas garasi + kolam azolla di depannya (x 5,5 z -0,9)
     "kolam8"  + 4 kolam lagi di samping kanan (x 8,4..12,6)
     "baru"    kolam8 + garasi baru: rangka baja ringan, atap lebar menaungi kolam azolla, motor parkir di bawahnya
   Jalan tanah z 2,6 (lebar 3,4). Toko pelet Pak Darmo di seberang (x -2, z 8,6, menghadap -Z), tumpukan karung pelet di teras toko.
   Pasar (SetKampung.pasar) di x -60. Depan sekolah (SetKampung.depanSekolah) di x 80, z 6; lapak crispy di T.lapak.
   Dunia penjelas z 120: penjelasAzolla di x -1,2, penjelasLipat di x 1,6 (kamera menghadap -Z dari z ±124).
   atur({ tahap, azolla 0..1, merah 0..1, peneduh 0..1 (bentang spanduk), air 0..1, lele bool, motorTeras bool, kemarau 0..1, hujan 0..1, lapak n bungkus }) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PI = PropIjo;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 2291; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const papan = (teks, bg, fg, sub) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = sub ? 104 : 120; do c.font = `900 ${uk}px Arial Black, Arial`; while (c.measureText(teks).width > w - 80 && (uk -= 6) > 30); c.fillText(teks, w / 2, sub ? h * 0.4 : h / 2); if (sub) { c.font = "700 54px Arial"; c.fillText(sub, w / 2, h * 0.78); } });
  const sengTx = (rx) => kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#8f9aa2"); g.addColorStop(0.5, "#d8dee2"); g.addColorStop(1, "#8f9aa2"); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, rx || 4, 1);
  const bataTx = () => kv(512, 256, (c, w, h) => { c.fillStyle = "#c8c0b2"; c.fillRect(0, 0, w, h); for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = (r % 2) * -32; x < w; x += 64) { c.fillStyle = ["#b4583a", "#a84e32", "#be6242"][(x / 64 + r) % 3 | 0]; c.fillRect(x + 3, y + 3, 58, 26); } }, 2, 2);
  const plesterTx = () => kv(512, 512, bintik("#e8e0cc", ["#ddd4be", "#f2ead6", "#d4caae"], 1800, 7), 2, 2);

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -16; c.right = c.top = 16; c.far = 60; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 60, rumah: [] });
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    // tanah: rumput (bisa mengering saat kemarau), jalan tanah, halaman
    const rumputM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#ffffff", ["#e6e6e6", "#f6f6f6", "#d8d8d8"], 2600, 6), 28, 22), color: lin("#86b052"), roughness: 0.96 });
    datar(130, 60, rumputM, 0, 0, 2);
    datar(420, 160, rumputM, 20, -0.04, -40);   // hamparan jauh: latar belakang sekolah/pasar tidak bolong (langit bawah gelap)
    datar(130, 3.4, new T3.MeshStandardMaterial({ map: kv(1024, 256, bintik("#c8a874", ["#b8986a", "#d8b884", "#a8885a"], 2600, 5), 18, 1), roughness: 0.97 }), 0, 0.01, 2.6);
    const halaman = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#cdb07e", ["#bea070", "#dcc092", "#ae9060"], 1800, 5), 4, 2), roughness: 0.97 });
    datar(15, 4.2, halaman, 3.5, 0.012, -0.2); datar(5, 3.0, halaman, -2, 0.012, 6.9);

    // ---------- RUMAH BIMO ----------
    SetKampung.rumahKampung(G, 0, -6, 0, ["#e8f0f2", "#d4e0e4"], { atap: "#a8482a", kanopi: "#3a7a5a", rapi: true, tanpaPot: true });
    // teras
    const kayuT = mat("#7a4e2c", 0.8); mk(new T3.BoxGeometry(4.96, 0.3, 1.36), mat("#9a9488", 0.9), G, 0, 0.15, -3.05);   // pondasi di bawah lantai teras rumah (0,24..0,36): tak ada celah/anak tangga palsu
    // ---------- GARASI (tahap) ----------
    const lantai = mk(new T3.BoxGeometry(4.2, 0.08, 4.0), mat("#a8a49a", 0.9), G, 5.5, 0.04, -4.2);
    const garasi = grup(G, 5.5, 0, -4.2), bata = new T3.MeshStandardMaterial({ map: bataTx(), roughness: 0.9 }), plester = new T3.MeshStandardMaterial({ map: plesterTx(), roughness: 0.9 });
    mk(new T3.BoxGeometry(4.2, 2.5, 0.15), plester, garasi, 0, 1.25, -1.95); for (const x of [-2.05, 2.05]) mk(new T3.BoxGeometry(0.15, 2.5, 4.0), plester, garasi, x, 1.25, 0);
    { const s = mk(new T3.BoxGeometry(4.5, 0.04, 4.5), mat("#ffffff", 0.55, { metalness: 0.4, map: sengTx(3) }), garasi, 0, 2.6, 0.1); s.rotation.x = 0.08; }
    mk(new T3.BoxGeometry(4.2, 0.3, 0.12), plester, garasi, 0, 2.38, 1.95);
    const puing = PI.puing({ n: 70 }); puing.position.set(5.0, 0.08, -5.2); puing.scale.set(1.6, 1.2, 1.3); G.add(puing);
    const puing2 = PI.puing({ n: 40 }); puing2.position.set(6.6, 0.08, -3.4); G.add(puing2);
    const godam = PI.godam(); godam.position.set(4.3, 0.12, -2.6); godam.rotation.set(0, 0.4, -1.45); G.add(godam);
    const motor = Properti.motorMatic({ warna: "#c8202a" }); G.add(motor);
    // kolam: 4 di bekas garasi, 4 di samping kanan, 1 kolam azolla di depan
    const kolam = [], KP = [[4.5, -5.2], [6.5, -5.2], [4.5, -3.3], [6.5, -3.3], [9.4, -5.2], [11.4, -5.2], [9.4, -3.3], [11.4, -3.3]];
    KP.forEach(([x, z]) => { const k = PI.kolamTerpal({ w: 1.8, d: 1.5, h: 0.8 }); k.position.set(x, 0.08, z); G.add(k); kolam.push(k); });
    const kolamAz = PI.kolamTerpal({ w: 2.4, d: 1.3, h: 0.6, terpal: "#2a5aa8" }); kolamAz.position.set(5.5, 0.012, -0.9); G.add(kolamAz);
    const peneduh = PI.peneduh({ w: 2.8, d: 1.7, h: 1.9 }); peneduh.position.set(5.5, 0.012, -0.9); G.add(peneduh);
    const karungP = PropLele.karung({ buka: true }); karungP.position.set(3.6, 0.08, -1.9); G.add(karungP);
    const ember = PropLele.emberPelet({ isi: 0.7 }); ember.position.set(3.9, 0.08, -1.6); G.add(ember);
    const serok = PI.serokAzolla({}); serok.position.set(7.7, 0.6, -4.4); serok.rotation.set(0.15, 0, -1.25); G.add(serok);
    // garasi baru: tiang baja ringan + atap spandek lebar menaungi kolam azolla & motor
    const baru = grup(G, 5.5, 0, -1.1), baja = mat("#c8ccd0", 0.35, { metalness: 0.7 });
    for (const x of [-1.9, 1.9]) for (const z of [-1.3, 1.6]) mk(new T3.BoxGeometry(0.08, 2.6, 0.08), baja, baru, x, 1.3, z);
    for (const z of [-1.3, 1.6]) mk(new T3.BoxGeometry(3.9, 0.08, 0.06), baja, baru, 0, 2.6, z); for (let i = -2; i <= 2; i++) mk(new T3.BoxGeometry(0.04, 0.06, 3.0), baja, baru, i * 0.95, 2.62, 0.15);
    { const s = mk(new T3.BoxGeometry(4.4, 0.03, 3.6), mat("#3a6a9a", 0.45, { metalness: 0.35, map: sengTx(5) }), baru, 0, 2.7, 0.15); s.rotation.x = 0.06; }
    // ---------- TOKO PELET PAK DARMO (seberang jalan) ----------
    const toko = SetKampung.rumahKampung(G, -2, 10.4, P, ["#f2e4c0", "#e2d0a6"], { atap: "#4a6a3a", kanopi: "#c8a02a", rapi: true, tanpaPot: true });
    { const alas = mk(new T3.BoxGeometry(5.0, 0.25, 1.4), mat("#9a9488", 0.92), G, -2, 0.125, 7.45); alas.receiveShadow = true; mk(new T3.BoxGeometry(5.04, 0.03, 0.02), mat("#7a766c", 0.9), G, -2, 0.24, 6.75); }   // alas semen: lantai teras toko tidak melayang
    { const p = mk(new T3.PlaneGeometry(2.8, 0.7), new T3.MeshStandardMaterial({ map: papan("TOKO PELET DARMO", "#f6c21c", "#1a3a1a", "pakan ikan · lele · nila"), roughness: 0.6 }), G, -2, 2.95, 7.85); p.rotation.y = P; }
    for (let i = 0; i < 7; i++) { const k = PropLele.karung({ buka: i === 6 }); k.position.set(-3.4 + (i % 4) * 0.55, 0.0 + Math.floor(i / 4) * 0.5, 7.2 + (i % 2) * 0.1); k.rotation.y = rnd() * 0.6; G.add(k); }
    // pepohonan & pagar
    [[-6, -2, 5], [-8, -7, 6], [14, -7, 5.5], [15.5, 0, 5]].forEach(([x, z, h]) => SetKampung.pohonRapi ? SetKampung.pohonRapi(G, x, z, h, 1) : null);
    [[-6.5, 4.8], [-8, 7.5], [9, 12], [-10, 10]].forEach(([x, z]) => SetKampung.pisang && SetKampung.pisang(G, x, z, 2.6));
    [[-11, -4], [13, 9], [17, -3]].forEach(([x, z]) => SetKampung.kelapa(G, x, z, 7, 0.2));
    // ---------- PASAR & SEKOLAH ----------
    const pasar = SetKampung.pasar(scene, new V(-60, 0, 0), {});
    const sekolah = SetKampung.depanSekolah ? SetKampung.depanSekolah(scene, new V(80, 0, 6), { namaSekolah: "SMP NEGERI 3" }) : null;
    const lapak = PI.lapakCrispy({ n: 18 }); lapak.position.set(80, 0, 3.4); G.add(lapak);
    // ---------- DUNIA PENJELAS ----------
    const PJ = grup(G, 0, 0, 120); mk(new T3.PlaneGeometry(10, 8), mat("#dfe8d6", 0.9), PJ, 0, 0.001, 0, false).rotation.x = -P / 2;
    const pA = PI.penjelasAzolla(), pL = PI.penjelasLipat(); pA.grup.position.set(-1.2, 0, 0); pL.grup.position.set(1.6, 0, 0.4); PJ.add(pA.grup); PJ.add(pL.grup);

    const T = { teras: new V(0, 0.18, -3.0), garasi: new V(5.5, 0.08, -4.2), kolamAz: new V(5.5, 0.6, -0.9), depanKolam: new V(5.5, 0, 0.6), jalan: new V(0, 0, 2.6), toko: new V(-2, 0, 7.0),
      pasar: new V(-60, 0, -4), sekolah: new V(80, 0, 6), lapak: new V(80, 0, 3.4), penjual: new V(80, 0, 2.7), penjelas: new V(0, 0, 120) };
    let Q = {};
    function atur(q) {
      q = Object.assign({ tahap: "kolam4", azolla: 1, merah: 0, peneduh: 0, air: 0.8, motorTeras: false, kemarau: 0, lapak: 18 }, q || {}); Q = q; const th = q.tahap;
      const urut = ["garasi", "bongkar", "kolam4", "kolam8", "baru"], i = urut.indexOf(th);
      garasi.visible = i === 0; puing.visible = puing2.visible = i === 1; godam.visible = i === 1;
      kolam.forEach((k, j) => { k.visible = i >= 2 && (j < 4 || i >= 3); k.userData.air(q.air); k.userData.azolla(0); });
      kolamAz.visible = i >= 2; kolamAz.userData.air(q.air); peneduh.visible = i >= 2 && q.peneduh > 0.01; peneduh.userData.bentang(q.peneduh);
      karungP.visible = ember.visible = i >= 2; serok.visible = false; /* serok pajangan disembunyikan: Bimo sudah memegang serok sendiri */ baru.visible = i === 4;
      if (i === 0) { motor.position.set(5.3, 0.08, -4.4); motor.rotation.y = -P / 2; } else if (i === 4) { motor.position.set(3.95, 0.012, 0.4); motor.rotation.y = P / 2; } else { motor.position.set(-1.2, 0.36, -2.9); motor.rotation.y = 0; }   // di atas lantai teras rumah (0,36)
      motor.visible = !(i >= 1 && i <= 3 && !q.motorTeras && false);
      rumputM.color.copy(lin("#86b052")).lerp(lin("#b8a862"), q.kemarau || 0);
      lapak.userData.n(q.lapak);
    }
    atur({});
    return { grup: G, T, kolam, kolamAz, peneduh, motor, garasi, baru, toko, pasar, sekolah, lapak, karungP, ember, serok, godam, penjelas: { azolla: pA, lipat: pL }, atur,
      update(t) { if (kolamAz.visible) kolamAz.userData.azolla(Q.azolla, Q.merah, t); } };
  }
  window.SetIjo = { buat };
})();
