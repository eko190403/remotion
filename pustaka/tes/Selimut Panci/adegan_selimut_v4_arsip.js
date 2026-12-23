/* SELIMUT PANCI — gaya @jadi_gini_ya (narator dominan). 9:16. Shot dikunci ke [baris, kata] dari kata-selimut.js (VO asli, 1,05×).
   Set = SetKampung.kos (koordinat dunia langsung). Kartu gerak lab (gerak-selimut.js) dipindah ke titik set:
   kasur kamar 2 (KS), kompor 0 (Riko) / 1 (dia), tabung 1 RIKO / 2 KMR 2, pintu kamar 2 (DX), kasur kamar 3 (KS3), lapak agen.
   Urutan cerita: hari-hari awal panci cuma diselimuti (hook) → "seminggu kemudian makin aneh": kardus + handuk + selimut. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.32, ambang: 1.35 } }), { T3, cl, ss, lerp, v3, scene, tk, kepala, RL, frontal, potret } = K;
  const P = Math.PI, GX = GerakX, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));

  // ---------------- WAKTU KATA ----------------
  const KATA = window.KATA_SELIMUT, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
  const T = (b, k) => { const L = BRS[b]; return L[cl(k || 0, 0, L.length - 1)][1]; }, TA = (b) => { const L = BRS[b]; return L[L.length - 1][2]; };

  // ---------------- SET ----------------
  const SK = SetKampung.kos(scene, v3(0, 0, 0)); SK.grup.name = "kos";
  const KS = SK.titik.kasur.clone(), KS3 = v3(2.4, 0.14, -2.15), DX = SK.titik.pintuK2.x;
  const KT0 = SK.titik.kompor(0), KT1 = SK.titik.kompor(1), KOM1 = SK.kompor[1], TB = SK.tabung;
  const TB_ASAL = TB.map((t) => [t.position.clone(), t.rotation.y]);
  const SELANG = []; SK.DP.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry") SELANG.push(o); });
  const JAM_D = SK.DP.children.find((o) => o.userData && o.userData.setWaktu);
  const wTab = (i) => { TB[i].updateMatrixWorld(true); return TB[i].getWorldPosition(v3()); };
  const add = (o, n) => { if (n) o.name = n; scene.add(o); return o; };

  // ---------------- TOKOH ----------------
  const dia = tk("anak_kos"), riko = tk("riko"), bukos = tk("bu_kos"), agen = tk("agen_gas");
  dia.D.label = "Dia"; riko.D.label = "Riko"; bukos.D.label = "Bu Kos"; agen.D.label = "Agen gas";
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    sayang: Object.assign({}, E.senang, { senyum: 0.55, buka: 0.0, kelopak: 0.55 }),
    ngejek: Object.assign({}, E.licik, { senyum: 0.65, buka: 0.08, kelopak: 0.4 }),
    santai: Object.assign({}, E.senang, { senyum: 0.4, kelopak: 0.35 }),
    tegang: Object.assign({}, E0, { alis: 0.25, kelopak: 0.45, senyum: -0.15, buka: 0.05 }),
    kesal: Object.assign({}, E.marah, { alis: 0.25, senyum: -0.25, kelopak: 0.3 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    curiga: Object.assign({}, E0, { alis: 0.18, miring: 0.9, kelopak: 0.5, senyum: -0.05 }),
    tahanTawaMelek: Object.assign({}, E.senang, { kelopak: 0.22, senyum: 0.75, buka: 0.0, pipi: 0.9 }),
    ngejekMelek: Object.assign({}, E.licik, { alis: -0.05, miring: 0.5, senyum: 0.75, buka: 0.08, kelopak: 0.2, pipi: 0.5 }),
    bingung: Object.assign({}, E0, { alis: -0.28, alisT: 0.01, miring: 0.5, kelopak: 0.2, senyum: -0.05 }),
    melongo: Object.assign({}, E.kaget, { alis: -0.3, buka: 0.55, kelopak: 0.0 }),
    nyengir: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.12, kelopak: 0.5 }),
    malu: Object.assign({}, E.senang, { alis: -0.32, alisT: 0.008, kelopak: 0.45, senyum: 0.35, buka: 0.04, pipi: 1.0 })
  };
  const SIMBOL = { bahagia: ["hangat", "lengkung"], cemas: ["heran", null, "gelombang"], sebal: ["kesal", "garis"] };
  const ek = (n) => (typeof n === "string" ? (SIMBOL[n] ? ek(SIMBOL[n][0]) : (EX[n] || E[n])) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => { const nm = b == null ? a : (ss(w) > 0.5 ? b : a), sb = typeof nm === "string" && SIMBOL[nm]; k.st.simbolMata = sb ? sb[1] : null; k.st.simbolMulut = sb ? sb[2] || null : null; k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w)); };

  // ---------------- PROPERTI ----------------
  const panci = add(PR.panciNasi(), "panci"), sel = add(PR.selimutPanci({ lebar: 0.72 }), "selimut"), kardus = add(PR.kardusTerbuka(), "kardus"), handuk = add(PR.handukBungkus(), "handuk");
  const bantalK = add(PR.bantal(), "bantal kecil"); bantalK.scale.setScalar(0.42);
  const hp = add(PR.hp({}), "hp"), uap = PR.uapSembur(scene, { n: 34 });
  // 9 tabung (selisih setahun) berjajar di halaman
  const SEMBILAN = new T3.Group(); add(SEMBILAN, "9 tabung"); for (let i = 0; i < 9; i++) { const t = PR.tabungMelon({ label: i === 4 ? "1 THN" : "" }); t.position.set(-1.7 + i * 0.42, 0, 3.4 + Math.abs(i - 4) * 0.06); t.rotation.y = 0.1 * Math.sin(i * 3); SEMBILAN.add(t); }
  // peti jerami (kilas Perang Dunia II): peti kayu + jerami + panci + tutup peti berengsel, di atas lantai papan
  const HAY = new T3.Group(); HAY.position.set(-6.2, 0, 4.0); add(HAY, "peti jerami");
  const HAYP = new T3.Group(); HAY.add(HAYP);
  { const kayu = new T3.MeshStandardMaterial({ color: new T3.Color("#9a6a3a").convertSRGBToLinear(), roughness: 0.85 }), papan = new T3.MeshStandardMaterial({ color: new T3.Color("#b88a5a").convertSRGBToLinear(), roughness: 0.9 });
    const jer = new T3.MeshStandardMaterial({ color: new T3.Color("#e8c860").convertSRGBToLinear(), roughness: 1 });
    const bx = (w, h, d, m, x, y, z, g) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (g || HAY).add(o); return o; };
    bx(2.6, 0.04, 2.0, papan, 0, 0.02, 0); for (let i = 0; i < 6; i++) bx(0.02, 0.041, 2.0, kayu, -1.3 + i * 0.44, 0.021, 0);
    bx(0.7, 0.03, 0.56, kayu, 0, 0.055, 0); bx(0.7, 0.42, 0.03, kayu, 0, 0.27, 0.27); bx(0.7, 0.42, 0.03, kayu, 0, 0.27, -0.27); bx(0.03, 0.42, 0.56, kayu, 0.35, 0.27, 0); bx(0.03, 0.42, 0.56, kayu, -0.35, 0.27, 0);
    for (const y of [0.12, 0.42]) { bx(0.72, 0.05, 0.035, kayu, 0, y, 0.285); bx(0.035, 0.05, 0.58, kayu, 0.365, y, 0); }
    const jm = new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.16, 4), jer); let sd = 3; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 420; i++) { const m = jm.clone(), a = rn() * P * 2, r = 0.14 + rn() * 0.16; m.position.set(Math.cos(a) * r * 1.1, 0.4 + rn() * 0.08, Math.sin(a) * r * 0.85); if (Math.abs(m.position.x) > 0.32 || Math.abs(m.position.z) > 0.25) continue; m.rotation.set(rn() * 3, rn() * 3, rn() * 3); HAY.add(m); }
    bx(0.66, 0.06, 0.5, jer, 0, 0.36, 0);
    const pc2 = PR.panciNasi(); pc2.position.set(0, 0.33, 0); HAY.add(pc2); HAY.userData.panci = pc2;
    HAYP.position.set(0, 0.47, -0.28); bx(0.72, 0.03, 0.58, kayu, 0, 0.0, 0.29, HAYP); bx(0.72, 0.04, 0.04, kayu, 0, 0.03, 0.12, HAYP); bx(0.72, 0.04, 0.04, kayu, 0, 0.03, 0.46, HAYP); }
  // tampilan tembus ("x-ray"): cahaya panas oranye di panci + butir panas yang memantul di bawah selimut
  const GLOW = new T3.Mesh(new T3.SphereGeometry(1, 24, 16), new T3.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.32, blending: T3.AdditiveBlending, depthWrite: false })); add(GLOW, "cahaya panas");
  const PANAS = new T3.Group(); add(PANAS, "butir panas"); { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,230,160,1)"); g.addColorStop(0.4, "rgba(255,140,40,.8)"); g.addColorStop(1, "rgba(255,90,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const tx = new T3.CanvasTexture(c); for (let i = 0; i < 26; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, blending: T3.AdditiveBlending })); s.scale.setScalar(0.045); PANAS.add(s); } }
  const tembusMat = []; [sel, kardus, handuk].forEach((g) => g.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => tembusMat.push([m, m.transparent, m.opacity, m.depthWrite])); } }));
  const tembus = (op) => tembusMat.forEach(([m, tr0, op0, dw0]) => { if (op == null) { m.transparent = tr0; m.opacity = op0; m.depthWrite = dw0; } else { m.transparent = true; m.opacity = op; m.depthWrite = false; } m.needsUpdate = true; });
  let TEMBUS = false, UAP = null, BUTIR = null;
  // ending: selimut motif bunga (= daster Bu Kos), beras mentah di panci, 4 panci berselimut di lorong yang "ketuker"
  const kvs = (fn) => { const c = document.createElement("canvas"); c.width = c.height = 512; fn(c.getContext("2d"), 512, 512); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; };
  const MOTIF_BUNGA = (c, w, h) => { c.fillStyle = "#8a3ac8"; c.fillRect(0, 0, w, h); let sd = 9; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) { const x = rn() * w, y = rn() * h, r = 9 + rn() * 7; c.fillStyle = i % 3 ? "#fff6e8" : "#ffe27a"; for (let p = 0; p < 5; p++) { const a = p * 1.2566; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, r * 0.5, a, 0, P * 2); c.fill(); } c.fillStyle = "#f0a020"; c.beginPath(); c.arc(x, y, r * 0.45, 0, P * 2); c.fill(); } };
  const MOTIF_LAIN = [null, (c, w, h) => { c.fillStyle = "#e8a03a"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8281e"; for (let y = 0; y < h; y += 48) c.fillRect(0, y, w, 16); }, (c, w, h) => { c.fillStyle = "#5aa84a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((i * 73) % w, (i * 151) % h, 10, 0, P * 2); c.fill(); } }];
  const selBunga = add(PR.selimutPanci({ lebar: 0.72, motif: MOTIF_BUNGA }), "selimut bunga");
  const BERAS = new T3.Mesh(new T3.CircleGeometry(0.122, 32), new T3.MeshStandardMaterial({ roughness: 0.85, map: kvs((c, w, h) => { c.fillStyle = "#e9e1c8"; c.fillRect(0, 0, w, h); let sd = 5; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) { const x = rn() * w, y = rn() * h, a = rn() * 3; c.fillStyle = ["#f7f2e2", "#ddd2b2", "#efe6cc", "#cfc29e"][i % 4]; c.beginPath(); c.ellipse(x, y, 6.5, 2.8, a, 0, P * 2); c.fill(); } }) }));
  BERAS.rotation.x = -P / 2; BERAS.position.y = 0.1; BERAS.name = "beras mentah"; panci.add(BERAS);
  const LRG_X = [-2.0, -1.05, -0.1, 0.85], LRG = LRG_X.map((x, i) => { const pc = add(PR.panciNasi(), "panci lorong"), sl = add(i === 0 ? PR.selimutPanci({ lebar: 0.62, motif: MOTIF_BUNGA }) : PR.selimutPanci({ lebar: 0.62, motif: MOTIF_LAIN[i - 1] || undefined }), "selimut lorong"); return { pc, sl }; });
  // tata lorong: tiap panci di slot; s = detik sejak "ketuker" (panci melompat bertukar tempat ala tebak gelas, 2 putaran)
  const TUKAR = [[2, 0, 3, 1], [1, 3, 0, 2]];
  function lorong(s) {
    let pos = [0, 1, 2, 3]; const posAt = (sl) => v3(LRG_X[sl], 0, 0.62);
    let p = pos.map(posAt), lompat = pos.map(() => 0);
    if (s != null) TUKAR.forEach((perm, r) => { if (s < r * 0.75) return; const w = seg(s, r * 0.75, r * 0.75 + 0.6); const baru = pos.map((sl) => perm[sl]); p = pos.map((sl, i) => posAt(sl).lerp(posAt(baru[i]), w)); lompat = pos.map(() => Math.sin(w * P) * 0.45); if (w >= 1) pos = baru; });
    LRG.forEach(({ pc, sl }, i) => { taruh(pc, p[i].x, lompat[i], p[i].z); sl.visible = true; sl.position.set(0, 0, 0); sl.userData.set(1, pc.position.clone(), { r: 0.14, h: 0.2 }); });
  }
  const BENDA = [panci, sel, kardus, handuk, bantalK, hp, SEMBILAN, HAY, GLOW, PANAS, selBunga, BERAS, ...LRG.map((x) => x.pc), ...LRG.map((x) => x.sl)];

  // ---------------- PEMBANTU ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const OF = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0.001) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => { if ((kuat == null ? 1 : kuat) <= 0.001) return; k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat); };
  const mulut = (k) => { k.J.kepala.updateWorldMatrix(true, false); const R = k.U.kepalaR; return k.J.kepala.localToWorld(v3(0, 0.3 * R, 1.12 * R)); };
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  const diam = (k, t, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); k.root.updateMatrixWorld(true); };
  const BENTUK_P = { r: 0.15, h: 0.18 }, BENTUK_K = { r: 0.2, rz: 0.18, h: 0.27, kotak: true };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  const selimuti = (s, pusat, bentuk) => { sel.visible = true; sel.position.set(0, 0, 0); sel.rotation.set(0, 0, 0); sel.userData.set(s, pusat, bentuk || BENTUK_P); };
  const cs = (p0, l0, mm, p1, l1, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...(p1 || p0)), ss(u)), l: v3(...l0).lerp(v3(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: gg == null ? 0.08 : gg });
  const relP = (c, p0, l0, mm, p1, l1) => (s, u) => ({ p: c.clone().add(v3(...p0).lerp(v3(...(p1 || p0)), ss(u))), l: c.clone().add(v3(...l0).lerp(v3(...(l1 || l0)), ss(u))), mm, gg: 0.06 });
  // susunan di kasur: hanya panci (hari-hari awal) atau bundel kardus + handuk + selimut
  const kasurPanci = (pc, bantal) => { taruh(panci, pc.x, pc.y, pc.z); if (bantal !== false) taruh(bantalK, pc.x - 0.3, pc.y, pc.z, P / 2); };
  const bundel = (pc, s, o) => { o = o || {}; taruh(kardus, pc.x, pc.y, pc.z); kardus.userData.setLipat(1); taruh(panci, pc.x, pc.y + 0.006, pc.z); handuk.visible = true; handuk.position.copy(panci.position); handuk.rotation.set(0, 0, 0); handuk.userData.set(o.handuk == null ? 1 : o.handuk);
    if (s > 0.001) selimuti(s, pc.clone(), BENTUK_K); if (o.bantal !== false) taruh(bantalK, pc.x - 0.36, pc.y, pc.z + 0.05, P / 2); };

  // ---------------- KARTU GERAK (lab -> set) ----------------
  // 1 · menyelimuti panci di kasur + tepuk 2× (dipakai juga untuk tepuk di atas bundel: o.bundel)
  function kSelimut(k, t, u, pc, o) {
    o = o || {}; const B = o.bundel ? BENTUK_K : BENTUK_P, s = o.bundel ? 1 : seg(u, 0.5, 1.7);
    if (o.bundel) bundel(pc, 1, { bantal: o.bantal }); else { kasurPanci(pc, o.bantal); selimuti(s, pc.clone(), B); }
    const atas = pc.clone().add(v3(0, B.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05));
    const tep = u > 2.0 && u < 3.3 ? Math.abs(Math.sin((u - 2.0) * P * 1.55)) : 0, fase = o.bundel || u >= 1.8 ? 1 : 0; k.root.visible = true;
    GX.jongkokRaih(k, t, { asal: [pc.x + 0.05, pc.z - (o.bundel ? 0.52 : 0.48)], arah: 0, turun: 0.95, target: fase === 0 ? tepi : null, raih: fase === 0 ? seg(u, 0.2, 0.5) : 0, s: "R", bentuk: "cubit", lihat: o.lihat || atas });
    k.root.position.y += pc.y; k.root.updateMatrixWorld(true);
    if (fase === 1) telapak(k, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(k, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(k, "R"), (o.bundel ? seg(u, 1.6, 1.85) : seg(u, 1.8, 2.05)) * (o.tahan ? 1 : 1 - seg(u, 3.5, 3.9)), 0.08);
    ekspresi(k, o.e0 || "fokus", o.e1 || "sayang", (u - 1.6) / 0.6);
  }
  // 2 · masih jongkok di samping panci berselimut, menoleh ke pintu (Riko), senyum tipis
  function kToleh(t, u, pc, ke) {
    kasurPanci(pc); selimuti(1, pc.clone(), BENTUK_P); const tol = seg(u, 0.2, 0.6); dia.root.visible = true;
    GX.jongkokRaih(dia, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, lihat: tol > 0.5 ? ke : pc.clone().add(v3(0, 0.2, 0)) });
    dia.root.position.y += pc.y; dia.root.updateMatrixWorld(true); dia.J.dada.rotation.y -= 0.12 * tol; ekspresi(dia, "kalem", "senyum", (u - 0.5) / 0.5);
  }
  // 3 · mematikan kompor 1 sambil melirik jam (api padam pada u 1,9–2,2)
  function kMatikan(t, u) {
    const api = u < 1.9 ? 1 : 1 - seg(u, 1.9, 2.2); KOM1.userData.setApi(api); taruh(panci, KT1.x, KT1.y, KT1.z); panci.userData.setIsi(0.15);
    const tb = KOM1.localToWorld(v3(0, 0.045, 0.2)); diam(dia, t, KT1.x - 0.03, KT1.z + 0.52, P); const raih = seg(u, 1.1, 1.6) * (1 - seg(u, 2.8, 3.3)), putar = seg(u, 1.6, 2.1);
    genggam(dia, "R", tb.clone().add(v3(0, 0, 0.02)), v3(0, 0, 1), v3(0, 0, -1), kutubBawah(dia, "R"), raih); if (raih > 0.01) dia.J.tanganR.rotation.z -= 0.8 * putar;
    dia.lihat(u < 1.1 ? SK.titik.jamDapur : tb); ekspresi(dia, "fokus");
  }
  // 4 · mengangkat panci dari kompor 1 (dua kuping), mundur setengah langkah
  function kAngkat(t, u) {
    const angkat = seg(u, 1.2, 2.0), raih = seg(u, 0.3, 0.9), mundur = seg(u, 1.8, 2.8); diam(dia, t, KT1.x, KT1.z + 0.5 + 0.35 * mundur, P);
    const naikP = v3(KT1.x, KT1.y + 0.12 * angkat, KT1.z + 0.1 * angkat), pcPos = naikP.lerp(RL(dia, 0, 0.9, 0.3), mundur); taruh(panci, pcPos.x, pcPos.y, pcPos.z, P / 2); panci.userData.setIsi(0.15);
    pegangKuping(dia, raih); dia.lihat(panci.position.clone().add(v3(0, 0.1, 0))); ekspresi(dia, "fokus", "kalem", angkat);
  }
  function pegangKuping(k, w) { panci.updateMatrixWorld(true); panci.userData.kuping.map((q) => panci.localToWorld(q.clone())).forEach((q) => { const sisi = k.root.worldToLocal(q.clone()).x > 0 ? "L" : "R"; genggam(k, sisi, q, v3(0, 0, 1).applyQuaternion(panci.quaternion), q.clone().sub(panci.position).setY(0).normalize().negate(), kutubBawah(k, sisi), w); }); }
  // jembatan: berjalan di teras membawa panci di depan perut
  function kBawa(k, t, s, x0, z0, arah) { k.root.visible = true; Gerak.jalan(k, s, { asal: [x0, z0], arah, gaya: "santai" }); k.root.updateMatrixWorld(true); const p = RL(k, 0, 0.9, 0.3); taruh(panci, p.x, p.y, p.z, arah - P / 2); panci.userData.setIsi(0.15); pegangKuping(k, 1); k.lihat(RL(k, 0, 0.9, 1.6)); ekspresi(k, "fokus"); }
  // panci diturunkan ke dalam kardus di kasur
  function kMasuk(t, s, pc) {
    taruh(kardus, pc.x, pc.y, pc.z); kardus.userData.setLipat(0); const w = seg(s, 0.05, 0.9); taruh(panci, pc.x, pc.y + 0.006 + 0.34 * (1 - w), pc.z, -P / 2); panci.userData.setIsi(0.15);
    dia.root.visible = true; GX.jongkokRaih(dia, t, { asal: [pc.x + 0.05, pc.z - 0.52], arah: 0, turun: 0.6 + 0.35 * w, lihat: pc.clone().add(v3(0, 0.15, 0)) }); dia.root.position.y += pc.y; dia.root.updateMatrixWorld(true);
    pegangKuping(dia, 1 - seg(s, 1.0, 1.3)); ekspresi(dia, "fokus");
  }
  // 5 · panci di kardus: handuk naik membungkus (u 0,3–1,3), tutup kardus dilipat, selimut ditarik (u 1,8–3,0)
  function kBungkus(t, u, pc) {
    taruh(kardus, pc.x, pc.y, pc.z); taruh(panci, pc.x, pc.y + 0.006, pc.z); handuk.visible = true; handuk.position.copy(panci.position); handuk.rotation.set(0, 0, 0); handuk.userData.set(Math.max(0.01, seg(u, 0.3, 1.3)));
    const s = seg(u, 1.8, 3.0); kardus.userData.setLipat(seg(u, 1.4, 1.8)); if (s > 0.001) selimuti(s, pc.clone(), BENTUK_K); taruh(bantalK, pc.x - 0.36, pc.y, pc.z + 0.05, P / 2);
    dia.root.visible = true; const tepi = s > 0 ? pc.clone().add(v3(-0.45 + 0.42 * s, 0.05 + 0.24 * s, 0.05)) : panci.position.clone().add(v3(-0.12, 0.2 * seg(u, 0.3, 1.3), 0.05));
    GX.jongkokRaih(dia, t, { asal: [pc.x + 0.05, pc.z - 0.52], arah: 0, turun: 0.95, target: tepi, raih: seg(u, 0.1, 0.4) * (1 - seg(u, 3.3, 3.7)), s: "R", bentuk: "cubit", lihat: pc.clone().add(v3(0, 0.2, 0)) });
    dia.root.position.y += pc.y; dia.root.updateMatrixWorld(true); ekspresi(dia, "fokus", "sayang", (u - 3.0) / 0.5);
  }
  // 6 / 9 · mengangkat tabung yang ditarik keluar dari kolong meja: berat (dia) / enteng & digoyang (Riko)
  function kTabung(k, t, u, i, enteng) {
    SELANG.forEach((o) => (o.visible = false)); const tb = TB[i], a0 = TB_ASAL[i][0], ox = a0.x + 0.26, oz = -2.3; k.root.visible = true;
    if (!enteng) {
      const angkat = u < 1.2 ? 0 : (u < 2.8 ? seg(u, 1.2, 1.9) : 1 - seg(u, 2.8, 3.4)), turun = 0.7 * (1 - seg(u, 1.1, 1.7)) + 0.7 * seg(u, 2.9, 3.3);
      GX.jongkokRaih(k, t, { asal: [ox, oz], arah: 0, turun: Math.min(0.75, turun), lihat: RL(k, -0.25, 0.4, 0.4) }); k.root.updateMatrixWorld(true);
      const tp = RL(k, -0.26, 0, 0.3); tb.position.set(tp.x, 0.13 * angkat, tp.z); tb.rotation.set(0, 0, -0.06 * angkat); tb.updateMatrixWorld(true);
      genggam(k, "R", tb.localToWorld(tb.userData.pegangan.clone()), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(k, "R"), seg(u, 0.3, 0.8));
      k.J.dada.rotation.z += 0.12 * angkat; k.J.perut.rotation.z += 0.08 * angkat; if (angkat > 0.01) { k.ik("tanganL", RL(k, 0.42, 0.78, 0.08), kutubLuar(k, "L")); k.tangan("L", "santai", "buka", angkat); }
      ekspresi(k, "fokus", angkat > 0.5 ? "tegang" : "senyum", u < 2.8 ? angkat : seg(u, 3.0, 3.6));
    } else {
      const naik = seg(u, 0.9, 1.3), turun = 0.7 * (1 - seg(u, 0.8, 1.2));
      GX.jongkokRaih(k, t, { asal: [ox, oz], arah: 0, turun, lihat: naik > 0.5 ? null : RL(k, -0.25, 0.3, 0.4) }); k.root.updateMatrixWorld(true);
      const tp0 = RL(k, -0.26, 0, 0.3), tp1 = RL(k, -0.32, 1.0, 0.22), gy = u > 1.5 && u < 3.0 ? Math.sin((u - 1.5) * 18) * 0.05 : 0;
      tb.position.copy(tp0.lerp(tp1, naik)).add(v3(gy, 0, 0)); tb.rotation.set(0, 0, gy * 2); tb.updateMatrixWorld(true);
      genggam(k, "R", tb.localToWorld(tb.userData.pegangan.clone()), v3(1, 0, 0), v3(0, -1, 0), kutubLuar(k, "R"), seg(u, 0.3, 0.8));
      k.lihat(naik > 0.5 ? tb.position.clone().add(v3(0, 0.3, 0)) : tb.position); if (naik > 0.5) k.J.kepala.rotation.z += 0.15;
      ekspresi(k, "kalem", u < 2.6 ? "heran" : "kesal", u < 2.6 ? (u - 1.3) / 0.4 : (u - 2.6) / 0.4);
    }
  }
  // 7 · Riko masak di kompor 0, api besar, badan berpaling ke HP, nyengir
  function kRikoHP(t, u) {
    SK.kompor[0].userData.setApi(1); taruh(panci, KT0.x, KT0.y, KT0.z); panci.userData.setIsi(0); diam(riko, t, KT0.x + 0.05, KT0.z + 0.6, P - 1.25);
    const hpP = RL(riko, -0.1, 1.13, 0.3); hp.visible = true; hp.position.copy(hpP); hp.quaternion.copy(riko.root.quaternion); hp.rotateY(P); hp.rotateX(-0.5); hp.updateMatrixWorld(true);
    telapak(riko, "R", hpP.clone().add(v3(0, -0.06, 0)), AK(riko, 0, 1, 0), AK(riko, 0, 0.3, -1), "genggam", kutubBawah(riko, "R"), 1, 0.03);
    riko.lihat(hp.position); riko.J.kepala.rotation.x += 0.15; ekspresi(riko, "santai", "nyengir", (u - 1.2) / 0.6);
  }
  // HP di tangan (dia, akhir cerita)
  function kHP(k, t, x, z, a, e) { diam(k, t, x, z, a); const hpP = RL(k, -0.1, 1.13, 0.3); hp.visible = true; hp.position.copy(hpP); hp.quaternion.copy(k.root.quaternion); hp.rotateY(P); hp.rotateX(-0.5); hp.updateMatrixWorld(true);
    telapak(k, "R", hpP.clone().add(v3(0, -0.06, 0)), AK(k, 0, 1, 0), AK(k, 0, 0.3, -1), "genggam", kutubBawah(k, "R"), 1, 0.03); k.lihat(hp.position); k.J.kepala.rotation.x += 0.12; ekspresi(k, e || "bahagia"); }
  // 8 · Riko di kusen pintu kamar 2: berpegangan kusen, badan condong ke dalam, melongok
  function kKusen(t, u) {
    const masuk = seg(u, 0.2, 0.9); diam(riko, t, DX - 0.22, 0.42 - 0.1 * masuk, P);
    genggam(riko, "L", v3(DX - 0.4, 1.28, 0.1), v3(0, 1, 0), v3(-1, 0, 0), RL(riko, 0.6, 0.6, -0.5), masuk);
    riko.J.perut.rotation.x += 0.15 * masuk; riko.J.dada.rotation.x += 0.12 * masuk; riko.J.dada.rotation.z -= 0.1 * masuk;
    riko.lihat(u < 2.2 ? KS.clone().add(v3(0, 0.25, 0)) : kpl(dia)); ekspresi(riko, "santai", "ngejek", (u - 0.9) / 0.5);
  }
  // 10 · Riko mengendap, jongkok, menyibak selimut bundel (buka u 2,4–3,4); handuk diturunkan, tutup panci terangkat
  // Riko jongkok DI ATAS kasur di belakang bundel, menghadap +Z (kamera depan) -> wajah terbaca; selimut disibak ke kanan Riko (−x) dengan tangan kanan
  const RIKO_KASUR = () => [KS.x + 0.05, KS.z - 0.55];
  function kSibak(t, u) {
    const pc = KS, buka = seg(u, 2.4, 3.4); bundel(pc, 1 - 0.95 * buka, { handuk: 1 - 0.3 * seg(u, 3.2, 3.7), bantal: true }); panci.userData.setTutup(seg(u, 3.4, 3.9)); riko.root.visible = true;
    const tepi = pc.clone().add(v3(-0.42 * buka + 0.1, 0.3 + 0.1 * buka, 0.06));
    GX.jongkokRaih(riko, t, { asal: RIKO_KASUR(), arah: 0, turun: 0.95 * seg(u, 1.5, 2.0), target: tepi, raih: seg(u, 2.0, 2.4) * (1 - seg(u, 3.5, 3.9)), s: "R", bentuk: "cubit", lihat: pc.clone().add(v3(0, 0.2, 0)) });
    riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true); ekspresi(riko, "tegang");
  }
  // 11 · selimut tersibak, uap menyembur; Riko tersentak mundur, melongo (ke: menoleh ke kamera)
  function kMelongo(t, u, ke) {
    const pc = KS; bundel(pc, 0.05, { handuk: 0.7 }); panci.userData.setTutup(1); riko.root.visible = true;
    const sentak = seg(u, 0.5, 0.75); GX.jongkokRaih(riko, t, { asal: [RIKO_KASUR()[0], RIKO_KASUR()[1] - 0.06 * sentak], arah: 0, turun: 0.95, lihat: ke && u > 1.2 ? ke : pc.clone().add(v3(0, 0.15, 0)) });
    riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true); riko.J.dada.rotation.x -= 0.18 * sentak; riko.J.kepala.rotation.x -= 0.1 * sentak;
    if (sentak > 0.01) { riko.ik("tanganL", RL(riko, 0.35, 0.65, 0.25), kutubLuar(riko, "L")); riko.ik("tanganR", RL(riko, -0.35, 0.65, 0.25), kutubLuar(riko, "R")); riko.tangan("L", "santai", "buka", sentak); riko.tangan("R", "santai", "buka", sentak); }
    ekspresi(riko, "tegang", "melongo", (u - 0.5) / 0.3);
  }
  // 12 · Bu Kos lewat di teras (+x), berhenti di pintu kamar 2, berbalik ke dalam, tangan menutup mulut menahan tawa
  const BK0 = [DX - 1.12, 0.75], BK_TS = 1.8;
  function kBuKos(t, u) {
    bukos.root.visible = true; bukos.st.tembus = true; Gerak.jalan(bukos, BK_TS, { asal: BK0, arah: P / 2, gaya: "santai" }); bukos.root.updateMatrixWorld(true); const akhir = [bukos.root.position.x, bukos.root.position.z];
    if (u < BK_TS) Gerak.jalan(bukos, u, { asal: BK0, arah: P / 2, gaya: "santai" }); else Gerak.diam(bukos, t, { asal: akhir, arah: lerp(P / 2, P, seg(u, BK_TS, BK_TS + 0.5)) });
    bukos.root.updateMatrixWorld(true); const tutup = seg(u, 0.6, 1.0) * (1 - seg(u, 2.7, 3.0)), g = tutup * Math.sin(u * 22) * 0.04; bukos.J.dada.rotation.x += g;
    telapak(bukos, "R", mulut(bukos).add(OF(bukos, 0.02, -0.01, 0.035)), AK(bukos, 0.35, 0.55, 0), AK(bukos, 0, 0, -1), "buka", RL(bukos, -0.6, 0.5, -0.2), tutup, 0.06);
    bukos.lihat(u < BK_TS + 0.3 ? KS.clone().add(v3(0, 0.3, 0)) : v3(DX + 0.35, 1.25, -1.7));
    ekspresi(bukos, u < 2.9 ? "tahanTawaMelek" : campur("tahanTawaMelek", "ngejekMelek", (u - 2.9) / 0.4));
  }
  // 13 · agen gas di dapur, melirik tabung KMR 2, alis naik sebelah, mengusap dagu
  const AG_D = [9.35, -2.0, -P / 2];
  function kAgenCuriga(t, u, ke) {
    diam(agen, t, ...AG_D); const usap = seg(u, 0.5, 1.0) * (1 - seg(u, 3.3, 3.8));
    telapak(agen, "R", mulut(agen).add(OF(agen, 0.0, -0.09, 0.03)), AK(agen, 0.3, 0.6, 0.2), AK(agen, 0, 0.2, -1), "genggam", kutubBawah(agen, "R"), usap, 0.05);
    if (usap > 0.01) agen.J.tanganR.rotation.y += Math.sin(u * 6) * 0.15 * usap;
    agen.lihat(ke || wTab(2).add(v3(0, 0.35, 0))); ekspresi(agen, "kalem", "curiga", (u - 0.3) / 0.5);
  }
  // 14 · agen di lapak, menepuk tumpukan selimut jualan 2×, menoleh ke kamera, nyengir
  const AG_L = [-4.42, 13.95, P], TUMPUK = v3(-3.8, 0.755, 13.8);
  function kAgenTepuk(t, u) {
    diam(agen, t, ...AG_L); const tep = u > 0.7 && u < 2.0 ? Math.abs(Math.sin((u - 0.7) * P * 1.55)) : 0, raih = seg(u, 0.3, 0.7) * (1 - seg(u, 2.3, 2.7));
    telapak(agen, "R", TUMPUK.clone().add(v3(0, 0.06 * tep, 0)), AK(agen, -0.3, -0.2, 1), v3(0, -1, 0), "buka", kutubLuar(agen, "R"), raih, 0.08);
    agen.lihat(u < 1.9 ? TUMPUK : RL(agen, 0.2, 1.45, 2.2)); ekspresi(agen, "senyum", "nyengir", (u - 1.9) / 0.4);
  }
  // 15 · Riko menyelimuti pancinya sendiri di kasur kamar 3, menepuk, mendongak senang
  function kRikoSelimut(t, u) {
    const pc = KS3, s = seg(u, 0.4, 1.5); taruh(panci, pc.x, pc.y, pc.z); selimuti(s, pc.clone(), BENTUK_P); riko.root.visible = true;
    const atas = pc.clone().add(v3(0, BENTUK_P.h + 0.02, 0)), tepi = pc.clone().add(v3(-0.42 + 0.4 * s, 0.03 + 0.12 * s, 0.05)), tep = u > 1.8 && u < 2.9 ? Math.abs(Math.sin((u - 1.8) * P * 1.8)) : 0;
    GX.jongkokRaih(riko, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: u < 1.6 ? tepi : null, raih: u < 1.6 ? seg(u, 0.1, 0.4) : 0, s: "R", bentuk: "cubit", lihat: u < 3.0 ? atas : RL(riko, 0, 1.2, 2) });
    riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true);
    if (u >= 1.6) telapak(riko, "R", atas.clone().add(v3(0.02, 0.06 * tep, 0.02)), AK(riko, 0.1, -0.15, 1), v3(0, -1, 0), "buka", kutubLuar(riko, "R"), seg(u, 1.6, 1.85) * (1 - seg(u, 3.0, 3.4)), 0.08);
    ekspresi(riko, "fokus", "nyengir", (u - 2.6) / 0.5);
  }
  // berdiri + gestur (garuk / bahu)
  const gestur = (k, t, nama, w, x, z, a, u, s) => { k.root.visible = true; GX.gestur(k, t, nama, w, { asal: [x, z], arah: a, u, s }); k.root.updateMatrixWorld(true); };
  // tampilan tembus: bundel transparan, panci menyala oranye, butir panas memantul di bawah selimut
  function xray(pc, o) { o = o || {}; bundel(pc, 1, { bantal: o.bantal }); TEMBUS = true; GLOW.visible = true; GLOW.position.copy(pc).add(v3(0, 0.1, 0)); GLOW.scale.set(0.2, 0.15, 0.2); BUTIR = { pc: pc.clone(), h: BENTUK_K.h, r: 0.17 }; if (o.tanpaTutup) panci.userData.tutup.visible = false; }

  // ending · Riko menyibak selimut bunga di kasur kamar 3 (jongkok di belakang panci, menghadap kamera), lalu melongo
  const DX3 = SK.titik.pintuK3.x;
  function kBukaBunga(t, u, melongo) {
    const pc = KS3, buka = melongo ? 1 : seg(u, 0.9, 1.8); taruh(panci, pc.x, pc.y, pc.z); BERAS.visible = true; panci.userData.setIsi(0); panci.userData.setTutup(melongo ? 1 : seg(u, 1.8, 2.3));
    selBunga.visible = true; selBunga.position.set(0, 0, 0); selBunga.userData.set(1 - 0.95 * buka, pc.clone(), BENTUK_P); riko.root.visible = true;
    if (!melongo) { const tepi = pc.clone().add(v3(-0.42 * buka + 0.1, 0.22 + 0.08 * buka, 0.06)); GX.jongkokRaih(riko, t, { asal: [pc.x + 0.05, pc.z - 0.48], arah: 0, turun: 0.95, target: tepi, raih: seg(u, 0.4, 0.8) * (1 - seg(u, 1.9, 2.3)), s: "R", bentuk: "cubit", lihat: pc.clone().add(v3(0, 0.15, 0)) }); ekspresi(riko, "nyengir", "heran", (u - 1.9) / 0.4); }
    else { const sentak = seg(u, 0.1, 0.35); GX.jongkokRaih(riko, t, { asal: [pc.x + 0.05, pc.z - 0.48 - 0.06 * sentak], arah: 0, turun: 0.95, lihat: u > 0.9 ? RL(riko, -0.3, 1.0, 2.0) : pc.clone().add(v3(0, 0.12, 0)) });
      riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true); riko.J.dada.rotation.x -= 0.18 * sentak; riko.J.kepala.rotation.x -= 0.1 * sentak;
      if (sentak > 0.01) { riko.ik("tanganL", RL(riko, 0.35, 0.65, 0.25), kutubLuar(riko, "L")); riko.ik("tanganR", RL(riko, -0.35, 0.65, 0.25), kutubLuar(riko, "R")); riko.tangan("L", "santai", "buka", sentak); riko.tangan("R", "santai", "buka", sentak); }
      ekspresi(riko, "heran", "melongo", (u - 0.1) / 0.3); return; }
    riko.root.position.y += pc.y; riko.root.updateMatrixWorld(true);
  }
  // ending · Bu Kos di pintu kamar 3: melongok, sadar, menutup mulut malu (u), lalu ngeloyor ke −x
  function kBuKosMalu(t, u) {
    bukos.root.visible = true; diam(bukos, t, DX3 - 0.05, 0.45, P); const tutup = seg(u, 0.7, 1.1);
    telapak(bukos, "R", mulut(bukos).add(OF(bukos, 0.02, -0.01, 0.035)), AK(bukos, 0.35, 0.55, 0), AK(bukos, 0, 0, -1), "buka", RL(bukos, -0.6, 0.5, -0.2), tutup, 0.06);
    bukos.lihat(u < 0.8 ? KS3.clone().add(v3(0, 0.2, 0)) : RL(bukos, 0.4, 1.4, 1.5)); ekspresi(bukos, "kaget", "malu", (u - 0.6) / 0.4);
  }
  function kBuKosPergi(t, s) {
    bukos.root.visible = true; Gerak.jalan(bukos, 0.2 + s, { asal: [DX3 - 0.35, 0.8], arah: -P / 2, gaya: "semangat" }); bukos.root.updateMatrixWorld(true);
    telapak(bukos, "R", mulut(bukos).add(OF(bukos, 0.02, -0.01, 0.035)), AK(bukos, 0.35, 0.55, 0), AK(bukos, 0, 0, -1), "buka", RL(bukos, -0.6, 0.5, -0.2), 1, 0.06);
    bukos.lihat(RL(bukos, -0.8, 1.45, 1.6)); ekspresi(bukos, "malu");
  }

  // ---------------- teks & catatan ----------------
  const css = document.createElement("style"); css.textContent = `.ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}
    .ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul{font-size:min(9vw,5vh)!important}.ov.judul.kecil{top:7%!important;font-size:min(7.5vw,4.2vh)!important}
    .ov.ov.ov.sub{bottom:29%!important;font-size:min(6.6vw,3.7vh)!important}.pil{display:none!important}
    .catat{position:fixed;left:8%;right:8%;top:17.5%;z-index:21;pointer-events:none;text-align:center;opacity:0;font:700 min(3.6vw,2.0vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;text-shadow:0 .08em .2em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}`; document.head.appendChild(css);
  const CT = document.createElement("div"); CT.className = "catat"; document.body.appendChild(CT);
  const CATAT = [[T(9, 4), TA(10) + 0.4, "⚠️ Kompor dimatiin dulu · jangan selimuti panci di atas api"], [T(23, 0), T(24, 0), "Didihkan ±5 menit · tutup rapat · diamkan 45–60 menit"], [T(24, 0), T(25, 0), "Habiskan maks. 2 jam · jangan dibiarkan semalaman"]];
  const kecil = (a, b, h) => [a, b, h, "judul kecil"];

  // ---------------- SHOT ----------------
  const BK_U = (t) => 0.2 + (t - T(10, 0));   // waktu kartu Bu Kos menerus (10a–11a)
  const SHOT = [
    // 01 "Tiap masak nasi, anak kos ini nyelimutin pancinya."
    { t: 0.0, n: "01a HOOK CU selimut ditarik menutupi panci di kasur", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { kSelimut(dia, t, 0.5 + s * 0.8, KS); }, c: relP(KS, [-0.42, 0.62, 1.3], [-0.02, 0.32, -0.22], 36, [-0.34, 0.56, 1.08]) },
    { t: T(1, 3), n: "01b ORANG dia menepuk panci berselimut dengan sayang", w: "senja", m: "hangat", potong: true, subjek: () => dia,
      a(s, t) { kSelimut(dia, t, 1.75 + s * 0.8, KS); }, c: potret(dia, "sedang", { sudut: 0.35, skala: 1.3 }) },
    // 02 "Di atas kasur. Kayak nidurin bayi."
    { t: T(2, 0), n: "02a LEBAR kamar: panci berselimut di kasur + bantal kecil", w: "senja", m: "hangat", potong: true, lebar: true, subjek: () => dia,
      a(s, t) { kSelimut(dia, t, Math.min(3.45, 3.3 + s * 0.1), KS); }, c: cs([-0.6, 1.35, 2.2], [-1.6, 0.6, -1.9], 24, [-0.75, 1.3, 1.9]) },
    { t: T(2, 3), n: "02b BARANG tepuk-tepuk di samping bantal kecil (nidurin bayi)", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { kSelimut(dia, t, 2.0 + (s * 0.9) % 1.3, KS, { e1: "sayang" }); }, c: relP(KS, [0.72, 0.28, 0.55], [-0.15, 0.12, 0], 40, [0.62, 0.26, 0.5]) },
    // 03 "Jadi gini, di kos ini, gas beli sendiri-sendiri."
    { t: T(3, 0), n: "03a LEBAR luar kos: papan KOS PUTRA", w: "pagi", m: "cerah", lebar: true, sisip: true,
      a(s, t) { }, c: cs([-6.5, 1.7, 11.5], [0.5, 1.5, 0], 26, [-5.9, 1.65, 10.7]) },
    { t: T(3, 5), n: "03b BARANG deretan tabung bernama di dapur", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { }, c: cs([7.7, 0.9, -0.7], [7.8, 0.45, -2.8], 30, [7.3, 0.86, -0.85]) },
    // 04 "Tabung melon, dua puluh dua ribu. Riko? Dua minggu sekali beli."
    { t: T(4, 0), n: "04a BARANG tabung KMR 2 + Rp22.000", w: "pagi", m: "cerah", sisip: true, teks: [kecil(1.1, T(4, 6) - T(4, 0), "Rp22.000")],
      a(s, t) { }, c: frontal(() => wTab(2).add(v3(0, 0.3, 0)), { tinggi: 0.95, tinggi1: 0.8, yaw: 0.12, naik: 0.14, mm: 50 }) },
    { t: T(4, 6), n: "04b ORANG Riko masak sambil main HP, api besar", w: "pagi", m: "cerah", subjek: () => riko,
      a(s, t) { kRikoHP(t, 0.6 + s * 0.8); }, c: potret(riko, "sedang", { sudut: -0.6 }) },
    // 05 "Hari pertama, Riko ngintip kamarnya."
    { t: T(5, 0), n: "05a LEBAR Riko berjalan di teras ke kamar 2 (jembatan)", w: "senja", m: "hangat", lebar: true, subjek: () => riko,
      a(s, t) { riko.root.visible = true; Gerak.jalan(riko, 0.4 + s, { asal: [DX + 1.9, 0.95], arah: -P / 2, gaya: "santai" }); riko.lihat(v3(DX, 1.3, 0)); ekspresi(riko, "santai"); }, c: cs([DX + 2.7, 1.45, 4.6], [DX + 1.0, 1.1, 0.7], 30, [DX + 2.3, 1.45, 4.5], [DX + 0.6, 1.1, 0.7]) },
    { t: T(5, 2), n: "05b ORANG Riko melongok di kusen pintu (kamera dalam kamar)", w: "senja", m: "hangat", subjek: () => riko,
      a(s, t) { kKusen(t, s * 0.85); kToleh(t, 0.0, KS, kpl(riko)); }, c: cs([DX + 0.55, 1.35, -1.9], [DX, 1.3, 0.4], 32, [DX + 0.5, 1.35, -1.75]) },
    // 06 RIKO "Pancimu masuk angin, Bro?"
    { t: T(6, 0), n: "06a ORANG Riko meledek (bicara)", w: "senja", m: "hangat", bicara: () => riko,
      a(s, t) { kKusen(t, 2.0 + s * 0.5); kToleh(t, 0.0, KS, kpl(riko)); }, c: potret(riko, "dekat", { sudut: -0.3 }) },
    { t: TA(6) - 0.15, n: "06b ORANG dia menoleh ke Riko, cuma senyum", w: "senja", m: "hangat", subjek: () => dia,
      a(s, t) { kKusen(t, 2.6); kToleh(t, 0.15 + s * 1.1, KS, kpl(riko)); }, c: potret(dia, "sedang", { sudut: -0.25 }) },
    // 07 "Seminggu kemudian, makin aneh."
    { t: T(7, 0) + 0.4, n: "07a LEBAR dia berjalan di teras ke dapur (jembatan, hari lain)", w: "senja", m: "hangat", lebar: true, subjek: () => dia,
      a(s, t) { dia.root.visible = true; Gerak.jalan(dia, 0.3 + s, { asal: [DX + 0.5, 0.95], arah: P / 2, gaya: "santai" }); dia.lihat(v3(DX + 5, 1.4, 0.9)); ekspresi(dia, "kalem"); }, c: cs([DX + 2.4, 1.5, 4.8], [DX + 1.2, 1.0, 0.9], 30, [DX + 3.1, 1.5, 4.6], [DX + 1.9, 1.0, 0.9]) },
    { t: T(7, 2), n: "07b ORANG Riko di teras dekat dapur, heran", w: "senja", m: "hangat", subjek: () => riko,
      a(s, t) { diam(riko, t, 5.4, 1.05, P / 2 + 0.2); riko.lihat(v3(7.6, 1.2, -2.3)); ekspresi(riko, "kalem", "heran", s / 0.4); KOM1.userData.setApi(1); taruh(panci, KT1.x, KT1.y, KT1.z); diam(dia, t, KT1.x - 0.03, KT1.z + 0.52, P); }, c: potret(riko, "sedang", { sudut: -0.75 }) },
    // 08 "Kompor baru nyala lima menit, udah dimatiin. Nasinya masih berair."
    { t: T(8, 0), n: "08a BARANG kompor 1 menyala + 5 menit", w: "senja", m: "hangat", sisip: true, teks: [kecil(0.5, T(8, 5) - T(8, 0), "5 menit")],
      a(s, t) { KOM1.userData.setApi(1); taruh(panci, KT1.x, KT1.y, KT1.z); }, c: frontal(KT1.clone().add(v3(0, 0.12, 0)), { tinggi: 0.75, tinggi1: 0.62, yaw: 0.45, naik: 0.28, mm: 50 }) },
    { t: T(8, 5), n: "08b ORANG dia mematikan kompor (melirik jam)", w: "senja", m: "hangat", subjek: () => dia,
      a(s, t) { kMatikan(t, 1.5 + s * 1.05); }, c: cs([KT1.x + 1.5, 1.42, KT1.z + 0.42], [KT1.x, 1.08, KT1.z + 0.5], 32, [KT1.x + 1.4, 1.4, KT1.z + 0.44]) },
    { t: T(8, 7), n: "08c BARANG nasi masih berair (tutup dibuka)", w: "senja", m: "hangat", sisip: true, tanpaZoom: true,
      a(s, t) { taruh(panci, KT1.x, KT1.y, KT1.z); panci.userData.setIsi(0.15); panci.userData.setTutup(1); }, c: frontal(KT1.clone().add(v3(0, 0.13, 0)), { tinggi: 0.5, tinggi1: 0.42, yaw: 0.3, naik: 1.0, mm: 50 }) },
    // 09 "Panci diangkat. Masuk kardus. Dibungkus handuk. Diselimutin lagi."
    { t: T(9, 0), n: "09a ORANG dia mengangkat panci dari kompor", w: "senja", m: "hangat", subjek: () => dia,
      a(s, t) { kAngkat(t, 0.9 + s * 1.7); }, c: cs([KT1.x - 1.45, 1.4, KT1.z + 0.55], [KT1.x, 1.05, KT1.z + 0.62], 32) },
    { t: T(9, 1) + 0.25, n: "09b LEBAR dia membawa panci lewat teras (jembatan)", w: "senja", m: "hangat", lebar: true, subjek: () => dia, tanpaZoom: true, luncur: false,
      a(s, t) { kBawa(dia, t, 0.5 + s, DX + 2.2, 0.95, -P / 2); }, c: cs([DX + 2.2, 1.35, 3.6], [DX + 1.2, 1.0, 0.8], 30) },
    { t: T(9, 2), n: "09c BARANG panci masuk kardus (atas)", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { kMasuk(t, s, KS); taruh(bantalK, KS.x - 0.36, KS.y, KS.z + 0.05, P / 2); }, c: frontal(KS.clone().add(v3(0, 0.42, -0.2)), { tinggi: 1.35, tinggi1: 1.2, yaw: 0.25, naik: 0.45, mm: 45 }) },
    { t: T(9, 4), n: "09d ORANG dia membungkus panci dengan handuk", w: "senja", m: "hangat", potong: true, subjek: () => dia, luncur: false,
      a(s, t) { kBungkus(t, 0.25 + s * 1.3, KS); }, c: potret(dia, "sedang", { sudut: 0.45 }) },
    { t: T(9, 6), n: "09e BARANG selimut ditarik menutupi kardus", w: "senja", m: "hangat", potong: true, subjek: () => dia,
      a(s, t) { kBungkus(t, 1.65 + s * 1.7, KS); }, c: relP(KS, [-0.75, 0.85, 1.45], [0.05, 0.3, -0.2], 34) },
    // 10 "Bu Kos lewat, nahan ketawa."
    { t: T(10, 0), n: "10a LEBAR Bu Kos lewat di depan pintu (kamera dalam kamar)", w: "senja", m: "hangat", lebar: true, subjek: () => bukos,
      a(s, t) { bundel(KS, 1); kBuKos(t, BK_U(t)); }, c: cs([DX + 0.75, 1.3, -1.95], [DX - 0.1, 1.2, 0.6], 28) },
    { t: T(10, 3), n: "10b ORANG Bu Kos menutup mulut menahan tawa", w: "senja", m: "hangat", subjek: () => bukos,
      a(s, t) { bundel(KS, 1); kBuKos(t, BK_U(t)); }, c: cs([DX + 0.4, 1.38, -1.55], [DX - 0.02, 1.3, 0.72], 34, [DX + 0.36, 1.38, -1.4]) },
    // 11 BU KOS "Nasi setengah mateng kok dikelonin?"
    { t: T(11, 0), n: "11a ORANG Bu Kos meledek (bicara)", w: "senja", m: "hangat", bicara: () => bukos,
      a(s, t) { bundel(KS, 1); kBuKos(t, BK_U(t)); }, c: potret(bukos, "dekat", { sudut: -0.3 }) },
    // 12 "Mau dilarang? Itu kasurnya sendiri. Mau dibiarin? Tiap sore, panci tidur."
    { t: T(12, 0), n: "12a ORANG Bu Kos di teras menggaruk kepala (dilarang?)", w: "senja", m: "hangat", subjek: () => bukos,
      a(s, t) { gestur(bukos, t, "garuk", seg(s, 0, 0.4), DX + 0.9, 1.1, 0.35, s); bukos.lihat(RL(bukos, 0.5, 1.4, 1.5)); ekspresi(bukos, "bingung"); }, c: potret(bukos, "sedang", { sudut: -0.2 }) },
    { t: T(12, 2), n: "12b BARANG kasurnya sendiri: bundel di kasur", w: "senja", m: "hangat", potong: true, sisip: true,
      a(s, t) { bundel(KS, 1); }, c: relP(KS, [1.15, 1.35, 1.7], [-0.35, 0.15, 0], 30, [1.0, 1.25, 1.5]) },
    { t: T(12, 5), n: "12c ORANG Bu Kos angkat bahu (dibiarin?)", w: "senja", m: "hangat", subjek: () => bukos,
      a(s, t) { gestur(bukos, t, "bahu", seg(s, 0, 0.35) * (1 - seg(s, 0.8, 1.0)), DX + 0.9, 1.1, -0.3, s); bukos.lihat(RL(bukos, 0, 1.45, 2)); ekspresi(bukos, "cemas"); }, c: potret(bukos, "sedang", { sudut: 0.25 }) },
    { t: T(12, 7), n: "12d LEBAR senja: panci tidur, dilihat lewat jendela", w: "senja", m: "hangat", sisip: true,
      a(s, t) { bundel(KS, 1); }, c: cs([-0.55, 1.5, 1.7], [-1.98, 0.42, -2.08], 55, [-0.62, 1.48, 1.5]) },
    // 13 "Lama-lama, Riko mulai merhatiin tabung."
    { t: T(13, 0), n: "13a ORANG Riko di dapur memperhatikan tabung", w: "pagi", m: "cerah", subjek: () => riko,
      a(s, t) { diam(riko, t, 6.45, -2.05, P / 2 + 0.35); riko.lihat(wTab(2).add(v3(0, 0.3, 0))); ekspresi(riko, "heran", "curiga", s / 0.6); }, c: potret(riko, "sedang", { sudut: -0.85 }) },
    { t: T(13, 3), n: "13b BARANG tabung KMR 2 dari atas (sudut pandang Riko)", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { }, c: frontal(() => wTab(2).add(v3(0, 0.3, 0)), { tinggi: 0.95, tinggi1: 0.82, yaw: 0.6, naik: 0.42, mm: 45 }) },
    // 14 "Tabung Riko, habis. Beli lagi. Habis lagi."
    { t: T(14, 0), n: "14a ORANG Riko angkat tabungnya: enteng, kosong", w: "pagi", m: "cerah", subjek: () => riko,
      a(s, t) { kTabung(riko, t, 0.7 + s * 1.25, 1, true); }, c: cs([TB_ASAL[1][0].x + 0.26 - 0.95, 1.2, 0.25], [TB_ASAL[1][0].x + 0.12, 0.9, -2.15], 32) },
    { t: T(14, 3), n: "14b BARANG kalender: coretan beli gas bertambah", w: "pagi", m: "cerah", sisip: true, coret: (s) => (s < T(14, 5) - T(14, 3) ? 1 : 2), punch: 0.06,
      a(s, t) { }, c: frontal(SK.titik.kalender.clone().add(v3(0, -0.08, 0)), { tinggi: 0.75, tinggi1: 0.66, yaw: -P / 2 + 0.15, mm: 50 }) },
    // 15 "Tabung dia? Diangkat, masih berat."
    { t: T(15, 0), n: "15a BARANG tabung KMR 2 (sudut rendah)", w: "pagi", m: "cerah", sisip: true, coret: () => 2,
      a(s, t) { }, c: frontal(() => wTab(2).add(v3(0, 0.26, 0)), { tinggi: 0.85, tinggi1: 0.72, yaw: 0.65, naik: -0.02, mm: 50 }) },
    { t: T(15, 2), n: "15b ORANG dia angkat tabungnya: masih berat; Riko melongo", w: "pagi", m: "cerah", subjek: () => dia, coret: () => 2,
      a(s, t) { kTabung(dia, t, 0.95 + s * 1.0, 2, false); diam(riko, t, 7.05, -1.25, P / 2 + 0.25); riko.lihat(TB[2].position.clone().add(v3(0, 0.25, 0))); ekspresi(riko, "kalem", "melongo", (s - 0.6) / 0.3); },
      c: cs([TB_ASAL[2][0].x - 0.55, 1.55, 0.35], [TB_ASAL[2][0].x - 0.15, 0.7, -2.0], 30) },
    // 16 "Agen gas sampai curiga. Dikira dia beli di tempat lain."
    { t: T(16, 0), n: "16a ORANG agen gas melirik tabung KMR 2, usap dagu", w: "pagi", m: "cerah", subjek: () => agen, coret: () => 2,
      a(s, t) { kAgenCuriga(t, 0.4 + s); }, c: potret(agen, "sedang", { sudut: 0.5 }) },
    { t: T(16, 4), n: "16b DUA agen menyipit ke dia; dia senyum polos", w: "pagi", m: "cerah", subjek: () => agen, coret: () => 2,
      a(s, t) { kAgenCuriga(t, 2.2, kpl(dia)); agen.root.rotation.y += 0.55; agen.root.updateMatrixWorld(true); diam(dia, t, 8.0, -1.35, P / 2 - 0.85); dia.lihat(kpl(agen)); ekspresi(dia, "senyum"); }, c: cs([8.35, 1.55, 1.0], [8.65, 1.2, -1.7], 32, [8.45, 1.53, 0.8]) },
    // 17 "Suatu sore, Riko nggak tahan."
    { t: T(17, 0), n: "17a LEBAR senja: Riko mengendap di teras ke kamar 2 (jembatan)", w: "senja", m: "hangat", lebar: true, subjek: () => riko,
      a(s, t) { riko.root.visible = true; GX.endap(riko, 0.5 + s, { asal: [DX + 2.3, 0.95], arah: -P / 2, tengok: 1 }); riko.root.updateMatrixWorld(true); ekspresi(riko, "tegang"); }, c: cs([DX + 2.6, 1.3, 4.2], [DX + 1.3, 0.8, 0.7], 30, [DX + 2.2, 1.3, 4.1], [DX + 0.9, 0.8, 0.7]) },
    { t: T(17, 2), n: "17b ORANG wajah Riko tegang, mengendap", w: "senja", m: "hangat", subjek: () => riko,
      a(s, t) { riko.root.visible = true; GX.endap(riko, 1.6 + s, { asal: [DX + 2.3, 0.95], arah: -P / 2, tengok: 0.6 }); riko.root.updateMatrixWorld(true); ekspresi(riko, "tegang"); }, c: potret(riko, "dekat", { sudut: 0.45 }) },
    // 18 "Selimut itu dibuka."
    { t: T(18, 0), n: "18a ORANG Riko jongkok menyibak selimut", w: "senja", m: "hangat", potong: true, subjek: () => riko, luncur: false,
      a(s, t) { kSibak(t, 1.7 + s * 1.3); }, c: relP(KS, [0.55, 0.8, 1.55], [-0.02, 0.4, -0.3], 34) },
    // 19 "Nasinya pulen. Masih panas. Padahal kompornya mati dari sejam lalu."
    { t: T(19, 0), n: "19a BARANG nasi pulen + uap menyembur (atas)", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { bundel(KS, 0.05, { handuk: 0.7 }); panci.userData.setTutup(1); UAP = [KS.clone().add(v3(0, 0.2, 0)), Math.min(1.5, s * 0.8), 1]; }, c: frontal(KS.clone().add(v3(0, 0.24, 0)), { tinggi: 0.6, tinggi1: 0.5, yaw: 0.4, naik: 0.95, mm: 50 }) },
    { t: T(19, 2), n: "19b ORANG Riko melongo, menoleh ke kamera + ±80°C", w: "senja", m: "hangat", potong: true, subjek: () => riko, luncur: false, teks: [kecil(0.1, T(19, 4) - T(19, 2), "masih ±80°C")],
      a(s, t) { kMelongo(t, 0.45 + s * 1.2, RL(riko, -0.4, 1.0, 2.0)); UAP = [KS.clone().add(v3(0, 0.2, 0)), 1.2 + s, 0.8]; }, c: potret(riko, "sedang", { sudut: 0.3, skala: 1.2 }) },
    { t: T(19, 4), n: "19c BARANG kompor 1 mati, dingin", w: "senja", m: "redup", sisip: true,
      a(s, t) { }, c: frontal(KT1.clone().add(v3(0, 0.06, 0)), { tinggi: 0.6, tinggi1: 0.5, yaw: -0.4, naik: 0.35, mm: 50 }) },
    { t: T(19, 8), n: "19d BARANG jam dapur: sejam lalu (jarum berputar 4.05 -> 5.05)", w: "senja", m: "redup", sisip: true, luncur: false, teks: [kecil(0.05, TA(19) - T(19, 8) + 0.3, "1 jam")],
      a(s, t) { JAM_D.userData.setWaktu(4, 5 + 60 * seg(s, 0.0, 0.75)); }, c: frontal(SK.titik.jamDapur, { tinggi: 0.6, tinggi1: 0.52, yaw: 0.1, mm: 50 }) },
    // 20 "Konon, panasnya nggak ke mana-mana. Ketahan selimut."
    { t: T(20, 0), n: "20a TEMBUS panci menyala, panas memantul di bawah selimut", w: "senja", m: "hangat", potong: true, sisip: true,
      a(s, t) { xray(KS, { bantal: false }); }, c: frontal(KS.clone().add(v3(0, 0.14, 0)), { tinggi: 0.95, tinggi1: 0.8, yaw: 0.2, naik: 0.12, mm: 50 }) },
    { t: T(20, 5), n: "20b TEMBUS dekat: butir panas menabrak selimut, balik lagi", w: "senja", m: "hangat", potong: true, sisip: true,
      a(s, t) { xray(KS, { bantal: false }); }, c: frontal(KS.clone().add(v3(0, 0.22, 0)), { tinggi: 0.62, tinggi1: 0.55, yaw: -0.6, naik: 0.45, mm: 50 }) },
    // 21 "Jadi nasinya terus mateng sendiri. Tanpa api."
    { t: T(21, 0), n: "21a TEMBUS atas: nasi berair → pulen", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true, teks: [kecil(0.3, T(21, 5) - T(21, 0), "45–60 menit")],
      a(s, t) { xray(KS, { bantal: false, tanpaTutup: true }); panci.userData.setIsi(0.15 + 0.85 * seg(s, 0.3, 1.9)); }, c: frontal(KS.clone().add(v3(0, 0.16, 0)), { tinggi: 0.55, tinggi1: 0.46, yaw: 0.3, naik: 1.05, mm: 50 }) },
    { t: T(21, 5), n: "21b BARANG tombol kompor di posisi mati, tanpa api", w: "senja", m: "redup", sisip: true,
      a(s, t) { }, c: frontal(() => KOM1.localToWorld(v3(0, 0.05, 0.18)), { tinggi: 0.42, tinggi1: 0.36, yaw: 0.25, naik: 0.15, mm: 50 }) },
    // 22 "Cara ini dulu dipake orang Inggris, waktu Perang Dunia Kedua. Buat ngirit bahan bakar."
    { t: T(22, 0), n: "22a KILAS peti jerami berisi panci (haybox)", w: "pagi", m: "kilas", sisip: true, teks: [kecil(0.5, T(22, 10) - T(22, 0), "“Haybox”<br>Inggris, 1940-an")],
      a(s, t) { HAY.visible = true; HAYP.rotation.x = -1.9; }, c: frontal(HAY.position.clone().add(v3(0, 0.35, 0)), { tinggi: 1.2, tinggi1: 1.0, yaw: 0.5, naik: 0.6, mm: 45 }) },
    { t: T(22, 10), n: "22b KILAS tutup peti ditutup: tanpa bahan bakar", w: "pagi", m: "kilas", sisip: true, tanpaZoom: true,
      a(s, t) { HAY.visible = true; HAYP.rotation.x = -1.9 * (1 - seg(s, 0.1, 0.8)); }, c: frontal(HAY.position.clone().add(v3(0, 0.38, 0)), { tinggi: 1.05, tinggi1: 0.95, yaw: -0.55, naik: 0.35, mm: 45 }) },
    // 23 "Lima menit di api. Sisanya, gratis."
    { t: T(23, 0), n: "23a BARANG api 5 menit di kompor 1", w: "senja", m: "hangat", sisip: true, teks: [kecil(0.1, T(23, 4) - T(23, 0), "5 menit")],
      a(s, t) { KOM1.userData.setApi(1); taruh(panci, KT1.x, KT1.y, KT1.z); }, c: frontal(KT1.clone().add(v3(0, 0.1, 0)), { tinggi: 0.6, tinggi1: 0.52, yaw: -0.5, naik: 0.15, mm: 50 }) },
    { t: T(23, 4), n: "23b BARANG bundel di kasur + GRATIS", w: "senja", m: "hangat", potong: true, sisip: true, dorong: true, teks: [kecil(0.1, TA(23) - T(23, 4) + 0.2, "GRATIS")],
      a(s, t) { bundel(KS, 1); }, c: relP(KS, [0.35, 0.55, 1.25], [-0.1, 0.18, 0], 40) },
    // 24 "Tabung Riko, dua minggu. Tabung dia, tiga minggu."
    { t: T(24, 0), n: "24a BARANG tabung RIKO: 2 minggu", w: "pagi", m: "cerah", sisip: true, teks: [kecil(0.25, T(24, 4) - T(24, 0), "2 minggu")],
      a(s, t) { }, c: frontal(() => wTab(1).add(v3(0, 0.27, 0)), { tinggi: 0.85, tinggi1: 0.75, yaw: -0.35, naik: 0.1, mm: 50 }) },
    { t: T(24, 4), n: "24b BARANG tabung KMR 2: 3 minggu", w: "pagi", m: "cerah", sisip: true, teks: [kecil(0.25, TA(24) - T(24, 4) + 0.2, "3 minggu")],
      a(s, t) { }, c: frontal(() => wTab(2).add(v3(0, 0.27, 0)), { tinggi: 0.85, tinggi1: 0.75, yaw: 0.35, naik: 0.1, mm: 50 }) },
    // 25 "Setahun, beda sembilan tabung. Dua ratus ribu. Kuota dua bulan."
    { t: T(25, 0), n: "25a BARANG 9 tabung berjajar di halaman", w: "pagi", m: "cerah", sisip: true, teks: [kecil(0.6, T(25, 4) - T(25, 0), "9 tabung / tahun")],
      a(s, t) { SEMBILAN.visible = true; }, c: cs([2.9, 0.75, 4.9], [-0.6, 0.3, 3.45], 30, [2.6, 0.72, 4.7]) },
    { t: T(25, 4), n: "25b ORANG dia senyum: ≈ Rp200.000", w: "pagi", m: "cerah", potong: true, subjek: () => dia, teks: [kecil(0.05, T(25, 7) - T(25, 4), "9 × Rp22.000<br>≈ Rp200.000")],
      a(s, t) { diam(dia, t, -1.2, -1.2, 0.2); dia.lihat(RL(dia, 0, 1.5, 2)); ekspresi(dia, "senyum", "bahagia", s / 0.4); }, c: potret(dia, "sedang", { sudut: 0.1 }) },
    { t: T(25, 7), n: "25c ORANG dia main HP: kuota 2 bulan", w: "pagi", m: "cerah", potong: true, subjek: () => dia, teks: [kecil(0.1, TA(25) - T(25, 7) + 0.15, "kuota 2 bulan")],
      a(s, t) { kHP(dia, t, -1.2, -1.2, 0.35, "bahagia"); }, c: potret(dia, "sedang", { sudut: -0.35 }) },
    // 26 "Modalnya, selimut bekas."
    { t: T(26, 0), n: "26a BARANG selimut bekas di atas bundel", w: "senja", m: "hangat", potong: true, sisip: true,
      a(s, t) { bundel(KS, 1); }, c: relP(KS, [0.55, 0.32, 0.45], [-0.05, 0.27, 0], 45, [0.5, 0.3, 0.4]) },
    // 27 "Besoknya, panci Riko ikut tidur. Seminggu kemudian, satu kos."
    { t: T(27, 0), n: "27a ORANG Riko menyelimuti pancinya di kamar 3", w: "senja", m: "hangat", subjek: () => riko,
      a(s, t) { kRikoSelimut(t, 0.35 + s * 1.15); }, c: relP(KS3, [-0.55, 0.85, 1.55], [0.0, 0.52, -0.25], 34) },
    { t: T(27, 5), n: "27b LEBAR lorong: semua panci berselimut", w: "pagi", m: "cerah", lebar: true, sisip: true, lorong: true,
      a(s, t) { }, c: cs([9.2, 1.3, 1.75], [2.5, 0.2, 0.6], 40, [8.7, 1.25, 1.7]) },
    // 28 "Itulah kenapa dia nyelimutin pancinya."
    { t: T(28, 0), n: "28a ORANG dia menepuk bundel di kasur", w: "senja", m: "hangat", potong: true, subjek: () => dia,
      a(s, t) { kSelimut(dia, t, 1.7 + s * 0.8, KS, { bundel: true }); }, c: potret(dia, "sedang", { sudut: -0.3 }) },
    { t: T(28, 3), n: "28b BARANG tangan menepuk selimut", w: "senja", m: "hangat", potong: true, sisip: true, tanpaZoom: true,
      a(s, t) { kSelimut(dia, t, 2.0 + (s * 0.9) % 1.3, KS, { bundel: true }); }, c: relP(KS, [0.62, 0.4, 0.62], [-0.05, 0.25, 0], 42, [0.55, 0.38, 0.55]) },
    // 29 "Masalahnya, satu sore, panci di lorong ketuker semua."
    { t: T(29, 0), n: "29a LEBAR senja: lorong penuh panci berselimut", w: "senja", m: "hangat", lebar: true, sisip: true,
      a(s, t) { lorong(null); }, c: cs([-5.2, 1.5, 2.6], [0.2, 0.2, 0.6], 30, [-4.7, 1.45, 2.4]) },
    { t: T(29, 6), n: "29b BARANG panci-panci melompat bertukar tempat (ketuker)", w: "senja", m: "hangat", sisip: true, tanpaZoom: true,
      a(s, t) { lorong(s); }, c: cs([2.9, 1.75, 1.75], [-0.75, 0.25, 0.6], 30) },
    // 30 "Riko kebagian yang selimutnya motif bunga-bunga."
    { t: T(30, 0), n: "30a ORANG Riko membawa panci berselimut bunga, riang", w: "senja", m: "hangat", subjek: () => riko, luncur: false,
      a(s, t) { kBawa(riko, t, 0.3 + s, DX3 + 2.6, 0.95, -P / 2); panci.userData.setTutup(0); selBunga.visible = true; selBunga.position.set(0, 0, 0); selBunga.userData.set(1, panci.position.clone().add(v3(0, -0.24, 0)), { r: 0.15, h: 0.42 }); ekspresi(riko, "santai"); }, c: potret(riko, "sedang", { sudut: 0.55 }) },
    { t: T(30, 4), n: "30b BARANG CU selimut motif bunga (= daster Bu Kos)", w: "senja", m: "hangat", sisip: true, tanpaZoom: true,
      a(s, t) { taruh(panci, KS3.x, KS3.y, KS3.z); selBunga.visible = true; selBunga.position.set(0, 0, 0); selBunga.userData.set(1, KS3.clone(), BENTUK_P); }, c: relP(KS3, [0.5, 0.42, 0.6], [0, 0.14, 0], 45, [0.42, 0.38, 0.5]) },
    // 31 "Dibuka. Isinya beras. Belum dimasak sama sekali."
    { t: T(31, 0), n: "31a ORANG Riko menyibak selimut bunga di kamarnya", w: "senja", m: "hangat", subjek: () => riko, luncur: false,
      a(s, t) { kBukaBunga(t, 0.6 + s * 1.6, false); }, c: relP(KS3, [-0.5, 0.82, 1.55], [0.0, 0.42, -0.3], 34) },
    { t: T(31, 1), n: "31b BARANG CU beras mentah, kering", w: "senja", m: "hangat", sisip: true, tanpaZoom: true,
      a(s, t) { kBukaBunga(t, 0, true); riko.root.visible = false; }, c: frontal(KS3.clone().add(v3(0, 0.12, 0)), { tinggi: 0.5, tinggi1: 0.42, yaw: 0.3, naik: 1.0, mm: 50 }) },
    { t: T(31, 3), n: "31c ORANG Riko melongo, menoleh ke kamera", w: "senja", m: "hangat", subjek: () => riko, luncur: false,
      a(s, t) { kBukaBunga(t, s, true); }, c: potret(riko, "sedang", { sudut: -0.3, skala: 1.2 }) },
    // 32 "Punya Bu Kos. Ikut nyelimutin, lupa direbus."
    { t: T(32, 0), n: "32a ORANG Bu Kos di pintu kamar 3: sadar, malu", w: "senja", m: "hangat", subjek: () => bukos, luncur: false,
      a(s, t) { kBuKosMalu(t, s); kBukaBunga(t, 1.5, true); }, c: cs([DX3 + 0.45, 1.38, -1.5], [DX3 - 0.02, 1.32, 0.6], 36, [DX3 + 0.4, 1.38, -1.35]) },
    { t: T(32, 5), n: "32b PUNCHLINE Bu Kos ngeloyor di teras, menutup mulut", w: "senja", m: "hangat", subjek: () => bukos, luncur: false,
      a(s, t) { kBuKosPergi(t, s); }, c: potret(bukos, "sedang", { sudut: 0.55 }) }
  ];
  const DUR = TA(32) + 0.95;

  // ---------------- lapis bersama: lip-sync penutur dialog + gerak kamera pelan ----------------
  const BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_SELIMUT }), PENUTUR = [[riko, "Riko"], [bukos, "Bu Kos"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    if (sh.dorong) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.08 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };
    else sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });

  // ---------------- ikon komik kecil (? ! HEHE keringat Zzz) ----------------
  const kp = (k) => () => (k.root.visible ? [{ p: kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  const EFEK = [
    { t: T(10, 3) + 0.2, d: 1.2, jenis: "ikon", teks: "HEHE", di: kp(bukos) },
    { t: T(11, 4) + 0.2, d: 1.0, jenis: "ikon", teks: "?", di: kp(bukos), sisi: -1 },
    { t: T(12, 7) + 0.4, d: 1.6, jenis: "ikon", teks: "Zzz", di: () => [{ p: KS.clone().add(v3(0.05, 0.42, 0)), r: 0.2 }] },
    { t: T(14, 0) + 1.6, d: 1.0, jenis: "ikon", teks: "keringat", di: kp(riko) },
    { t: T(16, 0) + 0.4, d: 1.4, jenis: "ikon", teks: "?", di: kp(agen) },
    { t: T(19, 2) + 0.1, d: 0.9, jenis: "ikon", teks: "!", di: kp(riko) },
    { t: T(31, 3) + 0.15, d: 0.9, jenis: "ikon", teks: "!", di: kp(riko) },
    { t: T(32, 1) + 0.2, d: 1.4, jenis: "ikon", teks: "keringat", di: kp(bukos) },
    { t: T(32, 5) + 0.2, d: 1.6, jenis: "ikon", teks: "keringat", di: kp(bukos) }
  ];

  K.mulai({
    nama: "SelimutPanci", DUR, SHOT, BENDA,
    GRADE: { cerah: { sat: 0.94, kon: 1.0, suhu: 0.03, exp: 1.02, vig: 0.14 }, hangat: { sat: 0.95, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.24 }, redup: { sat: 0.86, kon: 1.05, suhu: -0.02, exp: 0.96, vig: 0.32 } },
    env: ["pagi", "senja"], KATA,
    LUNCUR: 0.55, SUB: { kata: 2, kapital: false }, EFEK,
    KUNING: new Set(["NYELIMUTIN", "KASUR", "BAYI", "RIBU", "MINGGU", "ANEH", "LIMA", "BERAIR", "KARDUS", "HANDUK", "DISELIMUTIN", "KETAWA", "DIKELONIN", "TIDUR", "HABIS", "BERAT", "CURIGA", "DIBUKA", "PULEN", "PANAS", "SEJAM", "SELIMUT", "INGGRIS", "GRATIS", "SEMBILAN", "RATUS", "KUOTA", "BEKAS", "KOS", "KETUKER", "BUNGA-BUNGA", "BERAS", "DIMASAK", "DIREBUS"]),
    reset(t, sh) {
      const s = t - (sh.t0 || 0); SK.setPotong(!!sh.potong); SK.setJualSelimut(!!sh.jual); SK.setLorongPanci(!!sh.lorong); SK.setCoret(sh.coret ? sh.coret(s) : 0); SK.setLampu(sh.w === "senja" ? 1 : 0.6);
      SK.kompor.forEach((k) => k.userData.setApi(0)); TB.forEach((tb, i) => { tb.position.copy(TB_ASAL[i][0]); tb.rotation.set(0, TB_ASAL[i][1], 0); }); SELANG.forEach((o) => (o.visible = true));
      panci.userData.setTutup(0); panci.userData.setIsi(1); panci.userData.tutup.visible = true; BERAS.visible = false; kardus.userData.setLipat(0); handuk.userData.set(1); HAYP.rotation.x = 0; JAM_D.userData.setWaktu(4, 5);
      if (TEMBUS) { tembus(null); TEMBUS = false; } UAP = null; BUTIR = null;
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) {
      SK.update(t); if (TEMBUS) tembus(0.28);
      if (UAP) uap.update(t, UAP[0], UAP[1], UAP[2]); else uap.update(t, v3(0, -9, 0), 0, 0);
      if (BUTIR) { const { pc, h, r } = BUTIR; PANAS.visible = true; GLOW.material.opacity = 0.26 + 0.08 * Math.sin(t * 5);
        PANAS.children.forEach((sp, i) => { const f = (t * 0.55 + i * 0.137) % 1, a = i * 2.39996 + t * 0.4, tri = f < 0.5 ? f * 2 : 2 - f * 2, rr = r * (0.35 + 0.55 * ((i * 0.618) % 1));   // naik ke bawah selimut lalu memantul turun
          sp.position.set(pc.x + Math.cos(a) * rr, pc.y + 0.06 + tri * (h - 0.04), pc.z + Math.sin(a) * rr * 0.9); sp.material.opacity = 0.55 + 0.45 * (tri > 0.92 ? 1 : tri); sp.scale.setScalar(tri > 0.92 ? 0.06 : 0.04); }); }
      const c = CATAT.find(([a, b]) => t >= a && t < b); if (c) { if (CT.dataset.k !== c[2]) { CT.dataset.k = c[2]; CT.textContent = c[2]; } CT.style.opacity = seg(t, c[0], c[0] + 0.25) * (1 - seg(t, c[1] - 0.25, c[1])) * 0.92; } else CT.style.opacity = 0;
    },
    awal: 0.6
  });
})();
