/* MANGGA GRATIS — LAB GERAK. Kartu (detik awal):
   0 Joni dorong gerbang bambu terbuka · 4 Anak lompati pagar · 8 Joni jaga, ketiduran mengangguk · 12 Anak bunyikan lonceng
   15.5 Anak petik mangga · 19.5 Anak gigit mangga muda → kecut · 23 Dua anak baca papan → saling pandang → "nggak seru" → lari
   30 Darto bersedekap sombong · 33 Darto tertawa terbahak · 36.5 Darto kaget → tangan di kepala · 40 Darto kejar anak bawa sapu
   44 Joni bersandar di pohon makan mangga · 48 Mbah Sumi menyapu · 52 Darto pegang papan GRATIS */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 55;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));   // naik a..b, turun c..d
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const kayu = new T3.MeshStandardMaterial({ color: lin("#c8a65a"), roughness: 0.7 }), coklat = new T3.MeshStandardMaterial({ color: lin("#6a4a2e"), roughness: 0.9 });
  const mk = (g, m, x, y, z, par) => { const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (par || scene).add(o); return o; };

  // EKSPRESI tambahan (objek langsung)
  const KECUT = { alis: 0.3, alisT: -0.006, miring: 0.2, kelopak: 0.92, pupil: 1, lebar: 0.6, senyum: -0.7, buka: 0.4, gigi: 1, pipi: 0.6 };
  const TAWA = { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 };

  // ---- tokoh ----
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const darto = Rig3D.buat("pak_darto"); scene.add(darto.root);
  const mbah = Rig3D.buat("mbah_sumi"); scene.add(mbah.root);
  const ketua = Rig3D.buat("anak_ketua"); scene.add(ketua.root);
  const topi = Rig3D.buat("anak_topi"); scene.add(topi.root);
  const SEMUA = [joni, darto, mbah, ketua, topi];

  // ---- properti per kartu ----
  const gerbang = new T3.Group(); scene.add(gerbang);   // engsel di asal grup, daun ke +x
  for (let i = 0; i < 5; i++) mk(new T3.CylinderGeometry(0.03, 0.03, 1.0, 6), kayu, 0.12 + i * 0.26, 0.5, 0, gerbang);
  for (const y of [0.3, 0.8]) mk(new T3.CylinderGeometry(0.025, 0.025, 1.3, 6), kayu, 0.65, y, 0.03, gerbang).rotation.z = P / 2;
  const tiangG = mk(new T3.CylinderGeometry(0.04, 0.04, 1.1, 6), kayu, 0, 0.55, 0);
  const pagar = new T3.Group(); scene.add(pagar);
  for (let i = 0; i < 9; i++) mk(new T3.CylinderGeometry(0.03, 0.03, 0.9, 6), kayu, -1.2 + i * 0.3, 0.45, 0, pagar);
  for (const y of [0.35, 0.75]) mk(new T3.CylinderGeometry(0.025, 0.025, 2.6, 6), kayu, 0, y, 0.03, pagar).rotation.z = P / 2;
  const kursi = Properti.kursi({ tinggi: 0.42 }); scene.add(kursi);
  const lonceng = Properti.lonceng({ tali: 0.75 }); scene.add(lonceng);
  const dahan = mk(new T3.CylinderGeometry(0.035, 0.05, 1.6, 8), coklat, 0, 0, 0); dahan.rotation.z = P / 2;
  const mPetik = Properti.mangga({ matang: 0.85, ukuran: 1.0 }); scene.add(mPetik);
  const mMuda = Properti.mangga({ matang: 0.05, ukuran: 0.95 }); scene.add(mMuda);
  const mJoni = Properti.mangga({ matang: 0.9, ukuran: 1.3 }); scene.add(mJoni);
  const papanG = Properti.papanTulisan({ baris: [["GRATIS,", 230, "#1a8a3a"], ["AMBIL SAJA", 170, "#1a6a2a"]], latar: "#f8f2dc", bingkai: "#2a8a4a", lebar: 0.9, tinggi: 0.56, tiang: 0.6 }); scene.add(papanG);
  const papanBawa = Properti.papanTulisan({ baris: [["GRATIS,", 230, "#1a8a3a"], ["AMBIL SAJA", 170, "#1a6a2a"]], latar: "#f8f2dc", bingkai: "#2a8a4a", lebar: 0.62, tinggi: 0.4, tiang: 0.35 }); scene.add(papanBawa);
  const batang = mk(new T3.CylinderGeometry(0.2, 0.26, 2.4, 14), coklat, 0, 1.2, -0.3);
  const sapuD = Properti.sapuLidi(); scene.add(sapuD);
  const sapuM = Properti.sapuLidi({ gagang: 0.85 }); scene.add(sapuM);
  const PROP = [gerbang, tiangG, pagar, kursi, lonceng, dahan, mPetik, mMuda, mJoni, papanG, papanBawa, batang, sapuD, sapuM];

  const KARTU = [
    { n: "Joni dorong gerbang terbuka", t0: 0 },
    { n: "Anak lompati pagar", t0: 4 },
    { n: "Joni jaga, ketiduran", t0: 8 },
    { n: "Anak bunyikan lonceng", t0: 12 },
    { n: "Anak petik mangga", t0: 15.5 },
    { n: "Anak gigit mangga muda → kecut", t0: 19.5 },
    { n: "Baca papan → saling pandang → nggak seru → lari", t0: 23 },
    { n: "Darto bersedekap sombong", t0: 30 },
    { n: "Darto tertawa terbahak", t0: 33 },
    { n: "Darto kaget → tangan di kepala", t0: 36.5 },
    { n: "Darto kejar anak bawa sapu", t0: 40 },
    { n: "Joni bersandar makan mangga", t0: 44 },
    { n: "Mbah Sumi menyapu", t0: 48 },
    { n: "Darto pegang papan GRATIS", t0: 52 }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  const jauh = (k) => { k.root.position.set(0, -50, 0); k.st.kedipManual = null; };
  const lok = (k, x, y, z) => k.root.localToWorld(new V(x, y, z));
  // tangan ke titik world dengan siku mengarah keluar-bawah. s "L" (kiri tokoh = +x lokal) / "R"
  const raih = (k, s, target, w, pole) => { const sx = s === "L" ? 1 : -1, bebas = k.posisi("tangan" + s); k.ik("tangan" + s, bebas.lerp(target, cl(w, 0, 1)), pole || lok(k, sx * 0.7, 0.5, -0.3)); };
  // benda menempel di antara dua titik (asal di a, sumbu +y ke b)
  const sepanjang = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); o.visible = true; };

  // mangga digenggam: badan buah tepat di atas kepalan (bukan di pergelangan)
  const diKepalan = (k, s, m, uk) => { const T = k.J["tangan" + s]; T.updateWorldMatrix(true, false); const f = T.localToWorld(new V(0, -0.075, 0.015));
    m.position.copy(f).add(new V(0, 0.105 * uk + 0.02, 0)); m.quaternion.identity(); m.visible = true; };
  let cam = null;
  function poseDi(t) {
    const i = kartu(t), u = t - KARTU[i].t0;
    SEMUA.forEach((k) => { k.lihat(null); jauh(k); k.st.mulutTambah = 0; }); PROP.forEach((p) => (p.visible = false));

    if (i === 0) {   // ---- Joni dorong gerbang ----
      gerbang.visible = tiangG.visible = true; gerbang.position.set(-1.75, 0, 0); tiangG.position.set(-1.75, 0.55, 0);
      const th = 0.55 * ss((u - 0.6) / 0.8) + 0.95 * ss((u - 1.2) / 1.3); gerbang.rotation.y = th;
      const ujung = new V(-1.75 + 1.22 * Math.cos(th), 0.8, -1.22 * Math.sin(th));
      Gerak.diam(joni, t, { asal: [-0.05, 0.3], arah: 0.35 });
      raih(joni, "R", ujung, env(u, 0.35, 0.65, 1.3, 1.8), lok(joni, -0.6, 0.6, -0.5)); joni.tangan("R", "santai", "buka", env(u, 0.35, 0.65, 1.3, 1.8));
      joni.lihat(u < 2.2 ? ujung : camera.position); joni.setEkspresiLangsung(u < 2.2 ? "kalem" : "senang");
      cam = { p: new V(0.9, 1.15, 2.9), l: new V(-0.55, 0.8, -0.2), mm: 26 };
    } else if (i === 1) {   // ---- anak lompati pagar (dari halaman ke jalan, menghadap kamera) ----
      pagar.visible = true; pagar.position.set(0, 0, 0);
      Gerak.lompat(ketua, u, 0.9, { asal: [0, -0.75], arah: 0, tinggi: 0.95, jarak: 1.5 });
      ketua.setEkspresiLangsung(u < 0.9 ? "licik" : u < 1.9 ? "kaget" : "senang"); if (u > 2.0) ketua.lihat(camera.position);
      cam = { p: new V(3.0, 0.85, 1.9), l: new V(0, 0.6, 0.15), mm: 26 };
    } else if (i === 2) {   // ---- Joni ketiduran saat jaga ----
      kursi.visible = true; kursi.position.set(0, 0, 0);
      GerakX.dudukLesu(joni, t, { kursi: [0, 0], arah: 0, dudukY: 0.42, lesu: 0.6 });
      const f = (u % 1.9) / 1.9, turun = ss(f / 0.85) * (1 - ss((f - 0.9) / 0.08));   // kepala turun pelan, lalu tersentak naik
      joni.J.kepala.rotation.x += -0.12 + 0.28 * turun; joni.J.leher.rotation.x += 0.05 * turun; joni.J.perut.rotation.x -= 0.12; joni.J.kepala.rotation.z += 0.12 * turun;
      // mengantuk: mata setengah terbuka, makin berat seiring kepala turun -> merem; tersentak -> mata melek lebar sebentar, lalu berat lagi
      const sentak = Math.max(0, 1 - Math.abs(f - 0.95) / 0.05) * 0 + (f > 0.9 || f < 0.06 ? 1 : 0), berat = ss((f - 0.06) / 0.25);
      joni.st.kedipManual = sentak ? 0 : cl(0.45 + 0.55 * ss((f - 0.15) / 0.6) + 0.12 * Math.sin(u * 7) * (1 - turun), 0, 1) * berat + (1 - berat) * 0.1;
      joni.setEkspresiLangsung(sentak ? "kaget" : "datar"); joni.st.mulutTambah = 0.25 * turun * (sentak ? 0 : 1);
      cam = { p: new V(0.35, 0.55, 1.55), l: new V(0, 0.9, 0), mm: 30 };
    } else if (i === 3) {   // ---- anak bunyikan lonceng ----
      lonceng.visible = true; lonceng.position.set(-0.32, 1.9, 0.14);
      Gerak.diam(topi, t, { asal: [0, 0], arah: 0.15 });
      const w = env(u, 0.4, 0.9, 2.7, 3.2), goy = Math.sin(u * 10) * 0.06 * ss((u - 0.9) / 0.2);
      raih(topi, "R", new V(-0.32 + goy * 0.5, 1.13, 0.14), w, lok(topi, -0.9, 0.5, -0.4)); topi.tangan("R", "santai", "genggam", w);
      lonceng.userData.ayun(-goy * 0.5 / 0.75 + Math.sin(u * 10 - 0.8) * 0.04 * env(u, 0.9, 1.1, 2.7, 3.3));   // tali dipegang: lonceng ikut tangan
      topi.lihat(u < 1.6 ? new V(-0.32, 1.08, 0.14) : camera.position); topi.setEkspresiLangsung(u < 1.6 ? "licik" : "senang");
      cam = { p: new V(0.35, 0.85, 1.75), l: new V(-0.08, 0.85, 0), mm: 30 };
    } else if (i === 4) {   // ---- anak petik mangga ----
      dahan.visible = true; const bal = Gerak.redam(u - 1.5, 18, 4) * 0.06; dahan.position.set(-0.22, 1.3 + bal, 0.1);
      Gerak.diam(ketua, t, { asal: [0, 0], arah: 0.1 });
      const pucuk = new V(-0.22, 1.28 + bal, 0.15), w = ss((u - 0.6) / 0.7), lepas = u > 1.5;
      if (!lepas) { mPetik.visible = true; mPetik.position.copy(pucuk); mPetik.rotation.set(0, 0.4, 0); raih(ketua, "R", pucuk.clone().add(new V(0, -0.12, 0.02)), w, lok(ketua, -0.9, 0.5, -0.4)); }
      else { const naik = env(u, 1.5, 2.0, 9, 9) , tg = lok(ketua, -0.2, 1.05 + 0.45 * ss((u - 2.4) / 0.4), 0.4); raih(ketua, "R", pucuk.clone().add(new V(0, -0.12, 0.02)).lerp(tg, naik), 1, lok(ketua, -0.9, 0.5, -0.4));
        diKepalan(ketua, "R", mPetik, 1.0); }
      ketua.tangan("R", "santai", "genggam", w); if (u < 0.6) ketua.J.kepala.rotation.x -= 0.25;
      ketua.lihat(u < 2.2 ? pucuk : camera.position); ketua.setEkspresiLangsung(u < 1.5 ? "intip" : "senang");
      cam = { p: new V(0.35, 0.85, 1.8), l: new V(-0.08, 0.85, 0), mm: 30 };
    } else if (i === 5) {   // ---- gigit mangga muda → kecut ----
      Gerak.diam(topi, t, { asal: [0, 0], arah: 0 });
      topi.J.tengkorak.updateWorldMatrix(true, false); const Rk = topi.U.kepalaR, mulut = topi.J.tengkorak.localToWorld(new V(-Rk * 0.15, -Rk * 0.55, Rk * 1.35)), bawah = lok(topi, -0.2, 0.95, 0.3), ke = env(u, 0.4, 0.9, 1.3, 1.9);
      raih(topi, "R", bawah.clone().lerp(mulut.clone().add(new V(0, -0.1, -0.02)), ke), 1, lok(topi, -0.7, 0.2, -0.1)); topi.tangan("R", "genggam");
      diKepalan(topi, "R", mMuda, 0.95);
      if (ke > 0) { mMuda.position.lerp(mulut.clone().add(new V(0, 0.07, 0.02)), ke); mMuda.quaternion.slerp(new T3.Quaternion(), ke); }
      const kecut = ss((u - 1.15) / 0.15), gidik = Math.sin(u * 38) * 0.07 * env(u, 1.2, 1.3, 2.0, 2.6);
      topi.J.kepala.rotation.y += gidik; topi.J.kepala.rotation.x += 0.12 * kecut * (1 - ss((u - 2.6) / 0.6)); topi.J.dada.rotation.z += gidik * 0.3;
      topi.setEkspresiLangsung(u < 1.15 ? "senang" : KECUT); if (u > 2.4) topi.lihat(camera.position);
      cam = { p: new V(0.2, 0.95, 1.35), l: new V(0, 0.92, 0), mm: 34 };
    } else if (i === 6) {   // ---- baca papan → saling pandang → nggak seru → lari ----
      papanG.visible = true; papanG.position.set(-1.2, 0, 0.05); papanG.rotation.y = P / 2;
      const pp = new V(-1.2, 0.85, 0.05), lari = u > 4.9, arahL = lerp(-P / 2, P / 2 - 0.15, ss((u - 4.4) / 0.5));
      const A = [[ketua, [0, -0.3]], [topi, [0.1, 0.32]]];
      A.forEach(([k, a], j) => {
        if (!lari) { if (j === 0 && u > 3.0 && u < 4.4) GerakX.gestur(k, t, "bahu", env(u, 3.0, 3.3, 4.0, 4.4), { u, asal: a, arah: arahL }); else Gerak.diam(k, t, { asal: a, arah: arahL }); }
        else Gerak.jalan(k, u - 4.9 + j * 0.13, { gaya: "lari", asal: a, arah: P / 2 - 0.15 });
        const lain = A[1 - j][0].posisi("kepala");
        k.lihat(u < 1.8 ? pp : u < 4.2 ? lain : null);
        k.setEkspresiLangsung(u < 1.8 ? "curiga" : u < 4.3 ? "datar" : "senang");
      });
      cam = { p: new V(-0.75, 0.85, 1.75), l: new V(0.15, 0.62, 0), mm: 26 };
    } else if (i === 7) {   // ---- Darto bersedekap ----
      Gerak.diam(darto, t, { asal: [0, 0], arah: 0 });
      const w = ss((u - 0.3) / 0.6);
      raih(darto, "R", lok(darto, 0.13, 1.0, 0.22), w, lok(darto, -0.7, 0.9, 0.5)); raih(darto, "L", lok(darto, -0.13, 1.04, 0.25), w, lok(darto, 0.7, 0.9, 0.5));
      darto.tangan("R", "santai", "genggam", w); darto.tangan("L", "santai", "genggam", w);
      darto.J.kepala.rotation.x -= 0.15 * w; darto.J.dada.rotation.x -= 0.05 * w; darto.lihat(camera.position); darto.setEkspresiLangsung(u < 0.5 ? "kalem" : "licik");
      cam = { p: new V(0.35, 0.45, 1.75), l: new V(0, 1.05, 0), mm: 28 };
    } else if (i === 8) {   // ---- Darto tertawa terbahak ----
      Gerak.diam(darto, t, { asal: [0, 0], arah: 0 });
      const w = ss((u - 0.2) / 0.3), gtr = Math.abs(Math.sin(u * 13)) * w;
      darto.J.kepala.rotation.x -= (0.3 + 0.08 * gtr) * w; darto.J.dada.rotation.x -= (0.12 + 0.04 * gtr) * w; darto.J.perut.rotation.x -= 0.05 * w;
      darto.root.position.y += 0.015 * gtr; darto.root.updateMatrixWorld(true);
      raih(darto, "R", lok(darto, -0.12, 0.72 + 0.02 * gtr, 0.24), w, lok(darto, -0.7, 0.7, 0.2)); raih(darto, "L", lok(darto, 0.12, 0.72 + 0.02 * gtr, 0.24), w, lok(darto, 0.7, 0.7, 0.2));
      darto.tangan("R", "santai", "buka", w); darto.tangan("L", "santai", "buka", w);
      darto.setEkspresiLangsung(u < 0.2 ? "senang" : TAWA);
      cam = { p: new V(0.3, 0.5, 1.75), l: new V(0, 1.05, 0), mm: 28 };
    } else if (i === 9) {   // ---- Darto kaget → tangan di kepala ----
      const atas = new V(0.3, 3.0, -1.5);
      Gerak.kaget(darto, u, 0.7, { asal: [0, 0], arah: 0, ekspresi: false });
      const w = ss((u - 1.4) / 0.4), R = darto.U.kepalaR, kp = darto.J.tengkorak; kp.updateWorldMatrix(true, false);
      raih(darto, "R", kp.localToWorld(new V(-R * 0.95, R * 0.35, R * 0.1)), w, lok(darto, -0.8, 1.6, 0)); raih(darto, "L", kp.localToWorld(new V(R * 0.95, R * 0.35, R * 0.1)), w, lok(darto, 0.8, 1.6, 0));
      darto.tangan("R", "santai", "buka", w); darto.tangan("L", "santai", "buka", w);
      darto.J.kepala.rotation.y += Math.sin(u * 7) * 0.18 * ss((u - 1.8) / 0.3);
      darto.lihat(u < 1.8 ? atas : camera.position); darto.setEkspresiLangsung(u < 0.75 ? "kalem" : u < 1.8 ? "kaget" : "sedih");
      cam = { p: new V(0.2, 1.7, 1.8), l: new V(0, 1.05, 0), mm: 30 };   // high-angle: tokoh kalah
    } else if (i === 10) {   // ---- Darto kejar anak bawa sapu ----
      Gerak.jalan(ketua, u + 0.5, { gaya: "lari", asal: [-1.35, 0], arah: P / 2 });
      Gerak.jalan(darto, u, { gaya: "lari", asal: [-2.2, 0.1], arah: P / 2 });
      const ay = Math.sin(u * 9);
      raih(darto, "R", lok(darto, -0.58, 1.6 + 0.06 * ay, 0.05 + 0.1 * ay), 1, lok(darto, -1.0, 1.0, -0.3)); darto.tangan("R", "genggam");
      const H = darto.posisi("tanganR"), ujungS = H.clone().add(lok(darto, -0.9, 0.6, -0.1 - 0.35 * ay).sub(darto.root.position).normalize().multiplyScalar(1.3));
      sepanjang(sapuD, ujungS, H.clone().add(H.clone().sub(ujungS).multiplyScalar(0.06)));
      ketua.setEkspresiLangsung(TAWA); if (Math.sin(u * 2) > 0.3) ketua.lihat(darto.posisi("kepala"));
      darto.setEkspresiLangsung("marah");
      const tgh = ketua.root.position.clone().add(darto.root.position).multiplyScalar(0.5);
      cam = { p: tgh.clone().add(new V(0.4, 1.0, 4.3)), l: tgh.clone().add(new V(0, 0.8, 0)), mm: 26 };
    } else if (i === 11) {   // ---- Joni bersandar makan mangga ----
      batang.visible = true;
      Gerak.diam(joni, t, { asal: [0, 0.02], arah: 0 }); joni.J.perut.rotation.x -= 0.1; joni.J.dada.rotation.x -= 0.04; joni.J.kepala.rotation.x += 0.04; joni.root.updateMatrixWorld(true);
      const gigit = env(u, 0.8, 1.15, 1.5, 1.9) + env(u, 2.5, 2.85, 3.2, 3.6), mulut = lok(joni, -0.02, 1.38, 0.38), bawah = lok(joni, -0.18, 0.95, 0.3);
      raih(joni, "R", bawah.clone().lerp(mulut.clone().add(new V(0, -0.12, -0.03)), gigit), 1, lok(joni, -0.7, 0.3, -0.1)); joni.tangan("R", "genggam");
      raih(joni, "L", lok(joni, 0.2, 0.75, -0.12), 1, lok(joni, 0.7, 0.8, 0.3));   // tangan kiri santai ke belakang (bersandar)
      joni.J.tengkorak.updateWorldMatrix(true, false); const Rj = joni.U.kepalaR, mlt = joni.J.tengkorak.localToWorld(new V(-Rj * 0.1, -Rj * 0.55, Rj * 1.3));
      diKepalan(joni, "R", mJoni, 1.3);
      if (gigit > 0) { mJoni.position.lerp(mlt.clone().add(new V(0, 0.11, 0.03)), gigit); mJoni.quaternion.slerp(new T3.Quaternion(), gigit); }
      joni.st.mulutTambah = 0.3 * Math.max(0, Math.sin(u * 9)) * ss((u - 1.5) / 0.2) * (1 - ss((u - 2.4) / 0.1));
      joni.lihat(u > 1.9 ? camera.position : null); joni.setEkspresiLangsung("senang");
      cam = { p: new V(0.35, 0.75, 1.9), l: new V(0, 1.1, 0), mm: 30 };   // sedikit low-angle: Joni menang
    } else if (i === 12) {   // ---- Mbah Sumi menyapu ----
      Gerak.diam(mbah, t, { asal: [0, 0], arah: 0.2 }); mbah.J.perut.rotation.x += 0.18; mbah.J.kepala.rotation.x += 0.1; mbah.root.updateMatrixWorld(true);
      const a = Math.sin(u * 3.2) * 0.55, ujung = lok(mbah, Math.sin(a) * 0.4, 0.0, 0.5 + Math.cos(a) * 0.05), atas = lok(mbah, 0.05, 1.0, 0.18);
      sepanjang(sapuM, ujung, atas); sapuM.position.y = 0;
      const gR = sapuM.localToWorld(sapuM.userData.genggam(0.35)), gL = sapuM.localToWorld(sapuM.userData.genggam(0.85));
      raih(mbah, "R", gR, 1, lok(mbah, -0.7, 0.6, 0.1)); raih(mbah, "L", gL, 1, lok(mbah, 0.7, 0.8, 0)); mbah.tangan("R", "genggam"); mbah.tangan("L", "genggam");
      mbah.lihat(ujung); mbah.setEkspresiLangsung("kalem");
      cam = { p: new V(0.9, 1.05, 2.1), l: new V(0.1, 0.75, 0.2), mm: 30 };
    } else {   // ---- Darto pegang papan GRATIS (licik) ----
      Gerak.diam(darto, t, { asal: [0, 0], arah: 0 });
      const naik = ss((u - 0.3) / 0.6), pp = lok(darto, 0, 0.05 + 0.2 * naik, 0.45);
      papanBawa.visible = true; papanBawa.position.copy(pp); papanBawa.rotation.set(0, 0, 0);
      const sisi = (sx) => pp.clone().add(new V(sx * 0.33, 0.35 + 0.2, 0.0));
      raih(darto, "R", sisi(-1), 1, lok(darto, -0.8, 0.6, 0)); raih(darto, "L", sisi(1), 1, lok(darto, 0.8, 0.6, 0)); darto.tangan("R", "genggam"); darto.tangan("L", "genggam");
      darto.lihat(camera.position); darto.setEkspresiLangsung(u < 0.6 ? "kalem" : "licik"); darto.J.kepala.rotation.z += 0.12 * naik;
      cam = { p: new V(0.3, 1.0, 2.3), l: new V(0, 0.95, 0), mm: 30 };
    }
  }

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t);
    poseDi(t); SEMUA.forEach((k) => k.update(t, 1 / 30));
    camera.position.copy(cam.p); camera.lookAt(cam.l); camera.fov = L(cam.mm); camera.updateProjectionMatrix();
    key.position.set(cam.l.x + 2.5, 4.2, cam.l.z + 3.2); key.target.position.copy(cam.l);
    S.set({ fokus: cam.p.distanceTo(cam.l), bukaan: 0, dof: 0, mblur: 0 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabMangga = { update, render: update, DUR };
  update(1.0);
})();
