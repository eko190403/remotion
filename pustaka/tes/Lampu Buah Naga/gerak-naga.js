/* LAB GERAK "LAMPU BUAH NAGA" — 12 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z kecuali disebut lain (lokal +x = kiri tokoh).
   Tokoh: Pak Wiryo (pemeran utama, hampir diam), Bu Sanggul (tengkulak, peremeh). Ekspresi berubah BERTAHAP (campur), mulut hanya bergerak saat bicara. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const NAMA = ["1 Pak Wiryo menekan saklar, lampu menyala, menoleh senyum", "2 Pak Wiryo memasang bohlam di atas dingklik", "3 Pak Wiryo memindah kurungan ayam ke bawah lampu", "4 Pak Wiryo diejek, cuma senyum",
    "5 Bu Sanggul lewat, berhenti, menunjuk lampu, nyinyir", "6 Bu Sanggul mengumumkan boikot, ketus", "7 Bu Sanggul mengintip dari pagar, mengantuk, ketiduran", "8 Bu Sanggul datang membawa timbangan, menaruh, kikuk bicara",
    "9 Pak Wiryo memetik buah naga ke keranjang", "10 Pak Wiryo: \"Dua puluh ribu, Bu.\"", "11 Bu Sanggul membayar tanpa nawar, Pak Wiryo menerima", "12 Bu Sanggul di lapak (musim panen): menimbang, sok"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o);

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const wiryo = tk("pak_wiryo"), sanggul = tk("warga_bu_sanggul"), SEMUA = [wiryo, sanggul];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    silau: Object.assign({}, E.senang, { kelopak: 0.62, senyum: 0.5, buka: 0.05 }),
    nyinyir: Object.assign({}, E.licik, { senyum: 0.35, buka: 0.05, kelopak: 0.42, miring: 0.8 }),
    ketus: Object.assign({}, E.marah, { alis: 0.3, senyum: -0.2, kelopak: 0.35 }),
    curiga: Object.assign({}, E.curiga, {}),
    ngantuk: Object.assign({}, E0, { kelopak: 0.78, alis: -0.1, senyum: -0.05 }),
    tidur: Object.assign({}, E0, { kelopak: 1, alis: -0.05, senyum: 0.05, buka: 0.14, lebar: 0.3 }),
    kikuk: Object.assign({}, E.senang, { alis: -0.32, alisT: 0.008, kelopak: 0.4, senyum: 0.35, buka: 0.04 }),
    pasrah: Object.assign({}, E0, { alis: -0.25, kelopak: 0.45, senyum: 0.1 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const tiang = add(PR.tiangNaga({ seed: 7 })), kurungan = add(PR.kurungan()), timbangan = add(PR.timbanganDuduk()), keranjang = add(PR.keranjangBuah(4)), buahTangan = add(PR.buahNaga()), uang = add(PR.uang());
  const meja = add(PR.meja({ lebar: 1.0, dalam: 0.5, tinggi: 0.72 }));
  const lampu = [0, 1, 2].map(() => add(PR.lampuBohlam({ kabel: 0.3 }))), bohlamTangan = add(PR.lampuBohlam({ kabel: 0.001 }));
  const tangga = add(new T3.Group()); { const kayu = new T3.MeshStandardMaterial({ color: new T3.Color("#a8763e").convertSRGBToLinear(), roughness: 0.75 }), bx = (w, h, d, x, y, z, rx) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), kayu); m.position.set(x, y, z); m.rotation.x = rx || 0; m.castShadow = m.receiveShadow = true; tangga.add(m); };
    bx(0.46, 0.04, 0.34, 0, 0.8, 0); for (const x of [-0.21, 0.21]) { bx(0.04, 0.86, 0.05, x, 0.4, 0.2, 0.22); bx(0.04, 0.86, 0.05, x, 0.4, -0.2, -0.22); } for (const y of [0.27, 0.54]) bx(0.42, 0.03, 0.12, 0, y, 0.2 + (0.4 - y) * 0.22 - 0.06); }
  const dingklik = add(new T3.Group()); { const kayu = new T3.MeshStandardMaterial({ color: new T3.Color("#9a6a3a").convertSRGBToLinear(), roughness: 0.75 }); const a = new T3.Mesh(new T3.BoxGeometry(0.42, 0.05, 0.34), kayu); a.position.y = 0.375; a.castShadow = a.receiveShadow = true; dingklik.add(a); for (const x of [-0.17, 0.17]) { const k = new T3.Mesh(new T3.BoxGeometry(0.04, 0.36, 0.3), kayu); k.position.set(x, 0.18, 0); k.castShadow = true; dingklik.add(k); } }
  const saklar = add(new T3.Group()); { const tiangS = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.07, 2.2, 8), new T3.MeshStandardMaterial({ color: 0x9a9a96, roughness: 0.6 })); tiangS.position.y = 1.1; saklar.add(tiangS);
    const kotak = new T3.Mesh(new T3.BoxGeometry(0.18, 0.24, 0.08), new T3.MeshStandardMaterial({ color: 0xdad8d0, roughness: 0.5 })); kotak.position.set(0, 1.12, 0.1); saklar.add(kotak);
    const tombol = new T3.Mesh(new T3.BoxGeometry(0.035, 0.06, 0.03), new T3.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 })); tombol.position.set(0, 1.12, 0.15); saklar.add(tombol); saklar.userData.tombol = tombol; saklar.traverse((o) => o.isMesh && (o.castShadow = true)); }
  const pagar = add(new T3.Group()); { const bm = new T3.MeshStandardMaterial({ color: new T3.Color("#c8a65a").convertSRGBToLinear(), roughness: 0.7 });
    for (let j = 0; j <= 10; j++) { const m = new T3.Mesh(new T3.CylinderGeometry(0.028, 0.03, 0.9, 6), bm); m.position.set(-1.2 + j * 0.24, 0.45, 0); m.castShadow = true; pagar.add(m); }
    for (const y of [0.3, 0.72]) { const m = new T3.Mesh(new T3.CylinderGeometry(0.022, 0.022, 2.5, 6), bm); m.rotation.z = P / 2; m.position.set(0, y, 0); m.castShadow = true; pagar.add(m); } }
  const tanah = add(new T3.Mesh(new T3.CircleGeometry(3, 32), new T3.MeshStandardMaterial({ color: new T3.Color("#7a5636").convertSRGBToLinear(), roughness: 1 }))); tanah.rotation.x = -P / 2; tanah.position.y = 0.003; tanah.receiveShadow = true;
  const ayam = [0, 1].map((i) => { const a = Hewan.ayam({ warna: i ? "#c8742a" : "#f6f2ea", fase: i * 0.6 }); scene.add(a.root); return a; });
  const BENDA = [tangga, tiang, kurungan, timbangan, keranjang, buahTangan, uang, meja, ...lampu, bohlamTangan, dingklik, saklar, pagar, tanah, ...ayam.map((a) => a.root)];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  // berdiri membungkuk dari pinggang, kaki lurus (aman untuk rok)
  function bungkuk(k, t, o, w) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.015 * Math.max(0, w);
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.05; St.kaki.R.x = -LD - 0.05; St.kaki.L.z = 0.08; St.kaki.R.z = -0.08;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  // posisi akhir root setelah berjalan selama dt (dipakai untuk menyambung jalan → diam tanpa loncat)
  const posJalan = (k, dt, o) => { Gerak.jalan(k, dt, o); k.root.updateMatrixWorld(true); return [k.root.position.x, k.root.position.z]; };
  const angguk = (k, u, a, b, n) => { if (u > a && u < b) k.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin(((u - a) / (b - a)) * P * 2 * (n || 1))); };

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); tanah.visible = true;
    lampu.forEach((l) => l.userData.nyala(0)); bohlamTangan.userData.nyala(0); tiang.userData.set({}); tiang.userData.buah.forEach((b) => (b.visible = false));
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    if (i === 0) {   // saklar di tiang depan tokoh; tekan dengan telunjuk → 3 lampu menyala berurutan → menoleh ke lampu, senyum
      saklar.visible = true; saklar.position.set(0.36, 0, 0.55); saklar.rotation.y = P + 0.5; lampu.forEach((l, j) => { l.visible = true; l.position.set(-0.7 - j * 0.75, 2.32, 0.7 + j * 0.25); });
      diam(wiryo, 0, 0, 0);
      const raih = seg(u, 0.3, 0.9) * (1 - seg(u, 1.7, 2.2)), tekan = Math.max(0, Math.sin(cl((u - 1.0) / 0.35, 0, 1) * P));
      saklar.updateMatrixWorld(true); const tb = saklar.userData.tombol.getWorldPosition(v3()), nS = v3(0, 0, 1).applyQuaternion(saklar.quaternion);
      if (raih > 0.01) telapak(wiryo, "L", tb.clone().addScaledVector(nS, 0.02 - 0.02 * tekan), nS.clone().negate(), v3(0, -1, 0), "tunjuk", kutubLuar(wiryo, "L"), raih, 0.1);
      wiryo.lihat(u < 1.6 ? tb : lampu[1].position.clone().add(v3(0, -0.1, 0)));
      saklar.userData.tombol.rotation.x = u > 1.15 ? -0.5 : 0.3;
      lampu.forEach((l, j) => l.userData.nyala(seg(u, 1.2 + j * 0.25, 1.35 + j * 0.25)));
      const tol = seg(u, 1.6, 2.4); wiryo.J.dada.rotation.y -= 0.25 * tol;
      ekspresi(wiryo, "fokus", "senyum", (u - 2.3) / 0.6);
      kamera(-1.0, 1.45, 2.3, 0.0, 1.4, 0.1, 32);
    }
    else if (i === 1) {   // berdiri di dingklik (0,375 m), dua tangan ke atas: kiri memegang fitting, kanan memutar bohlam → menyala, silau, senyum
      tangga.visible = true; tangga.position.set(0, 0, 0); const L0 = lampu[0]; L0.visible = true; L0.position.set(-0.14, 2.32, 0.34);
      diam(wiryo, 0, 0, 0); wiryo.root.position.y += 0.82; wiryo.root.updateMatrixWorld(true);
      const bh = L0.localToWorld(v3(0, -0.085, 0)), fit = L0.localToWorld(v3(0, -0.01, 0)), naik = seg(u, 0.2, 0.8);
      wiryo.lihat(bh); wiryo.J.kepala.rotation.x -= 0.15 * naik;
      telapak(wiryo, "L", fit.clone().add(v3(0.035, 0.01, -0.01)), v3(0, 1, 0), AK(wiryo, -1, 0, 0), "genggam", kutubLuar(wiryo, "L"), naik, 0.07);
      const putar = u > 0.9 && u < 2.6 ? Math.sin((u - 0.9) * 9) * 0.6 : 0, nR = AK(wiryo, 0, 1, 0), jari = AK(wiryo, Math.sin(putar), 0, Math.cos(putar));
      telapak(wiryo, "R", bh.clone().add(v3(0, -0.035, 0)).addScaledVector(jari, 0.03), jari, nR, "genggam", kutubLuar(wiryo, "R"), naik, 0.06);
      L0.userData.nyala(seg(u, 2.6, 2.75));
      ekspresi(wiryo, u < 2.6 ? "fokus" : campur("silau", "hangat", (u - 3.0) / 0.6));
      kamera(1.5, 1.95, 2.0, 0, 1.95, 0.15, 36);
    }
    else if (i === 2) {   // bungkuk angkat kurungan → bawa berjalan → taruh di bawah lampu; ayam di dalam
      kurungan.visible = true; const L0 = lampu[0]; L0.visible = true; L0.position.set(0, 2.32, 2.0); L0.userData.nyala(1);
      const asal0 = [0, -0.6], tJalan = 1.6, akhir = posJalan(wiryo, tJalan, { asal: asal0, arah: 0, gaya: "santai" });
      let pegangW = 0, tinggiK = 0;
      if (u < 1.2) { wiryo.root.visible = true; const w = u < 0.6 ? seg(u, 0, 0.6) : 1 - seg(u, 0.75, 1.2); bungkuk(wiryo, t, { asal: asal0, arah: 0 }, 0.95 * w); pegangW = seg(u, 0.35, 0.6); tinggiK = u < 0.6 ? 0 : 1 - w; }
      else if (u < 1.2 + tJalan) { wiryo.root.visible = true; Gerak.jalan(wiryo, u - 1.2, { asal: asal0, arah: 0, gaya: "santai" }); pegangW = 1; tinggiK = 1; }
      else { wiryo.root.visible = true; const v = u - 1.2 - tJalan, w = v < 0.5 ? seg(v, 0, 0.5) : 1 - seg(v, 0.75, 1.2); bungkuk(wiryo, t, { asal: akhir, arah: 0 }, 0.95 * w); pegangW = 1 - seg(v, 0.5, 0.75); tinggiK = v < 0.5 ? 1 - w : 0; }
      wiryo.root.updateMatrixWorld(true);
      // kurungan: di depan kaki saat di tanah, di depan perut saat dibawa
      const depanTanah = RL(wiryo, 0, 0, 0.5), depanBawa = RL(wiryo, 0, wiryo.U.pinggul - 0.12, 0.42);
      if (u < 0.6) kurungan.position.set(0, 0, -0.6 + 0.5); else if (u >= 1.2 + tJalan + 0.75) kurungan.position.set(akhir[0], 0, akhir[1] + 0.5); else kurungan.position.copy(depanTanah.clone().lerp(depanBawa, tinggiK));
      kurungan.quaternion.copy(wiryo.root.quaternion); kurungan.updateMatrixWorld(true);
      if (pegangW > 0.01) { genggam(wiryo, "L", kurungan.localToWorld(v3(0.3, 0.22, 0)), AK(wiryo, 0, 0, 1), AK(wiryo, -1, 0, 0), kutubBawah(wiryo, "L"), pegangW); genggam(wiryo, "R", kurungan.localToWorld(v3(-0.3, 0.22, 0)), AK(wiryo, 0, 0, 1), AK(wiryo, 1, 0, 0), kutubBawah(wiryo, "R"), pegangW); }
      ayam.forEach((a, j) => { a.root.visible = true; const ikut = seg(u, 1.0 + j * 0.2, 1.4 + tJalan + j * 0.2), z0 = -0.6 + 0.5, z1 = akhir[1] + 0.5, x = j ? 0.12 : -0.12; a.root.position.set(x, 0, lerp(z0, z1, ikut) - (ikut > 0 && ikut < 1 ? 0.35 : 0)); a.root.rotation.y = ikut > 0 && ikut < 1 ? 0 : j ? 2 : -0.5; a.update(t, { mode: "patuk" }); if (ikut > 0 && ikut < 1) a.root.position.y = 0.02 * Math.abs(Math.sin(u * 18 + j)); });
      ekspresi(wiryo, "fokus"); const r = wiryo.root.position; kamera(r.x + 2.6, 1.15, r.z + 1.0, r.x, 0.7, r.z + 0.3, 30);
    }
    else if (i === 3) {   // diejek dari kiri kamera: diam, menoleh, senyum kecil, angguk; tiang buah naga di belakang
      tiang.visible = true; tiang.position.set(0.5, 0, -0.7); bohlamTangan.visible = true;
      diam(wiryo, 0, 0, 0.25); wiryo.lihat(RL(wiryo, -1.6, 1.5, 2.2));
      const tol = seg(u, 0.3, 0.8); wiryo.J.kepala.rotation.y -= 0.35 * tol;
      telapak(wiryo, "R", RL(wiryo, -0.12, 0.98, 0.28), AK(wiryo, 0.3, 0, 1), AK(wiryo, 0, 1, 0), "genggam", kutubBawah(wiryo, "R"), 1, 0.06); wiryo.root.updateMatrixWorld(true); bohlamTangan.position.copy(RL(wiryo, -0.12, 1.07, 0.32)); bohlamTangan.quaternion.copy(wiryo.root.quaternion);
      ekspresi(wiryo, "kalem", "senyum", (u - 1.1) / 0.7); angguk(wiryo, u, 2.0, 2.8);
      kamera(-0.35, 1.5, 1.9, 0.05, 1.42, 0, 40);
    }
    else if (i === 4) {   // berjalan ke +X, berhenti, berbalik menghadap kamera/kebun, menunjuk ke atas (lampu), nyinyir
      sanggul.root.visible = true; const asal0 = [-1.4, 0], tStop = 1.7, akhir = posJalan(sanggul, tStop, { asal: asal0, arah: P / 2, gaya: "santai" });
      lampu[0].visible = true; lampu[0].position.set(akhir[0] - 0.9, 2.32, 1.1); lampu[0].userData.nyala(1);
      if (u < tStop) Gerak.jalan(sanggul, u, { asal: asal0, arah: P / 2, gaya: "santai" });
      else { const w = seg(u, tStop, tStop + 0.6); Gerak.diam(sanggul, t, { asal: akhir, arah: lerp(P / 2, 0.15, w) }); }
      sanggul.root.updateMatrixWorld(true);
      const tunjuk = seg(u, 2.3, 2.7) * (1 - seg(u, 3.6, 3.95));
      if (tunjuk > 0.01) { const bahu = sanggul.posisi("lenganR"), arahT = lampu[0].position.clone().sub(bahu).normalize(); sanggul.ik("tanganR", bahu.clone().addScaledVector(arahT, 0.5).lerp(RL(sanggul, -0.2, 0.8, 0.1), 1 - tunjuk), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "tunjuk", tunjuk); }
      sanggul.lihat(u > tStop ? (u < 3.0 ? lampu[0].position : v3(akhir[0] + 0.6, 1.4, 2.0)) : null); if (u > 2.3) sanggul.J.kepala.rotation.x -= 0.08;
      ekspresi(sanggul, u < tStop ? "kalem" : campur("curiga", "nyinyir", (u - 2.2) / 0.4)); bicara(sanggul, u, 2.5, 3.6);
      kamera(0.9, 1.45, 2.8, 0.0, 1.3, 0.2, 32);
    }
    else if (i === 5) {   // tangan kiri di pinggang, telunjuk kanan mengibas, kepala menyapu ke kiri-kanan (bicara ke warga), ketus
      diam(sanggul, 0, 0, 0); sanggul.root.updateMatrixWorld(true);
      sanggul.ik("tanganL", RL(sanggul, 0.2, sanggul.U.pinggul + 0.08, 0.02), RL(sanggul, 0.75, 1.0, -0.4)); sanggul.ratakan("tanganL", 0, 0, -0.9); sanggul.tangan("L", "santai", "genggam", 0.4);
      const kibas = Math.sin(u * 7) * 0.08 * seg(u, 0.6, 0.9) * (1 - seg(u, 3.3, 3.6)), naik = seg(u, 0.4, 0.8);
      sanggul.ik("tanganR", RL(sanggul, -0.22 + kibas, 1.02, 0.42).lerp(RL(sanggul, -0.22, 0.8, 0.05), 1 - naik), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "tunjuk", naik);
      sanggul.J.kepala.rotation.y += 0.45 * Math.sin(u * 1.4); sanggul.J.dada.rotation.y += 0.12 * Math.sin(u * 1.4);
      ekspresi(sanggul, "kalem", "ketus", u / 0.5); bicara(sanggul, u, 0.6, 3.3);
      kamera(0.1, 1.4, 2.3, 0, 1.3, 0, 36);
    }
    else if (i === 6) {   // berdiri di balik pagar, lengan bertumpu di palang atas, mengintip → mengantuk (terantuk 2×) → dagu jatuh ke tangan, tidur (tanpa duduk: rok tak jadi kubah)
      pagar.visible = true; pagar.position.set(0, 0, 0.42); sanggul.root.visible = true;
      const lesu = seg(u, 2.9, 3.6); bungkuk(sanggul, t, { asal: [0, 0], arah: 0 }, 0.18 + 0.22 * lesu); sanggul.root.updateMatrixWorld(true);
      const palang = 0.72;
      telapak(sanggul, "L", v3(0.06, palang + 0.03, 0.42), AK(sanggul, -1, 0, 0.25), v3(0, -1, 0), "santai", kutubLuar(sanggul, "L"), 1, 0.06);
      telapak(sanggul, "R", v3(-0.06, palang + 0.03, 0.42), AK(sanggul, 1, 0, 0.25), v3(0, -1, 0), "santai", kutubLuar(sanggul, "R"), 1, 0.06);
      const antuk = (a) => (u > a && u < a + 0.7 ? (u < a + 0.55 ? seg(u, a, a + 0.55) : 1 - seg(u, a + 0.55, a + 0.7)) : 0);
      if (u < 1.4) sanggul.J.kepala.rotation.y += 0.35 * Math.sin(u * 2.2);
      sanggul.J.kepala.rotation.x += 0.4 * (antuk(1.6) + antuk(2.3)) + 0.35 * lesu; sanggul.J.kepala.rotation.z += 0.22 * lesu;
      ekspresi(sanggul, u < 1.4 ? "curiga" : u < 2.9 ? campur("curiga", "ngantuk", (u - 1.4) / 0.6) : campur("ngantuk", "tidur", (u - 2.9) / 0.5));
      kamera(0.5, 1.2, 1.9, 0, 1.0, 0.1, 34);
    }
    else if (i === 7) {   // berjalan membawa timbangan di depan perut → taruh di meja → tangan bertaut di depan, kikuk, bicara pelan
      meja.visible = true; meja.position.set(0, 0, 0.85); timbangan.visible = true;
      const asal0 = [0, -1.0], tJalan = 1.4, akhir = posJalan(sanggul, tJalan, { asal: asal0, arah: 0, gaya: "santai" });
      sanggul.root.visible = true; let w = 0;
      if (u < tJalan) Gerak.jalan(sanggul, u, { asal: asal0, arah: 0, gaya: "santai" });
      else { const v = u - tJalan; w = v < 0.5 ? seg(v, 0, 0.5) : 1 - seg(v, 0.7, 1.1); bungkuk(sanggul, t, { asal: akhir, arah: 0 }, 0.4 * w); }
      sanggul.root.updateMatrixWorld(true);
      const lepas = u > tJalan + 0.6;
      if (!lepas) { timbangan.position.copy(RL(sanggul, 0, sanggul.U.pinggul - 0.05 - 0.05 * w, 0.3)); if (u > tJalan) timbangan.position.lerp(v3(akhir[0], 0.72, Math.max(akhir[1] + 0.3, 0.72)), seg(u - tJalan, 0, 0.5)); }
      else timbangan.position.set(akhir[0], 0.72, Math.max(akhir[1] + 0.3, 0.72));
      timbangan.quaternion.copy(sanggul.root.quaternion); timbangan.updateMatrixWorld(true);
      if (!lepas) { genggam(sanggul, "L", timbangan.localToWorld(v3(0.135, 0.13, 0)), AK(sanggul, 0, 0, 1), AK(sanggul, -1, 0, 0), kutubBawah(sanggul, "L")); genggam(sanggul, "R", timbangan.localToWorld(v3(-0.135, 0.13, 0)), AK(sanggul, 0, 0, 1), AK(sanggul, 1, 0, 0), kutubBawah(sanggul, "R")); }
      else { const taut = seg(u, tJalan + 0.8, tJalan + 1.2), c = RL(sanggul, 0, sanggul.U.pinggul + 0.02, 0.2); telapak(sanggul, "L", c.clone().add(AK(sanggul, -0.03, 0, 0.04)), AK(sanggul, -1, 0, 0.3), AK(sanggul, 0, 0, -1), "santai", kutubBawah(sanggul, "L"), taut, 0.05); telapak(sanggul, "R", c.clone().add(AK(sanggul, 0.03, 0, 0.02)), AK(sanggul, 1, 0, 0.3), AK(sanggul, 0, 0, 1), "santai", kutubBawah(sanggul, "R"), taut, 0.05); }
      sanggul.lihat(u > tJalan + 1 ? v3(0.6, 1.5, 2.0) : null); if (u > tJalan + 1) sanggul.J.kepala.rotation.x += 0.12;
      ekspresi(sanggul, u < tJalan + 0.8 ? "pasrah" : campur("pasrah", "kikuk", (u - tJalan - 0.8) / 0.4)); bicara(sanggul, u, tJalan + 1.3, tJalan + 2.4, 0.7);
      kamera(1.3, 1.35, 2.6, 0, 1.05, 0.1, 32);
    }
    else if (i === 8) {   // tiang berbuah di depan: tangan kanan meraih buah, memutar lepas, bungkuk menaruh ke keranjang di kiri-depan
      tiang.visible = true; tiang.position.set(0, 0, 0.75); tiang.rotation.y = 0; tiang.userData.set({ buah: 1 }); tiang.updateMatrixWorld(true);
      // pilih buah yang paling dekat dengan tokoh
      const B = tiang.userData.buah; let bi = 0, dmin = 9; B.forEach((b, j) => { const d = b.getWorldPosition(v3()).distanceTo(v3(-0.1, 1.0, 0.2)); if (d < dmin) { dmin = d; bi = j; } });
      const bw = B[bi].getWorldPosition(v3()).add(v3(0, -0.05, 0)), asalW = [bw.x * 0.5, Math.min(0.15, bw.z - 0.5)];
      keranjang.visible = true; keranjang.position.set(asalW[0] + 0.42, 0, asalW[1] + 0.32);
      const bungkukW = u < 1.8 ? 0 : u < 2.6 ? seg(u, 1.8, 2.4) : 1 - seg(u, 2.9, 3.5);
      wiryo.root.visible = true; bungkuk(wiryo, t, { asal: asalW, arah: Math.atan2(bw.x - asalW[0], bw.z - asalW[1]) }, 0.55 * bungkukW); wiryo.root.updateMatrixWorld(true);
      const dipetik = u > 1.55 && u < 2.75, raih = seg(u, 0.3, 0.9);
      B[bi].visible = !(u > 1.55);
      if (u < 1.55) { const putar = u > 1.0 ? Math.sin((u - 1.0) * 14) * 0.5 : 0; telapak(wiryo, "R", bw.clone(), AK(wiryo, -0.2 + putar * 0.3, 0.2, 1), AK(wiryo, 1, 0, 0), "genggam", kutub(wiryo, "R"), raih, 0.05); }
      else if (dipetik) { const tgt = keranjang.position.clone().add(v3(0, 0.22, 0)), dari = bw.clone(), w = seg(u, 1.6, 2.5), p = dari.lerp(tgt, w); telapak(wiryo, "R", p, AK(wiryo, 0.2, -0.4 * w, 1), AK(wiryo, 1, 0, 0), "genggam", kutub(wiryo, "R"), 1, 0.05); buahTangan.visible = true; GX.pegang(wiryo, "R", buahTangan, { geser: [0, -0.04, 0.03], putar: [0.6, 0, 0] }); }
      if (u >= 2.75) { keranjang.userData.set(4); } else keranjang.userData.set(3);
      wiryo.lihat(u < 1.6 ? bw : keranjang.position.clone().add(v3(0, 0.2, 0)));
      ekspresi(wiryo, "fokus", "senyum", (u - 2.9) / 0.5);
      kamera(asalW[0] - 1.6, 1.3, asalW[1] + 1.3, asalW[0] + 0.1, 0.9, asalW[1] + 0.4, 30);
    }
    else if (i === 9) {   // close-up medium: memegang buah di tangan kiri setinggi dada, bicara kalem "Dua puluh ribu, Bu."
      diam(wiryo, 0, 0, 0); wiryo.root.updateMatrixWorld(true); buahTangan.visible = true;
      const angkat = seg(u, 0.2, 0.7); telapak(wiryo, "L", RL(wiryo, 0.12, 1.12, 0.3).lerp(RL(wiryo, 0.2, 0.8, 0.1), 1 - angkat), AK(wiryo, -0.2, 0.2, 1), AK(wiryo, 0, 1, 0), "genggam", kutubBawah(wiryo, "L"), angkat, 0.05);
      GX.pegang(wiryo, "L", buahTangan, { geser: [0, 0.03, 0.02], putar: [-1.3, 0, 0] });
      wiryo.lihat(v3(-0.5, 1.5, 2)); ekspresi(wiryo, "kalem", "senyum", (u - 0.4) / 0.5); bicara(wiryo, u, 0.9, 2.2, 0.75); wiryo.J.kepala.rotation.z += 0.06 * seg(u, 0.9, 1.3);
      kamera(0.15, 1.45, 1.35, 0, 1.38, 0, 45);
    }
    else if (i === 10) {   // two-shot: Bu Sanggul menjepit uang (terbentang horizontal, menjulur ke arah Pak Wiryo); Pak Wiryo menadah telapak di bawah ujung uang → uang pindah (2,1) → menggenggam, menarik
      diam(sanggul, -0.4, 0, P / 2 - 0.45); diam(wiryo, 0.4, 0, -P / 2 + 0.45); SEMUA.forEach((k) => k.root.updateMatrixWorld(true)); uang.visible = true;
      const tengah = v3(0, 1.0, 0.18), jS = wiryo.root.position.clone().sub(sanggul.root.position).setY(0).normalize(), jW = jS.clone().negate();
      const sodor = seg(u, 0.5, 1.4), terima = seg(u, 1.4, 1.95), tarikS = seg(u, 2.15, 2.7), tarikW = seg(u, 2.35, 3.1), pindah = u >= 2.1;
      const ujungS = RL(sanggul, -0.12, 0.62, 0.22).lerp(tengah.clone().addScaledVector(jS, -0.08), sodor).lerp(RL(sanggul, -0.02, 0.66, 0.2), tarikS);
      telapak(sanggul, "R", ujungS, jS, v3(0, -1, 0).addScaledVector(AK(sanggul, -1, 0, 0), 0.4).normalize(), pindah ? "santai" : "cubit", kutubBawah(sanggul, "R"), Math.max(0.0001, sodor), 0.08);
      const yaw = Math.atan2(jS.x, jS.z) - P / 2, pusatUangS = ujungS.clone().addScaledVector(jS, 0.06).add(v3(0, -0.004, 0));
      const istirahatW = RL(wiryo, 0.12, 0.62, 0.22), siapW = pusatUangS.clone().addScaledVector(jS, 0.02).add(v3(0, -0.018, 0)).addScaledVector(jW, -0.0);
      const telapakW = istirahatW.clone().lerp(siapW, terima * (1 - tarikW)).lerp(RL(wiryo, 0.1, 0.9, 0.25), tarikW);
      if (terima > 0.01 || pindah) telapak(wiryo, "R", telapakW.clone().addScaledVector(jW, 0.06), jW, v3(0, 1, 0), pindah ? "genggam" : "buka", kutubBawah(wiryo, "R"), Math.max(terima, pindah ? 1 : 0), 0.11);
      if (!pindah) uang.position.copy(pusatUangS); else uang.position.copy(telapakW).add(v3(0, 0.02, 0));
      uang.rotation.set(0, yaw, 0); uang.rotateX(pindah ? 0.5 : 0.9); uang.scale.setScalar(1.25);
      sanggul.lihat(u < 2.2 ? pusatUangS : RL(wiryo, 0, 1.25, 0)); wiryo.lihat(u < 2.2 ? pusatUangS : RL(sanggul, 0, 1.1, 0));
      ekspresi(sanggul, "pasrah", "kikuk", (u - 2.2) / 0.5); ekspresi(wiryo, "kalem", "hangat", (u - 2.3) / 0.6); angguk(wiryo, u, 2.6, 3.4);
      kamera(0.05, 1.25, 2.3, 0, 1.0, 0, 30);
    }
    else if (i === 11) {   // di belakang meja lapak: tangan kanan menaruh buah ke piring timbangan → jarum naik; tangan kiri mengibas "murah", sok
      meja.visible = true; meja.position.set(0, 0, 0.45); timbangan.visible = true; timbangan.position.set(-0.22, 0.735, 0.45); timbangan.rotation.y = 0; keranjang.visible = true; keranjang.position.set(0.25, 0.735, 0.45); keranjang.userData.set(4);
      diam(sanggul, 0, 0, 0); sanggul.root.updateMatrixWorld(true); timbangan.updateMatrixWorld(true);
      const piring = timbangan.localToWorld(v3(0, timbangan.userData.atas + 0.04, 0)), ambil = keranjang.position.clone().add(v3(0, 0.25, 0));
      const w1 = seg(u, 0.3, 0.8), w2 = seg(u, 0.9, 1.6), buka = u > 1.7;
      const pR = ambil.clone().lerp(piring, w2).lerp(RL(sanggul, -0.2, 0.85, 0.12), seg(u, 1.9, 2.4)), raihR = w1 * (1 - seg(u, 2.2, 2.6));
      // tangan yang dekat keranjang (keranjang di +x dunia = sisi kiri tokoh yang menghadap +Z): pakai tangan kiri untuk ambil-taruh
      telapak(sanggul, "L", pR, AK(sanggul, 0, -0.3, 1), AK(sanggul, 0, -1, 0), buka ? "buka" : "genggam", kutubBawah(sanggul, "L"), Math.max(0.0001, raihR), 0.05);
      buahTangan.visible = true; if (!buka) GX.pegang(sanggul, "L", buahTangan, { geser: [0, -0.04, 0.02], putar: [0.4, 0, 0] }); else { buahTangan.position.copy(piring); buahTangan.rotation.set(1.4, 0.3, 0); }
      timbangan.userData.set(buka ? 0.45 + 0.05 * Math.sin(u * 6) * Math.max(0, 1 - (u - 1.7) * 2) : 0);
      const kibas = seg(u, 2.4, 2.7) * (1 - seg(u, 3.6, 3.9)); if (kibas > 0.01) { sanggul.ik("tanganR", RL(sanggul, -0.3, 1.05 + 0.04 * Math.sin(u * 16), 0.3).lerp(RL(sanggul, -0.22, 0.8, 0.05), 1 - kibas), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "buka", kibas); }
      sanggul.lihat(u < 2.2 ? piring : v3(0.3, 1.45, 2)); ekspresi(sanggul, "fokus", "sok", (u - 2.0) / 0.5);
      kamera(-0.5, 1.45, 2.4, -0.05, 1.05, 0.3, 32);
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
  window.LabNaga = { update, render: update, DUR }; update(0.5);
})();
