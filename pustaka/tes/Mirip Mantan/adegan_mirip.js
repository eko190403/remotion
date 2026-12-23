/* MIRIP MANTAN — adegan final 9:16. Naskah milik user (NASKAH.md v4). Waktu kalimat dari kata-mirip.js (buat-audio-mirip.py).
   Set = SetKantorSiang, gerak = GerakMirip (sama persis dengan Lab Gerak yang disetujui), foto twist = FotoMantan (dirender dari rig).
   node cuplik.js "Mirip Mantan/Mirip_Mantan.html" MiripMantan <detik...> · node cek-kamera.js "Mirip Mantan/Mirip_Mantan.html" MiripMantan */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.6 } }), { v3, scene, add, tk } = K, P = Math.PI, GM = GerakMirip, { muka, RL, seg, lerp, diri, duduk, jalan } = GM;
  const W = window.WAKTU_MIRIP, DUR = W.DUR;
  const KT = SetKantorSiang.buat(scene, {}), M = KT.meja; KT.pot.scale.setScalar(0.38);   // tanaman lebih pendek: cangkir yang terjangkau tangan Rina (duduk) tetap di atas pucuk daun
  const rina = tk("bu_rina"), joni = tk("joni_kantor"), dodi = tk("mas_dodi"), bos = tk("pak_bos"), pj = tk("pegawai_jilbab"), pk = tk("pegawai_kumis");
  const kopi = add(Properti.cangkirKopi(), "kopi"), kotak = add(Properti.kotakGorengan(), "kotak gorengan Joni"), kotakD = add(Properti.kotakGorengan(), "kotak gorengan Dodi"), gor = add(Properti.gorengan({ jenis: "bakwan", seed: 9 }), "gorengan"), BENDA = [kopi, kotak, kotakD, gor];
  gor.scale.setScalar(0.62); const alir = GM.aliran(scene);
  KT.bingkai.userData.setFoto(FotoMantan.buat(K.R, GM));
  const KR = M.rina.kursi(), KJ = M.joni.kursi(), KD = M.dodi.kursi(), POT = () => KT.pot.localToWorld(KT.pot.userData.tanah.clone()), HJ = v3(-1.5, 0.98, -0.1);
  const kpl = (k) => k.posisi("kepala");
  const latar = (t) => { duduk(pj, M.latar1.kursi(), t + 2); duduk(pk, M.latar3.kursi(), t + 3); muka(pj, "kalem"); muka(pk, "kalem"); };
  const dodiDuduk = (t) => { duduk(dodi, KD, t + 1); muka(dodi, "kalem"); };
  const bingkaiBerdiri = () => KT.bingkai.userData.set(1, 0);
  // kamera bahu-lewat: OTS = dari belakang Rina ke wajah Joni (berdiri di depan meja Rina); OTS2 = dari belakang Joni ke wajah Rina
  const OTS = (mm, d) => () => { const h = K.kepala(joni); return { p: v3(-0.85, 1.35, -1.3), l: h.clone().add(v3(0, -0.15, 0)), mm: mm || 40, gg: 0.05 }; };
  const OTS2 = (mm) => () => { const h = K.kepala(rina); return { p: v3(-0.6, 1.6, 1.5), l: h.clone().add(v3(0, -0.12, 0)), mm: mm || 40, gg: 0.05 }; };
  const dorong = (c, k) => (s, u) => { const o = c(s, u); return Object.assign({}, o, { mm: o.mm * (1 + (k || 0.08) * u) }); };   // push-in pelan

  // ---------------- AKSI BERSAMA ----------------
  // HOOK (0-6.4): Joni menyodorkan kopi sambil nyengir, Rina meraih dengan dingin, menuangnya ke pot, Joni membeku. T = detik video.
  function hook(T) {
    latar(T); dodiDuduk(T); duduk(rina, KR, T); diri(joni, -1.45, 0.6, P + 0.45, T);
    const raih = seg(T, 1.1, 1.6), bawa = seg(T, 1.8, 2.5), miring = seg(T, 2.7, 3.3) * (1 - seg(T, 5.0, 5.5));
    if (T < 1.8) { GM.sodorKopi(joni, kopi, seg(T, 0, 0.4), seg(T, 0.6, 1.2), HJ); muka(joni, "cengir"); } else { GM.condong(joni, 0.1); muka(joni, "cengir", "kaku", seg(T, 4.9, 5.4)); }
    GM.condong(rina, 0.25 * raih * (1 - bawa)); muka(rina, "dingin"); rina.lihat(kpl(joni));
    if (T >= 1.1 && T < 1.8) GM.pegangKopi(rina, "R", kopi, HJ.clone().add(v3(0, 0.05, 0)), raih, RL(rina, -0.9, 0.5, -0.2));
    if (T >= 1.8) { const p = GM.tuangKopi(rina, kopi, POT(), miring); if (bawa < 1) kopi.position.lerp(HJ.clone().add(v3(0, -0.06, 0)), 1 - bawa); alir(p, POT(), miring > 0.75 && T < 5.0); rina.lihat(kpl(joni)); }
    joni.lihat(T < 3.0 ? kpl(rina) : T < 4.9 ? POT() : kpl(rina));
  }
  // meja Joni: duduk, kotak gorengan di meja
  const kotakJoni = () => { M.joni.grup.updateMatrixWorld(true); kotak.visible = true; kotak.position.copy(M.joni.W(0.3, 0.75, -0.05)); kotak.rotation.set(0, 0, 0); };
  // PAK BOS (T = detik sejak 37.3): masuk dari kanan, berhenti di belakang Joni, tepuk bahu; Rina menoleh; Bos membeku
  function bosAksi(T, t) {
    latar(t); dodiDuduk(t); duduk(joni, KJ, t); duduk(rina, KR, t); kotakJoni(); const tW = 1.2;
    if (T < tW) jalan(bos, T + 0.4, 2.2, -1.45, -P / 2, "santai"); else { diri(bos, 0.55, -1.3, 0.75, t); GM.tepukBahu(bos, joni, T - tW, seg(T, tW, tW + 0.25) * (1 - seg(T, 4.3, 4.6)), "bahuR"); }
    const beku = t > 45.15; muka(bos, beku ? "beku" : "bos"); if (beku) bos.st.kedipManual = 0; bos.lihat(T < 4.6 ? kpl(joni) : kpl(rina));
    muka(joni, T < 1.0 ? "polos" : t < 45.15 ? "bahagia" : "kaku"); joni.lihat(T < 4.4 ? kpl(bos) : kpl(rina));
    GM.angkatBingkai(rina, KT.bingkai, 1, 0); muka(rina, "dingin"); GM.tolehPelan(rina, kpl(bos), seg(t, 41.75, 42.2)); if (t > 46.3) rina.st.kedipManual = 0;
  }

  // HOOK v2 (usul penilai): video dibuka langsung di tengah tuangan. Waktu video t -> waktu aksi hook T.
  //  t 0-3.0: tuangan berjalan (T 3.2->5.0) · t 3.0-6.4: Joni membeku pelan (T 5.0->5.8)
  const HT = (t) => t < 3.0 ? 3.2 + 0.6 * t : 5.0 + (t - 3.0) * (0.8 / 3.4);
  // ---------------- SHOT ----------------
  const sk = (a, b, n) => [a, b, `JONI ${n === 3 ? "<span style=\"color:#ff4a3a\">0</span>" : "0"} – ${n} BU RINA`, "tahun"];
  const SHOT = [
    // ===== HOOK =====
    { t: 0, n: "S1 HOOK: kopi langsung dituang ke pot (gluk-gluk)", w: "siang", m: "cerah", sisip: true, teks: [[0.05, 1.75, "DIBENCI TANPA SALAH", "judul"]],
      a: (s, t) => hook(HT(t)), c: (s, u) => { const p = POT(); return { p: p.clone().add(v3(-0.1 - 0.04 * u, 0.36, 0.78 - 0.08 * u)), l: p.clone().add(v3(0.07, 0.22, -0.04)), mm: 36, gg: 0 }; } },
    { t: 1.8, n: "S2 Rina menuang sambil menatap Joni dingin", w: "siang", m: "cerah", subjek: () => rina,
      a: (s, t) => hook(HT(t)), c: dorong(OTS2(36), 0.08) },
    { t: 3.3, n: "S3 Joni masih nyengir, lalu cengirnya kaku", w: "siang", m: "cerah", subjek: () => joni,
      a: (s, t) => hook(HT(t)), c: dorong(OTS(40), 0.1) },
    { t: 4.9, n: "S4 Joni membeku (dekat)", w: "siang", m: "cerah", subjek: () => joni,
      a: (s, t) => hook(HT(t)), c: dorong(OTS(50), 0.12) },
    // ===== PERKENALAN BU RINA =====
    { t: 6.4, n: "S5 Joni lewat; Bu Rina melirik tajam mengikuti (zing) — bingkai telungkup di mejanya", w: "siang", m: "cerah", subjek: () => rina, label: [0.6, 3.3],
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); if (s < 1.6) { jalan(joni, s + 1.0, -1.2, 0.85, P / 2); muka(joni, "lemas"); }
        muka(rina, "dingin", "sinis", seg(s, 0.45, 0.7)); GM.tolehPelan(rina, s < 1.6 ? kpl(joni) : v3(-0.7, 1.15, 1.6), 0.6 + 0.4 * seg(s, 0, 1.2)); },
      c: (s, u) => { const h = K.kepala(rina), q = GM.ss(u); return { p: v3(lerp(-1.3, -1.4, q), lerp(1.5, 1.38, q), lerp(1.9, 1.1, q)), l: v3(lerp(-1.35, -1.45, q), lerp(1.0, h.y - 0.08, q), -0.8), mm: lerp(30, 38, q), gg: 0.05 }; } },
    // ===== USAHA 1: GORENGAN =====
    { t: 10.3, n: "S7 \"Gorengan, Bu?\"", w: "siang", m: "cerah", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.sodorKotak(joni, kotak, seg(s, 0, 0.3)); muka(joni, "semangat"); rina.lihat(kpl(joni)); joni.lihat(kpl(rina)); muka(rina, "dingin"); },
      c: OTS(38) },
    { t: 11.6, n: "S8 \"Saya diet.\" (telapak menolak)", w: "siang", m: "cerah", subjek: () => rina, bicara: () => rina,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.sodorKotak(joni, kotak, 1); muka(joni, "semangat", "kaku", seg(s, 0.9, 1.2));
        GM.tolak(rina, seg(s, 0, 0.25)); muka(rina, "dingin", "ketus", seg(s, 0, 0.2)); rina.lihat(kpl(joni)); joni.lihat(kpl(rina)); },
      c: dorong(OTS2(40), 0.08) },
    { t: 13.0, n: "S9 Joni pergi; di belakangnya Rina comot gorengan Mas Dodi & mengunyah — skor 0-1", w: "siang", m: "cerah", lebar: true, subjek: () => rina, teks: [sk(1.0, 1.7, 1)],
      a: (s, t) => { latar(t); duduk(rina, KR, t); jalan(joni, s + 0.4, -1.1, 0.75, P / 2 + 0.2); muka(joni, "lemas");
        diri(dodi, -2.2, -0.05, P / 2, t);   /* kotak di depan pot, bukan menembus tanaman */ GM.pegangKotak(dodi, kotakD, 0.5); muka(dodi, "santai"); const ambil = kotakD.localToWorld(v3(0, 0.03, 0)), f = seg(s, 0.05, 0.9);
        GM.comot(rina, ambil, f, gor); rina.J.perut.rotation.y += -0.25 * (1 - seg(s, 0.8, 1.2)); muka(rina, f > 0.8 ? "kunyah" : "dingin"); rina.lihat(f < 0.45 ? ambil : null); dodi.lihat(kpl(rina)); },
      c: (s, u) => ({ p: v3(-1.4, 1.35, 3.6 - 0.3 * u), l: v3(-1.6, 1.0, -0.4), mm: 34, gg: 0.06 }) },
    // ===== USAHA 2: PUJI BAJU =====
    { t: 14.7, n: "S10 \"Bajunya bagus, Bu!\" (jempol)", w: "siang", m: "cerah", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.jempol(joni, seg(s, 0.05, 0.3), s); muka(joni, "semangat"); joni.lihat(kpl(rina)); rina.lihat(kpl(joni)); muka(rina, "dingin"); },
      c: dorong(OTS(36), 0.1) },
    { t: 16.2, n: "S11 \"Ini seragam.\" → mundur: semua berseragam sama — skor 0-2", w: "siang", m: "cerah", subjek: () => rina, bicara: () => rina, teks: [sk(1.6, 2.2, 2)],
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.jempol(joni, 1 - seg(s, 0.9, 1.3), s + 1.5); muka(joni, "semangat", "kaku", seg(s, 0.9, 1.3)); joni.lihat(kpl(rina)); rina.lihat(kpl(joni)); muka(rina, "ketus"); },
      c: (s, u) => { const h = K.kepala(rina), q = GM.ss(seg(s, 1.0, 2.1)); return { p: v3(lerp(-0.6, -2.75, q), lerp(1.6, 1.95, q), lerp(1.5, 3.5, q)), l: h.clone().add(v3(0, -0.12, 0)).lerp(v3(-2.3, 0.95, -1.3), q), mm: lerp(40, 24, q), gg: 0.05 }; }, lebar: true },
    // ===== USAHA 3: IKUT KETAWA =====
    { t: 18.4, n: "S12 Bu Rina curhat ke Mas Dodi: \"…terus saya ditilang, lima ratus ribu!\"", w: "siang", m: "cerah", subjek: () => rina, bicara: () => rina,
      a: (s, t) => { latar(t); duduk(rina, KR, t); dodiDuduk(t); dodi.J.perut.rotation.y += 0.5; dodi.J.kepala.rotation.y += 0.3; GM.curhat(rina, s, seg(s, 0, 0.3)); muka(rina, "kesal"); rina.lihat(kpl(dodi)); dodi.lihat(kpl(rina)); },
      c: (s, u) => ({ p: v3(-2.45, 1.35, 2.0 - 0.25 * u), l: v3(-2.45, 1.0, -0.6), mm: 28, gg: 0.06 }) },
    { t: 21.6, n: "S13 Joni ngakak sendirian dari mejanya", w: "siang", m: "cerah", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { latar(t); duduk(joni, KJ, t); kotakJoni(); GM.ngakak(joni, s, seg(s, 0, 0.15), seg(t, 22.95, 23.2)); },
      c: K.potret(joni, "sedang", { mm: 42 }) },
    { t: 23.0, n: "S14 Bu Rina menoleh pelan, tatapan tajam (hening)", w: "siang", m: "dingin", subjek: () => rina,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); duduk(joni, KJ, t); muka(rina, "kesal", "tajam", seg(s, 0, 0.4)); GM.tolehPelan(rina, kpl(joni), seg(s, 0.1, 1.2)); rina.st.kedipManual = 0; },
      c: (s, u) => { const c = K.potret(rina, "dekat", { mm: 50, yawAbs: 1.1 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.12 * u) }); } },
    { t: 25.2, n: "S15 Tawa Joni membeku — skor 0-3", w: "siang", m: "dingin", subjek: () => joni, teks: [sk(0.8, 1.4, 3)],
      a: (s, t) => { latar(t); duduk(joni, KJ, t); kotakJoni(); GM.ngakak(joni, 2, 1, 1); joni.lihat(v3(-1.5, 1.1, -0.6)); joni.st.kedipManual = 0; },
      c: (s, u) => { const c = K.potret(joni, "dekat", { mm: 46 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.1 * u) }); } },
    // ===== PERTANYAAN & TWIST =====
    { t: 26.6, n: "S16 Joni lemas di depan meja Rina: \"Bu… salah saya apa sih?\"", w: "siang", m: "redup", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.4, 0.62, P, t); GM.lemas(joni, seg(s, 0, 0.5)); muka(joni, "lemas"); joni.lihat(kpl(rina)); muka(rina, "dingin"); rina.lihat(kpl(joni)); },
      c: (s, u) => { const h = K.kepala(joni); return { p: h.clone().add(v3(0.35, 0.35 - 0.05 * u, -1.6 + 0.2 * u)), l: h.clone().add(v3(0, -0.12, 0)), mm: 45, gg: 0.05 }; } },
    { t: 29.3, n: "S17 Rina mengangkat bingkai: \"Kamu mirip mantan saya.\"", w: "siang", m: "tegang", subjek: () => rina, bicara: () => rina,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(rina, KR, t); diri(joni, -1.4, 0.62, P, t); GM.lemas(joni, 1); muka(joni, "lemas"); joni.lihat(kpl(rina));
        GM.angkatBingkai(rina, KT.bingkai, seg(s, 0.25, 1.1), seg(s, 0, 0.25)); muka(rina, "getir"); rina.lihat(kpl(joni)); },
      c: (s, u) => { const c = K.potret(rina, "sedang", { mm: 40, yawAbs: 0.55 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.1 * u) }); } },
    { t: 32.0, n: "S18 Insert foto: mantan Rina = kembaran Joni (deng)", w: "siang", m: "tegang", sisip: true,
      a: (s, t) => { duduk(rina, KR, t); GM.angkatBingkai(rina, KT.bingkai, 1, 1); muka(rina, "getir"); },
      c: (s, u) => { const m = KT.bingkai.userData.muka, f = m.localToWorld(v3(0, 0.095, 0)), n = m.localToWorld(v3(0, 0.095, 1)).sub(f).normalize(); return { p: f.clone().addScaledVector(n, 0.46 - 0.1 * GM.ss(u)), l: f, mm: 40, gg: 0 }; } },
    { t: 33.3, n: "S19 Joni membeku (jangkrik)", w: "siang", m: "tegang", subjek: () => joni,
      a: (s, t) => { latar(t); duduk(rina, KR, t); GM.angkatBingkai(rina, KT.bingkai, 1, 1 - seg(s, 0.8, 1.2)); muka(rina, "getir"); diri(joni, -1.4, 0.62, P, t); muka(joni, "beku"); joni.st.kedipManual = 0; joni.lihat(KT.bingkai.userData.muka.localToWorld(v3(0, 0.1, 0))); },
      c: (s, u) => { const h = K.kepala(joni); return { p: h.clone().add(v3(0, 0.02, -1.0 + 0.1 * u)), l: h.clone().add(v3(0, -0.08, 0)), mm: 34, gg: 0 }; } },
    // ===== PASRAH =====
    { t: 34.6, n: "S20 Joni kembali ke mejanya, ngemil pasrah; Rina sinis di belakang", w: "siang", m: "redup", lebar: true, subjek: () => joni,
      a: (s, t) => { latar(t); dodiDuduk(t); duduk(joni, KJ, t); kotakJoni(); GM.ngemil(joni, s, gor, M.joni.W(0.25, 0.8, 0.0)); duduk(rina, KR, t); bingkaiBerdiri(); rina.lihat(kpl(joni)); muka(rina, "sinis"); },
      c: (s, u) => ({ p: v3(0.3, 1.3, 2.4 - 0.25 * u), l: v3(0.3, 1.0, -0.6), mm: 30, gg: 0.06 }) },
    // ===== PAK BOS =====
    { t: 37.3, n: "S21 Langkah Pak Bos masuk — Joni: \"Eh, Pak.\"", w: "siang", m: "cerah", lebar: true, subjek: () => joni, bicara: () => joni,
      a: (s, t) => bosAksi(t - 37.3, t), c: (s, u) => ({ p: v3(0.95, 1.35, 2.3), l: v3(0.95, 1.12, -0.9), mm: 34, gg: 0.06 }) },
    { t: 38.7, n: "S22 Bos menepuk bahu Joni: \"Kamu mirip anak saya. Naik gaji ya.\"", w: "siang", m: "cerah", subjek: () => bos, bicara: () => bos,
      a: (s, t) => bosAksi(t - 37.3, t), c: (s, u) => { const a = K.kepala(bos), b = K.kepala(joni), l = a.clone().lerp(b, 0.4).add(v3(0, -0.1, 0)); return { p: v3(1.75 - 0.15 * u, 1.45, 1.45 - 0.2 * u), l, mm: 34, gg: 0.05 }; } },
    { t: 42.0, n: "S23 Rina datar: \"Pak… anak Bapak itu mantan saya.\"", w: "siang", m: "cerah", subjek: () => rina, bicara: () => rina,
      a: (s, t) => bosAksi(t - 37.3, t), c: (s, u) => { const c = K.potret(rina, "sedang", { mm: 42, yawAbs: 1.2 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.1 * u) }); } },
    { t: 45.2, n: "S24 Pak Bos membeku: \"…Oh.\"", w: "siang", m: "cerah", subjek: () => bos, bicara: () => bos,
      a: (s, t) => bosAksi(t - 37.3, t), c: (s, u) => { const c = K.potret(bos, "dekat", { mm: 48, yawAbs: 0.1 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.08 * u) }); } },
    { t: 46.4, n: "S25 Hening: semua membeku", w: "siang", m: "cerah", lebar: true, subjek: () => joni,
      a: (s, t) => bosAksi(t - 37.3, t), c: (s, u) => ({ p: v3(-0.1, 1.5, 2.3), l: v3(-0.15, 1.0, -1.0), mm: 20, gg: 0.06 }) },
    // ===== PENUTUP =====
    { t: 47.0, n: "S26 Joni menatap kamera, kedip dua kali + ajakan tag", w: "siang", m: "hangat", subjek: () => joni, teks: [[0.3, 3.55, "Tag temen<br>kantormu yang<br>kayak Bu Rina 👇", "judul"]], subY: 14,
      a: (s, t) => { latar(t); duduk(joni, KJ, t); kotakJoni(); muka(joni, "polos", "cengir", seg(s, 1.4, 1.8)); joni.st.kedipManual = GM.kedip2(s, 0.7, 1.2); joni.lihat(K.CAM()); },
      c: (s, u) => { const h = K.kepala(joni); return { p: h.clone().add(v3(0, 0.02, 1.7)), l: h.clone().add(v3(0, 0.3, 0)), mm: 40 * (1 + 0.06 * u), gg: 0.04 }; } }
  ];

  // ---------------- LIP-SYNC ----------------
  const LS = Lipsinkron.buat({ baris: window.BARIS_MIRIP, amplop: window.AMPLOP_MIRIP }), PENUTUR = [[joni, "Joni"], [rina, "Rina"], [bos, "Bos"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); if (!v) continue; k.st.visem = v; k.J.kepala.rotation.x += v.energi * 0.04; } };
  });

  // "mantan saya." / "anak saya." disatukan agar satu potongan subtitle (kuning), bukan "saya" sendirian berwarna putih
  const gabungSaya = (A) => A.reduce((o, k) => { const p = o[o.length - 1]; if (p && k[0] === "saya." && p[3] === k[3] && /^(mantan|anak)$/i.test(p[0])) o[o.length - 1] = [p[0] + " " + k[0], p[1], k[2], p[3], p[4]]; else o.push(k.slice()); return o; }, []);
  const ledak = (t, d, teks, di, geser, besar) => ({ t, d, jenis: "ledak", teks, di, geser, besar });
  K.mulai({
    nama: "MiripMantan", DUR, SHOT, BENDA, env: ["siang"], label: "Bu Rina<small>Senior 15 tahun</small>",
    GRADE: { cerah: { sat: 1.02, kon: 1.03, suhu: 0.05, exp: 1.02, vig: 0.14 }, dingin: { sat: 0.86, kon: 1.08, suhu: -0.04, exp: 0.95, vig: 0.34 }, redup: { sat: 0.9, kon: 1.04, suhu: -0.01, exp: 0.95, vig: 0.28 },
      tegang: { sat: 0.84, kon: 1.1, suhu: -0.02, exp: 0.94, vig: 0.4 }, hangat: { sat: 1.04, kon: 1.03, suhu: 0.1, exp: 1.03, vig: 0.18 } },
    KATA: gabungSaya(window.KATA_MIRIP), LUNCUR: 0, SUB: { kata: 3, kapital: false }, KUNING: new Set(["DIET", "SERAGAM", "MANTAN", "ANAK", "GAJI", "MANTAN SAYA", "ANAK SAYA"]),
    EFEK: [ledak(0.2, 1.1, "GLUK GLUK", () => POT(), [0.1, 0.1], 0.13), ledak(6.95, 0.5, "ZING!", () => kpl(rina), [-0.14, 0.12], 0.13), ledak(33.4, 1.1, "krik… krik…", () => kpl(joni), [0.12, 0.2], 0.11)],
    reset(t) { KT.bingkai.userData.set(t >= 31 ? 1 : 0, 0); alir(null, null, false); for (const k of K.TOKOH) k.st.bicara = 0; },
    setelahAksi(t) { KT.update(t); }
  });
})();
