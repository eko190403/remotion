/* KETUK EMBER — adegan final 9:16, 117,5 dtk. Waktu shot dikunci ke kata VO (vo/kata.json -> kata-ketuk.js). Gaya Jadi Gini: kamera meluncur, subtitle 2 kata tanpa kotak.
   Gerak dari gerak-ember.js (sama persis dengan Lab Gerak yang sudah lolos). Set: set-kolam.js (kampung) + set-teluk.js (kilas Jepang).
   node cuplik.js "Ketuk Ember/Ketuk_Ember.html" KetukEmber <detik...>   ·   node cek-kamera.js "Ketuk Ember/Ketuk_Ember.html" KetukEmber */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene, ss, lerp, cl } = K, P = Math.PI, GE = GerakEmber, { muka, seg, RL } = GE;
  K.R.localClippingEnabled = true;   // bidang klip (Pak Sarmin mengintip di jendela)

  // ---------------- SET & TOKOH ----------------
  const S = SetKolam.buat(K), T = S.T, L = Lele.buat(scene, { n: 300 }), PL = GE.Pelet(scene, 260), TL = SetTeluk.buat(K, S); S.bersihKali();
  const dia = K.tk("dia_caping"), sarmin = K.tk("pak_sarmin"), galon = K.tk("tukang_galon");
  dia.D.label = "Dia"; sarmin.D.label = "Pak Sarmin"; galon.D.label = "Tukang galon";
  const emberD = PropLele.emberPelet({ isi: 0.6 }), emberS = PropLele.emberPelet({ isi: 0.8, warna: "#2f8f4e" }); scene.add(emberD, emberS); emberD.name = "ember biru"; emberS.name = "ember hijau";
  const cangkul = Properti.cangkul(); scene.add(cangkul); cangkul.name = "cangkul";
  const motor = Properti.motorMatic({ warna: "#d83a2a" }); PropLele.rakGalon(motor); scene.add(motor); motor.name = "motor galon";
  const serok = PropLele.serok(); scene.add(serok); serok.name = "serokan";
  const BB = [0, 1, 2, 3, 4, 5].map((i) => { const b = Hewan.bebek({ fase: i * 0.37, gendut: 1.28, warna: ["#f6f2e8", "#f2ece0", "#f6f2e8", "#efe8d8", "#f6f2e8", "#f4efe4"][i], sayap: i === 3 ? "#d8ccb4" : null }); scene.add(b.root); b.root.name = "bebek"; return b; });
  const lampuIntip = new THREE.PointLight(0xbfd0ff, 0, 2.2, 2); lampuIntip.position.set(-2.75, 1.75, -9.55); scene.add(lampuIntip);
  const BENDA = [emberD, emberS, cangkul, motor, serok, ...BB.map((b) => b.root)];

  const bS = [S.kolamS.x0, S.kolamS.x1, S.kolamS.z0, S.kolamS.z1], bD = [S.kolamD.x0, S.kolamD.x1, S.kolamD.z0, S.kolamD.z1];
  const LANTAI_TERAS = 0.36, JENDELA = { x: -3.8 + 4.6 * 0.22, y: 1.35, z: -12.5 + 2.25, lebar: 1.1 }, AIR = T.airNormal, AIR2 = -0.2;
  const karungObj = (() => { let o = null, d0 = 1e9; S.grup.updateMatrixWorld(true); S.grup.traverse((x) => { if (x.userData && x.userData.tinggi != null) { const d = x.getWorldPosition(v3(0, 0, 0)).distanceTo(v3(-1.95, 0.36, -9.75)); if (d < d0) { d0 = d; o = x; } } }); return o; })();
  // pot teras rumah Pak Sarmin (bawaan set-kampung, x lokal 0,37/0,83/1,29) menabrak sarung di tempat berdirinya (x lokal 1,2): pindah ke kiri pintu
  (() => { scene.updateMatrixWorld(true); let rumah = null; scene.traverse((o) => { if (!rumah && o.isGroup && o.children.length > 40) { const w = o.getWorldPosition(v3(0, 0, 0)); if (Math.abs(w.x + 3.8) < 0.05 && Math.abs(w.z + 12.5) < 0.05) rumah = o; } });
    if (!rumah) return; const pot = rumah.children.filter((c) => c.isGroup && Math.abs(c.position.z - 3.35) < 0.05 && [0.37, 0.83, 1.29].some((x) => Math.abs(c.position.x - x) < 0.03)).sort((a, b) => a.position.x - b.position.x);
    [[-1.62, 3.35], [-1.95, 3.3], [-1.78, 2.85]].forEach(([x, z], i) => pot[i] && pot[i].position.set(x, pot[i].position.y, z)); })();
  const kp = (k) => k.posisi("kepala");
  const DIA_JK = { asal: [-0.62, -3.85], arah: P }, DIA_JK2 = { asal: [1.55, -3.85], arah: P }, POJOK_D = v3(1.55, 0, -5.0);
  const CAM_G = v3(-1.2, 1.35, 2.6);   // kamera wajah tukang galon (13b, 18, 28b): ia menoleh ke titik ini
  const bebek = (i, mode, x, y, z, arah, tt, ex) => { const b = BB[i]; b.root.visible = true; b.update(tt, Object.assign({ mode, tAwal: 0 }, ex || {})); const gs = b.root.userData.geser || v3(0, 0, 0); b.root.position.set(x + gs.x, y, z + gs.z); b.root.rotation.set(0, arah, 0); };
  const lele = (...k) => L.atur(k);
  const tenangS = (n) => ({ mode: "tenang", n: n || 60, pusat: T.kolamS, r: 1.7, y: AIR, batas: bS });

  // kamera: tetap (geser samping pelan ala Jadi Gini) & dorong (dua titik)
  const tetap = (p, l, mm) => (s, u) => { const P0 = v3(...p), L0 = v3(...l), d = P0.clone().sub(L0), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.03 * d.length() * (ss(u) - 0.5)); return { p: P0.add(sm), l: L0, mm }; };
  const dorong = (p0, p1, l0, l1, mm0, mm1) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 || mm0, ss(u)) });
  const dekatEmber = (dx, dy, dz, mm) => () => { emberD.updateMatrixWorld(true); const e = emberD.localToWorld(v3(0, 0.2, 0)); return { p: e.clone().add(v3(dx, dy, dz)), l: e.clone().add(v3(0.06, 0, 0)), mm }; };

  // ---------------- AKSI KHUSUS ADEGAN ----------------
  // Pak Sarmin menyerok lele dari kolamnya sendiri: jaring diangkat dari air (0,3–1,4), lele menggelepar di jaring, ember hijau berisi lele di samping
  function aksiSerok(k, t, u) {
    const o = { asal: [-2.05, -4.05], arah: P }; k.root.visible = true; serok.visible = emberS.visible = true;
    const angkat = seg(u, 0.35, 1.45), sapu = Math.sin(u * 5) * 0.06 * (1 - angkat);
    GE.bungkuk(k, t, o, 0.42 - 0.3 * angkat); k.J.kepala.rotation.x += 0.12 * (1 - angkat);
    const th = lerp(2.42, 1.78, angkat) + sapu, pangkal = RL(k, -0.1, lerp(0.86, 0.82, angkat), lerp(0.12, 0.08, angkat));
    // rotateY(P): kantong jala (sumbu -Z lokal) menggantung ke BAWAH saat diangkat, mulut jaring menghadap atas
    serok.position.copy(pangkal); serok.quaternion.copy(k.root.quaternion); serok.rotateY(0.12); serok.rotateX(th); serok.rotateY(P); serok.updateMatrixWorld(true);
    const ar = v3(0, 1, 0).transformDirection(serok.matrixWorld), hd = v3(0, 0, 1).transformDirection(serok.matrixWorld);
    GE.genggam(k, "R", serok.localToWorld(v3(0, 0.1, 0)), ar, hd, GE.kutubBawah(k, "R")); GE.genggam(k, "L", serok.localToWorld(v3(0, 0.55, 0)), ar, hd, GE.kutubBawah(k, "L"));
    emberS.position.copy(RL(k, 0.52, 0, 0.05)); emberS.rotation.set(0, 0.4, 0); emberS.updateMatrixWorld(true);
    // lele di DALAM kantong jala (menggelepar) + dua lele berbaring di ember
    const m = serok.localToWorld(serok.userData.mulut.clone()), daftar = [], dasar = serok.localToWorld(serok.userData.mulut.clone().add(v3(0, 0, -0.17)));
    if (dasar.y > AIR + 0.03) [[0.06, 0.03, 0.4], [-0.07, -0.04, 2.3], [0.0, 0.08, 4.1]].forEach(([a, b, yw], i) => daftar.push({ p: serok.localToWorld(serok.userData.mulut.clone().add(v3(a, b, -0.13 - 0.03 * i))), yaw: yw + Math.sin(t * 7 + i) * 0.35, pitch: 0.25 * Math.sin(t * 9 + i * 2), kibas: 0.9 }));
    muka(k, "santai", "puas", angkat); k.lihat(m);
    return daftar;
  }
  // tukang galon di motor (shot 13 tiba, 18 & 28b sudah berhenti)
  const galonTiba = (u, o) => GE.naikMotor(galon, motor, u, Object.assign({ x0: -7.5, x1: -1.6, z: 0.35, tBerhenti: 1.8, tToleh: 2.6, cam: CAM_G, langit: v3(-3.4, 6, 1.6), tTunjuk: 99, tBicara: [99, 99] }, o));
  const bebekTidur = (tt, s, melek) => [[0.7, -4.18, 2.2], [1.3, -4.25, 1.4], [1.95, -4.15, 2.9], [2.6, -4.22, 1.9], [3.2, -4.16, 2.5], [3.8, -4.24, 1.2]].forEach(([x, z, a], i) => bebek(i, "tidur", x, 0, z, a, tt + i, { melek: i === 2 ? melek : 0 }));
  const vJ = (() => { Gerak.jalan(dia, 0, { asal: [0, 0], arah: 0, gaya: "santai" }); const a = dia.root.position.z; Gerak.jalan(dia, 2, { asal: [0, 0], arah: 0, gaya: "santai" }); return (dia.root.position.z - a) / 2; })();
  const ketukDia = (tt, u, ket) => GE.jongkokEmber(dia, tt, u, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: null, ketuk: ket || [9, 9.3, 9.6] }, DIA_JK));

  // ---------------- SHOT (waktu = detik VO) ----------------
  const SHOT = [
    // 1 HOOK "Tiap sore, dia ngasih makan lele pakai ember biru."
    { t: 0, n: "01 HOOK Dia menabur & mengetuk ember di kolam tetangga", w: "senja", m: "senja", subjek: () => dia, teks: [[0, 2.95, "LELE TETANGGA<br>DIKASIH MAKAN?!"]],
      a(s, t) { GE.jongkokEmber(dia, t, s, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: 0.9, ketuk: [2.0, 2.3, 2.6] }, DIA_JK));
        PL.tabur(s, [{ t0: 0.9, dari: RL(dia, -0.22, 0.62, 0.72), ke: T.pojokS, r: 0.45, n: 46, y: AIR }]);
        lele({ mode: "berebut", n: s > 1.3 ? 30 : 10, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.35 + 0.65 * seg(s, 1.3, 1.9) }, tenangS(70)); },
      c: dorong([-1.75, 1.05, -6.4], [-1.55, 1.0, -6.0], [-0.75, 0.55, -4.3], [-0.7, 0.5, -4.15], 30, 33) },
    // 2 "Tapi kolamnya…"
    { t: 3.0, n: "02 SISIP rendah: pelet jatuh, mulut lele menyembul", w: "senja", m: "senja", sisip: true, luncur: false,
      a(s, t) { ketukDia(t, t); PL.tabur(t, [{ t0: 0.9, dari: v3(-0.7, 0.62, -4.55), ke: T.pojokS, r: 0.45, n: 46, y: AIR }, { t0: 3.05, dari: v3(-0.6, 0.75, -4.4), ke: T.pojokS, r: 0.4, n: 40, y: AIR }]);
        lele({ mode: "berebut", n: 26, pusat: T.pojokS, r: 0.8, y: AIR, batas: bS, kuat: 1 }); },
      c: dorong([-0.25, 0.64, -4.25], [-0.32, 0.58, -4.4], [-1.15, -0.28, -5.2], [-1.15, -0.28, -5.25], 32, 35) },
    // 3 "…bukan punya dia. Punya tetangga."
    { t: 4.8, n: "03 LEBAR mundur-naik: dua kolam, Pak Sarmin melongo di teras", w: "senja", m: "senja", lebar: true, subjek: () => sarmin, luncur: false,
      a(s, t) { ketukDia(t, t); GE.diam(sarmin, t, { asal: [-2.6, -9.3], arah: 0.15, lantai: LANTAI_TERAS }); muka(sarmin, "kalem", "melongo", seg(s, 0.2, 0.6)); sarmin.lihat(T.pojokS); sarmin.st.kedipManual = 0;
        lele({ mode: "berebut", n: 30, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.8 }, tenangS(80)); },
      c: dorong([0.3, 1.4, -1.6], [1.3, 2.3, 1.2], [-0.8, 0.2, -5.4], [-0.9, -0.1, -6.8], 24, 22) },
    // 4 "Jadi gini, di kampung itu ada aturan lama."
    { t: 6.0, n: "04 LEBAR kampung siang, meluncur pelan", w: "siang", m: "cerah", lebar: true, sisip: true,
      a(s, t) { ketukDia(t, 0.5); GE.diam(sarmin, t, { asal: [-2.6, -9.3], arah: 0.15, lantai: LANTAI_TERAS }); lele(tenangS(90)); },
      c: dorong([6.2, 4.4, 2.2], [5.0, 4.0, 2.9], [-0.6, 0.0, -7.4], [-0.9, 0.2, -7.8], 22, 22) },
    // 5 "Ikan masuk kolam siapa, punya yang punya kolam."
    { t: 9.0, n: "05a ORANG Pak Sarmin menyerok lele dari kolamnya sendiri", w: "siang", m: "cerah", subjek: () => sarmin, luncur: false,
      a(s, t) { const d = aksiSerok(sarmin, t, s); lele({ mode: "titik", n: d.length, daftar: d, y: AIR, skala: 1.1 }, { mode: "berebut", n: 14, pusat: v3(-2.05, 0, -5.5), r: 0.5, y: AIR, batas: bS, kuat: 0.4 * (1 - seg(s, 0.3, 1.4)) }, tenangS(50)); },
      c: dorong([0.05, 1.35, -6.9], [0.0, 1.35, -6.85], [-2.0, 0.55, -5.0], [-1.75, 0.6, -5.35], 26, 26) },
    { t: 10.9, n: "05b SISIP push-in ke pematang pemisah dua kolam", w: "siang", m: "cerah", sisip: true, lebar: true,
      a(s, t) { lele(tenangS(70)); },
      c: dorong([0.0, 2.1, -2.3], [0.0, 1.65, -3.4], [0.0, -0.1, -6.3], [0.0, -0.15, -6.5], 26, 28) },
    // 6 "Hari pertama, Pak Sarmin heran."
    { t: 12.12, n: "06 ORANG Pak Sarmin heran di teras, menyipit", w: "siang", m: "cerah", subjek: () => sarmin,
      a(s, t) { GE.diam(sarmin, t, { asal: [-2.6, -9.3], arah: 0.15, lantai: LANTAI_TERAS }); GerakLucu.toleh(sarmin, s - 0.3, T.pojokS, { maks: 0.6 }); sarmin.J.kepala.rotation.z += 0.16 * seg(s, 0.4, 0.8);
        muka(sarmin, "kalem", "heran", seg(s, 0.3, 0.7)); sarmin.lihat(T.pojokS); ketukDia(t, s, [1.0, 1.35, 1.7]);
        lele({ mode: "berebut", n: 26, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.7 }, tenangS(50)); },
      c: dorong([-2.25, 1.35, -6.9], [-2.3, 1.35, -7.3], [-2.6, 1.2, -9.3], [-2.6, 1.25, -9.3], 40, 46) },
    // 7 PAK SARMIN: "Lele saya, kok dikasih makan orang?"
    { t: 14.47, n: "07 DIALOG close Pak Sarmin bertanya (ikon ?)", w: "siang", m: "cerah", subjek: () => sarmin, bicara: () => sarmin,
      a(s, t) { GE.diam(sarmin, t, { asal: [-2.6, -9.3], arah: 0.15, lantai: LANTAI_TERAS }); sarmin.J.kepala.rotation.z += 0.16 - 0.1 * seg(s, 1.2, 1.6) + 0.12 * seg(s, 1.9, 2.3); sarmin.J.kepala.rotation.y += 0.25 * seg(s, 0.2, 0.6);
        muka(sarmin, "heran", "ngotot", 0.35 * seg(s, 1.3, 1.6) * (1 - seg(s, 2.3, 2.6))); sarmin.lihat(s < 0.6 ? T.pojokS : v3(-2.3, 1.45, -8.1)); ketukDia(t, 3.0); },
      c: dorong([-2.18, 1.45, -7.15], [-2.21, 1.45, -7.35], [-2.6, 1.28, -9.3], [-2.6, 1.3, -9.3], 38, 40) },
    // 8 "Sebulan kemudian, lelenya gendut-gendut."
    { t: 17.26, n: "08 SISIP lele gendut berebut, permukaan riuh", w: "siang", m: "cerah", sisip: true, luncur: false, teks: [[0.1, 1.7, "SEBULAN<br>KEMUDIAN"]],
      a(s, t) { PL.tabur(s, [{ t0: 0.05, dari: v3(-0.55, 0.7, -4.2), ke: T.pojokS, r: 0.5, n: 60, y: AIR }]);
        lele({ mode: "berebut", n: 26, pusat: T.pojokS, r: 0.85, y: AIR, batas: bS, kuat: 1, gendut: true }); },
      c: dorong([-0.7, 0.85, -4.05], [-0.75, 0.75, -4.2], [-1.2, -0.3, -5.25], [-1.2, -0.3, -5.3], 34, 36) },
    // 9 "Karung pelet Pak Sarmin awet."
    { t: 19.9, n: "09 ORANG Pak Sarmin menepuk karung pelet, puas", w: "siang", m: "cerah", subjek: () => sarmin, luncur: false,
      a(s, t) { GE.tepukKarung(sarmin, t, s, karungObj, { asal: [-1.45, -9.72], arah: 0.3, lantai: LANTAI_TERAS }); sarmin.lihat(v3(-0.7, 1.25, -7.6)); },
      c: tetap([-0.55, 1.65, -8.3], [-1.6, 1.2, -9.75], 24) },   // kamera di balik garis tiang teras: tiang tak menutupi Pak Sarmin
    // 10 "Bebeknya ikut gendut."
    { t: 21.7, n: "10 RENDAH bebek gendut mematuk pelet tumpah", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { [[-1.25, -3.45, 0.5], [-0.75, -3.3, -0.3], [-0.2, -3.5, 0.9], [0.3, -3.35, -0.8], [-0.5, -3.75, 2.6], [0.6, -3.7, 3.4]].forEach(([x, z, a], i) => bebek(i, i === 4 ? "jalan" : "patuk", x, 0, z, a, t + i * 0.3));
        PL.tabur(30, [{ t0: 0, dari: v3(-0.4, 0.0, -3.5), ke: v3(-0.4, 0, -3.5), r: 0.85, n: 70, y: 0.006, tAkhir: 999 }]); lele(tenangS(50)); },
      c: dorong([0.3, 0.8, -1.85], [0.2, 0.75, -2.0], [-0.5, 0.12, -3.5], [-0.45, 0.12, -3.5], 30, 31) },
    // 11 "Dan kolam dia sendiri, dikuras. Kosong."
    { t: 23.1, n: "11 BARANG push-in kolam Dia dikuras kosong, ember biru tergeletak", w: "siang", m: "cerah", sisip: true, lebar: true, luncur: false,
      a(s, t) { emberD.visible = true; emberD.position.set(2.05, 0.13, -4.3); emberD.rotation.set(0.15, 0.5, P / 2); lele(tenangS(60)); },
      c: dorong([2.4, 1.9, -2.7], [2.4, 1.5, -3.35], [2.4, -0.9, -6.1], [2.3, -0.95, -6.3], 24, 26) },
    // 12 "Mau dilarang? Ngasih makan ikan, salahnya apa?" / "Mau diusir? Pelet gratis, siapa nolak?"
    { t: 26.6, n: "12a ORANG Pak Sarmin menunjuk lalu urung", w: "siang", m: "cerah", subjek: () => sarmin, luncur: false,
      a(s, t) { GE.tunjukUrung(sarmin, t, s, { asal: [-2.1, -3.75], arah: 1.88, ke: kp(dia), garuk: "L" }); ketukDia(t, 0.6); lele({ mode: "berebut", n: 20, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.5, gendut: true }, tenangS(40)); },
      c: tetap([-0.9, 1.2, -6.6], [-1.45, 0.85, -3.85], 30) },
    { t: 29.9, n: "12b ORANG dari sisi Dia: menunjuk lagi, urung, garuk kepala", w: "siang", m: "cerah", subjek: () => sarmin,
      a(s, t) { GE.tunjukUrung(sarmin, t, s, { asal: [-2.1, -3.75], arah: 1.88, ke: kp(dia), garuk: "L" }); ketukDia(t, 0.6); lele({ mode: "berebut", n: 20, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.5, gendut: true }, tenangS(40)); },
      c: dorong([-0.9, 1.42, -4.6], [-0.98, 1.42, -4.55], [-2.1, 1.15, -3.75], [-2.1, 1.18, -3.75], 32, 35) },
    // 13 "Tukang galon lewat, ngeliat kolam kosong, nahan ketawa." / GALON: "Nunggu ikan turun dari langit, Mas?"
    { t: 33.09, n: "13a LEBAR motor galon masuk, melirik kolam kosong", w: "siang", m: "cerah", lebar: true, subjek: () => galon, luncur: false,
      a(s, t) { galonTiba(t - 33.09, { lirik: v3(2.3, 0, -6.0), tBicara: [3.68, 5.82], tTunjuk: 4.7 }); },
      c: (s, u) => ({ p: v3(-0.4, 1.5, 4.6), l: v3(-3.6, 0.9, 0.35).lerp(v3(-0.5, 0.55, -2.4), ss(s / 2.2)), mm: 24 }) },
    { t: 35.3, n: "13b DIALOG tukang galon menoleh, nahan ketawa, tunjuk langit (HEHE)", w: "siang", m: "cerah", subjek: () => galon, bicara: () => galon,
      a(s, t) { galonTiba(t - 33.09, { lirik: v3(2.3, 0, -6.0), tBicara: [3.68, 5.82], tTunjuk: 4.7 }); },
      c: dorong([-1.15, 1.35, 2.55], [-1.22, 1.38, 2.35], [-1.9, 1.2, 0.35], [-1.9, 1.3, 0.35], 32, 34) },
    // 14 "Besoknya, Pak Sarmin ngasih makan duluan, biar lelenya kenyang."
    { t: 39.13, n: "14 ORANG Pak Sarmin menabur banyak, menantang", w: "siang", m: "cerah", subjek: () => sarmin, luncur: false,
      a(s, t) { const o = GE.taburMenantang(sarmin, t, s, emberS, { asal: [-2.2, -4.05], arah: P - 0.2, ke: T.kolamS });
        PL.tabur(s, o.lepasT.map((t0) => ({ t0, dari: o.lepasP, ke: v3(-2.3, 0, -5.6), r: 0.9, n: 70, y: AIR })));
        lele({ mode: "berebut", n: 50, pusat: v3(-2.3, 0, -5.7), r: 0.9 * seg(s, 0.9, 1.6) + 0.2, y: AIR, batas: bS, kuat: seg(s, 1.0, 1.6), gendut: true }, tenangS(50)); },
      c: tetap([-0.6, 1.15, -6.0], [-2.0, 0.8, -4.4], 30) },
    // 15 "Sorenya, dia ngetuk ember tiga kali."
    { t: 42.8, n: "15 SISIP senja: tangan Dia mengetuk ember tiga kali", w: "senja", m: "senja", sisip: true,
      a(s, t) { ketukDia(t, s, [1.3, 1.65, 2.0]); lele({ mode: "berebut", n: s > 1.4 ? 24 : 6, pusat: T.pojokS, r: 0.7, y: AIR, batas: bS, kuat: 0.25 + 0.5 * seg(s, 1.4, 2.0), gendut: true }); },
      c: (s, u) => { const c = dekatEmber(0.72, 0.28, -0.22, 34)(); c.p.lerp(c.l, 0.1 * ss(u)); return c; } },
    // 16 "Kenyang, tapi lelenya tetap dateng."
    { t: 45.1, n: "16 RENDAH lele gendut malas tapi berkumpul, Pak Sarmin melongo di latar", w: "senja", m: "senja", lebar: true, subjek: () => sarmin,
      a(s, t) { ketukDia(t, 2.4 + s * 0.2); GE.diam(sarmin, t, { asal: [-1.55, -7.95], arah: 0.3 }); muka(sarmin, "kalem", "melongo", seg(s, 0.3, 0.8)); sarmin.st.kedipManual = 0; sarmin.lihat(T.pojokS);
        lele({ mode: "berebut", n: 26, pusat: T.pojokS, r: 0.65, y: AIR, batas: bS, kuat: 0.35, gendut: true }, tenangS(30)); },
      c: dorong([-0.5, 0.42, -4.2], [-0.55, 0.42, -4.3], [-1.35, 0.3, -6.9], [-1.4, 0.4, -7.0], 30, 32) },
    // 17 "Lama-lama, dia lewat aja, lelenya ngikutin."
    { t: 47.45, n: "17 LEBAR Dia berjalan di tepi kolam, lele mengekor", w: "siang", m: "cerah", subjek: () => dia, lebar: true,
      a(s, t) { dia.root.visible = true; Gerak.jalan(dia, s, { asal: [-4.0, -4.15], arah: P / 2, gaya: "santai" }); muka(dia, "senyumTipis"); dia.lihat(v3(dia.root.position.x - 0.3, -0.2, -5.0));
        const t0 = t - s; lele({ mode: "ngekor", n: 26, pusat: (q) => v3(-4.0 + vJ * Math.max(0, q - t0), 0, -4.85), y: AIR, batas: bS, gendut: true }, tenangS(40)); },
      c: (s, u) => ({ p: v3(-2.3 + vJ * s, 1.5, -6.9), l: v3(-4.0 + vJ * s, 0.3, -4.5), mm: 27 }) },
    // 18 "Tukang galon ketawa lagi." / GALON: "Lelenya lebih kenal dia, Pak."
    { t: 50.65, n: "18 DIALOG tukang galon tertawa di motor, Pak Sarmin di latar", w: "siang", m: "cerah", subjek: () => galon, bicara: () => galon, luncur: false,
      a(s, t) { galonTiba(s + 2.4, { tToleh: 2.5, tBicara: [2.4 + 1.98, 2.4 + 4.02] }); if (s < 2.0) { galon.st.bicara = 0.9; muka(galon, "ketawa"); }
        GE.diam(sarmin, t, { asal: [-1.0, -3.7], arah: -0.1 }); muka(sarmin, "kalem", "heran", 0.8); sarmin.lihat(kp(galon)); },
      c: dorong([-0.95, 1.38, 2.75], [-1.05, 1.38, 2.55], [-1.7, 1.05, 0.0], [-1.7, 1.08, 0.0], 30, 32) },
    // 19 "Suatu malam, Pak Sarmin ngintip dari jendela."
    { t: 54.89, n: "19a MALAM Pak Sarmin mengintip dari jendela (ikon !)", w: "malam", m: "malam", subjek: () => sarmin,
      a(s, t) { lampuIntip.intensity = 1.0; GE.intip(sarmin, t, t - 54.89, { jendela: JENDELA, kantuk: seg(t, 57.9, 58.8), antuk: 4.25, ke: T.kolamD }); },
      c: tetap([-2.45, 1.7, -7.3], [-2.75, 1.6, -10.2], 34) },
    { t: 56.6, n: "19b MALAM yang diintip: Dia mencangkul kolamnya sendiri", w: "malam", m: "malam",  luncur: false, subjek: () => dia,
      a(s, t) { GE.cangkul(dia, t, s + 0.3, cangkul, { asal: [2.3, -6.2], arah: 0.35, lantai: -1.6 }); muka(dia, "fokus"); dia.lihat(v3(2.6, -1.6, -5.2)); },
      c: dorong([2.55, 0.35, -4.6], [2.5, 0.3, -4.75], [2.3, -0.75, -6.2], [2.3, -0.75, -6.2], 30, 32) },
    // 20 "Jam dua, ketiduran."
    { t: 57.7, n: "20 MALAM close: mengantuk, kepala terantuk kusen", w: "malam", m: "malam", luncur: false, subjek: () => sarmin,
      a(s, t) { lampuIntip.intensity = 1.0; GE.intip(sarmin, t, t - 54.89, { jendela: JENDELA, kantuk: seg(t, 57.9, 58.8), antuk: 4.25, ke: T.kolamD }); },
      c: dorong([-2.55, 1.62, -8.15], [-2.58, 1.6, -8.35], [-2.79, 1.5, -10.2], [-2.79, 1.5, -10.2], 36, 38) },
    // 21 "Paginya, kolam dia digali makin dalam."
    { t: 59.5, n: "21 BARANG pagi: kolam Dia digali makin dalam, tanah galian + cangkul", w: "pagi", m: "cerah", sisip: true, lebar: true,
      a(s, t) { lele(tenangS(50)); },
      c: dorong([1.8, 2.8, -2.4], [2.0, 2.45, -3.0], [3.3, -1.0, -6.2], [3.4, -1.1, -6.3], 24, 26) },
    // 22 "Dan bebek Pak Sarmin, tidur di pinggirnya."
    { t: 62.12, n: "22 RENDAH enam bebek tidur di bibir kolam Dia, satu melek", w: "pagi", m: "cerah", sisip: true, lebar: true,
      a(s, t) { bebekTidur(t, s, seg(s, 1.3, 1.6) * (1 - seg(s, 2.1, 2.3))); },
      c: dorong([0.25, 0.9, -2.7], [0.4, 0.85, -2.85], [2.0, 0.05, -4.25], [2.05, 0.05, -4.25], 28, 30) },
    // 23 "Pak Sarmin nyerah." / PAK SARMIN: "Ya udah, cuma dikasih makan. Bulan depan juga saya panen."
    { t: 64.5, n: "23a ORANG Pak Sarmin nyerah (mata spiral, keringat)", w: "siang", m: "cerah", subjek: () => sarmin, luncur: false,
      a(s, t) { GE.nyerahSombong(sarmin, t, s, { asal: [-1.9, -3.5], arah: 0.15, ke: v3(-1.7, 1.15, -1.75) }); lele(tenangS(60)); },
      c: dorong([-1.75, 1.15, -2.0], [-1.77, 1.15, -2.2], [-1.9, 0.95, -3.5], [-1.9, 1.0, -3.5], 26, 28) },
    { t: 66.2, n: "23b DIALOG Pak Sarmin bersedekap sombong", w: "siang", m: "cerah", subjek: () => sarmin, bicara: () => sarmin,
      a(s, t) { GE.nyerahSombong(sarmin, t, s + 1.7, { asal: [-1.9, -3.5], arah: 0.15, ke: v3(-1.73, 1.18, -2.05) }); sarmin.J.kepala.rotation.x -= 0.06 * seg(s, 1.9, 2.3); lele(tenangS(60)); },
      c: dorong([-1.73, 1.18, -2.05], [-1.75, 1.18, -2.2], [-1.9, 1.1, -3.5], [-1.9, 1.1, -3.5], 30, 32) },
    // 24 "Seminggu sebelum panen, kali meluap. Kayak tiap tahun."
    { t: 70.3, n: "24 MALAM HUJAN kali meluap ke pekarangan (potong keras)", w: "malam", m: "hujan", sisip: true, lebar: true, hujan: 1,
      a(s, t) { const k = seg(s, 0.2, 3.5); S.air({ kali: lerp(-0.35, 0, k), banjir: k > 0.55 ? lerp(0.0, 0.1, (k - 0.55) / 0.45) : null }); S.sampah("banjir"); },
      c: dorong([8.6, 1.5, -1.9], [8.5, 1.35, -2.6], [8.4, -0.55, -12.0], [8.3, -0.5, -12.0], 26, 28) },
    // 25 "Paginya, dua kolam jadi satu."
    { t: 73.9, n: "25 WOW tinggi: banjir rata, dua kolam jadi satu, Pak Sarmin selutut", w: "mendung", m: "redup", hujan: 0.35, lebar: true, subjek: () => sarmin,
      a(s, t) { GE.diam(sarmin, t, { asal: [-0.25, -6.6], arah: 0.15 }); muka(sarmin, "cemas"); sarmin.lihat(v3(-1.5, 0.2, -6.0)); },
      c: dorong([1.3, 2.3, 0.6], [1.1, 1.9, 0.1], [-0.5, 0.1, -7.6], [-0.4, 0.1, -7.4], 24, 25) },
    // 26 "Pak Sarmin ngetuk ember. Diem."
    { t: 76.1, n: "26 ORANG Pak Sarmin mengetuk ember panik, air diam", w: "mendung", m: "redup", hujan: 0.35, subjek: () => sarmin,
      a(s, t) { GE.ketukPanik(sarmin, t, s, emberS, { asal: [-1.6, -4.1], arah: P - 0.4, tToleh: 99, ke: v3(2.4, 0.3, -5.8) }); },
      c: tetap([0.9, 1.2, -5.1], [-1.6, 0.95, -4.1], 34) },
    // 27 "Dia ngetuk tiga kali. Airnya langsung bergolak."
    { t: 78.2, n: "27a ORANG Dia mengetuk ember tiga kali di tengah banjir", w: "mendung", m: "redup", hujan: 0.35, subjek: () => dia, luncur: false,
      a(s, t) { GE.ketukPanik(sarmin, t, s + 2.1, emberS, { asal: [-1.6, -4.1], arah: P - 0.4, tToleh: 99, ke: v3(2.4, 0.3, -5.8) });
        GE.ketukBerdiri(dia, t, s, emberD, { asal: [3.0, -4.0], arah: P + 0.3, ketuk: [0.6, 0.95, 1.3], ke: v3(2.4, 0, -5.8) }); },
      c: dorong([2.72, 1.28, -5.7], [2.76, 1.25, -5.5], [3.0, 1.0, -4.0], [3.0, 1.02, -4.0], 32, 34) },
    { t: 79.75, n: "27b LEBAR air sisi Dia bergolak, Pak Sarmin menoleh kaget di latar", w: "mendung", m: "redup", hujan: 0.35, lebar: true, subjek: () => sarmin, luncur: false,
      a(s, t) { GE.ketukPanik(sarmin, t, s + 3.65, emberS, { asal: [-1.6, -4.1], arah: P - 0.4, tToleh: 3.75, ke: v3(2.4, 0.3, -5.8) });
        GE.ketukBerdiri(dia, t, s + 1.55, emberD, { asal: [3.0, -4.0], arah: P + 0.3, ketuk: [0.6, 0.95, 1.3], ke: v3(2.4, 0, -5.8) });
        lele({ mode: "bergolak", n: Math.round(35 + 45 * seg(s, 0, 0.5)), pusat: v3(2.4, 0, -5.8), r: 1.45, y: 0.28, kuat: 0.4 + 0.6 * seg(s, 0, 0.5) }); },
      c: dorong([4.6, 1.5, -7.0], [4.45, 1.45, -6.8], [-0.8, 0.6, -4.4], [-0.8, 0.65, -4.4], 28, 30) },
    // 28 "Banjir surut. Kolam Pak Sarmin, sepi. Kolam dia, penuh lele." / GALON: "Beneran turun dari langit, Mas."
    { t: 81.2, n: "28a BUKTI surut: kamera naik dari jalan, kolam Pak Sarmin sepi", w: "pagi", m: "cerah", lebar: true, sisip: true,
      a(s, t) { GE.diam(sarmin, t, { asal: [-0.1, -3.85], arah: P - 0.5 }); lele({ mode: "bergolak", n: 90, pusat: T.kolamD, r: 1.9, y: AIR2, kuat: 0.5, batas: bD }, { mode: "tenang", n: 110, pusat: T.kolamD, r: 1.9, y: AIR2, batas: bD }); },
      c: dorong([0, 2.2, 0.9], [0, 3.1, 0.6], [-1.8, -0.4, -6.2], [1.6, -0.4, -6.2], 22, 22) },
    { t: 84.0, n: "28b ORANG Pak Sarmin melongo, kolam Dia penuh lele", w: "pagi", m: "cerah", subjek: () => sarmin,
      a(s, t) { sarmin.root.visible = true; sarmin.st.kedipManual = 0; GerakX.gestur(sarmin, t, "melongo", seg(s, 0.1, 0.5), { asal: [-0.1, -3.85], arah: P - 0.5 }); muka(sarmin, "kalem", "melongo", seg(s, 0.1, 0.4)); sarmin.lihat(T.kolamD);
        lele({ mode: "bergolak", n: 90, pusat: T.kolamD, r: 1.9, y: AIR2, kuat: 0.5, batas: bD }, { mode: "tenang", n: 110, pusat: T.kolamD, r: 1.9, y: AIR2, batas: bD }); },
      c: tetap([1.3, 1.15, -5.5], [-0.1, 0.95, -3.85], 34) },
    { t: 85.7, n: "28c DIALOG tukang galon menunjuk langit lalu kolam", w: "pagi", m: "cerah", subjek: () => galon, bicara: () => galon, luncur: false,
      a(s, t) { galonTiba(s + 2.4, { tToleh: 2.5, tBicara: [2.4 + 0.22, 2.4 + 1.96], tTunjuk: 2.4 + 0.45 }); },
      c: dorong([-1.15, 1.35, 2.55], [-1.2, 1.37, 2.4], [-1.9, 1.25, 0.35], [-1.9, 1.3, 0.35], 32, 34) },
    // 29 "Dia senyum. Di tangannya, ember biru."
    { t: 87.88, n: "29a ORANG Dia senyum tipis memegang ember biru", w: "pagi", m: "cerah", subjek: () => dia, luncur: false,
      a(s, t) { GE.berdiriEmber(dia, t, emberD, { asal: [1.2, -3.6], arah: 0.25 }); muka(dia, "senyumTipis"); dia.lihat(v3(1.48, 1.05, -1.8)); lele({ mode: "bergolak", n: 70, pusat: T.kolamD, r: 1.9, y: AIR2, kuat: 0.45, batas: bD }, { mode: "tenang", n: 90, pusat: T.kolamD, r: 1.9, y: AIR2, batas: bD }); },
      c: dorong([1.55, 1.1, -1.25], [1.5, 1.1, -1.6], [1.2, 0.95, -3.6], [1.2, 1.0, -3.6], 34, 38) },
    { t: 89.5, n: "29b SISIP tangan menggenggam gagang ember biru", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { GE.berdiriEmber(dia, t, emberD, { asal: [1.2, -3.6], arah: 0.25 }); muka(dia, "senyumTipis"); dia.lihat(v3(1.48, 1.05, -1.8)); },
      c: (s, u) => { emberD.updateMatrixWorld(true); const e = emberD.localToWorld(v3(0, 0.2, 0)); return { p: e.clone().add(v3(-0.6, 0.24, 0.72)).lerp(e, 0.1 * ss(u)), l: e.clone().add(v3(0, 0.12, 0)), mm: 36 }; } },   // dari sisi kanan-depan Dia: tangan & gagang jelas, paha tak menutupi
    // 30 "Konon, ikan bisa diajari bunyi. Tiap habis ketukan dikasih makan, ketukannya jadi panggilan. Di Jepang, ikan laut dipanggil pulang pakai bunyi."
    { t: 90.62, n: "30a SISIP ketukan di kolam Dia, lele menyembul", w: "pagi", m: "cerah", sisip: true, luncur: false,
      a(s, t) { GE.jongkokEmber(dia, t, s, Object.assign({ ember: emberD, kolam: POJOK_D, tabur: null, ketuk: [0.8, 1.15, 1.5] }, DIA_JK2));
        lele({ mode: "berebut", n: 8 + Math.round(22 * seg(s, 1.0, 1.8)), pusat: POJOK_D, r: 0.7, y: AIR2, batas: bD, kuat: 0.3 + 0.7 * seg(s, 1.0, 1.8) }, { mode: "tenang", n: 80, pusat: T.kolamD, r: 1.6, y: AIR2, batas: bD }); },
      c: (s, u) => { const c = dekatEmber(0.75, 0.3, -0.35, 32)(); c.p.lerp(c.l, 0.1 * ss(u)); return c; } },
    { t: 93.0, n: "30b ORANG Dia mengetuk lalu menabur, lele berebut", w: "pagi", m: "cerah", subjek: () => dia,
      a(s, t) { GE.jongkokEmber(dia, t, s, Object.assign({ ember: emberD, kolam: POJOK_D, tabur: 2.3, ketuk: [0.15, 0.45, 0.75] }, DIA_JK2));
        PL.tabur(s, [{ t0: 2.3, dari: RL(dia, -0.22, 0.62, 0.72), ke: POJOK_D, r: 0.45, n: 50, y: AIR2 }]);
        lele({ mode: "berebut", n: 30, pusat: POJOK_D, r: 0.7, y: AIR2, batas: bD, kuat: 0.6 + 0.4 * seg(s, 2.6, 3.0) }, { mode: "tenang", n: 80, pusat: T.kolamD, r: 1.6, y: AIR2, batas: bD }); },
      c: dorong([1.3, 1.0, -5.75], [1.35, 0.98, -5.5], [1.55, 0.5, -4.0], [1.55, 0.5, -4.0], 30, 32) },
    { t: 96.1, n: "30c KILAS teluk Jepang: bunyi pelampung, ikan berbondong pulang", w: "siang", m: "cerah", sisip: true, lebar: true,
      a(s, t) { TL.aktif(true); TL.bunyi(96.1); TL.ikan.atur([{ mode: "datang", n: 140, pusat: TL.T.pelampung, r: 1.6, y: 0, tAwal: 95.6, durasi: 2.6, jauh: 9, arah: 2.4, dalam: 0.9 }]); },
      c: dorong([2.4, 3.4, 2.6], [2.1, 3.1, 2.1], [-0.9, -0.8, -4.6], [-0.9, -0.8, -4.6], 24, 26) },
    // 31 "Kolam dia dikuras dan digali, biar lelenya nggak balik."
    { t: 98.6, n: "31a KILAS kolam dikuras", w: "siang", m: "kilas", sisip: true, lebar: true, luncur: false,
      a(s, t) { setDia("kering"); lele(tenangS(60)); },
      c: dorong([2.4, 2.5, -2.5], [2.4, 2.3, -2.8], [2.4, -0.9, -6.1], [2.4, -0.9, -6.1], 24, 25) },
    { t: 99.75, n: "31b KILAS Dia menggali kolamnya", w: "siang", m: "kilas", lebar: true, subjek: () => dia, luncur: false,
      a(s, t) { setDia("galian"); GE.cangkul(dia, t, s + 0.2, cangkul, { asal: [2.3, -6.2], arah: 0.35, lantai: -1.6 }); muka(dia, "fokus"); dia.lihat(v3(2.6, -1.6, -5.2)); },
      c: dorong([2.0, 2.6, -2.5], [2.1, 2.45, -2.8], [2.5, -1.0, -6.1], [2.5, -1.0, -6.1], 26, 27) },
    { t: 100.75, n: "31c lelenya nggak balik: kolam Dia penuh", w: "siang", m: "cerah", sisip: true, lebar: true, luncur: false,
      a(s, t) { lele({ mode: "bergolak", n: 90, pusat: T.kolamD, r: 1.9, y: AIR2, kuat: 0.5, batas: bD }, { mode: "tenang", n: 110, pusat: T.kolamD, r: 1.9, y: AIR2, batas: bD }); },
      c: dorong([2.3, 2.2, -2.6], [2.3, 2.0, -2.9], [2.3, -0.3, -6.0], [2.3, -0.3, -6.0], 26, 28) },
    // 32 "Dua ribu lele ikut pindah. Lima juta, sekali banjir. Modalnya, segenggam pelet tiap sore."
    { t: 101.77, n: "32a ANGKA lebar kolam Dia penuh lele", w: "siang", m: "cerah", sisip: true, lebar: true,
      teks: [[0.15, 1.75, "2.000 EKOR<br>≈ 250 KG"], [1.75, 3.5, "250 KG × Rp20.000<br>= Rp5 JUTA"]],
      a(s, t) { GE.berdiriEmber(dia, t, emberD, { asal: [3.9, -3.85], arah: P + 0.5 }); muka(dia, "senyumTipis"); dia.lihat(T.kolamD); lele({ mode: "bergolak", n: 110, pusat: T.kolamD, r: 1.9, y: AIR2, kuat: 0.5, batas: bD }, { mode: "tenang", n: 140, pusat: T.kolamD, r: 1.9, y: AIR2, batas: bD }); },
      c: dorong([4.9, 3.0, -1.2], [4.3, 2.6, -1.8], [2.3, -0.3, -6.0], [2.2, -0.3, -6.0], 24, 25) },
    { t: 105.3, n: "32b SISIP senja: segenggam pelet ditabur", w: "senja", m: "senja", sisip: true,
      a(s, t) { GE.jongkokEmber(dia, t, s, Object.assign({ ember: emberD, kolam: POJOK_D, tabur: 1.2, ketuk: [9, 9.3, 9.6] }, DIA_JK2));
        PL.tabur(s, [{ t0: 1.2, dari: RL(dia, -0.22, 0.62, 0.72), ke: POJOK_D, r: 0.4, n: 40, y: AIR2 }]);
        lele({ mode: "berebut", n: 26, pusat: POJOK_D, r: 0.6, y: AIR2, batas: bD, kuat: 0.4 + 0.6 * seg(s, 1.6, 2.0) }); },
      c: dorong([1.4, 0.82, -5.65], [1.42, 0.8, -5.5], [1.55, 0.55, -4.2], [1.55, 0.55, -4.2], 28, 30) },
    // 33 "Itulah kenapa dia cuma ngasih makan lele tetangga. Yang dia cicil… lelenya."
    { t: 107.68, n: "33 AKHIR Dia mengetuk ember di kolamnya, push-in lambat", w: "senja", m: "senja", subjek: () => dia,
      a(s, t) { GE.ketukBerdiri(dia, t, s, emberD, { asal: [1.6, -4.0], arah: P, ketuk: [1.95, 2.3, 2.65], ke: v3(1.5, 1.2, -6.0) });
        lele({ mode: "berebut", n: 6 + Math.round(24 * seg(s, 2.0, 2.8)), pusat: v3(1.6, 0, -4.95), r: 0.6, y: AIR2, batas: bD, kuat: 0.3 + 0.7 * seg(s, 2.0, 2.8) }, { mode: "tenang", n: 90, pusat: T.kolamD, r: 1.6, y: AIR2, batas: bD }); },
      c: dorong([1.45, 1.3, -6.3], [1.5, 1.25, -5.55], [1.6, 1.05, -4.0], [1.6, 1.1, -4.0], 34, 36) },
    // 34 "Oh iya, bebek Pak Sarmin juga ikut pindah. Bebeknya hafal tiga ketukan."
    { t: 112.64, n: "34 PENUTUP bebek berbaris masuk kolam Dia, Pak Sarmin melongo di latar", w: "senja", m: "senja", lebar: true, sisip: true, luncur: false,
      a(s, t) { GE.bebekBaris(BB, t, s + 3.4, [v3(-1.2, 0, -3.35), v3(0.2, 0, -3.6), v3(1.1, 0, -3.95), v3(1.45, 0, -4.4)], { v: 0.7, jarak: 0.45, air: { y: AIR2, ke: v3(1.7, 0, -6.9) } });
        GE.ketukBerdiri(dia, t, s, emberD, { asal: [1.6, -7.85], arah: 0, ketuk: [0.75, 1.05, 1.35, 3.6, 3.9, 4.2], ke: v3(1.6, 0, -6.0) });
        GE.diam(sarmin, t, { asal: [-0.5, -8.4], arah: 0.3 }); sarmin.st.kedipManual = 0; muka(sarmin, "kalem", "melongo", seg(s, 0.4, 0.9)); sarmin.lihat(v3(1.4, 0, -4.6));
        lele({ mode: "berebut", n: 22, pusat: v3(1.6, 0, -7.0), r: 0.7, y: AIR2, batas: bD, kuat: 0.6 }, { mode: "tenang", n: 80, pusat: T.kolamD, r: 1.6, y: AIR2, batas: bD }); },
      c: dorong([0.5, 1.15, -2.6], [2.2, 1.15, -2.75], [-0.5, 0.35, -3.6], [1.45, 0.35, -5.3], 30, 30) }
  ];
  const DUR = 117.5;

  // ---------------- lipsinkron penutur dialog (Pak Sarmin & tukang galon) ----------------
  const KATA = window.KATA_KETUK, BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_KETUK }), PENUTUR = [[sarmin, "Pak Sarmin"], [galon, "Tukang galon"]];
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}.ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}"; document.head.appendChild(css);

  // ---------------- keadaan dunia per waktu cerita ----------------
  let dia0 = "";
  function setDia(m) { if (m !== dia0) { S.dia(m); dia0 = m; } }
  const EFEK = [
    { t: 15.5, d: 1.6, jenis: "ikon", teks: "?", di: () => [{ p: kp(sarmin), r: 0.32 }], sisi: 1 },
    { t: 35.55, d: 1.3, jenis: "ikon", teks: "HEHE", di: () => [{ p: kp(galon), r: 0.32 }], sisi: 1 },
    { t: 55.7, d: 1.0, jenis: "ikon", teks: "!", di: () => [{ p: kp(sarmin), r: 0.32 }], sisi: 1 },
    { t: 64.75, d: 1.4, jenis: "ikon", teks: "keringat", di: () => [{ p: kp(sarmin), r: 0.32 }], sisi: -1 },
    { t: 80.15, d: 1.0, jenis: "ikon", teks: "!", di: () => [{ p: kp(sarmin), r: 0.3 }], sisi: -1 }
  ];
  K.mulai({
    nama: "KetukEmber", DUR, SHOT, BENDA, KATA, EFEK, LUNCUR: 0.55, SUB: { kata: 2, kapital: false },
    env: ["siang", "senja", "pagi", "mendung", "malam"], flash: [[70.3, 0.25]],
    GRADE: { redup: { sat: 0.92, kon: 1.04, suhu: -0.02, exp: 1.02, vig: 0.22 }, senja: { sat: 1.1, kon: 1.05, suhu: 0.1, exp: 1.03, vig: 0.26 } },
    KUNING: new Set(["LELE", "EMBER", "BIRU", "TETANGGA", "KOSONG", "DIKURAS", "LANGIT", "KENYANG", "TIGA", "DIGALI", "BANJIR", "MELUAP", "BERGOLAK", "SEPI", "PENUH", "BUNYI", "PANGGILAN", "LELENYA", "PANEN", "PELET", "GENDUT-GENDUT", "KETUKAN"]),
    reset(t, sh) {
      lampuIntip.intensity = 0; PL.sembunyi(); GE.lepasKlip(sarmin); L.atur([]); TL.aktif(false); TL.bunyi(null); TL.ikan.atur([]);
      for (const k of K.TOKOH) k.st.bicara = 0;
      setDia(t < 23.1 ? "keruh" : t < 54.8 ? "kering" : t < 70.3 ? "galian" : "keruh");
      if (t < 70.3) { S.air({ kali: -0.75, banjir: null, sarmin: AIR }); S.sampah("mati"); }
      else if (t < 73.9) { S.air({ kali: -0.35, banjir: null, sarmin: AIR }); S.sampah("banjir"); }
      else if (t < 81.2) { S.air({ kali: 0, banjir: 0.28 }); S.sampah("banjir"); }
      else { S.air({ kali: -0.75, banjir: null, sarmin: AIR2, dia: AIR2 }); S.sampah("kolamSarmin"); }
    },
    setelahAksi(t) { S.update(t); L.update(t); TL.update(t); },
    awal: 1.2
  });
})();
