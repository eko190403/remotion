/* LAYANGAN SAWAH — adegan final 9:16 (14 Des 2026). Naskah v5 (NASKAH.md, 14 paragraf). Waktu dikunci ke [paragraf, kata] dari kata-layang.js (VO Denas + jeda, vo/vo_jeda.wav 97,5 dtk).
   Dunia = SetKampung.duniaLayang (properti-layang3d.js): +X = timur. Lapangan di asal, rumah x 31–38, sawah x 46–172, lapak (100, 7), galah (101,8; 6,1), toko Juki (−45, 24,5).
   Aturan bocor: tak ada layangan meluncur sebelum "Satu putus"; galah kosong sampai layangan pertama nyangkut (50,9). Galah belum ada di S2–S6 (dibawa di S7).
   Angin bertiup ke +X (barat → timur) sampai "kain merah itu berbalik" (paragraf 13), lalu ke −X (ke toko Juki).
   Kartu gerak dari gerak-layang.js (Lab_Gerak.html) dipasang di titik dunia lewat RL()/LT(). */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.3, ambang: 1.4 } }), { T3, cl, ss, lerp, v3, scene, tk, kepala, RL, potret, frontal } = K;
  const P = Math.PI, GX = GerakX, GL = GerakLucu, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));

  // ---------------- WAKTU KATA ----------------
  const KATA = window.KATA_LAYANG, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
  const T = (b, k) => { const L = BRS[b]; return L[cl(k || 0, 0, L.length - 1)][1]; }, TA = (b) => { const L = BRS[b]; return L[L.length - 1][2]; };

  // ---------------- SET ----------------
  const D = SetKampung.duniaLayang(scene, v3(0, 0, 0), {}), TT = D.titik, LP = D.benda.lapak, rak = LP.rak, meja = LP.meja, galah = LP.galah, bendera = LP.bendera, kerbau = D.benda.kerbau;
  D.grup.name = "dunia layang"; rak.name = "rak lapak"; meja.name = "meja lapak"; galah.name = "galah"; bendera.name = "kain merah"; kerbau.name = "kerbau";
  const POS0 = [rak, meja, galah, bendera].map((o) => [o, o.position.clone(), o.rotation.clone()]);
  const add = (o, n) => { if (n) o.name = n; scene.add(o); return o; };
  const M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.8 : r }, ex || {}));
  const MB = (h, op) => new T3.MeshBasicMaterial({ color: new T3.Color(h).convertSRGBToLinear(), fog: false, transparent: true, opacity: op == null ? 1 : op, side: T3.DoubleSide, depthWrite: false });
  const kvs = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const RK = { x: 101.0, z: 7.45 };   // tempat Raka jaga lapak (di sisi timur meja, menghadap jalan +Z)

  // ---------------- TOKOH ----------------
  const raka = tk("raka"), mbah = tk("mbah_karto"), juki = tk("bang_juki");
  const a1 = tk("anak_topi"), a2 = tk("anak_biru"), a3 = tk("anak_hijau"), a4 = tk("anak_oranye"), a5 = tk("anak_sd1"), a6 = tk("anak_sd2"), a7 = tk("anak_ketua"), a8 = tk("anak_hijau"), a9 = tk("anak_topi"), a10 = tk("anak_oranye");
  const ANAK = [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10];
  raka.D.label = "Raka"; mbah.D.label = "Mbah"; juki.D.label = "Bang Juki"; ANAK.forEach((k, i) => (k.D.label = "Anak " + (i + 1)));
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3 }), yakin: Object.assign({}, E0, { senyum: 0.55, kelopak: 0.35, alis: 0.12 }),
    senyumTipis: Object.assign({}, E0, { senyum: 0.3, kelopak: 0.35, miring: 0.3 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }), menimbang: Object.assign({}, E0, { alis: 0.2, alisT: 0.006, kelopak: 0.4, senyum: 0.05, miring: 0.3 }),
    cemas: Object.assign({}, E0, { alis: -0.3, alisT: 0.012, kelopak: 0.15, senyum: -0.25 }), lesu: Object.assign({}, E0, { alis: -0.28, alisT: 0.01, kelopak: 0.5, senyum: -0.3 }),
    melongo: Object.assign({}, E0, { alis: -0.3, alisT: 0.014, kelopak: 0.0, senyum: -0.1, buka: 0.45 }), pasrah: Object.assign({}, E0, { alis: -0.3, alisT: 0.01, kelopak: 0.5, senyum: -0.15, miring: 0.4 }),
    ngakak: Object.assign({}, E.senang, { senyum: 1, buka: 0.55, kelopak: 0.8 }), pamer: Object.assign({}, E.licik || E0, { senyum: 0.7, kelopak: 0.3, alis: 0.1 }),
    kaget: Object.assign({}, E.kaget, { buka: 0.3 }), terkekeh: Object.assign({}, E.senang, { senyum: 0.9, buka: 0.2, kelopak: 0.7 }), ngos: Object.assign({}, E0, { buka: 0.35, kelopak: 0.2, alis: -0.1 }),
    takjub: Object.assign({}, E0, { alis: -0.2, alisT: 0.012, kelopak: 0.0, senyum: 0.3, buka: 0.3 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PROPERTI BERGERAK ----------------
  const rakP = add(PR.rakLayang({ isi: 6 }), "rak bawaan"), pikul = add(PR.pikulan(), "pikulan"), benderaG = add(PR.benderaAngin({ tinggi: 1.2, panjang: 0.6 }), "gulungan kain");
  const pisau = add(PR.pisauRaut(), "pisau raut"), bilah = add(PR.bilahBambu({ panjang: 0.55 }), "bilah"), teplok = add(PR.lampuTeplok({ kuat: 2.2 }), "teplok");
  const kaleng = add(PR.kalengBenang({ besar: true }), "kaleng Juki"), benangT = add(PR.benang(), "benang tangan"), benangT2 = add(PR.benang({ warna: "#fff6c8" }), "benang tangan 2");
  const layA = add(PR.layangan({ warna: ["#e83a2a", "#ffd21a"], motif: "belah" }), "layangan jual");
  const layB2 = [["#1f7ad8", "#f4f0e0", "bintang"], ["#2aa84a", "#ffd21a", "mata"]].map(([a, b, m], i) => add(PR.layangan({ warna: [a, b], motif: m }), "layangan dibawa " + i));
  const layPl = [["#ffd21a", "#e8701e"], ["#e83a8a", "#ffffff"]].map((w, i) => add(PR.layangan({ warna: w, plastik: true, ekor: true, ekorPanjang: 0.8, tinggi: 0.55 }), "layangan plastik " + i));
  const tikar = add(new T3.Mesh(new T3.PlaneGeometry(1.4, 1.0), M("#c8a060", 0.95)), "tikar"); tikar.receiveShadow = true;
  const uangT = [], uangP = []; for (let i = 0; i < 6; i++) { uangT.push(add(PR.uang({ nominal: i % 2 ? 50 : 100 }), "uang")); uangP.push(add(PR.uang({ nominal: i % 2 ? 100 : 50 }), "uang")); }
  // lapak kedua: di halaman toko Juki (ending)
  const rak2 = add(PR.rakLayang({ isi: 6 }), "rak halaman toko"), meja2 = add(PR.mejaBambu(), "meja halaman toko"), galah2 = add(PR.galah({ tinggi: 10.5 }), "galah halaman toko"), bendera2 = add(PR.benderaAngin({ tinggi: 3.2 }), "kain merah toko");
  const LAPAK2 = () => { [[rak2, -46.7, 0, 21.3], [meja2, -46.2, 0, 20.15], [galah2, -47.9, -0.25, 21.5], [bendera2, -44.0, 0, 20.9]].forEach(([o, x, y, z]) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, P, 0); o.updateMatrixWorld(true); }); };

  // ---------------- DUNIA PENJELAS: BANDARA (jauh di barat daya) ----------------
  const BND = new T3.Group(); BND.position.set(-150, 0, -130); scene.add(BND); BND.name = "bandara";
  { const lt = kvs(1024, 128, (c, w, h) => { c.fillStyle = "#5a5a60"; c.fillRect(0, 0, w, h); c.fillStyle = "#f4f4f0"; for (let x = 20; x < w; x += 80) c.fillRect(x, h / 2 - 4, 44, 8); c.fillRect(0, 6, w, 5); c.fillRect(0, h - 11, w, 5); });
    const lan = new T3.Mesh(new T3.PlaneGeometry(90, 11), new T3.MeshStandardMaterial({ map: lt, roughness: 0.9 })); lan.rotation.x = -P / 2; lan.position.set(0, 0.02, -9); lan.receiveShadow = true; BND.add(lan);
    const hg = new T3.Mesh(new T3.BoxGeometry(16, 6, 10), M("#c8ccd4", 0.6)); hg.position.set(-18, 3, -26); hg.castShadow = hg.receiveShadow = true; BND.add(hg);
    const tg = new T3.Mesh(new T3.CylinderGeometry(1.2, 1.4, 9, 12), M("#e8e4dc", 0.6)); tg.position.set(14, 4.5, -24); BND.add(tg); const kb = new T3.Mesh(new T3.CylinderGeometry(2.0, 1.6, 2.2, 12), M("#3a5a7a", 0.2, { metalness: 0.4 })); kb.position.set(14, 10, -24); BND.add(kb);
    const tiang = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.07, 5.2, 10), M("#e8e8ec", 0.4, { metalness: 0.5 })); tiang.position.set(0, 2.6, 0); tiang.castShadow = true; BND.add(tiang); }
  const SOCK = new T3.Group(); SOCK.position.set(-150, 5.0, -130); scene.add(SOCK); SOCK.name = "kantong angin";
  { const st = kvs(256, 64, (c, w, h) => { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "#f4f4f0" : "#ff6a14"; c.fillRect((i * w) / 5, 0, w / 5 + 1, h); } }); st.wrapS = T3.RepeatWrapping;
    const g = new T3.CylinderGeometry(0.22, 0.48, 2.4, 20, 6, true); g.rotateZ(-P / 2); g.translate(1.25, 0, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
    const s = new T3.Mesh(g, new T3.MeshStandardMaterial({ map: st, roughness: 0.7, side: T3.DoubleSide })); s.castShadow = true; SOCK.add(s); SOCK.userData.kain = s;
    const cin = new T3.Mesh(new T3.TorusGeometry(0.48, 0.02, 6, 20), M("#e8e8ec", 0.4, { metalness: 0.5 })); cin.rotation.y = P / 2; SOCK.add(cin); }

  // ---------------- DUNIA PENJELAS: PETA KAPUR (di atas tanah, dilihat dari atas) ----------------
  const PETA = new T3.Group(); scene.add(PETA); PETA.name = "peta angin"; const PROT = new T3.Group(); PETA.add(PROT);
  const datar = (geo, mat, par, x, z, ry, y) => { const m = new T3.Mesh(geo, mat); m.rotation.set(-P / 2, 0, ry || 0); m.position.set(x, y || 1.2, z); m.renderOrder = 5; m.castShadow = m.receiveShadow = false; par.add(m); return m; };
  const panahGeo = (L, W) => { const s = new T3.Shape(); s.moveTo(0, -W / 2); s.lineTo(L - W * 1.6, -W / 2); s.lineTo(L - W * 1.6, -W * 1.4); s.lineTo(L, 0); s.lineTo(L - W * 1.6, W * 1.4); s.lineTo(L - W * 1.6, W / 2); s.lineTo(0, W / 2); s.lineTo(0, -W / 2); return new T3.ShapeGeometry(s); };
  const mPutih = MB("#ffffff", 0.92), mKuning = MB("#ffd21a", 0.95), mMerah = MB("#ff3a2a", 0.95);
  const PANAH = [-34, -18, -2, 14, 30].map((z, i) => { const m = datar(panahGeo(26, 3.2), mPutih, PROT, -52 + (i % 2) * 8, z * 1.3, 0, 1.3); return m; });
  const LINTAS = [], NL = 34, ujungL = v3(100, 0, 7), kurva = (f) => v3(lerp(2, ujungL.x, f), 0, lerp(0, ujungL.z, f) - 9 * Math.sin(f * P));
  for (let i = 0; i < NL; i++) { const f = (i + 0.5) / NL, a = kurva(f), b = kurva(f + 0.01), m = datar(new T3.PlaneGeometry(2.4, 1.9), mKuning, PROT, a.x, a.z, Math.atan2(-(b.z - a.z), b.x - a.x), 1.25); LINTAS.push(m); }
  const tandaLapak = datar(new T3.CircleGeometry(4.6, 28), mMerah, PROT, ujungL.x, ujungL.z, 0, 1.3), tandaLapak2 = datar(new T3.RingGeometry(4.6, 6.2, 28), mPutih, PROT, ujungL.x, ujungL.z, 0, 1.28);
  const silang = new T3.Group(); PETA.add(silang); datar(new T3.RingGeometry(6.5, 8, 36), mMerah, silang, 0, 0, 0, 1.3); datar(new T3.PlaneGeometry(17, 1.6), mMerah, silang, 0, 0, P / 4, 1.32); datar(new T3.PlaneGeometry(17, 1.6), mMerah, silang, 0, 0, -P / 4, 1.32);
  function peta(t, o) {   // o: { silang 0..1, lintas 0..1, putar rad, geser 0..1 }
    PETA.visible = true; silang.visible = o.silang > 0.01; silang.scale.setScalar(0.6 + 0.4 * ss(o.silang));
    PROT.rotation.y = o.putar || 0; PANAH.forEach((m, i) => { m.position.x = -52 + (i % 2) * 8 + ((t * 9 + i * 3) % 14); m.material.opacity = 0.92; });
    const n = Math.floor(o.lintas * NL); LINTAS.forEach((m, i) => (m.visible = i < n));
    tandaLapak.visible = tandaLapak2.visible = o.lintas > 0.95; const s = 1 + 0.12 * Math.sin(t * 8); tandaLapak.scale.setScalar(s); tandaLapak2.scale.setScalar(s);
  }

  // ---------------- LAYANGAN DI LANGIT: terikat, putus, meluncur, nyangkut ----------------
  const WK = [["#e83a2a", "#ffd21a", "belah"], ["#1f7ad8", "#f4f0e0", "bintang"], ["#2aa84a", "#ffd21a", "mata"], ["#f28a1a", "#141414", "garis"], ["#8a3ad8", "#f4f0e0", "belah"],
    ["#ffd21a", "#e83a2a", "bintang"], ["#e83a8a", "#ffffff", "mata"], ["#14a8c8", "#ffd21a", "garis"], ["#c83a2a", "#1f7ad8", "belah"], ["#2a2a2a", "#ffd21a", "bintang"]];
  const ANCH = [[-3, 4], [-8, -4], [-12, 6], [-5, -9], [-14, -2], [-1, -6], [-9, 9], [-16, 4], [-6, 1], [-11, -8]];
  const SAMPAI = [T(8, 10) + 0.15, T(8, 13), T(8, 15), T(8, 16) + 0.2, T(8, 18), T(8, 19) + 0.25, T(8, 20) + 0.2, T(8, 20) + 0.7, T(9, 0) + 0.3, T(9, 2) + 0.3];
  const PUTUS = SAMPAI.map((a, i) => (i === 0 ? T(8, 1) + 0.05 : Math.max(T(8, 2) + 0.2 + i * 0.15, a - 6)));
  const LAY = WK.map(([a, b, m], i) => { const L = add(PR.layangan({ warna: [a, b], motif: m }), "layangan putus " + i); L.scale.setScalar(2.0); return L; });
  const BEN = WK.map((w, i) => add(PR.benang({ r: 0.014 }), "benang " + i));
  const TETAP = [[-2, -11], [-15, 10], [-19, -6]].map(([x, z], i) => { const L = add(PR.layangan({ warna: [["#ffffff", "#e83a2a"], ["#1f7ad8", "#ffd21a"], ["#2aa84a", "#f4f0e0"]][i], motif: ["garis", "belah", "mata"][i] }), "layangan tetap " + i); L.scale.setScalar(2.0); return { L, B: add(PR.benang({ r: 0.014 }), "benang tetap " + i), A: v3(x, 0.95, z) }; });
  const PROMO = add(PR.layangan({ warna: ["#ffd21a", "#e8701e"], plastik: true, ekor: true, teks: "TOKO\nJUKI", tinggi: 2.0, ekorPanjang: 2.2 }), "layangan promosi Juki"), BPROMO = add(PR.benang({ r: 0.016 }), "benang promosi");
  const PROMO_P = T(8, 19), PROMO_S = T(9, 13);   // putus diam-diam saat semua mata ke kain merah; nyangkut di galah saat Raka melayani
  const KE = add(PR.layangan({ warna: ["#14a8c8", "#ffffff"], motif: "bintang" }), "layangan ending"), BKE = add(PR.benang({ r: 0.014 }), "benang ending"); KE.scale.setScalar(2.0);
  const KE_P = T(13, 6) + 0.5, KE_S = T(13, 15);
  const JUKI_L = v3(8, 0, 8.7);   // Juki menerbangkan layangan promosi di tepi lapangan
  const angin = (t) => (t >= T(13, 4) ? -1 : 1);
  const posLangit = (ax, az, i, t) => { const w = angin(t); return v3(ax + w * (11 + (i % 3) * 2.5), 18 + (i % 4) * 2.5, az + (i % 2 ? 1.5 : -1.5)); };
  const kama = (L) => L.localToWorld(L.userData.kama.clone());
  function terikat(L, B, A, p, t, seed) { L.visible = true; PR.posisiLayang(L, t, { pos: p, angin: v3(angin(t), 0, 0), seed }); if (B) { B.visible = true; B.userData.set(A, kama(L), 0.06); } }
  function terbang(L, B, A, p0, p1, tP, tS, t, dip, seed, arahX, eks) {   // eks: pangkat percepatan (1 = rata; >1 lambat di awal)   // p1 = fungsi titik sangkut (dunia)
    if (t < tP) return terikat(L, B, A, p0, t, seed);
    L.visible = true; const tuju = p1();
    if (t < tS) { const f = Math.pow((t - tP) / (tS - tP), eks || 1), p = p0.clone().lerp(tuju, f); p.y -= dip * Math.sin(f * P); p.z += Math.sin(f * 9 + seed) * 1.2 * (1 - f);
      PR.posisiLayang(L, t, { pos: p, angin: v3(arahX, 0, 0), goyang: 1 - 0.7 * f, condong: lerp(0.6, 1.1, f), miring: 0.5 * Math.sin(t * 3.1 + seed) * (1 - f), seed }); }
    else { L.position.copy(tuju); L.rotation.set(0.3, 0.6 + seed * 0.7, 0.15 + 0.04 * Math.sin(t * 3 + seed)); L.updateMatrixWorld(true); }
    if (B && t < tP + 2.5) { B.visible = true; B.userData.set(A, kama(L), 0.05 + 0.4 * seg(t, tP, tP + 0.8), { putus: seg(t, tP, tP + 1.2) }); }
  }
  const sangkut = (G, i) => () => { G.updateMatrixWorld(true); return G.localToWorld(G.userData.titikSangkut(i)); };
  function langit(t) {
    LAY.forEach((L, i) => { const A = v3(ANCH[i][0], 0.95, ANCH[i][1]); terbang(L, BEN[i], A, posLangit(ANCH[i][0], ANCH[i][1], i, t), sangkut(galah, i), PUTUS[i], SAMPAI[i], t, i === 0 ? 9 : 4, i, 1, i === 0 ? 2.3 : 1); });   // layangan pertama: melintas atap tepat saat "meluncur lewat atap"
    TETAP.forEach((o, i) => terikat(o.L, o.B, o.A, posLangit(o.A.x, o.A.z, i + 3, t), t, 20 + i));
    PROMO.scale.setScalar(1.0); terbang(PROMO, BPROMO, JUKI_L.clone().add(v3(0.3, 0.95, 0.3)), v3(23, 25, 10), sangkut(galah, 10), PROMO_P, PROMO_S, t, 3, 7, 1);
    if (t >= T(13, 0)) terbang(KE, BKE, v3(-6, 0.95, 1), v3(-18, 20, 2), sangkut(galah2, 2), KE_P, KE_S, t, 3, 3, -1);
  }
  const BENDA = [rakP, pikul, benderaG, pisau, bilah, teplok, kaleng, benangT, benangT2, layA, ...layB2, ...layPl, tikar, ...uangT, ...uangP, rak2, meja2, galah2, bendera2, PETA, ...LAY, ...BEN, ...TETAP.map((o) => o.L), ...TETAP.map((o) => o.B), PROMO, BPROMO, KE, BKE];
  let NEMPEL = [];

  // ---------------- PEMBANTU POSE ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.7 : 0.7, 0.9, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0.001) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => { if ((kuat == null ? 1 : kuat) <= 0.001) return; k.genggamBatang(s, titik, arah, hadap, pole || kutubBawah(k, s), kuat == null ? 1 : kuat); };
  const diam = (k, t, x, z, a, eks) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); k.root.updateMatrixWorld(true); if (eks) ekspresi(k, eks); };
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(o === tikar ? -P / 2 : 0, o === tikar ? 0 : ry || 0, o === tikar ? ry || 0 : 0); o.updateMatrixWorld(true); return o; };
  const pinggang = (k, s, w) => { const sx = s === "L" ? 1 : -1, pY = k.U.pinggul + 0.03; telapak(k, s, RL(k, sx * 0.2, pY - 0.01, -0.01), AK(k, -sx * 0.55, -0.8, 0.05), AK(k, 0, -0.3, -1), "genggam", kutubLuar(k, s), w, 0.065); };
  const gemetar = (t, g) => v3(Math.sin(t * 53) + 0.5 * Math.sin(t * 91), Math.sin(t * 61 + 1) + 0.5 * Math.sin(t * 83), Math.sin(t * 47 + 2)).multiplyScalar(0.0045 * g);
  const tunjukKe = (k, s, ke, w) => { const bahu = k.posisi("bahu" + s), d = ke.clone().sub(bahu).normalize(), uj = bahu.clone().addScaledVector(d, 0.92 * (k.U.lengan[0] + k.U.lengan[1]) + 0.06);
    const n = v3(0, -1, 0).addScaledVector(d, d.y).normalize(); telapak(k, s, uj, d, n, "tunjuk", RL(k, s === "R" ? -0.7 : 0.7, 0.5, -0.2), w, 0.08); };
  const hadapKe = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  // lab (tokoh di asal menghadap +Z) -> dunia (x, z, arah a, lantai y0)
  const LT = (x, z, a, y0) => (px, py, pz) => v3(px, py, pz).applyAxisAngle(v3(0, 1, 0), a || 0).add(v3(x, y0 || 0, z));
  const cs = (p0, l0, mm, p1, l1, mm1, gg) => (s, u) => ({ p: v3(...p0).lerp(v3(...(p1 || p0)), ss(u)), l: v3(...l0).lerp(v3(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: gg == null ? 0.06 : gg });
  const camT = (x, z, a, p, l, mm, dorong, mm1, y0) => { const f = LT(x, z, a, y0), A = f(...p), B = f(...l), A1 = A.clone().lerp(B, dorong == null ? 0.12 : dorong); return cs(A.toArray(), B.toArray(), mm, A1.toArray(), null, mm1); };
  const isiRak = (t) => (t < T(1, 11) ? 6 : t < T(2, 0) ? 2 : t < T(9, 11) ? 6 : t < T(10, 0) ? Math.max(2, 6 - Math.floor((t - T(9, 11)) / 1.1)) : t < T(12, 0) ? 2 : 0);
  const arahKain = (t) => (t < T(13, 4) - 0.4 ? 0 : t < T(13, 6) ? P * seg(t, T(13, 4) - 0.4, T(13, 5) + 0.5) : P);
  const kuatKain = (t) => 0.85 - 0.6 * Math.sin(seg(t, T(13, 4) - 0.4, T(13, 5) + 0.5) * P);

  // ---------------- KARTU GERAK DI DUNIA ----------------
  // G1 · Raka memikul lapak (rakP di ujung belakang, gulungan kain di depan), berjalan dari asal ke arah a
  function g1(t, u, x, z, a, isi) {
    raka.root.visible = true; Gerak.jalan(raka, u, { asal: [x, z], arah: a, gaya: "santai" }); raka.root.updateMatrixWorld(true);
    const bahu = raka.posisi("bahuR").add(AK(raka, 0.02, 0, 0)).add(v3(0, 0.085, 0)), maju = AK(raka, 0, 0.12, 1), q = new T3.Quaternion().setFromUnitVectors(v3(1, 0, 0), maju);
    pikul.visible = true; pikul.position.copy(bahu).addScaledVector(maju, 0.05); pikul.quaternion.copy(q); pikul.updateMatrixWorld(true);
    const blk = pikul.localToWorld(v3(-0.82, 0, 0)), dpn = pikul.localToWorld(v3(0.84, 0, 0)), ayun = 0.06 * Math.sin(u * P * 2);
    rakP.visible = true; rakP.userData.setIsi(isi); rakP.scale.setScalar(0.8); rakP.position.copy(blk).add(v3(0, -1.45 * 0.8 - 0.05, 0)); rakP.quaternion.copy(raka.root.quaternion); rakP.rotateY(P / 2); rakP.rotateZ(ayun); rakP.updateMatrixWorld(true);
    benderaG.visible = true; benderaG.quaternion.copy(q).multiply(new T3.Quaternion().setFromAxisAngle(v3(0, 0, 1), -P / 2)); benderaG.position.copy(dpn).add(v3(0, -0.06, 0)).addScaledVector(maju, -0.55); benderaG.updateMatrixWorld(true); benderaG.userData.update(t, a, 0.0);
    genggam(raka, "R", pikul.localToWorld(v3(0.3, 0, 0)), maju, AK(raka, 0, -1, 0), kutubBawah(raka, "R"), 1);
    raka.lihat(RL(raka, 0, 1.3, 3));
  }
  // G2 · (lab -> dunia lewat O) Raka mendongak ke kain merah, lalu mengangkat rak & menggesernya
  const O2 = LT(100.55, 6.35, 0);
  function g2(t, u) {
    const pb = O2(0.9, 0, -0.6); bendera.position.set(pb.x, 0, pb.z); bendera.updateMatrixWorld(true);
    const tAngkat = 2.0, jalan = Math.max(0, u - 2.4), p0 = O2(0, 0, 0.3), pr = O2(-0.55, 0, 0.3), pm = O2(-0.55, 0, 0.9);
    meja.position.set(pm.x, 0, pm.z); meja.updateMatrixWorld(true);
    if (u < tAngkat) { diam(raka, t, p0.x, p0.z, 0); raka.lihat(bendera.position.clone().add(v3(0, 3, 0))); raka.J.kepala.rotation.x -= 0.25 * seg(u, 0.2, 0.8); ekspresi(raka, "kalem", "menimbang", (u - 0.5) / 0.6); rak.position.set(pr.x, 0, pr.z); rak.updateMatrixWorld(true); }
    else { raka.root.visible = true; if (jalan <= 0) Gerak.diam(raka, t, { asal: [p0.x - 0.05, p0.z], arah: -P / 2 * seg(u, 2.0, 2.4) }); else Gerak.jalan(raka, Math.min(jalan, 1.9), { asal: [p0.x - 0.05, p0.z], arah: -P / 2, gaya: "santai" });
      raka.root.updateMatrixWorld(true); rak.scale.setScalar(0.85); rak.position.copy(RL(raka, -0.42, 0.06 + 0.1 * seg(u, 2.0, 2.4), -0.05)); rak.quaternion.copy(raka.root.quaternion); rak.rotateY(P / 2); rak.updateMatrixWorld(true);
      genggam(raka, "R", rak.localToWorld(v3(0.55, 1.0, 0)), v3(0, 1, 0), AK(raka, 1, 0, 0), kutubBawah(raka, "R"), seg(u, 2.0, 2.3));
      raka.lihat(RL(raka, 0, 1.2, 2)); ekspresi(raka, "fokus"); }
  }
  // G3 · menancapkan galah dunia (pangkal tepat di titik galah), lalu mendongak
  function g3(t, u) {
    const gx = POS0[2][1].x, gz = POS0[2][1].z; diam(raka, t, gx + 0.3, gz - 0.22, 0);
    const h1 = Math.sin(seg(u, 0.4, 0.9) * P), h2 = Math.sin(seg(u, 1.1, 1.6) * P), naik = 0.18 * (h1 + h2), lepas = seg(u, 2.0, 2.4);
    galah.position.set(gx, naik - 0.25 * seg(u, 0.5, 1.7), gz); galah.rotation.set(0, 0, 0); galah.updateMatrixWorld(true);
    const sumbu = v3(0, 1, 0); genggam(raka, "R", galah.localToWorld(v3(0, 1.0 + 0.25 * seg(u, 0.5, 1.7), 0)), sumbu, AK(raka, 0, 0, 1), kutubBawah(raka, "R"), 1 - lepas);
    genggam(raka, "L", galah.localToWorld(v3(0, 1.45 + 0.25 * seg(u, 0.5, 1.7), 0)), sumbu, AK(raka, 0, 0, 1), kutub(raka, "L"), 1 - lepas);
    raka.lihat(u < 2.2 ? galah.localToWorld(v3(0, 0.8, 0)) : galah.localToWorld(v3(0, 10, 0))); if (u > 2.2) raka.J.kepala.rotation.x -= 0.35 * seg(u, 2.2, 2.8);
    ekspresi(raka, u < 2.2 ? "fokus" : "yakin"); if (u > 0.4 && u < 1.7) raka.J.perut.rotation.x += 0.08 * (h1 + h2);
  }
  // G4 · Mbah bersila di teras meraut bambu, gemetar g
  const MB0 = () => TT.terasMbah.clone().add(v3(0.5, 0, 0));
  function g4(t, u, g) {
    const m0 = MB0(); mbah.root.visible = true; Gerak.bersila(mbah, t, { asal: [m0.x, m0.z], arah: 0, lantaiY: m0.y }); mbah.root.updateMatrixWorld(true);
    const gm = gemetar(t, g), A = RL(mbah, -0.02, 0.24, 0.36), B = RL(mbah, 0.13, 0.56, 0.44), sb = B.clone().sub(A).normalize();
    bilah.visible = true; bilah.position.copy(A).lerp(B, 0.5).add(gm); bilah.quaternion.setFromUnitVectors(v3(0, 1, 0), sb); bilah.updateMatrixWorld(true);
    genggam(mbah, "L", bilah.localToWorld(v3(0, 0.2, 0)), sb, AK(mbah, -1, 0, 0.3), kutubBawah(mbah, "L"), 1);
    const fase = (u * 0.9) % 1, raut = ss(fase / 0.7) * (fase < 0.7 ? 1 : 1 - ss((fase - 0.7) / 0.3)), tg = bilah.localToWorld(v3(-0.045, lerp(-0.08, 0.12, raut), 0.02)).add(gm.clone().multiplyScalar(1.3));
    genggam(mbah, "R", tg, sb.clone().negate().add(AK(mbah, 0, 0, 0.6)).normalize(), AK(mbah, 1, 0, 0), kutubBawah(mbah, "R"), 1);
    pisau.visible = true; NEMPEL.push([mbah, "R", pisau, { geser: [0, -0.07, 0.03], putar: [P / 2, 0, 0] }]);
    mbah.lihat(bilah.localToWorld(v3(0, 0.05, 0)));
  }
  // G5 · malam: Mbah menghitung uang di bawah teplok, gemetar, terkekeh
  function g5(t, u) {
    const m0 = MB0(); mbah.root.visible = true; Gerak.bersila(mbah, t, { asal: [m0.x, m0.z], arah: 0, lantaiY: m0.y }); mbah.root.updateMatrixWorld(true);
    taruh(teplok, ...RL(mbah, -0.35, 0, 0.55).toArray()); teplok.position.y = m0.y + 0.005; teplok.updateMatrixWorld(true); teplok.userData.update(t);
    const gm = gemetar(t, 0.9), gp = RL(mbah, 0.12, 0.62, 0.34).add(gm), n = Math.min(5, Math.floor(u / 1.1)), f = (u % 1.1) / 1.1, tum = RL(mbah, -0.12, 0.02, 0.5);
    uangT.forEach((m, j) => { m.visible = j < 6 - n; m.position.copy(gp).add(v3(0, j * 0.004, 0)); m.rotation.set(-0.5, 0.3, 0); m.updateMatrixWorld(true); });
    genggam(mbah, "L", gp.clone().add(v3(0.0, -0.01, 0.0)), AK(mbah, -1, 0, 0), AK(mbah, 0, 1, 0), kutubBawah(mbah, "L"), 1);
    const ambil = gp.clone().add(v3(-0.05, 0.03, 0)), jl = f < 0.35 ? ambil : f < 0.75 ? ambil.clone().lerp(tum.clone().add(v3(0, 0.1, 0)), seg(f, 0.35, 0.75)) : tum.clone().add(v3(0, 0.1, 0)).lerp(ambil, seg(f, 0.75, 1));
    telapak(mbah, "R", jl.clone().add(gm), AK(mbah, -0.3, -0.2, 1), AK(mbah, 0, -1, 0), "cubit", kutubBawah(mbah, "R"), 1, 0.06);
    uangP.forEach((m, j) => { m.visible = j < n + (f > 0.75 ? 1 : 0); m.position.copy(tum).add(v3((j % 2) * 0.01, j * 0.003, 0)); m.rotation.set(0, 0.2 * j, 0); m.updateMatrixWorld(true); });
    if (f > 0.35 && f < 0.75) { const m = uangP[Math.min(5, n)]; m.visible = true; m.position.copy(jl).add(v3(0, -0.02, 0)); m.rotation.set(-0.3, 0, 0); m.updateMatrixWorld(true); }
  }
  // G8 · Juki memegang kaleng besar; benang promosi sudah putus, melendut
  function g8(t, s) {
    diam(juki, t, JUKI_L.x, JUKI_L.z, P / 2); const kp = RL(juki, 0, 0.95, 0.3); kaleng.visible = true; kaleng.position.copy(kp); kaleng.quaternion.copy(juki.root.quaternion); kaleng.rotateZ(P / 2); kaleng.updateMatrixWorld(true);
    for (const [sd, sx] of [["L", 1], ["R", -1]]) genggam(juki, sd, kaleng.localToWorld(v3(sx * -0.075, 0, 0)), v3(1, 0, 0).applyQuaternion(kaleng.quaternion).multiplyScalar(-sx), AK(juki, -sx, 0, 0), kutubBawah(juki, sd), 1);
    benangT.visible = true; benangT.userData.set(kaleng.localToWorld(v3(0.09, 0, 0)), kp.clone().add(v3(9, 6, -1)), 0.34, { putus: 1 });
  }
  // G9 · anak tarik-ulur benang; putus di tP (detik dunia)
  function g9(t, s, k, x, z, tP, kite) {
    const a = hadapKe(x, z, kite.x, kite.z); diam(k, t, x, z - 0.15 * seg(t, tP, tP + 0.4), a);
    const tarik = t < tP ? 0.5 + 0.5 * Math.sin(s * 7) : 0, hR = RL(k, -0.08, 0.72 + 0.12 * tarik, 0.2 - 0.12 * tarik), hL = RL(k, 0.06, 0.85, 0.32), arahB = kite.clone().sub(hL).normalize();
    genggam(k, "L", hL, arahB, AK(k, 0, -1, 0.3), kutubBawah(k, "L"), 1); genggam(k, "R", hR, arahB, AK(k, 0, -1, 0.3), kutubBawah(k, "R"), 1);
    benangT2.visible = true; benangT2.userData.set(hR, hL, 0.05); if (t > tP) k.J.perut.rotation.x += 0.15 * Math.sin(seg(t, tP, tP + 0.4) * P);
    k.lihat(kite); ekspresi(k, t < tP ? "fokus" : "kaget"); return hL;
  }
  // G11 · Raka menyodorkan layangan, anak menerima dua tangan (lab -> dunia di lapak)
  const O11 = LT(101.4, 7.5, 0);
  function g11(t, u, ak) {
    const pr = O11(-0.4, 0, 0), pa = O11(0.45, 0, 0.35); diam(raka, t, pr.x, pr.z, 0.55); diam(ak, t, pa.x, pa.z, -2.2);
    const sodor = seg(u, 0.4, 1.2), terima = seg(u, 1.6, 2.0), bawa = seg(u, 2.6, 3.3);
    const p0 = RL(raka, -0.2, 0.95, 0.3), p1 = RL(raka, -0.05, 1.05, 0.62), p2 = RL(ak, 0, 0.75, 0.32).add(v3(0, 0.15, 0)), pp = bawa > 0 ? p1.clone().lerp(p2, bawa) : p0.clone().lerp(p1, sodor);
    layA.visible = true; layA.position.copy(pp); layA.quaternion.copy(ak.root.quaternion); layA.rotateY(P); layA.rotateX(-0.2); layA.updateMatrixWorld(true);
    genggam(raka, "R", layA.localToWorld(v3(0, -0.22, -0.012)), v3(0, 1, 0).applyQuaternion(layA.quaternion), AK(raka, 0, 0, 1), kutubBawah(raka, "R"), 1 - seg(u, 2.4, 2.7));
    for (const [sd, sx] of [["L", -1], ["R", 1]]) telapak(ak, sd, layA.localToWorld(v3(sx * 0.27, 0, 0)), v3(0, 1, 0), layA.localToWorld(v3(0, 0, 1)).sub(layA.position).normalize().negate(), "genggam", kutubBawah(ak, sd), terima, 0.05);
    raka.lihat(RL(ak, 0, 0.75, 0)); ak.lihat(u < 2.8 ? layA.position : RL(raka, 0, 1.3, 0)); ekspresi(raka, "yakin"); ekspresi(ak, u < 2.6 ? "kalem" : "senang");
  }
  // antrean pembeli di lapak (menghadap Raka)
  const antre = (t, L) => L.forEach((k, j) => { const x = 102.7 + 0.55 * j, z = 8.3 + 0.62 * j; diam(k, t + j, x, z, hadapKe(x, z, RK.x, RK.z) + 0.2 * Math.sin(j * 2.3), "senang"); k.lihat(RL(raka, 0, 1.2, 0)); });
  // anak membawa layangan baru (dipegang di depan dada)
  const bawaLayang = (k, L) => { L.visible = true; L.position.copy(RL(k, 0, 0.82, 0.3)); L.quaternion.copy(k.root.quaternion); L.rotateX(-0.25); L.scale.setScalar(0.85); L.updateMatrixWorld(true);
    for (const [sd, sx] of [["L", 1], ["R", -1]]) telapak(k, sd, L.localToWorld(v3(sx * 0.27 * 0.92, 0, 0)), v3(0, 1, 0), AK(k, 0, 0, -1), "genggam", kutubBawah(k, sd), 1, 0.05); };

  // ---------------- DAFTAR SHOT ----------------
  const kecil = (a, b, h) => [a, b, h, "judul kecil"], SI = "siang", SJ = "senja", UNG = "senjaUngu", MLM = "malam", PG = "pagi", LN = 0.85;
  const L0 = TT.lapak, GB = POS0[2][1], TLX = TT.tiangDekat, MID = GB.clone().add(TLX).multiplyScalar(0.5), DTG = TLX.clone().sub(GB).setY(0).normalize(), NTG = v3(DTG.z, 0, -DTG.x); if (NTG.z < 0) NTG.negate();
  const SHOT = [
    { t: 0.0, n: "S1a HOOK lapak sendirian di tengah sawah, kain merah berkibar, lapangan & layangan jauh di belakang (push-in)", w: SJ, m: "hangat", lebar: true, subjek: () => raka, tanpaSub: true,
      teks: [[0.0, T(1, 11) - 0.05, "Jualan layangan<br>di TENGAH SAWAH?", "judul"]],
      a(s, t) { diam(raka, t, RK.x, RK.z, 0.9, "kalem"); raka.lihat(RL(raka, 0, 1.2, 3)); },
      c: cs([L0.x + 12, 2.2, L0.z + 9], [L0.x - 1, 2.2, L0.z - 2], 28, [L0.x + 6.5, 1.8, L0.z + 5.2], [L0.x - 0.5, 1.9, L0.z - 1.5], 30, 0.04) },
    { t: T(1, 11), n: "S1b HOOK kilas: antrean, Raka menyodorkan layangan, rak tinggal sedikit", w: SJ, m: "hangat", subjek: () => raka, tanpaSub: true,
      teks: [[0.0, T(2, 0) - T(1, 11) - 0.05, "Tapi paling cepat<br>HABIS.", "judul"]],
      a(s, t) { g11(t, 0.6 + s * 1.25, a1); antre(t, [a2, a3]); },
      c: cs([101.6, 1.05, 11.2], [101.5, 0.95, 7.7], 24, [101.55, 1.0, 10.5], [101.5, 0.95, 7.7], 26) },
    { t: T(2, 0), n: "S2 teras Mbah: bersila meraut bambu, gemetar pelan", luncur: false, w: SI, m: "hangat", subjek: () => mbah,
      a(s, t) { g4(t, s, 0.4); ekspresi(mbah, "fokus"); },
      c: (s, u) => { const m0 = MB0(); return camT(m0.x, m0.z, 0, [0.7, 0.95, 2.6], [0.0, 0.5, 0.15], 30, 0.15, null, m0.y)(s, u); } },
    { t: T(2, 7), n: "S3a toko Juki penuh layangan plastik; Juki pamer, lalu menunjuk Raka: \"Udah kuno, Rak\"", luncur: false, w: SI, m: "cerah", subjek: () => juki, bicara: () => juki,
      a(s, t) { const tj = T(2, 11) - 0.2; diam(juki, t, -45.6, 20.4, P, "pamer"); juki.lihat(t < tj ? v3(-44, 1.3, 15) : kpl(raka));
        if (t < tj) { pinggang(juki, "L", seg(s, 0.2, 0.6)); pinggang(juki, "R", seg(s, 0.2, 0.6)); juki.J.dada.rotation.x -= 0.08 * seg(s, 0.2, 0.6); }
        else { pinggang(juki, "L", 1); tunjukKe(juki, "R", kpl(raka), seg(t, tj, tj + 0.3)); }
        diam(raka, t, -43.0, 17.9, hadapKe(-43.0, 17.9, -45.6, 20.4), "kalem"); raka.lihat(kpl(juki)); rakP.visible = true; rakP.userData.setIsi(6); rakP.scale.setScalar(0.85); rakP.position.copy(RL(raka, -0.6, 0, 0.05)); rakP.quaternion.copy(raka.root.quaternion); rakP.updateMatrixWorld(true);
        genggam(raka, "R", rakP.localToWorld(v3(0.5, 1.38, 0)), v3(0, 1, 0), AK(raka, 1, 0, 0), kutubBawah(raka, "R"), 1);
        diam(a5, t, -43.2, 20.3, P - 0.6, "senang"); bawaLayang(a5, layPl[0]); diam(a6, t, -44.0, 19.6, P + 0.5, "senang"); bawaLayang(a6, layPl[1]); },
      c: cs([-44.9, 1.6, 13.6], [-45.3, 2.3, 21.5], 26, [-45.4, 1.25, 17.2], [-45.6, 1.45, 20.4], 32, 0.04) },
    { t: T(2, 14), n: "S3c dua tokoh: Juki menantang \"Seminggu nggak habis, kamu jaga tokoku sebulan\"; Raka di samping rak penuh", w: SI, m: "cerah", subjek: () => juki, bicara: () => juki,
      a(s, t) { diam(juki, t, -45.6, 20.4, P - 0.35, "pamer"); juki.lihat(kpl(raka)); pinggang(juki, "L", 1); pinggang(juki, "R", 1); juki.J.dada.rotation.x -= 0.08;
        if (t > T(2, 20)) tunjukKe(juki, "R", kpl(raka), seg(t, T(2, 20), T(2, 20) + 0.3));
        diam(raka, t, -43.6, 18.6, hadapKe(-43.6, 18.6, -45.6, 20.4), "fokus"); raka.lihat(kpl(juki)); rakP.visible = true; rakP.userData.setIsi(6); rakP.scale.setScalar(0.85); rakP.position.copy(RL(raka, -0.6, 0, 0.05)); rakP.quaternion.copy(raka.root.quaternion); rakP.updateMatrixWorld(true);
        genggam(raka, "R", rakP.localToWorld(v3(0.5, 1.38, 0)), v3(0, 1, 0), AK(raka, 1, 0, 0), kutubBawah(raka, "R"), 1); },
      c: potret(juki, "sedang", { dengan: () => kepala(raka), sudut: 0.55 }) },
    { t: T(3, 0), n: "S4 JEMBATAN Raka memikul lapak di jalan sawah menuju sawah", luncur: false, w: SI, m: "cerah", subjek: () => raka, lebar: true,
      a(s, t) { g1(t, s + 0.3, 62, 17.6, P / 2, 6); ekspresi(raka, "yakin"); },
      c: (s, u) => { const r = raka.root.position; return { p: v3(r.x + 1.6, 1.45, r.z + 6.2), l: v3(r.x + 0.5, 1.0, r.z - 0.3), mm: 28, gg: 0.04 }; } },
    { t: T(3, 5), n: "S5 anak-anak di jalan sawah ngakak & menunjuk: \"Mau jualan ke kerbau?\"", luncur: false, w: SI, m: "cerah", subjek: () => a2, bicara: () => a2,
      a(s, t) { GL.terbungkuk(a3, t, (s + 0.3) % 2.6, { asal: [93.25, 17.7], arah: P - 0.2 }); a3.st.simbolMata = "tawa"; ekspresi(a3, "ngakak");
        GL.terbungkuk(a4, t, (s + 1.1) % 2.6, { asal: [95.35, 17.8], arah: P + 0.25 }); a4.st.simbolMata = "tawa"; ekspresi(a4, "ngakak"); a3.root.visible = a4.root.visible = true;
        diam(a2, t, 94.3, 17.4, P - 0.25, "ngakak"); tunjukKe(a2, "R", v3(RK.x, 1.2, RK.z), seg(s, 0.2, 0.5)); a2.lihat(v3(94.3, 1.0, 13.5)); },
      c: cs([94.3, 0.98, 14.1], [94.3, 0.85, 17.6], 32, [94.3, 0.95, 14.6], [94.3, 0.85, 17.6], 32, 0.03) },
    { t: T(3, 10) + 0.1, n: "S5b sisip kerbau menoleh sambil mengunyah", luncur: false, w: SI, m: "cerah", sisip: true, tanpaSub: false, kerbau: (s) => ({ toleh: 0.55 * seg(s, 0.15, 0.6), kunyah: 1 }),
      a() {},
      c: () => { const p = kerbau.position, f = v3(Math.sin(kerbau.rotation.y), 0, Math.cos(kerbau.rotation.y)), sd = v3(f.z, 0, -f.x); return { p: p.clone().addScaledVector(f, 4.4).addScaledVector(sd, -1.4).add(v3(0, 1.25, 0)), l: p.clone().addScaledVector(f, 1.1).add(v3(0, 1.05, 0)), mm: 32, gg: 0.03 }; } },
    { t: T(4, 1) - 0.05, n: "S6 tiap sore: Raka menatap kain merah (kamera ikut naik), lalu menggeser lapak", luncur: false, w: SJ, m: "hangat", subjek: () => raka,
      a(s, t) { g2(t, s); },
      c: (s, u) => { const A = O2(-1.4, 1.3, 3.3), B = O2(-0.5, 1.1, 0.1), kain = bendera.position.clone().add(v3(0, 2.9, 0)), nk = seg(s, 0.4, 1.0) * (1 - seg(s, 2.0, 2.6)); return { p: A, l: B.clone().lerp(kain, 0.55 * nk), mm: lerp(30, 27, nk), gg: 0.04 }; } },
    { t: T(4, 12), n: "S6c anak di pematang menunjuk kain merah: \"Cari sinyal, Rak?\"", luncur: false, w: SJ, m: "hangat", subjek: () => a2, bicara: () => a2,
      a(s, t) { diam(raka, t, RK.x, RK.z, 0.6, "kalem"); raka.lihat(kpl(a2)); const ax = 96.6, az = 9.7; diam(a2, t, ax, az, hadapKe(ax, az, RK.x, RK.z), "pamer"); tunjukKe(a2, "L", bendera.position.clone().add(v3(0, 3.0, 0)), seg(s, 0.15, 0.45)); a2.lihat(kpl(raka)); },
      c: potret(a2, "sedang", { sudut: 0.45 }) },
    { t: T(5, 0), n: "S7 Raka menancapkan galah, kamera mundur & naik: pucuk galah melewati tiang listrik", luncur: false, w: SI, m: "cerah", subjek: () => raka, lebar: true,
      a(s, t) { g3(t, s); },
      c: (s, u) => { const A = v3(GB.x + 1.8, 0.62, GB.z + 2.5), LA = v3(GB.x + 0.1, 1.5, GB.z - 0.1), B = MID.clone().addScaledVector(NTG, 17).setY(0.8), LB = MID.clone().setY(5), k = seg(s, 1.3, 3.0);
        return { p: A.lerp(B, k), l: LA.lerp(LB, k), mm: lerp(24, 20, k), gg: 0.03 }; } },
    { t: T(5, 9), n: "S8 Juki di jalan sawah ngakak terbungkuk, lalu menunjuk lapangan: \"Jatuhnya di lapangan, Rak!\"", luncur: false, w: SI, m: "cerah", subjek: () => juki, bicara: () => juki,
      a(s, t) { const tb = T(5, 12) - 0.1 - T(5, 9);
        if (s < tb) { juki.root.visible = true; GL.terbungkuk(juki, t, s * (2.2 / tb), { asal: [97.5, 16.9], arah: P }); juki.st.simbolMata = s > 0.3 ? "tawa" : null; ekspresi(juki, "ngakak"); }
        else { diam(juki, t, 97.5, 16.9, P - 0.2); tunjukKe(juki, "L", v3(0, 4, 0), seg(s, tb, tb + 0.3)); pinggang(juki, "R", seg(s, tb + 0.1, tb + 0.5)); juki.lihat(v3(98, 1.4, 12)); ekspresi(juki, "pamer"); } },
      c: potret(juki, "sedang", { sudut: -0.3 }) },
    { t: T(6, 0), n: "S9a berhari-hari: lapak sepi, Raka duduk lesu, matahari turun (high-angle)", luncur: false, w: SJ, w2: UNG, m: "redup", subjek: () => raka, lebar: true,
      a(s, t) { taruh(tikar, 101.2, 0.004, 8.0, 0.2); raka.root.visible = true; Gerak.bersila(raka, t, { asal: [101.2, 8.0], arah: 0.2 }); raka.root.updateMatrixWorld(true); raka.J.kepala.rotation.x += 0.25; ekspresi(raka, "lesu"); raka.lihat(RL(raka, 0, 0.2, 1.5)); },
      c: cs([104.6, 6.6, 13.4], [100.8, 0.6, 7.2], 26, [104.0, 5.9, 12.6], [100.8, 0.6, 7.2], 27, 0.03) },
    { t: T(6, 5), n: "S9b dekat: tangan Mbah meraut makin gemetar", luncur: false, w: UNG, m: "redup", subjek: () => mbah, sisip: true,
      a(s, t) { g4(t, s + 1, 1.0); ekspresi(mbah, "cemas"); },
      c: (s, u) => { const m0 = MB0(); return camT(m0.x, m0.z, 0, [0.42, 0.88, 1.25], [0.04, 0.5, 0.35], 32, 0.15, null, m0.y)(s, u); } },
    { t: T(7, 0), n: "S10 Sabtu: lapangan penuh anak adu layangan, layangan promosi TOKO JUKI (crane turun)", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [160, 700],
      a(s, t) { ANAK.forEach((k, i) => { const [x, z] = ANCH[i]; const L = LAY[i]; diam(k, t + i, x, z, hadapKe(x, z, L.position.x, L.position.z), "senang"); k.lihat(L.position); const h = RL(k, 0.05, 0.95, 0.3); BEN[i].userData.set(h, kama(L), 0.06); });
        diam(juki, t, JUKI_L.x, JUKI_L.z, P / 2, "pamer"); juki.lihat(PROMO.position); kaleng.visible = true; kaleng.position.copy(RL(juki, 0, 0.95, 0.3)); kaleng.quaternion.copy(juki.root.quaternion); kaleng.rotateZ(P / 2); kaleng.updateMatrixWorld(true);
        for (const [sd, sx] of [["L", 1], ["R", -1]]) genggam(juki, sd, kaleng.localToWorld(v3(sx * -0.075, 0, 0)), v3(1, 0, 0).applyQuaternion(kaleng.quaternion).multiplyScalar(-sx), AK(juki, -sx, 0, 0), kutubBawah(juki, sd), 1);
        BPROMO.userData.set(kaleng.localToWorld(v3(0.09, 0, 0)), kama(PROMO), 0.06); },
      c: cs([-14, 27, 38], [2, 11, -2], 24, [-9, 12, 27], [3, 10, 0], 26, 0.03) },
    { t: T(8, 0), n: "S12 \"Satu putus\": anak menarik benang, benang putus, anak kaget", luncur: false, w: SI, m: "cerah", subjek: () => a1,
      a(s, t) { const h = g9(t, s, a1, ANCH[0][0], ANCH[0][1], PUTUS[0], LAY[0].position.clone()); BEN[0].userData.set(h, kama(LAY[0]), 0.03 + 0.2 * seg(t, PUTUS[0], PUTUS[0] + 0.6), { putus: seg(t, PUTUS[0], PUTUS[0] + 0.8) });
        diam(a7, t, ANCH[6][0], ANCH[6][1], 0.6, "senang"); },
      c: (s, u) => { const r = a1.root.position, f = AK(a1, 0, 0, 1), sd = AK(a1, 1, 0, 0); return { p: r.clone().addScaledVector(f, 2.6).addScaledVector(sd, 0.9).add(v3(0, 0.75, 0)), l: r.clone().add(v3(0, 1.0, 0)).addScaledVector(f, 0.2), mm: 28, gg: 0.04 }; } },
    { t: T(8, 2), n: "S13 kamera ikut layangan putus meluncur di atas atap rumah, lalu nyangkut di pucuk galah Raka", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [140, 650],
      a(s, t) { diam(raka, t, RK.x, RK.z, -0.6, "takjub"); raka.lihat(galah.localToWorld(v3(0, 10, 0))); raka.J.kepala.rotation.x -= 0.3; },
      c: (s, u) => { const kp = LAY[0].position.clone(), f = seg(s, T(8, 8) - 0.5 - T(8, 2), T(8, 11) - T(8, 2)), A = kp.clone().add(v3(-7.5, 1.8, 7.5)), LA = kp.clone().add(v3(5, -1.2, 0)), B = v3(91, 3.4, 17.5), LB = v3(101.4, 7.2, 6.4);
        return { p: A.lerp(B, f), l: LA.lerp(LB, f), mm: lerp(26, 30, f), gg: 0.02 }; } },
    { t: T(8, 12), n: "S14 BUKTI udara: \"Satu lagi. Satu lagi.\" belasan layangan putus meluncur sejajar ke satu kain merah; push-in ke galah", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [220, 900],
      a(s, t) { diam(raka, t, RK.x, RK.z, -0.4, "yakin"); raka.lihat(galah.localToWorld(v3(0, 9, 0))); },
      c: cs([50, 42, 60], [80, 4, 2], 24, [92.5, 6.5, 21], [100.6, 6.2, 6.6], 30, 0.02) },
    { t: T(9, 0), n: "S15 yang kalah lari ke sawah; anak terdepan berhenti, ngos-ngosan, menunjuk galah", luncur: false, w: SI, m: "cerah", subjek: () => a1, lebar: true,
      a(s, t) { a1.root.visible = true; Gerak.jalanBerhenti(a1, s + 0.2, { tBerhenti: 1.1, gaya: "lari", asal: [88.6, 17.4], arah: P / 2 }); a1.root.updateMatrixWorld(true);
        const ujung = galah.localToWorld(v3(0, 9.5, 0));
        if (s > 1.5) { const p = a1.root.position.clone(); Gerak.diam(a1, t, { asal: [p.x, p.z], arah: P / 2 - 1.0 * seg(s, 1.3, 1.6) }); a1.root.updateMatrixWorld(true); tunjukKe(a1, "L", ujung, seg(s, 1.5, 1.8)); a1.J.kepala.rotation.x -= 0.15 * seg(s, 1.5, 1.9); }
        a1.lihat(s < 1.3 ? RL(a1, 0, 0.8, 3) : ujung); ekspresi(a1, s < 1.5 ? "ngos" : "kaget"); if (s > 1.1) a1.J.dada.rotation.x += 0.05 * Math.sin(s * 14);
        [a2, a3, a4].forEach((k, j) => { k.root.visible = true; Gerak.jalanBerhenti(k, s + 0.2, { tBerhenti: 1.3 + j * 0.25, gaya: "lari", asal: [86.4 - j * 1.6, 17.0 + (j % 2) * 0.9], arah: P / 2 }); k.root.updateMatrixWorld(true); ekspresi(k, "ngos"); k.lihat(ujung); }); },
      c: (s, u) => { const r = a1.root.position; return { p: v3(r.x + 4.2, 1.25, r.z + 2.4), l: v3(r.x - 0.6, 1.0, r.z + 0.1), mm: 28, gg: 0.03 }; } },
    { t: T(9, 6), n: "S16 Raka sudah menunggu; \"Mau balas? Nih, rautan Mbah.\" menyodorkan layangan bambu (Raka unggul: sedikit low)", luncur: false, w: SI, m: "cerah", subjek: () => raka, bicara: () => raka,
      a(s, t) { g11(t, Math.max(0, s - (T(9, 11) - 0.4 - T(9, 6)) + 0.4), a1); antre(t, [a2, a3, a4]); },
      c: (s, u) => { const c = potret(raka, "sedang", { dengan: () => kepala(a1), sudut: -0.35, naik: -0.07 })(s, u); c.p.lerp(c.l, 0.1 * ss(u)); return c; } },
    { t: T(9, 16), n: "S16c \"Enteng, nurut kalau diadu.\" anak menimang layangan, antrean di lapak, rak mulai kosong", w: SI, m: "cerah", subjek: () => raka, bicara: () => raka,
      a(s, t) { g11(t, 3.4, a1); a1.lihat(layA.position); ekspresi(a1, "takjub"); antre(t, [a2, a3, a4, a5]); pinggang(raka, "L", seg(s, 0.1, 0.5)); },
      c: potret(raka, "penuh", { dengan: () => kepala(a3), sudut: -0.75 }) },
    { t: T(10, 0), n: "S17a \"Bang Juki salah.\" Juki di lapangan melongo, benang promosi putus melendut (high-angle)", luncur: false, w: SI, m: "redup", subjek: () => juki,
      a(s, t) { g8(t, s); juki.lihat(v3(60, 8, 4)); ekspresi(juki, "melongo"); if (s > 0.7) juki.st.simbolMata = "pusing"; },
      c: (s, u) => { const h = kpl(juki); return { p: h.clone().add(v3(2.3, 1.7, 0.5)).lerp(h, 0.08 * ss(u)), l: h.clone().add(v3(0, -0.15, 0)), mm: 30, gg: 0.04 }; } },
    { t: T(10, 3), n: "S17b PETA dari atas: angin dari barat, bukan jatuh di lapangan (silang merah), lintasan ikut angin ratusan meter ke lapak", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [600, 1600],
      teks: [kecil(T(10, 12) - T(10, 3), T(10, 14) - T(10, 3), "± ratusan meter")],
      a(s, t) { peta(t, { silang: seg(t, T(10, 5) - 0.1, T(10, 6) + 0.2), lintas: seg(t, T(10, 9), T(10, 13) + 0.3), putar: 0 }); },
      c: cs([48.5, 178, 2], [50, 0, 2], 28, [48.8, 150, 2], [50, 0, 2], 28, 0) },
    { t: T(10, 14), n: "S18a kain merah berkibar searah angin (penunjuk arah)", luncur: false, w: SI, m: "cerah", sisip: true,
      a(s, t) { diam(raka, t, RK.x, RK.z, 0.3, "senyum"); raka.lihat(bendera.position.clone().add(v3(0, 3, 0))); },
      c: cs([100.9, 1.75, 12.6], [98.5, 2.85, 6.8], 35, [100.5, 1.85, 11.6], [98.5, 2.85, 6.8], 36, 0.03) },
    { t: T(10, 19), n: "S18b \"kayak di bandara\": kantong angin oranye di tepi landasan (padan bentuk dgn kain)", luncur: false, w: SI, m: "cerah", sisip: true, teks: [kecil(0.15, T(10, 22) - T(10, 19) - 0.1, "kantong angin bandara")],
      a(s, t) { const k = SOCK.userData.kain; SOCK.rotation.set(0, 0.06 * Math.sin(t * 1.3), -0.08 - 0.03 * Math.sin(t * 2.1)); k.rotation.x = 0.12 * Math.sin(t * 3.4); },
      c: cs([-147.3, 2.0, -123.8], [-149.3, 4.6, -130], 35, [-147.6, 2.1, -124.6], [-149.3, 4.6, -130], 36, 0.03) },
    { t: T(10, 22), n: "S19 PETA: angin geser -> lintasan & lapak ikut geser", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [600, 1600],
      a(s, t) { peta(t, { silang: 0, lintas: 1, putar: 0.33 * seg(t, T(10, 22) + 0.1, T(10, 24) + 0.4) }); },
      c: cs([57.5, 160, -8], [58.5, 0, -8], 28, [57.6, 150, -8], [58.5, 0, -8], 28, 0) },
    { t: T(11, 0), n: "S20 \"Galahnya? Umpan.\" dari lapangan: anak menunjuk, zoom tele ke galah penuh layangan warna-warni", luncur: false, w: SI, m: "cerah", lebar: true, sisip: true, kabut: [300, 1200],
      a(s, t) { diam(a3, t, 17.6, 11.2, P / 2 - 0.1, "takjub"); tunjukKe(a3, "L", galah.localToWorld(v3(0, 9.5, 0)), seg(s, 0.05, 0.3)); a3.lihat(galah.localToWorld(v3(0, 9, 0)));
        diam(a4, t, 18.7, 12.7, P / 2 + 0.1, "takjub"); a4.lihat(galah.localToWorld(v3(0, 9, 0))); },
      c: (s, u) => { const k = seg(s, 0.45, 1.5); const P0 = v3(15.0, 2.0, 13.4), G = galah.localToWorld(v3(0, 9.3, 0)); return { p: P0, l: P0.clone().lerp(G, lerp(0.08, 1, k)).setY(lerp(1.4, 9.3, k)), mm: lerp(30, 150, k), gg: 0 }; } },
    { t: T(12, 0), n: "S21 sore itu: Raka puas, pembeli terakhir pulang membawa layangan -> rak kosong melompong", luncur: false, w: SJ, m: "hangat", subjek: () => raka,
      a(s, t) { diam(raka, t, RK.x, RK.z, 0.25, "yakin"); raka.lihat(s < 1.6 ? RL(raka, 0, 1.2, 3) : rak.localToWorld(v3(0, 1.0, 0))); pinggang(raka, "L", 1);
        [a2, a3].forEach((k, j) => { k.root.visible = true; Gerak.jalan(k, s + j * 0.4, { asal: [102.4 + j * 0.8, 9.0 + j * 0.3], arah: 0.15, gaya: "santai" }); k.root.updateMatrixWorld(true); bawaLayang(k, layB2[j]); ekspresi(k, "senang"); }); },
      c: cs([102.2, 1.35, 10.6], [101.0, 1.2, 7.45], 30, [101.2, 1.2, 9.9], [100.3, 0.95, 6.9], 30, 0.04) },
    { t: T(12, 6), n: "S21b belum genap seminggu: Raka pulang memikul rak kosong; galah penuh layangan di belakang", luncur: false, w: SJ, m: "hangat", subjek: () => raka, lebar: true,
      a(s, t) { g1(t, s + 0.5, 96.5, 17.6, -P / 2, 0); ekspresi(raka, "senyum"); },
      c: (s, u) => { const r = raka.root.position; return { p: v3(r.x + 3.8, 1.7, r.z + 6.6), l: v3(r.x + 1.6, 1.8, r.z - 2.0), mm: 26, gg: 0.03 }; } },
    { t: T(12, 9), n: "S22 malam, teplok: tangan Mbah gemetar menghitung duit -> mundur ke wajah Mbah terkekeh, Raka di samping", luncur: false, w: MLM, m: "malam", subjek: () => mbah,
      a(s, t) { g5(t, s); ekspresi(mbah, s < 2.2 ? "senyum" : "terkekeh"); mbah.lihat(s < 2.2 ? RL(mbah, 0.12, 0.62, 0.34) : kpl(raka)); if (s > 2.6) mbah.st.simbolMata = "lengkung";
        const m0 = MB0(); raka.root.visible = true; Gerak.bersila(raka, t, { asal: [m0.x - 0.95, m0.z + 0.15], arah: 0.45, lantaiY: m0.y }); raka.root.updateMatrixWorld(true); ekspresi(raka, "senyum"); raka.lihat(s < 2.2 ? RL(mbah, 0.12, 0.62, 0.34) : kpl(mbah)); },
      c: (s, u) => { const m0 = MB0(), f = LT(m0.x, m0.z, 0, m0.y), k = seg(s, 1.6, 3.4); return { p: f(0.36, 0.95, 1.05).lerp(f(-0.2, 1.15, 2.9), k), l: f(0.06, 0.6, 0.35).lerp(f(-0.4, 0.78, 0.1), k), mm: lerp(32, 30, k), gg: 0.04 }; } },
    { t: T(13, 0), n: "S23a minggu depannya: kain merah berbalik pelan; Raka tersenyum tahu", luncur: false, w: PG, m: "cerah", subjek: () => raka,
      a(s, t) { diam(raka, t, 99.4, 8.3, -0.5, "senyumTipis"); raka.lihat(bendera.position.clone().add(v3(0, 3.0, 0))); raka.J.kepala.rotation.x -= 0.15; },
      c: cs([101.3, 1.55, 12.0], [98.9, 2.15, 7.4], 28, [101.0, 1.6, 11.4], [98.9, 2.25, 7.4], 29, 0.03) },
    { t: T(13, 6), n: "S23b kamera meluncur searah kain (ke barat) melintasi lapangan ke toko Juki; lapak & galah Raka di halaman toko, layangan putus nyangkut", luncur: false, w: PG, m: "cerah", lebar: true, subjek: () => raka, kabut: [160, 700],
      a(s, t) { LAPAK2(); rak2.userData.setIsi(6); diam(raka, t, -45.3, 20.85, P + 0.15, "senyumTipis"); raka.lihat(galah2.localToWorld(v3(0, 9, 0))); diam(juki, t, -42.6, 21.5, P - 0.2, "melongo"); juki.lihat(galah2.localToWorld(v3(0, 9, 0))); },
      c: cs([-4, 16, 14], [-30, 6, 20], 28, [-45.6, 2.6, 10.4], [-46.4, 4.2, 21], 24, 0.02) },
    { t: T(14, 0), n: "S24 PUNCHLINE \"Dari halamannya.\" lebar frontal diam: Raka jaga lapak di halaman toko, Juki pasrah di pintu", luncur: false, w: PG, m: "cerah", lebar: true, subjek: () => raka, tanpaZoom: true,
      a(s, t) { LAPAK2(); rak2.userData.setIsi(5); diam(raka, t, -45.3, 20.85, P + 0.1, "senyumTipis"); raka.lihat(v3(-45, 1.3, 14)); diam(juki, t, -42.6, 21.5, P - 0.3, "pasrah"); juki.lihat(kpl(raka)); },
      c: cs([-44.0, 1.4, 15.4], [-44.0, 1.85, 21.0], 24) }
  ];
  const DUR = TA(14) + 2.4;

  // ---------------- lapis bersama: lip-sync penutur + geser kamera pelan ----------------
  const BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3] && b.siapa === k[4]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_LAYANG }), PENUTUR = [[juki, "Bang Juki"], [raka, "Raka"], [a2, "Anak"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom || sh.lebar) return;
    sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });

  // ---------------- ikon komik kecil ----------------
  const kp = (k) => () => (k.root.visible ? [{ p: kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  const EFEK = [
    { t: T(8, 1) + 0.25, d: 0.8, jenis: "ikon", teks: "?", di: kp(a1) },
    { t: T(10, 0) + 0.3, d: 1.0, jenis: "ikon", teks: "keringat", di: kp(juki) },
    { t: T(13, 15), d: 1.0, jenis: "ikon", teks: "keringat", di: kp(juki) }
  ];

  K.mulai({
    nama: "LayanganSawah", DUR, SHOT, BENDA, pusatZ: true, kabut: [110, 520],
    GRADE: { cerah: { sat: 1.0, kon: 1.03, suhu: 0.04, exp: 1.02, vig: 0.16 }, hangat: { sat: 1.02, kon: 1.04, suhu: 0.12, exp: 1.02, vig: 0.22 }, redup: { sat: 0.84, kon: 1.05, suhu: -0.03, exp: 0.95, vig: 0.32 },
      malam: { sat: 0.95, kon: 1.06, suhu: 0.02, exp: 1.04, vig: 0.36 } },
    env: ["siang", "senja", "senjaUngu", "malam", "pagi"], KATA,
    LUNCUR: LN, SUB: { kata: 2, kapital: false }, EFEK,
    KUNING: new Set(["SAWAH", "HABIS", "KUNO", "SEBULAN", "KERBAU", "SINYAL", "GALAH", "LISTRIK", "PUTUS", "LAPANGAN", "ATAP", "NYANGKUT", "MERAH", "ANGIN", "BANDARA", "UMPAN", "SERATUS", "DUIT", "BERBALIK", "HALAMANNYA", "SALAH"]),
    reset(t, sh) {
      POS0.forEach(([o, p, r]) => { o.position.copy(p); o.rotation.copy(r); o.scale.set(1, 1, 1); });
      galah.visible = !(t >= T(2, 0) && t < T(5, 0)); if (t >= T(5, 4)) galah.position.y = -0.25; galah.updateMatrixWorld(true);
      rak.userData.setIsi(isiRak(t)); rakP.scale.set(1, 1, 1); PETA.visible = false; layA.scale.setScalar(1); layB2.forEach((L) => L.scale.setScalar(1)); layPl.forEach((L) => L.scale.setScalar(1));
      langit(t);
      NEMPEL = [];
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) { NEMPEL.forEach(([k, s, o, op]) => GX.pegang(k, s, o, op)); const s = t - sh.t0;
      D.update(t, { arahAngin: arahKain(t), kuatAngin: kuatKain(t), kerbau: sh.kerbau ? sh.kerbau(s) : { kunyah: 1 } }); if (bendera2.visible) bendera2.userData.update(t, P, 0.8); },
    awal: 0.6
  });
})();
