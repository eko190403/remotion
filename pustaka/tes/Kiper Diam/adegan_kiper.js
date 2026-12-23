/* KIPER DIAM — adegan final 9:16 (naskah v2). Waktu shot dikunci ke kata VO (vo/kata.json -> kata-kiper.js). Gerak: gerak-bola.js (Lab Gerak disetujui 19 Des). Set: set-lapangan.js.
   Dari folder tes: node cuplik.js "Kiper Diam/Kiper_Diam.html" KiperDiam <detik...>  ·  node cek-kamera.js "Kiper Diam/Kiper_Diam.html" KiperDiam 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.5, ao: 0 } }), { v3, scene, T3 } = K, P = Math.PI, S = SetLapangan.buat(K), GB = GerakBola, GL = GerakLucu, { ss, lerp, T_TENDANG: TK, T_TEPIS: TT, T_JATUH: TJ } = GB, N = {};
  [["bejo", "Bejo"], ["bejo_kotor", "Bejo kotor"], ["kapten_mandi", "Kapten"], ["mandi_a", "Mandi A"], ["mandi_b", "Mandi B"], ["raka_bola", "Raka"], ["celana_a", "Celana A"], ["celana_b", "Celana B"], ["pelatih_celana", "Pelatih"], ["wasit", "Wasit"]].forEach(([n, l]) => { N[n] = K.tk(n); N[n].D.label = l; });
  const PEN = [["warga_peci", -5.7, -3.35], ["warga_ibu_biru", -4.6, -3.2], ["warga_pemuda", -3.6, -3.4], ["warga_sarung", -2.5, -3.25], ["anak_hijau", -1.6, -3.05], ["warga_caping", 1.8, -3.3], ["warga_ibu_ungu", 2.9, -3.2], ["warga_topi", 4.35, -3.4], ["warga_kakek", 5.3, -3.25], ["anak_oranye", 0.7, -3.05]].map(([n, x, z], i) => ({ k: K.tk(n), n, x, z, f: i * 1.3, i })), W = {};
  PEN.forEach((p) => (W[p.n] = p.k));
  const CP = GB.Ciprat(scene), peluit = PropBola.peluit(); scene.add(peluit); let CIP = [], tC = 0;
  const TP = S.T.titikPutih, B0 = v3(0, 0.125, TP.z), AR = P - 0.3, b = S.bola, kanan = v3(1.05, 1.3, 0), BT = v3(1.82, 1.56, 0.44), KA = [0, 0.18], KG = [-0.2, 0.18];
  const kp = (k) => k.posisi("kepala"), had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // laju waktu: titik [detik shot, detik gerak] -> gerak lambat/cepat
  const laju = (s, Q) => { for (let i = 0; i + 1 < Q.length; i++) if (s < Q[i + 1][0]) return lerp(Q[i][1], Q[i + 1][1], Math.max(0, (s - Q[i][0]) / (Q[i + 1][0] - Q[i][0]))); const a = Q[Q.length - 2], z = Q[Q.length - 1]; return z[1] + (s - z[0]) * (z[1] - a[1]) / (z[0] - a[0]); };
  const ada = (k, e) => { k.root.visible = true; if (e) k.setEkspresiLangsung(e); return k; };
  const diri = (k, x, z, arah, t, e, lihat) => { Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); ada(k, e); if (lihat) k.lihat(lihat); return k; };
  const TERIAK = { alis: 0.45, alisT: -0.005, miring: 0, kelopak: 0.15, pupil: 0.8, lebar: 0.95, senyum: -0.35, buka: 0.95, gigi: 1, pipi: 0 };
  const CEMOOH = { alis: 0.1, alisT: 0.01, miring: 0.5, kelopak: 0.35, pupil: 0.9, lebar: 0.9, senyum: 0.7, buka: 0.6, gigi: 1, pipi: 0.4 };

  // ---------- penonton: mode "nonton" | "cemooh" | "kaget" | "sorak" ----------
  // dari = mode sebelumnya, s = detik sejak berganti (pergantian sikap halus, tidak meloncat 1 frame)
  const ramai = (t, mode, s, o) => PEN.forEach((p) => { o = o || {}; if (o.tanpa && o.tanpa.includes(p.n)) return; const q = { asal: [p.x, p.z], arah: -p.x * 0.07 }; ada(p.k);
    const A = (m, v) => { if (m === "sorak") { GB.sorak(p.k, t, v, q); return "senang"; } if (m === "kaget") { GerakX.gestur(p.k, t + p.f, "melongo", 1, q); return "kaget"; } if (m === "cemooh" && p.i % 2) { GB.corong(p.k, t + p.f, 1 + (t + p.f) % 50, q); return CEMOOH; } Gerak.diam(p.k, t + p.f, q); return m === "cemooh" ? "senang" : ["datar", "curiga", "kalem"][p.i % 3]; };
    let e; if (o.dari) { const u = s - p.i % 4 * 0.06; GB.sambung(p.k, u, 0.3, () => (e = A(o.dari, 0)), () => (e = A(mode, u))); if (u > 0.04 && u < 0.3) e = A_ekspresi(mode, p); } else e = A(mode, (s || 0) + p.i % 4 * 0.17); p.k.setEkspresiLangsung(e); });
  // rapat: penonton berdesakan dua baris di belakang tali (momen puncak), lalu posisi semula dikembalikan
  const RP = { anak_hijau: [-0.38, -3.0], anak_oranye: [0.4, -3.0], warga_pemuda: [-1.0, -3.1], warga_ibu_ungu: [1.05, -3.1], warga_sarung: [-0.62, -3.6], warga_caping: [0.0, -3.65], warga_topi: [0.68, -3.6], warga_peci: [-1.4, -3.65], warga_kakek: [1.45, -3.65], warga_ibu_biru: [-1.75, -3.1] };
  const rapat = (f) => { const q = PEN.map((p) => [p.x, p.z]); PEN.forEach((p) => ([p.x, p.z] = RP[p.n])); f(); PEN.forEach((p, i) => ([p.x, p.z] = q[i])); };
  // serbu: lari dari (x0,z0) ke (x,z) selama tS detik lalu melompat bersorak
  const serbu = (k, s, t, x, z, x0, z0, tS) => { ada(k, "senang"); const a = had(x0, z0, x, z), j = Math.hypot(x - x0, z - z0), o = { asal: [x, z], arah: x > 0 ? -0.5 : 0.5 }; GB.sambung(k, s - tS, 0.22, () => Gerak.jalan(k, Math.min(s, tS), { asal: [x0, z0], arah: a, gaya: "lari", v: j / tS / Gerak.ukuranK(k, {}).skalaKaki }), () => GB.sorak(k, t, s - tS, o)); k.setEkspresiLangsung("senang"); };
  const A_ekspresi = (m, p) => (m === "sorak" ? "senang" : m === "kaget" ? "kaget" : ["datar", "curiga", "kalem"][p.i % 3]);
  // ---------- pemain lain di lapangan: selalu ada di tempat tetap (kontinuitas) ----------
  const POS = { kapten_mandi: [-2.9, 3.4], mandi_a: [-3.9, 4.0], mandi_b: [-4.3, 2.9], celana_a: [4.6, 6.0], celana_b: [5.2, 6.9], raka_bola: [4.2, 7.4], pelatih_celana: [5.8, 4.4], wasit: [2.6, 5.4] };
  const pemain = (t, tanpa) => Object.keys(POS).forEach((n, i) => { if (tanpa && tanpa.includes(n)) return; const [x, z] = POS[n]; diri(N[n], x, z, had(x, z, 0, 1.2), t + i * 0.9, /mandi/.test(n) ? "sedih" : n === "wasit" ? "kalem" : "datar", v3(0, 1.1, 0.3)); });
  const bejo = (t, e, asal) => diri(N.bejo, ...(asal || KA), 0, t, e || "datar");

  // gol: bola -> gawang -> jaring menonjol -> jatuh ; tR = saat ditendang
  const gol = (s, tR, ke, dur) => { const n = v3(ke.x * 1.03, ke.y, -0.98 + ke.y * 0.1), lt = v3(n.x, 0.125, -0.75), t1 = tR + dur, t2 = t1 + dur * 0.15; GB.lintas(b, s, [{ t0: tR, t1, a: B0, b: ke, h: 0.22 }, { t0: t1, t1: t2, a: ke, b: n }, { t0: t2, t1: t2 + 0.42, a: n, b: lt }, { t0: t2 + 0.42, t1: t2 + 0.85, a: lt, b: v3(n.x, 0.125, -0.45), h: 0.12 }]); const u = s - t1; S.gawang.userData.jaring(n.x, n.y, u > 0 ? 0.42 * ss(u / 0.09) * Math.exp(-Math.max(0, u - 0.09) * 3.2) * (1 + 0.25 * Math.sin(u * 22)) : 0); };
  // tendangan terakhir: x = detik sejak bola disentuh kaki Raka
  const fin = (x, t) => { const r = ada(N.raka_bola); GB.tendang(r, t, x + TK, { bola: B0, arah: AR, ke: BT }); r.setEkspresiLangsung(x < 0 ? "licik" : x < TT + 0.05 ? "senang" : "kaget"); const jt = x >= TJ, k = ada(jt ? N.bejo_kotor : N.bejo); GB.terbang(k, t, x, { x0: -0.2, z: 0.3, bola: BT }); k.setEkspresiLangsung(x < -0.05 ? "datar" : x < TJ + 0.3 ? "marah" : "senang");
    if (x > 0) { const A = v3(3.3, 0.125, -0.2), C = v3(4.1, 0.125, -0.5); GB.lintas(b, x, [{ t0: 0, t1: TT, a: B0, b: BT, h: 0.1 }, { t0: TT, t1: TT + 0.62, a: BT, b: A, h: 0.5 }, { t0: TT + 0.62, t1: TT + 1.0, a: A, b: C, h: 0.2 }, { t0: TT + 1.0, t1: TT + 1.6, a: C, b: v3(4.6, 0.125, -0.7), lambat: true }]); }
    tC = x; CIP = [{ t: 0.0, p: v3(0.1, 0, 0.3), n: 14, kuat: 0.9 }, { t: 0, p: v3(0, 0, 6.6), n: 12, kuat: 0.8 }, { t: TJ, p: v3(1.6, 0, 0.4), n: 34, kuat: 1.15, besar: 1.4, dorong: 0.8 }]; };

  // ---------- penanda penjelas: bidang lebar kiri/kanan di mulut gawang, panah geser di tanah ----------
  const warna = (h) => new T3.Color(h).convertSRGBToLinear(), polos = (g) => g.traverse((x) => (x.userData.tanpaTinta = true));
  const bidang = (h, nama) => { const g = new T3.Group(), m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ color: warna(h).multiplyScalar(2.2), transparent: true, opacity: 0.3, depthWrite: false, side: T3.DoubleSide })), r = [], mg = new T3.MeshBasicMaterial({ color: warna(h).multiplyScalar(2.2) }); g.add(m);
    for (let i = 0; i < 4; i++) { const q = new T3.Mesh(new T3.BoxGeometry(1, 1, 0.02), mg); g.add(q); r.push(q); }
    g.userData.atur = (x0, x1, y0, y1, op) => { const w = Math.max(0.01, x1 - x0), t = Math.max(0.01, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, e = 0.06; g.visible = true; m.material.opacity = op; m.position.set(cx, cy, 0); m.scale.set(w, t, 1); [[cx, y0, w, e], [cx, y1, w, e], [x0, cy, e, t], [x1, cy, e, t]].forEach((q, i) => { r[i].position.set(q[0], q[1], 0); r[i].scale.set(q[2], q[3], 1); }); };
    polos(g); g.name = nama; g.visible = false; g.position.z = 0.12; scene.add(g); return g; };
  const bdKanan = bidang("#ffd21a", "bidang kanan"), bdKiri = bidang("#ff5a3c", "bidang kiri");
  const panah = new T3.Group(), mp = new T3.MeshBasicMaterial({ color: warna("#ffd21a").multiplyScalar(2) }), btg = new T3.Mesh(new T3.BoxGeometry(1, 0.012, 0.028), mp), uj = new T3.Mesh(new T3.ConeGeometry(0.04, 0.07, 3), mp), ttk = new T3.Mesh(new T3.BoxGeometry(0.014, 0.012, 0.3), new T3.MeshBasicMaterial({ color: 0xffffff }));
  uj.rotation.z = P / 2; uj.scale.z = 0.3; panah.add(btg, uj); panah.name = "panah geser"; panah.visible = false; scene.add(panah); polos(panah);
  const aturPanah = (w) => { const L = Math.max(0.005, 0.2 * w); panah.visible = true; panah.position.set(0, 0.03, 0.4); btg.scale.x = Math.max(0.001, L - 0.05); btg.position.x = -btg.scale.x / 2; uj.position.x = -L + 0.02; uj.visible = w > 0.25; };

  // ---------- papan skor mengikuti cerita ----------
  let kSkor = ""; const skor = (t) => { const A = t >= 13.7 && t < 16.8 ? [] : t < 21.5 ? [1] : t < 26.9 ? [1, 1] : t < 41.5 ? [1, 1, 0] : t < 52.7 ? [1, 1, 0, 1] : [1, 1, 0, 1, 0], B = t < 3.7 || (t >= 13.7 && t < 16.8) ? [] : t < 24.3 ? [1] : t < 30.1 ? [1, 0] : t < 43.2 ? [1, 0, 0] : t < 74.1 ? [1, 0, 0, 1] : [1, 0, 0, 1, 0], q = A + "|" + B; if (q !== kSkor) { S.papan.userData.skor(A, B); kSkor = q; } };

  const tetap = (p, l, mm) => (s, u) => { const P0 = v3(...p), L0 = v3(...l), d = P0.clone().sub(L0), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.03 * d.length() * (ss(u) - 0.5)); return { p: P0.add(sm), l: L0, mm, gg: 0.1 }; };
  const dorong = (p0, p1, l0, l1, m0, m1) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(m0, m1 || m0, ss(u)), gg: 0.1 });
  const OI = { asal: [0, 0.17], n: 6, geser: -0.2 }, LI = GB.INJAK.daftar(OI), OIK = Object.assign({}, OI, { n: 4 }), LIK = GB.INJAK.daftar(OIK), OI2 = { asal: [-0.2, 0.17], n: 15, geser: 0 }, LI2 = GB.INJAK.daftar(OI2);
  const hentak = (L, dt) => { CIP = L.map((e) => ({ t: e.t + dt, p: e.p, n: 12, kuat: 0.7 })); };
  const tunjukTanah = (k, t, u, o, ke) => { Gerak.diam(k, t, o); const w = ss(u / 0.3), s = o.s || "R", sx = s === "L" ? 1 : -1; k.J.perut.rotation.x += 0.2 * w; k.J.kepala.rotation.x += 0.16 * w; k.root.updateMatrixWorld(true);
    const bh = k.posisi("lengan" + s), d = ke.clone().sub(bh).normalize(), c = bh.clone().add(d.clone().multiplyScalar((k.U.lengan[0] + k.U.lengan[1]) * 0.93)); TanganX.telapak(k, s, c, v3(0, -1, 0.1), d, K.RL(k, sx * 0.8, 0.7, -0.2), w); k.tangan(s, "santai", "tunjuk", w); };

  const SHOT = [
    // N1 "Final adu penalti, kiper ini malah berdiri diam."
    { t: 0.0, n: "01 HOOK bola melesat di samping Bejo", w: "kdCerah", m: "hook", subjek: () => N.bejo, teks: [[0, 2.6, "KIPER KOK<br>DIAM?!"]],
      a(s, t) { S.spanduk.visible = false; ramai(t, "kaget"); bejo(t); N.bejo.lihat(v3(1.3, 1.25, 3.4)); gol(laju(s, [[0, 0.485], [1.3, 0.595]]), 0, kanan, 0.62); },
      c: dorong([1.25, 1.1, 3.25], [1.15, 1.12, 3.0], [0.3, 1.02, 0.18], [0.36, 1.04, 0.18], 33) },
    { t: 1.3, n: "02 HOOK wajah Bejo santai, bola lewat di kupingnya", w: "kdCerah", m: "hook", subjek: () => N.bejo,
      a(s, t) { S.spanduk.visible = false; ramai(t, "kaget"); bejo(t); N.bejo.lihat(s > 0.75 ? b.position : v3(0, 1.3, 3)); gol(laju(s, [[0, 0.5], [1.45, 0.6]]), 0, v3(0.62, 1.3, 0), 0.62); },
      c: dorong([0.16, 1.2, 2.5], [0.12, 1.24, 2.05], [0.14, 1.14, 0.18], [0.12, 1.18, 0.18], 36) },
    // "Bolanya lewat gitu aja. Gol."
    { t: 2.75, n: "03 Bola lewat di samping Bejo, jaring menonjol", w: "kdCerah", m: "cerah", subjek: () => N.bejo,
      a(s, t) { ramai(t, "kaget"); pemain(t); bejo(t); gol(laju(s, [[0, 0.55], [0.75, 0.66], [2.5, 2.3]]), 0, kanan, 0.62); if (s < 1.3) N.bejo.lihat(b.position); },
      c: tetap([3.1, 1.25, 3.3], [0.75, 1.02, -0.3], 25) },
    { t: 5.3, n: "04 DIALOG Kapten teriak: Loncat, Jo!", balik: true, w: "kdCerah", m: "cerah", subjek: () => N.kapten_mandi, bicara: () => N.kapten_mandi,
      a(s, t) { pemain(t, ["kapten_mandi"]); GB.corong(ada(N.kapten_mandi, TERIAK), t, s + 0.1, { asal: [-2.9, 3.4], arah: 2.4 }); },
      c: dorong([-1.0, 1.2, 1.4], [-1.25, 1.2, 1.65], [-3.0, 1.1, 3.45], [-3.0, 1.14, 3.45], 38, 40) },
    // N2 "Kalau Real Mandi kalah, Bejo dicap pengkhianat sekampung."
    { t: 7.75, n: "05 BAYANGAN Bejo dikepung & ditunjuk warga", w: "kdMendung", m: "bayang", subjek: () => N.bejo,
      a(s, t) { bejo(t, "sedih", [0, 3.2]); N.bejo.lihat(s < 2 ? v3(-1, 1.2, 4) : v3(1, 1.2, 4)); N.bejo.J.kepala.rotation.x += 0.15;
        [["warga_peci", -1.15, 3.5, "L"], ["warga_ibu_biru", -0.95, 2.35, "L"], ["warga_kakek", 0.95, 2.3, "R"], ["warga_sarung", 1.2, 3.45, "R"]].forEach(([n, x, z, sd], i) => { const k = ada(W[n]); GL.tunjuk(k, t + i, s - 0.5 - i * 0.22, { asal: [x, z], arah: had(x, z, 0, 3.3), s: sd }); k.setEkspresiLangsung(i % 2 ? TERIAK : "marah"); k.lihat(kp(N.bejo)); }); },
      c: dorong([0.5, 3.5, 6.9], [0.2, 3.1, 6.1], [0, 0.75, 3.1], [0, 0.85, 3.1], 34, 37) },
    // "Apalagi lawannya Barcelana. Musuh bebuyutan."
    { t: 10.95, n: "06 Dua tim saling melotot", balik: true, w: "kdCerah", m: "tegang", subjek: () => N.raka_bola,
      a(s, t) { ramai(t, "nonton"); const d = 0.06 * ss(s / 2);
        [["kapten_mandi", -0.52 + d, 3.2, P - 0.95, "marah"], ["mandi_a", -1.15, 3.85, P - 0.85, "marah"], ["raka_bola", 0.52 - d, 3.2, 0.95 - P, "licik"], ["celana_a", 1.15, 3.85, 0.85 - P, "marah"]].forEach(([n, x, z, a, e], i) => { diri(N[n], x, z, a, t + i, e); N[n].J.perut.rotation.x += 0.1 * ss(s / 1.2); }); N.kapten_mandi.lihat(kp(N.raka_bola)); N.raka_bola.lihat(kp(N.kapten_mandi)); b.visible = false; S.gawang.visible = false; },
      c: dorong([0.3, 1.2, -0.6], [0, 1.2, 0.0], [0, 1.02, 3.3], [0, 1.08, 3.3], 32, 34) },
    // N3 "Lapangannya becek. Semua pemain belepotan lumpur."
    { t: 13.75, n: "07 TENGAH LAPANGAN dua pemain berebut bola menembus genangan", w: "kdCerah", m: "cerah", subjek: () => N.mandi_b,
      a(s, t) { const v = 1.5, z = 12.2, x = -2.9 + v * s, XG = 0.2, tG = (XG + 2.9) / v; ramai(t, "nonton"); bejo(t);   // genangan (0,2 ; 12,2) diterjang tepat di kata "belepotan lumpur"
        const lari = (n, px, pz, vv, e, f) => { const q = ada(N[n]), u = s + f; Gerak.jalan(q, u, { asal: [px - vv * f, pz], arah: P / 2, gaya: "lari", v: vv / Gerak.ukuranK(q, {}).skalaKaki }); q.setEkspresiLangsung(e); q.lihat(b.position); };
        lari("mandi_b", -2.9, z, v, "senang", 0); lari("celana_b", -3.9, z - 0.4, v, "marah", 0.2); lari("mandi_a", -4.6, 8.6, 1.35, "kalem", 0.35); lari("celana_a", -1.6, 7.4, 1.2, "curiga", 0.1);
        b.position.set(x + 0.62, 0.125 + 0.06 * Math.abs(Math.sin(s * 6)), z + 0.05); b.rotation.set(0, 0, -s * v / 0.125);
        diri(N.kapten_mandi, 2.9, 6.2, -0.5, t, "kalem", b.position); diri(N.wasit, 3.3, 9.6, -0.75, t, "kalem", b.position); tC = s; CIP = []; for (let i = 0; i < 12; i++) { const ti = i * 0.27, dk = Math.abs(ti - tG) < 0.45; CIP.push({ t: ti, p: v3(-2.85 + v * ti, 0, i % 2 ? z : z - 0.4), n: dk ? 22 : 8, kuat: dk ? 1.25 : 0.75, besar: dk ? 1.5 : 1.1 }); } },
      c: (s) => ({ p: v3(-1.6 + 1.3 * s, 0.95, 16.4), l: v3(-2.85 + 1.5 * s, 0.78, 12.0), mm: 40, gg: 0.1 }) },
    // "Cuma baju Bejo yang putih bersih. Penonton nyorakin."
    { t: 16.8, n: "08 Baju Bejo putih bersih di antara yang kotor", w: "kdCerah", m: "cerah", subjek: () => N.bejo,
      a(s, t) { ramai(t, "cemooh"); bejo(t, "datar", [0, 0.75]); diri(N.mandi_a, -0.88, 0.35, 0.3, t + 2, "curiga", v3(0, 0.95, 0.8)); diri(N.mandi_b, 0.88, 0.35, -0.3, t + 5, "curiga", v3(0, 0.95, 0.8)); b.visible = false; },
      c: dorong([0.1, 1.2, 5.6], [0.05, 1.15, 4.3], [0, 1.0, 0.6], [0, 1.0, 0.6], 34, 36) },
    { t: 19.7, n: "09 DIALOG Penonton: apa jemuran?!", w: "kdCerah", m: "cerah", subjek: () => W.warga_pemuda, bicara: () => W.warga_pemuda,
      a(s, t) { ramai(t, "cemooh", 0, { tanpa: ["warga_pemuda"] }); GB.corong(ada(W.warga_pemuda, CEMOOH), t, s + 0.2, { asal: [-3.6, -3.4], arah: 0.35 }); b.visible = false; S.gawang.visible = false; },
      c: dorong([-2.75, 1.35, -0.55], [-2.85, 1.35, -0.85], [-3.55, 1.22, -3.4], [-3.55, 1.24, -3.4], 34, 36) },
    // N4 "Tendangan kedua. Bejo diam lagi."
    { t: 21.55, n: "10 Tendangan kedua dari samping", w: "kdCerah", m: "cerah", subjek: () => N.celana_a,
      a(s, t) { const tk = 1.55; pemain(t, ["celana_a"]); bejo(t); GB.tendang(ada(N.celana_a), t, s - tk + TK, { bola: B0, arah: P, ke: v3(0, 0.9, 0.4) }); N.celana_a.setEkspresiLangsung(s > tk ? "senang" : "curiga"); if (s > tk) GB.lintas(b, s, [{ t0: tk, t1: tk + 0.6, a: B0, b: v3(0.02, 0.87, 0.45), h: 0.3 }]); tC = s; CIP = [{ t: tk, p: v3(0, 0, 6.6), n: 12, kuat: 0.8 }]; },
      c: tetap([4.1, 1.05, 8.9], [0, 0.95, 7.55], 26) },
    // "Bolanya nabrak dadanya sendiri."
    { t: 23.55, n: "11 Bola menabrak dada Bejo", w: "kdCerah", m: "cerah", subjek: () => N.bejo,
      a(s, t) { const t0 = 0.8, k = ada(N.bejo); ramai(t, "kaget", s - t0, { dari: "nonton" }); GB.kenaDada(k, t, s - t0, { asal: KA }); k.setEkspresiLangsung(s > t0 && s < t0 + 0.6 ? "kaget" : "datar"); const c = v3(0.02, 0.87, 0.45), p1 = v3(0.35, 0.125, 1.35), p2 = v3(0.55, 0.125, 1.95); GB.lintas(b, s, [{ t0: t0 - 0.7, t1: t0, a: B0, b: c, h: 0.3 }, { t0, t1: t0 + 0.5, a: c, b: p1, h: 0.28 }, { t0: t0 + 0.5, t1: t0 + 0.85, a: p1, b: p2, h: 0.16 }, { t0: t0 + 0.85, t1: t0 + 1.5, a: p2, b: v3(0.7, 0.125, 2.35), lambat: true }]); k.lihat(b.position); },
      c: tetap([2.6, 1.0, 2.25], [0.22, 0.88, 0.55], 35) },
    { t: 25.6, n: "12 DIALOG Penonton: Ah, hoki!", w: "kdCerah", m: "cerah", subjek: () => W.warga_pemuda, bicara: () => W.warga_pemuda,
      a(s, t) { ramai(t, "nonton", 0, { tanpa: ["warga_pemuda"] }); GerakX.gestur(W.warga_pemuda, t, "bahu", (s - 0.1) / 0.3, { asal: [-3.6, -3.4], arah: 0.75, u: s }); ada(W.warga_pemuda, "curiga"); b.visible = false; S.gawang.visible = false; },
      c: tetap([-1.75, 1.4, -1.5], [-3.6, 1.25, -3.4], 42) },
    // N5 "Ketiga. Masih diam. Bolanya ke tengah lagi."
    // "Dipeluk."
    { t: 26.95, n: "13 Tendangan ketiga: diam, lalu bola dipeluk", w: "kdCerah", m: "cerah", subjek: () => N.bejo,
      a(s, t) { const t0 = 3.1, k = ada(N.bejo); ramai(t, "kaget", s - t0, { dari: "cemooh" }); const c = GB.peluk(k, t, s - t0, { asal: KA }); k.setEkspresiLangsung(s < t0 + 0.4 ? "datar" : "kalem"); if (s < t0) GB.lintas(b, s, [{ t0: t0 - 1.0, t1: t0, a: B0, b: c, h: 0.25 }]); else b.position.copy(c); k.lihat(s > t0 - 1 && s < t0 + 0.5 ? b.position : null); },
      c: dorong([0.95, 1.2, 4.9], [0.5, 1.12, 2.8], [0, 1.0, 0.2], [0, 1.03, 0.2], 32, 34) },
    // "Sekarang, nggak ada yang ketawa."
    { t: 30.8, n: "14 Penonton terdiam", w: "kdCerah", w2: "kdMendung", wk: (s, u) => ss(u), m: "cerah", m2: "redup", subjek: () => W.warga_pemuda,
      a(s, t) { ramai(t, "nonton"); PEN.forEach((p) => { p.k.setEkspresiLangsung(p.i % 2 ? "datar" : "curiga"); p.k.lihat(v3(0, 1.2, 0.3)); }); S.gawang.visible = false; b.visible = false; },
      c: dorong([-2.2, 1.45, 0.6], [-2.5, 1.4, 0.1], [-3.3, 1.1, -3.3], [-3.3, 1.13, -3.3], 32, 34) },
    // N6 "Kiper lain buru-buru loncat, takut dibilang nggak usaha."
    { t: 32.95, n: "15 KILAS kiper lain loncat, tengahnya kosong", w: "kdCerah", m: "kilas", subjek: () => N.mandi_b,
      a(s, t) { ramai(t, "nonton"); const k = ada(N.mandi_b), x = laju(s, [[0, -0.5], [0.75, -0.1], [1.75, 0.42], [2.2, 0.8], [4, 2.6]]); GB.terbang(k, t, x, { x0: 0, z: 0.3, sisi: -1 }); k.setEkspresiLangsung(s < 2.9 ? "kaget" : "sedih"); if (s > 2.4) k.lihat(b.position); gol(laju(s, [[2.1, 0], [3.2, 0.62], [4, 1.6]]), 0, v3(0.05, 0.85, 0), 0.62); tC = x; CIP = [{ t: TJ, p: v3(-1.7, 0, 0.35), n: 26, kuat: 1.1 }]; },
      c: dorong([-0.4, 1.35, 5.5], [-0.1, 1.5, 4.9], [-0.65, 0.95, 0], [-0.6, 0.85, 0], 27, 27) },
    // "Tengahnya malah kosong."
    // N7 "Pelatih Barcelana mulai curiga."
    { t: 36.95, n: "16 DIALOG Pelatih curiga lalu teriak: ke pojok!", balik: true, w: "kdMendung", m: "redup", subjek: () => N.pelatih_celana, bicara: () => (K.waktu > 38.9 ? N.pelatih_celana : null),
      a(s, t) { pemain(t, ["pelatih_celana"]); const k = ada(N.pelatih_celana), o = { asal: [5.8, 4.4], arah: -2.05 }, u = s - 1.75, A = () => GerakX.gestur(k, t, "pelipis", s / 0.4, Object.assign({ u: s }, o)), C = () => GB.corong(k, t, 1 + u, o); if (u < 0.6) GB.sambung(k, u, 0.3, A, C); else GB.sambung(k, u - 1.45, 0.2, C, () => GL.tunjuk(k, t, u - 1.45, Object.assign({ s: "R" }, o))); k.setEkspresiLangsung(u < 0.05 ? "curiga" : TERIAK); k.lihat(v3(0, 1.1, 0.3)); },
      c: dorong([4.45, 1.38, 2.85], [3.9, 1.25, 2.6], [5.75, 1.24, 4.4], [5.7, 1.12, 4.45], 40, 34) },
    // N8 "Keempat, ke pojok. Bejo cuma ngelirik. Gol."
    { t: 41.5, n: "17 Gol ke pojok dilihat dari belakang jaring", balik: true, w: "kdMendung", m: "redup", sisip: true,
      a(s, t) { pemain(t, ["celana_b", "kapten_mandi"]); const r = ada(N.celana_b); bejo(t); GB.tendang(r, t, laju(s, [[0, 0.05], [0.8, 0.12], [1.7, 0.52], [3.6, 2.4]]) + TK, { bola: B0, arah: P, ke: v3(-1.75, 0.5, 0) }); gol(laju(s, [[0, 0.05], [0.8, 0.12], [1.7, 0.52], [3.6, 2.4]]), 0, v3(-1.75, 0.5, 0), 0.5); },
      c: tetap([-1.15, 1.0, -2.4], [-0.85, 0.85, 1.6], 22) },
    { t: 43.45, n: "18 Bejo cuma melirik lumpur", w: "kdMendung", m: "redup", subjek: () => N.bejo,
      a(s, t) { S.spanduk.visible = false; ramai(t, "kaget"); bejo(t); b.visible = false; const k = N.bejo, w = ss((s - 0.1) / 0.35) * (1 - ss((s - 1.15) / 0.3)); k.J.kepala.rotation.x += 0.26 * w; k.lihat(w > 0.3 ? v3(-0.2, 0, 0.75) : v3(0, 1.2, 4)); },
      c: dorong([-0.75, 0.95, 2.35], [-0.65, 0.98, 2.0], [0, 1.05, 0.18], [0, 1.08, 0.18], 36, 38) },
    { t: 45.08, n: "19 DIALOG Kapten marah: udah ketahuan", balik: true, w: "kdMendung", m: "redup", subjek: () => N.kapten_mandi, bicara: () => N.kapten_mandi,
      a(s, t) { pemain(t, ["kapten_mandi"]); const k = ada(N.kapten_mandi); GL.tunjuk(k, t, s - 0.05, { asal: [-2.9, 3.4], arah: 2.4, s: "L" }); k.setEkspresiLangsung(TERIAK); k.lihat(v3(0, 1.2, 0.2)); },
      c: tetap([-1.75, 1.25, 0.95], [-2.75, 1.12, 3.4], 38) },
    // N9 "Bejo malah sibuk nginjek-nginjek lumpur."
    // "Raka, andalan Barcelana, ngeledek." + "Nyari koin, Jo?"
    { t: 47.28, n: "20 SISIP kaki Bejo menginjak lumpur sambil geser sejengkal", w: "kdMendung", m: "redup", sisip: true, subY: 17,
      a(s, t) { ramai(t, "nonton"); GB.injak(ada(N.bejo), t, s + 0.2, OIK); N.bejo.setEkspresiLangsung("datar"); hentak(LIK, -0.2); tC = s; b.visible = false; },
      c: dorong([0.05, 0.62, 1.75], [0.0, 0.58, 1.6], [-0.07, 0.13, 0.15], [-0.08, 0.12, 0.15], 52, 54) },
    { t: 48.95, n: "21 DIALOG Bejo nginjek lumpur, Raka ngeledek", w: "kdMendung", m: "redup", subjek: () => (K.waktu > 49.6 ? N.raka_bola : N.bejo), bicara: () => (K.waktu > 51.3 ? N.raka_bola : null),
      a(s, t) { s += 1.67; ramai(t, "nonton"); GB.injak(ada(N.bejo), t, s + 0.2, OI2); N.bejo.setEkspresiLangsung("datar"); hentak(LI2, -0.2); tC = s; b.visible = false; const r = ada(N.raka_bola); GB.bungkukLihat(r, t, s - 2.5, { asal: [0.95, 0.35], arah: -0.85 }); r.setEkspresiLangsung("licik"); r.lihat(s < 2.9 ? kp(N.bejo) : v3(-0.1, 0.1, 0.4)); },
      c: (s) => { s += 1.67; const w = ss((s - 1.6) / 1.1), z = ss(s / 5.5); return { p: v3(lerp(-0.45, 0.3, w), lerp(0.7, 1.15, w), lerp(2.9, 4.3, w) - 0.35 * z), l: v3(lerp(-0.2, 0.42, w), lerp(0.74, 0.93, w), lerp(0.2, 0.4, w)), mm: lerp(33, 37, w), gg: 0.1 }; } },
    // N10 "Tendangan terakhir. Raka sendiri yang maju. Nggak pernah gagal."
    { t: 52.75, n: "22 Raka maju ke titik putih", balik: true, w: "kdGelap", m: "tegang", subjek: () => N.raka_bola,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b"]); const r = ada(N.raka_bola), tS = 2.9; GB.sambung(r, s - tS, 0.35, () => Gerak.jalan(r, Math.min(s, tS), { asal: [0.35, 7.1 + 0.62 * tS], arah: P, gaya: "santai" }), () => Gerak.diam(r, t, { asal: [0.35, 7.1], arah: P })); r.setEkspresiLangsung("licik"); r.lihat(v3(0, 1.2, 1)); },
      c: dorong([-0.35, 0.75, 4.2], [-0.3, 0.8, 4.5], [0.2, 1.0, 8.2], [0.22, 1.0, 7.2], 34, 34) },
    // "Real Mandi unggul satu gol."
    { t: 56.4, n: "23 SISIP papan skor", w: "kdGelap", m: "tegang", sisip: true,
      a(s, t) { ramai(t, "nonton"); },
      c: dorong([-4.0, 1.3, 1.75], [-4.15, 1.28, 1.35], [-4.9, 1.15, -0.9], [-4.9, 1.15, -0.9], 34, 36) },
    // "Kalau ketahan, juara."
    { t: 58.15, n: "24 SISIP piala di meja", w: "kdGelap", m: "tegang", sisip: true,
      a(s, t) { ramai(t, "nonton"); },
      c: dorong([4.75, 1.15, 1.0], [4.85, 1.1, 0.7], [5.3, 0.98, -0.8], [5.3, 0.98, -0.8], 36, 40) },
    // N11 "Raka senyum. Dia udah tahu harus ke mana."
    { t: 59.75, n: "25 Raka tersenyum", balik: true, w: "kdGelap", m: "tegang", subjek: () => N.raka_bola,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b"]); const r = diri(N.raka_bola, 0.35, 7.1, P, t, s < 0.35 ? "datar" : "licik", s < 1.4 ? v3(-0.2, 1.2, 0.2) : v3(1.9, 1.2, 0)); r.J.kepala.rotation.y -= 0.1 * ss((s - 1.4) / 0.3); },
      c: dorong([0.05, 1.35, 4.9], [0.1, 1.38, 5.35], [0.35, 1.2, 7.1], [0.35, 1.28, 7.1], 42, 46) },
    // "Pojok kanan. Lega banget."
    { t: 62.35, n: "26 SISIP mata Raka: pojok kanan lega", w: "kdGelap", m: "tegang", sisip: true, subY: 17,
      a(s, t) { ramai(t, "nonton"); bejo(t, "datar", KG); if (s > 0.2) bdKanan.userData.atur(lerp(2.2, 0.12, ss((s - 0.2) / 0.5)), 2.24, 0.06, 1.98, 0.42 + 0.1 * Math.sin(s * 6)); },
      c: dorong([0.2, 1.4, 8.3], [0.5, 1.35, 6.2], [0, 1.0, 0], [0.65, 1.0, 0], 34, 36) },
    { t: 64.55, n: "27 DIALOG Kapten memohon: Jo, tolong", balik: true, w: "kdGelap", m: "sedih", isi: 0.95, subjek: () => N.kapten_mandi, bicara: () => N.kapten_mandi,
      a(s, t) { pemain(t, ["kapten_mandi", "raka_bola"]); const k = ada(N.kapten_mandi); GB.memohon(k, t, s + 0.15, { asal: [-2.9, 3.4], arah: 2.4 }); k.setEkspresiLangsung("sedih"); k.lihat(v3(-0.2, 1.3, 0.2)); },
      c: dorong([-1.3, 1.2, 1.7], [-1.75, 1.25, 2.1], [-2.95, 1.12, 3.4], [-2.95, 1.2, 3.4], 36, 42) },
    // N12 "Peluit."
    { t: 67.35, n: "28 Wasit meniup peluit", w: "kdGelap", m: "tegang", subjek: () => N.wasit,
      a(s, t) { const k = ada(N.wasit); GB.tiup(k, t, s + 0.2, { asal: [2.6, 5.4], arah: 0.6 }, peluit); k.setEkspresiLangsung({ alis: 0.1, alisT: 0.01, miring: 0, kelopak: 0.1, pupil: 1, lebar: 0.25, senyum: 0, buka: 0.12, gigi: 0, pipi: 0.9 }); },
      c: tetap([3.7, 1.4, 7.3], [2.6, 1.22, 5.4], 40) },
    // "Raka nendang. Keras."
    { t: 68.25, n: "29 Raka menendang keras", balik: true, w: "kdGelap", m: "tegang", subjek: () => N.raka_bola,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b"]); fin(laju(s, [[0, -1.25], [1.2, -0.05], [1.36, 0.0], [2.2, 0.06]]), t); },
      c: dorong([2.6, 0.7, 4.6], [2.3, 0.72, 4.9], [-0.15, 0.85, 7.0], [0.0, 0.85, 6.6], 30, 32) },
    // "Pojok kanan. Dan Bejo…"
    { t: 70.35, n: "30 Bola ke pojok kanan, BEJO TERBANG", w: "kdGelap", m: "tegang", subjek: () => N.bejo, lebar: true,
      a(s, t) { ramai(t, "nonton"); fin(laju(s, [[0, 0.03], [2.05, 0.1], [3.58, 0.3]]), t); },
      c: dorong([0.6, 1.6, 8.9], [0.45, 0.95, 4.5], [0.4, 1.0, 0.4], [1.0, 1.05, 0.2], 35, 30) },
    // "terbang."
    // N13 "Ketepis!"
    { t: 73.93, n: "31 KETEPIS", w: "kdPecah", m: "emas", subjek: () => N.bejo,
      a(s, t) { const x = laju(s, [[0, 0.3], [0.12, TT], [0.4, 0.43], [0.75, 0.78], [1.1, 1.2]]); ramai(t, "kaget", s - 0.12, { dari: "nonton" }); fin(x, t); },
      c: dorong([2.6, 1.2, 3.5], [2.75, 1.1, 3.7], [1.4, 1.15, 0.3], [1.65, 0.85, 0.3], 32, 30) },
    // "Satu lapangan bengong."
    { t: 75.0, n: "32 Semua penonton bengong, lalu meledak", w: "kdPecah", m: "emas", subjek: () => W.warga_pemuda,
      a(s, t) { S.spanduk.visible = false; rapat(() => ramai(t, "sorak", s - 1.9, { dari: "kaget" })); b.visible = false; S.gawang.visible = false; },
      c: (s) => { const w = ss(s / 1.9), v = ss((s - 1.92) / 0.4); return { p: v3(0, 1.5, lerp(1.5, 0.75, w) + 0.6 * v), l: v3(0, lerp(0.98, 1.08, v), -3.3), mm: lerp(28, 29, w), gg: 0.1 }; } },
    { t: 77.4, n: "33 Tim Real Mandi menyerbu Bejo, penonton melompat", w: "kdPecah", m: "emas", subjek: () => N.bejo_kotor,
      a(s, t) { S.spanduk.visible = false; rapat(() => ramai(t, "sorak", s + 1)); b.visible = false; S.gawang.visible = false; const q = ada(N.bejo_kotor); GB.sorak(q, t, s + 0.2, { asal: [0, 0.5], arah: 0 }); q.setEkspresiLangsung("senang");
        [["kapten_mandi", -0.72, 0.72, -2.3, 2.2, 0.5], ["mandi_a", 0.74, 0.66, 2.4, 1.7, 0.45], ["mandi_b", 0.5, -0.35, 2.0, -0.2, 0.6]].forEach(([n, x, z, x0, z0, tS], i) => serbu(N[n], s, t, x, z, x0, z0, tS + 0.12)); tC = s; CIP = [0.2, 0.45, 0.75].map((ti, i) => ({ t: ti, p: v3([-1.1, 1.1, -0.5][i], 0, 0.9), n: 14, kuat: 0.9 })); },
      c: dorong([0.15, 0.85, 4.2], [-0.1, 0.8, 3.7], [0, 0.98, 0.3], [0, 1.08, 0.3], 32, 32) },
    // "Terus meledak."
    // N14 "Raka masih melongo." + "Kok dia tahu?"
    { t: 78.5, n: "34 DIALOG Raka: Kok dia tahu?", balik: true, w: "kdPecah", m: "cerah", subjek: () => N.raka_bola, bicara: () => N.raka_bola,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b", "kapten_mandi", "mandi_a", "mandi_b"]); const r = ada(N.raka_bola); GB.berlutut(r, t, s + 0.15, { asal: [0.2, 6.2], arah: P }); r.setEkspresiLangsung("kaget"); b.visible = false; },
      c: dorong([-0.8, 1.05, 3.1], [-0.55, 1.0, 3.6], [0.2, 0.9, 6.2], [0.2, 0.85, 6.2], 34, 36) },
    // N15 "Bejo nunjuk ke lumpur."
    { t: 80.95, n: "35 Bejo menunjuk ke lumpur", w: "kdPecah", m: "cerah", subjek: () => N.bejo_kotor,
      a(s, t) { ramai(t, "nonton"); PEN.forEach((p) => p.k.setEkspresiLangsung("senang")); const k = ada(N.bejo_kotor); tunjukTanah(k, t, s - 0.15, { asal: [0.5, 0.1], arah: -0.55, s: "R" }, v3(-0.2, 0.02, 0.3)); k.setEkspresiLangsung("kalem"); k.lihat(s < 0.9 ? v3(0.3, 1.25, 4) : v3(-0.2, 0, 0.3)); b.visible = false; },
      c: dorong([-0.75, 1.95, 3.3], [-0.6, 1.9, 2.9], [0.25, 0.72, 0.15], [0.18, 0.62, 0.2], 33, 35) },
    // "Jejak kakinya, geser sejengkal dari tengah."
    { t: 82.55, n: "36 SISIP jejak kaki geser sejengkal", w: "kdPecah", m: "cerah", sisip: true, teks: [[0.9, 2.5, "GESER<br>SEJENGKAL"]], subY: 17,
      a(s, t) { b.visible = false; aturPanah(ss((s - 0.85) / 0.6)); },
      c: dorong([0.1, 1.35, 1.35], [-0.02, 1.0, 1.05], [-0.1, 0, 0.18], [-0.1, 0, 0.2], 34, 36) },
    // N16 "Diamnya selama ini, umpan."
    { t: 85.1, n: "37 KILAS Bejo diam, matanya melirik", w: "kdCerah", m: "kilas", subjek: () => N.bejo,
      a(s, t) { S.spanduk.visible = false; ramai(t, "cemooh"); bejo(t, s > 1.45 ? "licik" : "datar"); N.bejo.lihat(s > 0.5 ? v3(1.6, 1.2, 2.6) : null); b.visible = false; },
      c: dorong([1.15, 1.12, 2.5], [0.95, 1.18, 1.95], [0, 1.1, 0.2], [0, 1.19, 0.2], 38, 42) },
    // "Biar semua yakin dia nggak bakal loncat."
    { t: 87.2, n: "38 KILAS Raka & pelatih yakin", balik: true, w: "kdMendung", m: "kilas", subjek: () => N.raka_bola,
      a(s, t) { const r = diri(N.raka_bola, 4.55, 4.2, -2.35, t, "licik", v3(0, 1.1, 0.3)), q = ada(N.pelatih_celana); GL.tunjuk(q, t, s - 0.15, { asal: [5.25, 4.75], arah: -2.3, s: "L" }); q.setEkspresiLangsung("licik"); q.lihat(v3(0, 1.1, 0.3)); r.J.kepala.rotation.x += 0.1 * Math.max(0, Math.sin((s - 0.6) * 7)) * ss((s - 0.6) / 0.2); b.visible = false; },
      c: tetap([4.1, 1.4, 1.5], [4.9, 1.05, 4.5], 34) },
    // "Gara-gara geser itu, sisi kanan kelihatan lega."
    { t: 88.95, n: "39 PENJELAS Bejo geser, sisi kanan melebar", w: "kdCerah", m: "penjelas", subjek: () => N.bejo, lebar: true, subY: 17,
      a(s, t) { const u = s - 0.15, k = ada(N.bejo); GB.injak(k, t, u, Object.assign({}, OI, { n: 4, geser: -0.34 })); k.setEkspresiLangsung("datar"); b.visible = false; const x = -0.34 * ss(u / 1.6), y1 = 0.06 + 1.92 * ss(s / 0.3); bdKiri.userData.atur(-2.24, x - 0.28, 0.06, y1, 0.42); bdKanan.userData.atur(x + 0.28, 2.24, 0.06, y1, 0.45 + (s > 1.3 ? 0.14 * Math.sin((s - 1.3) * 8) : 0)); },
      c: dorong([0, 1.35, 7.6], [0.1, 1.3, 7.1], [0, 1.0, 0], [0.05, 1.0, 0], 33, 35) },
    // N17 "Raka kepancing."
    { t: 91.95, n: "40 KILAS Raka kepancing", balik: true, w: "kdGelap", m: "kilas", subjek: () => N.raka_bola,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b"]); fin(laju(s, [[0, -0.85], [1.45, 0.02]]), t); N.raka_bola.lihat(v3(1.9, 1.2, 0)); },
      c: tetap([-0.9, 1.05, 3.7], [-0.15, 0.95, 7.1], 36) },
    // "Bejo nggak perlu nebak, tinggal terbang."
    { t: 93.4, n: "41 Bejo terbang dilihat dari belakang jaring", balik: true, lebar: true, w: "kdPecah", m: "emas", sisip: true,
      a(s, t) { pemain(t, ["raka_bola", "wasit", "celana_a", "celana_b"]); fin(laju(s, [[0, -0.28], [1.1, 0.0], [2.1, 0.36], [2.6, 0.47]]), t); },
      c: dorong([0.35, 0.95, -2.4], [0.95, 0.95, -2.4], [0.2, 1.0, 1.5], [1.15, 1.05, 1.5], 22, 22) },
    // N18 "Kaptennya nyamperin."
    { t: 95.95, n: "42 DIALOG SENJA Kapten menghampiri: bajumu kotor", w: "kdSenja", m: "senja", subjek: () => N.kapten_mandi, bicara: () => (K.waktu > 97.3 ? N.kapten_mandi : null),
      a(s, t) { const k = ada(N.kapten_mandi), q = diri(N.bejo_kotor, 0.5, 1.4, -0.8, t, "kalem"), o = { asal: [-0.42, 1.55], arah: 0.95 }, a = 0.95, tS = 1.25, d = 0.62 * tS; if (s < 1.7) GB.sambung(k, s - tS, 0.3, () => Gerak.jalan(k, Math.min(s, tS), { asal: [-0.42 - Math.sin(a) * d, 1.55 - Math.cos(a) * d], arah: a, gaya: "santai" }), () => Gerak.diam(k, t, o)); else GB.sambung(k, s - 3.0, 0.35, () => GL.tunjuk(k, t, s - 1.7, Object.assign({ s: "R" }, o)), () => Gerak.diam(k, t, o)); k.setEkspresiLangsung("senang"); k.lihat(s > 1.8 && s < 2.9 ? v3(0.5, 0.8, 1.5) : kp(q)); q.lihat(kp(k)); b.visible = false; ramai(t, "sorak", 2 + s); },
      c: dorong([0.9, 1.35, 5.2], [1.0, 1.35, 3.9], [-0.15, 1.05, 1.4], [-0.2, 1.14, 1.5], 35, 40) },
    // N19 "Bejo nyengir." + B1 "Sekali aja cukup."
    { t: 99.55, n: "43 DIALOG Bejo: sekali aja cukup", w: "kdSenja", m: "senja", subjek: () => N.bejo_kotor, bicara: () => N.bejo_kotor,
      a(s, t) { S.spanduk.visible = false; const q = ada(N.bejo_kotor), k = diri(N.kapten_mandi, -0.42, 1.55, 0.95, t, "senang"), w = ss((s + 0.1) / 0.3) * (1 - ss((s - 0.7) / 0.3)); GerakX.gestur(q, t, "bahu", ss((s - 1.4) / 0.3) * (1 - ss((s - 2.9) / 0.4)), { asal: [0.5, 1.4], arah: -0.5, u: s }); q.J.kepala.rotation.x += 0.3 * w; q.setEkspresiLangsung(s < 0.35 ? "kalem" : "senang"); q.lihat(w > 0.3 ? v3(0.4, 0.8, 1.9) : kp(k)); k.lihat(kp(q)); b.visible = false; ramai(t, "sorak", 5.6 + s); },
      c: dorong([-0.7, 1.12, 3.95], [-0.5, 1.15, 3.45], [0.3, 1.06, 1.4], [0.4, 1.12, 1.4], 38, 41) }
  ];
  const DUR = 103.6;

  // ---------- suasana: cerah -> mendung -> gelap tegang -> matahari pecah -> senja ----------
  const PR = Suasana.PRESET, ubah = (a, x) => Object.assign({}, PR[a], x);
  PR.kdCerah = ubah("siang", { arah: [-0.4, 0.68, 0.62], sunW: [1.0, 0.94, 0.8], sunI: 3.7, hemiI: 0.32, kabut: [0.84, 0.88, 0.9], kabutDekat: 22, kabutJauh: 130 });
  PR.kdMendung = ubah("mendung", { arah: [-0.4, 0.6, 0.7], sunI: 1.9, hemiI: 0.55, kabut: [0.62, 0.66, 0.7], kabutDekat: 16, kabutJauh: 85 });
  PR.kdGelap = ubah("hujan", { arah: [-0.4, 0.55, 0.7], sunW: [0.95, 0.9, 0.85], sunI: 1.9, hemi: [0.5, 0.58, 0.74], hemiI: 0.55, kabut: [0.4, 0.45, 0.54], kabutDekat: 13, kabutJauh: 62, malam: 0 });
  PR.kdPecah = ubah("pagi", { arah: [-0.5, 0.45, 0.72], sunW: [1.0, 0.8, 0.5], sunI: 3.9, hemi: [0.86, 0.82, 0.78], hemiI: 0.34, horizon: [1.05, 0.92, 0.74], kabut: [0.92, 0.84, 0.7], kabutDekat: 20, kabutJauh: 110 });
  PR.kdSenja = ubah("senja", { arah: [-0.35, 0.26, 0.9], sunI: 3.3, hemiI: 0.45 });
  // kamera menghadap +Z: matahari dipindah ke belakang kamera supaya wajah terang
  ["kdCerah", "kdMendung", "kdGelap", "kdPecah"].forEach((n) => { const a = PR[n].arah; PR[n + "B"] = ubah(n, { arah: [a[0], a[1], -Math.abs(a[2])] }); });
  SHOT.forEach((sh) => { if (sh.balik) sh.w += "B"; });
  SHOT.forEach((sh) => { if (sh.isi == null) sh.isi = sh.m === "kilas" ? 0.6 : 0.5; if (sh.luncur == null) sh.luncur = false; });

  // ---------- lipsinkron ----------
  const KATA = window.KATA_KIPER, BARIS = []; KATA.forEach((k) => { const q = BARIS[BARIS.length - 1]; if (q && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_KIPER }), PENUTUR = [[N.kapten_mandi, "kapten"], [W.warga_pemuda, "penonton"], [N.pelatih_celana, "pelatih"], [N.raka_bola, "raka"], [N.bejo_kotor, "bejo"]];
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}.ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}"; document.head.appendChild(css);

  const ik = (t, d, teks, k, sisi) => ({ t, d, jenis: "ikon", teks, di: () => [{ p: kp(k), r: 0.32 }], sisi });
  const EFEK = [ik(37.5, 1.2, "?", N.pelatih_celana, 1), { t: 74.05, d: 0.45, jenis: "garis" }, ik(79.9, 1.0, "?", N.raka_bola, 1)];
  K.mulai({
    nama: "KiperDiam", DUR, SHOT, KATA, EFEK, LUNCUR: 0.5, SUB: { kata: 2, kapital: false }, flash: [[74.05, 0.18]],
    env: ["kdCerah", "kdMendung", "kdGelap", "kdPecah", "kdSenja", "kdCerahB", "kdMendungB", "kdGelapB", "kdPecahB"],
    GRADE: { hook: { sat: 1.08, kon: 1.08, suhu: 0.02, exp: 0.82, vig: 0.3 }, cerah: { sat: 1.06, kon: 1.08, suhu: 0.05, exp: 0.65, vig: 0.38 }, redup: { sat: 0.88, kon: 1.08, suhu: -0.02, exp: 0.78, vig: 0.4 }, bayang: { sat: 0.5, kon: 1.12, suhu: -0.06, exp: 0.7, vig: 0.5 },
      tegang: { sat: 0.86, kon: 1.14, suhu: -0.04, exp: 0.72, vig: 0.48 }, sedih: { sat: 0.74, kon: 1.08, suhu: -0.05, exp: 0.8, vig: 0.46 }, emas: { sat: 1.12, kon: 1.1, suhu: 0.14, exp: 0.74, vig: 0.36 }, kilas: { sat: 0.82, kon: 1.0, suhu: 0.2, exp: 0.76, vig: 0.46 }, penjelas: { sat: 0.95, kon: 1.05, suhu: 0.03, exp: 0.72, vig: 0.34 }, senja: { sat: 1.12, kon: 1.08, suhu: 0.16, exp: 0.72, vig: 0.36 } },
    KUNING: new Set(["DIAM", "GOL", "PENGKHIANAT", "BARCELANA", "PUTIH", "BERSIH", "JEMURAN", "HOKI", "DIPELUK", "KOSONG", "CURIGA", "POJOK", "LUMPUR", "KOIN", "TERAKHIR", "JUARA", "KANAN", "LEGA", "LONCAT", "TERBANG", "KETEPIS", "MELEDAK", "SEJENGKAL", "UMPAN", "KEPANCING", "KOTOR", "CUKUP"]),
    reset(t) { CIP = []; tC = 0; peluit.visible = false; b.visible = true; b.position.copy(B0); b.rotation.set(0.4, 0.6, 0); S.jejak.visible = t >= 48.95 && !(t >= 85.1 && t < 91.9); S.gawang.visible = S.spanduk.visible = true; S.gawang.userData.jaring(0, 1, 0); bdKanan.visible = bdKiri.visible = panah.visible = false; skor(t); },
    setelahAksi() { CP.update(tC, CIP); S.update(); }, awal: 0
  });
  window.KiperDiam.SHOT = window.KiperDiam.SHOT || SHOT; window.KiperDiam.N = Object.assign({}, N, { pemuda: W.warga_pemuda }); window.KiperDiam.R = K.R; window.KiperDiam.S = S;
})();
