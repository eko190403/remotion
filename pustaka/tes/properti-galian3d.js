// ==========================================================================
// PROPERTI-GALIAN3D.JS — properti & set "Ban Kempes" (pustaka bersama). Pasang setelah properti3d.js (+ set-kampung3d.js untuk set).
//   Properti.trukPasir({ warna, warnaGelap, bak, velg, tulisan, stiker, seed }) -> truk engkel 6 roda (belakang ganda), menghadap +Z, setir KANAN (sopir di x<0).
//      Asal di tanah di bawah titik tengah (as depan z=+2.3, as belakang z=-1.8). Roda R=0,48.
//      userData:
//        setKempes(k | [k×6])  0 = keras, 1 = kempes (tapak melebar, badan turun). Urutan roda: 0 depan-kiri(+x) 1 depan-kanan(−x) 2,3 belakang kiri (dalam, luar) 4,5 belakang kanan (dalam, luar)
//        setJalan(meter)       putar roda sesuai jarak tempuh · setPutar(sudut) langsung
//        setAmblas(a, roll)    0..1: belakang tenggelam ±0,45 m, hidung naik, miring (roll −1..1); kubangan lumpur muncul di roda belakang
//        setMuatan(f)          gundukan pasir di bak 0..1
//        setPintu(a)           pintu sopir (kanan, −x) membuka 0..1,2
//        setJendela(buka) kaca pintu sopir hilang (kepala bisa melongok) · badan = Group badan (kursi sopir ikut miring saat amblas)
//        setTali(on) / setPompa(on)  tali tambang tergantung di bak / pompa baru (kompresor mini merah + label harga) di bak
//        psss(i, a)            semburan angin dari pentil roda i (0..1) · muncrat(a) lumpur dari roda belakang (0..1)
//        update(t)             animasi semburan & lumpur
//        titik: { pentil(i) -> V dunia, roda(i) -> V dunia pusat roda, jongkok(i) -> V dunia tempat berdiri/jongkok di luar roda i, kaitDepan, kaitBelakang (V lokal), luarPintu (V lokal), kursi (V lokal) }
//   Properti.taliTarik()       -> tali tambang lentur antara 2 titik. userData.set(aV, bV, kendur 0..1)
//   Properti.gulungTali()      -> gulungan tali tambang (Ø0,42)
//   Properti.pompaMini(o)      -> kompresor portabel merah (o.label = label harga)
//   Properti.kompresorBengkel()-> tangki kompresor bengkel tambal ban (roda, motor, manometer, selang)
//   Properti.hujan(n)          -> hujan garis. userData.update(t, a, kamera)
//   SetKampung.galianPasir(scene, asal, o) -> lihat di bawah
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const kotak = (w, h, d, m, p, x, y, z) => mk(new T3.BoxGeometry(w, h, d), m, p, x, y, z);
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const PR = window.Properti || (window.Properti = {});
  const R = 0.48;   // jari-jari roda

  // ---------- tulisan di papan/kayu ----------
  function papanTeks(baris, o) {
    o = o || {}; const W = o.w || 1024, H = o.h || 512;
    return kv(W, H, (x) => {
      x.fillStyle = o.dasar || "#f4ead2"; x.fillRect(0, 0, W, H);
      if (o.noda) for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(90,70,40,${0.04 + acak(i, 7) * 0.08})`; x.beginPath(); x.arc(acak(i, 1) * W, acak(i, 2) * H, 4 + acak(i, 3) * 24, 0, P * 2); x.fill(); }
      if (o.bingkai) { x.strokeStyle = o.bingkai; x.lineWidth = 14; x.strokeRect(10, 10, W - 20, H - 20); }
      const n = baris.length; x.textAlign = "center"; x.textBaseline = "middle";
      baris.forEach((b, i) => { const [t, warna, uk] = Array.isArray(b) ? b : [b, o.tinta || "#1a1a1a", 1]; let px = Math.round((o.huruf || H / (n + 0.8)) * (uk || 1)); x.font = `900 ${px}px "Arial Black", Arial, sans-serif`; const lb = x.measureText(t).width; if (lb > W * 0.9) { px = Math.floor(px * W * 0.9 / lb); x.font = `900 ${px}px "Arial Black", Arial, sans-serif`; } x.fillStyle = warna; x.fillText(t, W / 2, H * ((i + 0.75) / (n + 0.5))); });
    });
  }

  // ---------- bahan bersama ----------
  const MAT = {}, mat = (k, f) => MAT[k] || (MAT[k] = f());
  const mKaret = () => mat("karet", () => M("#1d1c1b", 0.92));
  const mHitam = () => mat("hitam", () => M("#18181c", 0.7));
  const mAbu = () => mat("abu", () => M("#4a4a52", 0.6));
  const mKrom = () => mat("krom", () => M("#d8dce0", 0.25, { metalness: 0.8 }));
  const mKaca = () => mat("kaca", () => new T3.MeshPhysicalMaterial({ color: lin("#9cc4d8"), roughness: 0.05, transparent: true, opacity: 0.22, side: T3.DoubleSide, depthWrite: false }));
  const mTali = () => mat("tali", () => new T3.MeshStandardMaterial({ map: kv(64, 256, (x, w, h) => { x.fillStyle = "#c9a866"; x.fillRect(0, 0, w, h); x.strokeStyle = "#8a6a34"; x.lineWidth = 6; for (let y = -w; y < h + w; y += 18) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + w); x.stroke(); } }, [1, 12]), roughness: 0.95 }));
  const txTapak = () => mat("txTapak", () => kv(1024, 128, (x, w, h) => {
    x.fillStyle = "#1c1b1a"; x.fillRect(0, 0, w, h);
    const a = h * (1 - 0.6), b = h * (1 - 0.4);   // pita tapak = v 0,40..0,60 (profil titik 3–4)
    x.fillStyle = "#121110"; x.fillRect(0, a, w, b - a);
    for (let i = 0; i < 40; i++) { const u = (i / 40) * w, s = i % 2 ? 1 : -1; x.fillStyle = "#2c2a28";
      x.beginPath(); x.moveTo(u, a + 2); x.lineTo(u + 16, a + 2); x.lineTo(u + 16 + s * 6, (a + b) / 2); x.lineTo(u + s * 6, (a + b) / 2); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(u + 8, (a + b) / 2 + 2); x.lineTo(u + 24, (a + b) / 2 + 2); x.lineTo(u + 24 - s * 6, b - 2); x.lineTo(u + 8 - s * 6, b - 2); x.closePath(); x.fill(); }
    x.fillStyle = "rgba(255,255,255,.07)"; for (const v of [0.2, 0.8]) x.fillRect(0, h * (1 - v) - 2, w, 4);
  }));

  // ---------- RODA: ban (deformable, tak berputar) + velg (berputar) ----------
  function roda(o) {
    const g = new T3.Group(), spin = new T3.Group(); g.add(spin);
    const prof = [[0.27, -0.145], [0.39, -0.152], [0.45, -0.138], [0.476, -0.105], [0.48, -0.06], [0.48, 0.06], [0.476, 0.105], [0.45, 0.138], [0.39, 0.152], [0.27, 0.145]].map(([r, y]) => new T3.Vector2(r, y));
    const geo = new T3.LatheGeometry(prof, 56); geo.rotateZ(P / 2);
    const pos = geo.attributes.position, asli = Float32Array.from(pos.array);
    const ban = mk(geo, o.mBan, g); ban.name = "ban";
    let bawah = R;
    const kempes = (k) => {
      const rf = R * (1 - 0.17 * k);
      for (let i = 0; i < pos.count; i++) {
        let x = asli[i * 3], y = asli[i * 3 + 1], z = asli[i * 3 + 2]; const d = -y;
        if (d > rf) y = -(rf + (d - rf) * 0.22);
        const w = ss((d - 0.18) / (R - 0.18)) * cl(Math.abs(x) / 0.15, 0, 1);
        x *= 1 + 0.32 * k * w; if (d > rf * 0.8) z *= 1 + 0.12 * k * ss((d - rf * 0.8) / (R * 0.2));
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true; geo.computeVertexNormals(); bawah = rf + (R - rf) * 0.22; return bawah;
    };
    // velg baja + mur + pentil
    const sisi = o.sisi || 1, mv = o.mVelg;
    const piring = mk(new T3.CylinderGeometry(0.275, 0.275, 0.05, 32), mv, spin, sisi * 0.07, 0, 0); piring.rotation.z = P / 2;
    const dalam = mk(new T3.CylinderGeometry(0.2, 0.24, 0.12, 32, 1, true), mv, spin, sisi * 0.02, 0, 0); dalam.rotation.z = P / 2; dalam.material = mv;
    // tabung velg menutup lubang dalam ban (dulu tembus ke latar) + bibir velg rata dinding ban (dulu piring tampak berjarak dari ban)
    const mv2 = mv.userData.dua || (mv.userData.dua = Object.assign(mv.clone(), { side: T3.DoubleSide }));
    const tabung = mk(new T3.CylinderGeometry(0.272, 0.272, 0.29, 32, 1, true), mv2, spin, 0, 0, 0); tabung.rotation.z = P / 2;
    const bibir = mk(new T3.RingGeometry(0.228, 0.29, 40), mv2, spin, sisi * 0.143, 0, 0); bibir.rotation.y = P / 2;
    const tutup = mk(new T3.CylinderGeometry(0.085, 0.1, 0.07, 20), mKrom(), spin, sisi * 0.11, 0, 0); tutup.rotation.z = P / 2;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * P * 2; const m = mk(new T3.CylinderGeometry(0.016, 0.016, 0.04, 6), mKrom(), spin, sisi * 0.105, Math.sin(a) * 0.135, Math.cos(a) * 0.135); m.rotation.z = P / 2; }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * P * 2 + 0.26; const l = mk(new T3.CircleGeometry(0.035, 14), mHitam(), spin, sisi * 0.097, Math.sin(a) * 0.205, Math.cos(a) * 0.205); l.rotation.y = sisi * P / 2; l.castShadow = false; }
    const pentil = new T3.Group(); pentil.position.set(sisi * 0.1, 0.235, 0.02); spin.add(pentil);
    const pb = mk(new T3.CylinderGeometry(0.008, 0.009, 0.06, 8), mKaret(), pentil, sisi * 0.02, 0, 0); pb.rotation.z = P / 2 - sisi * 0.5;
    mk(new T3.CylinderGeometry(0.011, 0.011, 0.016, 8), mKrom(), pentil, sisi * 0.045, 0.015, 0).rotation.z = P / 2 - sisi * 0.5;
    const ujungPentil = new T3.Object3D(); ujungPentil.position.set(sisi * 0.055, 0.02, 0); pentil.add(ujungPentil);
    // stiker harga di tapak (ban baru)
    if (o.stiker) { const st = mk(new T3.PlaneGeometry(0.15, 0.11), new T3.MeshStandardMaterial({ map: papanTeks([["BARU", "#c81a1a", 1.2], ["Rp2.750.000", "#1a1a1a", 0.9]], { dasar: "#fff4c8", w: 256, h: 192, bingkai: "#c81a1a" }), roughness: 0.6 }), spin, sisi * 0.157, 0.37, 0.06); st.rotation.y = sisi * P / 2; st.rotation.z = 0.15 * sisi; st.castShadow = false; }
    return { g, spin, ban, kempes, ujungPentil, bawah: () => bawah };
  }

  // ---------- semburan angin (sprite lembut) ----------
  const txAsap = () => mat("txAsap", () => kv(64, 64, (x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(0.5, "rgba(240,244,248,.45)"); r.addColorStop(1, "rgba(240,244,248,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }));
  const txLumpur = () => mat("txLumpur", () => kv(64, 64, (x) => { x.fillStyle = "rgba(0,0,0,0)"; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? "#4a3420" : "#6a4a2c"; x.beginPath(); x.arc(32 + (acak(i, 1) - 0.5) * 28, 32 + (acak(i, 2) - 0.5) * 28, 6 + acak(i, 3) * 9, 0, P * 2); x.fill(); } }));
  function kumpulanSprite(n, tx, warna) {
    const g = new T3.Group(), sp = [];
    for (let i = 0; i < n; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: lin(warna || "#ffffff"), transparent: true, depthWrite: false, opacity: 0 })); g.add(s); sp.push(s); }
    return { g, sp };
  }

  // ==========================================================================
  // TRUK PASIR
  // ==========================================================================
  PR.trukPasir = function (o) {
    o = o || {};
    const root = new T3.Group(), B = new T3.Group(); root.add(B);   // B = badan (turun saat kempes, miring saat amblas)
    const cat = M(o.warna || "#4bb05a", 0.42, { metalness: 0.15 }), catSp = M(o.warna || "#4bb05a", 0.42, { metalness: 0.15, side: T3.DoubleSide }), catGelap = M(o.warnaGelap || "#2e7a3a", 0.5), bakM = M(o.bak || "#2a6ab8", 0.7), mVelg = M(o.velg || "#f2f0e8", 0.45, { metalness: 0.3 });
    const mBan = new T3.MeshStandardMaterial({ map: txTapak().clone(), color: lin("#ffffff"), roughness: 0.9 }); mBan.map.needsUpdate = true; mBan.map.wrapS = T3.RepeatWrapping;
    // ---- kabin (profil samping diekstrusi selebar W) ----
    const W = 2.0, ZB = 1.42, ZD = 3.08, LT = 1.0, H = 2.6;
    const kab = new T3.Group(); B.add(kab);
    {
      // badan kabin dibangun dari kotak + kaca miring agar terkendali
      // badan bawah BERONGGA: lubang pintu sopir (−x, z ZB+0.2..ZD−0.3) benar-benar terbuka saat pintu dibuka
      {
        const tb = 0.06, yb = LT + 0.41, ZP0 = ZB + 0.2, ZP1 = ZD - 0.3, mLantai = M("#2a2a2e", 0.9);
        kotak(W, 0.82, tb, cat, kab, 0, yb, ZD - tb / 2);                                     // dinding depan
        kotak(W, 0.82, tb, cat, kab, 0, yb, ZB + tb / 2);                                     // dinding belakang bawah
        kotak(tb, 0.82, ZD - ZB, cat, kab, W / 2 - tb / 2, yb, (ZD + ZB) / 2);                // sisi penumpang
        kotak(tb, 0.82, ZD - ZP1, cat, kab, -W / 2 + tb / 2, yb, (ZD + ZP1) / 2);             // sisi sopir: depan pintu
        kotak(tb, 0.82, ZP0 - ZB, cat, kab, -W / 2 + tb / 2, yb, (ZP0 + ZB) / 2);             // sisi sopir: belakang pintu
        kotak(W - 0.02, 0.05, ZD - ZB - 0.02, mLantai, kab, 0, LT + 0.025, (ZD + ZB) / 2);   // lantai kabin
        kotak(tb + 0.02, 0.04, ZP1 - ZP0, catGelap, kab, -W / 2 + tb / 2, LT + 0.02, (ZP0 + ZP1) / 2);   // ambang pintu
      }
      kotak(W, 0.08, ZD - ZB - 0.3, cat, kab, 0, H - 0.04, (ZD + ZB) / 2 - 0.15);             // atap
      kotak(W, H - LT - 0.82, 0.07, cat, kab, 0, (H + LT + 0.82) / 2, ZB + 0.035);             // dinding belakang
      for (const sx of [1, -1]) { kotak(0.07, H - LT - 0.82, 0.08, cat, kab, sx * (W / 2 - 0.035), (H + LT + 0.82) / 2, ZB + 0.15); kotak(0.07, 0.1, ZD - ZB - 0.3, cat, kab, sx * (W / 2 - 0.035), H - 0.1, (ZD + ZB) / 2 - 0.15); }
      // pilar A miring + kaca depan miring
      const kemiring = Math.atan2(0.22, H - 1.82), panjangKaca = Math.hypot(0.22, H - 1.82);
      for (const sx of [1, -1]) { const pa = kotak(0.08, panjangKaca, 0.08, cat, kab, sx * (W / 2 - 0.04), (1.82 + H) / 2, ZD - 0.11); pa.rotation.x = -kemiring; }
      const kd = mk(new T3.PlaneGeometry(W - 0.12, panjangKaca), mKaca(), kab, 0, (1.82 + H) / 2, ZD - 0.1); kd.rotation.x = -kemiring; kd.castShadow = false;
      kotak(W, 0.08, 0.1, cat, kab, 0, H - 0.02, ZD - 0.27);
      for (const sx of [1, -1]) { const wp = kotak(0.55, 0.018, 0.018, mHitam(), kab, sx * 0.42, 1.88, ZD - 0.02); wp.rotation.z = sx * 0.35; }   // wiper
      for (let i = 0; i < 5; i++) kotak(0.1, 0.05, 0.06, M("#ff9a1a", 0.3, { emissive: lin("#ff8a10"), emissiveIntensity: 0.25 }), kab, -0.5 + i * 0.25, H + 0.04, ZD - 0.4);   // lampu atap
      { const vs = kotak(W - 0.1, 0.03, 0.22, catGelap, kab, 0, H - 0.02, ZD - 0.2); vs.rotation.x = 0.12; }   // pelindung matahari
      // muka: gril, lampu, bemper, logo kosong
      kotak(W * 0.62, 0.36, 0.03, mAbu(), kab, 0, LT + 0.36, ZD + 0.005);
      for (let i = 0; i < 5; i++) kotak(W * 0.6, 0.03, 0.03, mKrom(), kab, 0, LT + 0.22 + i * 0.07, ZD + 0.025);
      for (const sx of [1, -1]) { const l = mk(new T3.BoxGeometry(0.3, 0.17, 0.04), M("#fff6d8", 0.2, { emissive: lin("#ffeab0"), emissiveIntensity: 0.35 }), kab, sx * 0.72, LT + 0.38, ZD + 0.02); const s = kotak(0.12, 0.08, 0.04, M("#ff9a1a", 0.3, { emissive: lin("#ff8a10"), emissiveIntensity: 0.2 }), kab, sx * 0.72, LT + 0.18, ZD + 0.02); }
      kotak(W + 0.12, 0.2, 0.22, mHitam(), kab, 0, LT - 0.08, ZD + 0.1);                         // bemper
      kotak(W * 0.98, 0.06, 0.02, catGelap, kab, 0, LT + 0.78, ZD + 0.01);                      // strip
      kotak(0.1, 0.1, 0.12, mKrom(), kab, 0, LT - 0.22, ZD + 0.2);                               // kait depan
      // spion
      for (const sx of [1, -1]) { const lg = kotak(0.32, 0.025, 0.025, mHitam(), kab, sx * (W / 2 + 0.16), 2.0, ZD - 0.32); kotak(0.025, 0.36, 0.14, mHitam(), kab, sx * (W / 2 + 0.31), 1.92, ZD - 0.32); kotak(0.012, 0.32, 0.12, mKrom(), kab, sx * (W / 2 + 0.31), 1.92, ZD - 0.31 + 0.0); }
      // kaca samping kiri (penumpang) + jendela belakang
      const ks = mk(new T3.PlaneGeometry(ZD - ZB - 0.55, H - LT - 0.95), mKaca(), kab, W / 2 + 0.002, (H + LT + 0.82) / 2, (ZD + ZB) / 2 - 0.1); ks.rotation.y = P / 2; ks.castShadow = false;
      // interior sederhana: dasbor, setir kanan, kursi
      kotak(W - 0.1, 0.22, 0.32, M("#2a2a30", 0.8), kab, 0, LT + 0.86, ZD - 0.32);
      const setir = new T3.Group(); setir.position.set(-0.45, LT + 1.0, ZD - 0.62); setir.rotation.x = -1.0; kab.add(setir); mk(new T3.TorusGeometry(0.2, 0.018, 10, 36), mHitam(), setir);
      kotak(0.62, 0.12, 0.5, M("#5a3a2a", 0.85), kab, -0.45, LT + 0.48, ZB + 0.45); kotak(0.62, 0.6, 0.1, M("#5a3a2a", 0.85), kab, -0.45, LT + 0.8, ZB + 0.18);
      kotak(0.8, 0.12, 0.5, M("#5a3a2a", 0.85), kab, 0.48, LT + 0.48, ZB + 0.45); kotak(0.8, 0.6, 0.1, M("#5a3a2a", 0.85), kab, 0.48, LT + 0.8, ZB + 0.18);
      // spakbor depan (lengkung)
      for (const sx of [1, -1]) { const sp = mk(new T3.CylinderGeometry(R + 0.1, R + 0.1, 0.4, 24, 1, true, 0, P), catSp, kab, sx * 0.92, R, 2.3); sp.rotation.z = P / 2; }
      // tangga & tangki solar (kanan)
      kotak(0.32, 0.04, 0.24, mKrom(), kab, -W / 2 - 0.1, 0.62, 1.5);   // di belakang roda depan (dulu z 1.75 menembus ban)
      const tk = mk(new T3.CylinderGeometry(0.22, 0.22, 0.9, 20), mKrom(), B, -0.85, 0.72, 0.6); tk.rotation.x = P / 2;
    }
    // pintu sopir (kanan, −x), engsel di depan
    const pintu = new T3.Group(); pintu.position.set(-W / 2 - 0.005, 0, ZD - 0.3); kab.add(pintu); const PL = ZD - 0.3 - ZB - 0.2;
    kotak(0.05, 0.82, PL, cat, pintu, 0, LT + 0.41, -PL / 2); kotak(0.05, 0.08, PL, cat, pintu, 0, H - 0.14, -PL / 2); kotak(0.05, H - LT - 0.95, 0.07, cat, pintu, 0, (H + LT + 0.82) / 2 - 0.05, -PL + 0.035);
    const kacaPintu = mk(new T3.PlaneGeometry(PL - 0.08, H - LT - 0.98), mKaca(), pintu, -0.001, (H + LT + 0.82) / 2 - 0.05, -PL / 2); kacaPintu.rotation.y = -P / 2; kacaPintu.castShadow = false;
    kotak(0.03, 0.03, 0.16, mKrom(), pintu, -0.04, LT + 0.68, -PL + 0.16); kotak(0.01, 0.12, PL * 0.9, catGelap, pintu, -0.03, LT + 0.55, -PL / 2);
    // ---- sasis ----
    kotak(1.1, 0.2, 6.2, mHitam(), B, 0, 0.82, -0.05);
    kotak(1.95, 0.1, 0.12, mHitam(), B, 0, 0.82, -3.12);   // palang belakang
    kotak(0.12, 0.12, 0.1, mKrom(), B, 0, 0.66, -3.2);      // kait belakang
    for (const sx of [1, -1]) { kotak(0.5, 0.06, 0.04, mKaret(), B, sx * 0.9, 0.62, -2.45); const kl = kotak(0.42, 0.42, 0.02, mKaret(), B, sx * 0.9, 0.4, -2.45); }   // penahan lumpur
    // ---- bak kayu ----
    const BK = new T3.Group(); BK.position.set(0, 1.02, -0.95); B.add(BK); const BL = 4.3, BW = 2.12, BH = 0.86;
    kotak(BW, 0.08, BL, M("#7a5a38", 0.9), BK, 0, 0, 0);
    const papanBak = (w, h, d, par, x, y, z) => { const g = new T3.Group(); g.position.set(x, y, z); par.add(g); for (let i = 0; i < 3; i++) kotak(w, h / 3 - 0.015, d, i === 1 ? catGelap : bakM, g, 0, h / 6 + i * h / 3, 0); return g; };
    for (const sx of [1, -1]) papanBak(0.06, BH, BL, BK, sx * (BW / 2 - 0.03), 0.04, 0);
    papanBak(BW, BH + 0.25, 0.07, BK, 0, 0.04, BL / 2 - 0.035);   // dinding depan (lebih tinggi)
    const pb = papanBak(BW, BH, 0.07, BK, 0, 0.04, -BL / 2 + 0.035);   // pintu belakang
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0]]) kotak(0.09, BH + 0.1, 0.09, mHitam(), BK, x * (BW / 2 - 0.02), BH / 2 + 0.04, z * (BL / 2 - 0.04));
    // tulisan pintu belakang
    { const tl = mk(new T3.PlaneGeometry(BW * 0.9, BH * 0.62), new T3.MeshStandardMaterial({ map: papanTeks([[o.tulisan || "SABAR ITU MAHAL", "#fff4c0", 1]], { dasar: o.bak || "#2a6ab8", w: 1024, h: 256, huruf: 120 }), roughness: 0.7 }), BK, 0, 0.47, -BL / 2 - 0.004); tl.rotation.y = P; tl.castShadow = false; }
    // muatan pasir
    const muatan = new T3.Group(); BK.add(muatan); { const gp = new T3.SphereGeometry(1, 28, 14, 0, P * 2, 0, P / 2); const ps = mk(gp, M("#c8a878", 1), muatan, 0, 0.04, 0); ps.scale.set(BW * 0.48, 0.75, BL * 0.47); const da = kotak(BW - 0.12, 0.45, BL - 0.14, M("#c8a878", 1), muatan, 0, 0.27, 0); }
    // tali tambang tergantung di dinding depan bak (sisi sopir, luar)
    const tali = PR.gulungTali(); tali.position.set(-BW / 2 - 0.08, 0.36, BL / 2 - 0.45); tali.rotation.set(0, P / 2, 0); BK.add(tali);
    // pompa baru di bak (pojok depan kiri, di atas lantai bak)
    const pompa = PR.pompaMini({ label: true }); pompa.position.set(0.55, 0.06, BL / 2 - 0.45); pompa.rotation.y = -0.4; BK.add(pompa);
    // ---- roda ----
    const RD = [[0.9, 2.3, 1], [-0.9, 2.3, -1], [0.72, -1.8, 1], [1.02, -1.8, 1], [-0.72, -1.8, -1], [-1.02, -1.8, -1]].map(([x, z, s], i) => {
      const r = roda({ mBan, mVelg, sisi: s, stiker: o.stiker && i === 1 }); r.g.position.set(x, R, z); root.add(r.g); r.x = x; r.z = z;
      if (i === 2 || i === 4) r.spin.children.forEach((c) => (c.visible = c.geometry && c.geometry.type === "CylinderGeometry" && c.geometry.parameters.radiusTop > 0.25));   // velg dalam: cukup piring
      return r;
    });
    // ---- kubangan lumpur (tetap di tanah) ----
    const kub = new T3.Group(); root.add(kub); kub.visible = false; const mLum = M("#4a3622", 0.35, { metalness: 0.05 }), mLum2 = M("#5e452c", 0.9);
    for (const sx of [1, -1]) { const c = mk(new T3.CircleGeometry(1, 28), mLum, kub, sx * 0.88, 0.02, -1.8); c.rotation.x = -P / 2; c.scale.set(0.75, 1.1, 1); c.castShadow = false;
      for (let i = 0; i < 9; i++) { const a = (i / 9) * P * 2, b = mk(new T3.SphereGeometry(0.12 + acak(i, sx + 3) * 0.1, 10, 8), mLum2, kub, sx * 0.88 + Math.cos(a) * 0.62, 0.0, -1.8 + Math.sin(a) * 0.95); b.scale.y = 0.45; } }
    // ---- semburan & lumpur ----
    const asap = kumpulanSprite(14, txAsap()); root.add(asap.g); let psI = 1, psA = 0;
    const lum = kumpulanSprite(40, txLumpur()); root.add(lum.g); let muA = 0;
    // ---- state ----
    let kem = [0, 0, 0, 0, 0, 0], amb = 0, roll = 0;
    const tata = () => {
      const hD = Math.min(RD[0].bawah(), RD[1].bawah()), hB = Math.min(RD[2].bawah(), RD[3].bawah(), RD[4].bawah(), RD[5].bawah());
      RD.forEach((r, i) => (r.g.position.y = i < 2 ? hD : hB));
      const turun = R - (hD + hB) / 2, pitchK = Math.atan2(hD - hB, 4.1);
      B.position.y = -turun; B.rotation.x = 0; root.userData._pk = pitchK;
      // amblas: putar seluruh (badan + roda) di sekitar as depan
      const pa = 0.15 * amb, ra = 0.1 * amb * roll;
      const piv = new V(0, 0, 2.3);
      [B, ...RD.map((r) => r.g)].forEach((obj) => { if (!obj.userData.p0) obj.userData.p0 = obj.position.clone(); });
      const q = new T3.Quaternion().setFromEuler(new T3.Euler(-pa - pitchK, 0, ra, "XYZ"));
      B.quaternion.copy(q); B.position.copy(piv).add(new V(0, -turun, -2.3).applyQuaternion(q)); B.position.y = B.position.y;
      RD.forEach((r, i) => { const base = new V(r.x, i < 2 ? hD : hB, r.z).sub(piv).applyQuaternion(q).add(piv); r.g.position.copy(base); r.g.quaternion.copy(q); });
      kub.visible = amb > 0.02; kub.scale.setScalar(0.4 + 0.6 * amb);
    };
    const titik = {
      kaitDepan: new V(0, 0.78, ZD + 0.26), kursiSopir: new V(-0.45, LT, ZB + 0.45), dudukY: 0.54, lantaiKabin: LT, gantungTali: new V(-BW / 2 - 0.08, 1.02 + 0.36, -0.95 + BL / 2 - 0.45), kaitBelakang: new V(0, 0.66, -3.25), luarPintu: new V(-W / 2 - 0.55, 0, ZD - 1.0), kursi: new V(-0.45, LT + 0.5, ZB + 0.5),
      roda: (i) => RD[i].g.getWorldPosition(new V()),
      pentil: (i) => RD[i].ujungPentil.getWorldPosition(new V()),
      jongkok: (i) => { const r = RD[i]; return root.localToWorld(new V(r.x + Math.sign(r.x) * 0.62, 0, r.z)); }
    };
    root.userData = {
      titik, roda: RD, kabin: kab, badan: B, pintu, bak: BK, tali, pompa, muatan,
      setJendela(buka) { kacaPintu.visible = !buka; },
      setKempes(k) { kem = Array.isArray(k) ? k.slice() : [k, k, k, k, k, k]; RD.forEach((r, i) => r.kempes(kem[i])); tata(); },
      setPutar(a) { RD.forEach((r) => (r.spin.rotation.x = a)); mBan.map.offset.x = -a / (P * 2); },
      setJalan(m) { this.setPutar(m / R); },
      setAmblas(a, rl) { amb = cl(a, 0, 1); roll = rl == null ? 0.6 : rl; tata(); },
      setMuatan(f) { muatan.visible = f > 0.01; muatan.scale.set(1, Math.max(0.01, f), 1); },
      setPintu(a) { pintu.rotation.y = a; },
      setTali(on) { tali.visible = !!on; }, setPompa(on) { pompa.visible = !!on; },
      psss(i, a) { psI = i; psA = a; }, muncrat(a) { muA = a; },
      update(t) {
        root.updateMatrixWorld(true);
        // semburan angin dari pentil
        const pw = RD[psI].ujungPentil.getWorldPosition(new V()), pl = root.worldToLocal(pw.clone()), arah = new V(Math.sign(RD[psI].x) * 1, 0.25, 0.15).normalize();
        asap.sp.forEach((s, j) => { const u = ((t * 2.2 + j / asap.sp.length) % 1); s.position.copy(pl).addScaledVector(arah, 0.02 + u * 0.32).add(new V(0, u * u * 0.08, (acak(j, 4) - 0.5) * u * 0.12)); s.scale.setScalar(0.03 + u * 0.16); s.material.opacity = psA * (1 - u) * 0.75; });
        // lumpur dari roda belakang (ke belakang-atas)
        lum.sp.forEach((s, j) => { const sx = j % 2 ? 1 : -1, u = ((t * 1.6 + acak(j, 9)) % 1), vx = (acak(j, 2) - 0.5) * 1.2, vy = 2.2 + acak(j, 3) * 1.8, vz = -(1.4 + acak(j, 5) * 1.6);
          s.position.set(sx * 0.9 + vx * u, 0.15 + vy * u - 4.9 * u * u * 0.9, -1.8 - 0.45 + vz * u); s.scale.setScalar(0.04 + acak(j, 6) * 0.05); s.material.opacity = muA > 0 && s.position.y > -0.05 ? muA : 0; s.material.rotation = j; });
      }
    };
    root.userData.setKempes(0); root.userData.setMuatan(0); root.userData.setTali(true); root.userData.setPompa(false);
    root.traverse((x) => { if (x.isMesh && x.material === mKaca()) x.castShadow = false; });
    return root;
  };

  // ---------- tali tambang ----------
  PR.gulungTali = function () {
    const g = new T3.Group();
    for (let i = 0; i < 6; i++) { const t = mk(new T3.TorusGeometry(0.2 - i * 0.004, 0.022, 8, 40), mTali(), g, 0, -i * 0.006, (i - 2.5) * 0.026); t.rotation.z = acak(i, 1) * 0.3; }
    const ik = mk(new T3.TorusGeometry(0.06, 0.016, 6, 16), mTali(), g, 0, 0.19, 0); ik.rotation.y = P / 2;
    return g;
  };
  PR.taliTarik = function () {
    const m = new T3.Mesh(new T3.BufferGeometry(), mTali()); m.castShadow = true;
    m.userData.set = (a, b, kendur) => { const pts = [], d = a.distanceTo(b); for (let j = 0; j <= 24; j++) { const u = j / 24; pts.push(a.clone().lerp(b, u).add(new V(0, -Math.sin(u * P) * (kendur || 0) * d * 0.18, 0))); }
      m.geometry.dispose(); m.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 48, 0.022, 6, false); };
    return m;
  };

  // ---------- pompa mini (baru) ----------
  PR.pompaMini = function (o) {
    o = o || {}; const g = new T3.Group(), merah = M("#d81e1e", 0.3, { metalness: 0.2 });
    kotak(0.34, 0.22, 0.2, merah, g, 0, 0.13, 0);
    const tb = mk(new T3.CylinderGeometry(0.075, 0.075, 0.3, 20), M("#2a2a2e", 0.5, { metalness: 0.4 }), g, 0, 0.25, 0); tb.rotation.z = P / 2;
    const ga = mk(new T3.TorusGeometry(0.12, 0.014, 8, 20, P), M("#1a1a1a", 0.5), g, 0, 0.3, 0); ga.rotation.y = P / 2;
    const mt = mk(new T3.CylinderGeometry(0.05, 0.05, 0.02, 20), M("#f4f4f0", 0.3), g, 0.12, 0.17, 0.105); mt.rotation.x = P / 2;
    const sl = []; for (let j = 0; j <= 30; j++) { const a = j * 0.5; sl.push(new V(-0.22 + Math.cos(a) * 0.07, 0.04 + j * 0.002, Math.sin(a) * 0.07)); } mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(sl), 90, 0.009, 6), M("#1a1a1a", 0.6), g);
    if (o.label) { const lb = mk(new T3.PlaneGeometry(0.14, 0.1), new T3.MeshStandardMaterial({ map: papanTeks([["BARU", "#c81a1a", 1.2], ["Rp200.000", "#1a1a1a", 0.9]], { dasar: "#fff4c8", w: 256, h: 192, bingkai: "#c81a1a" }), roughness: 0.6, side: T3.DoubleSide }), g, -0.05, 0.13, 0.101); lb.castShadow = false;
      const bn = mk(new T3.CylinderGeometry(0.002, 0.002, 0.08, 4), M("#f2f2f2", 0.5), g, -0.05, 0.2, 0.101); }
    return g;
  };

  // ---------- kompresor bengkel ----------
  PR.kompresorBengkel = function () {
    const g = new T3.Group(), mr = M("#c8281e", 0.4, { metalness: 0.3 });
    const tk = mk(new T3.CylinderGeometry(0.26, 0.26, 1.0, 24), mr, g, 0, 0.42, 0); tk.rotation.z = P / 2;
    for (const sx of [1, -1]) { const tp = mk(new T3.SphereGeometry(0.26, 20, 12, 0, P * 2, 0, P / 2), mr, g, sx * 0.5, 0.42, 0); tp.rotation.z = -sx * P / 2; }
    for (const [x, z] of [[0.38, 0.18], [0.38, -0.18], [-0.38, 0.18], [-0.38, -0.18]]) { const r = mk(new T3.CylinderGeometry(0.08, 0.08, 0.05, 14), mKaret(), g, x, 0.08, z); r.rotation.x = P / 2; }
    kotak(0.34, 0.24, 0.28, M("#3a5a8a", 0.5), g, -0.1, 0.8, 0); kotak(0.22, 0.2, 0.2, M("#9a9aa0", 0.4, { metalness: 0.5 }), g, 0.25, 0.78, 0);
    const mt = mk(new T3.CylinderGeometry(0.055, 0.055, 0.03, 20), M("#f4f4f0", 0.3), g, 0.15, 0.95, 0.06); mt.rotation.x = 0.6;
    const sl = []; for (let j = 0; j <= 40; j++) { const u = j / 40; sl.push(new V(0.5 + u * 0.4, 0.42 - Math.sin(u * P) * 0.36 + u * 0.0, 0.1 + Math.sin(u * 7) * 0.12)); } mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(sl), 80, 0.012, 6), M("#1a1a1a", 0.6), g);
    return g;
  };

  // ---------- hujan ----------
  PR.hujan = function (n) {
    n = n || 2600; const geo = new T3.BufferGeometry(), pos = new Float32Array(n * 6), base = [];
    for (let i = 0; i < n; i++) base.push([(acak(i, 1) - 0.5) * 30, acak(i, 2) * 16, (acak(i, 3) - 0.5) * 30, 8 + acak(i, 4) * 4]);
    geo.setAttribute("position", new T3.BufferAttribute(pos, 3));
    const mt = new T3.LineBasicMaterial({ color: lin("#cfe0ee"), transparent: true, opacity: 0, depthWrite: false });
    const L = new T3.LineSegments(geo, mt); L.frustumCulled = false;
    L.userData.update = (t, a, cam) => { mt.opacity = 0.45 * a; L.visible = a > 0.01; if (!L.visible) return; const c = cam ? cam.position : new V();
      for (let i = 0; i < n; i++) { const [x, y0, z, sp] = base[i]; const y = c.y - 4 + ((((y0 - t * sp) % 16) + 16) % 16); pos[i * 6] = c.x + x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = c.z + z; pos[i * 6 + 3] = c.x + x - 0.03; pos[i * 6 + 4] = y + 0.45; pos[i * 6 + 5] = c.z + z; }
      geo.attributes.position.needsUpdate = true; };
    return L;
  };

  // ==========================================================================
  // SetKampung.galianPasir(scene, asal, o) — perlu set-kampung3d.js
  //   Kali mengalir sepanjang x. Dasar kali (pasir) y=0 untuk z −10,5..8; alur air z −15,5..−10,5 (permukaan y −0,35).
  //   Tebing dekat naik ke y=3 (z 8..12); tebing seberang naik ke 3,2 (z < −16,5).
  //   Tanjakan tanah x 1..6: dari atas tebing (z 12, y 3) turun ke dasar (z 3, y 0).
  //   Atas tebing (datar z 12..19): jalan aspal z 19..22 · parkir truk kiri tanjakan (truk menghadap +x di x −7, z 13,0 & 16,4) · pos galian (x −0,9, z 13,4, dinding bertulisan aturan menghadap tanjakan)
  //                bengkel tambal ban kanan tanjakan (x 9, z 13,6, terbuka ke arah tanjakan) — di mulut galian, SEBELUM aspal.
  //   Zona lembek (truk amblas): dasar kali di kaki tanjakan, x −6..13, z −4..6.
  //   Kembalian: { grup, titik, tinggi(x,z) lokal, taruh(obj, x, z, yaw, panjangAs) -> menaruh truk mengikuti lereng (lokal),
  //                setLembek(0..1) dasar basah + genangan + air keruh naik, setHujan(0..1), kompresor, papanAturan, update(t, kamera) }
  // ==========================================================================
  if (window.SetKampung) SetKampung.galianPasir = function (scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal || new V()); scene.add(G); G.updateMatrixWorld(true); const Wd = (x, y, z) => G.localToWorld(new V(x, y, z));
    // latar jauh: gunung + awan saja (tanah & rumah dibuang; pepohonan dipasang sendiri di atas tebing)
    const LJ = SetKampung.latarJauh(G, { kecuali: 999 }); const tanahLJ = LJ.grup.children[0]; LJ.grup.remove(tanahLJ);
    // ---- medan ----
    const tinggi = (x, z) => {
      let y = 0; const dc = Math.abs(z + 13); y -= 0.6 * ss((3.0 - dc) / 0.9);
      y += 3.2 * ss((-16.5 - z) / 3.5);
      const tebing = 3 * ss((z - 8) / 4), tanjak = 3 * cl((z - 3) / 9, 0, 1), wx = ss((x - 0.2) / 0.8) * ss((6.8 - x) / 0.8);
      if (z > 0) y += tebing * (1 - wx) + tanjak * wx;
      return y;
    };
    const SX = 140, SZ = 110, NX = 210, NZ = 165, geo = new T3.PlaneGeometry(SX, SZ, NX, NZ); geo.rotateX(-P / 2);
    const pos = geo.attributes.position, warnaKering = new Float32Array(pos.count * 3), warnaBasah = new Float32Array(pos.count * 3), col = new Float32Array(pos.count * 3);
    const C = (h) => lin(h), cPasir = C("#d6bd8c"), cPasirB = C("#a88e66"), cBasah = C("#7a6246"), cTanah = C("#9a7650"), cRumput = C("#5f9a40"), cRumput2 = C("#4f8a36"), cJejak = C("#b49468"), cLumpur = C("#5e4630"), tmp = new T3.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i) + 0, y = tinggi(x, z); pos.setY(i, y);
      const gx = tinggi(x + 0.3, z) - tinggi(x - 0.3, z), gz = tinggi(x, z + 0.3) - tinggi(x, z - 0.3), lereng = Math.hypot(gx, gz) / 0.6, n = acak(Math.round(x * 3), Math.round(z * 3));
      const dc = Math.abs(z + 13), tjk = ss((x - 0.6) / 0.6) * ss((6.4 - x) / 0.6) * ss((z - 2.5) / 0.5) * ss((12.5 - z) / 0.5);
      if (y > 2.6 && lereng < 0.35) tmp.copy(n > 0.5 ? cRumput : cRumput2); else if (lereng > 0.3 && tjk < 0.5) tmp.copy(cTanah).lerp(cRumput2, n * 0.35); else tmp.copy(cPasir).lerp(cPasirB, n * 0.4);
      if (dc < 3.4) tmp.lerp(cBasah, ss((3.4 - dc) / 1.2));
      if (tjk > 0.01) tmp.lerp(cJejak, tjk * 0.8);
      warnaKering[i * 3] = tmp.r; warnaKering[i * 3 + 1] = tmp.g; warnaKering[i * 3 + 2] = tmp.b;
      const lembek = ss((x + 6) / 2) * ss((13 - x) / 2) * ss((z + 4) / 2) * ss((6 - z) / 1.5);
      tmp.lerp(y < 0.8 ? cBasah : tmp, 0.75).lerp(cLumpur, lembek * 0.85);
      warnaBasah[i * 3] = tmp.r; warnaBasah[i * 3 + 1] = tmp.g; warnaBasah[i * 3 + 2] = tmp.b;
    }
    col.set(warnaKering); geo.setAttribute("color", new T3.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const txButir = kv(256, 256, (x, w, h) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const g = 200 + acak(i, 3) * 55; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(acak(i, 4) * w, acak(i, 5) * h, 2, 2); } }, [70, 55]);
    const mMedan = new T3.MeshStandardMaterial({ vertexColors: true, map: txButir, roughness: 0.97 });
    const medan = mk(geo, mMedan, G); medan.castShadow = false;
    // ---- air kali ----
    const txAir = kv(256, 256, (x, w, h) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(160,190,200,.6)"; x.lineWidth = 3; for (let i = 0; i < 40; i++) { const y = acak(i, 1) * h, x0 = acak(i, 2) * w; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 20, y - 6, x0 + 46, y); x.stroke(); } }, [24, 2]);
    const mAir = new T3.MeshStandardMaterial({ color: lin("#5f8a86"), map: txAir, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.9 });
    const air = mk(new T3.PlaneGeometry(SX, 6.2), mAir, G, 0, -0.35, -13); air.rotation.x = -P / 2; air.castShadow = false;
    // ---- genangan (lembek) ----
    const genangan = new T3.Group(); G.add(genangan); const mGen = M("#4e3c2a", 0.08, { metalness: 0.35 });
    for (let i = 0; i < 22; i++) { const x = -5 + acak(i, 1) * 17, z = -3.5 + acak(i, 2) * 8.5, c = mk(new T3.CircleGeometry(1, 20), mGen, genangan, x, tinggi(x, z) + 0.015, z); c.rotation.x = -P / 2; c.scale.set(0.4 + acak(i, 3) * 0.9, 0.25 + acak(i, 4) * 0.5, 1); c.rotation.z = acak(i, 5) * 3; c.castShadow = false; }
    // jejak ban di tanjakan
    const mJj = M("#8a6c48", 1);
    for (const x of [2.6, 4.4]) for (let j = 0; j < 22; j++) { const z = 2.8 + j * 0.45, y = tinggi(x, z) + 0.01, b = mk(new T3.PlaneGeometry(0.34, 0.12), mJj, G, x, y, z); b.rotation.x = -P / 2 - Math.atan2(tinggi(x, z + 0.2) - tinggi(x, z - 0.2), 0.4); b.castShadow = false; }
    // ---- gundukan pasir & batu di dasar ----
    const mPs = M("#d2b684", 1), mBt = M("#8a8680", 0.9, { flatShading: true });
    for (const [x, z, s] of [[-10, -7, 1.7], [-7, -8.5, 1.2], [14, -7.5, 1.9], [17, -9, 1.3], [-15, -6, 1.5]]) { const g = mk(new T3.ConeGeometry(s * 1.4, s, 18), mPs, G, x, s / 2 - 0.05, z); g.scale.z = 0.8; }
    for (let i = 0; i < 26; i++) { const x = -20 + acak(i, 1) * 40, z = -10.6 + acak(i, 2) * 1.8; const b = mk(new T3.IcosahedronGeometry(0.15 + acak(i, 3) * 0.3, 0), mBt, G, x, tinggi(x, z), z); b.scale.y = 0.6; }
    // rumput gelagah di tepi air
    const mGl = M("#7aa04a", 0.9, { side: T3.DoubleSide });
    for (let i = 0; i < 60; i++) { const x = -30 + acak(i, 6) * 60, z = (i % 2 ? -16.2 : -10.0) + (acak(i, 7) - 0.5) * 0.6; for (let k = 0; k < 4; k++) { const b = mk(new T3.PlaneGeometry(0.06, 0.7 + acak(i + k, 8) * 0.5), mGl, G, x + (acak(i, k) - 0.5) * 0.3, tinggi(x, z) + 0.35, z + (acak(k, i) - 0.5) * 0.3); b.rotation.set((acak(i, k + 2) - 0.5) * 0.5, acak(i, k + 4) * 3, (acak(i, k + 6) - 0.5) * 0.5); b.castShadow = false; } }
    // ---- atas tebing: jalan aspal ----
    const txAs = kv(512, 128, (x, w, h) => { x.fillStyle = "#4a4a4e"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { const g = 60 + acak(i, 3) * 40; x.fillStyle = `rgb(${g},${g},${g + 3})`; x.fillRect(acak(i, 4) * w, acak(i, 5) * h, 2, 2); } x.fillStyle = "#f2f0e6"; for (let u = 0; u < w; u += 64) x.fillRect(u, h / 2 - 3, 36, 6); }, [14, 1]);
    const aspal = mk(new T3.PlaneGeometry(SX, 3), new T3.MeshStandardMaterial({ map: txAs, roughness: 0.9 }), G, 0, 3.02, 20.5); aspal.rotation.x = -P / 2; aspal.castShadow = false;
    // ---- pos galian: dinding bata berplester, tulisan aturan dicat ----
    const pos0 = new T3.Group(); pos0.position.set(-0.9, 3, 13.4); pos0.rotation.y = P / 2; G.add(pos0);   // muka (+z lokal) menghadap +x (ke tanjakan)
    const plester = M("#ece4d2", 0.95);
    kotak(2.4, 2.2, 0.16, plester, pos0, 0, 1.1, 0.95); kotak(2.4, 2.2, 0.16, plester, pos0, 0, 1.1, -0.95); kotak(0.16, 2.2, 2.0, plester, pos0, -1.2, 1.1, 0); kotak(0.16, 2.2, 2.0, plester, pos0, 1.2, 1.1, 0);
    const atapPos = kotak(2.9, 0.06, 2.6, M("#8a8e94", 0.5, { metalness: 0.4 }), pos0, 0, 2.3, 0); atapPos.rotation.x = 0.08;
    const papanAturan = mk(new T3.PlaneGeometry(2.1, 1.25), new T3.MeshStandardMaterial({ map: papanTeks([["ATURAN GALIAN", "#c81a1a", 0.9], ["TRUK AMBLAS", "#1a1a1a", 1], ["DITARIK TRUK LAIN", "#1a1a1a", 1], ["ONGKOS Rp200.000", "#c81a1a", 1.15]], { dasar: "#ece4d2", noda: true, w: 1024, h: 620 }), roughness: 0.95 }), pos0, 0, 1.25, 1.035); papanAturan.castShadow = false;
    kotak(0.6, 0.5, 0.05, M("#3a2a1a", 0.8), pos0, -1.21, 1.3, 0.3).rotation.y = P / 2;   // jendela kecil
    // ---- bengkel tambal ban (mulut galian, kanan tanjakan) ----
    const bk = new T3.Group(); bk.position.set(9, 3, 13.6); bk.rotation.y = -P / 2; G.add(bk);   // muka (+z lokal) menghadap −x (ke tanjakan)
    const mKy = M("#8a6a42", 0.85);
    for (const [x, z] of [[-1.6, 1.0], [1.6, 1.0], [-1.6, -1.0], [1.6, -1.0]]) mk(new T3.CylinderGeometry(0.06, 0.07, 2.4, 8), mKy, bk, x, 1.2, z);
    const atapB = kotak(3.8, 0.05, 2.7, M("#9aa0a6", 0.45, { metalness: 0.45 }), bk, 0, 2.42, 0.05); atapB.rotation.x = -0.1;
    kotak(3.3, 1.6, 0.05, M("#6a8aa8", 0.8), bk, 0, 0.9, -1.0);   // dinding belakang papan
    // tumpukan ban bekas
    const mBk = M("#22201e", 0.9); for (let i = 0; i < 5; i++) { const t = mk(new T3.TorusGeometry(0.36, 0.13, 10, 24), mBk, bk, -1.2, 0.13 + i * 0.25, -0.5); t.rotation.x = P / 2; }
    for (let i = 0; i < 3; i++) { const t = mk(new T3.TorusGeometry(0.36, 0.13, 10, 24), mBk, bk, -0.4 + i * 0.12, 0.45, -0.85); t.rotation.y = 0.2 * i; }
    // papan ban "TAMBAL BAN" di pinggir jalan + papan "ISI ANGIN"
    const banPapan = new T3.Group(); banPapan.position.set(0.9, 0, 1.9); bk.add(banPapan); mk(new T3.CylinderGeometry(0.04, 0.04, 1.6, 8), mKy, banPapan, 0, 0.8, 0);
    { const t = mk(new T3.TorusGeometry(0.36, 0.12, 10, 28), mBk, banPapan, 0, 1.75, 0); const d = mk(new T3.CircleGeometry(0.3, 28), new T3.MeshStandardMaterial({ map: papanTeks([["TAMBAL", "#1a1a1a", 1], ["BAN", "#c81a1a", 1.3]], { dasar: "#f4e04a", w: 256, h: 256 }), roughness: 0.8 }), banPapan, 0, 1.75, 0.02); d.castShadow = false;
      const d2 = mk(new T3.CircleGeometry(0.3, 28), d.material, banPapan, 0, 1.75, -0.02); d2.rotation.y = P; d2.castShadow = false; }
    { const pp = mk(new T3.PlaneGeometry(1.4, 0.45), new T3.MeshStandardMaterial({ map: papanTeks([["ISI ANGIN", "#ffffff", 1], ["Rp5.000 / BAN", "#ffe04a", 0.8]], { dasar: "#2a5aa8", w: 512, h: 170 }), roughness: 0.8, side: T3.DoubleSide }), bk, 0.3, 2.1, 1.02); pp.castShadow = false; }
    const kompresor = PR.kompresorBengkel(); kompresor.position.set(0.7, 0, 0.0); kompresor.rotation.y = 0.3; bk.add(kompresor);
    { const em = mk(new T3.CylinderGeometry(0.2, 0.17, 0.3, 18, 1, true), M("#2a8ad8", 0.5, { side: T3.DoubleSide }), bk, -0.2, 0.15, 0.6); const ai = mk(new T3.CircleGeometry(0.19, 18), M("#6a8a9a", 0.1, { metalness: 0.2 }), bk, -0.2, 0.25, 0.6); ai.rotation.x = -P / 2; }   // ember air cek bocor
    { const bg = kotak(1.1, 0.06, 0.35, mKy, bk, 1.2, 0.42, 0.4); for (const x of [0.75, 1.65]) kotak(0.05, 0.42, 0.3, mKy, bk, x, 0.21, 0.4); }   // bangku
    // ---- pepohonan atas tebing ----
    const AT = new T3.Group(); AT.position.y = 3; G.add(AT); const ATs = new T3.Group(); ATs.position.y = 3.2; G.add(ATs);
    for (const [x, z, h, c] of [[-18, 13, 7, 0.1], [-24, 23, 7.5, -0.1], [15, 23, 6.8, 0.12], [22, 13, 7, -0.08], [-8, 23.5, 6.5, 0.05], [30, 22, 7.2, 0.1]]) SetKampung.kelapa(AT, x, z, h, c);
    for (const [x, z] of [[13.5, 12.6], [-16, 12.8], [5, 23], [-30, 13]]) SetKampung.pisang(AT, x, z);
    for (const [x, z] of [[11.5, 12.3], [-2.6, 18.2], [-15, 12.6], [18, 12.6], [7, 23.5]]) SetKampung.semak(AT, x, z, 1.0);
    for (let i = 0; i < 16; i++) { const x = -40 + i * 5.3 + acak(i, 2) * 2, z = -20.5 - acak(i, 3) * 6; if (i % 3 === 0) SetKampung.kelapa(ATs, x, z, 6 + acak(i, 4) * 3, (acak(i, 5) - 0.5) * 0.3); else SetKampung.semak(ATs, x, z, 1.4 + acak(i, 6)); }
    // rumpun bambu di seberang
    const mBbH = M("#6a9a3a", 0.8); for (let k = 0; k < 4; k++) { const cx = -12 + k * 9, cz = -19.2; for (let i = 0; i < 9; i++) { const b = mk(new T3.CylinderGeometry(0.05, 0.06, 7, 6), mBbH, G, cx + (acak(i, k) - 0.5) * 1.2, tinggi(cx, cz) + 3.3, cz + (acak(k, i) - 0.5) * 1.0); b.rotation.set((acak(i, k + 1) - 0.5) * 0.4, 0, (acak(i, k + 2) - 0.5) * 0.4); } const dn = mk(new T3.IcosahedronGeometry(2.2, 1), M("#5a8a34", 0.9, { flatShading: true }), G, cx, tinggi(cx, cz) + 6.5, cz); dn.scale.y = 0.8; }
    // ---- hujan ----
    const hujan = PR.hujan(2600); scene.add(hujan); let aH = 0;
    // ---- state ----
    let aL = 0;
    const setLembek = (a) => { aL = a; for (let i = 0; i < col.length; i++) col[i] = warnaKering[i] + (warnaBasah[i] - warnaKering[i]) * a; geo.attributes.color.needsUpdate = true;
      genangan.visible = a > 0.05; genangan.children.forEach((c) => (c.material.opacity = 1)); air.position.y = -0.35 + 0.22 * a; mAir.color.copy(lin("#5f8a86")).lerp(lin("#8a7050"), a); };
    const taruh = (obj, x, z, yaw, as) => {
      as = as || 4.1; const f = new V(Math.sin(yaw), 0, Math.cos(yaw)), dF = 2.3, dB = 1.8;
      const hf = tinggi(x + f.x * dF, z + f.z * dF), hb = tinggi(x - f.x * dB, z - f.z * dB), pitch = Math.atan2(hf - hb, dF + dB);
      const r = new V(Math.cos(yaw), 0, -Math.sin(yaw)), hl = tinggi(x + r.x * 0.9, z + r.z * 0.9), hr = tinggi(x - r.x * 0.9, z - r.z * 0.9), roll = Math.atan2(hl - hr, 1.8);
      obj.position.set(x, hb + (hf - hb) * (dB / (dF + dB)), z); obj.rotation.set(-pitch, yaw, -roll, "YXZ");
    };
    setLembek(0);
    G.updateMatrixWorld(true);
    const titik = {
      puncakTanjakan: Wd(3.5, 3, 12.5), kakiTanjakan: Wd(3.5, 0, 2.6), lembek: Wd(3.5, 0, 0), posGalian: Wd(-0.9, 3, 13.4), papanAturan: papanAturan.getWorldPosition(new V()),
      bengkel: Wd(9, 3, 13.6), kompresor: kompresor.getWorldPosition(new V()), parkir: Wd(-7, 3, 13.0), parkirDarmin: Wd(-7, 3, 16.4), jalan: Wd(0, 3, 20.5), air: Wd(4, -0.35, -13), gundukan: Wd(-10, 0, -7)
    };
    return { grup: G, titik, tinggi, taruh, setLembek, kompresor, papanAturan, hujan, medan,
      setHujan(a) { aH = a; },
      update(t, cam) { mAir.map.offset.x = -t * 0.04; hujan.userData.update(t, aH, cam); } };
  };
})();
