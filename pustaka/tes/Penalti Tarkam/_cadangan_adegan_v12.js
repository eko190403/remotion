/* PENALTI TARKAM — adegan 9:16 (naskah v12, VO narator vo/vo_penalti_tarkam_v12_final.mp3, 129,5 dtk). Waktu tiap adegan = DAFTAR_ADEGAN.md v1.1 (vo/waktu_adegan.json).
   Set: set-tarkam.js · properti: properti-penalti.js + ../Kiper Diam/properti-bola.js · gerak: gerak-penalti.js (GP) + ../Kiper Diam/gerak-bola.js (GB) — Lab Gerak disetujui 22 Des.
   Cek (dari folder tes): node cek-kamera.js "Penalti Tarkam/Penalti_Tarkam.html" PenaltiTarkam 6 · lembar: node "Penalti Tarkam/lembar-adegan.js" <keluar.jpg> <awal> <akhir> [n] */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.5, ao: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, S = SetTarkam.buat(K), GB = GerakBola, GP = GerakPenalti, PP = PropPenalti, GL = GerakLucu;
  const KATA = window.KATA_PENALTI, DUR = +(KATA[KATA.length - 1][2] + 0.4).toFixed(3);
  const T = [0.0, 1.8, 3.1, 5.3, 6.3, 8.3, 9.1, 10.8, 13.3, 15.2, 16.3, 17.6, 19.4, 20.7, 21.6, 23.4, 25.3, 26.6, 28.4, 30.5, 33.2, 34.7, 37.2, 38.1, 40.3, 41.6, 42.5, 44.6, 46.3, 47.9, 49.1, 49.9, 51.6, 52.9, 53.9, 55.6, 56.7, 58.5, 60.2, 61.2, 63.4, 64.0, 64.9, 66.7, 68.3, 70.3, 71.8, 73.9, 75.1, 77.2, 79.0, 80.8, 83.5, 84.9, 87.5, 89.5, 92.1, 93.6, 95.6, 96.8, 97.5, 99.6, 100.8, 103.5, 106.4, 108.0, 109.7, 112.2, 113.5, 115.3, 116.9, 118.4, 119.9, 121.4, 122.6, 125.2, 127.0, 128.2];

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
  X("15 ANDALAN kiper terbaring, Lio angkat tangan santai", { m: "sorot", subjek: () => N.lio, teks: [GM(0.25, 9, "KIPER NEBAK,<br>LIO NUNGGU")] },
    (s, t, u) => { ramai(t, "kaget"); penalti(TS + 2.2, t); lioSantai(t, s, 0.3, 3.0); GP.kiperDuluan(ada(N.kiperK, "sedih"), t, 3.0, { sisi: 1, bola: BKANAN, x0: KX, z: KZ }); lenganTerbang(N.kiperK, 3.0); N.kiperK.lihat(kp(N.lio)); },
    (s, u) => ({ p: v3(lerp(1.75, 1.2, ss(u)), lerp(0.48, 0.58, ss(u)), lerp(6.5, 6.7, ss(u))), l: v3(0.95, 0.5, 1.5), mm: 30, gg: 0.04 }));
  X("16 TEKNIK NUNGGU KIPER (mundur)", { m: "penjelas", subjek: () => N.lio, lebar: true, teks: [LB(0.1, 9, "TEKNIK <span style='color:#ffd21a'>NUNGGU KIPER</span>"), [0.35, 9, "JALAN <b>→</b> LIRIK <b>→</b> TENDANG", "urut"]] },
    (s, t, u) => { ramai(t, "kaget"); b.visible = false; GP.jalanNenek(ada(N.lio, "kalem"), t, 0.5 + s * 0.8, { asal: [-0.3, 9.6], arah: AR, lihat: kp(N.kiperK) }); diri(N.kiperK, 0.9, 0.5, -0.4, t, "marah", kp(N.lio)); S.gawang.userData.jaring(0, 1, 0); },
    cam([0.8, 1.15, 11.5], [1.4, 1.6, 12.9], [-0.25, 0.82, 8.9], [-0.2, 0.85, 7.9], 30, 30));
  X("17 Kaki kiri mengayun lewat bola tanpa jeda", { sisip: true, teks: [LB(0.1, 9, "BERHENTI = <span style='color:#ff4a3a'>✗</span>")] },
    (s, t, u) => { ramai(t, "diam"); penalti(pen(TS - 0.75, TS + 0.25)(u), t); },
    (s, u) => ({ p: v3(lerp(1.25, 1.1, ss(u)), 0.24, lerp(6.95, 6.75, ss(u))), l: v3(-0.15, 0.22, 6.7), mm: 30, gg: 0.04 }));
  X("18 Mbah Kolina menurunkan peluit, angkat bahu", { subjek: () => N.kolina },
    (s, t, u) => { ramai(t, "diam"); b.position.copy(B0); GP.turunPeluit(ada(N.kolina, s < 1.0 ? "curiga" : "kalem"), t, s * 1.15, { asal: [2.6, 5.4], arah: -2.3 }, peluit); diri(N.lio, -0.3, 8.6, AR, t, "kalem"); },
    orbit(() => kp(N.kolina).add(v3(0, -0.25, 0)), 2.4, -2.3 - 0.55, -2.3 + 0.35, 1.25, 1.35, 36));
  X("19 Teman menyerahkan bola: Lio jadi algojo", { subjek: () => N.lio, teks: [GM(0.45, 9, "ALGOJO")] },
    (s, t, u) => { S.gawang.visible = true; const k = ada(N.ima_a, "senang"); const ser = s < 1.05; if (ser) GL.sodor(k, t, s, { asal: [0.62, 9.05], arah: -P / 2 + 0.55, benda: b, arah2: 0 }); else diri(k, 0.62, 9.05, -P / 2 + 0.55, t, "senang", kp(N.lio));
      const L = ada(N.lio, ser ? "kalem" : "senang"); if (ser) diri(L, -0.62, 9.05, P / 2 - 0.55, t, "kalem", b.position); else { const q = GB.peluk(L, t, 2 + s, { asal: [-0.62, 9.05], arah: P / 2 - 0.55 }); if (q) b.position.copy(q); L.lihat(K.CAM()); }
      TIM.forEach(([n, x, z, a], i) => { GB.sorak(ada(N[n], "senang"), t, s + i * 0.21, { asal: [x, z - 0.8], arah: a }); N[n].lihat(kp(N.lio)); }); },
    (s, u) => ({ p: v3(0.1, lerp(0.7, 1.75, ss(u)), lerp(12.6, 13.6, ss(u))), l: v3(0, lerp(0.75, 0.95, ss(u)), 8.6), mm: lerp(36, 32, ss(u)), gg: 0.05 }));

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

  // ===== DEMO 3: bokek, jaga parkir, daftar, final, kalah, rugi =====
  tk("lioP", "lio_parkir", "Lio (jaga parkir)"); tk("lioF", "lio_flanel", "Lio (flanel)"); tk("kiperA", "kiper_anp", "Kiper Al Nasi Padang");
  const CAT = "Simulasi, hasil bisa beda", catat = (a) => [a, 9, CAT, "catatan"], HIT = (a, h) => [a, 9, h, "hitung"], MERAH = (h) => `<span style="color:#ff5a4a">${h}</span>`;
  // papan skor kapur sendiri (nama tim Penalti Tarkam)
  const skorPT = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const x = c.getContext("2d"), tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 8; let kunci = "";
    S.papan.traverse((o) => { if (o.isMesh && o.geometry.type === "PlaneGeometry") o.material = new T3.MeshStandardMaterial({ map: tx, roughness: 0.95 }); });
    return (judul, A, a, B, bb) => { const k = [judul, A, a, B, bb].join("|"); if (k === kunci) return; kunci = k; const F = "'Comic Sans MS',Arial"; x.fillStyle = "#20342c"; x.fillRect(0, 0, 1024, 640); x.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 40; i++) x.fillRect((i * 263) % 1024, (i * 151) % 640, 160, 30);
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#f4f2e6"; x.font = "900 70px " + F; x.fillText(judul, 512, 70); x.strokeStyle = "rgba(244,242,230,.7)"; x.lineWidth = 6; x.beginPath(); x.moveTo(50, 125); x.lineTo(974, 125); x.stroke();
      [[A, a, "#ffb0d0", 250], [B, bb, "#ffe27a", 460]].forEach(([n, v, w, y]) => { x.textAlign = "left"; x.fillStyle = w; x.font = "900 " + (n.length > 12 ? 62 : 72) + "px " + F; x.fillText(n, 60, y); x.textAlign = "right"; x.fillStyle = "#fff6c8"; x.font = "900 150px " + F; x.fillText(String(v), 966, y); }); tx.needsUpdate = true; }; })();
  skorPT("PIALA KADES", "INTER MIE AYAM", 0, "PERSIKU", 0);
  const spFinal = bd("spFinal", PropBola.spanduk("FINAL", "PIALA KADES", 2.6, 0.72, "#c8302a", "#ffffff")); spFinal.position.set(0, 2.72, -3.84);
  const final = (a, bb, judul) => { spFinal.visible = true; skorPT(judul || "FINAL", "INTER MIE AYAM", a, "AL NASI PADANG", bb); };
  // properti demo 3
  const SAKU = [0, 1, 2, 3, 4, 5].map((i) => bd("saku" + i, new T3.Mesh(new T3.BoxGeometry(0.1, 0.12, 0.014), mat("#f6f3ea", 0.9))));
  const dompet = bd("dompet", (() => { const g = new T3.Group(), m = mat("#6a3e22", 0.7); for (const sx of [-1, 1]) { const h = new T3.Mesh(new T3.BoxGeometry(0.1, 0.085, 0.01), m); h.position.set(sx * 0.05, 0, 0); h.rotation.y = -sx * 0.35; g.add(h); }
    const d = new T3.Mesh(new T3.SphereGeometry(0.034, 12, 8), mat("#4aa83a", 0.6)); d.scale.set(1, 1.6, 0.25); d.position.set(0.045, 0.01, 0.025); d.rotation.z = 0.5; g.add(d); return g; })());
  const amplop = bd("amplop", (() => { const g = new T3.Group(), t = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#f4efe2"; x.fillRect(0, 0, 256, 128); x.strokeStyle = "#b8a478"; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 70); x.lineTo(256, 0); x.stroke(); x.fillStyle = "#c83a2a"; x.font = "900 34px Arial"; x.textAlign = "center"; x.fillText("DAFTAR", 128, 108); const q = new T3.CanvasTexture(c); q.encoding = T3.sRGBEncoding; return q; })();
    const m = new T3.Mesh(new T3.BoxGeometry(0.2, 0.11, 0.006), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? new T3.MeshStandardMaterial({ map: t, roughness: 0.8 }) : mat("#efe8d6", 0.8)))); g.add(m); return g; })());
  const peluit2 = bd("peluit2", PropBola.peluit()), pialaP = bd("pialaP", PP.pialaPlastik()), pialaE = bd("pialaE", PropBola.piala()); pialaP.scale.setScalar(1.7); pialaE.scale.setScalar(1.9);
  const bagan = bd("bagan", PP.papanBagan()), MJ = (x, z) => v3(x, 0, z).applyAxisAngle(Y, -0.45).add(v3(5.3, 0, -0.8)); bagan.position.copy(MJ(0.55, -1.45)); bagan.rotation.y = -0.45;
  const bukuT = bd("bukuT", PropHujan.bukuTutup()); bukuT.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() !== "f4efe0") o.material = mat("#2f5aa8", 0.7); });
  const flap = bd("flap", (() => { const g = new T3.Group(), f = new T3.Mesh(new T3.BoxGeometry(0.185, 0.006, 0.255), [mat("#2f5aa8"), mat("#2f5aa8"), mat("#fbf7ec", 0.9), mat("#2f5aa8", 0.7), mat("#2f5aa8"), mat("#2f5aa8")]); f.position.x = -0.0925; g.add(f); return g; })());
  const MOTOR0 = L.motor.map((m) => [m.position.clone(), m.rotation.y]);
  const BARIS_RUGI = [{ t: "Daftar tim" }, { t: "1.000.000" }], BARIS_RUGI2 = BARIS_RUGI.concat([{ t: "Rugi: -1.000.000", merah: true }]);
  const MALU = { alis: 0.25, alisT: 0.02, miring: -0.25, kelopak: 0.3, pupil: 1, lebar: 1.05, senyum: 0.5, buka: 0.15, gigi: 1, pipi: 0.7 }, TAKUT = { alis: 0.38, alisT: 0.03, miring: -0.35, kelopak: 0.05, pupil: 0.7, lebar: 0.95, senyum: -0.4, buka: 0.18, gigi: 0, pipi: 0 }, KECUT = { alis: 0.2, alisT: 0.02, miring: -0.25, kelopak: 0.35, pupil: 1, lebar: 0.9, senyum: -0.3, buka: 0, gigi: 0, pipi: 0.1 };
  const sakuKosong = (k, i, t, x, z, e) => { diri(k, x, z, 0, t, e || MALU, K.CAM()); k.root.updateMatrixWorld(true); const hy = k.posisi("pahaL").y - k.root.position.y + 0.03;
    [["L", 1], ["R", -1]].forEach(([s, sx], j) => { const q = SAKU[i * 2 + j]; q.visible = true; q.position.copy(dek(k, sx * 0.24, hy - 0.04, 0.05)); q.rotation.set(0, k.root.rotation.y, sx * 0.55); tanganKe(k, s, q.position.clone().add(rotY(k, sx * 0.03, 0.04, 0.03)), dek(k, sx * 0.5, hy + 0.3, -0.2), "cubit"); }); };
  X("31 Teman-teman membalik saku kosong, satu buka dompet isi daun", { subjek: () => N.jabrik },
    (s, t, u) => { latihan(); b.position.set(1.4, 0.125, 9.3); sakuKosong(N.ima_b, 0, t, -0.72, 9.05); sakuKosong(N.ima_c, 1, t + 0.4, 0.72, 9.0); const k = diri(N.jabrik, 0, 9.2, 0, t, MALU, K.CAM()); k.root.updateMatrixWorld(true);
      const c = dek(k, 0, k.posisi("lenganL").y - k.root.position.y - 0.22, 0.26); dompet.visible = true; dompet.position.copy(c); dompet.rotation.set(-0.35, k.root.rotation.y, 0); for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * 0.1, 0, -0.01)), dek(k, sx * 0.5, 0.5, -0.2), "cubit"); },
    cam([0.15, 1.0, 11.9], [0.1, 0.98, 11.6], [0, 0.78, 9.1], [0, 0.78, 9.1], 34, 36));
  // parkiran pasar pagi: motor mundur keluar slot lalu melaju, Lio meniup peluit
  const motorKeluar = (s) => { const m = L.motor[1], [p0] = MOTOR0[1], a = ss(s / 0.75), c = ss((s - 0.7) / 0.5); m.position.set(p0.x + 1.8 * Math.max(0, s - 0.85) ** 1.3 * 2.2, 0, p0.z + 1.15 * a); m.rotation.y = lerp(P / 2, 0, a * 0.55 + c * 0.45); const r = ada(PEN[3].k, "senang"); GerakMotor.duduk(r, m, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.12 }); r.lihat(kp(N.lioP)); };
  X("32 Pagi biru: Lio berompi oranye jaga parkiran pasar, meniup peluit", { subjek: () => N.lioP, w: "pagi", m: "cerah" },
    (s, t, u) => { motorKeluar(s); const k = ada(N.lioP, "senang"); GB.tiup(k, t, 0.1 + s, { asal: [L.T.parkir.x, L.T.parkir.z + 0.6], arah: 0.95 }, peluit2); k.lihat(L.motor[1].position.clone().add(v3(0, 1, 0))); },
    cam([99.3, 0.95, 5.9], [98.95, 1.0, 5.75], [97.0, 0.75, 3.3], [96.9, 0.8, 3.2], 28, 29));
  X("33 Tenda panitia: Lio menyerahkan amplop daftar, papan bagan di belakang", { subjek: () => N.lio, teks: [HIT(0.15, "Rp1.000.000"), catat(0.15)] },
    (s, t, u) => { S.piala.visible = false; bagan.visible = true; bagan.userData.coret(0); const p0 = MJ(0.05, -0.62), q0 = MJ(0.1, 0.82); const pn = diri(N.panitia, p0.x, p0.z, -0.45, t, "senang"); const k = ada(N.lio, "kalem");
      GL.sodor(k, t, 0.25 + s * 0.7, { asal: [q0.x, q0.z], arah: -0.45 + P, benda: amplop, arah2: 0 }); k.root.updateMatrixWorld(true); amplop.position.copy(k.posisi("tanganR")).add(rotY(k, 0.0, 0.025, 0.055)); k.lihat(kp(pn)); pn.lihat(amplop.position); pn.root.updateMatrixWorld(true); tanganKe(pn, "R", amplop.position.clone().add(rotY(pn, -0.04, 0.0, -0.06)), dek(pn, -0.5, 0.6, -0.2), "cubit"); },
    (s, u) => { const h = kp(N.lio), w = ss(u), a = MJ(0.42, -0.25), a2 = MJ(1.05, -0.75); return { p: v3(a.x, 2.1, a.z).lerp(v3(a2.x, 1.28, a2.z), w), l: amplop.position.clone().lerp(h.clone().add(v3(0, -0.28, 0)).lerp(amplop.position, 0.3), w), mm: lerp(34, 30, w), gg: 0.04 }; });
  X("34 Papan bagan sudut tetap: nama tim tercoret, siang-malam berganti", { sisip: true, w: "siang", w2: "malam", wk: (s, u) => 0.5 - 0.5 * Math.cos(u * P * 4), teks: [LB(0.0, 9, "3 BULAN KEMUDIAN")] },
    (s, t, u) => { S.piala.visible = false; bagan.visible = true; bagan.userData.coret(Math.min(6, Math.floor(u * 7.5))); },
    () => { const c = bagan.localToWorld(v3(BAGAN_DX, 1.25, 0)), n = v3(0, 0, 1).applyAxisAngle(Y, -0.45); return { p: c.clone().addScaledVector(n, 2.3).add(v3(0, -0.05, 0)), l: c.clone().add(v3(0, -0.24, 0)), mm: 34, gg: 0.02 }; });
  const BAGAN_DX = 0;
  const BARIS_I = [["lio", 4.4], ["ima_a", 5.15], ["ima_b", 5.9], ["ima_c", 6.65], ["jabrik", 7.4], ["kurtowo", 8.15]], BARIS_A = [["kiperA", 4.8], ["anp_a", 5.55], ["anp_b", 6.3], ["anp_c", 7.05]];
  X("35 FINAL: dua tim berjajar berhadapan, spanduk FINAL, Bang Ronal di kursi lipat", { subjek: () => N.lio, lebar: true, teks: [GM(0.3, 9, "FINAL")] },
    (s, t, u) => { final(0, 0, "FINAL"); ramai(t, "diam"); ronalDuduk(t, 0.0, { e: "licik" }); hpR.visible = false; N.ronal.lihat(v3(0, 1, 6));
      BARIS_I.forEach(([n, z], i) => diri(N[n], -0.98, z, P / 2, t + i * 0.3, i % 2 ? "curiga" : "datar", kp(N.kiperA))); BARIS_A.forEach(([n, z], i) => diri(N[n], 0.98, z, -P / 2, t + i * 0.37, i % 2 ? "licik" : "datar", kp(N.lio))); },
    cam([0.0, 0.5, 11.2], [0.05, 1.6, 11.7], [0.0, 1.0, 4.2], [0.0, 1.3, 3.6], 30, 30));
  const LAWAN = [["PERSIKU", 2, 1], ["GARUDA RT 3", 3, 0], ["KARANG TARUNA", 1, 0], ["BINTANG TIMUR", 2, 1]];
  const papanDepan = (d, y) => { const c = S.papan.localToWorld(v3(0, 1.5, 0)), n = v3(0, 0, 1).applyAxisAngle(Y, 0.5); return { c, p: c.clone().addScaledVector(n, d).add(v3(0, y || 0, 0)) }; };
  X("36 Papan skor kapur berganti-ganti lawan", { sisip: true },
    (s, t, u) => { const i = Math.min(3, Math.floor(u * 4)), q = LAWAN[i]; skorPT("PIALA KADES", "INTER MIE AYAM", q[1], q[0], q[2]); },
    (s, u) => { const q = papanDepan(lerp(2.6, 1.55, ss(u))); return { p: q.p, l: q.c, mm: 32, gg: 0.02 }; });
  const MONTASE = [N.kiperL, N.kiperK, N.penendang];
  X("37 Satu tendangan Lio jelas: kiper turnamen loncat salah arah, bola ke pojok kiri", { subjek: () => N.lio },
    (s, t, u) => { ramai(t, "kaget"); skorPT("PIALA KADES", "INTER MIE AYAM", 1, LAWAN[2][0], 0); penalti(lerp(TS - 0.7, TS + 0.85, u), t, N.kiperL); },
    cam([-1.5, 1.15, 12.4], [-1.35, 1.1, 11.6], [0.25, 0.85, 4.6], [0.0, 0.85, 3.0], 31, 31));
  X("38 Papan skor 1-1, Mbah Kolina meniup peluit & menunjuk titik penalti", { subjek: () => (K.waktu - T[37] < 1.1 ? null : N.kolina), lebar: true, teks: [LB(0.05, 9, "FINAL <span style='color:#ffd21a'>1 – 1</span>")] },
    (s, t, u) => { final(1, 1, "ADU PENALTI"); ramai(t, "diam"); b.position.copy(B0); const ar = had(2.6, 5.4, 0, 6.6), k = ada(N.kolina, "curiga"); if (s < 0.75) GB.tiup(k, t, s, { asal: [2.6, 5.4], arah: ar }, peluit); else GL.tunjuk(k, t, s - 0.75, { asal: [2.6, 5.4], arah: ar });
      ronalDuduk(t, 0.0, { e: "curiga" }); hpR.visible = false; },
    (s, u) => { const q = papanDepan(1.5), w = ss(u); return { p: q.p.clone().lerp(v3(-0.4, 2.5, 10.6), w), l: q.c.clone().lerp(v3(2.15, 0.9, 5.4), w), mm: lerp(32, 28, w), gg: 0.03 }; });
  X("39 Lio jalan pelan, kiper Al Nasi Padang loncat duluan, gol", { subjek: () => N.lio },
    (s, t, u) => { final(1, 1, "ADU PENALTI"); ramai(t, "kaget"); penalti(lerp(TS - 0.35, TS + 0.62, u), t, N.kiperA); },
    cam([2.4, 1.05, 9.2], [2.25, 1.0, 8.9], [-0.4, 0.75, 2.6], [-0.8, 0.75, 1.8], 25, 25));
  X("40 Teman jabrik melangkah ke bola, lutut gemetar, menelan ludah", { subjek: () => N.jabrik, m: "murung" },
    (s, t, u) => { final(2, 2, "ADU PENALTI"); ramai(t, "diam"); diri(N.kiperA, 0.2, 0.4, 0, t, "licik", s < J40 ? kp(N.jabrik) : b.position);
      if (s < J40) { b.position.copy(B0); GP.gemetar(ada(N.jabrik, TAKUT), t, 0.3 + s * 0.6, { asal: [-0.38, 9.7], arah: AR, lihat: B0 }); N.jabrik.st.mulutTambah = 0.1 * Math.max(0, Math.sin(t * 3)); return; }
      GB.tendang(ada(N.jabrik, TAKUT), t, s - J40 + 0.45, { bola: B0, arah: AR, ke: KC40 }); GB.lintas(b, s, [{ t0: J40 + 0.8, t1: J40 + 1.15, a: B0, b: KC40, h: 0.12 }]); },
    (s, u) => { if (s < J40) { const h = kp(N.jabrik), d = v3(Math.sin(AR), 0, Math.cos(AR)); return { p: h.clone().addScaledVector(d, lerp(2.7, 2.45, ss(s / J40))).add(v3(0.25, -0.35, 0)), l: h.clone().add(v3(0, -0.42, 0)), mm: 32, gg: 0.04 }; }
      const w = ss((s - J40) / 1.0); return { p: v3(1.5, 1.15, 11.8).lerp(v3(1.35, 1.1, 11.2), w), l: v3(-0.2, 0.85, 5.6).lerp(v3(-0.1, 0.85, 3.6), w), mm: 25, gg: 0.04 }; });
  const J40 = 1.2, KC40 = v3(0.2, 0.84, 0.66);
  X("41 Makro: bola dalam dekapan kiper Al Nasi Padang", { sisip: true },
    (s, t, u) => { final(2, 2, "ADU PENALTI"); const sp = s - 0.15, q = GB.peluk(ada(N.kiperA, sp < 0 ? "kaget" : "senang"), t, sp, { asal: [0.2, 0.4], arah: 0 }); if (q) { b.visible = true; b.position.copy(q).add(v3(0, 0.03 * Math.max(0, -sp), Math.max(0, -sp) * 14)); D41.copy(q); } },
    (s, u) => ({ p: D41.clone().add(v3(0.22, 0.06, lerp(0.85, 0.7, ss(u)))), l: D41.clone().add(v3(0, 0.04, 0)), mm: 40, gg: 0.02 }));
  const D41 = v3(0.2, 0.84, 0.66);
  X("42 High-angle: Al Nasi Padang menyerbu kiper, teman berlutut, Lio pegang kepala", { subjek: () => N.jabrik, lebar: true, m: "murung" },
    (s, t, u) => { final(2, 3, "ADU PENALTI"); ramai(t, "kaget"); const q = GB.peluk(ada(N.kiperA, "senang"), t, 2 + s, { asal: [0.2, 0.6], arah: 0.2 }); if (q) b.position.copy(q);
      [["anp_a", -0.55, 1.2], ["anp_b", 0.95, 1.05], ["anp_c", 0.3, 1.65]].forEach(([n, x, z], i) => { GB.sorak(ada(N[n], TAWA), t, s + i * 0.23, { asal: [x, z], arah: had(x, z, 0.2, 0.6) }); });
      GB.berlutut(ada(N.jabrik, "sedih"), t, 0.95 + s, { asal: [0.2, 6.3], arah: AR }); jagaKepala(N.jabrik); GB.berlutut(ada(N.lio, "sedih"), t, Math.min(0.62, 0.2 + s), { asal: [-1.05, 7.3], arah: AR - 0.2 }); },
    cam([0.1, 3.4, 9.9], [0.05, 3.55, 10.05], [-0.5, 0.35, 5.4], [-0.5, 0.35, 5.4], 29, 29));
  const angkatPiala = (k, t, x, z, ar, e) => { diri(k, x, z, ar, t, e); k.root.updateMatrixWorld(true); const R = (k.U.kepalaR || 0.2) * (k.D.skala || 1), c = kp(k).add(v3(0, R * 1.6 + 0.32 + 0.04 * Math.sin(t * 7), 0)).add(rotY(k, 0, 0, 0.1)); pialaE.visible = true; pialaE.position.copy(c).add(v3(0, -0.14, 0)); pialaE.rotation.set(0, ar, 0);
    for (const [s, sx] of [["L", 1], ["R", -1]]) tanganKe(k, s, c.clone().add(rotY(k, sx * 0.14, 0.02, 0)), dek(k, sx * 0.9, 1.0, 0.1), "genggam"); jagaKepala(k); };
  const LIO43 = [3.0, 2.6, -0.51];
  X("43 Piala plastik kecil di depan, Al Nasi Padang angkat Piala Kades emas di latar", { subjek: () => N.lio },
    (s, t, u) => { final(2, 3, "ADU PENALTI"); S.piala.visible = false; const k = diri(N.lio, LIO43[0], LIO43[1], LIO43[2], t, KECUT); k.root.updateMatrixWorld(true); const c = dek(k, 0, k.posisi("lenganL").y - k.root.position.y - 0.32, 0.2); pialaP.visible = true; pialaP.position.copy(c); pialaP.rotation.set(0, LIO43[2], 0);
      for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * 0.09, 0.14, 0)), dek(k, sx * 0.5, 0.4, -0.2), "genggam"); k.lihat(K.CAM());
      angkatPiala(ada(N.anp_a, TAWA), t, 4.55, -0.15, 0.6, TAWA); [["anp_b", 3.85, -0.4], ["anp_c", 5.25, 0.35], ["kiperA", 4.3, 0.55]].forEach(([n, x, z], i) => GB.sorak(ada(N[n], TAWA), t, s + i * 0.25, { asal: [x, z], arah: had(x, z, 4.55, -0.15) + (i === 2 ? P : 0) })); },
    (s, u) => { const k = N.lio, w = ss(u); return { p: pialaP.position.clone().add(rotY(k, 0.06, 0.4, 0.8)).lerp(dek(k, 0.15, 0.85, 2.3), w), l: pialaP.position.clone().add(v3(0, 0.36, 0)).lerp(kp(k).add(v3(0, -0.3, 0)), w), mm: 34, gg: 0.04 }; });
  // teras rumah Lio: duduk di kursi plastik, buku catatan, piala plastik di meja
  const lioTeras = (t, e) => { const k = ada(N.lioF, e); Gerak.duduk(k, t, { kursi: [L.T.kursi.x, L.T.kursi.z + MAJU], arah: 0, dudukY: 0.44, tDuduk: -5 }); angkatPaha(k, 0.32); k.root.position.y += 0.18; k.root.updateMatrixWorld(true);
    pialaP.visible = true; pialaP.position.copy(L.T.meja).add(v3(-0.36, 0.585, 0.08)); pialaP.rotation.set(0, 0.3, 0); return k; };
  X("44 Teras sore: lewat bahu Lio, buku catatan 'daftar 1.000.000'", { subjek: () => null, w: "senja", m: "sore", teks: [catat(0.2)] },
    (s, t, u) => { const k = lioTeras(t, "datar"); L.buku.userData.tulis(BARIS_RUGI, 1, ss(u / 0.7)); const bk = L.T.buku; tanganKe(k, "R", bk.clone().add(v3(0.12 + 0.05 * Math.sin(t * 6) * (u < 0.7 ? 1 : 0), 0.03, -0.02)), dek(k, -0.5, 0.3, -0.2), "cubit"); tanganKe(k, "L", bk.clone().add(v3(-0.2, 0.04, -0.06)), dek(k, 0.5, 0.3, -0.2)); k.lihat(bk); },
    (s, u) => { const h = kp(N.lioF); return { p: h.clone().add(v3(lerp(-0.62, -0.56, ss(u)), 0.38, -0.42)), l: L.T.buku.clone().add(v3(0.03, 0, 0.02)), mm: 36, gg: 0.03 }; });
  X("45 Wajah Lio murung, buku ditutup pelan, -1.000.000 merah", { subjek: () => N.lioF, w: "senja", w2: "senjaUngu", wk: () => 0.75, m: "murung", teks: [HIT(0.1, MERAH("−Rp1.000.000")), catat(0.1)] },
    (s, t, u) => { const k = lioTeras(t, "sedih"); const c = ss((s - 1.05) / 0.5), bk = L.T.buku; L.buku.userData.tulis(BARIS_RUGI2, 2, 1);
      if (c > 0) { L.buku.visible = false; bukuT.visible = true; bukuT.position.copy(bk).add(v3(0.095, -0.012, 0)); flap.visible = true; flap.position.copy(bk).add(v3(0, 0.02, 0)); flap.rotation.set(0, 0, -P * c); }
      flap.updateMatrixWorld(true); const tip = c > 0 ? flap.children[0].localToWorld(v3(-0.08, 0.02, 0)) : bk.clone().add(v3(-0.15, 0.03, 0)); tanganKe(k, "R", tip, dek(k, -0.5, 0.3, -0.2)); tanganKe(k, "L", bk.clone().add(v3(0.2, 0.03, -0.04)), dek(k, 0.5, 0.3, -0.2)); k.lihat(bk); k.setEkspresiLangsung("sedih"); },
    (s, u) => { const h = kp(N.lioF); return { p: h.clone().add(v3(0.12, -0.02, lerp(1.4, 1.2, ss(u)))), l: h.clone().add(v3(0, 0.1, 0)), mm: 34, gg: 0.03 }; });
  const R46 = [-4.7, 4.3], C46 = v3(0.95, 0.32, 2.3);
  X("46 Low-angle: Bang Ronal angkat Piala Kades, selebrasi lompat-putar, tetap merekam", { subjek: () => N.ronal },
    (s, t, u) => { final(2, 3, "ADU PENALTI"); S.piala.visible = false; ramai(t, "diam"); const k = ada(N.ronal, TAWA), a1 = Math.atan2(C46.x, C46.z), sel = s * 0.88; GP.selebrasi(k, t, sel, { asal: R46, arah: a1 }); k.root.rotation.y = a1 + 2 * (k.root.rotation.y - a1); k.root.updateMatrixWorld(true);
      const bL = k.posisi("lenganL"), bR = k.posisi("lenganR"); tanganKe(k, "L", bL.clone().add(rotY(k, 0.36, 0.4, 0.14)), bL.clone().add(rotY(k, 0.6, -0.3, -0.3)), "genggam"); pialaE.visible = true; pialaE.position.copy(k.posisi("tanganL")).add(v3(0, PIALA_DY, 0)); pialaE.rotation.set(0, k.root.rotation.y, 0.2);
      tanganKe(k, "R", bR.clone().add(rotY(k, -0.18, -0.05, 0.38)), bR.clone().add(rotY(k, -0.5, -0.4, -0.2)), "genggam"); hpR.visible = true; hpR.position.copy(k.posisi("tanganR")).add(v3(0, 0.06, 0)); hpR.lookAt(hpR.position.clone().add(rotY(k, 0, 0, -1))); k.setEkspresiLangsung(TAWA); k.lihat(K.CAM()); },
    () => ({ p: v3(R46[0], 0, R46[1]).add(C46), l: v3(R46[0], 1.25, R46[1]), mm: 28, gg: 0.04 }));

  // ===== DEMO 4: video ejekan viral jadi kelas penalti =====
  const BOCAH = "abcdefghij".split("").map((c) => tk("b_" + c, "bocah_" + c, "Bocah murid")); tk("emakA", "emak_a", "Emak-emak"); tk("emakB", "emak_b", "Emak-emak");
  const hpJ = bd("hpJ", PP.hp("rec")), motorR = bd("motorR", Properti.motorMatic({ warna: "#1a1a1e" })), papanK = bd("papanK", PP.papanKardus());
  const BOLA_B = [0, 1, 2, 3, 4].map((i) => bd("bolaB" + i, S.bola.clone()));
  const gawangB = bd("gawangB", PropBola.gawang({ W: 4.6 })); { const bs = mat("#9aa2aa", 0.35, { metalness: 0.6 }); gawangB.traverse((o) => { if (o.isMesh && o.material && o.material.map && !o.material.transparent) o.material = bs; }); }
  const besi = () => { gawangB.visible = true; S.gawang.visible = false; };
  const BANGKU = L.T.bangku, ALIS = { alis: -0.42, alisT: 0.05, miring: 0.1, kelopak: 0, pupil: 1, lebar: 1.0, senyum: 0.15, buka: 0.08, gigi: 0, pipi: 0.1 };
  // duduk di bangku warung, menghadap jalan (-Z); teman jabrik menyodorkan HP ke Lio
  const warung = (t, eL, mode, ang, dekatkan) => { const L1 = ada(N.lioF, eL || "curiga"), J = ada(N.jabrik, "senang"); Gerak.duduk(L1, t, { kursi: [BANGKU.x - 0.42, BANGKU.z - 0.215], arah: P, dudukY: 0.52, tDuduk: -5 }); angkatPaha(L1, ANGKAT); Gerak.duduk(J, t + 1, { kursi: [BANGKU.x + 0.42, BANGKU.z - 0.2], arah: P, dudukY: 0.52, tDuduk: -5 }); angkatPaha(J, ANGKAT);
    J.root.updateMatrixWorld(true); L1.root.updateMatrixWorld(true); const h = kp(L1), tg = h.clone().add(v3(0.2, -0.16, -0.32 - 0.05 * (dekatkan || 0))); tanganKe(J, "L", tg.clone().add(v3(0.03, -0.06, 0)), dek(J, 0.6, 0.4, -0.2), "genggam");
    hpJ.visible = true; hpJ.position.copy(tg); hpJ.lookAt(h.clone().add(v3(0, -0.02, 0))); if (mode) hpJ.userData.ganti(mode, ang); L1.lihat(hpJ.position); J.lihat(h); return { L1, J, h }; };
  const hpN = () => v3(0, 0, 1).applyQuaternion(hpJ.quaternion);
  X("47 Warung kopi siang: teman menyodorkan HP, layar rekaman Lio jalan pelan", { subjek: () => null },
    (s, t, u) => { warung(t, "curiga", "rec", 7); },
    (s, u) => { const h = kp(N.lioF); return { p: h.clone().add(v3(lerp(0.5, 0.44, ss(u)), 0.1, 0.55)), l: hpJ.position.clone().add(v3(0.03, 0, 0)), mm: 32, gg: 0.03 }; });
  const VIEWS = ["12 rb", "38 rb", "74 rb", "128 rb", "256 rb"];
  X("48 Layar HP: angka tayangan naik cepat, jempol & hati berhamburan", { sisip: true, teks: [[0.25, 9, "👍 ❤️ 😆", "gm"]] },
    (s, t, u) => { warung(t, "kaget", "fb", VIEWS[Math.min(4, Math.floor(u * 5))]); },
    (s, u) => { const n = hpN(); return { p: hpJ.position.clone().addScaledVector(n, lerp(0.15, 0.115, ss(u))), l: hpJ.position.clone(), mm: 36, gg: 0.02 }; });
  X("49 Layar komentar emak-emak, lalu wajah Lio mengangkat alis", { subjek: () => (K.waktu - T[48] < 0.95 ? null : N.lioF) },
    (s, t, u) => { const o = warung(t, u > 0.5 ? ALIS : "curiga", "komentar"); },
    (s, u) => { const n = hpN(), h = kp(N.lioF); if (u < 0.45) return { p: hpJ.position.clone().addScaledVector(n, lerp(0.2, 0.18, ss(u / 0.45))), l: hpJ.position.clone(), mm: 36, gg: 0.02 }; const w = ss((u - 0.45) / 0.55); return { p: h.clone().add(v3(0.1, -0.05, lerp(-1.25, -1.12, w))), l: h.clone().add(v3(0, -0.08, 0)), mm: 36, gg: 0.02 }; });
  const gandeng = (e, bc, t, sL, x, z0, ar, tJ, eE) => { const E = ada(e, eE || "senang"), jalan = sL < tJ, z = z0 + 0.5 * Math.min(sL, tJ); if (jalan) Gerak.jalan(E, sL, { asal: [x, z0], arah: ar, v: 0.5 }); else diri(E, x, z, ar, t, eE || "senang"); E.root.updateMatrixWorld(true);
    const sp = rotY(E, 1, 0, 0), q = E.root.position.clone().addScaledVector(sp, 0.42); const B = ada(bc, "senang"); if (jalan) Gerak.jalan(B, sL + 0.3, { asal: [x + sp.x * 0.42, z0 - 0.15], arah: ar, v: 0.5 }); else diri(B, q.x, q.z, ar, t + 0.3, "senang"); B.root.updateMatrixWorld(true);
    const c = E.root.position.clone().addScaledVector(sp, 0.21).add(v3(0, B.posisi("lenganR").y - 0.28, 0)); tanganKe(E, "L", c, dek(E, 0.6, 0.6, -0.2)); tanganKe(B, "R", c.clone().add(v3(0, 0.02, 0)), dek(B, -0.5, 0.4, -0.2)); };
  X("50 Komentar terbaca, emak-emak menggandeng bocah datang ke warung", { subjek: () => (K.waktu - T[49] < 1.35 ? null : N.emakA), lebar: true, teks: [[0.1, 9, "“Mas, anak saya<br>diajarin dong”", "lbl"]] },
    (s, t, u) => { warung(t, ALIS, "komentar"); gandeng(N.emakA, BOCAH[0], t, s, BANGKU.x - 0.55, 4.1, 0, 1.6, "senang"); N.emakA.lihat(kp(N.lioF)); },
    (s, u) => { const n = hpN(); if (s < 1.35) return { p: hpJ.position.clone().addScaledVector(n, lerp(0.22, 0.19, ss(s / 1.35))), l: hpJ.position.clone(), mm: 36, gg: 0.03 }; const w = ss((s - 1.35) / 0.45); return { p: v3(BANGKU.x + 2.3, 1.1, 3.0).lerp(v3(BANGKU.x + 2.1, 1.05, 3.3), w), l: v3(BANGKU.x - 0.2, 0.75, 5.4).lerp(v3(BANGKU.x - 0.3, 0.75, 5.6), w), mm: 28, gg: 0.03 }; });
  const PK = v3(-3.4, 0, 9.7);
  X("51 Lio memasang papan kardus KELAS PENALTI di pinggir lapangan", { subjek: () => N.lioF },
    (s, t, u) => { b.position.set(-2.7, 0.125, 9.9); const d = ss((u - 0.1) / 0.55); papanK.visible = true; papanK.position.copy(PK).add(v3(0, 0.3 * (1 - d), 0)); papanK.rotation.set(0, 0.25, 0); papanK.updateMatrixWorld(true); const sb = papanK.localToWorld(v3(0.42, 0, 0.12)), k = diri(N.lioF, sb.x, sb.z, 0.25, t, "senang", K.CAM()); k.root.updateMatrixWorld(true);
      const pl = papanK.localToWorld(v3(0, 0.82, 0)); tanganKe(k, "R", pl.clone().add(rotY(k, 0.03, 0, 0.0)), dek(k, -0.55, 0.45, -0.25), "genggam"); },
    (s, u) => ({ p: PK.clone().add(v3(lerp(1.15, 1.0, ss(u)), 0.75, 2.6)), l: PK.clone().add(v3(0.2, lerp(1.3, 1.4, ss(u)), 0)), mm: 28, gg: 0.04 }));
  // antrean bocah membawa bola sampai jauh, emak-emak di belakang, Bang Ronal lewat naik motor melongo
  const antre = (t, s) => { papanK.visible = true; papanK.position.copy(PK); papanK.rotation.set(0, 0.25, 0); diri(N.lioF, PK.x + 0.55, PK.z - 0.1, -P / 2 + 0.3, t, "senang", kp(BOCAH[0]));
    BOCAH.forEach((k, i) => { const x = PK.x - 0.65 - i * 0.55, z = PK.z + 0.05 + Math.sin(i * 1.7) * 0.08; const bb = Math.abs(Math.sin(t * 3 + i)) * 0.03; diri(k, x, z, P / 2 + Math.sin(i) * 0.15, t + i * 0.4, i % 3 ? "senang" : TAWA, kp(N.lioF)); k.root.position.y += bb;
      if (i % 2 === 0 && i / 2 < 5) { k.root.updateMatrixWorld(true); const bo = BOLA_B[i / 2]; bo.visible = true; const q = dek(k, -0.3, 0.44, 0.2); bo.position.copy(q); bo.scale.setScalar(0.85); tanganKe(k, "R", q.clone().add(v3(0, 0.095, 0)), dek(k, -0.6, 0.6, -0.1), "genggam"); } });
    diri(N.emakA, PK.x - 6.9, PK.z + 0.3, P / 2, t, "senang", kp(N.lioF)); diri(N.emakB, PK.x - 7.6, PK.z + 0.05, P / 2, t + 1, "senang", kp(N.lioF)); };
  const ronalMotor = (t, x, z, ar, e) => { motorR.visible = true; motorR.position.set(x, 0, z); motorR.rotation.set(0, ar, 0); const k = ada(N.ronal, e || "kaget"); GerakMotor.duduk(k, motorR, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.1, toleh: -0.9 }); return k; };
  X("52 Antrean bocah FOMO, emak-emak di belakang, Bang Ronal lewat jalan kaki, berhenti melongo", { subjek: () => BOCAH[0], lebar: true },
    (s, t, u) => { antre(t, s); const k = ada(N.ronal, "datar"), tJ = 1.7, z = PK.z + 1.2, x = -7.3 + 0.75 * Math.min(s, tJ); if (s < tJ) Gerak.jalan(k, s, { asal: [-7.3, z], arah: P / 2, v: 0.75 }); else diri(k, x, z, P / 2 + 0.35, t, "datar", kp(BOCAH[2]));
      k.lihat(kp(BOCAH[2])); if (s > tJ - 0.2) k.setEkspresiLangsung({ alis: -0.3, alisT: 0.05, miring: 0, kelopak: 0, pupil: 0.8, lebar: 1.0, senyum: -0.1, buka: 0.9, gigi: 0, pipi: 0 }); },
    cam([-2.1, 0.95, 12.4], [-2.6, 2.2, 14.6], [-5.0, 0.55, 9.8], [-5.4, 0.55, 9.9], 28, 28));
  X("53 Lio dan bocah merakit gawang besi, ban digantung lagi di pojok atas", { subjek: () => N.lioF, lebar: true },
    (s, t, u) => { besi(); tangga.visible = true; banG.visible = true; banG.rotation.x = 0; b.position.set(0.8, 0.125, 1.6); const k = ada(N.lioF, "senang"), yR = 0.885; diri(k, TX, tanggaZ(yR) + 0.12, P, t, "senang"); k.root.position.y += yR; k.root.updateMatrixWorld(true);
      const g = Math.sin(t * 11) * 0.03; tanganKe(k, "L", v3(BAN_X - 0.12 + g, 1.9, 0.05), dek(k, 0.4, 1.2, -0.1), "genggam"); tanganKe(k, "R", v3(BAN_X + 0.14 - g, 1.93, 0.04), dek(k, -0.4, 1.2, -0.1), "genggam"); k.lihat(v3(BAN_X, 1.88, 0));
      const b1 = diri(BOCAH[1], TX + 0.33, 0.95, P + 0.3, t, "senang"); b1.root.updateMatrixWorld(true); tanganKe(b1, "L", tangga.localToWorld(v3(0.3, 0.55, 0.47)), dek(b1, 0.4, 0.5, -0.2), "genggam"); tanganKe(b1, "R", tangga.localToWorld(v3(-0.3, 0.55, 0.47)), dek(b1, -0.4, 0.5, -0.2), "genggam"); b1.lihat(kp(k));
      GB.sorak(ada(BOCAH[2], TAWA), t, s, { asal: [0.4, 1.3], arah: -0.5 }); diri(BOCAH[3], 2.25, 0.35, -0.6, t, "senang", v3(2.3, 1.0, 0)); },
    cam([2.6, 1.6, 4.2], [3.1, 3.9, 5.4], [-1.0, 1.2, 0.3], [-0.9, 0.9, 0.4], 28, 28));

  // ===== DEMO 5: 40 murid, final kedua, rekap buku, penutup =====
  // 40 murid = 10 rig bocah asli + 30 klon yang menyalin pose rig asal tiap frame
  const KLON = []; for (let j = 0; j < 30; j++) { const src = BOCAH[j % 10], o = src.root.clone(true); o.name = "klon" + j; scene.add(o); BENDA.push(o); const a = [], c = []; src.root.traverse((x) => a.push(x)); o.traverse((x) => c.push(x)); KLON.push({ src, o, a, c }); }
  const salin = (q, x, z, ry) => { const { a, c, o } = q; for (let i = 1; i < a.length; i++) { c[i].position.copy(a[i].position); c[i].quaternion.copy(a[i].quaternion); c[i].scale.copy(a[i].scale); c[i].visible = a[i].visible; } o.visible = true; o.scale.copy(a[0].scale); o.position.set(x, a[0].position.y, z); o.rotation.set(0, ry, 0); };
  const FORM = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) FORM.push([-2.45 + c * 0.7 + (r % 2) * 0.12, 3.6 + r * 0.85]);
  const formasi = (t, s, gerak, geser) => { const g = geser || [0, 0]; for (let n = 0; n < 10; n++) { const [x, z] = FORM[n]; gerak(ada(BOCAH[n], n % 3 ? "datar" : "curiga"), t, s, x + g[0], z + g[1], n); }
    KLON.forEach((q, j) => { const n0 = j % 10, [x0, z0] = FORM[n0], [x, z] = FORM[j + 10], d = BOCAH[n0].root.position.clone().sub(v3(x0 + g[0], 0, z0 + g[1])); salin(q, x + g[0] + d.x, z + g[1] + d.z, BOCAH[n0].root.rotation.y); }); };
  const nenekMaju = (k, t, s, x, z) => GP.jalanNenek(k, t, 0.4 + s, { asal: [x, z], arah: P });
  X("54 Drone: 40 bocah berbaris latihan jalan pelan serempak", { subjek: () => BOCAH[4], lebar: true, teks: [LB(0.2, 9, "<span style='color:#ffd21a'>40</span> MURID")] },
    (s, t, u) => { besi(); banG.visible = true; banG.rotation.x = 0; papanK.visible = true; papanK.position.copy(PK); papanK.rotation.set(0, 0.25, 0); formasi(t, s, nenekMaju); tepuk(ada(N.lioF), t, 0.35, 1.55, 0, "senang", kp(BOCAH[3])); },
    cam([4.4, 6.6, 10.8], [3.6, 7.4, 9.6], [0.0, 0.2, 4.6], [0.0, 0.2, 4.4], 30, 30));
  X("55 Teman jabrik paling tinggi di barisan bocah, menendang lewat ban", { subjek: () => N.jabrik },
    (s, t, u) => { besi(); banG.visible = true; const sT = s < 0.7 ? 0.3 : 0.3 + (s - 0.7) * 1.2; GB.tendang(ada(N.jabrik, s < 0.7 ? MALU : "curiga"), t, sT, { bola: B0, arah: P, ke: KE_BAN }); keBan(b, s, 1.45, 0.45); ayunBan(s - 1.9);
      for (let i = 0; i < 6; i++) { const k = diri(BOCAH[i], 0.05 + (i % 2 ? 0.12 : -0.12), 9.75 + i * 0.55, P, t + i * 0.3, i % 2 ? TAWA : "senang"); k.lihat(kp(N.jabrik)); } },
    () => { const q = N.jabrik.root.position; return { p: v3(q.x + 2.7, 0.85, q.z - 0.7), l: v3(q.x - 0.1, 0.7, q.z + 0.55), mm: 30, gg: 0.04 }; });
  X("56 Final lagi: spanduk FINAL PIALA KADES, papan skor imbang, Mbah Kolina menunjuk titik", { subjek: () => (K.waktu - T[55] < 0.45 ? N.kolina : null), lebar: true, teks: [GM(0.2, 9, "FINAL")] },
    (s, t, u) => { final(1, 1, "FINAL"); ramai(t, "diam"); b.position.copy(B0); const ar = had(2.6, 5.4, 0, 6.6), k = ada(N.kolina, "curiga"); if (s < 0.9) GB.tiup(k, t, s, { asal: [2.6, 5.4], arah: ar }, peluit); else GL.tunjuk(k, t, s - 0.9, { asal: [2.6, 5.4], arah: ar });
      ronalDuduk(t, 0.0, { e: "licik" }); hpR.visible = false; diri(N.kiperA, 0, 0.3, 0, t, "datar", B0); },
    (s, u) => { const q = papanDepan(1.5), w = ss(u); return { p: v3(-0.4, 2.5, 10.6).lerp(q.p, w), l: v3(2.15, 0.9, 5.4).lerp(q.c, w), mm: lerp(28, 32, w), gg: 0.03 }; });
  X("57 Dari balik bahu kiper: Bang Ronal berdiri, isyarat 'diam', kiper mengangguk", { subjek: () => N.ronal },
    (s, t, u) => { final(1, 1, "ADU PENALTI"); ramai(t, "diam"); anpBelakang(t); const k = ada(N.ronal, "licik"), ar = had(RONAL.asal[0], RONAL.asal[1], 0, 0.3); GB.sambung(k, s - 0.1, 0.5, () => Gerak.duduk(k, t + 5, { kursi: RONAL.asal, arah: 1.25, dudukY: 0.485, tDuduk: -5 }), () => diri(k, RONAL.asal[0] + Math.sin(1.25) * 0.45, RONAL.asal[1] + Math.cos(1.25) * 0.45, ar, t, "licik")); k.root.updateMatrixWorld(true); const kp0 = kp(N.kiperA); k.lihat(kp0);
      if (s > 0.6) { const w = ss((s - 0.6) / 0.25), bR = k.posisi("lenganR"), d = kp0.clone().sub(bR).setY(0).normalize(); tanganKe(k, "R", bR.clone().addScaledVector(d, 0.42 * w).add(v3(0, -0.12 - 0.06 * Math.abs(Math.sin(s * 9)) * w, 0)), bR.clone().add(v3(0, -0.4, 0)), "buka"); }
      const kp1 = diri(N.kiperA, 0, 0.3, 0, t, "datar", kp(k)); if (s > 0.95) kp1.J.kepala.rotation.x += 0.2 * Math.max(0, Math.sin((s - 0.95) * 11)); },
    (s, u) => { const h = kp(N.kiperA), r = kp(N.ronal); const d = r.clone().sub(h).setY(0).normalize(), sp = v3(d.z, 0, -d.x); return { p: h.clone().addScaledVector(d, -0.75).addScaledVector(sp, 0.36).add(v3(0, 0.04, 0)), l: r.clone().add(v3(0, -0.2, 0)), mm: lerp(58, 62, ss(u)), gg: 0.03 }; });
  const KE_P = v3(-1.85, 1.62, 0);
  X("58 Kilas ban di gawang latihan, lalu teman jabrik menatap pojok atas", { subjek: () => (K.waktu - T[57] < 0.8 ? null : N.jabrik), sisip: false, w: "senja", w2: "siang", wk: (s) => (s < 0.8 ? 0 : 1) },
    (s, t, u) => { if (s < 0.8) { besi(); banG.visible = true; ayunBan(0.6 + s); diri(N.kurtowo, 0, 0.3, 0, t, "kalem", v3(0, 1, 6)); return; } final(2, 2, "ADU PENALTI"); ramai(t, "diam"); b.position.copy(B0); diri(N.jabrik, -0.25, 8.3, AR, t, "curiga", KE_P); diri(N.kiperA, 0, 0.3, 0, t, "datar", kp(N.jabrik)); },
    (s, u) => { if (s < 0.8) { const w = ss(s / 0.8); return { p: v3(-0.4, 1.45, 2.7).lerp(v3(-1.3, 1.48, 1.0), w), l: KE_BAN.clone(), mm: 32, gg: 0.03 }; } const h = kp(N.jabrik); return { p: h.clone().add(v3(0.32, 0.1, 0.85)), l: KE_P.clone().lerp(h, 0.12), mm: 40, gg: 0.03 }; });
  const PENENDANG5 = ["lio", "jabrik", "ima_a", "ima_b", "ima_c"], C59 = [[v3(-3.6, 1.0, 3.3), v3(-1.1, 1.2, 0.6), 28], [v3(0.95, 0.35, 7.9), v3(-1.1, 1.25, 0.2), 30], [v3(-4.3, 1.4, 2.3), v3(-1.0, 1.15, 0.3), 28], [v3(1.4, 2.8, 9.6), v3(-0.9, 1.0, 0.4), 30], [v3(-0.9, 0.4, 4.1), v3(-1.8, 1.55, 0.0), 30]];
  X("59 Satu tendangan jelas teman jabrik ke pojok atas, kiper diam tak sampai, 5 KALI", { subjek: () => (K.waktu - T[58] < 0.6 ? N.jabrik : null), teks: [GM(0.62, 9, "5× GOL")] },
    (s, t, u) => { final(5, 2, "ADU PENALTI"); ramai(t, "kaget"); GB.tendang(ada(N.jabrik, "curiga"), t, s + T59, { bola: B0, arah: P, ke: KE_P }); gol(s, GB.T_TENDANG - T59, KE_P, 0.24); siaga(N.kiperA, t, 0, 0.3, s < 0.6 ? "datar" : "kaget", b.position); },
    cam([1.15, 1.35, 9.9], [1.0, 1.3, 9.5], [-1.0, 1.0, 1.6], [-1.3, 1.15, 0.6], 26, 26));
  const T59 = 0.75;
  X("60 High-angle: kiper Al Nasi Padang terduduk menoleh ke Bang Ronal", { subjek: () => N.kiperA, m: "murung" },
    (s, t, u) => { final(5, 2, "ADU PENALTI"); b.position.set(-1.9, 0.125, -0.8); const k = ada(N.kiperA); Gerak.bersila(k, t, { asal: [0.35, 0.65], arah: 0.35 }); k.lihat(kp(N.ronal)); k.setEkspresiLangsung({ alis: 0.3, alisT: 0.03, miring: -0.3, kelopak: 0.2, pupil: 0.9, lebar: 0.95, senyum: -0.25, buka: 0.2, gigi: 0, pipi: 0 }); ronalDuduk(t, 0.0, { e: "kaget" }); hpR.visible = false; },
    cam([1.35, 2.5, 2.9], [1.3, 2.6, 2.95], [0.3, 0.35, 0.6], [0.3, 0.35, 0.6], 30, 30));
  const KF = bd("konfeti", (() => { const g = new T3.Group(), W = ["#ff4a6a", "#ffd21a", "#3ac8ff", "#7be08a", "#ff9a2a", "#ffffff"], h = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 170; i++) { const m = new T3.Mesh(new T3.PlaneGeometry(0.05, 0.032), new T3.MeshBasicMaterial({ color: warnaT(W[i % 6]), side: T3.DoubleSide, toneMapped: false })); m.userData.r = [h(i, 1), h(i, 2), h(i, 3)]; g.add(m); } polos(g); return g; })());
  const konfeti = (t, c) => { KF.visible = true; KF.children.forEach((m, i) => { const r = m.userData.r, ph = (t * 0.8 + r[0] * 3.4) % 3.4; m.position.set(c.x + (r[1] - 0.5) * 4.5 + Math.sin(t * 2 + i) * 0.15, 3.5 - ph, c.z + (r[2] - 0.5) * 3.6); m.rotation.set(t * 3 + i, t * 2 + i * 0.5, 0); }); };
  const JUARA = v3(0.4, 0, 4.6);
  X("61 ANDALAN Inter Mie Ayam angkat Piala Kades, konfeti, bocah murid berlari masuk", { m: "sorot", subjek: () => N.lio, lebar: true, teks: [GM(0.3, 9, "JUARA!")] },
    (s, t, u) => { final(5, 2, "JUARA"); S.piala.visible = false; angkatPiala(ada(N.lio, TAWA), t, JUARA.x, JUARA.z, 0.25, TAWA); N.lio.setEkspresiLangsung(TAWA); konfeti(t, JUARA);
      [["ima_a", -0.55, 4.25], ["ima_b", 1.35, 4.35], ["jabrik", 1.0, 3.75], ["kurtowo", -1.15, 3.85], ["ima_c", -0.15, 3.55]].forEach(([n, x, z], i) => GB.sorak(ada(N[n], TAWA), t, s + i * 0.19, { asal: [x, z], arah: had(x, z, JUARA.x, JUARA.z + 1) }));
      for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36, x0 = JUARA.x + Math.sin(a) * 5.0, z0 = JUARA.z + Math.cos(a) * 5.0, ar = had(x0, z0, JUARA.x, JUARA.z); Gerak.jalan(ada(BOCAH[i], TAWA), s + i * 0.07, { asal: [x0, z0], arah: ar, gaya: "lari", v: 1.75 }); }
      PEN.forEach((p) => { GB.sorak(ada(p.k, "senang"), t, s + p.f, { asal: [p.x, p.z], arah: -p.x * 0.06 }); }); },
    orbit(() => JUARA.clone().add(v3(0, 1.0, 0)), 3.6, 0.15, 0.95, 0.95, 2.6, 28, 0));
  const MINGKEM = { alis: 0.15, alisT: 0.01, miring: -0.15, kelopak: 0.35, pupil: 0.9, lebar: 0.7, senyum: -0.25, buka: 0, gigi: 0, pipi: 0 };
  X("62 High-angle: Bang Ronal mingkem, menurunkan HP pelan", { subjek: () => N.ronal, m: "murung" },
    (s, t, u) => { final(5, 2, "JUARA"); GP.rekam(ada(N.ronal, MINGKEM), t, lerp(0.42, 0.02, ss(u)), Object.assign({ duduk: true, lihat: v3(0.4, 1, 4.6) }, RONAL), hpR); N.ronal.setEkspresiLangsung(MINGKEM); anpBelakang(t); ["anp_a", "anp_b", "anp_c"].forEach((n) => N[n].setEkspresiLangsung("sedih")); },
    (s, u) => { const h = kp(N.ronal), f = v3(Math.sin(1.25), 0, Math.cos(1.25)); return { p: h.clone().addScaledVector(f, lerp(2.3, 2.1, ss(u))).add(v3(0, 0.55, 0)), l: h.clone().add(v3(0, -0.3, 0)), mm: 32, gg: 0.03 }; });
  // teras: rekap buku catatan (Piala Kades emas di meja)
  const terasJuara = (t, e) => { const k = lioTeras(t, e); pialaP.visible = false; pialaE.visible = true; pialaE.scale.setScalar(1.15); pialaE.position.copy(L.T.meja).add(v3(-0.38, 0.585, 0.1)); pialaE.rotation.set(0, 0.3, 0); return k; };
  const tulis = (baris, n, q, ling) => L.buku.userData.tulis(baris, n, q, ling || 0), tanganBuku = (k, t, nulis) => { const bk = L.T.buku; tanganKe(k, "R", bk.clone().add(v3(-0.1 - 0.04 * Math.sin(t * 6) * (nulis ? 1 : 0), 0.03, 0.03)), dek(k, -0.5, 0.3, -0.2), "cubit"); tanganKe(k, "L", bk.clone().add(v3(0.2, 0.03, -0.06)), dek(k, 0.5, 0.3, -0.2)); k.lihat(bk); };
  const bukuDekat = (d, dx) => (s, u) => { const bk = L.T.buku; return { p: bk.clone().add(v3((dx || 0) * (u - 0.5), 0.34 + d * (1 - ss(u)) * 0.2, -0.2 - d * (1 - ss(u)) * 0.12)), l: bk.clone().add(v3((dx || 0) * (u - 0.5) * 0.8, 0, 0.01)), mm: 32, gg: 0.02 }; };
  const H1 = [{ t: "Hadiah juara" }, { t: "5.500.000 : 11" }], H2 = H1.concat([{ t: "= 500.000 / orang" }]);
  const K1 = [{ t: "Kelas penalti" }, { t: "40 x 50.000 x 3" }, { t: "= +6.000.000" }], K2 = K1.concat([{ t: "- daftar 1.000.000", merah: true }]), K3 = K2.concat([{ t: "- gawang besi 500.000", merah: true }]), K4 = K3.concat([{ t: "- rugi lama 1.000.000", merah: true }]), K5 = K4.concat([{ t: "SISA 4.000.000" }]);
  const KAOS = "<span style='filter:hue-rotate(115deg) saturate(1.5)'>" + "👕".repeat(11) + "</span>";
  X("63 Teras sore yang sama: lewat bahu Lio, buku catatan, Piala Kades di meja", { subjek: () => null, w: "senja", m: "sore", teks: [catat(0.2)] },
    (s, t, u) => { const k = terasJuara(t, "kalem"); tulis(BARIS_RUGI2, 9, 1); tanganBuku(k, t, false); },
    (s, u) => { const h = kp(N.lioF); return { p: h.clone().add(v3(lerp(-0.62, -0.55, ss(u)), 0.38, -0.42)), l: L.T.buku.clone().add(v3(-0.05, 0.05, 0.02)), mm: 34, gg: 0.03 }; });
  X("64 Buku: 5.500.000 dibagi 11 pemain", { sisip: true, w: "senja", m: "sore", teks: [HIT(0.15, "Rp5.500.000 ÷ 11"), [0.5, 9, KAOS, "urut"], catat(0.15)] },
    (s, t, u) => { const k = terasJuara(t, "datar"); tulis(H1, 1, ss(u / 0.6)); tanganBuku(k, t, u < 0.6); }, bukuDekat(1));
  X("65 Rp500.000 per orang, Lio mengangkat alis kecil", { subjek: () => (K.waktu - T[64] < 1.0 ? null : N.lioF), w: "senja", m: "sore", teks: [HIT(0.15, "Rp500.000"), catat(0.15)] },
    (s, t, u) => { const k = terasJuara(t, u > 0.4 ? ALIS : "datar"); tulis(H2, 2, ss(u / 0.4)); tanganBuku(k, t, u < 0.4); },
    (s, u) => { const bk = L.T.buku, h = kp(N.lioF), w = ss((u - 0.35) / 0.45); return { p: bk.clone().add(v3(0.05, 0.34, -0.2)).lerp(h.clone().add(v3(0.15, -0.02, 1.2)), w), l: bk.clone().add(v3(0, 0, 0.01)).lerp(h.clone().add(v3(0, -0.1, 0)), w), mm: 32, gg: 0.02 }; });
  X("66 Kilas balik pudar: penonton dulu ngakak", { m: "kilas", subjek: () => PEN[6].k, lebar: true },
    (s, t, u) => { ramai(t, "ngakak"); penalti(lerp(2.6, 3.2, u), t); S.gawang.visible = true; },
    cam([2.6, 3.0, 1.0], [3.5, 1.3, -0.7], [0.5, 1.0, -3.3], [1.8, 1.15, -3.3], 28, 32));
  const latihMinggu = (k, t, s, x, z, n) => GP.jalanNenek(k, t, 0.4 + s + (n % 2) * 0.03, { asal: [x, z], arah: P, lihat: v3(x, 0.4, z - 3) });
  X("67 Empat puluh bocah di lapangan Minggu", { subjek: () => BOCAH[4], lebar: true, teks: [HIT(0.15, "<b>40</b> bocah"), catat(0.15)] },
    (s, t, u) => { besi(); banG.visible = true; papanK.visible = true; papanK.position.copy(PK); papanK.rotation.set(0, 0.25, 0); formasi(t, s, latihMinggu); tepuk(ada(N.lioF), t, -2.9, 4.6, 1.2, "senang", kp(BOCAH[3])); },
    cam([0.35, 0.85, 2.3], [0.6, 2.9, 0.4], [0.0, 0.55, 5.0], [0.0, 0.45, 5.3], 30, 28));
  const peti = bd("peti", new T3.Mesh(new T3.BoxGeometry(0.42, 0.42, 0.42), mat("#a8743e", 0.8))), kaleng = bd("kaleng", PP.kalengKas()), uang = bd("uang", Properti.uang({ nominal: 50 })), KP = PK.clone().add(v3(0.85, 0, 0.35));
  X("68 Makro kaleng kas: bocah memasukkan uang", { sisip: true, teks: [HIT(0.1, "× Rp50.000"), catat(0.1)] },
    (s, t, u) => { besi(); papanK.visible = true; papanK.position.copy(PK); papanK.rotation.set(0, 0.25, 0); peti.visible = true; peti.position.copy(KP).add(v3(0, 0.21, 0)); kaleng.visible = true; kaleng.position.copy(KP).add(v3(0, 0.42, 0));
      const k = diri(BOCAH[2], KP.x - 0.05, KP.z + 0.42, P, t, "senang"); k.root.updateMatrixWorld(true); const slot = KP.clone().add(v3(0, 0.53, 0)), tg = slot.clone().add(v3(0, 0.09 * (1 - ss(u / 0.7)), 0.02)); uang.visible = true; uang.position.copy(tg); uang.rotation.set(P / 2, 0, 0); uang.scale.setScalar(0.55); tanganKe(k, "R", tg.clone().add(v3(0, 0.06, 0.02)), dek(k, -0.4, 0.5, -0.2), "cubit"); k.lihat(slot); },
    (s, u) => { const c = KP.clone().add(v3(0, 0.5, 0)); return { p: c.clone().add(v3(0.3, lerp(0.16, 0.12, ss(u)), lerp(0.5, 0.4, ss(u)))), l: c.clone(), mm: 34, gg: 0.02 }; });
  X("69 Buku: 40 × 50.000 × 3 = +6.000.000", { sisip: true, w: "senja", m: "sore", teks: [HIT(0.1, "<span style='color:#7be08a'>+Rp6.000.000</span>"), catat(0.1)] },
    (s, t, u) => { const k = terasJuara(t, "datar"); tulis(K1, 2, ss(u / 0.6)); tanganBuku(k, t, u < 0.6); }, bukuDekat(1));
  X("70 Buku: dikurangi daftar tim -1.000.000", { sisip: true, w: "senja", m: "sore", teks: [HIT(0.1, MERAH("−Rp1.000.000") + " ✉️"), catat(0.1)] },
    (s, t, u) => { const k = terasJuara(t, "datar"); tulis(K2, 3, ss(u / 0.55)); tanganBuku(k, t, u < 0.55); }, bukuDekat(0.4));
  X("71 Buku: dikurangi gawang besi -500.000", { sisip: true, w: "senja", m: "sore", teks: [HIT(0.1, MERAH("−Rp500.000") + " 🥅"), catat(0.1)] },
    (s, t, u) => { const k = terasJuara(t, "datar"); tulis(K3, 4, ss(u / 0.55)); tanganBuku(k, t, u < 0.55); }, bukuDekat(0.3, 0.08));
  X("72 Angka merah lama dicoret", { sisip: true, w: "senja", m: "sore", teks: [HIT(0.1, "<s>" + MERAH("−Rp1.000.000") + "</s>"), catat(0.1)] },
    (s, t, u) => { const k = terasJuara(t, "datar"); tulis(K4, 5, ss(u / 0.4), ss((u - 0.45) / 0.4)); tanganBuku(k, t, true); }, bukuDekat(0.3));
  const PIALA_DY = 0.07, peluk = (k) => { const c = dek(k, 0, k.posisi("lenganL").y - k.root.position.y - 0.17, 0.21); L.buku.position.copy(L.meja.worldToLocal(c.clone())); L.buku.rotation.set(P / 2 - 0.25, 0, P); for (const [sd, sx] of [["L", 1], ["R", -1]]) tanganKe(k, sd, c.clone().add(rotY(k, sx * 0.15, 0, 0.0)), dek(k, sx * 0.45, 0.66, -0.08), "genggam"); };
  X("73 Rp4.000.000, Lio memeluk buku, lega", { subjek: () => (K.waktu - T[72] < 0.8 ? null : N.lioF), w: "senja", m: "sore", teks: [HIT(0.1, "Rp4.000.000"), catat(0.1)] },
    (s, t, u) => { const k = terasJuara(t, SENYUM); tulis(K5, 9, 1); if (u < 0.45) tanganBuku(k, t, false); else peluk(k); k.setEkspresiLangsung(SENYUM); k.lihat(K.CAM()); },
    (s, u) => { const h = kp(N.lioF), w = ss((u - 0.38) / 0.3); return { p: L.T.buku.clone().add(v3(0.05, 0.38, -0.2)).lerp(h.clone().add(v3(0.15, -0.1, 1.3)), w), l: L.T.buku.clone().lerp(h.clone().add(v3(0, -0.2, 0)), w), mm: 32, gg: 0.02 }; });
  X("74 Worth it: Lio mengangkat buku dan Piala Kades, senyum lebar", { subjek: () => N.lioF, w: "senja", m: "sorot" },
    (s, t, u) => { pialaE.scale.setScalar(1.15); const k = diri(N.lioF, 70.34, -0.35, 0, t, TAWA, K.CAM()); k.root.position.y += 0.18; k.root.updateMatrixWorld(true); const w = ss(s / 0.4), bL = k.posisi("lenganL"), bR = k.posisi("lenganR");
      const tL = bL.clone().add(rotY(k, 0.2, lerp(-0.2, 0.42, w), 0.12)), tR = bR.clone().add(rotY(k, -0.2, lerp(-0.2, 0.42, w), 0.12)); tanganKe(k, "L", tL, bL.clone().add(rotY(k, 0.5, -0.3, -0.2)), "genggam"); tanganKe(k, "R", tR, bR.clone().add(rotY(k, -0.5, -0.3, -0.2)), "genggam");
      pialaE.visible = true; pialaE.position.copy(k.posisi("tanganL")).add(v3(0, PIALA_DY, 0)); pialaE.rotation.set(0, 0, 0.15); L.buku.position.copy(L.meja.worldToLocal(k.posisi("tanganR").add(v3(0, 0.06, 0.02)))); L.buku.rotation.set(P / 2, 0, -0.2); tulis(K5, 9, 1); k.setEkspresiLangsung(TAWA); },
    (s, u) => { const h = kp(N.lioF); return { p: h.clone().add(v3(0.25, lerp(-0.62, -0.5, ss(u)), 1.45)), l: h.clone().add(v3(0, 0.12, 0)), mm: 30, gg: 0.03 }; });
  // penutup: Piala Kades U-12, bocah murid jinjit pelan (sudut adegan 1), sekampung diam
  const spU12 = bd("spU12", PropBola.spanduk("PIALA KADES U-12", "TARKAM ANAK ANTARKAMPUNG", 4.7, 0.95, "#ffd21a", "#14204a")); spU12.position.set(0, 3.62, -3.84);
  const BK = BOCAH[0], BKIPER = BOCAH[7], OPENB = () => ({ bola: B0, arah: AR, jarak: 3.0, ke: KIRI, lihat: kp(BKIPER) }), TSB = GP.lioPenalti(BK, 0, 0, OPENB());
  const penaltiB = (sp, t) => { spU12.visible = true; GP.lioPenalti(ada(BK, "datar"), t, sp, OPENB()); if (sp < TSB - 0.4) diri(BKIPER, KX, KZ, 0, t, "curiga", kp(BK)); else { GP.kiperDuluan(ada(BKIPER, "kaget"), t, sp - (TSB - 0.4), { sisi: 1, bola: BKANAN, x0: KX, z: KZ }); lenganTerbang(BKIPER, sp - (TSB - 0.4)); } if (sp > TSB) gol(sp, TSB, KIRI, 0.5); };
  X("75 Piala Kades U-12: bocah murid jinjit pelan ke bola, sudut adegan 1", { subjek: () => BK, teks: [LB(0.2, 9, "PIALA KADES <span style='color:#ffd21a'>U-12</span>")] },
    (s, t, u) => { ramai(t, "diam"); penaltiB(lerp(0.7, 2.5, u), t); },
    cam([0.14, 0.36, 10.6], [0.1, 0.36, 10.3], [-0.3, 0.52, 6.6], [-0.28, 0.54, 6.6], 26, 27));
  X("76 Penonton yang sama kini diam serius, menahan napas", { subjek: () => (K.waktu - T[75] < 0.9 ? PEN[5].k : PEN[7].k), lebar: true },
    (s, t, u) => { ramai(t, "diam"); PEN.forEach((p, i) => p.k.setEkspresiLangsung(i % 2 ? "datar" : "curiga")); penaltiB(lerp(2.5, 3.1, u), t); },
    cam([2.6, 3.4, 1.2], [3.7, 1.25, -0.85], [0.0, 1.0, -3.3], [2.0, 1.15, -3.3], 26, 34));
  const hpG = bd("hpG", PP.hp("gol")), KAGUM = { alis: -0.22, alisT: 0.03, miring: 0, kelopak: 0, pupil: 1, lebar: 0.95, senyum: 0.3, buka: 0.08, gigi: 0, pipi: 0.2 };
  X("77 Dari balik bahu Bang Ronal: HP terangkat, wajah serius", { subjek: () => N.ronal },
    (s, t, u) => { ramai(t, "diam"); penaltiB(lerp(3.1, 3.7, u), t); GP.rekam(ada(N.ronal, "datar"), t, s, Object.assign({ duduk: true, lihat: v3(0, 0.6, 7) }, RONAL), hpG); },
    (s, u) => { const h = kp(N.ronal), f = v3(Math.sin(1.25), 0, Math.cos(1.25)), sp = v3(Math.cos(1.25), 0, -Math.sin(1.25)); return { p: h.clone().addScaledVector(f, -1.35).addScaledVector(sp, -0.5).add(v3(0, 0.22, 0)), l: h.clone().addScaledVector(f, 4).add(v3(0, -0.6, 0)), mm: 40, gg: 0.03 }; });
  X("78 Layar HP: bocah gol; Bang Ronal mengangguk pelan, kali ini serius", { subjek: () => (K.waktu - T[77] < 0.6 ? null : N.ronal) },
    (s, t, u) => { ramai(t, "diam"); penaltiB(3.7 + s, t); const k = ada(N.ronal, KAGUM); GP.rekam(k, t, 1 + s, Object.assign({ duduk: true, lihat: v3(0, 0.6, 7) }, RONAL), hpG); const w = ss((u - 0.35) / 0.3); k.J.kepala.rotation.x += 0.16 * Math.max(0, Math.sin((s - 0.4) * 8)) * w; k.setEkspresiLangsung(KAGUM); anpBelakang(t); },
    (s, u) => { const hp = hpG.getWorldPosition(v3(0, 0, 0)), h = kp(N.ronal), f = v3(Math.sin(1.25), 0, Math.cos(1.25)), w = ss((u - 0.25) / 0.6); return { p: hp.clone().addScaledVector(f, lerp(0.2, 1.35, w)).add(v3(0, lerp(0.02, 0.12, w), 0)), l: hp.clone().lerp(h.clone().add(v3(0, -0.12, 0)), w * 0.7), mm: 34, gg: 0.02 }; });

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
  const K37 = T[36] + 0.7 / 1.55 * (T[37] - T[36]), K59 = T[58] + GB.T_TENDANG - T59;
  const EFEK = [{ t: T[11] + 0.6, d: T[12] - T[11] - 0.6, jenis: "ikon", teks: "✗", di: () => [{ p: B0.clone(), r: 0.22 }], sisi: 1 },
    { t: K37 - 0.04, d: 0.42, jenis: "garis" }, { t: K37 + 0.5, d: T[37] - K37 - 0.5, jenis: "ledak", teks: "GOL!", di: () => KIRI.clone(), geser: [0.08, -0.12], besar: 0.2 },
    { t: K59 - 0.04, d: 0.3, jenis: "garis" }, { t: K59 + 0.24, d: T[59] - K59 - 0.24, jenis: "ledak", teks: "GOL!", di: () => KE_P.clone(), geser: [0.12, 0.02], besar: 0.18 }];
  K.mulai({ nama: "PenaltiTarkam", DUR: SHOT.length >= T.length ? DUR : T[SHOT.length], SHOT, KATA, EFEK, LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, env: ["siang", "senja", "senjaUngu", "pagi", "malam"],
    GRADE: { hook: { sat: 1.14, kon: 1.07, suhu: 0.05, exp: 1.0, vig: 0.24 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 1.02, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0.02, exp: 1.0, vig: 0.22 }, sore: { sat: 1.12, kon: 1.06, suhu: 0.08, exp: 1.0, vig: 0.26 }, murung: { sat: 0.88, kon: 1.03, suhu: 0.03, exp: 0.95, vig: 0.38 } },
    KUNING: new Set(["PELAN", "NENEK", "SEKAMPUNG", "KADES.", "RONAL,", "NGEREKAM.", "NYEBRANG", "KETEBAK.", "LONCAT", "KANAN,", "KIRI.", "NEBAK,", "NUNGGU!", "NUNGGU", "KIPER.", "BERHENTI,", "NYEMPRIT.", "ALGOJO", "KURTOWO,", "LEMAH", "POJOK", "ATAS", "BIRU", "BAN", "KEJANGKAU", "GACOR", "FACEBOOK.", "EMAK", "-EMAK", "FOMO", "BESI.", "40", "GRATIS.", "DIEM.", "POJOK", "SKILL", "ISSUE", "MINGKEM", "500", "6", "4", "WORTH", "PARAH", "U12", "SERIUS"]),
    reset(t) { b.visible = true; b.position.copy(B0); b.rotation.set(0.4, 0.6, 0); S.gawang.visible = true; S.gawang.userData.jaring(0, 1, 0); panahMata.visible = false; kipas.visible = false; peluit.visible = false; hpR.visible = false; PEN.forEach((p) => p.hp && (p.hp.visible = false)); S.piala.visible = true; sepL.visible = true; kakiT.visible = false; banG.rotation.x = 0; L.buku.visible = true; S.gawang.visible = true; BOLA_B.forEach((o) => o.scale.setScalar(1)); BOCAH.forEach((k) => (k.root.scale.x = Math.abs(k.root.scale.x))); pialaE.scale.setScalar(1.9); L.buku.position.set(0.08, 0.585, 0.04); L.buku.rotation.set(0, P, 0); MOTOR0.forEach(([q, r], i) => { L.motor[i].position.copy(q); L.motor[i].rotation.y = r; }); skorPT("PIALA KADES", "INTER MIE AYAM", 0, "PERSIKU", 0); N.lio.root.scale.x = Math.abs(N.lio.root.scale.x); },
    setelahAksi: (t) => S.update(t), awal: 0 });
  const PT = window.PenaltiTarkam; PT.SHOT = PT.SHOT || SHOT; PT.N = N; PT.R = K.R; PT.S = S; PT.DUR = DUR; PT.BENDA = BENDA; PT.K = K; PT.cam = () => K.CAM();
})();
