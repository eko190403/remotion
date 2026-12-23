/* LAB GERAK v5b "SELIMUT PANCI" — 13 kartu baru (G1–G13, SHOTLIST_V5B.md) × 4 dtk, studio netral. Tokoh menghadap +Z bila arah 0 (lokal +x = kiri tokoh).
   Bu Kos selalu bercelemek + sendok sayur (irus). Ekspresi berubah bertahap, mulut hanya bergerak saat bicara.
   node cuplik.js "Selimut Panci/Lab_Gerak_v5.html" LabV5 <detik...> */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, GL = GerakLucu, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const NAMA = ["G1 Bu Kos menunjuk pakai irus: \"Pasti dia nyolong!\"", "G2 Riko & Bu Kos bersedekap, curiga", "G3 Dia menuang beras, menyalakan kompor", "G4 Pintu ditutup & dikunci di depan muka Riko",
    "G5 Riko menunjuk pintu: \"Pasti ada rice cooker\"", "G6 Geledah: laci & kolong, angkat bahu", "G7 Bu Kos menelusuri selang DIA", "G8 Bu Kos menunjuk kertas 7 hari",
    "G9 Riko menelusuri selang di lantai", "G10 Riko & Dia menggeser lemari bumbu", "G11 Bu Kos senyum kaku: \"Itu… selang lama\"", "G12 Riko cabut, gulung, lempar selang", "G13 Bu Kos memanggul tabung, keringetan"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o);
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.8 : r }, ex || {}));
  const kotak = (w, h, d, m, p, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const dia = tk("anak_kos"), riko = tk("riko"), bukos = tk("bu_kos"), SEMUA = [dia, riko, bukos];
  bukos.root.updateMatrixWorld(true); const celemek = PR.celemek(bukos);
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    tegang: Object.assign({}, E0, { alis: 0.25, kelopak: 0.45, senyum: -0.15, buka: 0.05 }),
    kesal: Object.assign({}, E.marah, { alis: 0.25, senyum: -0.25, kelopak: 0.3 }),
    galak: Object.assign({}, E.marah, { alis: 0.42, kelopak: 0.12, senyum: -0.35, pupil: 0.85 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    curiga: Object.assign({}, E0, { alis: 0.18, miring: 0.9, kelopak: 0.5, senyum: -0.05 }),
    sipit: Object.assign({}, E0, { alis: 0.22, miring: 0.7, kelopak: 0.62, senyum: -0.1 }),
    kaget: Object.assign({}, E.kaget, { buka: 0.3 }),
    bingung: Object.assign({}, E0, { alis: -0.28, alisT: 0.01, miring: 0.4, kelopak: 0.1, senyum: -0.2 }),
    senyumKaku: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.08, senyum: 0.55, lebar: 0.95, buka: 0.02, gigi: 1, pupil: 0.75 }),
    capek: Object.assign({}, E0, { alis: -0.25, kelopak: 0.42, senyum: -0.2, buka: 0.22, pipi: 0.7 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 }),
    ngos: Object.assign({}, E0, { alis: 0.15, kelopak: 0.5, senyum: -0.3, buka: 0.12 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const irus = add(PR.sendokSayur());
  const meja = new T3.Group(); add(meja); { const km = M("#e8e4dc", 0.4); kotak(1.4, 0.08, 0.6, km, meja, 0, 0.76, 0); for (const [x, z] of [[-0.66, -0.26], [0.66, -0.26], [-0.66, 0.26], [0.66, 0.26]]) kotak(0.06, 0.72, 0.06, km, meja, x, 0.36, z); }
  const kompor = add(PR.komporGas({ warna: "#2a3a5a" })), tabung = add(PR.tabungMelon({ label: "KMR 2" })), tabungR = add(PR.tabungMelon({ label: "RIKO" })), panci = add(PR.panciNasi()), jam = add(PR.jamDinding({ jam: 4, menit: 5 }));
  const gelas = new T3.Group(); add(gelas); { const gm = new T3.Mesh(new T3.CylinderGeometry(0.042, 0.035, 0.09, 18, 1, true), M("#5aa8e8", 0.3, { side: T3.DoubleSide })); gm.position.y = 0.045; gelas.add(gm); const isiB = new T3.Mesh(new T3.CylinderGeometry(0.038, 0.035, 0.05, 16), M("#f4f0e4", 0.8)); isiB.position.y = 0.03; gelas.add(isiB); gelas.userData.isi = isiB; }
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.016, 1, 8), M("#f4f0e4", 0.8)));
  // dinding studio (dipakai beberapa kartu) + pintu berdaun
  const dinding = add(new T3.Mesh(new T3.BoxGeometry(4, 2.6, 0.12), M("#e8dcc0", 0.9))); dinding.receiveShadow = true;
  const dindingS = add(new T3.Mesh(new T3.BoxGeometry(0.12, 2.6, 3), M("#e8dcc0", 0.9))); dindingS.receiveShadow = true;
  const pintu = new T3.Group(); add(pintu); let daun, gagang; { const cm = M("#e8dcc0", 0.9), km = M("#7a5232", 0.6);
    kotak(1.2, 2.6, 0.14, cm, pintu, -1.025, 1.3, 0); kotak(1.2, 2.6, 0.14, cm, pintu, 1.025, 1.3, 0); kotak(0.85, 0.5, 0.14, cm, pintu, 0, 2.35, 0);
    for (const x of [-0.43, 0.43]) kotak(0.06, 2.1, 0.16, km, pintu, x, 1.05, 0);
    daun = new T3.Group(); daun.position.set(-0.4, 0, -0.02); pintu.add(daun); kotak(0.8, 2.04, 0.04, M("#8a5a34", 0.6), daun, 0.4, 1.02, 0);
    gagang = new T3.Group(); gagang.position.set(0.72, 1.0, 0.03); daun.add(gagang); kotak(0.1, 0.02, 0.02, M("#c8a03a", 0.3, { metalness: 0.8 }), gagang, -0.04, 0, 0.02); kotak(0.04, 0.08, 0.01, M("#c8a03a", 0.3, { metalness: 0.8 }), gagang, 0, 0, 0.005); }
  // lemari plastik 3 laci (laci tengah bisa ditarik), kolong kasur kecil
  const lemariP = new T3.Group(); add(lemariP); let laci; { kotak(0.45, 0.85, 0.4, M("#e8f0f4", 0.4), lemariP, 0, 0.425, 0);
    ["#5aa8e8", "#ffd21a", "#e8607a"].forEach((w, i) => { const g = new T3.Group(); g.position.set(0, 0.16 + i * 0.27, 0.205); lemariP.add(g); kotak(0.4, 0.22, 0.02, M(w, 0.35), g, 0, 0, 0); kotak(0.12, 0.025, 0.03, M("#ffffff", 0.4), g, 0, 0.06, 0.02); if (i === 1) { laci = g; kotak(0.38, 0.02, 0.34, M(w, 0.5), g, 0, -0.1, -0.17); } }); }
  const kasurK = add(PR.kasur({ lebar: 1.0, panjang: 1.95, tebal: 0.16 }));
  const colokan = add(PR.stopkontak()), kertas = add(PR.kertas7Hari());
  // lemari bumbu (G10) + lubang di dinding
  const lemariB = new T3.Group(); add(lemariB); { kotak(0.5, 0.9, 0.5, M("#8a5a34", 0.6), lemariB, 0, 0.45, 0); for (const y of [0.25, 0.65]) kotak(0.44, 0.34, 0.02, M("#a8744a", 0.55), lemariB, 0, y, 0.26);
    [["#c8281e", -0.12], ["#e8c84a", 0.0], ["#5a8a3a", 0.12]].forEach(([w, x]) => { const c = new T3.Mesh(new T3.CylinderGeometry(0.04, 0.04, 0.12, 10), M(w, 0.5)); c.position.set(x, 0.96, 0); lemariB.add(c); }); }
  const lubang = add(new T3.Mesh(new T3.CircleGeometry(0.055, 18), new T3.MeshBasicMaterial({ color: 0x120c08 })));
  // selang yang bisa dibentuk ulang tiap frame
  const selang = add(new T3.Mesh(new T3.BufferGeometry(), M("#d8281e", 0.5))); selang.castShadow = true;
  const bentukSelang = (pts, n) => { selang.visible = true; selang.geometry.dispose(); selang.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), n || 60, 0.009, 6); return new T3.CatmullRomCurve3(pts); };
  const gulungan = add(new T3.Mesh(new T3.TorusGeometry(1, 0.11, 8, 28), M("#d8281e", 0.5))); gulungan.castShadow = true;
  const kardus = add(PR.kardusTerbuka());
  // panci besar warung + keringat
  const panciB = add(PR.panciNasi());
  const tetes = []; for (let i = 0; i < 3; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.014, 10, 8), new T3.MeshStandardMaterial({ color: 0x9ad8ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85 })); m.scale.y = 1.5; add(m); tetes.push(m); }
  const BENDA = [irus, meja, kompor, tabung, tabungR, panci, jam, gelas, aliran, dinding, dindingS, pintu, lemariP, kasurK, colokan, kertas, lemariB, lubang, selang, gulungan, kardus, panciB, ...tetes];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.35, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  let NEMPEL = [];   // [tokoh, sisi, benda, opsi] -> ditempel ke telapak SETELAH tokoh di-update
  const pegangIrus = (o) => { irus.visible = true; NEMPEL.push([bukos, "R", irus, o || { geser: [0, -0.07, 0.03], putar: [P / 2, 0, 0] }]); bukos.tangan("R", "santai", "genggam", 1); };
  const sedekap = (k, w) => TanganX.bersedekap(k, w);

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D; NEMPEL = [];
    BENDA.forEach((o) => (o.visible = false)); kompor.userData.setApi(0); panci.userData.setTutup(0); panci.userData.setIsi(1); laci.position.z = 0.205; panciB.userData.tutup.visible = true; daun.rotation.y = 0; gagang.rotation.z = 0; kertas.userData.setCoret(0); celemek.set(true);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); k.st.tembus = false; GL.gepeng(k, 1); });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };
    const pasangDapur = (api) => { taruh(meja, 0, 0, 0); taruh(kompor, 0.15, 0.8, -0.02); kompor.userData.setApi(api); kompor.userData.update(t); taruh(jam, 0.2, 1.75, -0.32); };

    if (i === 0) {   // G1 · Bu Kos marah, menghentak menunjuk dengan irus (tunjuk), bicara
      bukos.root.visible = true; const a = 0.35; GL.tunjuk(bukos, t, Math.max(0, u - 0.7), { asal: [0, 0], arah: a, s: "R" }); pegangIrus({ geser: [0, -0.07, 0.035], putar: [P / 2 + 0.2, 0, 0] });
      bukos.lihat(RL(bukos, 0.1, 1.45, 2)); bicara(bukos, u, 1.0, 2.6); ekspresi(bukos, "kalem", "galak", (u - 0.5) / 0.4);
      kamera(-0.35, 0.95, 2.3, 0.0, 1.35, 0.0, 30);   // agak rendah: Bu Kos merasa unggul
    }
    else if (i === 1) {   // G2 · Riko & Bu Kos bersedekap, kepala miring, menatap "dia" (arah kamera)
      diam(riko, -0.42, 0, 0.28); diam(bukos, 0.42, -0.05, -0.28); const w = seg(u, 0.3, 1.0);
      [riko, bukos].forEach((k, j) => { k.root.updateMatrixWorld(true); sedekap(k, w); k.J.kepala.rotation.z += (j ? -1 : 1) * 0.16 * seg(u, 1.0, 1.6); k.lihat(v3(0, 1.3, 2.5)); ekspresi(k, "kalem", "curiga", (u - 0.8) / 0.6); });
      kamera(0, 1.3, 3.0, 0, 1.1, 0, 30);
    }
    else if (i === 2) {   // G3 · Dia menuang beras dari gelas ke panci, lalu memutar tombol kompor (api menyala)
      pasangDapur(u < 2.9 ? 0 : seg(u, 2.9, 3.1)); jam.visible = false; taruh(panci, 0.15, 0.915, -0.02); panci.userData.setIsi(0); panci.userData.tutup.visible = false; diam(dia, 0.12, 0.5, P);
      const tuang = seg(u, 0.5, 0.9) * (1 - seg(u, 1.7, 2.0)), dekat = seg(u, 0.1, 0.5) * (1 - seg(u, 1.9, 2.2));
      if (dekat > 0.01) { const pg = v3(0.3, 1.1, 0.16).lerp(v3(0.33, 1.16, 0.0), tuang); gelas.visible = true; gelas.position.copy(pg); gelas.rotation.set(0, 0, 1.75 * tuang); gelas.updateMatrixWorld(true);
        gelas.userData.isi.scale.y = 1 - 0.8 * seg(u, 0.9, 1.6);
        const ax = v3(0, 1, 0).applyQuaternion(gelas.quaternion); genggam(dia, "R", gelas.position.clone().add(v3(0, 0.045, 0).applyQuaternion(gelas.quaternion)).add(v3(0, 0, 0.04)), ax, v3(0, 0, -1), kutubBawah(dia, "R"), dekat);
        if (u > 0.9 && u < 1.6) { const mulutG = gelas.localToWorld(v3(0, 0.09, 0)), dasar = v3(mulutG.x - 0.015, 1.0, mulutG.z), pj = mulutG.y - dasar.y; aliran.visible = true; aliran.position.set((mulutG.x + dasar.x) / 2, (mulutG.y + dasar.y) / 2, (mulutG.z + dasar.z) / 2); aliran.scale.set(1, pj, 1); aliran.rotation.set(0, 0, 0); } }
      const tb = kompor.localToWorld(v3(0, 0.045, 0.2)), raih = seg(u, 2.2, 2.6) * (1 - seg(u, 3.4, 3.8)), putar = seg(u, 2.6, 3.0);
      if (raih > 0.01) { genggam(dia, "R", tb.clone().add(v3(0, 0, 0.02)), v3(0, 0, 1), v3(0, 0, -1), kutubBawah(dia, "R"), raih); dia.J.tanganR.rotation.z += 0.8 * putar; }
      dia.lihat(u < 2.2 ? panci.position.clone().add(v3(0, 0.1, 0)) : tb); ekspresi(dia, "fokus");
      kamera(1.55, 1.4, -0.35, 0.18, 1.05, 0.15, 30);   // dari samping-belakang meja: tuangan & wajah Dia terbaca
    }
    else if (i === 3) {   // G4 · daun pintu didorong Dia dari dalam sampai menutup, gagang berputar (klik) tepat di depan muka Riko; Riko tersentak
      taruh(pintu, 0, 0, 0); const tutup = seg(u, 0.4, 1.6), klik = seg(u, 2.0, 2.25); daun.rotation.y = -1.25 * (1 - tutup); gagang.rotation.z = -0.9 * klik + 0.9 * seg(u, 2.6, 2.9) * 0;
      daun.updateMatrixWorld(true);
      if (tutup < 0.97) { diam(dia, -0.05, -0.55, 0); const tp = daun.localToWorld(v3(0.62, 1.05, -0.03)); telapak(dia, "R", tp, AK(dia, 0, 1, 0), AK(dia, 0, 0, 1), "buka", kutubBawah(dia, "R"), seg(u, 0.2, 0.5)); dia.lihat(RL(riko, 0, 1.4, 0)); ekspresi(dia, "senyum"); }
      diam(riko, 0.68, 0.38, -0.75); const sentak = seg(u, 2.05, 2.2) * (1 - 0.6 * seg(u, 2.6, 3.2));
      riko.J.dada.rotation.x -= 0.12 * sentak; riko.J.kepala.rotation.x -= 0.14 * sentak; riko.lihat(u < 2.0 ? v3(0, 1.3, -0.3) : u < 3.0 ? gagang.getWorldPosition(v3()) : RL(riko, 0.3, 1.4, 2));
      ekspresi(riko, u < 2.0 ? campur("kalem", "heran", u / 0.8) : campur("kaget", "bingung", (u - 2.6) / 0.5));
      kamera(0.75, 1.5, 2.1, 0.25, 1.25, 0.0, 30);
    }
    else if (i === 4) {   // G5 · Riko menunjuk pintu kamar (ke kanan frame), lalu menoleh ke kamera, menyipit curiga, bicara
      taruh(pintu, 1.7, 0, -0.9, -0.6); daun.rotation.y = 0; riko.root.visible = true; GL.tunjuk(riko, t, Math.max(0, u - 0.4), { asal: [0, 0], arah: 0.95, s: "R" }); riko.tangan("R", "santai", "tunjuk", 1);
      riko.lihat(u < 1.1 ? RL(riko, 0, 1.3, 2) : v3(0.2, 1.4, 2.6)); bicara(riko, u, 1.2, 2.8); ekspresi(riko, "kalem", "sipit", (u - 0.9) / 0.4);
      kamera(-0.25, 1.45, 2.3, 0.25, 1.3, 0, 32);
    }
    else if (i === 5) {   // G6 · Riko jongkok menarik laci; Bu Kos membungkuk melongok kolong kasur; lalu keduanya berdiri, Riko angkat bahu ke kamera
      taruh(lemariP, -0.7, 0, -0.2, 0); taruh(kasurK, 1.2, 0, -0.35, P / 2); const tarik = seg(u, 0.7, 1.1) * (1 - seg(u, 2.2, 2.5)); laci.position.z = 0.205 + 0.26 * tarik; lemariP.updateMatrixWorld(true);
      const bangun = seg(u, 2.4, 2.9);
      if (u < 2.6) { const hg = laci.localToWorld(v3(0, 0.06, 0.035)); GX.jongkokRaih(riko, t, { asal: [-0.22, 0.3], arah: -0.75, turun: 0.7 * seg(u, 0.1, 0.5) * (1 - bangun), target: hg, raih: seg(u, 0.4, 0.7) * (1 - seg(u, 2.1, 2.4)), s: "R", bentuk: "genggam", lihat: laci.localToWorld(v3(0, 0, -0.1)) }); riko.root.visible = true; ekspresi(riko, "fokus"); }
      else { riko.root.visible = true; GX.gestur(riko, t, "bahu", seg(u, 2.7, 3.0), { asal: [-0.22, 0.3], arah: lerp(-0.75, 0.15, seg(u, 2.5, 2.9)), u: u - 2.7 }); riko.lihat(v3(0, 1.4, 2.6)); ekspresi(riko, "fokus", "bingung", (u - 2.7) / 0.4); }
      GX.jongkokRaih(bukos, t, { asal: [0.5, 0.35], arah: 0.8, turun: 0.65 * seg(u, 0.2, 0.7) * (1 - seg(u, 2.6, 3.1)), lihat: u < 2.6 ? v3(0.72, 0.04, 0.2) : v3(-0.2, 1.0, 0.3) }); bukos.root.visible = true; ekspresi(bukos, "curiga");
      kamera(0.3, 1.4, 3.1, 0.2, 0.6, -0.1, 23);
    }
    else if (i === 6) {   // G7 · Bu Kos jongkok, jari menelusuri selang tabung DIA dari tabung sampai kompor, berhenti, heran
      pasangDapur(0); taruh(tabung, -0.35, 0, -0.05); tabung.updateMatrixWorld(true);
      const a = tabung.localToWorld(tabung.userData.pegangan.clone()), b = kompor.localToWorld(v3(-0.17, 0.04, 0));
      const kurva = bentukSelang([a, v3(a.x + 0.05, a.y + 0.08, a.z + 0.14), v3(-0.12, 0.62, 0.1), v3(-0.02, 0.8, 0.06), v3(b.x - 0.04, b.y, b.z + 0.1), b]);
      const s = 0.08 + 0.88 * seg(u, 0.6, 2.8), ujung = kurva.getPoint(s), tg = kurva.getTangent(s);
      GX.jongkokRaih(bukos, t, { asal: [-0.82, 0.3], arah: P / 2 - 0.35, turun: 0.75 * (1 - 0.55 * seg(u, 1.3, 2.4)), lihat: ujung }); bukos.root.visible = true; bukos.root.updateMatrixWorld(true);
      telapak(bukos, "R", ujung.clone().add(v3(0, 0.012, 0.012)), tg, v3(0, -0.3, -1).normalize(), "tunjuk", kutubBawah(bukos, "R"), seg(u, 0.3, 0.6), 0.1);
      ekspresi(bukos, u < 2.8 ? "fokus" : campur("fokus", "heran", (u - 2.8) / 0.4));
      jam.visible = false; kamera(0.15, 1.15, 2.3, -0.3, 0.6, 0.05, 30);
    }
    else if (i === 7) {   // G8 · Bu Kos menghadap kertas 7 hari di dinding samping, menunjuk dengan irus, lalu menoleh ke kamera
      taruh(dindingS, 1.15, 1.3, -0.2); taruh(kertas, 1.085, 1.18, 0.05, -P / 2); bukos.root.visible = true;
      GL.tunjuk(bukos, t, Math.max(0, u - 0.4), { asal: [0.42, 0.1], arah: P / 2 - 0.15, s: "R" }); pegangIrus({ geser: [0, -0.07, 0.035], putar: [P / 2 + 0.2, 0, 0] });
      bukos.lihat(u < 2.2 ? v3(1.08, 1.32, 0.05) : v3(0.1, 1.45, 2.6)); bicara(bukos, u, 2.6, 3.4); ekspresi(bukos, "kalem", "galak", (u - 0.3) / 0.5);
      kamera(0.35, 1.4, 2.2, 0.7, 1.25, 0, 30);
    }
    else if (i === 8) {   // G9 · Riko jongkok merayap ke kanan, jari menelusuri selang di lantai dari tabung RIKO ke arah lemari
      taruh(tabungR, -1.05, 0, -0.4); tabungR.updateMatrixWorld(true); taruh(lemariB, 1.25, 0, -0.45, -P / 2);
      const a = tabungR.localToWorld(tabungR.userData.pegangan.clone()), kurva = bentukSelang([a, v3(a.x + 0.12, 0.25, a.z + 0.12), v3(-0.6, 0.012, -0.32), v3(0.0, 0.012, -0.36), v3(0.6, 0.012, -0.3), v3(1.0, 0.012, -0.36), v3(1.2, 0.05, -0.45)], 90);
      const maju = seg(u, 0.4, 3.4), ax = lerp(-0.75, 0.55, maju), s = cl(0.22 + 0.62 * maju + 0.04, 0, 1), ujung = kurva.getPoint(s);
      GX.jongkokRaih(riko, t + Math.sin(u * 9) * 0.02, { asal: [ax, 0.05], arah: P / 2, turun: 0.85, lihat: ujung }); riko.root.visible = true; riko.root.updateMatrixWorld(true);
      riko.root.position.y -= 0.012 * Math.abs(Math.sin(u * 6)) ; riko.root.updateMatrixWorld(true);
      telapak(riko, "L", ujung.clone().add(v3(0, 0.012, 0)), kurva.getTangent(s), v3(0, -1, 0), "tunjuk", kutubBawah(riko, "L"), seg(u, 0.2, 0.5), 0.1);
      ekspresi(riko, "fokus", "tegang", (u - 2.6) / 0.6);
      kamera(1.65, 0.95, 1.55, 0.15, 0.35, -0.25, 30);
    }
    else if (i === 9) {   // G10 · Riko mendorong, Dia menarik: lemari bumbu bergeser 0,7 m, lubang di dinding terbuka
      taruh(dinding, 0.3, 1.3, -0.62); taruh(lubang, 0.0, 0.2, -0.555); const geser = seg(u, 1.0, 3.0), lx = 0.7 * geser; taruh(lemariB, lx, 0, -0.3, 0);
      const goyang = Math.sin(u * 14) * 0.015 * (geser > 0.02 && geser < 0.98 ? 1 : 0); lemariB.rotation.z = goyang; lemariB.updateMatrixWorld(true);
      diam(riko, lx - 0.62, -0.25, P / 2); diam(dia, lx + 0.62, -0.32, -P / 2); const pegang = seg(u, 0.4, 0.8);
      [[riko, -0.25], [dia, 0.25]].forEach(([k, sx]) => { k.root.updateMatrixWorld(true); k.J.perut.rotation.x += (k === riko ? 0.28 : -0.08) * pegang; k.J.dada.rotation.x += 0.1 * pegang;
        ["L", "R"].forEach((s, j) => telapak(k, s, lemariB.localToWorld(v3(sx * 1.0, 0.62 + 0.12 * j, (j ? 0.12 : -0.12))), AK(k, 0, 1, 0.15), AK(k, 0, 0, -1).negate(), "buka", kutubBawah(k, s), pegang, 0.08));
        k.lihat(geser > 0.98 ? v3(0, 0.2, -0.55) : lemariB.localToWorld(v3(0, 0.6, 0))); });
      ekspresi(riko, u < 3.1 ? "ngos" : campur("ngos", "kaget", (u - 3.1) / 0.3)); ekspresi(dia, u < 3.1 ? "tegang" : campur("tegang", "heran", (u - 3.1) / 0.3));
      kamera(0.35, 1.25, 2.5, 0.35, 0.75, -0.3, 30);
    }
    else if (i === 10) {   // G11 · Bu Kos mengaduk panci besar dengan irus, membeku, senyum kaku, mata melirik ke samping, bicara "Itu… selang lama"
      taruh(meja, -1.0, 0, 0.15); taruh(panciB, -0.52, 0.8, 0.15); panciB.scale.setScalar(2.0); panciB.userData.setIsi(1); panciB.userData.tutup.visible = false; diam(bukos, 0, 0, 0.2);
      const aduk = u < 1.3 ? u * 7 : 1.3 * 7, beku = seg(u, 1.25, 1.4), pc = panciB.position, tip = v3(pc.x + Math.cos(aduk) * 0.12, pc.y + 0.22, pc.z + Math.sin(aduk) * 0.1);
      tip.y = pc.y + 0.17 + 0.12 * beku; const gp = tip.clone().add(v3(0.3, 0.26, 0.14).normalize().multiplyScalar(0.34)); irus.visible = true; irus.position.copy(gp); irus.quaternion.setFromUnitVectors(v3(0, 1, 0), tip.clone().sub(gp).normalize()); irus.updateMatrixWorld(true);
      genggam(bukos, "R", gp, v3(0, 1, 0).applyQuaternion(irus.quaternion), AK(bukos, 0, 0, 1), kutubBawah(bukos, "R"), 1); bukos.tangan("R", "santai", "genggam", 1);
      bukos.lihat(u < 1.3 ? tip : u < 2.9 ? v3(0.2, 1.45, 2.4) : v3(1.6, 1.4, 1.6)); bicara(bukos, u, 1.6, 2.8, 0.8); ekspresi(bukos, u < 1.3 ? "senyum" : campur("kaget", "senyumKaku", (u - 1.35) / 0.25));
      kamera(0.25, 2.15, 1.9, -0.12, 1.15, 0.05, 30);   // agak tinggi: Bu Kos kalah
    }
    else if (i === 11) {   // G12 · Riko mencabut selang dari kompor, menggulungnya, melempar ke kardus, nyengir
      pasangDapur(0); jam.visible = false; taruh(kardus, 1.0, 0, 0.45); diam(riko, 0.3, -0.62, 0.35); riko.root.updateMatrixWorld(true);
      const inlet = kompor.localToWorld(v3(-0.17, 0.04, 0)), dindingP = v3(-1.6, 0.05, -0.2), tarik = seg(u, 0.5, 1.0), gulung = seg(u, 1.2, 2.4), lempar = seg(u, 2.6, 3.1);
      const tgnR = RL(riko, -0.12, 1.0, 0.35), tgnL = RL(riko, 0.12, 1.0, 0.35), tengah = tgnR.clone().lerp(tgnL, 0.5);
      if (u < 2.6) { const ujung = inlet.clone().lerp(tengah, tarik), awal = dindingP.clone().lerp(tengah, gulung * 0.97);
        bentukSelang([awal, awal.clone().lerp(ujung, 0.33).setY(Math.max(0.02, lerp(0.02, ujung.y, 0.3))), awal.clone().lerp(ujung, 0.7).setY(lerp(0.02, ujung.y, 0.75)), ujung]); }
      const r = 0.05 + 0.07 * gulung; if (gulung > 0.02) { gulungan.visible = true; const p0 = tengah.clone(), p1 = v3(1.0, 0.2, 0.45), h = Math.sin(lempar * P) * 0.5; gulungan.position.copy(p0.lerp(p1, lempar)).add(v3(0, h, 0)); gulungan.rotation.set(0.3 + lempar * 5, riko.root.rotation.y, 0); gulungan.scale.set(r, r, 0.09 * (0.4 + 0.6 * gulung) / 0.11); }
      const pegang = u < 2.75 ? seg(u, 0.25, 0.5) : 1 - seg(u, 2.75, 3.0), putar = Math.sin(u * 12) * 0.05 * (gulung > 0 && gulung < 1 ? 1 : 0);
      if (u < 1.0) genggam(riko, "R", inlet.clone().lerp(tengah, tarik), v3(1, 0, 0), v3(0, -1, 0), kutubBawah(riko, "R"), pegang);
      else { telapak(riko, "R", tgnR.clone().add(v3(0, putar, 0)).lerp(RL(riko, -0.25, 1.35, 0.55), lempar), AK(riko, 0.3, 0.4, 1), AK(riko, 0.6, 0, 0), "genggam", kutubBawah(riko, "R"), pegang); telapak(riko, "L", tgnL.clone().add(v3(0, -putar, 0)), AK(riko, -0.3, 0.4, 1), AK(riko, -0.6, 0, 0), "genggam", kutubBawah(riko, "L"), pegang * (1 - lempar)); }
      riko.J.dada.rotation.y += 0.35 * lempar; riko.lihat(u < 1.0 ? inlet : u < 2.6 ? tengah : u < 3.3 ? gulungan.position : v3(0.6, 1.4, 2.6)); ekspresi(riko, u < 3.2 ? "kesal" : campur("kesal", "nyengir", (u - 3.2) / 0.3));
      kamera(0.2, 1.35, 2.7, 0.35, 0.9, 0.1, 28);
    }
    else {   // G13 · Bu Kos memanggul tabung di bahu kanan, berjalan lesu ke kanan, keringat menetes
      bukos.root.visible = true; Gerak.jalan(bukos, u, { asal: [-1.1, 0.2], arah: P / 2, gaya: "lesu" }); bukos.root.updateMatrixWorld(true); irus.visible = false;
      bukos.root.updateMatrixWorld(true); const bh = bukos.posisi("bahuR").add(AK(bukos, 0, 1, 0).multiplyScalar(0.17)).add(AK(bukos, 0, 0, -1).multiplyScalar(0.44)).add(AK(bukos, -1, 0, 0).multiplyScalar(0.03)); taruh(tabungR, bh.x, bh.y, bh.z); tabungR.quaternion.copy(bukos.root.quaternion); tabungR.rotateX(P / 2 - 0.12); tabungR.updateMatrixWorld(true);
      genggam(bukos, "R", tabungR.localToWorld(tabungR.userData.pegangan.clone()), AK(bukos, 1, 0, 0), AK(bukos, 0, -1, 0), RL(bukos, -0.6, 0.8, 0.1), 1);
      bukos.J.dada.rotation.z -= 0.1; bukos.J.kepala.rotation.z += 0.12;
      const kp = RL(bukos, 0, 1.62, 0.05); tetes.forEach((m, j) => { const f = (u * 0.8 + j * 0.33) % 1; m.visible = true; m.position.copy(kp).add(v3((j - 1) * 0.09, 0.05 - f * 0.25, 0.1 - j * 0.02)); m.material.opacity = 0.85 * (1 - f); });
      bukos.lihat(RL(bukos, 0, 1.4, 2)); ekspresi(bukos, "capek"); bukos.st.mulutTambah = 0.15 + 0.1 * Math.abs(Math.sin(u * 5));
      const r = bukos.root.position; kamera(r.x + 0.35, 1.4, r.z + 2.7, r.x, 1.15, r.z, 30);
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
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabV5 = { update, render: update, DUR }; update(0.5);
})();
