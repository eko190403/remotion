/* LAB GERAK "KETUK EMBER" — uji gerak & ekspresi per karakter sebelum adegan final (gerak dari gerak-ember.js, dipakai sama persis di adegan).
   node cuplik.js "Ketuk Ember/Lab_Gerak.html" LabGerak <detik...>   — daftar kartu & detik mulai: window.LabGerak.KARTU */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene } = K, P = Math.PI, GE = GerakEmber, { muka, seg, ss, lerp, RL } = GE;
  K.R.localClippingEnabled = true;   // bidang klip (Pak Sarmin mengintip di jendela)
  const S = SetKolam.buat(K), T = S.T, L = Lele.buat(scene, { n: 300 }), PL = GE.Pelet(scene, 260);
  const dia = K.tk("dia_caping"), sarmin = K.tk("pak_sarmin"), galon = K.tk("tukang_galon");
  const emberD = PropLele.emberPelet({ isi: 0.6 }), emberS = PropLele.emberPelet({ isi: 0.8, warna: "#2f8f4e" }); scene.add(emberD, emberS);
  const cangkul = Properti.cangkul(); scene.add(cangkul);
  const motor = Properti.motorMatic({ warna: "#d83a2a" }); PropLele.rakGalon(motor); scene.add(motor);
  const BB = [0, 1, 2, 3, 4, 5].map((i) => { const b = Hewan.bebek({ fase: i * 0.37, warna: ["#f6f2e8", "#f2ece0", "#f6f2e8", "#efe8d8", "#f6f2e8", "#f4efe4"][i], sayap: i === 3 ? "#d8ccb4" : null }); scene.add(b.root); return b; });
  const bS = [S.kolamS.x0, S.kolamS.x1, S.kolamS.z0, S.kolamS.z1], bD = [S.kolamD.x0, S.kolamD.x1, S.kolamD.z0, S.kolamD.z1];
  const LANTAI_TERAS = 0.36, JENDELA = { x: -3.8 + 4.6 * 0.22, y: 1.35, z: -12.5 + 2.25, lebar: 1.1 };
  const karungObj = (() => { let o = null; S.grup.traverse((x) => { if (!o && x.userData && x.userData.tinggi != null) o = x; }); return o; })();
  const kp = (k) => k.posisi("kepala");
  const normal = () => { lampuIntip.intensity = 0; emberD.visible = emberS.visible = cangkul.visible = motor.visible = false; BB.forEach((b) => (b.root.visible = false)); PL.sembunyi(); GE.lepasKlip(sarmin);
    S.dia("keruh"); S.air({ kali: -0.75, banjir: null, sarmin: T.airNormal, dia: T.airNormal }); S.sampah("mati"); L.atur([]); };

  const lampuIntip = new THREE.PointLight(0xbfd0ff, 0, 2.2, 2); lampuIntip.position.set(-2.75, 1.75, -9.55); scene.add(lampuIntip);
  const KARTU = [], kartu = (d, n, w, m, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w, m, sisip: true, lebar: true, a: (s, tt) => { normal(); a(s, tt); }, c }, o || {})); return t; };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm });
  const dorong = (p0, p1, l0, l1, mm0, mm1) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 || mm0, ss(u)) });

  // Dia jongkok di bibir depan kolam Pak Sarmin dekat pojok pematang, menghadap kolam (−Z)
  const DIA_JK = { asal: [-0.62, -3.85], arah: P };

  // G1 Dia: raup pelet → tabur → ketuk ember tiga kali (inti hook & penutup)
  const tG1 = kartu(4.6, "G1 Dia jongkok: raup pelet, tabur, ketuk ember 3×", "siang", "cerah", (s, tt) => {
    const o = GE.jongkokEmber(dia, tt, s, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: 1.25, ketuk: [2.75, 3.1, 3.45] }, DIA_JK));
    const lp = RL(dia, -0.22, 0.62, 0.72); PL.tabur(s, [{ t0: 1.25, dari: lp, ke: T.pojokS, r: 0.45, n: 46, y: T.airNormal }]);
    L.atur([{ mode: "berebut", n: s > 1.8 ? 30 : 8, pusat: T.pojokS, r: 0.7, y: T.airNormal, batas: bS, kuat: s > 1.8 ? 1 : 0.3 }, { mode: "tenang", n: 70, pusat: T.kolamS, r: 1.7, y: T.airNormal, batas: bS }]);
    GE.muka(dia, "senyumTipis"); },
    tetap([-1.75, 1.05, -6.4], [-0.75, 0.55, -4.3], 30));
  // G1b close-up tangan: ketukan (buku jari di dinding ember)
  kartu(3, "G1b Close-up tangan Dia mengetuk ember (pose tangan)", "siang", "cerah", (s, tt) => {
    GE.jongkokEmber(dia, tt, s + 2.2, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: null, ketuk: [2.75, 3.1, 3.45] }, DIA_JK)); GE.muka(dia, "senyumTipis");
    L.atur([{ mode: "berebut", n: 30, pusat: T.pojokS, r: 0.7, y: T.airNormal, batas: bS }]); },
    () => { emberD.updateMatrixWorld(true); const e = emberD.localToWorld(v3(0, 0.2, 0)); return { p: e.clone().add(v3(0.72, 0.28, -0.22)), l: e.clone().add(v3(0.06, 0, 0)), mm: 34 }; });
  // G2 Dia berdiri memegang ember biru, senyum tipis (callback)
  kartu(3, "G2 Dia berdiri memegang ember biru, senyum tipis", "siang", "cerah", (s, tt) => {
    GE.berdiriEmber(dia, tt, emberD, { asal: [1.2, -3.6], arah: 0.25 }); GE.muka(dia, "senyumTipis"); dia.lihat(v3(1.48, 1.05, -1.8)); },
    dorong([1.5, 1.05, -1.6], [1.45, 1.05, -2.0], [1.2, 0.85, -3.6], [1.2, 0.95, -3.6], 40, 46));
  // G3 Dia mencangkul di kolam galian (malam, siluet samar)
  kartu(3, "G3 Malam: Dia mencangkul kolam sendiri (siluet)", "malam", "malam", (s, tt) => { S.dia("galian");
    GE.cangkul(dia, tt, s, cangkul, { asal: [2.3, -6.2], arah: 0.35, lantai: -1.6 }); GE.muka(dia, "fokus"); dia.lihat(v3(2.6, -1.6, -5.2)); },
    tetap([2.55, 0.35, -4.6], [2.3, -0.75, -6.2], 30));
  // G4 Pak Sarmin heran di teras (ikon ?)
  const tG4 = kartu(3, "G4 Pak Sarmin heran di teras, menyipit (ikon ?)", "siang", "cerah", (s, tt) => {
    GE.diam(sarmin, tt, { asal: [-2.6, -9.3], arah: 0.15, lantai: LANTAI_TERAS }); GerakLucu.toleh(sarmin, s - 0.3, T.pojokS, { maks: 0.6 }); sarmin.J.kepala.rotation.z += 0.16 * seg(s, 0.4, 0.8);
    GE.muka(sarmin, "kalem", "heran", seg(s, 0.3, 0.7)); sarmin.lihat(T.pojokS); GE.bicara(sarmin, s, 1.2, 2.6);
    GE.jongkokEmber(dia, tt, 3.0, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: null }, DIA_JK)); GE.muka(dia, "senyumTipis"); },
    dorong([-2.25, 1.35, -6.9], [-2.3, 1.35, -7.3], [-2.6, 1.2, -9.3], [-2.6, 1.25, -9.3], 40, 46));
  // G5 tunjuk → urung → garuk kepala (dilema)
  kartu(3.2, "G5 Pak Sarmin menunjuk, urung, menggaruk kepala (dilema)", "siang", "cerah", (s, tt) => {
    GE.tunjukUrung(sarmin, tt, s, { asal: [-2.1, -3.75], arah: 1.88, ke: kp(dia), garuk: "L" }); GE.bicara(sarmin, s, 0.25, 0.95);
    GE.jongkokEmber(dia, tt, 3.0, Object.assign({ ember: emberD, kolam: T.pojokS, tabur: null }, DIA_JK)); GE.muka(dia, "senyumTipis"); },
    tetap([-0.9, 1.2, -6.6], [-1.45, 0.85, -3.85], 30));
  // G6 tabur menantang di pojok kolam, lele melahap
  kartu(3, "G6 Pak Sarmin menabur pelet banyak, menantang", "siang", "cerah", (s, tt) => {
    const o = GE.taburMenantang(sarmin, tt, s, emberS, { asal: [-2.2, -4.05], arah: P - 0.2, ke: T.kolamS });
    PL.tabur(s, o.lepasT.map((t0) => ({ t0, dari: o.lepasP, ke: v3(-2.3, 0, -5.6), r: 0.9, n: 70, y: T.airNormal })));
    L.atur([{ mode: "berebut", n: 50, pusat: v3(-2.3, 0, -5.7), r: 0.9 * seg(s, 0.9, 1.6) + 0.2, y: T.airNormal, batas: bS, kuat: seg(s, 1.0, 1.6) }, { mode: "tenang", n: 50, pusat: T.kolamS, r: 1.6, y: T.airNormal, batas: bS }]); },
    tetap([-0.6, 1.15, -6.0], [-2.0, 0.8, -4.4], 30));
  // G6b menepuk karung pelet di teras, puas
  kartu(3, "G6b Pak Sarmin menepuk karung pelet, puas", "siang", "cerah", (s, tt) => {
    GE.tepukKarung(sarmin, tt, s, karungObj, { asal: [-1.45, -9.72], arah: 0.3, lantai: LANTAI_TERAS }); sarmin.lihat(v3(-0.7, 1.25, -7.6)); },
    tetap([-1.0, 1.3, -7.5], [-1.7, 0.95, -9.7], 34));
  // G7 malam: mengintip dari jendela → mengantuk → terantuk kusen → kaget
  kartu(5, "G7 Malam: Pak Sarmin mengintip di jendela, ketiduran, terantuk", "malam", "malam", (s, tt) => {
    lampuIntip.intensity = 1.0; GE.intip(sarmin, tt, s, { jendela: JENDELA, kantuk: seg(s, 1.0, 2.8), antuk: 3.4, ke: T.kolamD }); S.dia("galian");
    GE.cangkul(dia, tt, s, cangkul, { asal: [2.6, -6.0], arah: -0.5 }); },
    tetap([-2.45, 1.7, -7.3], [-2.75, 1.6, -10.2], 34));
  // G8 nyerah (mata spiral) → sombong "Bulan depan juga saya panen"
  const tG8 = kartu(3.6, "G8 Pak Sarmin nyerah (mata spiral) → bersedekap sombong", "siang", "cerah", (s, tt) => {
    GE.nyerahSombong(sarmin, tt, s, { asal: [-1.9, -3.5], arah: 0.15, ke: v3(-1.7, 1.15, -1.75) }); GE.bicara(sarmin, s, 2.1, 3.4); },
    dorong([-1.75, 1.15, -2.0], [-1.77, 1.15, -2.2], [-1.9, 0.95, -3.5], [-1.9, 1.0, -3.5], 26, 28));
  // G9 banjir: ketuk panik, lalu menoleh kaget ke sisi Dia
  kartu(3.6, "G9 Banjir: Pak Sarmin mengetuk ember panik → menoleh kaget", "mendung", "redup", (s, tt) => {
    S.air({ banjir: 0.28 }); S.sampah("banjir"); GE.ketukPanik(sarmin, tt, s, emberS, { asal: [-1.6, -5.6], arah: P - 0.4, tToleh: 2.4, ke: v3(2.4, 0.3, -5.8) });
    L.atur(s > 2.2 ? [{ mode: "bergolak", n: 150, pusat: v3(2.4, 0, -5.8), r: 1.25, y: 0.28, kuat: 1 }] : []); },
    tetap([0.9, 1.2, -6.6], [-1.6, 0.95, -5.6], 34));
  // G10 melongo di pematang
  kartu(3, "G10 Pak Sarmin melongo di pematang", "pagi", "cerah", (s, tt) => {
    sarmin.root.visible = true; sarmin.st.kedipManual = 0; GerakX.gestur(sarmin, tt, "melongo", seg(s, 0.2, 0.6), { asal: [-0.1, -3.85], arah: P - 0.5 }); GE.muka(sarmin, "kalem", "melongo", seg(s, 0.2, 0.5)); sarmin.lihat(T.kolamD);
    L.atur([{ mode: "bergolak", n: 200, pusat: T.kolamD, r: 1.6, y: -0.2, kuat: 0.55, batas: bD }]); S.air({ sarmin: -0.2, dia: -0.2 }); },
    tetap([1.3, 1.15, -5.5], [-0.1, 0.95, -3.85], 34));
  // G11 tukang galon: motor melambat → berhenti → toleh kamera → nahan ketawa, bicara → tunjuk langit
  const CAM11 = v3(-1.0, 1.35, 3.4);
  const tG11 = kartu(5.5, "G11 Tukang galon: motor berhenti, menoleh, nahan ketawa, menunjuk langit", "siang", "cerah", (s, tt) => {
    GE.naikMotor(galon, motor, s, { x0: -7.5, x1: -1.6, z: 0.35, tBerhenti: 1.6, cam: CAM11, langit: v3(-3.4, 6, 1.6), tBicara: [2.6, 4.0], tTunjuk: 3.9 }); },
    (s) => ({ p: CAM11.clone(), l: v3(lerp(-4.5, -1.5, ss(s / 1.6)), 1.1, 0.35), mm: 32 }));
  // G12 bebek berbaris menyusuri pematang lalu masuk kolam Dia
  kartu(9, "G12 Bebek berbaris megal-megol di pematang → masuk kolam Dia", "pagi", "cerah", (s, tt) => {
    GE.bebekBaris(BB, tt, s, [v3(-1.2, 0, -3.35), v3(0.2, 0, -3.6), v3(1.1, 0, -3.95), v3(1.45, 0, -4.4)], { v: 0.45, air: { y: T.airNormal, ke: v3(2.6, 0, -6.0) } }); },
    dorong([0.5, 1.15, -2.6], [2.2, 1.15, -2.75], [-0.5, 0.1, -3.5], [1.45, -0.1, -4.7], 30, 30));
  // G13 lele mengekor Dia yang berjalan di tepi kolam
  const vJ = (() => { Gerak.jalan(dia, 0, { asal: [0, 0], arah: 0, gaya: "santai" }); const a = dia.root.position.z; Gerak.jalan(dia, 2, { asal: [0, 0], arah: 0, gaya: "santai" }); return (dia.root.position.z - a) / 2; })();
  kartu(4.5, "G13 Lele mengekor Dia berjalan di tepi kolam", "siang", "cerah", (s, tt) => {
    dia.root.visible = true; Gerak.jalan(dia, s, { asal: [-4.0, -4.15], arah: P / 2, gaya: "santai" }); GE.muka(dia, "senyumTipis"); dia.lihat(v3(dia.root.position.x - 0.3, -0.2, -5.0));
    const t0 = tt - s; L.atur([{ mode: "ngekor", n: 26, pusat: (q) => v3(-4.0 + vJ * Math.max(0, q - t0), 0, -4.85), y: T.airNormal, batas: bS }, { mode: "tenang", n: 40, pusat: T.kolamS, r: 1.6, y: T.airNormal, batas: bS }]); },
    (s, u) => ({ p: v3(-2.3 + vJ * s, 1.5, -6.9), l: v3(-4.0 + vJ * s, 0.3, -4.5), mm: 27 }));

  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  const EFEK = [
    { t: tG4 + 0.6, d: 2.2, jenis: "ikon", teks: "?", di: () => [{ p: kp(sarmin), r: 0.32 }], sisi: 1 },
    { t: tG8 + 0.3, d: 1.4, jenis: "ikon", teks: "keringat", di: () => [{ p: kp(sarmin), r: 0.32 }], sisi: -1 },
    { t: tG11 + 2.3, d: 1.3, jenis: "ikon", teks: "HEHE", di: () => [{ p: kp(galon), r: 0.32 }], sisi: 1 }
  ];
  K.mulai({ nama: "LabGerak", DUR, SHOT: KARTU, BENDA: [], KATA: [], EFEK, env: ["siang", "pagi", "mendung", "malam"],
    GRADE: { redup: { sat: 0.92, kon: 1.04, suhu: -0.02, exp: 1.02, vig: 0.22 } },
    reset() {}, setelahAksi(t) { S.update(t); L.update(t); } });
  window.LabGerak.KARTU = KARTU;
})();
