/* PANCI SAKTI — adegan final (9:16). Daftar shot mengikuti PRA-PRODUKSI.md, waktu dikunci ke VO (vo-panci-jeda.m4a).
   Set: S serambi balai (x=0) · R ruang balai (x=40) · G papan hitung (x=300). s = detik sejak awal shot. */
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
  const RX = 40, GX = 300;
  const B = SetKampung.balaiRT(scene, v3(0, 0, 0)), RB = SetKampung.ruangBalai(scene, v3(RX, 0, 0)), PH = SetKampung.papanHitung(scene, v3(GX, 0, 0));
  const LAMPU_G = []; { const ls = []; PH.grup.traverse((o) => o.isLight && ls.push(o)); ls.forEach((l) => { scene.attach(l); if (l.target) scene.attach(l.target); LAMPU_G.push([l, l.intensity]); }); }
  // tiga lampu pindah (kunci berbayang, isi, rim) — dipasang ulang tiap shot menurut mode cahaya
  const spot = (bayang) => { const l = new T3.SpotLight(0xffffff, 0, 0, 0.9, 0.7, 0); l.castShadow = !!bayang; if (bayang) { l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.camera.near = 0.3; l.shadow.camera.far = 14; } scene.add(l, l.target); return l; };
  const KUNCI = spot(true), ISI = spot(false), RIM = spot(false);
  const HGT = [1, 0.78, 0.5], BIRU = [0.66, 0.76, 1], PTH = [1, 0.95, 0.88];
  const CAHAYA = {   // [kunci pos, warna, I] [isi …] [rim …] bohlam
    sore:   [[[2.6, 2.5, 3.2], [1, 0.76, 0.48], 2.3], [[-2.6, 1.8, 3.0], [1, 0.85, 0.75], 0.55], [[-1.8, 2.6, -1.4], [1, 0.8, 0.6], 0.8], 0],
    gelap:  [[[-2.4, 2.5, 3.0], BIRU, 1.25], [[2.6, 1.6, 3.0], [0.5, 0.6, 0.9], 0.32], [[2.2, 2.6, -1.4], [0.6, 0.75, 1], 1.2], 0],
    tegang: [[[-2.6, 1.5, 1.6], BIRU, 1.5], [[2.4, 1.6, 3.0], [0.4, 0.5, 0.9], 0.2], [[2.2, 2.6, -1.4], [0.6, 0.75, 1], 1.5], 0],
    siluet: [[[0.6, 2.6, -1.4], [0.6, 0.75, 1], 2.0], [[0, 1.4, 4], [0.3, 0.4, 0.8], 0.16], [[-1.6, 2.5, -1.4], BIRU, 1.6], 0],
    siluetHook: [[[-1.4, 2.6, -0.9], [0.7, 0.8, 1], 4.5], [[1.4, 2.6, -0.9], [0.7, 0.8, 1], 4.5], [[0, 0.25, -1.0], [0.75, 0.85, 1], 2.4], 0, [[-1.2, 1.1, -2.0], [1.2, 1.1, -2.0], [0, 1.6, -2.0]]],
    hook2:  [[[2.6, 1.9, 2.0], [0.85, 0.92, 1], 1.7], [[-2.6, 1.4, 3], BIRU, 0.25], [[2.2, 2.6, -1.4], BIRU, 1.0], 0],
    hook:   [[[0.5, 2.4, 2.6], [0.85, 0.92, 1], 1.7], [[-2.6, 1.0, 2.6], BIRU, 0.35], [[2.2, 2.6, -1.4], BIRU, 0.8], 0],
    nyala:  [[[0.8, 2.75, 3.2], [1, 0.84, 0.6], 2.2], [[-2.4, 1.6, 3.2], [1, 0.8, 0.6], 0.6], [[-1.4, 2.7, -1.2], [1, 0.8, 0.5], 0.9], 1],
    redup:  [[[1.8, 2.4, 2.2], [0.8, 0.8, 1], 0.95], [[-2.4, 1.6, 3.0], BIRU, 0.28], [[-1.6, 2.6, -1.4], BIRU, 1.0], 0.12],
    papan:  [[[0, 3, 3], PTH, 0], [[0, 2, 4], PTH, 0.35], [[0, 3, -0.3], PTH, 0], 0]
  };
  function cahaya(mode, px, k, balik) {
    const C = CAHAYA[mode]; [KUNCI, ISI, RIM].forEach((l, i) => { const [p, w, I] = C[i]; const tg = C[4] ? C[4][i] : [0, 0.95, balik ? 0.7 : -0.5]; l.position.set(px + (balik ? -p[0] * 0.8 : p[0]), p[1], balik ? (p[2] > 0 ? -1.35 : 1.9) : p[2]); l.target.position.set(px + tg[0], tg[1], tg[2]); l.target.updateMatrixWorld(); l.color.setRGB(...w); l.intensity = I * (k == null ? 1 : k); });
    B.bohlam(C[3] * (k == null ? 1 : k)); LAMPU_G.forEach(([l, I]) => (l.intensity = mode === "papan" ? I : 0));
  }

  // ---------------- properti ----------------
  const add = (o) => (scene.add(o), o);
  const MEJA = add(new T3.Group()), YM = 0.7;
  { const m = new T3.MeshStandardMaterial({ color: new T3.Color("#8a5a32").convertSRGBToLinear(), roughness: 0.65 }), b = (w, h, d, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; MEJA.add(o); };
    b(0.9, 0.05, 0.5, 0, 0.675, 0); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) b(0.05, 0.65, 0.05, x, 0.325, z); }
  const PANCI = add(Properti.panciGosong()), KAS = add(Properti.kalengKas()), CCTV = add(Properti.cctv({ bohong: true })); CCTV.scale.setScalar(1.7);
  const UANG = [0, 1, 2].map(() => add(Properti.uang())), KRINGAT = Properti.keringat(scene, { realis: true });
  const PROP = [MEJA, PANCI, KAS, CCTV, ...UANG];

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), darto = tk("pak_darto"), ijah = tk("mak_ijah"), mbah = tk("mbah_sumi"), ujang = tk("ujang"), wiryo = tk("pak_wiryo"), santai = tk("warga_pemuda"), gugup = tk("warga_topi");
  const FIG = ["warga_peci", "warga_ibu_biru", "warga_caping", "warga_ibu_coklat"].map(tk);
  const TOKOH = [joni, darto, ijah, mbah, ujang, wiryo, santai, gugup, ...FIG], LIMA = [ijah, darto, ujang, mbah, wiryo], XL = [-1.5, -0.76, 0, 0.76, 1.5], ZL = -0.7;
  const JL = new Map(LIMA.map((k) => [k, TanganX.jelaga(k)]));
  const cap1 = TanganX.capBadan(ujang, { y: 0.2, sudut: -0.3, putar: -1.2, ukuran: 0.14 }), cap2 = TanganX.capBadan(ujang, { y: 0.12, sudut: 0.38, putar: -1.0, ukuran: 0.14 });
  const tampil = (...ks) => ks.forEach((k) => (k.root.visible = true));
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, arahL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kepala = (k) => k.posisi("kepala"), wajah = (k) => k.posisi("kepala").add(v3(0, 0.22, 0)), CAM = () => camera.position.clone();
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w), SISI = [["L", 1], ["R", -1]];
  const EK = { TAKUT: { alis: -0.42, alisT: 0.006, miring: 0, kelopak: 0.1, pupil: 0.75, lebar: 0.5, senyum: -0.6, buka: 0.12, gigi: 1, pipi: 0 }, PASRAH: { alis: -0.4, alisT: 0, miring: 0, kelopak: 0.62, pupil: 1, lebar: 0.4, senyum: -0.7, buka: 0, gigi: 0, pipi: 0 }, TAWA: { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 }, SERIUS: { alis: 0.22, alisT: -0.004, miring: 0, kelopak: 0.22, pupil: 0.95, lebar: 0.45, senyum: 0.05, buka: 0, gigi: 0, pipi: 0 }, LEGA: { alis: -0.2, alisT: 0.004, miring: 0, kelopak: 0.35, pupil: 1.05, lebar: 0.6, senyum: 0.7, buka: 0, gigi: 0, pipi: 0.5 } };
  function angkat(k, w, o) {   // dua telapak menghadap depan
    o = o || {}; const bY = k.U.pinggul + 0.03 + k.U.bahuY, bX = o.rapat == null ? k.U.bahuX + 0.055 : o.rapat;
    for (const [s, sx] of SISI) { tel(k, s, [sx * bX, bY - 0.06 + (o.y || 0), o.z || 0.27], [0, o.atas || 0, 1], [sx * 0.15, 1, 0], [sx * (k.U.bahuX + 0.4), bY - 0.6, -0.15], w); k.tangan(s, "santai", "buka", w); }
  }
  function tatap(k, w, o) {   // dua telapak menengadah di depan perut (menatap/gemetar)
    o = o || {}; const g = o.g || (() => 0), y = k.U.pinggul + (o.y == null ? 0.2 : o.y);
    for (const [s, sx] of SISI) { tel(k, s, [sx * 0.135 + g(43, 0.005), y + g(37 + sx * 3, 0.007), 0.27], [0, 0.75, 0.6], [-sx * 0.12, 0.3, 1], [sx * 0.6, 0.5, -0.2], w); k.tangan(s, "santai", "buka", w * 0.7); }
  }
  const mejaDi = (k) => { MEJA.visible = PANCI.visible = true; MEJA.position.copy(lok(k, 0, 0, 0.47)); PANCI.position.copy(lok(k, 0, YM, 0.44)); PANCI.rotation.set(0, 0, 0); };
  function raihPanci(k, w, jarak, gem) { const y = YM + PANCI.userData.atas + 0.022 + jarak; tel(k, "R", [-0.03 + (gem || 0), y, 0.35], [0, -1, 0], [0.05, 0, 1], [-0.7, 0.55, -0.2], w); k.tangan("R", "santai", "buka", w); }
  const JET = { asal: [RX, -0.5], arah: 0 };
  function sentuh(k, s, t, gem) {   // s: ragu 0–0.55, menyentuh 0.75, ditahan
    Gerak.diam(k, t, JET); mejaDi(k); const kn = ss((s - 0.45) / 0.35); k.J.perut.rotation.x += 0.06 + 0.13 * kn; k.J.kepala.rotation.x += 0.05; k.root.updateMatrixWorld(true);
    raihPanci(k, 1, 0.12 * (1 - kn), (gem || 0.003) * Math.sin(t * 32) * (gem ? 1 : 1 - kn)); k.lihat(PANCI.position.clone().add(v3(0, 0.15, 0)));
  }
  const bersedekap = TanganX.bersedekap;
  const tawa = (k, s, kuat) => { k.J.dada.rotation.x -= (0.1 + 0.04 * Math.abs(Math.sin(s * 13))) * kuat; k.J.kepala.rotation.x -= (0.2 + 0.06 * Math.abs(Math.sin(s * 13))) * kuat; k.root.position.y += Math.abs(Math.sin(s * 13)) * 0.015 * kuat; k.root.updateMatrixWorld(true); };
  const baris = (t, f) => LIMA.forEach((k, j) => { tampil(k); Gerak.diam(k, t + j * 0.7, { asal: [XL[j], ZL], arah: f && f.arah != null ? f.arah : -XL[j] * 0.1 }); });
  const nolehKe = (k, p, maks) => { const h = kepala(k), d = p.clone().sub(h), a = Math.atan2(d.x, d.z) - k.root.rotation.y; k.J.kepala.rotation.y += cl(a, -(maks || 0.6), maks || 0.6); };
  const figuran = (t, pos, e, lihat) => FIG.forEach((k, j) => { const p = pos[j]; if (!p) return; tampil(k); Gerak.diam(k, t + j * 1.3, { asal: [p[0], p[1]], arah: p[2] }); k.setEkspresiLangsung(e); k.lihat(lihat || null); });
  const hitam = (v) => LIMA.forEach((k) => JL.get(k).set(k === wiryo ? 0 : v));

  // ---------------- dialog ----------------
  const KODE = new Map([[joni, 1], [darto, 2], [ujang, 3], [wiryo, 4]]);
  let ls = null;
  function bicara(k, t) { if (!ls) return; const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) { k.J.kepala.rotation.x += v.energi * 0.05; } }

  // ---------------- kamera ----------------
  const cam = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...p1), ss(u)), l: v3(...l0).lerp(v3(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg });
  const keKepala = (k, o0, o1, mm, oL, oL1) => (s, u) => { const h = kepala(k); return { p: h.clone().add(v3(...o0).lerp(v3(...o1), ss(u))), l: h.clone().add(v3(...(oL || [0, 0.1, 0])).lerp(v3(...(oL1 || oL || [0, 0.1, 0])), ss(u))), mm, gg: 0.2 }; };
  const tgn = (k) => k.posisi("tanganL").add(k.posisi("tanganR")).multiplyScalar(0.5).add(v3(0, 0.04, 0));
  const keR = (f) => (s, u) => { const c = f(s, u); c.p.x += RX; c.l.x += RX; return c; };

  // ---------------- daftar shot ----------------
  const SHOT = [
    // ===== HOOK =====
    { t: 0, set: "S", w: "malam", m: "hook", l: "siluetHook", n: "1 HOOK lima siluet angkat tangan", punch: 0.45, teks: [[0.1, 1.42, "SIAPA<br>MALINGNYA?"]],
      a(s, t) { baris(t, { arah: 0 }); LIMA.forEach((k, j) => { angkat(k, ss((s - 0.05 - j * 0.08) / 0.3), { y: 0.06 }); k.setEkspresiLangsung("datar"); }); },
      c: cam([-0.4, 1.15, 2.6], [0.05, 1.1, 1.35], [0, 1.0, -0.7], [0, 1.08, -0.7], 22, 23) },
    { t: 1.44, set: "S", w: "malam", m: "hook", l: "hook", n: "1b telapak hitam muncul dari gelap", atas: 1, punch: 0.3,
      a(s, t) { baris(t, { arah: 0 }); hitam(1); LIMA.forEach((k) => { angkat(k, 0.35 + 0.65 * ss(s / 0.3), { rapat: 0.1, y: -0.2, z: 0.3 }); k.setEkspresiLangsung("datar"); }); },
      c: (s, u) => { const p = v3(XL[2], 0.89, ZL + 0.3); return { p: p.clone().add(v3(0.1, -0.02, 0.85 - 0.28 * ss(u))), l: p.clone().add(v3(0, 0.02, 0)), mm: 32, gg: 0.35 }; } },
    { t: 2.9, set: "S", w: "malam", m: "hook", l: "hook", n: "2 dolly telapak hitam", atas: 1,
      a(s, t) { baris(t, { arah: 0 }); hitam(1); LIMA.forEach((k) => { angkat(k, 1, { rapat: 0.1, y: -0.2, z: 0.3 }); k.setEkspresiLangsung("datar"); }); },
      c: (s, u) => { const x = cl(s / 1.15, 0, 1) * 3, i = Math.min(2, Math.floor(x)), f = ss((x - i - 0.25) / 0.5), p = tgn(LIMA[i]).lerp(tgn(LIMA[i + 1]), f); return { p: p.clone().add(v3(0, -0.02, 0.62)), l: p.clone().add(v3(0, 0.02, 0)), mm: 32, gg: 0.1 }; } },
    { t: 4.12, set: "S", w: "malam", m: "hook", l: "hook", n: "3 telapak bersih, wajah di luar frame", atas: 1, teks: [[0.3, 1.25, "BERSIH!"]],
      a(s, t) { baris(t, { arah: 0 }); hitam(1); LIMA.forEach((k) => { angkat(k, 1, { rapat: 0.1, y: -0.2 + 0.004 * Math.sin(s * 34), z: 0.3 }); k.setEkspresiLangsung("datar"); }); },
      c: (s, u) => { const p = tgn(wiryo), k = ss((s - 0.28) / 0.2); return { p: p.clone().add(v3(0, -0.02, 0.7 - 0.22 * k - 0.04 * u)), l: p.clone().add(v3(0, 0.02, 0)), mm: 32, gg: 0.15 + 0.6 * k * (1 - ss((s - 0.5) / 0.3)) }; } },
    { t: 5.4, set: "S", w: "malam", m: "hook", l: "hook2", n: "3b empat orang menoleh ke pelaku (di luar frame)", gelap: (s) => ss((s - 1.85) / 0.2),
      a(s, t) { baris(t, { arah: 0 }); hitam(1); wiryo.root.visible = false; LIMA.forEach((k, j) => { if (k === wiryo) return; angkat(k, 1, { y: -0.12 }); k.setEkspresiLangsung(s < 0.35 ? "datar" : "kaget"); const w = ss((s - 0.15 - j * 0.06) / 0.22); k.J.kepala.rotation.y += 0.75 * w; k.lihat(w > 0.3 ? v3(3, 1.4, 0.2) : null); }); },
      c: cam([-0.75, 1.3, 1.5], [0.35, 1.3, 1.5], [-0.6, 1.18, -0.7], [0.45, 1.18, -0.7], 25) },
    // ===== MASALAH =====
    { t: 7.5, set: "R", w: "senja", m: "hangat", l: "sore", n: "4 kaleng kas kosong", label: [[1.3, 3.7, "KAS RT", "Rp2.000.000 → Rp0", "#d8281e"]],
      a(s) { MEJA.visible = KAS.visible = true; MEJA.position.set(RX, 0, 0); KAS.position.set(RX, YM, 0); KAS.rotation.set(0, -0.25, 0); KAS.userData.buka(ss((s - 0.5) / 0.6)); },
      c: keR(cam([0.1, 1.25, 1.35], [0.04, 1.42, 0.72], [0, 0.82, 0], [0, 0.78, 0], 30, 32)) },
    { t: 11.3, set: "S", w: "senja", m: "cerah", l: "sore", n: "5 lima tersangka", nama: [[ijah, "MAK IJAH"], [darto, "PAK DARTO"], [ujang, "UJANG"], [mbah, "MBAH SUMI"], [wiryo, "PAK WIRYO"]],
      a(s, t) { baris(t); const E = ["kaget", "curiga", EK.TAKUT, "sedih", "kalem"]; LIMA.forEach((k, j) => { k.setEkspresiLangsung(E[j]); k.lihat(CAM()); }); tatap(ujang, 1, { g: (f, a) => a * Math.sin(t * f) }); },
      c: cam([-1.45, 1.35, 1.3], [1.35, 1.35, 1.3], [-1.3, 1.2, -0.7], [1.3, 1.2, -0.7], 26) },
    { t: 13.9, set: "S", w: "senja", m: "jemawa", l: "sore", n: "6 Darto menuduh", teks: [[0.05, 1.05, "PASTI<br>UJANG!"]],
      a(s, t) { tampil(darto, ujang); Gerak.diam(darto, t, { asal: [-0.5, -0.6], arah: 0.55 }); Gerak.diam(ujang, t, { asal: [0.55, -0.75], arah: -0.3 }); const w = ss((s + 0.1) / 0.2);
        darto.J.perut.rotation.x += 0.1 * w; darto.root.updateMatrixWorld(true); tel(darto, "R", [-0.02, 1.0 + 0.02 * Math.sin(s * 14) * env(s, 0.2, 0.3, 1.2, 1.6), 0.42], [0.6, -0.7, 0], [0.12, 0, 1], [-0.8, 0.7, 0], w); darto.tangan("R", "santai", "tunjuk", w); tel(darto, "L", [0.235, 0.72, 0.06], [-1, 0, 0], [-0.1, -0.6, 0.8], [0.9, 0.85, -0.5], 1);
        darto.setEkspresiLangsung("marah"); darto.lihat(wajah(ujang)); ujang.setEkspresiLangsung(EK.TAKUT); ujang.lihat(wajah(darto)); nolehKe(ujang, wajah(darto)); tatap(ujang, 1, { g: (f, a) => a * Math.sin(t * f) }); bicara(darto, t); },
      c: cam([0.15, 0.95, 1.3], [0.05, 1.0, 0.95], [-0.12, 1.2, -0.65], [-0.2, 1.24, -0.65], 26, 27) },
    { t: 16.45, set: "S", w: "senja", m: "apes", l: "sore", n: "7 Ujang menciut (high-angle)",
      a(s, t) { tampil(ujang); Gerak.diam(ujang, t, { asal: [0, ZL], arah: 0 }); ujang.J.perut.rotation.x += 0.12; ujang.J.dada.rotation.x += 0.08; ujang.root.updateMatrixWorld(true); tatap(ujang, 1, { g: (f, a) => a * Math.sin(t * f) }); ujang.setEkspresiLangsung(EK.TAKUT); ujang.lihat(CAM()); },
      c: cam([0.4, 1.95, 1.0], [0.3, 1.9, 0.75], [0, 1.05, -0.6], [0, 1.08, -0.6], 30) },
    { t: 18.0, set: "S", w: "senja", m: "apes", l: "sore", n: "7b ECU tangan gemetar (TANAM)", teks: [[0.8, 1.9, "JELAS<br>UJANG?"]],
      a(s, t) { tampil(ujang); Gerak.diam(ujang, t, { asal: [0, ZL], arah: 0 }); tatap(ujang, 1, { g: (f, a) => 1.4 * a * Math.sin(t * f) }); ujang.setEkspresiLangsung(EK.TAKUT); },
      c: (s, u) => { const p = v3(0, 0.95, ZL + 0.3); return { p: p.clone().add(v3(0.02, 0.3, 0.66 - 0.1 * u)), l: p, mm: 32, gg: 0.3 }; } },
    { t: 20.25, set: "S", w: "senja", m: "apes", l: "sore", n: "8 Ujang memelas",
      a(s, t) { tampil(ujang); Gerak.diam(ujang, t, { asal: [0, ZL], arah: 0.1 }); angkat(ujang, ss(s / 0.35), { y: -0.16, rapat: 0.2 }); for (const [q] of SISI) ujang.tangan(q, "buka"); ujang.setEkspresiLangsung(EK.TAKUT); ujang.lihat(CAM()); ujang.J.kepala.rotation.y += Math.sin(s * 7) * 0.12 * env(s, 0.1, 0.3, 1.4, 1.8); bicara(ujang, t); },
      c: keKepala(ujang, [0.12, 0.08, 1.15], [0.1, 0.08, 0.95], 30, [0, 0.08, 0]) },
    { t: 22.6, set: "S", w: "senja", m: "hangat", l: "sore", n: "9 Wiryo menengahi (TANAM telapak rapi)", label: [[0.5, 3.2, "PAK WIRYO", "bendahara RT", "#2a6ab8"]],
      a(s, t) { tampil(wiryo, ujang); Gerak.diam(wiryo, t, { asal: [-0.25, -0.35], arah: 0.05 }); Gerak.diam(ujang, t, { asal: [0.5, -0.95], arah: -0.2 }); const w = ss((s - 0.3) / 0.6); angkat(wiryo, w, { y: -0.1 + 0.015 * Math.sin(s * 4), rapat: 0.21, z: 0.3 }); wiryo.J.kepala.rotation.z += 0.07 * w;
        wiryo.setEkspresiLangsung("kalem"); wiryo.lihat(CAM()); ujang.setEkspresiLangsung("sedih"); ujang.lihat(wajah(wiryo)); },
      c: cam([0.25, 1.3, 1.5], [0.15, 1.3, 1.25], [-0.02, 1.2, -0.4], [-0.05, 1.22, -0.4], 26) },
    { t: 25.7, set: "S", w: "senja", m: "hangat", l: "sore", n: "9b CU Wiryo bicara",
      a(s, t) { tampil(wiryo); Gerak.diam(wiryo, t, { asal: [-0.25, -0.35], arah: 0.05 }); angkat(wiryo, 1, { y: -0.12 + 0.02 * Math.sin(s * 4.5), rapat: 0.2, z: 0.3 }); wiryo.setEkspresiLangsung(EK.LEGA); wiryo.lihat(CAM()); wiryo.J.kepala.rotation.z += 0.06; bicara(wiryo, t); },
      c: keKepala(wiryo, [0.12, 0.12, 1.2], [0.1, 0.12, 1.0], 30, [0, 0.06, 0]) },
    // ===== IDE + SIASAT =====
    { t: 28.4, set: "R", w: "senja", m: "sunyi", l: "sore", n: "10 CU Joni melirik",
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [RX, 0.4], arah: 0.1 }); joni.setEkspresiLangsung("curiga"); const w = ss((s - 0.7) / 0.35); joni.J.kepala.rotation.y -= 0.35 * w; joni.lihat(w > 0.1 ? RB.titik.panciDinding : CAM()); },
      c: keKepala(joni, [0.15, 0.12, 1.1], [0.12, 0.14, 0.85], 30, [0, 0.14, 0]) },
    { t: 30.4, set: "R", w: "senja", m: "sunyi", l: "sore", n: "11 OTS Joni → panci gosong (TANAM)", teks: [[2.0, 3.2, "GOSONG!"]],
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [RX - 0.72, -0.2], arah: P + 0.15 }); PANCI.visible = true; PANCI.position.copy(RB.titik.panciDinding); PANCI.rotation.set(P / 2, 0, 0.2); },
      c: (s, u) => s < 1.25 ? { p: v3(RX - 0.75, 1.8, 1.15 - s * 0.15), l: v3(RX - 1.3, 1.45, -1.9), mm: 24, gg: 0.2 } : { p: v3(RX - 1.42, 1.5, -0.55 - 0.35 * ss((s - 1.25) / 1.8)), l: RB.titik.panciDinding.clone(), mm: 30, gg: 0.15 },
      potongTokoh: 1.25 },
    { t: 33.75, set: "R", w: "malam", m: "malam", l: "gelap", n: "12 Joni taruh panci terbalik",
      a(s, t) { tampil(joni); Gerak.diam(joni, t, JET); MEJA.visible = PANCI.visible = true; MEJA.position.set(RX, 0, -0.03); const turun = ss((s - 0.4) / 1.0), lepas = ss((s - 1.9) / 0.45); joni.J.perut.rotation.x += 0.16 * turun * (1 - lepas * 0.7); joni.root.updateMatrixWorld(true);
        PANCI.position.set(RX, lerp(0.98, YM, turun), lerp(-0.14, -0.06, turun)); PANCI.rotation.set(0, 0, 0);
        for (const [q, sx] of SISI) { const h = PANCI.userData.kuping[q === "L" ? 1 : 0].clone().add(PANCI.position); TanganX.telapak(joni, q, h.add(v3(sx * 0.03, 0, -0.075)), v3(-sx, 0, 0.1), v3(-sx * 0.25, -0.05, 1), lok(joni, sx * 0.8, 0.6, -0.3), 1 - lepas); joni.tangan(q, "santai", "genggam", (1 - lepas) * 0.7); }
        joni.lihat(s < 2 ? PANCI.position : CAM()); joni.setEkspresiLangsung(s < 2.1 ? "kalem" : "licik"); },
      c: keR(cam([0.6, 1.3, 1.6], [0.35, 1.25, 1.15], [0, 1.05, -0.35], [0, 1.1, -0.4], 28, 29)) },
    { t: 37.1, set: "S", w: "malam", m: "hangat", l: "nyala", balik: true, n: "13 OTS warga → Joni: panci sakti", teks: [[0.9, 1.75, "PANCI<br>SAKTI"]],
      a(s, t) { tampil(joni, darto, ijah); Gerak.diam(joni, t, { asal: [0, 0.85], arah: P }); Gerak.diam(darto, t + 1, { asal: [0.52, -0.1], arah: -0.3 }); Gerak.diam(ijah, t, { asal: [-0.56, -0.1], arah: 0.3 });
        figuran(t, [[-1.0, 2.9, P + 0.25], [-0.45, 3.3, P], [0.6, 3.1, P], [1.2, 2.8, P - 0.3]], "kaget", wajah(joni)); const w = ss((s - 0.1) / 0.4);
        tel(joni, "R", [-0.3, 1.12 + 0.02 * Math.sin(s * 6), 0.3], [1, 0, 0.2], [0.1, 1, 0.15], [-0.8, 0.6, -0.2], w); joni.tangan("R", "santai", "tunjuk", w); joni.setEkspresiLangsung(EK.SERIUS); joni.lihat(CAM()); bicara(joni, t); },
      c: cam([0.02, 1.55, -1.25], [0.02, 1.48, -0.75], [0, 1.2, 0.85], [0, 1.24, 0.85], 27, 28) },
    { t: 41.55, set: "S", w: "malam", m: "hangat", l: "nyala", n: "14 Darto terbahak",
      a(s, t) { tampil(darto); Gerak.diam(darto, t, { asal: [0.1, -0.4], arah: 0 }); tawa(darto, s, env(s, 0, 0.15, 1.5, 1.9)); tel(darto, "R", [-0.12, 0.8, 0.26], [0, 0, -1], [0.8, 0.2, 0.1], [-0.8, 0.5, 0.1], 1); tel(darto, "L", [0.12, 0.76, 0.26], [0, 0, -1], [-0.8, 0.2, 0.1], [0.8, 0.5, 0.1], 1);
        darto.setEkspresiLangsung(s < 1.75 ? EK.TAWA : "licik"); darto.lihat(CAM()); bicara(darto, t); },
      c: (s, u) => { const h = kepala(darto), d = s < 1.85 ? 1.45 - 0.1 * s : 0.95 - 0.04 * (s - 1.85); return { p: h.clone().add(v3(0.15, -0.02, d)), l: v3(h.x, 1.36, h.z), mm: 28, gg: 0.25 }; } },
    { t: 45.4, set: "S", w: "malam", m: "hangat", l: "nyala", balik: true, n: "15 Joni yakin (halaman + bulan)",
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [0, 0.85], arah: P + 0.1 }); figuran(t, [[-1.0, 2.9, P + 0.25], null, null, [1.2, 2.8, P - 0.3]], "curiga", wajah(joni)); joni.setEkspresiLangsung("licik"); joni.lihat(CAM()); bicara(joni, t); }, c: keKepala(joni, [0.12, 0.02, -1.1], [0.1, 0.02, -0.95], 29, [0, 0.16, 0]) },
    // ===== UJI PANCI =====
    { t: 46.75, set: "S", w: "malam", m: "tegang", l: (s) => (s < 0.45 ? "nyala" : "gelap"), n: "16 lampu dimatikan, masuk satu per satu", label: [[0.55, 2.1, "LAMPU MATI", "semua menunggu di gelap", "#22304a"]],
      a(s, t) { tampil(ijah, darto, ujang); Gerak.jalan(ijah, s + 0.2, { gaya: "santai", asal: [0.35, -0.55], arah: 2.1 }); [[darto, -0.35], [ujang, -1.0]].forEach(([k, x]) => { Gerak.diam(k, t, { asal: [x, -0.55], arah: 1.0 }); k.setEkspresiLangsung(k === ujang ? EK.TAKUT : "curiga"); k.lihat(wajah(ijah)); }); ijah.setEkspresiLangsung(EK.TAKUT); },
      c: cam([0.1, 1.4, 2.3], [0.5, 1.35, 1.9], [0.35, 1.1, -0.7], [0.7, 1.1, -0.8], 24, 25) },
    { t: 48.9, set: "R", w: "malam", m: "tegang", l: "tegang", n: "16b Mak Ijah menyentuh",
      a(s, t) { tampil(ijah); sentuh(ijah, s, t); JL.get(ijah).set(s > 0.8 ? 1 : 0, "R"); ijah.setEkspresiLangsung(s < 1.1 ? EK.TAKUT : "kaget"); }, c: keR(cam([0.75, 1.2, 1.1], [0.62, 1.18, 0.9], [0, 1.08, -0.35], [0, 1.1, -0.35], 28)) },
    { t: 50.65, set: "R", w: "malam", m: "tegang", l: "tegang", n: "17 Darto menyentuh",
      a(s, t) { tampil(darto); sentuh(darto, s, t); JL.get(darto).set(s > 0.8 ? 1 : 0, "R"); darto.setEkspresiLangsung(s < 1.0 ? "curiga" : "licik"); }, c: keR(cam([0.75, 1.2, 1.1], [0.62, 1.18, 0.9], [0, 1.08, -0.35], [0, 1.1, -0.35], 28)) },
    { t: 52.65, set: "R", w: "malam", m: "tegang", l: "tegang", n: "18 Ujang menyentuh, gemetar",
      a(s, t) { tampil(ujang); sentuh(ujang, s - 0.5, t, 0.004); JL.get(ujang).set(s > 1.3 ? 1 : 0, "R"); ujang.setEkspresiLangsung(s < 1.6 ? EK.TAKUT : "kaget"); ujang.st.kedipManual = env(s, 0.6, 0.75, 1.5, 1.6); }, c: keR(cam([0.6, 1.2, 0.9], [0.45, 1.18, 0.62], [0, 1.1, -0.35], [0, 1.14, -0.4], 29, 30)) },
    { t: 54.62, set: "R", w: "malam", m: "tegang", l: "tegang", n: "18b Mbah Sumi menyentuh",
      a(s, t) { tampil(mbah); sentuh(mbah, s + 0.25, t); JL.get(mbah).set(s > 0.55 ? 1 : 0, "R"); mbah.setEkspresiLangsung(s < 0.7 ? EK.TAKUT : "kaget"); }, c: keR(cam([0.75, 1.2, 1.1], [0.62, 1.18, 0.92], [0, 1.05, -0.35], [0, 1.07, -0.35], 28)) },
    { t: 55.75, set: "S", w: "malam", m: "tegang", l: "siluet", n: "19 siluet orang kelima", teks: [[0.05, 1.0, "ORANG<br>KELIMA"]],
      a(s, t) { tampil(wiryo); Gerak.jalan(wiryo, s, { gaya: "santai", asal: [1.6, -1.75], arah: -0.15 }); wiryo.setEkspresiLangsung("datar"); }, c: cam([1.0, 1.1, 2.3], [1.1, 1.1, 2.1], [1.5, 1.15, -1.4], [1.45, 1.15, -0.9], 27) },
    { t: 58.35, set: "S", w: "malam", m: "malam", l: "gelap", n: "20 Darto mengejek",
      a(s, t) { tampil(darto); Gerak.diam(darto, t, { asal: [-0.3, -0.4], arah: 0.15 }); bersedekap(darto, 1); darto.J.kepala.rotation.z += 0.1; darto.setEkspresiLangsung("licik"); darto.lihat(CAM()); bicara(darto, t); }, c: keKepala(darto, [0.2, 0.05, 1.2], [0.15, 0.05, 0.95], 29, [0, 0.14, 0]) },
    { t: 60.5, set: "S", w: "malam", m: "malam", l: "gelap", balik: true, n: "21 Joni: memang nggak bisa bunyi",
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [0, 0.85], arah: P }); joni.J.kepala.rotation.y += Math.sin(s * 6) * 0.08 * env(s, 0.1, 0.3, 0.9, 1.2); joni.setEkspresiLangsung("kalem"); joni.lihat(CAM()); bicara(joni, t); }, c: keKepala(joni, [0.1, 0.0, -1.2], [0.08, -0.02, -1.02], 29, [0, 0.15, 0]) },
    { t: 62.15, set: "S", w: "malam", m: "tegang", l: "gelap", balik: true, n: "22 CU Joni DITAHAN", gelap: (s) => ss((s - 2.15) / 0.06),
      a(s, t) { tampil(joni); Gerak.diam(joni, t, { asal: [0, 0.85], arah: P }); joni.setEkspresiLangsung(s < 1.2 ? "datar" : "licik"); joni.lihat(CAM()); bicara(joni, t); }, c: keKepala(joni, [0.0, -0.05, -0.85], [0.0, -0.06, -0.68], 30, [0, 0.18, 0]) },
    // ===== TWIST =====
    { t: 64.42, set: "S", w: "malam", m: "wow", l: "nyala", n: "23 LAMPU MENYALA (WOW)", putih: (s) => 0.8 * (1 - ss(s / 0.18)), nyalaK: (s) => (s < 0.06 ? 0.2 : s < 0.1 ? 1.2 : s < 0.14 ? 0.5 : 1),
      a(s, t) { baris(t, { arah: -0.45 }); hitam(1); figuran(t, [[2.15, -1.15, -0.9], [2.7, -0.6, -1.1], [2.3, 0.15, -1.2], [3.0, 0.6, -1.3]], "kaget", wajah(ujang)); LIMA.forEach((k, j) => { angkat(k, ss((s + 0.35 - j * 0.05) / 0.4)); k.setEkspresiLangsung("kaget"); k.lihat(CAM()); }); },
      c: cam([-2.5, 1.35, 2.2], [-2.35, 1.3, 1.95], [-0.45, 1.05, -0.7], [-0.4, 1.05, -0.7], 25) },
    ...[[65.55, ijah, 0.35], [66.62, darto, 1.05], [68.5, ujang, 0.85], [70.2, mbah, 1.1]].map(([t0, k, th], j) => ({ t: t0, set: "S", w: "malam", m: "wow", l: "nyala", n: "24 " + k.root.name + " hitam", teks: [[th, th + 0.75, "HITAM"]],
      a(s, t) { baris(t); hitam(1); LIMA.forEach((x) => { angkat(x, 1); x.setEkspresiLangsung("kaget"); }); k.setEkspresiLangsung(s < 0.5 ? "kaget" : EK.LEGA); k.lihat(s < 0.5 ? tgn(k) : CAM()); if (s < 0.5) k.J.kepala.rotation.x += 0.18; }, c: keKepala(k, [0.1, 0.0, 1.5], [0.08, 0.0, 1.32], 29, [0, 0.1, 0]) })),
    { t: 72.25, set: "S", w: "malam", m: "tegang", l: "nyala", n: "25 telapak bersih → tilt ke Wiryo", punch: 0.25, teks: [[1.75, 2.6, "BERSIH!"]],
      a(s, t) { baris(t); hitam(1); LIMA.forEach((x) => { angkat(x, 1); x.setEkspresiLangsung("kaget"); x.lihat(wajah(wiryo)); if (x !== wiryo) nolehKe(x, wajah(wiryo), 0.8); }); const bk = ss((s - 0.5) / 1.0); Gerak.diam(wiryo, t, { asal: [XL[4], ZL], arah: -0.12 }); angkat(wiryo, 1, { rapat: lerp(0.1, 0.218, bk), z: 0.3, y: 0.004 * Math.sin(s * 34) }); wiryo.setEkspresiLangsung(EK.TAKUT); wiryo.lihat(CAM()); },
      c: (s, u) => { const h = kepala(wiryo), k = ss((s - 0.5) / 1.1); return { p: h.clone().add(v3(-0.05, -0.1 + 0.15 * k, 0.8 + 0.6 * k)), l: v3(h.x, lerp(1.02, h.y + 0.12, k), h.z + 0.2 * (1 - k)), mm: 30, gg: 0.15 }; } },
    // ===== PENJELASAN =====
    { t: 74.9, set: "R", w: "malam", m: "malam", l: "gelap", n: "26 insert jelaga", label: [[0.5, 1.75, "JELAGA", "arang sisa asap", "#2a2622"]],
      a(s, t) { tampil(ujang); sentuh(ujang, 2, t); const k = ss((s - 0.7) / 0.5); if (k > 0) { const y0 = YM + PANCI.userData.atas + 0.022; tel(ujang, "R", [-0.03 - 0.06 * k, y0 + 0.12 * k, 0.35 - 0.04 * k], [0, -1 + k, k * 1], [0.05, k, 1 - k], [-0.7, 0.5, -0.2], 1); ujang.tangan("R", "buka"); } JL.get(ujang).set(1, "R"); ujang.setEkspresiLangsung("kaget"); },
      c: keR(cam([0.22, 1.2, 0.72], [0.14, 1.12, 0.6], [-0.03, 0.92, -0.12], [-0.05, 0.95, -0.14], 30)) },
    { t: 76.6, set: "R", w: "malam", m: "malam", l: "gelap", n: "27 yang jujur menyentuh", label: [[0.2, 3.1, "JUJUR", "nggak punya alasan takut", "#1f9a4a"]],
      a(s, t) { tampil(ujang); sentuh(ujang, s - 1.3, t); JL.get(ujang).set(s > 2.2 ? 1 : 0, "R"); ujang.setEkspresiLangsung(s < 1.5 ? "kalem" : EK.LEGA); }, c: keR(cam([0.7, 1.15, 1.15], [0.6, 1.15, 0.95], [0, 1.08, -0.35], [0, 1.1, -0.35], 28)) },
    { t: 79.85, set: "R", w: "malam", m: "malam", l: "gelap", n: "28 yang bersalah pura-pura", label: [[0.2, 4.4, "BERSALAH", "cuma pura-pura menyentuh", "#d8281e"]],
      a(s, t) { tampil(wiryo); Gerak.diam(wiryo, t, JET); mejaDi(wiryo); const dekat = ss((s - 0.5) / 0.9), mundur = ss((s - 1.75) / 0.18), lir = env(s, 2.2, 2.4, 2.8, 2.95) - env(s, 2.95, 3.1, 3.5, 3.7), w = 1 - ss((s - 4.0) / 0.4); wiryo.J.perut.rotation.x += 0.1; wiryo.J.kepala.rotation.y += 0.4 * lir; wiryo.root.updateMatrixWorld(true);
        raihPanci(wiryo, w, lerp(lerp(0.2, 0.05, dekat), 0.11, mundur), 0.003 * Math.sin(t * 36) * mundur); wiryo.lihat(s < 2.1 || s > 3.8 ? PANCI.position.clone().add(v3(0, 0.15, 0)) : lok(wiryo, 2 * lir, 1.45, 1.5)); wiryo.setEkspresiLangsung(s < 1.75 ? "curiga" : s < 3.8 ? EK.TAKUT : "licik"); },
      c: keR(cam([0.75, 1.05, 1.2], [0.6, 1.02, 0.92], [0, 1.08, -0.3], [0, 1.08, -0.3], 28)) },
    { t: 84.5, set: "G", w: "pagi", m: "papan", l: "papan", n: "29 CCTV bohongan", label: [[1.2, 3.4, "CCTV", "padahal kabelnya putus", "#2a6ab8"]],
      a(s) { CCTV.visible = true; CCTV.position.copy(PH.titik.tengah).add(v3(0, 0.55, 0)); CCTV.rotation.set(0, Math.sin(s * 1.6) * 0.5, 0); }, c: (s, u) => ({ p: v3(GX + 0.25, 1.2, 2.1 - 0.5 * u), l: PH.titik.tengah.clone().add(v3(0, 0.5, 0)), mm: 30, gg: 0.2 }) },
    { t: 88.0, set: "G", w: "pagi", m: "papan", l: "papan", n: "30 yang nggak salah santai", label: [[0.1, 1.75, "NGGAK SALAH", "santai", "#1f9a4a"]],
      a(s, t) { tampil(santai); Gerak.diam(santai, t, { asal: [GX - 0.1, 0.95], arah: 0.1 }); bersedekap(santai, 1); santai.setEkspresiLangsung("senang"); santai.lihat(CAM()); CCTV.visible = true; CCTV.position.set(GX + 0.55, 1.75, 0.2); CCTV.rotation.set(0.2, -0.5, 0); }, c: keKepala(santai, [0.2, 0.08, 1.4], [0.18, 0.08, 1.2], 28, [0.06, 0.08, 0]) },
    { t: 89.85, set: "G", w: "pagi", m: "papan", l: "papan", n: "30b yang salah cari alasan", label: [[0.2, 2.2, "YANG SALAH", "langsung cari alasan", "#d8281e"]],
      a(s, t) { tampil(gugup); GerakX.gestur(gugup, t, "bahu", 0.6 + 0.4 * Math.sin(s * 9), { asal: [GX + 0.1, 0.95], arah: -0.1, u: s }); gugup.setEkspresiLangsung(EK.TAKUT); gugup.st.mulutTambah = 0.35 * Math.abs(Math.sin(s * 13)); gugup.J.kepala.rotation.y += Math.sin(s * 8) * 0.25; gugup.lihat(v3(GX + Math.sin(s * 6) * 2, 1.5, 4)); CCTV.visible = true; CCTV.position.set(GX - 0.45, 1.75, 0.2); CCTV.rotation.set(0.2, 0.5, 0); }, keringat: () => gugup, c: keKepala(gugup, [-0.15, 0.08, 1.35], [-0.12, 0.08, 1.15], 28, [-0.05, 0.08, 0]) },
    // ===== MAAF =====
    { t: 92.1, set: "S", w: "malam", m: "hangat", l: "nyala", n: "31 Darto minta maaf",
      a(s, t) { tampil(darto, ujang); hitam(1); Gerak.diam(ujang, t, { asal: [0.36, -0.7], arah: -0.3 }); Gerak.diam(darto, t, { asal: [-0.42, -0.6], arah: 0.45 }); darto.J.kepala.rotation.x += 0.1; darto.J.perut.rotation.x += 0.08; darto.root.updateMatrixWorld(true); tel(darto, "R", [-0.09, 0.93, 0.235], [0.1, 0, -1], [1, 0.5, 0.1], [-0.7, 0.5, 0.1], 1); darto.setEkspresiLangsung("sedih"); darto.lihat(wajah(ujang)); ujang.setEkspresiLangsung("kaget"); ujang.lihat(wajah(darto)); nolehKe(ujang, wajah(darto), 0.4); bicara(darto, t); },
      c: cam([0.05, 1.35, 1.2], [-0.05, 1.35, 1.0], [-0.1, 1.25, -0.65], [-0.15, 1.28, -0.65], 27) },
    { t: 93.9, set: "S", w: "malam", m: "hangat", l: "nyala", n: "32 dirangkul, ditepuk → cap tangan", a(s, t) { rangkul(s + 0.55, t); }, c: cam([0.0, 1.3, 1.6], [0.1, 1.2, 1.05], [0, 1.15, -0.6], [0.16, 1.1, -0.6], 27) },
    { t: 97.0, set: "S", w: "malam", m: "hangat", l: "nyala", n: "32b Ujang lihat bajunya", teks: [[1.3, 2.3, "MASIH<br>HITAM 😂"]], a(s, t) { rangkul(s + 6.0, t); }, c: cam([0.2, 1.2, 1.2], [0.18, 1.2, 1.0], [0.08, 1.15, -0.6], [0.1, 1.16, -0.6], 27) },
    // ===== PUNCHLINE =====
    { t: 99.4, set: "S", w: "malam", m: "hangat", l: "nyala", n: "33 telapak hitam Ujang, senyum",
      a(s, t) { tampil(ujang); hitam(1); cap1.visible = cap2.visible = true; Gerak.diam(ujang, t, { asal: [0, ZL], arah: 0 }); angkat(ujang, 1, { rapat: 0.12, y: -0.1, z: 0.3 }); ujang.setEkspresiLangsung(EK.LEGA); ujang.lihat(CAM()); },
      c: (s, u) => { const h = kepala(ujang), k = ss((s - 0.9) / 1.4); return { p: h.clone().add(v3(0.05, -0.15 + 0.15 * k, 0.95 + 0.15 * k)), l: v3(h.x, lerp(0.98, h.y + 0.05, k), h.z + 0.1), mm: 30, gg: 0.15 }; } },
    { t: 103.2, set: "S", w: "malam", m: "murung", l: "redup", n: "34 Wiryo mengembalikan uang, menatap telapak bersih, menunduk (DITAHAN)", label: [[0.5, 1.45, "KAS KEMBALI", "Rp0 → Rp2.000.000", "#1f9a4a"]], nyalaK: (s) => 1 - 0.45 * ss((s - 0.8) / 1.6),
      a(s, t) { tampil(wiryo); hitam(1); Gerak.diam(wiryo, t, { asal: [0, ZL], arah: 0 }); const tn = ss((s - 0.4) / 1.1), J = wiryo.J; J.kepala.rotation.x += 0.06 + 0.1 * tn; J.leher.rotation.x += 0.1 * tn; J.dada.rotation.x += 0.1 * tn; J.perut.rotation.x += 0.06 * tn; wiryo.root.updateMatrixWorld(true); tatap(wiryo, 1, { y: 0.29 - 0.04 * tn }); MEJA.visible = KAS.visible = true; MEJA.position.copy(lok(wiryo, 0, 0, 0.6)); KAS.position.copy(lok(wiryo, 0.27, YM, 0.62)); KAS.rotation.set(0, -0.35, 0); KAS.userData.buka(1);
        UANG.forEach((o, j) => { const k = ss((s - 0.15 - j * 0.16) / 0.4), a = tgn(wiryo).add(v3((j - 1) * 0.05, 0.05 + j * 0.012, 0.03)), b = KAS.position.clone().add(v3((j - 1) * 0.03 - 0.01, 0.09 + j * 0.02, -0.04)); o.visible = true; o.position.copy(a.lerp(b, k)).add(v3(0, Math.sin(k * P) * 0.1, 0)); o.rotation.set(0.3 * Math.sin(k * 7) * (1 - k), 0.12 * (j - 1) - 0.35 * k, 0.2 * Math.sin(k * 5) * (1 - k)); o.scale.setScalar(1.35); });
        wiryo.lihat(lok(wiryo, 0, 0.85, 0.4)); wiryo.setEkspresiLangsung(s < 0.6 ? "sedih" : EK.PASRAH); },
      c: cam([0.2, 1.62, 1.05], [0.06, 1.66, 0.68], [0.06, 0.9, -0.4], [0.03, 0.9, -0.45], 28) },
    { t: 105.85, set: "S", w: "malam", m: "hangat", l: "nyala", n: "35 CTA", cta: true,
      a(s, t) { tampil(joni, darto); hitam(1); Gerak.diam(joni, t, { asal: [-0.34, -0.5], arah: 0.1 }); Gerak.diam(darto, t + 1, { asal: [0.4, -0.65], arah: -0.15 }); angkat(darto, ss(s / 0.4)); joni.setEkspresiLangsung("senang"); darto.setEkspresiLangsung("senang"); joni.lihat(CAM()); darto.lihat(CAM()); tel(joni, "R", [-0.26, 1.0, 0.26], [0, 0.6, 0.8], [-0.3, 0.4, 0.9], [-0.7, 0.5, -0.2], ss(s / 0.4)); joni.tangan("R", "buka"); },
      c: cam([0.05, 1.3, 2.0], [0.05, 1.32, 1.8], [0.02, 1.5, -0.55], [0.02, 1.5, -0.55], 27) }
  ];
  function rangkul(v, t) {
    tampil(darto, ujang); hitam(1); const dk = ss((v - 0.3) / 0.7), X = 0.36, Z = -0.65, jx = lerp(-0.95, -0.64, dk);
    Gerak.diam(ujang, t, { asal: [X, Z], arah: -0.12 }); Gerak.diam(darto, t + 1, { asal: [X + jx, Z + 0.02], arah: lerp(0.6, 0.42, dk) });
    const rk = ss((v - 0.9) / 0.5) * (1 - ss((v - 5.2) / 0.5)), tepuk = ss((v - 1.5) / 0.4) * (1 - ss((v - 4.0) / 0.5)), geser = ss((v - 2.4) / 0.4), tp = Math.abs(Math.cos((v - 2.15) * 3.5));
    ujang.J.perut.rotation.z += 0.03 * rk; ujang.J.perut.rotation.x += 0.03 * tp * tepuk; darto.root.updateMatrixWorld(true); ujang.root.updateMatrixWorld(true);
    const pB = ujang.posisi("lenganR").add(v3(-0.07, 0.085, 0.02)), dd = ujang.J.perut.localToWorld(v3(lerp(-0.05, 0.01, geser), lerp(0.2, 0.14, geser), 0.14)), pD = dd.add(v3(-0.085, -0.03, 0.03 + 0.09 * (1 - tp)));
    TanganX.telapak(darto, "L", pB.lerp(pD, tepuk), v3(0.1, tepuk - 1, -tepuk), v3(1, 0.3 * tepuk, 0.1), lok(darto, 0.5, 0.5, 0.2), rk); darto.tangan("L", "santai", "buka", rk);
    tel(darto, "R", [-0.09, 0.93, 0.235], [0.1, 0, -1], [1, 0.5, 0.1], [-0.7, 0.5, 0.1], rk); darto.tangan("R", "santai", "buka", rk);
    cap1.visible = v > 2.15; cap2.visible = v > 3.05;
    if (v > 6) { ujang.J.kepala.rotation.x += 0.22 * env(v, 6.0, 6.3, 7.5, 7.8); angkat(ujang, ss((v - 5.9) / 0.4), { y: -0.2 }); }
    ujang.lihat(v < 1.6 ? wajah(darto) : v > 6 && v < 7.6 ? lok(ujang, 0, 0.9, 0.3) : CAM()); darto.lihat(v < 5 ? wajah(ujang) : CAM());
    ujang.setEkspresiLangsung(v < 1.2 ? "kaget" : v < 6.0 ? "senang" : v < 7.6 ? "kaget" : "senang"); darto.setEkspresiLangsung(v < 1.2 ? "sedih" : v < 6.8 ? "senang" : "kaget");
  }
  const DUR = 109.2;
  SHOT.forEach((sh, i) => { sh.t0 = sh.t; sh.d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t0; });

  // dialog: 1 Joni · 2 Darto · 3 Ujang · 4 Wiryo (waktu VO)
  const BARIS = [[13.94, 16.3, "Pasti Ujang! Lihat tuh, gemetaran!", 2], [20.46, 22.48, "Bukan saya, Pak... sumpah.", 3], [26.0, 28.14, "Sudah... jangan asal menuduh.", 4], [37.14, 41.22, "Ini panci sakti. Kalau disentuh maling... dia bunyi sendiri.", 1], [41.76, 45.3, "Hahaha! Zaman begini percaya panci?", 2], [45.5, 46.6, "Kita lihat nanti, Pak.", 1], [58.44, 60.4, "Mana saktinya, Jon?", 2], [60.6, 62.0, "Memang nggak bisa bunyi, Pak.", 1], [63.5, 64.35, "Nyalakan lampunya.", 1], [92.2, 93.7, "Maafin saya, ya, Jang...", 2]].map(([t0, t1, teks, siapa]) => ({ t0, t1, teks, siapa }));
  ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_PANCI || null });
  const JUDUL = [], LABEL = [], CHIP = [];
  SHOT.forEach((sh) => { (sh.teks || []).forEach(([a, b, h]) => JUDUL.push([sh.t0 + a, sh.t0 + b, h])); (sh.label || []).forEach(([a, b, j, sub, w]) => LABEL.push([sh.t0 + a, sh.t0 + b, j, sub, w])); });
  const KATA = window.KATA_PANCI || [];
  const KUNING = new Set(["HITAM", "BERSIH", "MALINGNYA", "HILANG", "JUTA", "UJANG", "GEMETAR", "JELAS", "GEMETARAN", "SUMPAH", "PANTAT", "GOSONG", "SAKTI", "MALING", "BUNYI", "DIAM", "JELAGA", "JUJUR", "BERSALAH", "PURA-PURA", "CCTV-NYA", "SANTAI", "ALASAN", "KOTOR", "LAMPUNYA", "KELIMA", "WIRYO"]);
  const GRADE = { hook: { sat: 0.12, kon: 1.12, suhu: -0.08, exp: 1.05, vig: 0.42 }, cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, apes: { sat: 0.92, kon: 1.04, suhu: 0.0, exp: 0.95, vig: 0.3 }, jemawa: { sat: 1.18, kon: 1.1, suhu: 0.06, exp: 1.02, vig: 0.26 }, sunyi: { sat: 0.95, kon: 1.03, suhu: 0, exp: 0.98, vig: 0.3 },
    hangat: { sat: 1.14, kon: 1.04, suhu: 0.08, exp: 1.02, vig: 0.22 }, malam: { sat: 1.12, kon: 1.04, suhu: 0.02, exp: 1.25, vig: 0.3 }, tegang: { sat: 0.95, kon: 1.1, suhu: -0.01, exp: 1.15, vig: 0.4 }, wow: { sat: 1.18, kon: 1.07, suhu: 0.06, exp: 1.05, vig: 0.22 }, murung: { sat: 0.6, kon: 1.05, suhu: -0.1, exp: 1.0, vig: 0.42 }, papan: { sat: 1.1, kon: 1.04, suhu: 0.08, exp: 1.12, vig: 0.22 } };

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
    const ts = c && !J && !sh.cta ? c[0].replace(/["“”:!?]/g, "").replace(/[.,]+$/, "").replace(/\.+$/, "").toUpperCase() : ""; if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; sub.classList.toggle("k", KUNING.has(ts)); }
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.12)) / 0.12)); judul.style.opacity = k; judul.style.transform = `scale(${(0.6 + 0.4 * u + Math.sin(u * P) * 0.25).toFixed(3)})`; } else judul.style.opacity = 0;
    if (sh.cta) { if (!cta.dataset.k) { cta.dataset.k = 1; cta.innerHTML = 'SIAPA TEBAKANMU<br>TADI?<small>TULIS DI KOMEN 👇</small>'; } const k = ss((t - sh.t0) / 0.25); cta.style.opacity = k; cta.style.transform = "scale(" + (0.7 + 0.3 * k + Math.sin(k * P) * 0.12).toFixed(3) + ")"; } else cta.style.opacity = 0;
    gelap.style.opacity = sh.gelap ? sh.gelap(t - sh.t0) : 0; putih.style.opacity = sh.putih ? sh.putih(t - sh.t0) : 0;
    const L = LABEL.find((x) => t >= x[0] && t < x[1]); if (L) { if (lbl.dataset.k !== L[2]) { lbl.dataset.k = L[2]; lbl.innerHTML = `<b style="background:${L[4]}">${L[2]}</b><br><i>${L[3]}</i>`; } const u = ss((t - L[0]) / 0.15), k = u * (1 - ss((t - (L[1] - 0.12)) / 0.12)); lbl.style.opacity = k; lbl.style.transform = `translateY(${((1 - u) * -20).toFixed(1)}px) scale(${(0.85 + 0.15 * u).toFixed(3)})`; } else lbl.style.opacity = 0;
    const C = CHIP.find((x) => t >= x[0] && t < x[1]); if (C) { if (chip.dataset.k !== C[2]) { chip.dataset.k = C[2]; chip.innerHTML = C[2]; } chip.style.opacity = ss((t - C[0]) / 0.15) * (1 - ss((t - (C[1] - 0.12)) / 0.12)); } else chip.style.opacity = 0;
  }


  // gelap di bagian atas (hook: wajah di luar cahaya) + label nama di atas kepala
  const css2 = document.createElement("style"); css2.textContent = "#atas{position:fixed;left:0;right:0;top:0;height:46%;background:linear-gradient(#000 0%,#000 45%,transparent);pointer-events:none;z-index:9;opacity:0}.nama{position:fixed;z-index:19;pointer-events:none;transform:translate(-50%,-100%);background:#fff;color:#111;font:800 min(4.4vw,2.5vh) Arial,sans-serif;padding:.2em .55em;border-radius:.35em;box-shadow:0 .1em 0 rgba(0,0,0,.3);white-space:nowrap;display:none}"; document.head.appendChild(css2);
  const atasEl = document.createElement("div"); atasEl.id = "atas"; document.body.appendChild(atasEl);
  const NAMA = LIMA.map(() => { const d = document.createElement("div"); d.className = "nama"; document.body.appendChild(d); return d; });

  // ---------------- update ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = shotDi(t), sh = SHOT[i], s = t - sh.t0, u = cl(s / sh.d, 0, 1);
    for (const k of TOKOH) { k.root.visible = false; k.root.position.y = 0; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; k.tangan("L", "santai"); k.tangan("R", "santai"); }
    PROP.forEach((p) => (p.visible = false)); cap1.visible = cap2.visible = false; LIMA.forEach((k) => JL.get(k).set(0)); KAS.userData.buka(0);
    const px = sh.set === "R" ? RX : sh.set === "G" ? GX : 0;
    sh.a(s, t); if (sh.potongTokoh && s >= sh.potongTokoh) TOKOH.forEach((k) => (k.root.visible = false));
    TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    B.grup.visible = sh.set === "S"; RB.grup.visible = sh.set === "R"; PH.grup.visible = sh.set === "G"; RB.waktu(sh.w === "malam" ? "malam" : "sore"); B.update(t); RB.update(t);
    const wk = sh.w + sh.set; if (wk !== wSekarang) { wSekarang = wk; W.set(sh.w, v3(px, 0, 0)); scene.environment = envLangit(sh.w); W.set(sh.w, v3(px, 0, 0)); }
    cahaya(typeof sh.l === "function" ? sh.l(s) : sh.l, px, sh.nyalaK ? sh.nyalaK(s) : 1, sh.balik);
    const kk = sh.keringat && sh.keringat(); KRINGAT.update(t, kk ? kk.J.tengkorak : joni.J.tengkorak, { kuat: kk ? 1 : 0, R: (kk || joni).U.kepalaR, dingin: 0 });
    const c = sh.c(s, u);
    if (sh.punch) { const k = 1 - ss(s / 0.28); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(1 + sh.punch * k)); }
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); W.ikutiKamera(camera);
    const G = GRADE[sh.m] || GRADE.cerah; R.toneMappingExposure = G.exp;
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); overlay(t, sh);
    atasEl.style.opacity = sh.atas || 0;
    NAMA.forEach((d, j) => { const n = sh.nama && sh.nama[j]; if (!n) { d.style.display = "none"; return; } const p = n[0].posisi("kepala").add(v3(0, n[0].U.kepalaR * 2 + 0.08, 0)).project(camera), ok = Math.abs(p.x) < 0.78; d.style.display = ok ? "block" : "none"; d.textContent = n[1]; d.style.left = ((p.x * 0.5 + 0.5) * 100).toFixed(2) + "%"; d.style.top = ((-p.y * 0.5 + 0.5) * 100).toFixed(2) + "%"; });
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
  [B.grup, RB.grup, PH.grup].forEach((g) => (g.visible = true)); TOKOH.forEach((k) => (k.root.visible = true)); PROP.forEach((p) => (p.visible = true));
  if (R.compile) R.compile(scene, camera); S.render(0);
  window.PanciSakti = { update, render: update, DUR, SHOT, TOKOH, camera, scene };
  update(0.8);
})();
