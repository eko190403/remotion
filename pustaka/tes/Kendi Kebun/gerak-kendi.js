/* LAB GERAK "KENDI KEBUN" — 8 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z kecuali disebut lain.
   Tokoh: Mbah Darsih (pemeran utama), Ujang (tetangga, penyewa pompa). Ekspresi berubah BERTAHAP (campur), mulut hanya bergerak saat bicara. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GL = GerakLucu, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03; const KEY0 = key.intensity;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);   // lampu isi ikut kamera: wajah bawah tak gelap
  const NAMA = ["1 Mbah Darsih mencangkul tanah kering", "2 Jongkok: kendi diturunkan ke lubang, ditimbun", "3 Kendi mengilap ditolak (geleng), kendi kusam diangkat", "4 Isi kendi dari gayung, tutup batu", "5 Ujang menepuk pompa, mengejek, tertawa", "6 Ujang menyiram, berkeringat, lap dahi, sok", "7 Ujang murung → menoleh → kaget → bingung", "8 Ujang mencabut kendi berakar, Mbah muncul, malu", "9 Ujang melangkahi pagar bambu mengendap", "10 Mbah Darsih berjalan membawa kendi", "11 Diagram: kendi belah (rembes vs glasir), uap, nyamuk, papan harga"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o), acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const mbah = tk("mbah_sumi"), ujang = tk("ujang"), SEMUA = [mbah, ujang];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.18 }),
    menimbang: Object.assign({}, E0, { alis: 0.18, miring: 0.5, kelopak: 0.4, senyum: -0.05, lebar: 0.4 }),
    lelah: Object.assign({}, E0, { alis: -0.15, kelopak: 0.45, senyum: -0.1, buka: 0.22, lebar: 0.5 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    lesu: Object.assign({}, E.sedih, { kelopak: 0.55, senyum: -0.5 }),
    bingung: Object.assign({}, E0, { alis: -0.22, alisT: 0.015, miring: 0.9, kelopak: 0.12, pupil: 0.85, senyum: -0.25, buka: 0.25, lebar: 0.4 }),
    malu: Object.assign({}, E.senang, { alis: -0.35, alisT: 0.01, kelopak: 0.35, buka: 0.2, senyum: 0.7 }),
    geli: Object.assign({}, E.senang, { alis: 0.08, miring: 0.35, kelopak: 0.42, buka: 0.12, senyum: 0.8 })
  };
  const ek = (n) => (typeof n === "string" ? E[n] : n);
  // campur dua ekspresi (transisi bertahap, bukan lompat)
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const tanah = add(PR.tanahKering({ w: 4, d: 4 })), tanahBasah = add(PR.tanahKering({ w: 4, d: 4, retak: 0 }));
  const cangkul = add(PR.cangkul()), bongkah = add(PR.bongkah(12));
  const kendi = add(PR.kendi()), kendiG = add(PR.kendi({ glasir: true })), akar = PR.akarKendi(); kendi.add(akar);
  const gund = add(PR.gundukan()), batu = add(PR.batu({ seed: 3 })), gayung = add(PR.gayung()), meja = add(PR.meja({ lebar: 0.9, dalam: 0.45, tinggi: 0.6 }));
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 8), new T3.MeshStandardMaterial({ color: new T3.Color("#a8dcff").convertSRGBToLinear(), transparent: true, opacity: 0.7, roughness: 0.1 })));
  const peti = add(PR.peti()), pompa = add(PR.pompaAir()), selang = add(PR.selang([v3(0, 0, 0), v3(0, 0, 1)])), pancar = add(PR.selang([v3(0, 0, 0), v3(0, 0, 1)]));
  pancar.material = new T3.MeshStandardMaterial({ color: new T3.Color("#cdeeff").convertSRGBToLinear(), roughness: 0.05, transparent: true, opacity: 0.75 }); pancar.castShadow = false;
  const tetesAir = []; for (let i = 0; i < 26; i++) { const d = add(new T3.Mesh(new T3.SphereGeometry(0.012, 6, 5), new T3.MeshStandardMaterial({ color: new T3.Color("#bfe6ff").convertSRGBToLinear(), roughness: 0.1, transparent: true, opacity: 0.85 }))); d.userData.tanpaGaris = true; tetesAir.push(d); }
  const keringat = [0, 1, 2].map(() => { const d = add(new T3.Mesh(new T3.SphereGeometry(0.009, 8, 6), new T3.MeshStandardMaterial({ color: new T3.Color("#d8f0ff").convertSRGBToLinear(), roughness: 0.05, transparent: true, opacity: 0.9 }))); d.scale.y = 1.5; d.userData.tanpaGaris = true; return d; });
  const cabai = []; for (let i = 0; i < 6; i++) cabai.push(add(PR.tanamanCabai({ seed: i + 1 })));
  const pagarLab = add(new T3.Group()); { const bm = new T3.MeshStandardMaterial({ color: new T3.Color("#c8a65a").convertSRGBToLinear(), roughness: 0.7 });
    for (let j = 0; j <= 10; j++) { const m = new T3.Mesh(new T3.CylinderGeometry(0.028, 0.03, 0.72, 6), bm); m.position.set(-1.2 + j * 0.24, 0.36, 0); m.castShadow = true; pagarLab.add(m); }
    for (const y of [0.25, 0.58]) { const m = new T3.Mesh(new T3.CylinderGeometry(0.022, 0.022, 2.5, 6), bm); m.rotation.z = P / 2; m.position.set(0, y, 0); m.castShadow = true; pagarLab.add(m); } }
  const dKusam = add(PR.kendiPotong()), dGlasir = add(PR.kendiPotong({ glasir: true })), akarD = PR.akarKendi(); dKusam.add(akarD); akarD.children.forEach((c) => { c.geometry.computeBoundingSphere(); if (c.position.z + c.geometry.boundingSphere.center.z > 0.0) c.visible = false; });   /* diagram belah: akar hanya di belahan belakang */ const uap = add(PR.uap()), nyamuk = add(PR.nyamuk()), papanH = add(PR.papanHarga()); nyamuk.scale.setScalar(4);
  const BENDA = [pagarLab, dKusam, dGlasir, uap, nyamuk, papanH, pancar, peti, tanah, tanahBasah, cangkul, bongkah, kendi, kendiG, gund, batu, gayung, meja, aliran, pompa, selang, ...tetesAir, ...keringat, ...cabai];

  // ---------------- PEMBANTU ----------------
  let cam; const CAM = () => camera.position.clone(), kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, kepala = (k) => k.posisi("kepala").add(v3(0, 0.1, 0));
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), AV = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const garis = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  // berdiri membungkuk (w 0..1): badan condong dari pinggang, lutut sedikit menekuk; o.mundur = badan ditarik ke belakang (ancang-ancang)
  function bungkuk(k, t, o, w) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.015 * Math.max(0, w) + (o.lutut || 0);   // kaki tetap lurus: rok tak masuk mode duduk (kubah)
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.05; St.kaki.R.x = -LD - 0.05; St.kaki.L.z = 0.08; St.kaki.R.z = -0.08;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  const celingukan = (k, u, a, b) => { if (u > a && u < b) k.J.kepala.rotation.y += 0.7 * Math.sin(((u - a) / (b - a)) * P * 2) * ss((u - a) / 0.15) * ss((b - u) / 0.15); };

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); key.intensity = KEY0; akar.visible = false; kendi.rotation.set(0, 0, 0); kendiG.rotation.set(0, 0, 0);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); GL.gepeng(k, 1); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const diam = (k, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    if (i === 0) {   // mencangkul: angkat pelan (ancang-ancang, badan tegak) → hantam cepat (badan membungkuk) → tahan, bongkah tanah terlempar
      tanah.visible = cangkul.visible = bongkah.visible = true; mbah.root.visible = true;
      const T = 1.35, c = (u % T) / T, nAyun = Math.floor(u / T);
      const th = c < 0.55 ? 2.0 + (0.85 - 2.0) * ss(c / 0.55) : c < 0.68 ? 0.85 + 1.15 * ((c - 0.55) / 0.13) ** 2 : 2.0;
      const g = (th - 0.85) / 1.15;   // 0 terangkat .. 1 menghantam
      bungkuk(mbah, t, { asal: [0, 0], arah: 0 }, -0.15 + 0.75 * g);
      const pangkal = RL(mbah, 0, 1.0, 0.12).lerp(RL(mbah, 0, 0.62, 0.32), g);
      cangkul.position.copy(pangkal); cangkul.rotation.set(th, 0, 0); cangkul.updateMatrixWorld(true);
      const arah = v3(0, Math.cos(th), Math.sin(th)), hadap = v3(0, -Math.sin(th), Math.cos(th));
      genggam(mbah, "L", cangkul.localToWorld(v3(0, 0.1, 0)), arah, hadap, kutubBawah(mbah, "L"));
      genggam(mbah, "R", cangkul.localToWorld(v3(0, 0.42, 0)), arah, hadap, kutubBawah(mbah, "R"));
      const mata = cangkul.localToWorld(v3(0, 1.1, 0.12));
      bongkah.children.forEach((b, j) => { const tau = (c - 0.68) * T; b.visible = c > 0.68 && tau < 0.5; const a = acak(j, nAyun) * P * 2, vv = 0.6 + acak(j, 4); b.position.set(mata.x + Math.cos(a) * vv * 0.5 * tau, 0.02 + vv * 1.6 * tau - 4.9 * tau * tau, mata.z + Math.sin(a) * vv * 0.4 * tau); if (b.position.y < 0.01) b.position.y = 0.01; b.rotation.set(tau * 12, tau * 8, 0); });
      ekspresi(mbah, EX.fokus); mbah.lihat(v3(0, 0, 1.25));
      kamera(1.5, 1.1, 2.45, 0.0, 0.8, 0.45, 32);
    }
    else if (i === 1) {   // MEMBUNGKUK (rok tak boleh jongkok): kendi dipegang di leher, diturunkan sejauh tangan sampai (0,2–1,3), dilepas & jatuh masuk lubang (1,35–1,6); lalu tegak, menepuk-nepuk debu di tangan (2,0–3,2), puas
      tanah.visible = kendi.visible = gund.visible = true; mbah.root.visible = true;
      const lubang = v3(0, 0, 0.56); gund.position.copy(lubang); gund.userData.set(ss((u - 1.6) / 0.3) * 0.35);
      const turun = ss((u - 0.2) / 1.1), jatuh = cl((u - 1.35) / 0.22, 0, 1), yLepas = 0.22;
      kendi.position.set(lubang.x, u < 1.35 ? 0.42 - (0.42 - yLepas) * turun : yLepas - (yLepas + 0.26) * jatuh * jatuh, lubang.z); kendi.rotation.z = 0.05 * Math.sin(jatuh * 9) * (1 - jatuh); kendi.updateMatrixWorld(true);
      const tegak = ss((u - 1.6) / 0.5);
      bungkuk(mbah, t, { asal: [0, -0.06], arah: 0 }, 0.35 + 0.95 * turun - 1.1 * tegak);
      const lepas = ss((u - 1.3) / 0.12), leher = kendi.localToWorld(v3(0, 0.29, 0));
      if (lepas < 1) { genggam(mbah, "L", leher.clone().add(v3(0.045, 0, 0)), v3(0, 1, 0), v3(-1, 0, 0), kutubBawah(mbah, "L"), 1 - lepas); genggam(mbah, "R", leher.clone().add(v3(-0.045, 0, 0)), v3(0, 1, 0), v3(1, 0, 0), kutubBawah(mbah, "R"), 1 - lepas); }
      const tp = ss((u - 1.95) / 0.25) * (1 - ss((u - 3.25) / 0.3));
      if (tp > 0) { const buka = 0.035 + 0.05 * Math.abs(Math.sin((u - 2.0) * 9)), c = RL(mbah, 0, mbah.U.pinggul + 0.32, 0.3);
        telapak(mbah, "L", c.clone().add(AV(mbah, buka, 0, 0)), AK(mbah, 0.1, 0.5, 1), AK(mbah, -1, 0, 0), "buka", kutubBawah(mbah, "L"), tp, 0.07);
        telapak(mbah, "R", c.clone().add(AV(mbah, -buka, 0, 0)), AK(mbah, -0.1, 0.5, 1), AK(mbah, 1, 0, 0), "buka", kutubBawah(mbah, "R"), tp, 0.07); }
      ekspresi(mbah, u < 2.2 ? EX.fokus : campur(EX.fokus, EX.geli, (u - 2.2) / 0.5)); mbah.lihat(u < 1.7 ? leher : lubang);
      kamera(1.25, 0.95, 1.85, 0.0, 0.5, 0.3, 32);
    }
    else if (i === 2) {   // dua kendi di meja: telapak menyentuh kendi mengilap (0,3–1,3) → geleng (1,3–2,1) → dua tangan mengangkat kendi kusam ke dada (2,3–3,4), senyum kecil
      meja.visible = kendi.visible = kendiG.visible = true; meja.position.set(0, 0, 0.42); const AT = meja.userData.atas; diam(mbah, 0, -0.05, 0);
      kendiG.position.set(0.24, AT, 0.42); const naik = ss((u - 2.3) / 0.9), awalK = v3(-0.24, AT, 0.42), dadaK = RL(mbah, 0, 0.78, 0.33);
      kendi.position.copy(awalK).lerp(dadaK, naik); kendi.updateMatrixWorld(true);
      const sentuh = ss((u - 0.3) / 0.4) * (1 - ss((u - 1.2) / 0.3));
      if (sentuh > 0) telapak(mbah, "L", kendiG.localToWorld(v3(0, 0.24, 0.1)), v3(0, -0.3, -1).normalize(), v3(0, -1, 0.3).normalize(), "santai", kutubBawah(mbah, "L"), sentuh, 0.08);
      const ambil = ss((u - 2.0) / 0.3);
      if (ambil > 0) { genggam(mbah, "L", kendi.localToWorld(v3(0.14, 0.15, 0)), v3(0, 1, 0), v3(-1, 0, 0), kutubBawah(mbah, "L"), ambil); genggam(mbah, "R", kendi.localToWorld(v3(-0.14, 0.15, 0)), v3(0, 1, 0), v3(1, 0, 0), kutubBawah(mbah, "R"), ambil); }
      if (u > 1.3 && u < 2.1) mbah.J.kepala.rotation.y += 0.32 * Math.sin((u - 1.3) * P * 2 / 0.4) * ss((u - 1.3) / 0.1) * ss((2.1 - u) / 0.1);
      ekspresi(mbah, u < 1.2 ? EX.menimbang : u < 2.2 ? campur(EX.menimbang, "datar", (u - 1.2) / 0.3) : campur("datar", EX.fokus, (u - 2.2) / 0.5));
      mbah.lihat(u < 2.1 ? kendiG.localToWorld(v3(0, 0.2, 0)) : kendi.localToWorld(v3(0, 0.2, 0)));
      kamera(0.75, 1.15, 1.8, 0.0, 0.9, 0.3, 32);
    }
    else if (i === 3) {   // kendi sudah terkubur; membungkuk: gayung (tangan kanan) menuang ke mulut kendi (0,2–1,9); batu di tangan kiri ditutupkan ke mulut (2,2–3,1), lalu tegak lagi
      tanah.visible = kendi.visible = gund.visible = gayung.visible = batu.visible = true; mbah.root.visible = true;
      const lubang = v3(0, 0, 0.56); gund.position.copy(lubang); gund.userData.set(1); kendi.position.set(lubang.x, -0.26, lubang.z); kendi.updateMatrixWorld(true);
      const mulut = kendi.localToWorld(v3(0, 0.34, 0)), dalam = ss((u - 2.0) / 0.4) * (1 - ss((u - 3.2) / 0.5));
      bungkuk(mbah, t, { asal: [0, -0.04], arah: 0, lutut: 0 }, 0.9 + 0.4 * dalam);
      const restG = RL(mbah, -0.2, 0.62, 0.22), tuang = mulut.clone().add(v3(-0.1, 0.3, -0.04)), aG = ss((u - 0.1) / 0.35) * (1 - ss((u - 1.8) / 0.3)), mG = 1.4 * ss((u - 0.45) / 0.3) * (1 - ss((u - 1.6) / 0.2));
      gayung.position.copy(restG).lerp(tuang, aG); gayung.rotation.set(0, 0, -mG); gayung.updateMatrixWorld(true);
      genggam(mbah, "R", gayung.localToWorld(v3(0, 0.02, -0.18)), v3(0, 0, 1), v3(0, -1, 0), kutubBawah(mbah, "R"));
      aliran.visible = mG > 1.15; if (aliran.visible) garis(aliran, gayung.localToWorld(v3(0.065, 0.03, 0)), mulut);
      const taruh = ss((u - 2.15) / 0.75), lepasB = 3.0, jatuhB = cl((u - lepasB) / 0.18, 0, 1), atasM = mulut.clone().add(v3(0, 0.004, 0));
      const tgL = RL(mbah, 0.2, 0.62, 0.2).lerp(atasM.clone().add(v3(0, 0.3, 0)), taruh);
      telapak(mbah, "L", tgL, AK(mbah, -0.2, -0.5, 1), v3(0, -1, 0), "cubit", kutubBawah(mbah, "L"), 1 - ss((u - lepasB - 0.15) / 0.3), 0.06);
      if (u < lepasB) GX.pegang(mbah, "L", batu, { geser: [0, -0.085, 0.03] }); else { const y0 = 0.3; batu.position.copy(atasM).add(v3(0, y0 * (1 - jatuhB * jatuhB), 0)); batu.rotation.set(0, 0.6, 0); }
      ekspresi(mbah, "kalem", EX.fokus, ss((u - 2.0) / 0.4)); mbah.lihat(u < 2.0 ? mulut : batu.position);
      kamera(1.2, 0.9, 1.75, 0.0, 0.45, 0.3, 32);
    }
    else if (i === 4) {   // pompa menyala bergetar; Ujang menepuk pompa sambil mengejek (sok, bicara 0,3–2,0) → tertawa terbungkuk (2,2–4)
      pompa.visible = peti.visible = true; peti.position.set(-0.45, 0, 0.2); pompa.position.set(-0.45, peti.userData.atas, 0.2); pompa.userData.getar(t, 1); pompa.updateMatrixWorld(true); ujang.root.visible = true;
      const atas = pompa.localToWorld(pompa.userData.atas.clone());
      if (u < 2.2) {
        diam(ujang, 0, 0, 0.25);
        const tepuk = 0.035 * Math.abs(Math.sin(u * 7)) * ss((u - 0.3) / 0.2) * (1 - ss((u - 1.9) / 0.2));
        telapak(ujang, "R", atas.clone().add(v3(0.0, 0.03 + tepuk, 0.0)), AK(ujang, -0.4, 0, 1), v3(0, -1, 0), "buka", kutub(ujang, "R"), ss(u / 0.3) * (1 - ss((u - 2.0) / 0.2)));
        ekspresi(ujang, "kalem", EX.sok, u / 0.3); bicara(ujang, u, 0.3, 2.0); ujang.lihat(u < 0.4 ? atas : v3(1.2, 1.35, 1.2));
      } else {
        GL.terbungkuk(ujang, t, u - 2.2, { asal: [0, 0], arah: 0.25 });
        ekspresi(ujang, EX.sok, "senang", (u - 2.2) / 0.25); bicara(ujang, u, 2.35, 3.6, 0.5);
      }
      kamera(0.9, 1.3, 2.6, -0.12, 0.95, 0.2, 32);
    }
    else if (i === 5) {   // menyiram dengan selang (air memancar ke cabai), keringat menetes; tangan kiri mengelap dahi (1,5–2,6); lalu menoleh ke kamera, sok (bicara 2,8–3,9)
      ujang.root.visible = true; pompa.visible = selang.visible = tanahBasah.visible = true; pompa.position.set(-0.9, 0, -0.4); pompa.userData.getar(t, 1); pompa.updateMatrixWorld(true);
      cabai.forEach((c, j) => { c.visible = true; c.position.set(-0.55 + (j % 3) * 0.32, 0, 1.0 + Math.floor(j / 3) * 0.32); c.userData.set(0); });
      diam(ujang, 0, 0, 0);
      const goyang = Math.sin(u * 2.2), nozzle = RL(ujang, -0.16 + 0.06 * goyang, 0.8, 0.34), arahN = AK(ujang, 0.25 * goyang, -0.5, 1);
      genggam(ujang, "R", nozzle, arahN, AK(ujang, 0.35, -1, 0), kutubBawah(ujang, "R"));
      const keluar = pompa.localToWorld(pompa.userData.keluaran.clone()), pangkalTangan = nozzle.clone().addScaledVector(arahN, -0.07);
      selang.userData.set([keluar, keluar.clone().add(v3(0.1, -0.1, 0.12)), v3(-0.5, 0.012, -0.05), RL(ujang, -0.3, 0.012, 0.1), RL(ujang, -0.3, 0.4, 0.15), pangkalTangan.clone().add(v3(0, -0.12, -0.05)), pangkalTangan]);
      const ujungN = nozzle.clone().addScaledVector(arahN, 0.07), vN = arahN.clone().multiplyScalar(2.3), jalur = [];
      for (let k = 0; k <= 14; k++) { const tau = k * 0.03, p = ujungN.clone().addScaledVector(vN, tau).add(v3(0, -4.9 * tau * tau, 0)); if (p.y < 0.03) break; jalur.push(p); }
      pancar.visible = jalur.length > 2; if (pancar.visible) pancar.userData.set(jalur);
      const akhir = jalur[jalur.length - 1] || ujungN;
      tetesAir.forEach((d, j) => { const tau = ((u * 2.2 + j / tetesAir.length) % 1) * 0.3, a = acak(j, 3) * P * 2, vv = 0.4 + acak(j, 4) * 0.6; d.visible = true; d.position.copy(akhir).add(v3(Math.cos(a) * vv * tau, 0.02 + vv * 1.5 * tau - 4.9 * tau * tau, Math.sin(a) * vv * tau)); if (d.position.y < 0.01) d.visible = false; });
      const lap = ss((u - 1.5) / 0.25) * (1 - ss((u - 2.45) / 0.25)), geser = cl((u - 1.6) / 0.8, 0, 1), R0 = ujang.U.kepalaR;
      if (lap > 0) { const dahi = ujang.posisi("kepala").add(AV(ujang, (0.45 - 0.9 * geser) * R0, 0.38 * R0, 0.97 * R0));
        telapak(ujang, "L", dahi, AK(ujang, -1, 0.1, 0), AK(ujang, 0, 0, -1), "santai", kutub(ujang, "L"), lap, 0.07); }
      keringat.forEach((d, j) => { const tau = ((u * 0.7 + j / 3) % 1), sisi = j % 2 ? 1 : -1, az = sisi * (0.75 + 0.15 * j); d.visible = u < 1.6 || u > 2.6; d.position.copy(ujang.posisi("kepala")).add(AV(ujang, Math.sin(az) * R0 * 1.0, R0 * (0.35 - 0.7 * tau), Math.cos(az) * R0 * 1.0)); });
      if (u > 2.7) GL.toleh(ujang, u - 2.7, CAM());
      ekspresi(ujang, u < 2.6 ? EX.lelah : campur(EX.lelah, EX.sok, (u - 2.6) / 0.35)); bicara(ujang, u, 2.85, 3.9); if (u < 2.7) ujang.lihat(cabai[1].position.clone().add(v3(0, 0.3, 0)));
      kamera(1.5, 1.2, 2.7, 0.0, 0.75, 0.6, 32);
    }
    else if (i === 6) {   // cabai Ujang layu: murung BERTAHAP (0–1,4), bahu turun; menoleh ke kiri (kebun Mbah hijau) 1,6 → kaget (gepeng) → bingung, garuk kepala, "Lho… kok bisa?" (2,6–3,5)
      ujang.root.visible = true; tanah.visible = true;
      cabai.forEach((c, j) => { c.visible = true; if (j < 3) { c.position.set(-0.6 + j * 0.28, 0, 0.7); c.userData.set(1); } else { c.position.set(0.6 + (j - 3) * 0.28, 0, 0.3 + (j % 2) * 0.22); c.userData.set(0); } });
      const hijau = v3(0.85, 0.4, 0.4), lesu = ss(u / 1.4) * (1 - ss((u - 1.6) / 0.3));
      if (u > 2.4) GX.gestur(ujang, t, "garuk", ss((u - 2.4) / 0.3), { asal: [0, 0], arah: 0, u, s: "R" });
      else { diam(ujang, 0, 0, 0); }
      ujang.J.kepala.rotation.x += 0.35 * lesu; ujang.J.dada.rotation.x += 0.12 * lesu;
      if (u > 1.6) GL.toleh(ujang, u - 1.6, hijau);
      GL.gepeng(ujang, 1 - 0.06 * pulsa(u, 1.85, 0.12) + 0.04 * pulsa(u, 2.0, 0.12));
      ekspresi(ujang, u < 1.6 ? campur("kalem", EX.lesu, u / 1.4) : u < 2.4 ? campur(EX.lesu, "kaget", (u - 1.6) / 0.15) : campur("kaget", EX.bingung, (u - 2.4) / 0.4));
      bicara(ujang, u, 2.6, 3.5, 0.8); if (u < 1.6) ujang.lihat(v3(-0.35, 0.2, 0.7));
      kamera(0.55, 1.15, 2.6, 0.3, 0.75, 0.35, 32);
    }
    else if (i === 7) {   // jongkok, celingukan (0,1–1,0), mencabut kendi berakar (1,0–2,0); Mbah sudah berdiri di belakang; Ujang menoleh (2,3) kaget → nyengir malu; Mbah geli, bicara (2,7–3,9)
      tanah.visible = kendi.visible = gund.visible = true; ujang.root.visible = mbah.root.visible = true;
      const lubang = v3(0, 0, 0.42); gund.position.copy(lubang); gund.userData.set(1 - ss((u - 1.0) / 0.6));
      const cabut = ss((u - 1.0) / 1.0); kendi.position.set(lubang.x, -0.26 + 0.5 * cabut, lubang.z); kendi.rotation.z = 0.06 * Math.sin(u * 30) * (cabut > 0 && cabut < 0.6 ? 1 : 0); kendi.updateMatrixWorld(true); akar.visible = true; akar.userData.set(cabut);
      GX.jongkokRaih(ujang, t, { asal: [0, 0], arah: 0, turun: 0.9, lihat: kendi.localToWorld(v3(0, 0.3, 0)) });
      const w = ss((u - 0.8) / 0.25);
      genggam(ujang, "L", kendi.localToWorld(v3(0.0, 0.29, 0.0)).add(v3(0.035, 0, 0)), v3(0, 1, 0), v3(-1, 0, 0), kutubBawah(ujang, "L"), w);
      genggam(ujang, "R", kendi.localToWorld(v3(0.0, 0.29, 0.0)).add(v3(-0.035, 0, 0)), v3(0, 1, 0), v3(1, 0, 0), kutubBawah(ujang, "R"), w);
      celingukan(ujang, u, 0.1, 1.0);
      const mb = v3(1.0, 0, 0.72); diam(mbah, mb.x, mb.z, -P / 2 - 0.3);
      if (u > 2.3) GL.toleh(ujang, u - 2.3, kepala(mbah), { maks: 1.2 });
      GL.gepeng(ujang, 1 - 0.05 * pulsa(u, 2.45, 0.12));
      ekspresi(ujang, u < 1.0 ? "curiga" : u < 2.3 ? campur("curiga", "kaget", (u - 1.6) / 0.3) : u < 2.9 ? "kaget" : campur("kaget", EX.malu, (u - 2.9) / 0.4));
      ekspresi(mbah, EX.geli); bicara(mbah, u, 2.7, 3.9); mbah.lihat(kepala(ujang));
      kamera(0.55, 1.05, 3.0, 0.5, 0.72, 0.45, 28);
    }
    else if (i === 8) {   // Ujang melangkahi pagar bambu (0,72 m) sambil celingukan: kaki kanan naik melewati pagar (0,6–1,5), badan pindah, kaki kiri menyusul (1,5–2,4), lalu mengendap maju
      ujang.root.visible = true; tanah.visible = pagarLab.visible = true; pagarLab.position.set(0, 0, 0.35);
      const B = ss((u - 0.6) / 0.9), C = ss((u - 1.5) / 0.9), zRoot = 0.05 + 0.3 * B + 0.32 * C;
      if (u < 2.5) {
        Gerak.diam(ujang, t, { asal: [0, zRoot], arah: 0 });
        const angkat = (f) => Math.sin(P * f), kaki = (sx, z0, z1, f) => v3(sx * 0.1, 0.08 + 0.78 * angkat(f), z0 + (z1 - z0) * f);
        const fR = B, fL = C, tR = kaki(-1, 0.05, 0.72, fR), tL = kaki(1, 0.05, 0.75, fL);
        ujang.ik("kakiR", tR, RL(ujang, -0.1, 0.6, 1.4)); ujang.ik("kakiL", tL, RL(ujang, 0.1, 0.6, 1.4));
        ujang.root.position.y += 0.06 * Math.sin(P * B) + 0.06 * Math.sin(P * C);
        ujang.J.perut.rotation.x += 0.25 * (Math.sin(P * B) + Math.sin(P * C));   // condong ke depan saat menyeberang
        const rentang = Math.max(Math.sin(P * B), Math.sin(P * C));   // lengan sedikit membuka untuk keseimbangan
        ujang.J.lenganL.rotation.z += 0.5 * rentang; ujang.J.lenganR.rotation.z -= 0.5 * rentang;
      } else GX.endap(ujang, (u - 2.5) * 0.6, { asal: [0, 0.67], arah: 0, tengok: 0.4 });
      celingukan(ujang, u, 0.0, 0.6); celingukan(ujang, u, 2.5, 3.6);
      ekspresi(ujang, u < 0.6 ? "curiga" : u < 2.4 ? campur("curiga", EX.fokus, (u - 0.6) / 0.3) : "curiga");
      kamera(2.0, 1.0, 1.9, 0.0, 0.55, 0.4, 30);   // menyamping: lintasan kaki melewati pagar terbaca
    }
    else if (i === 9) {   // Mbah Darsih berjalan dari teras ke kebun memeluk kendi kusam di depan dada (jembatan antar lokasi); kamera ikut menyamping
      mbah.root.visible = true; tanah.visible = kendi.visible = true;
      Gerak.jalan(mbah, u, { asal: [0, -1.2], arah: 0, gaya: "santai" }); mbah.root.updateMatrixWorld(true);
      kendi.quaternion.copy(mbah.root.quaternion); kendi.position.copy(RL(mbah, 0, mbah.U.pinggul + 0.12, 0.3)); kendi.updateMatrixWorld(true);
      genggam(mbah, "L", kendi.localToWorld(v3(0.14, 0.17, 0)), AK(mbah, 0, 1, 0), AK(mbah, -1, 0, 0), kutubBawah(mbah, "L"));
      genggam(mbah, "R", kendi.localToWorld(v3(-0.14, 0.17, 0)), AK(mbah, 0, 1, 0), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"));
      ekspresi(mbah, EX.fokus); mbah.lihat(RL(mbah, 0, 0.2, 2.0));
      const r = mbah.root.position; kamera(r.x + 2.3, 1.05, r.z + 0.9, r.x, 0.75, r.z + 0.2, 32);
    }
    else if (i === 10) {   // DIAGRAM: kendi kusam dibelah (air merembes keluar pori, akar memeluk) vs kendi glasir (air tertahan); uap di atas tanah pembanding; nyamuk; papan harga
      dKusam.visible = dGlasir.visible = uap.visible = nyamuk.visible = papanH.visible = akarD.visible = true;
      dKusam.position.set(-0.22, 0.1, 0.4); dGlasir.position.set(0.22, 0.1, 0.4); dKusam.userData.setRembes(t, 1); dGlasir.userData.setRembes(t, 1);
      uap.position.set(0.0, 0.08, 0.15); uap.userData.set(t, 1);
      const a = u * 2.6; nyamuk.position.set(-0.22 + 0.12 * Math.cos(a), 0.55 + 0.03 * Math.sin(a * 3), 0.4 + 0.12 * Math.sin(a)); nyamuk.rotation.y = -a; nyamuk.userData.kepak(t);
      papanH.position.set(0.0, 1.05, -0.3); papanH.userData.set(u < 2 ? 40 : 120, u >= 2);
      kamera(0.0, 0.62, 2.3, 0.0, 0.5, 0.3, 40);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.6, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: i === 6 ? -0.08 : 0.06, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabKendi = { update, render: update, DUR }; update(0.5);
})();
