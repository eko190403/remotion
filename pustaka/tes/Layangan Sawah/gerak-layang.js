/* LAB GERAK "LAYANGAN SAWAH" — 14 kartu, studio netral. Tokoh menghadap +Z bila arah 0 (lokal +x = kiri tokoh).
   node cuplik.js "Layangan Sawah/Lab_Gerak.html" LabLayang <detik...> */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, GL = GerakLucu, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03; camera.far = 400; const PAP = S.P.paparan;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const KARTU = [
    ["G1 Raka memikul lapak (rak di belakang, kain merah di depan), berjalan", 4],
    ["G2 Raka mendongak ke kain merah, lalu mengangkat rak & menggesernya", 5],
    ["G3 Raka menancapkan galah (2× hentak), lalu mendongak ke pucuk", 4],
    ["G4 Mbah bersila meraut bambu — gemetar naik 0,3 → 1", 4],
    ["G5 Malam: Mbah menghitung uang di bawah teplok, gemetar, terkekeh", 4],
    ["G6 Juki: tangan di pinggang → menunjuk Raka, bicara \"Udah kuno, Rak\"", 4],
    ["G7 Juki ngakak terbungkuk → menunjuk jauh: \"Jatuhnya di lapangan!\"", 4],
    ["G8 Juki memegang kaleng benang promosi, benang kendur (putus), melongo", 4],
    ["G9 Anak adu layangan: tarik-ulur, benang putus, kaget, lari", 4],
    ["G10 Anak berlari, berhenti, menunjuk pucuk galah", 4],
    ["G11 Raka menyodorkan layangan bambu, anak menerima 2 tangan", 4],
    ["G12 Anak-anak ngakak & menunjuk (ejekan)", 4],
    ["L1 Layangan terbang → putus → meluncur searah angin → nyangkut di galah", 6],
    ["L2 Kain merah berkibar → berbalik arah pelan", 4]];
  const MULAI = []; let DUR = 0; KARTU.forEach(([, d]) => { MULAI.push(DUR); DUR += d; });
  const add = (o) => (scene.add(o), o);

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const raka = tk("raka"), mbah = tk("mbah_karto"), juki = tk("bang_juki"), anak = tk("anak_topi"), anak2 = tk("anak_biru"), anak3 = tk("anak_hijau"), SEMUA = [raka, mbah, juki, anak, anak2, anak3];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3 }), yakin: Object.assign({}, E0, { senyum: 0.55, kelopak: 0.35, alis: 0.12 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }), menimbang: Object.assign({}, E0, { alis: 0.2, alisT: 0.006, kelopak: 0.4, senyum: 0.05, miring: 0.3 }),
    cemas: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, kelopak: 0.15, senyum: -0.25 }),
    melongo: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.0, senyum: -0.1, buka: 0.45 }),
    ngakak: Object.assign({}, E.senang, { senyum: 1, buka: 0.55, kelopak: 0.8 }), pamer: Object.assign({}, E.licik || E0, { senyum: 0.7, kelopak: 0.3, alis: 0.1 }),
    kaget: Object.assign({}, E.kaget, { buka: 0.3 }), terkekeh: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.2, kelopak: 0.7 }), ngos: Object.assign({}, E0, { buka: 0.35, kelopak: 0.2, alis: -0.1 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const rak = add(PR.rakLayang({ isi: 6 })), meja = add(PR.mejaBambu()), pikul = add(PR.pikulan()), galah = add(PR.galah({ tinggi: 10 }));
  const bendera = add(PR.benderaAngin({ tinggi: 3 })), benderaG = add(PR.benderaAngin({ tinggi: 1.2, panjang: 0.6 }));   // benderaG = gulungan kecil di ujung pikulan
  const pisau = add(PR.pisauRaut()), bilah = add(PR.bilahBambu({ panjang: 0.55 })), kertas = add(PR.kertasMinyak()), teplok = add(PR.lampuTeplok({ kuat: 1.6 }));
  const kaleng = add(PR.kalengBenang({ besar: true })), kalengA = add(PR.kalengBenang({})), benang = add(PR.benang()), benang2 = add(PR.benang({ warna: "#fff6c8" }));
  const layA = add(PR.layangan({ warna: ["#e83a2a", "#ffd21a"], motif: "belah" })), layB = add(PR.layangan({ warna: ["#1f7ad8", "#f4f0e0"], motif: "bintang" }));
  const layJ = add(PR.layangan({ warna: ["#ffd21a", "#e8701e"], plastik: true, ekor: true, teks: "TOKO\nJUKI", tinggi: 2.0, ekorPanjang: 2.2 }));
  const tikar = add(new T3.Mesh(new T3.PlaneGeometry(1.4, 1.0), new T3.MeshStandardMaterial({ color: new T3.Color("#c8a060").convertSRGBToLinear(), roughness: 0.95 }))); tikar.rotation.x = -P / 2; tikar.position.y = 0.004; tikar.receiveShadow = true;
  const uangT = [], uangP = []; for (let i = 0; i < 6; i++) { const a = PR.uang({ nominal: i % 2 ? 50 : 100 }); add(a); uangT.push(a); const b = PR.uang({ nominal: i % 2 ? 100 : 50 }); add(b); uangP.push(b); }
  const BENDA = [rak, meja, pikul, galah, bendera, benderaG, pisau, bilah, kertas, teplok, kaleng, kalengA, benang, benang2, layA, layB, layJ, tikar, ...uangT, ...uangP];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.7 : 0.7, 0.9, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutubBawah(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(o === tikar ? -P / 2 : 0, o === tikar ? 0 : ry || 0, o === tikar ? ry || 0 : 0); o.updateMatrixWorld(true); return o; };
  const pinggang = (k, s, w) => { const sx = s === "L" ? 1 : -1, pY = k.U.pinggul + 0.03; telapak(k, s, RL(k, sx * 0.2, pY - 0.01, -0.01), AK(k, -sx * 0.55, -0.8, 0.05), AK(k, 0, -0.3, -1), "genggam", kutubLuar(k, s), w, 0.065); };
  const gemetar = (t, g) => v3(Math.sin(t * 53) + 0.5 * Math.sin(t * 91), Math.sin(t * 61 + 1) + 0.5 * Math.sin(t * 83), Math.sin(t * 47 + 2)).multiplyScalar(0.0045 * g);
  const tunjukKe = (k, s, ke, w) => { const bahu = k.posisi("bahu" + s), d = ke.clone().sub(bahu).normalize(), uj = bahu.clone().addScaledVector(d, 0.92 * (k.U.lengan[0] + k.U.lengan[1]) + 0.06);
    const n = v3(0, -1, 0).addScaledVector(d, d.y).normalize(); telapak(k, s, uj, d, n, "tunjuk", RL(k, s === "R" ? -0.7 : 0.7, 0.5, -0.2), w, 0.08); };
  let NEMPEL = [];

  function pose(t) {
    let i = 0; while (i < KARTU.length - 1 && t >= MULAI[i + 1]) i++; const u = t - MULAI[i]; NEMPEL = [];
    BENDA.forEach((o) => { o.visible = false; o.scale.set(1, 1, 1); }); rak.userData.setIsi(6); key.intensity = 2.4; S.set({ paparan: PAP });
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.st.simbolMata = null; k.st.simbolMulut = null; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); GL.gepeng(k, 1); });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    if (i === 0) {   // G1 · pikulan di bahu kanan searah badan; rak tergantung di ujung belakang, gulungan kain merah di ujung depan; tangan kanan memegang pikulan
      raka.root.visible = true; Gerak.jalan(raka, u, { asal: [0, -1.4], arah: 0, gaya: "santai" }); raka.root.updateMatrixWorld(true);
      const bahu = raka.posisi("bahuR").add(AK(raka, 0.02, 0, 0)).add(v3(0, 0.085, 0)), maju = AK(raka, 0, 0.12, 1), q = new T3.Quaternion().setFromUnitVectors(v3(1, 0, 0), maju);
      pikul.visible = true; pikul.position.copy(bahu).addScaledVector(maju, 0.05); pikul.quaternion.copy(q); pikul.updateMatrixWorld(true);
      const blk = pikul.localToWorld(v3(-0.82, 0, 0)), dpn = pikul.localToWorld(v3(0.84, 0, 0)), ayun = 0.06 * Math.sin(u * P * 2);
      rak.visible = true; rak.scale.setScalar(0.8); rak.position.copy(blk).add(v3(0, -1.45 * 0.8 - 0.05, 0)); rak.quaternion.copy(raka.root.quaternion); rak.rotateY(P / 2); rak.rotateZ(ayun); rak.updateMatrixWorld(true);
      benderaG.visible = true; benderaG.quaternion.copy(q).multiply(new T3.Quaternion().setFromAxisAngle(v3(0, 0, 1), -P / 2)); benderaG.position.copy(dpn).add(v3(0, -0.06, 0)).addScaledVector(maju, -0.55); benderaG.updateMatrixWorld(true); benderaG.userData.update(t, P / 2, 0.0);
      genggam(raka, "R", pikul.localToWorld(v3(0.3, 0, 0)), maju, AK(raka, 0, -1, 0), kutubBawah(raka, "R"), 1);
      raka.lihat(RL(raka, 0, 1.3, 3)); ekspresi(raka, "yakin");
      const r = raka.root.position; kamera(r.x + 1.7, 1.35, r.z + 3.3, r.x - 0.1, 1.0, r.z - 0.3, 32);
    }
    else if (i === 1) {   // G2 · kain merah di kiri belakang; Raka mendongak menimbang, lalu berbalik ke rak, mengangkat & melangkah 2 langkah ke kanan
      taruh(bendera, 0.9, 0, -0.6); bendera.userData.update(t, -0.3, 0.85);
      const tAngkat = 2.0, jalan = Math.max(0, u - 2.4);
      if (u < tAngkat) { diam(raka, 0, 0.3, 0); raka.lihat(bendera.position.clone().add(v3(0, 3, 0))); raka.J.kepala.rotation.x -= 0.25 * seg(u, 0.2, 0.8); ekspresi(raka, "kalem", "menimbang", (u - 0.5) / 0.6); taruh(rak, -0.55, 0, 0.3, 0); taruh(meja, -0.55, 0, 0.9, 0); }
      else { raka.root.visible = true; if (jalan <= 0) Gerak.diam(raka, t, { asal: [-0.05, 0.3], arah: -P / 2 * seg(u, 2.0, 2.4) }); else Gerak.jalan(raka, Math.min(jalan, 1.9), { asal: [-0.05, 0.3], arah: -P / 2, gaya: "santai" });
        raka.root.updateMatrixWorld(true); rak.visible = true; rak.scale.setScalar(0.85); rak.position.copy(RL(raka, -0.42, 0.06 + 0.1 * seg(u, 2.0, 2.4), -0.05)); rak.quaternion.copy(raka.root.quaternion); rak.rotateY(P / 2); rak.updateMatrixWorld(true);
        genggam(raka, "R", rak.localToWorld(v3(0.55, 1.0, 0)), v3(0, 1, 0), AK(raka, 1, 0, 0), kutubBawah(raka, "R"), seg(u, 2.0, 2.3));
        taruh(meja, -0.55, 0, 0.9, 0); raka.lihat(RL(raka, 0, 1.2, 2)); ekspresi(raka, "fokus"); }
      kamera(-1.4, 1.3, 3.3, -0.5, 1.1, 0.1, 30);
    }
    else if (i === 2) {   // G3 · galah hampir tegak di depan-kanan Raka; dua tangan menggenggam di dada & kepala; 2× hentakan menancap, lalu melepas & mendongak
      diam(raka, 0, 0, 0); const h1 = Math.sin(seg(u, 0.4, 0.9) * P), h2 = Math.sin(seg(u, 1.1, 1.6) * P), naik = 0.18 * (h1 + h2), lepas = seg(u, 2.0, 2.4);
      galah.visible = true; galah.position.copy(RL(raka, -0.3, naik - 0.25 * seg(u, 0.5, 1.7), 0.22)); galah.rotation.set(0, 0, 0); galah.updateMatrixWorld(true);
      const sumbu = v3(0, 1, 0); genggam(raka, "R", galah.localToWorld(v3(0, 1.0 + 0.25 * seg(u, 0.5, 1.7), 0)), sumbu, AK(raka, 0, 0, 1), kutubBawah(raka, "R"), 1 - lepas);
      genggam(raka, "L", galah.localToWorld(v3(0, 1.45 + 0.25 * seg(u, 0.5, 1.7), 0)), sumbu, AK(raka, 0, 0, 1), kutub(raka, "L"), 1 - lepas);
      raka.lihat(u < 2.2 ? galah.localToWorld(v3(0, 0.8, 0)) : galah.localToWorld(v3(0, 10, 0))); if (u > 2.2) raka.J.kepala.rotation.x -= 0.35 * seg(u, 2.2, 2.8);
      ekspresi(raka, u < 2.2 ? "fokus" : "yakin"); if (u > 0.4 && u < 1.7) raka.J.perut.rotation.x += 0.08 * (h1 + h2);
      kamera(1.5, 0.6, 2.7, -0.2, 1.5, 0.1, 24);
    }
    else if (i === 3) {   // G4 · bersila di tikar; tangan kiri memegang bilah (pangkal di pangkuan), tangan kanan meraut dari tengah ke atas; gemetar 0,3→1
      taruh(tikar, 0, 0, 0.15); taruh(kertas, -0.45, 0.006, 0.45, 0.3); mbah.root.visible = true; Gerak.bersila(mbah, t, { asal: [0, 0], arah: 0 }); mbah.root.updateMatrixWorld(true);
      const g = lerp(0.3, 1, seg(u, 0.3, 3.4)), gm = gemetar(t, g), A = RL(mbah, -0.02, 0.24, 0.36), B = RL(mbah, 0.13, 0.56, 0.44), sb = B.clone().sub(A).normalize();
      bilah.visible = true; bilah.position.copy(A).lerp(B, 0.5).add(gm); bilah.quaternion.setFromUnitVectors(v3(0, 1, 0), sb); bilah.updateMatrixWorld(true);
      genggam(mbah, "L", bilah.localToWorld(v3(0, 0.2, 0)), sb, AK(mbah, -1, 0, 0.3), kutubBawah(mbah, "L"), 1);
      const fase = (u * 0.9) % 1, raut = ss(fase / 0.7) * (fase < 0.7 ? 1 : 1 - ss((fase - 0.7) / 0.3)), tg = bilah.localToWorld(v3(-0.045, lerp(-0.08, 0.12, raut), 0.02)).add(gm.clone().multiplyScalar(1.3));
      genggam(mbah, "R", tg, sb.clone().negate().add(AK(mbah, 0, 0, 0.6)).normalize(), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"), 1);
      pisau.visible = true; NEMPEL.push([mbah, "R", pisau, { geser: [0, -0.07, 0.03], putar: [P / 2, 0, 0] }]);
      mbah.lihat(bilah.localToWorld(v3(0, 0.05, 0))); ekspresi(mbah, g > 0.75 ? "cemas" : "fokus");
      kamera(0.55, 0.85, 2.3, 0.0, 0.48, 0.15, 30);
    }
    else if (i === 4) {   // G5 · malam: teplok di tikar, Mbah bersila, tangan kiri memegang segepok uang, tangan kanan memindah lembar ke tumpukan, terkekeh
      key.intensity = 0.25; S.set({ paparan: PAP == null ? 0.6 : PAP * 0.6 }); taruh(tikar, 0, 0, 0.15); taruh(teplok, 0.35, 0, 0.5); teplok.userData.update(t);
      mbah.root.visible = true; Gerak.bersila(mbah, t, { asal: [0, 0], arah: 0 }); mbah.root.updateMatrixWorld(true);
      const gm = gemetar(t, 0.9), gp = RL(mbah, 0.12, 0.62, 0.34).add(gm), n = Math.floor(u / 1.1), f = (u % 1.1) / 1.1, tum = RL(mbah, -0.12, 0.02, 0.5);
      uangT.forEach((m, j) => { m.visible = j < 6 - n; m.position.copy(gp).add(v3(0, j * 0.004, 0)); m.rotation.set(-0.5, 0.3, 0); m.updateMatrixWorld(true); });
      genggam(mbah, "L", gp.clone().add(v3(0.0, -0.01, 0.0)), AK(mbah, -1, 0, 0), AK(mbah, 0, 1, 0), kutubBawah(mbah, "L"), 1);
      const ambil = gp.clone().add(v3(-0.05, 0.03, 0)), jalan = f < 0.35 ? ambil : f < 0.75 ? ambil.clone().lerp(tum.clone().add(v3(0, 0.1, 0)), seg(f, 0.35, 0.75)) : tum.clone().add(v3(0, 0.1, 0)).lerp(ambil, seg(f, 0.75, 1));
      telapak(mbah, "R", jalan.clone().add(gm), AK(mbah, -0.3, -0.2, 1), AK(mbah, 0, -1, 0), "cubit", kutubBawah(mbah, "R"), 1, 0.06);
      uangP.forEach((m, j) => { m.visible = j < n + (f > 0.75 ? 1 : 0); m.position.copy(tum).add(v3((j % 2) * 0.01, j * 0.003, 0)); m.rotation.set(0, 0.2 * j, 0); m.updateMatrixWorld(true); });
      if (f > 0.35 && f < 0.75) { const m = uangP[Math.min(5, n)]; m.visible = true; m.position.copy(jalan).add(v3(0, -0.02, 0)); m.rotation.set(-0.3, 0, 0); m.updateMatrixWorld(true); }
      mbah.lihat(u < 2.6 ? gp : v3(0, 1.0, 2.5)); ekspresi(mbah, u < 2.6 ? "senyum" : "terkekeh"); if (u > 2.8) mbah.st.simbolMata = "lengkung";
      kamera(0.55, 0.85, 2.2, 0.0, 0.45, 0.2, 30);
    }
    else if (i === 5) {   // G6 · Juki: dua tangan di pinggang (dada membusung), lalu tangan kanan menunjuk ke kiri-depan (Raka) sambil bicara
      const tunjuk = u > 1.6; juki.root.visible = true;
      if (!tunjuk) { Gerak.diam(juki, t, { asal: [0, 0], arah: 0 }); juki.root.updateMatrixWorld(true); pinggang(juki, "L", seg(u, 0.2, 0.6)); pinggang(juki, "R", seg(u, 0.2, 0.6)); juki.J.dada.rotation.x -= 0.08 * seg(u, 0.2, 0.6); juki.lihat(v3(-1.2, 1.2, 2)); }
      else { GL.tunjuk(juki, t, u - 1.6, { asal: [0, 0], arah: 0, ke: v3(-1.4, 1.1, 2.0), s: "R" }); juki.tangan("R", "santai", "tunjuk", 1); juki.root.updateMatrixWorld(true); pinggang(juki, "L", 1); juki.lihat(v3(-1.4, 1.2, 2.0)); }
      bicara(juki, u, 1.8, 3.8); ekspresi(juki, "pamer");
      kamera(0.35, 1.2, 2.5, 0, 1.25, 0, 32);
    }
    else if (i === 6) {   // G7 · ngakak terbungkuk 0–2,2 → menegak, menunjuk jauh ke kanan-belakang (lapangan), bicara
      juki.root.visible = true;
      if (u < 2.2) { GL.terbungkuk(juki, t, u, { asal: [0, 0], arah: 0 }); juki.st.simbolMata = u > 0.4 ? "tawa" : null; ekspresi(juki, "ngakak"); }
      else { Gerak.diam(juki, t, { asal: [0, 0], arah: -0.25 }); juki.root.updateMatrixWorld(true); tunjukKe(juki, "R", v3(-6, 2.6, -3), seg(u, 2.2, 2.5)); pinggang(juki, "L", seg(u, 2.3, 2.7)); juki.lihat(v3(0.3, 1.4, 2.5)); bicara(juki, u, 2.4, 3.9); ekspresi(juki, "pamer"); }
      kamera(0.35, 1.2, 2.6, 0, 1.15, 0, 32);
    }
    else if (i === 7) {   // G8 · Juki memegang kaleng besar 2 tangan di depan perut, benang tegang ke langit → putus (1,3) → benang jatuh melendut, Juki mendongak lalu melongo
      diam(juki, 0, 0, 0); const kp = RL(juki, 0, 0.95, 0.3); kaleng.visible = true; kaleng.position.copy(kp); kaleng.rotation.set(0, 0, P / 2); kaleng.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(juki, s, kaleng.localToWorld(v3(sx * -0.075, 0, 0)), v3(1, 0, 0).applyQuaternion(kaleng.quaternion).multiplyScalar(-sx), AK(juki, -sx, 0, 0), kutubBawah(juki, s), 1);
      const putus = seg(u, 1.3, 2.4); benang.visible = true; benang.userData.set(kaleng.localToWorld(v3(0.09, 0, 0)), v3(-3, 14, -12), 0.04 + 0.3 * putus, { putus });
      juki.lihat(u < 2.0 ? v3(-1.5, 6, -5) : v3(0, 1.5, 2.5)); juki.J.kepala.rotation.x -= 0.3 * (1 - seg(u, 2.2, 2.6)); ekspresi(juki, u < 1.3 ? "pamer" : "kalem", "melongo", (u - 1.4) / 0.5); if (u > 2.8) juki.st.simbolMata = "pusing";
      kamera(0.5, 1.15, 2.4, 0, 1.2, 0, 32);
    }
    else if (i === 8) {   // G9 · anak memegang benang di dua tangan, tarik-ulur; putus di 1,9 → terhuyung kaget → berbalik & lari ke kanan
      const tP = 1.9, lari = Math.max(0, u - 2.7); anak.root.visible = true;
      if (u < 2.7) { Gerak.diam(anak, t, { asal: [0, -0.15 * seg(u, tP, tP + 0.4)], arah: 0 }); anak.root.updateMatrixWorld(true); }
      else Gerak.jalan(anak, lari, { asal: [0, -0.15], arah: -P / 2 * seg(u, 2.7, 2.9) - 0.001, gaya: "lari" });
      anak.root.updateMatrixWorld(true); const tarik = u < tP ? 0.5 + 0.5 * Math.sin(u * 7) : 0, kite = v3(1.5, 9, -14);
      if (u < 2.7) { const hR = RL(anak, -0.08, 0.72 + 0.12 * tarik, 0.2 - 0.12 * tarik), hL = RL(anak, 0.06, 0.85, 0.32), arahB = kite.clone().sub(hL).normalize();
        genggam(anak, "L", hL, arahB, AK(anak, 0, -1, 0.3), kutubBawah(anak, "L"), 1); genggam(anak, "R", hR, arahB, AK(anak, 0, -1, 0.3), kutubBawah(anak, "R"), 1);
        benang.visible = true; benang.userData.set(hL, kite, 0.03 + 0.2 * seg(u, tP, tP + 0.6), { putus: seg(u, tP, tP + 0.8) }); benang2.visible = true; benang2.userData.set(hR, hL, 0.05); }
      if (u > tP && u < 2.7) { anak.J.perut.rotation.x += 0.15 * Math.sin(seg(u, tP, tP + 0.4) * P); }
      anak.lihat(u < 2.6 ? kite : RL(anak, 0, 0.8, 3)); ekspresi(anak, u < tP ? "fokus" : "kaget");
      kamera(0.9, 0.9, 2.4, 0.2, 0.75, 0, 32);
    }
    else if (i === 9) {   // G10 · lari dari kiri, berhenti, terengah, menunjuk pucuk galah (tinggi di kanan-belakang)
      anak.root.visible = true; Gerak.jalanBerhenti(anak, u, { tBerhenti: 1.0, gaya: "lari", asal: [-2.4, 0], arah: P / 2 }); anak.root.updateMatrixWorld(true);
      const ujung = v3(1.8, 4.5, 0.5);
      if (u > 1.6) { const p = anak.root.position.clone(); Gerak.diam(anak, t, { asal: [p.x, p.z], arah: P / 2 - 1.0 * seg(u, 1.3, 1.6) }); anak.root.updateMatrixWorld(true); tunjukKe(anak, "L", ujung, seg(u, 1.6, 1.9)); anak.J.kepala.rotation.x -= 0.15 * seg(u, 1.6, 2.0); }
      anak.lihat(u < 1.4 ? RL(anak, 0, 0.8, 3) : ujung); ekspresi(anak, u < 1.6 ? "ngos" : "kaget"); if (u > 1.2) anak.J.dada.rotation.x += 0.05 * Math.sin(u * 14);
      const r = anak.root.position; kamera(r.x + 0.5, 0.8, r.z + 2.4, r.x, 0.8, r.z, 30);
    }
    else if (i === 10) {   // G11 · Raka (kanan) menyodorkan layangan dengan tangan kanan (pegang tulang), bicara; anak (kiri) menerima dengan dua tangan di ujung palang
      diam(raka, -0.4, 0, 0.55); diam(anak, 0.45, 0.35, -2.2); const sodor = seg(u, 0.4, 1.2), terima = seg(u, 1.6, 2.0), bawa = seg(u, 2.6, 3.3);
      const p0 = RL(raka, -0.2, 0.95, 0.3), p1 = RL(raka, -0.05, 1.05, 0.62), p2 = RL(anak, 0, 0.75, 0.32).add(v3(0, 0.15, 0)), pp = bawa > 0 ? p1.clone().lerp(p2, bawa) : p0.clone().lerp(p1, sodor);
      layA.visible = true; layA.position.copy(pp); layA.quaternion.copy(anak.root.quaternion); layA.rotateY(P); layA.rotateX(-0.2); layA.updateMatrixWorld(true);
      genggam(raka, "R", layA.localToWorld(v3(0, -0.22, -0.012)), v3(0, 1, 0).applyQuaternion(layA.quaternion), AK(raka, 0, 0, 1), kutubBawah(raka, "R"), 1 - seg(u, 2.4, 2.7));
      for (const [s, sx] of [["L", -1], ["R", 1]]) telapak(anak, s, layA.localToWorld(v3(sx * 0.27, 0, 0)), v3(0, 1, 0), layA.localToWorld(v3(0, 0, 1)).sub(layA.position).normalize().negate(), "genggam", kutubBawah(anak, s), terima, 0.05);
      raka.lihat(RL(anak, 0, 0.75, 0)); anak.lihat(u < 2.8 ? layA.position : RL(raka, 0, 1.3, 0)); bicara(raka, u, 0.5, 2.6); ekspresi(raka, "yakin"); ekspresi(anak, u < 2.6 ? "kalem" : "senang");
      kamera(0.1, 1.0, 2.9, 0.0, 0.95, 0.2, 30);
    }
    else if (i === 11) {   // G12 · tiga anak: kiri ngakak terbungkuk, tengah menunjuk ke kamera-kanan sambil bicara, kanan tepuk paha
      for (const [k, x] of [[anak, -0.55], [anak2, 0], [anak3, 0.55]]) k.root.visible = true;
      GL.terbungkuk(anak, t, (u + 0.3) % 2.6, { asal: [0.55, 0], arah: -0.2 }); anak.st.simbolMata = "tawa"; ekspresi(anak, "ngakak");
      GL.tunjuk(anak2, t, u, { asal: [0, 0.1], arah: 0, ke: v3(-1.5, 0.8, 2.5), s: "R" }); anak2.tangan("R", "santai", "tunjuk", 1); bicara(anak2, u, 0.4, 2.2); anak2.lihat(v3(-1.5, 0.8, 2.5)); ekspresi(anak2, "ngakak");
      GL.terbungkuk(anak3, t, (u + 1.1) % 2.6, { asal: [-0.55, 0], arah: 0.25 }); anak3.st.simbolMata = "tawa"; ekspresi(anak3, "ngakak");
      kamera(0, 0.75, 2.9, 0, 0.6, 0, 32);
    }
    else if (i === 12) {   // L1 · angin bertiup ke +X. Layangan terikat di atas kiri, putus di 1,0, meluncur turun berayun ke kanan, nyangkut di ranting galah (x 14) di ±4,4
      taruh(galah, 7, 0, 0); const an = v3(1, 0, 0), tP = 1.0, sang = galah.localToWorld(galah.userData.titikSangkut(2)), awal = v3(-7, 15, 0);
      layB.visible = true; layB.scale.setScalar(1.6);
      if (u < tP) PR.posisiLayang(layB, t, { pos: awal, angin: an, goyang: 1, seed: 1 });
      else { const f = seg(u, tP, 4.4), p = awal.clone().lerp(sang, f); p.y += Math.sin(f * P) * 2.5 - f * f * 0.5; p.z += Math.sin(f * 9) * 1.2 * (1 - f);
        PR.posisiLayang(layB, t, { pos: p, angin: an, goyang: 1 - 0.7 * f, condong: lerp(0.6, 1.1, f), miring: 0.5 * Math.sin(u * 3.1) * (1 - f), seed: 1 });
        if (u > 4.4) { layB.position.copy(sang); layB.rotation.set(0.3, 0.6, 0.15 + 0.04 * Math.sin(u * 3)); layB.updateMatrixWorld(true); } }
      benang.visible = true; benang.userData.set(v3(-16, 0.8, 4), layB.localToWorld(layB.userData.kama.clone()), 0.05 + 0.4 * seg(u, tP, tP + 0.8), { putus: seg(u, tP, tP + 1.2) });
      kamera(0, 7, 30, 0, 8, 0, 22);
    }
    else {   // L2 · kain merah berkibar ke +X, lalu berbalik pelan ke −X (angin berganti), sempat lunglai di tengah
      taruh(bendera, 0, 0, 0); const b = seg(u, 1.6, 3.2), arah = lerp(0, P, b), kuat = 0.85 - 0.6 * Math.sin(b * P);
      bendera.userData.update(t, arah, kuat);
      kamera(0.3, 2.4, 3.2, 0.1, 2.75, 0, 35);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    NEMPEL.forEach(([k, s, o, op]) => GX.pegang(k, s, o, op));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.6, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld(); isi.intensity = i === 4 ? 0.12 : 0.95;
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.04, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + KARTU[i][0];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabLayang = { update, render: update, DUR, MULAI, KARTU }; update(0.5);
})();
