/* LAB GERAK "MENU UMPAN" — 13 kartu × 4 dtk, studio netral. Tokoh menghadap +Z bila arah 0 (lokal +x = kiri tokoh).
   Gerobak & papan memakai Properti.gerobakEs (ukuran sama dengan set). Mulut hanya bergerak saat bicara.
   node cuplik.js "Menu Umpan/Lab_Gerak.html" LabMenu <detik...> */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, GL = GerakLucu, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const NAMA = ["G1 Laras menyerahkan es jumbo ke anak", "G2 Bapak menggoyang kaleng uang, cemas", "G3 Bapak menunjuk kalender, bicara; Laras cemas", "G4 Laras menulis baris tengah dengan kapur",
    "G5 Laras menaruh 1 gelas sedang (pajangan)", "G6 Ucok ngakak terbungkuk lalu menunjuk: \"Beda gopek…\"", "G7 Bapak kipas-kipas kepanasan, menunjuk matahari", "G8 Bapak menghapus baris tengah dengan lap",
    "G9 Ucok: angkat gelas besar · tambah es · putar radio", "G10 Ucok melongo, mata pusing", "G11 Bapak merobek lembar kalender, senyum", "G12 Anak menunjuk gelas pajangan; Laras geser ke belakang: \"Habis\"",
    "G13 Ucok jalan membawa papan, berhenti, nyengir malu"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o);
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.8 : r }, ex || {}));

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const laras = tk("laras"), bapak = tk("pak_es"), ucok = tk("bang_ucok"), anak = tk("anak_sd1"), SEMUA = [laras, bapak, ucok, anak];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3 }),
    senyumTipis: Object.assign({}, E0, { senyum: 0.3, kelopak: 0.35, miring: 0.3 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    cemas: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, kelopak: 0.15, senyum: -0.25 }),
    serius: Object.assign({}, E0, { alis: 0.2, kelopak: 0.3, senyum: -0.15 }),
    capek: Object.assign({}, E0, { alis: -0.25, kelopak: 0.42, senyum: -0.2, buka: 0.22, pipi: 0.7 }),
    melongo: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.0, senyum: -0.1, buka: 0.45 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 }),
    malu: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, senyum: 0.6, lebar: 0.9, buka: 0.04, gigi: 1, kelopak: 0.25, pipi: 1 }),
    ngakak: Object.assign({}, E.senang, { senyum: 1, buka: 0.55, kelopak: 0.8 }),
    pamer: Object.assign({}, E.licik || E0, { senyum: 0.7, kelopak: 0.3, alis: 0.1 }),
    kaget: Object.assign({}, E.kaget, { buka: 0.3 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const GA = add(PR.gerobakEs({ warna: "#f0b42a", teks: "ES TEH", payung: ["#e8402a", "#fff6e0"] }));
  const GU = add(PR.gerobakEs({ warna: "#2a8ad8", teks: "ES TEH UCOK", warnaTeks: "#1a4a8a", payung: ["#2a8ad8", "#ffd84a"], menuOpsi: { baris: [["KECIL", "3.000"], ["JUMBO", "6.000"]] } }));
  const radio = PR.radioKecil(); radio.position.set(-0.35, 0.785, 0.12); radio.rotation.y = 0.2; GU.add(radio);
  const menu = GA.userData.menu, MU = menu.userData, kaleng = GA.userData.kaleng, gel = GA.userData.gelas;
  const jumbo = add(PR.gelasEs("jumbo")), sedang = add(PR.gelasEs("sedang")), jumboU = add(PR.gelasEs("jumbo", { sedotan: "#2a8ad8" }));
  const kapur = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 0.06, 8), M("#f4f1e4", 0.9)));
  const lap = add(new T3.Mesh(new T3.BoxGeometry(0.12, 0.025, 0.08), M("#e8d84a", 0.95)));
  const kalender = add(PR.kalender({ lebar: 0.3, bulan: "DESEMBER" })), lembar = add(new T3.Mesh(new T3.PlaneGeometry(0.3, 0.24), M("#fffdf6", 0.8, { side: T3.DoubleSide })));
  const tiangK = add(new T3.Mesh(new T3.CylinderGeometry(0.02, 0.02, 1.7, 8), M("#d8d8dc", 0.3, { metalness: 0.6 })));
  const esBatu = add(new T3.Mesh(new T3.BoxGeometry(0.035, 0.03, 0.035), M("#f4fbff", 0.1, { transparent: true, opacity: 0.8 })));
  const koin = add(new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.003, 14), M("#d8b040", 0.3, { metalness: 0.8 })));
  const tetes = []; for (let i = 0; i < 3; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.016, 10, 8), new T3.MeshStandardMaterial({ color: 0x9ad8ff, roughness: 0.05, transparent: true, opacity: 0.85 })); m.scale.y = 1.5; add(m); tetes.push(m); }
  const papanU = add(PR.papanMenu({ baris: [["KECIL", "3.000"], ["JUMBO", "6.000"]] }));
  const not = []; for (let i = 0; i < 3; i++) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#1a1a1a"; x.font = "900 110px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(i % 2 ? "♫" : "♪", 64, 64); const tx = new T3.CanvasTexture(c);
    const m = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true })); m.scale.setScalar(0.09); add(m); not.push(m); }
  const BENDA = [...tetes, GA, GU, jumbo, sedang, jumboU, kapur, lap, kalender, lembar, tiangK, esBatu, koin, papanU, ...not];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutubBawah(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  let NEMPEL = [];
  const KAL0 = kaleng.position.clone(); const ZG = 0.55, PJ = ZG - 0.47, PB = ZG + 0.57;   // gerobak di z 0,55; penjual berdiri di z −0,16 (sama dengan set)
  const atasMeja = (g, x, z) => g.localToWorld(v3(x, 0.785, z));

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D; NEMPEL = [];
    BENDA.forEach((o) => (o.visible = false)); MU.set({}); kaleng.userData.isi(0.25); kaleng.position.copy(KAL0); kaleng.rotation.set(0, 0, 0); Object.values(gel).forEach((g) => (g.visible = true)); lembar.rotation.set(0, 0, 0); lembar.scale.set(1, 1, 1);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.st.simbolMata = null; k.st.simbolMulut = null; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); GL.gepeng(k, 1); });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    if (i === 0) {   // G1 · Laras mengambil gelas jumbo dari rak, menyodorkan melewati meja; anak meraih & membawa pergi
      taruh(GA, 0, 0, ZG); diam(laras, 0.05, PJ, 0); diam(anak, -0.05, PB, P);
      const ambil = seg(u, 0.3, 0.8), sodor = seg(u, 0.8, 1.5), lepas = seg(u, 2.0, 2.3), A = atasMeja(GA, 0.17, -0.06), B = v3(0.02, 0.93, ZG + 0.06), C = v3(-0.02, 0.86, ZG + 0.3);
      gel.jumbo.visible = u < 0.8; jumbo.visible = u >= 0.8; const pj = u < 2.0 ? A.clone().lerp(B, sodor) : B.clone().lerp(C, seg(u, 2.0, 2.6)); jumbo.position.copy(pj).add(v3(0, u < 0.8 ? 0 : 0.0, 0)); jumbo.updateMatrixWorld(true);
      const tg = jumbo.localToWorld(v3(0, 0.08, 0));
      genggam(laras, "R", u < 0.8 ? atasMeja(GA, 0.17, -0.06).add(v3(0, 0.08, 0)) : tg, v3(0, 1, 0), AK(laras, 0, 0, 1), kutubBawah(laras, "R"), seg(u, 0.1, 0.4) * (1 - lepas));
      genggam(anak, "L", tg, v3(0, 1, 0), AK(anak, 0, 0, 1), kutubBawah(anak, "L"), seg(u, 1.3, 1.7));
      laras.lihat(u < 0.8 ? A : RL(anak, 0, 1.0, 0)); anak.lihat(u < 2.2 ? tg : RL(laras, 0, 1.2, 0)); ekspresi(laras, "senyum"); ekspresi(anak, "senang");
      kamera(1.25, 1.6, 2.05, 0.0, 0.92, 0.45, 30);
    }
    else if (i === 1) {   // G2 · Bapak mengangkat kaleng ke depan muka dengan dua tangan, menggoyang, melongok isinya, cemas
      taruh(GA, 0, 0, ZG); diam(bapak, 0.0, PJ, 0); bapak.root.updateMatrixWorld(true); kaleng.userData.isi(0.12);
      const angkat = seg(u, 0.3, 0.9), goyang = u > 1.0 && u < 2.6 ? Math.sin(u * 22) * 0.04 * seg(u, 1.0, 1.2) * (1 - seg(u, 2.4, 2.6)) : 0;
      const pk = atasMeja(GA, 0.47, 0.02).lerp(RL(bapak, 0, 1.18, 0.34), angkat).add(v3(goyang, 0, 0)); kaleng.position.copy(GA.worldToLocal(pk.clone())); kaleng.rotation.set(0.5 * seg(u, 2.6, 3.0), 0, goyang * 3); kaleng.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(bapak, s, kaleng.localToWorld(v3(sx * 0.09, 0.07, 0)), v3(0, 1, 0).applyQuaternion(kaleng.getWorldQuaternion(new T3.Quaternion())), AK(bapak, -sx, 0, 0), kutubBawah(bapak, s), seg(u, 0.1, 0.35));
      bapak.lihat(u < 2.6 ? kaleng.localToWorld(v3(0, 0.1, 0)) : kaleng.localToWorld(v3(0, 0.05, 0))); ekspresi(bapak, "kalem", "cemas", (u - 1.0) / 0.6); if (u > 2.8) bapak.st.simbolMulut = "gelombang";
      kamera(0.45, 1.3, 2.0, 0.0, 1.12, 0.0, 30);
    }
    else if (i === 2) {   // G3 · Bapak menoleh & menunjuk kalender di tiang, bicara; Laras di sebelah menoleh ke Bapak, cemas
      taruh(GA, 0, 0, ZG); taruh(tiangK, -0.7, 0.85, PJ - 0.05); taruh(kalender, -0.7, 1.28, PJ + 0.0, 0.35);
      const kp = kalender.localToWorld(v3(0, 0.15, 0.02)); bapak.root.visible = true; GL.tunjuk(bapak, t, Math.max(0, u - 0.5), { asal: [-0.2, PJ + 0.05], arah: -0.45, ke: kp, s: "R" }); bapak.tangan("R", "santai", "tunjuk", 1);
      bapak.lihat(u < 2.2 ? kp : RL(laras, 0, 1.15, 0)); bicara(bapak, u, 1.0, 3.2); ekspresi(bapak, "serius");
      diam(laras, 0.45, PJ + 0.05, -0.5); laras.lihat(u < 1.6 ? RL(bapak, 0, 1.4, 0) : kp); ekspresi(laras, "kalem", "cemas", (u - 1.0) / 0.6); if (u > 1.8) laras.st.simbolMulut = "gelombang";
      kamera(0.55, 1.3, 2.4, -0.15, 1.08, PJ, 30);
    }
    else if (i === 3) {   // G4 · malam: Laras jongkok di depan papan menu, menulis baris tengah kiri→kanan dengan kapur
      taruh(GA, 0, 0, ZG); menu.updateMatrixWorld(true); const tulis = seg(u, 0.7, 3.3); MU.set({ tulis: { 1: tulis } });
      const kiri = menu.localToWorld(v3(-0.24, MU.titikBaris(1).y, 0.03)), kanan = menu.localToWorld(v3(0.24, MU.titikBaris(1).y, 0.03)), ujung = kiri.clone().lerp(kanan, tulis).add(v3(0, 0.012 * Math.sin(u * 30) * (tulis > 0 && tulis < 1 ? 1 : 0), 0));
      const mp = menu.getWorldPosition(v3()), arahM = menu.getWorldQuaternion(new T3.Quaternion()), nM = v3(0, 0, 1).applyQuaternion(arahM), sM = v3(1, 0, 0).applyQuaternion(arahM), pos = mp.clone().addScaledVector(nM, 0.48).addScaledVector(sM, 0.42), ar = Math.atan2(-nM.x, -nM.z) + 0.45;
      GX.jongkokRaih(laras, t, { asal: [pos.x, pos.z], arah: ar, turun: 0.18 * seg(u, 0.0, 0.5), target: ujung, raih: seg(u, 0.3, 0.7), s: "R", bentuk: "genggam", lihat: ujung }); laras.root.visible = true;
      kapur.visible = true; NEMPEL.push([laras, "R", kapur, { geser: [0, -0.07, 0.02], putar: [P / 2, 0, 0] }]); ekspresi(laras, "fokus");
      { const c = mp.clone().addScaledVector(nM, 0.8).addScaledVector(sM, 1.75), l = mp.clone().addScaledVector(sM, 0.25).addScaledVector(nM, 0.2); kamera(c.x, 0.8, c.z, l.x, 0.55, l.z, 30); }
    }
    else if (i === 4) {   // G5 · Laras mengambil 1 gelas sedang, menaruhnya di ujung depan meja (pajangan), merapikan, senyum tipis
      taruh(GA, 0, 0, ZG); diam(laras, 0.0, PJ, 0); gel.sedang.visible = false;
      const A = v3(-0.35, 0.6, PJ + 0.25), B = atasMeja(GA, -0.12, 0.17), k = seg(u, 0.4, 1.7), p = A.clone().lerp(B, k); p.y += 0.12 * Math.sin(k * P); sedang.position.copy(p); sedang.visible = true; sedang.updateMatrixWorld(true);
      genggam(laras, "R", sedang.localToWorld(v3(0, 0.07, 0)), v3(0, 1, 0), AK(laras, 0, 0, 1), kutubBawah(laras, "R"), seg(u, 0.1, 0.4) * (1 - seg(u, 2.1, 2.5)));
      laras.lihat(u < 2.4 ? sedang.position.clone().add(v3(0, 0.07, 0)) : v3(0.4, 1.2, 2.5)); ekspresi(laras, u < 2.4 ? "fokus" : campur("fokus", "senyumTipis", (u - 2.4) / 0.4));
      kamera(0.7, 1.15, 2.0, -0.05, 0.92, 0.3, 30);
    }
    else if (i === 5) {   // G6 · Ucok terbahak terbungkuk (0–2,3), lalu menegak & menunjuk ke kamera (seberang): "Beda gopek, siapa yang mau?"
      ucok.root.visible = true;
      if (u < 2.3) { GL.terbungkuk(ucok, t, u, { asal: [0, 0], arah: 0 }); ucok.st.simbolMata = u > 0.4 ? "tawa" : null; ekspresi(ucok, "ngakak"); }
      else { GL.tunjuk(ucok, t, u - 2.3, { asal: [0, 0], arah: 0, s: "R" }); ucok.tangan("R", "santai", "tunjuk", 1); ucok.lihat(v3(0, 1.4, 2.5)); bicara(ucok, u, 2.5, 3.9); ekspresi(ucok, "pamer"); }
      kamera(0.25, 1.25, 2.6, 0, 1.15, 0, 30);
    }
    else if (i === 6) {   // G7 · Bapak mengelap keringat di dahi dengan punggung tangan, menyipit ke langit, bicara "kebetulan lagi panas"
      bapak.root.visible = true; GX.gestur(bapak, t, "pelipis", seg(u, 0.3, 0.8) * (1 - seg(u, 2.6, 3.0)), { asal: [0, 0], arah: 0, u, s: "R" });
      bapak.J.kepala.rotation.x -= 0.22 * seg(u, 1.0, 1.6); bapak.lihat(u < 1.0 ? v3(0, 1.4, 2.5) : RL(bapak, 0.4, 3.2, 1.2)); bicara(bapak, u, 1.8, 3.4); ekspresi(bapak, "capek"); if (u > 1.2) bapak.st.simbolMata = "garis";
      const kp = RL(bapak, 0, 1.62, 0.05); tetes.forEach((m, j) => { const f = (u * 0.8 + j * 0.33) % 1; m.visible = true; m.position.copy(kp).add(v3((j - 1) * 0.12, 0.05 - f * 0.25, 0.14)); m.material.opacity = 0.85 * (1 - f); });
      kamera(0.3, 1.25, 2.4, 0, 1.25, 0, 30);
    }
    else if (i === 7) {   // G8 · Bapak jongkok di depan papan, lap menghapus baris tengah bolak-balik
      taruh(GA, 0, 0, ZG); menu.updateMatrixWorld(true); const hapus = seg(u, 0.7, 3.2); MU.set({ hapus: { 1: hapus } });
      const kiri = menu.localToWorld(v3(-0.25, MU.titikBaris(1).y, 0.04)), kanan = menu.localToWorld(v3(0.25, MU.titikBaris(1).y, 0.04)), ujung = kiri.clone().lerp(kanan, hapus).add(menu.localToWorld(v3(0.06 * Math.sin(u * 16), 0.025 * Math.cos(u * 16), 0)).sub(menu.localToWorld(v3(0, 0, 0))));
      const qM = menu.getWorldQuaternion(new T3.Quaternion()), mp = menu.getWorldPosition(v3()), nM = v3(0, 0, 1).applyQuaternion(qM), sM = v3(1, 0, 0).applyQuaternion(qM), pos = mp.clone().addScaledVector(nM, 0.52).addScaledVector(sM, 0.45), ar = Math.atan2(-nM.x, -nM.z) + 0.45;
      GX.jongkokRaih(bapak, t, { asal: [pos.x, pos.z], arah: ar, turun: 0.25 * seg(u, 0.0, 0.5), target: ujung, raih: seg(u, 0.3, 0.7), s: "R", bentuk: "genggam", lihat: ujung }); bapak.root.visible = true;
      lap.visible = true; NEMPEL.push([bapak, "R", lap, { geser: [0, -0.06, 0.04], putar: [0, 0, 0] }]); ekspresi(bapak, "serius");
      { const c = mp.clone().addScaledVector(nM, 0.85).addScaledVector(sM, 1.8), l = mp.clone().addScaledVector(sM, 0.25).addScaledVector(nM, 0.2); kamera(c.x, 0.85, c.z, l.x, 0.6, l.z, 30); }
    }
    else if (i === 8) {   // G9 · Ucok di balik gerobaknya: (a) mengangkat gelas jumbo tinggi-tinggi, (b) menjatuhkan es batu ke gelas, (c) menekan radio → not musik
      taruh(GU, 0, 0, ZG); diam(ucok, 0.0, PJ, 0); ucok.root.updateMatrixWorld(true); GU.userData.gelas.jumbo.visible = false;
      const naik = seg(u, 0.2, 0.6) * (1 - seg(u, 1.1, 1.4)), pg = atasMeja(GU, 0.17, -0.06).lerp(RL(ucok, -0.18, 1.62, 0.32), naik); jumboU.position.copy(pg); jumboU.visible = true; jumboU.updateMatrixWorld(true);
      genggam(ucok, "R", jumboU.localToWorld(v3(0, 0.08, 0)), v3(0, 1, 0), AK(ucok, 0, 0, 1), kutubBawah(ucok, "R"), seg(u, 0.05, 0.25) * (1 - seg(u, 1.3, 1.5)));
      if (u > 1.4 && u < 2.6) { const jt = seg(u, 1.9, 2.2), atas = jumboU.localToWorld(v3(0, 0.2, 0)), tg = RL(ucok, 0.12, 1.15, 0.38); esBatu.visible = true; esBatu.position.copy(u < 1.9 ? tg : tg.clone().lerp(atas, jt)); esBatu.rotation.set(u * 5, u * 3, 0);
        telapak(ucok, "L", u < 1.9 ? tg.clone().add(v3(0, 0.03, 0)) : tg.clone().add(v3(0, 0.05, 0)), AK(ucok, 0, 0, 1), AK(ucok, 0, -1, 0), u < 1.9 ? "genggam" : "buka", kutub(ucok, "L"), seg(u, 1.4, 1.6) * (1 - seg(u, 2.3, 2.6))); }
      const tekan = seg(u, 2.8, 3.0), rp = radio.localToWorld(v3(0, 0.15, 0.03)); if (u > 2.6) telapak(ucok, "L", rp.clone().add(v3(0, 0.03 * (1 - tekan), 0)), AK(ucok, 0, -0.6, 1), AK(ucok, 0, -1, 0.3), "tunjuk", kutub(ucok, "L"), seg(u, 2.6, 2.8), 0.1);
      if (u > 3.0) not.forEach((n, j) => { const f = ((u - 3.0) * 0.9 + j * 0.33) % 1; n.visible = true; n.position.copy(radio.localToWorld(v3((j - 1) * 0.08, 0.15 + f * 0.35, 0.05))); n.material.opacity = 1 - f; });
      ucok.lihat(u < 1.4 ? jumboU.position.clone().add(v3(0, 0.1, 0)) : u < 2.6 ? jumboU.position : radio.getWorldPosition(v3())); ekspresi(ucok, u < 1.4 ? "pamer" : "serius");
      kamera(0.55, 1.35, 2.2, 0.0, 1.1, 0.1, 30);
    }
    else if (i === 9) {   // G10 · Ucok menatap seberang, rahang jatuh (melongo), mata spiral
      ucok.root.visible = true; GX.gestur(ucok, t, "melongo", seg(u, 0.4, 0.9), { asal: [0, 0], arah: 0, u }); ucok.lihat(v3(0.6, 1.2, 3)); ekspresi(ucok, "kalem", "melongo", (u - 0.4) / 0.4); if (u > 1.6) ucok.st.simbolMata = "pusing";
      kamera(0.2, 1.4, 2.2, 0, 1.35, 0, 32);
    }
    else if (i === 10) {   // G11 · Bapak meraih lembar kalender, merobeknya ke bawah, lembar jatuh berayun; Bapak senyum lega
      taruh(tiangK, -0.15, 0.85, -0.25); taruh(kalender, -0.15, 1.28, -0.21, 0); diam(bapak, 0.25, 0.25, -0.45);
      const robek = seg(u, 1.2, 1.6), jatuh = Math.max(0, u - 1.6), atas = kalender.localToWorld(v3(0, 0.25, 0.015));
      lembar.visible = true; if (u < 1.6) { lembar.position.copy(kalender.localToWorld(v3(0, 0.13 - 0.04 * robek, 0.013))); lembar.rotation.set(-0.5 * robek, 0, 0); }
      else { lembar.position.copy(atas).add(v3(0.1 * Math.sin(jatuh * 5), -0.1 - jatuh * 0.55, 0.12 + jatuh * 0.1)); lembar.rotation.set(-1.2 + 0.4 * Math.sin(jatuh * 6), 0.6 * jatuh, 0.3 * Math.sin(jatuh * 4)); }
      lembar.updateMatrixWorld(true); const tp = lembar.localToWorld(v3(0.08, 0.1, 0.01));
      if (u < 1.75) genggam(bapak, "R", tp, AK(bapak, 1, 0, 0), AK(bapak, 0, 0, 1), kutub(bapak, "R"), seg(u, 0.5, 1.0));
      bapak.lihat(u < 2.0 ? kalender.position : v3(0.3, 1.3, 2.5)); ekspresi(bapak, u < 2.0 ? "fokus" : campur("fokus", "senyum", (u - 2.0) / 0.5)); if (u > 2.6) bapak.st.simbolMata = "lengkung";
      kamera(0.55, 1.35, 2.3, 0.0, 1.15, -0.05, 30);
    }
    else if (i === 11) {   // G12 · anak menunjuk gelas pajangan & bicara; Laras menggeser gelas ke belakang, senyum tipis, "Habis"
      taruh(GA, 0, 0, ZG); diam(laras, 0.0, PJ, 0); gel.sedang.visible = false; const geser = seg(u, 1.6, 2.3), ps = atasMeja(GA, -0.12, 0.17).lerp(atasMeja(GA, -0.22, -0.12), geser); sedang.visible = true; sedang.position.copy(ps); sedang.updateMatrixWorld(true);
      anak.root.visible = true; GL.tunjuk(anak, t, Math.max(0, u - 0.2), { asal: [-0.05, PB], arah: P, ke: sedang.position, s: "R" }); anak.tangan("R", "santai", "tunjuk", 1); bicara(anak, u, 0.4, 1.3); anak.lihat(u < 2.4 ? sedang.position : RL(laras, 0, 1.2, 0)); ekspresi(anak, "senang");
      if (u > 1.4 && u < 2.6) telapak(laras, "R", sedang.localToWorld(v3(0, 0.07, 0.05)), AK(laras, 0, 0, -1), AK(laras, 0, 1, 0), "buka", kutubBawah(laras, "R"), seg(u, 1.4, 1.6) * (1 - seg(u, 2.3, 2.6)), 0.06);
      laras.lihat(u < 2.5 ? sedang.position : RL(anak, 0, 1.0, 0)); bicara(laras, u, 2.7, 3.2); ekspresi(laras, u < 2.5 ? "kalem" : "senyumTipis");
      kamera(0.85, 1.2, 2.25, 0.0, 0.98, 0.3, 30);
    }
    else {   // G13 · Ucok berjalan ke kamera membawa papan di depan dada, berhenti, nyengir malu, bicara
      ucok.root.visible = true; const S0 = Gerak.jalanBerhenti(ucok, u, { tBerhenti: 2.0, gaya: "santai", asal: [0.0, -1.3], arah: 0 }); ucok.root.updateMatrixWorld(true);
      const pp = RL(ucok, 0, 0.32, 0.36); papanU.visible = true; papanU.position.copy(pp); papanU.quaternion.copy(ucok.root.quaternion); papanU.rotateX(-0.12); papanU.scale.setScalar(0.85); papanU.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(ucok, s, papanU.localToWorld(v3(sx * 0.3, 0.7, 0.0)), AK(ucok, 0, 1, 0), AK(ucok, 0, 0, 1), kutubBawah(ucok, s), 1);
      ucok.lihat(v3(0, 1.4, 2.5)); bicara(ucok, u, 2.5, 3.8); ekspresi(ucok, u < 2.2 ? "kalem" : "malu");
      const r = ucok.root.position; kamera(r.x + 0.3, 1.3, r.z + 2.4, r.x, 1.1, r.z, 30);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    NEMPEL.forEach(([k, s, o, op]) => GX.pegang(k, s, o, op));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.6, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.04, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabMenu = { update, render: update, DUR }; update(0.5);
})();
