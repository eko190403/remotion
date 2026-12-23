/* TELUR NGAMBANG — adegan final 9:16, ±125 dtk (naskah v2.5). Waktu shot dikunci ke kata VO (vo/kata.json -> kata-telur.js). Gaya Jadi Gini: kamera meluncur, subtitle 2 kata tanpa kotak.
   Gerak dari gerak-telur.js (sama dengan Lab Gerak yang sudah disetujui). Set: set-telur.js (pasar, gudang x 400, kamar ibu x -400, dunia penjelas x 600).
   node cuplik.js "Telur Ngambang/Telur_Ngambang.html" TelurNgambang <detik...>   ·   node cek-kamera.js "Telur Ngambang/Telur_Ngambang.html" TelurNgambang */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene, ss, lerp } = K, P = Math.PI, PT = PropTelur, GT = GerakTelur, { seg } = GT;
  const S = SetTelur.buat(K), AQ = S.AQ;
  const bagas = K.tk("bagas"), kusno = K.tk("juragan_kusno"), ratmi = K.tk("bu_ratmi"), ibu = K.tk("ibu_bagas"), kecil = K.tk("bagas_kecil");
  const pembeli = K.tk("warga_ibu_biru"), pembeli2 = K.tk("warga_ibu_ungu"), warga1 = K.tk("warga_peci"), warga2 = K.tk("warga_sarung");
  window.TN_TOKOH = { bagas, kusno, ratmi, ibu, pembeli, pembeli2, warga1, warga2, GT, v3 };   // dipakai thumbnail (_thumb/render-thumb.js)
  bagas.D.label = "Bagas"; kusno.D.label = "Kusno"; ratmi.D.label = "Bu Ratmi"; ibu.D.label = "Ibu"; pembeli.D.label = "Pembeli";
  const SEMUA = [bagas, kusno, ratmi, ibu, kecil, pembeli, pembeli2, warga1, warga2];
  const kp = (k) => k.posisi("kepala");
  const diri = (k, x, z, arah, tt) => GT.diam(k, tt || 0, { asal: [x, z], arah: arah || 0 });

  // ---------------- PROPERTI (sama dengan Lab Gerak) ----------------
  const telurA = PT.telur({ warna: "#c98f5a" }), telurB = PT.telur({ warna: "#d29a64" }), telurK = PT.telur({ warna: "#b98a5e" }); scene.add(telurA, telurB, telurK);
  const pecah = PT.pecah(); scene.add(pecah);
  const pena = PT.pena(); scene.add(pena);
  const bukuR = PT.buku("kosong"); scene.add(bukuR); const bukuC = PT.buku("coret"); scene.add(bukuC);
  const trayB = PT.tray({ isi: 18 }); scene.add(trayB);
  const tumpuk = PT.tumpukTray(3, { isi: 30 }); scene.add(tumpuk);
  const tumpukK = PT.tumpukTray(2, { isi: 30 }); scene.add(tumpukK);
  const trayK = PT.tray({ isi: 14 }); scene.add(trayK);
  const kratC = PT.krat(); scene.add(kratC); const kratC2 = PT.krat(); scene.add(kratC2);
  const jerG = PT.jeriken(); scene.add(jerG);
  const ALIR = PT.aliran(scene);
  const kursi = Properti.kursi({ tinggi: 0.45 }); scene.add(kursi);
  telurA.name = "telur"; pecah.name = "telur pecah"; bukuR.name = bukuC.name = "buku pesanan"; trayB.name = trayK.name = "tray"; tumpuk.name = tumpukK.name = "tumpukan tray"; jerG.name = "jeriken"; kursi.name = "kursi";
  const AQ0 = { p: AQ.grup.position.clone(), q: AQ.grup.quaternion.clone(), induk: AQ.grup.parent };
  const lepasAQ = () => { if (AQ.grup.parent !== scene) { AQ.grup.parent.updateMatrixWorld(true); scene.attach(AQ.grup); } };
  const pasangAQ = () => { if (AQ.grup.parent !== AQ0.induk) AQ0.induk.add(AQ.grup); AQ.grup.position.copy(AQ0.p); AQ.grup.quaternion.copy(AQ0.q); };

  // isi akuarium: telur Bagas (kiri) rebah; telur Kusno (kanan) 6 ngambang + 8 berdiri
  const W2 = AQ.W / 2, D2 = AQ.D / 2, TB = [], TK = [];
  for (let i = 0; i < 10; i++) { const e = PT.telur(); AQ.dalam.add(e); TB.push(e); }
  for (let i = 0; i < 14; i++) { const e = PT.telur({ warna: ["#b98a5e", "#c0925f", "#b4845a"][i % 3] }); AQ.dalam.add(e); TK.push(e); }
  TB[9].material = telurA.material;   // telur ke-10 = telur yang dicemplungkan Bagas (serah-terima mulus, warna sama)
  const isiAkuarium = (bagasN, kusnoAda) => {
    TB.forEach((e, i) => { e.visible = i < bagasN; e.position.set(-W2 + 0.06 + (i % 5) * 0.052, 0, -D2 + 0.08 + Math.floor(i / 5) * 0.12 + (i % 2) * 0.02); PT.pose(e, "rebah", AQ.tebal, { yaw: (i * 0.7) % 1.2 }); });
    TK.forEach((e, i) => { e.visible = !!kusnoAda; const ng = i < 6;
      if (ng) { e.position.set(0.05 + (i % 3) * 0.075, 0, -D2 + 0.08 + Math.floor(i / 3) * 0.13); PT.pose(e, "ngambang", AQ.tinggiAir(), { yaw: i * 0.9 }); }
      else { const j = i - 6; e.position.set(0.04 + (j % 4) * 0.062, 0, -D2 + 0.07 + Math.floor(j / 4) * 0.12 + (j % 2) * 0.03); PT.pose(e, "berdiri", AQ.tebal, { yaw: j, goyang: 0.06 + (j % 3) * 0.05 }); } });
  };
  const aqW = (x, y, z) => { AQ.grup.updateMatrixWorld(true); return AQ.grup.localToWorld(v3(x, y, z)); };
  // telur Kusno keluar satu-satu dari lubang tray yang dimiringkan (pose tray dihitung ulang persis seperti GT.celup), jatuh ke slot akhirnya;
  // yang ngambang menyelam sedikit lalu terayun naik ke permukaan. Pose akhir = isiAkuarium(…, true) -> serah-terima ke shot berikut mulus.
  const tumpahTelur = (u, pusatTray) => {
    const QK = kusno.root.quaternion, Q = QK.constructor; AQ.dalam.updateMatrixWorld(true); const qDi = AQ.dalam.getWorldQuaternion(new Q()).invert();
    TK.forEach((e, i) => { const te = trayK.userData.telurs[i], u0 = 2.2 + 0.013 * i; te.visible = u < u0; if (u < u0) { e.visible = false; return; }
      const qT = QK.clone().multiply(new Q().setFromAxisAngle(v3(1, 0, 0), 1.1 * seg(u0, 2.0, 2.4)));
      const S0 = AQ.dalam.worldToLocal(te.position.clone().applyQuaternion(qT).add(pusatTray)), q0 = qDi.clone().multiply(qT.clone().multiply(te.quaternion));
      const F = e.position.clone(), qF = e.quaternion.clone(), ng = i < 6, w = Math.min(1, (u - u0) / 0.42), x = Math.max(0, u - u0 - 0.42);
      const yF = ng ? F.y - 0.035 * Math.exp(-x * 4) * Math.cos(x * 9) : F.y;
      e.position.lerpVectors(S0, F, ss(w)); e.position.y = w < 1 ? lerp(S0.y, ng ? F.y - 0.035 : F.y, w * w) : yF;
      e.quaternion.copy(q0).slerp(qF, ss(w)); });
  };
  const MEJA_Y = 0.785, TONG = v3(9.1, 0.5, -0.55), TERPAL = v3(9.8, 1.0, -2.55);
  const BENDA = [telurA, telurB, telurK, pecah, pena, bukuR, bukuC, trayB, tumpuk, tumpukK, trayK, kratC, kratC2, jerG, kursi];

  let bukuMeja = "kosong";
  const normal = (tt) => {
    SEMUA.forEach((k) => { Gerak.diam(k, tt || 0); k.root.visible = false; k.st.bicara = 0; k.st.simbolMulut = null; k.st.simbolMata = null; });
    BENDA.forEach((b) => (b.visible = false)); ALIR.atur(null, null, 0, 0);
    pasangAQ(); AQ.grup.visible = true; AQ.air(0); AQ.luber(0); isiAkuarium(0, false); S.terpal.userData.buka(0); S.selimut.visible = false; S.jer.visible = true; S.trayLapak.forEach((x) => (x.visible = true));
    S.trayLapak[0].position.set(0.62, 0.81, 0.12); S.trayLapak[1].position.set(0.82, 0.81, 0.32);
    S.PN.rongga(0.1); S.PN.pori(0); S.PN.grup.rotation.set(0, 0, 0); if (S.telurCium) S.telurCium.visible = false;
    S.tigaTelur.forEach((e, i) => { e.visible = true; PT.pose(e, ["rebah", "berdiri", "ngambang"][i], i === 2 ? S.AQB.tinggiAir() : S.AQB.tebal, { yaw: 0.2 }); });
  };
  const setBuku = (m) => { if (m !== bukuMeja) { S.gantiBuku(m); bukuMeja = m; } };

  // ---------------- KONTINUITAS ARENA UJI (51,5–113,6 dtk) ----------------
  // Siapa pun yang hadir di meja uji SELALU ada di tiap shot (termasuk sisip lewat kaca), di tempat yang sama.
  // Kerumunan berdiri di sisi kiri/kanan meja supaya kamera depan (z 2,3–5) bebas. Cek: node cek-kontinuitas.js
  const hadap = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const PUSAT = v3(11.2, 1.05, 1.7), BG = [10.95, 1.18], KS = [11.55, 1.18];
  const KER = [[pembeli, [10.0, 1.95]], [pembeli2, [9.95, 1.3]], [warga1, [12.45, 1.45]], [warga2, [12.6, 2.05]], [ratmi, [12.3, 2.6]]];
  const arahK = (a) => hadap(a[0], a[1], PUSAT.x, PUSAT.z);
  const pasca = (a) => { const r = arahK(a); return [a[0] - Math.sin(r) * 0.4, a[1] - Math.cos(r) * 0.4]; };   // posisi setelah mundur (shot 25)
  const kerumun = (t, o) => { o = o || {};
    KER.forEach(([k, a]) => { if (o.tanpa && o.tanpa.includes(k)) return; const p = o.pasca ? pasca(a) : a;
      diri(k, p[0], p[1], arahK(a), t); GT.muka(k, o.muka || (o.pasca ? "jijik" : k === ratmi ? "tegas" : "datar")); k.lihat(PUSAT); }); };
  const posK = (k, ps) => { const a = KER.find((x) => x[0] === k)[1]; return ps ? pasca(a) : a; };
  const bagasMeja = (t, m) => { diri(bagas, BG[0], BG[1], hadap(BG[0], BG[1], PUSAT.x, 2.6), t); GT.muka(bagas, m || "datar"); bagas.lihat(PUSAT); };
  const kusnoMeja = (t, m) => { diri(kusno, KS[0], KS[1], hadap(KS[0], KS[1], PUSAT.x, 2.6), t); GT.muka(kusno, m || "datar"); kusno.lihat(PUSAT); };
  const tumpukKDiTanah = () => { tumpukK.visible = true; tumpukK.position.set(12.1, 0, 0.95); tumpukK.rotation.set(0, 0.3, 0); };
  const trayKDiMeja = () => { trayK.visible = true; trayK.position.set(11.8, MEJA_Y + 0.003, 1.45); trayK.rotation.set(0, 0.15, 0); trayK.userData.telurs.forEach((x) => (x.visible = false)); };
  const pecahTetap = () => { TK[1].visible = false; pecah.visible = true; pecah.position.copy(aqW(AQ.W / 4 + 0.05, AQ.H + 0.0245, AQ.D / 2 + 0.004)); pecah.rotation.set(0, 0, 0);
    pecah.userData.telur.rotation.set(0.15, 0, 0.75); pecah.userData.tetes.forEach((x) => (x.visible = true)); };
  const aqPasca = () => { AQ.air(0.82); isiAkuarium(10, true); AQ.luber(0.5); pecahTetap(); };   // keadaan akuarium setelah ketuk (Kusno mengambil TK[1])
  // penjelas akuarium besar: "tahap" = tidur dulu, yang tengah berdiri pada kata "berdiri" (94,36), ngambang belum tampak;
  // "naik" = ngambang muncul dari dasar lalu terapung (kata "Kelamaan? Ngambang.")
  const tiga = (mode, s) => { const [eR, eB, eN] = S.tigaTelur, Q = eN.quaternion.constructor;
    PT.pose(eR, "rebah", S.AQB.tebal, { yaw: 0.2 });
    if (mode === "tahap") { GT.telurBerdiri(eB, s, { t0: 2.2, dur: 0.9, dasar: S.AQB.tebal, yaw: 0.2 }); eN.visible = false; return; }
    PT.pose(eB, "berdiri", S.AQB.tebal, { yaw: 0.2 }); eN.visible = true;
    PT.pose(eN, "berdiri", S.AQB.tebal, { yaw: 0.2 }); const y0 = eN.position.y, q0 = eN.quaternion.clone();
    PT.pose(eN, "ngambang", S.AQB.tinggiAir(), { yaw: 0.2 }); const y1 = eN.position.y, q1 = eN.quaternion.clone(), w = ss(seg(s, 0.1, 0.65));
    eN.position.y = lerp(y0, y1, w) + 0.01 * Math.sin(s * 7) * seg(s, 0.6, 0.7); eN.quaternion.copy(q0).slerp(q1, w); };
  const RCORET = () => { const a = posK(ratmi, true); return hadap(a[0], a[1], 11.75, 4.6); };   // Bu Ratmi berbalik dari meja saat mencoret: wajah ke kamera
  const lapakBesok = () => { S.trayLapak[0].position.set(-0.8, 0.81, -0.02); S.trayLapak[1].position.set(-0.8, 0.81, 0.36); };   // tray pindah ke kiri rak: tempat ibu & akuarium lega

  // kamera: tetap (geser samping pelan ala Jadi Gini) & dorong (dua titik)
  const tetap = (p, l, mm) => (s, u) => { const P0 = v3(...p), L0 = v3(...l), d = P0.clone().sub(L0), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.03 * d.length() * (ss(u) - 0.5)); return { p: P0.add(sm), l: L0, mm }; };
  const dorong = (p0, p1, l0, l1, mm0, mm1) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 || mm0, ss(u)) });

  // ---------------- SHOT (waktu = detik VO) ----------------
  const SHOT = [
    // 1 HOOK "Tiap pagi, anak ini buang telur dagangannya sendiri."
    { t: 0.0, n: "01 HOOK Bagas melempar telur mulus ke tong", w: "pagi", m: "cerah", subjek: () => bagas, teks: [[0, 2.4, "TELUR MULUS<br>DIBUANG?!"]],
      a(s, t) { GT.lempar(bagas, t, s, telurA, { asal: [9.78, -0.1], arah: -2.0, ke: TONG, tLepas: 0.8, dur: 0.65, lengkung: 0.45, tetapTampak: true }); },
      c: tetap([7.75, 1.3, 0.75], [9.35, 0.95, -0.35], 26) },
    // 2 "Padahal mulus semua."
    { t: 2.52, n: "02 SISIP isi tong: telur mulus terbuang", w: "pagi", m: "cerah", sisip: true, luncur: false,
      a(s, t) {},
      c: dorong([9.32, 1.25, -0.15], [9.27, 1.15, -0.25], [9.1, 0.42, -0.55], [9.1, 0.4, -0.55], 34, 36) },
    // 3 "Juragan Kusno dari lapak sebelah langsung nyamber."
    { t: 4.57, n: "03a LEBAR dua lapak: Kusno melirik dari lapak sebelah", w: "pagi", m: "cerah", lebar: true, subjek: () => kusno,
      a(s, t) { diri(bagas, 9.55, -0.45, -1.0, t); GT.muka(bagas, "datar"); bagas.lihat(TONG); diri(kusno, 12.55, -0.5, -1.2, t); GT.muka(kusno, "datar", "serakah", seg(s, 0.6, 1.2)); kusno.lihat(TONG); },
      c: dorong([6.2, 1.6, 1.6], [6.5, 1.55, 1.3], [11.4, 1.05, -1.25], [11.6, 1.1, -1.2], 36, 40) },
    // KUSNO: "Kalau nggak mau, buat saya aja!"
    { t: 6.75, n: "03b DIALOG Kusno nyamber", luncur: false, w: "pagi", m: "cerah", subjek: () => kusno, bicara: () => kusno,
      a(s, t) { GT.nyamber(kusno, t, s, { asal: [12.25, -0.45], arah: -1.25, ke: v3(9.7, 1.45, -0.2) }); },
      c: tetap([11.55, 1.35, 1.35], [12.25, 1.25, -0.45], 32) },
    // 4 "Bagas cuma geleng."
    { t: 9.1, n: "04 ORANG Bagas geleng pelan", w: "pagi", m: "cerah", subjek: () => bagas, luncur: false,
      a(s, t) { diri(bagas, 9.72, -0.2, 1.25, t); GT.geleng(bagas, s, { t0: 0.2, n: 2, amp: 0.28 }); GT.muka(bagas, "datar"); bagas.lihat(v3(12.2, 1.45, -0.45)); },
      c: tetap([10.75, 1.4, 1.1], [9.72, 1.3, -0.2], 34) },
    // 5 "Milihnya selalu di balik terpal. Nggak ada yang pernah lihat caranya."
    { t: 10.35, n: "05 TERPAL biru tertutup rapat: rahasia", luncur: false, w: "pagi", m: "cerah", sisip: true,
      a(s, t) {},
      c: dorong([10.6, 1.6, -0.35], [10.45, 1.5, -0.8], [9.95, 1.0, -2.55], [9.9, 1.0, -2.55], 34, 36) },
    // 6 "Yang lolos dipisah rak kiri-kanan. Yang kanan harus habis hari itu."
    { t: 14.0, n: "06 RAK kiri-kanan + papan KANAN: HARI INI", w: "pagi", m: "cerah", sisip: true,
      a(s, t) {},
      c: dorong([9.55, 1.4, -0.3], [9.68, 1.34, -0.6], [9.55, 1.13, -1.48], [9.7, 1.13, -1.5], 32, 36) },
    // 7 "Semuanya disusun terbalik."
    { t: 18.15, n: "07 SISIP tangan menyusun telur lancip di bawah", w: "pagi", m: "cerah", sisip: true, luncur: false,
      a(s, t) { trayB.visible = true; trayB.position.set(10.3, 0.81, -1.42); trayB.rotation.set(0, 0, 0); S.trayLapak.forEach((x) => (x.visible = false));
        GT.susun(bagas, t, s + 0.3, telurA, { asal: [10.2, -2.05], arah: 0, dari: v3(10.08, 0.81 + PT.JARI, -1.38), ke: v3(10.325, 0.815 + 0.012, -1.42) }); },
      c: tetap([10.5, 1.2, -0.85], [10.22, 0.88, -1.45], 40) },
    // 8 "Pembeli geleng-geleng." / PEMBELI: "Ribet amat, Gas. Telur ya telur."
    { t: 19.65, n: "08 DIALOG pembeli geleng-geleng & ngomel", w: "pagi", m: "cerah", subjek: () => pembeli, bicara: () => pembeli, luncur: false,
      a(s, t) { diri(pembeli, 9.75, -0.55, P - 0.6, t); GT.geleng(pembeli, s, { t0: 0.1, n: 4, amp: 0.22, d: 0.38 });
        Akting.bicara(pembeli, t, { bicara: s > 2.0 && s < 4.2 ? 1 : 0, energi: 0.6 }, { tangan: "R", kuat: 0.8 }); GT.muka(pembeli, "sinis"); pembeli.lihat(v3(9.85, 1.4, -2.0));
        diri(bagas, 9.85, -2.0, 0.15, t); GT.muka(bagas, "datar"); bagas.lihat(kp(pembeli)); },
      c: dorong([10.95, 1.4, -1.55], [10.85, 1.4, -1.45], [9.85, 1.25, -0.85], [9.82, 1.3, -0.75], 26, 28) },
    // 9 "Kusno mulai bisik-bisik ke pembeli." / KUSNO: "Hati-hati. Itu telur palsu. Makanya ditutupin."
    { t: 24.25, n: "09 DIALOG Kusno berbisik, melirik terpal", w: "pagi", m: "cerah", subjek: () => kusno, bicara: () => kusno, luncur: false,
      a(s, t) { diri(pembeli, 9.8, -0.45, P / 2 + 0.5, t); GT.muka(pembeli, "datar", "kaget", seg(s, 3.2, 3.5)); pembeli.lihat(kp(kusno));
        GT.bisik(kusno, t, s, { asal: [10.4, -0.2], arah: -P / 2 + 0.35, ke: kp(pembeli), lirik: TERPAL, tLirik: 3.8, tAkhir: 4.9 }); },
      c: dorong([9.35, 1.38, 0.95], [9.45, 1.38, 0.75], [10.15, 1.28, -0.25], [10.2, 1.3, -0.25], 32, 36) },
    // 10 "Pembeli pindah."
    { t: 29.4, n: "10 Pembeli pindah ke lapak Kusno, Bagas sedih", luncur: false, w: "pagi", m: "redup", subjek: () => pembeli,
      a(s, t) { pembeli.root.visible = true; Gerak.jalan(pembeli, s, { asal: [9.75, -0.4], arah: P / 2 + 0.1, gaya: "santai" }); GT.muka(pembeli, "datar"); pembeli.lihat(v3(12.6, 1.2, -1.2));
        diri(bagas, 9.85, -2.0, 0.4, t); GT.muka(bagas, "sedih"); bagas.lihat(kp(pembeli)); },
      c: dorong([10.4, 1.35, 1.6], [11.2, 1.35, 1.6], [10.2, 1.1, -0.4], [11.3, 1.1, -0.4], 30) },
    // 11 "Padahal itu lapak ibunya, yang lagi sakit. Kalau terus sepi, lapaknya mau dijual. Ke Kusno."
    { t: 31.35, n: "11a SENJA Bagas pulang membawa tray masih penuh", w: "senja", m: "sedih", subjek: () => bagas, luncur: false,
      a(s, t) { GT.jalanBawa(bagas, s, tumpuk, { asal: [7.2, 0.6], arah: -P / 2, lebar: 0.31, tinggi: 0.1, maju: 0.26, y0: -0.02, putar: 0 }); GT.muka(bagas, "sedih"); bagas.lihat(null); },
      c: (s) => ({ p: v3(7.2 - 0.62 * s - 0.6, 1.25, 2.4), l: v3(7.2 - 0.62 * s, 0.95, 0.6), mm: 30 }) },
    { t: 33.3, n: "11b KAMAR ibu berbaring sakit, senyum lemah ke Bagas", w: "senja", m: "sedih", subjek: () => ibu, luncur: false,
      a(s, t) { ibu.root.visible = true; S.selimut.visible = true; Gerak.berbaring(ibu, t, { pos: [-400.55, -1.1], arah: P / 2, kasurY: 0.13, tolehKepala: -0.55 });
        GT.muka(ibu, "sedih", "lemah", seg(s, 0.4, 1.2)); ibu.lihat(kp(bagas)); diri(bagas, -400.25, -0.45, -P / 2 + 0.55, t); GT.muka(bagas, "sedih"); bagas.lihat(kp(ibu)); },
      c: tetap([-401.9, 1.3, 1.95], [-400.6, 0.66, -0.95], 33) },
    { t: 36.8, n: "11c Kusno menyeringai ke lapak Bagas", w: "pagi", m: "redup", subjek: () => kusno, luncur: false,
      a(s, t) { diri(kusno, 12.55, -0.5, -1.2, t); GT.muka(kusno, "licik"); kusno.lihat(v3(9.8, 1.0, -1.5)); },
      c: tetap([11.75, 1.42, 0.55], [12.5, 1.38, -0.5], 36) },
    // 12 "Sementara gudang Kusno penuh telur sampai atap."
    { t: 37.67, n: "12 GUDANG Kusno: peti telur sampai atap", w: "siang", m: "redup", lebar: true, subjek: () => kusno, luncur: false,
      a(s, t) { diri(kusno, 400.6, 0.4, 0.5, t); GT.muka(kusno, "puas" in GT.EX ? "puas" : "serakah"); kusno.lihat(v3(399.6, 2.2, -1.2)); },
      c: dorong([401.9, 1.3, 2.7], [401.8, 1.25, 2.4], [399.8, 1.3, -1.4], [399.8, 1.75, -1.4], 24, 24) },
    // "Ditimbun, nunggu harga naik pas Lebaran."
    { t: 40.7, n: "13 GUDANG Kusno mencium telur, jijik, celingukan", w: "siang", m: "redup", subjek: () => kusno, luncur: false,
      a(s, t) { kratC.visible = kratC2.visible = true; kratC.position.set(399.82, 0, -0.42); kratC2.position.set(399.82, 0.31, -0.42); kratC.rotation.y = kratC2.rotation.y = 0.2;
        GT.cium(kusno, t, s + 0.3, telurK, { asal: [400.18, -0.5], arah: -0.2, dari: v3(399.84, 0.62 + 0.04, -0.38) }); },
      c: tetap([401.05, 1.42, 0.95], [400.05, 1.25, -0.45], 34) },   // 18 Des: 3/4 dari kiri Kusno agar telur di depan hidung terlihat (dari depan tertutup kepalan)
    // 14 "Menjelang Lebaran, Bu Ratmi, juragan kue paling laris, cari pemasok seribu butir."
    { t: 43.22, n: "14 PASAR Bu Ratmi berjalan melewati lapak-lapak", w: "siang", m: "cerah", subjek: () => ratmi, luncur: false,
      a(s, t) { kerumun(t, { tanpa: [ratmi] }); ratmi.root.visible = true; Gerak.jalan(ratmi, s, { asal: [8.4, 2.6], arah: P / 2, gaya: "santai" }); GT.muka(ratmi, "tegas"); ratmi.lihat(v3(ratmi.root.position.x + 2.0, 1.35, 4.0)); },
      c: (s) => ({ p: v3(8.4 + 0.62 * s + 1.9, 1.4, 4.4), l: v3(8.4 + 0.62 * s + 0.2, 1.15, 2.6), mm: 30 }) },
    // "Tahun lalu, telur busuk nyelip, adonannya dibuang semua."
    { t: 48.15, n: "15 Bu Ratmi memegang buku pesanan, jijik mengingat", w: "siang", m: "cerah", subjek: () => ratmi, teks: [[0.05, 2.0, "TAHUN LALU:<br>TELUR BUSUK"]],
      a(s, t) { kerumun(t, { tanpa: [ratmi] }); GT.buku(ratmi, t, s, bukuR, pena, { asal: [11.9, 2.55], arah: -0.15, mode: "pegang" }); GT.muka(ratmi, "jijik"); GT.geleng(ratmi, s, { t0: 2.2, n: 2, amp: 0.2 }); ratmi.lihat(v3(11.6, 1.3, 4.0)); },
      c: tetap([11.7, 1.45, 4.5], [11.88, 1.2, 2.55], 30) },
    // "Sekarang, ada uji."
    { t: 51.85, n: "16 LEBAR meja uji disiapkan, warga berkumpul", luncur: false, w: "siang", m: "cerah", lebar: true, subjek: () => ratmi,
      a(s, t) { AQ.grup.visible = false; kerumun(t); },
      c: tetap([11.2, 1.65, 5.2], [11.2, 1.05, 1.4], 26) },
    // 17 "Kusno datang bawa harga paling murah."
    { t: 53.19, n: "17 Kusno datang membawa tumpukan tray, licik", w: "siang", m: "cerah", subjek: () => kusno, luncur: false,
      a(s, t) { AQ.grup.visible = false; kerumun(t); GT.jalanBawa(kusno, s, tumpukK, { asal: [11.95, -0.35], arah: 0, lebar: 0.31, tinggi: 0.1, maju: 0.26, y0: -0.02, putar: 0 }); GT.muka(kusno, "licik"); kusno.lihat(v3(11.2, 1.4, 3.6)); },
      c: tetap([11.2, 1.45, 3.6], [11.95, 1.05, 0.4], 30) },
    // 18 "Bagas datang bawa… akuarium. Kosong."
    { t: 56.03, n: "18 Bagas datang membawa akuarium kosong", w: "siang", m: "cerah", subjek: () => bagas, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); diri(kusno, 11.75, 0.95, -0.6, t); GT.muka(kusno, "licik", "remeh", seg(s, 1.0, 1.6)); kusno.lihat(kp(bagas));
        lepasAQ(); GT.jalanBawa(bagas, s + 0.2, AQ.grup, { asal: [11.2, -0.26], arah: 0, lebar: AQ.W, tinggi: 0.08, maju: 0.24, y0: -0.2, putar: 0 }); GT.muka(bagas, "datar"); bagas.lihat(v3(11.2, 1.0, 1.7)); },
      c: (s) => ({ p: v3(11.0, 1.4, 3.6), l: v3(11.2, 1.0, -0.26 + 0.62 * (s + 0.2)), mm: 30 }) },
    { t: 58.11, n: "19 Kerumunan bingung: menunjuk akuarium kosong (ikon ?)", w: "siang", m: "cerah", subjek: () => warga2, luncur: false,
      a(s, t) { kerumun(t, { tanpa: [warga1, pembeli] }); tumpukKDiTanah(); kusnoMeja(t, "remeh"); diri(bagas, 11.2, 1.15, 0, t); GT.muka(bagas, "datar");
        const W1 = posK(warga1), PB = posK(pembeli);
        warga1.root.visible = true; GerakLucu.tunjuk(warga1, t, s + 0.4, { asal: W1, arah: arahK(W1), ke: aqW(0, 0.2, 0), s: "L" }); GT.muka(warga1, "kaget"); warga1.lihat(aqW(0, 0.2, 0));
        pembeli.root.visible = true; GerakX.gestur(pembeli, t, "garuk", seg(s, 0.1, 0.5), { asal: PB, arah: arahK(PB), u: s + 0.5, s: "R" }); GT.muka(pembeli, "cemas"); pembeli.lihat(aqW(0, 0.2, 0));
        GT.muka(warga2, "kaget"); warga2.lihat(aqW(0, 0.2, 0)); },
      c: tetap([10.55, 1.6, 3.35], [11.95, 1.15, 1.75], 22) },
    // 20 "Diisi air."
    { t: 59.11, n: "20 Bagas menuang air dari jeriken, air naik", w: "siang", m: "cerah", subjek: () => bagas, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); kusnoMeja(t); const u = 0.8 + s * 1.15; S.jer.visible = false; const r = GT.tuang(bagas, t, u, jerG, { asal: [10.98, 1.2], arah: 0.15, mulut: aqW(-AQ.W / 4, AQ.H + 0.02, 0), tAkhir: 3.0 });
        AQ.air(0.82 * seg(u, 0.95, 3.1)); const tuj = aqW(-AQ.W / 4 + 0.02, Math.max(AQ.tinggiAir(), 0.01), 0.0); ALIR.atur(r.cucur, tuj, 0.012, r.w); },
      c: tetap([11.75, 1.3, 3.2], [11.1, 1.1, 1.6], 28) },
    // 21 "Telur Bagas dicemplungin pelan-pelan di sisi kiri. Semua tenggelam. Tidur di dasar."
    { t: 61.02, n: "21a Bagas mencemplungkan telur pelan → tenggelam rebah", w: "siang", m: "cerah", subjek: () => bagas, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); kusnoMeja(t); AQ.air(0.82); isiAkuarium(10, false); const e9 = TB[9]; e9.updateMatrixWorld(true);
        const tp = { p: e9.getWorldPosition(v3()), q: e9.getWorldQuaternion(e9.quaternion.clone()) }; isiAkuarium(9, false);
        const atas = v3(tp.p.x, aqW(0, AQ.tinggiAir() + 0.04, 0).y, tp.p.z);
        const r = GT.cemplung(bagas, t, s, telurA, { asal: [10.98, 1.2], arah: 0.12, atas, bibirY: aqW(0, AQ.H, 0).y, target: tp, tLepas: 0.9, tTenggelam: 1.2 });
        if (r.mendarat) { telurA.visible = false; isiAkuarium(10, false); } },
      c: tetap([11.08, 1.52, 2.85], [11.05, 1.08, 1.6], 30) },
    { t: 64.02, n: "21b SISIP dasar kaca: telur Bagas tidur semua", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); kusnoMeja(t); bagasMeja(t); AQ.air(0.82); isiAkuarium(10, false); },
      c: dorong([11.05, 1.04, 2.5], [11.05, 1.0, 2.3], [11.05, 0.87, 1.7], [11.05, 0.86, 1.7], 36, 40) },
    // 22 "Kusno ketawa." / KUSNO: "Gitu aja? Telur saya juga pasti tenggelam!" / "Telurnya dimasukin borongan."
    { t: 65.23, n: "22a DIALOG Kusno ketawa meremehkan (HEHE)", w: "siang", m: "cerah", subjek: () => kusno, bicara: () => kusno, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); AQ.air(0.82); isiAkuarium(10, false); trayK.userData.telurs.forEach((x) => (x.visible = true)); GT.celup(kusno, t, 0.25 + ((s * 0.6) % 0.8), trayK, { asal: [11.5, 1.18], arah: -0.1, mulut: aqW(AQ.W / 4, AQ.H, 0), lihat: v3(11.6, 1.45, 3.0) });
        if (s > 1.4) GT.muka(kusno, "remeh"); diri(bagas, 10.85, 1.15, 0.2, t); GT.muka(bagas, "datar"); bagas.lihat(kp(kusno)); },
      c: dorong([11.62, 1.45, 3.0], [11.6, 1.45, 2.8], [11.5, 1.35, 1.18], [11.5, 1.38, 1.18], 32, 34) },
    { t: 69.42, n: "22b Kusno menumpahkan setray telur ke sisi kanan", w: "siang", m: "cerah", subjek: () => kusno,
      a(s, t) { kerumun(t); tumpukKDiTanah(); AQ.air(0.82); const u = 1.05 + s; const r = GT.celup(kusno, t, u, trayK, { asal: [11.5, 1.18], arah: -0.1, mulut: aqW(AQ.W / 4, AQ.H, 0), lihat: aqW(AQ.W / 4, 0.1, 0) });
        isiAkuarium(10, true); tumpahTelur(u, aqW(AQ.W / 4, AQ.H, 0).add(v3(0, 0.12, 0))); AQ.luber(0.55 * seg(u, 2.25, 2.75)); diri(bagas, 10.85, 1.15, 0.2, t); GT.muka(bagas, "datar"); bagas.lihat(aqW(AQ.W / 4, 0.1, 0)); },
      c: tetap([11.35, 1.62, 3.4], [11.3, 1.15, 1.5], 30) },
    // 23 "Sebagian. Ngambang. Telur dari gudang."
    { t: 71.25, n: "23 AKUARIUM: telur Kusno sebagian ngambang", luncur: false, w: "siang", m: "cerah", sisip: true,
      a(s, t) { kerumun(t); tumpukKDiTanah(); bagasMeja(t); kusnoMeja(t, "remeh"); trayKDiMeja(); AQ.air(0.82); isiAkuarium(10, true); AQ.luber(0.5); },
      c: dorong([11.2, 1.02, 2.75], [11.32, 1.08, 2.3], [11.2, 0.93, 1.7], [11.36, 1.0, 1.7], 32, 36) },
    // 24 "Kusno ambil yang ngambang, diketuk ke bibir akuarium."
    { t: 74.22, n: "24 Kusno ketuk telur ngambang di bibir kaca → retak", w: "siang", m: "cerah", subjek: () => kusno, luncur: false,
      a(s, t) { kerumun(t); tumpukKDiTanah(); bagasMeja(t); trayKDiMeja(); AQ.air(0.82); isiAkuarium(10, true); AQ.luber(0.5); TK[1].visible = false;
        const ambil = aqW(TK[1].position.x, TK[1].position.y, TK[1].position.z), bibir = aqW(AQ.W / 4 + 0.05, AQ.H, AQ.D / 2);
        const r = GT.ketuk(kusno, t, s, telurK, { asal: [11.52, 1.2], arah: -0.15, ambil, bibir, ketuk: [1.15, 1.55] });
        if (r.retak) { telurK.visible = false; pecah.visible = true; pecah.position.copy(r.telur); pecah.rotation.set(0, 0, 0); pecah.userData.telur.rotation.set(0.15, 0, 0.75); pecah.userData.tetes.forEach((x) => (x.visible = s > 1.65)); } },
      c: tetap([11.8, 1.4, 3.1], [11.45, 1.2, 1.7], 30) },
    // 25 "Baunya bikin orang sepasar mundur."
    { t: 76.97, n: "25 Kerumunan mundur serempak, tutup hidung", w: "siang", m: "cerah", lebar: true, subjek: () => ratmi, luncur: false,
      a(s, t) { AQ.air(0.82); isiAkuarium(10, true); AQ.luber(0.5); pecahTetap(); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t, "kaget");
        const L = aqW(0, 0.2, 0), TG = new Map([[ratmi, ["R", 0.3]], [pembeli, ["R", 0.32]], [warga1, ["L", 0.35]], [warga2, [null, 0.28]], [pembeli2, ["L", 0.34]]]);
        KER.forEach(([k, a]) => { const [tg, t0] = TG.get(k); GT.mundur(k, t, s, Object.assign({ asal: a, arah: arahK(a), t0, tangan: tg, lihat: L }, tg ? {} : { muka: "kaget" })); });
        GT.diam(kusno, t, { asal: KS, arah: hadap(KS[0], KS[1], PUSAT.x, 2.6) }); GT.muka(kusno, "kaget"); },
      c: tetap([11.35, 1.9, 5.9], [11.35, 1.1, 1.95], 22) },
    { t: 79.36, n: "26a SISIP dasar kaca: sisa telur Kusno tenggelam", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true }); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t); kusnoMeja(t, "kaget"); },
      c: dorong([11.32, 1.04, 2.5], [11.4, 1.0, 2.35], [11.32, 0.87, 1.7], [11.4, 0.86, 1.7], 36, 38) },
    { t: 80.94, n: "26b CLOSE telur Kusno pelan-pelan berdiri", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true }); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t); kusnoMeja(t, "kaget"); const e = TK[8]; e.visible = true; e.position.set(AQ.W / 4, 0, 0.02); GT.telurBerdiri(e, s, { t0: 0.1, dur: 1.5, dasar: AQ.tebal, yaw: 0.6 }); },
      c: tetap([11.36, 0.9, 2.3], [11.36, 0.85, 1.7], 44) },
    // 27 "Bu Ratmi langsung nyoret nama Kusno."
    { t: 82.82, n: "27 Bu Ratmi mencoret nama KUSNO", w: "siang", m: "cerah", subjek: () => ratmi, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true, tanpa: [ratmi] }); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t); kusnoMeja(t, "kaget");
        GT.buku(ratmi, t, s, s < 1.2 ? bukuR : bukuC, pena, { asal: posK(ratmi, true), arah: RCORET(), mode: "coret", t0: 0.6 }); bukuR.visible = s < 1.2; bukuC.visible = s >= 1.2; },
      c: tetap([11.75, 1.42, 4.6], [12.45, 1.2, 2.95], 30) },
    // KUSNO: "Lho, kan tenggelam!"
    { t: 85.22, n: "28 DIALOG Kusno protes menunjuk akuarium", w: "siang", m: "cerah", subjek: () => kusno, bicara: () => kusno, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true, tanpa: [ratmi] }); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t);
        GT.buku(ratmi, t, 5, bukuC, pena, { asal: posK(ratmi, true), arah: RCORET(), mode: "coret", t0: 0.6 }); bukuR.visible = false; GT.muka(ratmi, "tegas"); ratmi.lihat(kp(kusno));
        GT.protes(kusno, t, s, { asal: KS, arah: 0.35, ke: aqW(AQ.W / 4, 0.05, 0), lihat: kp(ratmi), tBicara: [99, 99] }); },
      c: tetap([11.05, 1.45, 3.5], [11.6, 1.3, 1.2], 30) },
    // BAGAS: "Tenggelam. Tapi berdiri, Pak. Kelamaan di gudang."  (v2.5: jawaban dari tokoh, bukan narator)
    { t: 86.6, n: "28b DIALOG Bagas menjawab tenang, menunjuk telur berdiri", w: "siang", m: "cerah", subjek: () => bagas, bicara: () => bagas, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true, tanpa: [ratmi] }); tumpukKDiTanah(); trayKDiMeja(); kusnoMeja(t, "kaget"); kusno.lihat(kp(bagas));
        GT.buku(ratmi, t, 5, bukuC, pena, { asal: posK(ratmi, true), arah: RCORET(), mode: "coret", t0: 0.6 }); bukuR.visible = false; GT.muka(ratmi, "tegas"); ratmi.lihat(kp(bagas));
        const ar = hadap(BG[0], BG[1], 11.5, 2.6);   // setengah menghadap kamera, kepala menoleh ke Kusno
        if (s < 0.95) diri(bagas, BG[0], BG[1], ar, t); else { bagas.root.visible = true; GerakLucu.tunjuk(bagas, t, s - 0.95, { asal: BG, arah: ar, ke: aqW(AQ.W / 4, 0.06, 0), s: "L" }) }
        GT.muka(bagas, "datar"); bagas.lihat(s < 0.95 || s > 2.0 ? kp(kusno) : aqW(AQ.W / 4, 0.06, 0)); },
      c: dorong([11.85, 1.47, 2.9], [11.8, 1.45, 2.7], [11.12, 1.33, 1.18], [11.12, 1.35, 1.18], 29, 32) },   // 18 Des: sedikit lebar & geser kanan agar kepala Kusno utuh
    // 29 "Kulit telur punya lubang-lubang kecil."
    { t: 90.0, n: "29 PENJELAS close kulit telur: pori-pori menyala", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { tiga("tahap", 0); S.PN.pori(seg(s, 0.2, 0.9)); S.PN.rongga(0.08); },
      c: dorong([600.45, 1.3, 1.9], [600.42, 1.3, 1.6], [600.25, 1.25, 0], [600.25, 1.25, 0], 34, 36) },
    // "Makin lama disimpan, isinya nguap, rongga udaranya makin gede."
    { t: 91.5, n: "30 PENJELAS penampang: pori menyala, rongga membesar", w: "siang", m: "cerah", lebar: true, luncur: false, teks: [[0.7, 2.6, "RONGGA UDARA<br>MEMBESAR"]],
      a(s, t) { tiga("tahap", 0); S.PN.pori(1); S.PN.rongga(lerp(0.08, 0.85, seg(s, 0.7, 2.5))); },
      c: dorong([600, 1.05, 3.7], [600.6, 1.12, 3.3], [600, 0.98, 0], [600, 0.98, -0.1], 32, 34) },
    // "Segar, tidur. Agak lama, berdiri: rak kanan."  (shot 32 RAK KANAN dilebur jadi teks di sini)
    { t: 94.16, n: "31 PENJELAS akuarium besar: tidur → berdiri", w: "siang", m: "cerah", lebar: true,
      teks: [[2.7, 3.6, "RAK KANAN:<br>HARI INI"]],
      a(s, t) { tiga("tahap", s); },
      c: dorong([603.25, 1.15, 4.2], [603.95, 1.15, 4.0], [603.25, 1.0, -0.6], [603.95, 1.0, -0.6], 36, 38) },
    // "Kelamaan? Ngambang."
    { t: 97.76, n: "33a PENJELAS telur kelamaan: naik lalu ngambang", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { tiga("naik", s); },
      c: dorong([603.6, 1.35, 2.75], [603.6, 1.4, 2.45], [603.6, 1.2, -0.6], [603.6, 1.35, -0.6], 40, 44) },
    // "Ngambang." -> kilas balik hook: yang dibuang Bagas tiap pagi = telur ngambang (hook terbayar tanpa kata baru)
    { t: 99.13, n: "33b KILAS hook: Bagas membuang telur ngambang ke tong", w: "pagi", m: "kilas", subjek: () => bagas, luncur: false,
      a(s, t) { GT.lempar(bagas, t, Math.max(0, s - 0.1), telurA, { asal: [9.78, -0.1], arah: -2.0, ke: TONG, tLepas: 0.8, dur: 0.65, lengkung: 0.45, tetapTampak: true }); },
      c: tetap([8.35, 1.2, -0.4], [9.65, 1.0, -0.12], 28) },
    // "Disusun terbalik biar rongganya tetap di atas, lebih awet."
    { t: 101.84, n: "34 PENJELAS penampang ditegakkan: rongga tetap di atas", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { S.PN.rongga(0.3); S.PN.grup.rotation.z = lerp(P / 2, 0, seg(s, 0.4, 1.6)); },
      c: tetap([600.5, 1.0, 3.0], [600, 0.98, 0], 34) },
    // "Yang dibilang palsu, justru yang paling segar."
    { t: 104.5, n: "37 Kusno pucat berkeringat", w: "siang", m: "cerah", subjek: () => kusno, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true, muka: "datar" }); tumpukKDiTanah(); trayKDiMeja(); bagasMeja(t); diri(kusno, 11.55, 1.2, -0.1, t); GT.muka(kusno, "pucat"); kusno.lihat(aqW(0, 0.1, 0)); kusno.J.kepala.rotation.x += 0.1; },
      c: dorong([11.55, 1.5, 2.6], [11.55, 1.5, 2.4], [11.55, 1.42, 1.2], [11.55, 1.45, 1.2], 34, 40) },
    // "Pesanan seribu butir jatuh ke Bagas."
    { t: 107.1, n: "38 SISIP buku pesanan: BAGAS · 1.000 BUTIR", w: "siang", m: "cerah", sisip: true, luncur: false,
      a(s, t) { aqPasca(); kerumun(t, { pasca: true, muka: "hangat", tanpa: [ratmi] }); tumpukKDiTanah(); trayKDiMeja(); },
      c: dorong([11.75, 1.25, 2.2], [11.75, 1.15, 2.1], [11.75, 0.79, 1.92], [11.75, 0.79, 1.92], 38, 42) },
    // "Lapak ibunya nggak jadi dijual."
    { t: 108.66, n: "40 Ibu kembali duduk di lapak, tersenyum", w: "pagi", m: "hangat", subjek: () => ibu, luncur: false,
      a(s, t) { S.terpal.userData.buka(1); kursi.visible = true; kursi.position.set(10.5, 0, -2.15); kursi.rotation.y = 0; ibu.root.visible = true; lapakBesok();
        Gerak.duduk(ibu, t, { kursi: [10.5, -2.15], arah: -0.15, dudukY: 0.45 }); GT.muka(ibu, "hangat"); ibu.lihat(v3(10.3, 1.2, 0.5));
        diri(bagas, 10.0, -2.05, 0.35, t); GT.muka(bagas, "hangat"); bagas.lihat(kp(ibu)); },
      c: dorong([10.35, 1.55, 0.3], [10.33, 1.5, 0.0], [10.25, 1.1, -2.0], [10.25, 1.12, -2.0], 26, 28) },
    // "Dan terpalnya? Pesan ibunya."
    { t: 110.33, n: "35 Bagas menatap terpal yang terbuka", w: "pagi", m: "hangat", subjek: () => bagas, luncur: false,
      a(s, t) { lapakBesok(); kursi.visible = true; kursi.position.set(10.5, 0, -2.15); kursi.rotation.y = 0; ibu.root.visible = true; Gerak.duduk(ibu, t, { kursi: [10.5, -2.15], arah: -0.15, dudukY: 0.45 }); GT.muka(ibu, "hangat"); ibu.lihat(kp(bagas));
        S.terpal.userData.buka(1); diri(bagas, 9.8, -2.12, P + 0.08, t); GT.muka(bagas, "datar", "sedih", seg(s, 0.6, 1.2)); bagas.lihat(v3(9.8, 0.8, -3.05)); },
      c: tetap([9.72, 1.25, -3.35], [9.8, 1.35, -2.12], 30) },
    // "Jangan nguji di depan pembeli, nanti dikira jelek semua."
    { t: 111.76, n: "36 KENANGAN ibu berpesan ke Bagas kecil di balik terpal", w: "pagi", m: "kilas", subjek: () => ibu, luncur: false,
      a(s, t) { diri(ibu, 10.75, -2.95, P / 2 + 0.25, t); GT.tadah(kecil, t, telurB, { asal: [11.3, -2.9], arah: -P / 2 - 0.55, ke: kp(ibu) });
        GT.muka(ibu, "hangat"); GT.bicara(ibu, s, 0.2, 3.0, 1); ibu.lihat(kp(kecil)); },
      c: dorong([12.0, 1.34, -1.95], [11.92, 1.32, -2.02], [10.78, 1.2, -2.95], [10.8, 1.22, -2.95], 30, 32) },   // 18 Des: dari sisi si kecil -> wajah ibu (penutur) tampak
    // 41 "Besoknya, Kusno nyamperin lapak Bagas."
    { t: 114.55, n: "41 Kusno berjalan ke lapak Bagas", w: "pagi", m: "cerah", subjek: () => kusno, luncur: false,
      a(s, t) { lapakBesok(); kusno.root.visible = true; Gerak.jalan(kusno, s, { asal: [11.55, -0.3], arah: -P / 2 - 0.12, gaya: "santai" }); GT.muka(kusno, "canggung"); kusno.lihat(v3(9.6, 1.4, -2.0));
        diri(bagas, 9.6, -2.0, 0.3, t); GT.muka(bagas, "datar"); },
      c: tetap([9.85, 1.4, 1.45], [11.0, 1.1, -0.3], 28) },
    // KUSNO: "Gas… telur di gudang, buat kamu aja. Setengah harga."
    { t: 116.95, n: "42 DIALOG Kusno canggung lap keringat", w: "pagi", m: "cerah", isi: 1.9,   /* 18 Des: Kusno membelakangi matahari, wajah gelap & kumis hilang */ subjek: () => kusno, bicara: () => kusno, luncur: false,
      a(s, t) { lapakBesok(); GT.lapKeringat(kusno, t, s, { asal: [10.2, -0.45], arah: P + 0.45, ke: v3(9.6, 1.45, -2.0), tBicara: [99, 99], tAkhir: 3.0 });
        diri(bagas, 9.6, -2.0, 0.3, t); GT.muka(bagas, "datar"); bagas.lihat(kp(kusno)); },
      c: tetap([10.38, 1.5, -2.3], [10.2, 1.3, -0.45], 28) },
    // 43 "Bagas nyodorin akuarium."
    { t: 120.37, n: "43 AKHIR Bagas diam menyodorkan akuarium", w: "pagi", m: "cerah", isi: 1.3, subjek: () => bagas, luncur: false,
      a(s, t) { lepasAQ(); AQ.air(0.82); lapakBesok(); diri(kusno, 10.2, -0.45, P - 0.06, t); GT.muka(kusno, "canggung"); kusno.lihat(aqW(0, 0.2, 0)); GT.sodor(bagas, t, s, AQ.grup, { asal: [10.3, -2.0], arah: 0, dari: v3(10.3, 0.81, -1.62), jarak: 0.25, lebar: AQ.W, tinggiPegang: 0.2, ke: v3(10.25, 1.45, -0.2) }); },
      c: dorong([10.95, 1.45, 0.45], [10.9, 1.42, 0.2], [10.3, 1.05, -1.6], [10.3, 1.08, -1.6], 30, 32) },
    // BAGAS: "Cemplungin dulu, Pak."  (sengatan: membalik ejekan "Gitu aja? Telur saya juga pasti tenggelam!")
    { t: 122.45, n: "44 AKHIR Bagas: Cemplungin dulu, Pak", w: "pagi", m: "cerah", subjek: () => bagas, bicara: () => bagas, luncur: false,
      a(s, t) { lapakBesok(); lepasAQ(); AQ.air(0.82); diri(kusno, 10.2, -0.45, P - 0.06, t); GT.muka(kusno, "canggung"); kusno.lihat(aqW(0, 0.2, 0));
        GT.sodor(bagas, t, 2.1, AQ.grup, { asal: [10.3, -2.0], arah: 0, dari: v3(10.3, 0.81, -1.62), jarak: 0.25, lebar: AQ.W, tinggiPegang: 0.2, ke: kp(kusno) });
        GT.muka(bagas, "datar"); bagas.lihat(kp(kusno)); },
      c: dorong([10.62, 1.38, -0.15], [10.58, 1.37, -0.35], [10.3, 1.27, -2.0], [10.3, 1.29, -2.0], 34, 38) }
  ];
  const DUR = 125.0;

  // ---------------- SUASANA per beat (18 Des, SUASANA.md: paparan turun, kabut udara, ganti suasana di titik balik) ----------------
  const PR = Suasana.PRESET, ubah = (asal, x) => Object.assign({}, PR[asal], x);
  PR.tnPagi = ubah("pagi", { arah: [-0.75, 0.42, 0.5], sunW: [1.0, 0.88, 0.74], sunI: 3.1, hemiI: 0.3, horizon: [0.84, 0.9, 0.99], kabut: [0.8, 0.86, 0.94], kabutDekat: 18, kabutJauh: 110 });
  PR.tnTerik = ubah("siang", { sunW: [1.0, 0.93, 0.78], sunI: 3.8, hemiI: 0.3, kabut: [0.86, 0.86, 0.82], kabutDekat: 25, kabutJauh: 150 });
  PR.tnGudang = ubah("siang", { arah: [-0.3, 0.9, 0.25], sunW: [1.0, 0.82, 0.6], sunI: 2.2, hemi: [0.7, 0.66, 0.6], hemiI: 0.3 });
  PR.tnEmas = ubah("pagi", { arah: [-0.8, 0.3, 0.5], sunW: [1.0, 0.72, 0.42], sunI: 3.2, hemi: [0.9, 0.78, 0.66], hemiI: 0.32, horizon: [1.1, 0.88, 0.7], kabut: [0.95, 0.82, 0.66], kabutDekat: 20, kabutJauh: 120 });
  const SUASANA_BEAT = (t) =>
    t < 4.5 ? ["tnPagi", "hook"] : t < 31.3 ? ["tnPagi", "pagiDingin"] : t < 36.7 ? null : t < 37.6 ? ["tnPagi", "redup"] : t < 43.2 ? ["tnGudang", "gudang"] :
    t < 59.1 ? ["tnTerik", "cerah"] : (t > 74 && t < 79) ? ["tnTerik", "tegang"] : t < 90 ? ["tnTerik", "terik"] :
    (t > 99 && t < 99.5) ? ["tnPagi", "kilas"] : t < 104.4 ? ["siang", "penjelas"] : t < 105 ? ["tnTerik", "dingin"] : t < 108.6 ? ["tnTerik", "cerah"] :
    (t > 111.7 && t < 111.8) ? ["tnPagi", "kilas"] : t < 114.5 ? ["tnEmas", "hangat"] : ["tnEmas", "emas"];
  SHOT.forEach((sh) => { const b = SUASANA_BEAT(sh.t); if (b) { sh.w = b[0]; sh.m = b[1]; } if (sh.isi == null) sh.isi = sh.m === "kilas" ? 0.6 : 0.5; });

  // ---------------- lipsinkron penutur dialog (Kusno & pembeli) ----------------
  const KATA = window.KATA_TELUR, BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_TELUR }), PENUTUR = [[kusno, "kusno"], [pembeli, "pembeli"], [bagas, "bagas"]];
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { k.st.bicara = 0; if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}.ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}"; document.head.appendChild(css);

  const EFEK = [
    { t: 65.41, d: 1.3, jenis: "ikon", teks: "HEHE", di: () => [{ p: kp(kusno), r: 0.32 }], sisi: 1 },
    { t: 58.26, d: 0.8, jenis: "ikon", teks: "?", di: () => [{ p: kp(warga2), r: 0.3 }], sisi: 1 },
    { t: 104.8, d: 2.0, jenis: "ikon", teks: "keringat", di: () => [{ p: kp(kusno), r: 0.32 }], sisi: -1 },
    { t: 117.25, d: 2.6, jenis: "ikon", teks: "keringat", di: () => [{ p: kp(kusno), r: 0.32 }], sisi: 1 }
  ];
  K.mulai({
    nama: "TelurNgambang", DUR, SHOT, BENDA, KATA, EFEK, LUNCUR: 0.55, SUB: { kata: 2, kapital: false },
    env: ["pagi", "siang", "senja", "tnPagi", "tnTerik", "tnGudang", "tnEmas"],
    GRADE: {   // 18 Des: paparan diturunkan (terang 141 -> sasaran 85-110), vignet lebih tegas
      cerah: { sat: 1.04, kon: 1.08, suhu: 0.05, exp: 0.66, vig: 0.34 }, redup: { sat: 0.88, kon: 1.06, suhu: -0.02, exp: 0.65, vig: 0.38 },
      hook: { sat: 1.04, kon: 1.08, suhu: 0.0, exp: 0.78, vig: 0.3 },   // frame 0 wajib terang (HOOK.md)
      pagiDingin: { sat: 0.98, kon: 1.07, suhu: -0.02, exp: 0.66, vig: 0.36 }, terik: { sat: 1.08, kon: 1.12, suhu: 0.08, exp: 0.68, vig: 0.36 },
      gudang: { sat: 0.82, kon: 1.14, suhu: 0.06, exp: 0.61, vig: 0.48 }, tegang: { sat: 0.9, kon: 1.14, suhu: -0.03, exp: 0.65, vig: 0.42 },
      dingin: { sat: 0.82, kon: 1.08, suhu: -0.06, exp: 0.65, vig: 0.4 }, sedih: { sat: 0.72, kon: 1.06, suhu: -0.05, exp: 0.63, vig: 0.44 },
      penjelas: { sat: 1.0, kon: 1.05, suhu: 0.06, exp: 0.70, vig: 0.3 }, kilas: { sat: 0.85, kon: 1.0, suhu: 0.22, exp: 0.72, vig: 0.46 },
      hangat: { sat: 1.06, kon: 1.06, suhu: 0.17, exp: 0.70, vig: 0.34 }, emas: { sat: 1.1, kon: 1.08, suhu: 0.22, exp: 0.70, vig: 0.36 } },
    KUNING: new Set(["TELUR", "MULUS", "TERPAL", "TERBALIK", "KANAN", "PALSU", "DIJUAL", "GUDANG", "SERIBU", "UJI", "AKUARIUM", "KOSONG", "TENGGELAM", "NGAMBANG", "BERDIRI", "BUSUK", "RONGGA", "SEGAR", "AWET", "LUBANG-LUBANG", "MUNDUR"]),
    reset(t, sh) { normal(t); if (t < 56.03) AQ.grup.visible = false; setBuku(t >= 107.1 && t < 108.66 ? "bagas" : "kosong"); },
    setelahAksi(t) { S.update(t); },
    awal: 1.2
  });
})();
