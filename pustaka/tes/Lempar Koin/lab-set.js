/* LAB SET "LEMPAR KOIN" — pratinjau 4 lokasi + suasana sebelum adegan final. node cuplik.js "Lempar Koin/Lab_Set.html" LabSet <detik...> */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene, add, tk } = K, P = Math.PI, GK = GerakKoin, { muka, seg, ss, lerp, diri, duduk, jalan } = GK;
  const S = SetKoin.buat(K), T = S.T;
  const joni = tk("joni_rumah"), sinta = tk("sinta"), dimas = tk("dimas_santai"), penjual = tk("penjual_warung");
  const piring = add(GK.piringNasiPutih(), "piring nasi"); piring.position.copy(T.dapur.piring);
  const kn = add(GK.koin(), "koin"), hpJ = add(Properti.hp({}), "hp Joni"), hpS = add(Properti.hp({}), "hp Sinta"), BENDA = [kn, hpJ, hpS, piring];
  GK.pasangSendok(joni); const sendok = joni.J.tanganR.getObjectByName("sendok");
  const kp = (k) => k.posisi("kepala"), sembunyi = (...ks) => ks.forEach((k) => (k.root.visible = false));
  const awal = () => { [kn, hpJ, hpS].forEach((b) => (b.visible = false)); sendok.visible = false; S.lampuWarung.forEach((l) => l.paksa(null)); S.lampuTeras.paksa(null); };
  const KARTU = [], kartu = (d, n, w, m, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w, m, isi: 1.25, a: (s, tt) => { awal(); a(s, tt); }, c, subjek: () => joni }, o || {})); };
  const HOOKCAM = T.teras.tengah.clone().add(v3(0, 1.0, 1.6)), HOOKLIHAT = T.teras.tengah.clone().add(v3(0, 1.0, -0.75)), HOOKKE = HOOKCAM.clone().add(HOOKLIHAT.clone().sub(HOOKCAM).normalize().multiplyScalar(0.2)).add(v3(-0.055, 0, 0));

  // S1 DAPUR malam, lampu putih dingin: Joni makan sendirian, HP di meja
  kartu(3, "S1 Meja makan malam: Joni sendirian, nasi putih, HP di meja (lampu dapur putih dingin)", "malam", "dapur", (s, t) => { sembunyi(sinta, dimas, penjual); sendok.visible = true;
    piring.visible = true; duduk(joni, T.dapur.kursiJ, t); GK.makan(joni, s + 1, piring.localToWorld(v3(0, 0.03, 0))); muka(joni, "datar"); hpJ.visible = true; hpJ.position.copy(T.dapur.hp).add(v3(0, 0.006, 0)); hpJ.rotation.set(-P / 2, 0, 0.3); },
    (s, u) => { const c = T.dapur.piring; return { p: c.clone().add(v3(0.9, 0.55, 1.5)), l: c.clone().add(v3(-0.05, 0.25, -0.45)), mm: 30 }; }, { lebar: true });
  // S2 HOOK teras sore terang: koin melayang ke kamera
  kartu(3, "S2 HOOK teras sore (terang, oranye): koin ke kamera, Joni tegang", "senja", "cerah", (s, t) => { sembunyi(sinta, penjual);
    duduk(dimas, T.teras.kursiD, t, { arah: T.teras.arahD }); duduk(joni, T.teras.kursiJ, t + 1, { arah: T.teras.arahJ }); GK.koinKeKamera(dimas, 0.4 + s / 4.6, kn, HOOKCAM, { ke: HOOKKE }); muka(dimas, "santai"); dimas.lihat(kn.position.clone());
    muka(joni, "tegang"); joni.st.simbolMulut = "gigit"; joni.st.kedipManual = 0; joni.lihat(kn.position.clone()); },
    () => ({ p: HOOKCAM.clone(), l: HOOKLIHAT.clone().add(v3(0, -0.05, 0)), mm: 27 }));
  // S3 teras lebar sore: Dimas memutar koin
  kartu(3, "S3 Teras lebar, sore oranye: Dimas memutar koin di jari", "senja", "senja", (s, t) => { sembunyi(sinta, penjual);
    duduk(dimas, T.teras.kursiD, t, { arah: T.teras.arahD }); duduk(joni, T.teras.kursiJ, t + 1, { arah: T.teras.arahJ }); GK.putarKoin(dimas, s, kn); muka(dimas, "santai"); dimas.lihat(kp(joni)); muka(joni, "datar"); joni.lihat(kp(dimas)); },
    () => ({ p: T.teras.tengah.clone().add(v3(0.4, 1.05, 3.6)), l: T.teras.tengah.clone().add(v3(0, 0.9, -0.6)), mm: 26 }), { lebar: true });
  // S4 teras makin biru → malam, lampu teras menyala, "Angka"
  kartu(3.5, "S4 Teras senja ungu → malam, lampu teras menyala (lemparan terakhir)", "senjaUngu", "senja", (s, t) => { sembunyi(sinta, penjual);
    duduk(dimas, T.teras.kursiD, t, { arah: T.teras.arahD }); duduk(joni, T.teras.kursiJ, t + 1, { arah: T.teras.arahJ }); GK.lemparKoin(dimas, s * 0.8, kn, { hasil: "angka", ke: kp(joni), lama: 1.0 }); muka(dimas, "tenang"); dimas.lihat(kn.position.clone()); muka(joni, "serius"); joni.lihat(kn.position.clone()); },
    () => ({ p: T.teras.tengah.clone().add(v3(-0.3, 1.0, 2.6)), l: T.teras.tengah.clone().add(v3(0, 0.85, -0.5)), mm: 28 }), { w2: "malam", m2: "malam", lebar: true });
  // S5 jalan malam, lampu tiang
  kartu(3.5, "S5 Jalan kampung malam: Joni berjalan sendirian di bawah lampu jalan", "malam", "malam", (s, t) => { sembunyi(sinta, dimas, penjual);
    jalan(joni, s, -8.0, 0.4, P / 2, "lesu"); GK.saku(joni, 1); muka(joni, "tenang"); },
    (s, u) => { const h = K.kepala(joni); return { p: v3(h.x + 1.8, 1.1, 3.6), l: v3(h.x - 0.2, 1.0, 0.2), mm: 26 }; }, { lebar: true });
  // S6 warung tenda malam: berhadapan, ketawa
  kartu(3.5, "S6 Warung tenda malam (bohlam kuning): Joni & Sinta berhadapan, ketawa; penjual di belakang", "malam", "hangat", (s, t) => { sembunyi(dimas);
    duduk(joni, T.warung.kursiJ, t, { arah: T.warung.arahJ }); duduk(sinta, T.warung.kursiS, t + 1, { arah: T.warung.arahS }); diri(penjual, T.warung.penjual.x, T.warung.penjual.z, T.warung.arahP, t);
    const tw = seg(s, 0.6, 1.0); muka(joni, "gugup", "ketawa", tw); muka(sinta, "gugup", "ketawa", tw); GK.ketawa(joni, s, tw); GK.ketawa(sinta, s + 0.3, tw); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); muka(penjual, "ngantuk"); penjual.lihat(kp(joni)); },
    () => ({ p: T.warung.depan.clone().add(v3(0.0, 1.2, -1.5)), l: T.warung.tengahMeja.clone().add(v3(0, 0.3, 0.35)), mm: 26 }), { lebar: true });
  // S7 lampu warung dimatikan satu-satu
  kartu(3, "S7 Warung: penjual mematikan bohlam satu-satu, keduanya menoleh", "malam", "hangat", (s, t) => { sembunyi(dimas);
    duduk(joni, T.warung.kursiJ, t, { arah: T.warung.arahJ }); duduk(sinta, T.warung.kursiS, t + 1, { arah: T.warung.arahS }); diri(penjual, T.warung.penjual.x, T.warung.penjual.z, T.warung.arahP, t); muka(penjual, "ngantuk");
    S.lampuWarung.forEach((l, i) => l.paksa(s > 0.8 + i * 0.7 ? 0 : 1)); muka(joni, "kaget"); muka(sinta, "kaget"); joni.lihat(kp(penjual)); sinta.lihat(kp(penjual)); },
    () => ({ p: T.warung.depan.clone().add(v3(-0.9, 1.3, -1.6)), l: T.warung.tengahMeja.clone().add(v3(0.1, 0.3, 0.5)), mm: 26 }), { lebar: true });
  // S8 pinggir jalan malam: salaman
  kartu(3, "S8 Pinggir jalan malam (depan warung): salaman", "malam", "malam", (s, t) => { sembunyi(dimas, penjual);
    diri(joni, 2.6, 0.9, P / 2, t); diri(sinta, 3.32, 0.9, -P / 2, t + 1); GK.salaman(joni, sinta, s, seg(s, 0, 0.35)); muka(sinta, "haru"); muka(joni, "haru"); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); },
    () => ({ p: v3(2.96, 1.15, 3.6), l: v3(2.96, 0.95, 0.6), mm: 30 }), { lebar: true });
  // S9 pulang berlawanan arah + HP
  kartu(3.5, "S9 Pulang berlawanan arah di jalan malam, sama-sama main HP", "malam", "malam", (s, t) => { sembunyi(dimas, penjual);
    jalan(joni, s, 2.6, 0.9, -P / 2, "santai"); jalan(sinta, s, 3.3, 0.5, P / 2, "santai"); GK.mainHP(joni, hpJ, s, 0.6, seg(s, 1.5, 1.8)); GK.mainHP(sinta, hpS, s + 0.5, 0.6, seg(s, 2.0, 2.3)); muka(joni, "santai", "ketawa", seg(s, 1.5, 1.8)); muka(sinta, "santai", "ketawa", seg(s, 2.0, 2.3)); },
    () => ({ p: v3(2.95, 1.5, 5.2), l: v3(2.95, 0.9, 0.6), mm: 24 }), { lebar: true });

  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  K.mulai({ nama: "LabSet", DUR, SHOT: KARTU, BENDA, KATA: [], env: ["malam", "senja", "senjaUngu"],
    GRADE: { cerah: { sat: 1.03, kon: 1.03, suhu: 0.06, exp: 1.02, vig: 0.12 }, dapur: { sat: 0.82, kon: 1.0, suhu: -0.1, exp: 0.98, vig: 0.22 }, senja: { sat: 1.05, kon: 1.04, suhu: 0.12, exp: 1.0, vig: 0.16 },
      malam: { sat: 0.95, kon: 1.05, suhu: -0.04, exp: 1.05, vig: 0.22 }, hangat: { sat: 1.05, kon: 1.04, suhu: 0.14, exp: 1.05, vig: 0.2 } },
    reset() { for (const k of K.TOKOH) { k.st.simbolMulut = ""; k.st.bicara = 0; k.st.mulutTambah = 0; k.st.kedipManual = null; GerakLucu.gepeng(k, 1); } }, setelahAksi(t) { S.update(t); } });
  window.LabSet.KARTU = KARTU;
})();
