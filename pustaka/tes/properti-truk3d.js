// PROPERTI TRUK 3D (pustaka bersama; pertama dipakai konten Warung Gaib). Pasang setelah properti3d.js.
//   Properti.trukSawit({ lantai, sasis, muatan, warna }) -> Group truk engkel menghadap +Z, setir KANAN (sopir di x<0).
//     jam    : teks jam digital di dasbor (mis. "02:00")
//     lantai : tinggi lantai kabin dari tanah (default 1.05; 0 = kabin di lantai studio, sasis disembunyikan otomatis)
//     userData.titik: { kursi:[x,z] (untuk Gerak.duduk), dudukY, setir (Group pusat setir), dasbor (V atas dasbor tengah), gelasDasbor (V),
//                       pintu (Group engsel pintu sopir; rotation.y 0..1.25 = membuka keluar), gagang (V lokal pintu), luarPintu:[x,z] (berdiri di luar pintu sopir) }
//     userData.setirTangan(s) -> V dunia pegangan setir jam 10 ("L") / jam 2 ("R")
(() => {
  const T3 = THREE, P = Properti; if (!P) return;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mesh = (geo, m, par, x, y, z) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kotak = (w, h, d, m, par, x, y, z) => mesh(new T3.BoxGeometry(w, h, d), m, par, x, y, z);

  function trukSawit(o) {
    o = o || {}; const LT = o.lantai == null ? 1.05 : o.lantai, sasis = o.sasis == null ? LT > 0.3 : o.sasis;
    const root = new T3.Group(), K = new T3.Group(); K.position.y = LT; root.add(K);   // K = ruang kabin, lantai di y=0
    const cat = mat(o.warna || "#e8862a", 0.45, { metalness: 0.2 }), catGelap = mat("#b8601a", 0.5), hitam = mat("#1c1c20", 0.7), abu = mat("#4a4a52", 0.6), krom = mat("#d8dce0", 0.25, { metalness: 0.8 });
    const kaca = new T3.MeshPhysicalMaterial({ color: lin("#a8c8d8"), roughness: 0.05, transparent: true, opacity: 0.18, side: T3.DoubleSide, depthWrite: false });
    const W = 1.9, ZD = 0.62, ZB = -0.6, H = 1.72;   // lebar kabin, depan, belakang, tinggi atap
    // lantai, atap, dinding belakang, rangka kaca depan
    kotak(W, 0.05, ZD - ZB, hitam, K, 0, -0.025, (ZD + ZB) / 2);
    kotak(W + 0.06, 0.06, ZD - ZB + 0.1, cat, K, 0, H, (ZD + ZB) / 2 - 0.02);
    kotak(W, H, 0.05, cat, K, 0, H / 2, ZB);
    kotak(W, 0.06, 0.06, cat, K, 0, 0.96, ZD); for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) kotak(0.07, H - 0.96, 0.06, cat, K, x, (H + 0.96) / 2, ZD);
    const kd = mesh(new T3.PlaneGeometry(W - 0.06, H - 0.98), kaca, K, 0, (H + 0.96) / 2, ZD); kd.castShadow = false;
    // badan depan bawah kaca (luar): moncong pendek, gril, lampu
    kotak(W, 0.96, 0.08, cat, K, 0, 0.48, ZD + 0.04); kotak(W * 0.7, 0.34, 0.02, abu, K, 0, 0.42, ZD + 0.09);
    for (let i = 0; i < 5; i++) kotak(W * 0.68, 0.025, 0.025, krom, K, 0, 0.29 + i * 0.065, ZD + 0.1);
    for (const x of [-0.72, 0.72]) { const l = mesh(new T3.CylinderGeometry(0.09, 0.09, 0.04, 20), mat("#fff6d8", 0.2, { emissive: lin("#ffe9a8"), emissiveIntensity: 0.6 }), K, x, 0.48, ZD + 0.1); l.rotation.x = Math.PI / 2; }
    kotak(W + 0.1, 0.12, 0.14, hitam, K, 0, -0.02, ZD + 0.12);   // bemper
    // dasbor + setir (kanan) + speedometer bercahaya
    kotak(W - 0.08, 0.2, 0.28, mat("#2a2a30", 0.8), K, 0, 0.85, ZD - 0.15);
    const spd = mesh(new T3.CircleGeometry(0.06, 24), mat("#d8f0ff", 0.4, { emissive: lin("#7ac8ff"), emissiveIntensity: 0.8 }), K, -0.4, 0.92, ZD - 0.295); spd.castShadow = false; spd.rotation.y = Math.PI;
    if (o.jam) { const c = document.createElement("canvas"); c.width = 256; c.height = 112; const x = c.getContext("2d"); x.fillStyle = "#0a1410"; x.fillRect(0, 0, 256, 112); x.fillStyle = "#7dff9a"; x.font = "900 84px monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.jam, 128, 60);
      const jm = mesh(new T3.PlaneGeometry(0.16, 0.07), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c) }), K, -0.12, 0.9, ZD - 0.296); jm.rotation.y = Math.PI; jm.castShadow = false; }
    const setir = new T3.Group(); setir.position.set(-0.4, 0.98, 0.3); setir.rotation.x = -0.95; K.add(setir);
    mesh(new T3.TorusGeometry(0.19, 0.018, 10, 36), hitam, setir, 0, 0, 0);
    for (const a of [0, 2.1, 4.2]) { const j = kotak(0.17, 0.02, 0.012, hitam, setir, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0); j.rotation.z = a; }
    const tiang = mesh(new T3.CylinderGeometry(0.025, 0.03, 0.3, 10), hitam, K, -0.4, 0.92, 0.42); tiang.rotation.x = -0.95 + Math.PI / 2;
    // kursi sopir (kanan) + bangku penumpang
    const kursi = P.kursi ? P.kursi({ tinggi: 0.45 }) : new T3.Group(); kursi.position.set(-0.4, 0, -0.22); K.add(kursi);
    kotak(0.8, 0.12, 0.42, mat("#3a3028", 0.9), K, 0.45, 0.4, -0.22); kotak(0.8, 0.5, 0.08, mat("#3a3028", 0.9), K, 0.45, 0.7, -0.45);
    // dinding samping kiri (penumpang) dengan jendela
    kotak(0.05, 0.96, ZD - ZB, cat, K, W / 2, 0.48, (ZD + ZB) / 2); kotak(0.05, 0.12, ZD - ZB, cat, K, W / 2, H - 0.06, (ZD + ZB) / 2);
    mesh(new T3.PlaneGeometry(ZD - ZB, H - 1.08), kaca, K, W / 2, (H + 0.96) / 2, (ZD + ZB) / 2).rotation.y = Math.PI / 2;
    // pintu sopir (kanan, x = -W/2) berengsel di depan
    const pintu = new T3.Group(); pintu.position.set(-W / 2, 0, ZD - 0.04); K.add(pintu); const PL = ZD - 0.04 - ZB;
    kotak(0.05, 0.96, PL, cat, pintu, 0, 0.48, -PL / 2); kotak(0.05, 0.1, PL, cat, pintu, 0, H - 0.07, -PL / 2); kotak(0.05, H - 1.06, 0.06, cat, pintu, 0, (H + 0.96) / 2, -PL + 0.03);
    mesh(new T3.PlaneGeometry(PL - 0.06, H - 1.08), kaca, pintu, 0, (H + 0.96) / 2, -PL / 2).rotation.y = Math.PI / 2;
    const gagang = new T3.Vector3(-0.04, 0.82, -PL + 0.12); kotak(0.03, 0.03, 0.14, krom, pintu, gagang.x, gagang.y, gagang.z);
    kotak(0.01, 0.16, 0.5, catGelap, pintu, -0.03, 0.5, -PL / 2);   // strip hias
    if (sasis) {   // sasis, roda, tangga, bak kayu berisi sawit
      const S = new T3.Group(); root.add(S);
      kotak(1.2, 0.22, 5.2, hitam, S, 0, LT - 0.2, -1.6);
      for (const [x, z] of [[-0.86, 0.15], [0.86, 0.15], [-0.86, -2.9], [0.86, -2.9]]) { const r = mesh(new T3.CylinderGeometry(0.5, 0.5, 0.32, 28), mat("#151515", 0.9), S, x, 0.5, z); r.rotation.z = Math.PI / 2; const v = mesh(new T3.CylinderGeometry(0.24, 0.24, 0.34, 18), krom, S, x, 0.5, z); v.rotation.z = Math.PI / 2; }
      for (const x of [-1.0, 1.0]) kotak(0.36, 0.36, 1.05, cat, S, x * 0.98, 1.0, 0.15);   // spakbor depan
      kotak(0.3, 0.04, 0.24, krom, S, -W / 2 - 0.12, LT * 0.5, 0.25);   // tangga sopir
      const B = new T3.Group(); B.position.set(0, LT, -2.2); S.add(B); const kayu = mat("#8a6238", 0.85);
      kotak(2.1, 0.08, 3.1, kayu, B, 0, 0, 0); for (const x of [-1.03, 1.03]) for (let i = 0; i < 4; i++) kotak(0.05, 0.16, 3.1, kayu, B, x, 0.18 + i * 0.21, 0);
      for (let i = 0; i < 4; i++) kotak(2.1, 0.16, 0.05, kayu, B, 0, 0.18 + i * 0.21, -1.53);
      if (o.muatan !== false) { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const mm = [mat("#c8401a", 0.6), mat("#8a1e12", 0.6), mat("#2a1a14", 0.7)];
        for (let i = 0; i < 46; i++) mesh(new T3.IcosahedronGeometry(0.18 + rnd() * 0.08, 1), mm[i % 3], B, (rnd() - 0.5) * 1.8, 0.25 + rnd() * 0.75, (rnd() - 0.5) * 2.8); }
    }
    root.userData.titik = { kursi: [-0.4, -0.22], dudukY: LT + 0.45, setir, dasbor: new T3.Vector3(0, LT + 0.95, ZD - 0.15), gelasDasbor: new T3.Vector3(0.08, LT + 0.95, ZD - 0.18), pintu, gagang, luarPintu: [-W / 2 - 0.55, -0.85] };
    root.userData.setirTangan = (s) => { setir.updateWorldMatrix(true, false); return setir.localToWorld(new T3.Vector3(s === "L" ? 0.16 : -0.16, 0.1, 0.01)); };
    return root;
  }
  Object.assign(P, { trukSawit });
})();
