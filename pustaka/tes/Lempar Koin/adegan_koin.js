/* LEMPAR KOIN — adegan final 9:16. Naskah milik user (NASKAH.md v3.1, hook A). Waktu kalimat dari kata-koin.js (buat-audio-koin.py).
   Set = SetKoin (Lab Set disetujui), gerak = GerakKoin (Lab Gerak disetujui), chat = ChatKoin.
   node cuplik.js "Lempar Koin/Lempar_Koin.html" LemparKoin <detik...> · node cek-kamera.js "Lempar Koin/Lempar_Koin.html" LemparKoin */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene, add, tk } = K, P = Math.PI, GK = GerakKoin, { muka, seg, ss, lerp, diri, duduk, jalan } = GK;
  const WK = window.WAKTU_KOIN, DUR = WK.DUR;
  const S = SetKoin.buat(K), T = S.T, TR = T.teras, WR = T.warung;
  const joni = tk("joni_rumah"), sinta = tk("sinta"), dimas = tk("dimas_santai"), penjual = tk("penjual_warung");
  const piring = add(GK.piringNasiPutih(), "piring nasi"); piring.position.copy(T.dapur.piring);
  const kn = add(GK.koin(), "koin"), hpJ = add(Properti.hp({}), "hp Joni"), hpS = add(Properti.hp({}), "hp Sinta"), BENDA = [kn, hpJ, hpS, piring];
  GK.pasangSendok(joni); const sendok = joni.J.tanganR.getObjectByName("sendok");
  const kp = (k) => k.posisi("kepala"), W = (x, y, z) => { WR.grup.updateMatrixWorld(true); return WR.grup.localToWorld(v3(x, y, z)); };
  const dorong = (c, k) => (s, u) => { const o = c(s, u); return Object.assign({}, o, { mm: o.mm * (1 + (k || 0.08) * u) }); };   // push-in pelan

  // ---------------- CHAT ----------------
  const HAMBAR = [{ d: 1, t: "Udah makan?" }, { d: 0, t: "Udah." }, { d: 1, t: "Sayang maaf, aku lupa anniv kita 🙏" }, { d: 0, t: "Oh iya, aku juga lupa." }, { d: 0, t: "Mau ke mana?" }, { d: 1, t: "Terserah." }, { d: 0, t: "Yaudah, tidur aja." }];
  const T_HAMBAR = [7.7, 8.5, 9.6, 10.5, 16.6, 17.4, 18.2];   // = pop di buat-audio-koin.py
  const RAMAI = [{ d: 1, t: "WKWKWKWKWK" }, { d: 0, t: "ASLI NGAKAK 😭😭" }, { d: 1, s: "🤣" }, { d: 0, m: "pas udah putus\nmalah nyambung" }, { d: 1, t: "HAHAHAHA STOP" }, { d: 0, s: "🐸" }, { d: 1, t: "kok baru sekarang kamu lucu 😂" }, { d: 0, t: "WKWKWK sama" }];
  const T_RAMAI = RAMAI.map((_, i) => 85.45 + i * 0.25);
  const jumlah = (t, TT) => { let n = 0; TT.forEach((a) => { if (t >= a) n = Math.max(n, TT.indexOf(a) + Math.min(1, (t - a) / 0.3)); }); return n; };
  const layarJ = ChatKoin.pasangHP(hpJ), layarPenuh = ChatKoin.lapisan();

  // ---------------- AKSI BERSAMA ----------------
  const HOOKCAM = TR.tengah.clone().add(v3(0, 1.0, 1.6)), HOOKLIHAT = TR.tengah.clone().add(v3(0, 1.0, -0.75)), HOOKKE = HOOKCAM.clone().add(HOOKLIHAT.clone().sub(HOOKCAM).normalize().multiplyScalar(0.2)).add(v3(-0.055, 0, 0));
  // DAPUR: Joni makan sendirian, HP di samping piring (layar = chat hambar)
  function dapur(s, t, o) {
    o = o || {}; sendok.visible = true; piring.visible = true; duduk(joni, T.dapur.kursiJ, t); const pp = piring.localToWorld(v3(0, 0.03, 0));
    if (o.makan !== false) GK.makan(joni, t - 3.0, pp); else GK.makan(joni, 0.2, pp);   // makan:false = sendok diam di nasi
    hpJ.visible = true; hpJ.position.copy(T.dapur.hp).add(v3(-0.17, 0.006, 0.3)); hpJ.rotation.set(-P / 2, 0, 0); layarJ(HAMBAR, jumlah(t, T_HAMBAR), { nama: "Sinta 💗" });
    muka(joni, "datar", "kunyah", seg((t - 3.0) % 2.8, 1.7, 1.9) * (1 - seg((t - 3.0) % 2.8, 2.5, 2.7))); joni.lihat(o.lihat || null);
  }
  const hpDapur = () => hpJ.getWorldPosition(v3(0, 0, 0));
  // TERAS: duduk berdampingan; tangan Dimas = putar koin (sebelum lemparan) / lemparan aktif
  const LEMPAR = [{ t: 31.2, lama: 0.75, hasil: "gambar" }, { t: 35.1, lama: 0.75, hasil: "gambar" }, { t: 38.8, lama: 0.75, hasil: "gambar" }, { t: 46.7, lama: 1.4, hasil: "angka", putar: 12, tinggi: 0.55 }];   // = buat-audio-koin.py
  const lemparKini = (t) => LEMPAR.filter((x) => t >= x.t).pop();
  const diUdara = (t) => { const L = lemparKini(t); return L && t - L.t > 0.1 && t - L.t < 0.14 + L.lama; };
  function teras(t, o) {
    o = o || {}; duduk(dimas, TR.kursiD, t, { arah: TR.arahD }); if (!o.joniBerdiri) duduk(joni, TR.kursiJ, t + 1, { arah: TR.arahJ });
    const L = lemparKini(t);
    if (!L) { if (t >= 20.6) GK.putarKoin(dimas, t, kn); }
    else if (t < 53.4) GK.lemparKoin(dimas, t - L.t, kn, { hasil: L.hasil, ke: kp(joni), lama: L.lama, putar: L.putar, tinggi: L.tinggi });
    const udara = diUdara(t); dimas.lihat(udara ? kn.position.clone() : kp(joni)); if (!o.joniBerdiri) joni.lihat(udara ? kn.position.clone() : kp(dimas));
    return udara;
  }
  const majuDari = (p, a, d) => [p.x + Math.sin(a) * d, p.z + Math.cos(a) * d];
  const JONI_BERDIRI = majuDari(TR.kursiJ, TR.arahJ, 0.62);
  function yes(t) { GK.yesLompat(joni, t, t - 49.45, { asal: JONI_BERDIRI, arah: TR.arahJ }, seg(t, 50.7, 52.6)); }
  // kamera teras
  const TT = TR.tengah, terasLebar = (s, u) => ({ p: TT.clone().add(v3(0.4, 1.05, 3.6 - 0.5 * u)), l: TT.clone().add(v3(0, 0.9, -0.6)), mm: 26, gg: 0.06 });
  const duaShot = (s, u) => ({ p: TT.clone().add(v3(0, 1.1, 2.0 - 0.15 * u)), l: TT.clone().add(v3(0, 0.95, -0.3)), mm: 32, gg: 0.06 });
  const kameraKoin = (s, u) => { const p = GK.dada(dimas, 0.15, 0.2, 1.15), l = kn.position.clone().lerp(K.kepala(dimas), 0.15); return { p, l, mm: 50, gg: 0 }; };   // rendah dari depan Dimas: koin besar di frame, langit di belakang
  // WARUNG
  function warung(t, o) {
    o = o || {}; duduk(joni, WR.kursiJ, t, { arah: WR.arahJ }); duduk(sinta, WR.kursiS, t + 1, { arah: WR.arahS });
    diri(penjual, WR.penjual.x, WR.penjual.z, WR.arahP, t); muka(penjual, "ngantuk"); penjual.lihat(kp(joni));
    if (!o.noleh) { joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); }
    tanganDiMeja(joni); tanganDiMeja(sinta);   // dasar: kedua telapak rebah DI ATAS taplak (tak menembus tepi meja); gerak lain (tepuk/niru/tutup mulut) menimpa
  }
  function tanganDiMeja(k) { for (const [sd, x] of [["L", 0.13], ["R", -0.13]]) { const p = GK.RL(k, x, 0, 0.36); p.y = WR.mejaY + 0.018; GK.tel(k, sd, p, GK.AK(k, -x, 0, 1), v3(0, -1, 0), "santai", GK.RL(k, x * 7, 0.3, -0.3), 1, 0.08); } }
  const warungDepan = (s, u) => ({ p: WR.depan.clone().add(v3(0.0, 1.2, -1.5 + 0.25 * u)), l: WR.tengahMeja.clone().add(v3(0, 0.3, 0.35)), mm: 26, gg: 0.06 });

  // ---------------- SHOT ----------------
  const skor = (a, b, g, n, angka) => [a, b, `GAMBAR <span style="color:${angka ? "#fff" : "#ffd21a"}">${g}</span> – <span style="color:${angka ? "#ff5a3a" : "#fff"}">${n}</span> ANGKA`, "tahun"];
  const SHOT = [
    // ===== COLD OPEN (HOOK A) =====
    { t: 0, n: "S0 HOOK: koin melayang ke lensa, Joni tegang", w: "senja", m: "cerah", subjek: () => joni, teks: [[0, 2.95, "PUTUS PAKAI<br>KOIN?!", "judul"]],
      a: (s, t) => { duduk(dimas, TR.kursiD, t, { arah: TR.arahD }); duduk(joni, TR.kursiJ, t + 1, { arah: TR.arahJ }); GK.koinKeKamera(dimas, 0.4 + s / 4.6, kn, HOOKCAM, { ke: HOOKKE }); muka(dimas, "santai"); dimas.lihat(kn.position.clone());
        muka(joni, "tegang"); joni.st.simbolMulut = "gigit"; joni.st.kedipManual = 0; joni.lihat(kn.position.clone()); },
      c: (s, u) => ({ p: HOOKCAM.clone(), l: HOOKLIHAT.clone().add(v3(0, -0.05 + 0.03 * u, 0)), mm: 27 * (1 + 0.14 * ss(u)), gg: 0 }) },   // push-in pelan sejak frame 0 (gerak, HOOK.md)
    // ===== ADEGAN 1: NASI PUTIH (dapur malam, lampu putih dingin) =====
    { t: 3.0, n: "S1a (0,25 dtk tanpa subtitle: sisa \"lempar koin\" tak terbawa ke dapur)", w: "malam", m: "dapur", lebar: true, tanpaSub: true,
      a: (s, t) => dapur(s, t), c: (s, u) => { const c = T.dapur.piring; return { p: c.clone().add(v3(0.9, 0.55, 1.5)), l: c.clone().add(v3(-0.05, 0.25, -0.45)), mm: 30, gg: 0.06 }; } },
    { t: 3.25, n: "S1 Joni makan sendirian di meja makan + label", w: "malam", m: "dapur", lebar: true, label: [0.05, 2.35],
      a: (s, t) => dapur(s, t), c: (s, u) => { const c = T.dapur.piring; return { p: c.clone().add(v3(0.9 - 0.15 * u, 0.55, 1.5 - 0.3 * u)), l: c.clone().add(v3(-0.05, 0.25, -0.45)), mm: 30, gg: 0.06 }; } },
    { t: 4.9, n: "S2 Insert: sepiring nasi putih polos (\"kayak nasi putih\")", w: "malam", m: "dapur", sisip: true,
      a: (s, t) => dapur(s, t), c: (s, u) => { const c = T.dapur.piring; return { p: c.clone().add(v3(0.28, 0.36 - 0.04 * u, 0.36 - 0.05 * u)), l: c.clone().add(v3(0, 0.03, -0.06)), mm: 38, gg: 0 }; } },
    { t: 7.4, n: "S3 Insert HP: \"Udah makan?\" / \"Udah.\"", w: "malam", m: "dapur", sisip: true,
      a: (s, t) => dapur(s, t), c: (s, u) => { const h = hpDapur(); return { p: h.clone().add(v3(0.0, 0.215 - 0.01 * u, 0.07)), l: h.clone().add(v3(0, 0, -0.004)), mm: 40, gg: 0 }; } },
    { t: 9.4, n: "S4 Insert HP (miring): \"lupa anniv\" / \"aku juga lupa\"", w: "malam", m: "dapur", sisip: true,
      a: (s, t) => dapur(s, t), c: (s, u) => { const h = hpDapur(); return { p: h.clone().add(v3(-0.035, 0.205, 0.09 - 0.01 * u)), l: h.clone().add(v3(0, 0, -0.008)), mm: 40, gg: 0 }; } },
    { t: 11.4, n: "S5 Joni melirik HP: \"Mau lanjut, tapi hambar…\"", w: "malam", m: "dapur", subjek: () => joni,
      a: (s, t) => dapur(s, t, { lihat: s > 0.6 && s < 2.0 ? hpDapur() : null }), c: dorong(K.potret(joni, "sedang", { mm: 38, sudut: 0.45 }), 0.08) },
    { t: 13.9, n: "S6 Close Joni: \"Mau putus, belum siap.\"", w: "malam", m: "dapur", subjek: () => joni,
      a: (s, t) => dapur(s, t, { makan: false, lihat: hpDapur() }), c: dorong(K.potret(joni, "dekat", { mm: 46, sudut: -0.2 }), 0.08) },
    { t: 16.4, n: "S7 Insert HP: \"Mau ke mana?\" / \"Terserah.\" / \"Yaudah, tidur aja.\"", w: "malam", m: "dapur", sisip: true,
      a: (s, t) => dapur(s, t), c: (s, u) => { const h = hpDapur(); return { p: h.clone().add(v3(0.0, 0.225 - 0.015 * u, 0.06)), l: h.clone().add(v3(0, 0, -0.01)), mm: 40, gg: 0 }; } },
    { t: 19.0, n: "S8 Joni menghela napas, menyendok, mengunyah datar", w: "malam", m: "dapur", subjek: () => joni,
      a: (s, t) => { dapur(s, t); GK.condong(joni, -0.06 * Math.sin(P * seg(s, 0, 1.2))); }, c: K.potret(joni, "dekat", { mm: 42, sudut: -0.45 }) },
    // ===== ADEGAN 2: KOIN (teras sore -> malam) =====
    { t: 20.6, n: "S9 Teras sore lebar: Dimas memutar koin, \"Gampang. Lempar koin.\"", w: "senja", m: "senja", lebar: true, subjek: () => dimas, bicara: () => dimas,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "datar"); }, c: terasLebar },
    { t: 23.5, n: "S10 Dimas: \"Gambar: lanjut.\"", w: "senja", m: "senja", subjek: () => dimas, bicara: () => dimas,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "datar"); }, c: dorong(K.potret(dimas, "sedang", { mm: 40 }), 0.06) },
    { t: 25.6, n: "S10b Dimas dekat, koin di buku jari: \"Angka: putus.\"", w: "senja", m: "senja", subjek: () => dimas, bicara: () => dimas,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "datar"); }, c: K.potret(dimas, "dekat", { mm: 44, naik: -0.05 }) },
    { t: 28.0, n: "S11 Joni ragu: \"Masa hidup ditentuin koin?\"", w: "senja", m: "senja", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "gugup"); }, c: dorong(K.potret(joni, "sedang", { mm: 40 }), 0.06) },
    { t: 29.9, n: "S12 Dimas: \"Lempar aja dulu.\"", w: "senja", m: "senja", subjek: () => dimas, bicara: () => dimas,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "gugup"); }, c: K.potret(dimas, "sedang", { mm: 42, sudut: 0.25 }) },
    { t: 31.2, n: "S13 Koin berputar di udara (rendah, langit sore)", w: "senja", m: "senja", sisip: true,
      a: (s, t) => { teras(t); muka(dimas, "santai"); muka(joni, "gugup"); }, c: kameraKoin },
    { t: 32.4, n: "S14 Dimas membuka telapak: \"Gambar.\"", w: "senja", m: "senja", subjek: () => dimas, bicara: () => dimas, teks: [skor(1.0, 2.3, 1, 0)],
      a: (s, t) => { teras(t); muka(dimas, "tenang"); muka(joni, "gugup"); }, c: K.potret(dimas, "sedang", { mm: 40, sudut: 0.3 }) },
    { t: 33.7, n: "S15 Wajah Joni turun → cepat: \"Best of three.\"", w: "senja", m: "senja", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { teras(t); muka(dimas, "tenang"); GK.tunduk(joni, seg(s, 0.0, 0.3) * (1 - seg(s, 0.5, 0.6))); muka(joni, "kecewa", "ngeles", seg(s, 0.5, 0.6)); GK.niru(joni, s, seg(s, 0.55, 0.75) * (1 - seg(s, 1.2, 1.4))); },
      c: K.potret(joni, "dekat", { mm: 45 }) },
    { t: 35.1, n: "S16 Lempar ke-2 (dua-shot): \"Gambar lagi.\"", w: "senja", m: "senja", lebar: true, subjek: () => dimas, bicara: () => dimas, teks: [skor(2.2, 3.5, 2, 0)],
      a: (s, t) => { teras(t); muka(dimas, "tenang"); muka(joni, "ngeles", "kecewa", seg(s, 1.6, 1.9)); }, c: duaShot },
    { t: 37.8, n: "S17 Joni: \"Best of five.\"", w: "senja", m: "senja", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { teras(t); muka(dimas, "tenang"); muka(joni, "ngeles"); GK.niru(joni, s, seg(s, 0.05, 0.2) * (1 - seg(s, 0.8, 1.0))); }, c: K.potret(joni, "dekat", { mm: 48, sudut: 0.2 }) },
    { t: 38.8, n: "S18 Lempar ke-3, Dimas mulai curiga: \"…Gambar.\"", w: "senjaUngu", m: "senja", subjek: () => dimas, bicara: () => dimas, teks: [skor(2.2, 3.6, 3, 0)],
      a: (s, t) => { teras(t); muka(dimas, "tenang", "curiga", seg(s, 1.1, 1.5)); muka(joni, "ngeles"); }, c: dorong(K.potret(dimas, "sedang", { mm: 40, sudut: 0.3 }), 0.08) },
    { t: 41.5, n: "S19 Joni makin cepat: \"Best of seven.\"", w: "senjaUngu", m: "senja", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { teras(t); muka(dimas, "curiga"); muka(joni, "ngeles"); GK.niru(joni, s * 1.4, seg(s, 0.0, 0.12) * (1 - seg(s, 0.8, 1.0))); }, c: K.potret(joni, "dekat", { mm: 52 }) },
    { t: 42.6, n: "S20 Dimas menatap: \"Jon, ini udah skor tiga-nol.\" → Joni serius: \"Itu babak penyisihan.\"", w: "senjaUngu", m: "senja", lebar: true, subjek: () => joni, bicara: () => dimas,
      a: (s, t) => { teras(t); muka(dimas, "curiga"); GerakLucu.toleh(dimas, s, kp(joni), { maks: 0.7 }); muka(joni, "ngeles", "serius", seg(t, 44.95, 45.15)); }, c: duaShot },
    { t: 46.7, n: "S21 Lemparan terakhir, lebih lama — langit jadi malam, lampu teras menyala", w: "senjaUngu", w2: "malam", m: "senja", m2: "malam", sisip: true,
      a: (s, t) => { teras(t); muka(dimas, "tenang"); muka(joni, "serius"); }, c: kameraKoin },
    { t: 48.3, n: "S22 Telapak Dimas: ANGKA — \"Angka.\"", w: "malam", m: "malam", sisip: true, teks: [skor(0.6, 1.9, 3, 1, true)],
      a: (s, t) => { teras(t); muka(dimas, "tenang"); muka(joni, "serius"); },
      c: (s, u) => { const p = kn.getWorldPosition(v3(0, 0, 0)); return { p: p.clone().add(GK.GS(dimas, 0.02, 0.26, 0.24)), l: p.clone(), mm: 36, gg: 0 }; } },
    { t: 49.4, n: "S23 Joni lompat \"YES!\" → hening, senyum memudar", w: "malam", m: "malam", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { teras(t, { joniBerdiri: true }); yes(t); muka(dimas, "tenang"); dimas.lihat(kp(joni)); joni.lihat(t < 50.6 ? K.CAM() : kp(dimas)); },
      c: K.potret(joni, "sedang", { mm: 36, lantai: TR.tengah.y, yawAbs: TR.arahJ }) },
    { t: 51.5, n: "S24 Dimas tenang menatap lurus: \"Skornya masih tiga-satu, lho.\"", w: "malam", m: "malam", subjek: () => dimas, bicara: () => dimas,
      a: (s, t) => { teras(t, { joniBerdiri: true }); yes(t); muka(dimas, "tenang"); dimas.lihat(kp(joni)); joni.lihat(kp(dimas)); }, c: K.potret(dimas, "dekat", { mm: 46, sudut: -0.4 }) },
    { t: 53.4, n: "S25 Close Joni DITAHAN (Dimas: \"Nah. Itu jawabanmu.\")", w: "malam", m: "malam", subjek: () => joni,
      a: (s, t) => { teras(t, { joniBerdiri: true }); yes(t); muka(dimas, "hangat"); dimas.lihat(kp(joni)); joni.lihat(kp(dimas)); joni.st.kedipManual = s > 2.5 && s < 2.66 ? Math.sin((s - 2.5) / 0.16 * P) : 0; },
      c: (s, u) => { const c = K.potret(joni, "dekat", { mm: 46, yawAbs: TR.arahJ - 0.25 })(s, u); return Object.assign(c, { mm: c.mm * (1 + 0.14 * u) }); } },
    // ===== JEMBATAN: jalan malam =====
    { t: 57.1, n: "S26 Joni berjalan sendirian di bawah lampu jalan (narasi)", w: "malam", m: "malam", lebar: true, subjek: () => joni,
      a: (s, t) => { jalan(joni, s, -6.5, 0.4, P / 2, "lesu"); GK.saku(joni, 1); muka(joni, "tenang"); },
      c: (s, u) => { const h = K.kepala(joni); return { p: v3(h.x + 1.8, 1.1, 3.6), l: v3(h.x - 0.2, 1.0, 0.2), mm: 26, gg: 0.06 }; } },
    // ===== ADEGAN 3: WARUNG TENDA =====
    { t: 61.9, n: "S27 Warung, teh dingin, canggung: Joni \"Sin, aku mau ngomong…\"", w: "malam", m: "hangat", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { warung(t); const tw = seg(t, 65.55, 65.85); muka(joni, "gugup", "ketawa", tw); muka(sinta, "gugup", "ketawa", tw); GK.ketawa(joni, t, tw); GK.ketawa(sinta, t + 0.3, tw); }, c: dorong(K.potret(joni, "sedang", { mm: 38, sudut: 0.65, naik: 0.14 }), 0.06) },
    { t: 64.0, n: "S27b Sinta bersamaan \"Jon, aku juga mau ngomong…\"", w: "malam", m: "hangat", subjek: () => sinta, bicara: () => sinta,
      a: (s, t) => { warung(t); const tw = seg(t, 65.55, 65.85); muka(joni, "gugup", "ketawa", tw); muka(sinta, "gugup", "ketawa", tw); GK.ketawa(joni, t, tw); GK.ketawa(sinta, t + 0.3, tw); }, c: dorong(K.potret(sinta, "sedang", { mm: 38, sudut: -0.65, naik: 0.14 }), 0.06) },
    { t: 65.5, n: "S27c Saling pandang, ketawa bareng (dua-shot)", w: "malam", m: "hangat", lebar: true, subjek: () => sinta,
      a: (s, t) => { warung(t); const tw = seg(t, 65.55, 65.85); muka(joni, "gugup", "ketawa", tw); muka(sinta, "gugup", "ketawa", tw); GK.ketawa(joni, t, tw); GK.ketawa(sinta, t + 0.3, tw); }, c: warungDepan },
    { t: 66.4, n: "S28 Sinta lega: \"Kamu juga ngerasa, ya?\"", w: "malam", m: "hangat", subjek: () => sinta, bicara: () => sinta,
      a: (s, t) => { warung(t); muka(sinta, "hangat"); muka(joni, "hangat"); }, c: dorong(K.potret(sinta, "dekat", { mm: 44, sudut: -0.6 }), 0.06) },
    { t: 67.9, n: "S29 Joni lega: \"Iya.\"", w: "malam", m: "hangat", subjek: () => joni, bicara: () => joni,
      a: (s, t) => { warung(t); muka(sinta, "hangat"); muka(joni, "hangat"); }, c: K.potret(joni, "dekat", { mm: 44, sudut: 0.6 }) },
    { t: 69.0, n: "S30 Montase: Sinta menirukan gaya Joni \"best of three\"", w: "malam", m: "hangat", subjek: () => sinta,
      a: (s, t) => { warung(t); GK.niru(sinta, s, seg(s, 0.05, 0.3)); muka(sinta, "ketawa"); muka(joni, "ketawa"); GK.ketawa(joni, s, 1); }, c: K.potret(sinta, "sedang", { mm: 38, sudut: -0.6 }) },
    { t: 70.3, n: "S31 Montase: Joni menepuk meja saking gelinya", w: "malam", m: "hangat", subjek: () => joni,
      a: (s, t) => { warung(t); GK.tepukMeja(joni, s, W(-0.22, WR.mejaY, -0.1), seg(s, 0.0, 0.2)); GK.ketawa(joni, s, 1); muka(joni, "ketawa"); muka(sinta, "ketawa"); GK.ketawa(sinta, s, 1); }, c: K.potret(joni, "sedang", { mm: 38, sudut: 0.6 }) },
    { t: 71.6, n: "S32 Montase: keduanya ngakak, Sinta menutup mulut", w: "malam", m: "hangat", lebar: true, subjek: () => sinta,
      a: (s, t) => { warung(t); GK.tutupMulut(sinta, seg(s, 0.05, 0.3)); GK.ketawa(sinta, s, 1); GK.ketawa(joni, s + 0.2, 1); muka(joni, "ketawa"); muka(sinta, "ketawa"); },
      c: (s, u) => ({ p: WR.depan.clone().add(v3(-0.5, 1.15, -0.9)), l: WR.tengahMeja.clone().add(v3(0, 0.3, 0.2)), mm: 30, gg: 0.06 }) },
    { t: 73.0, n: "S33 Penjual setengah ngantuk: \"Mas, Mbak, kami mau tutup, ya…\"", w: "malam", m: "hangat", subjek: () => penjual, bicara: () => penjual,
      a: (s, t) => { warung(t); muka(joni, "ketawa"); muka(sinta, "ketawa"); }, c: dorong(K.potret(penjual, "sedang", { mm: 38 }), 0.06) },
    { t: 75.4, n: "S34 Keduanya menoleh kaget — bohlam dimatikan satu-satu (warung meredup bertahap)", w: "malam", m: "hangat", m2: "padam", lebar: true, subjek: () => joni,
      a: (s, t) => { warung(t, { noleh: true }); S.lampuWarung.forEach((l, i) => l.paksa(1 - seg(t, PADAM[i], PADAM[i] + 0.08))); SH34._k = PADAM.reduce((x, a) => x + seg(t, a, a + 0.08), 0) / PADAM.length; /* grade turun selangkah tiap klik */ const q = seg(s, 0, 0.25); muka(joni, "ketawa", "kaget", q); muka(sinta, "ketawa", "kaget", q);
        GerakLucu.toleh(joni, s, kp(penjual), { maks: 1.1 }); GerakLucu.toleh(sinta, s - 0.05, kp(penjual), { maks: 1.1 }); },
      c: (s, u) => ({ p: W(0.02, 1.02, -1.75 + 0.3 * ss(u)), l: W(0.05, 1.2, 0.3), mm: 24, gg: 0.06 }) },   // bohlam gantung masuk frame di atas kepala, push-in pelan
    // ===== PENUTUP =====
    { t: 77.6, n: "S35 Pinggir jalan: salaman — Sinta \"Makasih ya, Jon.\"", w: "malam", m: "malam", lebar: true, subjek: () => sinta, bicara: () => sinta,
      a: (s, t) => { diri(joni, 2.6, 0.9, P / 2, t); diri(sinta, 3.32, 0.9, -P / 2, t + 1); GK.salaman(joni, sinta, t - 77.8, seg(t, 77.6, 77.95)); muka(sinta, "haru"); muka(joni, "haru"); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); },
      c: (s, u) => ({ p: v3(2.15, 1.15, 3.1 - 0.1 * u), l: v3(3.05, 0.95, 0.85), mm: 32, gg: 0.06 }) },
    { t: 79.1, n: "S35b Joni: \"Makasih juga, Sin.\"", w: "malam", m: "malam", lebar: true, subjek: () => joni, bicara: () => joni,
      a: (s, t) => { diri(joni, 2.6, 0.9, P / 2, t); diri(sinta, 3.32, 0.9, -P / 2, t + 1); GK.salaman(joni, sinta, t - 77.8, seg(t, 77.6, 77.95)); muka(sinta, "haru"); muka(joni, "haru"); joni.lihat(kp(sinta)); sinta.lihat(kp(joni)); },
      c: (s, u) => ({ p: v3(3.8, 1.15, 3.1 - 0.1 * u), l: v3(2.88, 0.95, 0.85), mm: 32, gg: 0.06 }) },
    { t: 80.5, n: "S36 Pulang berlawanan arah, sama-sama buka HP (narasi)", w: "malam", m: "malam", lebar: true, subjek: () => joni,
      a: (s, t) => { jalan(joni, s, 2.6, 0.9, -P / 2, "santai"); jalan(sinta, s, 3.3, 0.5, P / 2, "santai"); const hj = seg(s, 1.0, 1.4), hs = seg(s, 1.3, 1.7);
        if (hj > 0) GK.mainHP(joni, hpJ, s, 0.6, seg(s, 2.0, 2.3)); if (hs > 0) GK.mainHP(sinta, hpS, s + 0.5, 0.6, seg(s, 2.3, 2.6)); muka(joni, "santai", "ketawa", seg(s, 2.0, 2.3)); muka(sinta, "santai", "ketawa", seg(s, 2.3, 2.6)); layarJ(RAMAI, 3, { nama: "Sinta" }); },
      c: (s, u) => ({ p: v3(2.95, 1.5, 5.2 + 0.4 * u), l: v3(2.95, 0.9, 0.6), mm: 24, gg: 0.06 }) },
    { t: 83.3, n: "S37 Joni ketawa sendiri di jalan sambil main HP", w: "malam", m: "malam", subjek: () => joni,
      a: (s, t) => { const u = t - 80.5; jalan(joni, u, 2.6, 0.9, -P / 2, "santai"); GK.mainHP(joni, hpJ, u, 0.6, 1); muka(joni, "ketawa"); layarJ(RAMAI, 5, { nama: "Sinta" }); },
      c: (s, u) => { const h = K.kepala(joni); return { p: v3(h.x - 1.3, 1.2, h.z + 0.9), l: h.clone().add(v3(0, -0.2, 0)), mm: 34, gg: 0.06 }; } },
    { t: 85.3, n: "S38 Layar chat penuh & ramai (kebalikan chat hambar)", w: "malam", m: "malam", sisip: true,
      a: (s, t) => { const u = t - 80.5; jalan(joni, u, 2.6, 0.9, -P / 2, "santai"); GK.mainHP(joni, hpJ, u, 0.6, 1); muka(joni, "ketawa"); }, c: (s, u) => { const h = K.kepala(joni); return { p: v3(h.x - 1.3, 1.2, h.z + 0.9), l: h, mm: 34, gg: 0 }; } },
    { t: 87.4, n: "S39 Joni menatap kamera, heran: \"…Kok malah asik pas udah putus?\"", w: "malam", m: "malam", subjek: () => joni, bicara: () => joni, teks: [[0.5, 3.6, "Kamu lagi di<br>fase mana? 👇", "judul"]],
      a: (s, t) => { diri(joni, 0.4, 0.9, 0, t); GK.mainHP(joni, hpJ, s, 0, 0); joni.J.kepala.rotation.x -= 0.3; muka(joni, "heran"); joni.lihat(K.CAM()); layarJ(RAMAI, RAMAI.length, { nama: "Sinta" }); },
      c: dorong(K.potret(joni, "dekat", { mm: 46 }), 0.06) }
  ];

  // ---------------- LIP-SYNC ----------------
  const PADAM = [75.75, 76.45, 77.15], SH34 = SHOT.find((x) => x.n.startsWith("S34"));   // = klik di buat-audio-koin.py (geser +0,15)
  const LS = Lipsinkron.buat({ baris: window.BARIS_KOIN, amplop: window.AMPLOP_KOIN }), PENUTUR = [[joni, "Joni"], [dimas, "Dimas"], [sinta, "Sinta"], [penjual, "Penjual"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); if (!v) continue; k.st.visem = v; k.J.kepala.rotation.x += v.energi * 0.04; } };
  });

  const kpE = (k) => () => (k.root.visible ? [{ p: K.kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  K.mulai({
    nama: "LemparKoin", DUR, SHOT, BENDA, env: ["malam", "senja", "senjaUngu"], label: "Joni & Sinta<small>Pacaran 3 tahun</small>",
    GRADE: { cerah: { sat: 1.03, kon: 1.03, suhu: 0.06, exp: 1.02, vig: 0.12 }, dapur: { sat: 0.8, kon: 1.0, suhu: -0.1, exp: 0.98, vig: 0.24 }, senja: { sat: 1.05, kon: 1.04, suhu: 0.12, exp: 1.0, vig: 0.16 },
      malam: { sat: 0.95, kon: 1.05, suhu: -0.04, exp: 1.05, vig: 0.22 }, hangat: { sat: 1.05, kon: 1.04, suhu: 0.14, exp: 1.05, vig: 0.2 }, padam: { sat: 0.78, kon: 1.1, suhu: -0.08, exp: 0.6, vig: 0.5 } },
    KATA: window.KATA_KOIN, LUNCUR: 0, SUB: { kata: 3, kapital: false }, KUNING: new Set(["KOIN", "PUTIH", "HAMBAR", "PUTUS", "GAMBAR", "ANGKA", "YES", "PENYISIHAN", "TIGA-SATU", "GIRANG", "JAWABANMU"]),
    EFEK: [{ t: 0, d: 2.95, jenis: "ikon", teks: "keringat", di: kpE(joni), sisi: 1 }],
    reset(t) { sendok.visible = false; S.lampuWarung.forEach((l) => l.paksa(null)); S.lampuTeras.paksa(null); for (const k of K.TOKOH) k.st.bicara = 0; },
    setelahAksi(t) { S.update(t); layarPenuh(t >= 85.3 && t < 87.4, RAMAI, jumlah(t, T_RAMAI), { nama: "Sinta" }); }
  });
})();
