/* LAB GERAK "LEMPAR KOIN" — di dalam rumah kampung (SetKampung.rumahDalam). node cuplik.js "Lempar Koin/Lab_Gerak.html" LabKoin <detik...>
   Tiap kartu = satu SHOT kerangka; gerak dari gerak-koin.js (dipakai sama persis di adegan final). */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.6 } }), { v3, scene, add, tk } = K, P = Math.PI, GK = GerakKoin, { muka, RL, AK, GS, seg, ss, lerp, diri, duduk, jalan } = GK;
  SetKampung.rumahDalam(scene, v3(0, 0, 0), {});
  const joni = tk("joni_rumah"), sinta = tk("sinta"), dimas = tk("dimas_santai"), penjual = tk("penjual_warung");
  const meja = add(Properti.meja({ lebar: 1.0, dalam: 0.7, tinggi: 0.55 }), "meja"), ATAS = meja.userData.atas;
  const kursiJ = add(Properti.kursi({ tinggi: 0.31 }), "kursi Joni"), kursiS = add(Properti.kursi({ tinggi: 0.31 }), "kursi Sinta");
  kursiJ.position.set(0, 0, -0.62); kursiS.position.set(0, 0, 0.62); kursiS.rotation.y = P;
  const kursiD = add(Properti.kursi({ tinggi: 0.31 }), "kursi Dimas"), kursiJ2 = add(Properti.kursi({ tinggi: 0.31 }), "kursi Joni teras"); kursiD.position.set(-0.42, 0, -0.62); kursiD.rotation.y = 0.35; kursiJ2.position.set(0.42, 0, -0.62); kursiJ2.rotation.y = -0.35;
  const piring = add(GK.piringNasiPutih(), "piring nasi"); piring.position.set(0.02, ATAS, -0.1);   // cukup jauh dari perut agar pergelangan tak didorong keluar badan (dorongKeluar)
  const kn = add(GK.koin(), "koin"), hpJ = add(Properti.hp({}), "hp Joni"), hpS = add(Properti.hp({}), "hp Sinta"), BENDA = [kn, hpJ, hpS];
  GK.pasangSendok(joni); const sendok = joni.J.tanganR.getObjectByName("sendok");
  const KJ = v3(0, 0, -0.62), KS = v3(0, 0, 0.62), KD = v3(-0.42, 0, -0.62), KJ2 = v3(0.42, 0, -0.62);   // KJ2/KD: teras (Joni & Dimas berdampingan)
  const kp = (k) => k.posisi("kepala"), bicara = (k, s, a, b) => { if (s >= a && s < b) k.st.bicara = 1.4; };
  const sembunyi = (...ks) => ks.forEach((k) => (k.root.visible = false));
  let PLAFON = null; scene.traverse((o) => { const g = o.geometry && o.geometry.parameters; if (g && g.width === 6.2 && g.depth === 5.2) PLAFON = o; });
  const plafon = (v) => { if (PLAFON) PLAFON.visible = v; };   // H0 tanpa plafon (final: teras terbuka)
  const KARTU = [], HOOKCAM = v3(0.0, 1.0, 1.15), HOOKLIHAT = v3(0.0, 1.0, -0.6), HOOKKE = HOOKCAM.clone().add(HOOKLIHAT.clone().sub(HOOKCAM).normalize().multiplyScalar(0.2)).add(v3(-0.055, 0.0, 0));
  const kartu = (d, n, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w: "siang", m: "cerah", isi: 1.25, a, c, subjek: () => joni }, o || {})); };
  const mejaAda = (v, teras) => { meja.visible = v; kursiS.visible = v; piring.visible = v; kursiD.visible = kursiJ2.visible = !!teras; };

  // G0 pemeran
  kartu(3, "G0 Pemeran: Joni · Sinta · Dimas · Penjual warung", (s, t) => { mejaAda(false); kursiJ.visible = false; [[joni, -1.05], [sinta, -0.35], [dimas, 0.35], [penjual, 1.05]].forEach(([k, x], j) => { diri(k, x, 1.2, 0, t + j); k.lihat(v3(0, 1.3, 6)); });
    muka(joni, "santai"); muka(sinta, "hangat"); muka(dimas, "santai"); muka(penjual, "ngantuk"); sendok.visible = false; },
    () => ({ p: v3(0, 1.15, 3.6), l: v3(0, 0.85, 1.2), mm: 26, gg: 0.08 }), { lebar: true });
  // G1 makan nasi datar
  kartu(5.5, "G1 Joni makan nasi putih sendirian, datar (sendok piring → mulut → kunyah)", (s, t) => { mejaAda(true); kursiJ.visible = true; kursiS.visible = false; sembunyi(sinta, dimas, penjual); sendok.visible = true;
    duduk(joni, KJ, t); const pp = piring.localToWorld(v3(0, 0.03, 0)); GK.makan(joni, s, pp); muka(joni, "datar", "kunyah", seg(s % 2.8, 1.7, 1.9) * (1 - seg(s % 2.8, 2.5, 2.7))); joni.lihat(s % 2.8 < 1.0 ? pp : null); },
    (s, u) => ({ p: v3(0.9, 1.25, 0.9), l: v3(0, 0.95, -0.45), mm: 36, gg: 0.06 }));
  // G2 Dimas memutar koin di jari
  kartu(3, "G2 Dimas memutar koin di sela jari (santai): \"Gampang. Lempar koin…\"", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); GK.putarKoin(dimas, s, kn); muka(dimas, "santai"); bicara(dimas, s, 0.3, 2.6); dimas.lihat(kp(joni)); muka(joni, "datar"); joni.lihat(kp(dimas)); },
    K.potret(dimas, "sedang", { mm: 40 }), { subjek: () => dimas });
  // G3 lempar, tangkap, buka telapak "Gambar."
  kartu(3.2, "G3 Dimas menjentik koin, berputar, ditangkap, telapak dibuka ke Joni: \"Gambar.\"", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); GK.lemparKoin(dimas, s - 0.3, kn, { hasil: "gambar", ke: kp(joni) }); muka(dimas, "santai", "tenang", seg(s, 1.4, 1.7)); bicara(dimas, s, 1.8, 2.4);
    dimas.lihat(s < 1.3 ? kn.position.clone() : kp(joni)); joni.lihat(kn.position.clone()); muka(joni, "datar", "kecewa", seg(s, 1.9, 2.3)); GK.tunduk(joni, seg(s, 2.0, 2.4)); },
    () => ({ p: v3(0, 1.15, 1.7), l: v3(0, 0.95, -0.55), mm: 36, gg: 0.06 }), { lebar: true, subjek: () => dimas });
  // G3b insert koin di telapak: GAMBAR lalu ANGKA
  kartu(3, "G3b Insert telapak Dimas: koin GAMBAR (0-1,5) · ANGKA (1,5-3)", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); GK.lemparKoin(dimas, 2.0, kn, { hasil: s < 1.5 ? "gambar" : "angka", ke: kp(joni) }); muka(dimas, "tenang"); },
    () => { const p = kn.getWorldPosition(v3(0, 0, 0)); return { p: p.clone().add(v3(0.12, 0.3, 0.32)), l: p, mm: 40, gg: 0 }; }, { sisip: true });
  // G4 Joni wajah turun lalu cepat ngeles
  kartu(2.6, "G4 Joni: wajah turun sedikit → cepat ngeles \"Best of three.\"", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false; kn.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); const tn = seg(s, 0.1, 0.5) * (1 - seg(s, 0.9, 1.05)); GK.tunduk(joni, tn); muka(joni, "kecewa", "ngeles", seg(s, 0.9, 1.05)); bicara(joni, s, 1.05, 1.75);
    joni.lihat(kp(dimas)); GK.niru(joni, s, seg(s, 1.0, 1.2) * (1 - seg(s, 2.0, 2.3))); muka(dimas, "tenang"); dimas.lihat(kp(joni)); },
    K.potret(joni, "dekat", { mm: 45 }));
  // G5 Dimas curiga, lalu serius-nya Joni
  kartu(3.4, "G5 Dimas curiga: \"Jon, ini udah skor tiga-nol.\" → Joni serius: \"Itu babak penyisihan.\"", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false; kn.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); muka(dimas, "curiga"); GerakLucu.toleh(dimas, s, kp(joni), { maks: 0.7 }); bicara(dimas, s, 0.2, 1.5);
    muka(joni, "ngeles", "serius", seg(s, 1.5, 1.8)); bicara(joni, s, 1.9, 2.8); joni.lihat(kp(dimas)); },
    () => ({ p: v3(0, 1.1, 1.3), l: v3(0, 1.0, -0.6), mm: 34, gg: 0.06 }), { lebar: true });
  // G6 YES lompat → beku, senyum memudar
  kartu(4, "G6 Joni lompat \"YES!\" → hening, membeku, senyum pelan-pelan hilang", (s, t) => { mejaAda(false); kursiJ.visible = false; sembunyi(sinta, penjual, dimas); sendok.visible = false; kn.visible = false;
    GK.yesLompat(joni, t, s - 0.2, { asal: [0.3, 0.4], arah: 0 }, seg(s, 1.4, 3.2)); bicara(joni, s, 0.25, 0.75); joni.lihat(K.CAM()); },
    K.potret(joni, "sedang", { mm: 38, lantai: 0 }));
  // H0 HOOK A (HOOK.md): koin sudah melayang berputar ke arah kamera di frame 0, wajah Joni tegang di belakang. Sore terang. Gerak lambat 0,4x.
  kartu(3, "H0 HOOK: koin melayang ke kamera, Joni tegang — \"Mau mutusin pacar, aku nyuruh temenku lempar koin.\"", (s, t) => { mejaAda(false, true); kursiJ.visible = false; sembunyi(sinta, penjual); sendok.visible = false;
    duduk(dimas, KD, t, { arah: 0.35 }); duduk(joni, KJ2, t + 1, { arah: -0.35 }); GK.koinKeKamera(dimas, 0.4 + s / 4.6, kn, HOOKCAM, { ke: HOOKKE }); muka(dimas, "santai"); dimas.lihat(kn.position.clone());
    muka(joni, "tegang"); joni.st.simbolMulut = "gigit"; joni.st.kedipManual = 0; joni.lihat(kn.position.clone()); plafon(false); },
    () => ({ p: HOOKCAM.clone(), l: HOOKLIHAT.clone(), mm: 24, gg: 0 }), { subjek: () => joni });
  // G7 jalan sendirian tangan di saku
  kartu(3.2, "G7 Joni berjalan sendirian, tangan di saku (jembatan ke warung)", (s, t) => { mejaAda(false); kursiJ.visible = false; sembunyi(sinta, penjual, dimas); sendok.visible = false; kn.visible = false;
    jalan(joni, s, 1.6, 1.2, -P / 2, "lesu"); GK.saku(joni, 1); muka(joni, "tenang"); },
    (s, u) => { const h = K.kepala(joni); return { p: v3(h.x + 0.2, 1.2, 3.4), l: v3(h.x, 0.95, 1.2), mm: 32, gg: 0.06 }; });
  // G8 duduk berhadapan canggung → ketawa bareng → tutup mulut · tepuk meja · niru
  kartu(6.5, "G8 Warung: canggung → ketawa bareng → Sinta tutup mulut, Joni tepuk meja, Sinta menirukan Joni", (s, t) => { mejaAda(true); kursiJ.visible = true; piring.visible = false; sembunyi(dimas, penjual); sendok.visible = false; kn.visible = false;
    duduk(joni, KJ, t); duduk(sinta, KS, t + 1, { arah: P }); const tw = seg(s, 1.3, 1.6); muka(joni, "gugup", "ketawa", tw); muka(sinta, "gugup", "ketawa", tw); bicara(joni, s, 0.2, 1.1); bicara(sinta, s, 0.3, 1.2);
    GK.ketawa(joni, s, tw); GK.ketawa(sinta, s + 0.3, tw); GK.tutupMulut(sinta, seg(s, 1.7, 2.0) * (1 - seg(s, 3.4, 3.7))); GK.tepukMeja(joni, s, v3(0.15, ATAS, -0.15), seg(s, 2.2, 2.4) * (1 - seg(s, 3.6, 3.9)));
    GK.niru(sinta, s, seg(s, 4.0, 4.3)); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); },
    (s) => s < 1.6 ? { p: v3(2.7, 1.25, 0.1), l: v3(0, 0.92, 0), mm: 24, gg: 0.06 } : (s >= 2.0 && s < 3.9) ? { p: v3(1.7, 1.3, 1.0), l: v3(0, 0.95, -0.5), mm: 32, gg: 0.06 } : { p: v3(1.7, 1.3, -1.0), l: v3(0, 0.95, 0.5), mm: 32, gg: 0.06 }, { lebar: true });   // lebar → 3/4 Sinta (tutup mulut/niru) ↔ 3/4 Joni (tepuk meja)
  // G9 menoleh kaget ke penjual
  kartu(3.2, "G9 Penjual (ngantuk): \"Mas, Mbak, kami mau tutup, ya…\" → keduanya menoleh kaget", (s, t) => { mejaAda(true); kursiJ.visible = true; piring.visible = false; sembunyi(dimas); sendok.visible = false; kn.visible = false;
    duduk(joni, KJ, t); duduk(sinta, KS, t + 1, { arah: P }); diri(penjual, -1.3, 0.2, P / 2, t); muka(penjual, "ngantuk"); bicara(penjual, s, 0.1, 1.6); penjual.lihat(kp(joni));
    const q = seg(s, 1.5, 1.75); muka(joni, "ketawa", "kaget", q); muka(sinta, "ketawa", "kaget", q); if (s > 1.5) { GerakLucu.toleh(joni, s - 1.5, kp(penjual), { maks: 1.1 }); GerakLucu.toleh(sinta, s - 1.55, kp(penjual), { maks: 1.1 }); } },
    (s) => s < 1.5 ? { p: v3(-0.35, 1.3, 1.35), l: K.kepala(penjual).add(v3(0, -0.25, 0)), mm: 36, gg: 0.06 } : { p: v3(-2.5, 1.35, -1.0), l: v3(0, 0.95, 0.05), mm: 28, gg: 0.06 }, { lebar: true });
  // G10 salaman
  kartu(3, "G10 Salaman hangat: \"Makasih ya, Jon.\" — \"Makasih juga, Sin.\"", (s, t) => { mejaAda(false); kursiJ.visible = false; sembunyi(dimas, penjual); sendok.visible = false; kn.visible = false;
    diri(joni, -0.36, 1.2, P / 2, t); diri(sinta, 0.36, 1.2, -P / 2, t + 1); GK.salaman(joni, sinta, s - 0.3, seg(s, 0, 0.35)); muka(sinta, "haru"); muka(joni, "haru"); bicara(sinta, s, 0.4, 1.3); bicara(joni, s, 1.5, 2.4); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); },
    () => ({ p: v3(0, 1.2, 3.0), l: v3(0, 0.95, 1.2), mm: 34, gg: 0.06 }), { lebar: true });
  // G11 jalan berlawanan, main HP, ketawa sendiri
  kartu(4, "G11 Pulang berlawanan arah, sama-sama main HP, ketawa sendiri", (s, t) => { mejaAda(false); kursiJ.visible = false; sembunyi(dimas, penjual); sendok.visible = false; kn.visible = false;
    jalan(joni, s, -0.2, 1.2, -P / 2, "santai"); jalan(sinta, s, 0.2, 1.0, P / 2, "santai"); const q = seg(s, 1.3, 1.6); GK.mainHP(joni, hpJ, s, 0.6, q); GK.mainHP(sinta, hpS, s + 0.5, 0.6, seg(s, 2.6, 2.9)); muka(joni, "santai", "ketawa", q); muka(sinta, "santai", "ketawa", seg(s, 2.6, 2.9)); },
    (s) => { if (s < 1.0) return { p: v3(0, 1.3, 4.2), l: v3(0, 0.95, 1.1), mm: 26, gg: 0.06 }; const j = s < 2.4, k = j ? joni : sinta, h = K.kepala(k), px = Math.max(-2.7, Math.min(2.7, h.x + (j ? -1.2 : 1.2))); return { p: v3(px, 1.15, h.z + 1.0), l: v3(h.x, 1.0, h.z), mm: 34, gg: 0.06 }; }, { lebar: true });
  // G12 tatap kamera heran
  kartu(2.6, "G12 Joni menatap kamera, heran: \"…Kok malah asik pas udah putus?\"", (s, t) => { mejaAda(false); kursiJ.visible = false; sembunyi(sinta, dimas, penjual); sendok.visible = false; kn.visible = false; hpS.visible = false;
    diri(joni, 0, 1.2, 0, t); GK.mainHP(joni, hpJ, s, 0, 0); muka(joni, "heran"); bicara(joni, s, 0.4, 2.2); joni.lihat(K.CAM()); },
    K.potret(joni, "dekat", { mm: 48 }));

  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  const H0 = KARTU.find((k) => k.n.startsWith("H0")), kpE = (k) => () => (k.root.visible ? [{ p: K.kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  K.mulai({ nama: "LabKoin", DUR, SHOT: KARTU, BENDA, KATA: [], EFEK: [{ t: H0.t + 0.25, d: H0.d - 0.3, jenis: "ikon", teks: "keringat", di: kpE(joni), sisi: 1 }], env: ["siang"], GRADE: { cerah: { sat: 1.02, kon: 1.03, suhu: 0.05, exp: 1.02, vig: 0.14 } },
    reset() { plafon(true); for (const k of K.TOKOH) { k.st.simbolMulut = ""; k.st.bicara = 0; k.st.mulutTambah = 0; k.st.kedipManual = null; GerakLucu.gepeng(k, 1); } } });
  window.LabKoin.KARTU = KARTU;
})();
