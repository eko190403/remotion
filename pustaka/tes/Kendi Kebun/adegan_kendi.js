/* KENDI KEBUN v5 — gaya @jadi_gini_ya (narator dominan, Pola A). 9:16, 115,6 dtk. Waktu shot dikunci ke kata VO (vo/kata.json).
   Set = SetKampung.kebunKendi: pagar bambu di x 0 sepanjang z; x > 0 kebun Mbah Darsih (8 kendi berbatu, 12 cabai), x < 0 kebun Ujang (pompa di (-3.7, 1.25)).
   Kartu gerak lab dipakai ulang lewat BINGKAI lokal: koordinat lab (tokoh di asal menghadap +Z) -> world (geser + putar yaw).
   Arsip v4: adegan_kendi_v4_arsip.js */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, add, tk, kepala, CAM, RL, frontal, potret } = K;
  const P = Math.PI, GL = GerakLucu, GX = GerakX, PR = Properti;
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const bingkai = (ox, oz, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), d = (x, y, z) => v3(x * c + z * s, y, -x * s + z * c);
    return { yaw, d, p: (x, y, z) => d(x, y, z).add(v3(ox, 0, oz)), asal: (x, z) => { const q = d(x, 0, z); return [q.x + ox, q.z + oz]; } }; };

  // ---------------- SET ----------------
  const OPS = { pompaNyala: false }, SK = SetKampung.kebunKendi(scene, v3(0, 0, 0), OPS);
  const HOLE = v3(3.6, 0, 0.4);   // lubang kendi hook (baris depan, ujung kebun Mbah)
  const cabaiTambah = []; for (const z of [0.4, -0.9]) { const c = PR.tanamanCabai({ seed: 77 + z * 10, tinggi: 0.56 }); c.position.set(4.05, 0, z); c.rotation.y = 1.3 + z; add(c, "cabai"); cabaiTambah.push(c); }   /* 10 + 2 = 12 batang (naskah) */
  const tanahMbah = PR.tanahKering({ w: 4.45, d: 6.0, retak: 0 }); tanahMbah.position.set(2.27, 0.008, 0.2); scene.add(tanahMbah);   // kebun Mbah gembur-lembap (kendi bekerja); kebun Ujang tetap retak
  const F1 = bingkai(3.6, -0.9, 0), F2 = bingkai(3.6, -0.16, 0), F3 = bingkai(3.2, -1.93, P), F5 = bingkai(-3.44, 0.83, 0.6), F6 = bingkai(-1.9, -0.35, 0), F8 = bingkai(1.01, -0.02, 0), F9 = bingkai(-0.35, -0.02, P / 2);
  SK.baleKendi.glasir.position.set(0.06, 0.52, 0.25); SK.baleKendi.kusam.visible = false; SK.grup.updateMatrixWorld(true);
  const KG = SK.baleKendi.glasir.getWorldPosition(v3(0, 0, 0)), AT = KG.y; SK.baleKendi.glasir.visible = false;   // diganti kGl (benda dunia, bisa diangkat Mbah)
  const kendiC = SK.kendi[4], akarC = PR.akarKendi(); kendiC.add(akarC);   // kendi yang dicabut Ujang (baris depan, dekat pagar)
  const SELANG0 = [v3(-3.55, 0.54, 1.45), v3(-3.3, 0.02, 1.6), v3(-2.2, 0.012, 1.2), v3(-1.4, 0.012, 0.6), v3(-1.1, 0.012, -0.2)], UJUNG_SELANG = SELANG0[4].clone(), ARAH_SELANG = SELANG0[4].clone().sub(SELANG0[3]).normalize();
  let selangDiubah = false;

  // ---------------- PROPERTI ----------------
  const cangkul = add(PR.cangkul(), "cangkul"), bongkah = add(PR.bongkah(12), "bongkah");
  const kendiH = add(PR.kendi(), "kendi"), gH = add(PR.gundukan(), "gundukan"), bH = add(PR.batu({ seed: 9 }), "batu"), kB = add(PR.kendi(), "kendi kusam");
  const kGl = add(PR.kendi({ glasir: true }), "kendi mengilap");   // PETUNJUK: kendi air minum di bale (dibayar di "Oh iya")
  const gayung = add(PR.gayung(), "gayung"), airM = new T3.MeshStandardMaterial({ color: lin("#a8dcff"), transparent: true, opacity: 0.7, roughness: 0.1 });
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 8), airM), "aliran"); aliran.userData.tanpaGaris = true;
  const gelas = add(new T3.Group(), "gelas"); let isiGelas; { const g = new T3.Mesh(new T3.CylinderGeometry(0.03, 0.026, 0.08, 14), new T3.MeshStandardMaterial({ color: lin("#f2ece0"), roughness: 0.3, transparent: true, opacity: 0.85 })); g.position.y = 0.04; gelas.add(g);
    isiGelas = new T3.Mesh(new T3.CircleGeometry(0.027, 14), new T3.MeshStandardMaterial({ color: lin("#8a4a1a"), roughness: 0.2 })); isiGelas.rotation.x = -P / 2; isiGelas.position.y = 0.065; gelas.add(isiGelas); }
  const ember = add(PR.ember({ warna: "#d8503a" }), "timba"); ember.scale.setScalar(0.75);
  const ember2 = add(PR.ember({ warna: "#2a8ad8" }), "ember kedua"); ember2.scale.setScalar(0.75);
  const taliM = new T3.MeshStandardMaterial({ color: lin("#c8b080"), roughness: 0.9 }), taliA = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 1, 6), taliM), "tali"), taliB = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 1, 6), taliM), "tali");
  const pancar = add(PR.selang([v3(0, 0, 0), v3(0, 0, 1)]), "pancaran"); pancar.material = new T3.MeshStandardMaterial({ color: lin("#cdeeff"), roughness: 0.05, transparent: true, opacity: 0.75 }); pancar.castShadow = false;
  const tetesAir = []; for (let i = 0; i < 26; i++) { const d = add(new T3.Mesh(new T3.SphereGeometry(0.012, 6, 5), new T3.MeshStandardMaterial({ color: lin("#bfe6ff"), roughness: 0.1, transparent: true, opacity: 0.85 })), "tetes"); d.userData.tanpaGaris = true; tetesAir.push(d); }
  const keringat = [0, 1, 2].map(() => { const d = add(new T3.Mesh(new T3.SphereGeometry(0.009, 8, 6), new T3.MeshStandardMaterial({ color: lin("#d8f0ff"), roughness: 0.05, transparent: true, opacity: 0.9 })), "keringat"); d.scale.y = 1.5; d.userData.tanpaGaris = true; return d; });
  const udara = [0, 1, 2, 3, 4].map(() => { const d = add(new T3.Mesh(new T3.SphereGeometry(0.03, 10, 8), new T3.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.5, depthWrite: false })), "udara"); d.userData.tanpaGaris = true; return d; });
  const tetesAkhir = add(new T3.Mesh(new T3.SphereGeometry(0.014, 8, 6), new T3.MeshStandardMaterial({ color: lin("#bfe6ff"), roughness: 0.1 })), "tetes terakhir"); tetesAkhir.userData.tanpaGaris = true;
  const gerobak = add(PR.gerobakSayur(), "gerobak sayur");
  // studio potongan (jauh di z 30, diangkat 3 m): dinding tanah penampang, kendi belah kusam (rembes + akar) & glasir (tertahan), cabai di atas. TANPA label (gaya Jadi Gini).
  const DG = add(new T3.Group(), "potongan"), DY = 3, DZ = 30, DS = 2.2, TANAH_Y = 0.05 + 0.29 * DS;
  { const tx = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#fff1cf"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(240,190,90,.22)"; for (let y = 8; y < 512; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 512; x += 16) { g.beginPath(); g.arc(x, y, 3.2, 0, P * 2); g.fill(); } const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(4, 3); return t; })();
    const bd = new T3.Mesh(new T3.PlaneGeometry(9, 7), new T3.MeshBasicMaterial({ map: tx })); bd.position.set(0.5, 2.2, DZ - 1.4); bd.userData.tanpaGaris = true; DG.add(bd);
    const tnTx = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#7a4a26"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${acak(i, 1) > 0.5 ? "40,22,10" : "160,110,60"},${0.25 + acak(i, 2) * 0.3})`; g.fillRect(acak(i, 3) * 512, acak(i, 4) * 256, 2 + acak(i, 5) * 4, 2 + acak(i, 6) * 3); } g.fillStyle = "#5a3418"; g.fillRect(0, 0, 512, 10); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; })();
    const tn = new T3.Mesh(new T3.BoxGeometry(3.6, TANAH_Y + 1.2, 0.66), new T3.MeshStandardMaterial({ map: tnTx, roughness: 0.95 })); tn.position.set(0.55, (TANAH_Y - 1.2) / 2, DZ - 0.67); DG.add(tn); }
  const dKusam = PR.kendiPotong(), dGlasir = PR.kendiPotong({ glasir: true }), akarD = PR.akarKendi(); dKusam.add(akarD); akarD.userData.set(1);
  akarD.children.forEach((c) => { c.geometry.computeBoundingSphere(); if (c.position.z + c.geometry.boundingSphere.center.z > 0.0 || c.geometry.type !== "TubeGeometry") c.visible = false; });
  dKusam.scale.setScalar(DS); dKusam.position.set(0, 0.05, DZ); dGlasir.scale.setScalar(DS); dGlasir.position.set(1.1, 0.05, DZ); DG.add(dKusam, dGlasir);
  const cabaiD = PR.tanamanCabai({ seed: 5, tinggi: 0.62 }); cabaiD.position.set(0.42, TANAH_Y, DZ - 0.45); DG.add(cabaiD);
  const gelapkanBatu = (o) => o.traverse((m) => { if (m.isMesh && m.material && m.material.color) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.55); } }); gelapkanBatu(bH); SK.batu.forEach(gelapkanBatu);
  DG.position.y = DY;
  const potongan = (t) => { DG.visible = true; for (const d of [dKusam, dGlasir]) { d.userData.setAir(0.8); d.userData.setRembes(t, 1); } };
  const BENDA = [cangkul, bongkah, kendiH, gH, bH, kB, kGl, gayung, aliran, gelas, ember, ember2, taliA, taliB, pancar, ...tetesAir, ...keringat, ...udara, tetesAkhir, gerobak, DG];

  // ---------------- TOKOH ----------------
  const mbah = tk("mbah_sumi"), ujang = tk("ujang"), sayur = tk("warga_caping"); mbah.D.label = "Mbah Darsih"; sayur.D.label = "Tukang sayur";
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.18 }),
    lelah: Object.assign({}, E0, { alis: -0.15, kelopak: 0.45, senyum: -0.1, buka: 0.22, lebar: 0.5 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    lesu: Object.assign({}, E.sedih, { kelopak: 0.55, senyum: -0.5 }),
    bingung: Object.assign({}, E0, { alis: -0.22, alisT: 0.015, miring: 0.9, kelopak: 0.12, pupil: 0.85, senyum: -0.25, buka: 0.25, lebar: 0.4 }),
    geli: Object.assign({}, E.senang, { alis: 0.08, miring: 0.35, kelopak: 0.42, buka: 0.12, senyum: 0.8 }),
    tahanTawa: Object.assign({}, E.senang, { alis: -0.1, miring: 0.2, kelopak: 0.55, buka: 0.0, senyum: 0.9, lebar: 0.2 }),
    panik: Object.assign({}, E.kaget, { alis: -0.35, alisT: 0.02, buka: 0.55, senyum: -0.35, pupil: 0.75 }),
    terpana: Object.assign({}, E.kaget, { buka: 0.45, kelopak: 0.05, pupil: 0.8, senyum: 0.05 }),
    berat: Object.assign({}, E0, { alis: 0.25, kelopak: 0.6, senyum: -0.3, buka: 0.15, lebar: 0.7 }),
    puas: Object.assign({}, E.senang, { kelopak: 0.45, senyum: 0.55, buka: 0.0 })
  };
  const ek = (n) => (typeof n === "string" ? E[n] : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), AV = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const garis = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  const diam = (k, t, asal, arah) => { k.root.visible = true; Gerak.diam(k, t + asal[0] * 3, { asal, arah: arah || 0 }); };
  function bungkuk(k, t, o, w) {
    k.root.visible = true; Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.015 * Math.max(0, w) + (o.lutut || 0);
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.05; St.kaki.R.x = -LD - 0.05; St.kaki.L.z = 0.08; St.kaki.R.z = -0.08;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  const celingukan = (k, u, a, b) => { if (u > a && u < b) k.J.kepala.rotation.y += 0.7 * Math.sin(((u - a) / (b - a)) * P * 2) * ss((u - a) / 0.15) * ss((b - u) / 0.15); };
  const tunjuk = (k, s, ke, w) => { const bh = k.posisi(s === "R" ? "bahuR" : "bahuL"), ar = ke.clone().sub(bh).normalize(), n = v3(0, -1, 0).addScaledVector(ar, ar.y).normalize(); telapak(k, s, bh.clone().addScaledVector(ar, 0.44), ar, n, "tunjuk", s === "R" ? kutub(k, "R") : kutub(k, "L"), w); };
  const mulutKendi = (kd) => kd.localToWorld(v3(0, 0.34, 0));
  const mulutTokoh = (k) => { const R0 = k.U.kepalaR * (k.D.skala || 1); return k.posisi("kepala").add(AV(k, 0, 0.3 * R0, 1.12 * R0)); };

  // ---------------- AKSI ----------------
  function aksiCangkul(t, u) {   // F1: angkat pelan -> hantam cepat, bongkah terlempar
    cangkul.visible = bongkah.visible = true;
    const Tc = 1.35, c = (u % Tc) / Tc, nAyun = Math.floor(u / Tc), th = c < 0.55 ? 2.0 + (0.85 - 2.0) * ss(c / 0.55) : c < 0.68 ? 0.85 + 1.15 * ((c - 0.55) / 0.13) ** 2 : 2.0, g = (th - 0.85) / 1.15;
    bungkuk(mbah, t, { asal: F1.asal(0, 0), arah: F1.yaw }, -0.15 + 0.75 * g);
    cangkul.position.copy(RL(mbah, 0, 1.0, 0.12).lerp(RL(mbah, 0, 0.62, 0.32), g)); cangkul.rotation.set(th, F1.yaw, 0, "YXZ"); cangkul.updateMatrixWorld(true);
    const arah = F1.d(0, Math.cos(th), Math.sin(th)), hadap = F1.d(0, -Math.sin(th), Math.cos(th));
    genggam(mbah, "L", cangkul.localToWorld(v3(0, 0.1, 0)), arah, hadap, kutubBawah(mbah, "L")); genggam(mbah, "R", cangkul.localToWorld(v3(0, 0.42, 0)), arah, hadap, kutubBawah(mbah, "R"));
    const mata = cangkul.localToWorld(v3(0, 1.1, 0.12));
    bongkah.children.forEach((b, j) => { const tau = (c - 0.68) * Tc; b.visible = c > 0.68 && tau < 0.5; const a = acak(j, nAyun) * P * 2, vv = 0.6 + acak(j, 4); b.position.set(mata.x + Math.cos(a) * vv * 0.5 * tau, 0.02 + vv * 1.6 * tau - 4.9 * tau * tau, mata.z + Math.sin(a) * vv * 0.4 * tau); if (b.position.y < 0.01) b.position.y = 0.01; b.rotation.set(tau * 12, tau * 8, 0); });
    ekspresi(mbah, EX.fokus); mbah.lihat(F1.p(0, 0, 1.25));
  }
  function aksiKubur(t, u) {   // F2: kendi dipegang di leher, diturunkan, dilepas jatuh ke lubang (u 1,35), tegak, tepuk debu, puas
    kendiH.visible = gH.visible = true; gH.position.copy(HOLE); gH.userData.set(ss((u - 1.6) / 0.3) * 0.35);
    const turun = ss((u - 0.2) / 1.1), jatuh = cl((u - 1.35) / 0.22, 0, 1), yLepas = 0.22;
    kendiH.position.set(HOLE.x, u < 1.35 ? 0.42 - (0.42 - yLepas) * turun : yLepas - (yLepas + 0.26) * jatuh * jatuh, HOLE.z); kendiH.rotation.set(0, 0, 0.05 * Math.sin(jatuh * 9) * (1 - jatuh)); kendiH.updateMatrixWorld(true);
    const tegak = ss((u - 1.6) / 0.5); bungkuk(mbah, t, { asal: F2.asal(0, -0.06), arah: F2.yaw }, 0.35 + 0.95 * turun - 1.1 * tegak);
    const lepas = ss((u - 1.3) / 0.12), leher = kendiH.localToWorld(v3(0, 0.29, 0));
    if (lepas < 1) { genggam(mbah, "L", leher.clone().add(F2.d(0.045, 0, 0)), v3(0, 1, 0), F2.d(-1, 0, 0), kutubBawah(mbah, "L"), 1 - lepas); genggam(mbah, "R", leher.clone().add(F2.d(-0.045, 0, 0)), v3(0, 1, 0), F2.d(1, 0, 0), kutubBawah(mbah, "R"), 1 - lepas); }
    const tp = ss((u - 1.95) / 0.25) * (1 - ss((u - 3.35) / 0.3));
    if (tp > 0) { const buka = 0.035 + 0.05 * Math.abs(Math.sin((u - 2.0) * 9)), c = RL(mbah, 0, mbah.U.pinggul + 0.32, 0.3);
      telapak(mbah, "L", c.clone().add(AV(mbah, buka, 0, 0)), AK(mbah, 0.1, 0.5, 1), AK(mbah, -1, 0, 0), "buka", kutubBawah(mbah, "L"), tp, 0.07);
      telapak(mbah, "R", c.clone().add(AV(mbah, -buka, 0, 0)), AK(mbah, -0.1, 0.5, 1), AK(mbah, 1, 0, 0), "buka", kutubBawah(mbah, "R"), tp, 0.07); }
    ekspresi(mbah, u < 2.2 ? EX.fokus : campur(EX.fokus, EX.puas, (u - 2.2) / 0.5)); mbah.lihat(u < 1.7 ? leher : HOLE);
  }
  function aksiPilih(t, u) {   // bale (F3): telapak membelai kendi mengilap (0,3–1,6)
    kB.visible = true; diam(mbah, t, F3.asal(0, -0.05), F3.yaw); kB.position.copy(F3.p(-0.24, AT, 0.42)); kB.rotation.set(0, F3.yaw, 0);
    const sentuh = ss((u - 0.3) / 0.4) * (1 - ss((u - 1.6) / 0.3));
    if (sentuh > 0) telapak(mbah, "L", KG.clone().add(F3.d(0, 0.24, 0.1)), F3.d(0, -0.3, -1).normalize(), F3.d(0, -1, 0.3).normalize(), "santai", kutubBawah(mbah, "L"), sentuh, 0.08);
    ekspresi(mbah, campur(E0, EX.puas, (u - 0.4) / 0.5)); mbah.lihat(KG.clone().add(v3(0, 0.2, 0)));
  }
  function aksiIsi(t, u) {   // F2: gayung menuang ke mulut kendi (0,1–1,9); batu dilepas jatuh menutup mulut (u 3,0)
    kendiH.visible = gH.visible = gayung.visible = bH.visible = true; gH.position.copy(HOLE); gH.userData.set(1); kendiH.position.set(HOLE.x, -0.26, HOLE.z); kendiH.rotation.set(0, 0, 0); kendiH.updateMatrixWorld(true);
    const mulut = mulutKendi(kendiH), dalam = ss((u - 2.0) / 0.4) * (1 - ss((u - 3.2) / 0.5));
    bungkuk(mbah, t, { asal: F2.asal(0, -0.04), arah: F2.yaw, lutut: 0 }, 0.9 + 0.4 * dalam);
    const restG = RL(mbah, -0.2, 0.62, 0.22), tuang = mulut.clone().add(F2.d(-0.1, 0.3, -0.04)), aG = ss((u - 0.1) / 0.35) * (1 - ss((u - 1.8) / 0.3)), mG = 1.4 * ss((u - 0.45) / 0.3) * (1 - ss((u - 1.6) / 0.2));
    gayung.position.copy(restG).lerp(tuang, aG); gayung.rotation.set(0, F2.yaw, -mG, "YXZ"); gayung.updateMatrixWorld(true);
    genggam(mbah, "R", gayung.localToWorld(v3(0, 0.02, -0.18)), F2.d(0, 0, 1), v3(0, -1, 0), kutubBawah(mbah, "R"));
    aliran.visible = mG > 1.15; if (aliran.visible) garis(aliran, gayung.localToWorld(v3(0.065, 0.03, 0)), mulut);
    const taruh = ss((u - 2.15) / 0.75), lepasB = 3.0, jatuhB = cl((u - lepasB) / 0.18, 0, 1), atasM = mulut.clone().add(v3(0, 0.004, 0));
    telapak(mbah, "L", RL(mbah, 0.2, 0.62, 0.2).lerp(atasM.clone().add(v3(0, 0.3, 0)), taruh), AK(mbah, -0.2, -0.5, 1), v3(0, -1, 0), "cubit", kutubBawah(mbah, "L"), 1 - ss((u - lepasB - 0.15) / 0.3), 0.06);
    if (u < lepasB) GX.pegang(mbah, "L", bH, { geser: [0, -0.085, 0.03] }); else { bH.position.copy(atasM).add(v3(0, 0.3 * (1 - jatuhB * jatuhB), 0)); bH.rotation.set(0, 0.6, 0); }
    ekspresi(mbah, "kalem", EX.fokus, ss((u - 2.0) / 0.4)); mbah.lihat(u < 2.0 ? mulut : bH.position.clone());
  }
  function dudukBale(t) { mbah.root.visible = true; Gerak.duduk(mbah, t, { kursi: [3.35, -2.3], arah: 0, dudukY: 0.52, tDuduk: -10 }); mbah.root.updateMatrixWorld(true); GX.tanganDiRok(mbah, 1, {}); }
  function aksiTeh(t, s, tSeruput, sasaran, e) {   // Mbah duduk di bale, gelas di tangan kanan; seruput di tSeruput (±1 dtk). sasaran: titik pandang (null = ke kamera)
    gelas.visible = true; dudukBale(t);
    const w = ss((s - tSeruput) / 0.35) * (1 - ss((s - tSeruput - 0.9) / 0.35));
    const pangku = mbah.posisi("pinggul").add(AV(mbah, -0.1, 0.16, 0.24));
    gelas.position.copy(pangku).lerp(mulutTokoh(mbah), w); gelas.rotation.set(-0.9 * w, mbah.root.rotation.y, 0, "YXZ"); gelas.updateMatrixWorld(true);
    genggam(mbah, "R", gelas.localToWorld(v3(-0.035, 0.04, 0)), v3(0, 1, 0).applyQuaternion(gelas.quaternion), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
    mbah.lihat(w > 0.5 ? null : sasaran === null ? CAM() : sasaran || v3(2.0, 0.4, 0.2)); if (w > 0.3) mbah.J.kepala.rotation.x -= 0.12 * w;
    ekspresi(mbah, e || Object.assign({}, E0, { senyum: 0.4 }));
  }
  function aksiTuang(t, s) {   // Mbah duduk, mengangkat kendi mengilap (tangan kanan) dan menuang air ke gelas (tangan kiri)
    gelas.visible = kGl.visible = true; dudukBale(t);
    const gPos = mbah.posisi("pinggul").add(AV(mbah, 0.1, 0.22, 0.3)); gelas.position.copy(gPos); gelas.rotation.set(0, mbah.root.rotation.y, 0); gelas.updateMatrixWorld(true);
    genggam(mbah, "L", gelas.localToWorld(v3(0.035, 0.04, 0)), v3(0, 1, 0), AK(mbah, -1, 0, 0), kutubBawah(mbah, "L"));
    const angkat = ss((s - 0.05) / 0.5), miring = ss((s - 0.55) / 0.4) * (1 - ss((s - 1.65) / 0.3));
    const q = new T3.Quaternion().setFromAxisAngle(AK(mbah, 0, 0, 1), -1.75 * miring); kGl.quaternion.copy(q);
    const mulutTuju = gPos.clone().add(v3(0, 0.1, 0)).add(AV(mbah, -0.02, 0, 0)), pAngkat = mulutTuju.clone().sub(v3(0, 0.34, 0).applyQuaternion(q));
    kGl.position.copy(KG).lerp(pAngkat.clone().add(v3(0, 0.05 * (1 - miring), 0)), angkat); kGl.updateMatrixWorld(true);
    genggam(mbah, "R", kGl.localToWorld(v3(-0.05, 0.27, 0)), v3(0, 1, 0).applyQuaternion(q), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"), angkat > 0.02 ? 1 : 0);
    aliran.visible = miring > 0.75; if (aliran.visible) garis(aliran, mulutKendi(kGl), gPos.clone().add(v3(0, 0.06, 0)));
    mbah.lihat(gPos); ekspresi(mbah, Object.assign({}, E0, { senyum: 0.35, kelopak: 0.3 }));
  }
  function aksiSiram(t, s, o) {   // F6: menyiram selang ke cabai, keringat, lap dahi [o.lap]
    ujang.root.visible = pancar.visible = true; OPS.pompaNyala = true; diam(ujang, t, F6.asal(0, 0), F6.yaw);
    const goyang = Math.sin(s * 2.2), nozzle = RL(ujang, -0.16 + 0.06 * goyang, 0.8, 0.34), arahN = AK(ujang, 0.25 * goyang, -0.5, 1);
    genggam(ujang, "R", nozzle, arahN, AK(ujang, 0.35, -1, 0), kutubBawah(ujang, "R"));
    const keluar = SK.pompa.localToWorld(SK.pompa.userData.keluaran.clone()), pangkal = nozzle.clone().addScaledVector(arahN, -0.07);
    SK.selang.userData.set([keluar, keluar.clone().add(v3(0.1, -0.1, 0.12)), v3(-3.3, 0.012, 1.4), v3(-2.6, 0.012, 0.5), RL(ujang, -0.3, 0.012, 0.1), RL(ujang, -0.3, 0.4, 0.15), pangkal.clone().add(v3(0, -0.12, -0.05)), pangkal]); selangDiubah = true;
    const ujungN = nozzle.clone().addScaledVector(arahN, 0.07), vN = arahN.clone().multiplyScalar(2.3), jalur = [];
    for (let k = 0; k <= 14; k++) { const tau = k * 0.03, p = ujungN.clone().addScaledVector(vN, tau).add(v3(0, -4.9 * tau * tau, 0)); if (p.y < 0.03) break; jalur.push(p); }
    pancar.visible = jalur.length > 2; if (pancar.visible) pancar.userData.set(jalur);
    const akhir = jalur[jalur.length - 1] || ujungN;
    tetesAir.forEach((d, j) => { const tau = ((s * 2.2 + j / tetesAir.length) % 1) * 0.3, a = acak(j, 3) * P * 2, vv = 0.4 + acak(j, 4) * 0.6; d.visible = true; d.position.copy(akhir).add(v3(Math.cos(a) * vv * tau, 0.02 + vv * 1.5 * tau - 4.9 * tau * tau, Math.sin(a) * vv * tau)); if (d.position.y < 0.01) d.visible = false; });
    const R0 = ujang.U.kepalaR, lp = o.lap || [-9, -9], lap = ss((s - lp[0]) / 0.25) * (1 - ss((s - lp[1]) / 0.25)), geser = cl((s - lp[0] - 0.1) / (lp[1] - lp[0] - 0.2), 0, 1);
    if (lap > 0) telapak(ujang, "L", ujang.posisi("kepala").add(AV(ujang, (0.45 - 0.9 * geser) * R0, 0.38 * R0, 0.97 * R0)), AK(ujang, -1, 0.1, 0), AK(ujang, 0, 0, -1), "santai", kutub(ujang, "L"), lap, 0.07);
    keringat.forEach((d, j) => { const tau = ((s * 0.7 + j / 3) % 1), sisi = j % 2 ? 1 : -1, az = sisi * (0.75 + 0.15 * j); d.visible = lap < 0.1; d.position.copy(ujang.posisi("kepala")).add(AV(ujang, Math.sin(az) * R0, R0 * (0.35 - 0.7 * tau), Math.cos(az) * R0)); });
    ujang.lihat(akhir.clone().add(v3(0, 0.3, 0))); ekspresi(ujang, o.e(s));
  }
  function aksiPompa(t, s, panik) {   // F5: menepuk pompa di atas peti (sok / panik)
    OPS.pompaNyala = true; diam(ujang, t, F5.asal(0, 0), F5.yaw + 0.25); const atas = SK.pompa.localToWorld(SK.pompa.userData.atas.clone());
    const laju = panik ? 13 : 7, tepuk = (panik ? 0.05 : 0.035) * Math.abs(Math.sin(s * laju)) * ss((s - 0.1) / 0.2);
    telapak(ujang, "R", atas.clone().add(v3(0, 0.03 + tepuk, 0)), AK(ujang, -0.4, 0, 1), v3(0, -1, 0), "buka", kutub(ujang, "R"), ss(s / 0.25));
    if (panik) { telapak(ujang, "L", atas.clone().add(AV(ujang, 0.14, 0.03 + 0.04 * Math.abs(Math.sin(s * laju + 1.6)), 0.02)), AK(ujang, 0.3, 0, 1), v3(0, -1, 0), "buka", kutub(ujang, "L"), ss(s / 0.25)); ujang.lihat(UJUNG_SELANG.clone().add(v3(0, 0.1, 0))); ekspresi(ujang, "kaget", EX.panik, s / 0.3); }
    else { ekspresi(ujang, "kalem", EX.sok, s / 0.3); ujang.lihat(s < 0.4 ? atas : v3(3.6, 1.35, -0.2)); }
  }
  function aksiMurung(t, u) {   // F6 (cabai layu): murung bertahap -> menoleh ke kebun Mbah (u 1,6) -> kaget -> bingung + garuk (u 2,4)
    const hijau = v3(1.6, 0.4, -0.3), lesu = ss(u / 1.4) * (1 - ss((u - 1.6) / 0.3));
    if (u > 2.4) { ujang.root.visible = true; GX.gestur(ujang, t, "garuk", ss((u - 2.4) / 0.3), { asal: F6.asal(0, 0), arah: F6.yaw, u, s: "R" }); } else diam(ujang, t, F6.asal(0, 0), F6.yaw);
    ujang.J.kepala.rotation.x += 0.35 * lesu; ujang.J.dada.rotation.x += 0.12 * lesu;
    if (u > 1.6) GL.toleh(ujang, u - 1.6, hijau); else ujang.lihat(F6.p(-0.35, 0.2, 0.7));
    ekspresi(ujang, u < 1.6 ? campur("kalem", EX.lesu, u / 1.4) : u < 2.4 ? campur(EX.lesu, "kaget", (u - 1.6) / 0.15) : campur("kaget", EX.bingung, (u - 2.4) / 0.4));
  }
  function aksiLewatPagar(t, u) {   // F9: kaki kanan lalu kiri melangkahi pagar bambu (0,72 m), celingukan, lalu mengendap
    ujang.root.visible = true; const B = ss((u - 0.6) / 0.9), C = ss((u - 1.5) / 0.9), zRoot = 0.05 + 0.3 * B + 0.32 * C;
    if (u < 2.5) {
      Gerak.diam(ujang, t, { asal: F9.asal(0, zRoot), arah: F9.yaw });
      const kaki = (sx, z0, z1, f) => F9.p(sx * 0.1, 0.08 + 0.78 * Math.sin(P * f), z0 + (z1 - z0) * f);
      ujang.ik("kakiR", kaki(-1, 0.05, 0.72, B), RL(ujang, -0.1, 0.6, 1.4)); ujang.ik("kakiL", kaki(1, 0.05, 0.75, C), RL(ujang, 0.1, 0.6, 1.4));
      ujang.root.position.y += 0.06 * Math.sin(P * B) + 0.06 * Math.sin(P * C); ujang.J.perut.rotation.x += 0.25 * (Math.sin(P * B) + Math.sin(P * C));
      const rentang = Math.max(Math.sin(P * B), Math.sin(P * C)); ujang.J.lenganL.rotation.z += 0.5 * rentang; ujang.J.lenganR.rotation.z -= 0.5 * rentang;
    } else GX.endap(ujang, (u - 2.5) * 0.6, { asal: F9.asal(0, 0.67), arah: F9.yaw, tengok: 0.4 });
    celingukan(ujang, u, 0.0, 0.6); celingukan(ujang, u, 2.5, 3.6);
    ekspresi(ujang, u < 0.6 ? "curiga" : u < 2.4 ? campur("curiga", EX.fokus, (u - 0.6) / 0.3) : "curiga");
  }
  function aksiCabut(t, u, berat) {   // F8: jongkok, celingukan (0,1–1,0), mencabut kendi berakar (1,0–2,0). berat 0..1 = kendi turun sedikit, badan menahan
    ujang.root.visible = true; const gd = kendiC.userData.gundukan; gd.userData.set(1 - ss((u - 1.0) / 0.6));
    const b = berat || 0, cabut = ss((u - 1.0) / 1.0); kendiC.position.set(1.01, -0.26 + 0.5 * cabut - 0.06 * b, 0.4); kendiC.rotation.z = 0.06 * Math.sin(u * 30) * (cabut > 0 && cabut < 0.6 ? 1 : 0) + 0.03 * b * Math.sin(u * 9); kendiC.updateMatrixWorld(true); akarC.visible = true; akarC.userData.set(cabut);
    GX.jongkokRaih(ujang, t, { asal: F8.asal(0, 0), arah: F8.yaw, turun: 0.9, lihat: kendiC.localToWorld(v3(0, 0.3, 0)) });
    ujang.J.dada.rotation.x += 0.08 * b; ujang.root.position.y -= 0.02 * b;
    const w = ss((u - 0.8) / 0.25), leher = kendiC.localToWorld(v3(0, 0.29, 0));
    genggam(ujang, "L", leher.clone().add(F8.d(0.035, 0, 0)), v3(0, 1, 0), F8.d(-1, 0, 0), kutubBawah(ujang, "L"), w); genggam(ujang, "R", leher.clone().add(F8.d(-0.035, 0, 0)), v3(0, 1, 0), F8.d(1, 0, 0), kutubBawah(ujang, "R"), w);
    celingukan(ujang, u, 0.1, 1.0); return cabut;
  }
  const SU = SK.sumur.userData, katrolTimba = () => SK.sumur.localToWorld(SU.katrol.clone()), katrolTarik = () => SK.sumur.localToWorld(v3(0, SU.katrol.y, -0.07));
  const timbaDiKatrol = () => { SU.tali.visible = SU.tali2.visible = false; ember.updateMatrixWorld(true); const g = ember.localToWorld(ember.userData.gagang.clone()), k = katrolTimba(); ember.position.x += k.x - g.x; ember.position.z += k.z - g.z; ember.updateMatrixWorld(true); garis(taliA, k, ember.localToWorld(ember.userData.gagang.clone())); };
  function aksiTimba(t, s, turun) {   // Mbah di balik sumur (menghadap kamera +Z, tiang di kiri-kanan) menurunkan timba KOSONG
    const sm = SK.titik.sumur; ember.visible = taliA.visible = taliB.visible = true;
    diam(mbah, t, [sm.x - 0.05, sm.z - 0.66], 0); mbah.root.updateMatrixWorld(true);
    const tangan = v3(sm.x - 0.05, 1.0, sm.z - 0.32), ayun = 0.03 * Math.sin(s * 5), yE = lerp(0.98, 0.5, ss(turun));
    ember.userData.setAir(0); ember.position.set(sm.x, yE, sm.z); ember.rotation.set(0, 0, 0.05 * Math.sin(s * 3)); timbaDiKatrol(); garis(taliB, katrolTarik(), tangan);
    const ar = katrolTarik().sub(tangan).normalize();
    genggam(mbah, "L", tangan.clone().addScaledVector(ar, 0.07 + ayun), ar, AK(mbah, -1, 0, 0), kutub(mbah, "L")); genggam(mbah, "R", tangan.clone().addScaledVector(ar, -0.05 - ayun), ar, AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
    ekspresi(mbah, Object.assign({}, EX.fokus, { senyum: 0.05 })); mbah.lihat(v3(sm.x, 0.5, sm.z));
  }
  function duaEmber(isi) {   // dua ember penuh di samping sumur ("Cuma dua")
    const sm = SK.titik.sumur; ember.visible = ember2.visible = true; ember.position.set(sm.x - 0.55, 0, sm.z + 0.5); ember.rotation.set(0, 0.3, 0); ember2.position.set(sm.x - 0.2, 0, sm.z + 0.62); ember2.rotation.set(0, -0.4, 0); ember.userData.setAir(isi); ember2.userData.setAir(isi);
  }
  // tukang sayur: dorong gerobak di jalan depan kebun Mbah (z 2,3) dari kanan ke kiri, berhenti, melihat kendi berbatu
  const SY_ASAL = [6.2, 2.3], SY_ARAH = -P / 2, SY_JALAN = 1.3;
  Gerak.jalan(sayur, SY_JALAN, { asal: SY_ASAL, arah: SY_ARAH }); const SY_HENTI = [sayur.root.position.x, sayur.root.position.z];
  const SY_LIHAT = () => SK.kendi[2].getWorldPosition(v3(0, 0.05, 0));
  function pasangGerobak(k) {   // gerobak di depan tokoh, kedua tangan di pegangan
    k.root.updateMatrixWorld(true); gerobak.visible = true; gerobak.rotation.set(0, k.root.rotation.y, 0); gerobak.position.copy(RL(k, 0, 0, 1.25)).setY(0); gerobak.updateMatrixWorld(true);
    const [pl, pr] = gerobak.userData.pegang.map((p) => gerobak.localToWorld(p.clone()));
    genggam(k, "L", pl, AK(k, 0, 0.25, 1), v3(0, -1, 0), kutubBawah(k, "L")); genggam(k, "R", pr, AK(k, 0, 0.25, 1), v3(0, -1, 0), kutubBawah(k, "R"));
  }
  function aksiSayurJalan(t, s) { sayur.root.visible = true; Gerak.jalan(sayur, Math.min(s, SY_JALAN), { asal: SY_ASAL, arah: SY_ARAH }); pasangGerobak(sayur); sayur.lihat(s < 0.6 ? RL(sayur, 0, 1.4, 3) : SY_LIHAT()); ekspresi(sayur, s < 0.7 ? "kalem" : EX.bingung); }
  function aksiSayurDiri(t, s, mode) {   // berdiri di belakang gerobak, badan serong ke kebun. mode: "tawa" (tangan menutup mulut, bahu terguncang) | "bicara" (menunjuk kendi)
    diam(sayur, t, SY_HENTI, SY_ARAH - 0.75); const arahG = SY_ARAH; sayur.root.updateMatrixWorld(true);
    gerobak.visible = true; gerobak.rotation.set(0, arahG, 0); gerobak.position.set(SY_HENTI[0] + Math.sin(arahG) * 1.25, 0, SY_HENTI[1] + Math.cos(arahG) * 1.25); gerobak.updateMatrixWorld(true);
    const pl = gerobak.localToWorld(gerobak.userData.pegang[0].clone()); genggam(sayur, "L", pl, v3(Math.sin(arahG), 0.25, Math.cos(arahG)).normalize(), v3(0, -1, 0), kutubBawah(sayur, "L"));
    if (mode === "tawa") {
      const tutup = ss((s - 0.5) / 0.3), guncang = ss((s - 0.9) / 0.2) * Math.abs(Math.sin(s * 15));
      telapak(sayur, "R", mulutTokoh(sayur).add(AV(sayur, 0, -0.01, 0.05)), AK(sayur, 1, 0.25, 0), AK(sayur, 0, 0, -1), "buka", kutub(sayur, "R"), tutup, 0.06);
      sayur.J.dada.rotation.x += 0.05 * guncang; sayur.root.position.y += 0.008 * guncang; sayur.J.kepala.rotation.x += 0.08 * tutup;
      sayur.lihat(SY_LIHAT()); ekspresi(sayur, s < 0.5 ? EX.bingung : EX.tahanTawa);
    } else { tunjuk(sayur, "R", SY_LIHAT(), ss((s - 0.1) / 0.3)); sayur.lihat(s < 0.5 ? SY_LIHAT() : v3(3.35, 1.1, -2.3)); ekspresi(sayur, EX.geli); }
  }

  // ---------------- SHOT (waktu dari vo/kata.json; s = detik sejak awal shot) ----------------
  const ujPagar = (t) => diam(ujang, t, [-0.5, 0.95], P / 2 - 0.55);
  const SHOT = [
    // 01 "Tiap sore, dia ngubur kendi di kebun cabai."
    { t: 0.0, dorong: true, n: "01a HOOK cangkul menghantam tanah", w: "senja", m: "hangat", sisip: true, teks: [[0.05, 1.55, "KENDI<br>DIKUBUR?!", "judul atas"]],
      blur: (s) => (s > 0.04 && s < 0.4 ? { mblur: 1 } : {}),
      a(s, t) { aksiCangkul(t, t + 0.67); mbah.root.visible = true; },
      c: frontal(() => HOLE.clone().add(v3(0, 0.3, 0)), { tinggi: 1.5, tinggi1: 1.05, yaw: 0.5, naik: 0.06, mm: 40 }) },
    { t: 1.47, n: "01b ORANG dia membungkuk menurunkan kendi", w: "senja", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiKubur(t, t - 1.65); }, c: potret(mbah, "sedang", { sudut: 0.5, naik: 0.12 }) },
    { t: 2.69, n: "01c BARANG kendi meluncur masuk lubang", w: "senja", m: "hangat", sisip: true,
      blur: (s, u, c) => ({ dof: 1, fokus: c.p.distanceTo(c.l), bukaan: 5 }),
      a(s, t) { aksiKubur(t, t - 1.65); }, c: frontal(() => HOLE.clone().add(v3(0, 0.1, 0.05)), { tinggi: 0.75, yaw: 1.35, naik: 0.6, mm: 50 }) },
    // 02 "Kendinya utuh. Diisi air. Ditutup batu."
    { t: 3.89, n: "02a BARANG kendi utuh di lubang, tangan menepuk debu", w: "senja", m: "hangat", sisip: true,
      a(s, t) { aksiKubur(t, t - 1.65); }, c: frontal(() => HOLE.clone().add(v3(0, 0.05, 0)), { tinggi: 0.85, yaw: 0.9, naik: 0.45, mm: 50 }) },
    { t: 5.15, n: "02b ORANG Mbah menuang gayung", w: "senja", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiIsi(t, (t - 5.3) * 1.45); }, c: potret(mbah, "penuh", { sudut: -0.6, naik: 0.2, lantai: 0 }) },
    { t: 6.5, n: "02c BARANG makro batu menutup mulut kendi", w: "senja", m: "hangat", sisip: true,
      a(s, t) { aksiIsi(t, (t - 5.3) * 1.45); }, c: frontal(() => mulutKendi(kendiH).add(v3(0, 0.06, 0.02)), { tinggi: 0.45, yaw: 1.35, naik: 0.8, mm: 55 }) },
    // 03 "Jadi gini, kemarau tahun itu panjang."
    { t: 7.86, n: "03a LEBAR tanah retak, kemarau", w: "pagi", m: "hangat", sisip: true, lebar: true,
      a(s, t) { },
      c: (s, u) => ({ p: v3(lerp(1.3, 1.6, u), lerp(0.28, 0.4, u), 2.6), l: v3(2.2, 0.0, 1.0), mm: 28, gg: 0.1 }) },
    // 04 "Sumur kampung tinggal separuh."
    { t: 10.76, n: "04a BARANG sumur dari atas: air separuh", w: "pagi", m: "hangat", sisip: true,
      a(s, t) { }, c: frontal(() => v3(SK.titik.sumur.x, 0.55, SK.titik.sumur.z), { tinggi: 1.1, tinggi1: 0.9, yaw: 0, naik: 0.95, mm: 45 }) },
    // 05 "Hari pertama, Ujang tetangganya heran."
    { t: 12.96, n: "05a LEBAR rendah: Ujang melongok di pagar, heran", w: "pagi", m: "cerah", subjek: () => ujang, lebar: true,
      a(s, t) { ujPagar(t); ujang.lihat(HOLE.clone().add(v3(0, 0.2, 0))); ekspresi(ujang, EX.bingung); celingukan(ujang, s, 0.4, 1.6); },
      c: (s, u) => ({ p: v3(1.5 + 0.25 * u, 0.35, 1.75), l: v3(-0.45, 0.95, 0.95), mm: 30, gg: 0.1 }) },
    // 06 UJANG "Mbah, nanem kendi biar tumbuh guci?"
    { t: 15.61, dorong: true, n: "06a ORANG Ujang meledek (bicara)", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { ujPagar(t); ujang.lihat(v3(3.5, 1.2, -0.2)); tunjuk(ujang, "R", HOLE.clone(), ss((s - 0.9) / 0.3)); ekspresi(ujang, EX.bingung, EX.sok, (s - 0.2) / 0.4); },
      c: potret(ujang, "sedang", { sudut: 0.35 }) },
    { t: 17.16, n: "06b BARANG kendi bertutup batu di sela cabai", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { }, c: frontal(() => HOLE.clone().add(v3(-0.1, 0.2, 0)), { tinggi: 0.9, yaw: -0.4, naik: 0.15 }) },
    { t: 18.26, n: "06c ORANG Ujang terkekeh", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { ujPagar(t); const k = ss((s - 0.5) / 0.15); ujang.J.dada.rotation.x -= 0.12 * k; ujang.J.kepala.rotation.x -= 0.18 * k; ujang.root.position.y += 0.01 * k * Math.abs(Math.sin(s * 16)); ekspresi(ujang, EX.sok, "senang", (s - 0.5) / 0.15); ujang.lihat(v3(3.5, 1.2, -0.2)); },
      c: potret(ujang, "dekat", { sudut: 0.3 }) },
    // 07 "Ujang punya pompa. Disewain, sejam sepuluh ribu."
    { t: 19.11, n: "07a LEBAR Ujang menepuk pompa, sok", w: "pagi", m: "cerah", subjek: () => ujang, lebar: true,
      a(s, t) { aksiPompa(t, s, false); }, c: (s, u) => ({ p: v3(-1.75 + -0.2 * u, 0.55, 2.75), l: v3(-3.5, 0.75, 1.0), mm: 30, gg: 0.1 }) },
    { t: 20.86, n: "07b BARANG papan SEWA POMPA", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { OPS.pompaNyala = true; }, c: frontal(() => SK.pompa.userData.papan.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.74, 0)), { tinggi: 0.75, tinggi1: 0.6, yaw: 0.2, naik: 0.08 }) },
    // 08 "Seminggu kemudian, ada delapan kendi di kebun Mbah Darsih."
    { t: 23.26, n: "08a LEBAR crane naik: delapan batu di kebun Mbah", w: "pagi", m: "cerah", sisip: true, lebar: true, teks: [[1.6, 3.6, "8 KENDI"]],
      a(s, t) { diam(mbah, t, [2.3, -1.6], 0.15); ekspresi(mbah, EX.puas); mbah.lihat(v3(2.0, 0, -0.25)); },
      c: (s, u) => ({ p: v3(2.15, lerp(1.1, 3.0, ss(u)), lerp(3.6, 2.9, u)), l: v3(2.1, 0, -0.25), mm: 28, gg: 0.1 }) },
    // 09 "Yang kusam dikubur. Yang mengilap ditaruh di bale."
    { t: 26.91, n: "09a BARANG kendi kusam dilepas ke lubang", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiKubur(t, s + 0.6); bH.visible = false; }, c: frontal(() => HOLE.clone().add(v3(0, 0.18, 0)), { tinggi: 0.8, yaw: -1.1, naik: 0.35, mm: 50 }) },
    { t: 28.96, dorong: true, n: "09b BARANG PETUNJUK kendi mengilap di bale dibelai", w: "pagi", m: "sorot", sisip: true,
      a(s, t) { aksiPilih(t, s + 0.1); }, c: frontal(() => KG.clone().add(v3(0, 0.2, 0)), { tinggi: 0.65, tinggi1: 0.5, yaw: P - 0.45, naik: 0.2 }) },
    // 10 "Dan tiap Senin sama Kamis, dia nimba dua ember. Cuma dua."
    { t: 31.01, n: "10a ORANG Mbah menurunkan timba di sumur", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { aksiTimba(t, s, s / 2.4); }, c: potret(mbah, "sedang", { yawAbs: 0.5, naik: -0.06 }) },
    { t: 33.55, n: "10b BARANG dua ember penuh di samping sumur", w: "pagi", m: "cerah", sisip: true, teks: [[1.8, 2.8, "CUMA 2"]],
      a(s, t) { duaEmber(0.8); }, c: frontal(() => v3(SK.titik.sumur.x - 0.38, 0.2, SK.titik.sumur.z + 0.56), { tinggi: 1.15, tinggi1: 0.95, yaw: -0.25, naik: 0.55 }) },
    // 11 "Ujang nyiram tiap pagi. Pompanya meraung dari subuh."
    { t: 36.06, n: "11a RENDAH Ujang menyiram dari sela cabai", w: "pagi", m: "hangat", subjek: () => ujang, lebar: true,
      a(s, t) { aksiSiram(t, s, { lap: [0.5, 1.4], e: () => EX.lelah }); }, c: (s, u) => ({ p: v3(-1.35 + -0.15 * u, 0.3, 1.45), l: v3(-1.9, 0.75, -0.35), mm: 30, gg: 0.1 }) },
    { t: 37.61, n: "11b BARANG pompa meraung bergetar", w: "pagi", m: "hangat", sisip: true,
      a(s, t) { OPS.pompaNyala = true; }, c: frontal(() => SK.pompa.localToWorld(SK.pompa.userData.atas.clone()), { tinggi: 0.9, tinggi1: 0.75, yaw: 0.35, naik: 0.12 }) },
    // 12 "Mau dibilang males? Kebunnya paling rapi."
    { t: 39.44, n: "12a LEBAR Mbah santai di bale, kebun di depan", w: "pagi", m: "hangat", subjek: () => mbah, lebar: true,
      a(s, t) { aksiTeh(t, s, 99); }, c: (s, u) => ({ p: v3(2.3 + 0.25 * u, 0.9, 1.7), l: v3(3.2, 0.65, -2.3), mm: 30, gg: 0.1 }) },
    { t: 41.2, n: "12b LEBAR kebun Mbah paling rapi", w: "pagi", m: "cerah", sisip: true, lebar: true,
      a(s, t) { }, c: frontal(() => v3(2.1, 0.25, -0.25), { tinggi: 1.5, tinggi1: 1.3, yaw: 0.45, naik: 0.25, mm: 32 }) },
    // 13 "Mau dibilang pelit air? Airnya nimba sendiri."
    { t: 43.15, n: "13a ORANG Ujang bingung garuk kepala", w: "pagi", m: "cerah", subjek: () => ujang,
      a(s, t) { ujang.root.visible = true; GX.gestur(ujang, t, "garuk", ss(s / 0.3), { asal: [-0.5, 0.95], arah: P / 2 - 0.55, u: s, s: "R" }); ujang.lihat(v3(3.0, 1.0, -1.5)); ekspresi(ujang, EX.bingung); },
      c: potret(ujang, "sedang", { sudut: 0.3 }) },
    { t: 45.17, n: "13b ORANG Mbah di samping dua ember hasil nimba sendiri", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { duaEmber(0.8); const sm = SK.titik.sumur; diam(mbah, t, [sm.x - 1.05, sm.z + 0.75], 0.75); mbah.lihat(ember.position.clone().add(v3(0, 0.3, 0))); ekspresi(mbah, EX.puas); },
      c: potret(mbah, "sedang", { dengan: () => ember2.position.clone().add(v3(0, 0.3, 0)), sudut: -0.2 }) },
    // 14 (narasi dibuang, saran penilai): jeda 1,3 dtk bergambar tukang sayur lewat, langsung ke celetukannya
    { t: 47.01, n: "14a LEBAR tukang sayur mendorong gerobak lewat", w: "pagi", m: "cerah", subjek: () => sayur, lebar: true,
      a(s, t) { aksiSayurJalan(t, s); },
      c: (s, u) => { const r = sayur.root.position; return { p: v3(r.x - 1.8, 1.2, r.z - 1.9), l: v3(r.x - 0.3, 0.85, r.z), mm: 32, gg: 0.1 }; } },
    // 15 TUKANG SAYUR "Kuburan siapa, Mbah?" (menahan tawa dulu, lalu bicara)
    { t: 48.3, dorong: true, n: "15a ORANG tukang sayur meledek, menunjuk kendi (bicara)", w: "pagi", m: "cerah", bicara: () => sayur,
      a(s, t) { aksiSayurDiri(t, s, s < 0.15 ? "tawa" : "bicara"); }, c: potret(sayur, "dekat", { sudut: -0.25 }) },
    // 16 "Mbah Darsih cuma nyeruput teh."
    { t: 50.07, n: "16a ORANG Mbah menyeruput teh, kalem", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiTeh(t, s, 0.9, v3(SY_HENTI[0], 1.5, SY_HENTI[1]), Object.assign({}, E0, { senyum: 0.3, kelopak: 0.35 })); }, c: potret(mbah, "dekat", { sudut: -0.2, naik: -0.06 }) },
    // 17 "Sebulan kemudian, sumur kampung surut." (murung)
    { t: 52.55, n: "17a BARANG sumur surut, batu dasar tampak", w: "pagi", m: "dingin", sisip: true, teks: [[0.15, 1.9, "1 BULAN<br>KEMUDIAN"]],
      a(s, t) { }, c: frontal(() => v3(SK.titik.sumur.x, 0.55, SK.titik.sumur.z), { tinggi: 1.2, tinggi1: 0.85, yaw: 0, naik: 0.95, mm: 45 }) },
    // 18 "Timba Mbah masih sampai. Pompa Ujang cuma nyedot angin."
    { t: 55.55, n: "18a BARANG timba sampai ke sisa air", w: "pagi", m: "dingin", sisip: true,
      a(s, t) { const sm = SK.titik.sumur; ember.visible = taliA.visible = true; const k = ss(s / 1.1); ember.position.set(sm.x, 0.585, sm.z); ember.scale.setScalar(0.75 * (1 - 0.6 * k)); ember.rotation.set(0, 0, 0.5 * ss((s - 1.1) / 0.3) * (1 - ss((s - 1.5) / 0.15))); ember.userData.setAir(0.65 * ss((s - 1.2) / 0.3)); timbaDiKatrol(); },
      c: frontal(() => v3(SK.titik.sumur.x, 0.6, SK.titik.sumur.z), { tinggi: 0.95, yaw: 0, naik: 0.85, mm: 50 }) },
    { t: 57.56, n: "18b ORANG Ujang panik menepuk pompa", w: "pagi", m: "dingin", subjek: () => ujang,
      a(s, t) { aksiPompa(t, s, true); }, c: potret(ujang, "sedang", { sudut: -0.15 }) },
    { t: 58.64, n: "18c BARANG ujung selang hanya menyembur udara", w: "pagi", m: "dingin", sisip: true,
      a(s, t) { OPS.pompaNyala = true; udara.forEach((d, j) => { const tau = ((s * 2.4 + j / udara.length) % 1); d.visible = true; d.position.copy(UJUNG_SELANG).addScaledVector(ARAH_SELANG, 0.04 + 0.3 * tau).add(v3(0, 0.03 + 0.08 * tau, 0)); d.scale.setScalar(0.4 + 1.6 * tau); d.material.opacity = 0.45 * (1 - tau); });
        const tt = cl((s - 0.7) / 0.35, 0, 1); tetesAkhir.visible = s > 0.4 && tt < 1; tetesAkhir.position.copy(UJUNG_SELANG).addScaledVector(ARAH_SELANG, 0.02).add(v3(0, 0.015 - 0.01 * tt * tt, 0)); tetesAkhir.scale.set(1, 1 + 0.6 * ss((s - 0.4) / 0.3), 1); },
      c: frontal(() => UJUNG_SELANG.clone().add(v3(0.05, 0.06, -0.08)), { tinggi: 0.45, yaw: 0.6, naik: 0.28, mm: 50 }) },
    // 19 "Kebun Ujang layu semua." (sedih)
    { t: 59.99, n: "19a ORANG Ujang murung di antara cabai layu (high-angle)", w: "pagi", m: "sedih", subjek: () => ujang,
      a(s, t) { aksiMurung(t, Math.min(s * 0.75, 1.55)); }, c: potret(ujang, "penuh", { sudut: 0.25, naik: 0.42, lantai: 0 }) },
    // 20 "Kebun Mbah Darsih hijau. Pas harga cabai melonjak."
    { t: 62.19, n: "20a KONTRAS kamera menyeberangi pagar: layu | hijau", w: "pagi", m: "cerah", sisip: true, lebar: true,
      a(s, t) { aksiMurung(t, 1.55); },
      c: (s, u) => { const k = ss(u); return { p: v3(lerp(-2.2, 2.4, k), 1.05 + 0.75 * Math.sin(P * k), 2.1), l: v3(lerp(-1.6, 1.9, k), 0.32, -0.25), mm: 28, gg: 0.1 }; } },
    { t: 64.2, n: "20b BARANG papan harga cabai melonjak", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { }, c: frontal(() => SK.papanHarga.getWorldPosition(v3(0, 0, 0)), { tinggi: 1.9, tinggi1: 1.65, yaw: 1.2, naik: 0.05 }) },
    // 21 "Malamnya, Ujang lompat pagar. Nyabut satu kendi."
    { t: 65.92, n: "21a JEMBATAN malam: Ujang melangkahi pagar", w: "malam", m: "malam", subjek: () => ujang,
      a(s, t) { aksiLewatPagar(t, s * 1.25); }, c: frontal(() => v3(0.05, 0.75, -0.02), { tinggi: 2.1, yaw: 0.65 }) },
    { t: 67.93, n: "21b ORANG Ujang jongkok, celingukan, mencabut kendi", w: "malam", m: "malam", subjek: () => ujang,
      a(s, t) { aksiCabut(t, s + 0.6); ekspresi(ujang, "curiga"); }, c: potret(ujang, "sedang", { sudut: 0.3, lantai: 0 }) },
    // 22 "Kendinya hampir kosong. Tapi berat."
    { t: 69.25, n: "22a ORANG Ujang heran: kendi hampir kosong", w: "malam", m: "malam", subjek: () => ujang,
      a(s, t) { aksiCabut(t, 2.2 + s); ujang.lihat(mulutKendi(kendiC)); ekspresi(ujang, "curiga", EX.bingung, (s - 0.2) / 0.3); }, c: potret(ujang, "sedang", { sudut: -0.35, lantai: 0 }) },
    { t: 70.89, n: "22b ORANG Ujang menahan berat kendi", w: "malam", m: "malam", subjek: () => ujang,
      a(s, t) { aksiCabut(t, 4.0 + s, ss(s / 0.25)); ekspresi(ujang, EX.bingung, EX.berat, s / 0.25); }, c: potret(ujang, "dekat", { sudut: 0.3 }) },
    // 23 "Akar cabai ngelilit kayak jaring."
    { t: 72.04, dorong: true, n: "23a BARANG makro akar membungkus kendi", w: "malam", m: "malam", sisip: true,
      blur: (s, u, c) => ({ dof: 1, fokus: c.p.distanceTo(c.l), bukaan: 5 }),
      a(s, t) { aksiCabut(t, 5.3 + s, 1); ekspresi(ujang, EX.terpana); }, c: frontal(() => kendiC.localToWorld(v3(0, 0.08, 0)), { tinggi: 0.62, tinggi1: 0.5, yaw: 0.25, naik: -0.04, mm: 50 }) },
    // 24 "Konon, tanah liat tanpa glasir itu berpori."
    { t: 74.01, n: "24a LEBAR rendah malam: Ujang terpana memeluk kendi", w: "malam", m: "malam", subjek: () => ujang, lebar: true,
      a(s, t) { aksiCabut(t, 7.4 + s, 1); ekspresi(ujang, EX.terpana); }, c: (s, u) => ({ p: v3(1.85 + -0.15 * u, 0.28, 1.55), l: v3(1.0, 0.45, 0.1), mm: 30, gg: 0.1 }) },
    { t: 75.31, n: "24b POTONGAN makro dinding kendi: air menembus pori", w: "pagi", m: "cerah", sisip: true, teks: [[0.3, 2.4, "PAKAI KENDI KUSAM<br>TANPA GLASIR"]],
      a(s, t) { potongan(t); }, c: frontal(() => v3(-0.26, DY + 0.38, DZ), { tinggi: 0.6, tinggi1: 0.48, yaw: 0.15 }) },
    // 25 "Airnya rembes pelan, langsung ke akar."
    { t: 77.88, n: "25a POTONGAN kendi kusam: rembesan dikelilingi akar", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { potongan(t); }, c: frontal(() => v3(-0.15, DY + 0.55, DZ), { tinggi: 1.6, tinggi1: 1.35, yaw: 0 }) },
    // 26 "Yang mengilap, porinya ketutup."
    { t: 80.45, n: "26a POTONGAN geser ke kendi mengilap: air tertahan", w: "pagi", m: "cerah", sisip: true, teks: [[0.6, 2.25, "MENGILAP =<br>TIDAK REMBES"]],
      a(s, t) { potongan(t); }, c: frontal((s, u) => v3(lerp(0.1, 1.1, ss(s / 0.7)), DY + 0.5, DZ), { tinggi: 1.15, tinggi1: 1.0, yaw: 0 }) },
    // 27 "Hematnya, bisa sampai tujuh puluh persen."
    { t: 82.76, dorong: true, n: "27a ANGKA hemat s/d 70% di atas kebun kendi", w: "pagi", m: "cerah", sisip: true, lebar: true,
      teks: [[0.25, 2.8, "HEMAT AIR<br>s/d 70%"], [0.6, 2.8, "Univ. of Arizona Extension (AZ1911)", "kredit"]],
      a(s, t) { }, c: frontal(() => v3(2.3, 0.2, 0.1), { tinggi: 1.4, tinggi1: 1.15, yaw: 0.85, naik: 0.3, mm: 35 }) },
    // 28 "Dua belas batang cabai. Hampir sekilo sebatang."
    { t: 85.62, n: "28a LEBAR dolly menyusuri 12 batang cabai", w: "pagi", m: "cerah", sisip: true, lebar: true, teks: [[0.25, 1.8, "12 BATANG"]],
      a(s, t) { }, c: (s, u) => ({ p: v3(lerp(0.5, 3.2, u), 0.95, 1.9), l: v3(lerp(1.1, 3.8, u), 0.3, -0.25), mm: 30, gg: 0.1 }) },
    { t: 87.09, n: "28b BARANG satu batang cabai lebat", w: "pagi", m: "cerah", sisip: true, teks: [[0.2, 1.9, "± 1 KG<br>SEBATANG"]],
      a(s, t) { }, c: frontal(() => SK.cabaiMbah[2].getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.42, 0)), { tinggi: 0.75, tinggi1: 0.6, yaw: 0.35, naik: 0.1 }) },
    // 29 "Seratus ribu sekilo."
    { t: 88.6, n: "29a BARANG papan harga Rp100rb", w: "pagi", m: "cerah", sisip: true, teks: [[0.2, 1.7, "Rp100.000<br>SEKILO<br><span style=\"font-size:.42em\">saat harga melonjak</span>"]],
      a(s, t) { }, c: frontal(() => SK.papanHarga.getWorldPosition(v3(0, 0, 0)), { tinggi: 1.8, tinggi1: 1.6, yaw: 1.2, naik: 0.05 }) },
    // 30 "Satu juta dua ratus, semusim."
    { t: 89.96, n: "30a RENDAH cabai lebat di depan, Mbah puas di bale", w: "pagi", m: "hangat", subjek: () => mbah, lebar: true, teks: [[0.1, 2.9, "Rp1,2 JUTA<br>SEMUSIM"]],
      a(s, t) { aksiTeh(t, s, 99, v3(2.0, 0.4, 0.2), EX.puas); }, c: (s, u) => ({ p: v3(2.87, 0.34, 1.0 - 0.15 * u), l: v3(3.3, 0.78, -2.3), mm: 35, gg: 0.1 }) },
    // 31 "Modalnya, delapan kendi bekas."
    { t: 92.96, n: "31a LEBAR atas: delapan batu penutup kendi", w: "pagi", m: "cerah", sisip: true, lebar: true, teks: [[0.2, 2.6, "MODAL:<br>8 KENDI BEKAS"]],
      a(s, t) { }, c: (s, u) => ({ p: v3(2.2, lerp(3.0, 2.6, u), 2.4), l: v3(2.2, 0, -0.25), mm: 30, gg: 0.1 }) },
    // 29 PAYOFF "Besoknya, papan di depan rumah Ujang ganti. 'Sewa pompa' dicoret. Ditulis: 'Dicari kendi bekas.'"
    { t: 95.45, n: "29P1 LEBAR besoknya: Ujang di samping papan pompanya", w: "pagi", m: "cerah", subjek: () => ujang, lebar: true,
      a(s, t) { ujang.root.visible = true; const pp = papanPos(); diam(ujang, t, [pp.x + 0.8, pp.z + 0.3], -0.35); ujang.lihat(pp.clone().add(v3(0, 0.75, 0))); ekspresi(ujang, EX.sok); },
      c: (s, u) => { const pp = papanPos(); return { p: v3(pp.x + 0.5 + 0.15 * u, 1.0, pp.z + 2.7), l: v3(pp.x + 0.42, 0.75, pp.z), mm: 30, gg: 0.1 }; } },
    { t: 98.6, n: "29P2 BARANG papan: SEWA POMPA dicoret spidol", w: "pagi", m: "cerah", sisip: true, tanpaZoom: true,
      a(s, t) { ujang.root.visible = false; }, c: frontal(() => papanPos().add(v3(0, 0.78, 0)), { tinggi: 1.0, tinggi1: 0.92, yaw: 0.1, naik: 0.04 }) },
    { t: 100.45, dorong: true, n: "29P3 BARANG papan baru: DICARI KENDI BEKAS!", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { ujang.root.visible = false; }, c: frontal(() => papanPos().add(v3(0, 0.78, 0)), { tinggi: 1.05, tinggi1: 0.85, yaw: -0.15, naik: 0.04 }) },
    // 32 "Itulah kenapa dia ngubur kendi di kebun cabai."
    { t: 102.9, n: "32a RENDAH dari balik kendi: dia memandang kendi-kendinya", w: "pagi", m: "hangat", subjek: () => mbah, lebar: true,
      a(s, t) { diam(mbah, t, [2.4, 1.05], P + 0.35); mbah.lihat(v3(2.2, 0.05, 0.4)); ekspresi(mbah, EX.puas); }, c: (s, u) => ({ p: v3(2.05 + 0.2 * u, 0.3, -1.45), l: v3(2.4, 0.85, 1.05), mm: 32, gg: 0.1 }) },
    // 33 "Yang dia siram, akarnya."
    { t: 105.47, dorong: true, n: "33a POTONGAN akar memeluk kendi (push-in)", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { potongan(t); }, c: frontal(() => v3(-0.1, DY + 0.22, DZ), { tinggi: 1.25, tinggi1: 0.95, yaw: 0 }) },
    // 34 "Oh iya, kendi mengilap di bale itu."
    { t: 107.65, n: "34a BARANG push-in pelan ke kendi mengilap di bale", w: "pagi", m: "sorot", sisip: true, tanpaZoom: true,
      a(s, t) { }, c: frontal(() => KG.clone().add(v3(0, 0.17, 0)), { tinggi: 1.1, tinggi1: 0.5, yaw: 0.25, naik: 0.12 }) },
    // 35 "Isinya air minum Mbah."
    { t: 110.75, n: "35a ORANG Mbah menuang air kendi ke gelas", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiTuang(t, s); }, c: potret(mbah, "sedang", { sudut: 0.35 }) },
    // 36 "Yang itu, memang nggak boleh rembes."
    { t: 112.57, dorong: true, n: "36a AKHIR Mbah minum, lalu senyum ke kamera", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiTeh(t, s, 0.15, null, campur(E0, EX.puas, (s - 1.3) / 0.4)); }, c: potret(mbah, "dekat", { sudut: 0.1 }) },
    // 37 LOOP: 0,45 dtk terakhir kembali ke shot hook senja (tanpa teks) agar video menyambung saat diputar ulang
    { t: 115.45, n: "37a LOOP kembali ke hook senja", w: "senja", m: "hangat", sisip: true,
      a(s, t) { aksiCangkul(s, s + 0.67); mbah.root.visible = true; },
      c: frontal(() => HOLE.clone().add(v3(0, 0.3, 0)), { tinggi: 1.5, tinggi1: 1.05, yaw: 0.5, naik: 0.06, mm: 40 }) }
  ];
  const papanPos = () => SK.pompa.userData.papan.getWorldPosition(v3(0, 0, 0));
  const DUR = 115.91;

  // ---------------- lapis bersama: lip-sync dari VO (hanya penutur dialog) + zoom maju pelan tiap shot ----------------
  const KATA = window.KATA_KENDI, BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_KENDI }), PENUTUR = [[ujang, "Ujang"], [sayur, "Tukang sayur"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    if (sh.dorong) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.08 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };   // push-in: momen penting saja
    else sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };   // geser samping pelan (gaya tenang)
  });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}.ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul.atas{top:36%!important;bottom:auto!important}.ov.kredit{top:25%;bottom:auto;left:8%;right:8%;font:800 min(3.6vw,2vh)/1.35 system-ui,Arial,sans-serif;-webkit-text-stroke:0;text-shadow:0 .2vh .4vh #000,0 0 .3vh #000;color:#fff7d0}"; document.head.appendChild(css);

  // ---------------- keadaan dunia per waktu cerita ----------------
  let layu0 = -1, air0 = -1, harga0 = -1;
  const T_ISI = 5.3 + 3.0 / 1.45;   // batu hook jatuh menutup mulut kendi
  K.mulai({
    nama: "KendiKebun", DUR, SHOT, BENDA, GRADE: { cerah: { sat: 1.0, kon: 1.03, suhu: 0.04, exp: 1, vig: 0.2 }, hangat: { sat: 0.98, kon: 1.02, suhu: 0.09, exp: 1.02, vig: 0.2 }, sorot: { sat: 1.06, kon: 1.06, suhu: 0.05, exp: 1.03, vig: 0.32 }, malam: { sat: 0.6, kon: 1.15, suhu: -0.26, exp: 0.42, vig: 0.55 } }, env: ["pagi", "senja", "malam"], KATA,
    KUNING: new Set(["KENDI", "KENDINYA", "BATU", "POMPA", "KUSAM", "MENGILAP", "DUA", "MERAUNG", "SURUT", "ANGIN", "LAYU", "HIJAU", "AKAR", "BERPORI", "REMBES", "KETUTUP", "BEKAS", "AKARNYA", "GUCI", "DICORET", "DICARI"]),
    flash: [[62.19, 0.3]],
    reset(t, sh) {
      OPS.pompaNyala = false; for (const k of K.TOKOH) k.st.bicara = 0;
      if (selangDiubah) { SK.selang.userData.set(SELANG0); selangDiubah = false; }
      const ly = t < 52.49 ? 0 : t < 59.99 ? 0.55 : 1; if (ly !== layu0) { SK.setLayu(ly, 0); [...SK.cabaiMbah, ...cabaiTambah].forEach((c) => c.scale.setScalar(t >= 52.49 ? 1.3 : 1)); layu0 = ly; }
      const ai = t < 11.0 ? 1 : t < 52.49 ? 0.5 : 0.12; if (ai !== air0) { SK.setAirSumur(ai); air0 = ai; }
      const hg = t < 64.2 ? 40 : 100; if (hg !== harga0) { SK.papanHarga.userData.set(hg, hg > 40); harga0 = hg; }
      if (sh.n.startsWith("20b")) { const s = t - sh.t0, v = Math.round(lerp(40, 100, ss((s - 0.2) / 0.8))); if (v !== harga0) { SK.papanHarga.userData.set(v, v > 40); harga0 = v; } }
      // papan Ujang: dicoret (29b) lalu ditulis ulang (29c), tetap begitu sampai akhir
      { const s0 = t - 98.6, s1 = t - 100.45; SK.pompa.userData.papan.userData.set(t < 98.6 ? 0 : ss((s0 - 0.25) / 1.1), t < 100.45 ? 0 : ss((s1 - 0.15) / 1.5)); }
      // kendi Mbah lainnya baru tampak setelah "Seminggu kemudian"
      const tH = sh.n.startsWith("37") ? t - sh.t0 : t;   // shot loop: keadaan properti seperti di awal
      tanahMbah.visible = tH >= 23.6;
      const semua = tH >= 23.6; SK.kendi.forEach((k) => { k.visible = semua; k.userData.batu.visible = semua; k.userData.gundukan.visible = semua; });
      kendiC.position.set(1.01, -0.26, 0.4); kendiC.quaternion.identity(); akarC.visible = false; kendiC.userData.gundukan.userData.set(1);
      const b4 = kendiC.userData.batu; if (t >= 67.93 && t < 82.76) { b4.position.set(1.28, 0.03, 0.62); b4.rotation.set(0.3, 0.8, 0.2); } else { b4.position.set(1.01, 0.08, 0.4); b4.rotation.set(0, 0, 0); }
      // kendi hook: berdiri di samping lubang -> dikubur -> bertutup batu
      kendiH.visible = true; kendiH.rotation.set(0, 0, 0); if (tH < 1.55) kendiH.position.set(3.32, 0, 0.86); else kendiH.position.set(HOLE.x, -0.26, HOLE.z); kendiH.updateMatrixWorld(true);
      gH.visible = tH >= 0.25; gH.position.copy(HOLE); gH.userData.set(tH < 3.35 ? 0 : tH < 5.3 ? 0.35 : 1);
      bH.visible = tH >= T_ISI; bH.position.copy(mulutKendi(kendiH)).add(v3(0, 0.004, 0)); bH.rotation.set(0, 0.6, 0);
      kGl.visible = true; kGl.position.copy(KG); kGl.quaternion.identity(); kGl.updateMatrixWorld(true);
      isiGelas.material.color.copy(lin(t >= 110.67 ? "#bfe6ff" : "#8a4a1a"));   // penutup: gelas berisi air kendi
      ember.scale.setScalar(0.75); ember.userData.setAir(0); SU.tali.visible = SU.tali2.visible = true; SK.update(t);
    },
    setelahAksi(t, sh) { SK.pompa.userData.getar(t, OPS.pompaNyala ? (sh.n.startsWith("18") || sh.n.startsWith("11b") ? 1.6 : 1) : 0); },
    awal: 0.4
  });
})();
