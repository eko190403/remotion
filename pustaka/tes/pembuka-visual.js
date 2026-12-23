/* ==========================================================================
   PEMBUKA — VISUAL 3D PER KALIMAT NARASI  (vo_story_pembuka.mp3, 27,6 dtk)
   Dimuat SESUDAH skrip Episode4Visual & animasi Episode 5, SEBELUM pemutar.
   Semua gerak = fungsi waktu vo-pembuka (deterministik, aman untuk seek).
   Kamera tambahan: mode 50-59 (dipanggil lewat want() -> PembukaVisual.cam).

   Naskah -> adegan:
     0.0  "Baru saja urusan dengan auditor selesai,"      cam50  sekoci auditor pergi ke arah senja
     2.9  "geladak bawah tiba-tiba digemparkan"            cam51  peti kargo dibuka: kosong
     5.2  "oleh laporan hilangnya cadangan koin suap..."   cam57  alarm merah, koin berserakan
     8.5  "Di atas kapal arsip ini,"                      cam52  menyapu tumpukan arsip di geladak
    10.2  "musuh terbesar bukan lagi Angkatan Laut,"       cam53  kapal Angkatan Laut menjauh, dicoret
    12.9  "melainkan tikus berdasi"                        cam54  tikus mengintip dari balik arsip
    14.6  "yang bersembunyi di balik tumpukan dokumen."    cam58  close-up tikus berdasi + koin curian
    17.4  "Ketika kebenaran mulai dihitung,"               cam55  buku kas + menara koin dihitung
    19.4  "tidak ada lagi ruang untuk kepercayaan."        cam56  peti dibanting, dirantai, digembok
    21.9  (jeda musik)                                     cam59  gembok jatuh, peti terbuka: kosong -> Ep.5
   ========================================================================== */
