/* LAB GERAK "BAN KEMPES" — 15 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z kecuali disebut lain (lokal +x = kiri tokoh).
   Tokoh: si sopir ban kempes ("dia", kalem, nyaris tak bicara), Pak Darmin (sopir senior, bangga → kecut), tukang tambal ban (peledek), sopir figuran.
   Truk: lokal +z = depan, sisi sopir = −x. Ekspresi berubah BERTAHAP (campur), mulut hanya bergerak saat bicara. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const NAMA = ["1 Dia jongkok, tekan pentil: psss, ban kempes", "2 Dia jongkok, menoleh ke atas, senyum, lanjut", "3 Dia jongkok, acung jempol tanpa menoleh", "4 Dia turun dari kabin",
    "5 Dia ambil tali tambang dari bak", "6 Dia: \"Sesuai aturan, Pak.\" lalu pasang tali ke kait", "7 Dia menepuk ban, senyum", "8 Pak Darmin mengelus ban keras, dada membusung",
    "9 Pak Darmin menunjuk ban kempes, bicara meremehkan", "10 Pak Darmin terganggu: tangan di pinggang, mendelik", "11 Pak Darmin melongok dari jendela, truk amblas, panik", "12 Pak Darmin: \"Berapa, Bang?\" kikuk garuk kepala",
    "13 Tukang tambal lewat, nahan ketawa, menoleh, bicara", "14 Tukang tambal mengisi angin pakai selang", "15 Sopir figuran melongok dari jendela truk amblas"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o);

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const dia = tk("sopir_kempes"), darmin = tk("pak_darmin"), tambal = tk("tukang_tambal"), fig = tk("warga_peci"), SEMUA = [dia, darmin, tambal, fig];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    nyinyir: Object.assign({}, E.licik, { senyum: 0.35, buka: 0.05, kelopak: 0.42, miring: 0.8 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    ketus: Object.assign({}, E.marah, { alis: 0.3, senyum: -0.2, kelopak: 0.35 }),
    kecut: Object.assign({}, E.sedih, { alis: -0.2, kelopak: 0.42, senyum: -0.3 }),
    kikuk: Object.assign({}, E.senang, { alis: -0.32, alisT: 0.008, kelopak: 0.4, senyum: 0.35, buka: 0.04 }),
    tahanTawa: Object.assign({}, E.senang, { kelopak: 0.6, senyum: 0.8, buka: 0.0, pipi: 0.9 }),
    panik: Object.assign({}, E.kaget, { alis: -0.25, buka: 0.6 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const trukA = add(PR.trukPasir({ warna: "#4bb05a", warnaGelap: "#2e7a3a", bak: "#2a6ab8", tulisan: "SABAR ITU MAHAL", stiker: true }));
  const trukB = add(PR.trukPasir({ warna: "#d8342a", warnaGelap: "#9a1e18", bak: "#f2c230", velg: "#d8dce0", tulisan: "RAJA JALANAN" }));
  const trukC = add(PR.trukPasir({ warna: "#f08a24", warnaGelap: "#b8601a", bak: "#3a9a5a", tulisan: "PULANG MALU" }));
  const gulung = add(PR.gulungTali()), tali = add(PR.taliTarik()), kompresor = add(PR.kompresorBengkel());
  const selang = add(new T3.Mesh(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }))); selang.castShadow = true;
  const nosel = add(new T3.Mesh(new T3.CylinderGeometry(0.012, 0.016, 0.09, 10), new T3.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.3, metalness: 0.7 }))); nosel.castShadow = true;
  const TRUK = [trukA, trukB, trukC], BENDA = [...TRUK, gulung, tali, kompresor, selang, nosel];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const kameraV = (p, l, mm) => (cam = [p.x, p.y, p.z, l.x, l.y, l.z, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const OF = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);   // geser lokal TANPA dinormalkan (meter)
  const TL = (tr, x, y, z) => { tr.updateMatrixWorld(true); return tr.localToWorld(v3(x, y, z)); };
  const BL = (tr, x, y, z) => { tr.updateMatrixWorld(true); return tr.userData.badan.localToWorld(v3(x, y, z)); };
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const angguk = (k, u, a, b, n) => { if (u > a && u < b) k.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin(((u - a) / (b - a)) * P * 2 * (n || 1))); };
  const mulut = (k) => { k.J.kepala.updateWorldMatrix(true, false); const R = k.U.kepalaR; return k.J.kepala.localToWorld(v3(0, 0.3 * R, 1.12 * R)); };
  // truk di lantai studio: posisi (x, z), yaw → lokal +z menghadap (sin yaw, cos yaw)
  const pasangTruk = (tr, x, z, yaw, f) => { tr.visible = true; tr.position.set(x, 0, z); tr.rotation.set(0, yaw, 0); const u = tr.userData; u.setAmblas(0); u.setKempes(0); u.setPutar(0); u.setPintu(0); u.setJendela(false); u.setTali(true); u.setPompa(false); u.muncrat(0); u.psss(1, 0); u.setMuatan(0); if (f) f(u); tr.updateMatrixWorld(true); u.update(tSekarang); return tr; };
  // tempel tokoh yang dipose di asal (arah 0) ke badan truk: kursi ikut miring saat amblas
  const tempel = (k, tr, lok, yawLok) => { k.root.updateMatrix(); const M = new T3.Matrix4().compose(lok, new T3.Quaternion().setFromAxisAngle(v3(0, 1, 0), yawLok || 0), v3(1, 1, 1)); tr.userData.badan.updateWorldMatrix(true, false);
    const W = tr.userData.badan.matrixWorld.clone().multiply(M).multiply(k.root.matrix); W.decompose(k.root.position, k.root.quaternion, k.root.scale); k.root.updateMatrixWorld(true); };
  const dudukKabin = (k, tr, u, o) => { o = o || {}; Gerak.duduk(k, u, Object.assign({ kursi: [0, 0], arah: 0, dudukY: tr.userData.titik.dudukY, tDuduk: -5 }, o)); const ks = tr.userData.titik.kursiSopir; tempel(k, tr, v3(ks.x, ks.y, ks.z)); };
  // putar roda agar pentil roda i di posisi sudut a (0 = atas, P/2 = depan)
  const pentilDi = (tr, a) => tr.userData.setPutar(a);
  let tSekarang = 0;

  function pose(t) {
    tSekarang = t; const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false));
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); k.st.tembus = false; });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    // Truk A (milik dia) untuk kartu 1–3, 7: menghadap +x dunia (yaw P/2) → sisi sopir (lokal −x) menghadap +z dunia (kamera). Roda depan-kanan (i=1) di dekat asal.
    const trukSisi = (tr, kemp) => { pasangTruk(tr, -2.3, -0.9, P / 2, (u2) => { u2.setKempes([0, kemp, 0, 0, 0, 0]); }); pentilDi(tr, P / 2); tr.updateMatrixWorld(true); tr.userData.update(t); return tr; };

    if (i <= 2) {   // jongkok di luar roda depan-kanan (menghadap −z), tangan kanan menekan pentil
      const kemp = i === 0 ? seg(u, 1.1, 2.8) * 0.9 : 0.9; trukSisi(trukA, kemp); const pt = trukA.userData.titik.pentil(1), w = trukA.userData.titik.roda(1);
      const asal = [w.x + 0.45, w.z + 0.52], ARAH = -P / 2 - 0.3, turun = i === 0 ? (u < 3.2 ? seg(u, 0.0, 0.6) : 1 - seg(u, 3.2, 3.9)) : 1;
      dia.root.visible = true;
      if (i === 0) {
        const raih = seg(u, 0.45, 1.0) * (1 - seg(u, 2.9, 3.3)), tekan = u > 1.05 && u < 2.85 ? 1 : 0;
        GX.jongkokRaih(dia, t, { asal, arah: ARAH, turun: 0.95 * turun, target: pt.clone().add(v3(0.03 - 0.012 * tekan, 0.0, 0.02)), raih, s: "R", bentuk: "cubit", lihat: u < 3.0 ? pt : RL(dia, 0, 1.3, 2) });
        trukA.userData.psss(1, tekan * (0.6 + 0.4 * Math.sin(u * 30) ** 2)); trukA.userData.update(t);
        ekspresi(dia, u < 2.9 ? "fokus" : campur("fokus", "senyum", (u - 2.9) / 0.5));
        kamera(w.x - 1.6, 0.85, w.z + 1.5, w.x + 0.2, 0.55, w.z + 0.3, 32);
      } else if (i === 1) {   // menoleh ke atas-kiri (ke Pak Darmin yang berdiri), senyum, kembali ke ban
        const tol = seg(u, 0.5, 1.0) * (1 - seg(u, 2.6, 3.1));
        GX.jongkokRaih(dia, t, { asal, arah: ARAH, turun: 0.95, target: pt.clone().add(v3(0.03, 0, 0.02)), raih: 1 - tol, s: "R", bentuk: "cubit", lihat: tol > 0.5 ? RL(dia, 1.2, 1.7, 0.9) : pt });
        dia.J.dada.rotation.y += 0.3 * tol; ekspresi(dia, "fokus", "senyum", tol * 1.5);
        trukA.userData.psss(1, (1 - tol) * 0.6 * (u > 3.2 ? 1 : 0)); trukA.userData.update(t);
        kamera(w.x - 1.2, 1.25, w.z + 2.0, w.x + 0.3, 0.7, w.z + 0.4, 32);
      } else {   // tetap menekan pentil, tangan kiri mengacung jempol ke samping (tak menoleh)
        const jp = seg(u, 0.9, 1.3) * (1 - seg(u, 3.0, 3.4));
        GX.jongkokRaih(dia, t, { asal, arah: ARAH, turun: 0.95, target: pt.clone().add(v3(0.03, 0, 0.02)), raih: 1, s: "R", bentuk: "cubit", lihat: pt });
        if (jp > 0.01) { dia.ik("tanganL", RL(dia, 0.42, 0.75 + 0.05 * jp, 0.05).lerp(RL(dia, 0.15, 0.45, 0.1), 1 - jp), kutubLuar(dia, "L")); dia.tangan("L", "santai", "jempol", jp); }
        ekspresi(dia, "fokus"); trukA.userData.psss(1, 0.6); trukA.userData.update(t);
        kamera(w.x - 1.5, 0.9, w.z + 1.7, w.x + 0.25, 0.6, w.z + 0.4, 30);
      }
    }
    else if (i === 3) {   // duduk → pintu terbuka → berdiri → geser ke pintu → loncat turun → mendarat menekuk → berdiri, menoleh ke bak
      const tr = pasangTruk(trukA, 0, 0, P / 2), ti = tr.userData.titik; tr.userData.setPintu(1.2 * seg(u, 0.3, 1.0)); dia.root.visible = true;
      const yawT = P / 2, keluar = yawT - P / 2;   // menghadap lokal −x = menghadap +z dunia
      if (u < 1.6) { dudukKabin(dia, tr, u, { tBerdiri: 1.1 }); dia.lihat(u < 0.6 ? TL(tr, -0.45, 1.8, 4) : TL(tr, -2, 1.3, 1.9)); dia.J.dada.rotation.y -= 0.4 * seg(u, 0.4, 1.0); }
      else if (u < 2.3) {   // geser ke ambang pintu (berdiri di lantai kabin), lalu melompat keluar
        const w = seg(u, 1.6, 1.85), lp = seg(u, 1.85, 2.3), x0 = -0.45, x1 = -0.85, xG = -1.55;
        const xl = lerp(lerp(x0, x1, w), xG, lp), yl = lerp(ti.lantaiKabin, 0, lp) + Math.sin(lp * P) * 0.18 * (lp < 1 ? 1 : 0);
        const p = TL(tr, xl, 0, ti.kursiSopir.z + 0.25); Gerak.diam(dia, t, { asal: [p.x, p.z], arah: lerp(yawT, keluar, w) }); dia.root.position.y += yl; dia.root.updateMatrixWorld(true);
        if (lp > 0.05) { dia.J.perut.rotation.x += 0.25 * Math.sin(lp * P); dia.ik("tanganR", RL(dia, -0.35, 1.0, 0.1), kutubLuar(dia, "R")); }
      } else {   // mendarat: tekuk lutut lalu berdiri, menoleh ke bak belakang
        const p = TL(tr, -1.55, 0, ti.kursiSopir.z + 0.25), v = u - 2.3, tk2 = v < 0.15 ? seg(v, 0, 0.15) : 1 - seg(v, 0.2, 0.7);
        GX.jongkokRaih(dia, t, { asal: [p.x, p.z], arah: keluar + 0.6 * seg(v, 0.6, 1.2), turun: 0.45 * tk2 }); dia.lihat(v > 0.8 ? TL(tr, -1.2, 1.4, 0.6) : null);
      }
      ekspresi(dia, "kalem"); kamera(-1.4, 1.5, 5.6, 1.5, 1.0, 1.4, 32);
    }
    else if (i === 4) {   // jalan ke dinding depan bak (sisi sopir), raih gulungan tali di gantungan, angkat turun, peluk di depan perut
      const tr = pasangTruk(trukA, 0, 0, P / 2), ti = tr.userData.titik, gt = TL(tr, ti.gantungTali.x, ti.gantungTali.y, ti.gantungTali.z);
      const asal0 = [TL(tr, -1.55, 0, 1.95).x, TL(tr, -1.55, 0, 1.95).z], tJ = 1.0, tujuan = TL(tr, -1.58, 0, ti.gantungTali.z);
      dia.root.visible = true; let p0 = asal0;
      if (u < tJ) { const w = seg(u, 0, tJ), pp = v3(asal0[0], 0, asal0[1]).lerp(tujuan, w); Gerak.jalan(dia, u, { asal: [asal0[0], asal0[1]], arah: -P / 2 - P / 2 + P / 2 }); dia.root.position.set(pp.x, dia.root.position.y, pp.z); dia.root.rotation.y = -P / 2; dia.root.updateMatrixWorld(true); }
      else { const w = seg(u, tJ, tJ + 0.4); Gerak.diam(dia, t, { asal: [tujuan.x, tujuan.z], arah: lerp(-P / 2, P, w) }); }
      dia.root.updateMatrixWorld(true);
      const raih = seg(u, 1.4, 1.9), angkat = seg(u, 2.2, 2.9), copot = u > 2.2;
      tr.userData.setTali(!copot); gulung.visible = copot;
      const tgt = gt.clone().add(v3(0, 0.17, 0.05)), dada = RL(dia, 0, 0.82, 0.3);
      if (raih > 0.01) { const pR = tgt.clone().lerp(dada.clone().add(OF(dia, -0.05, 0.08, 0)), angkat); genggam(dia, "R", pR, AK(dia, 1, 0, 0), AK(dia, 0, 0, -1), kutubLuar(dia, "R"), raih); }
      if (copot) { GX.pegang(dia, "R", gulung, { geser: [0, -0.2, 0.06], putar: [0, P / 2, 0] }); if (angkat > 0.6) telapak(dia, "L", gulung.position.clone().add(OF(dia, 0.1, -0.12, 0.05)), AK(dia, -0.4, 0.4, 0.6), AK(dia, -0.6, 0.2, 0), "genggam", kutubBawah(dia, "L"), seg(u, 2.7, 3.1), 0.05); }
      dia.lihat(u < 2.8 ? tgt : RL(dia, -0.8, 1.3, 2.0)); ekspresi(dia, "kalem", "senyum", (u - 3.0) / 0.5);
      kamera(tujuan.x - 1.4, 1.4, tujuan.z + 2.6, tujuan.x + 0.3, 1.1, tujuan.z + 0.0, 30);
    }
    else if (i === 5) {   // memeluk gulungan, bicara kalem ke kiri kamera, lalu jongkok mengaitkan ujung tali ke kait depan truk Pak Darmin (amblas)
      const tr = pasangTruk(trukB, 0, 0, P, (u2) => u2.setAmblas(1, 0.7)), kt = TL(tr, 0, 0, 0); tr.userData.badan.updateWorldMatrix(true, false);
      const kait = tr.userData.badan.localToWorld(tr.userData.titik.kaitDepan.clone());
      dia.root.visible = true; gulung.visible = true; tali.visible = u > 2.2;
      const asal = [kait.x + 0.35, kait.z - 0.75], arah = lerp(1.25, -0.44, seg(u, 1.95, 2.45)), j = u < 2.2 ? 0 : (u < 3.4 ? seg(u, 2.2, 2.8) : 1);
      GX.jongkokRaih(dia, t, { asal, arah, turun: 0.75 * j, target: kait.clone().add(v3(0, 0.02, -0.06)), raih: seg(u, 2.6, 3.2), s: "R", bentuk: "genggam", lihat: u < 2.1 ? RL(dia, 0.15, 1.4, 1.6) : kait });
      telapak(dia, "L", RL(dia, 0.06, 0.62 + 0.18 * (1 - j), 0.3), AK(dia, -0.3, 0.3, 0.9), AK(dia, -1, 0, 0), "genggam", kutubBawah(dia, "L"), 1, 0.05);
      GX.pegang(dia, "L", gulung, { geser: [0, -0.18, 0.08], putar: [0, P / 2, 0] });
      if (tali.visible) { dia.J.tanganR.updateWorldMatrix(true, false); const ujung = dia.J.tanganR.localToWorld(v3(0, -0.07, 0.02)); tali.userData.set(gulung.position.clone().add(v3(0, -0.1, 0)), ujung.lerp(kait, seg(u, 3.2, 3.5)), 0.6); }
      bicara(dia, u, 0.5, 1.7); angguk(dia, u, 1.7, 2.1); ekspresi(dia, "kalem", "senyum", (u - 0.3) / 0.6);
      kamera(kait.x + 2.6, 1.25, kait.z - 0.9, kait.x + 0.3, 0.85, kait.z - 0.75, 30);
    }
    else if (i === 6) {   // berdiri di samping roda depan-kanan, menepuk tapak ban 2×, senyum ke kamera
      trukSisi(trukA, 0.9); const w = trukA.userData.titik.roda(1), atas = w.clone().add(v3(0.0, 0.47, 0.06));
      diam(dia, w.x + 0.5, w.z + 0.42, -0.45); const tep = u > 0.8 && u < 2.6 ? Math.abs(Math.sin((u - 0.8) * P * 1.1)) : 0, raih = seg(u, 0.4, 0.8) * (1 - seg(u, 2.8, 3.2));
      if (raih > 0.01) telapak(dia, "R", atas.clone().add(v3(0, 0.07 * tep, 0)), AK(dia, -0.2, -0.1, 1), v3(0, -1, 0), "buka", kutubLuar(dia, "R"), raih, 0.07);
      dia.lihat(u < 2.6 ? atas : RL(dia, 0.6, 1.35, 2.2)); ekspresi(dia, "kalem", "hangat", (u - 2.4) / 0.6);
      kamera(w.x + 0.6, 1.2, w.z + 2.9, w.x + 0.3, 0.95, w.z + 0.3, 32);
    }
    else if (i === 7) {   // Pak Darmin: telapak menyapu tapak ban keras, dada membusung, dagu naik, sok
      trukSisi(trukB, 0); const w = trukB.userData.titik.roda(1), atas = w.clone().add(v3(0.0, 0.48, 0.05));
      diam(darmin, w.x + 0.5, w.z + 0.42, -0.45); const sapu = u > 0.6 && u < 2.6 ? Math.sin((u - 0.6) * P) : 0, raih = seg(u, 0.3, 0.7) * (1 - seg(u, 2.7, 3.1));
      if (raih > 0.01) telapak(darmin, "R", atas.clone().add(v3(0.18 * sapu, 0, 0)), v3(1, 0, 0), v3(0, -1, 0), "buka", kutubLuar(darmin, "R"), raih, 0.07);
      const bangga = seg(u, 1.6, 2.4); darmin.J.dada.rotation.x -= 0.16 * bangga; darmin.J.kepala.rotation.x -= 0.12 * bangga;
      if (bangga > 0.01) telapak(darmin, "L", RL(darmin, 0.2, darmin.U.pinggul + 0.04, 0.04), AK(darmin, 0, -1, 0.2), AK(darmin, -1, 0, 0), "santai", kutubLuar(darmin, "L"), seg(u, 2.6, 3.0), 0.05);
      darmin.lihat(u < 2.0 ? atas : RL(darmin, 0.4, 1.5, 2.2)); ekspresi(darmin, "senyum", "sok", (u - 1.6) / 0.6);
      kamera(w.x + 0.8, 0.95, w.z + 2.8, w.x + 0.3, 1.0, w.z + 0.3, 30);
    }
    else if (i === 8) {   // Pak Darmin menoleh ke kanan bawah (ban kempes milik dia), menunjuk, bicara heran-meremehkan
      diam(darmin, 0, 0, 0.3); const sasaran = RL(darmin, -1.2, 0.45, 1.0), tunjuk = seg(u, 0.6, 1.0) * (1 - seg(u, 3.3, 3.8));
      if (tunjuk > 0.01) { const bahu = darmin.posisi("lenganR"), arahT = sasaran.clone().sub(bahu).normalize(); darmin.ik("tanganR", bahu.clone().addScaledVector(arahT, 0.5).lerp(RL(darmin, -0.2, 0.8, 0.1), 1 - tunjuk), kutubLuar(darmin, "R")); darmin.tangan("R", "santai", "tunjuk", tunjuk); }
      darmin.lihat(u < 1.4 ? sasaran : (u < 3.0 ? RL(darmin, -0.6, 1.4, 2.0) : sasaran)); ekspresi(darmin, "kalem", "nyinyir", (u - 0.8) / 0.5); bicara(darmin, u, 1.2, 3.0);
      kamera(-0.9, 1.4, 2.4, 0.0, 1.3, 0.1, 34);
    }
    else if (i === 9) {   // dua tangan di pinggang, lalu kepala tersentak ke kanan (bunyi psss), mendelik, ketus
      diam(darmin, 0, 0, 0); const pg = seg(u, 0.2, 0.7), pY = darmin.U.pinggul + 0.03;
      telapak(darmin, "L", RL(darmin, 0.2, pY, 0.02), AK(darmin, -0.2, -1, 0.3), AK(darmin, -1, 0, 0), "santai", kutubLuar(darmin, "L"), pg, 0.05);
      telapak(darmin, "R", RL(darmin, -0.2, pY, 0.02), AK(darmin, 0.2, -1, 0.3), AK(darmin, 1, 0, 0), "santai", kutubLuar(darmin, "R"), pg, 0.05);
      const sentak = u < 1.4 ? 0 : Math.min(1, (u - 1.4) / 0.12); darmin.lihat(sentak > 0.5 ? RL(darmin, -1.6, 0.9, 0.6) : RL(darmin, 0, 1.4, 2));
      darmin.J.kepala.rotation.y -= 0.35 * sentak; darmin.J.dada.rotation.y -= 0.1 * sentak; if (u > 1.4 && u < 1.7) darmin.J.kepala.rotation.z += 0.04 * Math.sin((u - 1.4) * 40);
      ekspresi(darmin, "kalem", "ketus", (u - 1.45) / 0.3); kamera(0.6, 1.35, 2.6, 0.0, 1.15, 0.0, 32);
    }
    else if (i === 10) {   // duduk di kabin truk Pak Darmin, roda belakang berputar → amblas, miring; jendela terbuka, melongok keluar ke bawah, panik
      const amb = seg(u, 0.6, 2.4), tr = pasangTruk(trukB, 0, 0, P / 2, (u2) => { u2.setJendela(true); u2.setAmblas(amb, 0.7); u2.setJalan(u * 4.5 * (1 - seg(u, 3.2, 3.8))); u2.muncrat(u > 0.6 && u < 3.4 ? 1 : 0); });
      tr.userData.update(t); darmin.root.visible = true; dudukKabin(darmin, tr, t); const ks = tr.userData.titik.kursiSopir;
      // tangan di setir, lalu condong ke jendela (sisi sopir −x), kepala melongok ke roda belakang
      const setir = BL(tr, -0.45, 2.0, 2.46), lg = seg(u, 1.6, 2.2);
      telapak(darmin, "L", setir.clone().add(v3(0, 0, 0.12)), AK(darmin, 0, 0.5, 1), AK(darmin, 0, 0, -1), "genggam", kutub(darmin, "L"), 1 - lg * 0.6, 0.05);
      telapak(darmin, "R", setir.clone().add(v3(0, 0, -0.12)), AK(darmin, 0, 0.5, 1), AK(darmin, 0, 0, -1), "genggam", kutub(darmin, "R"), 1 - lg, 0.05);
      darmin.J.perut.rotation.z -= 0.22 * lg; darmin.J.dada.rotation.z -= 0.18 * lg; darmin.lihat(lg > 0.3 ? BL(tr, -1.6, 0.4, -1.8) : BL(tr, -0.45, 1.8, 5));
      if (u > 0.6 && u < 2.6) darmin.root.position.y += 0.01 * Math.sin(u * 50);
      ekspresi(darmin, "sok", u < 1.4 ? "kaget" : "panik", (u - 0.9) / 0.4);
      const c = TL(tr, -3.6, 1.8, 3.4), l = TL(tr, -0.8, 1.55, 1.4); kameraV(c, l, 32);
    }
    else if (i === 11) {   // kikuk: garuk kepala, bicara "Berapa, Bang?", wajah kecut
      darmin.root.visible = true; GX.gestur(darmin, t, "garuk", seg(u, 0.3, 0.8) * (1 - seg(u, 3.2, 3.7)), { asal: [0, 0], arah: -0.25, u, s: "R" });
      darmin.lihat(RL(darmin, 0.9, 1.35, 1.8)); bicara(darmin, u, 1.0, 2.2); ekspresi(darmin, "kecut", "kikuk", (u - 0.8) / 0.5);
      kamera(0.7, 1.35, 2.3, 0, 1.25, 0, 34);
    }
    else if (i === 12) {   // berjalan lewat (+x), tangan menutup mulut menahan tawa (bahu berguncang), melambat, menoleh ke kanan (dia), bicara
      const asal0 = [-1.6, 0.2], tS = 1.9; tambal.root.visible = true; tambal.st.tembus = true; let akhir;
      Gerak.jalan(tambal, tS, { asal: asal0, arah: P / 2, gaya: "santai" }); tambal.root.updateMatrixWorld(true); akhir = [tambal.root.position.x, tambal.root.position.z];
      if (u < tS) Gerak.jalan(tambal, u, { asal: asal0, arah: P / 2, gaya: "santai" }); else Gerak.diam(tambal, t, { asal: akhir, arah: lerp(P / 2, P / 2 - 1.0, seg(u, tS, tS + 0.5)) });
      tambal.root.updateMatrixWorld(true);
      const tutup = seg(u, 0.3, 0.7) * (1 - seg(u, 2.2, 2.5)), guncang = tutup * Math.sin(u * 22) * 0.05; tambal.J.dada.rotation.x += guncang; tambal.J.dada.rotation.z += guncang * 0.5;
      if (tutup > 0.01) telapak(tambal, "R", mulut(tambal).add(OF(tambal, 0.02, -0.01, 0.035)), AK(tambal, 0.35, 0.55, 0), AK(tambal, 0, 0, -1), "buka", RL(tambal, -0.6, 0.5, -0.2), tutup, 0.06);
      tambal.lihat(u < 1.2 ? RL(tambal, -1.2, 0.6, 1.2) : (u < tS ? null : RL(tambal, -0.5, 1.0, 2.0)));
      ekspresi(tambal, u < 2.3 ? "tahanTawa" : campur("tahanTawa", "senang", (u - 2.3) / 0.4)); bicara(tambal, u, 2.5, 3.6);
      const r = tambal.root.position; kamera(r.x + 1.5, 1.3, r.z + 2.4, r.x, 1.1, r.z, 32);
    }
    else if (i === 13) {   // jongkok di roda depan-kiri (sisi bengkel), nosel selang ditekan ke pentil, ban mengembang lagi; kompresor di belakang
      const tr = trukSisi(trukA, 0.9 * (1 - seg(u, 1.0, 3.4))), pt = tr.userData.titik.pentil(1), w = tr.userData.titik.roda(1);
      kompresor.visible = true; kompresor.position.set(w.x + 1.5, 0, w.z + 0.9); kompresor.rotation.y = -0.4; kompresor.updateMatrixWorld(true);
      tambal.root.visible = true; const asal = [w.x + 0.42, w.z + 0.42];
      GX.jongkokRaih(tambal, t, { asal, arah: -P / 2 - 0.3, turun: 0.9 * seg(u, 0, 0.5), target: pt.clone().add(v3(0.07, 0.01, 0.02)), raih: seg(u, 0.4, 0.9), s: "R", bentuk: "genggam", lihat: pt });
      nosel.visible = selang.visible = true; GX.pegang(tambal, "R", nosel, { geser: [0, -0.07, 0.03], putar: [P / 2, 0, 0] });
      const a = kompresor.localToWorld(v3(0.5, 0.42, 0.1)), b = nosel.position.clone(), pts = []; for (let j = 0; j <= 20; j++) { const s2 = j / 20; pts.push(a.clone().lerp(b, s2).add(v3(0, -Math.sin(s2 * P) * 0.25, 0))); pts[j].y = Math.max(0.02, pts[j].y); }
      selang.geometry.dispose(); selang.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 40, 0.011, 6, false);
      ekspresi(tambal, "fokus"); kamera(w.x - 1.5, 0.9, w.z + 1.8, w.x + 0.4, 0.55, w.z + 0.4, 30);
    }
    else {   // sopir figuran di truk oranye: roda berputar, amblas, melongok dari jendela, melongo
      const amb = seg(u, 0.3, 2.0), tr = pasangTruk(trukC, 0, 0, P / 2, (u2) => { u2.setJendela(true); u2.setAmblas(amb, -0.6); u2.setJalan(u * 4 * (1 - seg(u, 2.6, 3.4))); u2.muncrat(u > 0.3 && u < 3.0 ? 0.8 : 0); });
      tr.userData.update(t); fig.root.visible = true; dudukKabin(fig, tr, t);
      const lg = seg(u, 1.2, 1.8); fig.J.perut.rotation.z -= 0.2 * lg; fig.J.dada.rotation.z -= 0.16 * lg; fig.lihat(lg > 0.3 ? BL(tr, -1.6, 0.3, -1.8) : BL(tr, -0.45, 1.8, 5));
      const setir = BL(tr, -0.45, 2.0, 2.46); telapak(fig, "L", setir.clone().add(v3(0, 0, 0.12)), AK(fig, 0, 0.5, 1), AK(fig, 0, 0, -1), "genggam", kutub(fig, "L"), 1, 0.05); telapak(fig, "R", setir.clone().add(v3(0, 0, -0.12)), AK(fig, 0, 0.5, 1), AK(fig, 0, 0, -1), "genggam", kutub(fig, "R"), 1 - lg, 0.05);
      ekspresi(fig, "kalem", "kaget", (u - 1.0) / 0.4); const c = TL(tr, -3.6, 1.8, 3.4), l = TL(tr, -0.8, 1.55, 1.4); kameraV(c, l, 32);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.6, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.04, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabBan = { update, render: update, DUR }; update(0.5);
})();
