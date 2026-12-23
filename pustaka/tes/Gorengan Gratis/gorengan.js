/* GORENGAN GRATIS — adegan final (9:16). Shot mengikuti PRA-PRODUKSI.md, waktu dikunci ke vo-gorengan.m4a (68,4 dtk). s = detik sejak awal shot.
   Lapak Mak Ijah di asal menghadap +Z (sama dengan lab). Jalan kampung sepanjang X berpusat z=0.9, pagar z≈-1.15. Pos ronda Pak RT di x=RX. */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, camera, add, tk, kepala, CAM, RL, cam, ikut, keKepala } = K;
  const P = Math.PI, G = GerakLucu, PR = Properti, EK = G.EK;

  // ---------------- set ----------------
  const RX = 6.5, ZJ = 0.9;
  const gB = SetKampung.jalan(scene, v3(0, 0, ZJ), { bersih: [[-2.6, 2.6], [4.6, 9.4]], celah: [[5.6, 9.2]] }), HL = new T3.Group(); scene.add(HL);
  Rincian.batu(HL, [[-3.4, -0.6], [2.9, -0.7, 1.2], [-6.8, 2.6], [10.4, 2.5, 1.3]]); Rincian.pot(HL, -2.4, -0.9); Rincian.pot(HL, 3.1, -0.95, 0.9);
  Rincian.tiang(HL, -9, -1.0, 5.8); Rincian.tiang(HL, 3.5, -1.0, 5.8); for (const q of [-0.4, 0, 0.4]) Rincian.kabel(HL, v3(-9 + q, 5.6, -1.0), v3(3.5 + q, 5.6, -1.0), 0.5);
  SetKampung.posRonda(scene, RX + 0.6, -2.3, 0);
  const lapak = add(PR.lapakGorengan(), "lapak"), T = lapak.userData.titik, AT = T.piring.y, sutil = add(PR.sutil()), piring = add(PR.piringKecil()), g1 = add(PR.gorengan({ jenis: "bakwan", seed: 11 })), g2 = add(PR.gorengan({ jenis: "tempe", seed: 12 }));
  const gelas = add(PR.gelasTeh()), hp = add(PR.hp()), kotak = add(PR.nasiKotak()), UAP = PR.uap(scene), AM = G.AirMata(scene); scene.add(AM.mesh);
  const BENDA = [sutil, piring, g1, g2, gelas, hp, kotak];

  // ---------------- tokoh ----------------
  const ijah = tk("mak_ijah"), darto = tk("pak_darto"), rt = tk("pak_rt"), W1 = tk("warga_peci"), W2 = tk("warga_ibu_biru"), W3 = tk("warga_topi"), W4 = tk("warga_pemuda"), W5 = tk("warga_ibu_coklat");
  const PIRING = v3(0.02, AT, 0.24), isiPiring = (i) => PIRING.clone().add(v3(i ? 0.035 : -0.035, 0.006, 0));
  const tangan = (k, s, target, pole, bentuk, w) => { k.ik("tangan" + s, target, pole); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const dekat = (k, s, target, w, bentuk, pole) => { const sx = s === "L" ? 1 : -1, ist = RL(k, sx * 0.2, k.U.pinggul - 0.02, 0.05); tangan(k, s, ist.lerp(target, ss(w)), pole || RL(k, sx * 0.7, k.U.pinggul, -0.25), bentuk); };
  const berdiri = (k, t, x, z, a, e, lihat) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };
  const piringDiMeja = (n) => { piring.visible = true; piring.position.copy(PIRING); [g1, g2].forEach((g, j) => { g.visible = j < n; g.position.copy(isiPiring(j)); g.rotation.set(0, j * 1.3, 0); }); };
  function aduk(t, u, kuat) {
    const w = T.wajan, a = t * 5 * kuat, hand = w.clone().add(v3(Math.cos(a) * 0.07 * kuat + 0.02, 0.3, Math.sin(a) * 0.05 * kuat + 0.06));
    tangan(ijah, "R", hand, RL(ijah, -0.7, ijah.U.pinggul, -0.1)); sutil.visible = true; sutil.position.copy(ijah.posisi("tanganR")); sutil.rotation.set(0.25 + 0.15 * Math.sin(a), 0, 0.2 * Math.cos(a));
  }
  // berbisik: satu tangan ke mulut, mata melirik ke lapak
  function bisik(k, t, x, z, a, ke, j) {
    berdiri(k, t + j, x, z, a, "curiga", ke); const y = k.U.pinggul + k.U.bahuY, w = 0.75 + 0.25 * Math.sin(t * 2 + j);
    tangan(k, "R", RL(k, -0.04, y + 0.28, 0.17).lerp(RL(k, -0.2, k.U.pinggul, 0.05), 1 - w), RL(k, -0.6, y - 0.15, -0.1), "buka"); k.J.kepala.rotation.z += 0.08 * Math.sin(t * 1.3 + j);
  }
  function tunjukLapak(k, t, x, z, a, j) { k.root.visible = true; G.tunjuk(k, t, 1.2 + 0.2 * Math.sin(t + j), { asal: [x, z], arah: a, s: "R" }); k.setEkspresiLangsung("curiga"); k.lihat(v3(0, 1.2, -0.3)); }
  function tepuk(k, t, x, z, a, j, ke) {
    berdiri(k, t + j, x, z, a, "senang", ke); const y = k.U.pinggul + k.U.bahuY, b = 0.07 * Math.abs(Math.sin(t * 9 + j));
    tangan(k, "R", RL(k, -0.03 - b, y - 0.02, 0.3), RL(k, -0.6, y - 0.3, -0.1), "buka"); tangan(k, "L", RL(k, 0.03 + b, y - 0.02, 0.3), RL(k, 0.6, y - 0.3, -0.1), "buka");
  }

  // ---------------- kartu lab (gerak dari Lab Gerak, u = detik di dalam kartu 0..4) ----------------
  function kartu2(t, u) {   // menyisihkan dua gorengan
    berdiri(ijah, t, 0.0, -0.56, 0.15, "senang"); piring.visible = true; piring.position.copy(PIRING).add(v3(0, 0, 0.06 * ss((u - 2.5) / 0.6)));
    const trip = (u0, j) => { const a = ss((u - u0) / 0.4), b = ss((u - u0 - 0.45) / 0.5), ambil = T.tampah.clone().add(v3(-0.05 + j * 0.08, 0.02, 0.04)), taruh = isiPiring(j).add(v3(0, 0, piring.position.z - PIRING.z)); return { a, ambil, taruh, pos: ambil.clone().lerp(taruh, b) }; };
    const A = trip(0.3, 0), B = trip(1.4, 1), ist = RL(ijah, 0.2, ijah.U.pinggul, 0.05);
    const tgt = u < 0.3 ? ist : u < 0.7 ? ist.lerp(A.ambil, A.a) : u < 1.3 ? A.pos : u < 1.4 ? A.taruh.clone().lerp(B.ambil, ss((u - 1.3) / 0.1)) : u < 1.8 ? A.taruh.clone().lerp(B.ambil, B.a) : u < 2.4 ? B.pos : B.taruh.clone().lerp(ist, ss((u - 2.4) / 0.4));
    tangan(ijah, "L", tgt.clone().add(v3(0, 0.05, 0)), RL(ijah, 0.7, ijah.U.pinggul, -0.25), u > 0.6 && u < 2.3 ? "cubit" : "santai");
    g1.visible = true; g1.position.copy(u < 0.7 ? A.ambil : u < 1.3 ? A.pos : A.taruh); g2.visible = true; g2.position.copy(u < 1.8 ? B.ambil : u < 2.4 ? B.pos : B.taruh); ijah.lihat(u < 2.5 ? tgt : CAM());
    if (u > 2.5) dekat(ijah, "R", piring.position.clone().add(v3(-0.07, 0.04, -0.02)), ss((u - 2.5) / 0.3) * (1 - ss((u - 3.3) / 0.3)), "buka");
  }
  function tahun(t, i, u) {   // i = 2,3,4 (tahun 1,2,3)
    berdiri(ijah, t, 0.0, -0.56, 0); ijah.lihat(kepala(darto)); const ambil = ss((u - 0.35) / 0.5), lepas = u > 0.95;
    if (i < 4) {
      berdiri(darto, t, 0.06, 0.78, P); const bungkuk = i === 2 ? G.pegas(u - 1.2, 9, 5) * (1 - ss((u - 2.4) / 0.4)) : 0.35 * G.pegas(u - 1.2, 14, 8) * (1 - ss((u - 1.7) / 0.3));
      darto.J.perut.rotation.x += 0.35 * bungkuk * (i === 2 ? 1 : 0.2); darto.J.kepala.rotation.x += 0.3 * bungkuk; darto.setEkspresiLangsung(i === 2 ? "senang" : "datar"); darto.st.mulutTambah = i === 2 && u > 1.2 && u < 2.2 ? 0.2 * Math.abs(Math.sin(u * 10)) : 0;
      const tg = isiPiring(0).add(v3(0.035, 0.03, 0)), dada = RL(darto, -0.12, darto.U.pinggul + 0.22, 0.25); tangan(darto, "R", tg.clone().lerp(dada, ss((u - 0.95) / 0.4)).lerp(RL(darto, -0.2, darto.U.pinggul, 0.05), ss((u - 3) / 0.5)), RL(darto, -0.7, darto.U.pinggul, -0.2), "cubit", ambil);
      darto.lihat(i === 2 ? kepala(ijah) : u < 1.0 ? PIRING : u < 1.8 ? kepala(ijah) : null); ijah.setEkspresiLangsung(i === 2 ? "senang" : u > 1.6 ? "kalem" : "senang");
    } else {
      darto.root.visible = true; Gerak.jalan(darto, u, { asal: [1.55, 0.8], arah: -P / 2, gaya: "santai" }); const dx = darto.posisi("pinggul").x, w = Math.exp(-(((dx - 0.12) / 0.32) ** 2));
      tangan(darto, "L", RL(darto, 0.08, darto.U.pinggul + 0.42, 0.3), RL(darto, 0.6, darto.U.pinggul, -0.1), "genggam"); hp.visible = true; hp.position.copy(darto.posisi("tanganL")).add(v3(0, 0.05, 0)); hp.quaternion.copy(darto.root.quaternion); hp.rotateY(P); hp.rotateX(-0.4);
      darto.lihat(hp.position); darto.setEkspresiLangsung("datar"); if (w > 0.03) { const tg = isiPiring(0).add(v3(0.035, 0.03, 0)); tangan(darto, "R", RL(darto, 0.03, darto.U.pinggul, 0.1).lerp(tg, w), RL(darto, -0.1, darto.U.pinggul, 0.6), "cubit"); }
      ijah.setEkspresiLangsung(u < 1.8 ? "senang" : u < 2.6 ? "kalem" : "sedih"); if (u > 1.9) dekat(ijah, "R", RL(ijah, -0.15, ijah.U.pinggul + 0.4, 0.35), ss((u - 1.9) / 0.3) * (1 - ss((u - 2.8) / 0.4)), "buka"); ijah.lihat(u < 2.8 ? kepala(darto) : PIRING);
    }
    piring.visible = true; piring.position.copy(PIRING); const dt = darto.posisi("tanganR");
    [g1, g2].forEach((g, j) => { g.visible = true; const ikut = i < 4 ? lepas : darto.posisi("pinggul").x < 0.12; g.position.copy(ikut ? dt.clone().add(v3(0, -0.03, j * 0.04)) : isiPiring(j)); });
  }
  function teh(t, u) {   // kartu 6: minum teh tawar, lalu tangan ke perut
    berdiri(ijah, t, 0.0, -0.56, 0.1); piringDiMeja(0); const mn = ss((u - 0.3) / 0.4) * (1 - ss((u - 1.6) / 0.4)), mulut = RL(ijah, -0.02, 0, 0).setY(0).add(v3(0, ijah.posisi("kepala").y - 0.1, 0)).add(RL(ijah, 0, 0, 0.4).sub(RL(ijah, 0, 0, 0)).setY(0)), meja = v3(-0.12, AT + 0.02, -0.15);
    tangan(ijah, "R", meja.clone().add(v3(0, 0.12, 0)).lerp(mulut, mn), RL(ijah, -0.7, ijah.U.pinggul, -0.2), "genggam"); gelas.visible = true; gelas.position.copy(ijah.posisi("tanganR")).add(v3(0, -0.06, 0.02)); gelas.rotation.set(-1.05 * mn, 0, 0);
    dekat(ijah, "L", RL(ijah, 0.04, ijah.U.pinggul + 0.0, 0.24), ss((u - 1.9) / 0.4), "buka", RL(ijah, 0.75, ijah.U.pinggul - 0.15, 0.05)); ijah.setEkspresiLangsung(u > 2 ? "sedih" : "kalem"); ijah.lihat(u > 2.2 ? v3(0, 0, 0.6) : null); if (u > 2.2) ijah.J.kepala.rotation.x += 0.18 * ss((u - 2.2) / 0.5);
  }
  function bentak(t, u) {   // kartu 7: "Pelit amat sekarang!"
    darto.root.visible = true; G.tunjuk(darto, t, u - 0.4, { asal: [0.06, 0.8], arah: P, s: "L" }); darto.setEkspresiLangsung("marah"); darto.st.mulutTambah = u > 0.6 && u < 2.4 ? 0.3 * Math.abs(Math.sin(u * 11)) : 0; darto.lihat(kepala(ijah)); piringDiMeja(0);
    const mund = G.pegas(u - 0.7, 12, 6) * 0.1; berdiri(ijah, t, 0.0, -0.56 - mund, 0); ijah.setEkspresiLangsung(u > 0.7 ? "kaget" : "kalem"); ijah.lihat(kepala(darto));
    if (u > 0.7) { dekat(ijah, "L", RL(ijah, 0.1, ijah.U.pinggul + 0.22, 0.42), ss((u - 0.75) / 0.25), "buka", RL(ijah, 0.7, ijah.U.pinggul - 0.1, 0.1)); dekat(ijah, "R", RL(ijah, -0.1, ijah.U.pinggul + 0.2, 0.42), ss((u - 0.8) / 0.25), "buka", RL(ijah, -0.7, ijah.U.pinggul - 0.1, 0.1)); }
  }
  function nasiKotak(t, u) {   // kartu 8 digeser ke pos ronda
    rt.root.visible = true; G.sodor(rt, t, u - 0.3, { asal: [RX - 0.3, 0.2], arah: 0.9, benda: kotak }); rt.setEkspresiLangsung("senang"); rt.lihat(u > 1.2 ? kepala(W1) : kepala(W2));
    berdiri(W2, t, RX + 0.6, 0.6, -2.3, "senang", kepala(rt));
    berdiri(W1, t, RX + 0.9, 1.5, -2.6, "senang"); const y = W1.U.pinggul + W1.U.bahuY; tangan(W1, "R", RL(W1, -0.06, y + 0.12, 0.35), RL(W1, -0.6, y - 0.2, 0)); tangan(W1, "L", RL(W1, 0.06, y + 0.12, 0.35), RL(W1, 0.6, y - 0.2, 0));
    hp.visible = true; hp.position.copy(W1.posisi("tanganR").add(W1.posisi("tanganL")).multiplyScalar(0.5)).add(v3(0, 0.06, 0)); hp.quaternion.copy(W1.root.quaternion); hp.rotateX(-1.4); hp.rotateZ(P / 2);
  }
  function limbung(t, u) {   // kartu 9
    ijah.root.visible = true; Gerak.duduk(ijah, u, { kursi: [T.bangku.x, T.bangku.z], arah: 0, dudukY: T.bangku.y, tDuduk: 2.0 }); const goyang = ss((u - 0.8) / 0.6);
    ijah.J.perut.rotation.z += 0.12 * Math.sin(u * 3.5) * goyang * (u < 2.2 ? 1 : 0.3); ijah.J.kepala.rotation.z -= 0.15 * Math.sin(u * 3.5 + 0.6) * goyang; if (u > 2.8) { ijah.J.kepala.rotation.x += 0.35 * ss((u - 2.8) / 0.6); ijah.J.perut.rotation.x += 0.2 * ss((u - 2.8) / 0.6); }
    if (u < 1.3) aduk(t, u, 1 - ss((u - 0.6) / 0.6)); else { sutil.visible = true; sutil.position.set(T.wajan.x + 0.05, AT + 0.02, T.wajan.z + 0.22); sutil.rotation.set(P / 2, 0, 0.3); }
    if (u > 1.1 && u < 2.6) dekat(ijah, "L", v3(-0.02, AT + 0.04, -0.28), ss((u - 1.1) / 0.3) * (1 - ss((u - 2.3) / 0.3)), "buka");
    ijah.setEkspresiLangsung(u > 0.9 ? "sakit" : "kalem"); ijah.st.kedipManual = u > 1 && u < 2.6 ? 0.5 + 0.5 * Math.sin(u * 6) : null; piringDiMeja(0);
  }
  function makan(t, u) {   // kartu 10: memandangi dua gorengan, akhirnya makan
    ijah.root.visible = true; Gerak.duduk(ijah, t, { kursi: [T.bangku.x, T.bangku.z], arah: 0, dudukY: T.bangku.y, tDuduk: -5 }); piring.visible = true; piring.position.set(-0.08, AT, -0.22);
    const angkat = ss((u - 2.0) / 0.6), mulut = ijah.posisi("kepala").add(v3(0.03, -0.1, 0.4)), ambil = piring.position.clone().add(v3(-0.035, 0.03, 0));
    if (u > 1.3) tangan(ijah, "R", ambil.clone().lerp(mulut, angkat), RL(ijah, -0.7, ijah.U.pinggul, -0.2), "cubit", ss((u - 1.3) / 0.5));
    g1.visible = true; g1.position.copy(u > 1.8 ? ijah.posisi("tanganR").add(v3(0, -0.02, 0.02)) : piring.position.clone().add(v3(-0.035, 0.006, 0))); g2.visible = true; g2.position.copy(piring.position).add(v3(0.035, 0.006, 0));
    ijah.lihat(u < 2.6 ? piring.position : null); ijah.setEkspresiLangsung(u < 2.8 ? "sedih" : EK.KUNYAH); if (u > 2.8) ijah.st.mulutTambah = 0.08 * Math.abs(Math.sin(u * 8));
  }

  // ---------------- kamera ----------------
  const TOP = (x, z, y0, y1) => cam([x, y0, z + 0.03], [x, y1, z + 0.025], [x, AT, z], [x, AT, z], 30, 32, 0.12);
  const TX = (T.tampah.x + PIRING.x) / 2;

  // ---------------- daftar shot ----------------
  const SHOT = [
    { t: 0, n: "1 HOOK warga berbisik -> lapak", w: "pagi", m: "redup", lebar: true, teks: [[0, 2.85, "3 TAHUN MEMBERI,<br>DICAP PELIT?!"]], a(s, t) {
        bisik(W2, t, -1.9, 1.2, 0.9, v3(0, 1.2, -0.4), 0); tunjukLapak(W1, t, -1.55, 1.65, 2.3, 1); berdiri(ijah, t, -0.38, -0.56, 0, "sedih", s > 2.0 ? CAM() : T.wajan); aduk(t, s, 0.6); ijah.J.kepala.rotation.x += 0.15 * (1 - ss((s - 1.9) / 0.4)); },
      c: ikut((s, u) => { const k = ss(cl(s / 2.45, 0, 1)), h = kepala(ijah), P2 = h.clone().add(v3(0.22, -0.04, 0.9)), A = v3(-7, 9, 11), B = v3(-2.6, 1.8, 3.6), q = (a, b, c) => a.clone().multiplyScalar((1 - k) ** 2).add(b.clone().multiplyScalar(2 * k * (1 - k))).add(c.clone().multiplyScalar(k * k));
        return { p: q(A, B, P2), l: v3(0, 0.6, -0.8).lerp(h.clone().add(v3(0, -0.04, 0)), ss(cl((s - 0.6) / 1.8, 0, 1))), mm: lerp(20, 33, k), gg: 0.2 }; }) },
    { t: 2.85, n: "2 Mak Ijah menggoreng (uap)", w: "pagi", m: "hangat", a(s, t) { berdiri(ijah, t, -0.38, -0.56, 0, "senang", T.wajan); aduk(t, s, 1); dekat(ijah, "L", RL(ijah, 0.17, ijah.U.pinggul + 0.05, -0.02), 1, "santai"); },
      c: cam([0.95, 1.35, 1.6], [0.72, 1.3, 1.22], [-0.25, 1.05, -0.3], [-0.28, 1.08, -0.35], 30, 32) },
    { t: 6.25, n: "3 insert: dua gorengan ke piring kecil", w: "pagi", m: "hangat", a(s, t) { kartu2(t, 0.15 + s * 0.95); },
      c: cam([0.42, AT + 0.24, 0.85], [0.36, AT + 0.22, 0.7], [0.0, AT + 0.04, 0.12], [0.0, AT + 0.04, 0.14], 32, 34, 0.15) },
    { t: 8.95, n: "4 top-down: piring terpisah dari tampah", w: "pagi", m: "hangat", a(s, t) { kartu2(t, 2.35 + s * 0.65); }, c: TOP(TX, 0.1, 1.95, 1.7) },
    { t: 10.9, n: "5 TAHUN 1 terima kasih", w: "pagi", m: "hangat", bicara: () => darto, a(s, t) { tahun(t, 2, 0.15 + s * 1.25); },
      c: cam([1.75, 1.4, -0.55], [1.55, 1.38, -0.5], [0.0, 1.15, 0.35], [0.0, 1.15, 0.35], 28, 30) },
    { t: 13.5, n: "6 TAHUN 2 cuma mengangguk", w: "pagi", m: "redup", a(s, t) { tahun(t, 3, 0.3 + s * 1.3); },
      c: ikut((s, u) => { const h = kepala(darto); return { p: v3(-0.65, 1.8 - 0.03 * ss(u), -1.5 + 0.12 * ss(u)), l: h.clone().add(v3(0, -0.15, 0)), mm: 32, gg: 0.2 }; }) },
    { t: 15.75, n: "7 TAHUN 3 ambil sambil main HP", w: "pagi", m: "dingin", a(s, t) { tahun(t, 4, 0.2 + s * 1.05); },
      c: ikut((s, u) => { const d = darto.posisi("pinggul"), k = ss((s - 1.6) / 1.2); return { p: v3(-1.0, 1.1, 1.0), l: v3(0.1, AT + 0.15, 0.4).lerp(v3(d.x, 1.15, d.z), k), mm: lerp(30, 26, k), gg: 0.2 }; }) },
    { t: 19.05, n: "8 tak pernah sarapan (tangan di perut)", w: "pagi", m: "redup", a(s, t) { teh(t, 1.75 + s * 0.8); },
      c: cam([0.72, 1.35, 1.3], [0.6, 1.32, 1.02], [0.0, 1.12, -0.42], [0.0, 1.15, -0.45], 32, 34) },
    { t: 22.1, n: "9 CU teh tawar", w: "pagi", m: "redup", a(s, t) { teh(t, 0.15 + s * 0.9); },
      c: ikut((s, u) => { const g = gelas.position, h = kepala(ijah); return { p: v3(h.x + 0.5, h.y - 0.1, h.z + 1.0), l: g.clone().lerp(h, 0.5), mm: 32, gg: 0.15 }; }) },
    { t: 23.3, n: "10 piring kosong, Darto datang", w: "pagi", m: "dingin", a(s, t) {
        piringDiMeja(0); berdiri(ijah, t, 0.0, -0.56, 0, s > 1.8 ? "kaget" : "sedih", s > 1.4 ? kepala(darto) : PIRING);
        darto.root.visible = true; Gerak.jalanBerhenti(darto, s, { tBerhenti: 2.3, gaya: "santai", asal: [2.7, 0.8], arah: -P / 2 }); darto.setEkspresiLangsung(s > 2.2 ? "curiga" : "datar"); darto.lihat(s > 1.9 ? PIRING : null); },
      c: cam([-0.78, AT + 0.12, 0.3], [-0.74, AT + 0.14, 0.3], [2.5, AT + 0.2, 0.75], [2.5, AT + 0.4, 0.75], 26, 28, 0.15) },
    { t: 26.15, n: "11 CU Darto: PELIT AMAT!", w: "pagi", m: "tegang", bicara: () => darto, punch: 0.22, isi: 2.2, a(s, t) { bentak(t, 0.55 + s); },
      c: keKepala(darto, [0.4, -0.04, -1.3], [0.32, -0.03, -1.1], 32, [0, -0.08, 0], 0.3) },
    { t: 28.0, n: "12 di depan pembeli lain (wide, Mak Ijah kecil)", w: "pagi", m: "dingin", a(s, t) { bentak(t, 2.4 + s * 0.6); ijah.setEkspresiLangsung("sedih"); ijah.lihat(PIRING); ijah.J.kepala.rotation.x += 0.2 * ss(s / 0.8);
        berdiri(W4, t, 0.95, 1.55, P + 0.5, s > 0.25 ? "kaget" : "kalem", kepala(darto)); berdiri(W5, t, 1.45, 1.2, P + 0.7, s > 0.4 ? "kaget" : "kalem", kepala(darto)); },
      c: cam([2.55, 2.1, 3.3], [2.4, 2.0, 3.05], [0.1, 0.95, -0.15], [0.1, 0.95, -0.2], 26, 27) },
    { t: 31.5, n: "13 sore: sekampung ikut berbisik", w: "senja", m: "murung", a(s, t) { const L = v3(0, 1.2, -0.3);
        bisik(W1, t, -6.6, -0.35, 0.9, L, 0); bisik(W2, t, -6.0, -0.2, -1.6, L, 1); bisik(W3, t, -4.3, -0.3, 0.8, L, 2); bisik(W5, t, -3.75, -0.15, -1.7, L, 3); tunjukLapak(W4, t, -2.4, 0.2, 1.4, 4);
        berdiri(ijah, t, 0.0, -0.56, -0.4, "sedih", v3(-3, 1.1, 0)); },
      c: cam([-8.2, 1.35, 2.7], [-4.4, 1.35, 2.75], [-6.0, 1.15, -0.2], [-2.2, 1.1, -0.2], 28, 28, 0.25) },
    { t: 35.8, n: "14 Pak RT bagi nasi kotak (low ironi)", w: "pagi", m: "terang", subjek: () => rt, a(s, t) { nasiKotak(t, 0.2 + s * 0.9); },
      c: cam([RX + 0.25, 0.72, 1.95], [RX + 0.15, 0.75, 1.7], [RX - 0.35, 1.5, 0.2], [RX - 0.35, 1.52, 0.2], 27, 29) },
    { t: 38.85, n: "15 POV HP: difoto", w: "pagi", m: "terang", subjek: () => rt, hpf: true, a(s, t) { nasiKotak(t, 2.6 + s * 0.3); rt.lihat(CAM()); W1.root.visible = false; hp.visible = false; },
      c: ikut((s, u) => { const h = kepala(rt); return { p: v3(RX + 0.75, 1.42, 1.55), l: h.clone().add(v3(0.1, -0.3, 0)), mm: lerp(30, 34, ss(u)), gg: 0.35 }; }) },
    { t: 40.85, n: "16 semua memuji (lapak kecil di latar)", w: "pagi", m: "terang", subjek: () => rt, a(s, t) { nasiKotak(t, 3.2); rt.lihat(CAM()); tepuk(W2, t, RX + 0.4, -0.5, -0.6, 0, kepala(rt)); tepuk(W3, t, RX + 0.9, 1.45, -2.4, 1, kepala(rt)); tepuk(W5, t, RX - 1.0, 1.2, 2.3, 2, kepala(rt)); berdiri(ijah, t, 0.0, -0.56, 0.5, "sedih", kepala(rt)); },
      c: cam([RX + 3.8, 1.5, 1.9], [RX + 3.5, 1.48, 1.8], [RX - 0.3, 1.1, 0.3], [RX - 0.3, 1.1, 0.3], 24, 25) },
    { t: 42.85, n: "17a RT tersenyum (kanan bingkai)", w: "pagi", m: "terang", subjek: () => rt, a(s, t) { nasiKotak(t, 3.4); rt.lihat(CAM()); W1.root.visible = W2.root.visible = hp.visible = false; },
      c: keKepala(rt, [1.0, -0.12, 0.8], [0.85, -0.1, 0.7], 31, [0, -0.12, 0]) },
    { t: 44.8, n: "17b Mak Ijah sendirian (kiri bingkai)", w: "pagi", m: "dingin", a(s, t) { piringDiMeja(0); berdiri(ijah, t, 0.0, -0.56, 0, "sedih", PIRING); ijah.J.kepala.rotation.x += 0.15; dekat(ijah, "R", PIRING.clone().add(v3(0, 0.03, -0.05)), 0.9, "buka"); },
      c: keKepala(ijah, [0.45, -0.1, 1.2], [0.4, -0.09, 1.05], 31, [0.24, -0.15, 0]) },
    { t: 45.95, n: "— hening (hitam)", w: "pagi", m: "dingin", hitam: true, a(s, t) { berdiri(ijah, t, 0.0, -0.56, 0); }, c: cam([0, 1.3, 2], [0, 1.3, 2], [0, 1, 0], [0, 1, 0], 30) },
    { t: 46.3, n: "18 Mak Ijah limbung (high-angle)", w: "mendung", m: "pucat", a(s, t) { limbung(t, 0.3 + s * 0.95); UAP.update(t, T.wajan, 1); },
      c: cam([0.95, 1.95, 0.95], [0.85, 1.85, 0.8], [-0.3, 0.7, -0.75], [-0.3, 0.68, -0.78], 26, 28, 0.25) },
    { t: 50.15, n: "19 kilas: dua gorengan bukan sisa", w: "pagi", m: "kilas", a(s, t) { piringDiMeja(2); }, c: TOP(TX, 0.1, 1.9, 1.62) },
    { t: 52.4, n: "20 CU wajah berkaca: sarapannya sendiri", w: "mendung", m: "sedih", a(s, t) { limbung(t, 4); ijah.st.kedipManual = null; ijah.setEkspresiLangsung("sedih"); const ang = ss((s - 0.3) / 0.9); ijah.J.kepala.rotation.x -= 0.42 * ang; ijah.J.perut.rotation.x -= 0.2 * ang; ijah.lihat(s > 0.8 ? CAM() : PIRING); if (s > 1.6) AM.update(t, [[ijah, 0.2 * ss((s - 1.6) / 0.6)]]); },
      c: ikut((s, u) => { const h = kepala(ijah); return { p: h.clone().add(v3(0.4, -0.02, 1.45).lerp(v3(0.3, -0.02, 1.12), ss(u))), l: h.clone().add(v3(0, -0.08, 0)), mm: 32, gg: 0.12 }; }) },
    { t: 55.95, n: "21a adaptasi hedonis: Darto ambil sekali (dari atas)", w: "pagi", m: "netral", label: [0.4, 99], a(s, t) { tahun(t, 4, 0.65 + s * 0.55); ijah.setEkspresiLangsung("kalem"); },
      c: cam([0.5, 1.95, -0.45], [0.46, 1.85, -0.36], [0.1, AT + 0.1, 0.55], [0.1, AT + 0.15, 0.6], 26, 28, 0.1) },
    { t: 59.0, n: "21b pergi sambil makan, main HP; Mak Ijah kecil di belakang", w: "pagi", m: "netral", label: [-1, 2.75], a(s, t) {
        tahun(t, 4, 2.0 + s * 0.9); const h = darto.posisi("kepala"), ke = RL(darto, 0, 0, 0.32).sub(RL(darto, 0, 0, 0)), mk = ss((s - 0.4) / 0.5);
        tangan(darto, "R", RL(darto, -0.18, darto.U.pinggul, 0.12).lerp(h.clone().add(ke).add(v3(0, -0.12, 0)), mk), RL(darto, -0.7, darto.U.pinggul, -0.2), "cubit");
        const tg = darto.posisi("tanganR"); g1.position.copy(tg).add(v3(0, -0.02, 0)); g2.position.copy(tg).add(v3(0, -0.06, 0.03)); darto.setEkspresiLangsung(mk > 0.8 ? EK.KUNYAH : "datar"); if (mk > 0.8) darto.st.mulutTambah = 0.1 * Math.abs(Math.sin(s * 9)); },
      c: ikut((s, u) => { const d = darto.posisi("pinggul"); return { p: v3(d.x - 1.45, 1.25, d.z + 0.55), l: v3(d.x + 0.2, 1.2, d.z - 0.2), mm: 28, gg: 0.25 }; }) },
    { t: 61.95, n: "22 dermawan: RT difoto (beku)", w: "pagi", m: "hambar", foto: true, a(s, t) { nasiKotak(39.6, 2.9); rt.lihat(v3(RX + 0.75, 1.42, 1.55)); W1.root.visible = hp.visible = false; },
      c: (s, u) => { const h = kepala(rt); return { p: v3(RX + 0.75, 1.42, 1.55), l: h.clone().add(v3(0.1, -0.3, 0)), mm: 34, gg: 0 }; } },
    { t: 64.5, n: "23 besok pagi: akhirnya memakan sarapannya", w: "pagi", m: "lega", a(s, t) { makan(t, 0.3 + s * 0.85); UAP.update(t, T.wajan, 0.6); },
      c: ikut((s, u) => { const k = ss((s - 3.4) / 1.6); return { p: v3(0.6, 1.5, 0.5).lerp(v3(1.7, 1.55, 2.5), k), l: v3(-0.3, 0.92, -0.85).lerp(v3(-0.1, 0.95, -0.4), k), mm: lerp(28, 25, k), gg: 0.15 }; }) }
  ];
  const DUR = 69.6;
  const KUNING = new Set(["PELIT", "DERMAWAN", "TIGA", "TAHUN", "GRATIS", "SARAPAN", "TEH", "TAWAR", "PINGSAN", "SEKALI", "DIFOTO", "SARAPANNYA", "ADAPTASI", "HEDONIS", "HAK", "BERUBAH"]);
  const GRADE = { redup: { sat: 0.95, kon: 1.06, suhu: 0, exp: 0.95, vig: 0.3 }, hangat: { sat: 1.1, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.22 }, dingin: { sat: 0.82, kon: 1.08, suhu: -0.06, exp: 0.92, vig: 0.36 },
    tegang: { sat: 0.9, kon: 1.12, suhu: -0.03, exp: 0.95, vig: 0.38 }, murung: { sat: 0.9, kon: 1.05, suhu: 0.02, exp: 0.92, vig: 0.38 }, terang: { sat: 1.2, kon: 1.06, suhu: 0.04, exp: 1.08, vig: 0.18 },
    pucat: { sat: 0.7, kon: 1.04, suhu: -0.05, exp: 0.9, vig: 0.42 }, kilas: { sat: 0.85, kon: 1.0, suhu: 0.22, exp: 1.05, vig: 0.45 }, sedih: { sat: 0.72, kon: 1.06, suhu: -0.05, exp: 0.9, vig: 0.42 },
    netral: { sat: 0.8, kon: 1.05, suhu: -0.02, exp: 0.95, vig: 0.4 }, hambar: { sat: 0.6, kon: 1.0, suhu: 0.02, exp: 1.04, vig: 0.3 }, lega: { sat: 1.1, kon: 1.03, suhu: 0.14, exp: 1.03, vig: 0.24 } };
  const H_ = "#1f9a4a", M_ = "#d8281e", K_ = "#ffd21a", P_ = "#ffffff";
  const PIL = [[3.0, 6.2, "MAK IJAH · PENJUAL GORENGAN", P_], [6.3, 10.85, "2 GORENGAN · GRATIS", H_], [10.9, 13.45, "TAHUN 1 · TERIMA KASIH", H_], [13.5, 15.7, "TAHUN 2 · CUMA MENGANGGUK", K_],
    [15.75, 19.0, "TAHUN 3 · AMBIL, PERGI", M_], [19.1, 23.25, "TAK PERNAH SARAPAN", K_], [23.3, 26.1, "PIRING KOSONG", M_], [26.2, 31.45, "DICAP PELIT", M_], [31.5, 35.75, "SEKAMPUNG IKUT PERCAYA", M_],
    [35.8, 40.85, "PAK RT · MEMBERI SEKALI", H_], [40.9, 42.8, "DIPUJI DERMAWAN", H_], [42.85, 44.75, "SEKALI = DERMAWAN", H_], [44.8, 45.9, "3 TAHUN = PELIT", M_], [46.3, 50.1, "HAMPIR PINGSAN", M_],
    [50.2, 54.7, "BUKAN SISA DAGANGAN", K_], [54.75, 55.9, "SARAPANNYA · 3 TAHUN", K_], [62.0, 64.45, "MEMBERI SEKALI = DERMAWAN", H_], [64.5, 69.4, "TIAP HARI, BERHENTI SEKALI = PELIT", M_]];
  K.mulai({ nama: "GorenganGratis", DUR, SHOT, BENDA, KUNING, GRADE, PIL, KATA: window.KATA_GORENGAN, label: "ADAPTASI HEDONIS<small>kebaikan rutin lama-lama terasa seperti hak</small>", env: ["pagi", "senja", "mendung"],
    EFEK: [{ t: 26.25, d: 0.8, jenis: "garis", warna: EfekKomik.WARNA.merah }, { t: 39.84, d: 0.7, jenis: "ledak", teks: "CKREK!", geser: [0.12, -0.2], besar: 0.18, di: () => kepala(rt) }], flash: [[39.84, 0.36]],
    reset(t) { AM.sembunyi(); G.kacamata(darto, -1.7); UAP.update(t, T.wajan, 0.8); }, setelahAksi(t) { gB.update && gB.update(t); } });
})();
