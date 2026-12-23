/* LAB GERAK "TEMEN AMBIS VS TEMEN NAKAL" — 12 kartu, studio netral. node cuplik.js "Temen Ambis vs Temen Nakal/Lab_Gerak.html" LabTemen <detik...> */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GM = GerakMotor, PR = Properti, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03; camera.far = 400;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 }); key.shadow.camera.updateProjectionMatrix();
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.8); scene.add(isi, isi.target);
  const KARTU = [
    ["G0 Pemeran: Bayu · Dimas · Joni · Dosen", 4], ["G1 Bayu dorong motor mogok (lesu, menggigil)", 4], ["G2 Joni datang naik motor, berhenti, kaki sandal turun, \"Lah, Bay?\"", 4.5],
    ["G3 Motor Joni brebet lalu mati → \"…Yaudah, dorong dua-duanya\"", 3.5], ["G4 Dorong berdua, Joni nyanyi dangdut fals", 4.5], ["G5 Lari dorong motor dikejar anjing", 4],
    ["G6 Joni tidur di kelas, kapur kena kepala (tok!)", 4], ["G7 Dimas nulis pakai stabilo 5 warna", 3], ["G8 Emperan: Joni melek 06.30, lirik Bayu, pura-pura tidur lagi", 7.5],
    ["G9 Dosen bagi kertas: Dimas dapat A, lega", 3.5], ["G10 Joni nyeruput es teh, lalu angkat gorengan", 4.5], ["G11 Bayu muka datar (bruh)", 2]];
  const MULAI = []; let DUR = 0; KARTU.forEach(([, d]) => { MULAI.push(DUR); DUR += d; });
  const add = (o) => (scene.add(o), o);
  const bayu = Rig3D.buat("bayu"), dimas = Rig3D.buat("dimas"), joni = Rig3D.buat("joni_jaket"), dosen = Rig3D.buat("dosen"), SEMUA = [bayu, dimas, joni, dosen]; SEMUA.forEach((k) => scene.add(k.root));
  const motorB = add(PR.motorMatic({ warna: "#2a6ab8", plat: "B 4 YU" })), motorJ = add(PR.motorMatic({ warna: "#d8281e", plat: "B 1 NI" })), anjing = Hewan.anjing({}); scene.add(anjing.root);
  const meja = add(PR.meja({ lebar: 0.62, dalam: 0.45, tinggi: 0.72, warna: "#c89a62" })), meja2 = add(PR.meja({ lebar: 0.62, dalam: 0.45, tinggi: 0.72, warna: "#c89a62" })), kursi = add(PR.kursi({})), kursi2 = add(PR.kursi({}));
  const buku = add(PR.bukuCatatan()), STB = ["#f2e21a", "#ff6aa8", "#5ad84a", "#ff9a2a", "#4ab8f2"].map((w) => add(PR.stabilo(w))), kapur = add(PR.kapur());
  const kertasA = add(PR.kertasKuis({ nama: "DIMAS", nilai: "A", warnaNilai: "#1a8a3a" })), kertasE = add(PR.kertasKuis({ nama: "JONI", nilai: "E" })), tumpuk = add(new T3.Group());
  for (let i = 0; i < 6; i++) { const k = PR.kertasKuis({ nama: "", nilai: "" }); k.position.y = i * 0.003; k.rotation.y = (i % 3 - 1) * 0.03; tumpuk.add(k); }
  const pintu = add(PR.rollingDoor({ lebar: 3.2, tinggi: 2.5 })), jam = add(PR.jamDinding({ jam: 6, menit: 30 })), bangku = add(new T3.Group());
  { const kayu = new T3.MeshStandardMaterial({ color: new T3.Color("#7a5232").convertSRGBToLinear(), roughness: 0.8 }); const p = new T3.Mesh(new T3.BoxGeometry(1.8, 0.05, 0.34), kayu); p.position.y = 0.42; p.castShadow = p.receiveShadow = true; bangku.add(p);
    for (const x of [-0.8, 0.8]) for (const z of [-0.13, 0.13]) { const k = new T3.Mesh(new T3.BoxGeometry(0.05, 0.42, 0.05), kayu); k.position.set(x, 0.21, z); k.castShadow = true; bangku.add(k); } }
  const gelas = add(PR.gelasEs("sedang", { sedotan: "#e83a6a" })), gorengan = add(PR.gorengan({ jenis: "bakwan" })), mejaK = add(PR.meja({ lebar: 1.0, dalam: 0.6, tinggi: 0.74, warna: "#2a8a8a" }));
  const NOT = [0, 1, 2].map((i) => add(PR.notMusik(["#1a1a1a", "#c8201a", "#1a4ab8"][i]))), ASAP = [0, 1, 2, 3].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(0.06, 12, 8), new T3.MeshStandardMaterial({ color: 0x8a8a8a, transparent: true, opacity: 0.6, roughness: 1, depthWrite: false })); return add(m); });
  const BENDA = [motorB, motorJ, anjing.root, meja, meja2, kursi, kursi2, buku, ...STB, kapur, kertasA, kertasE, tumpuk, pintu, jam, bangku, gelas, gorengan, mejaK, ...NOT, ...ASAP];

  const EX = { kalem: {}, santai: { senyum: 0.6, kelopak: 0.35 }, lelah: { alis: -0.32, alisT: 0.006, kelopak: 0.55, senyum: -0.45, lebar: 0.4, pupil: 0.95 }, kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.55, lebar: 0.5, buka: 0.9, senyum: -0.1 },
    panik: { alis: -0.42, alisT: 0.03, kelopak: 0, pupil: 0.55, lebar: 0.75, buka: 0.75, senyum: -0.6, gigi: 1 }, heran: { alis: 0.1, miring: 0.8, kelopak: 0.2, senyum: 0.25, lebar: 0.5 }, cengir: { alis: -0.15, kelopak: 0.3, senyum: 1, lebar: 1.0, buka: 0.35, gigi: 1, pipi: 0.8 },
    nyanyi: { alis: -0.35, alisT: 0.02, kelopak: 1, senyum: 0.3, lebar: 0.7, buka: 0.75, pipi: 0.4 }, datar: { alis: 0.05, kelopak: 0.55, senyum: -0.15, lebar: 0.36, pupil: 0.85 }, tidur: { alis: 0, kelopak: 1, senyum: -0.1, lebar: 0.4, buka: 0.65, pipi: 0 },
    linglung: { alis: -0.1, miring: 0.5, kelopak: 0.45, senyum: -0.2, lebar: 0.45, buka: 0.25, pupil: 0.8 }, fokus: { alis: 0.25, alisT: -0.006, kelopak: 0.35, senyum: -0.05, lebar: 0.3, pupil: 0.9 }, lega: { alis: -0.3, alisT: 0.01, kelopak: 0.6, senyum: 0.7, lebar: 0.6, buka: 0.15, pipi: 0.4 },
    tipis: { alis: -0.2, alisT: 0.006, kelopak: 0.4, senyum: 0.45, lebar: 0.45, pupil: 0.95 }, sedotan: { kelopak: 0.75, senyum: -0.1, lebar: 0.18, buka: 0.05, pipi: 0 }, menggigil: { alis: -0.4, alisT: 0.01, kelopak: 0.85, senyum: -0.5, lebar: 0.6, gigi: 1, buka: 0.08 } };
  for (const n in EX) EX[n] = Object.assign({}, Rig3D.EKSPRESI.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a], B = EX[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };
  const bicara = (k, u, a, b) => { if (u >= a && u < b) k.st.bicara = 1.5; };
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const tel = (k, s, ujung, jari, normal, bentuk, pole, w, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.075 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); };
  const mulutK = (k) => { k.J.tengkorak.updateWorldMatrix(true, false); return k.J.tengkorak.localToWorld(v3(0, -0.13, k.U.kepalaR + 0.02)); };
  let cam, NEMPEL = []; const kamera = (...a) => (cam = a), getar = (t, g) => v3(Math.sin(t * 57), Math.sin(t * 71 + 1), 0).multiplyScalar(g);
  const arahMotor = (m, x, z, ry) => { m.visible = true; m.position.set(x, 0, z); m.rotation.set(0, ry == null ? -P / 2 : ry, 0); m.updateMatrixWorld(true); };   // default menghadap +Z
  const duduk = (k, kx, kz, arah, o) => Gerak.duduk(k, 0, Object.assign({ kursi: [kx, kz], arah: arah || 0, tDuduk: -10 }, o || {}));

  function pose(t) {
    let i = 0; while (i < KARTU.length - 1 && t >= MULAI[i + 1]) i++; const u = t - MULAI[i]; NEMPEL = [];
    BENDA.forEach((o) => (o.visible = false)); kertasA.userData.cap(0); kertasE.userData.cap(0); motorB.userData.putarRoda(0); motorJ.userData.putarRoda(0);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.quaternion.identity(); k.root.scale.setScalar(k.D.skala || 1); k.lihat(null); k.tangan("L", "santai"); k.tangan("R", "santai"); Object.assign(k.st, { bicara: 0, mulutTambah: 0, kedipManual: null, simbolMata: null, simbolMulut: null, tembus: false, mulutMaks: 1.8 }); });

    if (i === 0) {   // jajaran pemeran
      [[bayu, -1.2], [dimas, -0.4], [joni, 0.4], [dosen, 1.2]].forEach(([k, x], j) => { k.root.visible = true; Gerak.diam(k, t + j, { asal: [x, 0], arah: 0 }); k.lihat(v3(0, 1.4, 5)); });
      muka(bayu, "lelah"); muka(dimas, "fokus"); muka(joni, "cengir"); muka(dosen, "datar");
      const a = 0.35 * Math.sin(u * 0.8); kamera(4.8 * Math.sin(a), 1.25, 4.8 * Math.cos(a), 0, 0.92, 0, 35);
    }
    else if (i === 1) {   // Bayu dorong lesu ke arah kamera, menggigil
      bayu.root.visible = true; const r = GM.dorong(bayu, motorB, u, { asal: [0.25, -1.6], arah: 0, gaya: "lesu", goyang: 0.4 }); motorB.visible = true;
      const gg = Math.sin(t * 38) * 0.012; bayu.J.kepala.rotation.z += gg; bayu.J.dada.rotation.z += gg * 0.5; muka(bayu, "menggigil"); bayu.lihat(v3(0, 1.1, 6));
      const z = bayu.root.position.z; kamera(1.35, 1.35, z + 2.5, -0.05, 1.0, z + 0.2, 40);
    }
    else if (i === 2 || i === 3) {   // Joni di motor
      joni.root.visible = true; const m = motorJ;
      if (i === 2) {
        const tS = 1.6, z = u < tS ? -1.6 * (1 - u / tS) ** 2 : 0, d = u < tS ? 1.6 - 1.6 * (1 - u / tS) ** 2 : 1.6; arahMotor(m, 0, z); m.rotateX(u < tS ? 0 : -0.02 * Math.exp(-(u - tS) * 6) * Math.sin((u - tS) * 25)); m.updateMatrixWorld(true); m.userData.putarRoda(d * 3);
        GM.duduk(joni, m, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.1, toleh: u > 2.4 ? 0.55 * seg(u, 2.4, 2.8) : 0 });
        const kd = seg(u, 1.65, 2.05); if (kd > 0) { const mk = joni.U.mata_kaki, g0 = m.localToWorld(v3(-0.05, mk + 0.01, -0.5)), a0 = joni.posisi("kakiL"); joni.ik("kakiL", a0.lerp(g0, kd), m.localToWorld(v3(0.8, 0.8, -0.6))); joni.ratakan("kakiL", 0, 0.1, 0); }
        muka(joni, u < 2.4 ? "santai" : "heran"); bicara(joni, u, 2.7, 4.3); joni.lihat(u > 2.4 ? v3(2.5, 1.2, 1) : v3(0, 1.2, 6));
        if (u < 1.7) kamera(0.9, 1.0, 3.2, 0, 0.9, z, 35); else if (u < 2.4) kamera(-0.75, 0.25, 0.75, -0.08, 0.12, -0.45, 30); else kamera(1.3, 1.4, 2.3, 0.0, 1.25, 0, 45);
      } else {
        const tB = [0.5, 0.95, 1.35], s = tB.reduce((a, b) => a + Math.max(0, Math.exp(-(u - b) * 9) * (u > b ? 1 : 0)), 0), stop = seg(u, 1.4, 1.9), z = lerp(0, 0.7, ss(u / 1.9)) * 1;
        arahMotor(m, 0, z); m.position.z += 0.03 * s; m.rotateX(0.03 * s); m.updateMatrixWorld(true); m.userData.putarRoda(z * 4);
        const lht = seg(u, 1.6, 2.0) * (1 - seg(u, 2.3, 2.6)); GM.duduk(joni, m, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.1 + 0.25 * lht + 0.08 * s, angguk: 0.35 * lht });
        tB.forEach((b, j) => { const a = ASAP[j], w = u - b; if (w > 0 && w < 0.9) { a.visible = true; a.position.copy(m.localToWorld(v3(-0.85 - w * 0.4, 0.3 + w * 0.3, 0.2))); a.scale.setScalar(0.6 + w * 2.5); a.material.opacity = 0.55 * (1 - w / 0.9); } });
        muka(joni, u < 1.6 ? "santai" : u < 2.3 ? "linglung" : "datar"); bicara(joni, u, 2.5, 3.5); joni.lihat(u < 1.6 ? v3(0, 1.2, 6) : u < 2.3 ? m.localToWorld(v3(0.2, 0.9, 0)) : v3(1.2, 1.3, 4));
        const g = getar(t, 0.01 * s); kamera(1.25 + g.x, 1.3 + g.y, z + 2.4, 0, 1.05, z, 42);
      }
    }
    else if (i === 4 || i === 5) {   // dorong berdua (G4) / lari dikejar anjing (G5)
      bayu.root.visible = joni.root.visible = true; const lari = i === 5, g = lari ? "lari" : "santai", v = lari ? 1.9 : 0.62;
      GM.dorong(joni, motorJ, u, { asal: [0.85, -1.4], arah: 0, gaya: g, v, goyang: lari ? 1 : 0.2 }); GM.dorong(bayu, motorB, u, { asal: [-0.45, -1.48], arah: 0, gaya: g, v, goyang: lari ? 1 : 0.2 }); motorJ.visible = motorB.visible = true;
      const z = joni.root.position.z;
      if (!lari) {
        const ay = Math.sin(u * 4.2); joni.J.kepala.rotation.z += 0.18 * ay; joni.J.kepala.rotation.x -= 0.12; joni.J.dada.rotation.z += 0.05 * ay; muka(joni, "nyanyi"); joni.st.bicara = 1.8; joni.st.mulutMaks = 2.2;
        muka(bayu, "datar"); bayu.lihat(joni.posisi("kepala")); bayu.J.kepala.rotation.y += 0.3 * seg(u, 1.0, 1.5);
        NOT.forEach((n, j) => { const w = ((u + j * 0.6) % 1.8) / 1.8; n.visible = true; n.position.copy(joni.posisi("kepala")).add(v3(0.15 + 0.12 * Math.sin(w * 6 + j), 0.25 + w * 0.6, 0.05)); n.userData.set(Math.sin(w * P)); NEMPEL.push(() => n.userData.hadap(camera)); });
        kamera(0.3, 1.35, z + 3.4 - 0.15 * u, 0.2, 1.1, z, 38);
      } else {
        muka(joni, "panik"); muka(bayu, "panik"); bayu.lihat(v3(-1, 1.2, -6)); joni.J.kepala.rotation.y += 0.5 * seg(u, 1.4, 1.7) * (1 - seg(u, 2.4, 2.7)); joni.lihat(u > 1.5 && u < 2.5 ? v3(1, 0.6, z - 4) : v3(0, 1.2, z + 6));
        anjing.root.visible = true; anjing.update(t, { mode: "kejar", tAwal: MULAI[i], kecepatan: 2.05 }); const gs = anjing.root.userData.geser; anjing.root.position.set(0.2 + gs.x, 0, -3.3 + gs.z); anjing.root.rotation.y = 0;
        kamera(0.25, 1.15, z + 3.6, 0.15, 0.9, z - 0.6, 30);
      }
    }
    else if (i === 6) {   // tidur di kelas, kapur kena kepala
      taruh(meja, 0, 0, 0.05); taruh(kursi, 0, 0, -0.42); joni.root.visible = true; duduk(joni, 0, -0.42, 0, { dudukY: 0.45 });
      const tH = 1.6, bgn = seg(u, tH + 0.05, tH + 0.35), tidur = 1 - bgn, J = joni.J, nap = Math.sin(t * 2.2) * 0.02;
      J.perut.rotation.x += 0.55 * tidur + nap; J.dada.rotation.x += 0.25 * tidur; J.kepala.rotation.x += 0.45 * tidur; J.kepala.rotation.z += 0.35 * tidur; J.kepala.rotation.y += 0.5 * tidur;
      const hentak = u > tH ? Math.exp(-(u - tH) * 7) * Math.sin((u - tH) * 30) : 0; J.kepala.rotation.x -= 0.15 * hentak; J.kepala.rotation.y += bgn * (u > 2.4 ? 0.5 * Math.sin((u - 2.4) * 3) : 0); joni.root.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const a = meja.localToWorld(v3(sx * 0.12, 0.765, -0.06)), b = RL(joni, sx * 0.22, 0.95, 0.25); tel(joni, s, a.lerp(b, bgn), AK(joni, -sx, 0, 0.3).lerp(AK(joni, 0, 0, 1), bgn), AK(joni, 0, 1, 0).lerp(AK(joni, sx * 0.3, -1, 0), bgn), "santai", RL(joni, sx * 0.7, 0.6, 0.0), 1, 0.06); }
      muka(joni, u < tH ? "tidur" : u < tH + 0.5 ? "kaget" : "linglung"); joni.lihat(u > tH + 0.5 ? v3(1.5 * Math.sin((u - 2.4) * 3), 1.2, 3) : null);
      const fl = cl(u / tH, 0, 1), h = J.tengkorak.localToWorld(v3(0, joni.U.kepalaR * 0.9, 0)); kapur.visible = u < tH + 0.6; if (u <= tH) { const p0 = v3(1.2, 2.1, 3.5); kapur.position.copy(p0.lerp(h, fl)); kapur.position.y += Math.sin(fl * P) * 0.35; kapur.rotation.set(u * 9, u * 7, 0); } else { const w = u - tH; kapur.position.copy(h).add(v3(0.4 * w, 0.9 * w - 3 * w * w, 0.3 * w)); }
      const g = getar(t, 0.012 * Math.max(0, hentak)); kamera(1.4 + g.x, 1.35 + g.y, 1.7, 0, 0.92, -0.25, 40);
    }
    else if (i === 7) {   // Dimas nulis stabilo
      taruh(meja, 0, 0, 0.05); taruh(kursi, 0, 0, -0.42); dimas.root.visible = true; duduk(dimas, 0, -0.42, 0); taruh(buku, 0.0, 0.74, 0.08); buku.rotation.x = 0; buku.userData.buka && buku.userData.buka(1);
      STB.forEach((sb, j) => { if (j === 0) return; taruh(sb, 0.2, 0.75, -0.06 + j * 0.035, 0.1); });
      const J = dimas.J; J.perut.rotation.x += 0.28; J.kepala.rotation.x += 0.35; dimas.root.updateMatrixWorld(true);
      const gs = (u * 1.4) % 1, tulis = buku.localToWorld(v3(-0.04 + 0.1 * gs, 0.01, -0.02 + 0.02 * Math.floor(u * 1.4) % 3 * 0.02)), sb = STB[0]; sb.visible = true;
      sb.position.copy(tulis).add(v3(-0.02, 0.05, 0.03)); sb.rotation.set(0.0, 0.6, -0.95); sb.updateMatrixWorld(true);
      dimas.genggamBatang("R", sb.localToWorld(v3(-0.01, 0, 0)), v3(0.55, 0.75, 0.3).normalize(), AK(dimas, 0, -0.2, 1), RL(dimas, -0.7, 0.6, 0), 1);
      tel(dimas, "L", buku.localToWorld(v3(-0.06, 0.02, -0.03)), AK(dimas, -0.3, 0, 1), AK(dimas, 0, 1, 0), "santai", RL(dimas, 0.7, 0.6, 0), 1, 0.06);
      muka(dimas, "fokus"); dimas.lihat(tulis); kamera(-0.9, 1.25, 1.35, 0.0, 0.88, -0.05, 42);
    }
    else if (i === 8) {   // emperan bengkel 06.30
      taruh(pintu, 0, 0, -0.55); taruh(jam, 0.75, 2.05, -0.5); jam.rotation.y = 0; taruh(bangku, 0, 0, -0.32);
      joni.root.visible = bayu.root.visible = true; duduk(joni, 0.35, -0.32, 0, { dudukY: 0.44 }); duduk(bayu, -0.42, -0.32, 0, { dudukY: 0.44 });
      const mel = seg(u, 1.6, 1.8) * (1 - seg(u, 5.6, 5.9)), jamW = seg(u, 1.9, 2.3) * (1 - seg(u, 2.9, 3.2)), byW = seg(u, 3.2, 3.6) * (1 - seg(u, 4.9, 5.3)), snd = 1 - seg(u, 1.6, 2.0) + seg(u, 5.3, 6.0);
      const J = joni.J; J.perut.rotation.x -= 0.32 * snd; J.kepala.rotation.x -= 0.4 * snd; J.kepala.rotation.z += 0.3 * snd * (1 - jamW); J.kepala.rotation.x -= 0.25 * jamW; J.kepala.rotation.y -= 0.35 * jamW; J.kepala.rotation.y += 0.6 * byW; J.kepala.rotation.x += 0.12 * byW; joni.root.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) tel(joni, s, RL(joni, sx * 0.13, 0.5, 0.3 - 0.06 * snd), AK(joni, 0, 0, 1), AK(joni, 0, 1, 0), "santai", RL(joni, sx * 0.7, 0.6, -0.2), 1, 0.04);
      const ngorok = Math.sin(t * 2.2); if (mel < 0.5) { muka(joni, "tidur"); joni.st.mulutTambah = 0.15 + 0.15 * ngorok; } else muka(joni, byW > 0.5 ? (u > 4.2 ? "tipis" : "datar") : "kaget");
      if (u > 6.4 && u < 6.9) { joni.st.kedipManual = null; joni.setEkspresiLangsung(Object.assign({}, EX.tidur, { sebelah: 0.6, kelopak: 0.95 })); }   // ngintip sebelah
      joni.lihat(jamW > 0.5 ? jam.position : byW > 0.5 ? bayu.posisi("kepala") : null);
      const B = bayu.J, gg = Math.sin(t * 40) * 0.015; B.perut.rotation.x += 0.35; B.kepala.rotation.x += 0.3; B.kepala.rotation.z += gg; B.dada.rotation.z += gg * 0.6; bayu.root.updateMatrixWorld(true); TanganX.bersedekap(bayu, 1); muka(bayu, "menggigil");
      if (u < 1.5) kamera(0.0, 1.05, 2.7, -0.03, 0.85, -0.3, 35); else if (jamW > 0.3) kamera(0.9, 1.3, 1.6, 0.55, 1.35, -0.35, 35); else kamera(0.8, 1.0, 1.6, 0.15, 0.95, -0.3, 45);
    }
    else if (i === 9) {   // dosen bagi kertas
      taruh(meja, 0, 0, 0.05); taruh(kursi, 0, 0, -0.42); taruh(meja2, 0.9, 0, 0.05); taruh(kursi2, 0.9, 0, -0.42); dimas.root.visible = dosen.root.visible = true; duduk(dimas, 0, -0.42, 0);
      const jl = seg(u, 0, 1.0), x = lerp(-1.6, -0.62, jl); Gerak.jalan(dosen, u < 1.0 ? u : 1.0, { asal: [-1.6, 0.45], arah: P / 2, gaya: "santai" }); if (u >= 1.0) Gerak.diam(dosen, t, { asal: [dosen.root.position.x, 0.45], arah: P / 2 });
      const kx = dosen.root.position.x; dosen.root.rotation.y = P / 2 + 0.6 * seg(u, 1.0, 1.3); dosen.root.updateMatrixWorld(true);
      const tr = seg(u, 1.2, 1.7) * (1 - seg(u, 2.0, 2.4)); dosen.J.perut.rotation.x += 0.25 * tr; dosen.root.updateMatrixWorld(true);
      tumpuk.visible = true; const tg = RL(dosen, 0.12, 1.0, 0.3); tumpuk.position.copy(tg); tumpuk.rotation.set(0, dosen.root.rotation.y, 0); tumpuk.updateMatrixWorld(true);
      tel(dosen, "L", tumpuk.localToWorld(v3(0.0, -0.005, 0.05)), AK(dosen, 0, 0, 1), AK(dosen, 0, -1, 0), "buka", RL(dosen, 0.7, 0.7, -0.2), 1, 0.05);
      kertasA.visible = true; const ds = meja.localToWorld(v3(0, 0.756, 0.02)), src = tumpuk.localToWorld(v3(0, 0.03, 0)), w = seg(u, 1.3, 1.8); kertasA.position.copy(u < 1.3 ? src : src.clone().lerp(ds, w)); kertasA.position.y += Math.sin(w * P) * 0.05; kertasA.rotation.set(0, lerp(dosen.root.rotation.y, P, w), 0); kertasA.userData.cap(seg(u, 2.0, 2.3) * 1.01 + 0.0);
      if (tr > 0) tel(dosen, "R", kertasA.localToWorld(v3(0.06, 0.005, -0.1)), AK(dosen, 0.2, 0, 1), AK(dosen, 0, -1, 0), "cubit", RL(dosen, -0.8, 0.6, -0.2), tr, 0.05);
      const lg = seg(u, 2.3, 2.7); dimas.J.perut.rotation.x += 0.2 - 0.15 * lg; dimas.J.kepala.rotation.x += 0.3 * (1 - lg) + 0.2 * (1 - seg(u, 1.8, 2.1)); dimas.J.dada.rotation.x -= 0.05 * lg; muka(dimas, u < 2.3 ? "fokus" : "lega"); dimas.lihat(u < 2.6 ? kertasA.position : v3(0, 1.3, 4));
      muka(dosen, "datar"); dosen.lihat(u < 2.4 ? kertasA.position : meja2.position.clone().add(v3(0, 0.9, -0.4)));
      kamera(0.9, 1.45, 2.4, -0.2, 0.95, 0, 34);
    }
    else if (i === 10) {   // kantin: es teh lalu gorengan
      taruh(mejaK, 0, 0, 0.32); taruh(kursi, 0, 0, -0.18); joni.root.visible = true; duduk(joni, 0, -0.18, 0); const J = joni.J;
      const sr = seg(u, 0.2, 0.6) * (1 - seg(u, 2.0, 2.4)), ang = seg(u, 2.7, 3.2), kd = seg(u, 0.6, 0.8) * (1 - seg(u, 2.0, 2.2)); J.kepala.rotation.x += 0.12 * sr; J.perut.rotation.x += 0.08 * sr; joni.root.updateMatrixWorld(true);
      const ml = mulutK(joni), dasar = mejaK.localToWorld(v3(0.12, 0.755, -0.12)), atas = ml.clone().add(AK(joni, -0.02, 0, 1).multiplyScalar(0.035)).add(v3(0, -0.2, 0)); gelas.visible = true; gelas.position.copy(dasar.lerp(atas, sr)); gelas.rotation.set(0, 0, 0); gelas.updateMatrixWorld(true);
      joni.genggamBatang("R", gelas.localToWorld(v3(0, 0.06, 0)), v3(0, 1, 0), gelas.position.clone().sub(joni.posisi("bahuR")).setY(0).normalize(), RL(joni, -0.8, 0.5, -0.2), sr > 0.02 || u < 0.2 ? 1 : 1);
      gorengan.visible = true; const gp0 = mejaK.localToWorld(v3(-0.15, 0.76, -0.1)), gp1 = RL(joni, 0.22, 1.32, 0.3); gorengan.position.copy(gp0.lerp(gp1, ang)); gorengan.rotation.set(-0.9 * ang, 0, 0.3 * ang); gorengan.updateMatrixWorld(true);
      tel(joni, "L", gorengan.localToWorld(v3(0, 0.02, -0.03)), AK(joni, 0.1, 0.4 * ang, 1), AK(joni, 0, ang > 0.5 ? 0 : 1, ang > 0.5 ? -1 : 0), "cubit", RL(joni, 0.8, 0.6, -0.2), seg(u, 2.4, 2.7), 0.07);
      if (sr > 0.5) { muka(joni, "sedotan"); joni.st.mulutTambah = -0.2; J.kepala.rotation.x += 0.0; } else muka(joni, u < 2.6 ? "santai" : "cengir"); bicara(joni, u, 3.1, 4.4); joni.lihat(sr > 0.5 ? null : v3(0.3, 1.25, 4));
      kamera(0.35, 1.25, 1.75 - 0.08 * u, 0, 1.12, -0.1, 45);
    }
    else if (i === 11) {   // Bayu datar, zoom-in cepat
      taruh(mejaK, 0, 0, 0.32); taruh(kursi, 0, 0, -0.18); bayu.root.visible = true; duduk(bayu, 0, -0.18, 0); muka(bayu, "datar"); bayu.lihat(v3(0, 1.25, 4));
      for (const [s, sx] of [["L", 1], ["R", -1]]) tel(bayu, s, mejaK.localToWorld(v3(sx * 0.12, 0.765, -0.18)), AK(bayu, 0, 0, 1), AK(bayu, 0, 1, 0), "santai", RL(bayu, sx * 0.7, 0.6, -0.2), 1, 0.05);
      const zm = ss((u - 0.8) / 0.18); kamera(0.0, 1.22, lerp(1.9, 0.75, zm), 0, 1.2, 0, lerp(40, 55, zm));
    }
    return i;
  }
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30)); NEMPEL.forEach((f) => f());
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = Sinematik.lensa(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4] - 0.3, cam[5]); key.position.copy(key.target.position).add(v3(4, 7, 6)); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.5, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.04, vignette: 0.2, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + KARTU[i][0];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; t0 = performance.now() / 1000 - tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabTemen = { update, render: update, DUR, MULAI, KARTU }; update(0.5);
})();
