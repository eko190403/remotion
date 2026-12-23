/* LAB GERAK "TELUR NGAMBANG" — uji gerak & ekspresi per karakter sebelum adegan final (gerak dari gerak-telur.js, dipakai sama persis di adegan).
   node cuplik.js "Telur Ngambang/Lab_Gerak.html" LabGerak <detik...>   — daftar kartu & detik mulai: window.LabGerak.KARTU */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene } = K, P = Math.PI, PT = PropTelur, GT = GerakTelur, { seg, ss, lerp } = GT;
  const S = SetTelur.buat(K), T = S.T, AQ = S.AQ;
  const bagas = K.tk("bagas"), kusno = K.tk("juragan_kusno"), ratmi = K.tk("bu_ratmi"), ibu = K.tk("ibu_bagas"), kecil = K.tk("bagas_kecil");
  const pembeli = K.tk("warga_ibu_biru"), pembeli2 = K.tk("warga_ibu_ungu"), warga1 = K.tk("warga_peci"), warga2 = K.tk("warga_sarung");
  const SEMUA = [bagas, kusno, ratmi, ibu, kecil, pembeli, pembeli2, warga1, warga2];
  const at = (x, z) => v3(x, 0, z), kp = (k) => k.posisi("kepala");
  const diri = (k, x, z, arah, tt) => GT.diam(k, tt || 0, { asal: [x, z], arah: arah || 0 });

  // ---------- properti gerak ----------
  const telurA = PT.telur({ warna: "#c98f5a" }), telurB = PT.telur({ warna: "#d29a64" }), telurK = PT.telur({ warna: "#b98a5e" }); scene.add(telurA, telurB, telurK);
  const pecah = PT.pecah(); scene.add(pecah);
  const pena = PT.pena(); scene.add(pena);
  const bukuR = PT.buku("kosong"); scene.add(bukuR); const bukuC = PT.buku("coret"); scene.add(bukuC); const bukuB = PT.buku("bagas"); scene.add(bukuB);
  const trayB = PT.tray({ isi: 18 }); scene.add(trayB);
  const tumpuk = PT.tumpukTray(3, { isi: 30 }); scene.add(tumpuk);
  const trayK = PT.tray({ isi: 0 }); scene.add(trayK);
  const kratC = PT.krat(); scene.add(kratC); const kratC2 = PT.krat(); scene.add(kratC2);
  const jerG = PT.jeriken(); scene.add(jerG);
  const ALIR = PT.aliran(scene);
  const kursi = Properti.kursi({ tinggi: 0.45 }); scene.add(kursi);
  const AQ0 = { p: AQ.grup.position.clone(), q: AQ.grup.quaternion.clone(), induk: AQ.grup.parent };
  const lepasAQ = () => { if (AQ.grup.parent !== scene) { AQ.grup.parent.updateMatrixWorld(true); const m = AQ.grup.matrixWorld.clone(); scene.attach(AQ.grup); } };
  const pasangAQ = () => { if (AQ.grup.parent !== AQ0.induk) AQ0.induk.add(AQ.grup); AQ.grup.position.copy(AQ0.p); AQ.grup.quaternion.copy(AQ0.q); };

  // isi akuarium (sama dengan lab aset)
  const W2 = AQ.W / 2, D2 = AQ.D / 2, TB = [], TK = [];
  for (let i = 0; i < 10; i++) { const e = PT.telur(); AQ.dalam.add(e); TB.push(e); }
  for (let i = 0; i < 14; i++) { const e = PT.telur({ warna: ["#b98a5e", "#c0925f", "#b4845a"][i % 3] }); AQ.dalam.add(e); TK.push(e); }
  const isiAkuarium = (bagasN, kusno) => {
    TB.forEach((e, i) => { e.visible = i < bagasN; e.position.set(-W2 + 0.06 + (i % 5) * 0.052, 0, -D2 + 0.08 + Math.floor(i / 5) * 0.12 + (i % 2) * 0.02); PT.pose(e, "rebah", AQ.tebal, { yaw: (i * 0.7) % 1.2 }); });
    TK.forEach((e, i) => { e.visible = !!kusno; const ng = i < 6;
      if (ng) { e.position.set(0.05 + (i % 3) * 0.075, 0, -D2 + 0.08 + Math.floor(i / 3) * 0.13); PT.pose(e, "ngambang", AQ.tinggiAir(), { yaw: i * 0.9 }); }
      else { const j = i - 6; e.position.set(0.04 + (j % 4) * 0.062, 0, -D2 + 0.07 + Math.floor(j / 4) * 0.12 + (j % 2) * 0.03); PT.pose(e, "berdiri", AQ.tebal, { yaw: j, goyang: 0.06 + (j % 3) * 0.05 }); } });
  };
  const aqW = (x, y, z) => { AQ.grup.updateMatrixWorld(true); return AQ.grup.localToWorld(v3(x, y, z)); };
  const MEJA_Y = 0.785, airY = () => MEJA_Y + AQ.tinggiAir();

  const BENDA = [telurA, telurB, telurK, pecah, pena, bukuR, bukuC, bukuB, trayB, tumpuk, trayK, kratC, kratC2, jerG, kursi];
  const normal = (tt) => {
    SEMUA.forEach((k) => { Gerak.diam(k, tt || 0); k.root.visible = false; k.st.bicara = 0; k.st.simbolMulut = null; k.st.simbolMata = null; });
    BENDA.forEach((b) => (b.visible = false)); ALIR.atur(null, null, 0, 0);
    pasangAQ(); AQ.air(0); AQ.luber(0); isiAkuarium(0, false); S.terpal.userData.buka(0); S.selimut.visible = false; S.jer.visible = true; S.trayLapak.forEach((x) => (x.visible = true));
  };
  const KARTU = [], kartu = (d, n, w, m, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w, m, sisip: true, lebar: true, a: (s, tt) => { normal(tt); a(s, tt); }, c }, o || {})); return t; };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm });
  const dorong = (p0, p1, l0, l1, mm0, mm1) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 || mm0, ss(u)) });
  const TONG = v3(9.1, 0.5, -0.55);

  // G1 HOOK: Bagas melempar telur mulus ke tong
  kartu(2.4, "G1 HOOK Bagas melempar telur mulus ke tong", "pagi", "cerah", (s, tt) => {
    GT.lempar(bagas, tt, s, telurA, { asal: [9.78, -0.1], arah: -2.0, ke: TONG, tLepas: 0.8, dur: 0.65, lengkung: 0.45 }); },
    tetap([7.75, 1.3, 0.75], [9.35, 0.95, -0.35], 26));
  // G2 Kusno nyamber dari lapak sebelah
  kartu(2.6, "G2 Kusno nyamber: 'Kalau nggak mau, buat saya aja!'", "pagi", "cerah", (s, tt) => {
    GT.nyamber(kusno, tt, s, { asal: [12.25, -0.45], arah: -1.25, ke: v3(9.7, 1.45, -0.2) }); },
    tetap([11.55, 1.35, 1.35], [12.25, 1.25, -0.45], 32));
  // G3 Bagas cuma geleng
  kartu(2.0, "G3 Bagas geleng pelan", "pagi", "cerah", (s, tt) => {
    diri(bagas, 9.72, -0.2, 1.25, tt); GT.geleng(bagas, s, { t0: 0.35, n: 2, amp: 0.28 }); GT.muka(bagas, "datar"); bagas.lihat(v3(12.2, 1.45, -0.45)); },
    tetap([10.75, 1.4, 1.1], [9.72, 1.3, -0.2], 34));
  // G4 Bagas menimang telur di balik terpal (tersibak sedikit)
  kartu(3, "G4 Bagas menimang telur di balik terpal", "pagi", "cerah", (s, tt) => {
    S.terpal.userData.buka(0.9); GT.timang(bagas, tt, s, telurA, { asal: [9.8, -3.1], arah: 0.05 }); },
    tetap([9.82, 1.45, -1.55], [9.8, 1.2, -3.05], 28));
  // G5 insert: menyusun telur lancip di bawah ke tray
  kartu(2.4, "G5 Insert tangan menyusun telur terbalik (lancip bawah)", "pagi", "cerah", (s, tt) => {
    trayB.visible = true; trayB.position.set(10.3, 0.81, -1.42); trayB.rotation.set(0, 0, 0); S.trayLapak.forEach((x) => (x.visible = false));
    GT.susun(bagas, tt, s, telurA, { asal: [10.2, -2.05], arah: 0, dari: v3(10.08, 0.81 + PT.JARI, -1.38), ke: v3(10.325, 0.815 + 0.012, -1.42) }); },
    tetap([10.5, 1.2, -0.85], [10.22, 0.88, -1.45], 40));
  // G6 Pembeli geleng-geleng: "Ribet amat, Gas. Telur ya telur."
  kartu(2.6, "G6 Pembeli geleng-geleng sambil ngomel", "pagi", "cerah", (s, tt) => {
    diri(pembeli, 9.75, -0.55, P - 0.6, tt); GT.geleng(pembeli, s, { t0: 0.1, n: 3, amp: 0.22, d: 0.38 }); GT.bicara(pembeli, s, 0.6, 2.2, 1.3);
    Akting.bicara(pembeli, tt, { bicara: s > 0.6 && s < 2.2 ? 1 : 0, energi: 0.6 }, { tangan: "R", kuat: 0.8 }); GT.muka(pembeli, "sinis"); pembeli.lihat(v3(9.8, 1.4, -2.0));
    diri(bagas, 9.85, -2.0, 0.15, tt); GT.muka(bagas, "datar"); bagas.lihat(kp(pembeli)); },
    tetap([10.95, 1.4, -1.55], [9.85, 1.25, -0.85], 26));
  // G7 Kusno berbisik ke pembeli, melirik terpal
  kartu(3, "G7 Kusno berbisik ke pembeli, melirik terpal", "pagi", "cerah", (s, tt) => {
    diri(pembeli, 9.8, -0.45, P / 2 + 0.5, tt); GT.muka(pembeli, "kaget"); pembeli.lihat(kp(kusno));
    GT.bisik(kusno, tt, s, { asal: [10.4, -0.2], arah: -P / 2 + 0.35, ke: kp(pembeli), lirik: v3(9.8, 1.0, -2.55), tLirik: 1.2, tAkhir: 2.6 }); },
    tetap([9.35, 1.38, 0.95], [10.15, 1.28, -0.25], 32));
  // G8 Pembeli pindah ke lapak Kusno (jalan)
  kartu(3, "G8 Pembeli pindah ke lapak Kusno", "pagi", "cerah", (s, tt) => {
    pembeli.root.visible = true; Gerak.jalan(pembeli, s, { asal: [9.75, -0.4], arah: P / 2 + 0.1, gaya: "santai" }); GT.muka(pembeli, "datar"); pembeli.lihat(v3(12.6, 1.2, -1.2));
    diri(bagas, 9.85, -2.0, 0.4, tt); GT.muka(bagas, "sedih"); bagas.lihat(kp(pembeli)); },
    dorong([10.4, 1.35, 1.6], [11.2, 1.35, 1.6], [10.2, 1.1, -0.4], [11.3, 1.1, -0.4], 30));
  // G9 Bagas pulang sore membawa tray yang masih penuh
  kartu(3, "G9 Bagas pulang sore membawa tray penuh", "senja", "sedih", (s, tt) => {
    GT.jalanBawa(bagas, s, tumpuk, { asal: [7.2, 0.6], arah: -P / 2, lebar: 0.31, tinggi: 0.1, maju: 0.26, y0: -0.02, putar: 0 }); GT.muka(bagas, "sedih"); bagas.lihat(null); },
    (s) => ({ p: v3(7.2 - 0.62 * s - 0.6, 1.25, 2.4), l: v3(7.2 - 0.62 * s, 0.95, 0.6), mm: 30 }));
  // G10 Kamar ibu: berbaring, senyum lemah ke Bagas
  kartu(2.6, "G10 Ibu berbaring, senyum lemah ke Bagas", "senja", "sedih", (s, tt) => {
    ibu.root.visible = true; S.selimut.visible = true; Gerak.berbaring(ibu, tt, { pos: [-400.55, -1.1], arah: P / 2, kasurY: 0.13, tolehKepala: -0.55 });
    GT.muka(ibu, "sedih", "lemah", seg(s, 0.4, 1.2)); ibu.lihat(kp(bagas));
    diri(bagas, -400.25, -0.45, -P / 2 + 0.55, tt); GT.muka(bagas, "sedih"); bagas.lihat(kp(ibu)); },
    tetap([-401.9, 1.3, 1.95], [-400.6, 0.66, -0.95], 33));
  // G11 Kenangan: ibu menarik terpal sambil berbisik, Bagas kecil menadah telur
  kartu(3, "G11 Kenangan: ibu menarik terpal, berbisik ke Bagas kecil", "pagi", "kilas", (s, tt) => {
    diri(ibu, 10.75, -2.95, P / 2 + 0.25, tt); GT.tadah(kecil, tt, telurB, { asal: [11.3, -2.9], arah: -P / 2 - 0.55, ke: kp(ibu) });
    GT.muka(ibu, "hangat"); GT.bicara(ibu, s, 0.4, 2.6, 1); ibu.lihat(kp(kecil)); },
    tetap([11.05, 1.05, -4.5], [11.02, 0.85, -2.9], 26));
  // G12 Gudang: Kusno mencium telur, mengernyit, menaruh buru-buru, celingukan
  kartu(3.2, "G12 Gudang: Kusno cium telur → jijik → taruh → celingukan", "siang", "redup", (s, tt) => {
    kratC.visible = kratC2.visible = true; kratC.position.set(399.82, 0, -0.42); kratC2.position.set(399.82, 0.31, -0.42); kratC.rotation.y = kratC2.rotation.y = 0.2;
    GT.cium(kusno, tt, s, telurK, { asal: [400.18, -0.5], arah: -0.2, dari: v3(399.84, 0.62 + 0.04, -0.38) }); },
    tetap([400.0, 1.35, 1.45], [400.05, 1.1, -0.45], 32));
  // G13 Bu Ratmi memegang buku pesanan (bicara)
  kartu(2.4, "G13 Bu Ratmi memegang buku pesanan", "siang", "cerah", (s, tt) => {
    GT.buku(ratmi, tt, s, bukuR, pena, { asal: [11.9, 2.55], arah: -0.15, mode: "pegang" }); GT.bicara(ratmi, s, 0.5, 1.9, 1.1); ratmi.lihat(v3(11.6, 1.3, 4.0)); },
    tetap([11.7, 1.45, 4.5], [11.88, 1.2, 2.55], 30));
  // G14 Bagas datang membawa akuarium kosong
  kartu(3, "G14 Bagas membawa akuarium kosong", "siang", "cerah", (s, tt) => {
    lepasAQ(); GT.jalanBawa(bagas, s, AQ.grup, { asal: [11.2, -1.0], arah: 0, lebar: AQ.W, tinggi: 0.08, maju: 0.24, y0: -0.2, putar: 0 }); GT.muka(bagas, "datar"); bagas.lihat(v3(11.2, 1.0, 1.7)); },
    (s) => ({ p: v3(11.35, 1.4, 3.6), l: v3(11.2, 1.0, -1.0 + 0.62 * s), mm: 30 }));
  // G15 meletakkan akuarium di meja, melirik terpal sebentar
  kartu(3, "G15 Meletakkan akuarium di meja, melirik terpal", "siang", "cerah", (s, tt) => {
    lepasAQ(); GT.letakkan(bagas, tt, s, AQ.grup, { asal: [11.2, 1.18], arah: 0, ke: v3(11.2, MEJA_Y, 1.7), lebar: AQ.D, tinggi: 0.08, maju: 0.33, y0: -0.2, putar: 0 });
    if (s > 1.6) { GerakLucu.toleh(bagas, s - 1.6, v3(9.8, 1.0, -2.55), { maks: 0.55 }); bagas.lihat(v3(9.8, 1.0, -2.55)); } GT.muka(bagas, "datar", "sedih", seg(s, 1.7, 2.0)); },
    tetap([11.6, 1.35, 3.45], [11.2, 1.0, 1.4], 30));
  // G16 kerumunan bingung: menunjuk akuarium kosong, menggaruk kepala
  const tG16 = kartu(3, "G16 Kerumunan bingung: menunjuk & garuk kepala", "siang", "cerah", (s, tt) => {
    diri(bagas, 11.2, 1.15, 0, tt); GT.muka(bagas, "datar");
    warga1.root.visible = true; GerakLucu.tunjuk(warga1, tt, s - 0.3, { asal: [10.6, 2.6], arah: P - 0.35, ke: aqW(0, 0.2, 0), s: "R" }); GT.muka(warga1, "kaget"); warga1.lihat(aqW(0, 0.2, 0));
    pembeli.root.visible = true; GerakX.gestur(pembeli, tt, "garuk", seg(s, 0.6, 1.0), { asal: [11.75, 2.7], arah: P + 0.3, u: s, s: "R" }); GT.muka(pembeli, "cemas"); pembeli.lihat(aqW(0, 0.2, 0));
    diri(warga2, 11.2, 3.0, P, tt); GT.muka(warga2, "kaget"); warga2.lihat(aqW(0, 0.2, 0)); },
    tetap([10.25, 1.6, 0.85], [11.3, 1.15, 2.55], 24));
  // G17 menuang air dari jeriken ke akuarium (air naik)
  kartu(3.6, "G17 Bagas menuang air dari jeriken, air naik", "siang", "cerah", (s, tt) => {
    S.jer.visible = false; const r = GT.tuang(bagas, tt, s, jerG, { asal: [10.98, 1.2], arah: 0.15, mulut: aqW(-AQ.W / 4, AQ.H + 0.02, 0), tAkhir: 3.0 });
    AQ.air(0.82 * seg(s, 0.95, 3.1)); const tuj = aqW(-AQ.W / 4 + 0.02, Math.max(AQ.tinggiAir(), 0.01), 0.0); ALIR.atur(r.cucur, tuj, 0.012, r.w); },
    tetap([11.75, 1.3, 3.2], [11.1, 1.1, 1.6], 28));
  // G18 mencemplungkan telur pelan, tenggelam, rebah
  kartu(2.8, "G18 Bagas mencemplungkan telur pelan → tenggelam rebah", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); isiAkuarium(4, false);
    GT.cemplung(bagas, tt, s, telurA, { asal: [10.98, 1.2], arah: 0.12, atas: aqW(-0.1, AQ.tinggiAir() + 0.04, 0.02), dasar: MEJA_Y + AQ.tebal, tLepas: 0.9, tTenggelam: 1.2 }); },
    tetap([11.1, 1.15, 3.0], [11.05, 1.05, 1.6], 32));
  // G19 Kusno ketawa, menumpahkan setray ke ruang kanan
  kartu(3.6, "G19 Kusno ketawa → menumpahkan setray telur", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); const r = GT.celup(kusno, tt, s, trayK, { asal: [11.5, 1.18], arah: -0.1, mulut: aqW(AQ.W / 4, AQ.H, 0), lihat: v3(11.0, 1.5, 3.0) });
    isiAkuarium(10, s > 2.25); AQ.luber(0.55 * seg(s, 2.2, 2.7));
    diri(bagas, 10.85, 1.15, 0.2, tt); GT.muka(bagas, "datar"); bagas.lihat(kp(kusno)); },
    tetap([11.35, 1.4, 3.4], [11.3, 1.15, 1.5], 30));
  // G20 Kusno ambil telur ngambang, ketuk 2x di bibir kaca → retak
  kartu(3, "G20 Kusno ketuk telur ngambang di bibir kaca → retak", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); isiAkuarium(10, true); TK[1].visible = false;
    const ambil = aqW(TK[1].position.x, TK[1].position.y, TK[1].position.z), bibir = aqW(AQ.W / 4 + 0.05, AQ.H, AQ.D / 2);
    const r = GT.ketuk(kusno, tt, s, telurK, { asal: [11.52, 1.2], arah: -0.15, ambil, bibir, ketuk: [1.15, 1.55] });
    if (r.retak) { telurK.visible = false; pecah.visible = true; pecah.position.copy(r.telur); pecah.rotation.set(0, 0, 0); pecah.userData.telur.rotation.set(0.15, 0, 0.75); pecah.userData.tetes.forEach((x) => (x.visible = s > 1.65)); } },
    tetap([11.8, 1.4, 3.1], [11.45, 1.2, 1.7], 30));
  // G21 orang sepasar mundur serempak, tutup hidung
  kartu(2.6, "G21 Kerumunan mundur serempak, tutup hidung", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); isiAkuarium(10, true); TK[1].visible = false; pecah.visible = true; pecah.position.copy(aqW(AQ.W / 4 + 0.05, AQ.H + 0.0245, AQ.D / 2 + 0.004)); pecah.userData.telur.rotation.set(0.15, 0, 0.75);
    const L = aqW(0, 0.2, 0);
    GT.mundur(ratmi, tt, s, { asal: [11.95, 2.35], arah: P + 0.35, t0: 0.4, tangan: "R", lihat: L });
    GT.mundur(pembeli, tt, s, { asal: [10.45, 2.45], arah: P - 0.35, t0: 0.42, tangan: "R", lihat: L });
    GT.mundur(warga1, tt, s, { asal: [10.95, 2.85], arah: P - 0.1, t0: 0.45, tangan: "L", lihat: L });
    GT.mundur(warga2, tt, s, { asal: [11.5, 2.95], arah: P + 0.1, t0: 0.38, tangan: null, muka: "kaget", lihat: L });
    GT.mundur(pembeli2, tt, s, { asal: [12.45, 2.05], arah: P + 0.75, t0: 0.44, tangan: "L", lihat: L });
    GT.diam(kusno, tt, { asal: [11.62, 1.15], arah: -0.15 }); GT.muka(kusno, "kaget"); },
    tetap([10.7, 1.6, 0.3], [11.25, 1.2, 2.6], 22));
  // G22 Bu Ratmi mencoret nama Kusno (tegas)
  kartu(2.4, "G22 Bu Ratmi mencoret nama KUSNO", "siang", "cerah", (s, tt) => {
    GT.buku(ratmi, tt, s, s < 1.2 ? bukuR : bukuC, pena, { asal: [11.9, 2.55], arah: -0.15, mode: "coret", t0: 0.6 }); bukuR.visible = s < 1.2; bukuC.visible = s >= 1.2; },
    tetap([11.7, 1.4, 4.4], [11.9, 1.2, 2.6], 30));
  // G23 Kusno protes: "Lho, kan tenggelam!"
  kartu(2.2, "G23 Kusno protes menunjuk akuarium: 'Lho, kan tenggelam!'", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); isiAkuarium(10, true);
    GT.protes(kusno, tt, s, { asal: [11.95, 2.1], arah: -2.35, ke: aqW(AQ.W / 4, 0.05, 0), lihat: v3(11.6, 1.5, 3.4) }); },
    tetap([11.15, 1.45, 0.55], [11.85, 1.25, 2.1], 30));
  // G24 Kusno pucat berkeringat menunggu
  const tG24 = kartu(2.4, "G24 Kusno pucat berkeringat", "siang", "cerah", (s, tt) => {
    diri(kusno, 11.55, 1.2, -0.1, tt); GT.muka(kusno, "pucat"); kusno.lihat(aqW(0, 0.1, 0)); kusno.J.kepala.rotation.x += 0.1; },
    dorong([11.55, 1.5, 2.6], [11.55, 1.5, 2.4], [11.55, 1.42, 1.2], [11.55, 1.45, 1.2], 34, 40));
  // G25 Bagas menatap terpal yang kini terbuka
  kartu(2.6, "G25 Bagas menatap terpal yang terbuka", "siang", "cerah", (s, tt) => {
    S.terpal.userData.buka(1); diri(bagas, 9.8, -2.12, P + 0.08, tt); GT.muka(bagas, "datar", "sedih", seg(s, 0.6, 1.2)); bagas.lihat(v3(9.8, 0.8, -3.05)); },
    tetap([9.72, 1.25, -3.35], [9.8, 1.35, -2.12], 30));
  // G26 ibu kembali duduk di lapak, pagi cerah
  kartu(2.4, "G26 Ibu kembali duduk di lapak, tersenyum", "pagi", "cerah", (s, tt) => {
    kursi.visible = true; kursi.position.set(10.5, 0, -2.15); kursi.rotation.y = 0; ibu.root.visible = true; S.trayLapak.forEach((x) => (x.visible = false));
    Gerak.duduk(ibu, tt, { kursi: [10.5, -2.15], arah: -0.15, dudukY: 0.45 }); GT.muka(ibu, "hangat"); ibu.lihat(v3(10.3, 1.2, 0.5));
    diri(bagas, 10.0, -2.05, 0.35, tt); GT.muka(bagas, "hangat"); bagas.lihat(kp(ibu)); },
    tetap([10.35, 1.55, 0.3], [10.25, 1.1, -2.0], 26));
  // G27 Kusno canggung, mengelap keringat: "Gas… telur di gudang, buat kamu aja."
  kartu(2.8, "G27 Kusno canggung lap keringat: 'buat kamu aja'", "pagi", "cerah", (s, tt) => {
    GT.lapKeringat(kusno, tt, s, { asal: [10.2, -0.45], arah: P + 0.45, ke: v3(9.6, 1.45, -2.0), tBicara: [0.7, 2.5] });
    diri(bagas, 9.6, -2.0, 0.3, tt); GT.muka(bagas, "datar"); bagas.lihat(kp(kusno)); },
    tetap([10.38, 1.5, -2.3], [10.2, 1.3, -0.45], 28));
  // G28 Bagas menyodorkan akuarium berisi air (diam)
  kartu(2.4, "G28 Bagas diam menyodorkan akuarium", "pagi", "cerah", (s, tt) => {
    lepasAQ(); AQ.air(0.82); S.trayLapak.forEach((x) => (x.visible = false)); GT.sodor(bagas, tt, s, AQ.grup, { asal: [10.3, -2.0], arah: 0, dari: v3(10.3, 0.81, -1.62), jarak: 0.25, lebar: AQ.W, tinggiPegang: 0.2, ke: v3(10.25, 1.45, -0.2) }); },
    tetap([10.35, 1.35, 0.25], [10.3, 1.05, -1.6], 30));
  // G29 penutup: satu telur Kusno pelan-pelan berdiri
  kartu(3, "G29 Penutup: telur Kusno pelan-pelan berdiri", "siang", "cerah", (s, tt) => {
    AQ.air(0.82); isiAkuarium(0, false); const e = TK[8]; e.visible = true; e.position.set(AQ.W / 4, 0, 0.02); GT.telurBerdiri(e, s, { t0: 0.4, dur: 2.2, dasar: AQ.tebal, yaw: 0.6 }); },
    tetap([11.36, 0.9, 2.3], [11.36, 0.85, 1.7], 44));

  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  const EFEK = [
    { t: tG16 + 0.5, d: 2.2, jenis: "ikon", teks: "?", di: () => [{ p: kp(warga2), r: 0.3 }], sisi: 1 },
    { t: tG24 + 0.3, d: 2.0, jenis: "ikon", teks: "keringat", di: () => [{ p: kp(kusno), r: 0.32 }], sisi: -1 }
  ];
  K.mulai({ nama: "LabGerak", DUR, SHOT: KARTU, BENDA: [], KATA: [], EFEK, env: ["siang", "pagi", "senja"],
    reset() {}, setelahAksi(t) { S.update(t); } });
  window.LabGerak.KARTU = KARTU;
})();
