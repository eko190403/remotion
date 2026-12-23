/* KENDI KEBUN — adegan final (9:16, 69,4 dtk). Shot = PRA-PRODUKSI.md v1.3, waktu dikunci ke kata VO (vo/kata.json, jeda disisip vo/sisip.py).
   Set = SetKampung.kebunKendi: pagar bambu di x 0 sepanjang z; x > 0 kebun Mbah Darsih, x < 0 kebun Ujang (pompa di (-3.7, 1.25)).
   Kartu gerak lab (gerak-kendi.js) dipakai ulang lewat BINGKAI lokal: koordinat lab (tokoh di asal menghadap +Z) -> world (geser + putar yaw). */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, add, tk, kepala, CAM, RL, frontal, potret } = K;
  const P = Math.PI, GL = GerakLucu, GX = GerakX, PR = Properti;
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  // bingkai lokal: p(x,y,z) titik lab -> world, d(x,y,z) arah lab -> world, asal(x,z) untuk Gerak, yaw = arah hadap tokoh lab
  const bingkai = (ox, oz, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), d = (x, y, z) => v3(x * c + z * s, y, -x * s + z * c);
    return { yaw, d, p: (x, y, z) => d(x, y, z).add(v3(ox, 0, oz)), asal: (x, z) => { const q = d(x, 0, z); return [q.x + ox, q.z + oz]; } }; };

  // ---------------- SET ----------------
  const OPS = { pompaNyala: false }, SK = SetKampung.kebunKendi(scene, v3(0, 0, 0), OPS);
  const HOLE = v3(3.6, 0, 0.4);   // lubang kendi hook (baris depan, di ujung kebun Mbah)
  for (const z of [0.4, -0.9]) { const c = PR.tanamanCabai({ seed: 77 + z * 10, tinggi: 0.56 }); c.position.set(4.05, 0, z); c.rotation.y = 1.3 + z; add(c, "cabai"); }
  const F1 = bingkai(3.6, -0.9, 0), F2 = bingkai(3.6, -0.16, 0), F3 = bingkai(3.2, -1.93, P), F5 = bingkai(-3.44, 0.83, 0.6), F6 = bingkai(-1.9, -0.35, 0), F8 = bingkai(1.01, -0.02, 0), F9 = bingkai(-0.35, -0.02, P / 2);
  const MB = [1.66, -0.42], MB_ARAH = -0.55;   // posisi Mbah "sudah di belakang Ujang" (beat penjelasan & penutup)
  SK.baleKendi.glasir.position.set(0.06, 0.52, 0.25); SK.baleKendi.kusam.visible = false; SK.grup.updateMatrixWorld(true);
  const KG = SK.baleKendi.glasir.getWorldPosition(v3(0, 0, 0)), AT = KG.y;
  const kendiC = SK.kendi[4], akarC = PR.akarKendi(); kendiC.add(akarC);   // kendi yang dicabut Ujang (baris depan, dekat pagar)
  const SELANG0 = [v3(-3.55, 0.54, 1.45), v3(-3.3, 0.02, 1.6), v3(-2.2, 0.012, 1.2), v3(-1.4, 0.012, 0.6), v3(-1.1, 0.012, -0.2)], UJUNG_SELANG = SELANG0[4].clone(), ARAH_SELANG = SELANG0[4].clone().sub(SELANG0[3]).normalize();
  let selangDiubah = false;

  // ---------------- PROPERTI ----------------
  const cangkul = add(PR.cangkul(), "cangkul"), bongkah = add(PR.bongkah(12), "bongkah");
  const kendiH = add(PR.kendi(), "kendi"), gH = add(PR.gundukan(), "gundukan"), bH = add(PR.batu({ seed: 9 }), "batu"), kB = add(PR.kendi(), "kendi kusam");
  const gayung = add(PR.gayung(), "gayung"), airM = new T3.MeshStandardMaterial({ color: lin("#a8dcff"), transparent: true, opacity: 0.7, roughness: 0.1 });
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 8), airM), "aliran"); aliran.userData.tanpaGaris = true;
  const gelas = add(new T3.Group(), "gelas teh"); { const g = new T3.Mesh(new T3.CylinderGeometry(0.03, 0.026, 0.08, 14), new T3.MeshStandardMaterial({ color: lin("#f2ece0"), roughness: 0.3, transparent: true, opacity: 0.85 })); g.position.y = 0.04; gelas.add(g);
    const teh = new T3.Mesh(new T3.CircleGeometry(0.027, 14), new T3.MeshStandardMaterial({ color: lin("#8a4a1a"), roughness: 0.2 })); teh.rotation.x = -P / 2; teh.position.y = 0.065; gelas.add(teh); }
  const ember = add(PR.ember({ warna: "#d8503a" }), "timba"); ember.scale.setScalar(0.75);
  const taliM = new T3.MeshStandardMaterial({ color: lin("#c8b080"), roughness: 0.9 }), taliA = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 1, 6), taliM), "tali"), taliB = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 1, 6), taliM), "tali");
  const pancar = add(PR.selang([v3(0, 0, 0), v3(0, 0, 1)]), "pancaran"); pancar.material = new T3.MeshStandardMaterial({ color: lin("#cdeeff"), roughness: 0.05, transparent: true, opacity: 0.75 }); pancar.castShadow = false;
  const tetesAir = []; for (let i = 0; i < 26; i++) { const d = add(new T3.Mesh(new T3.SphereGeometry(0.012, 6, 5), new T3.MeshStandardMaterial({ color: lin("#bfe6ff"), roughness: 0.1, transparent: true, opacity: 0.85 })), "tetes"); d.userData.tanpaGaris = true; tetesAir.push(d); }
  const keringat = [0, 1, 2].map(() => { const d = add(new T3.Mesh(new T3.SphereGeometry(0.009, 8, 6), new T3.MeshStandardMaterial({ color: lin("#d8f0ff"), roughness: 0.05, transparent: true, opacity: 0.9 })), "keringat"); d.scale.y = 1.5; d.userData.tanpaGaris = true; return d; });
  const udara = [0, 1, 2, 3, 4].map(() => { const d = add(new T3.Mesh(new T3.SphereGeometry(0.03, 10, 8), new T3.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.5, depthWrite: false })), "udara"); d.userData.tanpaGaris = true; return d; });
  const tetesAkhir = add(new T3.Mesh(new T3.SphereGeometry(0.014, 8, 6), new T3.MeshStandardMaterial({ color: lin("#bfe6ff"), roughness: 0.1 })), "tetes terakhir"); tetesAkhir.userData.tanpaGaris = true;
  // studio diagram potongan (jauh di z 30): dinding tanah penampang, kendi belah kusam (rembes + akar) & glasir (tertahan), cabai di atas
  const DG = add(new T3.Group(), "diagram"), DY = 3, DZ = 30, DS = 2.2, TANAH_Y = 0.05 + 0.29 * DS;
  { const tx = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#fff1cf"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(240,190,90,.22)"; for (let y = 8; y < 512; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 512; x += 16) { g.beginPath(); g.arc(x, y, 3.2, 0, P * 2); g.fill(); } const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(4, 3); return t; })();
    const bd = new T3.Mesh(new T3.PlaneGeometry(9, 7), new T3.MeshBasicMaterial({ map: tx })); bd.position.set(0.5, 2.2, DZ - 1.4); bd.userData.tanpaGaris = true; DG.add(bd);
    const tnTx = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#7a4a26"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${acak(i, 1) > 0.5 ? "40,22,10" : "160,110,60"},${0.25 + acak(i, 2) * 0.3})`; g.fillRect(acak(i, 3) * 512, acak(i, 4) * 256, 2 + acak(i, 5) * 4, 2 + acak(i, 6) * 3); } g.fillStyle = "#5a3418"; g.fillRect(0, 0, 512, 10); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; })();
    const tn = new T3.Mesh(new T3.BoxGeometry(3.6, TANAH_Y + 1.2, 0.66), new T3.MeshStandardMaterial({ map: tnTx, roughness: 0.95 })); tn.position.set(0.55, (TANAH_Y - 1.2) / 2, DZ - 0.67); DG.add(tn); }
  const dKusam = PR.kendiPotong(), dGlasir = PR.kendiPotong({ glasir: true }), akarD = PR.akarKendi(); dKusam.add(akarD); akarD.userData.set(1);
  akarD.children.forEach((c) => { c.geometry.computeBoundingSphere(); if (c.position.z + c.geometry.boundingSphere.center.z > 0.0 || c.geometry.type !== "TubeGeometry") c.visible = false; });   /* gumpalan tanah tak ikut: bukan penampang */   // belahan: akar hanya di sisi belakang
  dKusam.scale.setScalar(DS); dKusam.position.set(0, 0.05, DZ); dGlasir.scale.setScalar(DS); dGlasir.position.set(1.1, 0.05, DZ); DG.add(dKusam, dGlasir);
  const cabaiD = PR.tanamanCabai({ seed: 5, tinggi: 0.62 }); cabaiD.position.set(0.42, TANAH_Y, DZ - 0.45); DG.add(cabaiD);
  const gelapkanBatu = (o) => o.traverse((m) => { if (m.isMesh && m.material && m.material.color) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.55); } }); gelapkanBatu(bH); SK.batu.forEach(gelapkanBatu);
  DG.position.y = DY;   /* diagram diangkat 3 m: rumput set tak menembus penampang tanah */
  const BENDA = [cangkul, bongkah, kendiH, gH, bH, kB, gayung, aliran, gelas, ember, taliA, taliB, pancar, ...tetesAir, ...keringat, ...udara, tetesAkhir, DG];

  // ---------------- TOKOH ----------------
  const mbah = tk("mbah_sumi"), ujang = tk("ujang"); mbah.D.label = "Mbah Darsih";
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.18 }),
    menimbang: Object.assign({}, E0, { alis: 0.18, miring: 0.5, kelopak: 0.4, senyum: -0.05, lebar: 0.4 }),
    lelah: Object.assign({}, E0, { alis: -0.15, kelopak: 0.45, senyum: -0.1, buka: 0.22, lebar: 0.5 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    lesu: Object.assign({}, E.sedih, { kelopak: 0.55, senyum: -0.5 }),
    bingung: Object.assign({}, E0, { alis: -0.22, alisT: 0.015, miring: 0.9, kelopak: 0.12, pupil: 0.85, senyum: -0.25, buka: 0.25, lebar: 0.4 }),
    malu: Object.assign({}, E.senang, { alis: -0.35, alisT: 0.01, kelopak: 0.35, buka: 0.2, senyum: 0.7 }),
    geli: Object.assign({}, E.senang, { alis: 0.08, miring: 0.35, kelopak: 0.42, buka: 0.12, senyum: 0.8 }),
    alisNaik: Object.assign({}, E0, { alis: -0.2, alisT: 0.012, miring: 0.75, kelopak: 0.4, senyum: 0.45 }),
    panik: Object.assign({}, E.kaget, { alis: -0.35, alisT: 0.02, buka: 0.55, senyum: -0.35, pupil: 0.75 }),
    terpana: Object.assign({}, E.kaget, { buka: 0.45, kelopak: 0.05, pupil: 0.8, senyum: 0.05 }),
    dengar: Object.assign({}, E0, { alis: -0.1, alisT: 0.006, kelopak: 0.15, senyum: 0.05, lebar: 0.4 })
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
  // berdiri membungkuk dari pinggang, kaki tetap lurus (rok tak boleh masuk mode duduk/kubah)
  function bungkuk(k, t, o, w) {
    k.root.visible = true; Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.015 * Math.max(0, w) + (o.lutut || 0);
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.05; St.kaki.R.x = -LD - 0.05; St.kaki.L.z = 0.08; St.kaki.R.z = -0.08;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  const celingukan = (k, u, a, b) => { if (u > a && u < b) k.J.kepala.rotation.y += 0.7 * Math.sin(((u - a) / (b - a)) * P * 2) * ss((u - a) / 0.15) * ss((b - u) / 0.15); };
  const tunjuk = (k, s, ke, w) => { const bh = k.posisi(s === "R" ? "bahuR" : "bahuL"), ar = ke.clone().sub(bh).normalize(), n = v3(0, -1, 0).addScaledVector(ar, ar.y).normalize(); telapak(k, s, bh.clone().addScaledVector(ar, 0.44), ar, n, "tunjuk", s === "R" ? kutub(k, "R") : kutub(k, "L"), w); };
  const mulutKendi = (kd) => kd.localToWorld(v3(0, 0.34, 0));

  // ---------------- AKSI (kartu lab dipindah ke set) ----------------
  function aksiCangkul(t, u) {   // kartu 1 di F1: angkat pelan -> hantam cepat (hit di HOLE), bongkah terlempar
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
  function aksiKubur(t, u) {   // kartu 2 di F2: kendi dipegang di leher, diturunkan, dilepas jatuh ke lubang (u 1,35), tegak, tepuk-tepuk debu, puas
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
    ekspresi(mbah, u < 2.2 ? EX.fokus : campur(EX.fokus, EX.geli, (u - 2.2) / 0.5)); mbah.lihat(u < 1.7 ? leher : HOLE);
  }
  function aksiPilih(t, u) {   // kartu 3 di bale (F3): sentuh kendi glasir (0,3–1,5), geleng (1,3–2,1), dua tangan mengangkat kendi kusam ke dada (2,3–3,2)
    kB.visible = true; diam(mbah, t, F3.asal(0, -0.05), F3.yaw);
    const naik = ss((u - 2.3) / 0.9); kB.position.copy(F3.p(-0.24, AT, 0.42)).lerp(RL(mbah, 0, 0.78, 0.33), naik); kB.rotation.set(0, F3.yaw, 0); kB.updateMatrixWorld(true);
    const sentuh = ss((u - 0.3) / 0.4) * (1 - ss((u - 1.2) / 0.3));
    if (sentuh > 0) telapak(mbah, "L", KG.clone().add(F3.d(0, 0.24, 0.1)), F3.d(0, -0.3, -1).normalize(), F3.d(0, -1, 0.3).normalize(), "santai", kutubBawah(mbah, "L"), sentuh, 0.08);
    const ambil = ss((u - 2.0) / 0.3);
    if (ambil > 0) { genggam(mbah, "L", kB.localToWorld(v3(0.14, 0.15, 0)), v3(0, 1, 0), F3.d(-1, 0, 0), kutubBawah(mbah, "L"), ambil); genggam(mbah, "R", kB.localToWorld(v3(-0.14, 0.15, 0)), v3(0, 1, 0), F3.d(1, 0, 0), kutubBawah(mbah, "R"), ambil); }
    if (u > 1.3 && u < 2.1) mbah.J.kepala.rotation.y += 0.32 * Math.sin((u - 1.3) * P * 2 / 0.4) * ss((u - 1.3) / 0.1) * ss((2.1 - u) / 0.1);
    ekspresi(mbah, u < 1.2 ? EX.menimbang : u < 2.2 ? campur(EX.menimbang, "datar", (u - 1.2) / 0.3) : campur("datar", EX.fokus, (u - 2.2) / 0.5));
    mbah.lihat(u < 2.1 ? KG.clone().add(v3(0, 0.2, 0)) : kB.localToWorld(v3(0, 0.2, 0)));
  }
  function aksiJalanKendi(t, s) {   // kartu 10 (jembatan bale -> kebun): berjalan memeluk kendi kusam
    mbah.root.visible = kB.visible = true; Gerak.jalan(mbah, s, { asal: [3.28, -1.72], arah: 0.26, gaya: "santai" }); mbah.root.updateMatrixWorld(true);
    kB.quaternion.copy(mbah.root.quaternion); kB.position.copy(RL(mbah, 0, mbah.U.pinggul + 0.12, 0.3)); kB.updateMatrixWorld(true);
    genggam(mbah, "L", kB.localToWorld(v3(0.14, 0.17, 0)), AK(mbah, 0, 1, 0), AK(mbah, -1, 0, 0), kutubBawah(mbah, "L")); genggam(mbah, "R", kB.localToWorld(v3(-0.14, 0.17, 0)), AK(mbah, 0, 1, 0), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
    ekspresi(mbah, EX.fokus); mbah.lihat(RL(mbah, 0, 0.2, 2.0));
  }
  function aksiIsi(t, u) {   // kartu 4 di F2: gayung menuang ke mulut kendi (0,1–1,9); batu di tangan kiri, dilepas jatuh menutup mulut (u 3,0)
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
  function aksiTeh(t, s, tSeruput, alisNaik, lihatUjang) {   // Mbah duduk di bale, gelas teh di tangan kanan; seruput di tSeruput (±1 dtk)
    mbah.root.visible = gelas.visible = true; Gerak.duduk(mbah, t, { kursi: [3.35, -2.3], arah: 0, dudukY: 0.52, tDuduk: -10 }); mbah.root.updateMatrixWorld(true); GX.tanganDiRok(mbah, 1, {});
    const R0 = mbah.U.kepalaR * (mbah.D.skala || 1), w = ss((s - tSeruput) / 0.35) * (1 - ss((s - tSeruput - 0.9) / 0.35));
    const pangku = mbah.posisi("pinggul").add(AV(mbah, -0.1, 0.16, 0.24)), mulut = mbah.posisi("kepala").add(AV(mbah, 0, 0.3 * R0, 1.12 * R0));
    gelas.position.copy(pangku).lerp(mulut, w); gelas.rotation.set(-0.9 * w, mbah.root.rotation.y, 0, "YXZ"); gelas.updateMatrixWorld(true);
    genggam(mbah, "R", gelas.localToWorld(v3(-0.035, 0.04, 0)), v3(0, 1, 0).applyQuaternion(gelas.quaternion), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
    const sasaran = lihatUjang ? v3(-1.9, 1.2, -0.35) : v3(2.0, 0.4, 0.2); mbah.lihat(w > 0.5 ? null : sasaran); if (w > 0.3) mbah.J.kepala.rotation.x -= 0.12 * w;
    ekspresi(mbah, alisNaik ? campur(E0, EX.alisNaik, (s - alisNaik) / 0.35) : Object.assign({}, E0, { senyum: 0.4 }));
  }
  function aksiSiram(t, s, o) {   // kartu 6 di F6: menyiram selang ke cabai, keringat, lap dahi [o.lap], menoleh ke bale [o.toleh] dengan ekspresi o.e(s)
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
    if (o.toleh != null && s > o.toleh) GL.toleh(ujang, s - o.toleh, v3(3.35, 1.0, -2.3), { maks: 1.0 }); else ujang.lihat(akhir.clone().add(v3(0, 0.3, 0)));
    ekspresi(ujang, o.e(s));
  }
  function aksiPompa(t, s, panik) {   // kartu 5 di F5: menepuk pompa di atas peti (sok / panik)
    OPS.pompaNyala = true; diam(ujang, t, F5.asal(0, 0), F5.yaw + 0.25); const atas = SK.pompa.localToWorld(SK.pompa.userData.atas.clone());
    const laju = panik ? 13 : 7, tepuk = (panik ? 0.05 : 0.035) * Math.abs(Math.sin(s * laju)) * ss((s - 0.1) / 0.2);
    telapak(ujang, "R", atas.clone().add(v3(0, 0.03 + tepuk, 0)), AK(ujang, -0.4, 0, 1), v3(0, -1, 0), "buka", kutub(ujang, "R"), ss(s / 0.25));
    if (panik) { telapak(ujang, "L", atas.clone().add(AV(ujang, 0.14, 0.03 + 0.04 * Math.abs(Math.sin(s * laju + 1.6)), 0.02)), AK(ujang, 0.3, 0, 1), v3(0, -1, 0), "buka", kutub(ujang, "L"), ss(s / 0.25)); ujang.lihat(UJUNG_SELANG.clone().add(v3(0, 0.1, 0))); ekspresi(ujang, "kaget", EX.panik, s / 0.3); }
    else { ekspresi(ujang, "kalem", EX.sok, s / 0.3); ujang.lihat(s < 0.4 ? atas : v3(3.6, 1.35, -0.2)); }
  }
  function aksiMurung(t, u) {   // kartu 7 di F6 (cabai layu): murung bertahap -> menoleh ke kebun Mbah (u 1,6) -> kaget -> bingung + garuk (u 2,4)
    const hijau = v3(1.6, 0.4, -0.3), lesu = ss(u / 1.4) * (1 - ss((u - 1.6) / 0.3));
    if (u > 2.4) { ujang.root.visible = true; GX.gestur(ujang, t, "garuk", ss((u - 2.4) / 0.3), { asal: F6.asal(0, 0), arah: F6.yaw, u, s: "R" }); } else diam(ujang, t, F6.asal(0, 0), F6.yaw);
    ujang.J.kepala.rotation.x += 0.35 * lesu; ujang.J.dada.rotation.x += 0.12 * lesu;
    if (u > 1.6) GL.toleh(ujang, u - 1.6, hijau); else ujang.lihat(F6.p(-0.35, 0.2, 0.7));
    GL.gepeng(ujang, 1 - 0.06 * pulsa(u, 1.85, 0.12) + 0.04 * pulsa(u, 2.0, 0.12));
    ekspresi(ujang, u < 1.6 ? campur("kalem", EX.lesu, u / 1.4) : u < 2.4 ? campur(EX.lesu, "kaget", (u - 1.6) / 0.15) : campur("kaget", EX.bingung, (u - 2.4) / 0.4));
  }
  function aksiLewatPagar(t, u) {   // kartu 9 di F9: kaki kanan lalu kiri melangkahi pagar bambu (0,72 m), celingukan, lalu mengendap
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
  function aksiCabut(t, u) {   // kartu 8 di F8: jongkok, celingukan (0,1–1,0), mencabut kendi berakar (1,0–2,0)
    ujang.root.visible = true; const gd = kendiC.userData.gundukan; gd.userData.set(1 - ss((u - 1.0) / 0.6));
    const cabut = ss((u - 1.0) / 1.0); kendiC.position.set(1.01, -0.26 + 0.5 * cabut, 0.4); kendiC.rotation.z = 0.06 * Math.sin(u * 30) * (cabut > 0 && cabut < 0.6 ? 1 : 0); kendiC.updateMatrixWorld(true); akarC.visible = true; akarC.userData.set(cabut);
    GX.jongkokRaih(ujang, t, { asal: F8.asal(0, 0), arah: F8.yaw, turun: 0.9, lihat: kendiC.localToWorld(v3(0, 0.3, 0)) });
    const w = ss((u - 0.8) / 0.25), leher = kendiC.localToWorld(v3(0, 0.29, 0));
    genggam(ujang, "L", leher.clone().add(F8.d(0.035, 0, 0)), v3(0, 1, 0), F8.d(-1, 0, 0), kutubBawah(ujang, "L"), w); genggam(ujang, "R", leher.clone().add(F8.d(-0.035, 0, 0)), v3(0, 1, 0), F8.d(1, 0, 0), kutubBawah(ujang, "R"), w);
    celingukan(ujang, u, 0.1, 1.0); return cabut;
  }
  function mbahBelakang(t, e, tunjukW, arah) { diam(mbah, t, MB, arah == null ? MB_ARAH : arah); ekspresi(mbah, e); mbah.lihat(kepala(ujang)); if (tunjukW) tunjuk(mbah, "R", kendiC.localToWorld(v3(0, 0.05, 0)), tunjukW); }
  function aksiPeluk(t, s) {   // Ujang berdiri memeluk kendi berakar, menghadap Mbah
    diam(ujang, t, F8.asal(0, 0), 0.55); ujang.root.updateMatrixWorld(true); akarC.visible = true; akarC.userData.set(1); SK.kendi[4].userData.gundukan.userData.set(0);
    kendiC.quaternion.copy(ujang.root.quaternion); kendiC.position.copy(RL(ujang, 0, ujang.U.pinggul + 0.1, 0.3)); kendiC.updateMatrixWorld(true);
    genggam(ujang, "L", kendiC.localToWorld(v3(0.14, 0.17, 0)), AK(ujang, 0, 1, 0), AK(ujang, -1, 0, 0), kutubBawah(ujang, "L")); genggam(ujang, "R", kendiC.localToWorld(v3(-0.14, 0.17, 0)), AK(ujang, 0, 1, 0), AK(ujang, 1, 0, 0), kutubBawah(ujang, "R"));
  }
  const SU = SK.sumur.userData, katrolTimba = () => SK.sumur.localToWorld(SU.katrol.clone()), katrolTarik = () => SK.sumur.localToWorld(v3(0, SU.katrol.y, -0.07));
  const timbaDiKatrol = () => { SU.tali.visible = SU.tali2.visible = false; ember.updateMatrixWorld(true); const g = ember.localToWorld(ember.userData.gagang.clone()), k = katrolTimba(); ember.position.x += k.x - g.x; ember.position.z += k.z - g.z; ember.updateMatrixWorld(true); garis(taliA, k, ember.localToWorld(ember.userData.gagang.clone())); };   /* tali bawaan sumur diganti tali timba yang tepat di gagang */
  function aksiTimba(t, s, turun) {   // Mbah di sisi sumur menurunkan timba (tali dari palang)
    const sm = SK.titik.sumur, palang = v3(sm.x, 1.37, sm.z); ember.visible = taliA.visible = taliB.visible = true;
    diam(mbah, t, [sm.x - 0.66, sm.z - 0.28], 0.3); mbah.root.updateMatrixWorld(true);
    const tangan = v3(sm.x - 0.2, 1.02, sm.z - 0.12), ayun = 0.03 * Math.sin(s * 5), yE = lerp(0.98, 0.5, ss(turun));
    ember.userData.setAir(0); ember.position.set(sm.x, yE, sm.z); ember.rotation.set(0, 0, 0.05 * Math.sin(s * 3));   /* timba turun = KOSONG */ timbaDiKatrol(); garis(taliB, katrolTarik(), tangan);
    const ar = katrolTarik().sub(tangan).normalize();
    genggam(mbah, "L", tangan.clone().addScaledVector(ar, 0.07 + ayun), ar, AK(mbah, -1, 0, 0), kutub(mbah, "L")); genggam(mbah, "R", tangan.clone().addScaledVector(ar, -0.05 - ayun), ar, AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
    ekspresi(mbah, Object.assign({}, EX.fokus, { senyum: 0.05 })); mbah.lihat(v3(sm.x, 0.5, sm.z));
  }

  // ---------------- SHOT (waktu dari vo/kata.json; s = detik sejak awal shot) ----------------
  const SHOT = [
    // B1 Narator: "Kemarau panjang, Mbah Darsih malah mengubur kendi di kebun cabainya."
    { t: 0.0, n: "1a HOOK cangkul menghantam tanah retak", w: "pagi", m: "hangat", sisip: true, teks: [[0.05, 1.6, "KENDI<br>DIKUBUR?!"]],
      blur: (s) => (s > 0.04 && s < 0.4 ? { mblur: 1 } : {}),   // motion blur singkat hanya saat cangkul menghantam
      a(s, t) { aksiCangkul(t, t + 0.67); mbah.root.visible = true; },
      c: frontal(() => HOLE.clone().add(v3(0, 0.3, 0)), { tinggi: 1.5, tinggi1: 1.05, yaw: 0.5, naik: 0.06, mm: 40 }) },
    { t: 1.6, n: "1b ORANG Mbah membungkuk menurunkan kendi", w: "pagi", m: "hangat", subjek: () => mbah, teks: [[0, 1.0, "KENDI<br>DIKUBUR?!"]],
      a(s, t) { aksiKubur(t, t - 1.65); }, c: potret(mbah, "sedang", { sudut: 0.5, naik: 0.12 }) },
    { t: 2.85, n: "1c BARANG kendi meluncur masuk lubang", w: "pagi", m: "hangat", sisip: true,
      blur: (s, u, c) => ({ dof: 1, fokus: c.p.distanceTo(c.l), bukaan: 5 }),   // dof ringan: kendi menonjol dari latar cabai
      a(s, t) { aksiKubur(t, t - 1.65); }, c: frontal(() => HOLE.clone().add(v3(0, 0.1, 0.05)), { tinggi: 0.75, yaw: 1.35, naik: 0.6, mm: 50 }) },
    { t: 4.1, n: "1d ORANG Mbah tegak, tepuk debu, puas", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiKubur(t, t - 1.65); }, c: potret(mbah, "sedang", { sudut: -0.35 }) },
    // B2 Ujang: "Mbah, nanem kendi biar tumbuh guci? Mending sewa pompa saya, sejam sepuluh ribu!"
    { t: 5.3, n: "2a ORANG Ujang menepuk pompa, mengejek", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { aksiPompa(t, s, false); }, c: potret(ujang, "sedang", { dengan: () => SK.pompa.localToWorld(SK.pompa.userData.atas.clone()), sudut: 0.1, naik: -0.08 }) },
    { t: 6.9, n: "2a2 BARANG leher kendi di gundukan", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { diam(mbah, t, F2.asal(0, -0.06), F2.yaw); ekspresi(mbah, EX.fokus); mbah.lihat(HOLE); }, c: frontal(() => HOLE.clone().add(v3(0, 0.1, 0)), { tinggi: 0.8, yaw: -0.35, naik: 0.3 }) },
    { t: 8.45, n: "2b BARANG papan SEWA POMPA", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiPompa(t, s + 3.15, false); }, c: frontal(() => SK.pompa.userData.papan.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.74, 0)), { tinggi: 0.7, yaw: 0.2, naik: 0.08 }) },
    { t: 9.65, n: "2c ORANG Ujang 'sejam sepuluh ribu!' lalu tertawa terbungkuk", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { if (s < 0.95) aksiPompa(t, s + 4.35, false); else { OPS.pompaNyala = true; ujang.root.visible = true; GL.terbungkuk(ujang, t, s - 0.95, { asal: F5.asal(0, 0), arah: F5.yaw + 0.25 }); ekspresi(ujang, EX.sok, "senang", (s - 0.95) / 0.25); } },
      c: potret(ujang, "sedang", { sudut: 0.15 }) },
    // B3 Narator: "Anehnya, kendi yang mengilap malah ditolak. Mbah pilih yang kasar dan kusam."
    { t: 11.2, n: "3a ORANG Mbah di bale menimbang dua kendi", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { aksiPilih(t, t - 12.5); }, c: potret(mbah, "sedang", { sudut: 0.3, naik: 0.08 }) },
    { t: 12.6, n: "3a2 BARANG telapak menyentuh kendi mengilap", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiPilih(t, t - 12.5); }, c: frontal(() => KG.clone().add(v3(0, 0.2, 0)), { tinggi: 0.6, yaw: P - 0.45, naik: 0.2 }) },
    { t: 13.7, n: "3a3 ORANG Mbah menggeleng", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { aksiPilih(t, t - 12.5); }, c: potret(mbah, "dekat", { sudut: 0.2 }) },
    { t: 14.6, n: "3b BARANG dua kendi, yang kusam diangkat", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiPilih(t, t - 12.5); }, c: frontal(() => F3.p(0, AT + 0.22, 0.42), { tinggi: 0.85, yaw: P + 0.15, naik: 0.18 }) },
    { t: 16.5, n: "3c JEMBATAN Mbah berjalan ke kebun memeluk kendi", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { aksiJalanKendi(t, s); },
      c: (s, u) => { const r = mbah.root.position; return { p: v3(r.x + 2.1, 1.05, r.z + 1.2), l: v3(r.x, 0.8, r.z + 0.25), mm: 35, gg: 0.15 }; } },
    // B4 Narator: "Kendinya diisi air... lalu mulutnya ditutup batu."
    { t: 17.5, n: "4a ORANG Mbah menuang gayung ke kendi", w: "pagi", m: "cerah", subjek: () => mbah,
      a(s, t) { aksiIsi(t, t - 17.6); }, c: potret(mbah, "penuh", { sudut: -0.6, naik: 0.2, lantai: 0 }) },
    { t: 19.3, n: "4b BARANG makro batu menutup mulut kendi", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiIsi(t, t - 17.6); }, c: frontal(() => mulutKendi(kendiH).add(v3(0, 0.06, 0.02)), { tinggi: 0.45, yaw: 1.35, naik: 0.8, mm: 55 }) },
    // B5 Ujang: "(tawa) Airnya diumpetin? Cabainya mau minum lewat mana?"
    { t: 21.5, n: "5a ORANG Ujang tertawa di pagar", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { diam(ujang, t, [-0.5, 0.95], P / 2 - 0.55); const ketawa = ss((s - 0.3) / 0.15) * (1 - ss((s - 1.25) / 0.25)); ujang.J.dada.rotation.x -= 0.14 * ketawa; ujang.J.kepala.rotation.x -= 0.22 * ketawa; ujang.root.position.y += 0.012 * ketawa * Math.abs(Math.sin(s * 16));
        ekspresi(ujang, s < 1.3 ? campur("kalem", "senang", (s - 0.25) / 0.15) : campur("senang", EX.sok, (s - 1.3) / 0.3)); ujang.lihat(v3(3.6, 1.2, -0.2)); },
      c: potret(ujang, "sedang", { sudut: 0.2 }) },
    { t: 24.1, n: "5b BARANG cabai & kendi bertutup batu", w: "pagi", m: "cerah", sisip: true,
      a(s, t) {}, c: frontal(() => HOLE.clone().add(v3(-0.1, 0.25, 0)), { tinggi: 1.0, yaw: -0.4, naik: 0.12 }) },
    // B6 Mbah: "Lewat kaki, Jang."  (tanpa menoleh, senyum kecil, menunjuk kaki cabai)
    { t: 26.2, n: "5c ORANG Mbah 'Lewat kaki, Jang' (low kecil)", w: "pagi", m: "hangat", bicara: () => mbah,
      a(s, t) { diam(mbah, t, F2.asal(0, -0.1), F2.yaw); tunjuk(mbah, "R", mulutKendi(kendiH), ss((s - 0.1) / 0.25)); ekspresi(mbah, EX.fokus, campur(EX.fokus, EX.geli, 0.45), (s - 0.2) / 0.4); mbah.lihat(mulutKendi(kendiH)); },
      c: potret(mbah, "dekat", { sudut: 0.25, naik: -0.12 }) },
    // B7 Narator: "Seminggu cuma diisi dua kali. Ujang? Nyiram tiap pagi."
    { t: 27.75, n: "6a ORANG Mbah duduk di bale minum teh", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiTeh(t, s, 1.2, null, false); }, c: potret(mbah, "penuh", { sudut: 0.3, lantai: 0 }) },
    { t: 30.75, n: "6b ORANG Ujang menyiram, berkeringat", w: "pagi", m: "hangat", subjek: () => ujang,
      a(s, t) { aksiSiram(t, s, { lap: [1.2, 2.2], e: () => EX.lelah }); }, c: potret(ujang, "sedang", { sudut: 0.45 }) },
    // B8 Ujang: "Nanti kalau layu, sewanya saya diskon, Mbah!"
    { t: 33.45, n: "6c ORANG Ujang menoleh ke bale, sok", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { aksiSiram(t, s + 2.7, { toleh: 2.75, e: (q) => campur(EX.lelah, EX.sok, (q - 2.75) / 0.35) }); }, c: potret(ujang, "sedang", { sudut: 0.75 }) },
    { t: 36.45, n: "6d ORANG Mbah menyeruput teh, alis naik (tanpa VO)", w: "pagi", m: "hangat", subjek: () => mbah,
      a(s, t) { aksiTeh(t, s, 0.05, 0.55, true); }, c: potret(mbah, "dekat", { sudut: -0.2, naik: -0.08 }) },
    // B9 Narator (murung): "Sebulan kemudian, sumur kampung surut. Pompa Ujang cuma nyedot angin."
    { t: 37.65, n: "7a1 ORANG Mbah menurunkan timba di sumur", w: "pagi", m: "dingin", subjek: () => mbah,
      a(s, t) { aksiTimba(t, s, s / 1.8); }, c: potret(mbah, "sedang", { yawAbs: -0.3, naik: 0.1 }) },
    { t: 39.45, n: "7a2 BARANG sumur surut: timba sampai ke sisa air", w: "pagi", m: "dingin", sisip: true,
      a(s, t) { const sm = SK.titik.sumur; ember.visible = taliA.visible = true; const k = ss(s / 1.3); ember.position.set(sm.x, 0.585, sm.z); ember.scale.setScalar(0.75 * (1 - 0.6 * k)); ember.rotation.set(0, 0, 0.5 * ss((s - 1.3) / 0.3) * (1 - ss((s - 1.65) / 0.15))); ember.userData.setAir(0.65 * ss((s - 1.4) / 0.3));   /* kosong saat turun -> sampai sisa air: miring menyendok, terisi */ timbaDiKatrol(); },
      c: frontal(() => v3(SK.titik.sumur.x, 0.6, SK.titik.sumur.z), { tinggi: 0.95, yaw: 0, naik: 0.85, mm: 50 }) },
    { t: 41.25, n: "7b1 ORANG pompa meraung, Ujang panik menepuk", w: "pagi", m: "dingin", subjek: () => ujang,
      a(s, t) { aksiPompa(t, s, true); }, c: potret(ujang, "sedang", { sudut: -0.15 }) },
    { t: 42.35, n: "7b2 BARANG ujung selang hanya menyembur udara + tetes terakhir", w: "pagi", m: "dingin", sisip: true,
      a(s, t) { OPS.pompaNyala = true; udara.forEach((d, j) => { const tau = ((s * 2.4 + j / udara.length) % 1); d.visible = true; d.position.copy(UJUNG_SELANG).addScaledVector(ARAH_SELANG, 0.04 + 0.3 * tau).add(v3(0, 0.03 + 0.08 * tau, 0)); d.scale.setScalar(0.4 + 1.6 * tau); d.material.opacity = 0.45 * (1 - tau); });
        const tt = cl((s - 0.7) / 0.35, 0, 1); tetesAkhir.visible = s > 0.4 && tt < 1; tetesAkhir.position.copy(UJUNG_SELANG).addScaledVector(ARAH_SELANG, 0.02).add(v3(0, 0.015 - 0.01 * tt * tt, 0)); tetesAkhir.scale.set(1, 1 + 0.6 * ss((s - 0.4) / 0.3), 1); },
      c: frontal(() => UJUNG_SELANG.clone().add(v3(0.05, 0.06, -0.08)), { tinggi: 0.45, yaw: 0.6, naik: 0.28, mm: 50 }) },
    // B10 Narator (murung): "Kebun Ujang layu semua..."
    { t: 43.65, n: "7c ORANG Ujang murung di antara cabai layu (high-angle)", w: "pagi", m: "sedih", subjek: () => ujang,
      a(s, t) { aksiMurung(t, Math.min(s, 1.55)); }, c: potret(ujang, "penuh", { sudut: 0.25, naik: 0.42, lantai: 0 }) },
    // B11 Narator (take 2, takjub): "...kebun Mbah Darsih hijau lebat, pas harga cabai melonjak."
    { t: 45.95, n: "8a KONTRAS kamera menyeberangi pagar: layu | hijau", w: "pagi", m: "cerah", sisip: true, lebar: true,
      a(s, t) { aksiMurung(t, 1.55); },
      c: (s, u) => { const k = ss(u); return { p: v3(lerp(-2.2, 2.4, k), 1.05 + 0.75 * Math.sin(P * k), 2.1), l: v3(lerp(-1.6, 1.9, k), 0.32, -0.25), mm: 28, gg: 0.1 }; } },
    { t: 48.1, n: "8a2 BARANG papan harga cabai melonjak", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { }, c: frontal(() => SK.papanHarga.getWorldPosition(v3(0, 0, 0)), { tinggi: 1.45, yaw: 1.2, naik: 0.05 }) },
    // B12 Ujang: "Lho... kok bisa?"
    { t: 49.5, n: "8b ORANG Ujang menoleh: kaget -> bingung, garuk", w: "pagi", m: "cerah", bicara: () => ujang,
      a(s, t) { aksiMurung(t, s + 1.55); }, c: potret(ujang, "dekat", { sudut: 0.55 }) },
    // B13 Narator (misterius): "Diam-diam Ujang mencabut satu kendi. Akar cabai memeluknya rapat."
    { t: 51.05, n: "9a1 JEMBATAN Ujang melangkahi pagar mengendap", w: "pagi", m: "redup", subjek: () => ujang,
      a(s, t) { aksiLewatPagar(t, s * 1.25); }, c: frontal(() => v3(0.05, 0.75, -0.02), { tinggi: 2.1, yaw: 0.65 }) },
    { t: 52.95, n: "9a2 ORANG Ujang jongkok, celingukan, mencabut kendi", w: "pagi", m: "redup", subjek: () => ujang,
      a(s, t) { aksiCabut(t, s - 0.15); ekspresi(ujang, s < 1.2 ? "curiga" : campur("curiga", EX.terpana, (s - 1.4) / 0.3)); }, c: potret(ujang, "sedang", { sudut: 0.3, lantai: 0 }) },
    { t: 54.7, n: "9b BARANG makro akar putih memeluk kendi", w: "pagi", m: "sorot", sisip: true,
      blur: (s, u, c) => ({ dof: 1, fokus: c.p.distanceTo(c.l), bukaan: 5 }),   // dof ringan: akar menonjol
      a(s, t) { aksiCabut(t, s + 1.6); ekspresi(ujang, EX.terpana); }, c: frontal(() => kendiC.localToWorld(v3(0, 0.08, 0)), { tinggi: 0.62, tinggi1: 0.52, yaw: 0.25, naik: -0.04, mm: 50 }) },
    // B14 Mbah (dari belakang): "Airnya rembes pelan, langsung ke kaki cabai, Jang. (jeda) Yang mengilap, porinya ketutup."
    { t: 56.55, n: "10a ORANG→DUA Mbah sudah di belakang Ujang, Ujang menoleh kaget", w: "pagi", m: "cerah", bicara: () => mbah,
      a(s, t) { aksiCabut(t, 3.6); GL.toleh(ujang, s - 0.05, kepala(mbah), { maks: 1.25 }); GL.gepeng(ujang, 1 - 0.05 * pulsa(s, 0.2, 0.12));
        ekspresi(ujang, s < 0.15 ? EX.terpana : s < 0.9 ? "kaget" : campur("kaget", EX.dengar, (s - 0.9) / 0.4)); mbahBelakang(t, EX.fokus, ss((s - 0.8) / 0.3)); },
      c: potret(mbah, "sedang", { dengan: ujang, yawAbs: -0.25 }) },
    { t: 58.55, n: "10b DIAGRAM kendi belah: air merembes ke akar", w: "pagi", m: "cerah", sisip: true, label: [0.1, 1.4], labelTeks: "TANAH LIAT BERPORI",
      a(s, t) { DG.visible = true; dKusam.userData.setAir(0.8); dKusam.userData.setRembes(t, 1); dGlasir.userData.setAir(0.8); dGlasir.userData.setRembes(t, 1); },
      c: frontal(() => v3(0, DY + 0.62, DZ), { tinggi: 1.35, tinggi1: 1.2, yaw: 0 }) },
    { t: 59.95, n: "10b2 DIAGRAM label hemat air", w: "pagi", m: "cerah", sisip: true, label: [0.05, 1.45], labelTeks: "BISA HEMAT ± 60–70%<small>vs siram gembor · Univ. of Arizona Extension, 2021</small>",
      a(s, t) { DG.visible = true; dKusam.userData.setAir(0.8); dKusam.userData.setRembes(t, 1); dGlasir.userData.setAir(0.8); dGlasir.userData.setRembes(t, 1); },
      c: frontal(() => v3(0, DY + 0.62, DZ), { tinggi: 1.2, tinggi1: 1.08, yaw: 0 }) },
    { t: 61.4, n: "10c DIAGRAM kendi glasir: air tertahan", w: "pagi", m: "cerah", sisip: true, label: [0.15, 2.7], labelTeks: "PORI TERTUTUP", teks: [[0.5, 2.75, "Mbah isi ± 2× seminggu · sesuaikan tanah & cuaca", "kredit"]],
      a(s, t) { DG.visible = true; dKusam.userData.setAir(0.8); dKusam.userData.setRembes(t, 1); dGlasir.userData.setAir(0.8); dGlasir.userData.setRembes(t, 1); },
      c: frontal((s, u) => v3(lerp(0.0, 1.1, ss(s / 0.6)), DY + 0.62, DZ), { tinggi: 1.3, tinggi1: 1.18, yaw: 0 }) },
    // B15 Mbah (geli): "(kekeh) Mau sewa kendi, Jang? Sejam sepuluh ribu."  (potongan VO pengganti, vo/ganti-b15.py)
    { t: 63.95, n: "11a DUA Mbah geli menawarkan sewa kendi, Ujang malu memeluk kendi", w: "pagi", m: "cerah", bicara: () => mbah,
      a(s, t) { aksiPeluk(t, s); ekspresi(ujang, "kaget", EX.malu, (s - 0.2) / 0.5); ujang.lihat(kepala(mbah)); mbahBelakang(t, campur(EX.dengar, EX.geli, (s - 0.05) / 0.3), 0, 0.05); mbah.J.dada.rotation.x += 0.03 * Math.sin(s * 22) * (1 - ss((s - 0.4) / 0.2)); },
      c: potret(mbah, "sedang", { dengan: ujang, yawAbs: 0.6 }) },
    { t: 66.2, n: "11a2 ORANG Mbah 'Sejam sepuluh ribu' alis naik (low kecil)", w: "pagi", m: "cerah", bicara: () => mbah,
      a(s, t) { aksiPeluk(t, s); ekspresi(ujang, EX.malu); ujang.lihat(kepala(mbah)); mbahBelakang(t, campur(EX.geli, Object.assign({}, EX.geli, { alis: -0.2, alisT: 0.012, miring: 0.7 }), s / 0.4), 0, 0.05); },
      c: potret(mbah, "dekat", { sudut: 0.1, naik: -0.1 }) },
    { t: 67.75, n: "11b AKHIR kebun kendi berbatu (loop ke hook)", w: "pagi", m: "cerah", sisip: true, lebar: true, tanpaZoom: true,
      a(s, t) { aksiPeluk(t, s); ujang.root.position.y += 0.01 * Math.abs(Math.sin(s * 14)); ujang.J.dada.rotation.x -= 0.06; ekspresi(ujang, EX.malu, "senang", s / 0.4); ujang.lihat(kepala(mbah)); mbahBelakang(t, "senang", 0, 0.05); },
      c: frontal(() => HOLE.clone().add(v3(0, 0.3, 0)), { tinggi: 1.5, tinggi1: 1.4, yaw: 0.5, naik: 0.06, mm: 40 }) }
  ];
  const DUR = 69.4;

  // ---------------- lapis bersama: lip-sync dari VO (hanya penutur) + zoom maju pelan tiap shot ----------------
  const KATA = window.KATA_KENDI, BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_KENDI }), PENUTUR = [[ujang, "Ujang"], [mbah, "Mbah Darsih"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (!sh.tanpaZoom) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.08 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };
  });
  const css = document.createElement("style"); css.textContent = ".ov.kredit{top:25%;bottom:auto;left:8%;right:8%;font:800 min(3.6vw,2vh)/1.35 system-ui,Arial,sans-serif;-webkit-text-stroke:0;text-shadow:0 .2vh .4vh #000,0 0 .3vh #000;color:#fff7d0}"; document.head.appendChild(css);

  // ---------------- keadaan dunia per waktu cerita ----------------
  let layu0 = -1, air0 = -1, harga0 = -1;
  K.mulai({
    nama: "KendiKebun", DUR, SHOT, BENDA, env: ["pagi"], KATA,
    KUNING: new Set(["KENDI", "POMPA", "MENGILAP", "KUSAM", "BATU", "KAKI", "LAYU", "SURUT", "ANGIN", "HIJAU", "AKAR", "REMBES", "PORINYA", "KETUTUP", "DISKON"]),
    PIL: [[27.85, 30.7, "2× SEMINGGU", "putih"], [30.85, 33.4, "TIAP PAGI", "kuning"], [37.7, 41.2, "SEBULAN KEMUDIAN", "kuning"]],
    EFEK: [{ t: 0.25, d: 0.6, jenis: "ledak", teks: "DUK!", di: () => HOLE.clone().add(v3(0, 0.05, 0)), geser: [0.22, -0.3], besar: 0.16 }, { t: 49.7, d: 0.6, jenis: "kaget", di: () => [{ p: kepala(ujang), r: 0.16 }] }, { t: 56.75, d: 0.6, jenis: "kaget", di: () => [{ p: kepala(ujang), r: 0.16 }] }],
    flash: [[45.95, 0.3]],
    reset(t, sh) {
      OPS.pompaNyala = false; for (const k of K.TOKOH) k.st.bicara = 0;
      if (selangDiubah) { SK.selang.userData.set(SELANG0); selangDiubah = false; }
      const ly = t < 37.6 ? 0 : t < 43.6 ? 0.55 : 1; if (ly !== layu0) { SK.setLayu(ly, 0); SK.cabaiMbah.forEach((c) => c.scale.setScalar(t >= 37.6 ? 1.3 : 1)); layu0 = ly; }
      const ai = t < 37.6 ? 1 : 0.12; if (ai !== air0) { SK.setAirSumur(ai); air0 = ai; }
      const hg = t < 48.3 ? 40 : 120; if (hg !== harga0) { SK.papanHarga.userData.set(hg, hg > 40); harga0 = hg; }
      if (sh.n.startsWith("8a2")) { const s = t - sh.t0, v = Math.round(lerp(40, 120, ss((s - 0.2) / 0.8))); if (v !== harga0) { SK.papanHarga.userData.set(v, v > 40); harga0 = v; } }
      // kendi Mbah lainnya baru tampak setelah "Seminggu…" (awal cerita: kendi pertama baru dikubur)
      const semua = t >= 27.7; SK.kendi.forEach((k) => { k.visible = semua; k.userData.batu.visible = semua; k.userData.gundukan.visible = semua; });
      kendiC.position.set(1.01, -0.26, 0.4); kendiC.quaternion.identity(); akarC.visible = false; kendiC.userData.gundukan.userData.set(1);
      if (t >= 52.95) { const b = kendiC.userData.batu; b.position.set(1.28, 0.03, 0.62); b.rotation.set(0.3, 0.8, 0.2); } else { const b = kendiC.userData.batu; b.position.set(1.01, 0.08, 0.4); }
      // kendi hook: berdiri di samping lubang -> dikubur -> bertutup batu
      kendiH.visible = true; kendiH.rotation.set(0, 0, 0); if (t < 1.6) kendiH.position.set(3.32, 0, 0.86); else kendiH.position.set(HOLE.x, -0.26, HOLE.z); kendiH.updateMatrixWorld(true);
      gH.visible = t >= 0.25; gH.position.copy(HOLE); gH.userData.set(t < 3.35 ? 0 : t < 17.5 ? 0.35 : 1);
      bH.visible = t >= 20.6; bH.position.copy(mulutKendi(kendiH)).add(v3(0, 0.004, 0)); bH.rotation.set(0, 0.6, 0);
      ember.scale.setScalar(0.75); ember.userData.setAir(0); SU.tali.visible = SU.tali2.visible = true; SK.update(t);
    },
    setelahAksi(t, sh) { SK.pompa.userData.getar(t, OPS.pompaNyala ? (sh.n.startsWith("7b") ? 1.6 : 1) : 0); },
    awal: 0.4
  });
})();