(() => {
  "use strict";
  if (window.EpisodeMode !== 5) return;
  if (typeof THREE === "undefined" || typeof ship === "undefined" || typeof scene === "undefined") {
    console.error("PembukaVisual: THREE / ship / scene belum tersedia."); return;
  }
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const DK = typeof DECK === "number" ? DECK : 1.3;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const fr = (x) => x - Math.floor(x);
  const rnd = (i) => fr(Math.sin(i * 127.1 + 11.7) * 43758.5453);
  const $ = (id) => document.getElementById(id);
  const hostT = () => (typeof T === "number" ? T : 0);
  const tP = () => { const a = $("vo-pembuka"); return a && Number.isFinite(a.currentTime) ? a.currentTime : 0; };
  const isPlaying = () => { const a = $("vo-pembuka"); return !!a && !a.paused; };
  const pembukaAktif = () => { const e = $("vo-narator"); return !(e && (e.currentTime > 0.02 || !e.paused)); };
  const waveY = (x, z) => (typeof hw === "function" ? hw(x, z, hostT()) * 0.7 - 0.3 : -0.3);

  /* ------------------------------------------------------------ bahan & helper */
  const std = (c, r, m, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.85 : r, metalness: m || 0 }, o || {}));
  const bas = (c, o) => new T3.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  const M = {
    wood: std(0x7a4a24, 0.9), woodD: std(0x4a2b13, 0.95), woodL: std(0xa9793f, 0.9),
    iron: std(0x2b2e31, 0.45, 0.75), gold: std(0xf2b82f, 0.3, 0.8, { emissive: 0x6b4300, emissiveIntensity: 0.7 }),
    paper: std(0xeee0b5, 1), paper2: std(0xd8c58d, 1), paper3: std(0xf7efd6, 1), cab: std(0x5c3a1c, 0.9),
    hole: bas(0x050302), red: std(0xb3261e, 0.7), grey: std(0x8b8883, 0.95), pink: std(0xe9a3a3, 0.9),
    black: std(0x141414, 0.8), skin: std(0xe9c9a3, 0.9), white: std(0xf2f2f2, 0.9), coat: std(0x1c1f2b, 0.9),
    sailW: std(0xf0e8d0, 1, 0, { side: T3.DoubleSide }), navyHull: std(0x34425a, 0.8), navyBand: std(0xe8e4d4, 0.8),
    navyFlag: std(0x2646a8, 0.8, 0, { side: T3.DoubleSide }), glass: bas(0xffd27a)
  };
  const mesh = (par, geo, mat, x, y, z) => {
    const m = new T3.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true; par.add(m); return m;
  };
  const box = (par, w, h, d, mat, x, y, z) => mesh(par, new T3.BoxGeometry(w, h, d), mat, x, y, z);
  const GEO = { coin: new T3.CylinderGeometry(0.07, 0.07, 0.02, 16), coinS: new T3.CylinderGeometry(0.055, 0.055, 0.016, 14), sph: new T3.SphereGeometry(1, 14, 10) };

  const stage = new T3.Group(); stage.position.set(0.2, DK, 4.4); ship.add(stage);
  const SW = (x, y, z) => { stage.updateWorldMatrix(true, false); return stage.localToWorld(new V(x, y, z)); };
  const SHW = (x, y, z) => { ship.updateMatrixWorld(true); return ship.localToWorld(new V(x, y, z)); };

  /* ------------------------------------------------------------ peti kargo (kosong) */
  const crate = new T3.Group(); stage.add(crate);
  box(crate, 1, 0.06, 0.7, M.woodD, 0, 0.03, 0);
  [0.32, -0.32].forEach((z) => box(crate, 1, 0.56, 0.06, M.wood, 0, 0.31, z));
  [-1, 1].forEach((s) => box(crate, 0.06, 0.56, 0.7, M.wood, s * 0.47, 0.31, 0));
  box(crate, 0.88, 0.01, 0.58, M.hole, 0, 0.22, 0);                 // dasar peti gelap = kosong
  [-0.3, 0.3].forEach((x) => box(crate, 0.07, 0.6, 0.74, M.iron, x, 0.31, 0));
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192; const k = cv.getContext("2d");
    k.fillStyle = "#d8c18d"; k.fillRect(0, 0, 512, 192); k.strokeStyle = "#493015"; k.lineWidth = 12; k.strokeRect(10, 10, 492, 172);
    k.fillStyle = "#3e2111"; k.textAlign = "center"; k.font = "bold 46px Georgia"; k.fillText("KARGO SUAP", 256, 86); k.font = "bold 32px Georgia"; k.fillText("COP BULANAN", 256, 140);
    const tx = new T3.CanvasTexture(cv); tx.encoding = T3.sRGBEncoding;
    const lb = new T3.Mesh(new T3.PlaneGeometry(0.52, 0.2), new T3.MeshBasicMaterial({ map: tx })); lb.position.set(0, 0.3, 0.355); crate.add(lb); }
  const lid = new T3.Group(); lid.position.set(0, 0.6, -0.35); crate.add(lid);
  box(lid, 1.04, 0.07, 0.74, M.woodL, 0, 0, 0.37);
  [-0.3, 0.3].forEach((x) => box(lid, 0.07, 0.09, 0.78, M.iron, x, 0, 0.37));
  box(lid, 0.12, 0.2, 0.03, M.iron, 0, -0.1, 0.75);                 // pengait gembok
  const lock = new T3.Group(); lock.position.set(0, 0.47, 0.375); crate.add(lock);
  box(lock, 0.15, 0.13, 0.07, M.gold, 0, 0, 0);
  const shackle = mesh(lock, new T3.TorusGeometry(0.05, 0.014, 8, 16, PI), M.gold, 0, 0.065, 0);
  box(lock, 0.03, 0.03, 0.01, M.hole, 0, -0.01, 0.036);
  const chains = new T3.Group(); crate.add(chains);
  const links = [];
  [-1, 1].forEach((s) => { for (let i = 0; i < 11; i++) {
    const u = (i + 1) / 12, l = mesh(chains, new T3.TorusGeometry(0.034, 0.009, 6, 10), M.iron, s * (0.05 + u * 0.46), 0.5 + u * 0.1 - Math.sin(u * PI) * 0.07, 0.4);
    l.rotation.y = i % 2 ? PI / 2 : 0; l.userData.u = u; links.push(l); } });
  const coinCrate = mesh(crate, GEO.coin, M.gold, 0.1, 0.235, -0.05);       // satu koin bukti di dasar peti
  coinCrate.rotation.z = 0.12;

  const spill = [];                                                  // koin berhamburan (adegan 2)
  for (let i = 0; i < 9; i++) {
    const c = mesh(stage, GEO.coin, M.gold, 0, -5, 0);
    c.userData = { t0: 3.95 + i * 0.2, x0: (rnd(i) - 0.5) * 0.5, vx: (rnd(i + 9) - 0.5) * 1.5, vz: 0.5 + rnd(i + 20) * 1.1, ph: rnd(i + 5) * 6 };
    spill.push(c);
  }

  /* ------------------------------------------------------------ lentera alarm */
  const alarm = new T3.Group(); alarm.position.set(1.35, 0, -0.3); stage.add(alarm);
  box(alarm, 0.07, 0.95, 0.07, M.woodD, 0, 0.475, 0);
  box(alarm, 0.3, 0.05, 0.05, M.woodD, -0.12, 0.93, 0);
  const lampMat = std(0x6a0d08, 0.5, 0, { emissive: 0xff2a14, emissiveIntensity: 1 });
  const lamp = mesh(alarm, new T3.BoxGeometry(0.17, 0.23, 0.17), lampMat, -0.24, 0.78, 0);
  mesh(alarm, new T3.ConeGeometry(0.14, 0.1, 4), M.iron, -0.24, 0.94, 0).rotation.y = PI / 4;
  const glowMat = new T3.MeshBasicMaterial({ color: 0xff3a22, transparent: true, opacity: 0.3, depthWrite: false, blending: T3.AdditiveBlending });
  const glow = new T3.Mesh(new T3.SphereGeometry(0.5, 16, 12), glowMat); glow.position.set(-0.24, 0.78, 0); alarm.add(glow);

  /* ------------------------------------------------------------ tumpukan arsip */
  function stack(par, x, z, w, d, h, seed) {
    const g = new T3.Group(); g.position.set(x, 0, z); par.add(g);
    const n = Math.max(3, Math.round(h / 0.06));
    for (let i = 0; i < n; i++) {
      const r = rnd(seed * 31 + i), m = box(g, w * (0.92 + r * 0.12), 0.056, d * (0.92 + rnd(seed + i * 7) * 0.12), [M.paper, M.paper2, M.paper3][i % 3], (r - 0.5) * 0.07, 0.03 + i * 0.06, (rnd(seed + i * 3) - 0.5) * 0.07);
      m.rotation.y = (r - 0.5) * 0.12;
    }
    [-0.26, 0.26].forEach((s) => box(g, 0.035, n * 0.06, d * 1.04, M.woodD, s * w, n * 0.03, 0));
    return g;
  }
  const arsip = new T3.Group(); stage.add(arsip);
  [[-1.5, 1.9, 0.9, 0.8, 0.9, 1], [1.2, 1.0, 0.8, 0.7, 0.75, 2], [-1.3, 3.6, 0.7, 0.7, 0.55, 3], [1.5, 3.1, 0.7, 0.6, 1.0, 4],
   [-1.9, -0.7, 0.6, 0.6, 0.5, 5], [-0.9, 5.0, 0.7, 0.6, 0.7, 6], [1.0, 5.3, 0.6, 0.6, 0.45, 7]].forEach(([x, z, w, d, h, s]) => stack(arsip, x, z, w, d, h, s));
  [[1.8, 2.0], [-2.0, 4.6]].forEach(([x, z], k) => {                  // lemari arsip
    const c = new T3.Group(); c.position.set(x, 0, z); arsip.add(c);
    box(c, 0.55, 1.15, 0.5, M.cab, 0, 0.575, 0);
    for (let i = 0; i < 4; i++) { box(c, 0.46, 0.22, 0.02, M.woodL, 0, 0.17 + i * 0.27, 0.26); box(c, 0.1, 0.03, 0.03, M.gold, 0, 0.17 + i * 0.27, 0.285); }
    c.rotation.y = k ? 0.3 : -0.25;
  });
  [[0.7, 0.05, 2.6, 0.4], [-0.4, 0.05, 4.0, -0.7], [0.9, 0.05, 4.4, 1.2], [-1.0, 0.05, 0.4, 0.2], [0.5, 0.05, -0.9, 1.9], [-0.55, 0.05, 1.05, -0.3]].forEach(([x, y, z, ry]) => {
    const s = mesh(arsip, new T3.CylinderGeometry(0.055, 0.055, 0.55, 10), M.paper, x, y + 0.055, z); s.rotation.z = PI / 2; s.rotation.y = ry;
    const b = mesh(arsip, new T3.CylinderGeometry(0.06, 0.06, 0.05, 10), M.red, x, y + 0.055, z); b.rotation.z = PI / 2; b.rotation.y = ry; });

  /* ------------------------------------------------------------ tikus berdasi */
  const RX = -1.5, RZ = 1.35;
  const rat = new T3.Group(); rat.position.set(RX, 0.35, RZ); stage.add(rat); rat.visible = false;
  const rbody = mesh(rat, GEO.sph, M.grey, 0, 0, 0); rbody.scale.set(0.17, 0.2, 0.16);
  const rhead = new T3.Group(); rhead.position.set(0, 0.27, 0.03); rat.add(rhead);
  const hm = mesh(rhead, GEO.sph, M.grey, 0, 0, 0); hm.scale.setScalar(0.12);
  const snout = mesh(rhead, new T3.ConeGeometry(0.065, 0.17, 10), M.grey, 0, -0.02, 0.13); snout.rotation.x = PI / 2;
  mesh(rhead, GEO.sph, M.pink, 0, -0.015, 0.22).scale.setScalar(0.028);
  box(rhead, 0.035, 0.035, 0.01, M.white, 0, -0.06, 0.19);
  [-1, 1].forEach((s) => {
    const e = mesh(rhead, new T3.CylinderGeometry(0.075, 0.075, 0.02, 14), M.grey, s * 0.095, 0.11, -0.01); e.rotation.x = PI / 2;
    const ei = mesh(rhead, new T3.CylinderGeometry(0.045, 0.045, 0.02, 12), M.pink, s * 0.095, 0.11, 0.004); ei.rotation.x = PI / 2;
    mesh(rhead, GEO.sph, M.black, s * 0.05, 0.04, 0.1).scale.setScalar(0.02);
    mesh(rhead, GEO.sph, M.white, s * 0.054, 0.048, 0.118).scale.setScalar(0.007);
    const gl = mesh(rhead, new T3.TorusGeometry(0.036, 0.006, 8, 16), M.black, s * 0.05, 0.04, 0.108);
    [0.02, 0, -0.02].forEach((y, k) => { const w = box(rhead, 0.11, 0.004, 0.004, M.white, s * 0.1, -0.025 + y, 0.17); w.rotation.z = s * (k - 1) * 0.18; });
  });
  box(rhead, 0.04, 0.005, 0.005, M.black, 0, 0.042, 0.107);           // jembatan kacamata
  const tie = new T3.Group(); tie.position.set(0, 0.1, 0.155); rat.add(tie);
  box(tie, 0.055, 0.04, 0.035, M.red, 0, 0.03, 0);
  const blade = mesh(tie, new T3.ConeGeometry(0.05, 0.22, 4), M.red, 0, -0.1, 0); blade.rotation.x = PI; blade.scale.z = 0.35; blade.rotation.y = PI / 4;
  [-1, 1].forEach((s) => { const c = box(rat, 0.07, 0.035, 0.03, M.white, s * 0.055, 0.15, 0.15); c.rotation.z = s * -0.6; });
  const pawL = mesh(rat, GEO.sph, M.pink, -0.11, 0.0, 0.15), pawR = mesh(rat, GEO.sph, M.pink, 0.11, 0.0, 0.15);
  pawL.scale.setScalar(0.045); pawR.scale.setScalar(0.045);
  const ratCoin = mesh(rat, GEO.coinS, M.gold, 0.11, 0.07, 0.2); ratCoin.rotation.x = PI / 2; ratCoin.visible = false;
  const tailP = []; for (let i = 0; i < 7; i++) { const s = mesh(rat, GEO.sph, M.pink, 0, -0.1, -0.15 - i * 0.075); s.scale.setScalar(0.03 - i * 0.002); tailP.push(s); }
  const ratY = (t) => {
    if (t < 13.0) return 0.35;
    if (t < 13.85) return lerp(0.35, 1.07, ss(13.0, 13.85, t)) + Math.sin(ss(13.0, 13.85, t) * PI) * 0.05;
    if (t < 15.35) return 1.05 + Math.sin(t * 5) * 0.012;
    if (t < 15.65) return lerp(1.05, 0.5, ss(15.35, 15.65, t));
    return 0.5;
  };

  /* ------------------------------------------------------------ buku kas + menara koin */
  const lc = document.createElement("canvas"); lc.width = 512; lc.height = 340; const lk = lc.getContext("2d");
  const ltx = new T3.CanvasTexture(lc); ltx.encoding = T3.sRGBEncoding;
  const ledger = new T3.Mesh(new T3.PlaneGeometry(0.9, 0.6), new T3.MeshBasicMaterial({ map: ltx })); ledger.rotation.x = -PI / 2; ledger.position.set(-0.1, 0.014, 1.15); stage.add(ledger);
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const ROWS = [["Cadangan bulan lalu", 1250000], ["Setoran masuk", 0], ["Pengeluaran resmi", 0], ["Seharusnya ada", 1250000], ["Ditemukan di peti", 0]];
  let ledgerKey = -1;
  function drawLedger(t) {
    const key = Math.floor(t * 12); if (key === ledgerKey) return; ledgerKey = key;
    lk.fillStyle = "#ead9aa"; lk.fillRect(0, 0, 512, 340); lk.strokeStyle = "#6a4a22"; lk.lineWidth = 8; lk.strokeRect(4, 4, 504, 332);
    lk.fillStyle = "#3b2610"; lk.font = "bold 26px Georgia"; lk.textAlign = "center"; lk.fillText("BUKU KAS · KOIN SUAP BULANAN", 256, 42);
    lk.font = "22px 'Courier New',monospace";
    ROWS.forEach(([a, v], i) => {
      const y = 86 + i * 40, k = ss(17.1 + i * 0.25, 17.8 + i * 0.25, t);
      lk.textAlign = "left"; lk.fillStyle = "#3b2610"; lk.fillText(a, 24, y);
      lk.textAlign = "right"; lk.fillStyle = i === 4 ? "#a01912" : "#3b2610"; lk.fillText(k > 0 ? fmt(v * k) : "", 488, y);
      lk.strokeStyle = "rgba(60,40,16,.35)"; lk.lineWidth = 1.5; lk.beginPath(); lk.moveTo(20, y + 9); lk.lineTo(492, y + 9); lk.stroke();
    });
    const s = ss(18.45, 18.7, t);
    if (s > 0) { lk.save(); lk.translate(256, 296); lk.rotate(-0.07); lk.globalAlpha = s; lk.scale(1.4 - 0.4 * s, 1.4 - 0.4 * s);
      lk.strokeStyle = "#b3261e"; lk.lineWidth = 5; lk.strokeRect(-190, -30, 380, 60); lk.fillStyle = "#b3261e"; lk.font = "bold 34px Georgia"; lk.textAlign = "center"; lk.fillText("SELISIH −1.250.000", 0, 12); lk.restore(); }
    ltx.needsUpdate = true;
  }
  const towers = [];
  [[-0.4, 12, 1], [-0.2, 7, 2], [0.0, 10, 3], [0.2, 5, 4], [0.4, 9, 5]].forEach(([x, n, s]) => {
    const arr = []; for (let i = 0; i < n; i++) { const c = mesh(stage, GEO.coinS, M.gold, x + (rnd(s * 9 + i) - 0.5) * 0.012, 0.01 + i * 0.019, 0.62); c.visible = false; arr.push(c); }
    towers.push({ arr, s });
  });

  /* ------------------------------------------------------------ sekoci auditor (adegan 1) */
  const boat = new T3.Group(); scene.add(boat); boat.visible = false;
  const bt = new T3.Group(); bt.scale.setScalar(1.7); boat.add(bt);
  box(bt, 1.0, 0.42, 2.2, M.wood, 0, 0.21, 0);
  { const bow = mesh(bt, new T3.ConeGeometry(0.72, 1.0, 4), M.wood, 0, 0.21, 1.6); bow.rotation.x = PI / 2; bow.scale.set(0.98, 1, 0.58); bow.rotation.y = 0; }
  box(bt, 1.04, 0.07, 2.3, M.woodD, 0, 0.45, 0);
  box(bt, 0.9, 0.05, 0.5, M.woodL, 0, 0.46, -0.6);
  mesh(bt, new T3.CylinderGeometry(0.035, 0.045, 2.3, 8), M.woodD, 0, 1.55, 0.35);
  { const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute([0, 2.55, 0.35, 0, 0.7, 0.35, 0, 0.7, 1.55], 3)); g.computeVertexNormals(); mesh(bt, g, M.sailW, 0, 0, 0); }
  { const f = mesh(bt, new T3.PlaneGeometry(0.5, 0.3), M.navyFlag, 0, 2.5, -0.02); f.rotation.y = PI / 2; }
  mesh(bt, new T3.CylinderGeometry(0.17, 0.2, 0.55, 10), M.coat, 0, 0.75, -0.62);
  mesh(bt, GEO.sph, M.skin, 0, 1.17, -0.62).scale.setScalar(0.13);
  mesh(bt, new T3.CylinderGeometry(0.11, 0.11, 0.2, 10), M.black, 0, 1.38, -0.62);
  mesh(bt, new T3.CylinderGeometry(0.22, 0.22, 0.03, 12), M.black, 0, 1.29, -0.62);
  box(bt, 0.3, 0.2, 0.08, M.woodD, 0.32, 0.6, -0.55);                  // koper
  mesh(bt, GEO.sph, M.glass, 0, 0.62, -1.02).scale.setScalar(0.07);
  const wake = new T3.Mesh(new T3.PlaneGeometry(1.4, 7), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }));
  wake.rotation.x = -PI / 2; wake.position.set(0, 0.04, -4.2); bt.add(wake);
  const BD = new V(-0.756, 0, -0.655), BS = new V(-8.6, 0, -3.8);
  const boatPos = (t) => { const o = ship.position, d = 3.2 * t + 0.15 * t * t; return new V(o.x + BS.x + BD.x * d, 0, o.z + BS.z + BD.z * d); };

  /* ------------------------------------------------------------ kapal Angkatan Laut (adegan 4) */
  const navy = new T3.Group(); scene.add(navy); navy.visible = false;
  const nv = new T3.Group(); nv.scale.setScalar(2.2); navy.add(nv);
  box(nv, 2.6, 1.1, 8, M.navyHull, 0, 0.55, 0); box(nv, 2.64, 0.12, 8.02, M.navyBand, 0, 0.78, 0);
  { const b = mesh(nv, new T3.ConeGeometry(1.35, 2.4, 4), M.navyHull, 0, 0.55, 5.2); b.rotation.x = PI / 2; b.rotation.y = 0; b.scale.set(0.96, 1, 0.41); }
  box(nv, 2.2, 0.9, 1.6, M.woodD, 0, 1.4, -3.6);
  [-0.8, -0.3, 0.3, 0.8].forEach((x) => box(nv, 0.22, 0.28, 0.04, M.glass, x, 1.45, -4.41));
  [-3, -1.8, -0.6, 0.6, 1.8, 3].forEach((z) => [-1, 1].forEach((s) => box(nv, 0.04, 0.24, 0.34, M.black, s * 1.3, 0.62, z)));
  [[2.5, 11], [-0.6, 13], [-3.4, 8.5]].forEach(([z, h]) => {
    mesh(nv, new T3.CylinderGeometry(0.1, 0.14, h, 8), M.woodD, 0, 1 + h / 2, z);
    [[0.35, 3.1], [0.64, 2.6], [0.88, 2.0]].forEach(([k, w]) => box(nv, w, h * 0.2, 0.05, M.sailW, 0, 1 + h * k, z + 0.12));
  });
  { const f = mesh(nv, new T3.PlaneGeometry(1.1, 0.6), M.navyFlag, 0, 14.4, -0.6); f.rotation.y = PI / 2; }
  const navyPos = (t) => { const k = ss(9.8, 13.2, t), o = ship.position; return new V(o.x + lerp(-13, -34, k), 0, o.z + lerp(44, 82, k)); };

  /* ------------------------------------------------------------ banner & fade (DOM) */
  const st = document.createElement("style");
  st.textContent = "#pv-ban{position:fixed;left:50%;top:13vh;z-index:13;white-space:nowrap;text-align:center;pointer-events:none;opacity:0;" +
    "font:900 clamp(24px,7vw,60px) Impact,'Arial Black',sans-serif;color:var(--c,#fff);-webkit-text-stroke:2px #000;letter-spacing:2px;text-shadow:0 6px 0 rgba(0,0,0,.55),0 0 28px var(--c,#f33)}" +
    "#pv-ban.on{opacity:1;animation:pvSlam .5s cubic-bezier(.2,1.6,.4,1) both}" +
    "@keyframes pvSlam{0%{transform:translate(-50%,0) scale(3) rotate(-8deg);opacity:0}60%{opacity:1}100%{transform:translate(-50%,0) scale(1) rotate(-2deg);opacity:1}}" +
    "#pv-fade{position:fixed;inset:0;z-index:10;background:#000;opacity:0;pointer-events:none}";
  document.head.appendChild(st);
  const ban = document.createElement("div"); ban.id = "pv-ban"; document.body.appendChild(ban);
  const fade = document.createElement("div"); fade.id = "pv-fade"; document.body.appendChild(fade);
  const BANNERS = [[0.4, 2.5, "AUDITOR PERGI", "#ffe5a7"], [5.0, 7.9, "KOIN SUAP HILANG!", "#ff4a3a"], [11.0, 12.6, "ANGKATAN LAUT  ✕", "#ffd24a"],
    [13.5, 16.6, "TIKUS BERDASI", "#ffe08a"], [19.85, 21.6, "TANPA KEPERCAYAAN", "#ff5a4a"]];
  let banIdx = -1;
  function setBanner(t, on) {
    const i = on ? BANNERS.findIndex((b) => t >= b[0] && t < b[1]) : -1;
    if (i === banIdx) return; banIdx = i;
    ban.classList.remove("on");
    if (i >= 0) { ban.textContent = BANNERS[i][2]; ban.style.setProperty("--c", BANNERS[i][3]); void ban.offsetWidth; ban.classList.add("on"); }
  }

  /* ------------------------------------------------------------ SFX & getar kamera (sekali per lintasan waktu) */
  const EV = [[2.9, "tegang"], [3.2, "kertas"], [5.0, "hit_stop", 0.22], [8.2, "kertas"], [10.4, "tegang"], [11.0, "palu", 0.18], [13.3, "tegang"], [15.0, "flash"],
    [17.4, "pena"], [17.75, "pena"], [18.1, "pena"], [18.45, "pena"], [18.8, "slam_book", 0.12], [19.7, "slam_book", 0.3], [21.7, "hit_stop", 0.15], [23.3, "tegang"]];
  const sfx = (n) => { try { window.Episode5Animation && window.Episode5Animation.playSFX(n); } catch (e) {} };
  let lastT = -1;
  function fireEvents(t) {
    if (isPlaying() && lastT >= 0 && t > lastT && t - lastT < 0.4) {
      EV.forEach(([w, n, sh]) => { if (lastT < w && t >= w) { sfx(n); if (sh) window.__camShake = { akhir: performance.now() + 450, durasi: 450, amp: sh }; } });
    }
    lastT = t;
  }

  /* ------------------------------------------------------------ gerak peti */
  function lidAngle(t) {
    if (t < 3.0) return 0;
    if (t < 3.9) { const k = ss(3.0, 3.9, t); return -1.45 * k - Math.sin(k * PI) * 0.1; }
    if (t < 19.4) return -1.45;
    if (t < 19.75) return lerp(-1.45, 0.03, Math.pow(ss(19.4, 19.75, t), 2));
    if (t < 23.2) return 0.0;
    return -1.5 * ss(23.2, 25.2, t) + Math.sin(t * 22) * 0.012 * ss(23.2, 23.6, t) * (1 - ss(24.6, 25.2, t));
  }

  /* ------------------------------------------------------------ update per frame */
  let wasOn = null;
  function update() {
    const on = pembukaAktif(), t = tP();
    if (on !== wasOn) {
      wasOn = on; stage.visible = on; if (!on) { boat.visible = false; navy.visible = false; setBanner(0, false); fade.style.transition = "opacity .5s"; fade.style.opacity = "0"; lastT = -1; return; }
      fade.style.transition = "none";
    }
    if (!on) return;
    fireEvents(t);
    const hT = hostT();

    // peti & gembok
    lid.rotation.x = lidAngle(t);
    const closed = t >= 19.75 && t < 23.2, drop = Math.max(0, t - 22.4);
    chains.visible = lock.visible = t >= 19.85;
    const lockOpen = ss(22.3, 22.45, t);
    shackle.position.y = 0.065 + 0.05 * lockOpen; shackle.rotation.z = -0.5 * lockOpen;
    const fall = Math.min(0.43, 4.9 * drop * drop * (drop > 0 ? 1 : 0)), sc = ss(19.85, 20.1, t);
    lock.position.y = 0.47 - fall + Math.sin(t * 40) * 0.003 * (closed ? ss(19.75, 19.8, t) * (1 - ss(19.8, 20.3, t)) : 0);
    lock.position.z = 0.375 + (drop > 0 ? Math.min(0.12, drop * 0.2) : 0);
    chains.position.y = -fall; chains.scale.setScalar(Math.max(0.001, sc)); chains.position.z = drop > 0 ? Math.min(0.1, drop * 0.15) : 0;
    coinCrate.visible = t < 5 ? false : true;

    // koin berhamburan
    spill.forEach((c) => {
      const u = t - c.userData.t0;
      if (u < 0 || t > 8.6) { c.visible = false; return; }
      c.visible = true;
      const roll = 1 - Math.exp(-u * 1.8);
      c.position.x = c.userData.x0 + c.userData.vx * roll * 0.55; c.position.z = 0.42 + c.userData.vz * roll * 0.7;
      c.position.y = u < 0.34 ? 0.035 + 0.565 * (1 - (u / 0.34) * (u / 0.34)) : 0.035 + 0.17 * Math.abs(Math.sin((u - 0.34) * 9)) * Math.exp(-(u - 0.34) * 3.2);
      c.rotation.set(u < 1.6 ? u * 5 : 0, 0, u < 1.6 ? u * 7 + c.userData.ph : 0);
    });

    // lentera alarm
    const pulse = t >= 2.6 && t < 8.3 ? 0.5 + 0.5 * Math.sin(t * 10) : 0;
    lampMat.emissiveIntensity = 0.3 + pulse * 2.2; glowMat.opacity = 0.05 + pulse * 0.5; glow.scale.setScalar(0.8 + pulse * 0.9);
    alarm.rotation.z = Math.sin(t * 5) * 0.03 * (t > 2.6 && t < 8.3 ? 1 : 0);

    // tikus
    rat.visible = t >= 12.9 && t < 16.9;
    if (rat.visible) {
      const y = ratY(t); rat.position.y = y;
      const look = t > 13.85 && t < 15.35 ? Math.sin((t - 13.85) * 3.2) * 0.7 * (1 - ss(14.9, 15.2, t)) : 0;
      rhead.rotation.y = look; rhead.rotation.x = Math.sin(t * 3.1) * 0.04; rhead.rotation.z = Math.sin(t * 2.3) * 0.05;
      const adj = ss(14.2, 14.5, t) * (1 - ss(14.9, 15.1, t));
      pawL.position.set(lerp(-0.11, -0.02, adj), lerp(0, 0.1, adj) + Math.sin(t * 14) * 0.006 * adj, 0.15 + 0.03 * adj);
      const cn = ss(14.95, 15.2, t); ratCoin.visible = t > 14.95 && t < 15.7; pawR.position.set(lerp(0.11, 0.1, cn), lerp(0, 0.11, cn), 0.17 + 0.05 * cn);
      ratCoin.position.set(pawR.position.x, pawR.position.y + 0.04, pawR.position.z + 0.04); ratCoin.rotation.z = t * 6;
      const g = 1 + 0.25 * Math.max(0, Math.sin((t - 15.0) * 30)) * (t > 15 && t < 15.3 ? 1 : 0); ratCoin.scale.setScalar(g);
      tailP.forEach((p, i) => { p.position.x = Math.sin(t * 5 - i * 0.7) * 0.03 * (i + 1); p.position.y = -0.1 + Math.sin(t * 4 - i * 0.5) * 0.01 * i; });
    }

    // buku kas & menara koin
    const cnt = t >= 16.9 && t < 19.9;
    ledger.visible = cnt; if (cnt) drawLedger(t);
    towers.forEach((tw, k) => { const n = Math.floor(tw.arr.length * ss(17.1 + k * 0.17, 18.3 + k * 0.17, t) + 0.001);
      tw.arr.forEach((c, i) => { c.visible = cnt && i < n; }); });

    // sekoci auditor
    boat.visible = t < 3.6;
    if (boat.visible) {
      const p = boatPos(t); boat.position.set(p.x, waveY(p.x, p.z) + 0.1, p.z);
      boat.rotation.set(Math.sin(hT * 1.3) * 0.03, Math.atan2(BD.x, BD.z), Math.sin(hT * 1.7) * 0.05, "YXZ");
    }
    // kapal Angkatan Laut
    navy.visible = t >= 9.8 && t < 13.3;
    if (navy.visible) {
      const p = navyPos(t); navy.position.set(p.x, waveY(p.x, p.z) + 0.2, p.z);
      navy.rotation.set(0, Math.atan2(-0.4, 0.92), Math.sin(hT * 0.7) * 0.025, "YXZ");
    }

    setBanner(t, true);
    fade.style.opacity = String(ss(26.5, 27.55, t) * 0.92);
  }

  /* ------------------------------------------------------------ kamera (mode 50-59) */
  function cam(mode, short) {
    const t = tP(), f8 = short ? 10 : 0, pl = short ? 1.3 : 1;
    const out = (p, tg, f, extra) => {      // layar potret: mundurkan kamera dari target
      if (pl !== 1) p = tg.clone().add(p.clone().sub(tg).multiplyScalar(pl));
      return Object.assign({ p, t: tg, f: f + f8, k: 3, r: 0, hh: 0.012 }, extra || {});
    };
    switch (mode) {
      case 50: { const b = boatPos(t); const lookT = b.clone().add(new V(0, 1.0, 0));
        return out(SHW(-3.4, DK + 2.1, -2.4), lookT, lerp(54, 36, ss(0, 5, t)), { hh: 0.02 }); }
      case 51: { const u = ss(2.6, 5.2, t);
        return out(SW(lerp(0.95, 0.5, u), lerp(1.2, 1.0, u), lerp(1.7, 1.1, u)), SW(0, 0.3 - 0.05 * u, 0.0), lerp(46, 40, u)); }
      case 57: { const u = ss(5.0, 8.3, t);
        return out(SW(lerp(-2.2, -2.9, u), lerp(1.5, 2.0, u), lerp(2.9, 3.7, u)), SW(0.3, 0.5, 0), 50, { r: 0.08 * (1 - u * 0.4), hh: 0.03 }); }
      case 52: { const u = ss(8.1, 10.0, t);
        return out(SW(0.45, lerp(0.55, 0.7, u), lerp(4.8, 1.0, u)), SW(-0.2, 0.55, lerp(1.2, -2.6, u)), lerp(60, 50, u), { hh: 0.02 }); }
      case 53: { const n = navyPos(t); const u = ss(10.0, 12.6, t);
        return out(SHW(2.6, 4.0, 14.5), n.clone().add(new V(0, 5.5, 0)), lerp(46, 38, u), { hh: 0.02 }); }
      case 54: { const u = ss(12.6, 14.6, t);
        return out(SW(lerp(-0.7, -1.0, u), lerp(1.3, 1.25, u), lerp(4.4, 3.4, u)), SW(-1.5, 0.98, 1.5), lerp(40, 34, u)); }
      case 58: { const u = ss(14.6, 17.0, t), y = ratY(Math.min(t, 15.6));
        return out(SW(lerp(-1.15, -1.05, u), 1.4, lerp(3.0, 2.7, u)), SW(RX, y + 0.26, RZ + 0.05), lerp(32, 26, u)); }
      case 55: { const u = ss(17.0, 19.4, t);
        return out(SW(lerp(0.1, 0.05, u), lerp(1.1, 0.85, u), lerp(2.3, 1.9, u)), SW(0, 0.12, 0.95), lerp(40, 34, u)); }
      case 56: { const u = ss(19.2, 21.6, t);
        return out(SW(lerp(0.12, 0.04, u), 0.72, lerp(1.55, 1.05, u)), SW(0, 0.47, 0.37), lerp(36, 28, u), { hh: 0.008 }); }
      case 59: { const u = ss(21.8, 27.2, t);
        return out(SW(lerp(0.15, 0.0, u), lerp(0.78, 1.22, u), lerp(1.35, 0.14, u)), SW(0, lerp(0.45, 0.2, u), lerp(0.37, -0.02, u)), lerp(36, 46, u), { hh: 0.008 }); }
    }
    return null;
  }

  window.PembukaVisual = Object.freeze({ cam, update, stage });
  const prev = window.__episode4AssetsUpdate;
  window.__episode4AssetsUpdate = (w) => { if (typeof prev === "function") prev(w); update(w); };
  update();
})();