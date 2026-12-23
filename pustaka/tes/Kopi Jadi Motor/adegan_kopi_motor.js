/* KOPI JADI MOTOR — adegan final (9:16, 31,5 dtk). Shot = PRA-PRODUKSI.md, waktu dikunci ke VO Roger (30,93 dtk). s = detik sejak awal shot.
   Kedai kopi di asal menghadap +Z. Joni berdiri di ujung kanan meja (x .95) menghadap -X. Menara gelas di belakang kanan (TW). Motor muncul di MP menghadap -X. */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, add, tk, kepala, CAM, RL, cam, ikut, keKepala } = K;
  const P = Math.PI, G = GerakLucu, PR = Properti, GM = GerakMotor, EK = G.EK;

  // ---------------- set ----------------
  const ZJ = 1.25, gB = SetKampung.jalan(scene, v3(0, 0, ZJ), { bersih: [[-3.2, 4.2]] }), HL = new T3.Group(); scene.add(HL);
  Rincian.batu(HL, [[-2.2, -0.5], [3.6, -0.4, 1.2], [-5.8, 2.9], [6.4, 2.8, 1.3]]); Rincian.pot(HL, -1.6, -0.9); Rincian.pot(HL, 3.3, -0.6, 0.9);
  Rincian.tiang(HL, -7, -1.6, 5.8); Rincian.tiang(HL, 5.5, -1.6, 5.8); for (const q of [-0.4, 0, 0.4]) Rincian.kabel(HL, v3(-7 + q, 5.6, -1.6), v3(5.5 + q, 5.6, -1.6), 0.5);
  const kedai = add(PR.kedaiKopi(), "kedai"), KT = kedai.userData.titik, AT = kedai.userData.atas;
  const gelasJ = add(PR.gelasKopi(), "gelas Joni"), gelasD = add(PR.gelasKopi(), "gelas Darto"), gelasM = add(PR.gelasKopi(), "gelas meja"), kalku = add(PR.kalkulator(), "kalkulator"), kas = add(PR.kalengKas(), "kaleng kas");
  const uang = add(PR.uang({ nominal: 50000 }), "uang"); uang.scale.setScalar(0.8);
  const PIR = []; for (let i = 0; i < 30; i++) PIR.push(add(PR.gelasKopi(), "piramida"));
  // posisi piramida 4 lapis (16 + 9 + 4 + 1) di sudut kanan-belakang meja, urutan dari bawah
  const SLOT = []; [[4, 0], [3, 1], [2, 2], [1, 3]].forEach(([n, L]) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) SLOT.push(v3(KT.piramida.x + (i - (n - 1) / 2) * 0.094, AT + L * 0.158, KT.piramida.z + (j - (n - 1) / 2) * 0.094)); });
  const TW = v3(1.55, 0, -1.2), MENARA = PR.menaraGelas(scene, { maks: 4200 });
  const motor = add(PR.motorMatic({ warna: "#d8281e", plat: "J 0N1" }), "motor"), MP = v3(2.2, 0, 0.6); motor.position.copy(MP); motor.rotation.y = P;
  const SASARAN = PR.titikPermukaan(motor, 520, 11);
  const KR = EfekCerita.keringat(scene);
  const BENDA = [gelasJ, gelasD, gelasM, kalku, kas, uang, motor, ...PIR];

  // ---------------- tokoh ----------------
  const joni = tk("joni"), darto = tk("pak_darto"), ijah = tk("mak_ijah"), W1 = tk("warga_peci"), W2 = tk("warga_ibu_biru"), W3 = tk("warga_topi");
  const J0 = [0.95, 0.2], AJ = -P / 2, D0 = [KT.penjual.x, KT.penjual.z];
  const berdiri = (k, t, x, z, a, e, lihat) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };
  const tangan = (k, s, target, pole, bentuk, w) => { k.ik("tangan" + s, target, pole); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const maju = (k, d) => RL(k, 0, 0, d).sub(RL(k, 0, 0, 0));
  // titik genggam di depan mulut (sedotan ±0,19 m di atas genggaman)
  const diMulut = (k) => k.posisi("kepala").add(maju(k, 0.3)).add(v3(0, -0.12, 0));
  const pegangGelas = (k, g, s) => { g.visible = true; g.position.copy(k.posisi("tangan" + s)).add(v3(0, -0.075, 0)); g.quaternion.copy(k.root.quaternion); };
  // Joni di ujung meja: minum = 0 (gelas di meja) .. 1 (di mulut)
  function joniMinum(t, minum, e, lihat) {
    berdiri(joni, t, J0[0], J0[1], AJ, e || "senang", lihat); const meja = KT.gelas.clone().add(v3(0, 0.075, 0));
    tangan(joni, "R", meja.clone().lerp(diMulut(joni), ss(minum)), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam"); pegangGelas(joni, gelasJ, "R"); seruput(joni, gelasJ, minum);
    if (minum > 0.85) { joni.st.kedipManual = 0.75; joni.setEkspresiLangsung(EK.KUNYAH); }
  }
  // gelas naik di genggaman + kepala menunduk -> sedotan benar-benar masuk mulut
  function seruput(k, g, w) { const e = ss(cl(w, 0, 1)); g.position.y += 0.06 * e; k.J.kepala.rotation.x += 0.2 * e; }
  // montase seminggu: tiap hari aksi beda (jump-cut), bukan tarik-ulur gelas berulang
  function joniHarian(t, s) {
    const HR = 0.42, d = Math.min(6, Math.floor(s / HR)), f = cl((s - d * HR) / HR, 0, 1), m = ss(f / 0.3), meja = KT.gelas.clone().add(v3(0, 0.075, 0)), pR = RL(joni, -0.7, joni.U.pinggul, -0.2), pL = RL(joni, 0.7, joni.U.pinggul, -0.2);
    const EKS = [EK.KUNYAH, EK.TAWA, EK.KUNYAH, "senang", EK.KUNYAH, EK.TAWA, "senang"];
    berdiri(joni, t, J0[0], J0[1], AJ, "senang", d === 3 ? kepala(darto) : null); joni.setEkspresiLangsung(EKS[d]);
    let tR = diMulut(joni), minum = 1;
    if (d === 1) { tR = RL(joni, -0.2, joni.U.pinggul + 0.25, 0.25); minum = 0; joni.J.kepala.rotation.x -= 0.35 * m; joni.J.dada.rotation.x -= 0.12 * m; tangan(joni, "L", RL(joni, 0.7, joni.U.pinggul + 0.75, -0.05), RL(joni, 0.9, joni.U.pinggul, -0.3), "buka", m); }
    if (d === 2) { joni.J.perut.rotation.z += 0.12 * Math.sin(f * P * 2); joni.st.kedipManual = 1; }
    if (d === 3) { tR = kepala(darto).lerp(kepala(joni), 0.55).add(v3(0, 0.12, 0)); minum = 0; }
    if (d === 4) { joni.J.dada.rotation.x += 0.1 * m; joni.st.mulutTambah = -0.1; }
    if (d === 5) { tR = meja; minum = 0; tangan(joni, "L", RL(joni, 0.1, joni.U.pinggul + 0.05 + 0.03 * Math.abs(Math.sin(f * P * 4)), 0.22), pL, "buka"); joni.J.perut.rotation.x -= 0.08; }
    if (d === 6) { tR = diMulut(joni).add(v3(0, 0.08, 0)); joni.J.kepala.rotation.x -= 0.55 * m; }
    tangan(joni, "R", tR, pR, "genggam"); pegangGelas(joni, gelasJ, "R"); if (d === 6) { seruput(joni, gelasJ, 1); joni.J.kepala.rotation.x -= 0.2; gelasJ.rotateX(-0.9 * m); gelasJ.position.y += 0.08 * m; } else seruput(joni, gelasJ, minum);
    if (d !== 6) gelasJ.position.y += 0.012 * pegasPop(f);
  }
  const pegasPop = (f) => Math.exp(-f * 10) * Math.cos(f * 40);
  const siklusMinum = (s, per, mulai) => { const f = ((s - (mulai || 0)) / per) % 1; return s < (mulai || 0) ? 0 : ss(f / 0.25) * (1 - ss((f - 0.6) / 0.25)); };
  function darto0(t, e, lihat) { berdiri(darto, t, D0[0], D0[1], 0, e || "senang", lihat || kepala(joni)); }
  function piramida(n) { PIR.forEach((g, i) => { g.visible = i < n; if (i < n) { g.position.copy(SLOT[i]); g.rotation.set(0, i * 0.7, 0); } }); }
  function warga(t) {
    const atas = v3(TW.x, 9, TW.z);
    berdiri(W1, t, -2.6, 1.6, 0.5, "kaget", atas); berdiri(W2, t, -1.8, 1.95, 0.3, "kaget", atas); berdiri(W3, t, 3.6, 1.7, -0.6, "kaget", atas);
    for (const k of [W1, W2, W3]) k.J.kepala.rotation.x -= 0.45;
  }

  // ---------------- daftar shot ----------------
  const SHOT = [
    { t: 0, n: "1 HOOK Joni menghentak gelas", w: "pagi", m: "cerah", punch: 0.35, subjek: () => joni,
      teks: [[0.2, 2.6, "Rp25.000<br>/ HARI", "judul"]],
      a(s, t) { darto0(t, "senang", kepala(joni));
        const naik = ss(s / 0.18) * (1 - ss((s - 0.2) / 0.1)), meja = KT.gelas.clone().add(v3(0, 0.075, 0)), atas = meja.clone().add(v3(0.05, 0.22, 0)), hentak = G.pegas(s - 0.3, 18, 9);
        berdiri(joni, t, J0[0], J0[1], AJ, s < 0.3 ? "licik" : "senang", s < 1.2 ? KT.gelas : CAM()); tangan(joni, "R", atas.clone().lerp(meja, s < 0.3 ? ss((s - 0.2) / 0.1) : 1).add(v3(0, 0.01 * (1 - hentak), 0)), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam");
        pegangGelas(joni, gelasJ, "R"); if (naik > 0 && s < 0.2) gelasJ.position.y += 0; joni.J.dada.rotation.x += 0.1 * Math.exp(-Math.max(0, s - 0.3) * 6) * (s > 0.3 ? 1 : 0); },
      c: cam([-0.35, 1.5, 2.55], [0.05, 1.22, 1.25], [0.8, 1.25, 0.15], [0.7, 1.08, 0.18], 30, 32, 0.15) },
    { t: 2.65, n: "2 Joni menyeruput santai", w: "pagi", m: "cerah", subjek: () => joni,
      teks: [[0.8, 1.65, "= MOTOR?", "judul"]],
      a(s, t) { darto0(t, "kalem", kepala(joni)); joniMinum(t, ss((s - 0.1) / 0.35) * (1 - ss((s - 1.2) / 0.3)), "senang", s > 1.3 ? CAM() : null); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(-1.6, -0.25, 1.75).lerp(v3(-1.45, -0.25, 1.55), ss(u))), l: h.clone().add(v3(0, -0.35, 0)), mm: 32, gg: 0.2 }; }) },
    { t: 4.3, n: "3 insert kalkulator (top-down)", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { darto0(t, "licik", KT.kalku); kalku.visible = true; kalku.position.set(0.04, AT, -0.04); kalku.rotation.set(0, 0, 0);
        const urut = ["2", "25", "250", "2500", "25000", "25000×"], i = Math.min(urut.length - 1, Math.floor(s / 0.14)); kalku.userData.setLayar(urut[i]);
        const tekan = 0.02 * Math.abs(Math.sin(s * P / 0.14)), ke = v3(0.04 + 0.022 * ((i % 4) - 1.5), AT + 0.03 + tekan, -0.04 + 0.012 * (i % 3));
        tangan(darto, "R", ke, RL(darto, -0.6, darto.U.pinggul + 0.3, 0.1), "tunjuk"); },
      c: cam([0.05, AT + 0.42, 0.0], [0.05, AT + 0.34, -0.01], [0.04, AT, -0.04], [0.04, AT, -0.04], 30, 32, 0.1) },
    { t: 5.3, n: "4 SEMINGGU: 7 gelas bertambah (wide)", w: "pagi", m: "cerah", lebar: true, subjek: () => joni,
      teks: [[1.2, 3.0, "Rp175.000", "angka"]],
      a(s, t) { const hari = Math.min(6, Math.floor(s / 0.42)); kedai.userData.setHari(["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"][hari]);
        piramida(Math.min(7, Math.floor(s / 0.42) + 1)); joniHarian(t, s); darto0(t, "senang", kepala(joni)); },
      c: ikut((s, u) => { const d = Math.min(6, Math.floor(s / 0.42)), z = d % 2 ? 1 : 0; return { p: v3(0.15 + 0.12 * z, 1.3, 3.55 - 0.35 * z - 0.03 * d), l: v3(0.25 + 0.15 * z, 0.72, -0.1), mm: 27 + 3 * z, gg: 0.15 }; }) },
    { t: 8.35, n: "5 SEBULAN: piramida 30 gelas, kas Darto penuh (low)", w: "pagi", m: "cerah", subjek: () => darto,
      teks: [[1.1, 2.75, "Rp750.000", "angka"]],
      a(s, t) { piramida(Math.min(30, 8 + Math.floor(s * 12))); kedai.userData.setHari("SEBULAN");
        kas.visible = true; kas.position.copy(KT.kaleng); kas.rotation.set(0, 0.25, 0); uang.visible = true; uang.position.copy(KT.kaleng).add(v3(0.02, 0.16 + 0.005 * Math.sin(t * 9), 0)); uang.rotation.set(-0.3, 0.3, 1.2);
        darto0(t, "senang", s < 1.2 ? kas.position : CAM()); const tep = Math.abs(Math.sin(s * 7)) * 0.04; tangan(darto, "L", KT.kaleng.clone().add(v3(0.0, 0.2 + tep, 0.02)), RL(darto, 0.7, darto.U.pinggul, -0.1), "buka");
        darto.J.perut.rotation.x -= 0.06; joniMinum(t, 0, "kalem", PIR[0].position); },
      c: cam([-0.85, 1.12, 0.95], [-0.8, 1.1, 0.82], [-0.12, 1.38, -0.58], [-0.12, 1.4, -0.6], 30, 31, 0.15) },
    { t: 11.15, n: "6 TAHUN 1: tumpukan setinggi Joni", w: "pagi", m: "cerah", subjek: () => joni, label: [1.35, 99],
      teks: [[0.15, 1.3, "Rp9.125.000", "angka"]],
      a(s, t) { const h = lerp(1.0, 1.85, ss(s / 2.4)); MENARA.tinggi(h, TW); kedai.userData.setHari("TAHUN 1");
        joniMinum(t, siklusMinum(s, 1.3, 0.1) * (s < 1.2 ? 1 : 0), s > 1.0 ? "curiga" : "senang", s > 0.9 ? v3(TW.x, h * 0.8, TW.z) : null); darto0(t, "kalem"); },
      c: ikut((s, u) => { const k = ss(u); return { p: v3(0.35, 1.2, 3.0), l: v3(1.15, 1.2, -0.3).lerp(v3(1.35, 1.45, -0.7), k), mm: 29, gg: 0.2 }; }) },
    { t: 13.75, n: "7 TAHUN 2: melewati atap, Joni mendongak (high)", w: "pagi", m: "cerah", isi: 1.5, subjek: () => joni,
      teks: [[0.3, 3.1, "Rp18.250.000", "angka"]],
      a(s, t) { const h = lerp(2.2, 4.6, ss(s / 2.9)); MENARA.tinggi(h, TW); kedai.userData.setHari("TAHUN 2");
        berdiri(joni, t, J0[0], J0[1], 2.85, s > 0.5 ? "kaget" : "curiga", v3(TW.x, h, TW.z)); joni.J.kepala.rotation.x -= 0.2 * ss(s / 0.8);
        tangan(joni, "R", RL(joni, -0.18, joni.U.pinggul + 0.05, 0.2), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam"); pegangGelas(joni, gelasJ, "R"); darto0(t, "kaget", v3(TW.x, h, TW.z)); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: v3(1.15, 2.3, -0.95).lerp(v3(1.1, 2.25, -0.85), ss(u)), l: h.clone().add(v3(0, -0.3, 0)), mm: 30, gg: 0.2 }; }) },
    { t: 16.95, n: "8 TAHUN 3: menara di atas kampung (wide mundur)", w: "pagi", m: "cerah", lebar: true, subjek: () => joni,
      teks: [[0.3, 3.35, "Rp27.375.000", "angka"]],
      a(s, t) { const h = lerp(5.0, 14.5, ss(s / 3.0)); MENARA.tinggi(h, TW); kedai.userData.setHari("TAHUN 3");
        berdiri(joni, t, J0[0], J0[1], AJ - 0.7, "kaget", v3(TW.x, h, TW.z)); joni.J.kepala.rotation.x -= 0.5; tangan(joni, "R", RL(joni, -0.18, joni.U.pinggul + 0.05, 0.2), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam"); pegangGelas(joni, gelasJ, "R");
        darto0(t, "kaget", v3(TW.x, h, TW.z)); warga(t); },
      c: ikut((s, u) => { const k = ss(u), h = lerp(5.0, 14.5, ss(s / 3.0)); return { p: v3(0.3, 1.4, 4.8).lerp(v3(-0.4, 1.9, 8.2), k), l: v3(1.2, 1.6, -0.6).lerp(v3(1.3, h * 0.42, -1.0), k), mm: lerp(26, 22, k), gg: 0.2 }; }) },
    { t: 20.35, n: "9a runtuh -> berputar jadi motor", w: "pagi", m: "cerah", lebar: true, sisip: true,
      a(s, t) { MENARA.runtuh(s, TW, 14.5, SASARAN, 0.55); berdiri(joni, t, J0[0], J0[1], AJ - 0.4, "kaget", MP.clone().add(v3(0, 0.7, 0))); darto0(t, "kaget", MP); warga(t); },
      c: ikut((s, u) => { const k = ss(u); return { p: v3(-0.9, 2.6, 9.5).lerp(v3(0.3, 1.25, 4.4), k), l: v3(1.5, 4.5, -0.8).lerp(v3(1.9, 0.75, 0.4), k), mm: lerp(25, 28, k), gg: 0.25 }; }) },
    { t: 21.38, n: "9b motor matic mengkilap (low)", w: "pagi", m: "sorot", sisip: true,
      a(s, t) { motor.visible = true; motor.userData.kilau(cl((s - 0.15) / 0.7, 0, 1)); darto0(t, "kaget", MP); },
      c: cam([3.15, 0.38, 1.85], [3.0, 0.4, 1.7], [2.2, 0.75, 0.55], [2.2, 0.78, 0.55], 28, 30, 0.12) },
    { t: 22.45, n: "10 Joni melongo lalu naik motor", w: "pagi", m: "cerah", subjek: () => joni,
      a(s, t) { motor.visible = true; darto0(t, "kaget", kepala(joni)); const dari = v3(2.5, 0, 1.4), hop = cl((s - 1.05) / 0.45, 0, 1);
        if (hop <= 0) { berdiri(joni, t, dari.x, dari.z, -0.7, s < 0.6 ? "kaget" : "senang", MP.clone().add(v3(0, 0.8, 0))); joni.st.mulutTambah = s < 0.6 ? 0.3 : 0; }
        else { joni.root.visible = true; GM.duduk(joni, motor, { x: -0.16, y: 0.84, condong: 0.32, tangan: "stang", hop: { w: hop, dari: dari.clone(), rotY: -0.7, tinggi: 0.4 } }); joni.setEkspresiLangsung(G.EK.TAWA); joni.lihat(null); }
        gelasJ.visible = true; gelasJ.position.copy(joni.posisi("tanganR")).add(v3(0, -0.075, 0)); if (hop > 0) { gelasJ.position.copy(KT.gelas); } },
      c: ikut((s, u) => { const k = ss(u); return { p: v3(1.35, 1.45, 2.85).lerp(v3(1.55, 1.42, 2.45), k), l: v3(2.4, 1.2, 0.7), mm: 30, gg: 0.2 }; }) },
    { t: 24.7, n: "11 OTS Joni: Darto mengangkat kopi", w: "pagi", m: "cerah", subjek: () => darto,
      a(s, t) { motor.visible = true; joni.root.visible = true; GM.duduk(joni, motor, { x: -0.16, y: 0.84, condong: 0.32, tangan: "stang", toleh: -0.35 }); joni.setEkspresiLangsung("curiga"); joni.lihat(kepala(darto));
        berdiri(darto, t, D0[0], D0[1] + 0.05, 0.75, "licik", kepala(joni)); const ang = ss((s - 0.15) / 0.4), goy = 0.02 * Math.sin(s * 6);
        tangan(darto, "R", RL(darto, -0.2, darto.U.pinggul, 0.15).lerp(RL(darto, -0.12, darto.U.pinggul + 0.5 + goy, 0.38), ang), RL(darto, -0.7, darto.U.pinggul, -0.2), "genggam"); pegangGelas(darto, gelasD, "R");
        gelasJ.visible = true; gelasJ.position.copy(KT.gelas); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(0.55, 0.1, -0.5).lerp(v3(0.5, 0.08, -0.45), ss(u))), l: kepala(darto).add(v3(0, -0.3, 0)), mm: 44, gg: 0.2 }; }) },
    { t: 26.2, n: "12 Joni ngopi di motor, Mak Ijah tepuk jidat", w: "pagi", m: "cerah", subjek: () => joni,
      a(s, t) { motor.visible = true; joni.root.visible = true; const mn = 0.6 + 0.4 * ss((s - 0.1) / 0.3);
        GM.duduk(joni, motor, { x: -0.16, y: 0.84, condong: 0.32, tangan: "stang", lepasR: true }); tangan(joni, "R", RL(joni, -0.15, joni.U.pinggul + 0.2, 0.3).lerp(diMulut(joni), mn), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam"); pegangGelas(joni, gelasJ, "R"); seruput(joni, gelasJ, mn);
        joni.setEkspresiLangsung("datar"); joni.st.kedipManual = 0.6; joni.lihat(CAM());
        const ip = v3(2.6, 0, 1.45); berdiri(ijah, t, ip.x, ip.z, -1.0, s > 0.35 ? "marah" : "kaget", kepala(joni)); const plak = ss((s - 0.3) / 0.12);
        tangan(ijah, "R", RL(ijah, -0.2, ijah.U.pinggul, 0.1).lerp(ijah.posisi("kepala").add(maju(ijah, 0.14)).add(v3(0, 0.3, 0)), plak), RL(ijah, -0.7, ijah.U.pinggul + 0.2, -0.1), "buka"); ijah.J.kepala.rotation.x += 0.2 * plak;
        darto0(t, "licik", kepala(joni)); },
      c: cam([0.85, 1.45, 2.3], [0.95, 1.45, 2.15], [2.2, 1.35, 1.0], [2.2, 1.35, 1.0], 30, 31, 0.15) },
    { t: 27.45, n: "13 gelas di meja vs motor di latar", w: "pagi", m: "cerah", subjek: () => joni,
      a(s, t) { motor.visible = true; joni.root.visible = true; GM.duduk(joni, motor, { x: -0.16, y: 0.84, condong: 0.32, tangan: "stang", lepasR: true }); tangan(joni, "R", diMulut(joni), RL(joni, -0.7, joni.U.pinggul, -0.2), "genggam"); pegangGelas(joni, gelasJ, "R"); seruput(joni, gelasJ, 1); joni.setEkspresiLangsung("datar"); joni.lihat(gelasM.position);
        gelasM.visible = true; gelasM.position.copy(KT.gelas); gelasM.rotation.set(0, 0.6, 0); berdiri(ijah, t, 1.5, 1.3, -0.45, "curiga", kepala(joni)); darto0(t, "licik", kepala(joni)); },
      c: cam([-0.05, 1.05, 0.12], [0.0, 1.03, 0.14], [0.6, 0.98, 0.19], [0.62, 0.98, 0.19], 30, 33, 0.12) },
    { t: 29.65, n: "14 PILIH: kopi atau motor (loop ke shot 1)", w: "pagi", m: "cerah", lebar: true, subjek: () => joni,
      teks: [[0.1, 1.85, "<span class='kiri'>KOPI</span><span class='atau'>atau</span><span class='kanan'>MOTOR</span><span class='tanya'>PILIH MANA? TULIS DI KOMENTAR</span>", "pilih"]],
      a(s, t) { motor.visible = true; joni.root.visible = true; GM.duduk(joni, motor, { x: -0.16, y: 0.84, condong: 0.32, tangan: "stang" }); joni.setEkspresiLangsung("senang"); joni.lihat(CAM());
        gelasM.visible = true; gelasM.position.copy(KT.gelas).add(v3(-0.05, 0, 0.06)); gelasM.rotation.set(0, 0.6, 0); darto0(t, "licik", CAM()); },
      c: cam([1.0, 1.35, 3.55], [0.98, 1.35, 3.4], [1.6, 0.95, 0.35], [1.6, 0.95, 0.35], 24, 24, 0.12) }
  ];
  const DUR = 31.5;
  // kartu angka & pilihan (khusus konten ini)
  const css = document.createElement("style"); css.textContent = `.ov.angka{top:16%;font-size:min(12vw,6.8vh);color:#ffd21a;letter-spacing:.02em}
    .ov.pilih{top:10%;display:flex;justify-content:space-around;align-items:center;font-size:min(12vw,6.8vh)}.pilih .kiri{color:#f4c890}.pilih .kanan{color:#ff5a4a}.pilih .atau{font-size:.5em;color:#fff}.pilih .tanya{position:absolute;top:115%;left:0;right:0;font-size:.5em;color:#ffd21a}`; document.head.appendChild(css);
  const KUNING = new Set(["KOPI", "25 RIBU", "MOTOR", "MATIC", "175 RIBU", "750 RIBU", "9 JUTA", "18 JUTA", "27 JUTA", "SUSAH", "PILIH"]);
  const GRADE = { sorot: { sat: 1.22, kon: 1.1, suhu: 0.06, exp: 1.06, vig: 0.32 } };
  const PIL = [[5.35, 8.3, "SEMINGGU · 7 GELAS", "putih"], [8.4, 11.1, "SEBULAN · 30 GELAS", "putih"], [11.2, 12.45, "TAHUN 1", "kuning"], [13.8, 16.9, "TAHUN 2", "kuning"], [17.0, 20.3, "TAHUN 3", "merah"],
    [21.45, 22.4, "27 JUTA = 1 MOTOR", "hijau"], [26.25, 27.4, "BERHENTI NGOPI = SUSAH", "merah"]];
  K.mulai({ nama: "KopiJadiMotor", DUR, SHOT, BENDA, KUNING, GRADE, PIL, KATA: window.KATA_KOPI, label: "LATTE FACTOR<small>pengeluaran kecil rutin yang diam-diam jadi besar</small>", env: ["pagi"],
    EFEK: [{ t: 0.3, d: 0.6, jenis: "ledak", teks: "TAK!", geser: [-0.1, -0.12], besar: 0.14, di: () => KT.gelas.clone().add(v3(0, 0.1, 0)) },
      { t: 21.45, d: 0.8, jenis: "ledak", teks: "CLING!", geser: [0.1, -0.18], besar: 0.16, di: () => MP.clone().add(v3(0, 1.0, 0)) },
      { t: 26.55, d: 0.7, jenis: "ledak", teks: "PLAK!", geser: [0.12, -0.12], besar: 0.15, warna: EfekKomik.WARNA.merah, di: () => kepala(ijah) }],
    flash: [[21.38, 0.3]],
    reset(t, sh) { KR.sembunyi(); MENARA.sembunyi(); motor.userData.kilau(0); motor.position.copy(MP); motor.rotation.y = P; kedai.userData.setHari("SENIN"); },
    setelahAksi(t, sh) { gB.update && gB.update(t); if (/^7|^8/.test(sh.n)) KR.update(t, joni, /^7/.test(sh.n) ? 0.4 : 0.7); } });
})();
