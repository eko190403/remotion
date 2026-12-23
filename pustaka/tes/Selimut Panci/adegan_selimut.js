/* SELIMUT PANCI v5d (hook baru + kilas dipadatkan, 12 Des) — 9:16, gaya @jadi_gini_ya. Shot list: SHOTLIST_V5B.md (46 shot). Waktu dikunci ke [baris, kata] dari kata-selimut.js (VO v5b).
   Set = SetKampung.kos({ warung: true }): tabung UDIN · KMR 2 (dia, ke kompor 0) · AGUS · RIKO (ke kompor 2, + selang cabang curian ke warung Bu Kos).
   Kartu gerak v4 (gerak-selimut.js) + v5 (gerak-v5.js, G1–G13) dipindah ke titik set. v4 diarsip: adegan_selimut_v4_arsip.js. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.32, ambang: 1.35 } }), { T3, cl, ss, lerp, v3, scene, tk, kepala, RL, frontal, potret } = K;
  const P = Math.PI, GX = GerakX, GL = GerakLucu, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));

  // ---------------- WAKTU KATA ----------------
  const KATA = window.KATA_SELIMUT, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
  const T = (b, k) => { const L = BRS[b]; return L[cl(k || 0, 0, L.length - 1)][1]; }, TA = (b) => { const L = BRS[b]; return L[L.length - 1][2]; };

  // ---------------- SET ----------------
  const SK = SetKampung.kos(scene, v3(0, 0, 0), { warung: true }); SK.grup.name = "kos";
  const KS = SK.titik.kasur.clone().add(v3(0.28, 0, 0)),   /* ujung kasur: Riko jongkok di lantai di sisinya */ KS3 = v3(2.4, 0.14, -2.15), DX = SK.titik.pintuK2.x, DX3 = SK.titik.pintuK3.x;
  const KOMd = SK.kompor[0], KTd = SK.titik.kompor(0), TB = SK.tabung, TD = 1, TR = 3;   // dia: kompor 0 + tabung KMR 2 · Riko: tabung RIKO
  const TB_ASAL = TB.map((t) => [t.position.clone(), t.rotation.y]);
  const SELANG = []; SK.DP.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o !== SK.selangCabang) SELANG.push(o); });
  const JAM_D = SK.DP.children.find((o) => o.userData && o.userData.setWaktu);
  const KM = SK.komporMawar, PBW = SK.panciWarung, LUB = SK.titik.lubang;
  const wTab = (i) => { TB[i].updateMatrixWorld(true); return TB[i].getWorldPosition(v3()); };
  const add = (o, n) => { if (n) o.name = n; scene.add(o); return o; };
  // gagang pintu kamar 2 (sisi luar) untuk "klik dikunci"
  const DAUN2 = SK.depan[2].daun, gagang = new T3.Group(); gagang.position.set(0.7, 1.0, 0.035); DAUN2.add(gagang);
  { const ku = new T3.MeshStandardMaterial({ color: new T3.Color("#c8a03a").convertSRGBToLinear(), roughness: 0.3, metalness: 0.8 }); const a = new T3.Mesh(new T3.BoxGeometry(0.1, 0.02, 0.02), ku); a.position.set(-0.04, 0, 0.02); gagang.add(a); const b = new T3.Mesh(new T3.BoxGeometry(0.04, 0.08, 0.01), ku); gagang.add(b); }

  // ---------------- TOKOH ----------------
  const dia = tk("anak_kos"), riko = tk("riko"), bukos = tk("bu_kos"), ibuI = tk("warga_mbak_kuncir");   /* ibuI: ibu rumah tangga Inggris di kilas sepia */
  dia.D.label = "Dia"; riko.D.label = "Riko"; bukos.D.label = "Bu Kos";
  bukos.root.updateMatrixWorld(true); PR.celemek(bukos);
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    sayang: Object.assign({}, E.senang, { senyum: 0.55, buka: 0.0, kelopak: 0.55 }),
    santai: Object.assign({}, E.senang, { senyum: 0.4, kelopak: 0.35 }),
    tegang: Object.assign({}, E0, { alis: 0.25, kelopak: 0.45, senyum: -0.15, buka: 0.05 }),
    kesal: Object.assign({}, E.marah, { alis: 0.25, senyum: -0.25, kelopak: 0.3 }),
    galak: Object.assign({}, E.marah, { alis: 0.42, kelopak: 0.12, senyum: -0.35, pupil: 0.85 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    curiga: Object.assign({}, E0, { alis: 0.18, miring: 0.9, kelopak: 0.5, senyum: -0.05 }),
    sipit: Object.assign({}, E0, { alis: 0.22, miring: 0.7, kelopak: 0.62, senyum: -0.1 }),
    bingung: Object.assign({}, E0, { alis: -0.28, alisT: 0.01, miring: 0.5, kelopak: 0.2, senyum: -0.05 }),
    melongo: Object.assign({}, E.kaget, { alis: -0.3, buka: 0.55, kelopak: 0.0 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 }),
    senyumKaku: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.08, senyum: 0.55, lebar: 0.95, buka: 0.02, gigi: 1, pupil: 0.75 }),
    capek: Object.assign({}, E0, { alis: -0.25, kelopak: 0.42, senyum: -0.2, buka: 0.22, pipi: 0.7 }),
    ngos: Object.assign({}, E0, { alis: 0.15, kelopak: 0.5, senyum: -0.3, buka: 0.12 }),
    jijik: Object.assign({}, E0, { alis: 0.3, miring: 0.5, kelopak: 0.62, senyum: -0.45, buka: 0.08, lebar: 0.85, pipi: 0.6 }),
    ngotot: Object.assign({}, E0, { alis: 0.45, kelopak: 0.7, senyum: -0.45, buka: 0.1, lebar: 1.1, gigi: 1, pipi: 0.8 })
  };
  const SIMBOL = { bahagia: ["hangat", "lengkung"], cemas: ["heran", null, "gelombang"], sebal: ["kesal", "garis"] };
  const ek = (n) => (typeof n === "string" ? (SIMBOL[n] ? ek(SIMBOL[n][0]) : (EX[n] || E[n])) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => { const nm = b == null ? a : (ss(w) > 0.5 ? b : a), sb = typeof nm === "string" && SIMBOL[nm]; k.st.simbolMata = sb ? sb[1] : null; k.st.simbolMulut = sb ? sb[2] || null : null; k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w)); };

  // ---------------- PROPERTI ----------------
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.8 : r }, ex || {}));
  const kotak = (w, h, d, m, p, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kvs = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; };
  const panci = add(PR.panciNasi(), "panci"), sel = add(PR.selimutPanci({ lebar: 0.72 }), "selimut");
  const bantalK = add(PR.bantal(), "bantal kecil"); bantalK.scale.setScalar(0.42);
  const n0 = scene.children.length, uap = PR.uapSembur(scene, { n: 34 }), uapW = PR.uapSembur(scene, { n: 22 }), uapX = PR.uapSembur(scene, { n: 40 });
  scene.children.slice(n0, n0 + 3).forEach((g) => g.children.forEach((sp) => sp.material && sp.material.color && sp.material.color.setRGB(0.8, 0.81, 0.85)));   // uap sedikit kelabu: terbaca di atas dinding putih
  const irus = add(PR.sendokSayur(), "irus"), kertas = add(PR.kertas7Hari(), "kertas 7 hari"), colokan = add(PR.stopkontak(), "stopkontak");
  const tabungBaru = add(PR.tabungMelon({ label: "RIKO" }), "tabung baru");
  // kaos kaki bau (kejutan kecil saat geledah): batang + telapak, abu kusam bergaris
  const kaos = new T3.Group(); add(kaos, "kaos kaki"); { const km = M("#9a968a", 0.95), gm = M("#5a6a8a", 0.9); kotak(0.07, 0.2, 0.035, km, kaos, 0, -0.1, 0); kotak(0.071, 0.025, 0.036, gm, kaos, 0, -0.03, 0); kotak(0.07, 0.04, 0.12, km, kaos, 0, -0.2, 0.045); }
  const gelas = new T3.Group(); add(gelas, "gelas beras"); { const gm = new T3.Mesh(new T3.CylinderGeometry(0.042, 0.035, 0.09, 18, 1, true), M("#5aa8e8", 0.3, { side: T3.DoubleSide })); gm.position.y = 0.045; gelas.add(gm); const ib = new T3.Mesh(new T3.CylinderGeometry(0.038, 0.035, 0.05, 16), M("#f4f0e4", 0.8)); ib.position.y = 0.03; gelas.add(ib); gelas.userData.isi = ib; }
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.009, 0.018, 1, 8), M("#f4f0e4", 0.8)), "aliran beras");
  // lemari plastik 3 laci (geledah kamar 2), menggantikan lemari set selama geledah
  const lemariP = new T3.Group(); add(lemariP, "lemari plastik"); let laci; { kotak(0.45, 0.85, 0.4, M("#e8f0f4", 0.4), lemariP, 0, 0.425, 0);
    ["#5aa8e8", "#ffd21a", "#e8607a"].forEach((w, i) => { const g = new T3.Group(); g.position.set(0, 0.16 + i * 0.27, 0.205); lemariP.add(g); kotak(0.4, 0.22, 0.02, M(w, 0.35), g, 0, 0, 0); kotak(0.12, 0.025, 0.03, M("#ffffff", 0.4), g, 0, 0.06, 0.02); if (i === 1) { laci = g; kotak(0.38, 0.02, 0.34, M(w, 0.5), g, 0, -0.1, -0.17); } }); }
  // selang dinamis (cabut & gulung) + gulungan + kardus
  const selangD = add(new T3.Mesh(new T3.BufferGeometry(), M("#d8281e", 0.5)), "selang dicabut"); selangD.castShadow = true;
  const bentukSelang = (pts) => { selangD.visible = true; selangD.geometry.dispose(); selangD.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, 0.009, 6); };
  const gulungan = add(new T3.Mesh(new T3.TorusGeometry(1, 0.11, 8, 28), M("#d8281e", 0.5)), "gulungan selang"); gulungan.castShadow = true;
  const kardus = add(PR.kardusTerbuka(), "kardus");
  // peti jerami (kilas Perang Dunia II) + poster karangan + kupon jatah
  const HAY = new T3.Group(); HAY.position.set(-6.2, 0, 4.0); add(HAY, "peti jerami");
  const HAYP = new T3.Group(); HAY.add(HAYP);
  { const kayu = M("#9a6a3a", 0.85), papan = M("#b88a5a", 0.9), jer = M("#e8c860", 1);
    const bx = (w, h, d, m, x, y, z, g) => kotak(w, h, d, m, g || HAY, x, y, z);
    bx(2.6, 0.04, 2.0, papan, 0, 0.02, 0); for (let i = 0; i < 6; i++) bx(0.02, 0.041, 2.0, kayu, -1.3 + i * 0.44, 0.021, 0);
    bx(0.7, 0.03, 0.56, kayu, 0, 0.055, 0); bx(0.7, 0.42, 0.03, kayu, 0, 0.27, 0.27); bx(0.7, 0.42, 0.03, kayu, 0, 0.27, -0.27); bx(0.03, 0.42, 0.56, kayu, 0.35, 0.27, 0); bx(0.03, 0.42, 0.56, kayu, -0.35, 0.27, 0);
    for (const y of [0.12, 0.42]) { bx(0.72, 0.05, 0.035, kayu, 0, y, 0.285); bx(0.035, 0.05, 0.58, kayu, 0.365, y, 0); }
    const jm = new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.16, 4), jer); let sd = 3; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 420; i++) { const m = jm.clone(), a = rn() * P * 2, r = 0.14 + rn() * 0.16; m.position.set(Math.cos(a) * r * 1.1, 0.4 + rn() * 0.08, Math.sin(a) * r * 0.85); if (Math.abs(m.position.x) > 0.32 || Math.abs(m.position.z) > 0.25) continue; m.rotation.set(rn() * 3, rn() * 3, rn() * 3); HAY.add(m); }
    bx(0.66, 0.06, 0.5, jer, 0, 0.36, 0);
    const pc2 = PR.panciNasi(); pc2.position.set(0, 0.33, 0); HAY.add(pc2); HAY.userData.panci = pc2;
    HAYP.position.set(0, 0.47, -0.28); bx(0.72, 0.03, 0.58, kayu, 0, 0.0, 0.29, HAYP); bx(0.72, 0.04, 0.04, kayu, 0, 0.03, 0.12, HAYP); bx(0.72, 0.04, 0.04, kayu, 0, 0.03, 0.46, HAYP);
    const tP = kvs(512, 700, (c, w, h) => { c.fillStyle = "#efe2c0"; c.fillRect(0, 0, w, h); c.fillStyle = "#8a2a1e"; c.fillRect(0, 0, w, 150); c.fillStyle = "#fff4dc"; c.font = "900 64px Arial Black, Arial"; c.textAlign = "center"; c.fillText("HEMAT", w / 2, 70); c.font = "900 50px Arial Black, Arial"; c.fillText("BAHAN BAKAR!", w / 2, 132);
      c.fillStyle = "#2a2a30"; c.font = "800 44px Arial"; c.fillText("Masak pakai", w / 2, 230); c.fillText("KOTAK JERAMI", w / 2, 285); c.strokeStyle = "#2a2a30"; c.lineWidth = 8; c.strokeRect(150, 340, 212, 170); c.fillStyle = "#e8c860"; c.fillRect(156, 346, 200, 70); c.fillStyle = "#9aa0a8"; c.beginPath(); c.ellipse(256, 380, 60, 26, 0, 0, P * 2); c.fill();
      c.fillStyle = "#2a2a30"; c.font = "700 34px Arial"; c.fillText("Panas tersimpan,", w / 2, 590); c.fillText("bahan bakar awet.", w / 2, 635); });
    const ps = new T3.Mesh(new T3.PlaneGeometry(0.75, 1.02), M("#ffffff", 0.85, { map: tP })); ps.position.set(0.35, 1.25, -0.95); HAY.add(ps); kotak(1.8, 2.2, 0.06, M("#8a7a62", 0.95), HAY, 0.1, 1.1, -0.99);
    const tK = kvs(512, 256, (c, w, h) => { c.fillStyle = "#f4ecd2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5a3a1a"; c.lineWidth = 8; c.setLineDash([16, 10]); c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = "#5a3a1a"; c.font = "900 54px Arial Black, Arial"; c.textAlign = "center"; c.fillText("KUPON JATAH", w / 2, 100); c.font = "800 38px Arial"; c.fillText("BAHAN BAKAR · 1 MINGGU", w / 2, 170); });
    const kp = new T3.Mesh(new T3.PlaneGeometry(0.3, 0.15), M("#ffffff", 0.85, { map: tK })); kp.rotation.x = -P / 2; kp.rotation.z = 0.25; kp.position.set(0.62, 0.045, 0.32); HAY.add(kp); HAY.userData.kupon = kp; }
  // ibu Inggris di sisi kiri peti (menghadap +x), dipakai shot 29b & 31
  const IB = () => HAY.position.clone().add(v3(-0.66, 0, 0.06));
  function ibuPanci(t, f) { const pc = HAY.userData.panci; pc.visible = true; pc.rotation.y = P / 2; pc.position.y = 0.33 + 0.42 * (1 - f); HAY.updateMatrixWorld(true); const b = IB();
    GX.jongkokRaih(ibuI, t, { asal: [b.x, b.z], arah: P / 2, turun: 0.25 + 0.45 * f, lihat: pc.getWorldPosition(v3()) }); ibuI.root.visible = true; ibuI.root.updateMatrixWorld(true);
    pc.userData.kuping.map((q) => pc.localToWorld(q.clone().add(v3(Math.sign(q.x) * 0.02, 0, 0)))).forEach((q) => { const sisi = ibuI.root.worldToLocal(q.clone()).x > 0 ? "L" : "R"; genggam(ibuI, sisi, q, v3(0, 0, 1).applyQuaternion(pc.getWorldQuaternion(new T3.Quaternion())), q.clone().sub(pc.getWorldPosition(v3())).setY(0).normalize().negate(), kutubBawah(ibuI, sisi), 1); });
    ekspresi(ibuI, "fokus"); }
  function ibuTutup(t, f) { HAYP.rotation.x = -1.9 * (1 - f); HAY.updateMatrixWorld(true); const b = IB(), tp = HAYP.localToWorld(v3(-0.3, 0.03, 0.5));
    GX.jongkokRaih(ibuI, t, { asal: [b.x, b.z], arah: P / 2, turun: 0.15 + 0.4 * f, lihat: tp }); ibuI.root.visible = true; ibuI.root.updateMatrixWorld(true);
    const nm = v3(0, 1, 0).applyAxisAngle(v3(1, 0, 0), HAYP.rotation.x).negate(); telapak(ibuI, "L", tp.clone().addScaledVector(nm, -0.03), v3(1, 0, 0), nm, "buka", kutubLuar(ibuI, "L"), seg(f, 0, 0.12), 0.08); ekspresi(ibuI, "fokus", "senyum", (f - 0.7) / 0.3); }
  // butir panas (ikon) yang memantul di bawah selimut — digambar di atas selimut, tanpa membuat selimut tembus
  const PANAS = new T3.Group(); add(PANAS, "butir panas"); { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,230,160,1)"); g.addColorStop(0.4, "rgba(255,140,40,.8)"); g.addColorStop(1, "rgba(255,90,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const tx = new T3.CanvasTexture(c); for (let i = 0; i < 18; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, blending: T3.AdditiveBlending })); s.scale.setScalar(0.04); PANAS.add(s); } }
  const tetes = []; for (let i = 0; i < 3; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.014, 10, 8), new T3.MeshStandardMaterial({ color: 0x9ad8ff, roughness: 0.05, transparent: true, opacity: 0.85 })); m.scale.y = 1.5; add(m, "keringat"); tetes.push(m); }
  const BENDA = [kaos, panci, sel, bantalK, irus, kertas, colokan, tabungBaru, gelas, aliran, lemariP, selangD, gulungan, kardus, HAY, PANAS, ...tetes];
  let UAP = null, BUTIR = null, NEMPEL = [];

  // ---------------- PEMBANTU ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const OF = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0.001) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => { if ((kuat == null ? 1 : kuat) <= 0.001) return; k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat); };
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  const diam = (k, t, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); k.root.updateMatrixWorld(true); };
  const BENTUK_P = { r: 0.15, h: 0.18 };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  const SUDUT_KS = P / 2;   /* selimut panci kasur kamar 2 terlipat ke +z (ke atas kasur), bukan ke lantai tempat Riko jongkok */
  const selimuti = (s, pusat, putar) => { const a = putar === true ? SUDUT_KS : (putar || 0), q = pusat.clone().setY(0); sel.visible = true; sel.position.copy(q.clone().sub(q.clone().applyAxisAngle(v3(0, 1, 0), a))); sel.rotation.set(0, a, 0); sel.userData.set(s, pusat, BENTUK_P); };
  const cs = (p0, l0, mm, p1, l1, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...(p1 || p0)), ss(u)), l: v3(...l0).lerp(v3(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: gg == null ? 0.08 : gg });
  const relP = (c, p0, l0, mm, p1, l1) => (s, u) => ({ p: c.clone().add(v3(...p0).lerp(v3(...(p1 || p0)), ss(u))), l: c.clone().add(v3(...l0).lerp(v3(...(l1 || l0)), ss(u))), mm, gg: 0.06 });
  const ikutTokoh = (k, op, ol, mm) => () => { const r = k.root.position; return { p: r.clone().add(v3(...op)), l: r.clone().add(v3(...ol)), mm, gg: 0.08 }; };
  const kasurPanci = (pc, bantal) => { taruh(panci, pc.x, pc.y, pc.z); if (bantal !== false) taruh(bantalK, pc.x - 0.3, pc.y, pc.z, P / 2); };
  const pegangIrus = () => { irus.visible = true; NEMPEL.push([bukos, "R", irus, { geser: [0, -0.07, 0.035], putar: [P / 2 + 0.2, 0, 0] }]); bukos.tangan("R", "santai", "genggam", 1); };
  function pegangKuping(k, w, hanya) { panci.updateMatrixWorld(true); panci.userData.kuping.map((q) => panci.localToWorld(q.clone().add(v3(Math.sign(q.x) * 0.02, 0, 0)))).forEach((q) => { if (hanya && (k.root.worldToLocal(q.clone()).x > 0 ? "L" : "R") !== hanya) return; const sisi = k.root.worldToLocal(q.clone()).x > 0 ? "L" : "R"; genggam(k, sisi, q, v3(0, 0, 1).applyQuaternion(panci.quaternion), q.clone().sub(panci.position).setY(0).normalize().negate(), kutubBawah(k, sisi), w); }); }

  // ---------------- KARTU GERAK v4 (dipakai ulang) ----------------
  // 1 · menyelimuti panci di kasur + tepuk 2×
  function kSelimut(k, t, u, pc, o) {
    o = o || {}; const s = seg(u, 0.5, 1.7); kasurPanci(pc, o.bantal); selimuti(s, pc.clone());
    const atas = pc.clone().add(v3(0, BENTUK_P.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05));
    const tep = u > 2.0 && u < 3.3 ? Math.abs(Math.sin((u - 2.0) * P * 1.55)) : 0, fase = u >= 1.8 ? 1 : 0; k.root.visible = true;
    GX.jongkokRaih(k, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: fase === 0 ? tepi : null, raih: fase === 0 ? seg(u, 0.2, 0.5) : 0, s: "R", bentuk: "cubit", lihat: o.lihat || atas });
    k.root.position.y += pc.y; k.root.updateMatrixWorld(true);
    if (fase === 1) telapak(k, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(k, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(k, "R"), seg(u, 1.8, 2.05) * (o.tahan ? 1 : 1 - seg(u, 3.5, 3.9)), 0.08);
    ekspresi(k, o.e0 || "fokus", o.e1 || "sayang", (u - 1.6) / 0.6);
  }
  // 3 · mematikan kompor 0 sambil melirik jam
  function kMatikan(t, u) {
    KOMd.userData.setApi(u < 1.9 ? 1 : 1 - seg(u, 1.9, 2.2)); taruh(panci, KTd.x, KTd.y, KTd.z); panci.userData.setIsi(0.15);
    const tb = KOMd.localToWorld(v3(0, 0.045, 0.2)); diam(dia, t, KTd.x - 0.03, KTd.z + 0.52, P); const raih = seg(u, 1.1, 1.6) * (1 - seg(u, 2.8, 3.3)), putar = seg(u, 1.6, 2.1);
    genggam(dia, "R", tb.clone().add(v3(0, 0, 0.02)), v3(0, 0, 1), v3(0, 0, -1), kutubBawah(dia, "R"), raih); if (raih > 0.01) dia.J.tanganR.rotation.z -= 0.8 * putar;
    dia.lihat(u < 1.1 ? SK.titik.jamDapur : tb); ekspresi(dia, "fokus");
  }
  // jembatan: berjalan membawa panci di depan perut
  function kBawa(k, t, s, x0, z0, arah, isi) { k.root.visible = true; Gerak.jalan(k, s, { asal: [x0, z0], arah, gaya: "santai" }); k.root.updateMatrixWorld(true); const p = RL(k, 0, 0.9, 0.3); taruh(panci, p.x, p.y, p.z, arah); panci.userData.setIsi(isi == null ? 0.15 : isi); pegangKuping(k, 1); k.lihat(RL(k, 0, 0.9, 1.6)); ekspresi(k, "fokus"); }
  // 6 / 9 · mengangkat tabung: berat (dia, tangan kanan) / enteng & digoyang (Riko, tangan kiri — tabung RIKO di ujung dekat lemari)
  function kTabung(k, t, u, i, enteng) {
    SELANG.forEach((o) => (o.visible = false)); if (i === TR && SK.selangCabang) SK.selangCabang.visible = false;
    const tb = TB[i], a0 = TB_ASAL[i][0], sx = i === TR ? 1 : -1, s = i === TR ? "L" : "R", ox = a0.x - sx * 0.26, oz = -2.3; k.root.visible = true;
    if (!enteng) {
      const angkat = u < 1.2 ? 0 : (u < 2.8 ? seg(u, 1.2, 1.9) : 1 - seg(u, 2.8, 3.4)), turun = 0.7 * (1 - seg(u, 1.1, 1.7)) + 0.7 * seg(u, 2.9, 3.3);
      GX.jongkokRaih(k, t, { asal: [ox, oz], arah: 0, turun: Math.min(0.75, turun), lihat: RL(k, sx * 0.25, 0.4, 0.4) }); k.root.updateMatrixWorld(true);
      const tp = RL(k, sx * 0.26, 0, 0.3); tb.position.set(tp.x, 0.13 * angkat, tp.z); tb.rotation.set(0, 0, 0.06 * sx * angkat); tb.updateMatrixWorld(true);
      genggam(k, s, tb.localToWorld(tb.userData.pegangan.clone()), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(k, s), seg(u, 0.3, 0.8));
      const o = s === "R" ? "L" : "R"; k.J.dada.rotation.z -= sx * 0.12 * angkat; k.J.perut.rotation.z -= sx * 0.08 * angkat; if (angkat > 0.01) { k.ik("tangan" + o, RL(k, -sx * 0.42, 0.78, 0.08), kutubLuar(k, o)); k.tangan(o, "santai", "buka", angkat); }
      ekspresi(k, "fokus", angkat > 0.5 ? "tegang" : "senyum", u < 2.8 ? angkat : seg(u, 3.0, 3.6));
    } else {
      const naik = seg(u, 0.9, 1.3), turun = 0.7 * (1 - seg(u, 0.8, 1.2));
      GX.jongkokRaih(k, t, { asal: [ox, oz], arah: 0, turun, lihat: naik > 0.5 ? null : RL(k, sx * 0.25, 0.3, 0.4) }); k.root.updateMatrixWorld(true);
      const tp0 = RL(k, sx * 0.26, 0, 0.3), tp1 = RL(k, sx * 0.56, 0.86, 0.3), gy = u > 1.5 && u < 3.0 ? Math.sin((u - 1.5) * 18) * 0.05 : 0;
      tb.position.copy(tp0.lerp(tp1, naik)).add(v3(gy, 0, 0)); tb.rotation.set(0, 0, gy * 2); tb.updateMatrixWorld(true);
      genggam(k, s, tb.localToWorld(tb.userData.pegangan.clone()), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(k, s), seg(u, 0.3, 0.8));
      k.lihat(naik > 0.5 ? tb.position.clone().add(v3(0, 0.3, 0)) : tb.position); if (naik > 0.5) k.J.kepala.rotation.z += sx * 0.1;
      ekspresi(k, "kalem", u < 2.6 ? "heran" : "kesal", u < 2.6 ? (u - 1.3) / 0.4 : (u - 2.6) / 0.4);
    }
  }
  // 10 · Riko jongkok di belakang kasur (menghadap kamera), menyibak selimut panci; tutup panci terangkat
  // tutup panci kasur: 0–0,35 bergetar didorong uap · 0,35–1 terlempar semburan uap lalu tergeletak di kasur (bukan melayang)
  const tutupLepas = (a) => { const tt = panci.userData.tutup, H = panci.userData.H || 0.15;
    if (a <= 0.35) { const g = a / 0.35; tt.position.set(0, H + 0.025 * g + 0.012 * Math.abs(Math.sin(a * 60)) * g, 0); tt.rotation.set(0.06 * Math.sin(a * 50) * g, 0, 0); return; }
    const f = ss((a - 0.35) / 0.65); tt.position.set(0.03 * f, lerp(H + 0.025, 0.006, f) + 0.32 * Math.sin(f * P), -0.36 * f); tt.rotation.set(-Math.sin(f * P) * 1.3, 0, 0.1 * f); };
  const RIKO_KASUR = () => [KS.x + 0.66, KS.z + 0.05];   // lantai, sisi ujung kasur, menghadap -x
  function kSibak(t, u) {
    const pc = KS, buka = seg(u, 2.4, 3.4); kasurPanci(pc); selimuti(1 - 0.95 * buka, pc.clone(), true); tutupLepas(0.35 * seg(u, 3.3, 3.9)); riko.root.visible = true;
    const tepi = pc.clone().add(v3(-0.42 * buka + 0.1, 0.22 + 0.08 * buka, 0.06).applyAxisAngle(v3(0, 1, 0), SUDUT_KS));
    GX.jongkokRaih(riko, t, { asal: RIKO_KASUR(), arah: -P / 2, turun: 0.95 * seg(u, 1.5, 2.0), target: tepi, raih: seg(u, 2.0, 2.4) * (1 - seg(u, 3.5, 3.9)), s: "R", bentuk: "cubit", lihat: pc.clone().add(v3(0, 0.2, 0)) });
    riko.root.updateMatrixWorld(true); ekspresi(riko, u < 2.0 ? "heran" : "tegang");
  }
  // 11 · selimut tersibak, uap menyembur; Riko tersentak mundur, melongo
  function kMelongo(t, u, ke) {
    const pc = KS; kasurPanci(pc); selimuti(0.05, pc.clone(), true); tutupLepas(1); riko.root.visible = true;
    const sentak = seg(u, 0.5, 0.75); GX.jongkokRaih(riko, t, { asal: [RIKO_KASUR()[0] + 0.07 * sentak, RIKO_KASUR()[1]], arah: -P / 2, turun: 0.95, lihat: ke && u > 1.2 ? ke : pc.clone().add(v3(0, 0.15, 0)) });
    riko.root.updateMatrixWorld(true); riko.J.dada.rotation.x -= 0.18 * sentak; riko.J.kepala.rotation.x -= 0.1 * sentak;
    if (sentak > 0.01) { riko.ik("tanganL", RL(riko, 0.35, 0.65, 0.25), kutubLuar(riko, "L")); riko.ik("tanganR", RL(riko, -0.35, 0.65, 0.25), kutubLuar(riko, "R")); riko.tangan("L", "santai", "buka", sentak); riko.tangan("R", "santai", "buka", sentak); }
    ekspresi(riko, "tegang", "melongo", (u - 0.5) / 0.3);
  }
  // 15 · Riko menyelimuti pancinya sendiri di kasur kamar 3, menepuk, mendongak senang
  function kRikoSelimut(t, u) {
    const pc = KS3, s = seg(u, 0.4, 1.5); taruh(panci, pc.x, pc.y, pc.z); selimuti(s, pc.clone()); riko.root.visible = true;
    const atas = pc.clone().add(v3(0, BENTUK_P.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05)), tep = u > 1.8 && u < 2.9 ? Math.abs(Math.sin((u - 1.8) * P * 1.8)) : 0;
    GX.jongkokRaih(riko, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: u < 1.6 ? tepi : null, raih: u < 1.6 ? seg(u, 0.1, 0.4) : 0, s: "R", bentuk: "cubit", lihat: u < 3.0 ? atas : RL(riko, 0, 1.2, 2) });
    riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true);
    if (u >= 1.6) telapak(riko, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(riko, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(riko, "R"), seg(u, 1.6, 1.85) * (1 - seg(u, 3.0, 3.4)), 0.08);
    if (u > 3.0) riko.J.kepala.rotation.x += 0.1 * Math.max(0, Math.sin((u - 3.0) * 9));   // mengangguk yakin
    ekspresi(riko, "fokus", "nyengir", (u - 2.6) / 0.5);
  }

  // ---------------- KARTU GERAK v5 (G1–G13, gerak-v5.js) di titik set ----------------
  // G1 · Bu Kos menghentak menunjuk dengan irus, galak, bicara
  function g1(t, u, x, z, a) { bukos.root.visible = true; GL.tunjuk(bukos, t, Math.max(0, u - 0.25), { asal: [x, z], arah: a, s: "R" }); bukos.root.updateMatrixWorld(true); pegangIrus(); ekspresi(bukos, "kalem", "galak", u / 0.3); }
  // G2 · bersedekap, kepala miring, curiga, menatap ke titik
  function g2(k, t, u, x, z, a, ke, miring) { diam(k, t, x, z, a); TanganX.bersedekap(k, seg(u, 0.1, 0.6)); const cd = seg(u, 0.5, 1.0); k.J.perut.rotation.x += 0.1 * cd; k.J.dada.rotation.x += 0.08 * cd; k.J.kepala.rotation.x -= 0.1 * cd; k.J.kepala.rotation.z += miring * 0.16 * seg(u, 0.6, 1.1); k.lihat(ke); ekspresi(k, "kalem", "curiga", (u - 0.4) / 0.5); }
  // G3 · Dia menuang beras dari gelas ke panci (kompor 0), lalu memutar tombol (api menyala)
  const O3 = v3(KTd.x - 0.15, 0, KTd.z + 0.02 - 0.115 * 0);   // titik asal kartu lab -> set
  function g3(t, u) {
    const kp = KOMd.position.clone(), O = v3(kp.x - 0.15, 0, kp.z + 0.02);
    KOMd.userData.setApi(u < 2.9 ? 0 : seg(u, 2.9, 3.1)); taruh(panci, KTd.x, KTd.y, KTd.z); panci.userData.setIsi(0); panci.userData.tutup.visible = false; diam(dia, t, O.x + 0.12, O.z + 0.5, P);
    const tuang = seg(u, 0.5, 0.9) * (1 - seg(u, 1.7, 2.0)), dekat = seg(u, 0.1, 0.5) * (1 - seg(u, 1.9, 2.2));
    if (dekat > 0.01) { const pg = v3(0.3, 1.1, 0.16).lerp(v3(0.33, 1.16, 0.0), tuang).add(O); gelas.visible = true; gelas.position.copy(pg); gelas.rotation.set(0, 0, 1.75 * tuang); gelas.updateMatrixWorld(true); gelas.userData.isi.scale.y = 1 - 0.8 * seg(u, 0.9, 1.6);
      const ax = v3(0, 1, 0).applyQuaternion(gelas.quaternion); genggam(dia, "R", gelas.position.clone().add(v3(0, 0.045, 0).applyQuaternion(gelas.quaternion)).add(v3(0, 0, 0.04)), ax, v3(0, 0, -1), kutubBawah(dia, "R"), dekat);
      if (u > 0.9 && u < 1.6) { const mg = gelas.localToWorld(v3(0, 0.09, 0)), ds = v3(mg.x - 0.015, KTd.y + 0.06, mg.z), pj = mg.y - ds.y; aliran.visible = true; aliran.position.set((mg.x + ds.x) / 2, (mg.y + ds.y) / 2, (mg.z + ds.z) / 2); aliran.scale.set(1, pj, 1); aliran.rotation.set(0, 0, 0); } }
    const tb = KOMd.localToWorld(v3(0, 0.045, 0.2)), raih = seg(u, 2.2, 2.6) * (1 - seg(u, 3.4, 3.8)), putar = seg(u, 2.6, 3.0);
    if (raih > 0.01) { genggam(dia, "R", tb.clone().add(v3(0, 0, 0.02)), v3(0, 0, 1), v3(0, 0, -1), kutubBawah(dia, "R"), raih); dia.J.tanganR.rotation.z += 0.8 * putar; }
    dia.lihat(u < 2.2 ? panci.position.clone().add(v3(0, 0.1, 0)) : tb); ekspresi(dia, "fokus");
  }
  // G4 · pintu kamar 2 menutup dari dalam, gagang berputar (klik) di depan muka Riko; Riko tersentak
  function g4(t, u) {
    const tutup = seg(u, 0.15, 0.9), klik = seg(u, 1.0, 1.15); DAUN2.rotation.y = 1.75 * (1 - tutup); gagang.rotation.z = -0.9 * klik;
    diam(riko, t, DX + 0.68, 0.38, -0.75); const sentak = seg(u, 1.05, 1.2) * (1 - 0.6 * seg(u, 1.5, 2.0));
    riko.J.dada.rotation.x -= 0.12 * sentak; riko.J.kepala.rotation.x -= 0.14 * sentak; riko.lihat(u < 1.0 ? v3(DX, 1.3, -0.3) : gagang.getWorldPosition(v3()));
    ekspresi(riko, u < 1.0 ? campur("kalem", "heran", u / 0.5) : campur("kaget", "bingung", (u - 1.4) / 0.4));
  }
  // G5 · Riko menunjuk pintu kamar, menoleh ke kamera, menyipit, bicara
  function g5(t, u, x, z, a, ke) { riko.root.visible = true; GL.tunjuk(riko, t, Math.max(0, u - 0.2), { asal: [x, z], arah: a, s: "R" }); riko.root.updateMatrixWorld(true); riko.tangan("R", "santai", "tunjuk", 1); riko.lihat(u < 0.6 ? RL(riko, 0, 1.3, 2) : ke); ekspresi(riko, "kalem", "sipit", (u - 0.5) / 0.4); }
  // G6 · geledah kamar 2: Riko jongkok menarik laci, Bu Kos melongok kolong kasur, lalu Riko berdiri angkat bahu (cermin kartu lab)
  const LP = v3(-0.5, 0, -2.0), RG = [-0.98, -1.5], BG = [-1.7, -1.45];
  function g6(t, u) {
    taruh(lemariP, LP.x, 0, LP.z, 0); const tarik = seg(u, 0.7, 1.1) * (1 - seg(u, 2.2, 2.5)); laci.position.z = 0.205 + 0.26 * tarik; lemariP.updateMatrixWorld(true); const bangun = seg(u, 2.4, 2.9);
    if (u < 2.6) { const hg = laci.localToWorld(v3(0, 0.06, 0.035)); GX.jongkokRaih(riko, t, { asal: RG, arah: 0.75, turun: 0.7 * seg(u, 0.1, 0.5) * (1 - bangun), target: hg, raih: seg(u, 0.4, 0.7) * (1 - seg(u, 2.1, 2.4)), s: "L", bentuk: "genggam", lihat: laci.localToWorld(v3(0, 0, -0.1)) }); riko.root.visible = true; ekspresi(riko, "fokus"); }
    else { riko.root.visible = true; GX.gestur(riko, t, "bahu", seg(u, 2.7, 3.0), { asal: RG, arah: lerp(0.75, 0.05, seg(u, 2.5, 2.9)), u: u - 2.7 }); riko.root.updateMatrixWorld(true); riko.lihat(RL(riko, 0, 1.4, 2.6)); ekspresi(riko, "fokus", "bingung", (u - 2.7) / 0.4); }
    const tarikK = seg(u, 0.9, 1.2), mundur = seg(u, 1.22, 1.42); GX.jongkokRaih(bukos, t, { asal: BG, arah: lerp(-0.8, 0.2, seg(u, 2.5, 2.9)), turun: 0.65 * seg(u, 0.2, 0.7) * (1 - seg(u, 2.6, 3.1)), lihat: u < 0.9 ? v3(-1.92, 0.04, -1.6) : null }); bukos.root.visible = true; bukos.root.updateMatrixWorld(true);
    bukos.J.dada.rotation.x -= 0.22 * mundur; bukos.J.kepala.rotation.x -= 0.12 * mundur; bukos.J.kepala.rotation.y -= 0.45 * mundur;   // badan & muka menjauh dari bau
    if (u > 0.72) { const raih = seg(u, 0.72, 0.9), kp = v3(-1.92, 0.05, -1.62), dk = RL(bukos, 0.45 + 0.17 * seg(u, 2.5, 2.9), 0.95 + 0.22 * seg(u, 2.6, 3.1), 0.38 - 0.1 * seg(u, 2.5, 2.9)), ph = kp.clone().lerp(dk, tarikK);
      kaos.visible = true; kaos.position.copy(ph).add(v3(0, -0.01, 0)); kaos.rotation.set(0.25 * Math.sin(u * 9) * mundur, 0.4, 0.15 * Math.sin(u * 7) * mundur); genggam(bukos, "L", ph.clone().add(v3(0, 0.015, 0)), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(bukos, "L"), raih); bukos.tangan("L", "santai", "cubit", raih);
      if (mundur > 0.01) { bukos.J.dada.rotation.z -= 0.12 * mundur; bukos.root.updateMatrixWorld(true); const hd = kepala(bukos).add(AK(bukos, -0.35, -0.12, 1).multiplyScalar(bukos.U.kepalaR * 1.05)); bukos.ik("tanganR", hd, kutubBawah(bukos, "R")); bukos.tangan("R", "santai", "cubit", mundur); } }   // tangan kanan menjepit hidung
    bukos.lihat(u < 0.9 ? v3(-1.92, 0.04, -1.6) : u < 1.22 ? kaos.position : RL(bukos, -0.7, 1.3, 1.2)); ekspresi(bukos, u < 1.15 ? "curiga" : campur("kaget", "jijik", (u - 1.22) / 0.2));
  }
  // G7 · Bu Kos jongkok, jari kiri menelusuri selang tabung KMR 2 -> kompor 0 (cermin kartu lab)
  const tb1 = TB_ASAL[TD][0], kurvaD = (() => { const a = v3(tb1.x, TB[TD].userData.puncak, tb1.z + 0.02), b = v3(KOMd.position.x - 0.17, SK.mejaY + 0.04, KOMd.position.z);
    return new T3.CatmullRomCurve3([a, v3(a.x, a.y + 0.08, a.z + 0.12), v3((a.x + b.x) / 2, SK.mejaY - 0.14, -3.2 + 0.45), v3(b.x - 0.04, b.y - 0.02, b.z + 0.1), b]); })();
  function g7(t, u) {
    const s = 0.08 + 0.88 * seg(u, 0.4, 2.6), uj = kurvaD.getPoint(s), tg = kurvaD.getTangent(s);
    GX.jongkokRaih(bukos, t, { asal: [tb1.x + 0.47, tb1.z + 0.35], arah: -(P / 2 - 0.35), turun: 0.75 * (1 - 0.55 * seg(u, 1.1, 2.2)), lihat: uj }); bukos.root.visible = true; bukos.root.updateMatrixWorld(true);
    telapak(bukos, "L", uj.clone().add(v3(0, 0.012, 0.012)), tg, v3(0, -0.3, -1).normalize(), "tunjuk", kutubBawah(bukos, "L"), seg(u, 0.1, 0.4), 0.1);
    ekspresi(bukos, u < 2.6 ? "fokus" : campur("fokus", "heran", (u - 2.6) / 0.4));
  }
  // G8 · Bu Kos menunjuk kertas 7 hari di dinding sekat dapur (x 6), lalu menoleh ke kamera
  const KRT = v3(6.085, 1.18, -1.2);
  function g8(t, u, ke) { GL.gepeng(bukos, 1 - 0.07 * Math.exp(-Math.max(0, u - 0.5) * 9) * (u > 0.5 ? 1 : 0)); taruh(kertas, KRT.x, KRT.y, KRT.z, P / 2); if (u > 0.55) { const q = u - 0.55; kertas.rotateZ(0.16 * Math.exp(-q * 4.5) * Math.sin(q * 24)); kertas.updateMatrixWorld(true); } bukos.root.visible = true; GL.tunjuk(bukos, t, Math.max(0, u - 0.3), { asal: [KRT.x + 0.62, KRT.z + 0.2], arah: -P / 2 + 0.6, s: "R" }); bukos.root.updateMatrixWorld(true); pegangIrus();
    bukos.lihat(u < 0.8 ? KRT.clone().add(v3(0, 0.14, 0)) : ke); ekspresi(bukos, "kalem", "galak", (u - 0.2) / 0.5); }
  // G9 · Riko jongkok, jari kiri menelusuri selang cabang dari tabung RIKO
  function g9(t, u) {
    const s = 0.03 + 0.13 * seg(u, 0.2, 1.9), uj = SK.jalurSelang(s), dp = SK.jalurSelang(Math.min(1, s + 0.02)), tg = dp.clone().sub(uj).normalize();
    GX.jongkokRaih(riko, t + Math.sin(u * 9) * 0.02, { asal: [uj.x - 0.1, uj.z + 0.36], arah: -0.35, turun: 0.85, lihat: uj }); riko.root.visible = true; riko.root.updateMatrixWorld(true);
    telapak(riko, "L", uj.clone().add(v3(0, 0.014, 0)), tg, v3(0, -1, 0), "tunjuk", kutubBawah(riko, "L"), seg(u, 0.05, 0.35), 0.1); ekspresi(riko, "fokus", "tegang", (u - 1.4) / 0.5);
  }
  // G10 · Riko mendorong lemari bumbu dari belakang (menghadap kamera), Dia menarik dari samping; lubang terbuka
  function g10(t, u) {
    const k = seg(u, 0.25, 1.2); SK.setLemari(k); const lm = SK.lemari; lm.updateMatrixWorld(true); const lp = lm.getWorldPosition(v3()), pg = seg(u, 0.0, 0.25);
    diam(riko, t, lp.x, lp.z - 0.66, 0); diam(dia, t, lp.x - 0.6, lp.z + 0.2, P / 2 - 0.6);
    riko.J.perut.rotation.x += 0.28 * pg; riko.J.dada.rotation.x += 0.1 * pg; dia.J.perut.rotation.x -= 0.06 * pg;
    ["L", "R"].forEach((s, j) => { const sx = s === "L" ? 1 : -1; telapak(riko, s, v3(lp.x + sx * 0.13, 0.7 + 0.08 * j, lp.z - 0.29), v3(0, 1, 0.15).normalize(), v3(0, 0, 1), "buka", kutubBawah(riko, s), pg, 0.08);
      telapak(dia, s, v3(lp.x - 0.29, 0.7 + 0.08 * j, lp.z + 0.12 - sx * 0.09), v3(0, 1, 0.15).normalize(), v3(1, 0, 0), "buka", kutubBawah(dia, s), pg, 0.08); });
    riko.lihat(k > 0.98 ? LUB.clone() : lp.clone().add(v3(0, 0.6, 0))); dia.lihat(k > 0.98 ? LUB.clone() : lp.clone().add(v3(-0.1, 0.85, 0.45)));
    ekspresi(riko, u < 1.25 ? "ngos" : campur("ngos", "kaget", (u - 1.25) / 0.25)); ekspresi(dia, u < 1.25 ? "tegang" : campur("tegang", "heran", (u - 1.25) / 0.25));
  }
  // G11 · Bu Kos mengaduk dandang di kompor mawar, membeku, senyum kaku, mata melirik; bicara
  const BKW = [10.98, -0.3];
  function g11(t, u, ke) {
    diam(bukos, t, BKW[0], BKW[1], 0.2); PBW.updateMatrixWorld(true); const pc = PBW.getWorldPosition(v3());
    const aduk = u < 1.0 ? u * 7 : 7, beku = seg(u, 0.95, 1.1), tip = v3(pc.x + Math.cos(aduk) * 0.12, pc.y + 0.17 + 0.12 * beku, pc.z + Math.sin(aduk) * 0.1);
    const gp = tip.clone().add(v3(0.3, 0.26, 0.14).normalize().multiplyScalar(0.34)); irus.visible = true; irus.position.copy(gp); irus.quaternion.setFromUnitVectors(v3(0, 1, 0), tip.clone().sub(gp).normalize()); irus.updateMatrixWorld(true);
    genggam(bukos, "R", gp, v3(0, 1, 0).applyQuaternion(irus.quaternion), AK(bukos, 0, 0, 1), kutubBawah(bukos, "R"), 1); bukos.tangan("R", "santai", "genggam", 1);
    bukos.lihat(u < 1.0 ? tip : u < 2.4 ? ke : v3(9.8, 1.4, -0.7)); ekspresi(bukos, u < 1.0 ? "senyum" : campur("kaget", "senyumKaku", (u - 1.05) / 0.25));
  }
  // G12 · Riko mencabut selang cabang dari lubang, menggulungnya, melempar ke kardus
  const RK12 = [9.3, -1.15, 0.35], KRD = v3(8.55, 0, -0.55);
  function g12(t, u) {
    if (SK.selangCabang) SK.selangCabang.visible = false; taruh(kardus, KRD.x, 0, KRD.z, 0.3); diam(riko, t, RK12[0], RK12[1], RK12[2]);
    const ta = SK.jalurSelang(0), tarik = seg(u, 0.2, 0.7), gulung = seg(u, 0.8, 1.9), lempar = seg(u, 2.0, 2.5);
    const tgnR = RL(riko, -0.12, 1.0, 0.35), tgnL = RL(riko, 0.12, 1.0, 0.35), tengah = tgnR.clone().lerp(tgnL, 0.5);
    if (u < 2.0) { const uj = LUB.clone().lerp(tengah, tarik), aw = ta.clone().lerp(tengah, gulung * 0.97);
      bentukSelang([aw, aw.clone().lerp(uj, 0.33).setY(Math.max(0.03, lerp(0.03, uj.y, 0.3))), aw.clone().lerp(uj, 0.7).setY(lerp(0.03, uj.y, 0.75)), uj]); }
    const r = 0.05 + 0.07 * gulung; if (gulung > 0.02) { gulungan.visible = true; const p1 = KRD.clone().add(v3(0, 0.2, 0)), h = Math.sin(lempar * P) * 0.5; gulungan.position.copy(tengah.clone().lerp(p1, lempar)).add(v3(0, h, 0)); gulungan.rotation.set(0.3 + lempar * 5, RK12[2], 0); gulungan.scale.set(r, r, r); }
    const pg = u < 2.1 ? seg(u, 0.05, 0.2) : 1 - seg(u, 2.1, 2.35), pt = Math.sin(u * 12) * 0.05 * (gulung > 0 && gulung < 1 ? 1 : 0);
    if (u < 0.7) genggam(riko, "R", LUB.clone().lerp(tengah, tarik), v3(1, 0, 0), v3(0, -1, 0), kutubBawah(riko, "R"), pg);
    else { telapak(riko, "R", tgnR.clone().add(v3(0, pt, 0)).lerp(RL(riko, -0.25, 1.35, 0.55), lempar), AK(riko, 0.3, 0.4, 1), AK(riko, 0.6, 0, 0), "genggam", kutubBawah(riko, "R"), pg); telapak(riko, "L", tgnL.clone().add(v3(0, -pt, 0)), AK(riko, -0.3, 0.4, 1), AK(riko, -0.6, 0, 0), "genggam", kutubBawah(riko, "L"), pg * (1 - lempar)); }
    riko.J.dada.rotation.y += 0.35 * lempar; riko.lihat(u < 0.7 ? LUB : u < 2.0 ? tengah : u < 2.6 ? gulungan.position : RL(riko, 0.3, 1.4, 2.6)); ekspresi(riko, u < 2.5 ? "kesal" : campur("kesal", "nyengir", (u - 2.5) / 0.3));
  }
  // G13 · Bu Kos memanggul tabung baru di bahu kanan, berjalan lesu, keringat menetes
  function g13(t, s, x0, z0, arah) {
    bukos.root.visible = true; Gerak.jalan(bukos, s, { asal: [x0, z0], arah, gaya: "lesu" }); bukos.root.updateMatrixWorld(true);
    const bh = bukos.posisi("bahuR").add(AK(bukos, 0, 1, 0).multiplyScalar(0.17)).add(AK(bukos, 0, 0, -1).multiplyScalar(0.44)).add(AK(bukos, -1, 0, 0).multiplyScalar(0.03));
    taruh(tabungBaru, bh.x, bh.y, bh.z); tabungBaru.quaternion.copy(bukos.root.quaternion); tabungBaru.rotateX(P / 2 - 0.12); tabungBaru.updateMatrixWorld(true);
    genggam(bukos, "R", tabungBaru.localToWorld(tabungBaru.userData.pegangan.clone()), AK(bukos, 1, 0, 0), AK(bukos, 0, -1, 0), RL(bukos, -0.6, 0.8, 0.1), 1);
    bukos.J.dada.rotation.z -= 0.1; bukos.J.kepala.rotation.z += 0.12; keringat(bukos, s);
    bukos.lihat(RL(bukos, 0, 1.4, 2)); ekspresi(bukos, "capek"); bukos.st.mulutTambah = 0.15 + 0.1 * Math.abs(Math.sin(s * 5));
  }
  function keringat(k, s) { const kp = RL(k, 0, 1.62, 0.05); tetes.forEach((m, j) => { const f = (s * 0.8 + j * 0.33) % 1; m.visible = true; m.position.copy(kp).add(OF(k, (j - 1) * 0.09, 0.05 - f * 0.25, 0.1 - j * 0.02)); m.material.opacity = 0.85 * (1 - f); }); }

  // ---------------- teks & catatan ----------------
  const css = document.createElement("style"); css.textContent = `.ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}
    .ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul{font-size:min(9vw,5vh)!important}.ov.judul.kecil{top:7%!important;font-size:min(7.5vw,4.2vh)!important}
    .ov.ov.ov.sub{bottom:29%!important;font-size:min(6.6vw,3.7vh)!important}.pil{display:none!important}
    .catat{position:fixed;left:5%;right:5%;top:15.5%;z-index:21;pointer-events:none;text-align:center;opacity:0;line-height:1.25;font:800 min(5.6vw,3.15vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;text-shadow:0 .06em .16em rgba(0,0,0,1),0 0 .35em rgba(0,0,0,.85),0 0 .12em #000}`; document.head.appendChild(css);
  const CT = document.createElement("div"); CT.className = "catat"; document.body.appendChild(CT);
  const CATAT = [[T(13, 7), TA(13) + 0.3, "Didihkan dulu, tutup rapat,<br>diamkan ±1 jam"], [T(15, 0), TA(15) + 0.1, "Habiskan maks. 2 jam,<br>jangan dibiarkan semalaman"], [T(18, 8), T(19, 5), "⚠️ Selang cabang liar<br>= bahaya kebakaran"]];
  const kecil = (a, b, h) => [a, b, h, "judul kecil"];

  // ---------------- SHOT ----------------
  const PAGI = "pagi";
  const SHOT = [
    // 01 (v5c) "Gas Riko habis dua minggu. Gas dia? Nggak pernah habis."  ·  02 "Dia terancam diusir."  — teks hook = ucapan, per kalimat
    { t: 0.0, n: "01a HOOK Riko angkat tabungnya: enteng, digoyang (frame 0 sudah bergerak) + punch-in", w: "senja", m: "hangat", subjek: () => riko, tanpaSub: true, teks: [[0.0, T(1, 5) - 0.05, "Gas Riko habis<br>2 minggu.", "judul"]],
      a(s, t) { kTabung(riko, t, 0.95 + s * 1.05, TR, true); }, c: cs([8.05, 1.3, -0.2], [8.85, 1.0, -2.2], 26, [8.3, 1.22, -0.95], [8.88, 1.0, -2.2], 30) },
    { t: T(1, 5), n: "01b HOOK CU Dia ngotot angkat tabung KMR 2: berat banget", w: "senja", m: "hangat", subjek: () => dia, tanpaSub: true, teks: [[0.0, T(2, 0) - T(1, 5) - 0.05, "Gas dia?<br>NGGAK PERNAH habis.", "judul"]],
      a(s, t) { JAM_D.visible = false; GL.gepeng(dia, 0.965 + 0.015 * Math.sin(t * 38)); kTabung(dia, t, 1.75 + Math.min(s, 1.05) * 0.95, TD, false); ekspresi(dia, "ngotot"); const g = Math.sin(t * 38) * 0.025; dia.J.dada.rotation.z += g; dia.J.kepala.rotation.z -= g * 1.4; dia.J.kepala.rotation.x += 0.08; }, c: cs([7.5, 1.42, -0.62], [7.62, 1.28, -2.3], 28, [7.55, 1.36, -1.05], [7.62, 1.3, -2.3]) },
    { t: T(2, 0), n: "02 LEBAR Riko melirik kesal, Dia senyum santai di depan deretan tabung (tabung RIKO + selang ke lemari terlihat sekilas)", w: "senja", m: "hangat", lebar: true, subjek: () => riko, tanpaSub: true, teks: [[0.0, T(3, 0) - T(2, 0), "Dia terancam<br>DIUSIR.", "judul"]],
      a(s, t) { diam(riko, t, 8.3, -1.9, -0.45); TanganX.bersedekap(riko, seg(s, 0.05, 0.45)); riko.lihat(s < 0.35 ? RL(riko, 0, 1.3, 2) : kpl(dia)); riko.J.kepala.rotation.x -= 0.08 * seg(s, 0.35, 0.5); ekspresi(riko, "kalem", "kesal", (s - 0.3) / 0.3);
        dia.root.visible = true; GX.gestur(dia, t, "garuk", seg(s, 0.25, 0.6), { asal: [7.3, -1.95], arah: 0.3, u: s, s: "R" }); dia.root.updateMatrixWorld(true); dia.lihat(RL(dia, 0, 1.3, 2)); ekspresi(dia, "senyum", "nyengir", (s - 0.4) / 0.4); },
      c: cs([7.8, 1.5, -0.1], [7.8, 0.85, -2.4], 20, [7.8, 1.42, -0.4], [7.8, 0.85, -2.4], 22) },
    // 03 BU KOS "Pasti dia nyolong gasnya Riko!"
    { t: T(3, 0), n: "04 ORANG Bu Kos menunjuk pakai irus (agak rendah)", w: "senja", m: "hangat", bicara: () => bukos,
      a(s, t) { g1(t, s, 8.3, -0.75, -2.37); }, c: potret(bukos, "sedang", { sudut: 0.35, naik: -0.12 }) },
    // 04 "Tuduhan pertama: dia jarang masak. Salah. Tiap sore dia masak nasi."
    { t: T(4, 0), n: "05 ORANG Riko & Bu Kos bersedekap menatap dia (POV dia)", w: "senja", m: "hangat", subjek: () => riko, teks: [kecil(0.1, T(4, 5) - T(4, 0), "Tuduhan 1: jarang masak")],
      a(s, t) { const ke = v3(7.7, 1.25, -2.4); g2(riko, t, s, 7.35, -0.5, P + 0.25, ke, 1); g2(bukos, t, s, 8.05, -0.55, P - 0.25, ke, -1); irus.visible = false; }, c: cs([7.7, 1.25, -2.42], [7.7, 1.05, -0.5], 24, [7.7, 1.25, -2.3]) },
    { t: T(4, 5), n: "06 ORANG Dia menuang beras & menyalakan kompor (wajah dari samping meja)", w: "senja", m: "hangat", subjek: () => dia, teks: [kecil(0.0, 0.55, "✗ SALAH")],
      a(s, t) { g3(t, 0.4 + s * 1.45); }, c: cs([8.1, 1.4, -3.08], [6.78, 1.05, -2.69], 30, [7.95, 1.36, -3.05]) },
    // 05 "Tapi anehnya, kompornya cuma nyala lima menit. Pancinya dibawa masuk kamar. Pintunya dikunci."
    { t: T(5, 0), n: "07a BARANG jam dapur berputar 5 menit", w: "senja", m: "hangat", sisip: true, teks: [kecil(0.2, T(5, 2) - T(5, 0), "5 menit")],
      a(s, t) { JAM_D.userData.setWaktu(4, 5 + 5 * seg(s, 0.1, 0.9)); }, c: frontal(SK.titik.jamDapur, { tinggi: 0.6, tinggi1: 0.52, yaw: 0.1, mm: 50 }) },
    { t: T(5, 2), n: "07b ORANG Dia mematikan api (tombol kompor)", w: "senja", m: "hangat", subjek: () => dia,
      a(s, t) { kMatikan(t, 1.4 + s * 0.95); }, c: cs([7.75, 1.32, -3.08], [6.78, 1.02, -2.62], 34, [7.65, 1.28, -3.05]) },
    { t: T(5, 7), n: "08 LEBAR Dia membawa panci di teras (jembatan dapur -> kamar)", w: "senja", m: "hangat", lebar: true, subjek: () => dia, luncur: false,
      a(s, t) { kBawa(dia, t, 0.4 + s, -0.6, 0.95, -P / 2); }, c: ikutTokoh(dia, [-1.7, 1.45, 2.3], [-0.2, 1.0, 0], 30) },
    { t: T(5, 11), n: "09 ORANG pintu ditutup & dikunci di depan muka Riko", w: "senja", m: "hangat", subjek: () => riko,
      a(s, t) { g4(t, s); }, c: cs([DX + 0.75, 1.5, 2.1], [DX + 0.25, 1.25, 0.0], 30, [DX + 0.7, 1.45, 1.85]) },
    // 06 "Sejam kemudian, nasinya keluar. Mateng. Ngebul."
    { t: T(6, 0), n: "10 LEBAR pintu terbuka, Dia keluar membawa panci", w: "senja", m: "hangat", lebar: true, subjek: () => dia, teks: [kecil(0.05, 1.1, "1 jam kemudian")],
      a(s, t) { DAUN2.rotation.y = 1.75 * seg(s, 0.05, 0.5); kBawa(dia, t, 0.2 + s * 0.75, DX + 0.05, -1.05, 0, 0.9); GX.gestur(riko, t, "garuk", seg(s, 0.35, 0.75), { asal: [DX + 0.85, 0.55], arah: -1.2, u: s, s: "R" }); riko.root.visible = true; riko.root.updateMatrixWorld(true); riko.lihat(kpl(dia)); ekspresi(riko, "bingung", "heran", s / 0.6); },
      c: cs([DX - 0.75, 1.4, 2.3], [DX + 0.45, 1.0, -0.1], 28, [DX - 0.65, 1.38, 2.05]) },
    { t: T(6, 4), n: "11 BARANG tutup panci diangkat: mateng, ngebul", w: "senja", m: "hangat", sisip: true, tanpaZoom: true,
      a(s, t) { diam(dia, t, DX + 0.05, 0.65, 0.35); const p = RL(dia, 0.08, 0.86, 0.3); taruh(panci, p.x, p.y, p.z, 0.35); panci.userData.setIsi(1); pegangKuping(dia, 1, "L");
        const a = seg(s, 0.05, 0.45), tt = panci.userData.tutup; tt.position.set(-0.07 * a, panci.userData.H + 0.15 * a, 0.03 * a); tt.rotation.set(0.25 * a, 0, 0.55 * a); panci.updateMatrixWorld(true);
        const tb = tt.localToWorld(tt.userData.tombol.clone()); genggam(dia, "R", tb, AK(dia, 1, 0, 0), v3(0, -1, 0).applyQuaternion(tt.getWorldQuaternion(new T3.Quaternion())), kutubLuar(dia, "R"), seg(s, 0.0, 0.08));
        dia.lihat(p.clone().add(v3(0, 0.12, 0))); ekspresi(dia, "senyum"); UAP = [p.clone().add(v3(0, 0.16, 0)), 2 + s, 0.9 * seg(s, 0.3, 0.6)]; },
      c: (s, u) => { const p = RL(dia, 0.08, 0.86, 0.3); return frontal(p.add(v3(0, 0.3, 0)), { tinggi: 1.05, tinggi1: 0.92, yaw: 1.2, naik: 0.15, mm: 38 })(s, u); } },
    // 07 RIKO "Pasti ada rice cooker."
    { t: T(7, 0), n: "12 ORANG Riko menunjuk pintu kamar, menyipit (bicara)", w: "senja", m: "hangat", bicara: () => riko,
      a(s, t) { g5(t, s, DX + 0.9, 0.75, -2.27, v3(DX - 0.9, 1.4, 1.6)); }, c: potret(riko, "sedang", { sudut: 1.0 }) },
    // 08 "Kamarnya diperiksa. Nggak ada rice cooker. Colokannya cuma satu, buat cas HP."
    { t: T(8, 0), n: "13 LEBAR geledah kamar 2: laci & kolong kasur", w: "senja", m: "hangat", potong: true, geledah: true, lebar: true, subjek: () => riko, luncur: false,
      a(s, t) { g6(t, 0.3 + s * 1.5); }, c: cs([-1.9, 1.45, 1.35], [-1.35, 0.6, -1.9], 23, [-1.35, 1.32, 0.75], [-1.3, 0.62, -1.9], 25) },
    { t: T(8, 2), n: "14 ORANG Riko berdiri, angkat bahu: nggak ada", w: "senja", m: "hangat", potong: true, geledah: true, subjek: () => riko, luncur: false,
      a(s, t) { g6(t, 2.45 + s * 1.1); }, c: cs([-1.25, 1.35, 0.75], [-1.3, 1.05, -1.5], 26, [-1.25, 1.32, 0.5]) },
    { t: T(8, 6), n: "15 BARANG stopkontak cuma satu + charger HP", w: "senja", m: "hangat", potong: true, sisip: true, teks: [kecil(0.2, T(9, 0) - T(8, 6), "cuma 1 colokan")],
      a(s, t) { taruh(colokan, -1.25, 0.55, -3.19, 0); colokan.userData.cas.position.z = 0.08 * (1 - seg(s, 0.15, 0.4)); }, c: cs([-1.02, 0.75, -2.3], [-1.25, 0.5, -3.19], 40, [-1.17, 0.6, -2.8]) },
    // 09 "Selang dia dicek. Nggak nyambung ke mana-mana."
    { t: T(9, 0), n: "16 ORANG Bu Kos jongkok menelusuri selang DIA", w: "senja", m: "hangat", subjek: () => bukos, luncur: false,
      a(s, t) { g7(t, s * 1.4); }, c: cs([tb1.x - 0.5, 1.15, -0.49], [tb1.x - 0.05, 0.6, -2.74], 30) },
    { t: T(9, 3), n: "17 BARANG selang dia: tabung -> kompor saja", w: "senja", m: "hangat", sisip: true, subjek: () => bukos,
      a(s, t) { g7(t, 1.3 + s * 1.2); }, c: cs([7.0, 0.95, -1.35], [7.45, 0.5, -2.75], 32, [7.1, 0.9, -1.5]) },
    // 10 "Bu Kos kasih waktu seminggu. Ketahuan nyolong, angkat kaki."
    { t: T(10, 0), n: "18 ORANG Bu Kos menunjuk kertas 7 hari pakai irus", w: "senja", m: "hangat", subjek: () => bukos, teks: [kecil(0.5, T(10, 5) - T(10, 0), "7 hari")],
      a(s, t) { g8(t, s, v3(6.5, 1.4, 0.3)); }, c: (s, u) => { const c = cs([6.6, 1.5, 0.42], [6.38, 1.18, -1.25], 25, [6.57, 1.48, 0.25])(s, u), k = ss((s - 0.5) / 0.1); c.mm += 4 * k; c.l.y += 0.02 * k; return c; } },   // irus menghentak -> kamera tersentak masuk
    { t: T(10, 5), n: "19 ORANG Dia cuma senyum tipis", w: "senja", m: "hangat", subjek: () => dia,
      a(s, t) { dia.root.visible = true; GX.gestur(dia, t, "bahu", seg(s, 0.35, 0.7) * (1 - seg(s, 1.3, 1.7)), { asal: [7.3, -1.6], arah: 0.3, u: s }); dia.root.updateMatrixWorld(true); dia.lihat(RL(dia, 0.2, 1.4, 2)); ekspresi(dia, "kalem", "santai", (s - 0.3) / 0.4); }, c: potret(dia, "dekat", { sudut: -0.2 }) },
    // 11 "Hari keenam, Riko nyelonong masuk. Di kasur, ada yang lagi diselimutin. Lengkap sama bantal."
    { t: T(11, 0), n: "20 LEBAR Riko mengendap di teras ke kamar 2 (jembatan)", w: "senja", m: "hangat", lebar: true, subjek: () => riko, teks: [kecil(0.05, 1.2, "Hari ke-6")],
      a(s, t) { riko.root.visible = true; GX.endap(riko, 0.5 + s, { asal: [DX + 2.3, 0.95], arah: -P / 2, tengok: 1 }); riko.root.updateMatrixWorld(true); ekspresi(riko, "tegang"); },
      c: cs([DX + 2.6, 1.3, 4.2], [DX + 1.3, 0.8, 0.7], 30, [DX + 2.2, 1.3, 4.1], [DX + 0.9, 0.8, 0.7]) },
    { t: T(11, 5), n: "21 INTIP lewat kusen: gundukan berselimut di kasur", w: "senja", m: "hangat", depan: "kusen", sisip: true,
      a(s, t) { kasurPanci(KS); selimuti(1, KS.clone(), true); }, c: cs([DX + 0.1, 1.3, 0.75], [KS.x, 0.35, KS.z], 30, [DX + 0.05, 1.22, 0.2], [KS.x, 0.32, KS.z], 38) },
    { t: T(11, 11), n: "22 BARANG CU bantal di 'kepala' gundukan", w: "senja", m: "hangat", potong: true, sisip: true,
      a(s, t) { kasurPanci(KS); selimuti(1, KS.clone(), true); }, c: relP(KS, [0.5, 0.42, 0.88], [-0.22, 0.22, -0.05], 40, [0.44, 0.4, 0.78]) },
    // 12 "Selimutnya dibuka. Isinya, panci. Nasinya masih panas."
    { t: T(12, 0), n: "23 ORANG Riko menyibak selimut", w: "senja", m: "hangat", potong: true, subjek: () => riko, luncur: false,
      a(s, t) { kSibak(t, 2.0 + s * 1.4); }, c: relP(KS, [-0.35, 0.85, 1.45], [0.3, 0.42, -0.05], 32, [-0.3, 0.82, 1.3]) },
    { t: T(12, 2), n: "24 WOW panci + uap menyembur ke lensa", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { kasurPanci(KS); selimuti(0.05, KS.clone(), true); tutupLepas(0.35 + 0.65 * seg(s, 0.05, 0.75)); UAP = [KS.clone().add(v3(0, 0.2, 0)), 0.1 + s * 0.85, 1, true]; }, c: relP(KS, [0.95, 0.38, 0.55], [0, 0.55, 0], 28, [0.85, 0.36, 0.48]) },
    { t: T(12, 4), n: "25 ORANG Riko melongo", w: "senja", m: "hangat", potong: true, subjek: () => riko, luncur: false,
      a(s, t) { kMelongo(t, 0.45 + s * 1.0, RL(riko, -0.4, 1.0, 2.0)); UAP = [KS.clone().add(v3(0, 0.2, 0)), 1.2 + s, 0.8]; }, c: relP(KS, [-0.5, 0.92, 0.5], [0.62, 0.7, 0.03], 30, [-0.4, 0.9, 0.42]) },
    // 13 "Ternyata, panas yang udah masuk susah keluar. Ketahan selimut. Nasinya mateng sendiri, tanpa api."
    { t: T(13, 0), n: "26 BARANG panci berselimut: butir panas memantul di bawah selimut", w: "senja", m: "hangat", potong: true, sisip: true, teks: [kecil(0.8, T(13, 7) - T(13, 0), "panas ketahan")],
      a(s, t) { kasurPanci(KS); selimuti(1, KS.clone(), true); BUTIR = { pc: KS.clone(), h: BENTUK_P.h, r: 0.12 }; }, c: frontal(KS.clone().add(v3(0, 0.13, 0)), { tinggi: 0.85, tinggi1: 0.7, yaw: 0.25, naik: 0.12, mm: 50 }) },
    { t: T(13, 7), n: "27 BARANG nasi mengembang (atas) + 45–60 menit", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true, teks: [kecil(0.2, T(13, 12) - T(13, 7), "45–60 menit")],
      a(s, t) { kasurPanci(KS, false); panci.userData.tutup.visible = false; panci.userData.setIsi(0.15 + 0.85 * seg(s, 0.2, 2.0)); }, c: frontal(KS.clone().add(v3(0, 0.15, 0)), { tinggi: 0.5, tinggi1: 0.42, yaw: 0.3, naik: 1.05, mm: 50 }) },
    { t: T(13, 12), n: "28 BARANG kompor dia mati, tanpa api", w: "senja", m: "redup", sisip: true,
      a(s, t) { }, c: frontal(() => KOMd.localToWorld(v3(0, 0.05, 0.12)), { tinggi: 0.48, tinggi1: 0.4, yaw: -0.3, naik: 0.2, mm: 50 }) },
    // 14 (v5d) "Zaman perang, pemerintah Inggris nyuruh warganya masak begini. Pancinya dimasukin kotak isi jerami."  ("Bahan bakarnya dijatah." dipotong; kupon jatah tetap tampil)
    { t: T(14, 0), n: "29a KILAS sepia: poster HEMAT BAHAN BAKAR", w: "pagi", m: "kilas", sisip: true, teks: [kecil(0.3, T(14, 4) - T(14, 0), "Inggris, 1940-an")],
      a(s, t) { HAY.visible = true; HAYP.rotation.x = -1.9; HAY.userData.panci.visible = false; }, c: cs([-5.85, 1.62, 5.0], [-5.85, 1.02, 3.05], 30, [-5.85, 1.56, 4.65]) },
    { t: T(14, 4), n: "30 KILAS kupon jatah bahan bakar", w: "pagi", m: "kilas", sisip: true, tanpaZoom: true,
      a(s, t) { HAY.visible = true; HAYP.rotation.x = -1.9; HAY.userData.panci.visible = false; }, c: frontal(HAY.position.clone().add(v3(0.62, 0.05, 0.32)), { tinggi: 0.42, tinggi1: 0.36, yaw: 0.2, naik: 1.1, mm: 50 }) },
    { t: T(14, 8), n: "29b KILAS sepia: panci diturunkan ke peti jerami", w: "pagi", m: "kilas", sisip: true,
      a(s, t) { HAY.visible = true; HAYP.rotation.x = -1.9; ibuPanci(t, seg(s, 0.05, 0.85)); }, c: cs([-5.4, 1.5, 6.0], [-6.45, 0.75, 3.8], 30, [-5.5, 1.42, 5.6]) },
    { t: T(14, 10), n: "31 KILAS tutup peti jerami ditutup", w: "pagi", m: "kilas", sisip: true, tanpaZoom: true,
      a(s, t) { HAY.visible = true; ibuTutup(t, seg(s, 0.15, 1.05)); }, c: cs([-5.6, 1.5, 5.55], [-6.4, 0.6, 4.0], 30, [-5.65, 1.45, 5.3]) },
    // 15 "Gas dia awet. Dia nggak nyolong."
    { t: T(15, 0), n: "32 ORANG Dia angkat tabung lagi: berat, senyum (sudut lain)", w: "senja", m: "hangat", subjek: () => dia, teks: [kecil(1.1, T(16, 0) - T(15, 0), "✓ nggak nyolong")],
      a(s, t) { kTabung(dia, t, 1.2 + s * 1.0, TD, false); }, c: cs([7.95, 1.35, -0.7], [7.55, 1.0, -2.3], 27) },
    // 16 "Tapi tunggu. Riko ikut nyelimutin pancinya. Harusnya awet juga."
    { t: T(16, 0) - 0.15, n: "33 ORANG Riko di teras menoleh pelan (senja -> ungu)", w: "senja", w2: "senjaUngu", m: "hangat", m2: "redup", subjek: () => riko,
      a(s, t) { diam(riko, t, 1.7, 0.95, -0.5); riko.lihat(s < 0.4 ? RL(riko, -1.0, 1.3, 1.0) : RL(riko, 0.2, 1.35, 2.2)); ekspresi(riko, "kalem", "curiga", (s - 0.3) / 0.5); }, c: potret(riko, "dekat", { sudut: 0.15 }) },
    { t: T(16, 2), n: "34 ORANG Riko menyelimuti pancinya di kamar 3", w: "senjaUngu", m: "redup", subjek: () => riko,
      a(s, t) { kRikoSelimut(t, 0.35 + s * 1.3); }, c: relP(KS3, [-0.55, 0.85, 1.55], [0.0, 0.52, -0.25], 34) },
    { t: T(16, 6), n: "35 BARANG panci Riko berselimut, Riko mengangguk yakin", w: "senjaUngu", m: "redup", subjek: () => riko,
      a(s, t) { kRikoSelimut(t, 3.0 + s * 0.7); }, c: relP(KS3, [-0.7, 0.7, 1.25], [0.05, 0.42, -0.25], 34, [-0.62, 0.66, 1.12]) },
    // 17 "Seminggu, tabungnya kosong lagi."
    { t: T(17, 0), n: "36 ORANG Riko angkat tabungnya lagi: enteng (callback, sudut samping)", w: "senjaUngu", m: "redup", subjek: () => riko, teks: [kecil(0.05, 0.9, "seminggu")],
      a(s, t) { kTabung(riko, t, 0.75 + s * 1.2, TR, true); }, c: cs([8.4, 1.2, -0.95], [9.0, 0.95, -2.3], 28) },
    // 18 "Selangnya ditelusuri. Dari tabung Riko, ke belakang lemari. Nembus tembok."
    { t: T(18, 0), n: "37 ORANG malam: Riko menelusuri selang dari sambungan T tabung RIKO", w: "malam", m: "malam", subjek: () => riko,
      a(s, t) { g9(t, s); }, c: cs([8.65, 0.8, -1.05], [9.15, 0.5, -2.4], 28, [8.7, 0.78, -1.15]) },
    { t: T(18, 5), n: "38 ORANG Riko & Dia menggeser lemari bumbu", w: "malam", m: "malam", subjek: () => riko,
      a(s, t) { g10(t, s); }, c: cs([9.4, 1.5, -0.3], [9.3, 0.8, -1.6], 19, [9.38, 1.5, -0.15]) },
    { t: T(18, 8), n: "39 BARANG lubang di tembok, selang masuk", w: "malam", m: "malam", sisip: true, lemari: 1,
      a(s, t) { }, c: frontal(LUB.clone().add(v3(-0.05, 0.05, 0)), { tinggi: 0.6, tinggi1: 0.45, yaw: -P / 2 - 0.35, naik: 0.25, mm: 45 }) },
    // 19 "Ujungnya, di kompor warung nasi Bu Kos."
    { t: T(19, 0), n: "40 BARANG sisi warung: selang merayap -> kompor mawar, api besar", w: "malam", m: "malam", sisip: true, lemari: 1, luncur: false,
      a(s, t) { g11(t, 0.2 + s * 0.3, v3(10.4, 1.1, -0.6)); }, c: cs([11.5, 0.75, -2.5], [10.3, 0.45, -1.2], 24, [11.35, 1.3, -1.55], [10.42, 0.95, -0.55], 26) },
    // 20 BU KOS "Itu… selang lama."
    { t: T(20, 0) - 0.25, n: "41 ORANG Bu Kos membeku, senyum kaku (sudut atas)", w: "malam", m: "malam", lemari: 1, bicara: () => bukos,
      a(s, t) { g11(t, 0.75 + s * 1.0, v3(11.6, 1.6, 1.2)); }, c: cs([11.7, 2.15, 0.2], [10.95, 1.3, -0.3], 30, [11.62, 2.1, 0.12]) },
    // 21 "Pantes nuduhnya paling kenceng."
    { t: T(21, 0), n: "42 ORANG Riko & Dia di jendela loket menatap Bu Kos", w: "malam", m: "malam", subjek: () => riko,
      a(s, t) { g11(t, 2.2 + s, kpl(riko)); diam(riko, t, 9.74, -0.9, P / 2 - 0.1); TanganX.bersedekap(riko, seg(s, 0.05, 0.5)); diam(dia, t, 9.72, -0.5, P / 2 + 0.2); riko.lihat(kpl(bukos)); dia.lihat(kpl(bukos)); ekspresi(riko, "sipit"); ekspresi(dia, "kalem"); dia.J.kepala.rotation.y += 0.18 * Math.sin(s * 7) * seg(s, 0.4, 0.8); },
      c: cs([11.05, 1.28, -1.4], [9.8, 1.3, -0.72], 30, [10.95, 1.28, -1.3]) },
    // 22 "Hari ketujuh, yang angkat kaki bukan dia. Tapi selang cabangnya."
    { t: T(22, 0), n: "43 LEBAR pagi: Dia santai menyelimuti panci di teras", w: PAGI, m: "cerah", lebar: true, subjek: () => dia, lemari: 1, teks: [kecil(0.05, 1.3, "Hari ke-7")],
      a(s, t) { kSelimut(dia, t, 1.7 + s * 0.8, v3(DX + 1.2, 0, 0.75), { bantal: false, e1: "hangat" }); }, c: cs([DX + 2.5, 1.4, 3.5], [DX + 1.2, 0.45, 0.6], 30, [DX + 2.3, 1.35, 3.2]) },
    { t: T(22, 7), n: "44 ORANG Riko mencabut, menggulung, melempar selang cabang", w: PAGI, m: "cerah", lemari: 1, subjek: () => riko, luncur: false,
      a(s, t) { g12(t, 0.1 + s * 2.1); }, c: cs([8.95, 1.3, -0.1], [9.2, 0.85, -1.3], 24) },
    // 23 "Tabung Riko? Sekarang Bu Kos yang beliin."
    { t: T(23, 0), n: "45 ORANG Bu Kos memanggul tabung baru, keringetan", w: PAGI, m: "cerah", lemari: 1, subjek: () => bukos, luncur: false,
      a(s, t) { g13(t, 0.3 + s, 12.4, 2.6, -P / 2); }, c: ikutTokoh(bukos, [-1.1, 1.45, -1.55], [-0.15, 1.2, 0], 28) },
    { t: T(23, 2), n: "46 LEBAR dapur: Bu Kos capek, Riko & Dia nyengir", w: PAGI, m: "cerah", lemari: 1, lebar: true, subjek: () => bukos,
      a(s, t) { diam(bukos, t, 8.85, -2.15, 0.25); GX.gestur(bukos, t, "pelipis", seg(s, 0.1, 0.4), { asal: [8.85, -2.15], arah: 0.25, u: s, s: "L" }); bukos.root.updateMatrixWorld(true); bukos.lihat(RL(bukos, 0, 1.4, 2)); ekspresi(bukos, "capek"); keringat(bukos, s);
        riko.root.visible = true; GL.terbungkuk(riko, t, Math.max(0, s - 0.15), { asal: [7.6, -1.35], arah: 0.6 }); { const b2 = seg(s, 0.45, 0.8); riko.J.perut.rotation.x -= 0.6 * b2; riko.J.dada.rotation.x -= 0.15 * b2; riko.J.kepala.rotation.x -= 0.2 * b2; } riko.root.updateMatrixWorld(true);   /* bungkuk dangkal: kepala besar tak "terlipat", wajah tertawa tetap ke kamera */ diam(dia, t, 7.05, -1.65, 0.5); dia.lihat(RL(dia, 0, 1.4, 2)); ekspresi(dia, "hangat"); },
      c: cs([7.55, 1.45, -0.2], [7.85, 0.92, -1.9], 17, [7.55, 1.5, -0.05]) }
  ];
  const DUR = TA(23) + 0.4;

  // ---------------- lapis bersama: lip-sync penutur dialog + gerak kamera pelan ----------------
  const BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_SELIMUT }), PENUTUR = [[riko, "Riko"], [bukos, "Bu Kos"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });

  // ---------------- ikon komik kecil ----------------
  const kp = (k) => () => (k.root.visible ? [{ p: kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  const EFEK = [
        { t: T(5, 11) + 0.55, d: 0.8, jenis: "ikon", teks: "!", di: kp(riko) },
    { t: T(8, 2) + 0.3, d: 1.0, jenis: "ikon", teks: "?", di: kp(riko) },
    { t: T(9, 3) + 0.6, d: 1.0, jenis: "ikon", teks: "?", di: kp(bukos) },
    { t: T(10, 0) + 0.45, d: 0.9, jenis: "ikon", teks: "!", di: kp(bukos) },
    { t: T(11, 11) + 0.2, d: 1.0, jenis: "ikon", teks: "?", di: kp(riko) },
    { t: T(12, 4) + 0.1, d: 0.9, jenis: "ikon", teks: "!", di: kp(riko) },
    { t: T(17, 0) + 1.1, d: 1.0, jenis: "ikon", teks: "keringat", di: kp(riko) },
    { t: T(18, 5) + 1.1, d: 0.9, jenis: "ikon", teks: "!", di: kp(riko) },
    { t: T(20, 0), d: 1.3, jenis: "ikon", teks: "keringat", di: kp(bukos) }
  ];

  K.mulai({
    nama: "SelimutPanci", DUR, SHOT, BENDA,
    GRADE: { cerah: { sat: 0.94, kon: 1.0, suhu: 0.03, exp: 1.02, vig: 0.14 }, hangat: { sat: 0.95, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.24 }, redup: { sat: 0.86, kon: 1.05, suhu: -0.02, exp: 0.96, vig: 0.32 } },
    env: ["pagi", "senja", "senjaUngu", "malam"], KATA,
    LUNCUR: 0.55, SUB: { kata: 2, kapital: false }, EFEK,
    KUNING: new Set(["HABIS", "KOSONG", "DIUSIR", "NYOLONG", "SALAH", "LIMA", "DIKUNCI", "MATENG", "NGEBUL", "RICE", "COOKER", "SATU", "SEMINGGU", "KEENAM", "DISELIMUTIN", "BANTAL", "PANCI", "PANAS", "SELIMUT", "API", "INGGRIS", "DIJATAH", "JERAMI", "AWET", "TUNGGU", "LAGI", "SELANGNYA", "TEMBOK", "WARUNG", "LAMA", "KENCENG", "KETUJUH", "CABANGNYA", "BELIIN"]),
    reset(t, sh) {
      SK.setPotong(!!sh.potong); SK.setLampu(sh.w === "pagi" ? 0.6 : 1); SK.setLemari(sh.lemari || 0); SK.lemariK2.visible = !sh.geledah;
      SK.kompor.forEach((k) => k.userData.setApi(0)); SK.kompor[2].userData.setApi(sh.w === "malam" ? 0 : 0); TB.forEach((tb, i) => { tb.position.copy(TB_ASAL[i][0]); tb.rotation.set(0, TB_ASAL[i][1], 0); });
      SELANG.forEach((o) => (o.visible = true)); if (SK.selangCabang) SK.selangCabang.visible = !(sh.t0 >= T(22, 7));
      DAUN2.rotation.y = 1.75; gagang.rotation.z = 0; JAM_D.visible = true; laci.position.z = 0.205; JAM_D.userData.setWaktu(4, 5); HAYP.rotation.x = 0; HAY.userData.panci.position.y = 0.33; HAY.userData.panci.visible = true; HAY.userData.panci.rotation.y = 0; kaos.rotation.set(0, 0, 0);
      panci.userData.tutup.rotation.set(0, 0, 0); panci.userData.setTutup(0); panci.userData.setIsi(1); panci.userData.tutup.visible = true; gelas.userData.isi.scale.y = 1; kertas.userData.setCoret(0);
      UAP = null; BUTIR = null; NEMPEL = [];
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) {
      NEMPEL.forEach(([k, s, o, op]) => GX.pegang(k, s, o, op));
      SK.update(t); if (UAP && UAP[3]) uapW.update(t, UAP[0], UAP[1] * 0.7, 1); else uapW.update(t, SK.titik.komporWarung, 2, 0.75);
      if (UAP) uap.update(t, UAP[0], UAP[1], UAP[2]); else uap.update(t, v3(0, -9, 0), 0, 0);
      if (UAP && UAP[3]) uapX.update(t + 0.37, UAP[0].clone().add(v3(0.03, 0.04, -0.02)), Math.max(0, UAP[1] - 0.12), 1); else uapX.update(t, v3(0, -9, 0), 0, 0);   // lapis semburan ke-3 (WOW)
      if (BUTIR) { const { pc, h, r } = BUTIR; PANAS.visible = true;
        PANAS.children.forEach((sp, i) => { const f = (t * 0.55 + i * 0.137) % 1, a = i * 2.39996 + t * 0.4, tri = f < 0.5 ? f * 2 : 2 - f * 2, rr = r * (0.35 + 0.55 * ((i * 0.618) % 1));
          sp.position.set(pc.x + Math.cos(a) * rr, pc.y + 0.06 + tri * (h - 0.04), pc.z + Math.sin(a) * rr * 0.9); sp.material.opacity = 0.55 + 0.45 * (tri > 0.92 ? 1 : tri); sp.scale.setScalar(tri > 0.92 ? 0.05 : 0.035); }); }
      const c = CATAT.find(([a, b]) => t >= a && t < b); if (c) { if (CT.dataset.k !== c[2]) { CT.dataset.k = c[2]; CT.innerHTML = c[2]; } CT.style.opacity = seg(t, c[0], c[0] + 0.25) * (1 - seg(t, c[1] - 0.25, c[1])) * 0.92; } else CT.style.opacity = 0;
    },
    awal: 0.6
  });
})();
