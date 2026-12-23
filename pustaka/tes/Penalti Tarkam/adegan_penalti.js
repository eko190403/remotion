/* PENALTI TARKAM — adegan 9:16 (naskah v13: duel Lio vs Bang Ronal, VO narator vo/vo_penalti_tarkam_v13_final.mp3, 109,5 dtk). Waktu tiap adegan = DAFTAR_ADEGAN_V13.md (vo/waktu_adegan_v13.json).
   Set: set-tarkam.js · properti: properti-penalti.js + ../Kiper Diam/properti-bola.js · gerak: gerak-penalti.js (GP) + ../Kiper Diam/gerak-bola.js (GB) — Lab Gerak disetujui 22 Des.
   Cek (dari folder tes): node cek-kamera.js "Penalti Tarkam/Penalti_Tarkam.html" PenaltiTarkam 6 · lembar: node "Penalti Tarkam/lembar-adegan.js" <keluar.jpg> <awal> <akhir> [n] */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.5, ao: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, S = SetTarkam.buat(K), GB = GerakBola, GP = GerakPenalti, PP = PropPenalti, GL = GerakLucu;
  const KATA = window.KATA_PENALTI, DUR = +(KATA[KATA.length - 1][2] + 0.4).toFixed(3);
  const T = [0.0,  1.94,  3.66,  6.2,  7.26,  9.62,  10.34,  12.36,  15.36,  17.42,  18.6,  20.18,  21.58,  22.96,  24.22,  26.88,  29.82,  30.84,  33.1,  34.52,  36.56,  38.3,  41.14,  42.3,  44.76,  45.96,  47.14,  49.72,  51.56,  53.58,  54.7,  56.58,  57.72,  58.64,  61.44,  63.4,  65.1,  66.68,  69.48,  70.52,  73.36,  75.66,  77.04,  79.48,  82.4,  83.4,  84.48,  86.88,  88.08,  90.24,  91.62,  93.58,  95.28,  96.2,  98.46,  101.28,  103.74,  105.36,  107.06];

  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n || a); N[a].D.label = l || a; return N[a]; };
  tk("lio", "lio", "Lio"); tk("ronal", "bang_ronal", "Bang Ronal"); tk("kurtowo", "kurtowo", "Kurtowo"); tk("kolina", "mbah_kolina", "Mbah Kolina"); tk("jabrik", "teman_jabrik", "Teman jabrik");
  tk("kiperK", "kiper_kampung", "Kiper kampung"); tk("kiperL", "kiper_lain", "Kiper lain"); tk("penendang", "penendang_lain", "Penendang"); tk("panitia", "panitia", "Panitia");
  ["ima_a", "ima_b", "ima_c", "anp_a", "anp_b", "anp_c"].forEach((n) => tk(n, n, /ima/.test(n) ? "Pemain Inter Mie Ayam" : "Pemain Al Nasi Padang"));
  PP.nomorPunggung(N.lio, 10); PP.nomorPunggung(N.ronal, 7, "#1f3f8f"); PP.nomorPunggung(N.jabrik, 8);
  // penonton di belakang gawang (di balik tali z = -2,7), 3 orang merekam pakai HP
  const PEN = [["warga_peci", -5.2, -3.35], ["warga_ibu_biru", -4.2, -3.2], ["warga_pemuda", -3.2, -3.4], ["warga_sarung", -2.2, -3.25], ["anak_hijau", -1.3, -3.05], ["anak_oranye", 0.5, -3.05], ["warga_caping", 1.6, -3.3], ["warga_ibu_ungu", 2.6, -3.2], ["warga_topi", 3.6, -3.4], ["warga_kakek", 4.6, -3.25]]
    .map(([n, x, z], i) => { const k = K.tk(n); k.D.label = "Penonton"; return { k, n, x, z, f: i * 1.3, i, hp: null }; });
  [2, 5, 8].forEach((i) => { PEN[i].hp = PP.hp("rec"); scene.add(PEN[i].hp); });

  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; };
  const hpR = bd("hpRonal", PP.hp("rec")), peluit = bd("peluit", PropBola.peluit());
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }, ex || {}));
  const kipas = bd("kipas", (() => { const g = new T3.Group(), m = new T3.Mesh(new T3.CircleGeometry(0.11, 18, 0, P), mat("#c8302a", 0.7, { side: T3.DoubleSide })); m.rotation.z = -P / 2; m.position.y = 0.06; g.add(m); const b = new T3.Mesh(new T3.CylinderGeometry(0.006, 0.006, 0.08, 6), mat("#7a4e28")); g.add(b); return g; })());
  // panah putus-putus mata -> kiper (adegan 12)
  const warnaT = (h) => new T3.Color(h).convertSRGBToLinear().multiplyScalar(2.2), polos = (g) => g.traverse((x) => (x.userData.tanpaTinta = true));
  const panahMata = bd("panahMata", (() => { const g = new T3.Group(), m = new T3.MeshBasicMaterial({ color: warnaT("#ffd21a"), toneMapped: false }); for (let i = 0; i < 16; i++) g.add(new T3.Mesh(new T3.BoxGeometry(0.1, 0.1, 0.22), m)); const u = new T3.Mesh(new T3.ConeGeometry(0.17, 0.36, 10), m); u.name = "ujung"; g.add(u); polos(g); return g; })());
  const aturPanah = (a, b, w) => { panahMata.visible = true; const d = b.clone().sub(a), L = d.length(), n = 16, q = new T3.Quaternion().setFromUnitVectors(v3(0, 0, 1), d.clone().normalize()); panahMata.children.forEach((c, i) => { if (c.name === "ujung") { c.position.copy(a).addScaledVector(d, Math.min(w, 0.97)); c.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); c.visible = w > 0.1; return; } const f = (i + 0.5) / n * 0.92; c.visible = f < w; c.position.copy(a).addScaledVector(d, f); c.quaternion.copy(q); c.scale.z = L / n / 0.22 * 0.55; }); };

  // ---------- bantuan ----------
  const kp = (k) => k.posisi("kepala"), had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const ada = (k, e) => { k.root.visible = true; if (e) k.setEkspresiLangsung(e); return k; };
  const diri = (k, x, z, arah, t, e, lihat) => { k.root.scale.x = Math.abs(k.root.scale.x); Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); ada(k, e); if (lihat) k.lihat(lihat); return k; };
  // jaga tangan tidak menembus kepala sendiri (pose terbang kiper): tangan didorong keluar bola kepala, siku dipakai sebagai kutub IK
  const jagaKepala = (k) => { k.root.updateMatrixWorld(true); const sk = k.D.skala || 1, c = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld), r = k.U.kepalaR * sk;
    for (const sd of ["L", "R"]) { const si = k.J["siku" + sd], tg = k.J["tangan" + sd]; if (!si || !tg) continue; const a0 = new T3.Vector3().setFromMatrixPosition(si.matrixWorld), a1 = new T3.Vector3().setFromMatrixPosition(tg.matrixWorld), dir = a1.clone().sub(a0).normalize();
      const titik = [a0.clone().lerp(a1, 0.55), a1, a1.clone().addScaledVector(dir, 0.045 * sk), a1.clone().addScaledVector(dir, 0.085 * sk)], d = Math.min(...titik.map((q) => q.distanceTo(c)));
      if (d < r * 1.05) { const keluar = a1.clone().sub(c); keluar.y = Math.max(keluar.y, 0); if (keluar.lengthSq() < 1e-6) keluar.set(sd === "L" ? 1 : -1, 0.3, 0); keluar.normalize(); const tgt = c.clone().addScaledVector(keluar, r * 1.25 + 0.1 * sk), pole = a0.clone().addScaledVector(keluar, 0.4); k.ik("tangan" + sd, tgt, pole); k.root.updateMatrixWorld(true); } } };
  const TAWA = { alis: -0.2, alisT: 0.02, miring: 0, kelopak: 0.3, pupil: 1, lebar: 1.2, senyum: 1, buka: 1.2, gigi: 1, pipi: 0.8 }, SENYUM = { alis: 0.02, alisT: 0, miring: 0.15, kelopak: 0.2, pupil: 1, lebar: 0.85, senyum: 0.55, buka: 0, gigi: 0, pipi: 0.35 };
  const EJEK = { alis: 0.1, alisT: 0.01, miring: 0.5, kelopak: 0.3, pupil: 0.9, lebar: 1.0, senyum: 0.8, buka: 0.55, gigi: 1, pipi: 0.5 };
  const TP = S.T.titikPutih, B0 = v3(0, 0.125, TP.z), b = S.bola, KIRI = v3(-1.55, 0.55, 0), AR = P - 0.15, BKANAN = v3(1.45, 0.9, 0.48);
  const gol = (s, tR, ke, dur) => { const n = v3(ke.x * 1.03, ke.y, -0.98 + ke.y * 0.1), lt = v3(n.x, 0.125, -0.75), t1 = tR + dur, t2 = t1 + dur * 0.15; GB.lintas(b, s, [{ t0: tR, t1, a: B0, b: ke, h: 0.15 }, { t0: t1, t1: t2, a: ke, b: n }, { t0: t2, t1: t2 + 0.42, a: n, b: lt }, { t0: t2 + 0.42, t1: t2 + 0.85, a: lt, b: v3(n.x, 0.125, -0.45), h: 0.1 }]); const u = s - t1; S.gawang.userData.jaring(n.x, n.y, u > 0 ? 0.42 * ss(u / 0.09) * Math.exp(-Math.max(0, u - 0.09) * 3.2) * (1 + 0.25 * Math.sin(u * 22)) : 0); };
  // penalti Lio (Demo 1): jalan nenek -> kaki kiri ke KIRI; kiper loncat ke KANAN 0,4 dtk sebelum bola disentuh. sp = detik penalti.
  const OPEN = (kiper) => ({ bola: B0, arah: AR, jarak: 3.6, ke: KIRI, lihat: kp(kiper) });
  const TS = GP.lioPenalti(N.lio, 0, 0, OPEN(N.kiperK));
  const KX = -0.04, KZ = 0.48; // kiper berdiri sedikit ke kiri: kepala tak menyentuh tiang kanan saat loncat
  // kiper loncat duluan: kedua tangan menjulur ke arah loncatan di samping kepala (atas: sisi luar, bawah: depan dada) -> terlihat dari kamera, tak menjuntai / hilang di balik kepala
  const lenganTerbang = (k, s) => { k.root.updateMatrixWorld(true); const w = ss((s + 0.04) / 0.22); if (w > 0) { const hip = k.posisi("pinggul"), hd = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld), u = hd.sub(hip).normalize(), n = v3(-u.y, u.x, 0).normalize(), Z = v3(0, 0, 1);
      if (n.y < 0) n.negate(); const sL = k.posisi("lenganL"), sR = k.posisi("lenganR"), [at, bw] = sL.dot(n) > sR.dot(n) ? [["L", sL], ["R", sR]] : [["R", sR], ["L", sL]];
      const tA = at[1].clone().addScaledVector(u, 0.3).addScaledVector(n, 0.27).addScaledVector(Z, 0.08), tB = bw[1].clone().addScaledVector(u, 0.22).addScaledVector(n, -0.27).addScaledVector(Z, 0.1); tB.y = Math.max(tB.y, 0.08);
      const cA = k.posisi("tangan" + at[0]), cB = k.posisi("tangan" + bw[0]);
      tanganKe(k, at[0], cA.lerp(tA, w), at[1].clone().addScaledVector(n, 0.5).addScaledVector(Z, -0.2), "buka"); tanganKe(k, bw[0], cB.lerp(tB, w), bw[1].clone().addScaledVector(n, -0.4).addScaledVector(Z, 0.1), "buka"); }
    jagaKepala(k); };
  const penalti = (sp, t, kiper, eLio) => { kiper = kiper || N.kiperK; GP.lioPenalti(ada(N.lio, eLio || (sp < TS ? "kalem" : "senang")), t, sp, OPEN(kiper)); ada(kiper, sp < TS - 0.4 ? "datar" : "kaget"); if (sp < TS - 0.4) diri(kiper, KX, KZ, 0, t, "datar", kp(N.lio)); else { GP.kiperDuluan(kiper, t, sp - (TS - 0.4), { sisi: 1, bola: BKANAN, x0: KX, z: KZ }); lenganTerbang(kiper, sp - (TS - 0.4)); } if (sp > TS) gol(sp, TS, KIRI, 0.5); else b.position.copy(B0); };
  const lioDi = () => N.lio.root.position;
  // penonton: "ngakak" (3 merekam) | "kaget" | "diam"
  const ramai = (t, mode, o) => { o = o || {}; PEN.forEach((p) => { const k = ada(p.k), q = { asal: [p.x, p.z], arah: -p.x * 0.06 }; if (p.hp) p.hp.visible = false;
    if (mode === "ngakak") { if (p.hp && !o.tanpaHP) { GP.rekam(k, t + p.f, 1 + p.f, { asal: q.asal, arah: q.arah, lihat: v3(0, 1, 8) }, p.hp); k.setEkspresiLangsung(EJEK); } else { GL.terbungkuk(k, t, 0.6 + ((t * 0.55 + p.f * 0.37) % 2.2), q); } }
    else if (mode === "kaget") { GerakX.gestur(k, t + p.f, "melongo", 1, Object.assign({ u: t }, q)); k.setEkspresiLangsung("kaget"); }
    else { Gerak.diam(k, t + p.f, q); k.setEkspresiLangsung(["datar", "curiga", "kalem"][p.i % 3]); k.lihat(v3(0, 1, 6.6)); } }); };
  const angkatPaha = (k, a) => { ["L", "R"].forEach((x) => { k.J["paha" + x].rotation.x -= a; k.J["lutut" + x].rotation.x += a; }); k.root.updateMatrixWorld(true); }; // paha chibi lurus di dudukan, tak melorot menembus tepi depan
  const ANGKAT = 0.15, MAJU = 0.08, RONAL = { asal: [S.T.kursiRonal.x + Math.sin(1.25) * MAJU, S.T.kursiRonal.z + Math.cos(1.25) * MAJU], arah: 1.25, dudukY: 0.485 };
  const ronalDuduk = (t, s, o) => { GP.rekam(ada(N.ronal, (o && o.e) || "senang"), t, s, Object.assign({ duduk: true, lihat: v3(0, 1, 8.5) }, RONAL, o || {}), hpR); };
  const anpBelakang = (t) => [["anp_a", -6.95, 2.25], ["anp_b", -7.25, 3.55], ["anp_c", -6.6, 4.45]].forEach(([n, x, z], i) => diri(N[n], x, z, 1.25, t + i, ["licik", "senang", "datar"][i], v3(0, 1, 8.5)));
  const TIM = [["ima_b", -1.1, 8.15, 0.25], ["ima_c", 1.1, 8.2, -0.25], ["jabrik", 0.0, 7.85, 0], ["kurtowo", -2.0, 8.4, 0.35]];

  // ---------- kamera ----------
  const cam = K.cam;
  const orbit = (pusat, r, a0, a1, y0, y1, mm, ly) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat.clone(); return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.add(v3(0, ly || 0, 0)), mm, gg: 0.05 }; };
  // ---------- teks ----------
  const LB = (a, b, h) => [a, b, h, "lbl"], GM = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], IK = (a, b, h) => [a, b, h, "ikon"];

  // ---------- shot ----------
  const SHOT = [], X = (n, opt, a, c) => { const i = SHOT.length, d = (T[i + 1] || DUR) - T[i]; if (opt.teks) opt.teks = opt.teks.map((q) => [q[0], Math.min(q[1], d - 0.05)].concat(q.slice(2))); SHOT.push(Object.assign({ t: T[i], n, w: "siang", m: "cerah", a: (s, t) => a(s, t, cl(s / d, 0, 1)), c }, opt)); };
  const pen = (a, z) => (u) => lerp(a, z, u);

  // ===== DEMO 1: hook, ejekan, siasat =====
  const P1 = pen(1.0, 1.75);
  X("01 HOOK kaki Lio jinjit lewat dekat lensa, bola & kiper di depan", { m: "hook", subjek: () => N.lio, teks: [[0, 2.5, "SEMUA LARI,<br>DIA JALAN?!", "judul"]] },
    (s, t, u) => { ramai(t, "ngakak"); penalti(P1(u), t); },
    cam([0.14, 0.5, 11.35], [0.1, 0.5, 11.05], [-0.32, 0.72, 6.6], [-0.3, 0.74, 6.6], 26, 27));
  const P2 = pen(1.75, 2.55);
  X("02 Jalan nenek dari samping", { subjek: () => N.lio },
    (s, t, u) => { ramai(t, "ngakak"); penalti(P2(u), t); },
    () => { const q = lioDi(); return { p: v3(q.x + 2.7, 0.55, q.z - 0.25), l: v3(q.x, 0.62, q.z - 0.45), mm: 30, gg: 0.06 }; });
  X("03 Penonton ngakak & merekam di belakang gawang", { subjek: () => (K.waktu > 4.55 ? PEN[2].k : PEN[7].k), lebar: true },
    (s, t, u) => { ramai(t, "ngakak"); penalti(pen(2.55, 3.2)(u), t); S.gawang.visible = true; },
    cam([3.7, 1.25, -0.85], [2.6, 3.4, 1.2], [2.0, 1.15, -3.3], [0.0, 1.0, -3.3], 34, 26));
  X("04 Piala Kades di tenda panitia", { sisip: true },
    (s, t, u) => { const k = diri(N.panitia, 5.95, -0.25, -1.9, t, "senang"); const pm = S.piala.getWorldPosition(v3(0, 0, 0)); k.lihat(pm.clone().add(v3(0, 0.3, 0))); k.root.updateMatrixWorld(true);
      const bh = k.posisi("lenganR"), f = Math.sin(t * 9) * 0.07, tg = bh.clone().add(v3(-0.12, 0.12 + f, 0.28).applyAxisAngle(v3(0, 1, 0), k.root.rotation.y)); k.ik("tanganR", tg, bh.clone().add(v3(0, -0.4, 0))); k.tangan("R", "santai", "genggam", 1); kipas.visible = true; kipas.position.copy(k.posisi("tanganR")); kipas.rotation.set(0.3 + f * 3, k.root.rotation.y, 0); },
    (s, u) => { const pm = S.piala.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.25, 0)); return { p: pm.clone().add(v3(-0.75, 0.22, 1.85).multiplyScalar(lerp(1.25, 0.7, ss(u)))), l: pm.clone().add(v3(0, lerp(0.35, 0.05, ss(u)), 0)), mm: 30, gg: 0.04 }; });
  X("05 Dari balik bahu Lio: Bang Ronal di kursi lipat bawah payung", { subjek: () => N.ronal },
    (s, t, u) => { ramai(t, "ngakak"); penalti(pen(3.2, 3.55)(u), t); ronalDuduk(t, 0.0, { e: "licik" }); hpR.visible = false; N.ronal.lihat(kp(N.lio)); anpBelakang(t); N.lio.lihat(kp(N.ronal)); },
    (s, u) => { const h = kp(N.lio), r = kp(N.ronal), d = r.clone().sub(h).setY(0).normalize(), sp = v3(d.z, 0, -d.x); return { p: h.clone().addScaledVector(d, -1.9).addScaledVector(sp, -0.55 + 0.08 * u).add(v3(0, 0.1, 0)), l: r.clone().add(v3(0, -0.15, 0)), mm: lerp(74, 80, ss(u)), gg: 0.05 }; });
  X("06 Layar HP Bang Ronal: REC Lio jalan pelan", { sisip: true },
    (s, t, u) => { ronalDuduk(t, 1.2 + s); anpBelakang(t); N.ronal.setEkspresiLangsung(EJEK); },
    (s, u) => { const h = hpR.getWorldPosition(v3(0, 0, 0)), r = kp(N.ronal), d = h.clone().sub(r).normalize(), sp = v3(d.z, 0, -d.x).normalize(); const hd = v3(Math.sin(1.25), 0, Math.cos(1.25)), sq = v3(Math.cos(1.25), 0, -Math.sin(1.25)); return { p: h.clone().addScaledVector(hd, lerp(0.42, 0.62, ss(u))).addScaledVector(sq, 0.12).add(v3(0, 0.04, 0)), l: h.clone().lerp(r, lerp(0.0, 0.55, ss(u))), mm: lerp(40, 32, ss(u)), gg: 0.03 }; });
  X("07 DIALOG Bang Ronal: nendang apa nyebrang jalan, Lio?!", { subjek: () => N.ronal, bicara: () => N.ronal },
    (s, t, u) => { ronalDuduk(t, 2 + s, { ejek: true, e: EJEK }); anpBelakang(t); N.anp_a.setEkspresiLangsung(TAWA); },
    (s, u) => { const r = kp(N.ronal), a = 1.25 - 0.25, d = lerp(2.5, 2.05, ss(u)); return { p: r.clone().add(v3(Math.sin(a) * d, -0.08, Math.cos(a) * d)), l: r.clone().add(v3(0, -0.28, 0)), mm: 36, gg: 0.05 }; });
  X("08 Wajah Lio dari rendah, bola di depan, melirik kiper", { subjek: () => N.lio },
    (s, t, u) => { ramai(t, "ngakak"); penalti(pen(3.55, 4.15)(u), t, null, s > 0.8 ? SENYUM : "kalem"); },
    (s, u) => { const h = kp(N.lio); return { p: v3(0.3, 0.42, TP.z - 1.45), l: h.clone().add(v3(0, -0.38, 0)), mm: lerp(33, 37, ss(u)), gg: 0.05 }; });
  // contoh kiper kampung lain (penjelas): kiper loncat ke kanan sebelum bola ditendang
  const TKL = 1.25, contoh = (sk, t) => { const k = N.penendang; GB.tendang(ada(k, "curiga"), t, sk + 0.3, { bola: B0, arah: P, ke: v3(-1.4, 0.5, 0) }); const kj = sk - 0.2; if (kj < 0) diri(N.kiperL, KX, KZ, 0, t, "datar", B0); else { GB.terbang(ada(N.kiperL, "kaget"), t, kj, { x0: KX, z: KZ, sisi: 1, bola: BKANAN }); lenganTerbang(N.kiperL, kj); } b.position.copy(B0); };
  X("09 Kiper kampung lain loncat ke kanan duluan", { subjek: () => N.kiperL },
    (s, t, u) => { contoh(lerp(-0.05, 0.55, u), t); },
    (s, u) => ({ p: v3(lerp(-2.4, -2.1, ss(u)), 1.0, lerp(4.6, 4.3, ss(u))), l: v3(lerp(0.0, 0.6, ss(u)), 0.85, 0.3), mm: 28, gg: 0.05 }));
  X("10 GERAK LAMBAT bola masih diam, kiper melayang di latar", { sisip: true, teks: [LB(0.05, 9, "KIPER DULU <span style='color:#ffd21a'>→</span> BOLA")] },
    (s, t, u) => { contoh(lerp(0.55, 0.75, u), t); N.penendang.root.visible = false; },
    cam([0.1, 0.24, 7.55], [0.08, 0.26, 7.4], [0.45, 0.58, 0.3], [0.55, 0.62, 0.3], 27, 28));
  X("11 Kaki Lio melangkah pelan, tidak berhenti", { sisip: true },
    (s, t, u) => { ramai(t, "ngakak"); penalti(pen(4.15, 4.6)(u), t); },
    () => { const q = lioDi(); return { p: v3(q.x + 0.95, 0.2, q.z + 0.15), l: v3(q.x, 0.18, q.z - 0.3), mm: 34, gg: 0.04 }; });
  X("12 Dari belakang kepala Lio: mata ke kiper, bukan bola", { subjek: () => N.kiperK, teks: [LB(0.2, 9, "LIHAT <span style='color:#ffd21a'>KIPER</span>, BUKAN BOLA")] },
    (s, t, u) => { ramai(t, "ngakak"); penalti(pen(4.6, TS - 0.95)(u), t); N.kiperK.setEkspresiLangsung("curiga"); },
    (s, u) => { const h = kp(N.lio); return { p: h.clone().add(v3(0.42, 0.14, lerp(1.05, 0.75, ss(u)))), l: v3(0, 0.95, 0.3), mm: 34, gg: 0.04 }; });
  X("13 GERAK LAMBAT kiper loncat ke kanan", { subjek: () => N.kiperK, teks: [LB(0.1, 9, "KIPER <span style='color:#ffd21a'>→ KANAN</span>")] },
    (s, t, u) => { ramai(t, "diam"); penalti(pen(TS - 0.95, TS - 0.02)(u), t); },
    (s, u) => { const q = N.kiperK.posisi("perut"); return { p: v3(lerp(-1.6, -0.9, ss(u)), lerp(1.65, 1.05, ss(u)), 4.3), l: v3(q.x * 0.7, lerp(1.0, 0.75, ss(u)), 0.3), mm: 30, gg: 0.04 }; });
  X("14 Bola ke pojok kiri, jaring bergetar", { subjek: () => N.kiperK, lebar: true, teks: [LB(0.0, 9, "<span style='color:#ffd21a'>KIRI ←</span> BOLA")] },
    (s, t, u) => { ramai(t, "kaget"); penalti(pen(TS, TS + 1.0)(u), t); },
    (s, u) => ({ p: v3(lerp(-2.2, -2.5, ss(u)), lerp(0.55, 1.15, ss(u)), lerp(5.6, 5.9, ss(u))), l: v3(0.1, lerp(0.55, 0.7, ss(u)), 0.1), mm: 27, gg: 0.04 }));
  // andalan: kiper terbaring, Lio angkat tangan santai
  const lioSantai = (t, s, x, z) => { const k = diri(N.lio, x, z, 0.32, t, s > 0.3 ? SENYUM : "kalem"); k.root.updateMatrixWorld(true); const w = ss((s - 0.15) / 0.4), bh = k.posisi("lenganL"); k.ik("tanganL", bh.clone().add(v3(0.18, 0.42 * w - 0.4 * (1 - w), -0.05)), bh.clone().add(v3(0.5, -0.2, 0.2))); k.tangan("L", "santai", "buka", w); k.lihat(K.CAM()); };
  X("15 ANDALAN kiper terbaring, Lio angkat tangan santai", { m: "sorot", subjek: () => N.lio, teks: [GM(0.25, 9, "<span style='font-size:.8em'>KIPER NEBAK,<br>LIO MILIH ARAH</span>")] },
    (s, t, u) => { ramai(t, "kaget"); penalti(TS + 2.2, t); lioSantai(t, s, 0.3, 3.0); GP.kiperDuluan(ada(N.kiperK, "sedih"), t, 3.0, { sisi: 1, bola: BKANAN, x0: KX, z: KZ }); lenganTerbang(N.kiperK, 3.0); N.kiperK.lihat(kp(N.lio)); },
    (s, u) => ({ p: v3(lerp(1.75, 1.2, ss(u)), lerp(0.48, 0.58, ss(u)), lerp(6.5, 6.7, ss(u))), l: v3(0.95, 0.5, 1.5), mm: 30, gg: 0.04 }));
  X("16 Kartu aturan: jalan pelan boleh, berhenti tidak", { m: "penjelas", subjek: () => N.lio, lebar: true, teks: [LB(0.1, 9, "ATURAN <span style='color:#ffd21a'>PENALTI</span><br><span style='font-size:.72em'>🚶 JALAN PELAN <b style='color:#7be08a'>✓</b><br>✋ BERHENTI <b style='color:#ff4a3a'>✗</b></span>")] },
    (s, t, u) => { ramai(t, "kaget"); b.visible = false; GP.jalanNenek(ada(N.lio, "kalem"), t, 0.5 + s * 0.8, { asal: [-0.3, 9.6], arah: AR, lihat: kp(N.kiperK) }); diri(N.kiperK, 0.9, 0.5, -0.4, t, "marah", kp(N.lio)); S.gawang.userData.jaring(0, 1, 0); },
    cam([0.8, 1.15, 11.5], [1.4, 1.6, 12.9], [-0.25, 0.82, 8.9], [-0.2, 0.85, 7.9], 30, 30));
  X("17 Kaki kiri mengayun lewat bola tanpa jeda", { sisip: true, teks: [LB(0.1, 9, "TANPA JEDA <span style='color:#7be08a'>✓</span>")] },
    (s, t, u) => { ramai(t, "diam"); penalti(pen(TS - 0.75, TS + 0.25)(u), t); },
    (s, u) => ({ p: v3(lerp(1.25, 1.1, ss(u)), 0.24, lerp(6.95, 6.75, ss(u))), l: v3(-0.15, 0.22, 6.7), mm: 30, gg: 0.04 }));
  X("18 Mbah Kolina menurunkan peluit, angkat bahu", { subjek: () => N.kolina },
    (s, t, u) => { ramai(t, "diam"); b.position.copy(B0); GP.turunPeluit(ada(N.kolina, s < 1.0 ? "curiga" : "kalem"), t, s * 1.15, { asal: [2.6, 5.4], arah: -2.3 }, peluit); diri(N.lio, -0.3, 8.6, AR, t, "kalem"); },
    orbit(() => kp(N.kolina).add(v3(0, -0.25, 0)), 2.4, -2.3 - 0.55, -2.3 + 0.35, 1.25, 1.35, 36));


  // ===== DEMO 2: latihan sore, Kurtowo, ban di pojok atas =====
  const L = SetLio.buat(K), Y = v3(0, 1, 0), rotY = (k, x, y, z) => v3(x, y, z).applyAxisAngle(Y, k.root.rotation.y), dek = (k, x, y, z) => rotY(k, x, 0, z).add(k.root.position).add(v3(0, y, 0));
  const tanganKe = (k, s, tg, pole, pose) => { k.ik("tangan" + s, tg, pole); k.tangan(s, "santai", pose || "buka", 1); k.root.updateMatrixWorld(true); };
  // kiper siaga: tangan terbuka di samping badan
  const siaga = (k, t, x, z, e, lihat, arah) => { diri(k, x, z, arah || 0, t, e, lihat); k.root.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) { const bh = k.posisi("lengan" + s); tanganKe(k, s, bh.clone().add(rotY(k, sx * 0.42, -0.3, 0.22)), bh.clone().add(rotY(k, sx * 0.5, -0.6, -0.3))); } return k; };
  const tali = (par, a, c, r, m) => { const d = c.clone().sub(a), o = new T3.Mesh(new T3.CylinderGeometry(r, r, d.length(), 8), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.castShadow = true; par.add(o); return o; };
  // ban bekas di pojok kiri atas (kiri penendang = -X), digantung 2 tali ke mistar; banG berayun di titik gantung
  const BAN_X = -1.72, BAN_Y = 1.5, KE_BAN = v3(BAN_X, BAN_Y, 0), banG = bd("ban", new T3.Group()), banB = PP.ban();
  banG.position.set(BAN_X, 2.05, 0); banB.userData.tali.forEach((o) => (o.visible = false)); banB.position.y = BAN_Y - 2.05; banG.add(banB);
  { const tl = mat("#d8c89a", 0.9); for (const sx of [-1, 1]) tali(banG, v3(sx * 0.17, BAN_Y - 2.05 + 0.33, 0), v3(sx * 0.3, 0, 0), 0.009, tl); }
  const ayunBan = (u) => { banG.visible = true; banG.rotation.x = u > 0 ? -0.42 * Math.sin(u * 7.5) * Math.exp(-u * 1.6) : 0; };
  const keBan = (o, s, tR, dur) => { const n = v3(BAN_X * 1.03, BAN_Y, -0.83), lt = v3(n.x, 0.125, -0.75), t1 = tR + dur, t2 = t1 + dur * 0.15; return GB.lintas(o, s, [{ t0: tR, t1, a: B0, b: KE_BAN, h: 0.12 }, { t0: t1, t1: t2, a: KE_BAN, b: n }, { t0: t2, t1: t2 + 0.42, a: n, b: lt }, { t0: t2 + 0.42, t1: t2 + 0.85, a: lt, b: v3(n.x, 0.125, -0.5), h: 0.08 }]); };
  // bola tambahan: bola meleset di belakang gawang (bukti latihan berkali-kali) & bola di dalam jaring
  const BOLA = [0, 1, 2, 3].map((i) => bd("bola" + (i + 2), S.bola.clone())), taruhBola = (daftar) => daftar.forEach(([i, x, z], j) => { const o = BOLA[i]; o.visible = true; o.position.set(x, 0.125, z); o.rotation.set(j, j * 2, 0); });
  const MELESET = [[1, -2.7, -3.1], [2, -1.6, -3.9], [3, -3.4, -2.3]], DI_JARING = [[1, -1.95, -0.6], [2, -1.45, -0.95], [3, -2.05, -1.05]];
  const lewatAtas = (o, s, tR) => GB.lintas(o, s, [{ t0: tR, t1: tR + 0.45, a: B0, b: v3(-1.85, 2.42, 0), h: 0.25 }, { t0: tR + 0.45, t1: tR + 1.1, a: v3(-1.85, 2.42, 0), b: v3(-2.3, 2.7, -4.2), h: 0.3 }, { t0: tR + 1.1, t1: tR + 1.6, a: v3(-2.3, 2.7, -4.2), b: v3(-2.5, 0.125, -6.0) }]);
  // kacang di tangan Kurtowo
  const kacang = bd("kacang", (() => { const g = new T3.Group(), m = mat("#c89a5a", 0.6); for (const [x, y] of [[0, 0], [0.012, 0.008]]) { const q = new T3.Mesh(new T3.SphereGeometry(0.011, 10, 8), m); q.scale.set(1, 1.45, 1); q.position.set(x, y, 0); g.add(q); } return g; })());
  // tangga bambu bersandar ke mistar dekat ban (adegan 27)
  const TX = -1.68; // tangga tepat di bawah ban: kedua tangan mengikat di antara tiang tangga
  const tangga = bd("tangga", (() => { const g = new T3.Group(), mb = PP.matBambu(), A = v3(0, 0, 0.55), Bt = v3(0, 2.0, 0.1); for (const sx of [-1, 1]) tali(g, A.clone().add(v3(sx * 0.31, 0, 0)), Bt.clone().add(v3(sx * 0.25, 0, 0)), 0.028, mb); for (let i = 1; i <= 6; i++) { const f = i / 7, c = A.clone().lerp(Bt, f), w = lerp(0.31, 0.25, f); tali(g, c.clone().add(v3(-w, 0, 0)), c.clone().add(v3(w, 0, 0)), 0.018, mb); } g.position.set(TX, 0, 0); return g; })());
  const tanggaZ = (y) => lerp(0.55, 0.1, y / 2.0);
  // garis jangkauan putus-putus (adegan 28)
  const garisJ = bd("garisJ", (() => { const g = new T3.Group(), m = new T3.MeshBasicMaterial({ color: warnaT("#ffd21a"), toneMapped: false }); for (let i = 0; i < 9; i++) g.add(new T3.Mesh(new T3.BoxGeometry(0.05, 0.05, 0.09), m)); polos(g); return g; })());
  const aturGaris = (a, c) => { garisJ.visible = true; const d = c.clone().sub(a), q = new T3.Quaternion().setFromUnitVectors(v3(0, 0, 1), d.clone().normalize()); garisJ.children.forEach((o, i) => { o.position.copy(a).addScaledVector(d, (i + 0.5) / 9); o.quaternion.copy(q); }); };
  // kaki telanjang Lio (sepatu kiri dilepas, jempol biru) + sepatu di tangan
  const sepL = N.lio.J.kakiL.getObjectByName("sepatuL"), kakiT = sepL.clone(true), kulitM = mat("#d4a07a", 0.7);
  kakiT.traverse((o) => { if (o.isMesh && !/_garis/.test(o.name)) o.material = kulitM; }); kakiT.updateMatrixWorld(true);
  { const bb = new T3.Box3().setFromObject(kakiT), j = new T3.Mesh(new T3.SphereGeometry(0.028, 14, 10), mat("#3a44c8", 0.5)); j.scale.set(1, 0.75, 1); j.position.set(lerp(bb.min.x, bb.max.x, 0.32), lerp(bb.min.y, bb.max.y, 0.62), bb.max.z - 0.025); j.name = "jempolBiru"; kakiT.add(j); kakiT.userData.jempol = j; }
  kakiT.visible = false; N.lio.J.kakiL.add(kakiT);
  const sepatuT = bd("sepatuT", sepL.clone(true));
  const latihan = () => { S.piala.visible = false; };
  const latih = (sp, t, ke, eLio, eK) => { GP.lioPenalti(ada(N.lio, eLio || "kalem"), t, sp, { bola: B0, arah: AR, jarak: 3.6, ke, lihat: kp(N.kurtowo) }); siaga(N.kurtowo, t, 0, 0.3, eK || "kalem", kp(N.lio)); if (sp > TS) keBan(b, sp, TS, 0.55); };
  const SORE = { w: "siang", w2: "senja", wk: () => 0.6, m: "sore" };
  const KERUT = { alis: 0.32, alisT: 0.04, miring: -0.2, kelopak: 0.35, pupil: 1, lebar: 0.95, senyum: -0.2, buka: 0, gigi: 0, pipi: 0 };
  X("19 Masalahnya: sore, Lio jalan pelan ke bola, melirik gawang, alis berkerut", Object.assign({ subjek: () => N.lio }, SORE),
    (s, t, u) => { latihan(); latih(lerp(0.5, 1.6, u), t, KE_BAN, KERUT, "kalem"); N.lio.setEkspresiLangsung(KERUT); },
    () => { const q = lioDi(); return { p: v3(q.x - 2.5, 0.55, q.z - 0.9), l: v3(q.x - 0.15, 0.72, q.z - 0.45), mm: 30, gg: 0.05 }; });
  X("20 Latihan sore: Kurtowo tenang di tengah gawang, tangan terbuka", Object.assign({ subjek: () => N.kurtowo }, SORE),
    (s, t, u) => { latihan(); siaga(N.kurtowo, t, 0, 0.3, "kalem", v3(0, 1, 8)); },
    cam([2.5, 0.32, 1.75], [1.45, 0.42, 2.35], [0.25, 0.95, 0.2], [0.0, 1.0, 0.25], 30, 32));
  X("21 Dari balik bahu Kurtowo: Lio jalan pelan, saling tatap", Object.assign({ subjek: () => N.lio }, SORE),
    (s, t, u) => { latihan(); latih(lerp(1.2, 2.6, u), t, KE_BAN, "curiga", SENYUM); },
    (s, u) => { const h = kp(N.kurtowo), l = kp(N.lio); return { p: h.clone().add(v3(-0.46, -0.02, -0.74)), l: l.clone().add(v3(0.6, -0.25, 0)), mm: lerp(48, 52, ss(u)), gg: 0.04 }; });
  const RAGU = (u) => (u < 0.5 ? lerp(2.4, TS - 0.75, u / 0.5) : u < 0.72 ? TS - 0.75 + 0.06 * (u - 0.5) : lerp(TS - 0.74, TS + 0.95, (u - 0.72) / 0.28));
  X("22 Lio ragu di depan bola, tendangan pelan menggelinding", Object.assign({ subjek: () => N.lio }, SORE),
    (s, t, u) => { latihan(); const sp = RAGU(u); GP.lioPenalti(ada(N.lio, u > 0.45 && u < 0.75 ? "curiga" : "kalem"), t, sp, { bola: B0, arah: AR, jarak: 3.6, ke: v3(0.1, 0.12, 0.6), lihat: u > 0.45 && u < 0.75 ? b.position : kp(N.kurtowo) }); siaga(N.kurtowo, t, 0, 0.3, "kalem", b.position);
      if (sp > TS) GB.lintas(b, sp, [{ t0: TS, t1: TS + 1.5, a: B0, b: v3(0.12, 0.125, 0.75), lambat: true }]); },
    (s, u) => { const q = lioDi(), w = ss((u - 0.75) / 0.25); return { p: v3(q.x + 2.9, 0.62, q.z + 0.2), l: v3(q.x, 0.55, q.z - 0.25).lerp(b.position.clone().add(v3(0, 0.3, 0)), w * 0.22), mm: lerp(30, 27, w), gg: 0.05 }; });
  X("23 Kurtowo memungut bola santai sambil mengunyah kacang", Object.assign({ subjek: () => N.kurtowo }, SORE),
    (s, t, u) => { latihan(); const k = ada(N.kurtowo); GL.kunyah(k, t, 0.6 + s, { asal: [0.1, 0.55], arah: 0.15, tusuk: kacang }); k.root.updateMatrixWorld(true); b.position.copy(dek(k, 0.33, 0.86, 0.14));
      tanganKe(k, "L", dek(k, 0.31, 1.0, 0.14), dek(k, 0.7, 1.0, -0.3), "genggam"); k.lihat(v3(0.5, 1.1, 6)); },
    (s, u) => { const k = N.kurtowo, h = kp(k); return { p: h.clone().add(rotY(k, 0.4, -0.12, lerp(2.2, 2.0, ss(u)))), l: h.clone().add(v3(0, -0.38, 0)), mm: 36, gg: 0.04 }; });
  X("24 Tiap sore Lio menendang ke pojok atas, bola melambung lewat, matahari turun", { subjek: () => N.lio, lebar: true, w: "siang", w2: "senja", wk: (s, u) => lerp(0.6, 1.0, u), m: "sore" },
    (s, t, u) => { latihan(); taruhBola(MELESET); const c = s < 1.1 ? 0 : 1, sc = s - c * 1.1; GP.tendangKiri(ada(N.lio, "curiga"), t, 0.85 + sc, { bola: B0, arah: AR + 0.3, ke: v3(-1.85, 2.42, 0) }); GP.nomorIkut(N.lio); siaga(N.kurtowo, t, 0, 0.3, "kalem", b.position);
      lewatAtas(b, s, 0.4); if (s > 0.55) GB.lintas(BOLA[0], s, [{ t0: 0.55, t1: 1.15, a: v3(2.6, 0.125, 7.6), b: B0, lambat: true }]); if (s > 1.15) lewatAtas(BOLA[0], s, 1.5); },
    cam([-3.2, 1.6, 10.9], [-3.15, 1.65, 11.0], [-0.45, 1.05, 3.4], [-0.5, 1.05, 3.1], 30, 30));
  // duduk di rumput, sepatu kiri dilepas, jempol biru
  const MERINGIS = { alis: 0.32, alisT: 0.03, miring: -0.35, kelopak: 0.6, pupil: 1, lebar: 1.15, senyum: -0.25, buka: 0.32, gigi: 1, pipi: 0.35 };
  const SEPATU_DY = -0.065, dudukJempol = (t, s) => { const k = ada(N.lio, "sakit"); Gerak.bersila(k, t, { asal: [1.6, 5.4], arah: 0.6 }); k.root.updateMatrixWorld(true); sepL.visible = false; kakiT.visible = true;
    k.ik("kakiL", dek(k, 0.16, 0.2, 0.42), dek(k, 0.45, 0.9, 0.6)); k.root.updateMatrixWorld(true); const j = kakiT.userData.jempol.getWorldPosition(v3(0, 0, 0));
    tanganKe(k, "R", j.clone().add(rotY(k, -0.04, 0.05, 0.02)), dek(k, -0.4, 0.3, 0.3), "genggam"); tanganKe(k, "L", dek(k, 0.42, 0.42, 0.25), dek(k, 0.6, 0.2, -0.1), "genggam");
    sepatuT.visible = true; sepatuT.position.copy(k.posisi("tanganL")).add(v3(0, SEPATU_DY, 0)); sepatuT.rotation.set(0.1, k.root.rotation.y - 0.5, 0.2); k.lihat(j); k.setEkspresiLangsung(MERINGIS); return j; };
  X("25 Lio duduk di rumput, sepatu lepas, jempol biru, meringis", { subjek: () => N.lio, w: "senja", m: "sore" },
    (s, t, u) => { latihan(); b.position.set(2.1, 0.125, 5.1); dudukJempol(t, s); },
    (s, u) => { const k = N.lio, j = kakiT.userData.jempol.getWorldPosition(v3(0, 0, 0)), h = kp(k), w = ss(u); return { p: dek(k, 0.2, lerp(0.3, 0.72, w), lerp(1.75, 2.05, w)), l: j.clone().lerp(h.clone().add(v3(0, -0.2, 0)), w), mm: 34, gg: 0.04 }; });
  X("26 High-angle: bola lewat atas mistar, Lio menjambak rambut", { subjek: () => N.lio, w: "senja", w2: "senjaUngu", wk: () => 0.65, m: "murung" },
    (s, t, u) => { latihan(); taruhBola(MELESET); lewatAtas(b, s, -0.15); GB.berlutut(ada(N.lio, "sedih"), t, Math.min(0.2 + s * 0.6, 0.62), { asal: [-0.15, 7.6], arah: AR }); },
    cam([0.75, 2.75, 9.5], [0.72, 2.85, 9.6], [-0.3, 0.55, 6.3], [-0.3, 0.55, 6.3], 30, 31));
  X("27 Lio memanjat tangga bambu, mengikat ban di pojok atas", Object.assign({ subjek: () => N.lio }, SORE),
    (s, t, u) => { latihan(); tangga.visible = true; ayunBan(0); b.position.set(0.6, 0.125, 1.6); const k = ada(N.lio, "curiga"), yR = 0.885; diri(k, TX, tanggaZ(yR) + 0.12, P, t, "curiga"); k.root.position.y += yR; k.root.updateMatrixWorld(true);
      const g = Math.sin(t * 11) * 0.03; tanganKe(k, "L", v3(BAN_X - 0.12 + g, 1.9, 0.05), dek(k, 0.4, 1.2, -0.1), "genggam"); tanganKe(k, "R", v3(BAN_X + 0.14 - g, 1.93 + g * 0.5, 0.04), dek(k, -0.4, 1.2, -0.1), "genggam"); k.lihat(v3(BAN_X, 1.88, 0)); siaga(N.kurtowo, t, 0.9, 1.1, "kalem", kp(k), -0.5); },
    cam([-0.2, 0.95, -0.78], [-0.18, 1.0, -0.8], [-1.6, 1.95, 0.3], [-1.6, 2.0, 0.3], 24, 25));
  X("28 Kurtowo merentangkan tangan, ujung jari tak sampai ban", Object.assign({ subjek: () => N.kurtowo, teks: [LB(0.25, 9, "<span style='color:#ffd21a'>TAK KEJANGKAU</span>")] }, SORE),
    (s, t, u) => { latihan(); ayunBan(0); const k = diri(N.kurtowo, -0.15, 0.3, 0, t, "sakit", KE_BAN); const w = ss(s / 0.5); k.J.perut.rotation.z -= 0.16 * w; k.root.updateMatrixWorld(true);
      const bR = k.posisi("lenganR"), bL = k.posisi("lenganL"); tanganKe(k, "R", bR.clone().lerp(KE_BAN.clone().add(v3(0, 0.15, 0)), 0.9 * w + 0.1), bR.clone().add(v3(0, -0.5, -0.3))); tanganKe(k, "L", bL.clone().add(v3(0.7, 0.25, 0.05).multiplyScalar(w)).add(v3(0.05, -0.3 * (1 - w), 0.1)), bL.clone().add(v3(0.3, -0.5, -0.3)));
      if (s > 0.45) { const ujung = k.posisi("tanganR").add(v3(-0.08, 0.03, 0)), tepi = KE_BAN.clone().add(v3(0.42, 0.05, 0)); aturGaris(ujung, ujung.clone().lerp(tepi, ss((s - 0.45) / 0.35))); } },
    cam([0.95, 1.45, -0.45], [1.0, 1.5, -0.48], [-1.15, 1.45, 0.45], [-1.2, 1.47, 0.45], 26, 26));
  X("29 Makro bola menembus lubang ban, ban berayun, Kurtowo diam", Object.assign({ sisip: true }, SORE),
    (s, t, u) => { latihan(); const sp = TS - 0.3 + s; GP.lioPenalti(ada(N.lio, "kalem"), t, sp, { bola: B0, arah: AR, jarak: 3.6, ke: KE_BAN, lihat: KE_BAN }); const k = ada(N.kurtowo, s > 0.7 ? "kaget" : "kalem"); if (s > 0.7) GerakX.gestur(k, t, "melongo", ss((s - 0.7) / 0.3), { asal: [0, 0.3], arah: 0, u: s }); else siaga(k, t, 0, 0.3, "kalem", b.position); k.lihat(b.position);
      keBan(b, sp, TS, 0.6); ayunBan(sp - TS - 0.6); },
    (s, u) => { const f = ss(cl((s - 0.3) / 0.62, 0, 1)), pb = b.position.clone(); return { p: v3(1.35, 0.45, 6.35).lerp(v3(-1.0, 1.4, 1.35), f), l: pb.lerp(KE_BAN, ss(cl((s - 0.8) / 0.3, 0, 1))), mm: lerp(30, 36, f), gg: 0.04 }; });
  const rentang = (k, t, x, z, arah, w, e) => { diri(k, x, z, arah, t, e); k.root.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) { const bh = k.posisi("lengan" + s); tanganKe(k, s, bh.clone().add(rotY(k, sx * lerp(0.15, 0.5, w), lerp(-0.4, 0.22, w), 0.08)), bh.clone().add(rotY(k, sx * 0.3, -0.4, -0.4))); } k.lihat(K.CAM()); };
  const tepuk = (k, t, x, z, arah, e, lihat) => { diri(k, x, z, arah, t, e, lihat); k.root.updateMatrixWorld(true); const c = dek(k, 0, k.posisi("lenganL").y - k.root.position.y - 0.12, 0.3), g = 0.035 + 0.07 * Math.abs(Math.sin(t * 8)); for (const [s, sx] of [["L", 1], ["R", -1]]) tanganKe(k, s, c.clone().add(rotY(k, sx * g, 0, 0)), dek(k, sx * 0.5, 0.6, -0.2)); };
  X("30 ANDALAN bola demi bola lewat ban, Lio rentang tangan, Kurtowo tepuk tangan", Object.assign({ m: "sorot", subjek: () => N.lio, lebar: true }, SORE, { m: "sorot" }),
    (s, t, u) => { latihan(); taruhBola(DI_JARING); keBan(b, s, -0.25, 0.55); ayunBan(s - 0.3); rentang(ada(N.lio), t, 0.25, 8.1, AR, ss(s / 0.4), TAWA); tepuk(ada(N.kurtowo), t, 0.1, 0.45, 0.1, "senang", kp(N.lio)); },
    cam([2.0, 0.8, 9.7], [2.3, 2.3, 10.9], [-0.35, 0.9, 5.4], [-0.4, 0.8, 5.0], 28, 28));

  // ===== DEMO 3: final, plot twist rekaman, adu penalti =====
  tk("kiperA", "kiper_anp", "Kiper Al Nasi Padang");
  const T0 = (n) => T[n - 1]; // waktu mulai adegan ke-n (penomoran DAFTAR_ADEGAN_V13)
  // papan skor kapur sendiri (nama tim Penalti Tarkam)
  const skorPT = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const x = c.getContext("2d"), tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 8; let kunci = "";
    S.papan.traverse((o) => { if (o.isMesh && o.geometry.type === "PlaneGeometry") o.material = new T3.MeshStandardMaterial({ map: tx, roughness: 0.95 }); });
    return (judul, A, a, B, bb) => { const k = [judul, A, a, B, bb].join("|"); if (k === kunci) return; kunci = k; const F = "'Comic Sans MS',Arial"; x.fillStyle = "#20342c"; x.fillRect(0, 0, 1024, 640); x.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 40; i++) x.fillRect((i * 263) % 1024, (i * 151) % 640, 160, 30);
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#f4f2e6"; x.font = "900 70px " + F; x.fillText(judul, 512, 70); x.strokeStyle = "rgba(244,242,230,.7)"; x.lineWidth = 6; x.beginPath(); x.moveTo(50, 125); x.lineTo(974, 125); x.stroke();
      [[A, a, "#ffb0d0", 250], [B, bb, "#ffe27a", 460]].forEach(([n, v, w, y]) => { x.textAlign = "left"; x.fillStyle = w; x.font = "900 " + (n.length > 12 ? 62 : 72) + "px " + F; x.fillText(n, 60, y); x.textAlign = "right"; x.fillStyle = "#fff6c8"; x.font = "900 150px " + F; x.fillText(String(v), 966, y); }); tx.needsUpdate = true; }; })();
  skorPT("PIALA KADES", "INTER MIE AYAM", 0, "AL NASI PADANG", 0);
  const spFinal = bd("spFinal", PropBola.spanduk("FINAL", "PIALA KADES", 2.6, 0.72, "#c8302a", "#ffffff")); spFinal.position.set(0, 2.72, -3.84);
  const final = (a, bb, judul) => { spFinal.visible = true; skorPT(judul || "FINAL", "INTER MIE AYAM", a, "AL NASI PADANG", bb); };
  const pialaE = bd("pialaE", PropBola.piala()); pialaE.scale.setScalar(1.9);
  const papanDepan = (d, y) => { const c = S.papan.localToWorld(v3(0, 1.5, 0)), n = v3(0, 0, 1).applyAxisAngle(Y, 0.5); return { c, p: c.clone().addScaledVector(n, d).add(v3(0, y || 0, 0)) }; };
  const BARIS_I = [["lio", 4.4], ["ima_a", 5.15], ["ima_b", 5.9], ["ima_c", 6.65], ["jabrik", 7.4], ["kurtowo", 8.15]], BARIS_A = [["kiperA", 4.8], ["anp_a", 5.55], ["anp_b", 6.3], ["anp_c", 7.05]];
  const SERINGAI = { alis: 0.05, alisT: 0.02, miring: 0.55, kelopak: 0.35, pupil: 0.9, lebar: 1.0, senyum: 0.7, buka: 0.1, gigi: 1, pipi: 0.4 }, KAGUM = { alis: -0.22, alisT: 0.03, miring: 0, kelopak: 0, pupil: 1, lebar: 0.95, senyum: 0.3, buka: 0.08, gigi: 0, pipi: 0.2 };
  const MINGKEM = { alis: 0.15, alisT: 0.01, miring: -0.15, kelopak: 0.35, pupil: 0.9, lebar: 0.7, senyum: -0.25, buka: 0, gigi: 0, pipi: 0 }, TEGANG = { alis: 0.3, alisT: 0.04, miring: -0.1, kelopak: 0.05, pupil: 0.8, lebar: 0.9, senyum: -0.2, buka: 0.05, gigi: 0, pipi: 0 };
  // kacamata hitam Bang Ronal: kcm menempel di tengkorak (dipakai), kcmT salinan di tangan saat dilepas / dipakai lagi
  const kacamataHitam = () => { const k = N.ronal, R = k.U.kepalaR, g = new T3.Group(), kaca = new T3.MeshStandardMaterial({ color: new T3.Color("#0c0c0e").convertSRGBToLinear(), roughness: 0.08, metalness: 0.4 }), bk = mat("#151515", 0.4), LW = R * 0.62, LH = R * 0.6, ZL = R * 1.2, YL = R * 0.13; // bola mata rig: x 0,04..0,61R, y -0,15..0,41R, menonjol sampai z 1,11R
    for (const sx of [1, -1]) { const p = v3(sx * R * 0.33, YL, ZL), l = new T3.Mesh(Properti.kotakBulat(LW, LH, 0.012, LH * 0.32, 8), kaca); l.position.copy(p); l.quaternion.setFromUnitVectors(v3(0, 0, 1), v3(sx * 0.3, 0.06, 1).normalize()); g.add(l);
      const tl = v3(sx * LW / 2, 0.0, 0).applyQuaternion(l.quaternion).add(p), pts = [tl]; for (let i = 1; i <= 5; i++) { const a = Math.atan2(tl.x, tl.z) + sx * i * 0.22, r = lerp(Math.hypot(tl.x, tl.z), R * 1.01, i / 5); pts.push(v3(Math.sin(a) * r, tl.y, Math.cos(a) * r)); } g.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 16, 0.005, 6), bk)); }
    const jm = new T3.Mesh(new T3.CylinderGeometry(0.005, 0.005, R * 0.12, 6), bk); jm.rotation.z = P / 2; jm.position.set(0, YL + LH * 0.25, ZL + R * 0.04); g.add(jm); g.traverse((o) => (o.castShadow = false)); return g; };
  const kcm = kacamataHitam(); kcm.name = "kacamataRonal"; N.ronal.J.tengkorak.add(kcm);
  const kcmT = bd("kcmT", kacamataHitam());
  // tangan kanan: lepas (pakai=false) / pakai (pakai=true) kacamata, w 0..1
  const kacamataTangan = (k, w, pakai) => { w = cl(w, 0, 1); const ww = pakai ? 1 - w : w; k.root.updateMatrixWorld(true); const sk = k.D.skala || 1, R = k.U.kepalaR * sk, c = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld);
    const pel = c.clone().add(rotY(k, -R * 1.02, 0.03 * sk, R * 0.5)), bawah = k.posisi("lenganR").add(rotY(k, -0.08, -0.3, 0.24)), awal = k.posisi("tanganR");
    const tg = ww < 0.45 ? awal.lerp(pel, ss(ww / 0.45)) : pel.clone().lerp(bawah, ss((ww - 0.45) / 0.55)); tanganKe(k, "R", tg, dek(k, -0.55, 0.9, -0.15), "cubit"); kcm.visible = ww < 0.45;
    if (ww >= 0.45) { kcmT.visible = true; kcmT.scale.setScalar(sk); kcmT.quaternion.copy(k.root.quaternion); kcmT.position.copy(k.posisi("tanganR")).sub(rotY(k, 0, 0.13 * R, 1.2 * R)).add(rotY(k, 0.08 * sk, -0.01, 0.0)); } };
  X("31 FINAL: dua tim berjajar berhadapan, spanduk FINAL, Bang Ronal di kursi lipat", { subjek: () => N.lio, lebar: true, teks: [GM(0.3, 9, "FINAL")] },
    (s, t, u) => { final(0, 0, "FINAL"); ramai(t, "diam"); ronalDuduk(t, 0.0, { e: "licik" }); hpR.visible = false; N.ronal.lihat(v3(0, 1, 6));
      BARIS_I.forEach(([n, z], i) => diri(N[n], -0.98, z, P / 2, t + i * 0.3, i % 2 ? "curiga" : "datar", kp(N.kiperA))); BARIS_A.forEach(([n, z], i) => diri(N[n], 0.98, z, -P / 2, t + i * 0.37, i % 2 ? "licik" : "datar", kp(N.lio))); },
    cam([0.0, 0.5, 11.2], [0.05, 1.6, 11.7], [0.0, 1.0, 4.2], [0.0, 1.3, 3.6], 30, 30));
  X("32 Papan skor 1-1, Mbah Kolina meniup peluit & menunjuk titik penalti", { subjek: () => (K.waktu - T0(32) < 0.55 ? null : N.kolina), lebar: true, teks: [LB(0.05, 9, "FINAL <span style='color:#ffd21a'>1 – 1</span>")] },
    (s, t, u) => { final(1, 1, "FINAL"); ramai(t, "kaget"); b.position.copy(B0); const ar = had(2.6, 5.4, 0, 6.6), k = ada(N.kolina, "curiga"); if (s < 0.45) GB.tiup(k, t, 0.3 + s, { asal: [2.6, 5.4], arah: ar }, peluit); else GL.tunjuk(k, t, s - 0.45, { asal: [2.6, 5.4], arah: ar });
      ronalDuduk(t, 0.0, { e: "curiga" }); hpR.visible = false; },
    (s, u) => { const q = papanDepan(1.5), w = ss(u); return { p: q.p.clone().lerp(v3(-0.4, 2.5, 10.6), w), l: q.c.clone().lerp(v3(2.15, 0.9, 5.4), w), mm: lerp(32, 28, w), gg: 0.03 }; });
  X("33 PLOT TWIST: Bang Ronal menyeringai, mengangkat HP yang sama", { m: "sorot", subjek: () => N.ronal, teks: [GM(0.1, 9, "PLOT TWIST")] },
    (s, t, u) => { final(1, 1, "FINAL"); ramai(t, "diam"); anpBelakang(t); ronalDuduk(t, lerp(0.0, 0.55, u), { e: SERINGAI }); N.ronal.setEkspresiLangsung(SERINGAI); N.ronal.lihat(K.CAM()); },
    (s, u) => { const r = kp(N.ronal), a = 1.25 - 0.3, d = lerp(2.1, 1.6, ss(u)); return { p: r.clone().add(v3(Math.sin(a) * d, -0.2, Math.cos(a) * d)), l: r.clone().add(v3(0, -0.16, 0)), mm: 36, gg: 0.04 }; });
  // kilas balik malam: teras rumah Bang Ronal, rekaman Lio diputar berulang
  const gelasK = bd("gelasKopi", (() => { const g = new T3.Group(), kc = new T3.MeshStandardMaterial({ color: new T3.Color("#dfe8ec").convertSRGBToLinear(), roughness: 0.1, transparent: true, opacity: 0.45 }), kopi = mat("#2a170c", 0.4);
    [[0, 0], [0.09, 0.03], [0.04, -0.08], [-0.08, 0.05], [0.17, -0.04]].forEach(([x, z], i) => { const o = new T3.Mesh(new T3.CylinderGeometry(0.032, 0.026, 0.085, 14), kc); o.position.set(x, 0.0425, z); g.add(o); const a = new T3.Mesh(new T3.CylinderGeometry(0.028, 0.025, i < 2 ? 0.02 : 0.01, 14), kopi); a.position.set(x, 0.012, z); g.add(a); }); return g; })());
  const hpM = bd("hpMalam", PP.hp("ulang", 1)), cahayaHP = new T3.PointLight(0xb8d4ff, 0, 1.5, 2); scene.add(cahayaHP); let hpMode = "ulang1";
  const layarM = (m, a) => { const key = m + a; if (key !== hpMode) { hpMode = key; hpM.userData.ganti(m, a); } };
  const MEJA_Z0 = L.meja.position.z, MEJA_G = 0.24, MEJA = () => L.T.meja.clone().add(v3(0, 0, MEJA_G)); // meja teras digeser menjauh: paha Bang Ronal (lebih besar dari Lio) tak menembus meja
  const ronalTeras = (t, e) => { L.meja.position.z = MEJA_Z0 + MEJA_G; const k = ada(N.ronal, e); Gerak.duduk(k, t, { kursi: [L.T.kursi.x, L.T.kursi.z + MAJU], arah: 0, dudukY: 0.44, tDuduk: -5 }); angkatPaha(k, 0.32); k.root.position.y += 0.18; k.root.updateMatrixWorld(true);
    gelasK.visible = true; gelasK.position.copy(MEJA()).add(v3(0.22, 0.585, 0.06)); const h = kp(k), tg = h.clone().add(v3(-0.1, -0.3, 0.3)); tanganKe(k, "R", tg, dek(k, -0.5, 0.35, -0.1), "genggam");
    hpM.visible = true; hpM.position.copy(k.posisi("tanganR")).add(v3(0, 0.085, 0.02)); hpM.lookAt(h); cahayaHP.intensity = 1.6; cahayaHP.position.copy(hpM.position).add(v3(0, 0.03, 0.06)); k.lihat(hpM.position); return k; };
  const MALAM = { w: "malam", m: "malam", isi: 0.35 };
  X("34 Kilas balik malam: teras Bang Ronal, rekaman Lio diputar 1x...12x, gelas kopi menumpuk", Object.assign({ subjek: () => N.ronal, teks: [LB(0.0, 9, "SEMALAM")] }, MALAM),
    (s, t, u) => { layarM("ulang", 1 + Math.min(11, Math.floor(u * 12))); const k = ronalTeras(t, "curiga"); tanganKe(k, "L", MEJA().add(v3(0.0, 0.6, -0.12)), dek(k, 0.5, 0.35, -0.1), "buka"); },
    (s, u) => { const h = kp(N.ronal), hp = hpM.position; return { p: hp.clone().add(v3(lerp(-0.34, -0.28, ss(u)), 0.2, lerp(-0.42, -0.34, ss(u)))), l: hp.clone().add(v3(0.02, 0, 0)), mm: 34, gg: 0.03 }; });
  X("35 Layar dijeda: panah mata Lio -> kiper, jari mengetuk layar, Bang Ronal menyeringai", Object.assign({ subjek: () => (K.waktu - T0(35) < 1.0 ? null : N.ronal) }, MALAM),
    (s, t, u) => { layarM("jeda", 0); const k = ronalTeras(t, s < 1.0 ? "curiga" : SERINGAI); const n = kp(k).sub(hpM.position).normalize(), ket = 0.012 * Math.max(0, Math.sin((s - 0.35) * 18)) * (s > 0.35 && s < 0.95 ? 1 : 0);
      tanganKe(k, "L", s < 0.3 ? hpM.localToWorld(v3(0.16, -0.24, -0.02)).lerp(hpM.localToWorld(v3(0.06, -0.13, 0.03)), ss(s / 0.3)) : hpM.localToWorld(v3(0.06, -0.13, 0.03 + ket)), dek(k, 0.5, 0.4, -0.1), "tunjuk"); if (s >= 1.0) { k.setEkspresiLangsung(SERINGAI); k.lihat(K.CAM()); } },
    (s, u) => { const hp = hpM.position.clone(), h = kp(N.ronal), n = h.clone().sub(hp).normalize(); if (s < 1.0) return { p: hp.clone().addScaledVector(n, lerp(0.21, 0.18, ss(s))).add(v3(-0.03, 0.07, 0)), l: hp.clone().add(v3(0, 0.01, 0)), mm: 36, gg: 0.02 }; const w = ss((s - 1.0) / 0.9); return { p: h.clone().add(v3(0.3, 0.02, lerp(1.6, 1.45, w))), l: h.clone().add(v3(0, 0.1, 0)), mm: 36, gg: 0.02 }; });
  X("36 Dari balik bahu kiper: Bang Ronal berdiri, isyarat 'diam', kiper mengangguk", { subjek: () => N.ronal },
    (s, t, u) => { final(0, 0, "ADU PENALTI"); ramai(t, "diam"); anpBelakang(t); const k = ada(N.ronal, "licik"), ar = had(RONAL.asal[0], RONAL.asal[1], 0, 0.3); GB.sambung(k, s - 0.1, 0.5, () => Gerak.duduk(k, t + 5, { kursi: RONAL.asal, arah: 1.25, dudukY: 0.485, tDuduk: -5 }), () => diri(k, RONAL.asal[0] + Math.sin(1.25) * 0.45, RONAL.asal[1] + Math.cos(1.25) * 0.45, ar, t, "licik")); k.root.updateMatrixWorld(true); const kp0 = kp(N.kiperA); k.lihat(kp0);
      if (s > 0.6) { const w = ss((s - 0.6) / 0.25), bR = k.posisi("lenganR"), d = kp0.clone().sub(bR).setY(0).normalize(); tanganKe(k, "R", bR.clone().addScaledVector(d, 0.42 * w).add(v3(0, -0.12 - 0.06 * Math.abs(Math.sin(s * 9)) * w, 0)), bR.clone().add(v3(0, -0.4, 0)), "buka"); }
      const kp1 = diri(N.kiperA, 0, 0.3, 0, t, "datar", kp(k)); if (s > 0.95) kp1.J.kepala.rotation.x += 0.2 * Math.max(0, Math.sin((s - 0.95) * 11)); },
    (s, u) => { const h = kp(N.kiperA), r = kp(N.ronal); const d = r.clone().sub(h).setY(0).normalize(), sp = v3(d.z, 0, -d.x); return { p: h.clone().addScaledVector(d, -0.75).addScaledVector(sp, 0.36).add(v3(0, 0.04, 0)), l: r.clone().add(v3(0, -0.2, 0)), mm: lerp(58, 62, ss(u)), gg: 0.03 }; });
  // dua gol kilat: penendang Al Nasi Padang gol ke Kurtowo (loncat tapi kalah cepat), teman jabrik gol ke kiper yang disuruh diam
  const KE_A = v3(-1.35, 0.42, 0), KE_J = v3(1.55, 1.45, 0), GOL_B = 0.79;
  X("37 Dua gol kilat, papan 2-2 -> 3-3 -> 4-4", { subjek: () => null, teks: [LB(0, 0.5, "ADU PENALTI 2 – 2"), LB(0.5, 1.05, "ADU PENALTI 3 – 3"), LB(1.05, 9, "ADU PENALTI <span style='color:#ffd21a'>4 – 4</span>")] },
    (s, t, u) => { const a = s < 0.5 ? 2 : s < 1.05 ? 3 : 4; final(a, a, "ADU PENALTI"); ramai(t, "kaget");
      if (s < GOL_B) { const sA = s + 0.75; GB.tendang(ada(N.anp_b, "curiga"), t, sA, { bola: B0, arah: P, ke: KE_A }); gol(sA, GB.T_TENDANG, KE_A, 0.25); const dS = sA - GB.T_TENDANG - 0.04; if (dS < -0.3) siaga(N.kurtowo, t, KX, KZ, "kalem", b.position); else { GB.terbang(ada(N.kurtowo, "kaget"), t, dS, { x0: KX, z: KZ, sisi: -1, bola: v3(-1.05, 1.0, 0.45) }); jagaKepala(N.kurtowo); } }
      else { const sB = s - GOL_B + 0.75; GB.tendang(ada(N.jabrik, "curiga"), t, sB, { bola: B0, arah: P, ke: KE_J }); gol(sB, GB.T_TENDANG, KE_J, 0.25); siaga(N.kiperA, t, KX, KZ, sB < GB.T_TENDANG + 0.1 ? "datar" : "kaget", b.position); } },
    (s, u) => (s < GOL_B ? { p: v3(0.95, 0.5, -1.65), l: v3(-0.3, 0.55, 5.4), mm: 28, gg: 0.04 } : { p: v3(-0.95, 0.55, -1.65), l: v3(0.35, 0.75, 5.4), mm: 28, gg: 0.04 }));
  X("38 Al Nasi Padang gol, Bang Ronal melompat dari kursi, tangan terkepal", { subjek: () => N.ronal },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "kaget"); anpBelakang(t); hpR.visible = false; const k = ada(N.ronal, s < 0.85 ? TEGANG : TAWA), x1 = RONAL.asal[0] + Math.sin(1.25) * 0.45, z1 = RONAL.asal[1] + Math.cos(1.25) * 0.45;
      GB.sambung(k, s - 0.85, 0.35, () => Gerak.duduk(k, t + 5, { kursi: RONAL.asal, arah: 1.25, dudukY: 0.485, tDuduk: -5 }), () => GB.sorak(k, t, s - 0.85, { asal: [x1, z1], arah: 1.25 })); k.setEkspresiLangsung(s < 0.85 ? TEGANG : TAWA); k.lihat(v3(0, 1, 2)); },
    (s, u) => { const r = kp(N.ronal), a = 1.25 - 0.35; return { p: r.clone().add(v3(Math.sin(a) * 2.6, -0.1, Math.cos(a) * 2.6)), l: r.clone().add(v3(0, -0.22, 0)), mm: 34, gg: 0.04 }; });
  const R46 = [-4.7, 4.3], C46 = v3(0.95, 0.32, 2.3);
  X("39 SIUUU: Bang Ronal lompat-putar, mendarat kaki lebar, tangan terbuka ke bawah (low-angle)", { m: "sorot", subjek: () => N.ronal },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "kaget"); const k = ada(N.ronal, TAWA), a1 = Math.atan2(C46.x, C46.z), sel = 0.3 + s * 0.8; GP.selebrasi(k, t, sel, { asal: R46, arah: a1 }); k.root.rotation.y = a1 + 2 * (k.root.rotation.y - a1); k.root.updateMatrixWorld(true); k.setEkspresiLangsung(TAWA); k.lihat(K.CAM());
      [["anp_a", -5.6, 3.6], ["anp_b", -3.85, 3.5], ["anp_c", -4.85, 2.85]].forEach(([n, x, z], i) => GB.sorak(ada(N[n], TAWA), t, s + i * 0.21, { asal: [x, z], arah: had(x, z, R46[0] + C46.x, R46[1] + C46.z) })); },
    () => ({ p: v3(R46[0], 0, R46[1]).add(C46), l: v3(R46[0], 1.25, R46[1]), mm: 28, gg: 0.04 }));

  // ===== DEMO 4: tendangan kelima Bang Ronal, Kurtowo menunggu lalu terbang =====
  // jam duel r = detik sejak adegan 41 dimulai: berdiri kaki lebar (0..R_LARI) -> lari -> tendangan GerakBola (bola disentuh di r = KR)
  const RZ0 = 4.1, R_LARI = 0.95, R_SAMB = 1.7, RV = (RZ0 - 2.18) / (R_SAMB - R_LARI), KR = R_SAMB - 0.3 + GB.T_TENDANG, D_T = 0.7, D_TB = D_T - 0.34; // Kurtowo baru terbang D_TB dtk setelah bola ditendang
  const KO = { x0: KX, z: KZ, sisi: 1 }, dadaK = (k) => { k.root.updateMatrixWorld(true); const a = k.posisi("perut"), h = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld); return a.lerp(h, 0.3).add(v3(0, 0, 0.25)); };
  const TANGKAP = (() => { const k = N.kurtowo; GB.terbang(k, 0, 0.34, Object.assign({ bola: v3(1.6, 1.1, 0.5) }, KO)); return dadaK(k); })();
  const ronalTendang = (t, r, e) => { const k = ada(N.ronal, e || "licik"); kcm.visible = false; const z0 = B0.z + RZ0;
    const pinggang = () => { diri(k, 0, z0, P, t, e || "licik", B0); k.root.updateMatrixWorld(true); const hy = k.posisi("pinggul").y - k.root.position.y + 0.08; for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, dek(k, sx * 0.21, hy, 0.02), dek(k, sx * 0.62, hy + 0.2, -0.12), "genggam"); k.J.dada.rotation.x -= 0.06 + 0.04 * Math.sin(t * 2.4); };
    const lari = () => { Gerak.jalan(k, Math.max(0, r - R_LARI), { asal: [0, z0], arah: P, gaya: "lari", v: RV }); k.lihat(B0); };
    const tend = () => GB.tendang(k, t, r - R_SAMB + 0.3, { bola: B0, arah: P, ke: TANGKAP });
    if (r < R_SAMB) GB.sambung(k, r - R_LARI, 0.18, pinggang, lari); else GB.sambung(k, r - R_SAMB, 0.2, lari, tend); return k; };
  const bolaRonal = (d) => { if (d < 0) b.position.copy(B0); else if (d < D_T) GB.lintas(b, d, [{ t0: 0, t1: D_T, a: B0, b: TANGKAP, h: 0.06 }]); };
  // Kurtowo: berdiri sampai bola ditendang, lalu terbang; tangkap di d = D_T, bola menempel di dada sampai mendarat
  const kurtowoTangkap = (t, d) => { const k = ada(N.kurtowo, d < 0.05 ? "kalem" : d < D_T ? "kaget" : "senang"); if (d < -0.25) { siaga(k, t, KX, KZ, "kalem", b.position); return k; }
    GB.terbang(k, t, Math.max(-0.3, d - D_TB), Object.assign({ bola: TANGKAP }, KO)); k.root.updateMatrixWorld(true); if (d >= D_T) b.position.copy(dadaK(k));
    const w = ss((d - D_T + 0.22) / 0.2); if (w > 0) { const c = b.position.clone(), hip = k.posisi("pinggul"), up = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld).sub(hip).normalize(), n = v3(-up.y, up.x, 0).normalize(); if (n.y < 0) n.negate();
      const sL = k.posisi("lenganL"), sR = k.posisi("lenganR"), [at, bw] = sL.dot(n) > sR.dot(n) ? ["L", "R"] : ["R", "L"];
      for (const [sd, sg] of [[at, 1], [bw, -1]]) { const cur = k.posisi("tangan" + sd), tg = c.clone().addScaledVector(n, sg * 0.12).add(v3(0, 0, 0.02)); tanganKe(k, sd, cur.lerp(tg, w), k.posisi("lengan" + sd).addScaledVector(n, sg * 0.4).add(v3(0, 0, -0.2)), "buka"); } }
    jagaKepala(k); return k; };
  const duel = (t, r) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); const d = r - KR; ronalTendang(t, Math.min(r, KR + 1.0), d > 0.3 ? "kaget" : "licik"); bolaRonal(d); kurtowoTangkap(t, d); };
  const bawaBola = (k, y, z) => { k.root.updateMatrixWorld(true); const c = dek(k, 0, y, z); b.position.copy(c); for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * 0.135, 0.0, -0.01)), dek(k, sx * 0.55, 0.55, -0.2), "buka"); };
  const Z40 = B0.z + 0.36, V40 = 1.05, TJ40 = 1.3;
  X("40 TENDANGAN KE-5: Bang Ronal membawa bola ke titik, menaruh, melepas kacamata, menatap Kurtowo", { subjek: () => N.ronal, teks: [LB(0.1, 9, "TENDANGAN <span style='color:#ffd21a'>KE-5</span>")] },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); siaga(N.kurtowo, t, KX, KZ, "kalem", kp(N.ronal)); const k = ada(N.ronal, "licik"), cy = () => k.posisi("lenganL").y - k.root.position.y - 0.25;
      if (s < TJ40) { Gerak.jalan(k, s, { asal: [0.02, Z40 + V40 * TJ40], arah: P, gaya: "semangat", v: V40 }); bawaBola(k, cy(), 0.27); k.lihat(B0); }
      else if (s < 1.95) { const q = cl((s - TJ40) / 0.65, 0, 1), w = Math.sin(P * q); GerakX.jongkokRaih(k, t, { asal: [0.02, Z40], arah: P, turun: w * 0.85, lihat: B0 }); k.root.updateMatrixWorld(true); const lepas = q > 0.5, y = lerp(cy(), 0.3, ss(q / 0.5));
        if (!lepas) bawaBola(k, y, lerp(0.27, 0.36, ss(q / 0.5))); else { const f = (q - 0.5) * 0.65; b.position.set(B0.x, Math.max(0.125, 0.3 - 4.9 * f * f * 6) + 0.025 * Math.max(0, Math.sin((f - 0.12) * 30)) * (f > 0.12 ? Math.exp(-(f - 0.12) * 12) : 0), B0.z); } }
      else { b.position.copy(B0); diri(k, 0.02, Z40, P, t, "licik", kp(N.kurtowo)); kacamataTangan(k, (s - 1.95) / 0.8, false); k.lihat(kp(N.kurtowo)); } },
    (s, u) => { const q = N.ronal.root.position; if (s < 1.95) return { p: v3(q.x + 0.45, 0.55, q.z + 1.55), l: v3(q.x - 0.05, 0.85, q.z - 2.5), mm: 30, gg: 0.05 }; const h = kp(N.kurtowo), r = kp(N.ronal), d = r.clone().sub(h).setY(0).normalize(), sp = v3(d.z, 0, -d.x); return { p: h.clone().addScaledVector(d, -0.9).addScaledVector(sp, 0.42).add(v3(0, 0.08, 0)), l: r.clone().add(v3(0, -0.12, 0)), mm: 72, gg: 0.03 }; });
  X("41 Ancang-ancang jauh kaki lebar tangan di pinggang, lalu lari kencang", { subjek: () => N.ronal, lebar: true },
    (s, t, u) => { duel(t, s); },
    () => { const q = N.ronal.root.position; return { p: v3(q.x + 2.7, 1.0, q.z - 1.5), l: v3(q.x, 0.82, q.z), mm: 28, gg: 0.05 }; });
  X("42 Makro kaki menghantam bola, garis kecepatan", { subjek: () => N.ronal },
    (s, t, u) => { duel(t, lerp(2.25, 2.78, u)); },
    () => ({ p: B0.clone().add(v3(0.8, 0.14, 0.5)), l: B0.clone().add(v3(-0.05, 0.12, 0.1)), mm: 30, gg: 0.03 }));
  X("43 GERAK LAMBAT: bola melaju, Kurtowo masih berdiri tenang", { m: "sorot", subjek: () => N.kurtowo },
    (s, t, u) => { duel(t, KR + lerp(0.02, 0.16, u)); },
    (s, u) => ({ p: v3(KX + 0.48, 0.95, KZ - lerp(0.78, 0.7, ss(u))), l: b.position.clone().lerp(v3(0, 0.9, 5), 0.3), mm: 38, gg: 0.03 }));
  const D44 = (u) => (u < 0.55 ? lerp(0.16, 0.3, u / 0.55) : lerp(0.3, 0.66, (u - 0.55) / 0.45));
  X("44 Kurtowo menunggu, lalu terbang ke arah bola", { subjek: () => N.kurtowo },
    (s, t, u) => { duel(t, KR + D44(u)); },
    (s, u) => { const q = N.kurtowo.posisi("perut"), w = ss((u - 0.55) / 0.45); return { p: v3(lerp(0.45, 1.25, w), 1.0, 4.1), l: v3(lerp(0.1, q.x * 0.8, w), lerp(0.85, 0.95, w), 0.4), mm: 30, gg: 0.04 }; });
  X("45 KETANGKEP: bola dalam dekapan Kurtowo di udara lalu mendarat", { subjek: () => N.kurtowo },
    (s, t, u) => { duel(t, KR + lerp(0.64, 1.5, u)); },
    () => ({ p: b.position.clone().add(v3(0.45, 0.15, 1.35)), l: b.position.clone(), mm: 36, gg: 0.02 }));
  X("46 High-angle: Bang Ronal terduduk memegang kepala, pemain Al Nasi Padang melongo", { subjek: () => N.ronal, m: "murung", lebar: true },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "kaget"); kcm.visible = false; GB.berlutut(ada(N.ronal, "sedih"), t, 0.95 + s * 0.5, { asal: [0.1, B0.z - 0.3], arah: P }); jagaKepala(N.ronal);
      const q = GB.peluk(ada(N.kurtowo, TAWA), t, 2 + s, { asal: [KX + 0.3, KZ + 0.2], arah: 0 }); if (q) b.position.copy(q);
      [["anp_a", -1.7, 7.4], ["anp_b", 1.75, 7.5], ["anp_c", 2.3, 6.9]].forEach(([n, x, z], i) => { GerakX.gestur(ada(N[n], "kaget"), t + i, "melongo", 1, { asal: [x, z], arah: had(x, z, 0.1, B0.z - 0.3), u: t }); N[n].setEkspresiLangsung("kaget"); }); },
    cam([0.7, 2.9, B0.z - 2.5], [0.66, 3.0, B0.z - 2.6], [0.1, 0.5, B0.z - 0.25], [0.1, 0.5, B0.z - 0.25], 30, 30));

  // ===== DEMO 5: tendangan terakhir Lio, juara, hadiah, penutup =====
  const KE_P = v3(-1.85, 1.62, 0), OPENF = () => ({ bola: B0, arah: AR, jarak: 3.6, ke: KE_P, lihat: kp(N.kiperA) });
  const penaltiF = (sp, t, eLio, eK) => { GP.lioPenalti(ada(N.lio, eLio || (sp < TS ? "kalem" : "senang")), t, sp, OPENF()); siaga(N.kiperA, t, KX, KZ, eK || "curiga", sp < TS ? kp(N.lio) : b.position); if (sp > TS) gol(sp, TS, KE_P, 0.28); else b.position.copy(B0); };
  X("47 Tinggal Lio: menaruh bola di titik, GOL = JUARA, Mbah Kolina angkat peluit", { subjek: () => N.lio, teks: [LB(0.25, 9, "GOL = <span style='color:#ffd21a'>JUARA</span>")] },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); kcm.visible = false; siaga(N.kiperA, t, KX, KZ, "curiga", kp(N.lio)); const w = s < 1.1 ? Math.min(1, 0.35 + s / 0.6) : 1 - ss((s - 1.1) / 0.5), k = ada(N.lio, "kalem");
      const yb = s < 1.0 ? 0.125 + 0.22 * (1 - ss(s / 0.95)) : 0.125; b.position.set(B0.x, yb, B0.z);
      GerakX.jongkokRaih(k, t, { asal: [0.03, B0.z + 0.42], arah: P, turun: w, raih: s < 1.0 ? 1 : 1 - ss((s - 1.0) / 0.2), target: b.position.clone().add(v3(0.0, 0.12, 0.03)), s: "R", bentuk: "genggam", lihat: s < 1.1 ? B0 : kp(N.kiperA) });
      const ar = had(2.6, 5.4, 0, 6.6); GB.tiup(ada(N.kolina, "curiga"), t, 0.35 + s * 0.25, { asal: [2.6, 5.4], arah: ar }, peluit); },
    (s, u) => ({ p: B0.clone().add(v3(lerp(0.55, 0.5, ss(u)), 0.4, lerp(1.6, 1.4, ss(u)))), l: B0.clone().add(v3(-0.1, 0.42, -1.2)), mm: 30, gg: 0.04 }));
  X("48 Lio jalan pelan, sudut sama dengan adegan 1", { subjek: () => N.lio },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); penaltiF(lerp(1.0, 1.8, u), t); },
    cam([0.14, 0.5, 11.35], [0.1, 0.5, 11.05], [-0.32, 0.72, 6.6], [-0.3, 0.74, 6.6], 26, 27));
  const intip = (k) => { k.root.updateMatrixWorld(true); const sk = k.D.skala || 1, R = k.U.kepalaR * sk, c = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld); for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * R * 0.42, -R * 0.05, R * 1.08)), dek(k, sx * 0.45, 0.55, -0.1), "buka"); };
  X("49 Kiper diam tak kepancing; Bang Ronal mengintip dari sela jari", { subjek: () => (K.waktu - T0(49) < 1.2 ? N.kiperA : N.ronal) },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); kcm.visible = false; penaltiF(lerp(1.8, 3.0, u), t, "kalem", "curiga"); anpBelakang(t); const k = ada(N.ronal, TEGANG); Gerak.duduk(k, t + 5, { kursi: RONAL.asal, arah: 1.25, dudukY: 0.485, tDuduk: -5 }); intip(k); k.setEkspresiLangsung(TEGANG); k.lihat(B0); },
    (s, u) => { if (s < 1.2) { const h = kp(N.lio); return { p: h.clone().add(v3(0.42, 0.12, lerp(1.0, 0.85, ss(s / 1.2)))), l: kp(N.kiperA).add(v3(0, -0.1, 0)), mm: 40, gg: 0.04 }; } const r = kp(N.ronal), a = 1.25 - 0.2, d = lerp(1.5, 1.35, ss((s - 1.2) / 0.9)); return { p: r.clone().add(v3(Math.sin(a) * d, -0.06, Math.cos(a) * d)), l: r.clone().add(v3(0, -0.06, 0)), mm: 36, gg: 0.03 }; });
  // penonton menahan napas: ibu menutup mata, anak menggigit kuku
  const tutupMata = (k) => { k.root.updateMatrixWorld(true); const sk = k.D.skala || 1, R = k.U.kepalaR * sk, c = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld); for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * R * 0.3, R * 0.12, R * 1.06)), dek(k, sx * 0.45, 0.6, -0.1), "buka"); };
  const gigitKuku = (k) => { k.root.updateMatrixWorld(true); const sk = k.D.skala || 1, R = k.U.kepalaR * sk, c = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld); tanganKe(k, "R", c.clone().add(rotY(k, -R * 0.05, -R * 0.42, R * 1.05)), dek(k, -0.4, 0.4, -0.1), "genggam"); };
  X("50 Sekampung menahan napas: penonton membeku", { subjek: () => PEN[4].k, lebar: true },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); PEN.forEach((p) => p.k.setEkspresiLangsung(TEGANG)); tutupMata(PEN[1].k); gigitKuku(PEN[4].k); gigitKuku(PEN[5].k); tutupMata(PEN[7].k); penaltiF(lerp(3.0, TS - 1.3, u), t, "kalem", "curiga"); },
    cam([3.1, 1.1, -1.35], [0.4, 1.25, -1.55], [2.2, 1.05, -3.3], [-1.5, 1.05, -3.3], 30, 30));
  X("51 Lio menendang ke pojok atas, kiper tetap diam", { subjek: () => N.lio },
    (s, t, u) => { final(4, 4, "ADU PENALTI"); ramai(t, "diam"); penaltiF(lerp(TS - 1.3, TS + 0.4, u), t, "curiga"); },
    (s, u) => { const w = ss((u - 0.72) / 0.28); return { p: v3(lerp(1.55, 1.9, w), lerp(0.38, 0.9, w), lerp(B0.z + 0.55, B0.z - 0.2, w)), l: B0.clone().add(v3(-0.2, 0.45, 0.55)).lerp(KE_P.clone().add(v3(0.4, -0.3, 0)), w), mm: 28, gg: 0.04 }; });
  X("52 Kilas sekejap: bola sore lewat lubang ban, lalu bola final di jalur yang sama", { subjek: () => null, w: "senja", w2: "siang", wk: (s) => (s < 0.85 ? 0 : 1) },
    (s, t, u) => { if (s < 0.85) { latihan(); banG.visible = true; latih(TS + 0.1 + s, t, KE_BAN); ayunBan(s + 0.1 - 0.55); return; } final(4, 4, "ADU PENALTI"); ramai(t, "diam"); penaltiF(TS + 0.05 + (s - 0.85) * 0.6, t, "senang", "curiga"); },
    cam([-1.0, 1.5, -1.65], [-1.02, 1.52, -1.7], [-1.72, 1.45, 0.7], [-1.72, 1.45, 0.7], 30, 30));
  X("53 GOL: jaring pojok atas bergetar, kiper cuma menoleh", { subjek: () => N.kiperA },
    (s, t, u) => { final(5, 4, "ADU PENALTI"); ramai(t, "kaget"); penaltiF(TS + 0.33 + s * 0.8, t, "senang", "kaget"); },
    cam([-0.85, 1.25, -2.1], [-0.9, 1.28, -2.2], [-1.6, 1.4, -0.4], [-1.6, 1.42, -0.45], 28, 28));
  const KF = bd("konfeti", (() => { const g = new T3.Group(), W = ["#ff4a6a", "#ffd21a", "#3ac8ff", "#7be08a", "#ff9a2a", "#ffffff"], h = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 170; i++) { const m = new T3.Mesh(new T3.PlaneGeometry(0.05, 0.032), new T3.MeshBasicMaterial({ color: warnaT(W[i % 6]), side: T3.DoubleSide, toneMapped: false })); m.userData.r = [h(i, 1), h(i, 2), h(i, 3)]; g.add(m); } polos(g); return g; })());
  const konfeti = (t, c) => { KF.visible = true; KF.children.forEach((m, i) => { const r = m.userData.r, ph = (t * 0.8 + r[0] * 3.4) % 3.4; m.position.set(c.x + (r[1] - 0.5) * 4.5 + Math.sin(t * 2 + i) * 0.15, 3.5 - ph, c.z + (r[2] - 0.5) * 3.6); m.rotation.set(t * 3 + i, t * 2 + i * 0.5, 0); }); };
  const JUARA = v3(0.4, 0, 4.6);
  const angkatPiala = (k, t, x, z, ar, e) => { diri(k, x, z, ar, t, e); k.root.updateMatrixWorld(true); const R = (k.U.kepalaR || 0.2) * (k.D.skala || 1), c = kp(k).add(v3(0, R * 1.6 + 0.32 + 0.04 * Math.sin(t * 7), 0)).add(rotY(k, 0, 0, 0.1)); pialaE.visible = true; pialaE.position.copy(c).add(v3(0, -0.14, 0)); pialaE.rotation.set(0, ar, 0);
    for (const [s, sx] of [["L", 1], ["R", -1]]) tanganKe(k, s, c.clone().add(rotY(k, sx * 0.14, 0.02, 0)), dek(k, sx * 0.9, 1.0, 0.1), "genggam"); jagaKepala(k); };
  X("54 ANDALAN Inter Mie Ayam angkat Piala Kades, konfeti", { m: "sorot", subjek: () => N.lio, lebar: true, teks: [GM(0.3, 9, "JUARA!")] },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; S.piala.visible = false; angkatPiala(ada(N.lio, TAWA), t, JUARA.x, JUARA.z, 0.25, TAWA); N.lio.setEkspresiLangsung(TAWA); konfeti(t, JUARA);
      [["ima_a", -0.55, 4.25], ["ima_b", 1.35, 4.35], ["jabrik", 1.0, 3.75], ["kurtowo", -1.15, 3.85], ["ima_c", -0.15, 3.55]].forEach(([n, x, z], i) => GB.sorak(ada(N[n], TAWA), t, s + i * 0.19, { asal: [x, z], arah: had(x, z, JUARA.x, JUARA.z + 1) }));
      PEN.forEach((p) => { GB.sorak(ada(p.k, "senang"), t, s + p.f, { asal: [p.x, p.z], arah: -p.x * 0.06 }); }); },
    orbit(() => JUARA.clone().add(v3(0, 1.0, 0)), 3.6, 0.15, 0.95, 0.95, 2.6, 28, 0));
  // hadiah: papan cek Rp30.000.000 dipegang panitia & Lio, sapi berpita digiring masuk, Lio menepuk leher sapi
  const sapiH = PP.sapi(), sapiR = bd("sapi", sapiH.root), cek = bd("cek", PP.papanCek()), taliS = bd("taliSapi", new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 6), mat("#d8c89a", 0.9)));
  const aturTali = (a, c) => { taliS.visible = true; const d = c.clone().sub(a); taliS.position.copy(a).addScaledVector(d, 0.5); taliS.scale.set(1, d.length(), 1); taliS.quaternion.setFromUnitVectors(Y, d.normalize()); };
  const C55 = v3(0.4, 0, 4.6), SX = C55.x - 1.95, SZ1 = C55.z - 0.2, SZ0 = SZ1 - 0.85, TS55 = 1.3;
  X("55 Hadiah: papan cek Rp30.000.000, sapi berpita digiring masuk, Lio menepuk leher sapi", { subjek: () => N.lio, lebar: true },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; S.piala.visible = false; konfeti(t, C55);
      const pn = diri(N.panitia, C55.x + 0.66, C55.z, -0.25, t, "senang", K.CAM()), L1 = diri(N.lio, C55.x - 1.36, C55.z, 0.15, t, TAWA, K.CAM());
      cek.visible = true; cek.position.copy(C55).add(v3(-0.35, 0.86, 0.2)); cek.rotation.set(-0.06, 0, 0.02 * Math.sin(t * 2)); cek.updateMatrixWorld(true);
      tanganKe(pn, "R", cek.localToWorld(v3(0.67, 0.06, 0.0)), dek(pn, -0.5, 0.55, -0.2), "genggam"); tanganKe(L1, "L", cek.localToWorld(v3(-0.67, 0.06, 0.0)), dek(L1, 0.5, 0.55, -0.2), "genggam");
      const jalan = s < TS55, sz = jalan ? lerp(SZ0, SZ1, s / TS55) : SZ1; sapiR.visible = true; sapiR.position.set(SX, 0, sz); sapiR.rotation.set(0, 0, 0); sapiH.update(t, s > 1.8 ? { mode: "lenguh", u: (s - 1.8) / 0.8 } : jalan ? { mode: "jalan", u: s } : { mode: "diam" }); sapiR.updateMatrixWorld(true);
      const pg = PEN[6].k; if (jalan) Gerak.jalan(ada(pg, "senang"), s, { asal: [SX - 0.62, SZ0 + 0.1], arah: 0, v: (SZ1 - SZ0) / TS55 }); else diri(pg, SX - 0.62, SZ1 + 0.1, 0.4, t, "senang", kp(L1)); pg.root.updateMatrixWorld(true);
      const hidung = sapiR.localToWorld(v3(0, 1.0, 0.86)); tanganKe(pg, "L", dek(pg, 0.3, 0.8, 0.25), dek(pg, 0.5, 0.5, -0.2), "genggam"); aturTali(pg.posisi("tanganL"), hidung);
      if (s > 1.35) { const tep = sapiR.localToWorld(v3(0.25, 1.0, 0.5)).add(v3(0, 0.035 * Math.abs(Math.sin(t * 9)), 0)); tanganKe(L1, "R", tep, dek(L1, -0.5, 0.5, -0.2), "buka"); L1.lihat(s < 2.0 ? tep : K.CAM()); } },
    (s, u) => { const w = ss(u), c = cek.position.clone(); return { p: c.clone().add(v3(0.05, 0.05, 1.15)).lerp(C55.clone().add(v3(-1.25, 1.2, 3.7)), w), l: c.clone().lerp(C55.clone().add(v3(-1.3, 0.8, 0.1)), w), mm: 30, gg: 0.04 }; });
  X("56 High-angle: Bang Ronal mingkem, memakai lagi kacamata hitam pelan-pelan", { subjek: () => N.ronal, m: "murung" },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; const k = ada(N.ronal, MINGKEM); Gerak.duduk(k, t + 5, { kursi: RONAL.asal, arah: 1.25, dudukY: 0.485, tDuduk: -5 }); k.lihat(v3(0.4, 1, 4.6)); kacamataTangan(k, (s - 0.3) / 1.7, true); k.setEkspresiLangsung(MINGKEM); anpBelakang(t); ["anp_a", "anp_b", "anp_c"].forEach((n) => N[n].setEkspresiLangsung("sedih")); },
    (s, u) => { const h = kp(N.ronal), f = v3(Math.sin(1.25), 0, Math.cos(1.25)); return { p: h.clone().addScaledVector(f, lerp(2.3, 2.05, ss(u))).add(v3(0, 0.55, 0)), l: h.clone().add(v3(0, -0.3, 0)), mm: 32, gg: 0.03 }; });
  X("57 Penonton yang sama kini diam kagum, ada yang tepuk tangan pelan", { subjek: () => PEN[5].k, lebar: true },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; ramai(t, "diam"); PEN.forEach((p, i) => p.k.setEkspresiLangsung(i % 2 ? KAGUM : "kalem")); [1, 6].forEach((i) => tepuk(PEN[i].k, t * 0.45, PEN[i].x, PEN[i].z, -PEN[i].x * 0.06, KAGUM, v3(0, 1, 6))); },
    cam([2.6, 3.4, 1.2], [3.7, 1.25, -0.85], [0.0, 1.0, -3.3], [2.0, 1.15, -3.3], 26, 34));
  X("58 Dari balik bahu Bang Ronal: HP terangkat ke arah Lio, wajah serius", { subjek: () => N.ronal },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; ramai(t, "diam"); angkatPiala(ada(N.lio, TAWA), t, JUARA.x, JUARA.z, -1.0, TAWA); GP.rekam(ada(N.ronal, "datar"), t, s, Object.assign({ duduk: true, lihat: kp(N.lio) }, RONAL), hpR); },
    (s, u) => { const h = kp(N.ronal), f = v3(Math.sin(1.25), 0, Math.cos(1.25)), sp = v3(Math.cos(1.25), 0, -Math.sin(1.25)); return { p: h.clone().addScaledVector(f, -1.2).addScaledVector(sp, -0.78).add(v3(0, 0.12, 0)), l: kp(N.lio).add(v3(0, -0.2, 0)), mm: 40, gg: 0.03 }; });
  // penutup: Bang Ronal diam-diam ikut melangkah jinjit pelan sambil merekam
  const ronalTiru = (t, s) => { const k = ada(N.ronal, KAGUM), x = RONAL.asal[0] + Math.sin(1.25) * 0.5, z = RONAL.asal[1] + Math.cos(1.25) * 0.5, ar = had(x, z, JUARA.x, JUARA.z); GP.jalanNenek(k, t, 0.4 + s, { asal: [x, z], arah: ar }); k.root.updateMatrixWorld(true);
    const R = k.U.kepalaR || 0.2, hd = v3(Math.sin(ar), 0, Math.cos(ar)), sp = v3(Math.cos(ar), 0, -Math.sin(ar)), kep = new T3.Vector3().setFromMatrixPosition(k.J.tengkorak.matrixWorld), titik = kep.clone().addScaledVector(hd, R * 2.4 + 0.34).addScaledVector(sp, -0.24).add(v3(0, -0.2, 0)), siku = kep.clone().addScaledVector(sp, -0.35).add(v3(0, -0.45, 0));
    k.st.tembus = true; TanganX.telapak(k, "R", titik, hd.clone().multiplyScalar(-1).add(v3(0, 0.2, 0)), v3(0, 1, 0), siku, 1); k.tangan("R", "santai", "genggam", 1); k.st.tembus = false; k.root.updateMatrixWorld(true);
    const p = k.posisi("tanganR"); hpR.visible = true; hpR.position.copy(p).addScaledVector(hd, 0.03).add(v3(0, 0.07, 0)); hpR.lookAt(p.clone().addScaledVector(hd, -2)); hpR.rotateY(P); k.lihat(hpR.position); k.setEkspresiLangsung(KAGUM); return { k, hd }; };
  X("59 Layar HP: Lio jalan pelan; Bang Ronal diam-diam ikut melangkah jinjit", { subjek: () => (K.waktu - T0(59) < 0.7 ? null : N.ronal) },
    (s, t, u) => { final(5, 4, "JUARA"); b.visible = false; ramai(t, "diam"); angkatPiala(ada(N.lio, TAWA), t, JUARA.x, JUARA.z, -1.0, TAWA); ronalTiru(t, s); anpBelakang(t); },
    (s, u) => { const hp = hpR.getWorldPosition(v3(0, 0, 0)), k = N.ronal, ar = had(k.root.position.x, k.root.position.z, JUARA.x, JUARA.z), f = v3(Math.sin(ar), 0, Math.cos(ar)), w = ss((u - 0.22) / 0.65); return { p: hp.clone().addScaledVector(f, lerp(0.2, 2.15, w)).add(v3(0, lerp(0.02, -0.2, w), 0)), l: hp.clone().lerp(k.posisi("pinggul").add(v3(0, 0.1, 0)), w * 0.85), mm: lerp(34, 30, w), gg: 0.02 }; });
  // ---------- lipsinkron ----------
  const BARIS = []; KATA.forEach((k) => { const q = BARIS[BARIS.length - 1]; if (q && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_PENALTI }), PENUTUR = [[N.ronal, "ronal"]];
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}"
    + ".ov.gm{top:18%;font:italic 900 min(10vw,5.6vh)/1.05 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.lbl{top:15%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}"
    + ".ov.urut{top:22%;font:800 min(5.2vw,3vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;letter-spacing:.03em;text-shadow:0 .05em .18em rgba(0,0,0,.95)}.ov.urut b{color:#ffd21a}";
  document.head.appendChild(css);
  const KRabs = T0(42) + (KR - 2.25) / (2.78 - 2.25) * (T0(43) - T0(42)), LIOabs = T0(51) + 1.3 / 1.7 * (T0(52) - T0(51));
  // ===== VFX AKSI (vfx-penalti.js): debu, hentakan, serpih rumput, percik jaring, ekor bola, kilau piala, guncang kamera, kilat =====
  const VF = VfxPenalti.buat(K.scene, K.camera), bp = () => b.getWorldPosition(v3()), tnh = (p) => p.setY(0.03), kaki = (k, sd) => () => tnh(k.posisi("kaki" + sd)), duaKaki = (k) => () => tnh(k.posisi("kakiL").add(k.posisi("kakiR")).multiplyScalar(0.5)), lutut = (k) => () => tnh(k.posisi("lututL").add(k.posisi("lututR")).multiplyScalar(0.5));
  const KONTAK_V = B0.clone(), KD_V = v3(0, 0.03, B0.z), MAJU_V = v3(0, 0, -0.5), sampai = (n) => T0(n + 1);
  const tendangVfx = (t, n, B, kuat) => { VF.tambah("kejut", t, KONTAK_V, { besar: B, emas: B >= 0.6, sampai: sampai(n) }); VF.tambah("rumput", t, KD_V, { n: Math.round(10 * kuat), kuat, arah: MAJU_V, sampai: sampai(n) }); VF.tambah("debu", t, KD_V, { besar: 0.45 * kuat, n: 8, arah: MAJU_V, d: 0.8, sampai: sampai(n) }); };
  // demo 1: tendangan Lio + jaring
  VF.tambah("jaring", 23.7, v3(-1.6, 0.54, -0.86), { besar: 1.2, sampai: sampai(14) }); VF.goyang(23.7, 0.45, 0.4);
  tendangVfx(30.57, 17, 0.4, 0.7);
  VF.tambah("jaring", 54.0, v3(-1.77, 1.38, -0.78), { besar: 0.5, sampai: sampai(30) });
  // demo 3: dua gol kilat, SIUUU mendarat
  tendangVfx(65.61, 37, 0.4, 0.8); VF.tambah("jaring", 65.87, v3(-1.37, 0.42, -0.5), { besar: 0.6, sampai: sampai(37) }); VF.goyang(65.87, 0.35, 0.35);
  tendangVfx(66.38, 37, 0.4, 0.8); VF.tambah("jaring", 66.66, v3(1.58, 1.45, -0.55), { besar: 0.6, sampai: sampai(38) }); VF.goyang(66.66, 0.35, 0.35);
  VF.tambah("debu", T0(39) + 0.78, duaKaki(N.ronal), { besar: 1.0, n: 16, d: 0.9 }); VF.tambah("kejut", T0(39) + 0.78, () => tnh(duaKaki(N.ronal)()).setY(0.12), { besar: 0.9 }); VF.goyang(T0(39) + 0.78, 0.7, 0.4);
  // demo 4: lari Ronal (kepul tiap langkah), tendangan keras, Kurtowo melompat, KETANGKEP, mendarat, Ronal berlutut
  for (let i = 0, tt = 74.45; tt < T0(42) - 0.05; i++, tt += 0.19) VF.tambah("debu", tt, kaki(N.ronal, i % 2 ? "R" : "L"), { besar: 0.35, n: 5, d: 0.6, sampai: T0(42) });
  tendangVfx(KRabs, 42, 0.75, 1.3); VF.goyang(KRabs, 0.7, 0.4);
  VF.tambah("debu", 81.31, duaKaki(N.kurtowo), { besar: 0.5, n: 8, d: 0.7, sampai: T0(45) });
  VF.tambah("kejut", 82.47, bp, { besar: 0.8, sampai: T0(46) }); VF.goyang(82.47, 0.9, 0.45);
  VF.tambah("debu", 82.89, () => tnh(N.kurtowo.posisi("pinggul")), { besar: 1.1, n: 16, d: 1.0, sampai: T0(46) }); VF.tambah("rumput", 82.89, () => tnh(N.kurtowo.posisi("pinggul")), { n: 10, kuat: 0.8, sampai: T0(46) }); VF.goyang(82.89, 0.35, 0.3);
  VF.tambah("debu", T0(46) + 0.44, lutut(N.ronal), { besar: 0.55, n: 10, d: 0.9, sampai: T0(47) }); VF.goyang(T0(46) + 0.44, 0.22, 0.3);
  // demo 5: tendangan penentu Lio, GOL, piala berkilau
  tendangVfx(93.11, 51, 0.5, 0.9); VF.goyang(93.11, 0.3, 0.3);
  VF.tambah("jaring", 95.3, v3(-1.9, 1.5, -0.78), { besar: 0.95, sampai: sampai(53) }); VF.tambah("kejut", 95.3, v3(-1.9, 1.5, -0.7), { besar: 0.9, sampai: sampai(53) }); VF.goyang(95.3, 1.0, 0.5);
  VF.tambah("kilau", T0(54), () => pialaE.getWorldPosition(v3()).add(v3(0, 0.2, 0)), { d: T0(55) - T0(54), r: 0.42, n: 8, ikut: true });
  VF.jejak(b, [[22.95, 23.72, 0.12], [30.57, 30.84, 0.12], [42.7, 44.4, 0.12], [46.0, 47.2, 0.12], [51.8, 54.05, 0.12], [65.6, 65.89, 0.1], [66.37, 66.68, 0.1], [KRabs, T0(43), 0.12], [T0(43), T0(44), 0.6], [T0(44), 82.47, 0.3], [93.1, T0(52), 0.12], [T0(52), 95.3, 0.15]]);
  const FLASH = [[KRabs, 0.07], [82.47, 0.12], [95.3, 0.14]];
  SHOT.forEach((sh) => { const c0 = sh.c; sh.c = (s, u) => { const c = VF.guncang(c0(s, u), sh.t + s); K.camera.position.copy(c.p); K.camera.up.set(0, 1, 0); K.camera.lookAt(c.l); K.camera.updateMatrixWorld(); VF.update(sh.t + s); return c; }; });
  const EFEK = [{ t: T0(12) + 0.6, d: T0(13) - T0(12) - 0.6, jenis: "ikon", teks: "✗", di: () => [{ p: B0.clone(), r: 0.22 }], sisi: 1 },
    { t: KRabs - 0.04, d: 0.36, jenis: "garis" }, { t: T0(45) + 0.08, d: T0(46) - T0(45) - 0.1, jenis: "ledak", teks: "KETANGKEP!", di: () => b.position.clone(), geser: [0.1, -0.14], besar: 0.17 },
    { t: KRabs, d: 0.42, jenis: "ledak", teks: "DUG!", di: () => KONTAK_V.clone(), geser: [-0.16, -0.12], besar: 0.12 }, { t: LIOabs - 0.04, d: 0.3, jenis: "garis" }, { t: T0(53) + 0.02, d: T0(54) - T0(53) - 0.05, jenis: "ledak", teks: "GOL!", di: () => KE_P.clone(), geser: [0.12, 0.02], besar: 0.18 }];
  K.mulai({ nama: "PenaltiTarkam", DUR: SHOT.length >= T.length ? DUR : T[SHOT.length], SHOT, KATA, EFEK, LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, env: ["siang", "senja", "senjaUngu", "pagi", "malam"],
    GRADE: { hook: { sat: 1.14, kon: 1.07, suhu: 0.05, exp: 1.0, vig: 0.24 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 1.02, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0.02, exp: 1.0, vig: 0.22 }, sore: { sat: 1.12, kon: 1.06, suhu: 0.08, exp: 1.0, vig: 0.26 }, murung: { sat: 0.88, kon: 1.03, suhu: 0.03, exp: 0.95, vig: 0.38 } },
    flash: FLASH, KUNING: new Set(["PELAN", "NENEK-NENEK", "SEKAMPUNG", "KADES", "RONAL", "NGEREKAM", "NYEBRANG", "KETEBAK", "LONCAT", "KANAN", "KIRI", "DULUAN", "ARAH", "BERHENTI", "NYEMPRIT", "KURTOWO", "LEMAH", "POJOK", "ATAS", "BIRU", "BAN", "KEJANGKAU", "GACOR", "PLOT", "TWIST", "BERKALI-KALI", "DIEM", "SIUUU", "KELIMA", "KENCANG", "KERAS", "KETANGKEP", "SKILL", "ISSUE", "JUARA", "NAPAS", "GOL", "30", "JUTA", "SAPI", "BIG", "DIPELAJARI"]),
    reset(t) { b.visible = true; b.position.copy(B0); b.rotation.set(0.4, 0.6, 0); S.gawang.visible = true; S.gawang.userData.jaring(0, 1, 0); panahMata.visible = false; kipas.visible = false; peluit.visible = false; hpR.visible = false; PEN.forEach((p) => p.hp && (p.hp.visible = false)); S.piala.visible = true; sepL.visible = true; kakiT.visible = false; banG.rotation.x = 0; L.buku.visible = false; L.meja.position.z = MEJA_Z0; pialaE.scale.setScalar(1.9); kcm.visible = true; cahayaHP.intensity = 0; skorPT("PIALA KADES", "INTER MIE AYAM", 0, "AL NASI PADANG", 0); N.lio.root.scale.x = Math.abs(N.lio.root.scale.x); },
    setelahAksi: (t) => S.update(t), awal: 0 });
  const PT = window.PenaltiTarkam; PT.SHOT = PT.SHOT || SHOT; PT.N = N; PT.R = K.R; PT.S = S; PT.DUR = DUR; PT.BENDA = BENDA; PT.K = K; PT.cam = () => K.CAM();
})();
