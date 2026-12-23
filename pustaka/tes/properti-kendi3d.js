// ==========================================================================
// PROPERTI-KENDI3D.JS — properti "Kendi Kebun" (pustaka bersama). Pasang setelah properti3d.js. Menyediakan Properti.gayung() bila belum ada.
//   Properti.kendi({ glasir })      -> kendi tanah liat, asal di dasar, tinggi 0,34. glasir:true = cokelat tua mengilap. userData.mulutY, rBadan
//   Properti.batu({ r, seed })      -> batu pipih penutup mulut kendi
//   Properti.tanamanCabai({ seed, buah, tinggi }) -> userData.set(layu 0..1): daun menjuntai & menguning-cokelat, buah mengecil
//   Properti.akarKendi()            -> akar putih membungkus kendi (anak kendi). userData.set(0..1) akar tumbuh
//   Properti.peti({ w, h, d })     -> peti kayu, userData.atas = tinggi permukaan
//   Properti.pompaAir()             -> pompa air bensin merah berkerangka + papan "SEWA POMPA". userData.getar(t, a), keluaran (titik lokal)
//   Properti.selang(titik[])        -> selang hijau lentur. userData.set(titik[]) bangun ulang lengkungnya
//   Properti.tanahKering({ w, d, retak }) -> bidang tanah (retak 0..1 = kering pecah-pecah, 0 = gembur gelap basah)
//   Properti.gundukan()             -> timbunan tanah di sekeliling leher kendi. userData.set(0..1)
//   Properti.bongkah(n)             -> n bongkah tanah kecil (Group, children) untuk percikan cangkul
//   Properti.kendiPotong({ glasir }) -> diagram kendi dibelah (sisi -Z), userData.setAir(0..1), setRembes(t, a) titik air menembus pori (glasir: tertahan)
//   Properti.uap(n)                 -> garis uap naik dari tanah, userData.set(t, a)
//   Properti.nyamuk()               -> nyamuk kecil, userData.kepak(t)
//   Properti.papanHarga()           -> papan harga cabai, userData.set(ribu, naik)
//   Properti.gerobakSayur()         -> gerobak sayur dorong (maju +Z), userData.pegang = [kiri, kanan] titik lokal pegangan
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const PR = window.Properti;
  // gayung (sama dengan properti-botol3d.js; dibuat di sini bila pustaka botol tak dipasang)
  if (!PR.gayung) PR.gayung = function () { const g = new T3.Group(), b = M("#2a8ad8", 0.5, { side: T3.DoubleSide }); mk(new T3.CylinderGeometry(0.07, 0.06, 0.09, 18, 1, true), b, g); mk(new T3.CircleGeometry(0.06, 18), b, g, 0, -0.045, 0).rotation.x = -P / 2; mk(new T3.BoxGeometry(0.02, 0.02, 0.16), b, g, 0, 0.02, -0.13); return g; };

  // ---------- KENDI (profil putar: dasar, perut bulat, leher, bibir) ----------
  const PROFIL = [[0.0, 0], [0.07, 0], [0.1, 0.02], [0.13, 0.07], [0.145, 0.13], [0.135, 0.19], [0.1, 0.235], [0.055, 0.26], [0.04, 0.29], [0.042, 0.32], [0.05, 0.335], [0.046, 0.34], [0.034, 0.335], [0.03, 0.3]];
  const txTanahLiat = kv(256, 256, (c, w, h) => { c.fillStyle = "#b8653c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const g = acak(i, 1); c.fillStyle = g > 0.5 ? "rgba(90,40,20,.18)" : "rgba(240,190,150,.16)"; c.fillRect(acak(i, 2) * w, acak(i, 3) * h, 2 + acak(i, 4) * 4, 2 + acak(i, 5) * 3); }
    c.strokeStyle = "rgba(80,35,15,.25)"; c.lineWidth = 2; for (let y = 30; y < h; y += 38) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 3); c.stroke(); } });
  PR.kendi = function (o) {
    o = o || {}; const g = new T3.Group(), geo = new T3.LatheGeometry(PROFIL.map(([r, y]) => new T3.Vector2(r, y)), 28);
    const mat = o.glasir ? new T3.MeshPhysicalMaterial({ color: lin("#5a2410"), roughness: 0.12, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, side: T3.DoubleSide })
                         : M("#ffffff", 0.97, { map: txTanahLiat, side: T3.DoubleSide });
    mk(geo, mat, g);
    if (o.glasir) { const pita = mk(new T3.TorusGeometry(0.142, 0.006, 6, 28), new T3.MeshPhysicalMaterial({ color: lin("#d8a040"), roughness: 0.15, metalness: 0.6, clearcoat: 1 }), g, 0, 0.15, 0); pita.rotation.x = P / 2; }
    // gelap di dalam mulut (supaya lubang terbaca)
    mk(new T3.CircleGeometry(0.03, 16), M("#1a0c06", 1), g, 0, 0.3, 0).rotation.x = -P / 2;
    g.userData.mulutY = 0.34; g.userData.rBadan = 0.145; g.userData.glasir = !!o.glasir; return g;
  };
  PR.batu = function (o) {
    o = o || {}; const r = o.r || 0.07, g = new T3.Group(), geo = new T3.DodecahedronGeometry(r, 1), pos = geo.attributes.position, s = o.seed || 1;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), h = Math.round(x * 997) + Math.round(y * 991) * 7 + Math.round(z * 983) * 13, k = 0.85 + 0.3 * acak(h + s * 13, 7); pos.setXYZ(i, x * k, y * k * 0.45, z * k); }   // acak per POSISI (bukan indeks): sudut yang sama bergeser sama -> permukaan utuh, tak retak seperti kertas
    geo.computeVertexNormals(); mk(geo, M("#7a7670", 0.9, { flatShading: true }), g, 0, r * 0.4, 0); return g;
  };

  // ---------- TANAMAN CABAI (rimbun, daun lonjong hijau tua, cabai merah menjuntai) ----------
  PR.tanamanCabai = function (o) {
    o = o || {}; const s = o.seed || 1, H = o.tinggi || 0.55, g = new T3.Group(), hijau = lin("#2f7d2c"), layuW = lin("#a8843a"), batangW = lin("#4a6a24");
    const mDaun = M("#2f7d2c", 0.65, { side: T3.DoubleSide }), mBatang = M("#4a6a24", 0.8), mBuah = M("#d61e14", 0.3), mBuahH = M("#3e8a22", 0.4);
    const batang = mk(new T3.CylinderGeometry(0.008, 0.013, H, 6), mBatang, g, 0, H / 2, 0);
    const daun = [], buah = [], cabang = [];
    const geoDaun = new T3.SphereGeometry(0.034, 8, 6); geoDaun.scale(1, 0.1, 0.38); geoDaun.translate(0.034, 0, 0);
    const geoBuah = new T3.ConeGeometry(0.011, 0.085, 8); geoBuah.translate(0, -0.042, 0);
    for (let i = 0; i < 7; i++) {
      const cb = new T3.Group(), y = H * (0.3 + 0.1 * i), a = i * 2.4 + s; cb.position.set(0, y, 0); cb.rotation.set(0, a, 0); g.add(cb);
      const tegak = new T3.Group(); tegak.rotation.z = 0.65 + 0.2 * acak(i, s); cb.add(tegak); cabang.push({ c: tegak, r0: tegak.rotation.z });
      mk(new T3.CylinderGeometry(0.003, 0.005, 0.17, 5), mBatang, tegak, 0, 0.085, 0);
      for (let j = 0; j < 6; j++) {
        const pv = new T3.Group(); pv.position.set(0, 0.03 + j * 0.027, 0); pv.rotation.set(acak(i * 7 + j, s) * 0.6, (j % 2 ? 1 : -1) * 1.4 + acak(j, i) * 0.5, -0.25); tegak.add(pv);
        const d = mk(geoDaun, mDaun, pv); d.scale.setScalar(0.8 + 0.4 * acak(i + j, s + 2)); daun.push({ pv, r0: pv.rotation.z });
      }
      if (o.buah !== false && i < 6) for (let j = 0; j < 2; j++) {
        const bp = new T3.Group(); bp.position.set(0, 0.06 + j * 0.06, 0); bp.rotation.set(0.2, j * 2.2, -tegak.rotation.z - 0.15 + 0.3 * acak(i, j)); tegak.add(bp);
        buah.push(mk(geoBuah, (i * 2 + j + s) % 5 === 0 ? mBuahH : mBuah, bp));
      }
    }
    for (let i = 0; i < 5; i++) { const pv = new T3.Group(); pv.position.set(0, H, 0); pv.rotation.set(0, i * 1.3, -0.5); g.add(pv); mk(geoDaun, mDaun, pv).scale.setScalar(0.75); daun.push({ pv, r0: -0.5 }); }
    g.userData.set = (l) => {
      mDaun.color.copy(hijau).lerp(layuW, l); mBatang.color.copy(batangW).lerp(layuW, l * 0.7);
      daun.forEach((d, i) => (d.pv.rotation.z = d.r0 - l * (1.1 + 0.3 * acak(i, 9))));
      cabang.forEach((c) => (c.c.rotation.z = c.r0 + l * 0.6));
      batang.rotation.z = l * 0.18; buah.forEach((b) => b.scale.setScalar(1 - 0.5 * l));
    };
    g.userData.set(0); g.traverse((m) => { if (m.isMesh && (m.geometry === geoDaun || m.geometry === geoBuah)) m.userData.tanpaGaris = true; }); return g;
  };

  // ---------- AKAR putih memeluk kendi lalu menjuntai di bawahnya ----------
  PR.akarKendi = function () {
    const g = new T3.Group(), m = M("#f0e6cc", 0.8), A = [], rP = (y) => { let r = 0.05; for (let i = 1; i < PROFIL.length; i++) { const [r0, y0] = PROFIL[i - 1], [r1, y1] = PROFIL[i]; if (y >= Math.min(y0, y1) && y <= Math.max(y0, y1) && y1 !== y0) { r = r0 + (r1 - r0) * (y - y0) / (y1 - y0); break; } } return Math.max(0.05, r); };
    for (let i = 0; i < 26; i++) {
      const a0 = acak(i, 1) * P * 2, y0 = 0.08 + acak(i, 2) * 0.2, putar = (acak(i, 3) - 0.5) * 1.6, pts = [];
      for (let j = 0; j <= 12; j++) { const f = j / 12, y = y0 - f * (y0 + 0.04 + acak(i, 4) * 0.14), a = a0 + putar * f + 0.15 * Math.sin(f * 9 + i);
        const r = y > 0.005 ? rP(y) + 0.004 : 0.07 * (1 - (y / -0.18)) + 0.02 * Math.sin(f * 7 + i); pts.push(new V(Math.cos(a) * r, y, Math.sin(a) * r)); }
      const tb = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 30, 0.0022 + acak(i, 5) * 0.0018, 4), m, g); tb.userData.tanpaGaris = true; A.push(tb);
    }
    for (let i = 0; i < 12; i++) { const a = acak(i, 6) * P * 2, y = -0.02 + acak(i, 7) * 0.22, r = y > 0 ? rP(y) : 0.06; const b = mk(new T3.DodecahedronGeometry(0.018 + acak(i, 8) * 0.016, 0), M("#4a3020", 1, { flatShading: true }), g, Math.cos(a) * r, y, Math.sin(a) * r); b.scale.y = 0.65; b.userData.tanpaGaris = true; A.push(b); }
    g.userData.set = (f) => A.forEach((o, i) => { o.visible = f > (i / A.length) * 0.7; }); g.userData.set(1); return g;
  };

  // ---------- PETI KAYU (alas pompa) ----------
  PR.peti = function (o) { o = o || {}; const W = o.w || 0.5, H = o.h || 0.42, Dd = o.d || 0.45, g = new T3.Group(), k = M("#a8743e", 0.85), kg = M("#7a5028", 0.85);
    for (let j = 0; j < 4; j++) mk(new T3.BoxGeometry(W, H / 4 - 0.012, Dd), k, g, 0, H / 8 + j * H / 4, 0);
    for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) for (const z of [-Dd / 2 + 0.02, Dd / 2 - 0.02]) mk(new T3.BoxGeometry(0.045, H + 0.004, 0.045), kg, g, x, H / 2, z);
    g.userData.atas = H; return g; };

  // ---------- POMPA AIR ----------
  PR.pompaAir = function () {
    const g = new T3.Group(), badan = new T3.Group(); g.add(badan);
    const merah = M("#d0281e", 0.45, { metalness: 0.2 }), hitam = M("#1c1c1e", 0.55, { metalness: 0.4 }), besi = M("#9aa0a6", 0.35, { metalness: 0.8 });
    // kerangka pipa
    for (const x of [-0.17, 0.17]) { mk(new T3.CylinderGeometry(0.012, 0.012, 0.42, 8), hitam, g, x, 0.012, 0).rotation.x = P / 2; mk(new T3.CylinderGeometry(0.012, 0.012, 0.3, 8), hitam, g, x, 0.16, 0.2); mk(new T3.CylinderGeometry(0.012, 0.012, 0.3, 8), hitam, g, x, 0.16, -0.2); mk(new T3.CylinderGeometry(0.012, 0.012, 0.42, 8), hitam, g, x, 0.31, 0).rotation.x = P / 2; }
    mk(new T3.BoxGeometry(0.22, 0.14, 0.2), merah, badan, -0.04, 0.12, 0.0);                    // mesin
    mk(new T3.CylinderGeometry(0.075, 0.075, 0.17, 18), merah, badan, 0.0, 0.25, -0.02).rotation.z = P / 2;   // tangki bensin
    mk(new T3.CylinderGeometry(0.02, 0.02, 0.02, 10), hitam, badan, 0, 0.33, -0.02);
    const rumah = mk(new T3.CylinderGeometry(0.075, 0.075, 0.08, 18), besi, badan, 0.13, 0.12, 0.02); rumah.rotation.z = P / 2;    // rumah pompa
    mk(new T3.CylinderGeometry(0.025, 0.025, 0.1, 10), besi, badan, 0.13, 0.12, 0.11).rotation.x = P / 2;    // keluaran
    mk(new T3.CylinderGeometry(0.025, 0.025, 0.1, 10), besi, badan, 0.2, 0.12, 0.02).rotation.z = P / 2;     // masukan
    mk(new T3.BoxGeometry(0.06, 0.1, 0.12), hitam, badan, -0.17, 0.13, 0.0);                    // tarikan starter
    // papan sewa
    const papan = new T3.Group(); papan.position.set(-0.05, 0.0, -0.3); g.add(papan);
    mk(new T3.CylinderGeometry(0.012, 0.012, 0.8, 6), M("#7a5230", 0.8), papan, 0, 0.4, 0);
    // papan.userData.set(coret 0..1, tulis 0..1): "SEWA POMPA" dicoret spidol, lalu ditulis "DICARI KENDI BEKAS" (payoff)
    const pc = document.createElement("canvas"); pc.width = 512; pc.height = 280; const ptx = new T3.CanvasTexture(pc); ptx.encoding = T3.sRGBEncoding; ptx.anisotropy = 8;
    const gambarPapan = (cr, tl) => { const c = pc.getContext("2d"), w = 512, h = 280; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#f6e6a8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7a3a12"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = "center";
      const ada = tl > 0; c.globalAlpha = ada ? 0.55 : 1; c.fillStyle = "#b8200e"; c.font = "900 62px Arial"; c.fillText("SEWA POMPA", w / 2, ada ? 92 : 116); c.fillStyle = "#3a1a08"; c.font = "800 50px Arial"; if (!ada) { c.fillText("10 RIBU / JAM", w / 2, 204); c.font = "700 36px Arial"; c.fillText("— UJANG —", w / 2, 256); } c.globalAlpha = 1;
      if (cr > 0) { c.strokeStyle = "#151515"; c.lineCap = "round"; c.lineWidth = 14; const y0 = ada ? 72 : 96, x0 = 56, x1 = 56 + 400 * Math.min(1, cr * 2); c.beginPath(); c.moveTo(x0, y0 + 8); c.lineTo(x1, y0 - 4 + (x1 - x0) * 0.02); c.stroke(); if (cr > 0.5) { const k = (cr - 0.5) * 2; c.beginPath(); c.moveTo(56, y0 + 26); c.lineTo(56 + 400 * k, y0 + 20); c.stroke(); } }
      if (ada) { c.save(); c.beginPath(); c.rect(0, 120, 30 + 460 * tl, 160); c.clip(); c.fillStyle = "#101a6a"; c.font = "italic 900 54px 'Comic Sans MS', Arial"; c.translate(w / 2, 0); c.rotate(-0.03); c.fillText("DICARI", 0, 172); c.fillText("KENDI BEKAS!", 0, 240); c.restore(); }
      ptx.needsUpdate = true; };
    gambarPapan(0, 0); let papanSt = "";
    papan.userData.set = (cr, tl) => { const k = cr.toFixed(2) + "|" + tl.toFixed(2); if (k !== papanSt) { papanSt = k; gambarPapan(cr, tl); } };
    mk(new T3.BoxGeometry(0.44, 0.24, 0.015), M("#ffffff", 0.7, { map: ptx }), papan, 0, 0.78, 0.01);
    g.userData.getar = (t, a) => { badan.position.set(Math.sin(t * 90) * 0.003 * a, Math.abs(Math.sin(t * 70)) * 0.004 * a, 0); };
    g.userData.keluaran = new V(0.13, 0.12, 0.16); g.userData.atas = new V(0.0, 0.33, -0.02); g.userData.papan = papan; return g;
  };

  // ---------- SELANG ----------
  PR.selang = function (titik) {
    const m = M("#2e9a4a", 0.55), mesh = new T3.Mesh(new T3.BufferGeometry(), m); mesh.castShadow = true; mesh.userData.tanpaGaris = true;
    mesh.userData.set = (p) => { mesh.geometry.dispose(); mesh.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(p), Math.max(16, p.length * 10), 0.011, 6); };
    if (titik) mesh.userData.set(titik); return mesh;
  };

  // ---------- TANAH ----------
  const txRetak = kv(512, 512, (c, w, h) => { c.fillStyle = "#b08a5a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = acak(i, 1) > 0.5 ? "rgba(120,85,50,.25)" : "rgba(220,190,140,.2)"; c.fillRect(acak(i, 2) * w, acak(i, 3) * h, 3, 3); }
    c.strokeStyle = "rgba(70,45,25,.8)"; c.lineWidth = 3; for (let i = 0; i < 70; i++) { let x = acak(i, 4) * w, y = acak(i, 5) * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (acak(i * 5 + j, 6) - 0.5) * 70; y += (acak(i * 5 + j, 7) - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } }, [3, 3]);
  const txGembur = kv(512, 512, (c, w, h) => { c.fillStyle = "#5a3e28"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = acak(i, 1) > 0.5 ? "rgba(30,20,12,.3)" : "rgba(120,90,60,.25)"; c.beginPath(); c.arc(acak(i, 2) * w, acak(i, 3) * h, 1 + acak(i, 4) * 3, 0, P * 2); c.fill(); } }, [3, 3]);
  PR.tanahKering = function (o) {
    o = o || {}; const W = o.w || 3, D = o.d || 3, mesh = new T3.Mesh(new T3.PlaneGeometry(W, D), M("#ffffff", 0.98, { map: o.retak === 0 ? txGembur : txRetak }));
    mesh.rotation.x = -P / 2; mesh.position.y = 0.003; mesh.receiveShadow = true; return mesh;
  };
  PR.gundukan = function () {
    const g = new T3.Group(), m = M("#ffffff", 1, { map: txGembur }), cin = mk(new T3.TorusGeometry(0.11, 0.06, 8, 22), m, g, 0, 0, 0); cin.rotation.x = P / 2; cin.scale.z = 0.5;
    const lubang = mk(new T3.CircleGeometry(0.17, 22), M("#24160c", 1), g, 0, 0.004, 0); lubang.rotation.x = -P / 2;
    g.userData.set = (f) => { cin.visible = f > 0.02; cin.scale.set(0.6 + 0.4 * f, 0.6 + 0.4 * f, 0.5 * f + 0.02); lubang.visible = f < 0.98; lubang.scale.setScalar(1 - 0.75 * f); };
    g.userData.lubang = lubang; g.userData.set(0); return g;
  };
  PR.bongkah = function (n) { const g = new T3.Group(), m = M("#8a6a44", 1, { flatShading: true }); for (let i = 0; i < (n || 10); i++) { const b = mk(new T3.DodecahedronGeometry(0.014 + acak(i, 3) * 0.014, 0), m, g); b.userData.tanpaGaris = true; } return g; };

  // ---------- DIAGRAM: KENDI DIBELAH (setengah lathe luar + dalam + bidang potong, isi air) ----------
  // Properti.kendiPotong({ glasir }) -> Group (asal di dasar, belahan menghadap +Z). userData.setAir(0..1), rembes (Group titik air, lihat setRembes)
  //   userData.setRembes(t, a): titik air keluar menembus dinding (a 0..1). Kendi glasir: titik tertahan di dinding dalam.
  PR.kendiPotong = function (o) {
    o = o || {}; const g = new T3.Group(), TB = 0.013, luar = PROFIL.slice(0, 11), dalam = luar.map(([r, y]) => [Math.max(0.0, r - TB), Math.min(y + (y < 0.01 ? TB : 0), 0.33)]);
    const mL = o.glasir ? new T3.MeshPhysicalMaterial({ color: lin("#5a2410"), roughness: 0.12, clearcoat: 1, side: T3.DoubleSide }) : M("#ffffff", 0.97, { map: txTanahLiat, side: T3.DoubleSide });
    const mD = M(o.glasir ? "#7a3a1e" : "#c87a4e", 0.95, { side: T3.DoubleSide });
    // Lathe: x = r·sin φ, z = r·cos φ → φ π/2..3π/2 = setengah belakang (z ≤ 0), bidang potong z = 0
    mk(new T3.LatheGeometry(luar.map(([r, y]) => new T3.Vector2(r, y)), 28, P / 2, P), mL, g);
    mk(new T3.LatheGeometry(dalam.map(([r, y]) => new T3.Vector2(r, y)), 28, P / 2, P), mD, g);
    // bidang potong: dinding (warna tanah liat polos + pori titik-titik) di dua sisi x
    const txPotong = kv(64, 256, (c, w, h) => { c.fillStyle = o.glasir ? "#8a4a2a" : "#d08a5a"; c.fillRect(0, 0, w, h); if (!o.glasir) { c.fillStyle = "rgba(70,30,10,.55)"; for (let i = 0; i < 160; i++) { c.beginPath(); c.arc(acak(i, 1) * w, acak(i, 2) * h, 1.5 + acak(i, 3) * 2, 0, P * 2); c.fill(); } } else { c.fillStyle = "#3a1206"; c.fillRect(w - 10, 0, 10, h); } });
    const mP = M("#ffffff", 0.9, { map: txPotong, side: T3.DoubleSide });
    for (const sx of [-1, 1]) { const pos = [], uv = [], idx = [];
      luar.forEach(([r, y], j) => { const [rd, yd] = dalam[j]; pos.push(sx * r, y, 0, sx * rd, yd, 0); uv.push(1, j / (luar.length - 1), 0, j / (luar.length - 1)); if (j) { const a = (j - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
      const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); mk(geo, mP, g); }
    // air di dalam (setengah)
    const mAir = new T3.MeshStandardMaterial({ color: lin("#4aa8ec"), roughness: 0.1, transparent: true, opacity: 0.75, side: T3.DoubleSide }); let air = null;
    g.userData.setAir = (a) => { if (air) { g.remove(air); air.geometry.dispose(); } if (a <= 0.01) return; const top = 0.02 + a * 0.2, pr = dalam.filter(([, y]) => y <= top).map(([r, y]) => new T3.Vector2(Math.max(0.001, r - 0.002), y)); const last = dalam.find(([, y]) => y > top) || dalam[dalam.length - 1]; pr.push(new T3.Vector2(last[0] - 0.002, top), new T3.Vector2(0.001, top));
      air = mk(new T3.LatheGeometry(pr, 28, P / 2, P), mAir, g); air.userData.tanpaGaris = true; };
    // titik rembesan
    const rembes = new T3.Group(); g.add(rembes); const mT = new T3.MeshStandardMaterial({ color: lin("#7cc8ff"), roughness: 0.05, emissive: lin("#2a6aa0"), emissiveIntensity: 0.4 });
    const titik = []; for (let i = 0; i < 40; i++) { const m = mk(new T3.SphereGeometry(0.0055, 8, 6), mT, rembes); m.userData.tanpaGaris = true; titik.push({ m, a: P / 2 + 0.15 + acak(i, 11) * (P - 0.3), y: 0.04 + acak(i, 12) * 0.17, f: acak(i, 13) }); }
    const rDi = (y) => { let r = 0.1; for (let i = 1; i < luar.length; i++) { const [r0, y0] = luar[i - 1], [r1, y1] = luar[i]; if (y >= y0 && y <= y1 && y1 > y0) { r = r0 + (r1 - r0) * (y - y0) / (y1 - y0); break; } } return r; };
    g.userData.setRembes = (t, a) => titik.forEach((p) => { const f = ((t * 0.45 + p.f) % 1), r0 = rDi(p.y), tembus = o.glasir ? Math.min(f, 0.25) : f;   // glasir: berhenti di dinding dalam
      const r = r0 - TB + tembus * (TB + 0.09), y = p.y - (o.glasir ? 0 : Math.max(0, f - 0.3) * 0.05); p.m.position.set(Math.sin(p.a) * r, y, Math.cos(p.a) * r); p.m.visible = a > 0.05 && f < 0.97; p.m.scale.setScalar(a * (1 - 0.5 * f)); });
    g.userData.setAir(0.8); g.userData.setRembes(0, 0); return g;
  };
  // uap naik dari tanah (pembanding siram permukaan). userData.set(t, a)
  PR.uap = function (n) {
    const g = new T3.Group(), m = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), U = [];
    for (let i = 0; i < (n || 7); i++) { const pts = []; for (let j = 0; j <= 8; j++) pts.push(new V(0.012 * Math.sin(j * 1.4 + i), j * 0.03, 0)); const tb = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 16, 0.004, 4), m, g, (acak(i, 1) - 0.5) * 0.4, 0, (acak(i, 2) - 0.5) * 0.2); tb.castShadow = false; tb.userData.tanpaGaris = true; U.push({ tb, f: acak(i, 3), x: tb.position.x }); }
    g.userData.set = (t, a) => U.forEach((u) => { const f = (t * 0.6 + u.f) % 1; u.tb.position.y = f * 0.25; u.tb.visible = a > 0.05; u.tb.scale.setScalar(a * (0.6 + 0.6 * f)); }); return g;
  };
  // nyamuk kecil (perbesar dengan scale untuk diagram). userData.kepak(t)
  PR.nyamuk = function () {
    const g = new T3.Group(), hitam = M("#1e1e22", 0.6), sayap = new T3.MeshBasicMaterial({ color: 0xdfe8f0, transparent: true, opacity: 0.55, side: T3.DoubleSide, depthWrite: false });
    const bd = mk(new T3.CylinderGeometry(0.0025, 0.0015, 0.022, 6), hitam, g); bd.rotation.x = P / 2; mk(new T3.SphereGeometry(0.003, 8, 6), hitam, g, 0, 0, 0.013);
    mk(new T3.CylinderGeometry(0.0004, 0.0004, 0.012, 4), hitam, g, 0, -0.002, 0.02).rotation.x = P / 2 + 0.4;
    for (let i = 0; i < 6; i++) { const k = mk(new T3.CylinderGeometry(0.0004, 0.0004, 0.022, 4), hitam, g, (i % 2 ? 1 : -1) * 0.006, -0.008, -0.004 + Math.floor(i / 2) * 0.005); k.rotation.z = (i % 2 ? -1 : 1) * 0.6; }
    const sy = [-1, 1].map((s) => { const pv = new T3.Group(); pv.position.set(s * 0.002, 0.002, 0.002); g.add(pv); const w = mk(new T3.PlaneGeometry(0.018, 0.006), sayap, pv, s * 0.009, 0, 0); w.rotation.x = -P / 2; w.userData.tanpaGaris = true; return { pv, s }; });
    g.userData.kepak = (t) => sy.forEach(({ pv, s }) => (pv.rotation.z = s * 0.6 * Math.sin(t * 90))); g.traverse((o) => (o.userData.tanpaGaris = true)); return g;
  };
  // papan harga cabai di warung. userData.set(ribu) menggambar ulang angka ("CABAI  Rp 120.000/kg"), naik = panah merah
  PR.papanHarga = function () {
    const g = new T3.Group(), c = document.createElement("canvas"); c.width = 512; c.height = 300; const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 8;
    mk(new T3.BoxGeometry(0.7, 0.42, 0.02), M("#ffffff", 0.8, { map: tx }), g, 0, 0, 0); mk(new T3.BoxGeometry(0.74, 0.46, 0.015), M("#6a4224", 0.8), g, 0, 0, -0.012);
    let last = null;
    g.userData.set = (ribu, naik) => { const key = Math.round(ribu) + ":" + !!naik; if (key === last) return; last = key; const x = c.getContext("2d");
      x.fillStyle = "#1e2a22"; x.fillRect(0, 0, 512, 300); x.strokeStyle = "#e8e2c8"; x.lineWidth = 6; x.strokeRect(10, 10, 492, 280);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 64px Arial"; x.fillText("CABAI", 256, 92);
      x.fillStyle = naik ? "#ff4a3a" : "#ffe08a"; x.font = `900 ${ribu >= 100 ? 64 : 76}px Arial`; x.fillText("Rp " + Math.round(ribu) + ".000", naik ? 232 : 256, 190);   /* 3 digit: kecil & geser agar tak tertimpa panah */ x.fillStyle = "#e8e2c8"; x.font = "700 38px Arial"; x.fillText("/ kg", 256, 250);
      if (naik) { x.fillStyle = "#ff4a3a"; x.beginPath(); x.moveTo(460, 70); x.lineTo(490, 120); x.lineTo(470, 120); x.lineTo(470, 170); x.lineTo(450, 170); x.lineTo(450, 120); x.lineTo(430, 120); x.closePath(); x.fill(); }
      tx.needsUpdate = true; };
    g.userData.set(40, false); return g;
  };

  // ---------- GEROBAK SAYUR dorong (maju = +Z lokal, pegangan di belakang -Z). userData.pegang = [kiri, kanan] titik lokal ----------
  PR.gerobakSayur = function () {
    const g = new T3.Group(), kayu = M("#b8844a", 0.8), kayuG = M("#8a5a2e", 0.85), besi = M("#3a3a40", 0.5);
    mk(new T3.BoxGeometry(0.62, 0.05, 0.95), kayu, g, 0, 0.62, 0);
    for (const x of [-0.31, 0.31]) mk(new T3.BoxGeometry(0.03, 0.16, 0.95), kayuG, g, x, 0.71, 0); for (const z of [-0.475, 0.475]) mk(new T3.BoxGeometry(0.62, 0.16, 0.03), kayuG, g, 0, 0.71, z);
    for (const x of [-0.24, 0.24]) { const p = mk(new T3.CylinderGeometry(0.018, 0.018, 0.85, 8), kayuG, g, x, 0.74, -0.68); p.rotation.x = -(P / 2 - 0.25); }   /* naik ke belakang */
    for (const x of [-0.36, 0.36]) { const r = mk(new T3.TorusGeometry(0.2, 0.025, 8, 20), besi, g, x, 0.22, 0.12); r.rotation.y = P / 2; for (let j = 0; j < 4; j++) { const ji = mk(new T3.CylinderGeometry(0.007, 0.007, 0.38, 5), besi, g, x, 0.22, 0.12); ji.rotation.x = (j * P) / 4; } }
    mk(new T3.CylinderGeometry(0.015, 0.015, 0.8, 6), besi, g, 0, 0.22, 0.12).rotation.z = P / 2;
    for (const x of [-0.25, 0.25]) mk(new T3.CylinderGeometry(0.02, 0.02, 0.6, 6), kayuG, g, x, 0.3, -0.42);
    // dagangan: sawi, kol, tomat, cabai, wortel
    for (let i = 0; i < 6; i++) { const s = mk(new T3.IcosahedronGeometry(0.07, 1), M(i % 2 ? "#6ab83a" : "#8ad04a", 0.8), g, -0.18 + (i % 3) * 0.18, 0.72, -0.3 + Math.floor(i / 3) * 0.14); s.scale.set(1, 0.7, 1.3); }
    for (let i = 0; i < 3; i++) mk(new T3.SphereGeometry(0.08, 14, 10), M("#cfe8a8", 0.7), g, -0.16 + i * 0.16, 0.73, 0.05);
    for (let i = 0; i < 12; i++) mk(new T3.SphereGeometry(0.032, 10, 8), M("#e8302a", 0.35), g, -0.2 + acak(i, 1) * 0.4, 0.69 + (i > 7 ? 0.04 : 0), 0.24 + acak(i, 2) * 0.16);
    for (let i = 0; i < 10; i++) { const c = mk(new T3.ConeGeometry(0.012, 0.09, 6), M(i % 3 ? "#d61e14" : "#3e8a22", 0.35), g, -0.22 + acak(i, 5) * 0.44, 0.7, 0.4 + acak(i, 6) * 0.04); c.rotation.set(P / 2, 0, acak(i, 7) * 6); }
    for (let i = 0; i < 5; i++) { const w = mk(new T3.ConeGeometry(0.02, 0.15, 8), M("#f08a1a", 0.5), g, 0.2, 0.69, -0.05 + i * 0.03); w.rotation.z = P / 2; }
    g.userData.pegang = [new V(0.24, 0.84, -1.05), new V(-0.24, 0.84, -1.05)];
    return g;
  };

  // ======================= SET: DUA KEBUN DIPISAH PAGAR BAMBU =======================
  // SetKampung.kebunKendi(scene, asal, o) — perlu set-kampung3d.js. Sumbu: pagar bambu rendah (0,7 m) di x = 0 sepanjang z.
  //   x > 0 = kebun Mbah Darsih (kendi terkubur berbatu di sela cabai, rumah + bale bambu di belakang kanan)
  //   x < 0 = kebun Ujang (pompa di atas peti + papan sewa, selang di tanah, rumah di belakang kiri). Sumur kampung kanan-belakang, kios harga cabai kiri-belakang.
  //   Kembalian: { grup, titik, cabaiMbah[], cabaiUjang[], kendi[], batu[], baleKendi{kusam,glasir}, pompa, selang, papanHarga, sumur,
  //                setLayu(ujang 0..1, mbah 0..1), setAirSumur(0..1), update(t) }
  //   titik (lokal set → world): pagar, bale, baleDuduk, kendiCabut (kendi Mbah terdekat pagar), lubangBaru (calon lubang hook), pompa, sumur, kios, rumahMbah, rumahUjang
  if (window.SetKampung) SetKampung.kebunKendi = function (scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal || new V()); scene.add(G); G.updateMatrixWorld(true); const W = (x, y, z) => G.localToWorld(new V(x, y, z)), v = (x, y, z) => new V(x, y, z);
    SetKampung.latarJauh(G, { kecuali: 14, rumah: [[-14, -12, 0.3], [12, -14, -0.4], [-18, 4, 1.4], [18, 6, -1.4]] });
    // tanah: rumput jalan + tanah kering luas (kedua kebun) + jalan setapak ke sumur
    const tanah = PR.tanahKering({ w: 9, d: 6 }); tanah.position.set(0, 0.004, 0.2); G.add(tanah);
    const setapak = new T3.Mesh(new T3.PlaneGeometry(1.1, 7), M("#c8a476", 0.95)); setapak.rotation.set(-P / 2, 0, -0.35); setapak.position.set(5.6, 0.002, -2.2); setapak.receiveShadow = true; G.add(setapak);
    // pagar bambu rendah
    const bm = M("#c8a65a", 0.7), bg = M("#9a7a3a", 0.75);
    for (let i = 0; i <= 26; i++) mk(new T3.CylinderGeometry(0.028, 0.03, 0.72, 6), i % 2 ? bm : bg, G, 0, 0.36, -2.8 + i * 0.24);
    for (const y of [0.25, 0.58]) mk(new T3.CylinderGeometry(0.022, 0.022, 6.3, 6), bm, G, 0, y, 0.32).rotation.x = P / 2;
    // cabai: 2 baris × 5 tiap kebun
    const cabaiMbah = [], cabaiUjang = [], kendi = [], batu = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
      const z = -0.9 + r * 1.3, xm = 0.7 + i * 0.62, xu = -(0.7 + i * 0.62);
      const cm = PR.tanamanCabai({ seed: 10 + r * 5 + i, tinggi: 0.5 + acak(i, r) * 0.12 }); cm.position.set(xm, 0, z); cm.rotation.y = acak(i, r + 3) * 6; G.add(cm); cabaiMbah.push(cm);
      const cu = PR.tanamanCabai({ seed: 30 + r * 5 + i, tinggi: 0.5 + acak(i, r + 7) * 0.12 }); cu.position.set(xu, 0, z); cu.rotation.y = acak(i, r + 9) * 6; G.add(cu); cabaiUjang.push(cu);
      if (i < 4) {   // kendi di antara dua tanaman, hanya leher yang muncul, mulut ditutup batu, gundukan gembur
        const kx = xm + 0.31, k = PR.kendi(); k.position.set(kx, -0.26, z); G.add(k); kendi.push(k);
        const gd = PR.gundukan(); gd.position.set(kx, 0, z); gd.userData.set(1); G.add(gd); k.userData.gundukan = gd;
        const b = PR.batu({ seed: i + r * 4 }); b.position.set(kx, 0.08, z); b.rotation.y = acak(i, r) * 6; G.add(b); batu.push(b); k.userData.batu = b;
      }
    }
    // kebun Ujang: pompa di atas peti + papan sewa (menghadap pagar/kamera), selang di tanah
    const peti = PR.peti(); peti.position.set(-3.7, 0, 1.25); peti.rotation.y = 0.2; G.add(peti);
    const pompa = PR.pompaAir(); pompa.position.set(-3.7, peti.userData.atas, 1.25); pompa.rotation.y = 0.2; G.add(pompa);
    const selang = PR.selang([v(-3.55, 0.54, 1.45), v(-3.3, 0.02, 1.6), v(-2.2, 0.012, 1.2), v(-1.4, 0.012, 0.6), v(-1.1, 0.012, -0.2)]); G.add(selang);   // titik LOKAL set (selang anak G)
    // rumah Mbah Darsih (kanan belakang) + bale bambu di depannya: teko, gelas teh, dua kendi (kusam & glasir) untuk adegan memilih
    SetKampung.rumahKampung(G, 3.4, -6.8, 0, ["#e8d8b0", "#d8c8a0"], { atap: "#8a3a2a", kanopi: "#2aa86a", lebar: 4.2, dalam: 3.6 });
    const bale = new T3.Group(); bale.position.set(2.9, 0, -2.6); G.add(bale);
    mk(new T3.BoxGeometry(1.4, 0.06, 0.8), M("#d8b46a", 0.8), bale, 0, 0.45, 0); for (let i = 0; i < 9; i++) mk(new T3.CylinderGeometry(0.035, 0.035, 0.8, 6), M("#c8a65a", 0.7), bale, -0.64 + i * 0.16, 0.49, 0).rotation.x = P / 2;
    for (const x of [-0.65, 0.65]) for (const z of [-0.35, 0.35]) mk(new T3.CylinderGeometry(0.04, 0.04, 0.45, 6), M("#9a7a3a", 0.8), bale, x, 0.225, z);
    const teko = mk(new T3.SphereGeometry(0.07, 14, 10), M("#e8e2d6", 0.4), bale, -0.45, 0.58, 0.1); teko.scale.y = 0.85; mk(new T3.CylinderGeometry(0.03, 0.03, 0.08, 10), M("#f2ece0", 0.3, { transparent: true, opacity: 0.8 }), bale, -0.3, 0.56, 0.18);
    const baleKendi = { kusam: PR.kendi(), glasir: PR.kendi({ glasir: true }) }; baleKendi.kusam.position.set(0.18, 0.52, 0.05); baleKendi.glasir.position.set(0.5, 0.52, 0.05); bale.add(baleKendi.kusam); bale.add(baleKendi.glasir);
    // rumah Ujang (kiri belakang) — warna cerah beda
    SetKampung.rumahKampung(G, -3.8, -7.0, 0, ["#9ad0ff", "#8ac0f0"], { atap: "#3a6a9a", kanopi: "#d8503a", lebar: 4.2, dalam: 3.6 });
    // sumur kampung kanan-belakang (di ujung setapak) + air tiruan berkedalaman (cakram bertekstur)
    const sumur = PR.sumur(); sumur.position.set(6.6, 0, -4.4); G.add(sumur);
    const rD = (sumur.userData.rDalam || 0.38) * 0.98, cKedalaman = document.createElement("canvas"); cKedalaman.width = cKedalaman.height = 256; const txK = new T3.CanvasTexture(cKedalaman); txK.encoding = T3.sRGBEncoding;
    const dasar = new T3.Mesh(new T3.CircleGeometry(rD, 32), new T3.MeshBasicMaterial({ map: txK })); dasar.rotation.x = -P / 2; dasar.position.set(0, (sumur.userData.mulutY || 0.62) - 0.05, 0); sumur.add(dasar);
    const setAirSumur = (f) => { const x = cKedalaman.getContext("2d"), c = 128; for (let i = 0; i < 12; i++) { const r = c * (1 - i / 12); x.fillStyle = `rgb(${70 - i * 5},${62 - i * 4},${55 - i * 4})`; x.beginPath(); x.arc(c, c, r, 0, P * 2); x.fill(); }   // dinding batu menyempit = kesan dalam
      const ra = c * (0.12 + 0.75 * f); const gr = x.createRadialGradient(c - ra * 0.3, c - ra * 0.3, 2, c, c, ra); gr.addColorStop(0, f > 0.3 ? "#9ad4f0" : "#5a6a62"); gr.addColorStop(1, f > 0.3 ? "#2a6a9a" : "#2a2a24"); x.fillStyle = gr; x.beginPath(); x.arc(c, c, ra, 0, P * 2); x.fill();
      if (f < 0.3) { x.fillStyle = "rgba(120,100,70,.8)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(c + (acak(i, 1) - 0.5) * ra * 1.4, c + (acak(i, 2) - 0.5) * ra * 1.4, 3 + acak(i, 3) * 4, 0, P * 2); x.fill(); } }   // batu dasar tampak = surut
      txK.needsUpdate = true; };
    setAirSumur(1);
    // kios kecil + papan harga cabai (kiri belakang, dekat jalan)
    const kios = new T3.Group(); kios.position.set(-7.6, 0, -0.6); kios.rotation.y = 1.2; G.add(kios);
    mk(new T3.BoxGeometry(1.4, 0.9, 0.7), M("#a8743e", 0.85), kios, 0, 0.45, 0); mk(new T3.BoxGeometry(1.6, 0.05, 0.9), M("#d8503a", 0.6), kios, 0, 1.75, 0.05);
    for (const x of [-0.72, 0.72]) mk(new T3.CylinderGeometry(0.03, 0.03, 1.75, 6), M("#7a5230", 0.8), kios, x, 0.875, 0.38);
    for (let i = 0; i < 3; i++) { const kr = mk(new T3.CylinderGeometry(0.16, 0.13, 0.12, 14), M("#c8a65a", 0.8), kios, -0.42 + i * 0.42, 0.96, 0.1); for (let j = 0; j < 8; j++) { const c = mk(new T3.ConeGeometry(0.012, 0.08, 6), M(i === 1 ? "#3e8a22" : "#d61e14", 0.35), kios, -0.42 + i * 0.42 + (acak(j, i) - 0.5) * 0.2, 1.04, 0.1 + (acak(j, i + 4) - 0.5) * 0.15); c.rotation.set(P / 2, acak(j, i + 8) * 6, 0); } }
    const papanHarga = PR.papanHarga(); papanHarga.position.set(0, 1.35, 0.38); kios.add(papanHarga);
    // tanaman pinggir & latar
    SetKampung.kelapa(G, -7.5, -6, 6.5, 0.1); SetKampung.kelapa(G, 7.8, -7.2, 7, -0.12); SetKampung.kelapa(G, 9.5, 1.5, 6, 0.15); SetKampung.pisang(G, -6.2, -4.6); SetKampung.pisang(G, 5.4, -6.8);
    for (const [x, z] of [[-5.2, 2.6], [5.2, 2.8], [-6.8, 0.8], [7.4, -0.8], [1.6, -4.2], [-1.6, -4.4]]) SetKampung.semak(G, x, z, 0.8);
    const aw = [SetKampung.awan(G, -20, 24, -60, 1.6), SetKampung.awan(G, 14, 28, -70, 2)];
    const setLayu = (u, m) => { cabaiUjang.forEach((c) => c.userData.set(u)); cabaiMbah.forEach((c) => c.userData.set(m || 0)); };
    G.updateMatrixWorld(true);
    const titik = { pagar: W(0, 0, 0.3), bale: W(2.9, 0.5, -2.6), baleDuduk: W(2.9, 0.48, -2.2), kendiCabut: kendi[0].getWorldPosition(new V()).setY(0), lubangBaru: W(1.0 + 0.31 + 0.62 * 4, 0, -0.9),
      pompa: pompa.getWorldPosition(new V()), sumur: sumur.getWorldPosition(new V()), kios: kios.getWorldPosition(new V()), rumahMbah: W(3.4, 0, -4.8), rumahUjang: W(-3.8, 0, -5.0) };
    return { grup: G, titik, cabaiMbah, cabaiUjang, kendi, batu, baleKendi, pompa, selang, papanHarga, sumur, setLayu, setAirSumur,
      update(t) { pompa.userData.getar(t, o.pompaNyala ? 1 : 0); aw.forEach((a, i) => (a.position.x = [-20, 14][i] + t * 0.4)); } };
  };
})();
