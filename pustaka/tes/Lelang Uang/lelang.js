/* LELANG UANG — adegan final (9:16). Shot mengikuti PRA-PRODUKSI.md, waktu dikunci ke VO (vo-lelang-jeda.m4a).
   Set: S balai lelang (x=0) · B jalan + motor (x=120) · G papan hitung (x=300) · D insert gelap (x=500). s = detik sejak awal shot. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));
  const v3 = (x, y, z) => new V(x, y, z);
  const { M, DI } = window.POTONG_LELANG;   // waktu naskah lama -> waktu versi 90 dtk

  // ---------------- renderer & suasana ----------------
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });

  // ---------------- set ----------------
  const BX = 120, GX = 300, DX = 500;
  const L = SetLelang.buat(scene, v3(0, 0, 0)); L.alas.position.x = -0.26; const HAL = Rincian.halamanBalai(scene, v3(0, 0, 0));
  const gB = SetKampung.jalan(scene, v3(BX, 0, 0), { bersih: [[-5, 5]], celah: [[-2.6, 2.6]], rumahZ: -8 });
  const PH = SetKampung.papanHitung(scene, v3(GX, 0, 0));
  const LAMPU_G = []; { const ls = []; PH.grup.traverse((o) => o.isLight && ls.push(o)); ls.forEach((l) => { scene.attach(l); if (l.target) scene.attach(l.target); LAMPU_G.push([l, l.intensity]); }); }
  const LAMPU_S = []; scene.traverse((o) => { if (o.isPointLight) LAMPU_S.push([o, o.intensity]); });
  // lampu isi depan (tanpa bayangan) mengikuti arah kamera + spot untuk insert gelap
  const ISI = new T3.DirectionalLight(0xffffff, 0); scene.add(ISI, ISI.target);
  const SPOT = new T3.SpotLight(0xffffff, 0, 8, 0.6, 0.7, 1); SPOT.position.set(DX + 0.5, 1.5, 1.2); SPOT.target.position.set(DX, 0.2, 0); scene.add(SPOT, SPOT.target);

  // ---------------- properti ----------------
  const add = (o) => (scene.add(o), o), PR = Properti;
  const MOTOR = add(PR.motorRongsok()), ASAP = PR.asap(scene), UANG = add(PR.uang()), UANG2 = add(PR.uang()), PALU = L.palu, KURSI = add(PR.kursi()), RAKSASA = add(PR.papanTawaran({ lebar: 4.2, tinggi: 3.0, kaki: 0.75 }));
  UANG.scale.setScalar(1.45); UANG2.scale.setScalar(1.45);
  const TIMB = add(PR.timbangan()), B85 = PR.balokRugi("RUGI\n85.000", { w: 0.46, h: 0.42 }), B5 = PR.balokRugi("RUGI\n5.000", { w: 0.3, h: 0.24, d: 0.18, warna: "#2a8a4a" }); TIMB.userData.taruh("L", B85); TIMB.userData.taruh("R", B5); TIMB.scale.setScalar(0.8);
  const HP = add(PR.hpSlot()); HP.scale.setScalar(2.4); const FOTO = add(PR.bingkaiRetak()), NOTA = add(new T3.Group()); for (let i = 0; i < 6; i++) { const g = PR.tumpukanNota(i + 1), m = g.children[i]; g.remove(m); NOTA.add(m); m.userData.y = m.position.y; }
  const JUAL = add(PR.papanTulisan({ baris: [["DILELANG", 260, "#c8201a"], ["MULAI 1.000", 170, "#1a1a1a"]], latar: "#fff4c0", bingkai: "#c8201a", lebar: 0.6, tinggi: 0.4, tiang: 0.45 }));
  const mk = (g, c, x, y, z) => { const o = new T3.Mesh(g, new T3.MeshStandardMaterial({ color: new T3.Color(c).convertSRGBToLinear(), roughness: 0.8 })); o.position.set(x, y, z); o.receiveShadow = true; return add(o); };
  const GELAP = [mk(new T3.BoxGeometry(6, 0.06, 4), "#4a2e1a", DX, -0.03, 0), mk(new T3.PlaneGeometry(8, 5), "#20242e", DX, 2, -1.6)];
  const MEJA_N = add(PR.meja({ lebar: 0.9, dalam: 0.6, tinggi: 0.62 }));
  const KRINGAT = PR.keringat(scene, { realis: true });
  const PROP = [MOTOR, UANG, UANG2, KURSI, RAKSASA, TIMB, HP, FOTO, NOTA, JUAL, MEJA_N, ...GELAP];

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), darto = tk("pak_darto"), ijah = tk("mak_ijah"), mbah = tk("mbah_sumi"), ujang = tk("ujang");
  const FIG = ["warga_pemuda", "warga_ibu_biru", "warga_topi", "warga_caping", "warga_ibu_ungu", "warga_kakek", "warga_peci"].map(tk);
  const TOKOH = [joni, darto, ijah, mbah, ujang, ...FIG], WARGA = [ijah, darto, ujang, mbah, ...FIG];
  const PLANG = new Map([[darto, [7, "#e8a01a"]], [ijah, [12, "#e0408a"]], [mbah, [3, "#8a5a3a"]], [ujang, [5, "#2a7ad8"]], [FIG[0], [9, "#c83a3a"]], [FIG[1], [8, "#1a9a8a"]], [FIG[2], [4, "#5a9a2a"]], [FIG[3], [2, "#3a7a3a"]], [FIG[4], [6, "#8a4ad8"]], [FIG[5], [1, "#d86a2a"]], [FIG[6], [10, "#3a6ab8"]]].map(([k, [n, w]]) => [k, add(PR.plangNomor(n, { warna: w }))]));
  const tampil = (...ks) => ks.forEach((k) => (k.root.visible = true));
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, arahL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kepala = (k) => k.posisi("kepala"), wajah = (k) => k.posisi("kepala").add(v3(0, 0.22, 0)), CAM = () => camera.position.clone();
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);
  const diam = (k, t, x, z, arah, e, lihat) => { tampil(k); Gerak.diam(k, t + x * 1.7, { asal: [x, z], arah }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };
  const EK = { TAKUT: { alis: -0.42, alisT: 0.006, miring: 0, kelopak: 0.1, pupil: 0.75, lebar: 0.5, senyum: -0.6, buka: 0.12, gigi: 1, pipi: 0 }, PASRAH: { alis: -0.4, alisT: 0, miring: 0, kelopak: 0.6, pupil: 1, lebar: 0.4, senyum: -0.7, buka: 0, gigi: 0, pipi: 0 }, TAWA: { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 }, SERIUS: { alis: 0.22, alisT: -0.004, miring: 0, kelopak: 0.22, pupil: 0.95, lebar: 0.45, senyum: 0.05, buka: 0, gigi: 0, pipi: 0 }, LEGA: { alis: -0.2, alisT: 0.004, miring: 0, kelopak: 0.3, pupil: 1.05, lebar: 0.6, senyum: 0.7, buka: 0, gigi: 0, pipi: 0.5 } };
  const nolehKe = (k, p, maks, w) => { const h = kepala(k), d = p.clone().sub(h); let a = Math.atan2(d.x, d.z) - k.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); k.J.kepala.rotation.y += cl(a, -(maks || 0.6), maks || 0.6) * (w == null ? 1 : w); };

  // menawar dengan plang: w 0 rendah .. 1 tinggi (dari lab gerak)
  function plang(k, w, u, o) {
    o = o || {}; const p = PLANG.get(k), s = o.s || (k === darto || k === FIG[1] || k === FIG[2] || k === FIG[4] ? "L" : "R"), sx = s === "L" ? 1 : -1, y = k.U.pinggul + 0.03 + k.U.bahuY, T = k.U.lengan[0] + k.U.lengan[1], bX = k.U.bahuX, go = Math.sin(u * 9) * (o.g || 0) * w; p.visible = true;
    k.J.perut.rotation.z += sx * -0.05 * w; k.root.updateMatrixWorld(true);
    const lk = Math.sin(P * w) * 0.06, pos = lok(k, sx * lerp(bX + 0.09, bX + T * 0.42, w) + sx * lk, lerp(y - T * 0.5, y + T * 0.68 + 0.02 * go, w), lerp(0.3, T * 0.42, w) + lk).add(v3(0, (o.gem || 0) * Math.sin(u * 37) * 0.006, 0));
    const d = arahL(k, sx * lerp(0.35, 0.14, w) + 0.14 * go + (o.gem || 0) * 0.03 * Math.sin(u * 31), 1, lerp(0.35, 0.05, w)).normalize(), z = arahL(k, 0, 0, 1); z.addScaledVector(d, -z.dot(d)).normalize(); const X = new V().crossVectors(d, z);
    k.genggamBatang(s, pos, d, arahL(k, -sx, 0, 0.35), lok(k, sx * (bX + 0.6), y - 0.4, -0.1), 1);
    p.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X, d, z)); p.position.copy(pos).addScaledVector(d, -p.userData.genggam);
  }
  function ketok(k, a) {
    const titik = L.alas.position.clone().add(v3(0, 0.036, 0)), d = v3(0, Math.sin(a), Math.cos(a)), n = v3(0, Math.cos(a), -Math.sin(a)), pv = titik.add(v3(0, 0.085, -0.21)).add(v3(0, 0.2 * Math.sin(a), -0.04 * Math.sin(a)));
    k.J.perut.rotation.x += 0.12 - 0.06 * a; k.root.updateMatrixWorld(true); PALU.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(v3(-1, 0, 0), d, n)); PALU.position.copy(pv).addScaledVector(d, -0.05);
    k.genggamBatang("R", pv, d, v3(1, 0, 0), lok(k, -0.7, 0.45, -0.25), 1);
  }
  const sudutPalu = (s, K) => { let a = 0.75; for (const h of K) { const q = s - h; if (q > -0.45 && q < 0.6) a = q < -0.12 ? lerp(0.75, 1.35, ss((q + 0.45) / 0.33)) : q < 0 ? lerp(1.35, 0, (q + 0.12) / 0.12) : q < 0.1 ? 0.12 * Math.sin(q / 0.1 * P) : lerp(0, 0.75, ss((q - 0.15) / 0.4)); } return a; };
  function pegangUang(k, w, t, u) {   // tangan kanan memamerkan uang (tokoh menghadap +Z)
    u = u || UANG; u.visible = true; tel(k, "R", [-0.24, 0.93 + 0.008 * Math.sin(t * 5), 0.3], [0.1, -0.1, 1], [0.15, 1, 0], [-0.8, 0.5, -0.2], w); k.tangan("R", "santai", "cubit", w); k.root.updateMatrixWorld(true); u.position.copy(k.posisi("tanganR")).add(v3(0.035, 0.12, 0.035)); u.rotation.set(P / 2 - 0.1, 0, 0.08);
  }
  function tertawa(k, t, w) {
    const h = Math.abs(Math.sin(t * 9.5)); k.J.perut.rotation.x -= (0.1 + 0.05 * h) * w; k.J.kepala.rotation.x -= 0.1 * w; k.J.bahuL.position.y += 0.015 * h * w; k.J.bahuR.position.y += 0.015 * h * w; k.root.updateMatrixWorld(true); const D = k.J.perut, z = 0.19 + 0.01 * h;
    for (const [s, sx] of [["L", 1], ["R", -1]]) { TanganX.telapak(k, s, D.localToWorld(v3(sx * 0.16, 0.1, z)), arahL(k, -sx * 0.2, 0, -1), arahL(k, -sx, -0.25, 0.1), lok(k, sx * 0.8, 0.6, -0.2), w); k.tangan(s, "santai", "buka", w * 0.8); }
  }
  function gebrak(s, t, K) {   // Darto di balik motor: tangan kiri di stang, tangan kanan menggebrak jok
    MOTOR.visible = true; MOTOR.position.set(BX, 0, -0.3); MOTOR.rotation.set(0, 0, 0); MOTOR.userData.engkol(0);
    const g = Math.max(0, ...K.map((h) => { const q = s - h; return q < -0.35 || q > 0.3 ? 0 : q < -0.1 ? ss((q + 0.35) / 0.25) : q < 0 ? -q / 0.1 : 0; })), hd = Math.max(0, ...K.map((h) => (s > h ? Math.exp(-(s - h) * 4) : 0))); MOTOR.userData.hidup(t, hd);
    ASAP.update(t, MOTOR.localToWorld(MOTOR.userData.titik.knalpot.clone()), 0.9);
    diam(darto, t, BX - 0.08, -0.8, 0); darto.J.perut.rotation.x += 0.2 - 0.14 * g; darto.J.kepala.rotation.x -= 0.08; darto.root.updateMatrixWorld(true); const m = (x, y, z) => MOTOR.localToWorld(v3(x, y, z));
    TanganX.telapak(darto, "L", m(0.33, 1.05, -0.3), v3(0, -1, 0), v3(0.5, 0, 1), lok(darto, 0.8, 0.8, -0.2), 1); darto.tangan("L", "santai", "genggam", 1);
    TanganX.telapak(darto, "R", m(-0.32, 0.91 + 0.26 * g, -0.09), v3(0, -1, 0), v3(-0.15, 0, 1), lok(darto, -0.8, 0.9, -0.2), 1); darto.tangan("R", "santai", "buka", 0.6);
  }
  function tepukMotor(s, t, x, z) {   // Darto di sisi motor, tangan kiri menepuk jok
    MOTOR.visible = true; MOTOR.position.set(x + 0.77, 0, z - 0.62); MOTOR.rotation.set(0, -0.35, 0); MOTOR.userData.hidup(t, 0); diam(darto, t, x, z, 0.12); MOTOR.updateMatrixWorld(true); const tp = Math.abs(Math.sin(s * 5)) * env(s, 0.4, 0.6, 1.7, 1.9);
    TanganX.telapak(darto, "L", MOTOR.localToWorld(v3(-0.5, 0.885 + 0.09 * tp, 0.07)), v3(0, -1, 0), v3(0.8, 0, -0.4), lok(darto, 0.9, 0.8, -0.2), 1); darto.tangan("L", "santai", "buka", 0.7);
  }
  function tunjukAtas(k, w, u) { const y = k.U.pinggul + 0.03 + k.U.bahuY, T = k.U.lengan[0] + k.U.lengan[1], bX = k.U.bahuX, g = 0.03 * Math.sin(u * 9); tel(k, "R", [-(bX + T * 0.6 + g), y + T * 0.6 + g, T * 0.42], [0, 0, 1], [-0.25, 1, 0.1], [-(bX + 0.6), y - 0.4, -0.1], w); k.tangan("R", "santai", "tunjuk", w); }

  // susunan penonton (menghadap panggung = arah P). Kamera dari panggung: kiri layar = +X
  const POS = new Map([[ijah, [0.5, 3.0]], [darto, [-0.5, 3.0]], [ujang, [1.35, 3.35]], [mbah, [-1.3, 3.3]], [FIG[0], [0.0, 4.0]], [FIG[1], [1.0, 4.15]], [FIG[2], [-0.95, 4.1]], [FIG[3], [1.9, 4.3]], [FIG[4], [-1.8, 4.2]], [FIG[5], [0.55, 5.0]], [FIG[6], [-0.5, 5.1]]]);
  function warga(t, o) {   // o: { e, w(k), lihat, ganda(z geser), kecuali:[] }
    o = o || {}; WARGA.forEach((k, j) => { if (o.kecuali && o.kecuali.includes(k)) return; const [x, z] = POS.get(k); tampil(k); Gerak.diam(k, t + j * 1.3, { asal: [x, z + (o.dz || 0)], arah: P - x * 0.12 }); const e = typeof o.e === "function" ? o.e(k, j) : o.e || "kalem"; k.setEkspresiLangsung(e); k.lihat(o.lihat ? (typeof o.lihat === "function" ? o.lihat(k) : o.lihat) : null);
      if (o.w) plang(k, cl(o.w(k, j), 0, 1), t + j, { g: o.g || 0 }); });
  }
  const diPanggung = (t, e, lihat) => { diam(joni, t, 0, 0.25, 0, e, lihat); };

  // tawaran: [detik, angka, nama, tokoh]
  const TAWAR = [[38.9, "1.000", "UJANG"], [39.5, "5.000", "MBAH SUMI"], [40.3, "20.000", "MAK IJAH"], [42.6, "50.000", "PAK DARTO"], [46.35, "85.000", "MAK IJAH"], [48.45, "95.000", "PAK DARTO"], [56.98, "105.000", "MAK IJAH"], [58.66, "115.000", "PAK DARTO"], [59.78, "125.000", "MAK IJAH"], [61.16, "135.000", "PAK DARTO"], [62.57, "145.000", "MAK IJAH"], [64.33, "155.000", "PAK DARTO"]];
  TAWAR.forEach((x) => (x[0] = M(x[0])));
  const NOMOR = { UJANG: 5, "MBAH SUMI": 3, "MAK IJAH": 12, "PAK DARTO": 7 };

  // ---------------- dialog ----------------
  const KODE = new Map([[joni, 1], [darto, 2], [ijah, 3]]);
  const BARIS = [[14.25, 16.78, "Sayang, dong! Sudah kepalang keluar banyak!", 2], [21.05, 23.61, "Uang ini saya lelang. Mulai dari seribu!", 1], [31.07, 34.26, "Hahahaha! Uang kok dijual murah!", 2], [57.0, 58.44, "Seratus lima ribu!", 3], [58.67, 59.6, "Seratus lima belas!", 2], [59.79, 60.95, "Seratus dua puluh lima.", 3], [61.18, 62.4, "Seratus tiga puluh lima.", 2], [62.59, 64.08, "Seratus empat puluh lima!", 3], [64.35, 65.68, "Seratus lima puluh lima!", 2], [98.99, 101.0, "Jadi... dari kemarin saya begini, Jon?", 2], [104.33, 106.4, "Yang mahal bukan uangnya, Pak.", 1], [106.73, 108.51, "Yang mahal... gengsinya.", 1], [111.82, 115.93, "Motor saya lelang! Mulai seribu! Penawar kedua... tetap bayar!", 2]].filter((x) => !DI(x[0])).map(([t0, t1, teks, siapa]) => ({ t0: M(t0), t1: M(t1), teks, siapa }));
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_LELANG || null });
  const bicara = (k, t) => { const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; };

  // ---------------- kamera ----------------
  const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
  const keKepala = (k, o0, o1, mm, oL, gg) => (s, u) => { const h = kepala(k); return { p: h.clone().add(v3(...o0).lerp(v3(...o1), ss(u))), l: h.clone().add(v3(...(oL || [0, 0.1, 0]))), mm, gg: gg == null ? 0.2 : gg }; };
  const geser = (X, f) => (s, u) => { const c = f(s, u); c.p.x += X; c.l.x += X; return c; };
  const BK = (f) => geser(BX, f), GK = (f) => geser(GX, f), DK = (f) => geser(DX, f);
  const MERAH = "#d8281e", HIJAU = "#1f9a4a";
  // CU penawar dari panggung
  const cuTawar = (k, o) => (Object.assign({ set: "S", w: "pagi", m: "tegang", balik: 1,
    a(s, t) { const lawan = k === ijah ? darto : ijah; warga(t, { kecuali: [k, o.tanpaLawan ? lawan : null], e: (q) => (q === lawan ? "kaget" : "kaget"), lihat: (q) => wajah(q === lawan ? k : k), w: (q) => (q === lawan ? 0.0 : 0) });
      const [x, z] = POS.get(k); diam(k, t, x, z - (o.maju || 0.35), P, o.e || "marah", CAM()); k.J.perut.rotation.x += 0.06; plang(k, ss((s - (o.td || 0.02)) / 0.16), t, { g: 0.8 }); bicara(k, t); } }, o));

  const TERBANG = new T3.CatmullRomCurve3([v3(6.2, 7.4, 13.6), v3(3.4, 5.0, 10.2), v3(0.7, 2.5, 6.4), v3(0.0, 1.5, 3.6), v3(0.02, 1.2, 2.45)]), ARAH = new T3.CatmullRomCurve3([v3(0, 1.0, 2.6), v3(0, 1.0, 1.4), v3(0, 1.15, 0.6), v3(0, 1.22, 0.4), v3(0, 1.25, 0.35)]);

  // ---------------- daftar shot ----------------
  const SHOT = [
    // ===== HOOK =====
    { t: 0, set: "S", w: "pagi", m: "cerah", n: "1 HOOK terbang: atap kampung -> kerumunan -> palu", teks: [[-1, 3.3, "UANG 100 RIBU<br>LAKU 300 RIBU?!"]],
      a(s, t) { const ang = ss((s - 2.05) / 0.3); warga(t, { kecuali: [FIG[0], FIG[5], FIG[6]], e: "senang", g: 1, w: () => 1 }); diPanggung(t, "licik", CAM()); if (ang < 0.01) ketok(joni, sudutPalu(s, [0.25, 1.75])); else { pegangUang(joni, ang, t); L.uang.userData.uang.visible = false; } },
      c: (s) => { const k = cl(s / 1.9, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; return { p: TERBANG.getPoint(e).add(v3(0, 0, -0.22 * ss((s - 1.8) / 0.7))), l: ARAH.getPoint(e), mm: lerp(21, 29, e), gg: 0.2 + 1.3 * Math.exp(-Math.max(0, s - 1.75) * 6) * (s > 1.75 ? 1 : 0) }; } },
    { t: 2.5, set: "S", w: "pagi", m: "cerah", n: "2 CU uang asli", a(s, t) { diPanggung(t, "licik", CAM()); pegangUang(joni, 1, t); L.uang.userData.uang.visible = false; },
      c: (s, u) => { const p = UANG.position.clone(); return { p: p.clone().add(v3(0.16, 0.1, 1.3 - 0.25 * ss(u))), l: p.clone().add(v3(0.12, 0.27, 0)), mm: 30, gg: 0.2 }; } },
    { t: 4.2, set: "S", w: "pagi", m: "wow", n: "3 papan raksasa 300.000", punch: 0.3, raksasa: { judul: "TERJUAL!", angka: "300.000", nama: "UANG 100 RIBU", merah: true },
      a(s, t) { diam(darto, t, 1.0, 4.1, 0.05, "kaget", CAM()); diam(ijah, t, -1.0, 4.1, -0.05, "kaget", CAM()); for (const k of [darto, ijah]) for (const [q, sx] of [["L", 1], ["R", -1]]) { tel(k, q, [sx * (k.U.kepalaR * 0.95), k.U.pinggul + 0.03 + k.U.bahuY + 0.22, 0.2], [-sx, 0, 0.2], [0, 1, 0.1], [sx * 0.9, 0.5, -0.1], ss((s - 0.1) / 0.25)); k.tangan(q, "buka"); } },
      c: cam([0.3, 2.6, 8.6], [0, 1.8, 7.3], [0, 2.1, 2.4], [0, 1.85, 2.4], 24, 25) },
    // ===== MOTOR =====
    { t: 6.7, set: "B", w: "pagi", m: "cerah", n: "4 Darto menggebrak motor (TANAM)", a(s, t) { gebrak(s, t, [0.5, 1.2, 1.9]); darto.setEkspresiLangsung("marah"); darto.lihat(MOTOR.localToWorld(v3(0.1, 0.5, 0.2))); }, c: BK(cam([0.9, 1.15, 3.1], [0.65, 1.1, 2.7], [-0.1, 0.8, -0.4], [-0.1, 0.82, -0.4], 26)) },
    { t: 9.15, set: "D", w: "pagi", m: "cerah", n: "5 nota bengkel berjatuhan", terang: 1, label: [[0.2, 1.15, "MOGOK", "bengkel lagi", MERAH], [1.25, 2.75, "DIBETULKAN", "bengkel lagi… dan lagi", MERAH]],
      a(s) { NOTA.visible = MEJA_N.visible = true; MEJA_N.position.set(DX, 0, 0); NOTA.position.set(DX, 0.64, 0); NOTA.children.forEach((m, i) => { const q = ss((s - 0.15 - i * 0.38) / 0.22); m.position.y = m.userData.y + (1 - q) * 0.5; m.visible = q > 0.02; }); }, c: DK(cam([0.06, 1.18, 0.42], [0.03, 1.06, 0.34], [0, 0.64, 0.0], [0, 0.64, 0.0], 30)) },
    { t: 12.0, set: "B", w: "pagi", m: "cerah", n: "6 Joni menunjuk motor, Darto melotot", a(s, t) { gebrak(s, t, []); darto.setEkspresiLangsung(s < 0.9 ? "curiga" : "marah"); diam(joni, t, BX - 0.95, -0.1, 0.75, EK.SERIUS, wajah(darto)); tel(joni, "R", [0.02, 0.86, 0.4], [0.5, -0.7, 0.2], [0.35, -0.2, 1], [-0.8, 0.6, -0.1], ss(s / 0.3)); joni.tangan("R", "santai", "tunjuk"); darto.lihat(wajah(joni)); nolehKe(darto, wajah(joni), 0.8, ss((s - 0.6) / 0.3)); },
      c: BK(cam([0.1, 1.2, 3.0], [0.0, 1.18, 2.7], [-0.35, 0.95, -0.4], [-0.35, 0.98, -0.4], 25)) },
    { t: 14.2, set: "B", w: "pagi", m: "cerah", n: "7 CU Darto kepalang (TANAM)", teks: [[1.25, 2.6, "SUDAH<br>KEPALANG!"]], a(s, t) { gebrak(s, t, [0.5, 2.1]); darto.setEkspresiLangsung("marah"); darto.lihat(CAM()); bicara(darto, t); }, c: keKepala(darto, [0.12, 0.05, 1.5], [0.08, 0.05, 1.2], 29, [0, 0.06, 0]) },
    { t: 16.9, set: "B", w: "pagi", m: "sunyi", n: "8 CU Joni diam, melirik motor", a(s, t) { gebrak(s, t, []); darto.setEkspresiLangsung("marah"); diam(joni, t, BX - 0.95, -0.1, 0.3, "kalem", s < 0.8 ? CAM() : v3(BX, 0.7, 0.0)); if (s > 0.8) joni.J.kepala.rotation.y += 0.2 * ss((s - 0.8) / 0.3); if (s > 1.3) joni.setEkspresiLangsung("licik"); }, c: keKepala(joni, [0.3, 0.08, 1.35], [0.22, 0.08, 1.05], 29, [0, 0.14, 0]) },
    { t: 18.75, set: "B", w: "pagi", m: "cerah", n: "9 selembar 100 ribu", teks: [[0.9, 2.1, "100 RIBU"]], a(s, t) { diam(joni, t, BX - 0.95, -0.1, 0, "licik", CAM()); pegangUang(joni, ss(s / 0.45), t); }, c: (s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(0.05, 0.02, 1.75 - 0.4 * ss(u))), l: h.clone().add(v3(-0.08, 0.02 - 0.06 * u, 0)), mm: 29, gg: 0.2 }; } },
    // ===== LELANG DIBUKA =====
    { t: 21.0, set: "S", w: "pagi", m: "cerah", n: "10 Joni membuka lelang", punch: 0.2, teks: [[1.6, 2.6, "MULAI<br>RP1.000"]], a(s, t) { diPanggung(t, "senang", CAM()); ketok(joni, sudutPalu(s, [2.1])); bicara(joni, t); }, c: cam([0.35, 1.05, 3.1], [0.25, 1.05, 2.6], [0, 1.12, 0.2], [0, 1.16, 0.2], 27) },
    { t: 23.72, set: "S", w: "pagi", m: "cerah", n: "11 papan aturan 1", label: [[0.9, 2.75, "TERTINGGI", "dapat uangnya", HIJAU]], a(s, t) { diPanggung(t, "kalem", CAM()); tel(joni, "R", [-0.42, 1.02, 0.2], [0.3, 0, 1], [-1, 0.2, 0.1], [-0.7, 0.4, -0.3], ss(s / 0.35)); joni.tangan("R", "santai", "tunjuk"); }, c: cam([-0.5, 1.2, 2.7], [-0.62, 1.24, 2.2], [-0.55, 1.18, 0], [-0.68, 1.22, 0], 28) },
    { t: 26.5, set: "S", w: "pagi", m: "cerah", n: "12 papan aturan 2", a(s, t) { diPanggung(t, "licik", CAM()); tel(joni, "R", [-0.42, 0.97, 0.2], [0.3, 0, 1], [-1, 0.1, 0.1], [-0.7, 0.4, -0.3], 1); joni.tangan("R", "santai", "tunjuk"); }, c: cam([-0.75, 1.25, 1.7], [-0.82, 1.25, 1.45], [-0.95, 1.26, -0.1], [-0.96, 1.25, -0.1], 28) },
    { t: 28.8, set: "S", w: "pagi", m: "cerah", n: "12b ditahan: tetap bayar (TANAM)", punch: 0.25, label: [[0.4, 2.1, "KEDUA", "nggak dapat, TETAP BAYAR", MERAH]], a(s, t) { diPanggung(t, "licik", CAM()); }, c: cam([-0.3, 1.3, 2.5], [-0.35, 1.3, 2.2], [-0.4, 1.2, 0], [-0.42, 1.22, 0], 28) },
    { t: 30.95, set: "S", w: "pagi", m: "jemawa", balik: 1, n: "13 Darto terbahak", a(s, t) { warga(t, { kecuali: [darto], e: "senang" }); diam(darto, t, -0.15, 2.7, P, EK.TAWA, CAM()); tertawa(darto, t, 1); bicara(darto, t); if (s < 1.6) { darto.st.visem = null; darto.st.mulutTambah = 0.3; } }, c: cam([0.1, 0.95, 0.75], [0.02, 1.0, 1.05], [-0.15, 1.2, 2.7], [-0.15, 1.24, 2.7], 27) },
    { t: 32.7, set: "S", w: "pagi", m: "jemawa", balik: 1, n: "13b CU Darto mengejek", a(s, t) { warga(t, { kecuali: [darto], e: "senang" }); diam(darto, t, -0.15, 2.7, P, "licik", CAM()); tertawa(darto, t, 1); bicara(darto, t); }, c: keKepala(darto, [0.1, -0.02, -1.35], [0.06, -0.02, -1.1], 29, [0, 0.12, 0]) },
    { t: 34.3, set: "S", w: "pagi", m: "cerah", n: "14 kesimpulan palsu, Joni kecil di panggung", teks: [[1.75, 3.2, "JELAS<br>JONI RUGI?"]], a(s, t) { diPanggung(t, "kalem", CAM()); warga(t, { e: "senang", dz: 0.4, kecuali: FIG }); }, c: cam([0.25, 1.75, 6.2], [0.1, 1.65, 5.6], [0, 1.35, 0.5], [0, 1.3, 0.5], 24, 25) },
    // ===== REBUTAN =====
    { t: 37.75, set: "S", w: "pagi", m: "cerah", balik: 1, n: "15 langsung rebutan", a(s, t) { warga(t, { e: "senang", lihat: CAM(), g: 1, w: (k, j) => ss((s - 0.1 - (j % 5) * 0.12) / 0.2) }); }, c: cam([0, 1.6, -0.9], [0, 1.5, -0.4], [0, 1.15, 3.2], [0, 1.15, 3.2], 23) },
    ...[[38.85, ujang, "R"], [39.45, mbah, "R"], [40.22, ijah, "R"]].map(([t0, k]) => ({ t: t0, set: "S", w: "pagi", m: "cerah", balik: 1, punch: 0.18, n: "16 tawar " + k.root.name, a(s, t) { warga(t, { kecuali: [k], e: "kalem" }); const [x, z] = POS.get(k); diam(k, t, x, z - 0.3, P - x * 0.1, "senang", CAM()); k.st.mulutTambah = 0.3 * Math.abs(Math.sin(s * 10)); plang(k, ss(s / 0.14), t, { g: 1 }); },
      c: keKepala(k, [0.05, 0.05, -1.7], [0.04, 0.05, -1.5], 28, [0.06, 0.1, 0]) })),
    { t: 41.42, set: "S", w: "pagi", m: "cerah", balik: 1, n: "18 plang turun satu per satu", a(s, t) { warga(t, { e: (k) => (k === ijah || k === darto ? "marah" : s > 1.2 ? "sedih" : "senang"), lihat: CAM(), w: (k, j) => (k === ijah || k === darto ? 1 : 1 - ss((s - 0.3 - j * 0.2) / 0.3)) }); }, c: cam([0.2, 1.7, -0.8], [0, 1.5, -0.1], [0, 1.15, 3.2], [0, 1.18, 3.1], 23, 24) },
    { t: 44.25, set: "S", w: "pagi", m: "tegang", balik: 1, n: "18b tinggal dua orang", a(s, t) { warga(t, { e: (k) => (k === ijah || k === darto ? "curiga" : "kaget"), lihat: (k) => (k === ijah ? wajah(darto) : k === darto ? wajah(ijah) : null), w: (k) => (k === ijah || k === darto ? 0.0 : 0) }); nolehKe(ijah, wajah(darto), 0.6); nolehKe(darto, wajah(ijah), 0.6); }, c: cam([0, 1.3, -0.1], [0, 1.28, 0.3], [0, 1.12, 3.0], [0, 1.12, 3.0], 26) },
    Object.assign(cuTawar(ijah, { t: 45.4, n: "19 Ijah 85", m: "cerah", e: "senang", td: 0.95 }), { c: keKepala(ijah, [0.08, 0.06, -1.75], [0.06, 0.06, -1.5], 28, [0.05, 0.08, 0]) }),
    Object.assign(cuTawar(darto, { t: 47.45, n: "20 Darto 95", m: "jemawa", e: "licik", td: 0.95 }), { c: keKepala(darto, [-0.08, 0.04, -1.75], [-0.06, 0.04, -1.5], 28, [-0.05, 0.08, 0]) }),
    { t: 49.55, set: "S", w: "pagi", m: "sunyi", n: "21 insert papan 95.000", a(s, t) { diPanggung(t, "kalem", CAM()); }, c: cam([0.9, 1.35, 1.75], [0.93, 1.36, 1.5], [0.98, 1.38, -0.1], [0.98, 1.38, -0.1], 28) },
    { t: 51.0, set: "S", w: "pagi", m: "sunyi", n: "21b Joni heran, uang di meja", a(s, t) { diPanggung(t, "curiga", s < 1 ? L.titik.uang : CAM()); joni.J.kepala.rotation.z += 0.12 * ss(s / 0.6); }, c: cam([0.3, 1.2, 2.5], [0.22, 1.18, 2.15], [0.05, 1.08, 0.3], [0.04, 1.1, 0.3], 28) },
    { t: 52.85, set: "S", w: "pagi", m: "tegang", balik: 1, n: "21c saling tatap", a(s, t) { warga(t, { e: (k) => (k === ijah || k === darto ? "curiga" : "kaget"), lihat: (k) => (k === ijah ? wajah(darto) : k === darto ? wajah(ijah) : null), w: () => 0 }); nolehKe(ijah, wajah(darto), 0.7); nolehKe(darto, wajah(ijah), 0.7); }, c: cam([0, 1.22, 0.75], [0, 1.2, 1.2], [0, 1.2, 3.0], [0, 1.2, 3.0], 27) },
    { t: 54.95, set: "S", w: "pagi", m: "tegang", balik: 1, n: "22 CU Ijah DITAHAN", keringat: () => ijah, a(s, t) { warga(t, { kecuali: [ijah, darto], e: "kaget" }); diam(ijah, t, 0.5, 2.65, P, s < 1.2 ? EK.TAKUT : EK.SERIUS, s < 1.0 ? lok(ijah, -0.3, 0.9, 0.5) : CAM()); plang(ijah, 0, t, { gem: 1 }); }, c: keKepala(ijah, [0.02, 0.02, -1.5], [0.0, 0.02, -1.2], 29, [0, 0.06, 0], 0.15) },
    // ===== TWIST: MELEWATI 100 =====
    Object.assign(cuTawar(ijah, { t: 56.95, n: "23 SMASH Ijah 105", m: "wow", punch: 0.4, e: "marah", maju: 0.5 }), { c: keKepala(ijah, [0.06, -0.05, -1.7], [0.05, -0.05, -1.45], 28, [0.06, 0.1, 0], 0.5) }),
    { t: 58.1, set: "S", w: "pagi", m: "wow", balik: 1, n: "24 warga melongo", a(s, t) { warga(t, { kecuali: [darto], e: "kaget", lihat: CAM() }); }, c: cam([0, 1.45, 0.3], [0, 1.42, 0.5], [0, 1.2, 3.8], [0, 1.2, 3.8], 26) },
    Object.assign(cuTawar(darto, { t: 58.6, n: "25 Darto 115", m: "wow", punch: 0.18, maju: 0.45 }), { c: keKepala(darto, [-0.06, 0, -1.65], [-0.05, 0, -1.5], 28, [-0.06, 0.1, 0], 0.35) }),
    Object.assign(cuTawar(ijah, { t: 59.72, n: "26a Ijah 125", m: "wow", punch: 0.15, maju: 0.5 }), { c: keKepala(ijah, [0.06, 0, -1.55], [0.05, 0, -1.4], 28, [0.06, 0.1, 0], 0.35) }),
    Object.assign(cuTawar(darto, { t: 61.1, n: "26b Darto 135", m: "wow", punch: 0.15, maju: 0.5 }), { c: keKepala(darto, [-0.06, 0, -1.48], [-0.05, 0, -1.32], 28, [-0.06, 0.1, 0], 0.4) }),
    Object.assign(cuTawar(ijah, { t: 62.5, n: "26c Ijah 145", m: "wow", punch: 0.15, maju: 0.55, keringat: () => ijah }), { c: keKepala(ijah, [0.05, -0.02, -1.42], [0.04, -0.02, -1.22], 28, [0.05, 0.1, 0], 0.45) }),
    Object.assign(cuTawar(darto, { t: 64.25, n: "27 ECU Darto 155", m: "wow", punch: 0.35, maju: 0.6, keringat: () => darto }), { c: keKepala(darto, [-0.03, -0.12, -1.35], [-0.02, -0.14, -1.1], 28, [-0.04, 0.12, 0], 0.7) }),
    { t: 65.45, set: "S", w: "senja", m: "wow", n: "28 WOW drone papan raksasa", punch: 0.25, raksasa: { judul: "TAWARAN", angka: "155.000", nama: "PAK DARTO", merah: true }, a(s, t) { warga(t, { e: "kaget", dz: 1.0, g: 0.6, w: () => 1 }); }, c: cam([2.2, 5.2, 10.5], [1.2, 4.4, 9.2], [0, 1.6, 3.2], [0, 1.7, 3.0], 23, 24) },
    { t: 66.35, set: "S", w: "senja", m: "apes", balik: 1, n: "29 Ijah menurunkan plang (high)", keringat: () => ijah, a(s, t) { warga(t, { kecuali: [ijah], e: "kaget", w: (k) => (k === darto ? 1 : 0) }); diam(ijah, t, 0.5, 2.7, P, "sedih", lok(ijah, 0, 0.8, 0.5)); ijah.J.kepala.rotation.x += 0.2 * ss(s / 0.6); plang(ijah, 1 - ss(s / 0.7), t); }, c: cam([0.4, 1.95, 1.05], [0.35, 1.9, 1.2], [0.42, 1.15, 2.7], [0.45, 1.12, 2.7], 28) },
    { t: 67.25, set: "S", w: "senja", m: "apes", balik: 1, n: "29b dua-duanya bayar", a(s, t) { KURSI.visible = true; KURSI.position.set(0.45, 0, 3.0); KURSI.rotation.y = P; warga(t, { kecuali: [ijah, darto], e: "sedih" }); tampil(ijah); GerakX.dudukLesu(ijah, t, { kursi: [0.45, 3.0], arah: P, dudukY: 0.45, lesu: 0.8 }); ijah.setEkspresiLangsung("sedih"); diam(darto, t, -0.45, 2.85, P, s < 0.6 ? "senang" : "kaget", CAM()); UANG.visible = UANG2.visible = false; }, c: cam([0, 1.6, 0.7], [0, 1.5, 0.95], [0, 0.95, 2.9], [0, 0.95, 2.9], 27) },
    { t: 68.5, set: "S", w: "senja", m: "hangat", n: "30 palu + kartu hitungan", punch: 0.2, kartu: 1, a(s, t) { diPanggung(t, "licik", CAM()); ketok(joni, sudutPalu(s, [0.9])); }, c: cam([0.2, 1.15, 2.9], [0.12, 1.12, 2.5], [0, 0.98, 0.3], [0, 1.0, 0.3], 28) },
    // ===== PENJELASAN =====
    { t: 70.4, set: "G", w: "pagi", m: "papan", n: "31 lelang dolar", label: [[0.75, 1.9, "LELANG DOLAR", "percobaan ekonomi terkenal", "#c8881a"]], a(s, t) { diam(joni, t, GX - 0.0, 0.95, 0, "senang", CAM()); pegangUang(joni, 1, t); }, c: GK(cam([0.15, 1.2, 3.3], [0.1, 1.2, 2.9], [0, 1.1, 0.9], [0, 1.12, 0.9], 27)) },
    { t: 72.3, set: "G", w: "pagi", m: "papan", n: "32a Ijah di 85", teks: [], label: [[0.9, 2.0, "85.000", "posisi Mak Ijah", "#e0408a"]], a(s, t) { diam(ijah, t, GX, 0.95, 0, EK.TAKUT, CAM()); plang(ijah, 0.1, t); }, c: GK(cam([0.1, 1.2, 3.0], [0.05, 1.2, 2.7], [0, 1.1, 0.9], [0, 1.12, 0.9], 27)) },
    { t: 74.35, set: "G", w: "pagi", m: "papan", n: "32 timbangan: berhenti rugi 85.000", label: [[0.2, 2.8, "BERHENTI", "rugi 85.000", MERAH]], a(s, t) { timbangKapur(t, s, 1.1, 99); KPR.mesh.visible = true; }, c: GK(cam([0.0, 1.3, 2.6], [-0.1, 1.25, 2.1], [0, 1.24, 0.2], [-0.1, 1.2, 0.2], 28)) },
    { t: 77.2, set: "G", w: "pagi", m: "papan", n: "33 timbangan: naik rugi 5.000", label: [[0.2, 2.75, "NAIK & MENANG", "rugi cuma 5.000", HIJAU]], a(s, t) { timbangKapur(t, s + 5, 1, 6.4); KPR.mesh.visible = true; }, c: GK(cam([0.0, 1.25, 2.35], [0.08, 1.28, 2.1], [0, 1.22, 0.2], [0.04, 1.24, 0.2], 28)) },
    { t: 80.05, set: "G", w: "pagi", m: "papan", n: "33b masuk akal kan?", a(s, t) { diam(joni, t, GX, 0.95, 0, "licik", CAM()); for (const [q, sx] of [["L", 1], ["R", -1]]) { tel(joni, q, [sx * 0.36, 0.88, 0.26], [0, 1, 0.3], [sx * 0.8, 0, 0.6], [sx * 0.7, 0.4, -0.2], ss(s / 0.3)); joni.tangan(q, "buka"); } joni.J.kepala.rotation.z += 0.1; }, c: GK(cam([0.1, 1.25, 2.7], [0.08, 1.25, 2.45], [0, 1.15, 0.95], [0, 1.16, 0.95], 28)) },
    { t: 81.4, set: "G", w: "pagi", m: "papan", n: "34 dua pikiran sama", pikir: 1, a(s, t) { diam(ijah, t, GX - 0.5, 0.95, 0.2, "curiga", wajah(darto)); diam(darto, t, GX + 0.5, 0.95, -0.2, "curiga", wajah(ijah)); plang(ijah, 0, t); plang(darto, 0, t); }, c: GK(cam([0, 1.3, 3.9], [0, 1.3, 3.5], [0, 1.25, 0.9], [0, 1.25, 0.9], 27)) },
    ...[[84.1, "senang", "MAU UNTUNG", "awalnya", HIJAU, 0.4], [85.55, EK.TAKUT, "TAKUT RUGI", "lama-lama", MERAH, 0.5], [87.3, "marah", "GENGSI", "ujungnya", "#7a3ac8", 0.5]].map(([t0, e, j, sub, w, td], i) => ({ t: t0, set: "G", w: "pagi", m: i === 1 ? "apes" : i === 2 ? "jemawa" : "papan", n: "35 " + j, punch: 0.12, label: [[td - 0.3, i === 2 ? 1.7 : i ? 1.65 : 1.35, j, sub, w]], a(s, t) { diam(darto, t, GX, 0.95, 0, e, CAM()); plang(darto, i === 2 ? 1 : 0.0, t, { gem: i === 1 ? 1 : 0, g: i === 2 ? 0.5 : 0 }); }, c: GK(cam([0.1, 1.2 + (i === 1 ? 0.25 : 0), 2.6], [0.08, 1.2 + (i === 1 ? 0.25 : 0), 2.35], [0.05, 1.18, 0.95], [0.05, 1.2, 0.95], 28)) })),
    // ===== KAITAN HIDUP =====
    { t: 89.1, set: "D", w: "malam", m: "murung", n: "36 slot", spot: 5, label: [[0.6, 3.0, "JUDI", "pasang lagi biar balik modal", "#3a3a44"]], a(s) { HP.visible = true; HP.position.set(DX, 0.28, 0); HP.rotation.set(-0.12, 0.12 * Math.sin(s), 0); HP.userData.set({ putar: Math.round(cl(s / 1.1, 0, 1) * 30) / 30, kalah: s > 1.15 }); }, c: DK(cam([0.04, 0.34, 0.8], [0.02, 0.3, 0.62], [0, 0.26, 0], [0, 0.25, 0], 30)) },
    { t: 92.28, set: "D", w: "malam", m: "murung", n: "37 foto retak", spot: 6, label: [[0.5, 3.6, "HUBUNGAN", "dipertahankan, sudah lama", "#3a3a44"]], a() { FOTO.visible = true; FOTO.position.set(DX, 0, 0); FOTO.rotation.y = 0.12; }, c: DK(cam([0.1, 0.34, 0.95], [0.04, 0.26, 0.6], [0, 0.2, 0], [0, 0.18, 0], 30)) },
    { t: 96.6, set: "B", w: "mendung", m: "murung", n: "38 motor itu (BAYAR)", teks: [[1.0, 2.2, "MOTOR ITU."]], a(s, t) { MOTOR.visible = true; MOTOR.position.set(BX, 0, -0.3); MOTOR.rotation.set(0, 0, 0); MOTOR.userData.hidup(t, 0.5 * Math.exp(-s * 1.2)); ASAP.update(t, MOTOR.localToWorld(MOTOR.userData.titik.knalpot.clone()), 0.5 * (1 - ss(s / 2))); }, c: BK(cam([1.0, 1.0, 3.0], [0.7, 0.9, 2.3], [0, 0.6, -0.3], [0, 0.62, -0.3], 28)) },
    // ===== HANGAT =====
    { t: 98.85, set: "S", w: "senja", m: "apes", n: "39 Darto tersadar", a(s, t) { diam(darto, t, 0.2, 1.5, 0, EK.PASRAH, s < 1.2 ? CAM() : CAM()); darto.J.kepala.rotation.x += 0.1; bicara(darto, t); }, c: keKepala(darto, [0.12, 0.3, 1.5], [0.08, 0.26, 1.25], 29, [0, 0.1, 0]) },
    { t: 100.95, set: "S", w: "senja", m: "hangat", n: "40 uang dikembalikan", a(s, t) { const z = 1.5; diam(ijah, t, 0.0, z - 1.1, 0, "senang", v3(0, 0.9, z)); diam(joni, t, -0.42, z, 0.75, EK.LEGA, wajah(darto)); diam(darto, t, 0.42, z, -0.75, s < 1.4 ? "kaget" : EK.LEGA);
        const w = ss((s - 0.1) / 0.5), tr = ss((s - 0.9) / 0.5), lp = ss((s - 1.6) / 0.45); UANG.visible = true; TanganX.telapak(joni, "R", v3(-0.16, 0.84, z + 0.2), v3(0, 1, 0.1), v3(1, 0, 0.1), lok(joni, -0.8, 0.5, -0.1), w * (1 - lp)); joni.tangan("R", "santai", "cubit", w * (1 - lp) * 0.7);
        TanganX.telapak(darto, "L", v3(0.17, 0.84, z + 0.2).lerp(lok(darto, 0.06, 0.87, 0.36), lp), v3(0, 1, 0.1), v3(-1, 0, 0.1), lok(darto, 0.8, 0.5, -0.1), tr); darto.tangan("L", "santai", "cubit", tr * 0.7);
        UANG.position.copy(joni.posisi("tanganR").add(v3(0.13, 0.05, 0.03))).lerp(darto.posisi("tanganL").add(v3(-0.11, 0.05, 0.03)), lp); UANG.rotation.set(0.95, 0, 0); darto.lihat(UANG.position); },
      c: cam([0, 1.2, 4.3], [0, 1.18, 3.9], [0, 1.05, 1.5], [0, 1.05, 1.5], 28) },
    { t: 104.32, set: "S", w: "senja", m: "hangat", n: "41 Joni: bukan uangnya", a(s, t) { diam(joni, t, -0.1, 1.5, 0.1, EK.LEGA, CAM()); bicara(joni, t); }, c: keKepala(joni, [0.14, 0.1, 1.5], [0.1, 0.1, 1.25], 29, [0, 0.14, 0]) },
    { t: 106.62, set: "S", w: "senja", m: "hangat", n: "41b gengsinya, uang di tangan Darto", teks: [[1.15, 2.05, "GENGSINYA."]], a(s, t) { diam(joni, t, -0.1, 1.5, 0.1, EK.LEGA, CAM()); bicara(joni, t); }, c: keKepala(joni, [0.08, 0.08, 1.2], [0.05, 0.08, 0.98], 30, [0, 0.14, 0], 0.1) },
    // ===== PUNCHLINE =====
    { t: 108.68, set: "B", w: "pagi", m: "cerah", n: "42 Darto melepas motor", a(s, t) { tepukMotor(s, t, BX - 0.7, 0.3); JUAL.visible = true; JUAL.position.set(BX + 0.62, 0, 0.45); JUAL.rotation.y = -0.1; darto.setEkspresiLangsung("senang"); darto.lihat(CAM()); }, c: BK(cam([0.1, 1.15, 4.1], [0.05, 1.12, 3.6], [0.05, 0.85, 0], [0.0, 0.88, 0], 26)) },
    { t: 111.75, set: "B", w: "pagi", m: "cerah", n: "43 Darto mengumumkan", teks: [[0.75, 1.35, "LELANG!"]], a(s, t) { tepukMotor(0, t, BX - 0.7, 0.3); JUAL.visible = true; JUAL.position.set(BX + 0.62, 0, 0.45); tunjukAtas(darto, ss(s / 0.25), t); darto.setEkspresiLangsung("senang"); darto.lihat(CAM()); bicara(darto, t); }, c: BK(cam([-0.2, 1.2, 2.7], [-0.4, 1.2, 2.3], [-0.5, 1.05, 0.2], [-0.6, 1.1, 0.2], 27)) },
    { t: 114.0, set: "B", w: "pagi", m: "cerah", n: "43b penawar kedua tetap bayar", teks: [[1.2, 2.0, "TETAP<br>BAYAR!"]], a(s, t) { tepukMotor(0, t, BX - 0.7, 0.3); tunjukAtas(darto, 1, t); darto.setEkspresiLangsung(s < 1.1 ? "licik" : "senang"); darto.lihat(CAM()); bicara(darto, t); }, c: keKepala(darto, [0.12, 0.02, 1.55], [0.08, 0.02, 1.3], 29, [-0.04, 0.1, 0]) },
    { t: 116.1, set: "B", w: "pagi", m: "cerah", n: "44 satu kampung kabur", a(s, t) { tepukMotor(0, t, BX - 0.7, -0.9); darto.setEkspresiLangsung(s < 1 ? "senang" : "kaget"); if (s > 1.2) darto.lihat(CAM());
        [[ijah, -0.9, 0.3], [ujang, -0.25, 0.7], [mbah, 0.45, 0.35], [FIG[0], 1.05, 0.7], [FIG[1], -1.3, 1.0], [FIG[2], 1.5, 0.15], [FIG[4], 0.1, 1.3]].forEach(([k, x, z], j) => { const t1 = 0.55 + j * 0.07; tampil(k); if (s < t1) Gerak.diam(k, t + j, { asal: [BX + x, z], arah: s < 0.3 ? P : lerp(P, 0, ss((s - 0.3) / 0.3)) }); else Gerak.jalan(k, (s - t1) * 1.25 + 0.1, { gaya: "lari", asal: [BX + x, z], arah: (x > 0 ? 1 : -1) * 0.28 }); k.setEkspresiLangsung("kaget"); }); },
      c: BK(cam([0, 1.35, 5.0], [0, 1.3, 4.9], [0, 0.95, -0.4], [0, 0.95, -0.4], 24)) },
    { t: 118.3, set: "S", w: "pagi", m: "cerah", n: "45 CTA + lelucon: Darto refleks angkat plang", cta: 1,
      a(s, t) { const z = 2.0, up = ss((s - 1.15) / 0.14) * (1 - ss((s - 2.0) / 0.22)); diam(joni, t, -0.42, z, 0.12, s > 1.4 && s < 2.4 ? "licik" : "senang", s > 1.3 && s < 2.3 ? wajah(darto) : CAM()); pegangUang(joni, ss((s - 0.35) / 0.35), t);
        diam(ijah, t, 1.0, z - 1.0, -0.35, s > 1.3 ? "curiga" : "senang", wajah(darto)); diam(darto, t, 0.45, z, -0.1, s < 1.1 ? "senang" : s < 1.95 ? EK.TAWA : "kaget", s < 1.95 ? lok(joni, -0.2, 0.95, 0.4) : CAM()); if (s < 2.15) plang(darto, up, t, { g: 0.6 }); else { const b = ss((s - 2.15) / 0.2); tel(darto, "L", [0.16, 0.74, -0.2], [0, 0, 1], [-0.6, -0.5, 0], [0.9, 0.7, -0.4], b); } darto.J.kepala.rotation.x += 0.12 * ss((s - 2.1) / 0.2); },
      c: cam([0.1, 1.2, 4.75], [0.1, 1.2, 4.25], [0.1, 1.42, 1.9], [0.1, 1.42, 1.9], 28) }
  ];
  function timbang(s, tA, tB) {   // balok merah jatuh di tA, hijau di tB
    TIMB.visible = true; TIMB.position.set(GX, 0.58, 0.2); const a = ss((s - tA + 0.25) / 0.25), b = ss((s - tB + 0.25) / 0.25); B85.visible = a > 0.01; B5.visible = b > 0.01; B85.position.y = -0.583 + (1 - a) * 0.7; B5.position.y = -0.583 + (1 - b) * 0.7;
    const ay = (d) => (d > 0 ? 1 - Math.exp(-d * 4) * Math.cos(d * 9) : 0); TIMB.userData.miring(0.32 * ay(s - tA) - 0.06 * ay(s - tB));
  }
  SHOT.forEach((x) => { if (x.t > 56.9 && x.t < 65.5) x.m = "duel"; else if (x.t > 66 && x.t < 68) x.m = "lesu"; });   // suasana: duel pekat, menyerah redup
  const DUR = window.POTONG_LELANG.DUR;
  for (let i = SHOT.length - 1; i >= 0; i--) { if (SHOT[i].t > 0 && DI(SHOT[i].t) && !SHOT[i].simpan) SHOT.splice(i, 1); else SHOT[i].t = M(SHOT[i].t); }
  SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });
  const JUDUL = [], LABEL = [], CHIP = [];
  SHOT.forEach((sh) => { (sh.teks || []).forEach(([a, b, h]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h])); (sh.label || []).forEach(([a, b, j, sub, w]) => LABEL.push([sh.t0 + a, sh.t0 + b, j, sub, w])); });
  TAWAR.forEach(([t, a, n], i) => { if (i === 3) return; const nx = TAWAR[i + 1], ak = Math.min(nx ? nx[0] - 0.03 : 99, t + (i === 5 ? 1.05 : i < 3 ? 0.9 : 1.35), i === 6 ? M(58.08) : 999, i === 11 ? M(65.43) : 999); LABEL.push([t, ak, "RP" + a, n + " · PLANG " + NOMOR[n], i > 5 ? MERAH : HIJAU]); });
  LABEL.push([M(68.5), M(69.15), "145.000 + 155.000", "Mak Ijah + Pak Darto", "#444"], [M(69.18), M(70.38), "= 300.000", "untuk selembar 100 ribu", MERAH]);
  LABEL.sort((a, b) => a[0] - b[0]);
  const KATA = window.KATA_LELANG || [];
  const KUNING = new Set(["LELANG", "SERIBU", "RONGSOK", "MOGOK", "MARAH", "KEPALANG", "BANYAK", "TERTINGGI", "KEDUA", "BAYAR", "MURAH", "JELAS", "RUGI", "REBUTAN", "MUNDUR", "BERHENTI", "ANEHNYA", "MENYERAH", "DOLAR", "AKAL", "UNTUNG", "TAKUT", "GENGSI", "GENGSINYA", "JUDI", "MODAL", "HUBUNGAN", "MENYAKITKAN", "LAMA", "MOTOR", "MAHAL", "KABUR", "ANGKA"]);
  const GRADE = { duel: { sat: 1.12, kon: 1.14, suhu: -0.02, exp: 0.76, vig: 0.5 }, lesu: { sat: 0.82, kon: 1.06, suhu: -0.08, exp: 0.66, vig: 0.45 }, hook: { sat: 0.12, kon: 1.12, suhu: -0.08, exp: 1.05, vig: 0.42 }, cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, apes: { sat: 0.92, kon: 1.04, suhu: 0.0, exp: 0.95, vig: 0.3 }, jemawa: { sat: 1.18, kon: 1.1, suhu: 0.06, exp: 1.02, vig: 0.26 }, sunyi: { sat: 0.95, kon: 1.03, suhu: 0, exp: 0.98, vig: 0.3 },
    hangat: { sat: 1.14, kon: 1.04, suhu: 0.08, exp: 1.12, vig: 0.22 }, malam: { sat: 1.12, kon: 1.04, suhu: 0.02, exp: 1.25, vig: 0.3 }, tegang: { sat: 0.95, kon: 1.1, suhu: -0.01, exp: 0.88, vig: 0.42 }, wow: { sat: 1.18, kon: 1.07, suhu: 0.06, exp: 1.05, vig: 0.22 }, murung: { sat: 0.6, kon: 1.05, suhu: -0.1, exp: 1.0, vig: 0.42 }, papan: { sat: 1.1, kon: 1.04, suhu: 0.08, exp: 1.12, vig: 0.22 } };

  // ---------------- efek komik (4 momen puncak saja) ----------------
  const EFEK = EfekKomik.buat(camera, [
    { t: 1.75, d: 0.75, jenis: "ledak", teks: "DUK!", di: () => L.alas.position.clone().add(v3(0, 0.1, 0)), geser: [-0.02, -0.16], besar: 0.19 },
    { t: M(56.95), d: 0.7, jenis: "garis" },
    { t: M(58.1), d: 0.5, jenis: "kaget", di: () => [ijah, FIG[0], FIG[2]].map((k) => ({ p: kepala(k).add(v3(0, k.U.kepalaR * 0.95, 0)), r: k.U.kepalaR })) },
    { t: M(64.33), d: 0.9, jenis: "garis", warna: EfekKomik.WARNA.kuning }
  ]);
  // ---------------- papan kapur: timbangan rugi ----------------
  const KPR = EfekKomik.kapur(2.5, 2.3); KPR.mesh.position.set(GX, 1.72, -0.585); scene.add(KPR.mesh);
  function timbangKapur(t, s, tA, tB) {
    const ay = (d) => (d > 0 ? 1 - Math.exp(-d * 4) * Math.cos(d * 9) : 0), mir = 0.24 * ay(s - tA) - 0.05 * ay(s - tB), g = cl(s / 0.7, 0, 1), a = ss((s - tA + 0.3) / 0.3), b = ss((s - tB + 0.3) / 0.3);
    KPR.set(t, (K) => { const cx = 480, cy = 300, R = 245, p = (k) => cl(g * 3 - k, 0, 1), ux = Math.cos(mir) * R, uy = Math.sin(mir) * R, Lx = cx - ux, Ly = cy + uy, Rx = cx + ux, Ry = cy - uy, M1 = "#ff7a6a", H1 = "#8df0a0";
      K.garis([[cx, cy], [cx, 800]], p(0), 13); K.garis([[cx - 130, 805], [cx + 130, 805]], p(0.4), 13); K.garis([[Lx, Ly], [Rx, Ry]], p(1), 13); K.lingkar(cx, cy, 18, 18, p(1), 9, "#ffd21a");
      for (const [x, y] of [[Lx, Ly], [Rx, Ry]]) { K.garis([[x, y], [x - 110, y + 250]], p(1.6), 6); K.garis([[x, y], [x + 110, y + 250]], p(1.6), 6); const P = []; for (let i = 0; i <= 12; i++) { const q = i / 12; P.push([x - 130 + 260 * q, y + 250 + 46 * Math.sin(q * P_)]); } K.garis(P, p(2), 10); }
      if (a > 0.01) { const y = Ly + 250 - 190 - (1 - a) * 160; K.kotak(Lx - 105, y, 210, 180, a, 10, M1); K.teks("RUGI", Lx, y + 58, 62, a, "#ffffff"); K.teks("85.000", Lx, y + 122, 60, a, M1); }
      if (b > 0.01) { const y = Ry + 250 - 120 - (1 - b) * 160; K.kotak(Rx - 88, y, 176, 120, b, 9, H1); K.teks("RUGI", Rx, y + 34, 46, b, "#ffffff"); K.teks("5.000", Rx, y + 84, 60, b, H1); K.lingkar(Rx, y + 60, 140, 112, cl((s - tB - 0.35) / 0.4, 0, 1), 12, "#ffd21a"); } });
  }
  const P_ = Math.PI, TATAKAN = []; PH.grup.traverse((o) => { const q = o.geometry && o.geometry.parameters; if (q && (q.radiusTop === 0.22 || q.radiusTop === 0.25)) TATAKAN.push(o); });

  // ---------------- overlay ----------------
  const css = document.createElement("style");
  css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
    .sub{bottom:30%;padding:0 15% 0 7%;font-size:min(8vw,4.5vh);letter-spacing:.02em}.sub.k{color:#ffd21a}.judul{top:14%;font-size:min(13vw,7.4vh);line-height:1.05;color:#ffd21a}
    .cta{top:10%;font-size:min(9.5vw,5.4vh);line-height:1.15;color:#ffd21a}.cta small{display:block;font-size:.6em;color:#fff;margin-top:.5em}
    #gelap{position:fixed;inset:0;background:#000;pointer-events:none;z-index:10;opacity:0}#putih{position:fixed;inset:0;background:#fff;pointer-events:none;z-index:11;opacity:0}
    .lbl{top:7%;left:8%;right:8%;-webkit-text-stroke:0;text-shadow:none}.lbl b{display:inline-block;padding:.08em .4em;border-radius:.18em;font-size:min(11vw,6.2vh);font-weight:400;color:#fff;box-shadow:0 .08em 0 rgba(0,0,0,.35)}.lbl i{display:inline-block;margin-top:.45em;padding:.2em .6em;border-radius:.3em;background:#fff;color:#111;font:800 min(4.6vw,2.6vh) Arial,sans-serif;font-style:normal;box-shadow:0 .1em 0 rgba(0,0,0,.25)}
    .chip{bottom:38%;-webkit-text-stroke:0;text-shadow:none;font:800 min(6vw,3.4vh) Arial,sans-serif;color:#fff}.chip b{padding:.15em .5em;border-radius:.3em}.chip .mr{background:#d8281e}.chip .ab{background:#555}`;
  document.head.appendChild(css);
  const el = (cls) => { const d = document.createElement("div"); d.className = "ov " + cls; document.body.appendChild(d); return d; };
  const sub = el("sub"), judul = el("judul"), cta = el("cta"), lbl = el("lbl"), chip = el("chip"), gelap = document.createElement("div"), putih = document.createElement("div"); gelap.id = "gelap"; putih.id = "putih"; document.body.appendChild(gelap); document.body.appendChild(putih);
  const CAP = KATA.map((k) => k.slice()); CAP.forEach((c, i) => { const n = CAP[i + 1]; c[2] = Math.min(c[1] + 0.85, n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4); });
  function overlay(t, sh) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]), c = CAP.find((x) => t >= x[1] && t < x[2]);
    const ts = c && !sh.cta && (!J || t < 3.3) ? c[0].replace(/["“”:!?]/g, "").replace(/[.,]+$/, "").replace(/\.+$/, "").toUpperCase() : ""; if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; sub.classList.toggle("k", KUNING.has(ts)); }
    if (J) { judul.style.fontSize = t < 3.4 ? 'min(11vw,6.2vh)' : ''; judul.style.top = t < 3.4 ? '9%' : ''; if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.12)) / 0.12)); judul.style.opacity = k; judul.style.transform = `scale(${(0.6 + 0.4 * u + Math.sin(u * P) * 0.25).toFixed(3)})`; } else judul.style.opacity = 0;
    if (sh.cta) { if (!cta.dataset.k) { cta.dataset.k = 1; cta.innerHTML = 'KAMU BERHENTI<br>DI ANGKA BERAPA?<small>JUJUR DI KOMEN 👇</small>'; } const k = ss((t - sh.t0) / 0.25); cta.style.opacity = k; cta.style.transform = "scale(" + (0.7 + 0.3 * k + Math.sin(k * P) * 0.12).toFixed(3) + ")"; } else cta.style.opacity = 0;
    gelap.style.opacity = sh.gelap ? sh.gelap(t - sh.t0) : 0; putih.style.opacity = sh.putih ? sh.putih(t - sh.t0) : 0;
    const L = LABEL.find((x) => t >= x[0] && t < x[1]); if (L) { if (lbl.dataset.k !== L[2]) { lbl.dataset.k = L[2]; lbl.innerHTML = `<b style="background:${L[4]}">${L[2]}</b><br><i>${L[3]}</i>`; } const u = ss((t - L[0]) / 0.15), k = u * (1 - ss((t - (L[1] - 0.12)) / 0.12)); lbl.style.opacity = k; lbl.style.transform = `translateY(${((1 - u) * -20).toFixed(1)}px) scale(${(0.85 + 0.15 * u).toFixed(3)})`; } else lbl.style.opacity = 0;
    const C = CHIP.find((x) => t >= x[0] && t < x[1]); if (C) { if (chip.dataset.k !== C[2]) { chip.dataset.k = C[2]; chip.innerHTML = C[2]; } chip.style.opacity = ss((t - C[0]) / 0.15) * (1 - ss((t - (C[1] - 0.12)) / 0.12)); } else chip.style.opacity = 0;
  }
  // balon pikiran (shot 34)
  const css2 = document.createElement("style"); css2.textContent = ".pikir{position:fixed;z-index:19;pointer-events:none;transform:translate(-50%,-100%);background:#fff;color:#111;font:800 min(4.3vw,2.4vh)/1.2 Arial,sans-serif;padding:.45em .7em;border-radius:1em;box-shadow:0 .1em 0 rgba(0,0,0,.3);white-space:nowrap;text-align:center;display:none}.pikir b{color:#d8281e}"; document.head.appendChild(css2);
  const PIKIR = [ijah, darto].map((k) => { const d = document.createElement("div"); d.className = "pikir"; d.innerHTML = "Kalau berhenti,<br><b>rugi besar!</b>"; document.body.appendChild(d); return [k, d]; });

  // ---------------- update ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = shotDi(t), sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1);
    for (const k of TOKOH) { k.root.visible = false; k.root.position.y = 0; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; k.tangan("L", "santai"); k.tangan("R", "santai"); }
    PROP.forEach((p) => (p.visible = false)); KPR.mesh.visible = false; TATAKAN.forEach((o) => (o.visible = !sh.n.includes("timbangan"))); PLANG.forEach((p) => (p.visible = false)); ASAP.sembunyi(); L.uang.userData.uang.visible = true; L.uang.rotation.y = sh.balik ? P : 0; PALU.position.set(-0.1, L.ya + 0.05, 0.62); PALU.rotation.set(0, 0.3, -P / 2);
    const px = { S: 0, B: BX, G: GX, D: DX }[sh.set], dS = sh.set === "S"; [L.meja, L.alas, L.palu, L.uang, L.papan, L.aturan, L.balai.grup, HAL.grup].forEach((o) => (o.visible = dS)); gB.grup.visible = sh.set === "B"; PH.grup.visible = sh.set === "G"; GELAP.forEach((o) => (o.visible = sh.set === "D"));
    let ta = null; for (const x of TAWAR) if (t >= x[0]) ta = x; if (ta) { L.papan.userData.set({ angka: ta[1], nama: ta[2], merah: ta[0] > M(56) }); L.papan.userData.denyut(Math.exp(-(t - ta[0]) * 5)); } else { L.papan.userData.set({ angka: t > 6.6 ? "1.000" : "100.000", judul: t > 6.6 ? "MULAI" : "LELANG", nama: "UANG 100 RIBU" }); L.papan.userData.denyut(0); }
    if (sh.raksasa) { RAKSASA.visible = true; RAKSASA.position.set(0, 0, 2.3); RAKSASA.userData.set(sh.raksasa); RAKSASA.userData.denyut(Math.exp(-s * 6)); [L.papan, L.aturan, L.meja, L.alas, L.palu, L.uang].forEach((o) => (o.visible = false)); }
    sh.a(s, t); TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30)); L.update(t); if (dS) { HAL.update(t); HAL.depan.visible = !sh.raksasa; HAL.ayam.forEach((a) => (a.root.visible = sh.w !== "senja" && t > 2.5)); if (sh.cta) HAL.ayam[0].root.position.set(0.0, 0, 2.15); } if (gB.update) gB.update(t);
    const wk = sh.w + sh.set; if (wk !== wSekarang) { wSekarang = wk; scene.environment = envLangit(sh.w); W.set(sh.w, v3(px, 0, dS && sh.balik ? 2.5 : 0)); }
    LAMPU_G.forEach(([l, I]) => (l.intensity = sh.set === "G" ? I * 0.27 : 0)); LAMPU_S.forEach(([l, I]) => (l.intensity = dS ? I * (sh.w === "senja" ? 0.5 : 0.85) : 0)); SPOT.intensity = sh.set === "D" ? (sh.spot * 2.2 || (sh.terang ? 1.2 : 0)) : 0;
    const kk = sh.keringat && sh.keringat(); KRINGAT.update(t, kk ? kk.J.tengkorak : joni.J.tengkorak, { kuat: kk ? 1 : 0, R: (kk || joni).U.kepalaR, dingin: 0 });
    const c = sh.c(s, u);
    if (sh.punch) { const k = 1 - ss(s / 0.28); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * k)); }
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
    ISI.position.copy(c.l).add(v3(0.8, 1.2, sh.balik ? -3 : 3)); ISI.target.position.copy(c.l); ISI.target.updateMatrixWorld(); ISI.intensity = sh.set === "S" ? (sh.balik ? 1.15 : sh.w === "senja" ? 0.7 : 1.1) : sh.set === "B" ? 0.6 : sh.set === "G" ? 1.1 : 0; ISI.color.setRGB(1, 0.95, 0.88);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); W.ikutiKamera(camera);
    const G = GRADE[sh.m] || GRADE.cerah; R.toneMappingExposure = G.exp;
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); EFEK.gambar(t); overlay(t, sh);
    PIKIR.forEach(([k, d], j) => { if (!sh.pikir) { d.style.display = "none"; return; } const p = kepala(k).add(v3(0, k.U.kepalaR * 2 + 0.1, 0)).project(camera), q = ss((s - 0.5 - j * 0.5) / 0.2); d.style.display = q > 0.01 ? "block" : "none"; d.style.opacity = q; d.style.left = ((p.x * 0.5 + 0.5) * 100).toFixed(2) + "%"; d.style.top = ((-p.y * 0.5 + 0.5) * 100).toFixed(2) + "%"; });
    const tm = document.getElementById("time"); if (tm) tm.textContent = t.toFixed(2) + " · shot " + sh.n;
  }
  // ---------------- pemutar ----------------
  const vo = document.getElementById("vo"), adaVO = vo && vo.getAttribute("src");
  let main = false, tm = 0, t0 = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (adaVO) { if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); } t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; if (adaVO) vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = adaVO ? vo.currentTime : performance.now() / 1000 - t0; if (tm >= DUR) { main = false; btn.textContent = "▶ Putar"; tm = DUR - 0.01; } seek.value = tm; update(tm); } })();
  const ENV = {}; function envLangit(w) { if (!ENV[w]) { W.set(w, v3(0, 0, 0)); ENV[w] = S.envDariLangit(W.sky); } return ENV[w]; }
  ["pagi", "senja", "malam", "mendung"].forEach(envLangit);
  TOKOH.forEach((k) => (k.root.visible = true)); PROP.forEach((p) => (p.visible = true)); KPR.mesh.visible = true; if (R.compile) R.compile(scene, camera); S.render(0);
  window.LelangUang = { update, render: update, DUR, SHOT, TOKOH, camera, scene };
  update(0.8);
})();
