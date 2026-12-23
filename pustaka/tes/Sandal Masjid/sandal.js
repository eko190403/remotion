/* SANDAL MASJID — adegan final (9:16). Daftar shot mengikuti PRA-PRODUKSI.md bagian 4.
   v4: WAKTU TERKUNCI KE VO `vo-sandal.m4a` (99,6 dtk, tempo asli): awal tiap shot = SHOT[i].t, dialog di BARIS, subtitle 1 kata dari kata-sandal.js, label istilah = sh.label.
   Semua aksi memakai s = detik sejak awal shot.
   Set: masjid (x=0, menghadap +Z; rak depan kiri tangga, rak belakang + wudu kanan, jalan z=7.5, pos ronda z=11.4) · toko sepatu (x=200). */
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
  const M = SetKampung.masjid(scene, v3(0, 0, 0), { isi: false }), TOKO = SetKampung.tokoSepatu(scene, v3(200, 0, 0));
  const R1 = M.rakDepan, R2 = M.rakBelakang, TH = 0.45;
  const s1 = (i, tk) => R1.localToWorld(R1.userData.slot(i, tk).clone()), s2 = (i, tk) => R2.localToWorld(R2.userData.slot(i, tk).clone());
  R1.updateMatrixWorld(true); R2.updateMatrixWorld(true);
  const J1 = s1(2, 1), P1 = s1(0, 0), B1 = s1(3, 0), J2 = s2(2, 1);
  const DEPAN1 = (p) => [p.x, 4.6];                                   // berdiri di depan slot rak depan (menghadap -Z / arah P)
  const D2 = R2.localToWorld(v3(0, 0, 0.56)), ARAH2 = R2.rotation.y + P; // berdiri di depan rak belakang
  // isi rak: kelompok "normal" & "kacau" (Jumat terakhir: semua sandal sebelah-sebelah)
  let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const WARNA = ["#e8403a", "#2a8a4a", "#f2c230", "#3a3a3a", "#8a4ad8", "#f28a3a", "#2a5aa8", "#e86aa0", "#6a4a2a", "#1aa8a8"];
  const grupDi = (rak) => { const g = new T3.Group(); rak.add(g); return g; };
  const isiKe = (rak, g, daftar) => Properti.isiRak({ userData: rak.userData, add: (o) => g.add(o) }, daftar);
  const acak = (rak, kecuali, sebelah) => { const d = []; for (let tk = 0; tk < 3; tk++) for (let i = 0; i < rak.userData.nSlot; i++) { if (kecuali.some(([a, b]) => a === i && b === tk)) continue; if (!sebelah && rnd() < 0.2) continue;
      if (sebelah) { d.push({ i, tk, warna: WARNA[Math.floor(rnd() * 10)], sepasang: false, sisi: rnd() < 0.5 ? "kiri" : "kanan", geser: 0.05 }); d.push({ i, tk, warna: WARNA[Math.floor(rnd() * 10)], sepasang: false, sisi: rnd() < 0.5 ? "kiri" : "kanan", geser: -0.05 }); }
      else d.push({ i, tk, warna: WARNA[Math.floor(rnd() * 10)], debu: rnd() < 0.4 ? 0.4 : 0 }); } return d; };
  const N1 = grupDi(R1), N2 = grupDi(R2), K1 = grupDi(R1), K2 = grupDi(R2);
  isiKe(R1, N1, acak(R1, [[2, 1], [0, 0], [3, 0]])); isiKe(R2, N2, acak(R2, [[2, 1]]));
  isiKe(R1, K1, acak(R1, [], true)); isiKe(R2, K2, acak(R2, [], true));
  const BANGKU = Properti.kursi({ tinggi: TH }); BANGKU.position.set(-3.75, 0, 3.9); M.grup.add(BANGKU);   // tempat Joni duduk lesu (sarung menggantung bebas, tidak menembus tepi teras)
  const sarang = Properti.sarangLaba({ ukuran: 0.2 }); sarang.position.copy(R1.userData.slot(0, 0)).add(v3(-0.12, -0.008, -0.14)); R1.add(sarang);
  const putus = Properti.sandal({ warna: "#e8403a", putus: true, debu: 0.65, sisi: "kanan" }); putus.position.copy(R1.userData.slot(0, 0)); putus.rotation.y = 0.15; R1.add(putus);
  // sandal yang dimainkan (world)
  const add = (o) => (scene.add(o), o);
  const sepasang = (w, o) => [add(Properti.sandal(Object.assign({ warna: w, sisi: "kiri" }, o))), add(Properti.sandal(Object.assign({ warna: w, sisi: "kanan" }, o)))];
  const BIRU = sepasang("#2a8ad8", { kilap: true }), MERAH = sepasang("#e8403a", { kilap: true }), HIJAU = sepasang("#2a8a4a", { kilap: true }), KUNING = sepasang("#f2c230", { kilap: true });
  const BUTUT = sepasang("#3a3a3a", { alas: "#6a5a4a", debu: 0.5 });
  const SANDAL = [...BIRU, ...MERAH, ...HIJAU, ...KUNING, ...BUTUT];
  const KRESEK = add(Properti.kresek());
  const diRak = (s, p, ry) => { s.visible = true; s.position.copy(p); s.rotation.set(0, ry == null ? 0 : ry, 0); };
  const diRakPasang = (pr, p, ry) => { const r = ry || 0, ox = Math.cos(r) * 0.052, oz = -Math.sin(r) * 0.052; diRak(pr[0], p.clone().add(v3(ox, 0, oz)), r); diRak(pr[1], p.clone().add(v3(-ox, 0, -oz)), r); };

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni_masjid"), darto = tk("pak_darto"), maling = tk("maling"), kakek = tk("warga_kakek"), wsarung = tk("warga_sarung");
  Properti.pasangPeci(joni); Properti.pasangPeci(darto); Properti.pasangPeci(wsarung);
  const TOKOH = [joni, darto, maling, kakek, wsarung];
  const tampil = (k) => (k.root.visible = true);
  const naik = (k, h) => { k.root.position.y += h; k.root.updateMatrixWorld(true); };   // tokoh di lantai teras (gerak dihitung di y=0 lalu diangkat)
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const kepala = (k) => k.posisi("kepala");
  function raih(k, s, target, w, bentuk, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1, rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, w), pole || lok(k, sx * 0.8, k.posisi("pinggul").y, -0.5)); k.tangan(s, "santai", bentuk || "genggam", w); }
  const pegangS = (k, s, sdl, rot) => { sdl.visible = true; GerakX.pegang(k, s, sdl, { geser: [0, -0.07, 0.03], putar: rot || [-1.2, 0, 0] }); };
  const bawaKresek = (k) => { KRESEK.visible = true; KRESEK.position.copy(k.posisi("tanganL")).add(v3(0, -0.03, 0)); KRESEK.rotation.set(0, k.root.rotation.y, 0); };
  const pegangPasang = (k, s, pr) => { pr.forEach((x, j) => { x.visible = true; GerakX.pegang(k, s, x, { geser: [j ? -0.02 : 0.02, -0.07, 0.03], putar: [-1.2, 0, 0] }); }); };

  // ---------------- dialog (waktu perkiraan; dikunci setelah VO) ----------------
  const BARIS = [];   // diisi setelah tabel shot (t relatif shot)
  const KODE = new Map([[joni, 1], [darto, 2], [maling, 3]]);
  let ls = null;
  function bicara(k, t) { if (!ls) return null; const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; return v; }

  // ---------------- daftar shot ----------------
  // d = durasi, set: "M" masjid | "T" toko, w = waktu langit, m = mood, a(s, t) = aksi, c(s, u) = kamera {p, l, mm, gg}, teks = [[a, b, html]] relatif shot, bicara = [[siapa, a, b, teks]]
  // ---------------- set penjelasan (v3) ----------------
  const PH = SetKampung.papanHitung(scene, v3(300, 0, 0)), GD = SetKampung.gudangSepatu(scene, v3(400, 0, 0));
  const lokPH = (p) => p.clone().sub(v3(300, 0, 0));
  const tPH = (o, p, ry, sk) => { o.position.copy(lokPH(p)); o.rotation.y = ry || 0; if (sk) o.scale.setScalar(sk); PH.grup.add(o); return o; };
  const SKP = 2.4;
  const PS_K = tPH(Properti.sandal({ warna: "#2a8ad8", kilap: true, sisi: "kiri" }), PH.titik.kiri.clone().add(v3(-0.1, 0, 0.06)), 0.15, SKP);
  const PS_R = tPH(Properti.sandal({ warna: "#2a8ad8", kilap: true, sisi: "kanan" }), PH.titik.kiri.clone().add(v3(0.1, 0, 0.06)), -0.15, SKP);
  const KOIN = tPH(Properti.koinBesar(), PH.titik.kiri.clone().add(v3(0, 0, -0.14)), 0, 1.2);
  const SB = tPH(Properti.sandal({ warna: "#2a8ad8", kilap: true, sisi: "kiri" }), PH.titik.kanan.clone().add(v3(0, 0, 0.06)), 0.1, SKP);
  const KOINP = tPH(Properti.koinBesar({ pecah: true }), PH.titik.kanan.clone().add(v3(0, 0, -0.14)), 0, 1.2);
  const SW = tPH(Properti.stopwatch(), PH.titik.tengah.clone(), 0, 1.45);
  const SB0 = SB.position.clone();
  const LAMPU = { T: [], G: [], H: [] };
  [["T", TOKO.grup], ["G", PH.grup], ["H", GD.grup]].forEach(([k, g]) => { const ls = []; g.traverse((o) => o.isLight && ls.push(o)); ls.forEach((l) => { scene.attach(l); if (l.target) scene.attach(l.target); LAMPU[k].push([l, l.intensity]); }); });
  const nyalakanLampu = (set) => Object.keys(LAMPU).forEach((k) => LAMPU[k].forEach(([l, I]) => (l.intensity = k === set ? I : 0)));

  // ---------------- daftar shot (v3, terkunci ke vo/kata.json) ----------------
  // t = detik mulai shot (dari waktu kata), set: M masjid | T toko | G papan hitung | H gudang
  const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
  const ikutKepala = (k, ofs, mm, ofsL) => () => { const h = kepala(k); return { p: h.clone().add(v3(...ofs)), l: h.clone().add(v3(...(ofsL || [0, -0.05, 0]))), mm }; };
  const insertR2 = () => { const o = R2.localToWorld(v3(0, 0, 0)), f = D2.clone().sub(o).setY(0).normalize(), sd = v3(0, 1, 0).cross(f); return J2.clone().add(f.multiplyScalar(0.42)).add(sd.multiplyScalar(-0.38)).add(v3(0, 0.22, 0)); };
  const nyeker = (...ks) => ks.forEach((k) => Properti.alasKaki(k, "nyeker"));
  const BUTUT_KAKI = { warna: "#3a3a3a" };
  const tawa = (k, s, kuat) => { k.st.mulutTambah = (0.35 + 0.3 * Math.abs(Math.sin(s * 13))) * kuat; k.J.dada.rotation.x += Math.sin(s * 13) * 0.04 * kuat; k.J.kepala.rotation.x -= (0.12 + 0.05 * Math.sin(s * 13)) * kuat; k.root.position.y += Math.abs(Math.sin(s * 13)) * 0.015 * kuat; };
  const SHOT = [
    // ===== HOOK =====
    { t: 0.0, set: "M", w: "pagi", m: "cerah", n: "1 HOOK tangan maling berhenti", punch: 0.3, teks: [[-0.2, 3.3, "SANDAL MAHAL<br>SELALU HILANG"]],
      a(s) { tampil(maling); const angkat = ss((s - 0.55) / 0.5);
        GerakX.jongkokRaih(maling, s + 30, { asal: DEPAN1(J1), arah: P, s: "R", turun: 0.3, raih: 1, target: J1.clone().add(v3(-0.02, 0.03 + angkat * 0.2, angkat * 0.12)) });
        if (s > 0.35) pegangS(maling, "R", BIRU[0]); else diRak(BIRU[0], J1, 0.1); maling.setEkspresiLangsung(s < 0.9 ? "licik" : "kaget"); },
      c: (s, u) => ({ p: J1.clone().add(v3(0.62 - u * 0.12, 0.2 + u * 0.06, 0.32)), l: J1.clone().add(v3(0, 0.1 + ss((s - 0.55) / 0.5) * 0.18, 0.12)), mm: 40, gg: 0.2 }) },
    { t: 1.4, set: "M", w: "pagi", m: "cerah", n: "2 wajah maling bingung",
      a(s) { tampil(maling); Gerak.diam(maling, s + 31, { asal: [J1.x + 0.1, 4.62], arah: 0.45 });
        raih(maling, "R", lok(maling, -0.06, 0.98, 0.3), 1, "genggam", lok(maling, -0.7, 0.6, -0.3)); pegangS(maling, "R", BIRU[0], [-0.4, 0, 0]);
        maling.setEkspresiLangsung("curiga"); maling.lihat(BIRU[0].position.clone()); maling.J.kepala.rotation.z += 0.15; },
      c: (s, u) => { const h = kepala(maling), z = ss(Math.min(1, s / 0.18)); return { p: h.clone().add(v3(0.3, 0.05, 2.0 - z * 0.5 - u * 0.15)), l: h.clone().add(v3(-0.02, 0.17, 0)), mm: 40, gg: 0.3 }; } },
    { t: 3.3, set: "M", w: "pagi", m: "tegang1", n: "6 sampai suatu Jumat… sandal Joni di rak",
      a(s) { diRak(BIRU[0], J1, P); }, c: cam([J1.x + 0.15, 0.6, 5.6], [J1.x + 0.05, 0.4, 4.85], [J1.x, J1.y + 0.02, J1.z], [J1.x, J1.y + 0.03, J1.z], 34, 46, 0.12) },
    { t: 5.4, set: "M", w: "pagi", m: "tegang1", n: "7 maling angkat lalu taruh lagi", teks: [[2.2, 3.55, "KOK DITARUH<br>LAGI?!"]],
      a(s) { tampil(maling); diRakPasang(BUTUT, B1, P); const tg0 = J1.clone().add(v3(0, 0.03, 0.02)), muka = lok(maling, -0.05, 1.0, 0.32);
        const naikT = ss((s - 0.4) / 0.4), turunT = ss((s - 1.9) / 0.5), tg = tg0.clone().lerp(muka, naikT * (1 - turunT));
        GerakX.jongkokRaih(maling, s + 170, { asal: DEPAN1(J1), arah: P, s: "R", turun: 0.4 * (1 - naikT * (1 - turunT)) + 0.05, raih: 1 - ss((s - 2.45) / 0.3), target: tg, lihat: s > 0.4 && s < 2.0 ? null : J1 });
        if (s > 0.35 && s < 2.4) pegangS(maling, "R", BIRU[0]); else diRak(BIRU[0], J1, P);
        maling.setEkspresiLangsung(s < 0.9 ? "licik" : s < 2.0 ? "curiga" : "marah"); if (s > 0.9 && s < 1.9) maling.J.kepala.rotation.z += 0.18; },
      c: (s, u) => s < 2.0 ? cam([-1.85, 1.3, 2.95], [-1.95, 1.2, 3.2], [-2.67, 0.75, 4.55], [-2.67, 0.82, 4.55], 30, 33)(s, s / 2.0) : { p: J1.clone().add(v3(0.38, 0.38 - (s - 2) * 0.04, 0.62 - (s - 2) * 0.08)), l: J1.clone().add(v3(0, 0.14, 0.04)), mm: 40, gg: 0.2 } },
    { t: 9.0, set: "M", w: "pagi", m: "mundur", n: "8 rewind 3 minggu lalu", teks: [[0, 0.6, "3 MINGGU<br>LALU"]], gelap: () => 0.25,
      a(s) { tampil(maling); Gerak.diam(maling, 41 - s * 3, { asal: [J1.x + 0.1, 4.62], arah: 0.45 }); maling.setEkspresiLangsung("marah"); },
      c: (s, u) => { const h = kepala(maling); return { p: h.clone().add(v3(0.3, -0.12, 1.5 + u * 0.8)), l: h.clone().add(v3(0, -0.12, 0)), mm: 40, gg: 1.2 }; } },
    // ===== MASALAH =====
    { t: 9.6, set: "M", w: "pagi", m: "cerah", n: "9 Joni bangga sandal baru",
      a(s) { tampil(joni); nyeker(joni); Gerak.diam(joni, s + 50, { asal: [-1.3, 4.95], arah: 0.35 });
        raih(joni, "R", lok(joni, -0.02, 1.02 + 0.03 * Math.sin(s * 4), 0.34), 1, "genggam", lok(joni, -0.7, 0.6, -0.3)); pegangPasang(joni, "R", MERAH);
        joni.setEkspresiLangsung("senang"); joni.lihat(MERAH[0].position.clone()); },
      c: cam([-0.55, 0.62, 6.45], [-0.75, 0.68, 6.05], [-1.3, 0.95, 4.95], [-1.3, 1.0, 4.95], 32, 36) },
    // Jumat 1-3: tiga sudut berbeda, emosi naik (kaget -> marah -> pasrah)
    { t: 12.2, set: "M", w: "pagi", m: "cerah", n: "10 Jumat 1: sandal merah lenyap (insert rak)", teks: [[1.1, 2.0, "HILANG"]], chip: [[1.1, 2.0, '<b class="mr">JUMAT KE-1</b>']],
      a(s) { const k = 1 - ss((s - 1.05) / 0.12); if (k > 0.01) { diRakPasang(MERAH, J1, 0); MERAH.forEach((x) => x.scale.setScalar(k)); } else MERAH.forEach((x) => (x.visible = false));
        },
      c: (s, u) => ({ p: J1.clone().add(v3(0.12, 0.13, 0.42 - u * 0.1)), l: J1.clone().add(v3(0, 0.02, 0)), mm: 50, gg: 0.15 + 0.6 * env(s, 1.05, 1.1, 1.2, 1.35) }) },
    { t: 14.2, set: "M", w: "pagi", m: "kecewa", n: "11 Jumat 2: low-angle dari rak, Joni marah", guncang: [[0.85, 0.5]], teks: [[0.8, 1.7, "HILANG!"]], chip: [[0.8, 1.7, '<b class="mr">JUMAT KE-2</b>']],
      a(s) { tampil(joni); nyeker(joni); Gerak.diam(joni, s + 65, { asal: [J1.x + 0.1, 4.8], arah: 0.15 }); joni.lihat(camera.position.clone());
        joni.setEkspresiLangsung(s < 0.8 ? "kaget" : "marah"); const h = Gerak.pegas(Math.max(0, s - 0.85), 16, 0.3); joni.root.position.y += Math.abs(h) * 0.03; joni.J.kepala.rotation.y += 0.25 * Math.sin(s * 14) * env(s, 0.85, 0.95, 1.4, 1.6);
        const hy = joni.posisi("pinggul").y; raih(joni, "R", lok(joni, -0.22, hy + 0.05, 0.05), env(s, 0.75, 0.9, 1.5, 1.7), "kepal", lok(joni, -0.7, hy + 0.3, -0.4)); raih(joni, "L", lok(joni, 0.22, hy + 0.05, 0.05), env(s, 0.75, 0.9, 1.5, 1.7), "kepal", lok(joni, 0.7, hy + 0.3, -0.4)); },
      c: (s, u) => ({ p: v3(J1.x + 0.35, 0.38, 5.75 - u * 0.12), l: kepala(joni).add(v3(0, -0.12, 0)), mm: lerp(24, 28, u), gg: 0.35 }) },
    { t: 15.9, set: "M", w: "pagi", m: "muram", n: "12 Jumat 3: crane atas, Joni lemas di tangga", teks: [[1.1, 3.0, "HILANG<br>LAGI…"]], chip: [[1.1, 3.1, '<b class="mr">JUMAT KE-3</b>']],
      a(s) { tampil(joni); nyeker(joni); GerakX.dudukLesu(joni, s + 85, { kursi: [-1.2, 3.9], arah: 0, dudukY: TH / 3 * 2, lesu: 0.4 + 0.6 * ss((s - 0.6) / 0.8) }); joni.setEkspresiLangsung("sedih"); if (s > 1.6) joni.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(joni), k = ss((s - 0.4) / 2.2); return { p: v3(-1.2, 5.5, 6.0).lerp(h.clone().add(v3(0.1, 0.05, 1.0)), k), l: v3(-1.2, 0.4, 3.9).lerp(h.clone().add(v3(0, -0.05, 0)), k), mm: lerp(26, 42, k), gg: 0.2 }; } },
    { t: 19.3, set: "M", w: "pagi", m: "kecewa", n: "13 jalan panas: Joni nyeker, Darto bersandal butut",
      a(s, t) { tampil(joni); tampil(darto); nyeker(joni); Properti.alasKaki(darto, "sandal", BUTUT_KAKI);
        Gerak.jalan(joni, s + 2, { gaya: "lesu", asal: [-2.4, 7.25], arah: P / 2 }); joni.J.kepala.rotation.x += 0.15; Gerak.jalan(darto, s + 2.21, { gaya: "santai", asal: [-3.5, 7.8], arah: P / 2 });
        bicara(darto, t); joni.setEkspresiLangsung("sedih"); darto.setEkspresiLangsung("senang"); darto.lihat(kepala(joni)); },
      c: (s, u) => { const x = joni.root.position.x; return { p: v3(x + 2.1 - u * 0.3, 1.15, 8.9), l: v3(x - 0.4, 0.98, 7.55), mm: 30, gg: 0.35 }; } },
    { t: 20.7, set: "M", w: "pagi", m: "cerah", n: "14 Darto pamer sandal butut",
      a(s, t) { tampil(darto); tampil(joni); nyeker(joni); Properti.alasKaki(darto, "sandal", BUTUT_KAKI);
        Gerak.diam(darto, s + 71, { asal: [-0.95, 6.85], arah: 0.35 }); Gerak.diam(joni, s + 70, { asal: [0.35, 7.5], arah: -0.9 });
        const hy = darto.posisi("pinggul").y; raih(darto, "R", lok(darto, -0.25, hy - 0.25, 0.3), env(s, 0.2, 0.5, 1.6, 1.9), "tunjuk", lok(darto, -0.7, 0.5, -0.3));
        bicara(darto, t); darto.setEkspresiLangsung("licik"); darto.lihat(camera.position.clone()); joni.setEkspresiLangsung("sedih"); tawa(darto, s, 0.4 * env(s, 1.8, 2.0, 2.4, 2.5)); },
      c: (s, u) => { const h = kepala(darto); return { p: h.clone().add(v3(0.2, -0.45, 1.55 - u * 0.3)), l: h.clone().add(v3(0, -0.25, 0)), mm: 34, gg: 0.25 }; } },
    // ===== PENGAMATAN =====
    { t: 22.8, set: "M", w: "pagi", m: "muram", n: "15 Joni duduk lesu, menoleh",
      a(s) { tampil(joni); nyeker(joni); GerakX.dudukLesu(joni, s + 80, { kursi: [-3.75, 3.9], arah: 0, dudukY: TH, lesu: 1, tengok: 0.55 * ss((s - 0.7) / 0.6) });
        joni.setEkspresiLangsung(s < 0.7 ? "sedih" : "curiga"); if (s > 0.7) joni.lihat(P1.clone()); },
      c: cam([-2.95, 1.0, 6.5], [-3.15, 0.95, 6.0], [-3.6, 0.72, 4.05], [-3.5, 0.72, 4.1], 30) },
    { t: 24.5, set: "M", w: "pagi", m: "muram", n: "16 insert sandal putus (TANAM)",
      a() {}, c: cam([-2.92, 0.24, 4.68], [-3.02, 0.19, 4.45], [P1.x, P1.y + 0.03, P1.z], [P1.x, P1.y + 0.03, P1.z], 55, 58, 0.15) },
    { t: 26.8, set: "M", w: "pagi", m: "mundur", n: "17 kilas minggu-minggu lalu", teks: [[0.0, 0.8, "MINGGU<br>LALU…"], [0.8, 1.6, "DUA MINGGU<br>LALU…"]],
      a() {}, c: (s, u) => ({ p: v3(-2.98, 0.2, 4.52), l: v3(P1.x, P1.y + 0.03, P1.z), mm: s < 0.8 ? 50 : 46, gg: 0.1 }) },
    { t: 28.4, set: "M", w: "pagi", m: "cerah", n: "18 ECU mata TING", teks: [[0.0, 0.5, "TING!"]],
      a(s) { tampil(joni); nyeker(joni); GerakX.dudukLesu(joni, s + 95, { kursi: [-3.75, 3.9], arah: 0, dudukY: TH, lesu: 0 });
        joni.J.kepala.rotation.x -= 0.12 * Gerak.pegas(s, 14, 0.35); joni.setEkspresiLangsung("senang"); joni.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(joni), z = ss(Math.min(1, s / 0.15)); return { p: h.clone().add(v3(0, 0.03, 1.5 - z * 0.45)), l: h.clone().add(v3(0, 0.03, 0)), mm: 50, gg: 0.2 }; } },
    { t: 28.9, set: "M", w: "pagi", m: "cerah", n: "19 Joni: kalau cuma sebelah",
      a(s, t) { tampil(joni); nyeker(joni); GerakX.dudukLesu(joni, s + 98, { kursi: [-3.75, 3.9], arah: 0, dudukY: TH, lesu: 0 });
        raih(joni, "R", lok(joni, -0.1, 1.0, 0.32), env(s, 0.2, 0.5, 1.7, 2.0), "tunjuk", lok(joni, -0.7, 0.6, -0.3)); bicara(joni, t); joni.setEkspresiLangsung("licik"); joni.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(0.1, -0.2, 1.6 - u * 0.35)), l: h.clone().add(v3(0, -0.17, 0)), mm: 35, gg: 0.25 }; } },
    { t: 31.7, set: "M", w: "pagi", m: "cerah", n: "20 dip: Jumat berikutnya", teks: [[0.0, 0.8, "JUMAT<br>BERIKUTNYA"]], gelap: () => 1,
      a() {}, c: cam([0, 1.5, 9], [0, 1.5, 9], [0, 1.2, 0], [0, 1.2, 0], 30) },
    // ===== SIASAT =====
    { t: 32.4, set: "M", w: "pagi", m: "cerah", n: "21 taruh sandal kiri di rak depan",
      a(s) { tampil(joni); nyeker(joni); const tr = env(s, 0.15, 0.6, 1.5, 1.9), r = env(s, 0.25, 0.75, 1.4, 1.8);
        GerakX.jongkokRaih(joni, s + 110, { asal: DEPAN1(J1), arah: P, s: "R", turun: 0.3 * tr, raih: r, target: J1.clone().add(v3(0, 0.03, 0.02)), lihat: J1 });
        if (s < 1.25) pegangS(joni, "R", BIRU[0]); else diRak(BIRU[0], J1, P); if (s < 1.25) pegangS(joni, "L", BIRU[1]); else pegangS(joni, "L", BIRU[1]);
        joni.setEkspresiLangsung("licik"); },
      c: (s, u) => s < 1.1 ? { p: v3(-1.85, 1.3, 2.95), l: v3(-2.67, 0.72, 4.55), mm: 30, gg: 0.25 } : { p: J1.clone().add(v3(0.32, 0.12, 0.42 - (s - 1.1) * 0.08)), l: J1.clone().add(v3(0, 0.03, 0)), mm: 50, gg: 0.15 } },
    { t: 35.5, set: "M", w: "pagi", m: "cerah", n: "22 sandal kanan dibawa ke rak belakang",
      a(s) { tampil(joni); nyeker(joni); Gerak.jalan(joni, s, { gaya: "santai", asal: [D2.x - 2.2, D2.z + 0.9], arah: Math.atan2(2.2, -0.9) });
        raih(joni, "R", lok(joni, -0.12, 0.95, 0.3), 1, "genggam", lok(joni, -0.7, 0.6, -0.3)); pegangS(joni, "R", BIRU[1]); joni.setEkspresiLangsung("licik"); if (s > 0.8) joni.lihat(camera.position.clone()); },
      c: (s, u) => { const p = joni.posisi("pinggul"); return { p: p.clone().add(v3(-0.4, 0.35, 2.4)), l: p.clone().add(v3(0, 0.3, 0)), mm: 32, gg: 0.3 }; } },
    { t: 36.7, set: "M", w: "pagi", m: "cerah", n: "23 selipkan di rak belakang dekat wudu",
      a(s) { tampil(joni); nyeker(joni); diRak(BIRU[0], J1, P); const r = env(s, 0.2, 0.6, 1.3, 1.7);
        GerakX.jongkokRaih(joni, s + 120, { asal: [D2.x, D2.z], arah: ARAH2, s: "R", turun: 0.35 * r, raih: r, target: J2.clone().add(v3(0, 0.03, 0)), lihat: J2 });
        if (s < 1.0) pegangS(joni, "R", BIRU[1]); else diRak(BIRU[1], J2, R2.rotation.y); joni.setEkspresiLangsung("licik"); },
      c: (s, u) => s < 0.9 ? { p: lok(joni, 1.35, 1.15, 0.25), l: J2.clone().add(v3(0, 0.3, 0)), mm: 28, gg: 0.25 } : { p: insertR2(), l: J2.clone().add(v3(0, 0.02, 0)), mm: 45, gg: 0.15 } },
    { t: 38.3, set: "M", w: "pagi", m: "cerah", n: "24 Darto tertawa (low-angle): dipisah?",
      a(s, t) { tampil(darto); tampil(joni); nyeker(darto, joni); Gerak.diam(darto, s + 130, { asal: [D2.x - 1.3, D2.z + 1.2], arah: 1.9 }); Gerak.diam(joni, s + 131, { asal: [D2.x, D2.z + 0.4], arah: -1.4 });
        const hy = darto.posisi("pinggul").y; raih(darto, "L", lok(darto, 0.12, hy + 0.12, 0.2), 1, "buka", lok(darto, 0.7, hy + 0.3, -0.4));
        bicara(darto, t); tawa(darto, s, s < 1.1 ? 1 : 0.35); darto.setEkspresiLangsung("senang"); darto.lihat(kepala(joni)); joni.setEkspresiLangsung("datar"); },
      c: (s, u) => ({ p: lok(darto, 0.35, 0.55, 1.35 - u * 0.25), l: kepala(darto).add(v3(0, -0.05, 0)), mm: 30, gg: 0.3 }) },
    { t: 41.6, set: "M", w: "pagi", m: "cerah", n: "25 Darto: nanti hilang dua-duanya!",
      a(s, t) { tampil(darto); nyeker(darto); Gerak.diam(darto, s + 133, { asal: [D2.x - 1.3, D2.z + 1.2], arah: 1.2 });
        raih(darto, "R", lok(darto, -0.1, 1.05, 0.38), env(s, 0.1, 0.35, 2.3, 2.6), "tunjuk", lok(darto, -0.7, 0.6, -0.3)); darto.J.kepala.rotation.y += 0.15 * Math.sin(s * 7);
        bicara(darto, t); darto.setEkspresiLangsung("licik"); darto.lihat(camera.position.clone()); },
      c: (s, u) => ({ p: lok(darto, -0.25, 1.05, 1.55 - u * 0.35), l: kepala(darto).add(v3(0, -0.15, 0)), mm: 38, gg: 0.25 }) },
    { t: 43.5, set: "M", w: "pagi", m: "cerah", n: "26 Joni ketuk pelipis: kita lihat nanti",
      a(s, t) { tampil(joni); nyeker(joni); GerakX.gestur(joni, s + 140, "pelipis", env(s, 0.05, 0.3, 1.0, 1.3), { asal: [D2.x, D2.z + 0.4], arah: -0.6, u: s - 0.05 });
        bicara(joni, t); joni.setEkspresiLangsung("licik"); joni.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(-0.5, -0.4, 1.45 - u * 0.25)), l: h.clone().add(v3(0, -0.15, 0)), mm: 38, gg: 0.25 }; } },
    // ===== MALING =====
    { t: 45.1, id: "endap", set: "M", w: "pagi", m: "tegang1", n: "27 teras sepi, maling masuk",
      a(s, t) { tampil(maling); diRak(BIRU[0], J1, P); diRakPasang(BUTUT, B1, P); GerakX.endap(maling, t - T0id("endap"), { asal: [-6.4, 4.95], arah: P / 2 }); maling.setEkspresiLangsung("licik"); },
      c: cam([0.9, 4.3, 9.6], [0.7, 4.1, 9.3], [-2.7, 0.3, 4.3], [-2.7, 0.3, 4.3], 26, 26, 0.15) },
    { t: 47.9, set: "M", w: "pagi", m: "tegang1", n: "28 mata maling ke sandal mengilap",
      a(s, t) { tampil(maling); diRak(BIRU[0], J1, P); diRakPasang(BUTUT, B1, P); GerakX.endap(maling, t - T0id("endap"), { asal: [-6.4, 4.95], arah: P / 2 }); maling.setEkspresiLangsung(s < 0.9 ? "licik" : "senang"); maling.lihat(J1.clone()); },
      c: (s, u) => { const h = kepala(maling); return s < 1.0 ? { p: h.clone().add(v3(0.55, -0.1, 1.2)), l: h.clone().add(v3(0, -0.05, 0)), mm: 45, gg: 0.25 } : { p: J1.clone().add(v3(0.28 - u * 0.05, 0.12, 0.4)), l: J1.clone().add(v3(0, 0.03, 0)), mm: 50, gg: 0.15 }; } },
    { t: 49.0, set: "M", w: "pagi", m: "tegang1", n: "29 diangkat… kok cuma sebelah?",
      a(s) { tampil(maling); diRakPasang(BUTUT, B1, P); const tg0 = J1.clone().add(v3(0, 0.03, 0.02)), muka = lok(maling, -0.05, 1.0, 0.32);
        GerakX.jongkokRaih(maling, s + 170, { asal: DEPAN1(J1), arah: P, s: "R", turun: env(s, 0, 0.3, 0.6, 1.0) * 0.4, raih: 1, target: s < 0.5 ? tg0 : tg0.lerp(muka, ss((s - 0.5) / 0.4)), lihat: s < 0.5 ? J1 : null });
        if (s > 0.4) pegangS(maling, "R", BIRU[0]); else diRak(BIRU[0], J1, P);
        if (s > 1.0) { maling.J.kepala.rotation.y -= 0.5 * ss((s - 1.0) / 0.2); maling.lihat(camera.position.clone()); } maling.setEkspresiLangsung(s < 0.95 ? "licik" : "kaget"); },
      c: cam([-1.85, 1.3, 2.95], [-1.9, 1.25, 3.1], [-2.67, 0.75, 4.55], [-2.67, 0.85, 4.55], 30, 33) },
    { t: 50.9, set: "M", w: "pagi", m: "tegang1", n: "30 rak dibongkar, garuk kepala",
      a(s) { tampil(maling); diRakPasang(BUTUT, B1, P);
        if (s < 1.0) { GerakX.jongkokRaih(maling, s + 180, { asal: DEPAN1(J1), arah: P, s: "R", turun: 0.25, raih: 1, target: lok(maling, -0.12, 0.9, 0.3), lihat: R1.localToWorld(v3(Math.sin(s * 7) * 0.55, 0.3, 0.1)) });
          maling.J.kepala.rotation.y += Math.sin(s * 7) * 0.35; }
        else { GerakX.gestur(maling, s + 180, "garuk", env(s, 1.0, 1.2, 1.7, 1.9), { asal: DEPAN1(J1), arah: 0.55, u: s - 1.0, s: "R" }); maling.lihat(camera.position.clone()); }
        maling.setEkspresiLangsung("curiga"); pegangS(maling, "R", BIRU[0]); },
      c: (s, u) => s < 1.0 ? { p: v3(-1.8, 0.9, 4.5), l: v3(-2.65, 0.65, 4.4), mm: 30, gg: 0.3 } : { p: kepala(maling).add(v3(0.75, -0.3, 1.7)), l: kepala(maling).add(v3(0, -0.2, 0)), mm: 36, gg: 0.25 } },
    { t: 52.4, set: "M", w: "pagi", m: "tegang1", n: "31 ya sudah, sambar yang sepasang",
      a(s) { tampil(maling);
        if (s < 1.0) { const taruh = env(s, 0, 0.25, 0.4, 0.5), sambar = env(s, 0.45, 0.7, 0.85, 1.0);
          GerakX.jongkokRaih(maling, s + 190, { asal: DEPAN1(J1), arah: P, s: "R", turun: Math.max(taruh * 0.4, sambar * 0.7), raih: s < 0.45 ? taruh : sambar, target: s < 0.45 ? J1.clone().add(v3(0, 0.03, 0.02)) : B1.clone().add(v3(0, 0.03, 0.02)), lihat: s < 0.45 ? J1 : B1 });
          maling.setEkspresiLangsung(s < 0.45 ? "marah" : "licik"); }
        else { Gerak.jalan(maling, s - 1.0 + 0.3, { gaya: "lari", asal: [J1.x - 0.6, 4.75], arah: P / 2 }); maling.setEkspresiLangsung("senang"); }
        if (s < 0.35) pegangS(maling, "R", BIRU[0]); else diRak(BIRU[0], J1, P);
        if (s > 0.8) pegangPasang(maling, "R", BUTUT); else diRakPasang(BUTUT, B1, P); },
      c: (s, u) => s < 1.0 ? { p: v3(-1.85, 0.7, 4.45), l: v3(-2.55, 0.4, 4.2), mm: 32, gg: 0.25 } : { p: v3(-1.0, 1.1, 7.2), l: v3(maling.root.position.x, 0.7, 4.8), mm: 26, gg: 0.3 } },
    // ===== BUKTI (shot wow) =====
    { t: 54.2, set: "M", w: "pagi", m: "cerah", n: "32 DRONE: lima pasang hilang, jamaah nyeker", kosong: true,
      a(s) { [joni, darto, kakek, wsarung].forEach(tampil); nyeker(joni, darto, kakek, wsarung); diRak(BIRU[0], J1, P); diRak(BIRU[1], J2, R2.rotation.y);
        Gerak.jalan(kakek, s + 2, { gaya: "santai", asal: [0.4, 2.6], arah: 0.3 }); naik(kakek, TH);
        Gerak.diam(wsarung, s + 3, { asal: [-1.0, 4.7], arah: P - 0.2 }); wsarung.setEkspresiLangsung("kaget"); wsarung.J.kepala.rotation.x += 0.3;
        Gerak.diam(darto, s + 4, { asal: [-2.0, 4.85], arah: P + 0.3 }); darto.setEkspresiLangsung("curiga"); darto.J.kepala.rotation.x += 0.35;
        Gerak.jalan(joni, s + 1, { gaya: "santai", asal: [0.9, 3.6], arah: -2.4 }); joni.setEkspresiLangsung("senang"); kakek.setEkspresiLangsung("sedih"); },
      c: cam([-1.0, 8.5, 9.8], [-1.6, 4.2, 7.2], [-1.2, 0.2, 4.0], [-2.3, 0.3, 4.2], 24, 28, 0.15) },
    { t: 57.3, set: "M", w: "pagi", m: "cerah", n: "33 yang selamat… rak kosong", kosong: true,
      a(s) { diRak(BIRU[0], J1, P); }, c: cam([J1.x + 1.2, 1.4, 6.6], [J1.x + 0.8, 1.1, 6.0], [J1.x - 0.3, 0.4, J1.z], [J1.x - 0.1, 0.4, J1.z], 28, 32, 0.15) },
    { t: 59.0, set: "M", w: "pagi", m: "cerah", n: "33b …cuma punya Joni (CU)", kosong: true, punch: 0.4,
      a(s) { diRak(BIRU[0], J1, P); }, c: cam([J1.x + 0.25, 0.62, 5.15], [J1.x + 0.15, 0.5, 4.95], [J1.x, J1.y, J1.z], [J1.x, J1.y + 0.03, J1.z], 46, 52, 0.12) },
    { t: 60.9, set: "M", w: "pagi", m: "cerah", n: "34 Darto melongo: sandal butut saya?!", punch: 0.3, kosong: true,
      a(s, t) { tampil(darto); nyeker(darto); GerakX.gestur(darto, s + 220, "melongo", env(s, 0.15, 0.45, 2.0, 2.2), { asal: [-1.75, 4.5], arah: -0.25, u: s });
        darto.lihat(s < 0.5 ? B1.clone() : camera.position.clone()); darto.J.kepala.rotation.y += s < 0.5 ? -0.6 : 0; darto.J.kepala.rotation.x += s < 0.5 ? 0.25 : 0;
        bicara(darto, t); darto.setEkspresiLangsung(s < 0.15 ? "kalem" : "kaget"); },
      c: (s, u) => { const h = kepala(darto), gg = s > 0.6 ? 1.1 : 0.25; return { p: h.clone().add(v3(0.25, 0.4, 2.0 - u * 0.5)), l: h.clone().add(v3(0, -0.12, 0)), mm: 40, gg }; } },   // high-angle: Darto kena batunya
    // ===== PENJELASAN BERLABEL: isi kepala maling =====
    { t: 63.5, set: "M", w: "pagi", m: "cerah", n: "35 kenapa bisa? masuk ke kepala maling", gelap: (s) => 0, putih: (s) => ss((s - 0.55) / 0.35),
      a(s) { tampil(maling); Gerak.diam(maling, s + 300, { asal: [-1.0, 7.5], arah: 0.2 }); maling.setEkspresiLangsung("licik"); maling.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(maling), k = ss(u); return { p: h.clone().add(v3(0.1, 0.05, 2.0 - k * 1.75)), l: h.clone().add(v3(0, 0.02, 0)), mm: 40, gg: 0.2 }; } },
    { t: 64.6, set: "G", w: "pagi", m: "hangat", n: "36 papan hitung: dua hal", putih: (s) => 1 - ss(s / 0.3),
      label: [[0.2, 3.2, "HITUNGAN MALING", "laku? cepat?", "#1a1a1a"]],
      a(s) { SW.userData.setDetik(s * 2); }, c: cam([300, 1.35, 4.6], [300, 1.15, 3.6], [300, 0.95, 0.1], [300, 0.9, 0.1], 32, 32) },
    { t: 67.9, set: "G", w: "pagi", m: "hangat", n: "37 SEPASANG = LAKU", label: [[0.0, 1.3, "SEPASANG", "bisa dipakai, laku dijual", "#1f9a4a"]],
      a(s) { KOIN.rotation.y = s * 5; KOIN.position.y = lokPH(PH.titik.kiri).y + 0.08 * Gerak.pegas(s, 9, 0.3); }, c: (s, u) => ({ p: PH.titik.kiri.clone().add(v3(0.05, 0.3, 1.25 - u * 0.25)), l: PH.titik.kiri.clone().add(v3(0, 0.12, 0)), mm: 40, gg: 0.15 }) },
    { t: 69.6, set: "G", w: "pagi", m: "hangat", n: "38 SEBELAH = Rp 0", label: [[0.0, 1.4, "SEBELAH", "nggak bisa dipakai, laku Rp 0", "#d8281e"]],
      a(s) { KOINP.children.forEach((b, j) => { b.position.x = (j ? -1 : 1) * (0.03 + 0.05 * ss((s - 0.3) / 0.4)); }); }, c: (s, u) => ({ p: PH.titik.kanan.clone().add(v3(-0.05, 0.3, 1.25 - u * 0.25)), l: PH.titik.kanan.clone().add(v3(0, 0.12, 0)), mm: 40, gg: 0.15 }) },
    { t: 71.3, set: "G", w: "pagi", m: "hangat", n: "39 WAKTU: nyari pasangan = buang waktu", label: [[0.0, 1.9, "WAKTU", "maling cuma punya beberapa detik", "#e8a800"]],
      a(s) { SW.userData.setDetik(s * 30); }, c: (s, u) => ({ p: PH.titik.tengah.clone().add(v3(0, 0.35, 1.2 - u * 0.3)), l: PH.titik.tengah.clone().add(v3(0, 0.2, 0)), mm: 40, gg: 0.15 }) },
    { t: 73.6, set: "T", w: "pagi", m: "hangat", n: "41 toko sepatu: etalase cuma sebelah", label: [[0.3, 3.2, "ETALASE", "yang dipajang cuma sebelah", "#2a5aa8"]],
      a() {}, c: (s, u) => s < 2.3 ? cam([197.0, 1.3, -0.4], [199.6, 1.3, -0.4], [197.0, 1.05, -2.4], [199.6, 1.05, -2.4], 30)(s, s / 2.3) : cam([200.29, 1.12, -1.35], [200.29, 1.05, -1.62], [200.29, 0.9, -2.2], [200.29, 0.9, -2.2], 50, 54)(s, (s - 2.3) / 2.2) },
    { t: 76.9, set: "H", w: "pagi", m: "hangat", n: "42 gudang: pasangannya di sini", label: [[0.05, 1.4, "GUDANG", "pasangannya disimpan di sini", "#8a5a32"]],
      a() {}, c: cam([400.6, 1.3, 1.8], [400.3, 1.15, 0.6], [399.9, 1.0, -1.4], [399.7, 0.95, -1.6], 26, 32) },
    // ===== PENUTUP =====
    { t: 78.3, set: "M", w: "senja", m: "hangat", n: "43 Darto heboh cerita di pos ronda",
      a(s) { tampil(darto); tampil(kakek); tampil(wsarung); nyeker(darto, kakek, wsarung);
        Gerak.diam(darto, s + 240, { asal: [-6.45, 10.45], arah: P }); Gerak.diam(kakek, s + 241, { asal: [-5.55, 10.0], arah: -2.2 }); Gerak.diam(wsarung, s + 242, { asal: [-7.4, 9.95], arah: 2.3 });
        const buka = 0.5 + 0.5 * Math.sin(s * 6); raih(darto, "L", lok(darto, 0.18 + 0.2 * buka, 0.95, 0.3), 1, "genggam", lok(darto, 0.8, 0.6, -0.3)); raih(darto, "R", lok(darto, -0.18 - 0.2 * buka, 0.95, 0.3), 1, "genggam", lok(darto, -0.8, 0.6, -0.3));
        darto.st.mulutTambah = 0.3 + 0.25 * Math.abs(Math.sin(s * 11)); darto.setEkspresiLangsung("senang"); kakek.setEkspresiLangsung("kaget"); wsarung.setEkspresiLangsung("senang"); kakek.lihat(kepala(darto)); wsarung.lihat(kepala(darto)); },
      c: cam([-6.0, 1.15, 8.3], [-6.1, 1.12, 8.7], [-6.45, 1.0, 10.4], [-6.45, 1.0, 10.4], 30) },
    { t: 79.6, set: "M", w: "pagi", m: "cerah", n: "44 semua memisah sandal (rak kacau)", kacau: true, teks: [[0.3, 1.7, "SEMUA<br>IKUT!"]],
      a() {}, c: cam([-2.45, 2.2, 6.4], [-2.5, 0.5, 5.1], [-2.55, 0.32, 4.0], [-2.55, 0.3, 4.0], 26, 32, 0.2) },
    { t: 81.3, id: "endap2", set: "M", w: "pagi", m: "tegang1", n: "45 maling datang lagi, lihat rak penuh",
      a(s, t) { tampil(maling); GerakX.endap(maling, t - T0id("endap2") + 1.5, { asal: [-6.4, 4.95], arah: P / 2 }); maling.setEkspresiLangsung("curiga"); maling.lihat(R1.localToWorld(v3(0, 0.3, 0))); },
      c: (s, u) => { const x = maling.root.position.x; return { p: v3(x + 0.45, 0.5, 6.5), l: v3(x, 0.62, 4.95), mm: 30, gg: 0.3 }; } , kacau: true },
    { t: 82.8, set: "M", w: "pagi", m: "tegang1", n: "46 maling tersenyum: paham polanya", kacau: true,
      a(s) { tampil(maling); Gerak.diam(maling, s + 310, { asal: [J1.x + 0.15, 4.7], arah: 0.5 }); maling.setEkspresiLangsung(s < 0.5 ? "curiga" : "licik"); maling.lihat(camera.position.clone()); maling.J.kepala.rotation.z += 0.12 * ss((s - 0.5) / 0.3); },
      c: (s, u) => { const h = kepala(maling); return { p: h.clone().add(v3(0.2, -0.3, 1.4 - u * 0.4)), l: h.clone().add(v3(0, -0.12, 0)), mm: 40, gg: 0.25 }; } },
    { t: 84.3, set: "M", w: "pagi", m: "tegang1", n: "47 kiri di depan…", kacau: true, teks: [[0.0, 0.9, "KIRI → DEPAN"]],
      a(s) { tampil(maling); const r = env(s, 0.1, 0.4, 0.6, 0.85); GerakX.jongkokRaih(maling, s + 320, { asal: DEPAN1(J1), arah: P, s: "R", turun: 0.3 * r, raih: r, target: J1.clone().add(v3(0, 0.03, 0.02)), lihat: J1 });
        if (s > 0.5) pegangS(maling, "R", BIRU[0]); else diRak(BIRU[0], J1, P); maling.setEkspresiLangsung("licik"); },
      c: cam([-1.85, 1.3, 2.95], [-1.95, 1.2, 3.15], [-2.67, 0.72, 4.55], [-2.67, 0.78, 4.55], 30, 33) },
    { t: 85.5, set: "M", w: "pagi", m: "tegang1", n: "48 …kanan dekat wudu", kacau: true, teks: [[0.0, 1.0, "KANAN → WUDU"]],
      a(s) { tampil(maling); const r = env(s, 0.1, 0.45, 0.8, 1.1); GerakX.jongkokRaih(maling, s + 330, { asal: [D2.x, D2.z], arah: ARAH2, s: "L", turun: 0.3 * r, raih: r, target: J2.clone().add(v3(0, 0.03, 0)), lihat: J2 });
        pegangS(maling, "R", BIRU[0]); if (s > 0.6) pegangS(maling, "L", BIRU[1]); else diRak(BIRU[1], J2, R2.rotation.y); maling.setEkspresiLangsung(s < 0.9 ? "licik" : "senang"); if (s > 1.0) maling.lihat(camera.position.clone()); },
      c: (s, u) => ({ p: D2.clone().add(v3(1.3, 1.1, 1.5 - u * 0.2)), l: J2.clone().add(v3(0, 0.35, 0)), mm: 30, gg: 0.25 }) },
    { t: 86.7, set: "M", w: "pagi", m: "tegang1", n: "48b polanya ketahuan (CU maling menyeringai)", kacau: true, punch: 0.35, teks: [[0.1, 2.4, "POLANYA<br>KETAHUAN!"]],
      a(s) { tampil(maling); Gerak.diam(maling, s + 335, { asal: [D2.x, D2.z], arah: ARAH2 + P }); pegangS(maling, "R", BIRU[0]); pegangS(maling, "L", BIRU[1]); maling.setEkspresiLangsung("licik"); maling.lihat(camera.position.clone()); maling.J.kepala.rotation.z += 0.15; },
      c: (s, u) => { const h = kepala(maling); return { p: lok(maling, 0.15, h.y - 0.25, 1.35 - u * 0.4), l: h.clone().add(v3(0, -0.1, 0)), mm: 40, gg: 0.25 }; } },
    { t: 89.2, set: "M", w: "pagi", m: "cerah", n: "49 Joni pakai sandal belang",
      a(s) { tampil(joni); Properti.alasKaki(joni, "sandal", { warna: "#e8403a", warnaKanan: "#2a8a4a" }); Gerak.jalan(joni, s, { gaya: "santai", asal: [-3.6, 7.5], arah: P / 2 }); joni.setEkspresiLangsung("datar"); },
      c: (s, u) => { const x = joni.root.position.x; return s < 2.6 ? { p: v3(x + 1.7, 0.6, 7.7), l: v3(x, 0.7, 7.5), mm: 30, gg: 0.25 } : { p: v3(x + 0.5, 0.25, 8.2), l: v3(x, 0.08, 7.5), mm: 38, gg: 0.25 }; } },
    { t: 93.9, set: "M", w: "pagi", m: "cerah", n: "50 Joni berhenti, angkat bahu: nggak laku dijual",
      a(s) { tampil(joni); Properti.alasKaki(joni, "sandal", { warna: "#e8403a", warnaKanan: "#2a8a4a" }); GerakX.gestur(joni, s + 340, "bahu", env(s, 0.5, 0.8, 9, 10), { asal: [xJoni(), 7.5], arah: 0.15 });
        joni.setEkspresiLangsung(s < 0.5 ? "datar" : "senang"); joni.lihat(camera.position.clone()); },
      c: (s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(0.2, -0.1, 2.3 - u * 0.5)), l: h.clone().add(v3(0, -0.25, 0)), mm: 32, gg: 0.25 }; } },
    { t: 95.3, set: "M", w: "pagi", m: "cerah", n: "51 sandal putus masih di situ (BAYAR)",
      a(s) { sarang.rotation.z = 0.06 * Math.sin(s * 5); }, c: cam([-2.95, 0.22, 4.6], [-3.02, 0.19, 4.45], [P1.x, P1.y + 0.03, P1.z], [P1.x, P1.y + 0.03, P1.z], 52, 58, 0.12) },
    { t: 96.3, set: "M", w: "pagi", m: "cerah", n: "52 CTA", cta: true,
      a(s) { tampil(joni); Properti.alasKaki(joni, "sandal", { warna: "#e8403a", warnaKanan: "#2a8a4a" }); Gerak.diam(joni, s + 280, { asal: [-1.3, 4.95], arah: 0.35 }); joni.setEkspresiLangsung("senang"); joni.lihat(camera.position.clone()); },
      c: cam([-0.6, 1.25, 6.9], [-0.75, 1.25, 6.5], [-1.3, 1.42, 4.95], [-1.3, 1.44, 4.95], 32, 34) }
  ];
  const DUR = 99.8;
  const WIPE = [];   // gaya referensi: antar-babak cukup potong biasa;   // transisi antar-babak: bilah kuning menyapu layar, potongan tersembunyi di tengahnya
  SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });
  const T0id = (id) => SHOT.find((x) => x.id === id).t0;
  let _xj = null; function xJoni() { if (_xj == null) { Gerak.jalan(joni, 93.9 - 89.2, { gaya: "santai", asal: [-3.6, 7.5], arah: P / 2 }); _xj = joni.root.position.x; } return _xj; }
  // dialog (1 Joni · 2 Pak Darto · 3 maling) — waktu dari vo/kata.json (v4)
  [[19.3, 22.2, "Makanya, Jon, pakai sandal butut kayak saya!", 2], [28.9, 31.3, "Kalau cuma sebelah… nggak ada yang mau.", 1],
   [38.3, 43.4, "Hahaha! Dipisah? Nanti hilang dua-duanya!", 2], [43.5, 45.0, "Kita lihat nanti, Pak.", 1], [60.9, 63.3, "Lho… kok sandal butut saya yang diambil?!", 2]].forEach(([a, b, teks, siapa]) => BARIS.push({ t0: a, t1: b, teks, siapa }));
  ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_SANDAL || null });
  const JUDUL = []; SHOT.forEach((sh) => (sh.teks || []).forEach(([a, b, h]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h])));
  const LABEL = []; SHOT.forEach((sh) => (sh.label || []).forEach(([a, b, j, sub, w]) => LABEL.push([sh.t0 + a, sh.t0 + b, j, sub, w])));
  const CHIP = []; SHOT.forEach((sh) => (sh.chip || []).forEach(([a, b, h]) => CHIP.push([sh.t0 + a, sh.t0 + b, h])));

  // posisi x maling saat berhenti di shot 37 (dihitung sekali, deterministik)
  let _xh = null; function xHenti() { if (_xh == null) { Gerak.jalanBerhenti(maling, 1.25, { tBerhenti: 1.0, gaya: "santai", asal: [-2.2, 7.5], arah: P / 2 }); _xh = maling.root.position.x; } return _xh; }
  function diRakSemua() {}   // isi rak normal diatur di pose() (hook untuk shot yang butuh tambahan)
  const GRADE = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, kecewa: { sat: 0.8, kon: 1.0, suhu: -0.04, exp: 0.94, vig: 0.3 }, muram: { sat: 0.62, kon: 1.03, suhu: -0.09, exp: 0.86, vig: 0.36 },
    tegang1: { sat: 0.9, kon: 1.12, suhu: -0.03, exp: 0.92, vig: 0.34 }, hangat: { sat: 1.16, kon: 1.04, suhu: 0.13, exp: 1.05, vig: 0.22 }, mundur: { sat: 0.35, kon: 1.0, suhu: 0.18, exp: 0.95, vig: 0.4 } };

  // ---------------- overlay ----------------
  const css = document.createElement("style");
  css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
    .sub{bottom:30%;padding:0 15% 0 7%;font-size:min(8vw,4.5vh);letter-spacing:.02em}.judul{top:14%;font-size:min(13vw,7.4vh);line-height:1.05;color:#ffd21a}
    .cta{top:10%;font-size:min(9.5vw,5.4vh);line-height:1.15;color:#ffd21a}.cta small{display:block;font-size:.6em;color:#fff;margin-top:.5em}
    #gelap{position:fixed;inset:0;background:#000;pointer-events:none;z-index:10;opacity:0}#putih{position:fixed;inset:0;background:#fff;pointer-events:none;z-index:11;opacity:0}#wipe{position:fixed;top:-20%;bottom:-20%;left:0;width:150%;background:#ffd21a;border-left:1.2vh solid #fff;border-right:1.2vh solid #111;transform:translateX(-200%) skewX(-12deg);pointer-events:none;z-index:12}
    .lbl{top:7%;left:8%;right:8%;-webkit-text-stroke:0;text-shadow:none;font-family:Impact,'Arial Black',sans-serif}.lbl b{display:inline-block;padding:.08em .4em;border-radius:.18em;font-size:min(11vw,6.2vh);font-weight:400;color:#fff;box-shadow:0 .08em 0 rgba(0,0,0,.35)}.lbl i{display:inline-block;margin-top:.45em;padding:.2em .6em;border-radius:.3em;background:#fff;color:#111;font:800 min(4.6vw,2.6vh) Arial,sans-serif;font-style:normal;box-shadow:0 .1em 0 rgba(0,0,0,.25)}
    .chip{bottom:38%;-webkit-text-stroke:0;text-shadow:none;font:800 min(6vw,3.4vh) Arial,sans-serif;color:#fff}.chip b{padding:.15em .5em;border-radius:.3em}.chip .mr{background:#d8281e}.chip .ab{background:#555}`;
  document.head.appendChild(css);
  const el = (cls) => { const d = document.createElement("div"); d.className = "ov " + cls; document.body.appendChild(d); return d; };
  const sub = el("sub"), judul = el("judul"), cta = el("cta"), lbl = el("lbl"), chip = el("chip"), gelap = document.createElement("div"), putih = document.createElement("div"); gelap.id = "gelap"; putih.id = "putih"; document.body.appendChild(gelap); document.body.appendChild(putih); const wipe = document.createElement("div"); wipe.id = "wipe"; document.body.appendChild(wipe);
  // subtitle 1 kata dari KATA_SANDAL (gaya referensi)
  const KATA = window.KATA_SANDAL || [], CAP = [];
  for (let i = 0; i < KATA.length; ) { const a = KATA[i], b = KATA[i + 1]; const dua = false; CAP.push(dua ? [a[0] + " " + b[0], a[1], b[2]] : a.slice()); i += dua ? 2 : 1; }
  CAP.forEach((c, i) => { const n = CAP[i + 1]; c[2] = n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4; });
  function overlay(t, sh) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]), c = CAP.find((x) => t >= x[1] && t < x[2]);
    const ts = c && !J && !sh.cta ? c[0].replace(/["“”]/g, "").replace(/[.,]+$/, "").toUpperCase() : ""; if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; }
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.12)) / 0.12)); judul.style.opacity = k; judul.style.transform = `scale(${(0.6 + 0.4 * u + Math.sin(u * P) * 0.25).toFixed(3)})`; } else judul.style.opacity = 0;
    if (sh.cta) { if (!cta.dataset.k) { cta.dataset.k = 1; cta.innerHTML = 'KAMU PUNYA TRIK APA<br>BIAR SANDAL NGGAK HILANG?<small>TULIS DI KOMEN 👇</small>'; } const k = ss((t - sh.t0) / 0.25); cta.style.opacity = k; cta.style.transform = "scale(" + (0.7 + 0.3 * k + Math.sin(k * P) * 0.12).toFixed(3) + ")"; } else cta.style.opacity = 0;
    gelap.style.opacity = sh.gelap ? sh.gelap(t - sh.t0) : 0; const fl = (sh.flash || []).reduce((m, a) => Math.max(m, env(t - sh.t0, a - 0.01, a, a + 0.05, a + 0.2)), 0); putih.style.opacity = Math.max(sh.putih ? sh.putih(t - sh.t0) : 0, fl * 0.85);
    const W = WIPE.find((x) => Math.abs(t - x) < 0.2); wipe.style.transform = W == null ? "translateX(-200%) skewX(-12deg)" : `translateX(${(-110 + 180 * ((t - W + 0.2) / 0.4)).toFixed(1)}%) skewX(-12deg)`;
    const L = LABEL.find((x) => t >= x[0] && t < x[1]); if (L) { const key = L[2]; if (lbl.dataset.k !== key) { lbl.dataset.k = key; lbl.innerHTML = `<b style="background:${L[4]}">${L[2]}</b><br><i>${L[3]}</i>`; } const u = ss((t - L[0]) / 0.15), k = u * (1 - ss((t - (L[1] - 0.12)) / 0.12)); lbl.style.opacity = k; lbl.style.transform = `translateY(${((1 - u) * -20).toFixed(1)}px) scale(${(0.85 + 0.15 * u).toFixed(3)})`; } else lbl.style.opacity = 0;
    const C = CHIP.find((x) => t >= x[0] && t < x[1]); if (C) { if (chip.dataset.k !== C[2]) { chip.dataset.k = C[2]; chip.innerHTML = C[2]; } chip.style.opacity = ss((t - C[0]) / 0.15) * (1 - ss((t - (C[1] - 0.12)) / 0.12)); } else chip.style.opacity = 0;
  }

  // ---------------- update ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = shotDi(t), sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1);
    for (const k of TOKOH) { k.root.visible = false; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; }
    SANDAL.forEach((x) => { x.visible = false; x.scale.setScalar(1); }); KRESEK.visible = false; KRESEK.rotation.z = 0;
    N1.visible = N2.visible = !sh.kacau && !sh.kosong; K1.visible = K2.visible = !!sh.kacau; putus.visible = sarang.visible = !sh.kacau;
    sh.a(s, t);
    TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    M.grup.visible = sh.set === "M"; TOKO.grup.visible = sh.set === "T"; PH.grup.visible = sh.set === "G"; GD.grup.visible = sh.set === "H"; nyalakanLampu(sh.set);
    const pusat = v3({ M: 0, T: 200, G: 300, H: 400 }[sh.set], 0, 0), wk = sh.w + sh.set;
    if (wk !== wSekarang) { wSekarang = wk; W.set(sh.w, pusat); scene.environment = envLangit(sh.w); }
    M.update(t);
    const c = sh.c(s, u);
    if (sh.punch) { const k = 1 - ss(s / 0.28); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * k)); }   // punch-in: kamera menyentak maju di awal shot
    if (sh.guncang) sh.guncang.forEach(([a, w]) => { if (s > a) c.gg = (c.gg == null ? 0.3 : c.gg) + w * 2.2 * Math.exp(-(s - a) * 7); });
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    const G = GRADE[sh.m] || GRADE.cerah; R.toneMappingExposure = (sh.set === "M" ? 1.0 : 1.12) * G.exp;
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); overlay(t, sh);
    const tm = document.getElementById("time"); if (tm) tm.textContent = t.toFixed(2) + " · shot " + sh.n;
  }

  // ---------------- pemutar (VO menyusul; sementara pakai jam sendiri) ----------------
  const vo = document.getElementById("vo"), adaVO = vo && vo.getAttribute("src");
  let main = false, tm = 0, t0 = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (adaVO) { if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); } t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; if (adaVO) vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = adaVO ? vo.currentTime : performance.now() / 1000 - t0; if (tm >= DUR) { main = false; btn.textContent = "▶ Putar"; tm = DUR - 0.01; } seek.value = tm; update(tm); } })();
  // env langit dibuat sekali per waktu (PMREM di tengah urutan memicu frame putih setelah set G/H)
  const ENV = {}; function envLangit(w) { if (!ENV[w]) { W.set(w, v3(0, 0, 0)); ENV[w] = S.envDariLangit(W.sky); } return ENV[w]; }
  ["pagi", "senja"].forEach(envLangit);
  // pemanasan shader: semua set dikompilasi sekali di awal (cegah frame putih/kosong saat set pertama kali muncul)
  [M.grup, TOKO.grup, PH.grup, GD.grup].forEach((g) => (g.visible = true)); TOKOH.forEach((k) => (k.root.visible = true)); SANDAL.forEach((x) => (x.visible = true)); K1.visible = K2.visible = true;
  Object.values(LAMPU).forEach((a) => a.forEach(([l, I]) => (l.intensity = I))); if (R.compile) R.compile(scene, camera); S.render(0);
  window.SandalMasjid = { update, render: update, DUR, SHOT };
  update(0.8);
})();
