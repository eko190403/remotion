/* MENU UMPAN v3 — 9:16, mode santai ala @siasat3d (14 Des 2026). Naskah: NASKAH.md v3 (14 paragraf, Uji Siasat 6/6). Waktu dikunci ke [paragraf, kata] dari kata-menu.js (VO Denas 97,96 dtk).
   Set = SetKampung.depanSekolah: gerobak Laras (−1,6; −2,85) menghadap jalan (+Z) · gerobak Ucok (2,6; 3,15) di seberang, menghadap −Z.
   Baris SEDANG dirahasiakan (papanMenu samar) sampai "Begitu ada menu sedang" (66%). Arsip: adegan_menu_v2_37shot_arsip.js, adegan_menu_v49shot_arsip.js.
   Dunia penjelas (jauh dari set): P0 timbangan · P1 tiga gelas · P2 kelas (tak dipakai di v3). */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.3, ambang: 1.4 } }), { T3, cl, ss, lerp, v3, scene, tk, kepala, RL, frontal, potret } = K;
  const P = Math.PI, GX = GerakX, GLu = GerakLucu, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));

  // ---------------- WAKTU KATA ----------------
  const KATA = window.KATA_MENU, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
  const T = (b, k) => { const L = BRS[b]; return L[cl(k || 0, 0, L.length - 1)][1]; }, TA = (b) => { const L = BRS[b]; return L[L.length - 1][2]; };

  // ---------------- SET ----------------
  const SK = SetKampung.depanSekolah(scene, v3(0, 0, 0), {}); SK.grup.name = "depan sekolah";
  const GA = SK.gerobak.laras, GU = SK.gerobak.ucok, menu = GA.userData.menu, MU = menu.userData, kaleng = GA.userData.kaleng, gel = GA.userData.gelas, radio = GU.userData.radio;
  GA.name = "gerobak Laras"; GU.name = "gerobak Ucok"; menu.name = "papan menu"; SK.grup.updateMatrixWorld(true);
  const KAL0 = kaleng.position.clone(), ZG = 0.55, PJ = ZG - 0.47, PB = ZG + 0.57;
  const LW = (G, x, y, z) => G.localToWorld(v3(x, y, z - ZG)), LA = (G, a) => a + G.rotation.y, atasMeja = (G, x, z) => G.localToWorld(v3(x, 0.785, z));
  const add = (o, n) => { if (n) o.name = n; scene.add(o); return o; };
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.8 : r }, ex || {}));
  const kvs = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.userData = { c, x: c.getContext("2d") }; return t; };
  const kotak = (w, h, d, m, p, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  // kalender di tiang sendiri, di kiri-depan gerobak Laras, menghadap jalan
  const KLD = v3(-3.2, 0, -2.3), KRY = 0.5;
  const tiangK = add(new T3.Mesh(new T3.CylinderGeometry(0.02, 0.02, 1.7, 8), M("#d8d8dc", 0.3, { metalness: 0.6 })), "tiang kalender"); tiangK.position.set(KLD.x, 0.85, KLD.z - 0.04);
  const kalender = add(PR.kalender({ lebar: 0.3, bulan: "DESEMBER", jelas: true, hari: 31 }), "kalender"); kalender.position.set(KLD.x, 1.28, KLD.z); kalender.rotation.y = KRY; kalender.updateMatrixWorld(true);
  const karung = add(PR.karungGula({ harga: "14.000", coret: "18.000" }), "karung gula"); karung.position.copy(LW(GA, -0.95, 0, PJ + 0.05)); karung.rotation.y = 0.3;   // di tanah, kiri-belakang gerobak

  // ---------------- TOKOH ----------------
  const laras = tk("laras"), bapak = tk("pak_es"), ucok = tk("bang_ucok"), a1 = tk("anak_sd1"), a2 = tk("anak_sd2"), a3 = tk("anak_topi"), a4 = tk("anak_hijau");
  laras.D.label = "Laras"; bapak.D.label = "Bapak"; ucok.D.label = "Bang Ucok"; a1.D.label = "Anak 1"; a2.D.label = "Anak 2"; a3.D.label = "Anak 3"; a4.D.label = "Anak 4";
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3 }),
    senyumTipis: Object.assign({}, E0, { senyum: 0.3, kelopak: 0.35, miring: 0.3 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    cemas: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, kelopak: 0.15, senyum: -0.25 }),
    serius: Object.assign({}, E0, { alis: 0.2, kelopak: 0.3, senyum: -0.15 }),
    capek: Object.assign({}, E0, { alis: -0.25, kelopak: 0.42, senyum: -0.2, buka: 0.22, pipi: 0.7 }),
    melongo: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.0, senyum: -0.1, buka: 0.45 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 }),
    malu: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, senyum: 0.6, lebar: 0.9, buka: 0.04, gigi: 1, kelopak: 0.25, pipi: 1 }),
    ngakak: Object.assign({}, E.senang, { senyum: 1, buka: 0.55, kelopak: 0.8 }),
    pamer: Object.assign({}, E.licik || E0, { senyum: 0.7, kelopak: 0.3, alis: 0.1 }),
    tahanTawa: Object.assign({}, E0, { senyum: 0.75, kelopak: 0.6, buka: 0.0, pipi: 1, alis: -0.1 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    kaget: Object.assign({}, E.kaget, { buka: 0.3 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI BERGERAK ----------------
  const jumbo = add(PR.gelasEs("jumbo"), "gelas jumbo"), kecilP = add(PR.gelasEs("kecil"), "gelas kecil"), sedang = add(PR.gelasEs("sedang", { isi: 0 }), "gelas pajangan"), jumboU = add(PR.gelasEs("jumbo", { sedotan: "#2a8ad8" }), "gelas Ucok");
  const kapur = add(new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 0.06, 8), M("#f4f1e4", 0.9)), "kapur");
  const lap = add(new T3.Mesh(new T3.BoxGeometry(0.12, 0.025, 0.08), M("#e8d84a", 0.95)), "lap");
  const txLembar = kvs(1024, 820, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8403a"; c.fillRect(0, 0, w, 70); const cw = w / 7, ch = (h - 70) / 5; c.strokeStyle = "#8a8070"; c.lineWidth = 5; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 78px Arial"; for (let i = 0; i < 35; i++) { const x = (i % 7) * cw, y = 70 + Math.floor(i / 7) * ch; c.strokeRect(x, y, cw, ch); if (i < 31) { c.fillStyle = i % 7 === 0 ? "#d8201a" : "#1e1e1e"; c.fillText(String(i + 1), x + cw / 2, y + ch / 2); } } });   // lembar sobek = halaman kalender (angka terbaca)
  const lembar = add(new T3.Mesh(new T3.PlaneGeometry(0.3, 0.24), M("#ffffff", 0.8, { side: T3.DoubleSide, map: txLembar })), "lembar kalender");
  // coretan 3 tanggal (pengganti robek bulanan untuk "3 hari") + spidol Bapak
  const CORET = [9, 10, 11].map((d) => { const g = new T3.Group(), p = kalender.userData.kotak(d), L = kalender.userData.cw * 0.95, m = M("#d8201a", 0.5); g.position.set(p.x, p.y, 0.0125); const a = new T3.Mesh(new T3.BoxGeometry(L, 0.0045, 0.002), m), b = a.clone(); a.rotation.z = 0.85; b.rotation.z = -0.85; g.add(a, b); g.userData = { a, b }; g.visible = false; kalender.add(g); return g; });
  const spidol = add(new T3.Group(), "spidol"); { const bd = new T3.Mesh(new T3.CylinderGeometry(0.007, 0.007, 0.09, 10), M("#1e1e24", 0.5)); bd.rotation.x = Math.PI / 2; bd.position.z = -0.05; spidol.add(bd); const tp = new T3.Mesh(new T3.CylinderGeometry(0.003, 0.006, 0.012, 8), M("#d8201a", 0.5)); tp.rotation.x = -Math.PI / 2; tp.position.z = -0.003; spidol.add(tp); const cp = new T3.Mesh(new T3.CylinderGeometry(0.0075, 0.0075, 0.02, 10), M("#d8201a", 0.5)); cp.rotation.x = Math.PI / 2; cp.position.z = -0.09; spidol.add(cp); }
  function coret(t) { CORET.forEach((g) => (g.visible = false)); }   // v3: coretan 3 hari tak dipakai
  // kaleng penuh: uang & koin menyembul di atas bibir kaleng + beberapa koin tumpah di meja
  const tumpuk = new T3.Group(); kaleng.add(tumpuk); { const R = kaleng.userData.R, H = kaleng.userData.H, W8 = ["#4a9ac8", "#e88a3a", "#7ac860", "#c8505a", "#9a6ac8"]; let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 48; i++) { const r = Math.sqrt(rr()) * R * 0.92, a = rr() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, y = H - 0.012 + 0.055 * (1 - (r / R) ** 2) * (0.55 + 0.45 * rr()); const n = new T3.Mesh(new T3.BoxGeometry(0.072, 0.003, 0.035), M(W8[i % 5], 0.8)); n.position.set(x, y, z); n.rotation.set((rr() - 0.5) * 0.7, rr() * 6.283, (rr() - 0.5) * 0.7); tumpuk.add(n); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, n = new T3.Mesh(new T3.BoxGeometry(0.072, 0.003, 0.035), M(W8[i % 5], 0.8)); n.position.set(Math.cos(a) * R * 0.55, H + 0.035, Math.sin(a) * R * 0.55); n.rotation.set(1.15, -a + 1.57, 0.2); tumpuk.add(n); }
    for (let i = 0; i < 30; i++) { const r = Math.sqrt(rr()) * R * 0.85, a = rr() * 6.283, c = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.003, 16), M(i % 3 ? "#d8b040" : "#c8ccd4", 0.3, { metalness: 0.8 })); c.position.set(Math.cos(a) * r, H - 0.005 + 0.06 * (1 - (r / R) ** 2), Math.sin(a) * r); c.rotation.set((rr() - 0.5) * 0.8, 0, (rr() - 0.5) * 0.8); tumpuk.add(c); }
    for (let i = 0; i < 7; i++) { const a = 0.4 + i * 0.35 + rr() * 0.2, r = R + 0.02 + rr() * 0.05, c = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.003, 16), M(i % 2 ? "#d8b040" : "#c8ccd4", 0.3, { metalness: 0.8 })); c.position.set(Math.cos(a) * r, 0.0016 + (i === 3 ? 0.003 : 0), Math.sin(a) * r); tumpuk.add(c); } }
  const esBatu = add(new T3.Mesh(new T3.BoxGeometry(0.035, 0.03, 0.035), M("#f4fbff", 0.1, { transparent: true, opacity: 0.8 })), "es batu");
  const tetes = []; for (let i = 0; i < 3; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.016, 10, 8), new T3.MeshStandardMaterial({ color: 0x9ad8ff, roughness: 0.05, transparent: true, opacity: 0.85 })); m.scale.y = 1.5; add(m, "keringat"); tetes.push(m); }
  const papanU = add(PR.papanMenu({ baris: [["KECIL", "3.000"], ["JUMBO", "6.000"]] }), "papan Ucok");
  const not = []; for (let i = 0; i < 3; i++) { const tx = kvs(128, 128, (x) => { x.fillStyle = "#1a1a1a"; x.font = "900 110px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(i % 2 ? "♫" : "♪", 64, 64); });
    const m = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true })); m.scale.setScalar(0.09); add(m, "not"); not.push(m); }
  // ---------------- v3: properti Ucok (salinan menu, gelas sedang, jajaran jumbo, kaleng) ----------------
  const menuU = GU.userData.menu, kalU = GU.userData.kaleng, KALU0 = kalU.position.clone();
  const papanU3 = PR.papanMenu({ baris: [["KECIL", "3.000"], ["SEDANG", "4.000"], ["JUMBO", "6.000"]] }); papanU3.name = "papan Ucok (salinan)"; GU.add(papanU3);
  papanU3.position.copy(menuU.position); papanU3.rotation.copy(menuU.rotation); papanU3.scale.copy(menuU.scale); const MU3 = papanU3.userData;
  const sedangU = [], kosongU = [], jumboRowU = [];
  for (let i = 0; i < 6; i++) { const x = -0.36 + i * 0.085;
    const f = PR.gelasEs("sedang", { sedotan: "#2a8ad8" }); f.position.set(x, 0.785, 0.14); f.name = "gelas sedang Ucok"; GU.add(f); sedangU.push(f);
    const e = PR.gelasEs("sedang", { sedotan: "#2a8ad8", isi: 0 }); e.position.set(x, 0.785, 0.14); e.rotation.z = i % 3 === 1 ? 1.4 : 0; if (i % 3 === 1) e.position.y += 0.03; e.name = "gelas sedang Ucok kosong"; GU.add(e); kosongU.push(e); }
  for (let i = 0; i < 5; i++) { const j = PR.gelasEs("jumbo", { sedotan: "#2a8ad8" }); j.position.set(0.12 + i * 0.075, 0.785, 0.02 - (i % 2) * 0.07); j.name = "jumbo Ucok utuh"; GU.add(j); jumboRowU.push(j); }
  // anak tambahan untuk kerumunan di gerobak Ucok
  const a5 = tk("anak_ketua"), a6 = tk("anak_biru"), a7 = tk("anak_oranye"), a8 = tk("anak_sd1");
  a5.D.label = "Anak 5"; a6.D.label = "Anak 6"; a7.D.label = "Anak 7"; a8.D.label = "Anak 8";
  const BENDA = [jumbo, kecilP, sedang, jumboU, kapur, lap, lembar, spidol, esBatu, ...tetes, papanU, ...not];
  let NEMPEL = [];
  let SAMAR = true, SAMAR_U = true; const MUset = (o) => MU.set(SAMAR ? Object.assign({ samar: { 1: 0.45 } }, o) : o);   // baris SEDANG Laras dirahasiakan

  // ---------------- DUNIA PENJELAS ----------------
  const P0 = v3(60, 0, 0), P1 = v3(75, 0, 0), P2 = v3(100, 0, 0);
  function ruang(pos, atas, bawah, lantai, r) {
    r = r || 7; const g = new T3.Group(); g.position.copy(pos); scene.add(g);
    const tx = kvs(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, atas); gr.addColorStop(0.55, bawah); gr.addColorStop(1, bawah); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const bola = new T3.Mesh(new T3.SphereGeometry(r, 40, 24), new T3.MeshBasicMaterial({ map: tx, side: T3.BackSide, fog: false })); bola.castShadow = false; bola.name = "latar penjelas"; g.add(bola);
    const l = new T3.Mesh(new T3.CircleGeometry(r, 48), M(lantai, 0.85)); l.rotation.x = -P / 2; l.position.y = 0.001; l.receiveShadow = true; l.name = "lantai penjelas"; g.add(l);
    const sor = new T3.Mesh(new T3.CircleGeometry(1.6, 40), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, fog: false })); sor.rotation.x = -P / 2; sor.position.y = 0.004; g.add(sor);
    return g; }
  const label3 = (s, w, warna) => { const tx = kvs(512, 220, (c) => { c.font = "900 150px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 22; c.strokeStyle = "#1a1020"; c.strokeText(s, 256, 115); c.fillStyle = warna || "#ffd84a"; c.fillText(s, 256, 115); });
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true, depthTest: false, fog: false })); sp.scale.set(w || 0.5, (w || 0.5) * 220 / 512, 1); sp.renderOrder = 5; return sp; };
  // P0 · timbangan: gelas kecil (kiri) / sedang (kiri, ganti) vs jumbo (kanan)
  ruang(P0, "#2a1450", "#6a3a8a", "#3a2050");
  const TB = PR.timbangan(); TB.position.copy(P0); TB.name = "timbangan"; scene.add(TB);
  const SKL = 2.4, gK = PR.gelasEs("kecil"), gS = PR.gelasEs("sedang"), gJ = PR.gelasEs("jumbo"); [gK, gS, gJ].forEach((g) => g.scale.setScalar(SKL));
  TB.userData.taruh("L", gK); TB.userData.taruh("L", gS); TB.userData.taruh("R", gJ);
  const hK = label3("3.000"), hS = label3("5.500"), hJ = label3("6.000"); hK.position.set(0, -0.583 + 0.2 * SKL + 0.2, 0); hS.position.set(0, -0.583 + 0.135 * SKL + 0.2, 0); hJ.position.set(0, -0.583 + 0.185 * SKL + 0.2, 0);
  TB.userData.pk.L.add(hK, hS); TB.userData.pk.R.add(hJ); hK.position.y = -0.583 + 0.1 * SKL + 0.2;
  const kilau = new T3.Sprite(new T3.SpriteMaterial({ map: kvs(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(255,250,210,1)"); g.addColorStop(0.35, "rgba(255,220,120,.6)"); g.addColorStop(1, "rgba(255,200,80,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false }));
  kilau.scale.setScalar(0.9); TB.userData.pk.R.add(kilau); kilau.position.set(0, -0.3, 0);
  // P1 · tiga gelas di alas: sedang mendorong jumbo maju lalu mundur ke bayangan
  ruang(P1, "#2a1450", "#6a3a8a", "#3a2050");
  const ALAS = new T3.Group(); ALAS.position.copy(P1); scene.add(ALAS); kotak(2.0, 0.5, 0.9, M("#f2ead8", 0.6), ALAS, 0, 0.25, 0).name = "alas";
  const G3 = { k: PR.gelasEs("kecil"), s: PR.gelasEs("sedang"), j: PR.gelasEs("jumbo") }; Object.values(G3).forEach((g) => { g.scale.setScalar(SKL); ALAS.add(g); });
  const lb3 = { k: label3("3.000", 0.42), s: label3("5.500", 0.42), j: label3("6.000", 0.42) }; Object.values(lb3).forEach((l) => ALAS.add(l));
  const kilau2 = kilau.clone(); kilau2.material = kilau.material.clone(); ALAS.add(kilau2); kilau2.scale.setScalar(1.3);
  const susunTiga = (dorong, mundur) => { const sx = -0.62, jx = 0.62; G3.k.position.set(sx, 0.5, 0); G3.s.position.set(0, 0.5, 0.1 * dorong - 0.42 * mundur); G3.j.position.set(jx, 0.5, 0.22 * dorong);
    lb3.k.position.set(sx, 0.5 + 0.1 * SKL + 0.2, 0); lb3.s.position.copy(G3.s.position).add(v3(0, 0.135 * SKL + 0.2, 0)); lb3.j.position.copy(G3.j.position).add(v3(0, 0.185 * SKL + 0.2, 0)); lb3.s.material.opacity = 1 - 0.75 * mundur;
    kilau2.position.copy(G3.j.position).add(v3(0, 0.25, -0.15)); kilau2.material.opacity = dorong; };
  // P2 · kelas: 100 kursi + papan tulis
  ruang(P2, "#0e2240", "#2a5a8a", "#22344a", 8);
  const KELAS = new T3.Group(); KELAS.position.copy(P2); scene.add(KELAS); const KURSI = [];
  { const kaki = M("#3a4252", 0.6); let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, urut = [];
    for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, m = M("#7a8aa8", 0.6, { emissive: new T3.Color(0, 0, 0) }), g = new T3.Group(); g.position.set(-2.25 + c * 0.5, 0, -1.6 + r * 0.42); KELAS.add(g);
      kotak(0.3, 0.04, 0.28, m, g, 0, 0.38, 0); kotak(0.3, 0.3, 0.04, m, g, 0, 0.55, -0.13); kotak(0.04, 0.36, 0.04, kaki, g, -0.12, 0.18, 0.1); kotak(0.04, 0.36, 0.04, kaki, g, 0.12, 0.18, 0.1); kotak(0.04, 0.36, 0.04, kaki, g, -0.12, 0.18, -0.1); kotak(0.04, 0.36, 0.04, kaki, g, 0.12, 0.18, -0.1);
      KURSI.push(m); urut.push([rn(), i]); }
    urut.sort((a, b) => a[0] - b[0]); KELAS.userData.urut = urut.map((x) => x[1]); }
  const nyalakan = (n) => { const U = KELAS.userData.urut; KURSI.forEach((m) => { m.emissive.setRGB(0, 0, 0); m.color.set("#7a8aa8").convertSRGBToLinear(); }); for (let j = 0; j < Math.round(n); j++) { const m = KURSI[U[j]]; m.color.set("#ffd84a").convertSRGBToLinear(); m.emissive.setRGB(0.9, 0.62, 0.08); } };
  const txPT = kvs(1024, 512, () => {}), PT = new T3.Mesh(new T3.PlaneGeometry(3.6, 1.8), new T3.MeshStandardMaterial({ map: txPT, roughness: 0.9 })); PT.position.set(0, 1.75, -2.6); PT.name = "papan tulis"; KELAS.add(PT); kotak(3.75, 1.95, 0.05, M("#8a5a32", 0.6), KELAS, 0, 1.75, -2.63);
  let kPT = ""; function papanTulis(mode, sorot) { const kk = mode + "|" + (sorot || 0).toFixed(2); if (kk === kPT) return; kPT = kk; const c = txPT.userData.x;
    c.fillStyle = "#23392f"; c.fillRect(0, 0, 1024, 512); c.font = "900 62px 'Comic Sans MS',Arial"; c.fillStyle = "#ffd84a"; c.textAlign = "center"; c.fillText(mode === 0 ? "100 MAHASISWA" : mode === 1 ? "TANPA UMPAN" : "PAKAI UMPAN", 512, 84);
    const B = mode === 0 ? [] : mode === 1 ? [["PAKET MURAH", "68"], ["PAKET MAHAL", "32"]] : [["PAKET MURAH", "16"], ["UMPAN", "0"], ["PAKET MAHAL", "84"]];
    c.font = "900 66px 'Comic Sans MS',Arial"; B.forEach(([n, h], i) => { const y = 200 + i * (B.length === 2 ? 130 : 105); c.fillStyle = n === "PAKET MAHAL" ? "#ffd84a" : "#f4f1e4"; c.textAlign = "left"; c.fillText(n, 110, y); c.textAlign = "right"; c.fillText(h, 920, y);
      if (n === "UMPAN" && sorot > 0) { c.strokeStyle = `rgba(255,90,70,${sorot})`; c.lineWidth = 10; c.beginPath(); c.ellipse(512, y - 22, 440, 58, 0, 0, P * 2); c.stroke(); } });
    if (mode === 0) { c.font = "800 56px 'Comic Sans MS',Arial"; c.fillStyle = "#f4f1e4"; c.fillText("pilih paket langganan:", 512, 250); c.fillText("MURAH atau MAHAL?", 512, 340); }
    txPT.needsUpdate = true; }
  papanTulis(0);

  // ---------------- PEMBANTU ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0.001) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => { if ((kuat == null ? 1 : kuat) <= 0.001) return; k.genggamBatang(s, titik, arah, hadap, pole || kutubBawah(k, s), kuat == null ? 1 : kuat); };
  const diam = (k, t, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); k.root.updateMatrixWorld(true); };
  const diamL = (k, t, G, x, z, a) => { const p = LW(G, x, 0, z); diam(k, t, p.x, p.z, LA(G, a || 0)); };
  const jalan = (k, s, x, z, a, gaya) => { k.root.visible = true; Gerak.jalan(k, s, { asal: [x, z], arah: a, gaya: gaya || "santai" }); k.root.updateMatrixWorld(true); };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  const cs = (p0, l0, mm, p1, l1, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...(p1 || p0)), ss(u)), l: v3(...l0).lerp(v3(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: gg == null ? 0.08 : gg });
  // kamera lab (gerobak di z ZG) -> dunia gerobak G; dorong = fraksi maju ke target selama shot
  const camG = (G, p, l, mm, dorong, mm1) => { const A = LW(G, ...p), B = LW(G, ...l), A1 = A.clone().lerp(B, dorong == null ? 0.12 : dorong); return cs(A.toArray(), B.toArray(), mm, A1.toArray(), null, mm1); };
  // kamera lab (tokoh di asal menghadap +Z) -> tokoh di (x, z) arah a
  const LT = (x, z, a) => (px, py, pz) => v3(px, py, pz).applyAxisAngle(v3(0, 1, 0), a).add(v3(x, 0, z));
  const camT = (x, z, a, p, l, mm, dorong, mm1) => { const f = LT(x, z, a), A = f(...p), B = f(...l), A1 = A.clone().lerp(B, dorong == null ? 0.12 : dorong); return cs(A.toArray(), B.toArray(), mm, A1.toArray(), null, mm1); };
  const keringat = (k, u) => { const kp = RL(k, 0, 1.62, 0.05); tetes.forEach((m, j) => { const f = (u * 0.8 + j * 0.33) % 1; m.visible = true; m.position.copy(kp).add(AK(k, 1, 0, 0).multiplyScalar((j - 1) * 0.12)).add(v3(0, 0.05 - f * 0.25, 0)).add(AK(k, 0, 0, 1).multiplyScalar(0.14)); m.material.opacity = 0.85 * (1 - f); }); };
  const menuW = (i) => menu.localToWorld(MU.titikBaris(i == null ? 1 : i).clone());
  const nM = () => v3(0, 0, 1).applyQuaternion(menu.getWorldQuaternion(new T3.Quaternion())), sMn = () => v3(1, 0, 0).applyQuaternion(menu.getWorldQuaternion(new T3.Quaternion()));
  // kamera frontal ke papan menu, baris i (dorong pelan)
  const camMenu = (i, tinggi, tinggi1, yaw) => (s, u) => { const n = nM(), a = Math.atan2(n.x, n.z) + (yaw || 0); return frontal(menuW(i), { tinggi, tinggi1, yaw: a, naik: 0.08, mm: 50 })(s, u); };
  // kamera samping papan: wajah tokoh yang jongkok menulis/menghapus (dari sisi luar papan)
  const camSisi = (k) => (s, u) => { const h = kpl(k), f = AK(k, 0, 0, 1).setY(0).normalize(), c = h.clone().addScaledVector(f, 1.05).add(v3(0, 0.95, 0)); return { p: c.lerp(h, 0.1 * ss(u)), l: h.clone().add(v3(0, -0.12, 0)), mm: 30, gg: 0.06 }; };   // intip dari balik papan: wajah penulis/penghapus terlihat
  // tokoh latar: Bapak berdiri di samping Laras
  const bapakSamping = (t, e) => { diamL(bapak, t, GA, -0.5, PJ - 0.02, 0.25); bapak.lihat(RL(bapak, 0, 1.3, 2)); ekspresi(bapak, e || "kalem"); };
  const larasJaga = (t, e, ke) => { diamL(laras, t, GA, 0.05, PJ, 0); laras.lihat(ke || RL(laras, 0, 1.2, 2)); ekspresi(laras, e || "senyum"); };
  const ANAK = [a1, a2, a3, a4];
  const antre = (t, n, mulai) => { for (let j = mulai || 0; j < n; j++) { const p = LW(GA, -0.55 - 0.42 * (j - (mulai || 0)), 0, PB + 0.15 + 0.22 * (j - (mulai || 0))); diam(ANAK[j], t + j, p.x, p.z, LA(GA, P - 0.25)); ANAK[j].lihat(menuW(1)); ekspresi(ANAK[j], "senang"); } };

  // ---------------- KARTU GERAK (gerak-menu.js) DI TITIK SET ----------------
  // G1 · Laras mengambil gelas dari rak, menyodorkan; anak meraih (uk "jumbo" | "kecil")
  function g1(t, u, ak, uk) {
    ak = ak || a1; uk = uk || "jumbo"; const G = GA, gp = uk === "jumbo" ? jumbo : kecilP, rx = uk === "jumbo" ? 0.17 : -0.11;
    diamL(laras, t, G, 0.05, PJ, 0); diamL(ak, t, G, -0.05, PB, P);
    const sodor = seg(u, 0.8, 1.5), lepas = seg(u, 2.0, 2.3), A = atasMeja(G, rx, -0.06), B = LW(G, 0.02, 0.93, ZG + 0.06), C = LW(G, -0.02, 0.86, ZG + 0.3);
    gel[uk].visible = u < 0.8; gp.visible = u >= 0.8; gp.position.copy(u < 2.0 ? A.clone().lerp(B, sodor) : B.clone().lerp(C, seg(u, 2.0, 2.6))); gp.rotation.set(0, 0, 0); gp.updateMatrixWorld(true);
    const tg = gp.localToWorld(v3(0, gp.userData.tinggi * 0.45, 0));
    genggam(laras, "R", u < 0.8 ? A.clone().add(v3(0, 0.08, 0)) : tg, v3(0, 1, 0), AK(laras, 0, 0, 1), kutubBawah(laras, "R"), seg(u, 0.1, 0.4) * (1 - lepas));
    genggam(ak, "L", tg, v3(0, 1, 0), AK(ak, 0, 0, 1), kutubBawah(ak, "L"), seg(u, 1.3, 1.7));
    laras.lihat(u < 0.8 ? A : RL(ak, 0, 1.0, 0)); ak.lihat(u < 2.2 ? tg : RL(laras, 0, 1.2, 0)); ekspresi(laras, "senyum"); ekspresi(ak, "senang");
  }
  // G2 · Bapak mengangkat kaleng, menggoyang, melongok isinya, cemas
  function g2(t, u) {
    diamL(bapak, t, GA, 0.0, PJ, 0); kaleng.userData.isi(0.12);
    const angkat = seg(u, 0.3, 0.9), goyang = u > 1.0 && u < 2.6 ? Math.sin(u * 22) * 0.04 * seg(u, 1.0, 1.2) * (1 - seg(u, 2.4, 2.6)) : 0;
    const pk = atasMeja(GA, 0.47, 0.02).lerp(RL(bapak, 0, 1.18, 0.34), angkat).add(AK(bapak, 1, 0, 0).multiplyScalar(goyang)); kaleng.position.copy(GA.worldToLocal(pk.clone())); kaleng.rotation.set(0.5 * seg(u, 2.6, 3.0), 0, goyang * 3); kaleng.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(bapak, s, kaleng.localToWorld(v3(sx * 0.09, 0.07, 0)), v3(0, 1, 0).applyQuaternion(kaleng.getWorldQuaternion(new T3.Quaternion())), AK(bapak, -sx, 0, 0), kutubBawah(bapak, s), seg(u, 0.1, 0.35));
    bapak.lihat(kaleng.localToWorld(v3(0, 0.08, 0))); ekspresi(bapak, "kalem", "cemas", (u - 1.0) / 0.6); if (u > 2.8) bapak.st.simbolMulut = "gelombang";
  }
  // G3 · Bapak (kiri-depan gerobak) menunjuk kalender; Laras di balik gerobak menoleh, cemas
  const BPK = [-2.63, -2.09];
  function g3(t, u) {   // Bapak di balik gerobak (kiri Laras), badan ke Laras; menatap Laras serius, mengangguk tegas; Laras cemas
    diamL(bapak, t, GA, -0.55, PJ, 0.75); bapak.lihat(kpl(laras)); ekspresi(bapak, "kalem", "serius", (u - 0.2) / 0.4); bapak.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin((u - 0.6) * 7)) * seg(u, 0.6, 0.8) * (1 - seg(u, 1.6, 1.8));
    diamL(laras, t, GA, 0.25, PJ, -0.7); laras.lihat(kpl(bapak)); ekspresi(laras, "kalem", "cemas", (u - 0.8) / 0.6); if (u > 1.5) laras.st.simbolMulut = "gelombang";
  }
  // G4 · Laras di sisi papan, menulis baris tengah kiri→kanan (k = 0..1 dari tulis)
  function g4(t, u, k0, k1) {
    menu.updateMatrixWorld(true); const tulis = lerp(k0 == null ? 0 : k0, k1 == null ? 1 : k1, seg(u, 0.4, 0.95)); MUset({ tulis: { 1: tulis } });
    const kiri = menu.localToWorld(v3(-0.24, MU.titikBaris(1).y, 0.03)), kanan = menu.localToWorld(v3(0.24, MU.titikBaris(1).y, 0.03)), ujung = kiri.clone().lerp(kanan, tulis).add(v3(0, 0.012 * Math.sin(u * 30) * (tulis > 0 && tulis < 1 ? 1 : 0), 0));
    const mp = menu.getWorldPosition(v3()), n = nM(), sM = sMn(), pos = mp.clone().addScaledVector(n, 0.48).addScaledVector(sM, 0.42), ar = Math.atan2(-n.x, -n.z) + 0.45;
    GX.jongkokRaih(laras, t, { asal: [pos.x, pos.z], arah: ar, turun: 0.18, target: ujung, raih: seg(u, 0.0, 0.25), s: "R", bentuk: "genggam", lihat: ujung }); laras.root.visible = true; laras.root.updateMatrixWorld(true);
    kapur.visible = true; NEMPEL.push([laras, "R", kapur, { geser: [0, -0.07, 0.02], putar: [P / 2, 0, 0] }]); ekspresi(laras, "fokus");
  }
  // G5 · Laras menaruh 1 gelas sedang di ujung depan meja (pajangan), senyum tipis
  function g5(t, u) {
    diamL(laras, t, GA, 0.0, PJ, 0); const A = LW(GA, -0.35, 0.6, PJ + 0.25), B = atasMeja(GA, -0.12, 0.17), k = seg(u, 0.4, 1.7), p = A.clone().lerp(B, k); p.y += 0.12 * Math.sin(k * P); sedang.position.copy(p); sedang.visible = true; sedang.updateMatrixWorld(true);
    genggam(laras, "R", sedang.localToWorld(v3(0, 0.07, 0)), v3(0, 1, 0), AK(laras, 0, 0, 1), kutubBawah(laras, "R"), seg(u, 0.1, 0.4) * (1 - seg(u, 2.1, 2.5)));
    laras.lihat(u < 2.4 ? sedang.position.clone().add(v3(0, 0.07, 0)) : RL(laras, 0.4, 1.2, 2.5)); ekspresi(laras, u < 2.4 ? "fokus" : campur("fokus", "senyumTipis", (u - 2.4) / 0.4));
  }
  // G6 · Ucok (di samping gerobaknya, sisi jalan) terbahak terbungkuk, lalu menegak & menunjuk ke seberang
  const UC = (() => { const p = LW(GU, -0.95, 0, PB - 0.05); return [p.x, p.z]; })(), UA = LA(GU, 0);
  function g6(t, u) {
    ucok.root.visible = true;
    if (u < 2.3) { GLu.terbungkuk(ucok, t, u, { asal: UC, arah: UA }); ucok.root.updateMatrixWorld(true); ucok.st.simbolMata = u > 0.4 ? "tawa" : null; ekspresi(ucok, "ngakak"); }
    else { GLu.tunjuk(ucok, t, u - 2.3, { asal: UC, arah: UA, s: "R" }); ucok.root.updateMatrixWorld(true); ucok.tangan("R", "santai", "tunjuk", 1); ucok.lihat(RL(ucok, 0, 1.4, 2.5)); ekspresi(ucok, "pamer"); }
  }
  // G7 · Bapak mengelap keringat (punggung tangan), menyipit ke langit
  function g7(t, u, x, z, a) {
    bapak.root.visible = true; GX.gestur(bapak, t, "pelipis", seg(u, 0.3, 0.8) * (1 - seg(u, 2.6, 3.0)), { asal: [x, z], arah: a, u, s: "R" }); bapak.root.updateMatrixWorld(true);
    bapak.J.kepala.rotation.x -= 0.22 * seg(u, 1.0, 1.6); bapak.lihat(u < 1.0 ? RL(bapak, 0, 1.4, 2.5) : RL(bapak, 0.4, 3.2, 1.2)); ekspresi(bapak, "capek"); if (u > 1.2) bapak.st.simbolMata = "garis"; keringat(bapak, u);
  }
  // G8 · Bapak di sisi papan, lap menghapus baris tengah bolak-balik
  function g8(t, u, k0, k1) {
    menu.updateMatrixWorld(true); const hapus = lerp(k0 == null ? 0 : k0, k1 == null ? 1 : k1, seg(u, 0.4, 0.95)); MUset({ hapus: { 1: hapus } });
    const kiri = menu.localToWorld(v3(-0.25, MU.titikBaris(1).y, 0.04)), kanan = menu.localToWorld(v3(0.25, MU.titikBaris(1).y, 0.04)), ujung = kiri.clone().lerp(kanan, hapus).add(menu.localToWorld(v3(0.06 * Math.sin(u * 16), 0.025 * Math.cos(u * 16), 0)).sub(menu.localToWorld(v3(0, 0, 0))));
    const mp = menu.getWorldPosition(v3()), n = nM(), sM = sMn(), pos = mp.clone().addScaledVector(n, 0.52).addScaledVector(sM, 0.45), ar = Math.atan2(-n.x, -n.z) + 0.45;
    GX.jongkokRaih(bapak, t, { asal: [pos.x, pos.z], arah: ar, turun: 0.25, target: ujung, raih: seg(u, 0.0, 0.25), s: "R", bentuk: "genggam", lihat: ujung }); bapak.root.visible = true; bapak.root.updateMatrixWorld(true);
    lap.visible = true; NEMPEL.push([bapak, "R", lap, { geser: [0, -0.06, 0.04], putar: [0, 0, 0] }]); ekspresi(bapak, "serius");
  }
  // G9 · Ucok di balik gerobaknya: (a) gelas jumbo diangkat tinggi, (b) es batu, (c) tekan radio -> not
  function g9(t, u) {
    diamL(ucok, t, GU, 0.0, PJ, 0); GU.userData.gelas.jumbo.visible = false;
    const naik = seg(u, 0.2, 0.6) * (1 - seg(u, 1.1, 1.4)), pg = atasMeja(GU, 0.17, -0.06).lerp(RL(ucok, -0.18, 1.62, 0.32), naik); jumboU.position.copy(pg); jumboU.visible = true; jumboU.updateMatrixWorld(true);
    genggam(ucok, "R", jumboU.localToWorld(v3(0, 0.08, 0)), v3(0, 1, 0), AK(ucok, 0, 0, 1), kutubBawah(ucok, "R"), seg(u, 0.05, 0.25) * (1 - seg(u, 1.3, 1.5)));
    if (u > 1.4 && u < 2.6) { const jt = seg(u, 1.9, 2.2), atas = jumboU.localToWorld(v3(0, 0.2, 0)), tg = RL(ucok, 0.12, 1.15, 0.38); esBatu.visible = true; esBatu.position.copy(u < 1.9 ? tg : tg.clone().lerp(atas, jt)); esBatu.rotation.set(u * 5, u * 3, 0);
      telapak(ucok, "L", u < 1.9 ? tg.clone().add(v3(0, 0.03, 0)) : tg.clone().add(v3(0, 0.05, 0)), AK(ucok, 0, 0, 1), AK(ucok, 0, -1, 0), u < 1.9 ? "genggam" : "buka", kutub(ucok, "L"), seg(u, 1.4, 1.6) * (1 - seg(u, 2.3, 2.6))); }
    const tekan = seg(u, 2.8, 3.0), rp = radio.localToWorld(v3(0, 0.15, 0.03)); if (u > 2.6) telapak(ucok, "L", rp.clone().add(v3(0, 0.03 * (1 - tekan), 0)), AK(ucok, 0, -0.6, 1), AK(ucok, 0, -1, 0.3), "tunjuk", kutub(ucok, "L"), seg(u, 2.6, 2.8), 0.1);
    if (u > 3.0) not.forEach((n, j) => { const f = ((u - 3.0) * 0.9 + j * 0.33) % 1; n.visible = true; n.position.copy(radio.localToWorld(v3((j - 1) * 0.08, 0.15 + f * 0.35, 0.05))); n.material.opacity = 1 - f; });
    ucok.lihat(u < 1.4 ? jumboU.position.clone().add(v3(0, 0.1, 0)) : u < 2.6 ? jumboU.position : radio.getWorldPosition(v3())); ekspresi(ucok, u < 1.4 ? "pamer" : "serius");
  }
  // G10 · Ucok menatap seberang, rahang jatuh, mata spiral
  function g10(t, u) { ucok.root.visible = true; GX.gestur(ucok, t, "melongo", seg(u, 0.3, 0.7), { asal: UC, arah: UA, u }); ucok.root.updateMatrixWorld(true); ucok.lihat(RL(ucok, 0.6, 1.2, 3)); ekspresi(ucok, "kalem", "melongo", (u - 0.3) / 0.3); if (u > 0.9) ucok.st.simbolMata = "pusing"; }
  // G11 · Bapak merobek lembar kalender, lembar jatuh berayun, senyum lega
  const BRK = (() => { const o = v3(0.4, 0, 0.46).applyAxisAngle(v3(0, 1, 0), KRY); return [KLD.x + o.x, KLD.z + o.z]; })();
  function g11(t, u, berulang) {
    diam(bapak, t, BRK[0], BRK[1], -0.45 + KRY); const uu = berulang ? (u % 1.0) * 2.2 + 0.9 : u;
    const robek = seg(uu, 1.2, 1.6), jatuh = Math.max(0, uu - 1.6), atas = kalender.localToWorld(v3(0, 0.25, 0.015)), q = kalender.getWorldQuaternion(new T3.Quaternion());
    lembar.visible = true; lembar.quaternion.copy(q);
    if (uu < 1.6) { lembar.position.copy(kalender.localToWorld(v3(0, 0.13 - 0.04 * robek, 0.013))); lembar.rotateX(-0.5 * robek); }
    else { lembar.position.copy(atas).add(v3(0, -0.1 - jatuh * 0.55, 0)).add(v3(0.1 * Math.sin(jatuh * 5), 0, 0).applyQuaternion(q)).add(v3(0, 0, 0.12 + jatuh * 0.1).applyQuaternion(q)); lembar.rotateX(-1.2 + 0.4 * Math.sin(jatuh * 6)); lembar.rotateY(0.6 * jatuh); }
    lembar.updateMatrixWorld(true); const tp = lembar.localToWorld(v3(0.08, 0.1, 0.01));
    if (uu < 1.75) genggam(bapak, "R", tp, AK(bapak, 1, 0, 0), AK(bapak, 0, 0, 1), kutub(bapak, "R"), seg(uu, 0.5, 1.0));
    bapak.lihat(u < 2.0 || berulang ? kalender.position : RL(bapak, 0.3, 1.3, 2.5)); ekspresi(bapak, berulang ? "capek" : u < 2.0 ? "fokus" : campur("fokus", "senyum", (u - 2.0) / 0.5)); if (!berulang && u > 2.6) bapak.st.simbolMata = "lengkung";
  }
  // G14 · Bapak mencoret 3 tanggal berturut-turut dengan spidol merah (pengganti robek bulanan)
  function g14(t, s) {
    diam(bapak, t, BRK[0], BRK[1], -0.45 + KRY); kalender.updateMatrixWorld(true);
    const k = Math.min(2, Math.max(0, Math.floor((s - 0.05) / 0.27))), f = Math.min(1, Math.max(0, (s - 0.05 - k * 0.27) / 0.24)), p = kalender.userData.kotak(9 + k), L = kalender.userData.cw * 0.36;
    const q = f < 0.45 ? f / 0.45 : (f - 0.5) / 0.45, a = f < 0.45 ? [-L, -L * 0.85, L, L * 0.85] : [L, -L * 0.85, -L, L * 0.85], qq = Math.min(1, Math.max(0, q));
    const tip = kalender.localToWorld(v3(p.x + lerp(a[0], a[2], qq), p.y + lerp(a[1], a[3], qq), 0.016)), nrm = v3(0, 0, 1).applyQuaternion(kalender.getWorldQuaternion(new T3.Quaternion()));
    spidol.visible = true; spidol.position.copy(tip).addScaledVector(nrm, 0.004); spidol.lookAt(tip.clone().addScaledVector(nrm, -1)); spidol.updateMatrixWorld(true);
    genggam(bapak, "R", tip.clone().addScaledVector(nrm, 0.085), AK(bapak, 1, 0, 0), nrm.clone().negate(), kutub(bapak, "R"), 1);
    bapak.lihat(tip); ekspresi(bapak, "capek");
  }
  // G12 · anak menunjuk gelas pajangan; Laras menggeser gelas ke belakang, senyum tipis
  function g12(t, u) {
    diamL(laras, t, GA, 0.0, PJ, 0); const geser = seg(u, 1.6, 2.3), ps = atasMeja(GA, -0.12, 0.17).lerp(atasMeja(GA, -0.22, -0.12), geser); sedang.visible = true; sedang.position.copy(ps); sedang.updateMatrixWorld(true);
    const ap = LW(GA, -0.05, 0, PB + 0.15); a3.root.visible = true; GLu.tunjuk(a3, t, Math.max(0, u - 0.2), { asal: [ap.x, ap.z], arah: LA(GA, P), ke: sedang.position.clone().add(v3(0, 0.5, 0)), s: "R" }); a3.root.updateMatrixWorld(true); a3.tangan("R", "santai", "tunjuk", 1); a3.lihat(u < 2.4 ? sedang.position : kpl(laras)); ekspresi(a3, "senang");
    if (u > 1.4 && u < 2.6) telapak(laras, "R", sedang.localToWorld(v3(0, 0.07, 0.05)), AK(laras, 0, 0, -1), AK(laras, 0, 1, 0), "buka", kutubBawah(laras, "R"), seg(u, 1.4, 1.6) * (1 - seg(u, 2.3, 2.6)), 0.06);
    laras.lihat(u < 2.5 ? sedang.position : kpl(a3)); ekspresi(laras, u < 2.5 ? "kalem" : "senyumTipis");
  }
  // G13 · Ucok berjalan membawa papan di pinggang (u = detik jalan), nyengir malu
  function g13(t, u, x, z, a, tB) {
    ucok.root.visible = true; Gerak.jalanBerhenti(ucok, u, { tBerhenti: tB == null ? 2.0 : tB, gaya: "santai", asal: [x, z], arah: a }); ucok.root.updateMatrixWorld(true);
    const pp = RL(ucok, 0, 0.32, 0.36); papanU.visible = true; papanU.position.copy(pp); papanU.quaternion.copy(ucok.root.quaternion); papanU.rotateX(-0.12); papanU.scale.setScalar(0.85); papanU.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(ucok, s, papanU.localToWorld(v3(sx * 0.3, 0.7, 0.0)), AK(ucok, 0, 1, 0), AK(ucok, 0, 0, 1), kutubBawah(ucok, s), 1);
  }

  // ---------------- v3: aksi baru ----------------
  // GE · Laras berdiri di sisi papan, telapak mengelus tulisan "ES TEH" (tulisan tangan almarhumah Ibu), sendu
  function gElus(t, u) {
    menu.updateMatrixWorld(true); const n = nM(), sM = sMn(), mp = menu.getWorldPosition(v3()), pos = mp.clone().addScaledVector(n, 0.3).addScaledVector(sM, -0.5), ar = Math.atan2(n.x, n.z) - 0.45;
    diam(laras, t, pos.x, pos.z, ar); const hy = MU.H - (118 / 800) * MU.H, ujung = menu.localToWorld(v3(-0.1 + 0.1 * (0.5 - 0.5 * Math.cos(u * 1.7)), hy, 0.1));
    telapak(laras, "L", ujung, v3(0, 1, 0).addScaledVector(sM, 0.5), n, "buka", kutub(laras, "L"), seg(u, 0.1, 0.6), 0.07);
    laras.lihat(ujung); ekspresi(laras, campur("kalem", "cemas", 0.35));
  }

  // HOOK · anak berdiri di sisi kanan papan, jarinya menunjuk baris yang dikaburkan (gerak di detik pertama)
  function tunjukHook(t, s) {
    menu.updateMatrixWorld(true); const n = nM(), sM = sMn(), mp = menu.getWorldPosition(v3()), pos = mp.clone().addScaledVector(n, 0.26).addScaledVector(sM, 0.62);
    const ketuk = s > 0.6 ? Math.max(0, Math.sin((s - 0.6) * 12)) * Math.exp(-(s - 0.6) * 1.2) : 0;
    const tg = menuW(1).addScaledVector(sM, 0.24).addScaledVector(n, 0.07 + 0.04 * ketuk), ar = Math.atan2(tg.x - pos.x, tg.z - pos.z);
    diam(a3, t, pos.x, pos.z, ar); a3.root.updateMatrixWorld(true);
    const jari = tg.clone().sub(kpl(a3)).setY(0).normalize();
    telapak(a3, "R", tg, jari, v3(0, 1, 0), "tunjuk", kutub(a3, "R"), seg(s, 0.05, 0.45), 0.07); a3.tangan("R", "santai", "tunjuk", 1);
    a3.lihat(tg); ekspresi(a3, "heran");
  }
  // HOOK v3.1 · kerumunan anak di depan gerobak Laras; pergi = detik sejak baris dihapus (<0: masih antre) -> balik badan satu per satu, pergi
  const KH = [a5, a6, a7, a8, a1, a2], KH4 = [a5, a6, a7, a8];
  function kerumunanA(t, pergi, daftar) {
    menu.updateMatrixWorld(true); const n = nM(), sM = sMn(), mp = menu.getWorldPosition(v3()), hadap = Math.atan2(-n.x, -n.z);
    (daftar || KH).forEach((k, j) => { const r = j % 2, c = Math.floor(j / 2), p = mp.clone().addScaledVector(n, 1.3 + r * 0.38).addScaledVector(sM, -0.9 + c * 0.45 + r * 0.2), tj = pergi - j * 0.16;
      if (tj > 0) { const ke = c < 1 ? sM.clone().negate() : sM; k.root.visible = true; Gerak.jalanBerhenti(k, tj, { tBerhenti: 9, gaya: "santai", asal: [p.x, p.z], arah: Math.atan2(ke.x, ke.z) + (r ? 0.25 : -0.1) }); k.root.updateMatrixWorld(true); ekspresi(k, "kalem"); }
      else { k.root.visible = true; diam(k, t + j * 0.7, p.x, p.z, hadap + (c - 1) * 0.2); k.lihat(menuW(1)); ekspresi(k, j % 3 ? "senang" : "kalem"); } });
  }
  // kamera hook: depan papan, agak tinggi (kepala anak di bawah papan)
  const camHook = (jarak, naik, geser, mm, dorong) => (s, u) => { const n = nM(), sM = sMn(), b = menuW(1), l = b.clone().add(v3(0, -0.02, 0)).addScaledVector(sM, geser * 0.5), p = b.clone().addScaledVector(n, jarak).addScaledVector(sM, geser).add(v3(0, naik, 0)); return { p: p.lerp(l, dorong * ss(u)), l, mm, gg: 0.05 }; };
  // GT · tokoh k jongkok di sisi papan p (group papanMenu), menulis baris i (kapur) — umum untuk Ucok menyalin
  function gTulis(k, p, P3, t, u, i, k0, k1) {
    p.updateMatrixWorld(true); const tulis = lerp(k0 == null ? 0 : k0, k1 == null ? 1 : k1, seg(u, 0.4, 0.95)); P3.set({ tulis: { [i]: tulis }, samar: SAMAR_U ? { 1: 0.45 } : {} });
    const q = p.getWorldQuaternion(new T3.Quaternion()), n = v3(0, 0, 1).applyQuaternion(q), sM = v3(1, 0, 0).applyQuaternion(q), ty = P3.titikBaris(i).y;
    const kiri = p.localToWorld(v3(-0.24, ty, 0.03)), kanan = p.localToWorld(v3(0.24, ty, 0.03)), ujung = kiri.clone().lerp(kanan, tulis).add(v3(0, 0.012 * Math.sin(u * 30) * (tulis > 0 && tulis < 1 ? 1 : 0), 0));
    const mp = p.getWorldPosition(v3()), pos = mp.clone().addScaledVector(n, 0.5).addScaledVector(sM, 0.42), ar = Math.atan2(-n.x, -n.z) + 0.45;
    GX.jongkokRaih(k, t, { asal: [pos.x, pos.z], arah: ar, turun: 0.2, target: ujung, raih: seg(u, 0.0, 0.25), s: "R", bentuk: "genggam", lihat: ujung }); k.root.visible = true; k.root.updateMatrixWorld(true);
    kapur.visible = true; NEMPEL.push([k, "R", kapur, { geser: [0, -0.07, 0.02], putar: [P / 2, 0, 0] }]);
  }
  // GU2 · Ucok mengangkat kalengnya, menggoyang: ringan; melongo
  function gKalU(t, u) {
    diamL(ucok, t, GU, 0.0, PJ, 0); kalU.userData.isi(0.06);
    const angkat = seg(u, 0.3, 0.9), goyang = u > 1.0 && u < 2.4 ? Math.sin(u * 22) * 0.045 * seg(u, 1.0, 1.2) * (1 - seg(u, 2.2, 2.4)) : 0;
    const pk = atasMeja(GU, 0.47, 0.02).lerp(RL(ucok, 0, 0.95, 0.42), angkat).add(AK(ucok, 1, 0, 0).multiplyScalar(goyang)); kalU.position.copy(GU.worldToLocal(pk.clone())); kalU.rotation.set(0.5 * seg(u, 2.4, 2.8), 0, goyang * 3); kalU.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) genggam(ucok, s, kalU.localToWorld(v3(sx * 0.09, 0.07, 0)), v3(0, 1, 0).applyQuaternion(kalU.getWorldQuaternion(new T3.Quaternion())), AK(ucok, -sx, 0, 0), kutubBawah(ucok, s), seg(u, 0.1, 0.35));
    ucok.lihat(kalU.localToWorld(v3(0, 0.08, 0))); ekspresi(ucok, "kalem", "melongo", (u - 1.6) / 0.5); if (u > 2.2) ucok.st.simbolMata = "pusing";
  }
  // kerumunan 8 anak di depan gerobak Ucok, menghadap Ucok
  const ANAK8 = [a1, a2, a3, a4, a5, a6, a7, a8];
  function kerumunanU(t) { ANAK8.forEach((k, j) => { const r = Math.floor(j / 4), c = j % 4, p = LW(GU, -0.62 + c * 0.4 + r * 0.2, 0, PB + 0.12 + r * 0.42); diam(k, t + j * 0.7, p.x, p.z, LA(GU, P + (c - 1.5) * 0.12)); k.root.position.y += 0.05 * Math.max(0, Math.sin(t * 8 + j * 1.9)); k.root.updateMatrixWorld(true); k.lihat(RL(ucok, 0, 1.3, 0)); ekspresi(k, j % 3 ? "senang" : "kalem");
    if (j === 1 || j === 6) { k.tangan("R", "santai", "tunjuk", 1); k.ik("tanganR", k.root.localToWorld(v3(-0.12, 1.0 + 0.04 * Math.sin(t * 5 + j), 0.45)), k.root.localToWorld(v3(-0.8, 0.6, -0.4))); } }); }

  // ---------------- teks ----------------
  const css = document.createElement("style"); css.textContent = `.ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}
    .ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul{font-size:min(9vw,5vh)!important}.ov.judul.kecil{top:7%!important;font-size:min(7.5vw,4.2vh)!important}.ov.judul.sumber{top:auto!important;bottom:13%!important;font-size:min(4.4vw,2.5vh)!important;color:#fff;font-weight:800}.ov.judul.angka{top:4.5%!important;font-size:min(19vw,10.5vh)!important;line-height:.95;color:#ffd21a}.ov.judul.angka small{display:block;font-size:.3em;color:#fff;letter-spacing:.02em}
    .ov.ov.ov.sub{bottom:29%!important;font-size:min(6.6vw,3.7vh)!important}.pil{display:none!important}
    .ov.label{font-family:'Poppins','Segoe UI',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:none;top:12%}`; document.head.appendChild(css);
  const kecil = (a, b, h) => [a, b, h, "judul kecil"];

  // ---------------- SHOT ----------------
  const S = "siang", MLM = "malam", SJ = "senja", UNG = "senjaUngu", PG = "pagi";
  const camL1 = (d) => camG(GA, [1.25, 1.6, 2.05], [0.0, 0.92, 0.45], 30, d);   // G1 lab
  const camHapus = (dx, dz, dy, mm) => (s, u) => { const n = nM(), sM = sMn(), mp = menuW(1), c = mp.clone().addScaledVector(n, dz).addScaledVector(sM, dx).add(v3(0, dy, 0)), l = mp.clone().addScaledVector(sM, 0.3).addScaledVector(n, 0.25); return cs(c.toArray(), l.toArray(), mm, c.clone().lerp(l, 0.14).toArray())(s, u); };
  const LN = 0.95;   // luncur pelan (mode santai ala @siasat3d, 14 Des)
  const camGU = (d) => camG(GU, [1.75, 1.38, 1.95], [-0.15, 1.14, 0.1], 30, d == null ? 0.12 : d);   // sudut Ucok di gerobaknya: tiang payung di samping wajah (lolos 14 Des)
  const SHOT = [
    // 1 "Di gerobak Laras, ada satu menu yang nggak pernah dibeli siapa pun. Tapi tiap dihapus, gerobaknya sepi."
    { t: 0.0, n: "01 HOOK papan menu: baris tengah disorot, tulisannya DIRAHASIAKAN (kabur)", w: S, m: "cerah", sisip: true, tanpaSub: true, teks: [[0.0, T(1, 12) - 0.05, "Menu ini<br>NGGAK PERNAH dibeli.", "judul"]], menu: (s) => ({ sorot: 1, kedip: 0.5 + 0.5 * Math.sin(s * 9) }),
      a(s, t) { larasJaga(t); tunjukHook(t, s); kerumunanA(t, -1); }, c: camHook(3.0, 1.55, 0.2, 40, 0.12) },
    { t: T(1, 12), n: "02a LEBAR Bapak menghapus baris; antrean bubar", w: S, m: "cerah", lebar: true, sisip: true, tanpaSub: true, teks: [[0.0, T(2, 0) - T(1, 12), "Tapi kalau dihapus…<br>SEPI.", "judul"]],
      a(s, t) { g8(t, 0.4 + s * 0.8); larasJaga(t, s > 0.5 ? "cemas" : "senyum"); kerumunanA(t, t - (T(1, 14) + 0.25)); }, c: camHook(3.4, 1.5, -0.95, 28, 0.04) },
    { t: T(1, 15) + 0.55, n: "02b ORANG gerobak sepi: Laras sendirian, cemas (luncur pelan)", luncur: LN, w: S, m: "redup", subjek: () => laras, tanpaSub: true, teks: [[0.0, T(2, 0) - T(1, 15) - 0.55, "Tapi kalau dihapus…<br>SEPI.", "judul"]], kal: 0.06, menu: () => ({ hapus: { 1: 1 } }),
      a(s, t) { larasJaga(t, "cemas"); laras.st.simbolMulut = "gelombang"; kerumunanA(t, t - (T(1, 14) + 0.25)); }, c: camG(GA, [0.5, 1.35, 2.6], [0.0, 1.0, 0.3], 28, 0.12) },
    // 2 "Gerobak itu peninggalan almarhumah Ibu. Kata Bapak, kalau akhir bulan masih sepi, gerobaknya dijual."
    { t: T(2, 0), n: "03 ORANG Laras mengelus tulisan ES TEH (tulisan tangan Ibu), sendu", luncur: false, w: S, m: "hangat", subjek: () => laras, kal: 0.1,
      a(s, t) { gElus(t, s); }, c: (s, u) => { const h = kpl(laras), n = nM(), sM = sMn(), c0 = h.clone().addScaledVector(n, 1.35).addScaledVector(sM, 0.05).add(v3(0, 0.02, 0)), l = h.clone().lerp(menu.localToWorld(v3(-0.15, MU.H * 0.85, 0)), 0.35); return { p: c0.lerp(l, 0.12 * ss(u)), l, mm: 32, gg: 0.06 }; } },
    { t: T(2, 5), n: "04 ORANG Bapak menatap Laras serius; Laras cemas (satu bingkai)", luncur: false, w: S, m: "redup", subjek: () => bapak, kal: 0.1, teks: [kecil(T(2, 12) - T(2, 5), T(3, 0) - T(2, 5), "sepi = gerobak dijual")],
      a(s, t) { g3(t, 0.3 + s * 0.7); }, c: camG(GA, [-0.1, 1.4, 1.9], [-0.15, 1.15, 0.1], 30, 0.2) },
    // 3 "Malamnya, Laras nambah satu baris di papan. Gelasnya cuma satu. Dipajang, nggak pernah diisi."
    { t: T(3, 0), n: "05 LEBAR malam: Laras jongkok menulis di papan (tulisan tak terbaca)", w: MLM, m: "malam", lebar: true, subjek: () => laras, luncur: false,
      a(s, t) { g4(t, 0.2 + s * 0.45, 0, 1); }, c: cs([1.3, 2.2, 1.6], [-0.6, 0.6, -2.6], 26, [0.7, 1.8, 0.8], [-0.6, 0.6, -2.6], 28) },
    { t: T(3, 7), n: "06 ORANG Laras menaruh satu gelas sedang (pajangan)", w: MLM, m: "malam", subjek: () => laras, teks: [kecil(T(3, 10) - T(3, 7), T(4, 0) - T(3, 7), "cuma 1 · dipajang")],
      a(s, t) { g5(t, 0.4 + s * 0.9); }, c: camG(GA, [0.7, 1.15, 2.0], [-0.05, 0.92, 0.3], 30, 0.2) },
    // 4 "Bang Ucok, penjual seberang, ngakak. 'Ras, ini jualan apa museum?'"
    { t: T(4, 0), n: "07 LEBAR siang: kamera menyeberang jalan ke gerobak Ucok (jembatan)", w: S, m: "cerah", lebar: true, subjek: () => ucok, luncur: false,
      a(s, t) { diamL(ucok, t, GU, -0.95, PB - 0.05, 0); ucok.lihat(RL(ucok, 0, 1.3, 3)); ekspresi(ucok, "senyum"); }, c: cs([-0.6, 1.55, -1.6], [3.3, 1.1, 3.0], 26, [1.0, 1.5, 0.2], [3.4, 1.15, 2.6], 30) },
    { t: T(4, 3), n: "08 ORANG Ucok terbahak, lalu menegak menunjuk: \"jualan apa museum?\"", luncur: false, w: S, m: "cerah", subjek: () => ucok, bicara: () => ucok,
      a(s, t) { const d = T(4, 5) - 0.15 - T(4, 3); g6(t, s < d ? 0.2 + s * (2.1 / d) : 2.3 + (s - d) * 0.8); }, c: camT(UC[0], UC[1], UA, [0.25, 1.3, 2.6], [0, 1.15, 0], 30, 0.2) },
    // 5 "Besoknya, ada anak yang nunjuk gelas itu. Kata Laras, 'Habis.' 'Habis kok dipajang, Ras?'"
    { t: T(5, 0), n: "09 ORANG anak menunjuk gelas pajangan; Laras menggesernya: \"Habis.\"", luncur: false, w: S, m: "cerah", subjek: () => laras, bicara: () => laras, kal: 0.25,
      a(s, t) { g12(t, 0.1 + s * 0.48); }, c: camG(GA, [0.85, 1.32, 2.15], [-0.15, 1.02, 0.25], 30, 0.18) },
    { t: T(5, 10) - 0.12, n: "10 ORANG Ucok nyeletuk dari seberang: \"Habis kok dipajang, Ras?\"", luncur: false, w: S, m: "cerah", bicara: () => ucok,
      a(s, t) { g6(t, 2.6 + s * 0.6); ekspresi(ucok, "pamer"); }, c: camT(UC[0], UC[1], UA, [-0.3, 1.35, 2.0], [0, 1.25, 0], 30, 0.15) },
    // 6 "Tapi anehnya, yang laris malah jumbo. Yang paling mahal."
    { t: T(6, 0), n: "11 LEBAR anak-anak antre; jumbo berpindah tangan; Bapak heran", luncur: false, w: S, m: "cerah", subjek: () => laras, kal: 0.45,
      a(s, t) { g1(t, 0.4 + s * 0.8, a1); antre(t, 4, 1); bapakSamping(t, "heran"); kerumunanA(t, -1, KH4); }, c: camG(GA, [-1.3, 1.6, 2.7], [-0.1, 0.95, 0.5], 26, 0.18) },
    // 7 "Bapak nggak percaya. Barisnya dia hapus. Besoknya, semua balik beli kecil. Ditulis lagi, jumbo laris lagi."
    { t: T(7, 0), n: "12 ORANG Bapak menghapus baris (dari samping)", luncur: false, w: S, m: "cerah", subjek: () => bapak,
      a(s, t) { g8(t, 0.2 + s * 0.45); }, c: camHapus(1.7, 0.55, 0.3, 32) },
    { t: T(7, 6), n: "13 ORANG gerobak redup: anak-anak ambil gelas kecil", luncur: false, w: S, m: "redup", subjek: () => laras, menu: () => ({ hapus: { 1: 1 } }), kal: 0.18,
      a(s, t) { g1(t, 0.4 + s * 0.9, a2, "kecil"); antre(t, 2, 0); a2.root.visible = true; }, c: camL1(0.15) },
    { t: T(7, 11), n: "14 ORANG baris ditulis lagi, jumbo laris lagi; Bapak garuk kepala", luncur: false, w: S, m: "cerah", subjek: () => laras, kal: 0.5,
      a(s, t) { g1(t, 0.4 + s * 0.9, a4); antre(t, 3, 0); a4.root.visible = true; kerumunanA(t, -1, KH4); diamL(bapak, t, GA, -0.5, PJ - 0.02, 0.25); GX.gestur(bapak, t, "garuk", seg(s, 0.3, 0.8), { asal: [bapak.root.position.x, bapak.root.position.z], arah: bapak.root.rotation.y, u: s, s: "R" }); bapak.root.updateMatrixWorld(true); bapak.lihat(menuW(1)); ekspresi(bapak, "heran"); },
      c: camG(GA, [-0.6, 1.45, 2.3], [-0.1, 0.95, 0.4], 30, 0.18) },
    // 8 "Bang Ucok penasaran. Malam-malam, baris itu dia salin ke gerobaknya. Bedanya, gelasnya diisi semua. Harganya dimurahin."
    { t: T(8, 0), n: "15 ORANG malam: Ucok mengintip papan Laras dari gerobaknya", w: MLM, m: "malam", subjek: () => ucok, luncur: false,
      a(s, t) { diamL(ucok, t, GU, 0.25, PJ, 0.15); ucok.lihat(menuW(1)); ekspresi(ucok, "heran"); ucok.J.kepala.rotation.z += 0.12 * seg(s, 0.2, 0.7); }, c: camG(GU, [1.9, 1.45, 1.85], [0.1, 1.3, 0.1], 30, 0.15) },
    { t: T(8, 3), n: "16 ORANG Ucok jongkok menyalin baris ke papannya (tak terbaca)", w: MLM, m: "malam", subjek: () => ucok, luncur: false,
      a(s, t) { gTulis(ucok, papanU3, MU3, t, s / 2.6, 1, 0, 1); ekspresi(ucok, "fokus"); }, c: (s, u) => { papanU3.updateMatrixWorld(true); const q = papanU3.getWorldQuaternion(new T3.Quaternion()), n = v3(0, 0, 1).applyQuaternion(q), sm = v3(1, 0, 0).applyQuaternion(q), r = papanU3.localToWorld(MU3.titikBaris(1).clone()), l = r.clone().lerp(kpl(ucok), 0.35), p = r.clone().addScaledVector(n, 1.45).addScaledVector(sm, -0.55).add(v3(0, 0.2, 0)); return { p: p.lerp(l, 0.1 * ss(u)), l, mm: 30, gg: 0.06 }; } },
    { t: T(8, 10), n: "17 ORANG Ucok menjajarkan gelas sedang, semua diisi", w: MLM, m: "malam", subjek: () => ucok, luncur: false,
      a(s, t) { diamL(ucok, t, GU, 0.0, PJ, 0); ucok.lihat(atasMeja(GU, -0.1, 0.14)); ekspresi(ucok, "pamer"); }, c: camGU(0.12) },
    // 9 "Besoknya, gerobak Ucok diserbu satu sekolah. Semua beli menu baru. Jumbonya nggak ada yang nyentuh. Sorenya, kalengnya malah makin ringan."
    { t: T(9, 0), n: "18 LEBAR siang: kerumunan anak di gerobak Ucok (bukti publik)", w: S, m: "cerah", lebar: true, subjek: () => ucok, luncur: false,
      a(s, t) { kerumunanU(t); diamL(ucok, t, GU, 0.0, PJ, 0); ucok.lihat(RL(ucok, 0, 1.0, 1.5)); ekspresi(ucok, "nyengir"); larasJaga(t, "senyumTipis", RL(laras, 0, 1.2, 3)); },
      c: cs([0.9, 1.9, -0.4], [2.6, 0.95, 2.4], 26, [1.3, 1.75, 0.3], [2.6, 0.95, 2.5], 28) },
    { t: T(9, 6), n: "19 BARANG jajaran jumbo Ucok utuh, rak sedang kosong", w: S, m: "cerah", sisip: true, luncur: false, teks: [kecil(T(9, 10) - T(9, 6), T(9, 15) - T(9, 6), "jumbo: 0")],
      a(s, t) { }, c: frontal(() => GU.localToWorld(v3(0.27, 0.9, 0.0)), { tinggi: 0.55, tinggi1: 0.45, yaw: Math.atan2(v3(0, 0, 1).applyQuaternion(GU.quaternion).x, v3(0, 0, 1).applyQuaternion(GU.quaternion).z) + 0.3, naik: 0.18, mm: 50 }) },
    { t: T(9, 15), n: "20 ORANG sore: Ucok menggoyang kalengnya, ringan; melongo", w: SJ, m: "hangat", subjek: () => ucok, luncur: false, teks: [kecil(1.0, T(10, 0) - T(9, 15), "laris… tapi tekor")],
      a(s, t) { gKalU(t, 0.2 + s * 1.05); }, c: camG(GU, [0.95, 1.3, 2.0], [0.1, 1.12, 0.0], 30, 0.16) },
    // 10 "Jadi gini. Jumbo harganya dua kali yang kecil. Kerasa mahal. Begitu ada menu sedang yang cuma beda gopek, jumbo tiba-tiba kerasa untung."
    { t: T(10, 0), n: "21 PENJELAS timbangan kecil vs jumbo: jumbo turun berat, mahal", w: UNG, m: "ungu", sisip: true, luncur: false,
      tb: (s) => { const d = T(10, 8) - T(10, 0); return s < d ? -0.3 * seg(s, 1.2, 2.2) : -0.3 - 0.06 * Math.exp(-(s - d) * 3) * Math.sin((s - d) * 14); }, teks: [kecil(T(10, 8) - T(10, 0), T(10, 10) - T(10, 0), "×2 = MAHAL")],
      a(s, t) { }, c: cs([P0.x + 0.1, 1.25, 3.4], [P0.x, 0.85, 0], 30, [P0.x + 0.35, 1.05, 2.6], [P0.x + 0.2, 0.78, 0], 30) },
    { t: T(10, 10), n: "22 PENJELAS gelas SEDANG masuk: +gopek dapat jumbo -> jumbo melambung, kilau: untung", w: UNG, m: "ungu", sisip: true, ganti: true, kilau: 1,
      tb: (s) => { const d = T(10, 18) - T(10, 10); return s < d ? lerp(-0.3, -0.05, seg(s, 0.3, 1.6)) : lerp(-0.05, 0.12, seg(s - d, 0.0, 0.35)) + 0.03 * Math.exp(-(s - d) * 4) * Math.sin((s - d) * 16); },
      teks: [kecil(T(10, 15) - T(10, 10), T(10, 18) - T(10, 10), "+gopek = JUMBO"), kecil(T(10, 18) - T(10, 10) + 0.05, T(11, 0) - T(10, 10), "kok UNTUNG?")],
      a(s, t) { }, c: cs([P0.x - 0.1, 1.15, 3.6], [P0.x, 0.85, 0], 28, [P0.x + 0.35, 1.1, 2.5], [P0.x + 0.25, 0.95, 0], 30) },
    // 11 "Menu sedang itu bukan buat dijual. Tugasnya cuma bikin jumbo kelihatan murah. Namanya efek umpan."
    { t: T(11, 0), n: "23 PENJELAS tiga gelas: sedang mendorong jumbo maju, lalu mundur ke bayangan", luncur: false, w: UNG, m: "ungu", sisip: true, tiga: (s) => [seg(s, 1.6, 2.6), seg(s, 3.0, 4.2)], teks: [kecil(0.2, T(11, 6) - T(11, 0), "bukan buat dijual"), kecil(T(11, 6) - T(11, 0), T(11, 12) - T(11, 0), "tugasnya: bikin jumbo murah")],
      a(s, t) { }, c: cs([P1.x, 1.35, 3.0], [P1.x, 0.8, 0], 30, [P1.x + 0.1, 1.15, 2.5], [P1.x + 0.1, 0.85, 0], 30) },
    { t: T(11, 12), n: "24 PENJELAS label EFEK UMPAN", w: UNG, m: "ungu", sisip: true, tiga: () => [1, 1], label: [0.1, T(12, 0) - T(11, 12) - 0.05], labelTeks: "EFEK UMPAN<small>(decoy effect)</small>",
      a(s, t) { }, c: cs([P1.x - 0.2, 1.1, 2.8], [P1.x, 0.85, 0], 30, [P1.x - 0.1, 1.05, 2.4]) },
    // 12 "Makanya gelasnya cuma satu. Makanya jawabannya selalu 'habis'. Umpan yang kebeli, bukan umpan lagi. Umpan Ucok, habis dimakan."
    { t: T(12, 0), n: "25 BARANG gelas pajangan Laras sendirian (push-in pelan)", luncur: false, w: S, m: "hangat", sisip: true, kal: 0.6, teks: [kecil(0.2, T(12, 4) - T(12, 0), "cuma satu"), kecil(T(12, 4) - T(12, 0), T(12, 8) - T(12, 0), "selalu \"habis\"")],
      a(s, t) { larasJaga(t, "senyumTipis"); }, c: frontal(() => sedang.position.clone().add(v3(0, 0.08, 0)), { tinggi: 0.6, tinggi1: 0.42, yaw: 0.5, naik: 0.3, mm: 50 }) },
    { t: T(12, 8), n: "26 ORANG gelas sedang Ucok kosong semua, papan salinan; Ucok garuk kepala", luncur: false, w: SJ, m: "hangat", subjek: () => ucok, teks: [kecil(0.1, T(12, 14) - T(12, 8), "Laras 5.500 = umpan<br>Ucok 4.000 = kebeli"), kecil(T(12, 14) - T(12, 8), T(13, 0) - T(12, 8), "umpannya dimakan<br>untung tipis banget")],
      a(s, t) { diamL(ucok, t, GU, 0.25, PJ, 0); GX.gestur(ucok, t, "garuk", seg(s, 0.4, 0.9), { asal: [ucok.root.position.x, ucok.root.position.z], arah: ucok.root.rotation.y, u: s, s: "R" }); ucok.root.updateMatrixWorld(true); ucok.lihat(s < 1.4 ? atasMeja(GU, -0.25, 0.14) : papanU3.localToWorld(MU3.titikBaris(1).clone())); ekspresi(ucok, "heran"); }, c: camG(GU, [2.35, 1.45, 2.35], [-0.02, 1.0, 0.15], 30, 0.05) },
    // 13 "Akhir bulan, kaleng Bapak penuh. Gerobak Ibu batal dijual."
    { t: T(13, 0), n: "27 BARANG pagi: kaleng penuh", w: PG, m: "cerah", sisip: true, kal: 1, luncur: false,
      a(s, t) { larasJaga(t); }, c: frontal(() => kaleng.localToWorld(v3(0, 0.1, 0)), { tinggi: 0.55, tinggi1: 0.42, yaw: -0.25, naik: 0.35, mm: 50 }) },
    { t: T(13, 5), n: "28 ORANG Bapak merobek lembar kalender, senyum lega", w: PG, m: "cerah", subjek: () => bapak, kal: 1,
      a(s, t) { g11(t, 0.8 + s * 1.0); }, c: (s, u) => { const b = v3(BRK[0], 0, BRK[1]); return cs([b.x + 0.75, 1.4, b.z + 2.0], [b.x - 0.2, 1.2, b.z - 0.3], 30, [b.x + 0.65, 1.38, b.z + 1.75])(s, u); } },
    // 14 "Sorenya, Bang Ucok nyebrang bawa papan. 'Ras, ajarin abang bikin menu yang nggak laku.' 'Boleh, Bang. Asal gelasnya jangan diisi.'"
    { t: T(14, 0), n: "29 LEBAR senja: Ucok menyeberang jalan membawa papan (jembatan)", w: SJ, m: "hangat", lebar: true, subjek: () => ucok, luncur: false, kal: 1,
      a(s, t) { g13(t, 0.2 + s, 1.5, 2.0, P - 0.35, 9); ucok.lihat(RL(ucok, 0, 1.3, 2)); ekspresi(ucok, "kalem", "malu", (s - 1.4) / 0.5); larasJaga(t, "heran", kpl(ucok)); },
      c: (s, u) => { const r = ucok.root.position; return { p: r.clone().add(v3(-1.5, 1.5, -2.4)), l: r.clone().add(v3(0.2, 1.0, 0)), mm: 28, gg: 0.08 }; } },
    { t: T(14, 6) - 0.15, n: "30 ORANG Ucok di depan gerobak Laras, nyengir malu (bicara)", luncur: false, subY: 50, w: SJ, m: "hangat", bicara: () => ucok, kal: 1,
      a(s, t) { g13(t, 3.0 + s, 0.9, -2.5, -1.3, 0.1); ucok.lihat(RL(ucok, 0.6, 1.35, 2)); ekspresi(ucok, "malu"); larasJaga(t, "heran", kpl(ucok)); }, c: potret(ucok, "sedang", { sudut: 0.75 }) },
    { t: T(14, 14) - 0.15, n: "31 ORANG Laras: \"Boleh, Bang. Asal gelasnya jangan diisi.\" lalu menahan tawa", luncur: false, w: SJ, m: "hangat", bicara: () => laras, kal: 1,
      a(s, t) { g13(t, 4.5 + s, 0.9, -2.5, -1.3, 0.1); ekspresi(ucok, "malu"); const tw = seg(t, TA(14) + 0.05, TA(14) + 0.35); larasJaga(t, tw > 0 ? "tahanTawa" : "senyumTipis", kpl(ucok)); if (tw > 0) { laras.J.kepala.rotation.x += 0.04 * Math.sin(s * 22) * tw; laras.st.simbolMata = "lengkung"; } }, c: potret(laras, "dekat", { sudut: 0.35 }) },
    { t: TA(14) + 0.6, n: "32a BARANG gelas pajangan Laras: kosong (sorot)", luncur: false, w: SJ, m: "hangat", sisip: true,
      a(s, t) { g13(t, 4.5 + t - (T(14, 14) - 0.15), 0.9, -2.5, -1.3, 0.1); ekspresi(ucok, "malu"); larasJaga(t, "tahanTawa", kpl(ucok)); },
      c: (s, u) => { const g = sedang.getWorldPosition(v3()).add(v3(0, 0.08, 0)), p = g.clone().add(v3(0.16, 0.05, 0.55)); return { p: p.lerp(g, 0.15 * ss(u)), l: g, mm: 35, gg: 0.05 }; } },
    { t: TA(14) + 1.35, n: "32b ORANG Ucok melirik gelas kosong, manggut-manggut malu: baru paham", luncur: false, w: SJ, m: "hangat", subjek: () => ucok,
      a(s, t) { g13(t, 4.5 + t - (T(14, 14) - 0.15), 0.9, -2.5, -1.3, 0.1); ucok.lihat(s < 0.5 ? sedang.getWorldPosition(v3()) : RL(ucok, 0, 1.3, 2)); ucok.J.kepala.rotation.x += 0.13 * Math.max(0, Math.sin((s - 0.5) * 9)) * seg(s, 0.45, 0.6); ekspresi(ucok, s < 0.5 ? "heran" : "malu"); larasJaga(t, "tahanTawa", kpl(ucok)); },
      c: potret(ucok, "dekat", { sudut: 0.4 }) }
  ];
  const DUR = TA(14) + 2.6;

  // ---------------- lapis bersama: lip-sync penutur + geser kamera pelan ----------------
  const BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3] && b.siapa === k[4]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_MENU }), PENUTUR = [[ucok, "Bang Ucok"], [laras, "Laras"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });

  // ---------------- ikon komik kecil ----------------
  const kp = (k) => () => (k.root.visible ? [{ p: kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  const EFEK = [
    { t: T(1, 15) + 0.3, d: 0.8, jenis: "ikon", teks: "?", di: kp(laras) },
    { t: T(8, 0) + 0.5, d: 1.0, jenis: "ikon", teks: "?", di: kp(ucok) },
    { t: T(9, 17), d: 1.0, jenis: "ikon", teks: "keringat", di: kp(ucok) },
    { t: T(14, 6) + 0.3, d: 1.0, jenis: "ikon", teks: "keringat", di: kp(ucok) }
  ];

  K.mulai({
    nama: "MenuUmpan", DUR, SHOT, BENDA,
    GRADE: { cerah: { sat: 0.98, kon: 1.02, suhu: 0.04, exp: 1.02, vig: 0.16 }, hangat: { sat: 1.0, kon: 1.04, suhu: 0.12, exp: 1.02, vig: 0.24 }, redup: { sat: 0.86, kon: 1.05, suhu: -0.02, exp: 0.96, vig: 0.32 },
      ungu: { sat: 1.05, kon: 1.06, suhu: -0.02, exp: 1.0, vig: 0.36 }, biru: { sat: 0.98, kon: 1.05, suhu: -0.07, exp: 1.0, vig: 0.36 } },
    env: ["siang", "malam", "senja", "senjaUngu", "pagi"], KATA,
    LUNCUR: 0.75, SUB: { kata: 2, kapital: false }, EFEK,
    KUNING: new Set(["NGGAK", "PERNAH", "DIBELI", "SEPI", "IBU", "DIJUAL", "SATU", "DIPAJANG", "DIISI", "NGAKAK", "MUSEUM", "HABIS", "LARIS", "JUMBO", "MAHAL", "KECIL", "PENASARAN", "SALIN", "DIMURAHIN", "DISERBU", "NYENTUH", "RINGAN", "DUA", "KALI", "SEDANG", "GOPEK", "UNTUNG", "MURAH", "UMPAN", "PENUH", "BATAL", "LAKU", "PAPAN"]),
    reset(t, sh) {
      const s = t - sh.t0, tengah = t >= T(2, 0) && t < T(3, 0);   // baris tengah belum ada sebelum Laras menulisnya (hook = kilas maju)
      SAMAR = t < T(10, 10); SAMAR_U = t < T(12, 8);
      { const wm = document.getElementById("watermark"), kanan = t >= T(14, 6) - 0.15 && t < T(14, 14) - 0.15; if (wm) { wm.style.left = kanan ? "auto" : "5%"; wm.style.right = kanan ? "5%" : "auto"; } }
      MUset(sh.menu ? sh.menu(s) : tengah ? { tulis: { 1: 0 } } : {});
      // Ucok: papan salinan 3 baris, gelas sedang terisi -> diborong, jajaran jumbo utuh, kaleng
      const salin = t >= T(8, 3); menuU.visible = !salin; papanU3.visible = salin; if (salin) MU3.set(SAMAR_U ? { samar: { 1: 0.45 } } : {});
      kalU.position.copy(KALU0); kalU.rotation.set(0, 0, 0); kalU.userData.isi(t >= T(9, 15) ? 0.06 : 0.3);
      const nS = t < T(8, 10) ? 0 : t < T(9, 0) ? Math.min(6, Math.floor((t - T(8, 10)) / 0.4) + 1) : t < T(9, 6) ? Math.max(0, 6 - Math.floor((t - T(9, 0)) / 0.8)) : 0;
      sedangU.forEach((g, i) => (g.visible = i < nS)); kosongU.forEach((g) => (g.visible = t >= T(12, 8))); jumboRowU.forEach((g) => (g.visible = t >= T(8, 10)));
      kaleng.position.copy(KAL0); kaleng.rotation.set(0, 0, 0); kaleng.userData.isi(sh.kal != null ? sh.kal : 0.25); tumpuk.visible = (sh.kal || 0) >= 0.99; coret(t);
      Object.values(gel).forEach((g) => (g.visible = true)); gel.sedang.visible = false; GU.userData.gelas.jumbo.visible = true;
      if (t < T(2, 0) || t >= T(3, 7)) taruh(sedang, ...atasMeja(GA, -0.12, 0.17).toArray());   // gelas pajangan di ujung depan meja
      TB.userData.miring(sh.tb ? sh.tb(s) : 0); gK.visible = hK.visible = !sh.ganti; gS.visible = hS.visible = !!sh.ganti; kilau.visible = !!sh.kilau; kilau.material.opacity = sh.kilau ? 0.4 + 0.6 * Math.exp(-s * 2) : 0;
      const tg = sh.tiga ? sh.tiga(s) : [0, 0]; susunTiga(tg[0], tg[1]);
      nyalakan(sh.kursi ? sh.kursi(s) : 0); const pt = sh.pt ? sh.pt(s) : [0, 0]; papanTulis(pt[0], pt[1]);
      NEMPEL = [];
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) { NEMPEL.forEach(([k, s, o, op]) => GX.pegang(k, s, o, op)); SK.update(t); },
    awal: 0.6
  });
})();
