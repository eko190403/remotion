/* GOT IJO — adegan 9:16 (naskah v3, VO narator vo/vo_susun.wav + penutup PERKIRAAN). Waktu tiap shot dikunci ke INDEKS KATA VO (_alat/idx.json, DAFTAR_ADEGAN.md v1),
   jadi saat penutup direkam ulang cukup jalankan vo/susun.py lagi.
   Set: set-ijo.js · properti: properti-ijo.js · gerak: ../Air Hujan/gerak-hujan.js (GH) + gerak-ijo.js (GI) + GA + GerakJalan.
   Cek: node lembar.js Got_Ijo.html GotIjo _cek/s1.jpg 1 20 1 270 · (dari tes) node cek-kamera.js "Got Ijo/Got_Ijo.html" GotIjo 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, PI = PropIjo, S = SetIjo.buat(K), GH = GerakHujan.buat(K), GI = GerakIjo.buat(K, GH), J = GerakJalan;
  const KATA = window.KATA_IJO, DUR = +(KATA[KATA.length - 1][2] + 0.6).toFixed(3);
  const L = Lele.buat(scene, { n: 180 });
  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const bm = tk("bimo", "bimo", "Bimo"), bg = tk("bimoG", "bimo_gosong", "Bimo"), bk = tk("bimoK", "bimo_kuli", "Bimo"), dm = tk("darmo", "pak_darmo", "Pak Darmo"), pg = tk("pengepul", "pengepul", "Pengepul"),
    smp = ["smp_a", "smp_b", "smp_c", "smp_d"].map((n, i) => tk("smp" + i, n, "Pelajar")), dn = tk("dion", "dion", "Teman Bimo"), rz = tk("rizal", "rizal", "Teman Bimo");
  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; }, B = {};
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }, ex || {}));
  B.hemiS = bd("hemiSekolah", new T3.HemisphereLight(0xe6eeff, 0xa08a66, 1.1));   // halaman sekolah di bayangan tidak hitam
  B.peletJ = bd("peletJatuh", (() => { const g = new T3.Group(), m = mat("#7a4a22", 0.7); for (let i = 0; i < 26; i++) { const b = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.018, 6), m); g.add(b); b.userData.f = Math.random(); b.userData.dx = (Math.random() - 0.5) * 0.12; b.userData.dz = (Math.random() - 0.5) * 0.12; } return g; })());
  B.godam = bd("godam", PI.godam());
  B.galah = bd("galah", new T3.Mesh(new T3.CylinderGeometry(0.012, 0.014, 1, 8).translate(0, 0.5, 0), mat("#c8a860", 0.7)));   // pangkal di 0, skala y = panjang
  // bongkar garasi: bata rontok + retak di titik hantam (tembok kiri garasi, muka x = 3,375)
  B.bata = bd("bataRontok", new T3.Group()); { const mB = [new T3.MeshStandardMaterial({ color: 0xb4583a, roughness: 0.9 }), new T3.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.95 })];
    for (let i = 0; i < 14; i++) { const m = new T3.Mesh(new T3.BoxGeometry(i % 3 ? 0.07 : 0.16, 0.06, i % 3 ? 0.05 : 0.08), mB[i % 3 ? 1 : 0]); m.castShadow = true; m.userData.v = [-(0.25 + Math.random() * 0.7), 0.4 + Math.random() * 1.2, (i % 2 ? 1 : -1) * (0.5 + Math.random() * 0.9), Math.random() * 12];   /* rontok ke samping, tidak menghantam siku Bimo */ B.bata.add(m); } }
  B.retak = bd("retak", new T3.Mesh(new T3.PlaneGeometry(1.4, 1.4), new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "rgba(60,40,30,.85)"; g.beginPath(); g.ellipse(128, 128, 34, 28, 0, 0, 7); g.fill(); g.fillStyle = "#b4583a"; for (let i = 0; i < 6; i++) g.fillRect(100 + (i % 3) * 20, 110 + (i / 3 | 0) * 18, 17, 14); g.strokeStyle = "rgba(40,30,25,.9)"; g.lineWidth = 4; for (let i = 0; i < 9; i++) { let x = 128, y = 128, a = i * 0.7 + 0.3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { a += (Math.sin(i * 7 + j) * 0.5); x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); } g.stroke(); } return new T3.CanvasTexture(c); })() }))); B.azT = bd("azTabur", PI.tumpukAzolla({ r: 0.1, h: 0.05, n: 60 })); B.azR = bd("azRaup", PI.tumpukAzolla({ r: 0.12, h: 0.06, n: 80 }));
  B.serok = bd("serokAz", PI.serokAzolla({})); B.serokL = bd("serokLele", PropLele.serok({ panjang: 1.5 })); B.leleS = bd("leleSerok", PI.lele({ s: 1.1 })); B.leleS2 = bd("leleSerok2", PI.lele({ s: 0.9 }));
  B.emBibit = bd("emberBibit", PI.emberLele({ n: 10, warna: "#2a7ad8" })); B.emKecil = bd("emberKecil", PI.emberLele({ n: 14 })); B.emAir = bd("emberAir", Properti.ember({ warna: "#e8762a", lubang: 0 }));
  B.emDarmo = bd("emberDarmo", Properti.ember({ warna: "#d8322a", lubang: 0 })); B.emPelet = bd("emberPelet", PropLele.emberPelet({ isi: 0.5 }));
  { const g = new T3.Group(), m = new T3.Mesh(new T3.CylinderGeometry(0.035, 0.05, 1, 12, 1, true), new T3.MeshStandardMaterial({ color: 0x9ad0ff, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false })); g.add(m); B.aliran = bd("aliran", g); }
  B.karung = bd("karungPikul", PropLele.karung({})); B.karung2 = bd("karungPelet", PropLele.karung({})); B.uang = bd("uang", Properti.uang({ nominal: 50 })); B.uang2 = bd("uang2", Properti.uang({ nominal: 50 }));
  B.tutupJok = bd("tutupJok", (() => { const g = new T3.Group(), m = mat("#d8cfb4", 0.95, { side: T3.DoubleSide }); const top = new T3.Mesh(new T3.BoxGeometry(0.56, 0.01, 0.3), m); g.add(top); for (const sz of [-1, 1]) { const f = new T3.Mesh(new T3.BoxGeometry(0.56, 0.01, 0.16), m); f.position.set(0, -0.06, sz * 0.19); f.rotation.x = sz * 1.1; g.add(f); } g.traverse((o) => o.isMesh && (o.castShadow = true)); return g; })());   // karung bekas menyelimuti jok (sisi menjuntai)
  B.timb = bd("timbangan", PI.timbangan()); B.basket = [0, 1, 2].map((i) => bd("basket" + i, PI.basket({ isi: 1 }))); B.leleBesar = bd("leleBesar", PI.lele({ s: 1.15 }));
  B.wajan = bd("wajanGoreng", PI.wajanGoreng()); B.crispy = bd("crispy", PI.leleCrispy({ s: 0.5 })); B.crispy2 = bd("crispy2", PI.leleCrispy({ s: 0.5 })); B.bungkus = bd("bungkus", PI.bungkusCrispy());
  B.sutil = bd("sutil", (() => { const g = new T3.Group(); const a = new T3.Mesh(new T3.CylinderGeometry(0.006, 0.006, 0.3, 8), mat("#8a5a30", 0.7)); a.position.y = 0.15; g.add(a); const b = new T3.Mesh(new T3.BoxGeometry(0.07, 0.004, 0.06), mat("#b8bec2", 0.3, { metalness: 0.7 })); b.position.y = 0.0; g.add(b); return g; })());
  B.tumpukBk = bd("tumpukBungkus", (() => { const g = new T3.Group(); for (let i = 0; i < 40; i++) { const b = PI.bungkusCrispy(); const r = Math.floor(i / 8); b.position.set((i % 8) * 0.175 - 0.61 + (r % 2) * 0.06, r * 0.035, 0.2 - r * 0.1); b.rotation.y = ((i * 0.37) % 0.16) - 0.08; g.add(b); } return g; })());
  B.pulpen = bd("pulpen", new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(P / 2), mat("#1f3f8a", 0.4)));
  // meja tulis di teras (buku catatan) + bangku, meja masak di halaman kiri
  const TERAS = 0.36;   // lantai teras rumahKampung (bukan 0,18): meja, kursi, motor & tokoh di teras berdiri DI ATASNYA
  const kayu = mat("#8a5a32", 0.75), meja = new T3.Group(); meja.position.set(1.4, TERAS, -2.78); scene.add(meja);
  { const a = new T3.Mesh(new T3.BoxGeometry(0.9, 0.05, 0.55), kayu); a.position.y = 0.525; a.castShadow = a.receiveShadow = true; meja.add(a); for (const sx of [-0.4, 0.4]) for (const sz of [-0.22, 0.22]) { const l = new T3.Mesh(new T3.BoxGeometry(0.05, 0.525, 0.05), kayu); l.position.set(sx, 0.2625, sz); l.castShadow = true; meja.add(l); }
    const kb = new T3.Mesh(new T3.BoxGeometry(0.4, 0.04, 0.32), kayu); kb.position.set(0, 0.42, -0.6); meja.add(kb); for (const sx of [-0.16, 0.16]) for (const sz of [-0.12, 0.12]) { const l = new T3.Mesh(new T3.BoxGeometry(0.04, 0.42, 0.04), kayu); l.position.set(sx, 0.21, -0.6 + sz); meja.add(l); } }
  const buku = PropHujan.buku(); buku.position.set(0, 0.551, 0); meja.add(buku); const bukuT = PropHujan.bukuTutup(); bukuT.position.set(0.3, 0.551, -0.08); meja.add(bukuT);
  const MASAK = v3(-2.6, 0, -1.3), mejaM = new T3.Group(); mejaM.position.copy(MASAK); scene.add(mejaM);
  { const a = new T3.Mesh(new T3.BoxGeometry(1.3, 0.05, 0.62), kayu); a.position.y = 0.755; a.castShadow = a.receiveShadow = true; mejaM.add(a); for (const sx of [-0.6, 0.6]) for (const sz of [-0.26, 0.26]) { const l = new T3.Mesh(new T3.BoxGeometry(0.05, 0.755, 0.05), kayu); l.position.set(sx, 0.3775, sz); l.castShadow = true; mejaM.add(l); } }
  const ATAS_M = 0.78, wajanDi = () => { B.wajan.visible = true; B.wajan.position.set(MASAK.x - 0.3, ATAS_M, MASAK.z); B.wajan.rotation.set(0, 0, 0); return B.wajan; };
  // ---------- bantu ----------
  const { tg, cekam, jari } = GH, EX = GA.E;
  const e = (k, x) => { k.setEkspresiLangsung(EX[x] || x); return k; };
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const diri = (k, x, z, a, t, ex, y) => GH.diri(k, x, z, a, t, ex, y);
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kp = (k) => k.posisi("kepala").add(v3(0, 0.08, 0));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  const tunjuk = (k, s, ke, w) => { k.root.updateMatrixWorld(true); const b = k.posisi("bahu" + s), d = ke.clone().sub(b).normalize(); tg(k, s, b.clone().addScaledVector(d, J.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  // ---------- titik set ----------
  const T = S.T, KL = S.kolam, KA = S.kolamAz, muka = (k) => k.position.y + k.userData.mukaAir();
  const AZ = v3(5.5, 0, -0.9), AZY = () => muka(KA);                       // kolam azolla (2,4 × 1,3)
  const BELAKANG_AZ = [5.5, -2.0];                                          // celah antara kolam azolla dan kolam lele: Bimo menghadap +Z (wajah ke kamera)
  const TOKO = v3(-2, 0, 6.45), TB = v3(1.6, 0, 0.7), LAPAK = T.lapak;
  // lele per kolam: { mode, n, pusat, r }
  const kel = (k, mode, n, pusat, r) => { const b = k.userData.batas, y = muka(k); return { mode, n, pusat: pusat || v3(k.position.x, y, k.position.z), r: r || 0.4, y, batas: [b[0] + k.position.x, b[1] + k.position.x, b[2] + k.position.z, b[3] + k.position.z] }; };
  const leleSemua = (n, mode) => KL.filter((k) => k.visible).map((k) => kel(k, mode || "tenang", n || 10));
  // ---------- kamera ----------
  const cam = K.cam;
  const keWajah = (k, d0, d1, mm, off, dy) => (s, u) => { const h = kp(k).add(v3(0, dy || 0, 0)), a = K.hadap(k) + (off || 0), d = lerp(d0, d1, ss(u)); return { p: h.clone().add(v3(Math.sin(a) * d, 0.02, Math.cos(a) * d)), l: h, mm: mm || 45, gg: 0.08 }; };
  const orbit = (pusat, r, a0, a1, y0, y1, mm) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat; return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.clone(), mm, gg: 0.05 }; };
  const bukuDekat = (dx, dz, h0, h1, mm) => (s, u) => { const b = buku.localToWorld(v3(dx - 0.06, 0, dz)); return { p: b.clone().add(v3(-0.08, lerp(h0, h1, ss(u)) + 0.14, 0.2)), l: b, mm: mm || 34, gg: 0.03 }; };
  // ---------- teks ----------
  const SIM = (d) => [0, d || 9, "Simulasi, hasil bisa beda", "catatan"], HIT = (a, b, h) => [a, b, h, "hitung"], GM = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], LB = (a, b, h) => [a, b, h, "lbl"], JUDUL = (b) => [0, b, "GARASI JADI KOLAM?!", "judul"];
  // ---------- buku ----------
  const BK = {
    modal: [{ t: "Terpal, bibit, pelet" }, { t: "MODAL  Rp7.000.000" }],
    habis: [{ t: "MODAL  Rp7.000.000" }, { t: "Tabungan  Rp0", merah: true }],
    rugi: [{ t: "300 kg × Rp20.000" }, { t: "= Rp6.000.000" }, { t: "Modal  Rp7.000.000" }, { t: "Rugi  −Rp1.000.000", merah: true }],
    untung: [{ t: "550 kg × Rp20.000" }, { t: "= Rp11.000.000" }, { t: "Crispy 500 × Rp10.000" }, { t: "= Rp5.000.000" }, { t: "11 + 5 − 9 − 1 = 6 juta" }, { t: "BERSIH Rp6.000.000", merah: true }] };
  const tulisBuku = (b, n, q, ling, merah) => buku.userData.tulis(b, n, q, ling, merah);
  const diBuku = (k, t, s) => { GH.ada(k, "serius"); GI.tulis(k, t, s, { meja, pulpen: B.pulpen, naik: TERAS }); };
  // ---------- shot ----------
  const IDX = [0, 5, 8, 13, 18, 21, 27, 30, 36, 40, 44, 52, 62, 73, 83, 92, 96, 99, 106, 111, 117, 122, 129, 132, 140, 145, 148, 153, 158, 162, 170, 174, 177, 180, 184, 192, 195, 202, 210, 213, 220, 230, 237, 243, 247, 255, 263, 271, 274, 284, 286, 293, 296, 300, 307, 312, 315, 323, 330, 336];
  const Tm = IDX.map((i, j) => (j === 0 ? 0 : +KATA[i][1].toFixed(3)));
  const SHOT = [], X = (n, opt, a, c) => SHOT.push(Object.assign({ t: Tm[SHOT.length], n, w: "siang", m: "cerah", isi: 1.2, a, c }, opt));
  const K4 = { tahap: "kolam4", azolla: 1 }, KMR = { tahap: "kolam4", kemarau: 0.85, azolla: 1 };

  // ===== DEMO 1: hook, ejekan, siasat =====
  X("01 Bimo menggodam garasi", { m: "hook", set: { tahap: "garasi", azolla: 0 }, teks: [JUDUL(2.1)] }, (s, t) => { const TH = 0.83, HX = 3.36, HY = 1.86 + TERAS, HZ = -2.75; GH.ada(bm, "ngotot"); B.godam.scale.setScalar(1.25); GI.godam(bm, t, s, o(2.08, -2.75, P / 2, TERAS), { godam: B.godam, tHit: TH, hitA: 1.1, sisi: 0.22 });
    const d = s - TH; if (d > 0) { taruh(B.retak, HX - 0.005, HY, HZ, -P / 2).material.opacity = Math.min(1, d / 0.05); taruh(B.bata, HX, HY, HZ); B.bata.children.forEach((m) => { const [vx, vy, vz, r] = m.userData.v; m.position.set(vx * d, Math.max(-HY + 0.03, vy * d - 4.9 * d * d), vz * d); m.rotation.set(r * d, r * 0.7 * d, 0); }); } },
    cam([0.55, 1.35, 0.9], [0.7, 1.4, 0.7], [2.85, 1.45, -3.0], [2.85, 1.5, -3.0], 30, 32));
  X("02 Bekas garasi jadi 4 kolam, tuang bibit lele", { m: "hook", set: { tahap: "kolam4", azolla: 0 }, teks: [JUDUL(1)], lele: () => [kel(KL[2], "tenang", 12)] }, (s, t) => { GH.ada(bm, "senang"); GI.siram(bm, t, s + 0.5, o(3.1, -3.3, P / 2), { naik: 0.2, ember: B.emBibit, aliran: B.aliran, ke: v3(4.0, muka(KL[2]), -3.3) }); },
    (s, u) => ({ p: v3(lerp(2.2, 2.0, ss(u)), lerp(1.2, 2.4, ss(u)), lerp(0.2, 0.9, ss(u))), l: v3(4.6, 0.6, -3.9), mm: 26, gg: 0.05 }));
  X("03 Tabur lumut ke kolam kelima", { set: { tahap: "kolam4", azolla: 0.05 } }, (s, t) => { S.atur({ tahap: "kolam4", azolla: 0.05 + 0.45 * ss((s - 1.0) / 0.9) }); GH.ada(bm, "senang"); GI.tabur(bm, t, s, o(...BELAKANG_AZ, 0), { az: B.azT, ke: v3(5.5, AZY() + 0.01, -1.0) }); },
    (s, u) => ({ p: v3(5.35, lerp(0.8, 1.15, ss(u)), lerp(0.05, 1.4, ss(u))), l: v3(5.45, lerp(0.75, 1.2, ss(u)), -1.6), mm: 32, gg: 0.05 }));
  X("04 Pak Darmo ketawa (balik bahu Bimo)", { set: K4 }, (s, t) => { diri(bm, 3.4, 0.9, had(3.4, 0.9, TOKO.x, TOKO.z), t, "datar"); bm.lihat(kp(dm)); GH.ada(dm, "girang"); GA.ngakak(dm, t, s, Object.assign(o(TOKO.x, TOKO.z, had(TOKO.x, TOKO.z, 3.4, 0.9)), { tunjuk: kp(bm) })); },
    cam([6.7, 2.3, -1.5], [6.6, 2.3, -1.3], [-1.6, 1.0, 7.0], [-1.7, 1.0, 7.0], 60, 64));
  X("05 Darmo: Garasi dijadiin comberan!", { set: K4, subjek: () => dm, bicara: () => dm }, (s, t) => { diri(dm, TOKO.x, TOKO.z, had(TOKO.x, TOKO.z, 5.5, -3), t, "licik"); tunjuk(dm, "R", v3(5.5, 0.6, -3.5), ss(s / 0.35)); dm.lihat(v3(5.5, 0.8, -3.5)); },
    (s, u) => { const h = kp(dm); return { p: h.clone().add(v3(1.1, -0.25, -2.6 + 0.45 * ss(u))), l: h.clone().add(v3(0, -0.3, 0)), mm: 36, gg: 0.06 }; });
  X("06 Darmo tepuk karung: makan lumut?", { set: K4, subjek: () => dm, bicara: () => dm }, (s, t) => { GH.ada(dm, "jahil"); GI.tepuk(dm, t, s, o(-3.95, 6.6, P / 2 + 0.9), { titik: v3(-3.45, 0.55, 7.05), s: "R" }); dm.lihat(v3(3, 1.2, 0)); },
    cam([-4.9, 1.3, 4.7], [-3.4, 1.3, 4.6], [-3.8, 1.0, 7.0], [-3.6, 1.0, 7.0], 32, 32));
  X("07 Modal tujuh juta di buku", { set: K4, teks: [HIT(0.3, 9, "Modal <b>Rp7 juta</b>"), SIM()] }, (s, t) => { tulisBuku(BK.modal, 1, ss(s / 1.2)); diBuku(bm, t, s); taruh(B.uang, meja.position.x + 0.3, meja.position.y + 0.556, meja.position.z + 0.1, 0.4); },
    (s, u) => { const b = meja.localToWorld(v3(0.05, 0.55, 0)); return { p: b.clone().add(v3(0.1, lerp(0.95, 0.8, ss(u)), 0.45)), l: b, mm: 30, gg: 0.04 }; });
  X("08 Memikul karung pelet ke kolam", { set: K4 }, (s, t) => { GH.ada(bm, "serius"); GI.pikul(bm, s, Object.assign(o(0.4, 1.9, P / 2 - 0.45), { jalan: true }), { karung: B.karung }); },
    (s, u) => { const h = bm.root.position; return { p: v3(h.x - 0.4, 1.25, h.z + 3.6), l: v3(h.x + 0.4, 1.0, h.z - 0.3), mm: 30, gg: 0.05 }; });
  X("09 Bayar pelet ke Pak Darmo", { set: K4 }, (s, t) => { GH.ada(bm, "serius"); GH.sodorUang(bm, t, s, o(-2.0, 5.6, 0), { uang: B.uang }); diri(dm, -2.0, 6.45, P, t, "licik"); if (s > 0.6) tunjuk(dm, "L", v3(-3.0, 0.5, 7.2), ss((s - 0.6) / 0.3)); dm.lihat(B.uang.position); },
    (s, u) => ({ p: v3(lerp(0.4, 0.2, ss(u)), 1.45, lerp(7.2, 7.4, ss(u))), l: v3(-2.0, 1.05, 6.15), mm: 30, gg: 0.05 }));
  X("10 Sekarung tiga ratus ribu", { set: K4, sisip: true, teks: [HIT(0.1, 9, "1 karung <b>Rp300 ribu</b>"), SIM()] }, (s, t) => { diri(dm, -2.0, 6.45, P, t, "licik"); },
    (s, u) => ({ p: v3(-2.9, lerp(1.3, 1.0, ss(u)), lerp(6.0, 6.4, ss(u))), l: v3(-2.85, 0.45, 7.25), mm: 34, gg: 0.04 }));
  X("11 Tapi Bimo punya cara", { m: "hangat", set: K4 }, (s, t) => { GH.ada(bm, "senang"); GA.diri(bm, t, o(7.3, -0.35, -0.75)); bm.root.updateMatrixWorld(true); const bawah = J.lok(bm, -0.34, 0.02, 0.1), d = J.lok(bm, -0.44, 1.5, 0.02).sub(bawah).normalize(); taruh(B.serok, bawah.x, bawah.y, bawah.z); B.serok.quaternion.setFromUnitVectors(v3(0, 1, 0), d); B.serok.userData.isi(0); GH.genggam(bm, "R", bawah.clone().addScaledVector(d, 0.98), d, v3(1, 0, 0).applyQuaternion(bm.root.quaternion)); bm.tangan("R", "santai", "genggam", 1); /* serok berdiri di samping kaki, batang digenggam setinggi dada */ bm.lihat(K.camera.position.clone()); },
    (s, u) => { const h = kp(bm); return { p: h.clone().add(v3(-1.3, lerp(-0.7, -0.45, ss(u)), 1.75)), l: h.clone().add(v3(0, -0.2, 0)), mm: 32, gg: 0.06 }; });
  X("12 Makro: tanaman air kecil", { set: K4, sisip: true }, (s, t) => {},
    (s, u) => ({ p: v3(5.2, lerp(1.25, 0.82, ss(u)), lerp(-0.2, -0.55, ss(u))), l: v3(5.45, AZY(), -1.05), mm: 34, gg: 0.03 }));
  const PJA = v3(-1.2, 1.25, 120), PJL = v3(1.6, 0.05, 120.4);
  X("13 Penjelas: ganggang ambil udara", { sisip: true, m: "penjelas", teks: [LB(0.3, 9, "nitrogen dari udara")] }, (s, t) => { S.penjelas.azolla.set({ zoom: ss(s / 1.2), nitrogen: ss((s - 0.6) / 0.8), protein: 0 }, t); },
    cam([PJA.x + 0.15, 1.6, 123.4], [PJA.x, 1.5, 122.5], [PJA.x, 1.4, 120], [PJA.x, 1.3, 120], 36, 38));
  X("14 Penjelas: jadi protein", { sisip: true, m: "penjelas", teks: [GM(0.2, 9, "PROTEIN", "#7aff7a")] }, (s, t) => { S.penjelas.azolla.set({ zoom: 1, nitrogen: 1, protein: ss(s / 1.6) }, t); },
    (s, u) => ({ p: v3(PJA.x + lerp(-0.55, 0.45, ss(u)), lerp(1.3, 1.05, ss(u)), lerp(123.1, 122.55, ss(u))), l: v3(PJA.x + lerp(-0.05, 0.12, ss(u)), lerp(1.2, 1.0, ss(u)), 120), mm: 32, gg: 0.03 }));
  X("15 Tiga hari jadi dua kali lipat", { sisip: true, m: "penjelas", teks: [LB(0.2, 9, "tiap 3 hari ×2")] }, (s, t) => { S.penjelas.lipat.set({ hari: s < 0.9 ? 0 : s < 1.8 ? 3 : 6 }); },
    (s, u) => ({ p: v3(PJL.x + lerp(-0.25, 0.25, ss(u)), 2.05, PJL.z + 2.45), l: v3(PJL.x + lerp(-0.4, 0.4, ss(u)), 0.05, PJL.z), mm: 30, gg: 0.03 }));
  X("16 Pakan numbuh sendiri: Bimo meraup", { set: K4 }, (s, t) => { GH.ada(bm, s > 0.5 ? "girang" : "senang"); GI.raup(bm, t, s, o(5.2, -1.74, 0), { tumpuk: B.azR, ke: v3(5.2, AZY() + 0.03, -1.36), turun: 0.42 }); },
    (s, u) => ({ p: v3(lerp(4.95, 4.85, ss(u)), lerp(1.5, 1.4, ss(u)), lerp(0.55, 0.45, ss(u))), l: v3(5.18, 0.8, -1.45), mm: 30, gg: 0.04 }));
  X("17 Ini namanya azolla", { set: K4, m: "sorot", teks: [GM(0.1, 9, "AZOLLA", "#7aff7a")] }, (s, t) => { diri(bm, 7.15, -0.4, -1.0, t, "senang"); bm.lihat(v3(5.5, 0.5, -0.9)); },
    orbit(v3(5.5, 0.5, -0.9), 2.4, -0.55, 0.45, 1.75, 1.95, 28));
  X("18 Pagi: menyerok azolla", { w: "pagi", set: K4 }, (s, t) => { GH.ada(bm, "senang"); GI.serok(bm, t, s, o(6.98, -1.0, -P / 2), { serok: B.serok, ke: v3(5.7, AZY(), -0.95), naik: 0.22, gripL: 0.46, hY: -0.04 }); },
    (s, u) => ({ p: v3(lerp(8.0, 8.4, ss(u)), 1.3, lerp(2.8, 2.4, ss(u))), l: v3(6.4, 0.85, -0.95), mm: 30, gg: 0.05 }));
  X("19 Azolla ke kolam lele, pelet hemat", { w: "pagi", set: K4, teks: [HIT(0.2, 9, "Pelet hemat <b>⅓</b>"), SIM()], lele: () => [kel(KL[2], "berebut", 26, v3(4.5, muka(KL[2]), -3.28), 0.3)] }, (s, t) => { GH.ada(bm, "senang"); GI.siram(bm, t, 0.2 + s, o(4.5, -2.2, P), { ember: B.emPelet, aliran: null, naik: 0.27, maju: 0.1 }); { const m = ss((0.2 + s - 0.35) / 0.5); if (m > 0.55) { B.emPelet.updateMatrixWorld(true); const bb = B.emPelet.localToWorld(v3(0, 0.3, 0.14)), wy = muka(KL[2]); taruh(B.peletJ, 0, 0, 0); B.peletJ.children.forEach((b) => { const u = (s * 1.6 + b.userData.f) % 1, h = bb.y - wy; b.position.set(bb.x + b.userData.dx * u, bb.y - h * u * u, bb.z - 0.08 * u + b.userData.dz * u); b.rotation.set(u * 9, u * 5, 0); }); } } taruh(B.azR, 4.5, muka(KL[2]) + 0.01, -2.95).scale.setScalar(0.9); },
    (s, u) => ({ p: v3(lerp(6.45, 6.35, ss(u)), 1.8, lerp(-1.75, -1.9, ss(u))), l: v3(4.4, 0.85, -2.95), mm: 30, gg: 0.04 }));

  // ===== DEMO 2: rintangan + akal =====
  X("20 Kemarau, siang terik", { m: "panas", set: KMR }, (s, t) => { diri(bm, 7.4, -2.0, -0.9, t, "lelah"); bm.lihat(v3(7.0, 3, -1)); },
    (s, u) => ({ p: v3(lerp(3.3, 3.9, ss(u)), 0.95, 0.9), l: v3(6.2, 0.75, -1.3), mm: 26, gg: 0.05 }));
  X("21 Azolla kepanasan, merah, mati", { m: "panas", set: KMR }, (s, t) => { const k = ss(s / 1.6); S.atur(Object.assign({}, KMR, { merah: 0.15 + 0.85 * k, azolla: 1 - 0.45 * ss((s - 1.4) / 0.8) })); diri(bm, ...BELAKANG_AZ, 0, t, s > 1.3 ? "kaget" : "cemas"); bm.lihat(v3(5.5, AZY(), -1.0)); },
    (s, u) => (s < 1.3 ? { p: v3(5.0, 0.95, -0.15), l: v3(5.4, AZY(), -1.05), mm: 32, gg: 0.03 } : K.potret(bm, "sedang", { sudut: 0.25, mm: 36, gg: 0.05 })(s, u)));
  X("22 Ganti air tiap siang", { m: "panas", set: Object.assign({}, KMR, { merah: 0.6 }) }, (s, t) => { GH.ada(bg, "serius"); GI.siram(bg, t, s, o(7.42, -0.9, -P / 2), { naik: 0.1, ember: B.emAir, aliran: B.aliran, ke: v3(6.4, AZY(), -0.9) }); },
    (s, u) => ({ p: v3(lerp(8.8, 8.3, ss(u)), 1.1, lerp(1.6, 2.2, ss(u))), l: v3(7.0, 1.0, -0.9), mm: 30, gg: 0.05 }));
  X("23 Kulitnya gosong", { m: "panas", set: Object.assign({}, KMR, { merah: 0.6 }) }, (s, t) => { GH.ada(bg, "lelah"); GI.lihatLengan(bg, t, s, o(7.25, -0.6, -0.4)); },
    keWajah(bg, 1.75, 1.5, 30, 0.3, -0.2));
  X("24 Bentang spanduk bekas", { m: "panas", set: Object.assign({}, KMR, { merah: 0.6 }) }, (s, t) => { const k = 0.08 + 0.92 * ss(s / 2.2), W = 2.8; S.atur(Object.assign({}, KMR, { merah: 0.6, peneduh: k })); const x = 5.5 - W / 2 + W * k; GH.ada(bm, "serius"); GI.tarik(bm, t, s, o(x + 0.34, -2.3, 0), { titik: v3(x, 1.86, -1.74), galah: B.galah }); },
    (s, u) => { const x = 4.1 + 2.8 * (0.08 + 0.92 * ss(s / 2.2)); const k = (x - 4.1) / 2.8; return { p: v3(x + 0.3 + 0.25 * ss((k - 0.6) / 0.4), 0.95, -0.55), l: v3(x + 0.05 * ss((k - 0.6) / 0.4) * 4 - 0.1, 1.45, -2.3), mm: 22, gg: 0.05 }; });
  X("25 Seminggu kemudian, ijo lagi", { set: Object.assign({}, K4, { peneduh: 1, kemarau: 0.85 }) }, (s, t) => { diri(bm, 7.4, -2.0, -0.9, t, "senang"); bm.lihat(v3(5.5, 0.5, -0.9)); },
    (s, u) => ({ p: v3(lerp(8.9, 8.6, ss(u)), 1.05, lerp(1.3, 1.6, ss(u))), l: v3(5.9, 0.7, -1.0), mm: 28, gg: 0.05 }));
  X("26 Makin gacor! (derek naik)", { m: "sorot", set: Object.assign({}, K4, { peneduh: 1, kemarau: 0.85 }), teks: [GM(0.2, 9, "GACOR!", "#7aff7a")] }, (s, t) => { GH.ada(bm, "girang"); GH.rentang(bm, t, s, o(7.35, 0.15, -0.35)); },
    (s, u) => ({ p: v3(lerp(8.4, 7.8, ss(u)), lerp(1.2, 5.2, ss(u)), lerp(2.6, 3.6, ss(u))), l: v3(lerp(7.2, 6.3, ss(u)), lerp(1.1, 0.5, ss(u)), lerp(0.1, -0.6, ss(u))), mm: lerp(30, 26, ss(u)), gg: 0.05 }));

  // ===== DEMO 3: lompat waktu + gagal pertama =====
  X("27 Hujan: garasi sudah jadi kolam", { w: "hujan", m: "hujan", hujan: 0.8, set: Object.assign({}, K4, { peneduh: 1 }), lele: () => leleSemua(8) }, (s, t) => {},
    (s, u) => ({ p: v3(2.6, lerp(2.6, 2.3, ss(u)), lerp(1.6, 1.2, ss(u))), l: v3(5.4, 0.5, -4.0), mm: 26, gg: 0.05 }));
  X("28 Motor kehujanan di teras", { w: "hujan", m: "hujan", hujan: 0.8, set: Object.assign({}, K4, { peneduh: 1 }) }, (s, t) => { GH.ada(bm, "sedih"); GI.tutupMotor(bm, t, s, o(-1.62, -3.47, 0, TERAS), { jok: v3(-1.65, 1.2, -2.95), karung: B.tutupJok }); B.tutupJok.rotation.set(0, 0, 0); B.tutupJok.position.set(-1.65, 1.26, -2.94); B.tutupJok.scale.z = 0.72;   /* jok motor: x -1,95..-1,35, tinggi 1,21-1,24 */ },
    (s, u) => ({ p: v3(lerp(-2.25, -2.1, ss(u)), 1.8, lerp(-1.3, -1.45, ss(u))), l: v3(-1.6, 1.28, -3.15), mm: 30, gg: 0.05 }));
  X("29 Tabungan habis", { w: "senja", m: "sedih", set: Object.assign({}, K4, { peneduh: 1 }) }, (s, t) => { tulisBuku(BK.habis, 1, 1, 0, true); GH.ada(bm, "sedih"); GH.tulis(bm, t, 0.3, { meja, naik: TERAS }); B.pulpen.visible = false; bm.lihat(buku.getWorldPosition(v3(0, 0, 0))); },
    (s, u) => K.potret(bm, "sedang", { sudut: 0.55, naik: 0.12, mm: 34, gg: 0.05, skala: lerp(1.1, 1.0, ss(u)) })(s, u));
  X("30 Kuli angkut di pasar", { w: "senja", m: "senja", set: K4 }, (s, t) => { GH.ada(bk, "lelah"); GI.pikul(bk, s, Object.assign(o(-60.5, -0.05, 0.25), { jalan: true }), { karung: B.karung }); },
    (s, u) => { const h = bk.root.position; return { p: v3(h.x + 2.9, 1.5, h.z + 2.6), l: v3(h.x, 1.05, h.z), mm: 30, gg: 0.05 }; });   // serong depan-kiri: wajah + karung di punggung sama-sama terlihat
  X("31 Upah buat beli pelet", { w: "senja", m: "senja", set: K4 }, (s, t) => { GH.ada(bk, "serius"); if (s < 1.0) GH.sodorUang(bk, t, s, o(-2.0, 5.6, 0), { uang: B.uang }); else GI.pikul(bk, t, o(-2.0, 5.6, P - 0.3), { karung: B.karung }); diri(dm, -2.0, 6.45, P, t, "licik"); dm.lihat(kp(bk)); },
    (s, u) => K.potret(bk, "sedang", { yawAbs: 0.9, dengan: dm, mm: 34, gg: 0.05 })(s, u));
  X("32 Tiga bulan berlalu", { w: "siang", w2: "malam", wk: (s, u) => Math.abs(Math.sin(u * P * 1.5)), m: "cerah", set: Object.assign({}, K4, { peneduh: 1 }), lele: () => leleSemua(14, "tenang") }, (s, t) => {},
    cam([5.5, 4.2, 2.2], [5.5, 4.4, 2.0], [5.5, 0.4, -3.6], [5.5, 0.4, -3.6], 28, 28));
  X("33 Panen pertama! serok lele", { set: Object.assign({}, K4, { peneduh: 1 }), lele: () => [kel(KL[2], "bergolak", 22, v3(4.3, muka(KL[2]), -3.3), 0.4)] }, (s, t) => { GH.ada(bm, s > 1.0 ? "girang" : "serius"); const isi = GI.serok(bm, t, s + 0.3, o(3.37, -3.3, P / 2), { serok: B.serokL, ke: v3(4.2, muka(KL[2]), -3.3), naik: 0.75, gripL: 0.4, hY: 0.17 });
      if (isi) { B.serokL.updateMatrixWorld(true); const m = B.serokL.localToWorld(B.serokL.userData.mulut.clone()); taruh(B.leleS, m.x, m.y + 0.03, m.z, t * 2, 0, 0.3 * Math.sin(t * 14)); taruh(B.leleS2, m.x + 0.05, m.y + 0.06, m.z, t * 2 + 1, 0, 0.3 * Math.sin(t * 12)); } },
    (s, u) => ({ p: v3(lerp(4.95, 4.8, ss(u)), lerp(1.5, 1.6, ss(u)), lerp(-1.55, -1.65, ss(u))), l: v3(3.95, 1.0, -3.3), mm: 26, gg: 0.05 }));
  X("34 Pengepul datang dengan timbangan", { set: Object.assign({}, K4, { peneduh: 1 }) }, (s, t) => { taruh(B.timb, TB.x, 0, TB.z); B.timb.userData.isi(0.3); B.timb.userData.jarum(0.2); diri(pg, TB.x + 0.75, TB.z + 0.35, -0.9, t, "kalem"); pg.lihat(kp(bm)); GH.ada(bm, "senang"); GI.bawaDua(bm, s, Object.assign(o(4.4, 0.85, -P / 2), { jalan: true }), { benda: B.emKecil }); },
    (s, u) => ({ p: v3(lerp(0.6, 1.0, ss(u)), 1.4, lerp(4.6, 4.3, ss(u))), l: v3(2.6, 1.0, 0.6), mm: 28, gg: 0.05 }));
  X("35 Lele rebutan makan, besarnya nggak rata", { sisip: true, set: Object.assign({}, K4, { peneduh: 1 }), lele: () => [kel(KL[3], "berebut", 30, v3(6.5, muka(KL[3]), -3.3), 0.45)] }, (s, t) => {},
    (s, u) => ({ p: v3(6.5, lerp(1.9, 1.6, ss(u)), -2.75), l: v3(6.5, 0.7, -3.35), mm: 30, gg: 0.03 }));
  X("36 Yang gede diangkut", { set: Object.assign({}, K4, { peneduh: 1 }) }, (s, t) => { taruh(B.timb, TB.x, 0, TB.z); B.timb.userData.isi(0.5 + 0.5 * ss(s / 1.0)); B.timb.userData.jarum(0.3 + 0.5 * ss(s / 1.1)); GH.ada(pg, "kalem"); GI.bopong(pg, t, s, o(TB.x + 0.55, TB.z + 0.5, -1.3), { benda: B.leleBesar }); diri(bm, TB.x - 0.85, TB.z + 0.75, 1.3, t, "senang"); bm.lihat(B.leleBesar.position); },
    (s, u) => ({ p: v3(lerp(1.3, 1.5, ss(u)), 1.25, lerp(3.4, 3.1, ss(u))), l: v3(TB.x, 1.15, TB.z + 0.3), mm: 32, gg: 0.05 }));
  X("37 Yang kecil ditolak, numpuk di ember", { m: "redup", set: Object.assign({}, K4, { peneduh: 1 }) }, (s, t) => { taruh(B.timb, TB.x, 0, TB.z); taruh(B.emKecil, TB.x - 0.35, 0, TB.z + 1.15); diri(pg, TB.x + 0.55, TB.z + 0.5, -1.3, t, "datar"); GH.geleng(pg, s, 1); tunjuk(pg, "R", v3(TB.x - 0.35, 0.2, TB.z + 1.15), ss(s / 0.4)); diri(bm, TB.x - 0.85, TB.z + 0.75, 1.3, t, s > 0.7 ? "sedih" : "kalem"); bm.lihat(B.emKecil.position); },
    (s, u) => ({ p: v3(TB.x - 0.2, lerp(1.9, 0.75, ss(u)), TB.z + lerp(3.4, 2.3, ss(u))), l: v3(TB.x - 0.35, lerp(1.1, 0.2, ss(u)), TB.z + 1.15), mm: 32, gg: 0.04 }));
  X("38 Laku 300 kilo × 20 ribu", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.2, 9, "300 kg × Rp20.000"), SIM()] }, (s, t) => { tulisBuku(BK.rugi, 0, ss(s / 1.6)); diBuku(bm, t, s); }, bukuDekat(-0.06, -0.02, 0.42, 0.34));
  X("39 Jadi enam juta", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.1, 9, "= <b>Rp6 juta</b>"), SIM()] }, (s, t) => { tulisBuku(BK.rugi, 1, ss(s / 0.6)); diBuku(bm, t, s); }, bukuDekat(-0.04, 0.01, 0.34, 0.3));
  X("40 Modal tujuh juta, rugi sejuta", { w: "malam", m: "sedih", isi: 0.4, teks: [GM(0.6, 9, "−Rp1 juta", "#ff4a4a")] }, (s, t) => { tulisBuku(BK.rugi, s < 0.9 ? 2 : 3, s < 0.9 ? ss(s / 0.8) : 1, 0, s > 0.9); GH.ada(bm, "sedih"); GH.tulis(bm, t, 0.3, { meja, naik: TERAS }); B.pulpen.visible = false; const w = ss((s - 1.4) / 0.6); buku.visible = w < 0.5; bukuT.visible = w >= 0.5; },
    keWajah(bm, 1.7, 1.4, 30, 0.35, -0.15));

  // ===== DEMO 4: penemuan =====
  X("41 Lele kecil digoreng buat makan sendiri", { w: "pagi", m: "hangat" }, (s, t) => { const W = wajanDi(); W.userData.goreng(t, 1); GH.ada(bm, "kalem"); GI.goreng(bm, t, s, o(MASAK.x - 0.3, MASAK.z - 0.62, 0), { wajan: W.userData.wajan, sutil: B.sutil }); taruh(B.emKecil, MASAK.x + 0.95, 0, MASAK.z - 0.2); },
    (s, u) => ({ p: v3(MASAK.x - 0.15 + 0.25 * ss(u), 1.0, MASAK.z + 1.45), l: v3(MASAK.x - 0.3, 1.0, MASAK.z - 0.3), mm: 32, gg: 0.04 }));
  X("42 Plot twist: kriuk sampai tulang!", { w: "pagi", m: "sorot", teks: [LB(0.1, 9, "PLOT TWIST")] }, (s, t) => { const W = wajanDi(); W.userData.goreng(t, 0.6); GH.ada(bm, s < 1.0 ? "kalem" : s < 1.9 ? "kaget" : "girang"); GI.gigit(bm, t, s, o(MASAK.x - 0.3, MASAK.z - 0.62, 0), { benda: B.crispy }); if (s > 1.9) J.naik(bm, 0.05 * Math.abs(Math.sin((s - 1.9) * 7))); },
    (s, u) => { const h = kp(bm); return { p: h.clone().add(v3(0.45, lerp(-0.15, -0.05, ss(u)), lerp(1.35, 1.15, ss(u)))), l: h.clone().add(v3(0, -0.12, 0)), mm: 32, gg: 0.05 }; });
  X("43 Dibungkusin jadi lele crispy", { w: "pagi", set: K4 }, (s, t) => { GH.ada(bm, "senang"); GI.bungkusin(bm, t, s, o(MASAK.x + 0.2, MASAK.z - 0.62, 0), { meja: v3(MASAK.x + 0.2, ATAS_M, MASAK.z - 0.1), benda: B.crispy, bungkus: B.bungkus }); taruh(B.tumpukBk, MASAK.x - 0.05, ATAS_M, MASAK.z + 0.1).scale.setScalar(0.6); B.tumpukBk.children.forEach((b, i) => (b.visible = i < 6 + 6 * ss(s / 2))); },
    (s, u) => ({ p: v3(MASAK.x + 0.25, lerp(1.55, 1.45, ss(u)), MASAK.z + 1.0), l: v3(MASAK.x + 0.15, ATAS_M + 0.28, MASAK.z - 0.3), mm: 30, gg: 0.03 }));
  X("44 Digelar di gerbang sekolah", { isi: 1.7, m: "cerah", set: { tahap: "kolam4", lapak: 18 } }, (s, t) => { B.hemiS.visible = true; GH.ada(bm, "senang"); GI.bungkusin(bm, t, s, o(LAPAK.x, LAPAK.z - 0.7, 0), { meja: v3(LAPAK.x + 0.1, 0.775, LAPAK.z), benda: null, bungkus: null }); diri(smp[0], LAPAK.x - 2.6 + 0.8 * s, LAPAK.z + 2.2, P / 2, t, "kalem"); smp[0].lihat(kp(bm)); },
    (s, u) => ({ p: v3(lerp(81.9, 80.9, ss(u)), 1.4, lerp(7.4, 6.6, ss(u))), l: v3(80.05, 1.0, 3.2), mm: 30, gg: 0.05 }));
  X("45 Eh, malah auto ludes!", { m: "cerah", isi: 1.6, set: { tahap: "kolam4", lapak: 18 }, teks: [GM(0.9, 9, "AUTO LUDES!", "#ffd21a")] }, (s, t) => { B.hemiS.visible = true; S.lapak.userData.n(Math.round(18 - 16 * ss(s / 2.0))); diri(bm, LAPAK.x, LAPAK.z - 0.7, 0, t, "girang"); GH.sodorUang(bm, t, (s * 1.3) % 1.2, o(LAPAK.x, LAPAK.z - 0.7, 0), { uang: B.bungkus });
      smp.forEach((k, i) => { const a = -0.9 + i * 0.6, x = LAPAK.x - Math.sin(a) * 0.85, z = LAPAK.z + 0.75 + 0.3 * (1 - Math.cos(a)); diri(k, x, z, had(x, z, LAPAK.x, LAPAK.z), t + i, "girang"); if (i % 2 === 0) tunjuk(k, "R", v3(LAPAK.x, 0.85, LAPAK.z), 0.8); }); },
    (s, u) => ({ p: v3(lerp(80.6, 81.0, ss(u)), lerp(2.3, 3.0, ss(u)), lerp(6.8, 8.6, ss(u))), l: v3(80, 0.85, 3.4), mm: lerp(28, 26, ss(u)), gg: 0.05 }));

  // ===== DEMO 5: naik + rekap + penutup =====
  const K8 = { tahap: "kolam8", azolla: 1, peneduh: 1 };
  X("46 Kolam ditambah jadi delapan (drone)", { set: K8, lele: () => leleSemua(8) }, (s, t) => { diri(bm, 8.0, -1.9, 0.3, t, "senang"); },
    (s, u) => ({ p: v3(lerp(6.5, 7.6, ss(u)), lerp(6.5, 10.5, ss(u)), lerp(4.2, 6.2, ss(u))), l: v3(7.8, 0, -2.8), mm: 30, gg: 0.05 }));
  X("47 Dua teman ikut kerja", { set: K8 }, (s, t) => { const W = wajanDi(); W.userData.goreng(t, 1); GH.ada(dn, "senang"); GI.goreng(dn, t, s, o(MASAK.x - 0.3, MASAK.z - 0.62, 0), { wajan: W.userData.wajan, sutil: B.sutil });
      GH.ada(rz, "senang"); GI.bungkusin(rz, t, s + 0.4, o(MASAK.x + 0.35, MASAK.z - 0.62, 0), { meja: v3(MASAK.x + 0.35, ATAS_M, MASAK.z - 0.1), benda: B.crispy, bungkus: B.bungkus });
      taruh(B.tumpukBk, MASAK.x + 0.32, ATAS_M, MASAK.z + 0.12).scale.setScalar(0.48); diri(bm, MASAK.x + 1.05, MASAK.z + 0.1, -1.4, t, "senang"); bm.lihat(kp(rz)); },
    orbit(v3(MASAK.x, 1.0, MASAK.z), 2.7, -0.45, 0.35, 1.55, 1.7, 30));
  X("48 Digaji per bungkus", { set: K8 }, (s, t) => { taruh(B.tumpukBk, MASAK.x + 0.32, ATAS_M, MASAK.z + 0.12).scale.setScalar(0.48); GH.ada(bm, "senang"); GH.sodorUang(bm, t, s, o(MASAK.x + 1.1, MASAK.z - 0.45, -P / 2 + 0.25), { uang: B.uang }); diri(rz, MASAK.x + 0.4, MASAK.z - 0.62, P / 2 - 0.2, t, "girang"); rz.lihat(B.uang.position); diri(dn, MASAK.x - 0.35, MASAK.z - 0.62, 0.4, t, "senang"); dn.lihat(kp(bm)); },
    (s, u) => ({ p: v3(MASAK.x + lerp(0.3, 0.5, ss(u)), 1.45, MASAK.z + 2.6), l: v3(MASAK.x + 0.55, 1.05, MASAK.z - 0.4), mm: 30, gg: 0.05 }));
  X("49 Panen kedua: lele gede 550 kilo", { set: K8 }, (s, t) => { taruh(B.timb, TB.x, 0, TB.z); B.timb.userData.isi(1); B.timb.userData.jarum(0.9); B.basket.forEach((b, i) => taruh(b, TB.x - 0.9 + i * 0.62, 0, TB.z + 1.25, (i - 1) * 0.15)); GH.ada(pg, "senang"); GI.bopong(pg, t, s, o(TB.x + 0.55, TB.z + 0.5, -1.3), { benda: B.leleBesar }); diri(bm, TB.x - 0.85, TB.z + 0.6, 1.2, t, "girang"); bm.lihat(B.timb.userData.basket.getWorldPosition(v3(0, 0, 0))); },
    (s, u) => ({ p: v3(lerp(0.4, 0.9, ss(u)), lerp(0.55, 0.75, ss(u)), TB.z + 3.3), l: v3(TB.x - 0.2, 0.85, TB.z + 0.6), mm: 28, gg: 0.05 }));
  X("50 Sebelas juta!", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.1, 9, "550 kg × Rp20.000 = <b>Rp11 juta</b>"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 1, ss(s / 0.8)); diBuku(bm, t, s); }, bukuDekat(-0.06, -0.05, 0.42, 0.32));
  X("51 Lima ratus bungkus crispy", { set: K8, sisip: true }, (s, t) => { taruh(B.tumpukBk, MASAK.x, ATAS_M, MASAK.z).scale.setScalar(1); B.tumpukBk.children.forEach((b) => (b.visible = true)); },
    (s, u) => ({ p: v3(MASAK.x + 0.1, lerp(1.15, 1.55, ss(u)), MASAK.z + lerp(0.55, 1.1, ss(u))), l: v3(MASAK.x, ATAS_M + 0.02, MASAK.z), mm: 32, gg: 0.03 }));
  X("52 Sebungkus sepuluh ribu", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.1, 9, "500 × Rp10.000"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 2, ss(s / 1.0)); diBuku(bm, t, s); }, bukuDekat(-0.06, 0.0, 0.4, 0.32));
  X("53 Tambah lima juta, cuan!", { w: "malam", m: "sorot", isi: 0.5, teks: [GM(0.1, 9, "+Rp5 juta", "#4aff7a")] }, (s, t) => { tulisBuku(BK.untung, 3, 1); GH.ada(bm, "girang"); GH.rentang(bm, t, s, o(meja.position.x, meja.position.z - 0.5, 0, TERAS)); },
    (s, u) => { const h = kp(bm); return { p: h.clone().add(v3(0.25, lerp(-0.25, -0.05, ss(u)), 1.5)), l: h.clone().add(v3(0, 0.05, 0)), mm: 34, gg: 0.06 }; });
  X("54 Dipotong biaya dan rugi", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [SIM()] }, (s, t) => { tulisBuku(BK.untung, 4, ss(s / 1.5)); diBuku(bm, t, s); }, bukuDekat(-0.02, 0.06, 0.48, 0.4, 30));
  X("55 Masih megang enam juta", { w: "malam", m: "sorot", isi: 0.45, sisip: true, teks: [GM(0.25, 9, "BERSIH Rp6 juta", "#4aff7a"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 5, ss(s / 0.6), ss((s - 0.5) / 0.6), true); diBuku(bm, t, s); }, bukuDekat(-0.04, 0.07, 0.36, 0.26));
  X("56 Bersih, no debat!", { w: "malam", m: "hangat", isi: 0.5 }, (s, t) => { tulisBuku(BK.untung, 5, 1, 1, true); GH.ada(bm, "girang"); GH.tulis(bm, t, 0.3, { meja, naik: TERAS }); B.pulpen.visible = false; GI.tepuk(bm, t, s, o(meja.position.x, meja.position.z - 0.6, 0, TERAS), { titik: buku.getWorldPosition(v3(0, 0, 0)).add(v3(-0.05, 0.02, 0)), s: "R" }); GH.tulis(bm, t, 0.3, { meja, naik: TERAS }); },
    keWajah(bm, 1.6, 1.35, 30, -0.3, -0.15));
  const KB = { tahap: "baru", azolla: 1, peneduh: 0 };
  X("57 Bangun garasi baru di sebelah kolam", { w: "senja", m: "hangat", set: KB }, (s, t) => { GH.ada(bm, "senang"); GI.tepuk(bm, t, s, o(7.95, 0.95, -P / 2 + 0.4), { titik: v3(7.42, 1.25, 0.52), s: "R" }); bm.lihat(v3(5.5, 2.6, -0.5)); },
    (s, u) => ({ p: v3(lerp(5.6, 5.9, ss(u)), 1.45, lerp(3.9, 3.6, ss(u))), l: v3(7.2, 1.35, -0.1), mm: 28, gg: 0.05 }));
  X("58 Atap lebar neduhin kolam azolla", { w: "senja", m: "hangat", set: KB }, (s, t) => { diri(bm, 6.7, 1.0, -0.3, t, "senang"); bm.lihat(v3(5.5, 2.7, -1)); },
    (s, u) => ({ p: v3(lerp(8.3, 8.6, ss(u)), lerp(1.0, 4.6, ss(u)), lerp(2.8, 3.8, ss(u))), l: v3(5.5, lerp(1.4, 0.6, ss(u)), -0.9), mm: 28, gg: 0.05 }));
  X("59 Sorenya Pak Darmo datang bawa ember", { w: "senja", m: "senja", set: KB }, (s, t) => { GH.ada(dm, "malu"); GI.jinjing(dm, s, Object.assign(o(-1.6, 6.3, had(-1.6, 6.3, 3.6, 1.4)), { jalan: true }), { benda: B.emDarmo }); },
    (s, u) => { const h = dm.root.position; return { p: v3(h.x + 2.0, 1.4, h.z - 1.5), l: v3(h.x, 1.05, h.z), mm: 32, gg: 0.05 }; });
  X("60 Minta bibit lumut", { w: "senja", m: "hangat", set: KB }, (s, t) => { GH.ada(bm, "senang"); GI.serok(bm, t, s, o(5.2, -2.0, 0.15), { serok: B.serok, ke: v3(5.0, AZY(), -1.1), naik: 0.5 }); GH.ada(dm, "malu"); GI.jinjing(dm, t, o(7.3, -1.0, -P / 2 - 0.25), { benda: B.emDarmo }); dm.lihat(B.serok.localToWorld(B.serok.userData.mulut.clone())); },
    orbit(v3(6.2, 0.95, -1.2), 4.3, 0.0, 0.28, 1.6, 1.8, 30));

  SHOT.forEach((sh, i) => { const d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t; (sh.teks || []).forEach((x) => (x[1] = Math.min(x[1], d))); });
  // ---------- lipsinkron Pak Darmo (5–6) ----------
  const iA = 18, iZ = 26, BARIS = [];
  KATA.forEach((k, i) => { const siapa = i >= iA && i <= iZ ? "darmo" : "narator", q = BARIS[BARIS.length - 1]; if (q && q.siapa === siapa && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_IJO });
  let BUKIT = null; const cariBukit = () => { if (BUKIT !== null) return; BUKIT = false; scene.traverse((o) => { if (BUKIT || !o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b.max.x - b.min.x > 200 && b.max.y > 10 && b.max.y < 30) BUKIT = o; }); };   // bukit latar kerangka: disembunyikan di shot sekolah (x 80 = kaki bukit, gelap)
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; cariBukit(); if (BUKIT) BUKIT.visible = !/^4[45] /.test(sh.n || ""); a0(s, t); L.atur(sh.lele ? sh.lele() : []); L.update(t); S.update(t); const v = LS.visem(t, "darmo"); if (dm.root.visible) { dm.st.visem = v; if (v) dm.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}"
    + ".ov.gm{top:20%;font:italic 900 min(11vw,6.2vh) 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.lbl{top:16%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}";
  document.head.appendChild(css);
  const EFEK = [{ t: Tm[0] + 0.83, d: 0.55, jenis: "ledak", teks: "BRAK!", di: () => v3(3.3, 1.86, -2.75), geser: [0.05, -0.1], besar: 0.17 }, { t: Tm[41] + 1.15, d: 0.6, jenis: "ledak", teks: "KRIUK!", di: () => kp(bm).add(v3(0, -0.1, 0.1)), geser: [0.12, -0.05], besar: 0.15 }];
  K.mulai({ nama: "GotIjo", DUR, SHOT, KATA, EFEK, LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [30, 170],
    GRADE: { hook: { sat: 1.14, kon: 1.08, suhu: 0.05, exp: 0.6, vig: 0.26 }, cerah: { sat: 1.08, kon: 1.07, suhu: 0.04, exp: 0.5, vig: 0.26 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.52, vig: 0.28 }, panas: { sat: 1.02, kon: 1.1, suhu: 0.2, exp: 0.46, vig: 0.32 }, hujan: { sat: 0.86, kon: 1.05, suhu: -0.05, exp: 0.66, vig: 0.34 }, redup: { sat: 0.84, kon: 1.08, suhu: -0.03, exp: 0.54, vig: 0.38 }, malam: { sat: 0.9, kon: 1.06, suhu: -0.1, exp: 0.93, vig: 0.48 }, sedih: { sat: 0.75, kon: 1.06, suhu: -0.05, exp: 0.85, vig: 0.46 }, senja: { sat: 1.12, kon: 1.06, suhu: 0.14, exp: 0.62, vig: 0.3 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 0.5, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.55, vig: 0.22 } },
    KUNING: new Set(["BONGKAR", "GARASINYA,", "LELE,", "LUMUT.", "PAK", "DARMO,", "PELET,", "TUJUH", "JUTA", "MAHAL,", "RATUS", "CARA", "KEBUN", "PAKAN,", "GANGGANG", "UDARA.", "PROTEIN,", "LIPAT.", "AZOLLA.", "SEPERTIGA.", "KEMARAU,", "MERAH,", "MATI.", "GOSONG.", "SPANDUK", "IJO", "GACOR!", "KEHUJANAN", "HABIS.", "KULI", "PANEN", "PERTAMA!", "PENGEPUL.", "KECIL", "DITOLAK,", "ENAM", "RUGI", "SEJUTA.", "GORENG", "PLOT", "TWIST,", "KRIUK", "CRISPY,", "SEKOLAH.", "AUTO", "LUDES!", "DELAPAN.", "SEBELAS", "LIMA", "CUAN!", "BERSIH,", "NO", "DEBAT!", "GARASI", "BARU", "LEBAR,", "EMBER,", "BIBIT"]),
    reset(t, sh) { const mlm = sh && sh.w === "malam"; S.atur(Object.assign({}, K4, sh && sh.set)); buku.visible = true; bukuT.visible = true; mejaM.visible = true; B.tumpukBk.children.forEach((b) => (b.visible = true)); B.tumpukBk.scale.setScalar(1); B.tutupJok.scale.set(1, 1, 1);
      [B.azT, B.azR].forEach((b) => b.scale.setScalar(1)); B.serok.userData.isi(1); B.timb.userData.isi(1); Object.values(N).forEach((k) => { k.st.kedipManual = null; }); },
    setelahAksi() {}, awal: 0 });
  const GJ = window.GotIjo; GJ.SHOT = GJ.SHOT || SHOT; GJ.N = N; GJ.R = K.R; GJ.S = S; GJ.DUR = DUR;
})();
