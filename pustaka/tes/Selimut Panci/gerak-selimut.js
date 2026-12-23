/* LAB GERAK "SELIMUT PANCI" — 15 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z bila arah 0 (lokal +x = kiri tokoh).
   Tokoh: "dia" (anak_kos, diam, kalem), Riko (boros, peledek), Bu Kos (lewat, menahan tawa), agen gas (curiga → jualan selimut).
   Ekspresi berubah BERTAHAP (campur), mulut hanya bergerak saat bicara. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.95); scene.add(isi); scene.add(isi.target);
  const NAMA = ["1 Dia menyelimuti panci di kasur, menepuk 2×", "2 Dia jongkok, menoleh ke Riko, senyum, berdiri", "3 Dia mematikan kompor sambil melirik jam", "4 Dia mengangkat panci dari kompor (2 kuping)",
    "5 Dia: panci masuk kardus → handuk → selimut", "6 Dia mengangkat tabung: masih berat", "7 Riko masak sambil main HP, api besar", "8 Riko ngintip di pintu: \"Pancimu masuk angin, Bro?\"",
    "9 Riko angkat tabungnya: enteng, kosong, kesal", "10 Riko mengendap, membuka selimut", "11 Riko melongo melihat nasi", "12 Bu Kos lewat, nahan ketawa: \"…kok dikelonin?\"",
    "13 Agen gas melirik tabung, curiga", "14 Agen gas di lapak, menepuk tumpukan selimut, nyengir", "15 Riko menyelimuti pancinya sendiri, senang"], D = 4, DUR = NAMA.length * D;
  const add = (o) => (scene.add(o), o);

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const dia = tk("anak_kos"), riko = tk("riko"), bukos = tk("bu_kos"), agen = tk("agen_gas"), SEMUA = [dia, riko, bukos, agen];
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    sayang: Object.assign({}, E.senang, { senyum: 0.55, buka: 0.0, kelopak: 0.55 }),
    ngejek: Object.assign({}, E.licik, { senyum: 0.65, buka: 0.08, kelopak: 0.4 }),
    santai: Object.assign({}, E.senang, { senyum: 0.4, kelopak: 0.35 }),
    tegang: Object.assign({}, E0, { alis: 0.25, kelopak: 0.45, senyum: -0.15, buka: 0.05 }),
    kesal: Object.assign({}, E.marah, { alis: 0.25, senyum: -0.25, kelopak: 0.3 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    curiga: Object.assign({}, E0, { alis: 0.18, miring: 0.9, kelopak: 0.5, senyum: -0.05 }),
    tahanTawa: Object.assign({}, E.senang, { kelopak: 0.6, senyum: 0.8, buka: 0.0, pipi: 0.9 }),
    tahanTawaMelek: Object.assign({}, E.senang, { kelopak: 0.22, senyum: 0.75, buka: 0.0, pipi: 0.9 }),
    ngejekMelek: Object.assign({}, E.licik, { alis: -0.05, miring: 0.5, senyum: 0.75, buka: 0.08, kelopak: 0.2, pipi: 0.5 }),
    melongo: Object.assign({}, E.kaget, { alis: -0.3, buka: 0.55, kelopak: 0.0 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI ----------------
  const kasur = add(PR.kasur({ lebar: 1.0, panjang: 1.95, tebal: 0.16 })); kasur.rotation.y = P / 2;
  const panci = add(PR.panciNasi()), sel = add(PR.selimutPanci({ lebar: 0.72 })), kardus = add(PR.kardusTerbuka()), handuk = add(PR.handukBungkus());
  const bantalK = add(PR.bantal()); bantalK.scale.setScalar(0.42);
  const meja = new T3.Group(); add(meja); { const km = new T3.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.4 }); const b = new T3.Mesh(new T3.BoxGeometry(1.4, 0.08, 0.6), km); b.position.y = 0.76; b.castShadow = b.receiveShadow = true; meja.add(b);
    for (const [x, z] of [[-0.66, -0.26], [0.66, -0.26], [-0.66, 0.26], [0.66, 0.26]]) { const l = new T3.Mesh(new T3.BoxGeometry(0.06, 0.72, 0.06), km); l.position.set(x, 0.36, z); l.castShadow = true; meja.add(l); } }
  const kompor = add(PR.komporGas({ warna: "#2a3a5a" })), tabung = add(PR.tabungMelon({ label: "KMR 2" })), tabungR = add(PR.tabungMelon({ label: "RIKO" }));
  const hp = add(PR.hp({})), jam = add(PR.jamDinding({ jam: 4, menit: 5 }));
  const tumpukan = new T3.Group(); add(tumpukan); ["#3a7ac8", "#e8a03a", "#5aa84a", "#c84a8a", "#c8281e", "#8a5ac8", "#3a7ac8", "#e8a03a"].forEach((w, i) => { const m = new T3.Mesh(new T3.BoxGeometry(0.6, 0.075, 0.42), new T3.MeshStandardMaterial({ color: new T3.Color(w).convertSRGBToLinear(), roughness: 0.95 })); m.position.set(0, 0.04 + i * 0.075, 0); m.rotation.y = Math.sin(i * 7) * 0.08; m.castShadow = m.receiveShadow = true; tumpukan.add(m); });
  const pintu = new T3.Group(); add(pintu); { const cm = new T3.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.9 }), km = new T3.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.6 });
    const d1 = new T3.Mesh(new T3.BoxGeometry(1.2, 2.6, 0.14), cm); d1.position.set(-1.025, 1.3, 0); pintu.add(d1); const d2 = d1.clone(); d2.position.x = 1.025; pintu.add(d2); const d3 = new T3.Mesh(new T3.BoxGeometry(0.85, 0.5, 0.14), cm); d3.position.set(0, 2.35, 0); pintu.add(d3);
    for (const x of [-0.43, 0.43]) { const k = new T3.Mesh(new T3.BoxGeometry(0.06, 2.1, 0.16), km); k.position.set(x, 1.05, 0); pintu.add(k); } pintu.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
  const BENDA = [kasur, panci, sel, kardus, handuk, bantalK, meja, kompor, tabung, tabungR, hp, jam, tumpukan, pintu];

  // ---------------- PEMBANTU ----------------
  let cam; const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const OF = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const angguk = (k, u, a, b, n) => { if (u > a && u < b) k.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin(((u - a) / (b - a)) * P * 2 * (n || 1))); };
  const mulut = (k) => { k.J.kepala.updateWorldMatrix(true, false); const R = k.U.kepalaR; return k.J.kepala.localToWorld(v3(0, 0.3 * R, 1.12 * R)); };
  const BENTUK_P = { r: 0.15, h: 0.18 }, BENTUK_K = { r: 0.2, rz: 0.18, h: 0.27, kotak: true };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  let tSekarang = 0;

  function pose(t) {
    tSekarang = t; const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); kardus.userData.setLipat(0); kompor.userData.setApi(0); panci.userData.setTutup(0); panci.userData.setIsi(1); handuk.userData.set(1); kasur.rotation.y = P / 2;
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); k.st.tembus = false; });
    const diam = (k, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };
    const KY = 0.16;   // atas kasur
    const pasangKasur = () => { taruh(kasur, 0, 0, 0, P / 2); taruh(panci, 0.1, KY, 0.05); };
    const selimuti = (s, pusat, bentuk) => { sel.visible = true; sel.position.set(0, 0, 0); sel.rotation.set(0, 0, 0); sel.userData.set(s, pusat, bentuk || BENTUK_P); };
    const pasangDapur = (api) => { taruh(meja, 0, 0, 0); taruh(kompor, 0.15, 0.8, -0.02); kompor.userData.setApi(api); kompor.userData.update(t); taruh(tabung, -0.35, 0, -0.05); taruh(jam, 0.2, 1.75, -0.32); };

    if (i === 0) {   // jongkok di belakang panci (di atas kasur), tarik selimut dari kiri ke atas panci, lalu tepuk 2× dengan sayang
      pasangKasur(); taruh(bantalK, -0.22, KY, 0.05, P / 2); const pc = panci.position, s = seg(u, 0.5, 1.7);
      selimuti(s, pc.clone(), BENTUK_P); dia.root.visible = true;
      const atas = pc.clone().add(v3(0, BENTUK_P.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05));
      const tep = u > 2.0 && u < 3.3 ? Math.abs(Math.sin((u - 2.0) * P * 1.55)) : 0, fase = u < 1.8 ? 0 : 1;
      GX.jongkokRaih(dia, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: fase === 0 ? tepi : null, raih: fase === 0 ? seg(u, 0.2, 0.5) : 0, s: "R", bentuk: "cubit", lihat: atas });
      dia.root.position.y += KY; dia.root.updateMatrixWorld(true);
      if (fase === 1) telapak(dia, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(dia, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(dia, "R"), seg(u, 1.8, 2.05) * (1 - seg(u, 3.5, 3.9)), 0.08);
      ekspresi(dia, "fokus", "sayang", (u - 1.6) / 0.6);
      kamera(pc.x + 0.6, 0.85, pc.z + 1.55, pc.x + 0.0, 0.52, pc.z - 0.25, 34);
    }
    else if (i === 1) {   // masih jongkok di samping panci berselimut, menoleh ke kiri-depan (Riko di pintu), senyum tipis, lalu berdiri
      pasangKasur(); selimuti(1, panci.position.clone(), BENTUK_P); const pc = panci.position, tol = seg(u, 0.4, 0.9), bangun = seg(u, 2.4, 3.4);
      dia.root.visible = true; GX.jongkokRaih(dia, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95 * (1 - bangun), lihat: tol > 0.5 ? RL(dia, 1.6, 1.5, 1.4) : pc });
      dia.root.position.y += KY; dia.root.updateMatrixWorld(true); dia.J.dada.rotation.y += 0.25 * tol * (1 - bangun);
      ekspresi(dia, "kalem", "senyum", tol); kamera(pc.x - 0.9, 0.9, pc.z + 1.7, pc.x + 0.05, 0.6, pc.z - 0.3, 34);
    }
    else if (i === 2) {   // berdiri di depan kompor (menghadap −z), tangan kanan memutar tombol → api padam; mata melirik jam dinding dulu
      pasangDapur(u < 1.9 ? 1 : 1 - seg(u, 1.9, 2.2)); taruh(panci, 0.15, 0.8 + 0.115, -0.02); panci.userData.setIsi(0.15);
      const tb = kompor.localToWorld(v3(0, 0.045, 0.2)); diam(dia, 0.12, 0.5, P); const raih = seg(u, 1.1, 1.6) * (1 - seg(u, 2.8, 3.3)), putar = seg(u, 1.6, 2.1);
      if (raih > 0.01) genggam(dia, "R", tb.clone().add(v3(0.0, 0.0, 0.02)), v3(0, 0, 1), v3(0, 0, -1), kutubBawah(dia, "R"), raih);
      if (raih > 0.01) dia.J.tanganR.rotation.z -= 0.8 * putar;
      dia.lihat(u < 1.1 ? jam.localToWorld(v3(0, 0, 0.02)) : tb); ekspresi(dia, "fokus");
      kamera(1.75, 1.35, -0.15, 0.1, 1.0, 0.4, 30);
    }
    else if (i === 3) {   // pegang kedua kuping panci, angkat dari kompor, mundur setengah langkah membawa panci di depan perut
      pasangDapur(0); const angkat = seg(u, 1.2, 2.0), raih = seg(u, 0.3, 0.9), mundur = seg(u, 1.8, 2.8); diam(dia, 0.15, 0.48 + 0.35 * mundur, P);
      const naikP = v3(0.15, 0.915 + 0.12 * angkat, -0.02 + 0.1 * angkat), pcPos = naikP.lerp(RL(dia, 0, 0.9, 0.3), mundur); taruh(panci, pcPos.x, pcPos.y, pcPos.z, P / 2); panci.userData.setIsi(0.15);
      const kup = panci.userData.kuping.map((q) => panci.localToWorld(q.clone()));
      kup.forEach((q, j) => { const s = j === 0 ? "L" : "R"; const sisi = dia.root.worldToLocal(q.clone()).x > 0 ? "L" : "R"; genggam(dia, sisi, q, v3(0, 0, 1).applyQuaternion(panci.quaternion), q.clone().sub(panci.position).setY(0).normalize().negate(), kutubBawah(dia, sisi), raih); });
      dia.lihat(panci.position.clone().add(v3(0, 0.1, 0))); ekspresi(dia, "fokus", "kalem", angkat);
      kamera(1.85, 1.35, 0.05, 0.1, 1.0, 0.6, 30);
    }
    else if (i === 4) {   // di kasur: jongkok, panci (sudah di kardus) dibungkus handuk lalu ditarik selimut menutupi kardus
      taruh(kasur, 0, 0, 0, P / 2); const kp = v3(0.1, KY, 0.05); taruh(kardus, kp.x, kp.y, kp.z); taruh(panci, kp.x, kp.y + 0.006, kp.z); handuk.visible = true; handuk.position.copy(panci.position); handuk.userData.set(seg(u, 0.3, 1.3));
      const s = seg(u, 1.8, 3.0); kardus.userData.setLipat(seg(u, 1.4, 1.8)); if (s > 0.001) selimuti(s, kp.clone(), BENTUK_K);
      dia.root.visible = true; const tepi = s > 0 ? kp.clone().add(v3(-0.45 + 0.42 * s, 0.05 + 0.24 * s, 0.05)) : panci.position.clone().add(v3(-0.12, 0.2 * seg(u, 0.3, 1.3), 0.05));
      GX.jongkokRaih(dia, t, { asal: [kp.x + 0.05, kp.z - 0.52], arah: 0, turun: 0.95, target: tepi, raih: seg(u, 0.1, 0.4) * (1 - seg(u, 3.3, 3.7)), s: "R", bentuk: "cubit", lihat: kp.clone().add(v3(0, 0.2, 0)) });
      dia.root.position.y += KY; dia.root.updateMatrixWorld(true); ekspresi(dia, "fokus");
      kamera(kp.x + 0.8, 1.05, kp.z + 1.6, kp.x, 0.5, kp.z - 0.25, 34);
    }
    else if (i === 5) {   // jongkok raih pegangan tabung, angkat: berat (badan condong ke sisi lain, tangan kiri mengimbangi), turunkan lagi, senyum tipis
      dia.root.visible = true; const angkat = u < 1.2 ? 0 : (u < 2.8 ? seg(u, 1.2, 1.9) : 1 - seg(u, 2.8, 3.4)), turun = 0.7 * (1 - seg(u, 1.1, 1.7)) + 0.7 * seg(u, 2.9, 3.3);
      const ox = 0.0, oz = 0.0; GX.jongkokRaih(dia, t, { asal: [ox, oz], arah: 0, turun: Math.min(0.75, turun), lihat: RL(dia, -0.25, 0.4, 0.4) });
      const tp = RL(dia, -0.26, 0, 0.3); tabung.visible = true; tabung.position.set(tp.x, 0.13 * angkat, tp.z); tabung.rotation.set(0, 0, -0.06 * angkat); tabung.updateMatrixWorld(true);
      const pg = tabung.localToWorld(tabung.userData.pegangan.clone()); genggam(dia, "R", pg, v3(1, 0, 0), v3(0, -1, 0), kutubLuar(dia, "R"), seg(u, 0.3, 0.8));
      dia.J.dada.rotation.z += 0.12 * angkat; dia.J.perut.rotation.z += 0.08 * angkat; if (angkat > 0.01) { dia.ik("tanganL", RL(dia, 0.42, 0.78, 0.08), kutubLuar(dia, "L")); dia.tangan("L", "santai", "buka", angkat); }
      ekspresi(dia, "fokus", angkat > 0.5 ? "tegang" : "senyum", u < 2.8 ? angkat : seg(u, 3.0, 3.6));
      kamera(-0.8, 1.0, 2.2, -0.15, 0.6, 0.1, 32);
    }
    else if (i === 6) {   // Riko di kompor: api besar, HP di tangan kiri, mata ke HP, nyengir; tangan kanan mengaduk sebentar
      pasangDapur(1); taruh(panci, 0.15, 0.915, -0.02); panci.userData.setIsi(0); diam(riko, 0.1, 0.55, P);
      const hpP = RL(riko, -0.1, 1.13, 0.3); hp.visible = true; hp.position.copy(hpP); hp.quaternion.copy(riko.root.quaternion); hp.rotateY(P); hp.rotateX(-0.5); hp.updateMatrixWorld(true);
      telapak(riko, "R", hpP.clone().add(v3(0, -0.06, 0)), AK(riko, 0, 1, 0), AK(riko, 0, 0.3, -1), "genggam", kutubBawah(riko, "R"), 1, 0.03);
      riko.lihat(hp.position); riko.J.kepala.rotation.x += 0.15; ekspresi(riko, "santai", "nyengir", (u - 1.5) / 0.6); if (u > 2.2 && u < 2.6) riko.J.dada.rotation.x += 0.03 * Math.sin((u - 2.2) * 30);
      kamera(1.2, 1.45, -0.7, 0.1, 1.15, 0.35, 32);
    }
    else if (i === 7) {   // Riko di kusen pintu: tangan kanan berpegangan kusen, badan condong ke dalam, kepala melongok, bicara ngejek
      taruh(pintu, 0, 0, 0); const masuk = seg(u, 0.2, 0.9); diam(riko, -0.22, 0.42 - 0.1 * masuk, P);
      genggam(riko, "L", v3(-0.4, 1.28, 0.1), v3(0, 1, 0), v3(-1, 0, 0), RL(riko, 0.6, 0.6, -0.5), masuk);
      riko.J.perut.rotation.x += 0.15 * masuk; riko.J.dada.rotation.x += 0.12 * masuk; riko.J.dada.rotation.z -= 0.1 * masuk;
      riko.lihat(v3(0.4, 0.3, -1.5)); bicara(riko, u, 1.1, 2.6); ekspresi(riko, "santai", "ngejek", (u - 0.9) / 0.5);
      kamera(0.55, 1.35, -1.9, 0.0, 1.3, 0.4, 32);
    }
    else if (i === 8) {   // Riko jongkok, angkat tabungnya: enteng (melayang tinggi), goyang-goyang di telinga, kesal
      riko.root.visible = true; const angkat = seg(u, 0.9, 1.3), turun = 0.7 * (1 - seg(u, 0.8, 1.2));
      GX.jongkokRaih(riko, t, { asal: [0, 0], arah: 0, turun, lihat: angkat > 0.5 ? null : RL(riko, -0.25, 0.3, 0.4) });
      const naik = angkat, tp0 = RL(riko, -0.26, 0, 0.3), tp1 = RL(riko, -0.32, 1.0, 0.22), gy = u > 1.5 && u < 3.0 ? Math.sin((u - 1.5) * 18) * 0.05 : 0;
      tabungR.visible = true; tabungR.position.copy(tp0.lerp(tp1, naik)).add(v3(gy, 0, 0)); tabungR.rotation.set(0, 0, gy * 2); tabungR.updateMatrixWorld(true);
      genggam(riko, "R", tabungR.localToWorld(tabungR.userData.pegangan.clone()), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(riko, "R"), seg(u, 0.3, 0.8));
      riko.lihat(naik > 0.5 ? tabungR.position.clone().add(v3(0, 0.3, 0)) : tabungR.position); if (naik > 0.5) riko.J.kepala.rotation.z += 0.15;
      ekspresi(riko, "kalem", u < 2.6 ? "heran" : "kesal", u < 2.6 ? (u - 1.3) / 0.4 : (u - 2.6) / 0.4);
      kamera(-0.9, 1.2, 2.3, -0.15, 0.95, 0.1, 32);
    }
    else if (i === 9) {   // Riko mengendap mendekati panci berselimut, jongkok, mengangkat ujung selimut (selimut tersibak)
      pasangKasur(); const pc = panci.position, buka = seg(u, 2.4, 3.4); selimuti(1 - buka, pc.clone(), BENTUK_P); riko.root.visible = true;
      if (u < 1.6) { const w = seg(u, 0, 1.6); GX.endap(riko, t, { asal: [lerp(1.2, pc.x + 0.55, w), lerp(0.9, pc.z + 0.2, w)], arah: -P / 2 - 0.5, tengok: u < 1.0 ? 1 : 0 }); }
      else { const tepi = pc.clone().add(v3(-0.42 * buka + 0.08, 0.2 + 0.1 * buka, 0.04)); GX.jongkokRaih(riko, t, { asal: [pc.x + 0.55, pc.z + 0.2], arah: -P / 2 - 0.5, turun: 0.8 * seg(u, 1.6, 2.1), target: tepi, raih: seg(u, 2.0, 2.4), s: "L", bentuk: "cubit", lihat: pc.clone().add(v3(0, 0.15, 0)) }); }
      riko.root.updateMatrixWorld(true); ekspresi(riko, "tegang");
      kamera(pc.x - 0.85, 0.95, pc.z - 0.95, pc.x + 0.35, 0.5, pc.z + 0.15, 30);
    }
    else if (i === 10) {   // jongkok, selimut tersibak, tutup panci terangkat; Riko tersentak mundur sedikit, melongo
      pasangKasur(); const pc = panci.position; selimuti(0.05, pc.clone(), BENTUK_P); panci.userData.setTutup(seg(u, 0.2, 0.6)); riko.root.visible = true;
      const sentak = seg(u, 0.5, 0.75); GX.jongkokRaih(riko, t, { asal: [pc.x + 0.55 + 0.08 * sentak, pc.z + 0.2 + 0.05 * sentak], arah: -P / 2 - 0.5, turun: 0.8, lihat: pc.clone().add(v3(0, 0.1, 0)) });
      riko.root.updateMatrixWorld(true); riko.J.dada.rotation.x -= 0.18 * sentak; riko.J.kepala.rotation.x -= 0.1 * sentak;
      if (sentak > 0.01) { riko.ik("tanganL", RL(riko, 0.35, 0.65, 0.25), kutubLuar(riko, "L")); riko.ik("tanganR", RL(riko, -0.35, 0.65, 0.25), kutubLuar(riko, "R")); riko.tangan("L", "santai", "buka", sentak); riko.tangan("R", "santai", "buka", sentak); }
      ekspresi(riko, "tegang", "melongo", (u - 0.5) / 0.3); kamera(pc.x - 0.75, 0.85, pc.z - 0.9, pc.x + 0.4, 0.6, pc.z + 0.15, 32);
    }
    else if (i === 11) {   // Bu Kos berjalan lewat (+x), tangan menutup mulut menahan tawa, berhenti, menoleh ke kamera-kiri, bicara
      const asal0 = [-1.5, 0.2], tS = 1.8; bukos.root.visible = true; bukos.st.tembus = true; Gerak.jalan(bukos, tS, { asal: asal0, arah: P / 2, gaya: "santai" }); bukos.root.updateMatrixWorld(true); const akhir = [bukos.root.position.x, bukos.root.position.z];
      if (u < tS) Gerak.jalan(bukos, u, { asal: asal0, arah: P / 2, gaya: "santai" }); else Gerak.diam(bukos, t, { asal: akhir, arah: lerp(P / 2, P / 2 - 1.1, seg(u, tS, tS + 0.5)) });
      bukos.root.updateMatrixWorld(true); const tutup = seg(u, 0.3, 0.7) * (1 - seg(u, 2.2, 2.5)), g = tutup * Math.sin(u * 22) * 0.04; bukos.J.dada.rotation.x += g;
      if (tutup > 0.01) telapak(bukos, "R", mulut(bukos).add(OF(bukos, 0.02, -0.01, 0.035)), AK(bukos, 0.35, 0.55, 0), AK(bukos, 0, 0, -1), "buka", RL(bukos, -0.6, 0.5, -0.2), tutup, 0.06);
      bukos.lihat(u < tS ? RL(bukos, -1.0, 0.5, 1.2) : RL(bukos, -0.4, 1.0, 2.0)); ekspresi(bukos, u < 2.3 ? "tahanTawaMelek" : campur("tahanTawaMelek", "ngejekMelek", (u - 2.3) / 0.4)); bicara(bukos, u, 2.5, 3.7);
      const r = bukos.root.position; kamera(r.x + 1.3, 1.3, r.z + 2.4, r.x, 1.1, r.z, 32);
    }
    else if (i === 12) {   // agen gas berdiri, melirik ke bawah-kiri (tabung kamar 2), alis naik sebelah, mengusap dagu
      diam(agen, 0, 0, -0.2); taruh(tabung, 0.75, 0, 0.55); const usap = seg(u, 0.9, 1.4) * (1 - seg(u, 3.3, 3.8));
      if (usap > 0.01) telapak(agen, "R", mulut(agen).add(OF(agen, 0.0, -0.09, 0.03)), AK(agen, 0.3, 0.6, 0.2), AK(agen, 0, 0.2, -1), "genggam", kutubBawah(agen, "R"), usap, 0.05);
      if (usap > 0.01) agen.J.tanganR.rotation.y += Math.sin(u * 6) * 0.15 * usap;
      agen.lihat(u < 2.6 ? tabung.position.clone().add(v3(0, 0.3, 0)) : RL(agen, 0, 1.4, 2)); ekspresi(agen, "kalem", "curiga", (u - 0.6) / 0.6);
      kamera(0.5, 1.4, 2.5, 0.2, 1.1, 0.2, 32);
    }
    else if (i === 13) {   // agen gas di samping tumpukan selimut, menepuk tumpukan 2×, menoleh ke kamera, nyengir lebar
      diam(agen, 0, 0, 0.35); taruh(tumpukan, -0.5, 0, 0.35); const atas = v3(-0.5, 0.04 + 8 * 0.075, 0.35), tep = u > 0.7 && u < 2.0 ? Math.abs(Math.sin((u - 0.7) * P * 1.55)) : 0, raih = seg(u, 0.3, 0.7) * (1 - seg(u, 2.3, 2.7));
      if (raih > 0.01) telapak(agen, "R", atas.clone().add(v3(0, 0.06 * tep, 0)), AK(agen, -0.3, -0.2, 1), v3(0, -1, 0), "buka", kutubLuar(agen, "R"), raih, 0.08);
      agen.lihat(u < 2.0 ? atas : RL(agen, 0.2, 1.45, 2.2)); ekspresi(agen, "senyum", "nyengir", (u - 2.0) / 0.5);
      kamera(0.1, 1.3, 2.6, -0.2, 1.0, 0.2, 32);
    }
    else {   // Riko jongkok menyelimuti panci miliknya, menepuk, mendongak senang (meniru dia)
      pasangKasur(); const pc = panci.position, s = seg(u, 0.4, 1.5); selimuti(s, pc.clone(), BENTUK_P); riko.root.visible = true;
      const atas = pc.clone().add(v3(0, BENTUK_P.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05)), tep = u > 1.8 && u < 2.9 ? Math.abs(Math.sin((u - 1.8) * P * 1.8)) : 0;
      GX.jongkokRaih(riko, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: u < 1.6 ? tepi : null, raih: u < 1.6 ? seg(u, 0.1, 0.4) : 0, s: "R", bentuk: "cubit", lihat: u < 3.0 ? atas : RL(riko, 0, 1.2, 2) });
      riko.root.position.y += KY; riko.root.updateMatrixWorld(true);
      if (u >= 1.6) telapak(riko, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(riko, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(riko, "R"), seg(u, 1.6, 1.85) * (1 - seg(u, 3.0, 3.4)), 0.08);
      ekspresi(riko, "fokus", "nyengir", (u - 2.8) / 0.5); kamera(pc.x - 0.55, 0.85, pc.z + 1.55, pc.x + 0.0, 0.52, pc.z - 0.25, 34);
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
  window.LabSelimut = { update, render: update, DUR }; update(0.5);
})();
