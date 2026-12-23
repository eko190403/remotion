/* LAB GERAK "KUNCI DARI KAKEK" — 12 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z (kamera di depan) kecuali disebut lain.
   Tokoh: Joni & Pak Darto (aset lama), Kakek (pak_wiryo, bisa memudar), Nenek muda hamil (mak_ijah + perut). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GL = GerakLucu, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const NAMA = ["1 Hook: Joni di pagar galeri, tekad", "2 Joni membuka kotak warisan", "3 Ambil jam saku, ketuk dua kali", "4 Jalan berdua, Darto: Tenang, aku nggak takut gelap", "5 Darto membeku, berbisik takut", "6 Buku terbuka sendiri, Joni tersentak", "7 Lampu pecah: berdua melindungi kepala", "8 Joni: To, pinjam senter HP-mu! Darto meremehkan", "9 Senter HP diarahkan ke lensa", "10 Nenek Joni muda (hamil) melambai", "11 Foto lama: …Nenek?", "12 Kakek ketuk jam dua kali, tersenyum, memudar"], D = 4, DUR = NAMA.length * D;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const pulsa = (s, c) => Math.max(0, 1 - Math.abs(s - c) / 0.1), add = (o) => (scene.add(o), o);

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), darto = tk("pak_darto"), kakek = tk("pak_wiryo"), ibu = tk("nenek_joni"), SEMUA = [joni, darto, kakek, ibu];
  { const bl = new T3.Mesh(new T3.SphereGeometry(0.16, 20, 14), M(Rig3D.TOKOH.nenek_joni.warna.baju, 0.85)); bl.position.set(0, 0.03, 0.1); bl.scale.set(1, 0.95, 0.9); bl.castShadow = true; ibu.J.perut.add(bl); }   // perut hamil
  const E0 = Rig3D.EKSPRESI.kalem, EX = { tekad: Object.assign({}, E0, { alis: 0.3, kelopak: 0.3, lebar: 0.5, senyum: -0.2 }), haru: Object.assign({}, Rig3D.EKSPRESI.sedih, { alis: -0.3, kelopak: 0.35, senyum: -0.05, pupil: 1.1 }), takut: Object.assign({}, Rig3D.EKSPRESI.sedih, { alis: -0.45, kelopak: 0.05, pupil: 0.8 }) };
  kakek.root.traverse((o) => { if (o.isMesh && !Array.isArray(o.material)) o.material = o.material.clone(); });   // materi sendiri agar bisa memudar
  function pudar(k, a) { k.root.traverse((o) => { if (!o.isMesh || Array.isArray(o.material)) return; if (o.userData.garisTepi) { o.visible = a > 0.9; return; } const m = o.material, tr = a < 0.99; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = a; m.depthWrite = !tr; o.castShadow = a > 0.5; }); }
  const kr = EfekCerita.keringat(scene);

  // ---------------- PROPERTI (sama dengan adegan) ----------------
  const meja = add(PR.meja({ lebar: 1.2, dalam: 0.6, tinggi: 0.78 })); meja.position.set(0, 0, 0.5); const AT = meja.userData.atas;
  const peti = add(new T3.Group()), engsel = new T3.Group();
  mk(new T3.BoxGeometry(0.34, 0.13, 0.22), M("#7a5430", 0.85), peti, 0, 0.065, 0); mk(new T3.BoxGeometry(0.3, 0.01, 0.18), M("#2a1c12", 0.95), peti, 0, 0.128, 0);
  engsel.position.set(0, 0.13, 0.11); peti.add(engsel); mk(new T3.BoxGeometry(0.34, 0.025, 0.22), M("#8a6038", 0.85), engsel, 0, 0.012, -0.11); mk(new T3.BoxGeometry(0.04, 0.03, 0.01), M("#c8a23a", 0.4, { metalness: 0.7 }), engsel, 0, -0.005, -0.222);
  { const rs = M("#7a3a1e", 0.8, { metalness: 0.4 }), kunci = new T3.Group(); kunci.position.set(0.08, 0.137, 0.02); kunci.rotation.y = 0.5; peti.add(kunci);
    mk(new T3.CylinderGeometry(0.004, 0.004, 0.09, 8), rs, kunci).rotation.z = P / 2; mk(new T3.TorusGeometry(0.014, 0.004, 6, 14), rs, kunci, -0.05, 0, 0); mk(new T3.BoxGeometry(0.012, 0.016, 0.004), rs, kunci, 0.038, -0.008, 0);
    const kt = mk(new T3.PlaneGeometry(0.1, 0.14), M("#ffffff", 0.9, { map: kv(256, 360, (c, w, h) => { c.fillStyle = "#efe2c0"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2a1a"; c.font = "bold 30px 'Segoe Print','Comic Sans MS',cursive"; c.textAlign = "center"; ["Mercusuar.", "3 Desember."].forEach((s, i) => c.fillText(s, w / 2, 80 + i * 62)); }) }), peti, -0.07, 0.136, -0.01); kt.rotation.set(-P / 2, 0, 0.25); }
  const bukaPeti = (a) => { engsel.rotation.x = a; }, ujungTutup = (a) => peti.localToWorld(v3(0, 0.13 + 0.22 * Math.sin(a), 0.11 - 0.22 * Math.cos(a)));
  function jamSaku() {
    const g = new T3.Group(), cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d"), tx = new T3.CanvasTexture(cv); tx.encoding = T3.sRGBEncoding; const kn = M("#b8902a", 0.3, { metalness: 0.85 });
    mk(new T3.CylinderGeometry(0.03, 0.03, 0.012, 32), kn, g).rotation.x = P / 2; mk(new T3.CircleGeometry(0.0275, 32), new T3.MeshBasicMaterial({ map: tx }), g, 0, 0, 0.0066).castShadow = false;
    mk(new T3.TorusGeometry(0.008, 0.002, 6, 14), kn, g, 0, 0.038, 0); mk(new T3.CylinderGeometry(0.005, 0.005, 0.008, 8), kn, g, 0, 0.032, 0);
    let kunci = null;
    g.userData.gambar = (detik) => { if (detik === kunci) return; kunci = detik;   // detik < 0 = membeku 23.58
      c.fillStyle = "#f2ead0"; c.fillRect(0, 0, 256, 256); c.fillStyle = c.strokeStyle = "#2a2018"; c.lineCap = "round";
      for (let i = 0; i < 60; i++) { const a = (i / 60) * P * 2, r1 = i % 5 ? 112 : 100; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.sin(a) * 120, 128 - Math.cos(a) * 120); c.lineTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1); c.stroke(); }
      c.font = "bold 30px serif"; c.textAlign = "center"; c.textBaseline = "middle"; [["XII", 0], ["III", 90], ["VI", 180], ["IX", 270]].forEach(([s, d]) => c.fillText(s, 128 + Math.sin(d * P / 180) * 80, 128 - Math.cos(d * P / 180) * 80));
      const jarum = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(128 - Math.sin(a) * 14, 128 + Math.cos(a) * 14); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); };
      jarum(((11 + 58 / 60) / 12) * P * 2, 52, 9, "#2a2018"); jarum((58 / 60) * P * 2, 82, 6, "#2a2018"); jarum(detik < 0 ? 4.2 : (detik % 60) * P / 30, 92, 3, "#b8281e"); tx.needsUpdate = true; };
    g.scale.setScalar(1.8); g.userData.gambar(-1); return add(g); }
  const jam1 = jamSaku(), jam2 = jamSaku();
  const buku = PR.bukuCatatan(["MALAM ITU", "AKU TERLAMBAT.", "JANGAN BIARKAN", "KAPAL ITU", "MENABRAK KARANG."]); buku.scale.setScalar(2.2); add(buku);
  const hp = add(PR.hp({ layar: { jam: "23:58", judul: "BATERAI LEMAH", isi: "Sisa 4%\nSenter menyala", warna: "#e8403a" } }));
  const foto = add(new T3.Mesh(new T3.PlaneGeometry(0.1, 0.13), new T3.MeshStandardMaterial({ roughness: 0.8, side: T3.DoubleSide, map: kv(256, 330, (c, w, h) => { c.fillStyle = "#f4ecd8"; c.fillRect(0, 0, w, h); c.fillStyle = "#9a8a6a"; c.fillRect(16, 16, w - 32, h - 70); c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(128, 100, 24, 0, P * 2); c.fill(); c.fillStyle = "#d8c8a8"; c.beginPath(); c.ellipse(128, 190, 44, 60, 0, 0, P * 2); c.fill(); c.fillStyle = "#3a2a1a"; c.font = "bold 22px serif"; c.textAlign = "center"; c.fillText("1994", 128, 300); }) })));
  // pagar galeri (kartu 1) + lensa raksasa (kartu 7 & 9)
  const pagar = add(new T3.Group()); { const hm = M("#1c1c22", 0.5); const r = mk(new T3.TorusGeometry(1.6, 0.025, 6, 40, P * 0.6), hm, pagar, 0, 1.02, 0); r.rotation.x = P / 2; r.rotation.z = P * 0.2;
    for (let i = 0; i <= 10; i++) { const a = P * 0.2 + (i / 10) * P * 0.6; mk(new T3.CylinderGeometry(0.018, 0.018, 1.02, 5), hm, pagar, Math.cos(a) * 1.6, 0.51, Math.sin(a) * 1.6); } pagar.position.set(0, 0, -1.15); }
  const lensa = add(new T3.Group()), kaca = new T3.MeshPhysicalMaterial({ color: lin("#d8f0ff"), roughness: 0.08, transparent: true, opacity: 0.5, emissive: lin("#ffe8b0"), emissiveIntensity: 0, side: T3.DoubleSide });
  mk(new T3.CylinderGeometry(0.4, 0.4, 0.9, 28, 1, true), kaca, lensa); for (let i = 0; i < 6; i++) { const r = mk(new T3.TorusGeometry(0.4, 0.022, 6, 28), M("#c8a23a", 0.3, { metalness: 0.8 }), lensa, 0, -0.42 + i * 0.17, 0); r.rotation.x = P / 2; }
  mk(new T3.CylinderGeometry(0.22, 0.3, 0.4, 20), M("#2a2c32", 0.6), lensa, 0, -0.65, 0);
  const bohlam = mk(new T3.SphereGeometry(0.13, 16, 12), new T3.MeshStandardMaterial({ color: lin("#fff4d0"), emissive: lin("#ffd890"), emissiveIntensity: 2 }), lensa);
  const geoSorot = new T3.CylinderGeometry(1, 0.08, 1, 24, 1, true); geoSorot.rotateX(P / 2); geoSorot.translate(0, 0, 0.5);
  const matSorot = (o) => new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 1.5, 1.1), transparent: true, opacity: o, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide });
  const sorotHP = add(new T3.Mesh(geoSorot, matSorot(0.3))), sorotBesar = add(new T3.Mesh(geoSorot, matSorot(0.25)));
  const cahayaLensa = add(new T3.PointLight(0xffe0a0, 0, 6, 2));
  const pecahan = add(new T3.Group()), keping = []; for (let i = 0; i < 18; i++) { const h = (n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; keping.push([mk(new T3.BoxGeometry(0.06, 0.1, 0.012), new T3.MeshStandardMaterial({ color: lin("#cfe8f4"), roughness: 0.05, transparent: true, opacity: 0.8 }), pecahan), h(1) * P * 2, 0.6 + h(2) * 1.4, 0.5 + h(3) * 1.5, h(4) * 9]); }
  const BENDA = [meja, peti, jam1, jam2, buku, hp, foto, pagar, lensa, sorotHP, sorotBesar, pecahan];

  // ---------------- PEMBANTU ----------------
  let cam; const CAM = () => camera.position.clone(), kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, kepala = (k) => k.posisi("kepala").add(v3(0, 0.1, 0));
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15);
  const tangan = (k, s, target, bentuk, w) => { k.ik("tangan" + s, target, kutub(k, s)); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const jangkau = (k, s, tg, w, bentuk) => { const b = k.posisi("tangan" + s); tangan(k, s, b.lerp(tg, ss(w)), bentuk); };
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const hadap = (o, ke) => { o.lookAt(ke); };   // muka jam/foto/HP (+Z lokal) menghadap titik
  const pegangTepi = (k, s, obj, naik, ke) => { GX.pegang(k, s, obj); const n = ke.clone().sub(obj.position).normalize(); obj.position.add(v3(0, naik, 0)).add(n.multiplyScalar(0.03)); obj.lookAt(ke); };
  const ketuk = (k, s, jam, u, t1, t2, w) => { const dip = 0.018 * (pulsa(u, t1) + pulsa(u, t2)); jangkau(k, s, jam.position.clone().add(v3(s === "L" ? 0.035 : -0.035, 0.035 - dip, 0.02)), w, "tunjuk"); };

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); pudar(kakek, 1); kr.update(t, darto, 0); bohlam.visible = true; kaca.emissiveIntensity = 0; cahayaLensa.intensity = 0; bukaPeti(0); jam1.userData.gambar(-1); jam2.userData.gambar(-1);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); GL.gepeng(k, 1); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const diam = (k, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };
    const dimasMeja = () => { meja.visible = peti.visible = true; peti.position.set(0, AT, 0.42); diam(joni, 0, -0.06, 0); };

    if (i === 0) {   // HOOK: berpegangan pada pagar, badan condong menantang angin, menatap kapal jauh
      pagar.visible = true; diam(joni, 0, -0.05, 0); const condong = 0.08 * ss((u - 1.2) / 0.8) + 0.02 * Math.sin(u * 2.3);
      joni.J.perut.rotation.x += condong; tangan(joni, "L", v3(0.24, 1.03, 0.4), "genggam"); tangan(joni, "R", v3(-0.24, 1.03, 0.4), "genggam");
      joni.setEkspresiLangsung(EX.tekad); bicara(joni, u, 0.2, 3.4); joni.lihat(v3(-6, 0.8, 40));
      kamera(0.75, 1.2, 1.55, -0.05, 1.42, 0, 30);   // sedikit low: momen tekad sang tokoh utama
    }
    else if (i === 1) {   // buka tutup kotak dengan tangan kiri, lalu kaget melihat isinya
      dimasMeja(); const a = 1.9 * ss((u - 0.5) / 1.3);
      bukaPeti(a); if (u < 2.1) jangkau(joni, "L", ujungTutup(a).add(v3(0, 0.02, -0.01)), ss((u - 0.1) / 0.4) * (1 - ss((u - 1.85) / 0.25)), "cubit");
      joni.setEkspresiLangsung(u < 2.0 ? "curiga" : "kaget"); if (u > 2.0) joni.J.kepala.rotation.x -= 0.06 * GL.pegas(u - 2.0, 14, 6); joni.lihat(peti.position.clone().add(v3(0, 0.1, 0)));
      kamera(0.55, 1.5, 1.55, 0.0, 0.98, 0.25, 30);
    }
    else if (i === 2) {   // ambil jam saku, angkat ke dada, telunjuk kiri mengetuk dua kali (petunjuk 1)
      dimasMeja(); bukaPeti(1.9); jam1.visible = true; const dalam = peti.localToWorld(v3(-0.03, 0.15, 0)), dada = RL(joni, -0.08, joni.U.pinggul + 0.3, 0.3);
      const ambil = ss((u - 0.2) / 0.5), angkat = ss((u - 0.8) / 0.7);
      if (u < 0.8) { jam1.position.copy(dalam); jam1.rotation.set(-P / 2, 0, 0); jangkau(joni, "R", dalam.clone().add(v3(0, 0.04, -0.02)), ambil, "cubit"); }
      else { tangan(joni, "R", dalam.clone().add(v3(0, 0.04, -0.02)).lerp(dada, angkat), "cubit"); pegangTepi(joni, "R", jam1, 0.07, kepala(joni).lerp(CAM(), 0.5)); }
      if (u > 1.6) ketuk(joni, "L", jam1, u, 2.4, 2.85, ss((u - 1.6) / 0.5));
      joni.setEkspresiLangsung("curiga"); joni.lihat(jam1.position);
      kamera(0.5, 1.45, 1.3, -0.05, 1.12, 0.15, 32);
    }
    else if (i === 3) {   // jalan berdua mendekati kamera; Darto membusungkan dada sambil bicara
      joni.root.visible = darto.root.visible = true;
      Gerak.jalanBerhenti(joni, u, { tBerhenti: 2.6, gaya: "santai", asal: [-0.3, -1.6], arah: 0 }); Gerak.jalanBerhenti(darto, u, { tBerhenti: 2.4, gaya: "santai", asal: [0.35, -2.0], arah: 0 });
      darto.J.dada.rotation.x -= 0.08; darto.setEkspresiLangsung("senang"); bicara(darto, u, 0.6, 2.4); darto.lihat(u < 1.6 ? kepala(joni) : CAM());
      joni.setEkspresiLangsung("curiga"); joni.lihat(v3(0, 2.6, 2));
      kamera(0.35, 1.45, 3.6, 0.05, 1.3, -0.6, 28);
    }
    else if (i === 4) {   // bunyi aneh: Darto kaget membeku, menoleh ke atas, berkeringat, lalu mengaku takut
      diam(joni, -0.45, 0.35, 0.3); darto.root.visible = true; Gerak.kaget(darto, t, i * D + 0.5, { asal: [0.35, -0.1], arah: -0.15 }); const atas = v3(0.3, 3.4, 1.2);
      if (u > 0.5 && u < 1.9) GL.toleh(darto, u - 0.5, atas); kr.update(t, darto, ss((u - 0.6) / 0.8));
      darto.setEkspresiLangsung(u < 0.5 ? "senang" : u < 1.8 ? "kaget" : EX.takut); bicara(darto, u, 1.9, 3.8, 0.45); darto.lihat(u < 1.8 ? atas : kepala(joni).lerp(CAM(), 0.6));
      if (u > 1.8) { const w = ss((u - 1.8) / 0.4), d = RL(darto, 0, darto.U.pinggul + 0.28, 0.24); tangan(darto, "L", darto.posisi("tanganL").lerp(d.clone().add(v3(0.03, 0, 0)), w), "buka"); tangan(darto, "R", darto.posisi("tanganR").lerp(d.clone().add(v3(-0.03, 0.02, 0)), w), "buka"); }
      joni.setEkspresiLangsung(u > 0.6 ? "kaget" : "curiga"); joni.lihat(u < 1.8 ? atas : kepala(darto));
      kamera(0.55, 1.5, 1.9, 0.2, 1.42, 0, 32);
    }
    else if (i === 5) {   // buku di meja terbuka sendiri; Joni tersentak mundur lalu mencondong membaca
      meja.visible = buku.visible = true; buku.position.set(0, AT, 0.42); buku.rotation.set(0, 0, 0); buku.userData.buka(ss((u - 0.4) / 1.2)); diam(joni, 0, -0.06, 0);
      const sentak = 0.12 * GL.pegas(u - 1.0, 12, 6), baca = 0.18 * ss((u - 2.2) / 0.8); joni.J.perut.rotation.x += baca - sentak;
      if (u > 1.0 && u < 2.4) { const w = ss((u - 1.0) / 0.2) * (1 - ss((u - 2.0) / 0.4)); tangan(joni, "L", joni.posisi("tanganL").lerp(RL(joni, 0.1, 1.15, 0.3), w), "buka"); tangan(joni, "R", joni.posisi("tanganR").lerp(RL(joni, -0.1, 1.15, 0.3), w), "buka"); }
      joni.setEkspresiLangsung(u < 1.0 ? "curiga" : u < 2.2 ? "kaget" : EX.haru); joni.lihat(buku.position);
      kamera(0.35, 1.62, 1.5, 0.0, 1.08, 0.2, 30);
    }
    else if (i === 6) {   // lampu pecah di atas: berdua merunduk melindungi kepala, pecahan berjatuhan
      lensa.visible = true; lensa.position.set(0, 2.05, -0.9); const pecah = u >= 0.4; bohlam.visible = !pecah; kaca.emissiveIntensity = pecah ? 0 : 1; cahayaLensa.position.copy(lensa.position); cahayaLensa.intensity = pecah ? Math.max(0, 6 - (u - 0.4) * 30) : 2;
      pecahan.visible = pecah; if (pecah) { const tau = u - 0.4; keping.forEach(([m, a, vh, vy, r]) => { m.position.set(Math.sin(a) * vh * tau * 0.6, Math.max(0.01, 2.05 + vy * tau - 4.9 * tau * tau), -0.9 + Math.cos(a) * vh * tau * 0.6); m.rotation.set(r * tau, r * tau * 0.7, 0); }); pecahan.position.set(0, 0, 0); }
      [[joni, -0.35, 0.2], [darto, 0.35, 0.3]].forEach(([k, x, a]) => { diam(k, x, 0.3, a); const lin2 = pecah ? ss((u - 0.45) / 0.25) : 0;
        k.root.position.y -= 0.1 * lin2; k.J.perut.rotation.x += 0.35 * lin2; k.J.kepala.rotation.x += 0.2 * lin2;
        if (lin2 > 0) { const h = k.posisi("kepala"); tangan(k, "L", k.posisi("tanganL").lerp(h.clone().add(RL(k, 0.1, 0, 0).sub(RL(k, 0, 0, 0))).add(v3(0, 0.12, 0.05)), lin2), "buka"); tangan(k, "R", k.posisi("tanganR").lerp(h.clone().add(RL(k, -0.1, 0, 0).sub(RL(k, 0, 0, 0))).add(v3(0, 0.12, 0.05)), lin2), "buka"); }
        k.setEkspresiLangsung(pecah ? "kaget" : "curiga"); k.lihat(pecah && u > 1.6 ? CAM() : lensa.position); });
      kamera(1.3, 1.45, 2.7, 0, 1.45, -0.2, 26);
    }
    else if (i === 7) {   // Joni: "To, pinjam senter HP-mu!" — Darto menyeringai, HP diangkat menjauh, lalu diserahkan
      diam(darto, 0.38, 0, -P / 2 + 0.55); diam(joni, -0.35, 0, P / 2 - 0.55); hp.visible = true; const kasih = u > 3.0;
      const jauh = RL(darto, 0.05, darto.U.pinggul + 0.55, 0.12), tengah = v3(0, joni.U.pinggul + 0.32, 0.25), goyang = 0.03 * Math.sin(u * 7);
      if (!kasih) { const tg = u < 2.5 ? RL(darto, -0.12, darto.U.pinggul + 0.3, 0.28).lerp(jauh, ss((u - 1.0) / 0.5)).add(v3(goyang, 0, 0)) : jauh.clone().lerp(tengah, ss((u - 2.5) / 0.4)); tangan(darto, "R", darto.posisi("tanganR").lerp(tg, ss(u / 0.4)), "genggam"); GX.pegang(darto, "R", hp); hadap(hp, u < 2.5 ? kepala(darto) : kepala(joni)); }
      if (u < 1.0) jangkau(joni, "R", RL(joni, -0.05, joni.U.pinggul + 0.3, 0.38), ss((u - 0.1) / 0.3), "buka");   // tangan menadah saat meminta
      else jangkau(joni, "R", kasih ? RL(joni, -0.08, joni.U.pinggul + 0.3, 0.3) : tengah.clone().add(v3(-0.02, 0, 0)), kasih ? 1 : ss((u - 2.6) / 0.4), u > 2.7 ? "genggam" : "buka");
      if (kasih) { GX.pegang(joni, "R", hp); hadap(hp, kepala(joni)); tangan(darto, "R", darto.posisi("tanganR").lerp(RL(darto, -0.2, darto.U.pinggul, 0.05), ss((u - 3.0) / 0.4)), "buka"); }
      joni.setEkspresiLangsung(u < 1.0 ? EX.tekad : u < 2.6 ? "kaget" : EX.tekad); bicara(joni, u, 0.05, 0.95); joni.lihat(u < 1.0 ? kepala(darto) : hp.position);
      darto.setEkspresiLangsung(u < 1.0 ? "curiga" : u < 2.6 ? "licik" : "datar"); bicara(darto, u, 1.0, 2.7); darto.lihat(u < 2.6 ? kepala(joni) : hp.position);
      kamera(0.1, 1.45, 2.05, 0, 1.38, 0, 30);
    }
    else if (i === 8) {   // senter HP ke titik pusat lensa: sorot membesar; Darto melongo
      lensa.visible = true; lensa.position.set(0.8, 1.5, 0); bohlam.visible = false; diam(joni, 0, 0.3, 0.85); hp.visible = true;
      const naik = ss((u - 0.2) / 0.8), nyala = ss((u - 1.3) / 1.2), pusat = lensa.position.clone();
      tangan(joni, "L", RL(joni, 0.12, joni.U.pinggul + 0.3, 0.3).lerp(pusat.clone().add(v3(-0.39, 0, 0.15)), naik * 0.92), "genggam"); GX.pegang(joni, "L", hp); hadap(hp, kepala(joni));
      sorotHP.visible = u > 1.1; sorotHP.position.copy(hp.position); sorotHP.lookAt(pusat); sorotHP.scale.set(0.06, 0.06, hp.position.distanceTo(pusat));
      kaca.emissiveIntensity = 1.6 * nyala; cahayaLensa.position.copy(pusat).add(v3(-0.5, 0, 0.3)); cahayaLensa.intensity = 5 * nyala;
      sorotBesar.visible = nyala > 0.01; sorotBesar.position.copy(pusat); sorotBesar.rotation.set(0, P / 2 + 0.2 + 0.4 * Math.sin(u * 0.6), 0); sorotBesar.scale.set(1.2 + 2 * nyala, 1.2 + 2 * nyala, 14); sorotBesar.material.opacity = 0.28 * nyala;
      joni.setEkspresiLangsung(EX.tekad); joni.lihat(pusat);
      darto.root.visible = true; GX.gestur(darto, t, "melongo", ss((u - 1.6) / 0.5), { asal: [-0.6, -0.35], arah: 0.9 }); darto.setEkspresiLangsung(u > 1.6 ? "kaget" : "curiga"); darto.lihat(pusat.clone().add(v3(1.5, 0.3, 0)));
      kamera(-0.5, 1.45, 2.35, 0.18, 1.38, 0.1, 26);
    }
    else if (i === 9) {   // Nenek muda hamil: tangan kiri di perut, tangan kanan melambai tinggi ke arah mercusuar
      diam(ibu, 0, 0, 0); const w = RL(ibu, -0.28 + 0.12 * Math.sin(u * 6), 1.72 + 0.05 * Math.sin(u * 12), 0.18);
      tangan(ibu, "R", ibu.posisi("tanganR").lerp(w, ss((u - 0.3) / 0.5)), "buka"); tangan(ibu, "L", ibu.posisi("tanganL").lerp(RL(ibu, 0.04, ibu.U.pinggul + 0.12, 0.24), ss(u / 0.4)), "buka");
      ibu.setEkspresiLangsung("senang"); ibu.lihat(v3(-2, 4.5, 6));
      kamera(0.7, 1.45, 2.3, 0, 1.25, 0, 30);
    }
    else if (i === 10) {   // memandangi foto lama, lalu menatap laut dan berbisik "…Nenek?"
      diam(joni, 0, 0, 0); foto.visible = true; tangan(joni, "R", RL(joni, -0.08, joni.U.pinggul + 0.32, 0.3), "cubit", ss(u / 0.3)); pegangTepi(joni, "R", foto, 0.08, kepala(joni).lerp(CAM(), 0.4));
      const tengadah = u > 1.6; joni.setEkspresiLangsung(tengadah ? EX.haru : "curiga"); joni.lihat(tengadah ? v3(-0.5, 1.7, 8) : foto.position); bicara(joni, u, 2.2, 2.9, 0.4);
      kamera(0.3, 1.45, 1.0, -0.02, 1.3, 0, 36);
    }
    else {   // Kakek muncul di samping: ketuk jamnya dua kali, Joni menatap jamnya sendiri, menoleh; Kakek tersenyum lalu memudar
      diam(joni, -0.32, 0, 0.35); diam(kakek, 0.38, 0, -0.35); jam1.visible = true; const a = 1 - ss((u - 2.9) / 0.9); kakek.root.visible = a > 0.02; jam2.visible = a > 0.3; pudar(kakek, a);
      tangan(kakek, "R", RL(kakek, -0.08, kakek.U.pinggul + 0.3, 0.28), "cubit"); pegangTepi(kakek, "R", jam2, 0.07, CAM()); ketuk(kakek, "L", jam2, u, 0.55, 0.95, ss(u / 0.4));
      tangan(joni, "R", joni.posisi("tanganR").lerp(RL(joni, -0.08, joni.U.pinggul + 0.3, 0.3), ss((u - 1.0) / 0.4)), "cubit"); pegangTepi(joni, "R", jam1, 0.07, kepala(joni).lerp(CAM(), 0.4));
      jam1.userData.gambar(u > 1.4 ? Math.floor(u * 2) : -1);   // jam Joni mulai berdetak
      kakek.setEkspresiLangsung("senang"); bicara(kakek, u, 1.7, 3.0, 0.6); kakek.lihat(u < 1.6 ? jam2.position : kepala(joni));
      joni.setEkspresiLangsung(u < 1.0 ? "curiga" : u < 2.0 ? "kaget" : EX.haru); joni.lihat(u < 0.4 ? CAM() : u < 1.0 ? jam2.position : u < 2.0 ? jam1.position : kepala(kakek));
      kamera(0.05, 1.45, 2.25, 0.03, 1.35, 0, 30);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: i >= 8 ? 0.06 : -0.02, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabKunci = { update, render: update, DUR }; update(0.5);
})();
