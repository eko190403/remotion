/* LAB GERAK "MIRIP MANTAN" — di dalam set kantor asli. node cuplik.js "Mirip Mantan/Lab_Gerak.html" LabMirip <detik...>
   Tiap kartu = satu SHOT kerangka; gerak dari gerak-mirip.js (dipakai sama persis di adegan final). */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.6 } }), { v3, scene, add, tk } = K, P = Math.PI, GM = GerakMirip, { muka, RL, AK, seg, ss, lerp, diri, duduk, jalan } = GM;
  const KT = SetKantorSiang.buat(scene, {}), M = KT.meja;
  const rina = tk("bu_rina"), joni = tk("joni_kantor"), dodi = tk("mas_dodi"), bos = tk("pak_bos"), pj = tk("pegawai_jilbab"), pk = tk("pegawai_kumis");
  const kopi = add(Properti.cangkirKopi(), "kopi"), kotak = add(Properti.kotakGorengan(), "kotak gorengan Joni"), kotakD = add(Properti.kotakGorengan(), "kotak gorengan Dodi"), gor = add(Properti.gorengan({ jenis: "bakwan", seed: 9 }), "gorengan"), BENDA = [kopi, kotak, kotakD, gor];
  gor.scale.setScalar(0.62); const alir = GM.aliran(scene);
  KT.bingkai.userData.setFoto(FotoMantan.buat(K.R, GM));
  const KR = M.rina.kursi(), KJ = M.joni.kursi(), KD = M.dodi.kursi(), POT = () => KT.pot.localToWorld(KT.pot.userData.tanah.clone());
  const latar = (t) => { duduk(pj, M.latar1.kursi(), t + 2); duduk(pk, M.latar3.kursi(), t + 3); muka(pj, "kalem"); muka(pk, "kalem"); };
  const bicara = (k, s, a, b) => { if (s >= a && s < b) k.st.bicara = 1.4; };
  const KARTU = [];
  const kartu = (d, n, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w: "siang", m: "cerah", isi: 1.25, a, c, subjek: () => joni }, o || {})); };
  const HJ = v3(-1.5, 0.98, -0.1);
  // kamera bahu-lewat dari belakang Rina (bahu kiri, +X) ke wajah Joni yang berdiri di depan meja
  // kamera bahu-lewat dari belakang Joni (bahu kanan, +X) ke wajah Rina
  const OTS2 = (mm) => () => { const h = K.kepala(rina); return { p: v3(-0.6, 1.6, 1.5), l: h.clone().add(v3(0, -0.12, 0)), mm: mm || 40, gg: 0.05 }; };
  const OTS = (mm) => () => { const h = K.kepala(joni); return { p: v3(-0.85, 1.35, -1.3), l: h.clone().add(v3(0, -0.15, 0)), mm: mm || 40, gg: 0.05 }; };   // titik serah-terima kopi di atas meja Rina

  // G0 pemeran
  kartu(3, "G0 Pemeran: Joni · Bu Rina · Mas Dodi · Pak Bos", (s, t) => { [[joni, 0.2], [rina, 0.9], [dodi, 1.6], [bos, 2.4]].forEach(([k, x], j) => { diri(k, x, 1.5, 0, t + j); k.lihat(v3(1.3, 1.4, 6)); }); muka(joni, "cengir"); muka(rina, "dingin"); muka(dodi, "santai"); muka(bos, "bos"); },
    () => ({ p: v3(1.3, 1.3, 5.6), l: v3(1.3, 0.95, 1.5), mm: 35, gg: 0.08 }), { lebar: true });
  // G1 HOOK: sodor kopi -> Rina meraih -> tuang ke pot
  kartu(4.5, "G1 HOOK: Joni sodor kopi (cengir), Bu Rina menatap dingin, meraih, menuang ke pot", (s, t) => {
    latar(t); duduk(rina, KR, t); diri(joni, -1.45, 0.6, P + 0.45, t); const raih = seg(s, 1.3, 1.9), bawa = seg(s, 2.0, 2.6), miring = seg(s, 2.7, 3.1);
    if (s < 2.0) GM.sodorKopi(joni, kopi, seg(s, 0, 0.5), seg(s, 0.9, 1.5), HJ); else { GM.condong(joni, 0.1); muka(joni, "cengir", "kaku", seg(s, 2.6, 3.0)); }
    if (s < 2.0) muka(joni, "cengir");
    GM.condong(rina, 0.25 * raih * (1 - bawa)); muka(rina, "dingin"); rina.lihat(joni.posisi("kepala"));
    if (s >= 1.3 && s < 2.0) GM.pegangKopi(rina, "R", kopi, HJ.clone().add(v3(0, 0.05, 0)), raih, RL(rina, -0.9, 0.5, -0.2));
    if (s >= 2.0) { const p = GM.tuangKopi(rina, kopi, POT(), miring); if (bawa < 1) { kopi.position.lerp(HJ.clone().add(v3(0, -0.06, 0)), 1 - bawa); } alir(p, POT(), miring > 0.75 && s < 4.2); rina.lihat(s < 3.3 ? joni.posisi("kepala") : null); }
    joni.lihat(rina.posisi("kepala"));
  }, (s, u) => s < 2.0 ? OTS(36)() : OTS2(36)(), { subjek: () => rina });
  // G2 insert tuang
  kartu(2.5, "G2 Insert: kopi dituang ke pot (gluk-gluk)", (s, t) => { duduk(rina, KR, t); const m = seg(s, 0.2, 0.6), p = GM.tuangKopi(rina, kopi, POT(), m); alir(p, POT(), m > 0.75); muka(rina, "dingin"); },
    () => { const p = POT(); return { p: p.clone().add(v3(0.3, 0.3, 0.8)), l: p.clone().add(v3(0.03, 0.3, 0)), mm: 38, gg: 0 }; }, { sisip: true });
  // G3 lirik tajam saat Joni lewat
  kartu(3.5, "G3 Joni lewat, Bu Rina melirik tajam mengikuti (zing)", (s, t) => { latar(t); duduk(rina, KR, t); const x = jalan(joni, s + 0.3, 0.9, 0.85, -P / 2).x; muka(joni, "santai"); muka(rina, "dingin", "sinis", seg(s, 0.4, 0.7)); GM.tolehPelan(rina, joni.posisi("kepala"), 0.6 + 0.4 * seg(s, 0, 2)); },
    K.potret(rina, "dekat", { mm: 45, naik: -0.06 }), { subjek: () => rina });
  // G4 gorengan & tolak
  kartu(3.5, "G4 \"Gorengan, Bu?\" — \"Saya diet.\" (telapak menolak)", (s, t) => { latar(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.sodorKotak(joni, kotak, seg(s, 0, 0.4)); muka(joni, "semangat"); bicara(joni, s, 0.3, 1.2);
    GM.tolak(rina, seg(s, 1.5, 1.8)); muka(rina, "dingin", "ketus", seg(s, 1.4, 1.7)); bicara(rina, s, 1.7, 2.5); rina.lihat(joni.posisi("kepala")); joni.lihat(rina.posisi("kepala")); },
    (s, u) => s < 1.4 ? OTS(38)() : OTS2(40)(), { subjek: () => rina });
  // G5 comot gorengan Dodi di belakang Joni
  kartu(4, "G5 Joni pergi; di belakangnya Bu Rina comot gorengan Mas Dodi & mengunyah", (s, t) => { latar(t); duduk(rina, KR, t); jalan(joni, s + 0.2, -1.1, 0.75, P / 2 + 0.2); muka(joni, "lemas");
    diri(dodi, -2.25, -0.55, P / 2 - 0.3, t); GM.pegangKotak(dodi, kotakD, 0.5); muka(dodi, "santai"); const ambil = kotakD.localToWorld(v3(0, 0.03, 0)); const f = seg(s, 0.5, 2.6); GM.comot(rina, ambil, f, gor); rina.J.perut.rotation.y += -0.25 * (1 - seg(s, 2.2, 2.8)); muka(rina, f > 0.8 ? "kunyah" : "dingin"); rina.lihat(f < 0.45 ? ambil : null); },
    () => ({ p: v3(-1.4, 1.35, 3.6), l: v3(-1.5, 1.0, -0.4), mm: 34, gg: 0.06 }), { lebar: true });
  // G6 jempol
  kartu(2.5, "G6 \"Bajunya bagus, Bu!\" (jempol)", (s, t) => { latar(t); duduk(rina, KR, t); diri(joni, -1.45, 0.62, P, t); GM.jempol(joni, seg(s, 0.1, 0.35), s); muka(joni, "semangat"); bicara(joni, s, 0.3, 1.5); joni.lihat(rina.posisi("kepala")); },
    OTS(36));
  // G7 curhat ke Dodi
  kartu(3, "G7 Bu Rina curhat kesal ke Mas Dodi: \"…ditilang, lima ratus ribu!\"", (s, t) => { latar(t); duduk(rina, KR, t); duduk(dodi, KD, t + 1); dodi.J.perut.rotation.y += 0.5; dodi.J.kepala.rotation.y += 0.3; GM.curhat(rina, s, seg(s, 0, 0.3)); muka(rina, "kesal"); bicara(rina, s, 0.2, 2.6); rina.lihat(dodi.posisi("kepala")); dodi.lihat(rina.posisi("kepala")); muka(dodi, "kalem"); },
    () => ({ p: v3(-2.45, 1.35, 2.0), l: v3(-2.45, 1.0, -0.6), mm: 28, gg: 0.06 }), { subjek: () => rina });
  // G8 ngakak lalu beku
  kartu(3.5, "G8 Joni ngakak sendirian, lalu tawanya membeku", (s, t) => { latar(t); duduk(joni, KJ, t); GM.ngakak(joni, s, seg(s, 0, 0.15), seg(s, 1.4, 1.7)); bicara(joni, s, 0.1, 1.4); if (s > 1.7) joni.lihat(v3(-1.5, 1.1, -0.6)); },
    K.potret(joni, "sedang", { mm: 45 }));
  // G9 toleh pelan, tatapan tajam
  kartu(3, "G9 Bu Rina menoleh pelan, tatapan tajam (hening)", (s, t) => { duduk(rina, KR, t); muka(rina, "kesal", "tajam", seg(s, 0, 0.4)); GM.tolehPelan(rina, v3(1.2, 1.2, -0.6), seg(s, 0.2, 1.8)); rina.st.kedipManual = 0; },
    K.potret(rina, "dekat", { mm: 50, yawAbs: 1.1 }), { subjek: () => rina });
  // G10 lemas bertanya
  kartu(3, "G10 Joni lemas: \"Bu… salah saya apa sih?\"", (s, t) => { latar(t); duduk(rina, KR, t); diri(joni, -1.4, 0.62, P, t); GM.lemas(joni, seg(s, 0, 0.5)); muka(joni, "lemas"); bicara(joni, s, 0.5, 2.6); joni.lihat(rina.posisi("kepala")); muka(rina, "dingin"); rina.lihat(joni.posisi("kepala")); },
    () => { const h = K.kepala(joni); return { p: h.clone().add(v3(0.35, 0.35, -1.6)), l: h.clone().add(v3(0, -0.12, 0)), mm: 45, gg: 0.05 }; });
  // G11 balik bingkai + foto
  kartu(4.5, "G11 Bu Rina membalik bingkai: \"Kamu mirip mantan saya.\" → foto", (s, t) => { duduk(rina, KR, t); diri(joni, -1.4, 0.62, P, t); GM.lemas(joni, 1); muka(joni, "lemas"); const q = seg(s, 0.3, 1.2);
    GM.angkatBingkai(rina, KT.bingkai, q, seg(s, 0, 0.3)); muka(rina, "getir"); bicara(rina, s, 1.0, 2.3); rina.lihat(joni.posisi("kepala")); },
    (s, u) => { if (s < 2.5) return K.potret(rina, "sedang", { mm: 40, yawAbs: 0.55 })(s, u); const m = KT.bingkai.userData.muka, f = m.localToWorld(v3(0, 0.095, 0)), n = m.localToWorld(v3(0, 0.095, 1)).sub(f).normalize(); return { p: f.clone().addScaledVector(n, 0.42 - 0.06 * (s - 2.5)), l: f, mm: 40, gg: 0 }; }, { subjek: () => rina });
  // G12 beku lalu ngemil santai
  kartu(4.5, "G12 Joni membeku (jangkrik) → kembali ke meja, ngemil santai", (s, t) => { latar(t); if (s < 1.6) { diri(joni, -1.4, 0.62, P, t); muka(joni, "beku"); joni.st.kedipManual = 0; duduk(rina, KR, t); muka(rina, "getir"); }
    else { duduk(joni, KJ, t); KT.meja.joni.grup.updateMatrixWorld(true); const pm = M.joni.W(0.25, 0.8, 0.0); kotak.visible = true; kotak.position.copy(M.joni.W(0.3, 0.75, -0.05)); kotak.rotation.set(0, 0, 0); GM.ngemil(joni, s - 1.6, gor, pm); duduk(rina, KR, t); rina.lihat(joni.posisi("kepala")); muka(rina, "sinis"); } },
    (s, u) => s < 1.6 ? (() => { const h = K.kepala(joni); return { p: h.clone().add(v3(0, 0.05, -0.95 + 0.15 * s)), l: h, mm: 50, gg: 0 }; })() : { p: v3(0.3, 1.3, 2.4), l: v3(0.3, 1.0, -0.6), mm: 30, gg: 0.06 }, { lebar: true });
  // G13 Pak Bos masuk, tepuk bahu; Rina menyahut; Bos beku
  kartu(5.5, "G13 Pak Bos tepuk bahu: \"Naik gaji ya.\" — Rina: \"…anak Bapak itu mantan saya.\" — \"…Oh.\"", (s, t) => { latar(t); duduk(joni, KJ, t); duduk(rina, KR, t); const tW = 1.2;
    if (s < tW) jalan(bos, s + 0.4, 2.2, -1.45, -P / 2, "santai"); else { diri(bos, 0.55, -1.3, 0.75, t); GM.tepukBahu(bos, joni, s - tW, seg(s, tW, tW + 0.25) * (1 - seg(s, 3.0, 3.3)), "bahuR"); }
    muka(bos, s < 3.4 ? "bos" : "beku"); bicara(bos, s, 1.4, 2.8); if (s > 4.3) bicara(bos, s, 4.3, 4.6); bos.lihat(s < 3.0 ? joni.posisi("kepala") : rina.posisi("kepala")); if (s > 3.4) bos.st.kedipManual = 0;
    muka(joni, s < 1.3 ? "polos" : "bahagia"); joni.lihat(s < 3.0 ? bos.posisi("kepala") : rina.posisi("kepala")); muka(rina, "dingin"); GM.tolehPelan(rina, bos.posisi("kepala"), seg(s, 2.8, 3.2)); bicara(rina, s, 3.1, 4.2); },
    (s, u) => { const k = seg(s, 2.9, 3.4); return { p: v3(lerp(0.9, -0.2, k), 1.35, 2.3), l: v3(lerp(0.85, -0.5, k), 1.12, -0.9), mm: lerp(36, 30, k), gg: 0.06 }; }, { lebar: true, subjek: () => bos });
  // G14 kedip dua kali ke kamera
  kartu(2.5, "G14 Joni menatap kamera, kedip dua kali", (s, t) => { latar(t); duduk(joni, KJ, t); muka(joni, "polos"); joni.st.kedipManual = GM.kedip2(s, 0.8, 1.3); joni.lihat(K.CAM()); }, K.potret(joni, "dekat", { mm: 50 }));
  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  K.mulai({ nama: "LabMirip", DUR, SHOT: KARTU, BENDA, KATA: [], env: ["siang"], GRADE: { cerah: { sat: 1.02, kon: 1.03, suhu: 0.05, exp: 1.02, vig: 0.14 } },
    reset() { KT.bingkai.userData.set(0, 0); alir(null, null, false); for (const k of K.TOKOH) { k.st.bicara = 0; } }, setelahAksi(t) { KT.update(t); } });
  window.LabMirip.KARTU = KARTU;
})();
