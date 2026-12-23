/* MANGGA GRATIS — adegan final (9:16). Daftar shot mengikuti PRA-PRODUKSI.md.
   v2: waktu DIKUNCI ke VO (vo-mangga-jeda.m4a = VO asli + hening JEDA dtk di JEDA_DI, lihat buat-vo-jeda.js). Awal shot = VO_T.
   Semua aksi memakai s = detik sejak awal shot. Set: kebun mangga (x=0) · papan hitung (x=300). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));
  const v3 = (x, y, z) => new V(x, y, z);

  // ---------------- renderer & suasana ----------------
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });

  // ---------------- set ----------------
  const K = SetKampung.kebunMangga(scene, v3(0, 0, 0));
  const TJ = K.pohonJoni, TD = K.pohonDarto, TDB = K.pohonDartoBotak;
  [TJ, TD, TDB].forEach((t) => t.updateMatrixWorld(true));
  K.lonceng.position.y = 2.42;   // lonceng terjangkau anak (dasar ±1,13 m)
  const PJ = K.titik.papanJoni, PD = K.titik.papanDarto, TR = K.titik.teras, KR = K.titik.keranjang;
  const PAPAN_J0 = K.papanJoni.position.clone();
  const dahanW = (tree, i, f) => { const u = tree.userData.dahan[i], Tb = tree.userData.tinggi * 0.38; return tree.localToWorld(v3(u.x * 0.4, Tb + 0.15, u.z * 0.4).lerp(u.clone(), f)); };
  const buahDekat = (tree, p) => { let best = null, d = 1e9; tree.userData.buah.forEach((b) => { const w = tree.localToWorld(b.position.clone()), dd = w.distanceTo(p); if (dd < d) { d = dd; best = [b, w]; } }); return best; };
  const BUAH1A = TD.userData.buah.slice().map((b) => [b, TD.localToWorld(b.position.clone())]).sort((a, b) => (b[1].z - a[1].z) - (a[1].y - b[1].y) * 2)[0], BUAH1W = BUAH1A[1], BUAH1 = BUAH1A[0];
  const POS_K1 = [BUAH1W.x + 1.0, BUAH1W.z + 0.45];   // anak berdiri di bawah-depan buah
  // papan hitung
  const PH = SetKampung.papanHitung(scene, v3(300, 0, 0));
  const lokPH = (p) => p.clone().sub(v3(300, 0, 0));
  const tPH = (o, p, ry, sk) => { o.position.copy(lokPH(p)); o.rotation.y = ry || 0; if (sk) o.scale.setScalar(sk); PH.grup.add(o); return o; };
  const G_LARANG = tPH(Properti.papanTulisan({ baris: [["DILARANG", 210, "#d8201a"], ["MENCURI!", 230, "#d8201a"]], latar: "#fff4e0", bingkai: "#c8201a", lebar: 0.6, tinggi: 0.38, tiang: 0.12 }), PH.titik.kiri, 0, 1.25);
  const G_GEMBOK = tPH(new T3.Group(), PH.titik.kiri.clone().add(v3(0.25, 0, 0.15)), 0, 1);
  { const m = new T3.MeshStandardMaterial({ color: new T3.Color("#d8b030").convertSRGBToLinear(), roughness: 0.3, metalness: 0.8 }); const b = new T3.Mesh(new T3.BoxGeometry(0.12, 0.14, 0.05), m); b.position.y = 0.07; b.castShadow = true; G_GEMBOK.add(b);
    const s = new T3.Mesh(new T3.TorusGeometry(0.045, 0.01, 8, 20, P), new T3.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.3, metalness: 0.9 })); s.position.y = 0.14; G_GEMBOK.add(s); }
  const G_GRATIS = tPH(Properti.papanTulisan({ baris: [["GRATIS,", 230, "#1a8a3a"], ["AMBIL SAJA", 170, "#1a6a2a"]], latar: "#f8f2dc", bingkai: "#2a8a4a", lebar: 0.6, tinggi: 0.37, tiang: 0.12 }), PH.titik.kanan, 0, 1.25);
  const G_MLESU = tPH(new T3.Group(), PH.titik.kanan.clone().add(v3(0.04, 0.11, 0.12)), 0);
  { const m = Properti.mangga({ matang: 0.8, ukuran: 1.6 }); m.rotation.z = P / 2; m.position.copy(v3(0, -0.105 * 1.6, 0).applyEuler(m.rotation)).negate(); G_MLESU.add(m); }
  const G_KOTAK = tPH(Properti.kotakJanganDibuka({ ukuran: 0.36 }), PH.titik.tengah, 0, 1);
  const LAMPU = { G: [] }; { const ls = []; PH.grup.traverse((o) => o.isLight && ls.push(o)); ls.forEach((l) => { scene.attach(l); if (l.target) scene.attach(l.target); LAMPU.G.push([l, l.intensity]); }); }
  const nyalakanLampu = (set) => LAMPU.G.forEach(([l, I]) => (l.intensity = set === "G" ? I : 0));

  // ---------------- properti main ----------------
  const add = (o) => (scene.add(o), o);
  const M_PETIK = add(Properti.mangga({ matang: 0.85, ukuran: 1.25 })), M_MUDA = add(Properti.mangga({ matang: 0.05, ukuran: 1.0 })), M_JONI = add(Properti.mangga({ matang: 0.9, ukuran: 1.3 }));
  const M_ANAK = [0, 1, 2].map(() => add(Properti.mangga({ matang: 0.8, ukuran: 1.0 })));
  const SAPU_D = add(Properti.sapuLidi()), SAPU_M = add(Properti.sapuLidi({ gagang: 0.85 }));
  const KURSI = add(Properti.kursi({ tinggi: 0.42 }));
  const PAPAN_BAWA = add(Properti.papanTulisan({ baris: [["GRATIS,", 230, "#1a8a3a"], ["AMBIL SAJA", 170, "#1a6a2a"]], latar: "#f8f2dc", bingkai: "#2a8a4a", lebar: 0.62, tinggi: 0.4, tiang: 0.35 }));
  const DAUN = add(new T3.Mesh(new T3.CircleGeometry(0.05, 6), new T3.MeshStandardMaterial({ color: new T3.Color("#4a8a34").convertSRGBToLinear(), roughness: 0.8, side: T3.DoubleSide })));
  const GALAH = add(new T3.Mesh(new T3.CylinderGeometry(0.014, 0.02, 1, 7), new T3.MeshStandardMaterial({ color: new T3.Color("#c8a65a").convertSRGBToLinear(), roughness: 0.7 }))); GALAH.castShadow = true;
  const GALAH2 = add(GALAH.clone());
  const PROP = [GALAH, GALAH2, M_PETIK, M_MUDA, M_JONI, ...M_ANAK, SAPU_D, SAPU_M, KURSI, PAPAN_BAWA, DAUN];

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), darto = tk("pak_darto"), mbah = tk("mbah_sumi");
  const ANAK = ["anak_ketua", "anak_topi", "anak_biru", "anak_hijau", "anak_oranye"].map(tk), [ketua, topi, biru, hijau, oranye] = ANAK;
  const TOKOH = [joni, darto, mbah, ...ANAK];
  const tampil = (...ks) => ks.forEach((k) => (k.root.visible = true));
  const naik = (k, h) => { k.root.position.y += h; k.root.updateMatrixWorld(true); };
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const kepala = (k) => k.posisi("kepala");
  const CAM = () => camera.position.clone();
  function raih(k, s, target, w, bentuk, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1, rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, cl(w, 0, 1)), pole || lok(k, sx * 0.8, 0.5, -0.4)); k.tangan(s, "santai", bentuk || "genggam", w); }
  const diKepalan = (k, s, m, uk) => { const T = k.J["tangan" + s]; T.updateWorldMatrix(true, false); const f = T.localToWorld(v3(0, -0.075, 0.015)); m.position.copy(f).add(v3(0, 0.105 * uk + 0.02, 0)); m.quaternion.identity(); m.visible = true; };
  const sepanjang = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); o.visible = true; };
  const mulutK = (k) => { const R0 = k.U.kepalaR; k.J.tengkorak.updateWorldMatrix(true, false); return k.J.tengkorak.localToWorld(v3(-R0 * 0.12, -R0 * 0.55, R0 * 1.32)); };
  // anak duduk di dahan (pose duduk dihitung di tanah lalu diangkat ke dahan)
  const diDahan = (k, t, p, arah) => { Gerak.duduk(k, t, { kursi: [p.x, p.z], arah, dudukY: 0.45, tDuduk: -10 }); naik(k, p.y - 0.45 * (k.root.scale.y || 1) + 0.02); };
  // anak memegang galah bambu: pangkal di depan pinggang, ujung ke titik sasaran (mengait mangga)
  const pakaiGalah = (k, g, ujung) => { const pk = lok(k, -0.05, 0.75, 0.3), d = ujung.clone().sub(pk), L = d.length() + 0.25, a = pk.clone().addScaledVector(d.normalize(), -0.25);
    g.visible = true; g.scale.set(1, L, 1); g.position.copy(a).addScaledVector(d, L / 2); g.quaternion.setFromUnitVectors(v3(0, 1, 0), d);
    raih(k, "R", a.clone().addScaledVector(d, 0.42), 1, "genggam", lok(k, -0.8, 0.4, 0.2)); raih(k, "L", a.clone().addScaledVector(d, 0.7), 1, "genggam", lok(k, 0.8, 0.6, 0.2)); };
  const KECUT = { alis: 0.3, alisT: -0.006, miring: 0.2, kelopak: 0.92, pupil: 1, lebar: 0.6, senyum: -0.7, buka: 0.4, gigi: 1, pipi: 0.6 };
  const TAWA = { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 };
  const tawa = (k, s, kuat) => { k.J.dada.rotation.x -= (0.1 + 0.04 * Math.abs(Math.sin(s * 13))) * kuat; k.J.kepala.rotation.x -= (0.25 + 0.06 * Math.abs(Math.sin(s * 13))) * kuat; k.root.position.y += Math.abs(Math.sin(s * 13)) * 0.015 * kuat; k.root.updateMatrixWorld(true); };

  // ---------------- dialog ----------------
  const BARIS = [], KODE = new Map([[joni, 1], [darto, 2], [ketua, 3]]);
  let ls = null;
  function bicara(k, t) { if (!ls) return null; const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; return v; }

  // ---------------- kamera ----------------
  const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
  const keKepala = (k, ofs0, ofs1, mm, ofsL) => (s, u) => { const h = kepala(k); return { p: h.clone().add(v3(...ofs0).lerp(v3(...ofs1), ss(u))), l: h.clone().add(v3(...(ofsL || [0, -0.05, 0]))), mm, gg: 0.25 }; };
  const insertPapan = (s, u) => ({ p: PJ.clone().add(v3(0.12 - u * 0.04, 0.02, 1.25 - u * 0.35)), l: PJ.clone(), mm: 32, gg: 0.15 });
  const anakJalan = (t, x0, z, gaya, list) => list.forEach((k, j) => Gerak.jalan(k, t + j * 0.21, { gaya, asal: [x0 - j * (gaya === "lari" ? 1.6 : 1.0), z + (j % 2) * 0.6], arah: P / 2 }));

  // ---------------- daftar shot ----------------
  // t = detik mulai, set: K kebun | G papan hitung, w = waktu langit, m = mood, a(s,t) aksi, c(s,u) kamera, teks/label/chip relatif shot
  const SHOT = [
    // ===== HOOK =====
    { t: 0.0, set: "K", w: "pagi", m: "cerah", n: "1 HOOK galah mengait, mangga disambar", punch: 0.3, teks: [[0.15, 2.2, "DICOLONG!"]],
      a(s, t) { tampil(ketua); Gerak.diam(ketua, t, { asal: POS_K1, arah: -P / 2 + 0.95 }); const jatuh = ss((s - 0.55) / 0.4);
        if (s < 0.55) { pakaiGalah(ketua, GALAH, BUAH1W.clone().add(v3(Math.sin(s * 20) * 0.03, -0.05, 0))); }
        else { BUAH1.visible = false; const tg = lok(ketua, 0, 1.02, 0.4); raih(ketua, "R", lok(ketua, -0.09, 1.02, 0.34), 1, "buka"); raih(ketua, "L", lok(ketua, 0.09, 1.02, 0.34), 1, "buka");
          M_PETIK.visible = true; M_PETIK.position.copy(BUAH1W.clone().lerp(tg.clone().add(v3(0, 0.06, 0)), jatuh)).add(v3(0, Math.sin(jatuh * P) * 0.15, 0)); M_PETIK.rotation.set(jatuh * 4, 0, 0); }
        ketua.setEkspresiLangsung(s < 0.9 ? "licik" : TAWA); ketua.lihat(s < 1.0 ? BUAH1W : CAM()); },
      c: (s, u) => { const h = kepala(ketua); return { p: h.clone().add(v3(0.75, -0.05, 1.45 - u * 0.2)), l: h.clone().lerp(BUAH1W, 0.3), mm: 26, gg: 0.25 }; } },
    { t: 1.5, set: "K", w: "pagi", m: "cerah", n: "2 wide: pohon tetangga botak, anak berlarian", botak: true,
      a(s, t) { tampil(biru, hijau, oranye); anakJalan(s + 0.3, 1.0, 0.2, "lari", [biru, hijau, oranye]); [biru, hijau, oranye].forEach((k) => k.setEkspresiLangsung(TAWA)); },
      c: cam([0.2, 1.0, 3.6], [0.4, 1.05, 3.3], [4.8, 1.4, -2.2], [5.2, 1.5, -2.2], 22, 24) },
    { t: 3.0, set: "K", w: "pagi", m: "cerah", n: "3 push-in pohon Joni yang PENUH", botak: true,
      a() {}, c: cam([-1.2, 1.2, 4.0], [-2.0, 1.7, 1.2], [-2.6, 2.4, -3.0], [-2.6, 2.9, -3.0], 26, 30) },
    { t: 4.5, set: "K", w: "pagi", m: "cerah", n: "4 insert papan GRATIS (TANAM)", botak: true, teks: [[1.5, 3.1, "GRATIS?!"]], c: insertPapan, a() {} },
    { t: 7.0, set: "K", w: "pagi", m: "mundur", n: "5 rewind: 2 bulan lalu", teks: [[0, 0.8, "2 BULAN<br>LALU"]], gelap: () => 0.3, botak: true,
      a() {}, c: (s, u) => ({ p: PJ.clone().add(v3(0.1, 0.1, 0.9 + u * 2.4)), l: PJ.clone(), mm: 32, gg: 1.0 }) },
    // ===== MASALAH ×3 (dulu: tanpa papan, gerbang tertutup) =====
    { t: 7.5, set: "K", w: "pagi", m: "apes", n: "6 GAGAL 1: dipagari, dilompati", dulu: true, tunda: 2.0, chip: [[1.8, 3.7, '<b class="mr">GAGAL 1</b>']],
      // s<-0.9 Joni memergoki (kaget, menunjuk "HEI!") · -0.9 lari mengejar · anak menoleh kaget lalu lompat (tolak ±1,0, mendarat ±1,7)
      // · Joni tiba tepat saat anak melayang, berhenti di pagar, mengacungkan kepalan sambil teriak · anak tertawa dari luar pagar
      a(s, t) { tampil(ketua, joni); Gerak.lompat(ketua, s, 0.5, { asal: [-0.85, -2.85], arah: 0.45, tinggi: 0.95, jarak: 1.6 }); diKepalan(ketua, "R", M_PETIK, 1.25);
        ketua.setEkspresiLangsung(s < -0.8 ? "licik" : s < 1.3 ? "kaget" : TAWA); ketua.lihat(s < -0.8 ? M_PETIK.position : s < 1.3 ? kepala(joni) : CAM());
        const JA = { gaya: "lari", asal: [-5.65, -3.84], arah: 1.25 };   // berhenti ±(-1,8, -2,55): kiri anak, dekat pagar
        if (s < -0.9) { Gerak.diam(joni, t, { asal: JA.asal, arah: JA.arah }); raih(joni, "R", lok(joni, -0.25, 1.25, 0.55), ss((s + 1.85) / 0.25), "tunjuk", lok(joni, -0.8, 0.8, -0.2));
          joni.setEkspresiLangsung(s < -1.75 ? "curiga" : "kaget"); joni.st.mulutTambah = 0.6 * env(s, -1.75, -1.65, -1.2, -1.0); }
        else { Gerak.jalanBerhenti(joni, s + 0.9, Object.assign({ tBerhenti: 1.35 }, JA)); joni.setEkspresiLangsung("marah");
          const w = ss((s - 0.75) / 0.25), gy = Math.sin(s * 19) * 0.05 * w; raih(joni, "R", lok(joni, -0.18, 1.62 + gy, 0.32), w, "genggam", lok(joni, -0.9, 1.0, -0.2));
          joni.st.mulutTambah = 0.55 * env(s, 0.8, 0.9, 1.6, 1.8) * (0.7 + 0.3 * Math.abs(Math.sin(s * 15))); }
        joni.lihat(kepala(ketua)); },
      c: cam([0.35, 1.0, -0.7], [0.25, 1.0, -0.6], [-1.9, 0.9, -2.9], [-1.35, 1.05, -2.3], 26, 26) },
    { t: 9.5, set: "K", w: "malam", m: "malam", n: "7 GAGAL 2: dijaga, ketiduran", dulu: true, chip: [[0.1, 1.8, '<b class="mr">GAGAL 2</b>']],
      a(s, t) { tampil(joni, topi); KURSI.visible = true; KURSI.position.set(-2.0, 0, -2.6); KURSI.rotation.y = 0;
        GerakX.dudukLesu(joni, t, { kursi: [-2.0, -2.6], arah: 0, dudukY: 0.42, lesu: 0.6 }); const f = ((s + 0.6) % 1.9) / 1.9, turun = ss(f / 0.85) * (1 - ss((f - 0.9) / 0.08));
        joni.J.kepala.rotation.x += -0.12 + 0.28 * turun; joni.J.perut.rotation.x -= 0.12; joni.st.kedipManual = cl(0.4 + 0.6 * ss((f - 0.15) / 0.6), 0, 1); joni.setEkspresiLangsung("datar"); joni.st.mulutTambah = 0.25 * turun;
        GerakX.endap(topi, s + 0.5, { asal: [-3.6, -4.0], arah: P / 2 }); topi.setEkspresiLangsung("licik"); },
      c: cam([-1.6, 1.2, -0.95], [-1.65, 1.15, -1.15], [-2.0, 0.85, -2.35], [-2.0, 0.85, -2.35], 26, 28) },
    { t: 11.5, set: "K", w: "pagi", m: "apes", n: "8 GAGAL 3: lonceng malah dibunyikan → Joni lesu", dulu: true, tunda: 1.0, chip: [[0.1, 3.2, '<b class="mr">GAGAL 3</b>']],
      a(s, t) { const B = K.lonceng.position.clone();
        if (s < 1.5) { tampil(topi); Gerak.diam(topi, t, { asal: [B.x + 0.3, B.z + 0.05], arah: 0.1 }); const goy = Math.sin(s * 10) * 0.06 * ss((s - 0.3) / 0.2);
          raih(topi, "R", v3(B.x + goy * 0.5, 1.15, B.z), ss(s / 0.3), "genggam", lok(topi, -0.9, 0.5, -0.4)); K.lonceng.userData.ayun(-goy * 0.4 + Math.sin(s * 10 - 0.8) * 0.03);
          topi.setEkspresiLangsung(TAWA); topi.lihat(CAM()); }
        else { tampil(joni); GerakX.gestur(joni, t, "bahu", env(s, 1.6, 1.9, 9, 9), { asal: [-1.9, -1.35], arah: 0.2, u: s }); joni.setEkspresiLangsung("sedih"); joni.lihat(CAM()); } },
      c: (s, u) => s < 1.5 ? { p: K.lonceng.position.clone().add(v3(0.55, -1.35, 1.55)), l: K.lonceng.position.clone().add(v3(0.2, -1.4, 0)), mm: 32, gg: 0.25 } : { p: v3(-1.65, 2.3, 0.1), l: v3(-1.9, 1.0, -1.35), mm: 30, gg: 0.25 } },
    // ===== PEREMEH =====
    { t: 14.0, set: "K", w: "pagi", m: "jemawa", n: "9 Darto low-angle bersedekap depan pagar besi",
      a(s, t) { tampil(darto); Gerak.diam(darto, t, { asal: [5.6, -1.5], arah: -0.25 }); const w = ss((s - 0.2) / 0.5);
        raih(darto, "R", lok(darto, 0.13, 1.0, 0.22), w, "genggam", lok(darto, -0.7, 0.9, 0.5)); raih(darto, "L", lok(darto, -0.13, 1.04, 0.25), w, "genggam", lok(darto, 0.7, 0.9, 0.5));
        darto.J.kepala.rotation.x -= 0.15 * w; darto.setEkspresiLangsung("licik"); darto.lihat(CAM()); },
      c: (s, u) => ({ p: v3(5.25, 0.42, 0.25 - u * 0.25), l: v3(5.6, 1.35, -1.5), mm: 24, gg: 0.25 }) },
    { t: 16.5, set: "K", w: "pagi", m: "jemawa", n: "10 insert papan DILARANG MENCURI", a() {},
      c: (s, u) => ({ p: PD.clone().add(v3(0.08, 0.02, 1.3 - u * 0.35)), l: PD.clone(), mm: 32, gg: 0.15 }) },
    { t: 18.5, set: "K", w: "pagi", m: "cerah", n: "11 wide dua pohon: jelas pohon Darto yang paling aman", dulu: true,
      a() {}, c: cam([1.9, 1.2, 6.8], [1.9, 1.3, 6.2], [1.9, 2.0, -3], [1.9, 2.0, -3], 18, 20) },
    // ===== PENGAMATAN =====
    { t: 21.0, set: "K", w: "pagi", m: "sunyi", n: "12 CU Joni berpikir", dulu: true,
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [-1.9, -1.4], arah: 0.15 }); joni.setEkspresiLangsung("curiga"); joni.lihat(v3(1.5, 0.8, -3.2)); },
      c: keKepala(joni, [0.25, -0.05, 1.3], [0.2, -0.05, 1.0], 36) },
    { t: 23.0, set: "K", w: "pagi", m: "sunyi", n: "13 insert keranjang Mbah Sumi, Mbah menyapu santai",
      a(s, t) { tampil(mbah); Gerak.diam(mbah, t, { asal: [TR.x - 0.7, TR.z + 0.95], arah: 0.4 }); mbah.J.perut.rotation.x += 0.18; mbah.root.updateMatrixWorld(true);
        const a = Math.sin(s * 3.2) * 0.55, uj = lok(mbah, Math.sin(a) * 0.4, 0, 0.5), at = lok(mbah, 0.05, 1.0, 0.18); sepanjang(SAPU_M, uj, at); SAPU_M.position.y = 0;
        raih(mbah, "R", SAPU_M.localToWorld(SAPU_M.userData.genggam(0.35)), 1, "genggam", lok(mbah, -0.7, 0.6, 0.1)); raih(mbah, "L", SAPU_M.localToWorld(SAPU_M.userData.genggam(0.85)), 1, "genggam", lok(mbah, 0.7, 0.8, 0));
        mbah.lihat(uj); mbah.setEkspresiLangsung("kalem"); },
      c: (s, u) => ({ p: KR.clone().add(v3(-0.25, 0.55, 0.95 - u * 0.2)), l: KR.clone().add(v3(-0.35, 0.05, 0)), mm: 28, gg: 0.2 }) },
    { t: 25.5, set: "K", w: "pagi", m: "cerah", n: "14 anak gigit mangga muda → kecut", tunda: 0.6,
      a(s, t) { tampil(topi); Gerak.diam(topi, t, { asal: [-0.6, -0.7], arah: 0 }); const ke = env(s, 0.2, 0.6, 0.9, 1.4), m = mulutK(topi);
        raih(topi, "R", lok(topi, -0.2, 0.95, 0.3).lerp(m.clone().add(v3(0, -0.1, -0.02)), ke), 1, "genggam", lok(topi, -0.7, 0.2, -0.1));
        diKepalan(topi, "R", M_MUDA, 1.0); if (ke > 0) { M_MUDA.position.lerp(m.clone().add(v3(0, 0.07, 0.02)), ke); }
        const gidik = Math.sin(s * 38) * 0.07 * env(s, 0.8, 0.9, 1.5, 2.0); topi.J.kepala.rotation.y += gidik;
        topi.setEkspresiLangsung(s < 0.8 ? "senang" : KECUT); if (s > 1.4) topi.lihat(CAM()); },
      c: keKepala(topi, [0.15, -0.1, 0.95], [0.12, -0.1, 0.8], 34, [0, -0.1, 0]) },
    { t: 27.5, set: "K", w: "pagi", m: "cerah", n: "15 ECU Joni: mereka bukan lapar… cari seru", teks: [[0, 0.45, "TING!"]], punch: 0.35,
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [-1.9, -1.4], arah: 0.15 }); bicara(joni, t); joni.setEkspresiLangsung("licik"); joni.lihat(CAM()); },
      c: keKepala(joni, [0.05, 0.0, 1.1], [0.03, 0.0, 0.75], 40, [0, 0.0, 0]) },
    { t: 30.0, set: "K", w: "pagi", m: "cerah", n: "16 dip: besoknya", teks: [[0, 0.6, "BESOKNYA"]], gelap: () => 1, a() {}, c: cam([0, 1.5, 6], [0, 1.5, 6], [0, 1.2, 0], [0, 1.2, 0], 30) },
    // ===== SIASAT =====
    { t: 30.6, set: "K", w: "pagi", m: "cerah", n: "17 Joni buka gerbang lebar-lebar",
      a(s, t) { tampil(joni); const th = -1.5 * ss((s - 0.4) / 1.1); K.gerbang.rotation.y = th; const uj = v3(-3.15 + 1.3 * Math.cos(-th), 0.8, -2.05 + 1.3 * Math.sin(-th));
        Gerak.diam(joni, t, { asal: [-1.75, -1.5], arah: -0.25 }); raih(joni, "R", uj, env(s, 0.15, 0.4, 0.9, 1.3), "buka", lok(joni, -0.7, 0.6, -0.5));
        joni.lihat(s < 1.3 ? uj : CAM()); joni.setEkspresiLangsung(s < 1.3 ? "kalem" : "senang"); },
      c: cam([-0.4, 1.15, 1.6], [-0.6, 1.1, 1.3], [-2.2, 0.85, -1.9], [-2.2, 0.85, -1.9], 24, 26) },
    { t: 32.5, set: "K", w: "pagi", m: "cerah", n: "18 papan GRATIS dipasang (insert)", pasangPapan: true, tunda: 0.4,
      a(s) { K.papanJoni.position.copy(PAPAN_J0).add(v3(0, 0.35 * (1 - ss((s - 0.2) / 0.35)), 0)); }, c: insertPapan },
    { t: 34.5, set: "K", w: "pagi", m: "jemawa", n: "19 Darto tertawa low-angle: gratis? besok botak!", sudahPapan: true,
      a(s, t) { tampil(darto); Gerak.diam(darto, t, { asal: [3.9, -1.45], arah: -0.75 }); tawa(darto, s, s < 1.0 ? 1 : 0.4);
        raih(darto, "L", lok(darto, 0.12, 0.72, 0.24), 1, "buka", lok(darto, 0.7, 0.7, 0.2)); if (s > 1.2) raih(darto, "R", lok(darto, -0.15, 1.05, 0.42), env(s, 1.3, 1.5, 4.0, 4.3), "tunjuk", lok(darto, -0.7, 0.6, -0.3));
        bicara(darto, t); darto.setEkspresiLangsung(s < 1.2 ? TAWA : "licik"); darto.lihat(CAM()); },
      c: (s, u) => ({ p: lok(darto, 0.15, 0.5, 1.5 - u * 0.25), l: kepala(darto).add(v3(0, -0.08, 0)), mm: 28, gg: 0.3 }) },
    { t: 37.0, set: "K", w: "pagi", m: "cerah", n: "20 CU Joni: kita lihat nanti, Pak", sudahPapan: true,
      a(s, t) { tampil(joni); GerakX.gestur(joni, t, "pelipis", env(s, 0.05, 0.3, 1.0, 1.3), { asal: [-1.75, -1.5], arah: 0.45, u: s - 0.05 }); bicara(joni, t); joni.setEkspresiLangsung("licik"); joni.lihat(CAM()); },
      c: keKepala(joni, [0.2, -0.15, 1.25], [0.15, -0.12, 1.0], 36, [0, -0.1, 0]) },
    // ===== ANAK-ANAK DATANG =====
    { t: 38.5, set: "K", w: "senja", m: "iseng", n: "21 wide sore: rombongan anak datang", sudahPapan: true,
      a(s, t) { tampil(ketua, topi, biru, hijau); anakJalan(s + 1, -6.5 + s * 0.0, -0.4, "santai", [ketua, topi, biru, hijau]); [ketua, topi, biru, hijau].forEach((k) => k.setEkspresiLangsung("senang")); },
      c: cam([-0.2, 1.0, 3.6], [-0.4, 1.05, 3.3], [-3.5, 0.7, -1.2], [-3.0, 0.7, -1.2], 24, 26) },
    { t: 40.5, set: "K", w: "senja", m: "iseng", n: "22 OTS dari balik kepala anak → papan", sudahPapan: true,
      a(s, t) { tampil(ketua, topi); Gerak.diam(ketua, t, { asal: [-1.45, -0.95], arah: P - 0.1 }); Gerak.diam(topi, t + 1, { asal: [-0.95, -0.85], arah: P + 0.15 }); [ketua, topi].forEach((k) => { k.lihat(PJ); k.setEkspresiLangsung("curiga"); }); },
      c: (s, u) => { const h = kepala(ketua); return { p: h.clone().add(v3(0.2, 0.1, 0.55 - u * 0.1)), l: PJ.clone(), mm: 28, gg: 0.25 }; } },
    { t: 42.0, set: "K", w: "senja", m: "iseng", n: "23 CU dua anak saling pandang", sudahPapan: true,
      a(s, t) { tampil(ketua, topi); Gerak.diam(ketua, t, { asal: [-1.45, -0.95], arah: P - 0.1 + 0.4 * ss((s - 0.3) / 0.3) }); Gerak.diam(topi, t + 1, { asal: [-0.95, -0.85], arah: P + 0.15 - 0.4 * ss((s - 0.3) / 0.3) });
        ketua.lihat(s < 0.3 ? PJ : kepala(topi)); topi.lihat(s < 0.3 ? PJ : kepala(ketua)); [ketua, topi].forEach((k) => k.setEkspresiLangsung("datar")); },
      c: cam([-0.55, 0.82, -1.75], [-0.6, 0.8, -1.6], [-1.2, 0.72, -0.9], [-1.2, 0.72, -0.9], 30, 34) },
    { t: 43.5, set: "K", w: "senja", m: "iseng", n: "24 CU ketua: nggak seru (angkat bahu)", sudahPapan: true,
      a(s, t) { tampil(ketua); GerakX.gestur(ketua, t, "bahu", env(s, 0.15, 0.4, 1.2, 1.5), { asal: [-1.45, -0.95], arah: P - 0.1 + 0.4, u: s }); bicara(ketua, t); ketua.setEkspresiLangsung("datar"); ketua.lihat(CAM()); },
      c: (s, u) => { const h = kepala(ketua); return { p: h.clone().add(v3(0.25, -0.05, -0.85 + u * 0.12)), l: h.clone().add(v3(0, -0.06, 0)), mm: 34, gg: 0.25 }; } },
    { t: 45.0, set: "K", w: "senja", m: "iseng", n: "25 anak-anak lari ke pohon yang dilarang", sudahPapan: true,
      a(s, t) { tampil(ketua, topi, biru, hijau); anakJalan(s + 0.3, -0.6, -0.5, "lari", [ketua, topi, biru, hijau]); [ketua, topi, biru, hijau].forEach((k) => k.setEkspresiLangsung(TAWA)); },
      c: (s, u) => { const x = ketua.root.position.x; return { p: v3(x + 0.4, 1.0, 3.0), l: v3(x - 0.9, 0.6, -0.3), mm: 24, gg: 0.35 }; } },
    { t: 47.0, set: "K", w: "senja", m: "iseng", n: "26 dip: seminggu kemudian", teks: [[0, 0.8, "SEMINGGU<br>KEMUDIAN"]], gelap: () => 1, a() {}, c: cam([0, 1.5, 6], [0, 1.5, 6], [0, 1.2, 0], [0, 1.2, 0], 30) },
    // ===== BUKTI =====
    { t: 47.6, set: "K", w: "senja", m: "wow", n: "27 DRONE: pohon Darto botak, kulit berserakan", botak: true, sudahPapan: true,
      a(s, t) { tampil(ketua, topi, biru, hijau, oranye); Gerak.diam(ketua, t, { asal: [5.6, -2.5], arah: P - 0.4 }); pakaiGalah(ketua, GALAH, dahanW(TDB, 1, 0.9));
        Gerak.diam(biru, t + 1, { asal: [7.3, -2.6], arah: P + 0.5 }); pakaiGalah(biru, GALAH2, dahanW(TDB, 3, 0.9));
        Gerak.diam(topi, t, { asal: [5.0, -3.4], arah: 0.6 }); raih(topi, "R", mulutK(topi).add(v3(0, -0.1, 0)), 1, "genggam"); diKepalan(topi, "R", M_ANAK[0], 1.0);
        Gerak.diam(hijau, t + 2, { asal: [7.8, -3.5], arah: -0.6 }); raih(hijau, "R", lok(hijau, -0.2, 1.2, 0.35), 1, "genggam"); diKepalan(hijau, "R", M_ANAK[1], 1.0);
        GerakX.jongkokRaih(oranye, t, { asal: [6.3, -2.4], arah: 0.2, turun: 0.7, raih: 0.8, target: v3(6.3, 0.05, -2.1) }); [ketua, topi, biru, hijau, oranye].forEach((k) => k.setEkspresiLangsung(TAWA)); },
      c: cam([7.9, 7.0, 2.6], [7.5, 4.8, 1.2], [6.3, 1.3, -3.0], [6.3, 1.1, -3.0], 22, 24, 0.15) },
    { t: 50.5, set: "K", w: "senja", m: "hangat", n: "28 push-in pohon Joni masih penuh", botak: true, sudahPapan: true,
      a() {}, c: cam([-1.4, 1.3, 2.6], [-2.1, 1.9, 0.6], [-2.6, 2.6, -3.0], [-2.6, 3.0, -3.0], 26, 30) },
    { t: 52.5, set: "K", w: "senja", m: "murung", n: "29 high-angle Darto: kok pohon saya habis?!", botak: true, sudahPapan: true, punch: 0.3,
      a(s, t) { tampil(darto); Gerak.kaget(darto, s, 0.15, { asal: [6.0, -3.6], arah: 0.1, ekspresi: false }); const w = ss((s - 0.8) / 0.4), R0 = darto.U.kepalaR, kp = darto.J.tengkorak; kp.updateWorldMatrix(true, false);
        raih(darto, "R", kp.localToWorld(v3(-R0 * 0.95, R0 * 0.35, R0 * 0.1)), w, "buka", lok(darto, -0.8, 1.6, 0)); raih(darto, "L", kp.localToWorld(v3(R0 * 0.95, R0 * 0.35, R0 * 0.1)), w, "buka", lok(darto, 0.8, 1.6, 0));
        darto.J.kepala.rotation.y += Math.sin(s * 7) * 0.16 * ss((s - 1.1) / 0.3); bicara(darto, t); darto.setEkspresiLangsung(s < 0.2 ? "kalem" : s < 1.1 ? "kaget" : "sedih"); darto.lihat(CAM()); },
      c: (s, u) => { const h = kepala(darto); return { p: h.clone().add(v3(0.15, 0.55, 1.45 - u * 0.2)), l: h.clone().add(v3(0, -0.12, 0)), mm: 32, gg: 0.3 }; } },
    // ===== PENJELASAN BERLABEL =====
    { t: 55.0, set: "K", w: "senja", m: "hangat", n: "30 masuk ke kepala anak", botak: true, sudahPapan: true, putih: (s) => ss((s - 0.38) / 0.32),
      a(s, t) { tampil(ketua); Gerak.diam(ketua, t, { asal: [5.3, -1.35], arah: 0.3 }); raih(ketua, "R", lok(ketua, -0.2, 1.15, 0.35), 1, "genggam"); diKepalan(ketua, "R", M_ANAK[0], 1.0); ketua.setEkspresiLangsung("senang"); ketua.lihat(CAM()); },
      c: (s, u) => { const h = kepala(ketua); return { p: h.clone().add(v3(0.05, 0.02, 1.2 - ss(u) * 1.05)), l: h.clone(), mm: 36, gg: 0.2 }; } },
    { t: 56.0, set: "G", w: "pagi", m: "papan", n: "31 REAKTANSI: makin dilarang makin pengin", putih: (s) => 1 - ss(s / 0.3), label: [[0.05, 2.95, "REAKTANSI", "makin dilarang, makin pengin", "#d8281e"]],
      a(s) { G_GEMBOK.rotation.z = Math.sin(s * 9) * 0.12 * env(s, 0.5, 0.7, 1.6, 1.9); },
      c: (s, u) => ({ p: PH.titik.kiri.clone().add(v3(0.08, 0.45, 1.5 - u * 0.3)), l: PH.titik.kiri.clone().add(v3(0, 0.3, 0)), mm: 38, gg: 0.15 }) },
    { t: 58.5, set: "G", w: "pagi", m: "papan", n: "32 TANTANGAN HILANG: gratis = nggak seru", label: [[0.0, 2.6, "TANTANGAN HILANG", "gratis = nggak seru", "#1f9a4a"]], chip: [[1.1, 2.6, '<b class="ab">GRATIS → DILEWATI</b>']],
      a(s) { G_MLESU.rotation.y = s * 0.3; },
      c: (s, u) => ({ p: PH.titik.kanan.clone().add(v3(-0.08, 0.45, 1.5 - u * 0.3)), l: PH.titik.kanan.clone().add(v3(0, 0.3, 0)), mm: 38, gg: 0.15 }) },
    { t: 61.0, set: "G", w: "pagi", m: "papan", n: "33 JANGAN DIBUKA: justru bikin pengin buka", label: [[0.0, 3.8, "JANGAN DIBUKA", "malah bikin penasaran", "#e8a800"]],
      a(s) { G_KOTAK.userData.tutup.rotation.x = -Math.abs(Math.sin(s * 11)) * 0.18 * env(s, 0.6, 0.8, 3.4, 3.8); G_KOTAK.rotation.z = Math.sin(s * 23) * 0.02 * env(s, 0.6, 0.8, 3.4, 3.8); },
      c: (s, u) => ({ p: PH.titik.tengah.clone().add(v3(0, 0.45, 1.35 - u * 0.3)), l: PH.titik.tengah.clone().add(v3(0, 0.22, 0)), mm: 38, gg: 0.15 }) },
    // ===== EPILOG =====
    { t: 64.0, set: "K", w: "pagi", m: "cerah", n: "34 Darto ganti papan jadi GRATIS (licik)", botak: true, sudahPapan: true, papanDartoHilang: true,
      a(s, t) { tampil(darto); Gerak.diam(darto, t, { asal: [4.7, -1.45], arah: 0 }); const naikP = ss((s - 0.2) / 0.5), pp = lok(darto, 0, 0.05 + 0.2 * naikP, 0.45);
        PAPAN_BAWA.visible = true; PAPAN_BAWA.position.copy(pp); PAPAN_BAWA.rotation.set(0, darto.root.rotation.y, 0); const sisi = (sx) => lok(darto, sx * 0.33, 0.05 + 0.2 * naikP + 0.55, 0.45);
        raih(darto, "R", sisi(-1), 1, "genggam", lok(darto, -0.8, 0.6, 0)); raih(darto, "L", sisi(1), 1, "genggam", lok(darto, 0.8, 0.6, 0)); darto.lihat(CAM()); darto.setEkspresiLangsung("licik"); darto.J.kepala.rotation.z += 0.12 * naikP; },
      c: cam([4.85, 1.05, 0.9], [4.8, 1.0, 0.6], [4.7, 0.95, -1.45], [4.7, 0.95, -1.45], 30, 32) },
    { t: 66.0, set: "K", w: "pagi", m: "cerah", n: "35 anak-anak tetap datang, mengintip pagar", botak: true, sudahPapan: true, papanDartoHilang: true,
      // mengendap-endap menyusuri pagar Darto, melirik pohon sambil nyengir licik; ketua akhirnya menunjuk pohon. Kamera di jalan depan mereka, pagar di samping.
      a(s, t) { tampil(ketua, topi, biru); const PH0 = v3(6.4, 1.6, -3.05);
        [[ketua, 5.9, -1.55], [topi, 5.25, -1.2], [biru, 4.6, -1.6]].forEach(([k, x, z], j) => { GerakX.endap(k, s + j * 0.5, { asal: [x - 0.15 * j, z], arah: P / 2, tengok: 0 });
          k.lihat(j === 2 && s > 1.4 ? kepala(topi) : PH0); k.setEkspresiLangsung(j === 1 && s > 1.6 ? TAWA : "licik"); });
        raih(ketua, "R", lok(ketua, -0.3, 1.15, 0.5).lerp(PH0, 0.12), ss((s - 1.5) / 0.3), "tunjuk", lok(ketua, -0.8, 0.8, -0.2)); },
      c: cam([7.9, 0.9, -0.35], [7.75, 0.9, -0.4], [5.5, 0.85, -1.5], [5.9, 0.85, -1.5], 30, 32) },
    { t: 68.0, set: "K", w: "pagi", m: "cerah", n: "36 Darto mengejar pakai sapu, anak-anak tertawa", botak: true, sudahPapan: true, papanDartoHilang: true,
      a(s, t) { tampil(darto, ketua, topi, biru); anakJalan(s + 0.5, 5.7, 0.0, "lari", [ketua, topi, biru]); Gerak.jalan(darto, s, { gaya: "lari", asal: [4.4, 0.2], arah: P / 2 });
        const ay = Math.sin(s * 9); raih(darto, "R", lok(darto, -0.58, 1.6 + 0.06 * ay, 0.05 + 0.1 * ay), 1, "genggam", lok(darto, -1.0, 1.0, -0.3));
        const H = darto.posisi("tanganR"), uj = H.clone().add(lok(darto, -0.9, 0.6, -0.1 - 0.35 * ay).sub(darto.root.position).normalize().multiplyScalar(1.3)); sepanjang(SAPU_D, uj, H.clone().add(H.clone().sub(uj).multiplyScalar(0.06)));
        darto.setEkspresiLangsung("marah"); [ketua, topi, biru].forEach((k) => k.setEkspresiLangsung(TAWA)); },
      c: (s, u) => { const m = ketua.root.position.clone().add(darto.root.position).multiplyScalar(0.5); return { p: m.clone().add(v3(0.3, 0.95, 3.6)), l: m.clone().add(v3(0, 0.75, 0)), mm: 24, gg: 0.35 }; } },
    { t: 71.0, set: "K", w: "senja", m: "hangat", n: "37 low-angle Joni bersandar makan mangga (punchline)", botak: true, sudahPapan: true,
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [-2.6, -2.76], arah: 0.1 }); joni.J.perut.rotation.x -= 0.1; joni.J.dada.rotation.x -= 0.04; joni.root.updateMatrixWorld(true);
        const g = env(s, 0.6, 0.95, 1.3, 1.7), m = mulutK(joni); raih(joni, "R", lok(joni, -0.18, 0.95, 0.3).lerp(m.clone().add(v3(0, -0.12, -0.03)), g), 1, "genggam", lok(joni, -0.7, 0.3, -0.1));
        raih(joni, "L", lok(joni, 0.2, 0.75, -0.12), 1, "santai", lok(joni, 0.7, 0.8, 0.3)); diKepalan(joni, "R", M_JONI, 1.3); if (g > 0) M_JONI.position.lerp(m.clone().add(v3(0, 0.11, 0.03)), g);
        joni.st.mulutTambah = 0.3 * Math.max(0, Math.sin(s * 9)) * env(s, 1.6, 1.7, 2.6, 2.8); joni.setEkspresiLangsung("senang"); if (s > 1.7) joni.lihat(CAM()); },
      c: (s, u) => ({ p: v3(-2.35, 0.95, -1.0 - u * 0.25), l: v3(-2.6, 1.3, -2.76), mm: 28, gg: 0.25 }) },
    { t: 74.0, set: "K", w: "senja", m: "hangat", n: "38 insert papan GRATIS, daun jatuh (BAYAR)", botak: true, sudahPapan: true,
      a(s) { DAUN.visible = true; DAUN.position.copy(PJ).add(v3(0.35 - s * 0.12 + Math.sin(s * 3) * 0.08, 0.9 - s * 0.42, 0.15)); DAUN.rotation.set(s * 2, s * 3, s); }, c: insertPapan },
    { t: 76.0, set: "K", w: "senja", m: "hangat", n: "39 CTA", cta: true, botak: true, sudahPapan: true,
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [-1.75, -1.4], arah: 0.2 }); diKepalan(joni, "R", M_JONI, 1.3); raih(joni, "R", lok(joni, -0.2, 0.95, 0.3), 1, "genggam"); joni.setEkspresiLangsung("senang"); joni.lihat(CAM()); },
      c: keKepala(joni, [0.3, -0.2, 2.2], [0.25, -0.15, 1.9], 30, [0, 0.2, 0]) }
  ];
  // waktu shot dikunci ke kata VO (kata-mangga.js, sesudah JEDA_DI digeser +JEDA)
  const JEDA_DI = 50.4, JEDA = 4.0, geser = (x) => (x >= JEDA_DI ? x + JEDA : x);
  const VO_T = [0, 2.3, 3.55, 7.0, 10.2, 11.0, 14.8, 16.7, 20.05, 23.2, 25.8, 30.3, 32.2, 34.5, 37.0, 40.3, 40.9, 42.8, 44.6, 49.0,
    50.6, 52.2, 53.4, 54.5, 55.65, 58.9, 59.7, 62.0, 65.3, 67.25, 67.95, 71.0, 73.7, 77.6, 80.6, 83.4, 86.4, 89.3, 91.6];
  if (VO_T.length !== SHOT.length) console.error("VO_T tidak sama jumlah dengan SHOT", VO_T.length, SHOT.length);
  SHOT.forEach((sh, i) => (sh.t = VO_T[i]));
  const DUR = 94.36;
  SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });

  // dialog (1 Joni · 2 Pak Darto · 3 anak ketua) — waktu VO
  [[37.04, 40.14, "Mereka bukan lapar… mereka cari seru.", 1], [44.72, 48.88, "Hahaha! Gratis? Besok pohonmu botak, Jon!", 2], [49.12, 50.34, "Kita lihat nanti, Pak.", 1],
   [54.56, 55.56, "Nggak seru.", 3], [65.32, 67.24, "Lho… kok pohon saya yang habis?!", 2]].forEach(([a, b, teks, siapa]) => BARIS.push({ t0: a, t1: b, teks, siapa }));
  ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_MANGGA || null });
  const JUDUL = [], LABEL = [], CHIP = [];
  SHOT.forEach((sh) => { (sh.teks || []).forEach(([a, b, h]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h])); (sh.label || []).forEach(([a, b, j, sub, w]) => LABEL.push([sh.t0 + a, sh.t0 + b, j, sub, w])); (sh.chip || []).forEach(([a, b, h]) => CHIP.push([sh.t0 + a, sh.t0 + b, h])); });

  // subtitle 1 kata. Sementara (tanpa VO): kata tiap kalimat VO disebar rata di jendela waktunya.
  const KALIMAT = [[0, 7, "Satu kampung, mangganya dicolong anak-anak. Kecuali punya Joni... padahal pohonnya malah dikasih papan: GRATIS, AMBIL SAJA."],
    [7.5, 14, "Dulu, pohon Joni juga habis. Dipagari, dilompati. Dijaga, ketiduran. Digantungi lonceng... malah dibunyikan."],
    [14, 21, "Pak Darto lain cerita. Pagarnya tinggi, papannya galak: DILARANG MENCURI! Kalau dilihat dari pagarnya, jelas pohon Pak Darto yang paling aman."],
    [21, 27.5, "Tapi Joni sadar. Mangga di teras Mbah Sumi nggak pernah diambil. Mangga muda yang masam malah dicolong."],
    [27.6, 29.9, "Mereka bukan lapar... mereka cari seru."], [30.6, 34.4, "Besoknya, pagar Joni dibuka. Papannya dipasang."],
    [34.6, 36.9, "Hahaha! Gratis? Besok pohonmu botak, Jon!"], [37.05, 38.4, "Kita lihat nanti, Pak."],
    [38.6, 43.4, "Sore itu anak-anak datang. Baca papan... saling pandang."], [43.6, 44.6, "Nggak seru."], [45, 47, "Lalu mereka lari... ke pohon yang dilarang!"],
    [47.6, 52.4, "Seminggu kemudian, pohon Pak Darto botak. Pohon Joni... masih penuh."], [52.6, 54.8, "Lho... kok pohon saya yang habis?!"],
    [55, 63.8, "Namanya reaktansi. Makin dilarang, makin pengin. Dan yang gratis? Tantangannya hilang. Sama kayak tulisan jangan dibuka... justru bikin pengin buka."],
    [64, 70.8, "Pak Darto pun ganti papan jadi gratis. Tapi anak-anak tetap datang. Ternyata yang mereka cari... dikejar Pak Darto."],
    [71, 75.8, "Yang dijaga ketat, bikin penasaran. Yang dibiarkan... malah aman."], [76, 78.8, "Kamu dulu pernah nyolong mangga? Ngaku di komen!"]];
  const KATA = window.KATA_MANGGA ? window.KATA_MANGGA.filter((k, i, A) => { const a = A.findIndex((x) => x[0] === "Sore"), b = A.findIndex((x) => x[0] === "\"Nggak"); return i < a || i >= b; }).map(([w, a, b]) => [w, geser(a), geser(b)]) : (() => { const out = []; KALIMAT.forEach(([a, b, s]) => { const w = s.split(/\s+/).filter(Boolean), d = (b - a) / w.length; w.forEach((x, i) => out.push([x, a + i * d, a + (i + 1) * d])); }); return out; })();
  const KUNING = new Set(["GRATIS", "DILARANG", "JELAS", "AMAN", "SERU", "BOTAK", "PENUH", "REAKTANSI", "TANTANGANNYA", "DIJAGA", "DIBIARKAN", "PENASARAN", "MASAM", "DILOMPATI", "KETIDURAN", "DIBUNYIKAN", "DIKEJAR", "LAPAR"]);
  const GRADE = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, apes: { sat: 0.92, kon: 1.03, suhu: 0.0, exp: 0.97, vig: 0.28 }, jemawa: { sat: 1.18, kon: 1.12, suhu: 0.06, exp: 1.02, vig: 0.26 },
    sunyi: { sat: 0.9, kon: 1.02, suhu: -0.02, exp: 0.96, vig: 0.3 }, iseng: { sat: 1.15, kon: 1.05, suhu: 0.12, exp: 1.02, vig: 0.24 }, wow: { sat: 1.2, kon: 1.08, suhu: 0.1, exp: 1.05, vig: 0.2 },
    murung: { sat: 0.7, kon: 1.04, suhu: -0.1, exp: 0.88, vig: 0.36 }, hangat: { sat: 1.16, kon: 1.04, suhu: 0.14, exp: 1.04, vig: 0.22 }, papan: { sat: 1.1, kon: 1.04, suhu: 0.08, exp: 1.12, vig: 0.22 },
    mundur: { sat: 0.35, kon: 1.0, suhu: 0.18, exp: 0.95, vig: 0.4 }, malam: { sat: 0.85, kon: 1.02, suhu: -0.1, exp: 1.9, vig: 0.32 } };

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
  const CAP = KATA.map((k) => k.slice()); CAP.forEach((c, i) => { const n = CAP[i + 1]; c[2] = n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4; });
  function overlay(t, sh) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]), c = CAP.find((x) => t >= x[1] && t < x[2]);
    const ts = c && !J && !sh.cta ? c[0].replace(/["“”:!?]/g, "").replace(/[.,]+$/, "").replace(/\.+$/, "").toUpperCase() : ""; if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; sub.classList.toggle("k", KUNING.has(ts)); }
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.12)) / 0.12)); judul.style.opacity = k; judul.style.transform = `scale(${(0.6 + 0.4 * u + Math.sin(u * P) * 0.25).toFixed(3)})`; } else judul.style.opacity = 0;
    if (sh.cta) { if (!cta.dataset.k) { cta.dataset.k = 1; cta.innerHTML = 'KAMU DULU PERNAH<br>NYOLONG MANGGA?<small>NGAKU DI KOMEN 👇</small>'; } const k = ss((t - sh.t0) / 0.25); cta.style.opacity = k; cta.style.transform = "scale(" + (0.7 + 0.3 * k + Math.sin(k * P) * 0.12).toFixed(3) + ")"; } else cta.style.opacity = 0;
    gelap.style.opacity = sh.gelap ? sh.gelap(t - sh.t0) : 0; putih.style.opacity = sh.putih ? sh.putih(t - sh.t0) : 0;
    const L = LABEL.find((x) => t >= x[0] && t < x[1]); if (L) { if (lbl.dataset.k !== L[2]) { lbl.dataset.k = L[2]; lbl.innerHTML = `<b style="background:${L[4]}">${L[2]}</b><br><i>${L[3]}</i>`; } const u = ss((t - L[0]) / 0.15), k = u * (1 - ss((t - (L[1] - 0.12)) / 0.12)); lbl.style.opacity = k; lbl.style.transform = `translateY(${((1 - u) * -20).toFixed(1)}px) scale(${(0.85 + 0.15 * u).toFixed(3)})`; } else lbl.style.opacity = 0;
    const C = CHIP.find((x) => t >= x[0] && t < x[1]); if (C) { if (chip.dataset.k !== C[2]) { chip.dataset.k = C[2]; chip.innerHTML = C[2]; } chip.style.opacity = ss((t - C[0]) / 0.15) * (1 - ss((t - (C[1] - 0.12)) / 0.12)); } else chip.style.opacity = 0;
  }

  // ---------------- update ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = shotDi(t), sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1);
    for (const k of TOKOH) { k.root.visible = false; k.root.position.y = 0; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; }
    PROP.forEach((p) => (p.visible = false)); TD.userData.setBuah(1);
    // keadaan set menurut alur cerita
    const kini = !!(sh.botak || sh.sudahPapan);   // "kini" = setelah siasat Joni dijalankan
    K.dartoBotak(!!sh.botak); K.papanJoni.position.copy(PAPAN_J0); K.papanJoni.visible = kini || !!sh.pasangPapan; K.gerbang.rotation.y = kini || sh.pasangPapan ? -1.5 : 0; K.papanDarto.visible = !sh.papanDartoHilang;
    K.lonceng.visible = !!sh.dulu; K.lonceng.userData.ayun(0);
    sh.a(s - (sh.tunda || 0), t);
    TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    K.grup.visible = sh.set === "K"; PH.grup.visible = sh.set === "G"; nyalakanLampu(sh.set);
    const pusat = v3(sh.set === "G" ? 300 : 0, 0, 0), wk = sh.w + sh.set;
    if (wk !== wSekarang) { wSekarang = wk; W.set(sh.w, pusat); scene.environment = envLangit(sh.w); }
    K.update(t);
    const c = sh.c(s, u);
    if (sh.punch) { const k = 1 - ss(s / 0.28); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * k)); }
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    const G = GRADE[sh.m] || GRADE.cerah; R.toneMappingExposure = (sh.set === "K" ? 1.0 : 1.12) * G.exp;
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); overlay(t, sh);
    const tm = document.getElementById("time"); if (tm) tm.textContent = t.toFixed(2) + " · shot " + sh.n;
  }

  // ---------------- pemutar ----------------
  const vo = document.getElementById("vo"), adaVO = vo && vo.getAttribute("src");
  let main = false, tm = 0, t0 = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (adaVO) { if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); } t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; if (adaVO) vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = adaVO ? vo.currentTime : performance.now() / 1000 - t0; if (tm >= DUR) { main = false; btn.textContent = "▶ Putar"; tm = DUR - 0.01; } seek.value = tm; update(tm); } })();
  const ENV = {}; function envLangit(w) { if (!ENV[w]) { W.set(w, v3(0, 0, 0)); ENV[w] = S.envDariLangit(W.sky); } return ENV[w]; }
  ["pagi", "senja", "malam"].forEach(envLangit);
  [K.grup, PH.grup].forEach((g) => (g.visible = true)); TOKOH.forEach((k) => (k.root.visible = true)); PROP.forEach((p) => (p.visible = true));
  LAMPU.G.forEach(([l, I]) => (l.intensity = I)); if (R.compile) R.compile(scene, camera); S.render(0);
  window.ManggaGratis = { update, render: update, DUR, SHOT, TOKOH, camera, scene };
  update(0.8);
})();
