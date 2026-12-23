/* BAN KEMPES — gaya @jadi_gini_ya (Pola A, narator dominan). 9:16. Shot dikunci ke [baris, kata] dari kata-ban.js
   (sekarang PERKIRAAN; ganti dengan waktu kata VO asli -> semua shot ikut bergeser).
   Set = SetKampung.galianPasir (koordinat SET). Shot di atas tebing memakai lt: 3 -> seluruh DUNIA digeser turun 3 m,
   agar tokoh (Gerak: kaki selalu di y = 0) berdiri di tanah tebing tanpa mengubah kartu gerak.
   Kartu gerak lab (gerak-ban.js) dipakai ulang: offset lab (truk yaw P/2, roda 1) diputar ke yaw truk sebenarnya. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.35, ambang: 1.35 } }), { T3, cl, ss, lerp, v3, scene, tk, kepala, CAM, RL, frontal, potret } = K;
  const P = Math.PI, GX = GerakX, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));
  const putar2 = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];

  // ---------------- WAKTU KATA ----------------
  const KATA = window.KATA_BAN, BRS = {}; KATA.forEach((k) => (BRS[k[3]] = BRS[k[3]] || []).push(k));
  const T = (b, k) => { const L = BRS[b]; return L[cl(k || 0, 0, L.length - 1)][1]; }, TA = (b) => { const L = BRS[b]; return L[L.length - 1][2]; };

  // ---------------- DUNIA ----------------
  const DUNIA = new T3.Group(); DUNIA.name = "dunia"; scene.add(DUNIA);
  const GL = SetKampung.galianPasir(scene, v3(0, 0, 0)); DUNIA.add(GL.grup); GL.grup.name = "galian";
  // gunung latar: lapis pucat bergerigi disembunyikan (tampak seperti pecahan kaca), lapis hijau dihaluskan
  GL.grup.traverse((o) => { if (o.isMesh && o.material && o.material.flatShading && o.material.fog === false) { if (o.material.emissiveIntensity > 0) o.visible = false; else { o.material.flatShading = false; o.material.needsUpdate = true; } } });
  // kelapa atas tebing (-18, 13) tumbuh pas di belakang kepala Pak Darmin -> geser menjauh
  GL.grup.children.forEach((g) => { if (g.isGroup && Math.abs(g.position.y - 3) < 0.01) g.children.forEach((k) => { if (Math.abs(k.position.x + 18) < 0.1 && Math.abs(k.position.z - 13) < 0.1) k.position.set(-23, 0, 5); }); });
  // rumput lebat ala referensi (bilah-bilah rapat sampai depan lensa) di atas tebing: z 12,3..18,8 (kecuali tanjakan, pos, bengkel) & z 22,4..32
  { const RG = new T3.Group(); RG.name = "rumput lebat"; RG.position.y = 3.005; GL.grup.add(RG); let sd = 7; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const T1 = [], T2 = [];
    for (let x = -32; x < 32; x += 0.36) for (let z = 12.3; z < 32; z += 0.36) { const px = x + (rn() - 0.5) * 0.3, pz = z + (rn() - 0.5) * 0.3;
      if (pz > 18.8 && pz < 22.4) continue; if (px > 1.4 && px < 6.2 && pz < 18.2) continue; if (Math.abs(px + 0.9) < 1.9 && Math.abs(pz - 13.4) < 1.7) continue; if (Math.abs(px - 9) < 3.2 && Math.abs(pz - 13.6) < 2.6) continue;
      (Math.abs(pz - 15.5) < 3.4 && px > -11 && px < 9 ? T2 : T1).push([px, pz]); }
    Rincian.rumput(RG, T1, { n: 6, tinggi: 0.42, sebar: 0.2 }); Rincian.rumput(RG, T2, { n: 4, tinggi: 0.26, sebar: 0.2 }); }
  let LANTAI = 0;
  const D = (x, y, z) => v3(x, y - LANTAI, z);           // koordinat SET -> dunia
  const add = (o, n) => { if (n) o.name = n; DUNIA.add(o); return o; };

  // ---------------- TRUK & PROPERTI ----------------
  const TR = {};
  [["dia", { warna: "#4bb05a", warnaGelap: "#2e7a3a", bak: "#2a6ab8", tulisan: "SABAR ITU MAHAL", stiker: true }],
    ["darmin", { warna: "#d8342a", warnaGelap: "#9a1e18", bak: "#f2c230", velg: "#d8dce0", tulisan: "RAJA JALANAN" }],
    ["t2", { warna: "#f08a24", warnaGelap: "#b8601a", bak: "#3a9a5a", tulisan: "PULANG MALU" }],
    ["t3", { warna: "#3a8ad8", warnaGelap: "#22508a", bak: "#e8e0c8", tulisan: "DOA IBU" }],
    ["t4", { warna: "#f2d23a", warnaGelap: "#b89a1a", bak: "#c8281e", tulisan: "PELAN ASAL SAMPAI" }],
    ["t5", { warna: "#e8e4dc", warnaGelap: "#9a9690", bak: "#2a6ab8", tulisan: "NGEBUT BENJUT" }]].forEach(([n, w]) => (TR[n] = add(PR.trukPasir(w), "truk " + n)));
  const tali = add(PR.taliTarik(), "tali"), tali2 = add(PR.taliTarik(), "tali"), gulung = add(PR.gulungTali(), "gulungan tali"), kompresor = add(PR.kompresorBengkel(), "kompresor");
  const selang = add(new T3.Mesh(new T3.BufferGeometry(), new T3.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 })), "selang"); selang.castShadow = true;
  const nosel = add(new T3.Mesh(new T3.CylinderGeometry(0.012, 0.016, 0.09, 10), new T3.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.3, metalness: 0.7 })), "nosel");
  // tanda tapak ban (diagram): merah = keras (sempit), hijau = kempes (lebar)
  const tapak = (c) => { const m = add(new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false })), "tapak"); m.rotation.x = -P / 2; m.renderOrder = 3; return m; };
  const tapakK = tapak(0xff3b2f), tapakL = tapak(0x2fd05a);
  // debu jalan (sprite) — anak truk, melayang ke belakang
  const txDebu = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T3.CanvasTexture(c); })();
  function buatDebu(tr) {
    const g = new T3.Group(), sp = []; g.name = "debu"; for (let j = 0; j < 28; j++) { const m = new T3.Sprite(new T3.SpriteMaterial({ map: txDebu, color: 0xd9c49c, transparent: true, depthWrite: false, opacity: 0 })); g.add(m); sp.push(m); } tr.add(g); g.visible = false;
    g.userData.set = (t, a, laju) => { g.visible = a > 0.01; if (!g.visible) return; sp.forEach((s, j) => { const u = (t * 0.9 + j / sp.length) % 1, sx = j % 2 ? 1 : -1, h = Math.sin(j * 12.9898) * 0.5 + 0.5; s.position.set(sx * (0.9 + u * 0.9 * h), 0.25 + u * 1.4, -2.0 - u * 3.4 * (laju || 1)); s.scale.setScalar(0.5 + u * 2.4); s.material.opacity = a * 0.55 * (1 - u) * ss(u / 0.12); }); };
    return g;
  }
  const debuD = buatDebu(TR.darmin), debuA = buatDebu(TR.dia);
  // semburan pentil terkuat di frame ini (dibaca efek angin di setelahAksi)
  const PS = { tr: null, i: 0, a: 0 }, semburPentil = (tr, i, a) => { tr.userData.psss(i, a); if (a > PS.a) Object.assign(PS, { tr, i, a }); };
  const BENDA = [...Object.values(TR), tali, tali2, gulung, kompresor, selang, nosel, tapakK, tapakL];

  // ---------------- TOKOH ----------------
  const dia = tk("sopir_kempes"), darmin = tk("pak_darmin"), tambal = tk("tukang_tambal"), fig = tk("warga_peci");
  dia.D.label = "Dia"; darmin.D.label = "Pak Darmin"; tambal.D.label = "Tukang tambal"; fig.D.label = "sopir truk";
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    nyinyir: Object.assign({}, E.licik, { senyum: 0.35, buka: 0.05, kelopak: 0.42, miring: 0.8 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 }),
    ketus: Object.assign({}, E.marah, { alis: 0.3, senyum: -0.2, kelopak: 0.35 }),
    kecut: Object.assign({}, E.sedih, { alis: -0.2, kelopak: 0.42, senyum: -0.3 }),
    kikuk: Object.assign({}, E.senang, { alis: -0.32, alisT: 0.008, kelopak: 0.4, senyum: 0.35, buka: 0.04 }),
    tahanTawa: Object.assign({}, E.senang, { kelopak: 0.6, senyum: 0.8, buka: 0.0, pipi: 0.9 }),
    panik: Object.assign({}, E.kaget, { alis: -0.25, buka: 0.6 }),
    yakin: Object.assign({}, E.licik, { senyum: 0.4, kelopak: 0.35, alis: 0.08 })
  };
  // ekspresi simbol gaya komik ala @jadi_gini_ya: [dasar, mata simbol, mulut simbol]
  const SIMBOL = { ngakak: ["senang", "tawa"], bahagia: ["hangat", "lengkung"], sinis: ["datar", "garis"], pusing: ["kecut", "pusing", "gelombang"], cemas: ["heran", null, "gelombang"], sebal: ["ketus", "garis"] };
  const ek = (n) => (typeof n === "string" ? (SIMBOL[n] ? ek(SIMBOL[n][0]) : (EX[n] || E[n])) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => { const nm = b == null ? a : (ss(w) > 0.5 ? b : a), sb = typeof nm === "string" && SIMBOL[nm]; k.st.simbolMata = sb ? sb[1] : null; k.st.simbolMulut = sb ? sb[2] || null : null; k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w)); };

  // ---------------- PEMBANTU (sama dengan lab) ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const OF = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const TL = (tr, x, y, z) => { tr.updateMatrixWorld(true); return tr.localToWorld(v3(x, y, z)); };
  const BL = (tr, x, y, z) => { tr.updateMatrixWorld(true); return tr.userData.badan.localToWorld(v3(x, y, z)); };
  const arahT = (tr, x, z) => TL(tr, x, 0, z).sub(TL(tr, 0, 0, 0)).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const angguk = (k, u, a, b, n) => { if (u > a && u < b) k.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin(((u - a) / (b - a)) * P * 2 * (n || 1))); };
  const mulut = (k) => { k.J.kepala.updateWorldMatrix(true, false); const R = k.U.kepalaR; return k.J.kepala.localToWorld(v3(0, 0.3 * R, 1.12 * R)); };
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  const tunjukKe = (k, s, ke, w) => { if (w <= 0.01) return; const bahu = k.posisi(s === "R" ? "lenganR" : "lenganL"), ar = ke.clone().sub(bahu).normalize(); k.ik(s === "R" ? "tanganR" : "tanganL", bahu.clone().addScaledVector(ar, 0.5).lerp(RL(k, s === "R" ? -0.2 : 0.2, 0.8, 0.1), 1 - w), kutubLuar(k, s)); k.tangan(s, "santai", "tunjuk", w); };
  const diam = (k, t, x, z, a) => { k.root.visible = true; return Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };
  const tempel = (k, tr, lok, yawLok) => { k.root.updateMatrix(); const M = new T3.Matrix4().compose(lok, new T3.Quaternion().setFromAxisAngle(v3(0, 1, 0), yawLok || 0), v3(1, 1, 1)); tr.userData.badan.updateWorldMatrix(true, false);
    const W = tr.userData.badan.matrixWorld.clone().multiply(M).multiply(k.root.matrix); W.decompose(k.root.position, k.root.quaternion, k.root.scale); k.root.updateMatrixWorld(true); };
  const dudukKabin = (k, tr, u, o) => { o = o || {}; Gerak.duduk(k, u, Object.assign({ kursi: [0, 0], arah: 0, dudukY: tr.userData.titik.dudukY, tDuduk: -5 }, o)); const ks = tr.userData.titik.kursiSopir; tempel(k, tr, v3(ks.x, ks.y - (o.turun != null ? o.turun : 0.22), ks.z)); };   // turun 0,22: kepala komik besar (puncak ±2,70) muat di bawah atap kabin (2,52)

  // ---------------- TATA TRUK ----------------
  function taruh(tr, x, z, yaw, f) {
    tr.visible = true; const u = tr.userData; u.yaw = yaw; u.setAmblas(0); u.setKempes(0); u.setPutar(0); u.setPintu(0); u.setJendela(false); u.setTali(true); u.setPompa(false); u.muncrat(0); u.psss(1, 0); u.setMuatan(0);
    GL.taruh(tr, x, z, yaw); tr.updateMatrixWorld(true); if (f) f(u); tr.updateMatrixWorld(true); return tr;
  }
  const jalur = (pts) => { const c = new T3.CatmullRomCurve3(pts.map(([x, z]) => v3(x, 0, z))); c.panjang = c.getLength(); return c; };
  function diJalur(tr, J, d, f) { const u = cl(d / J.panjang, 0, 1), p = J.getPointAt(u), tg = J.getTangentAt(u); taruh(tr, p.x, p.z, Math.atan2(tg.x, tg.z), f); tr.userData.setJalan(d); tr.updateMatrixWorld(true); return tr; }
  const PA = [-7, 18.0, P / 2], PD = [-7, 13.4, P / 2], PD0 = [0.6, 17.4, P / 2], PB = [5.0, 16.2, P], STOP = [3.5, -8.0, P];
  const AMB = { darmin: [3.5, 0.0, P, 1, 0.7], t2: [9.2, 1.4, P + 0.2, 0.9, -0.6], t3: [-1.0, 1.8, P - 0.2, 0.8, 0.5], t4: [13.2, 3.0, P + 0.45, 1, 0.8], t5: [-5.2, 3.3, P - 0.45, 0.85, -0.7] };
  const J_TURUN = jalur([[3.5, 16.0], [3.5, 12.5], [3.5, 6], [3.5, 0]]);
  const J_NAIK = jalur([[3.5, -1.0], [3.5, 6], [3.5, 12.5], [3.5, 16.5]]);
  const J_DIA = jalur([[5.2, 14.5], [5.2, 7], [5.9, 3], [6.1, 0], [6.0, -2.0], [4.6, -5.6], [3.5, -7.2], [3.5, -8.0]]);
  const J_PARKIR = jalur([[-15, 13.4], [-7, 13.4]]);
  const J_BENGKEL = jalur([[-2.0, 20.5], [2.8, 20.4], [5.0, 18.6], [5.0, 16.2]]);
  const truk = {
    diaParkir: (k, f) => taruh(TR.dia, PA[0], PA[1], PA[2], (u) => { u.setKempes(k == null ? 0.9 : k); u.setPutar(P / 2); if (f) f(u); }),
    darminParkir: (f) => taruh(TR.darmin, PD[0], PD[1], PD[2], f),
    darminAwal: (f) => taruh(TR.darmin, PD0[0], PD0[1], PD0[2], (u) => { u.setPutar(P / 2); if (f) f(u); }),
    diaBengkel: (k) => taruh(TR.dia, PB[0], PB[1], PB[2], (u) => { u.setKempes(k == null ? 0.9 : k); u.setPutar(P / 2); }),
    amblas: (n, a, f) => { const [x, z, y, am, rl] = AMB[n]; return taruh(TR[n], x, z, y, (u) => { u.setAmblas(a == null ? am : a * am, rl); u.setJendela(true); if (f) f(u); }); },
    amblasLain: (kecuali) => Object.keys(AMB).forEach((n) => n !== kecuali && n !== "darmin" && truk.amblas(n)),
    stop: (f) => taruh(TR.dia, STOP[0], STOP[1], STOP[2], (u) => { u.setKempes(0.9); if (f) f(u); })
  };
  const kaitD = (tr) => { tr.userData.badan.updateWorldMatrix(true, false); return tr.userData.badan.localToWorld(tr.userData.titik.kaitDepan.clone()); };
  const kaitB = (tr) => TL(tr, 0, 0.66, -3.25);

  // ---------------- KARTU GERAK (lab -> dunia) ----------------
  // kartu 1–3: jongkok di luar roda 1 (depan-kanan), tangan kanan di pentil. mode 0 kempesin · 1 menoleh senyum · 2 acung jempol
  function kJongkok(k, tr, t, u, mode, o) {
    o = o || {}; const a = tr.userData.yaw - P / 2, R2 = (x, z) => putar2(x, z, a), L0 = o.lain || 0;
    tr.userData.setKempes(o.kemp != null ? o.kemp : mode === 0 ? [L0, seg(u, 1.1, 2.8) * 0.9, L0, L0, L0, L0] : 0.9); tr.updateMatrixWorld(true);
    const pt = tr.userData.titik.pentil(1), w = tr.userData.titik.roda(1), of = R2(0.45, 0.52), asal = [w.x + of[0], w.z + of[1]], ARAH = -P / 2 - 0.3 + a;
    const tg = (dx) => { const q = R2(0.03 - dx, 0.02); return pt.clone().add(v3(q[0], 0, q[1])); };
    k.root.visible = true; let ps = 0;
    if (mode === 0) {
      const turun = o.turun != null ? o.turun : (u < 3.2 ? seg(u, 0.0, 0.6) : 1 - seg(u, 3.2, 3.9)), raih = seg(u, 0.45, 1.0) * (1 - seg(u, 2.9, 3.3)), tekan = u > 1.05 && u < 2.85 ? 1 : 0;
      GX.jongkokRaih(k, t, { asal, arah: ARAH, turun: 0.95 * turun, target: tg(0.012 * tekan), raih, s: "R", bentuk: "cubit", lihat: u < 3.0 ? pt : (o.lihat || RL(k, 0, 1.3, 2)) });
      ps = tekan * (0.6 + 0.4 * Math.sin(u * 30) ** 2); ekspresi(k, u < 2.9 ? "fokus" : campur("fokus", "senyum", (u - 2.9) / 0.5));
    } else if (mode === 1) {
      const tol = seg(u, 0.5, 1.0) * (1 - seg(u, 2.6, 3.1));
      GX.jongkokRaih(k, t, { asal, arah: ARAH, turun: 0.95, target: tg(0), raih: 1 - tol, s: "R", bentuk: "cubit", lihat: tol > 0.5 ? (o.ke || RL(k, 1.2, 1.7, 0.9)) : pt });
      k.J.dada.rotation.y += 0.3 * tol; ekspresi(k, "fokus", "senyum", tol * 1.5); ps = (1 - tol) * 0.6 * (u > 3.2 ? 1 : 0);
    } else {
      const jp = o.jempol === false ? 0 : seg(u, 0.9, 1.3) * (1 - seg(u, 3.0, 3.4));
      GX.jongkokRaih(k, t, { asal, arah: ARAH, turun: 0.95, target: tg(0.012), raih: 1, s: "R", bentuk: "cubit", lihat: pt });
      if (jp > 0.01) { k.ik("tanganL", RL(k, 0.42, 0.75 + 0.05 * jp, 0.05).lerp(RL(k, 0.15, 0.45, 0.1), 1 - jp), kutubLuar(k, "L")); k.tangan("L", "santai", "jempol", jp); }
      ekspresi(k, o.e || "fokus"); ps = 0.6;
    }
    // pergelangan lurus: jari (jempol+telunjuk) menjepit pentil, jari mengarah ke ban, telapak menghadap bawah (dulu IK polos -> pergelangan menekuk, kepalan menggantung)
    const wR = mode === 0 ? seg(u, 0.45, 1.0) * (1 - seg(u, 2.9, 3.3)) : mode === 1 ? 1 - seg(u, 0.5, 1.0) * (1 - seg(u, 2.6, 3.1)) : 1;
    if (wR > 0.01) { const Ot = arahT(tr, -1, 0), b = k.posisi("bahuR"), h = pt.clone().sub(b).setY(0).normalize(), jari = h.multiplyScalar(0.55).addScaledVector(Ot, -0.45).add(v3(0, -0.12, 0)).normalize();
      telapak(k, "R", tg(mode === 0 && u > 1.05 && u < 2.85 ? 0.012 : 0).addScaledVector(Ot, 0.015).addScaledVector(jari, 0.03).add(v3(0, 0.03, 0)), jari, v3(0, -1, 0).addScaledVector(Ot, 0.25).normalize(), "cubit", kutubBawah(k, "R"), ss(wR), 0.085); }
    semburPentil(tr, 1, o.psss != null ? o.psss : ps);
  }
  // kartu 7: berdiri di roda 1, menepuk tapak 2×, senyum ke kamera
  function kTepuk(k, tr, t, u) {
    const a = tr.userData.yaw - P / 2, R2 = (x, z) => putar2(x, z, a); tr.userData.setKempes(0.9); tr.updateMatrixWorld(true);
    const w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), F = arahT(tr, 0, 1), atas = w.clone().addScaledVector(O, 0.2).addScaledVector(F, 0.3).add(v3(0, -0.02, 0)), o2 = R2(0.5, 0.42);   // dinding samping ban di bawah spakbor (puncak ban tertutup spakbor)
    diam(k, t, w.x + o2[0], w.z + o2[1], -0.45 + a); const tep = u > 0.8 && u < 2.6 ? Math.abs(Math.sin((u - 0.8) * P * 1.1)) : 0, raih = seg(u, 0.4, 0.8) * (1 - seg(u, 2.8, 3.2));
    if (raih > 0.01) telapak(k, "R", atas.clone().addScaledVector(O, 0.07 * tep), F.clone().add(v3(0, 0.7, 0)).normalize(), O.clone().negate(), "buka", kutubLuar(k, "R"), raih, 0.07);
    k.lihat(u < 2.6 ? atas : CAM()); ekspresi(k, "kalem", "hangat", (u - 2.4) / 0.6);
  }
  // kartu 8: Pak Darmin menyapu tapak ban keras, dada membusung, tangan kiri ke pinggang
  function kElus(k, tr, t, u) {
    const a = tr.userData.yaw - P / 2, R2 = (x, z) => putar2(x, z, a); tr.updateMatrixWorld(true);
    const w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), X = arahT(tr, 0, 1), atas = w.clone().addScaledVector(O, 0.2).addScaledVector(X, 0.22).add(v3(0, -0.02, 0)), o2 = R2(0.5, 0.42);   // dinding samping ban, di bawah spakbor
    diam(k, t, w.x + o2[0], w.z + o2[1], -0.45 + a); const sapu = u > 0.6 && u < 2.6 ? Math.sin((u - 0.6) * P) : 0, raih = seg(u, 0.3, 0.7) * (1 - seg(u, 2.7, 3.1));
    if (raih > 0.01) telapak(k, "R", atas.clone().addScaledVector(X, 0.1 * sapu), X.clone().add(v3(0, 0.5, 0)).normalize(), O.clone().negate(), "buka", kutubLuar(k, "R"), raih, 0.07);
    const bangga = seg(u, 1.6, 2.4); k.J.dada.rotation.x -= 0.16 * bangga; k.J.kepala.rotation.x -= 0.12 * bangga;
    if (bangga > 0.01) pinggang(k, "L", k.U.pinggul + 0.04, seg(u, 2.6, 3.0));
    k.lihat(u < 2.0 ? atas : CAM()); ekspresi(k, "senyum", "sok", (u - 1.6) / 0.6);
  }
  // kartu 14: tukang tambal jongkok di roda 1, nosel selang kompresor ke pentil, ban mengembang
  function kPompa(k, tr, t, u, kemp) {
    const a = tr.userData.yaw - P / 2, R2 = (x, z) => putar2(x, z, a); tr.userData.setKempes([0, kemp, 0, 0, 0, 0]); tr.updateMatrixWorld(true);
    const pt = tr.userData.titik.pentil(1), w = tr.userData.titik.roda(1), oc = R2(1.5, 0.9), ot = R2(0.42, 0.6), q = R2(0.07, 0.02);
    kompresor.visible = true; kompresor.position.set(w.x + oc[0], 0, w.z + oc[1]); kompresor.rotation.set(0, -0.4 + a, 0); DUNIA.worldToLocal(kompresor.position); kompresor.updateMatrixWorld(true);
    k.root.visible = true;
    GX.jongkokRaih(k, t, { asal: [w.x + ot[0], w.z + ot[1]], arah: -P / 2 - 0.3 + a, turun: 0.9 * seg(u, 0, 0.5), target: pt.clone().add(v3(q[0], 0.01, q[1])), raih: seg(u, 0.4, 0.9), s: "R", bentuk: "genggam", lihat: pt });
    nosel.visible = selang.visible = true; GX.pegang(k, "R", nosel, { geser: [0, -0.07, 0.03], putar: [P / 2, 0, 0] }); DUNIA.worldToLocal(nosel.position);
    const A0 = kompresor.localToWorld(v3(0.5, 0.42, 0.1)), B0 = DUNIA.localToWorld(nosel.position.clone()), pts = []; for (let j = 0; j <= 20; j++) { const s2 = j / 20; pts.push(A0.clone().lerp(B0, s2).add(v3(0, -Math.sin(s2 * P) * 0.25, 0))); pts[j].y = Math.max(0.02, pts[j].y); DUNIA.worldToLocal(pts[j]); }
    selang.geometry.dispose(); selang.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 40, 0.011, 6, false);
    ekspresi(k, "fokus");
  }
  // kartu 4: duduk di kabin -> pintu terbuka -> berdiri -> geser ke ambang -> lompat -> mendarat, menoleh ke bak
  function kTurun(k, tr, t, u) {
    const ti = tr.userData.titik, yawT = tr.userData.yaw, keluar = yawT - P / 2; tr.userData.setPintu(1.2 * seg(u, 0.3, 1.0)); k.root.visible = true;
    if (u < 1.6) { dudukKabin(k, tr, u, { tBerdiri: 1.1, turun: 0.22 * (1 - seg(u, 0.9, 1.3)) }); k.lihat(u < 0.6 ? TL(tr, -0.45, 1.8, 4) : TL(tr, -2, 1.3, 1.9)); k.J.dada.rotation.y -= 0.4 * seg(u, 0.4, 1.0); }
    else if (u < 2.3) {
      const w = seg(u, 1.6, 1.85), lp = seg(u, 1.85, 2.3), xl = lerp(lerp(-0.45, -0.85, w), -1.55, lp), lt = TL(tr, 0, ti.lantaiKabin, 0).y - TL(tr, 0, 0, 0).y;
      const yl = lerp(lt + TL(tr, 0, 0, 0).y, 0, lp) + Math.sin(lp * P) * 0.18 * (lp < 1 ? 1 : 0), p = TL(tr, xl, 0, ti.kursiSopir.z + 0.25);
      Gerak.diam(k, t, { asal: [p.x, p.z], arah: lerp(yawT, keluar, w) }); k.root.position.y += yl; k.root.updateMatrixWorld(true);
      if (lp > 0.05) { k.J.perut.rotation.x += 0.25 * Math.sin(lp * P); k.ik("tanganR", RL(k, -0.35, 1.0, 0.1), kutubLuar(k, "R")); }
    } else {
      const p = TL(tr, -1.55, 0, ti.kursiSopir.z + 0.25), v = u - 2.3, tk2 = v < 0.15 ? seg(v, 0, 0.15) : 1 - seg(v, 0.2, 0.7);
      GX.jongkokRaih(k, t, { asal: [p.x, p.z], arah: keluar + 0.6 * seg(v, 0.6, 1.2), turun: 0.45 * tk2 }); k.lihat(v > 0.8 ? TL(tr, -1.2, 1.4, 0.6) : null);
    }
    ekspresi(k, "kalem");
  }
  // kartu 5: jalan ke dinding depan bak, raih gulungan tali, angkat, peluk
  function kTali(k, tr, t, u, o) {
    o = o || {}; const ti = tr.userData.titik, a = tr.userData.yaw - P / 2, gt = TL(tr, ti.gantungTali.x, ti.gantungTali.y, ti.gantungTali.z);
    const a0 = TL(tr, -1.55, 0, 1.95), tJ = 1.0, tujuan = TL(tr, -1.58, 0, ti.gantungTali.z); k.root.visible = true;
    if (u < tJ) { const w = seg(u, 0, tJ), pp = a0.clone().lerp(tujuan, w); Gerak.jalan(k, u, { asal: [a0.x, a0.z], arah: -P / 2 + a }); k.root.position.set(pp.x, k.root.position.y, pp.z); k.root.rotation.y = -P / 2 + a; k.root.updateMatrixWorld(true); }
    else { const w = seg(u, tJ, tJ + 0.4); Gerak.diam(k, t, { asal: [tujuan.x, tujuan.z], arah: lerp(-P / 2, P, w) + a }); }
    k.root.updateMatrixWorld(true);
    if (o.lewat) { tr.userData.setTali(true); k.lihat(gt); ekspresi(k, "kalem"); return; }
    const raih = seg(u, 1.4, 1.9), angkat = seg(u, 2.2, 2.9), copot = u > 2.2;
    tr.userData.setTali(!copot); gulung.visible = copot;
    const tgt = gt.clone().add(v3(0, 0.17, 0.05)), dada = RL(k, 0, 0.82, 0.3);
    if (raih > 0.01) { const pR = tgt.clone().lerp(dada.clone().add(OF(k, -0.05, 0.08, 0)), angkat); genggam(k, "R", pR, AK(k, 1, 0, 0), AK(k, 0, 0, -1), kutubLuar(k, "R"), raih); }
    if (copot) { GX.pegang(k, "R", gulung, { geser: [0, -0.2, 0.06], putar: [0, P / 2, 0] }); DUNIA.worldToLocal(gulung.position); if (angkat > 0.6) telapak(k, "L", DUNIA.localToWorld(gulung.position.clone()).add(OF(k, 0.1, -0.12, 0.05)), AK(k, -0.4, 0.4, 0.6), AK(k, -0.6, 0.2, 0), "genggam", kutubBawah(k, "L"), seg(u, 2.7, 3.1), 0.05); }
    k.lihat(u < 2.8 ? tgt : (o.lihat || CAM())); ekspresi(k, "kalem", "senyum", (u - 3.0) / 0.5);
  }
  // kartu 6: memeluk gulungan, bicara kalem ke Pak Darmin, lalu jongkok mengaitkan tali ke kait depan truk amblas
  function kAturan(k, tr, t, u, o) {
    o = o || {}; const a = tr.userData.yaw - P, R2 = (x, z) => putar2(x, z, a), kait = kaitD(tr), of = R2(0.35, -0.75);
    k.root.visible = true; gulung.visible = true; const pasang = u > 2.2 && !o.diam;
    const asal = [kait.x + of[0], kait.z + of[1]], arah = lerp(1.25, -0.44, o.diam ? 0 : seg(u, 1.95, 2.45)) + a, j = o.diam || u < 2.2 ? 0 : (u < 3.4 ? seg(u, 2.2, 2.8) : 1);
    GX.jongkokRaih(k, t, { asal, arah, turun: 0.75 * j, target: kait.clone().add(v3(0, 0.02, -0.06)), raih: o.diam ? 0 : seg(u, 2.6, 3.2), s: "R", bentuk: "genggam", lihat: o.ke || (u < 2.1 ? RL(k, 0.15, 1.4, 1.6) : kait) });
    telapak(k, "L", RL(k, 0.06, 0.62 + 0.18 * (1 - j), 0.3), AK(k, -0.3, 0.3, 0.9), AK(k, -1, 0, 0), "genggam", kutubBawah(k, "L"), 1, 0.05);
    GX.pegang(k, "L", gulung, { geser: [0, -0.18, 0.08], putar: [0, P / 2, 0] }); const gW = gulung.position.clone(); DUNIA.worldToLocal(gulung.position);
    if (pasang) { tali.visible = true; k.J.tanganR.updateWorldMatrix(true, false); const ujung = k.J.tanganR.localToWorld(v3(0, -0.07, 0.02)); tali.userData.set(DUNIA.worldToLocal(gW.add(v3(0, -0.1, 0))), DUNIA.worldToLocal(ujung.lerp(kait, seg(u, 3.2, 3.5))), 0.6); }
    angguk(k, u, 1.7, 2.1); ekspresi(k, o.e || campur("kalem", "senyum", (u - 0.3) / 0.6));
  }
  // berdiri memeluk gulungan tali (pegangan kiri kartu 6), menatap kamera
  function kPeluk(k, t, x, z, arah, e) {
    diam(k, t, x, z, arah); k.root.updateMatrixWorld(true); gulung.visible = true;
    telapak(k, "L", RL(k, 0.06, 0.8, 0.3), AK(k, -0.3, 0.3, 0.9), AK(k, -1, 0, 0), "genggam", kutubBawah(k, "L"), 1, 0.05);
    GX.pegang(k, "L", gulung, { geser: [0, -0.18, 0.08], putar: [0, P / 2, 0] }); DUNIA.worldToLocal(gulung.position);
    telapak(k, "R", RL(k, -0.12, 0.72, 0.36), AK(k, 0.4, 0.3, 0.8), AK(k, 1, 0, 0), "genggam", kutubBawah(k, "R"), 1, 0.05);
    k.lihat(CAM()); ekspresi(k, e || "senyum");
  }
  // kartu 9: Pak Darmin menunjuk ban kempes (sasaran dunia), bicara nyinyir
  function kTunjuk(k, t, u, x, z, arah, sasaran, ke) {
    diam(k, t, x, z, arah); k.root.updateMatrixWorld(true); tunjukKe(k, "R", sasaran, seg(u, 0.4, 0.8) * (1 - seg(u, 3.6, 4.0)));
    k.lihat(u < 1.0 ? sasaran : (ke || CAM())); ekspresi(k, "kalem", "nyinyir", (u - 0.6) / 0.5);
  }
  // kartu 10: dua tangan di pinggang -> kepala tersentak ke kanan (psss) di u = sentak, mendelik, ketus
  function kPinggang(k, t, u, x, z, arah, o) {
    o = o || {}; diam(k, t, x, z, arah); const pg = seg(u, 0.2, 0.7), pY = k.U.pinggul + 0.03, st = o.sentak == null ? 99 : o.sentak;
    pinggang(k, "L", pY, pg); pinggang(k, "R", pY, pg);
    const sentak = u < st ? 0 : Math.min(1, (u - st) / 0.12); k.lihat(sentak > 0.5 ? (o.kanan || RL(k, -1.6, 0.9, 0.6)) : (o.lihat || CAM()));
    k.J.kepala.rotation.y -= 0.35 * sentak; k.J.dada.rotation.y -= 0.1 * sentak; if (u > st && u < st + 0.3) k.J.kepala.rotation.z += 0.04 * Math.sin((u - st) * 40);
    if (o.geleng) k.J.kepala.rotation.y += 0.18 * Math.sin(u * 5) * o.geleng;
    ekspresi(k, o.e0 || "kalem", o.e1 || "ketus", sentak > 0 ? (u - st - 0.05) / 0.3 : (o.w || 0));
  }
  // kartu 11/15: duduk di kabin, tangan di setir; lg = condong ke jendela & melongok ke roda belakang
  function kKabin(k, tr, t, lg, e, getar) {
    tr.userData.setJendela(true); k.root.visible = true; dudukKabin(k, tr, t, { turun: 0.22 - 0.14 * lg });   // melongok: kepala keluar jendela, tak perlu terlalu rendah
    const sL = BL(tr, -0.57, 2.0, 2.46), sR = BL(tr, -0.33, 2.0, 2.46);
    telapak(k, "L", sL, AK(k, 0, 0.5, 1), AK(k, 0, 0, -1), "genggam", kutub(k, "L"), 1 - lg * 0.6, 0.05);
    telapak(k, "R", sR, AK(k, 0, 0.5, 1), AK(k, 0, 0, -1), "genggam", kutub(k, "R"), 1 - lg, 0.05);
    k.J.perut.rotation.z -= 0.22 * lg; k.J.dada.rotation.z -= 0.18 * lg; k.lihat(lg > 0.3 ? BL(tr, -1.6, 0.4, -1.8) : BL(tr, -0.45, 1.8, 5));
    if (getar) k.root.position.y += 0.01 * Math.sin(t * 50) * getar; ekspresi(k, e);
  }
  // kartu 12: garuk kepala, kikuk
  function kGaruk(k, t, u, x, z, arah, ke) { k.root.visible = true; const wg = seg(u, 0.3, 0.8) * (1 - seg(u, 3.4, 3.9)); GX.gestur(k, t, "garuk", wg, { asal: [x, z], arah, u, s: "R" });
    // telapak menangkup sisi-atas kepala, jari ke ubun-ubun, pergelangan lurus (dulu IK polos -> kepalan & pergelangan patah)
    if (wg > 0.01) { k.root.updateMatrixWorld(true); const R = k.U.kepalaR * (k.D.skala || 1), h = kepala(k), gk = 0.025 * Math.sin(u * 26);
      telapak(k, "R", h.clone().add(OF(k, -R * 0.86, R * 0.5 + gk, R * 0.2)), AK(k, 0.35, 0.9, 0.1), AK(k, 1, -0.3, -0.1), "santai", RL(k, -0.85, 1.75, 0.1), ss(wg), 0.075); }
    k.lihat(ke); ekspresi(k, "kecut", "kikuk", (u - 0.8) / 0.5); }
  // tangan di pinggang: kepalan menempel sisi pinggul, segaris lengan bawah (pergelangan tak patah)
  function pinggang(k, s, pY, w) { const sx = s === "L" ? 1 : -1; telapak(k, s, RL(k, sx * 0.2, pY - 0.01, -0.01), AK(k, -sx * 0.55, -0.8, 0.05), AK(k, 0, -0.3, -1), "genggam", kutubLuar(k, s), w, 0.065); }
  // kartu 13: tukang tambal lewat, menutup mulut menahan tawa, berhenti, menoleh 1,0 rad ke kanan, nyengir
  function kLewat(k, t, u, x0, z0, arahJ) {
    const tS = 1.9; k.root.visible = true; k.st.tembus = true;
    Gerak.jalan(k, tS, { asal: [x0, z0], arah: arahJ, gaya: "santai" }); k.root.updateMatrixWorld(true); const akhir = [k.root.position.x, k.root.position.z];
    if (u < tS) Gerak.jalan(k, u, { asal: [x0, z0], arah: arahJ, gaya: "santai" }); else Gerak.diam(k, t, { asal: akhir, arah: lerp(arahJ, arahJ - 1.0, seg(u, tS, tS + 0.5)) });
    k.root.updateMatrixWorld(true);
    const tutup = seg(u, 0.3, 0.7) * (1 - seg(u, 2.2, 2.5)), guncang = tutup * Math.sin(u * 22) * 0.05; k.J.dada.rotation.x += guncang; k.J.dada.rotation.z += guncang * 0.5;
    if (tutup > 0.01) telapak(k, "R", mulut(k).add(OF(k, 0.03, -0.05, 0.11)), AK(k, 0.35, 0.55, 0), AK(k, 0, 0, -1), "buka", RL(k, -0.6, 0.5, -0.2), tutup, 0.06);
    k.lihat(u < 1.2 ? RL(k, -1.2, 0.6, 1.2) : (u < tS ? null : kpl(dia)));
    ekspresi(k, u < 3.3 ? "ngakak" : "bahagia");
  }

  // ---------------- POSISI TOKOH DI PARKIRAN ----------------
  const RODA_A = () => TR.dia.userData.titik.roda(1);
  const DARMIN_DEPAN = [-3.6, 15.7, P / 2];                 // berdiri di depan celah dua truk parkir, menghadap +x
  const DARMIN_06 = [-3.2, 20.1, -0.95];                     // menghampiri dia di sisi jalan
  const TAMBAL_JALAN = [-1.0, 21.4, -P / 2];                 // berjalan di jalan aspal ke −x
  const DARMIN_LUAR = [6.0, -3.8, -1.34];                     // berdiri di luar truknya yang amblas, menghadap dia
  const DIA_KAIT = () => { const kt = kaitD(TR.darmin); return v3(kt.x + 0.35, 0, kt.z - 0.75); };

  // ---------------- KAMERA BANTU ----------------
  const cs = (p0, l0, mm, p1, l1, mm1, gg) => (s, u) => ({ p: D(...p0).lerp(D(...(p1 || p0)), ss(u)), l: D(...l0).lerp(D(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: gg == null ? 0.08 : gg });
  const ct = (tr, p0, l0, mm, p1, l1) => (s, u) => ({ p: TL(tr, ...p0).lerp(TL(tr, ...(p1 || p0)), ss(u)), l: TL(tr, ...l0).lerp(TL(tr, ...(l1 || l0)), ss(u)), mm, gg: 0.06 });
  // kamera relatif roda 1 (offset lab: truk yaw P/2)
  const cRoda = (tr, p0, l0, mm, p1) => (s, u) => { const a = tr.userData.yaw - P / 2, w = tr.userData.titik.roda(1), pp = p1 ? p0.map((x, i) => lerp(x, p1[i], ss(u))) : p0, q = putar2(pp[0], pp[2], a), r = putar2(l0[0], l0[2], a); return { p: v3(w.x + q[0], pp[1], w.z + q[1]), l: v3(w.x + r[0], l0[1], w.z + r[1]), mm, gg: 0.06 }; };
  // insert ban/pentil dari luar roda 1
  const cBan = (tr, d0, d1, o) => (s, u) => { o = o || {}; const w = tr.userData.titik.roda(1), n = arahT(tr, -1, 0), f = arahT(tr, 0, 1), d = lerp(d0, d1, ss(u)), c = o.pentil ? tr.userData.titik.pentil(1) : w.clone().add(v3(0, o.y || 0.02, 0)); return { p: c.clone().addScaledVector(n, d).addScaledVector(f, o.maju || 0.12).add(v3(0, o.naik || 0.1, 0)), l: c, mm: o.mm || 40, gg: 0.05 }; };
  const cKabinB = (tr, p0, l0, mm) => (s, u) => ({ p: BL(tr, ...p0), l: BL(tr, ...l0), mm, gg: 0.06 });
  const cKabin = (tr, mm, z) => (s, u) => ({ p: TL(tr, -3.4, 1.85, 3.3).lerp(TL(tr, -3.0, 1.82, 3.0), ss(u) * (z || 1)), l: TL(tr, -0.8, 1.55, 1.4), mm: mm || 38, gg: 0.08 });

  // ---------------- DIAGRAM (lapisan HTML) ----------------
  const css = document.createElement("style"); css.textContent = `.ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}
    .ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul{font-size:min(9vw,5vh)!important}.ov.judul.atas{top:36%!important;bottom:auto!important}.ov.judul.kecil{top:7%!important;font-size:min(7.5vw,4.2vh)!important}
    .ov.ov.ov.sub{bottom:29%!important;font-size:min(6.6vw,3.7vh)!important}.pil{display:none!important}
    .diag{position:fixed;left:5%;right:5%;top:8%;z-index:21;pointer-events:none;display:flex;gap:3%;opacity:0;font-family:'Poppins','Segoe UI',Arial,sans-serif}
    .diag .kt{flex:1;background:#fff7e0;border:.45vh solid #111;border-radius:1.6vh;box-shadow:0 .7vh 0 #111;padding:1.2vh 0 1.4vh;text-align:center;color:#111;font-weight:900;font-size:min(5vw,2.8vh);line-height:1.15}
    .diag .kt b{display:block;font-size:1.45em}.diag .kt i{display:block;font-style:normal;font-weight:700;font-size:.8em;color:#5a3a1a;margin-top:.5vh}.diag .m{color:#d8281e}.diag .h{color:#1f9a4a}
    .diag.catat{top:10%;left:10%;right:10%}.diag.catat .kt{font-size:min(3.8vw,2.1vh);background:rgba(255,247,224,.94)}`; document.head.appendChild(css);
  const DG = document.createElement("div"); DG.className = "diag"; document.body.appendChild(DG);
  const DIAG = {
    1: `<div class="kt"><span class="m">BAN KERAS</span><b class="m">▮</b><i>tapak sempit</i></div><div class="kt"><span class="h">BAN KEMPES</span><b class="h">▬▬</b><i>tapak melebar</i></div>`,
    2: `<div class="kt"><span class="m">BEBAN NUMPUK</span><b class="m">↓↓↓</b><i>tanah sempit → AMBLES</i></div><div class="kt"><span class="h">BEBAN KEBAGI</span><b class="h">↓ ↓ ↓ ↓</b><i>tanah luas → NGAPUNG</i></div>`,
    3: `<div class="kt">⚠️ Kempes cuma di pasir/lumpur<br>Isi angin lagi sebelum masuk aspal</div>`
  };

  // ---------------- MOMEN AKSI "Dua meter." (paket efek-aksi3d.js, pola Lab Aksi) ----------------
  // speed ramp -> IMPACT FRAME -> slow-mo lumpur meledak + kamera mengorbit -> kembali normal. VO diberi jeda 2,0 dtk setelah "meter."
  const EA = EfekAksi, TB = TA(18) + 0.05;                                   // detik nyata benturan
  const WK = EA.waktu([[0, 1], [TB - 0.3, 1], [TB, 0.6], [TB + 0.4, 0.12], [TB + 1.45, 0.12], [TB + 1.8, 1]]), TAU = WK.tau, TI = TAU(TB);
  const V0 = 6.5, DI = J_TURUN.panjang - 1.1;                                // berhenti tepat di titik amblas (AMB.darmin)
  function poseAksi(t, duduk, e) {
    const tau = TAU(t), x = tau - TI, d = x < 0 ? DI + V0 * x : DI + 1.1 * (1 - (1 - Math.min(x / 0.35, 1)) ** 2), a = x < 0 ? 0 : ss(x / 1.1);
    const tr = diJalur(TR.darmin, J_TURUN, Math.max(0, d), (u) => { u.setAmblas(a * AMB.darmin[3], AMB.darmin[4]); u.muncrat(x > 0 && x < 2.6 ? 1 : 0); u.setJendela(true); });
    tr.userData.setJalan(Math.max(0, d) + Math.max(0, x) * 6); debuD.userData.set(t, x < 0 ? 1 : Math.max(0, 1 - x * 2), 1.3);
    if (duduk !== false) kKabin(darmin, tr, t, 0, e || (x < 0 ? "yakin" : "kaget")); return tr;
  }
  const LMP = EA.lumpur(DUNIA, { n: 170, tetes: 160, warna: 0x4a2c16, warnaTetes: 0x5c3a1e }), GEL = EA.gelombang(DUNIA), LAYAR = EA.layar();
  let PUSAT; { DUNIA.position.y = 0; DUNIA.updateMatrixWorld(true); const tr = poseAksi(TB + 1.45, false), ti = tr.userData.titik, r0 = DUNIA.worldToLocal(ti.roda(0)), r1 = DUNIA.worldToLocal(ti.roda(1)), r2 = DUNIA.worldToLocal(ti.roda(3)), r3 = DUNIA.worldToLocal(ti.roda(5));
    const lantai = Math.min(r0.y, r1.y) - 0.46; PUSAT = r0.clone().lerp(r1, 0.5).setY(lantai); [r0, r1, r2, r3].forEach((q) => (q.y = lantai + 0.1));
    LMP.ledak([r0, r1, r0, r1, r0, r1, r2, r3], arahT(tr, 0, 1), { lantai, kuat: 1.3, besar: 1.45 }); }
  // cipratan lumpur tambahan: truk lain amblas (19a–c) & semburan saat ditarik keluar (24c, 27a, 27b, 30b) — tanpa slow-mo, dt = detik nyata
  const AMB_T = { t2: T(19, 0) + 0.15, t3: T(19, 3) + 0.1, t4: T(19, 5) + 0.1, t5: T(19, 6) + 0.05 }, LA = {}, LT = [], TARIK_DT = [-1, -1, -1], TARIK_SELESAI = [T(25, 0), T(27, 5), T(27, 10)];
  { DUNIA.position.y = 0; DUNIA.updateMatrixWorld(true);
    Object.keys(AMB_T).forEach((n) => { const tr = truk.amblas(n), ti = tr.userData.titik, a = DUNIA.worldToLocal(ti.roda(3)), b = DUNIA.worldToLocal(ti.roda(5)), lt = Math.min(a.y, b.y) - 0.3; [a, b].forEach((q) => (q.y = lt + 0.1));
      LA[n] = EA.lumpur(DUNIA, { n: 55, tetes: 55, warna: 0x4a2c16, warnaTetes: 0x5c3a1e }); LA[n].ledak([a, b], arahT(tr, 0, -1), { lantai: lt, kuat: 0.9, besar: 1.1 }); });
    ["darmin", "t2", "t3"].forEach((n, i) => { const tr = truk.amblas(n), ti = tr.userData.titik, a = DUNIA.worldToLocal(ti.roda(0)), b = DUNIA.worldToLocal(ti.roda(1)), c = DUNIA.worldToLocal(ti.roda(3)), d = DUNIA.worldToLocal(ti.roda(5)), lt = Math.min(c.y, d.y) - 0.3;
      [a, b, c, d].forEach((q) => (q.y = lt + 0.1)); LT[i] = EA.lumpur(DUNIA, { n: 50, tetes: 60, warna: 0x4a2c16, warnaTetes: 0x5c3a1e }); LT[i].ledak([c, d, a, b], arahT(tr, 0, 1), { lantai: lt, kuat: 0.8, besar: 1.0 }); }); }
  const ANGIN = EA.angin(DUNIA), RIAK = EA.gelombang(DUNIA, { warna: 0xe8d8b8, skala: 0.5 }), UANG = EA.uang(DUNIA, { n: 44 });
  const LMP_SEMUA = () => [LMP, ...Object.values(LA), ...LT].map((x) => x.grup).concat([ANGIN.grup, UANG.grup]);
  const goyang = (t, c, t0, kuat, redam) => { const g = EA.guncang(t, t0, kuat, redam); c.p.add(g); c.l.add(g.multiplyScalar(0.4)); return c; };
  function kamOrbit(u) {
    const tr = TR.darmin, w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), F = arahT(tr, 0, 1), th = lerp(0.95, -0.35, ss(u)), r = lerp(6.6, 5.8, u), dir = O.clone().multiplyScalar(Math.cos(th)).addScaledVector(F, Math.sin(th));
    return { p: w.clone().addScaledVector(dir, r).add(v3(0, lerp(0.6, 1.9, ss(u)), 0)), l: w.clone().addScaledVector(O, 1.2).add(v3(0, lerp(1.0, 1.3, u), 0)), mm: 30, gg: 0.03 };
  }

  // ---------------- SHOT ----------------
  const kemp6 = (k) => [k, k, k, k, k, k];
  const SHOT = [
    // 01 "Tiap mau turun ke kali, dia ngempesin ban truknya."
    // HOOK (retensi): frame pertama langsung terbaca — dia + ban berstiker BARU + tangan di pentil + ban mengempis, psss. Lalu meluncur ke CU ban.
    { t: 0.0, n: "01a HOOK MEDIUM dia menekan pentil ban baru, ban langsung mengempis", w: "pagi", m: "cerah", lt: 3, subjek: () => dia, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(0); kJongkok(dia, A, t, 1.1 + t * 0.6, 0, { kemp: [0, seg(t, 0.05, 1.9) * 0.9, 0, 0, 0, 0], psss: 0.75 + 0.25 * Math.sin(t * 30) ** 2 }); },
      c: (s, u) => { const c = potret(dia, "penuh", { sudut: 1.2, naik: -0.12, skala: 1.45 })(s, u); c.p.lerp(c.l, 0.06 * ss(u)); return c; } },
    { t: T(1, 5), n: "01b CU ban baru berstiker: pipih (ngempesin)", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(0); kJongkok(dia, A, t, 1.1 + Math.min(t, 1.9) * 0.6 + Math.max(0, t - 1.9) * 0.3, 0, { kemp: [0, seg(t, 0.05, 1.9) * 0.9, 0, 0, 0, 0], psss: 0.6 + 0.25 * Math.sin(t * 30) ** 2 }); },
      c: cBan(TR.dia, 1.6, 1.25, { naik: 0.15, maju: -0.6 }) },
    // 02 "Enam-enamnya."
    { t: T(2, 0), n: "02a BARANG ban belakang ikut pipih (psss)", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir([0, 0.9, 0, 0, seg(s, 0, 0.35) * 0.9, seg(s, 0.1, 0.45) * 0.9]); semburPentil(A, 5, 0.8); }, c: ct(TR.dia, [-2.4, 0.75, -0.9], [-1.0, 0.45, -1.8], 40, [-2.1, 0.72, -1.0]) },
    { t: T(2, 0) + 0.45, n: "02b LEBAR enam ban kempes semua", w: "pagi", m: "cerah", lt: 3, lebar: true, sisip: true,
      a(s, t) { const A = truk.diaParkir(0.9); kJongkok(dia, A, t, 3.0 + s, 0, { kemp: 0.9 }); }, c: ct(TR.dia, [-9.6, 0.9, 0.2], [-0.8, 0.5, 0.2], 32, [-9.2, 0.9, 0.2]) },
    // 03 "Jadi gini, di galian pasir ini ada aturan."
    { t: T(3, 0), n: "03a LEBAR galian pasir dari seberang kali", w: "pagi", m: "cerah", lebar: true, sisip: true,
      a(s, t) { truk.diaParkir(0.9); truk.darminAwal(); taruh(TR.t2, 3.5, 7.0, P); taruh(TR.t3, -2, -6, P - 0.3, (u) => u.setMuatan(1)); }, c: cs([4, 14, -27], [1, 1.5, 7], 24, [3.6, 12.6, -24.5]) },
    { t: T(3, 6), n: "03b push-in ke pos galian", w: "pagi", m: "cerah", lt: 3, lebar: true, sisip: true,
      a(s, t) { truk.darminAwal(); }, c: cs([6.2, 4.1, 15.8], [-0.9, 4.2, 13.4], 30, [4.6, 4.15, 15.0]) },
    // 04 "Truk yang amblas, ditarik truk lain. Ongkosnya, dua ratus ribu."
    { t: T(4, 0), n: "04a BARANG truk amblas: roda berputar di lumpur, muncrat", w: "pagi", m: "cerah", sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { truk.amblas("t3", 0.55 + 0.45 * seg(s, 0, 1.0), (u) => { u.setJalan(s * 5); u.muncrat(0.9); }); }, c: ct(TR.t3, [2.6, 0.8, -0.9], [1.0, 0.35, -1.8], 38, [2.4, 0.75, -1.1]) },
    { t: T(4, 3), n: "04b LEBAR ditarik truk lain (truk kuning menarik pakai tali)", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { tarikLain(0.2 + s * 0.9); }, c: cs([10.0, 1.5, -2.4], [-0.4, 1.3, -2.8], 26, [9.5, 1.45, -2.5]) },
    { t: T(4, 6), n: "04c BARANG papan: ONGKOS Rp200.000", w: "pagi", m: "cerah", lt: 3, sisip: true, punch: 0.12,
      a(s, t) { }, c: frontal(() => D(GL.titik.papanAturan.x, GL.titik.papanAturan.y - 0.4, GL.titik.papanAturan.z), { tinggi: 3.9, tinggi1: 3.5, yaw: P / 2, mm: 50 }) },
    // 05 "Pak Darmin? Dua puluh tahun nggak pernah sekali pun ditarik. Bangga betul."
    { t: T(5, 0), n: "05a ORANG Pak Darmin mengelus ban keras (low-angle ringan)", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin,
      a(s, t) { kElus(darmin, truk.darminAwal(), t, 0.3 + s * 0.75); }, c: potret(darmin, "sedang", { sudut: 0.35, naik: -0.07, skala: 1.25 }) },
    { t: T(5, 7), n: "05b BARANG ban keras mengkilap, kembangan tajam", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { truk.darminAwal(); }, c: cBan(TR.darmin, 1.5, 1.15, { naik: 0.18 }) },
    { t: T(5, 10), n: "05c ORANG dada membusung, sok", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin, dorong: true,
      a(s, t) { kElus(darmin, truk.darminAwal(), t, 1.7 + s * 0.9); }, c: potret(darmin, "sedang", { sudut: 0.2, naik: -0.1 }) },
    // 06 PAK DARMIN "Ban baru kok dibuang anginnya, Bang?"
    { t: T(6, 0), n: "06a DUA Pak Darmin menunjuk ban dia, nyinyir (bicara)", w: "pagi", m: "cerah", lt: 3, bicara: () => darmin,
      a(s, t) { const A = truk.diaParkir(); truk.darminAwal(); kJongkok(dia, A, t, 1.5, 2, { jempol: false }); kTunjuk(darmin, t, 0.2 + s * 1.3, DARMIN_06[0], DARMIN_06[1], DARMIN_06[2], RODA_A().add(v3(0, 0.1, 0))); },
      c: potret(darmin, "sedang", { sudut: 0.3, dengan: dia, mm: 45 }) },
    { t: TA(6) - 0.1, n: "06b ORANG dia menoleh ke Pak Darmin, cuma senyum, lanjut", w: "pagi", m: "cerah", lt: 3, subjek: () => dia,
      a(s, t) { const A = truk.diaParkir(); truk.darminAwal(); kJongkok(dia, A, t, 0.35 + s * 1.6, 1, { ke: kpl(darmin) }); diam(darmin, t, DARMIN_06[0], DARMIN_06[1], DARMIN_06[2]); darmin.lihat(kpl(dia)); ekspresi(darmin, "nyinyir"); },
      c: potret(dia, "sedang", { sudut: 0.75 }) },
    // 07 "Seminggu kemudian, makin aneh."
    { t: T(7, 0), n: "07a LEBAR pagi lain di parkiran: dia jongkok lagi", w: "pagi", m: "cerah", lt: 3, lebar: true, subjek: () => dia,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 0.6 + s * 1.2, 0, { lain: 0.9 }); }, c: cs([-1.6, 4.7, 24.0], [-5.6, 3.7, 18.6], 30, [-1.9, 4.6, 23.4]) },
    { t: T(7, 2), n: "07b ORANG wajah dia fokus menekan pentil", w: "pagi", m: "cerah", lt: 3, subjek: () => dia, dorong: true,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 1.6 + s * 0.6, 0, { lain: 0.9 }); }, c: potret(dia, "sedang", { sudut: 0.85, skala: 1.15 }) },
    // 08 "Pagi, dikempesin. Sore, dipompa lagi. Di bengkel tambal ban."
    { t: T(8, 0), n: "08a BARANG pagi: pentil dipencet, psss", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 1.6 + s * 0.5, 0, { lain: 0.9 }); }, c: cBan(TR.dia, 1.05, 0.9, { pentil: true, maju: -0.45, naik: 0.2, mm: 45 }) },
    { t: T(8, 2), n: "08b SORE truk masuk bengkel tambal ban (jembatan)", w: "senja", m: "hangat", lt: 3, lebar: true, sisip: true,
      a(s, t) { { const trD = diJalur(TR.dia, J_BENGKEL, J_BENGKEL.panjang * (0.45 + 0.55 * ss(s / 0.9)), (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: cs([1.2, 4.6, 12.6], [4.2, 3.9, 17.8], 32, [1.5, 4.5, 12.9]) },
    { t: T(8, 3), n: "08c ORANG tukang tambal mengisi angin, ban mengembang", w: "senja", m: "hangat", lt: 3, subjek: () => tambal,
      a(s, t) { const A = truk.diaBengkel(); GL.kompresor.visible = false; kPompa(tambal, A, t, 0.6 + s * 1.2, 0.9 * (1 - seg(s, 0.15, 1.3))); }, c: potret(tambal, "sedang", { sudut: 0.45, skala: 1.2 }) },
    { t: T(8, 5), n: "08d LEBAR bengkel tambal ban di mulut galian", w: "senja", m: "hangat", lt: 3, lebar: true, subjek: () => dia,
      a(s, t) { const A = truk.diaBengkel(); GL.kompresor.visible = false; kPompa(tambal, A, t, 2.2 + s, 0.2); diam(dia, t, 7.0, 14.9, -2.31); dia.lihat(A.userData.titik.roda(1)); }, c: cs([6.9, 4.6, 9.0], [7.0, 3.9, 15.0], 30, [6.9, 4.5, 9.5]) },
    // 09 "Dan di baknya, selalu ada tali tambang. Nggak pernah dipake."
    { t: T(9, 0), n: "09a ORANG dia lewat di samping bak", w: "pagi", m: "cerah", lt: 3, subjek: () => dia,
      a(s, t) { const A = truk.diaParkir(); kTali(dia, A, t, Math.min(0.95, s * 0.55), { lewat: true }); }, c: potret(dia, "penuh", { sudut: 0.45, mm: 45 }) },
    { t: T(9, 5), n: "09b BARANG tali tambang tergantung, tak pernah dipakai", w: "pagi", m: "cerah", lt: 3, sisip: true,
      a(s, t) { truk.diaParkir(); }, c: (s, u) => { const ti = TR.dia.userData.titik, g = TL(TR.dia, ti.gantungTali.x, ti.gantungTali.y - 0.1, ti.gantungTali.z); return frontal(g, { tinggi: lerp(1.3, 0.95, ss(u)), yaw: 0.25, naik: 0.08, mm: 50 })(s, u); } },
    // 10 "Pak Darmin parkir pas di sebelahnya."
    { t: T(10, 0), n: "10a LEBAR truk Pak Darmin parkir di sebelah", w: "pagi", m: "cerah", lt: 3, lebar: true, sisip: true,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 2.0, 2, { jempol: false }); kKabin(darmin, diJalur(TR.darmin, J_PARKIR, J_PARKIR.panjang * ss(s / 1.4)), t, 0, "ketus"); }, c: cs([1.8, 5.4, 22.4], [-6.4, 3.7, 15.6], 28) },
    { t: T(10, 2), n: "10b ORANG Pak Darmin turun, tangan di pinggang", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); kPinggang(darmin, t, s * 0.8, ...DARMIN_DEPAN, { lihat: RODA_A() }); }, c: potret(darmin, "sedang", { sudut: -0.25 }) },
    // 11 "Mau ditegur? Bannya, bannya sendiri. Mau dicuekin? Tiap pagi, psss."
    { t: T(11, 0), n: "11a ORANG Pak Darmin ragu: tegur?", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); kPinggang(darmin, t, 0.8 + s, ...DARMIN_DEPAN, { lihat: RODA_A(), e1: "cemas", w: s / 0.4 }); }, c: potret(darmin, "sedang", { sudut: -0.3 }) },
    { t: T(11, 2), n: "11b BARANG ban kempes milik dia", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); }, c: cBan(TR.dia, 1.6, 1.25, { naik: 0.2 }) },
    { t: T(11, 5), n: "11c ORANG dicuekin: buang muka", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); kPinggang(darmin, t, 1.0 + s, ...DARMIN_DEPAN, { lihat: RL(darmin, 0.6, 1.5, 3), e1: "sinis", w: 1 }); }, c: potret(darmin, "sedang", { sudut: 0.15 }) },
    { t: T(11, 7), n: "11d ORANG psss! kepala tersentak, mendelik", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin, punch: 0.1, impakT: [T(11, 9) - T(11, 7) + 0.02, T(11, 9) - T(11, 7) + 0.09],
      a(s, t) { truk.diaParkir(); truk.darminParkir(); const st = T(11, 9) - T(11, 7); kPinggang(darmin, t, 1.0 + s, ...DARMIN_DEPAN, { sentak: 1.0 + st, kanan: RODA_A().add(v3(0, 0.5, 0)), lihat: RL(darmin, 0.6, 1.5, 3), w: 0.4 }); }, c: potret(darmin, "sedang", { sudut: -0.1, skala: 0.9 }) },
    // 12 "Tukang tambal ban lewat, nahan ketawa."
    { t: T(12, 0), n: "12a ORANG tukang tambal lewat di jalan", w: "pagi", m: "cerah", lt: 3, luncur: false, subjek: () => tambal,
      a(s, t) { const A = truk.diaParkir(); truk.darminParkir(); kJongkok(dia, A, t, 2.0, 2, { jempol: false }); kLewat(tambal, t, t - T(12, 0), ...TAMBAL_JALAN); }, c: potret(tambal, "penuh", { sudut: 0.2 }) },
    { t: T(12, 4), n: "12b ORANG menahan tawa, melirik dia", w: "pagi", m: "cerah", lt: 3, subjek: () => tambal,
      a(s, t) { const A = truk.diaParkir(); truk.darminParkir(); kJongkok(dia, A, t, 2.0, 2, { jempol: false }); kLewat(tambal, t, t - T(12, 0), ...TAMBAL_JALAN); }, c: potret(tambal, "sedang", { sudut: -0.25 }) },
    // 13 TAMBAL "Saya tunggu di bengkel ya, Bang."
    { t: T(13, 0), n: "13a ORANG tukang tambal menoleh ke dia, nyengir (bicara)", w: "pagi", m: "cerah", lt: 3, bicara: () => tambal,
      a(s, t) { const A = truk.diaParkir(); truk.darminParkir(); kJongkok(dia, A, t, 0.5, 2, { jempol: false }); kLewat(tambal, t, t - T(12, 0), ...TAMBAL_JALAN); ekspresi(tambal, "bahagia"); }, c: potret(tambal, "sedang", { sudut: 0.45 }) },
    { t: TA(13) - 0.25, n: "13b ORANG dia acung jempol tanpa menoleh", w: "pagi", m: "cerah", lt: 3, subjek: () => dia,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 0.75 + s * 1.3, 2); }, c: potret(dia, "sedang", { sudut: 0.8 }) },
    // 14 "Lama-lama, Pak Darmin gerah. Sengaja masuk kali paling pagi. Ambil rit paling banyak."
    { t: T(14, 0), n: "14a ORANG Pak Darmin gerah, ketus", w: "pagi", m: "cerah", lt: 3, subjek: () => darmin, dorong: true,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); kPinggang(darmin, t, 1.2 + s, ...DARMIN_DEPAN, { lihat: RODA_A().add(v3(0, 0.5, 0)), e1: "sebal", w: 0.3 + s, geleng: 0.6 }); }, c: potret(darmin, "sedang", { sudut: -0.2 }) },
    { t: T(14, 4), n: "14b SUBUH truk Pak Darmin ngebut turun, debu", w: "subuh", m: "redup", lebar: true, sisip: true, tanpaZoom: true,
      a(s, t) { const tr = diJalur(TR.darmin, J_TURUN, lerp(1.0, 13.5, s / 2.2), (u) => u.setMuatan(0)); kKabin(darmin, tr, t, 0, "yakin"); debuD.userData.set(t, 1, 1.2); }, c: cs([9.0, 1.6, 4.0], [3.5, 2.2, 9.5], 30, [8.8, 1.5, 3.4], [3.5, 1.4, 6.0]) },
    { t: T(14, 9), n: "14c BARANG truk naik penuh pasir, rit demi rit", w: "pagi", m: "cerah", lebar: true, sisip: true, tanpaZoom: true,
      teks: [[0.0, 0.42, "RIT 1"], [0.42, 0.84, "RIT 2"], [0.84, 1.26, "RIT 3"], [1.26, 1.9, "RIT 4..."]],
      a(s, t) { const tr = diJalur(TR.darmin, J_NAIK, lerp(4.0, 12.0, s / 1.9), (u) => u.setMuatan(1)); kKabin(darmin, tr, t, 0, "yakin"); debuD.userData.set(t, 0.7, 1); }, c: cs([-2.4, 1.8, 7.0], [3.5, 2.0, 8.5], 30, [-2.2, 1.9, 8.0]) },
    // 15 "Dia? Tetap jongkok di samping ban. Pelan-pelan."   PANEL TERBELAH (atas: Darmin ngebut · bawah: dia tenang)
    { t: T(15, 0), n: "15a BELAH atas truk Darmin ngebut · bawah dia jongkok tenang", w: "pagi", m: "cerah", lt: 3, subjek: () => dia, tanpaZoom: true,
      belah: { ubah: { lt: 0 }, a(s, t) { const tr = diJalur(TR.darmin, J_TURUN, lerp(3.0, 12.5, s / 2.6)); kKabin(darmin, tr, t, 0, "yakin"); debuD.userData.set(t, 1, 1.2); }, c: (s, u) => { const q = TR.darmin.position.clone(); DUNIA.localToWorld(q); return { p: q.clone().add(v3(8.5, 1.8, -1.5)), l: q.clone().add(v3(0, 1.1, 0.3)), mm: 30, gg: 0.06 }; } },
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 2.0, 2, { jempol: false, psss: 0.45 }); }, c: potret(dia, "sedang", { sudut: 0.8, skala: 2.0 }) },
    { t: T(15, 6), n: "15b BARANG pentil, psss pelan", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(); kJongkok(dia, A, t, 2.0, 2, { jempol: false, psss: 0.3 + 0.1 * Math.sin(s * 3) }); }, c: cBan(TR.dia, 1.0, 0.85, { pentil: true, maju: -0.45, naik: 0.2, mm: 45 }) },
    // 16 "Suatu malam, hujan deras di hulu."
    { t: T(16, 0), n: "16a MALAM hujan deras di kali", w: "malam", m: "malam", lebar: true, sisip: true, hujan: 1, isi: 0.3,
      a(s, t) { truk.diaParkir(); truk.darminParkir(); }, c: cs([1, 4.2, 6], [-1, 1.0, -10], 24, [0.8, 4.0, 5.2]) },
    { t: T(16, 2), n: "16b air kali naik, keruh", w: "malam", m: "malam", lebar: true, sisip: true, hujan: 1, isi: 0.3, lembek: (s) => 0.2 + 0.8 * seg(s, 0, 1.6),
      a(s, t) { }, c: cs([6, 0.8, -7.5], [0, 0.1, -13], 30, [5.6, 0.7, -8.0]) },
    // 17 "Paginya, dasar kali jadi lembek. Pak Darmin tetap turun duluan."
    { t: T(17, 0), n: "17a PAGI mendung: dasar kali lembek, genangan", w: "mendung", m: "mendung", lebar: true, sisip: true, lembek: 1,
      a(s, t) { }, c: cs([1.0, 0.55, -5.0], [3.5, 0.9, 5.0], 26, [1.2, 0.6, -4.2]) },
    { t: T(17, 5), n: "17b ORANG Pak Darmin di kabin, yakin", w: "mendung", m: "mendung", subjek: () => darmin, lembek: 1,
      a(s, t) { const tr = diJalur(TR.darmin, J_TURUN, 1.0 + s * 0.6); kKabin(darmin, tr, t, 0.15, "yakin"); darmin.lihat(CAM()); }, c: frontal(() => kepala(darmin).add(v3(0, -0.15, 0)), { tinggi: 2.0, tinggi1: 1.7, get yaw() { return TR.darmin.userData.yaw - 1.05; }, mm: 45 }) },
    { t: T(17, 7), n: "17c LEBAR truk Pak Darmin menerjang turun ke kali lembek", w: "mendung", m: "tegang", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { poseAksi(t); }, c: (s, u) => { const q = TR.darmin.position.clone(); DUNIA.localToWorld(q); return goyang(s, { p: D(4.9, 0.3, -1.6), l: q.add(v3(0, 1.2, 0)), mm: lerp(70, 34, ss(u)), gg: 0.05 }, 0, 0.022 * ss(u) + 0.004, 0.01); } },
    // 18 "Dua meter."  speed ramp -> IMPACT -> SLOW-MO lumpur meledak -> kembali normal -> panik
    { t: T(18, 0), n: "18a AKSI tracking roda depan, speed ramp (2 meter)", w: "mendung", m: "tegang", sisip: true, lembek: 1, tanpaZoom: true, teks: [[0.0, TB - T(18, 0), "2 METER"]], blur: () => ({ mblur: 0.6 }),
      a(s, t) { poseAksi(t); }, c: (s, u) => { const tr = TR.darmin, w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), F = arahT(tr, 0, 1); return goyang(s, { p: w.clone().addScaledVector(O, 2.3).addScaledVector(F, lerp(1.6, 0.6, u)).add(v3(0, 0.05, 0)), l: w.clone().addScaledVector(F, 0.3).add(v3(0, 0.15, 0)), mm: 30, gg: 0.04 }, 0, 0.012, 0.01); } },
    { t: TB, n: "18i IMPACT FRAME", w: "mendung", m: "tegang", sisip: true, lembek: 1, tanpaZoom: true, impak: true, luncur: false,
      a(s, t) { poseAksi(t); }, c: (s, u) => kamOrbit(0) },
    { t: TB + 0.1, n: "18e SLOW-MO lumpur meledak, kamera mengorbit", w: "mendung", m: "tegang", sisip: true, lembek: 1, tanpaZoom: true, luncur: false,
      a(s, t) { poseAksi(t); }, c: (s, u) => goyang(s, kamOrbit(u), 0, 0.03, 2.5) },
    { t: TB + 1.5, n: "18f kembali normal: tarik mundur, lumpur jatuh", w: "mendung", m: "tegang", lebar: true, sisip: true, lembek: 1, tanpaZoom: true, luncur: false,
      a(s, t) { poseAksi(t); }, c: (s, u) => goyang(s, cs([9.6, 2.2, -5.5], [3.5, 0.9, 0.2], 28, [11.5, 3.0, -7.0], [3.5, 0.8, -0.2])(s, u), 0.1, 0.06, 4) },
    { t: TB + 1.95, n: "18b ORANG truk miring, Pak Darmin panik melongok", w: "mendung", m: "tegang", subjek: () => darmin, lembek: 1, luncur: false,
      a(s, t) { const tr = poseAksi(t, false); kKabin(darmin, tr, t, seg(s, 0.0, 0.3), campur("kaget", "panik", s / 0.3), 1); }, c: (s, u) => goyang(s, cKabin(TR.darmin, 38, 0.5)(s, u), 0, 0.012, 3) },
    // 19 "Truk kedua, amblas. Ketiga, amblas. Keempat, kelima..."
    { t: T(19, 0), n: "19a ORANG truk kedua amblas, sopirnya melongok", w: "mendung", m: "tegang", subjek: () => fig, lembek: 1,
      a(s, t) { truk.amblas("darmin"); const tr = truk.amblas("t2", seg(s, 0, 1.0), (u) => { u.setJalan(s * 4); u.muncrat(s < 1.2 ? 0.8 : 0); }); kKabin(fig, tr, t, seg(s, 0.6, 1.1), campur("kalem", "kaget", (s - 0.5) / 0.4), 1); }, c: (s, u) => goyang(s, cKabin(TR.t2, 38)(s, u), 0.15, 0.015, 4) },
    { t: T(19, 3), n: "19b truk ketiga amblas", w: "mendung", m: "tegang", lebar: true, sisip: true, lembek: 1,
      a(s, t) { truk.amblas("darmin"); truk.amblas("t2"); truk.amblas("t3", seg(s, 0, 0.9), (u) => { u.setJalan(s * 4); u.muncrat(s < 1 ? 0.8 : 0); }); }, c: (s, u) => goyang(s, ct(TR.t3, [3.6, 1.4, -5.2], [0, 0.8, -1.0], 34)(s, u), 0.1, 0.03, 4) },
    { t: T(19, 5), n: "19c LEBAR high-angle: lima truk amblas berderet", w: "mendung", m: "tegang", lebar: true, sisip: true, lembek: 1,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); const s5 = t - AMB_T.t5 + 0.05; truk.amblas("t4", seg(s, 0, 0.6), (u) => { u.setJalan(s * 4); u.muncrat(s < 0.8 ? 0.8 : 0); }); truk.amblas("t5", seg(s5, 0, 0.6), (u) => { u.setJalan(Math.max(0, s5) * 4); u.muncrat(s5 > 0 && s5 < 0.8 ? 0.8 : 0); }); kKabin(fig, TR.t2, t, 1, "kaget"); },
      c: (s, u) => goyang(T(19, 5) + s, goyang(s, cs([3.5, 8.0, -13], [3.5, 0.4, 1.5], 26, [3.5, 7.6, -12])(s, u), 0.1, 0.03, 4), AMB_T.t5, 0.03, 4) },
    // 20 "Lalu truk ban kempes itu lewat. Pelan. Mulus."
    { t: T(20, 0), n: "20a LEBAR truk ban kempes turun tanjakan", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { kKabin(darmin, truk.amblas("darmin"), t, 0.2, "cemas"); truk.amblasLain(); { const trD = diJalur(TR.dia, J_DIA, lerp(0, 8.5, s / 1.6), (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: cs([6.1, 0.8, -3.2], [5.2, 2.2, 8.5], 28, [6.0, 0.85, -3.0], [5.2, 1.6, 5.0]) },
    { t: T(20, 6), n: "20b BARANG roda kempes menapak lebar di lumpur", w: "pagi", m: "cerah", sisip: true, lembek: 1, tanpaZoom: true, riak: true,
      a(s, t) { kKabin(darmin, truk.amblas("darmin"), t, 0.2, "cemas"); truk.amblasLain(); { const trD = diJalur(TR.dia, J_DIA, 14.5 + s * 0.9, (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: ct(TR.dia, [-2.1, 0.45, 3.6], [-1.0, 0.3, 2.3], 40) },
    { t: T(20, 7), n: "20c LEBAR melintas di antara truk yang terjebak", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { kKabin(darmin, truk.amblas("darmin"), t, 0.2, "cemas"); truk.amblasLain(); { const trD = diJalur(TR.dia, J_DIA, 16.0 + s * 1.4, (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: cs([5.6, 5.6, 11.0], [5.5, 0.6, -2.0], 30, [5.6, 5.4, 10.4], [5.0, 0.6, -3.5]) },
    // 21 "Berhenti di depan truk Pak Darmin. Turun. Ambil tali tambang."
    { t: T(21, 0), n: "21a LEBAR berhenti di depan truk Pak Darmin", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { kKabin(darmin, truk.amblas("darmin"), t, 0.2, "cemas"); truk.amblasLain(); { const trD = diJalur(TR.dia, J_DIA, lerp(J_DIA.panjang - 4.5, J_DIA.panjang, ss(s / 1.6)), (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: cs([11.0, 2.2, -7.0], [3.5, 1.0, -4.5], 28) },
    { t: T(21, 6), n: "21b ORANG dia turun dari kabin", w: "pagi", m: "cerah", lembek: 1, subjek: () => dia,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); kTurun(dia, truk.stop(), t, Math.min(3.6, 0.9 + s * 1.6)); }, c: ct(TR.dia, [-5.2, 1.6, 3.6], [-1.3, 1.15, 1.7], 36) },
    { t: T(21, 7), n: "21c ORANG dia ambil gulungan tali dari bak", w: "pagi", m: "cerah", lembek: 1, subjek: () => dia,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); kTali(dia, truk.stop(), t, 1.0 + s * 1.5); }, c: (s, u) => { const g = TR.dia.userData.titik.gantungTali.z; return ct(TR.dia, [-3.6, 1.5, g - 2.6], [-1.58, 1.1, g], 36)(s, u); } },
    // 22 "Dua puluh tahun nggak pernah ditarik. Pagi itu, yang pertama."
    { t: T(22, 0), n: "22a ORANG Pak Darmin di kabin, kecut (high-angle)", w: "pagi", m: "redup", subjek: () => darmin, lembek: 1, dorong: true,
      a(s, t) { const tr = truk.amblas("darmin"); truk.amblasLain(); truk.stop(); kKabin(darmin, tr, t, 0.35, "cemas"); darmin.lihat(TL(tr, -0.6, 1.2, 5)); }, c: cKabin(TR.darmin, 38) },
    { t: T(22, 6), n: "22b Pak Darmin berdiri di samping truknya, dia membawa tali (high-angle)", w: "pagi", m: "redup", luncur: false, subjek: () => darmin, lembek: 1,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); truk.stop(); kAturan(dia, TR.darmin, t, 0.4, { diam: true, ke: kpl(darmin), e: "kalem" }); diam(darmin, t, DARMIN_LUAR[0], DARMIN_LUAR[1], DARMIN_LUAR[2]); darmin.lihat(TL(TR.darmin, 0, 0.6, 2)); ekspresi(darmin, "kecut"); darmin.J.kepala.rotation.x += 0.15; },
      c: potret(darmin, "penuh", { sudut: -0.55, naik: 0.35, mm: 40 }) },
    // 23 PAK DARMIN "Berapa, Bang?"
    { t: T(23, 0), n: "23a ORANG Pak Darmin garuk kepala: Berapa, Bang? (bicara)", w: "pagi", m: "redup", bicara: () => darmin, lembek: 1,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); truk.stop(); kAturan(dia, TR.darmin, t, 0.4, { diam: true, ke: kpl(darmin), e: "kalem" }); kGaruk(darmin, t, 0.2 + s * 1.4, DARMIN_LUAR[0], DARMIN_LUAR[1], DARMIN_LUAR[2], kpl(dia)); },
      c: potret(darmin, "sedang", { sudut: -0.5, naik: 0.12, mm: 40 }) },
    // 24 DIA "Sesuai aturan, Pak."
    { t: T(24, 0), n: "24a ORANG dia memeluk tali: Sesuai aturan, Pak. (bicara)", w: "pagi", m: "cerah", bicara: () => dia, lembek: 1, teks: [[0.35, 1.6, "Rp200.000"]],
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); truk.stop(); kAturan(dia, TR.darmin, t, 0.3 + s * 1.2, { ke: kpl(darmin) }); kGaruk(darmin, t, 3.0, DARMIN_LUAR[0], DARMIN_LUAR[1], DARMIN_LUAR[2], kpl(dia)); },
      c: potret(dia, "sedang", { sudut: -0.25 }) },
    { t: TA(24) - 0.05, n: "24b ORANG dia jongkok mengaitkan tali", w: "pagi", m: "cerah", subjek: () => dia, lembek: 1,
      a(s, t) { truk.amblas("darmin"); truk.amblasLain(); truk.stop(); kAturan(dia, TR.darmin, t, 1.9 + s * 1.8); }, c: (s, u) => { const kt = kaitD(TR.darmin); return { p: kt.clone().add(v3(2.4, 0.55, -0.9)), l: kt.clone().add(v3(0.4, -0.1, -0.7)), mm: 36, gg: 0.06 }; } },
    { t: TA(24) + 0.85, n: "24c LEBAR truk Pak Darmin ditarik keluar", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { tarik(s, 0); truk.amblasLain(); }, c: (s, u) => goyang(s, cs([12.5, 3.0, -3.5], [3.5, 0.8, -4.0], 28, [12.2, 2.9, -4.2])(s, u), 0.45, 0.03, 4) },
    // 25 "Ternyata, ban yang kempes tapaknya melebar."
    { t: T(25, 1), n: "25a DIAGRAM ban keras vs ban kempes (depan, rendah)", w: "pagi", m: "cerah", sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { diagram(); }, c: cs([-9.0, 0.42, -0.9], [-9.0, 0.32, -3.7], 35, [-9.0, 0.4, -1.3]) },
    // 26 "Berat truknya kebagi ke tanah yang lebih luas. Jadi nggak amblas."
    { t: T(26, 0), n: "26a DIAGRAM tapak: beban numpuk vs kebagi", w: "pagi", m: "cerah", sisip: true, lembek: 1,
      a(s, t) { diagram(true); }, c: cs([-9.0, 1.7, -1.4], [-9.0, 0.1, -3.7], 35, [-9.0, 1.55, -1.7]) },
    { t: T(26, 8), n: "26b LEBAR ban kempes melintas mulus + catatan keamanan", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, diag: [3, 0.1], tanpaZoom: true,
      a(s, t) { truk.amblasLain("t2"); { const trD = diJalur(TR.dia, J_DIA, 15.0 + s * 1.2, (u) => u.setKempes(0.9)); kKabin(dia, trD, t, 0, "kalem"); }; }, c: cs([9.8, 1.2, -1.0], [5.4, 0.7, -2.0], 30, [9.6, 1.2, -1.6], [5.0, 0.7, -3.2]) },
    // 27 "Pagi itu, lima truk amblas. Dua ratus ribu, sekali tarik. Sejuta, sehari."
    { t: T(27, 0), n: "27a LEBAR satu per satu ditarik", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, teks: [[0.1, 1.5, "5 TRUK"]], tanpaZoom: true,
      a(s, t) { tarik(1.2 + s * 0.6, 1); }, c: cs([3.5, 7.0, -14], [4.0, 0.5, -1.5], 28, [3.5, 6.8, -13.2]) },
    { t: T(27, 5), n: "27b tarikan berikutnya: Rp200.000", w: "pagi", m: "cerah", lebar: true, sisip: true, lembek: 1, teks: [[0.1, 1.6, "Rp200.000<br><span style=\"font-size:.5em\">SEKALI TARIK</span>"]], tanpaZoom: true,
      a(s, t) { tarik(0.4 + s * 0.9, 2); }, c: cs([9.0, 2.6, -9.5], [3.0, 0.8, -3.5], 30) },
    { t: T(27, 10), n: "27c ORANG dia memeluk tali, senyum: Rp1.000.000", w: "pagi", m: "cerah", subjek: () => dia, lembek: 1, dorong: true, uang: true, teks: [[0.05, 2.0, "Rp1.000.000", "judul kecil"]],
      a(s, t) { truk.stop(); taruh(TR.darmin, 3.6, -1.2, P); kPeluk(dia, t, 6.3, -6.6, 1.25, "senyum"); }, c: potret(dia, "sedang", { sudut: 0.1, skala: 1.3 }) },
    // 28 "Modalnya, angin."
    { t: T(28, 0), n: "28a BARANG pentil, psss pelan", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(0, (u) => u.setPompa(true)); kJongkok(dia, A, t, 2.0, 2, { jempol: false, psss: 0.35 }); }, c: cBan(TR.dia, 0.95, 0.8, { pentil: true, maju: -0.45, naik: 0.18, mm: 50 }) },
    // PETUNJUK DITANAM (dibayar di 30a "Oh iya, pompa baru…"): saat "angin", sekilas bak berisi pompa merah berlabel harga — tanpa dibahas
    { t: T(28, 1), n: "28b PETUNJUK sekilas: pompa baru di bak (belum dibahas)", w: "pagi", m: "cerah", lt: 3, sisip: true, luncur: false,
      a(s, t) { const A = truk.diaParkir(0, (u) => u.setPompa(true)); kJongkok(dia, A, t, 2.0, 2, { jempol: false, psss: 0.3 }); }, c: (s, u) => { const tr = TR.dia; tr.updateMatrixWorld(true); const pm = tr.userData.pompa.getWorldPosition(v3()), pusat = TL(tr, 0, 0, 0), n = pm.clone().sub(pusat).setY(0).normalize(), f = arahT(tr, 0, 1); return { p: pm.clone().addScaledVector(n, 1.0 - 0.1 * ss(u)).addScaledVector(f, -0.9).add(v3(0, 1.75, 0)), l: pm.clone().add(v3(0, 0.1, 0)), mm: 45, gg: 0.05 }; } },
    // 29 "Yang dia kempesin, bannya. Yang dia isi, dompetnya."
    { t: T(29, 0), n: "29a ORANG dia menepuk ban kempes", w: "pagi", m: "cerah", lt: 3, subjek: () => dia,
      a(s, t) { kTepuk(dia, truk.diaParkir(null, (u) => u.setPompa(true)), t, 0.4 + s * 1.0); }, c: potret(dia, "sedang", { sudut: -0.1 }) },
    { t: T(29, 4), n: "29b ORANG senyum hangat ke kamera", w: "pagi", m: "hangat", lt: 3, subjek: () => dia, dorong: true,
      a(s, t) { kTepuk(dia, truk.diaParkir(null, (u) => u.setPompa(true)), t, 2.4 + s * 0.6); if (s > 0.6) ekspresi(dia, "bahagia"); }, c: potret(dia, "sedang", { sudut: -0.05, skala: 1.05 }) },
    // 30 "Oh iya, pompa baru di baknya sore itu? Belinya dari tarikan pertama. [jeda] Truk Pak Darmin."
    { t: T(30, 0), n: "30a SORE high-angle bak: pompa baru berlabel harga", w: "senja", m: "hangat", lt: 3, sisip: true, dorong: true,
      a(s, t) { truk.diaParkir(0, (u) => u.setPompa(true)); truk.darminParkir(); }, c: ct(TR.dia, [1.5, 3.4, -0.2], [0.4, 1.2, 1.1], 34, [1.2, 3.0, 0.1]) },
    { t: T(30, 8), n: "30b KILAS tarikan pertama: truk Pak Darmin", w: "pagi", m: "kilas", lebar: true, sisip: true, lembek: 1, tanpaZoom: true,
      a(s, t) { tarik(0.3 + s * 0.8, 0); truk.amblasLain(); }, c: cs([9.5, 1.6, -6.2], [3.5, 0.9, -3.0], 32) },
    { t: T(30, 12), n: "30c PUNCHLINE Pak Darmin kecut melirik pompa", w: "senja", m: "hangat", lt: 3, subjek: () => darmin, dorong: true,
      a(s, t) { truk.diaParkir(0, (u) => u.setPompa(true)); truk.darminParkir(); kPinggang(darmin, t, 0.9, ...DARMIN_DEPAN, { lihat: TL(TR.dia, 0.4, 1.4, 1.1), e0: "pusing", e1: "pusing" }); }, c: potret(darmin, "sedang", { sudut: -0.25 }) },
    { t: TA(30) + 0.35, n: "30d LOOP ke hook: ban baru", w: "pagi", m: "cerah", lt: 3, sisip: true, tanpaZoom: true,
      a(s, t) { const A = truk.diaParkir(0); kJongkok(dia, A, t, 0.9, 0, { kemp: [0, 0, 0, 0, 0, 0], psss: 0 }); }, c: cBan(TR.dia, 1.9, 1.8, { naik: 0.15, maju: -0.6 }) }
  ];
  const DUR = TA(30) + 0.95;

  // tarikan: dia menarik truk n keluar dari lumpur (s = detik tarikan). n: 0 darmin, 1 t2, 2 t3
  function tarik(s, n) {
    TARIK_DT[n] = s - [0.45, 1.3, 0.55][n];                                  // semburan lumpur saat truk lepas dari hisapan lumpur
    const nm = ["darmin", "t2", "t3"][n], [x, z, y, am, rl] = AMB[nm], w = seg(s, 0.2, 1.8), d = 2.6 * w;
    if (n > 0) taruh(TR.darmin, 3.6, -3.4, P);
    const sudah = ["t2", "t3"].slice(0, Math.max(0, n - 1)); ["t2", "t3", "t4", "t5"].forEach((m) => { if (m !== nm && sudah.indexOf(m) < 0) truk.amblas(m); });   // yang belum ditarik tetap amblas
    const korban = taruh(TR[nm], x + Math.sin(y) * d * 0.9, z + Math.cos(y) * d * 0.9, y, (u) => { u.setAmblas(am * (1 - w), rl); u.setJalan(d); u.muncrat(w > 0.05 && w < 0.9 ? 0.5 : 0); u.setJendela(true); });
    const kd = kaitD(korban), ar = v3(Math.sin(y), 0, Math.cos(y)), pd = kd.clone().addScaledVector(ar, 2.2 + 3.25), A = taruh(TR.dia, pd.x, pd.z, y, (u) => { u.setKempes(0.9); u.setJalan(d); });
    A.updateMatrixWorld(true); tali.visible = true; tali.userData.set(DUNIA.worldToLocal(kaitB(A)), DUNIA.worldToLocal(kaitD(korban)), 0.04);
  }
  // tarikan umum (baris 04, aturan galian): truk kuning t4 (ban keras) menarik t3 keluar dari lumpur
  function tarikLain(s) {
    const [x, z, y, am, rl] = AMB.t3, w = seg(s, 0.1, 1.4), d = 2.2 * w;
    const korban = taruh(TR.t3, x + Math.sin(y) * d * 0.9, z + Math.cos(y) * d * 0.9, y, (u) => { u.setAmblas(am * (1 - w), rl); u.setJalan(d); u.muncrat(w > 0.05 && w < 0.9 ? 0.5 : 0); u.setJendela(true); });
    const kd = kaitD(korban), ar = v3(Math.sin(y), 0, Math.cos(y)), pd = kd.clone().addScaledVector(ar, 2.2 + 3.25), A = taruh(TR.t4, pd.x, pd.z, y, (u) => { u.setJalan(d); });
    A.updateMatrixWorld(true); tali2.visible = true; tali2.userData.set(DUNIA.worldToLocal(kaitB(A)), DUNIA.worldToLocal(kaitD(korban)), 0.04);
  }
  // diagram: dua truk berhadapan kamera; keras ambles 0,12 m, kempes menapak lebar
  function diagram(tanda) {
    const Kr = taruh(TR.darmin, -10.3, -6.0, 0), Kp = taruh(TR.dia, -7.7, -6.0, 0, (u) => u.setKempes(0.9)); Kr.position.y -= 0.12; Kr.updateMatrixWorld(true);
    if (!tanda) return; const wK = Kr.userData.titik.roda(0), wP = Kp.userData.titik.roda(1);
    tapakK.visible = tapakL.visible = true; tapakK.position.set(wK.x, 0.012, wK.z); tapakK.scale.set(0.2, 0.75, 1); tapakL.position.set(wP.x, 0.012, wP.z); tapakL.scale.set(0.42, 0.75, 1);
    [tapakK, tapakL].forEach((m) => { m.position.y = 0.012; DUNIA.worldToLocal(m.position); });
  }

  // ---------------- lapis bersama: lip-sync dari kata (penutur dialog) + gerak kamera pelan ----------------
  const BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_BAN }), PENUTUR = [[darmin, "Pak Darmin"], [tambal, "Tukang Tambal"], [dia, "Dia"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    if (sh.dorong) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.08 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };
    else sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });

  // ---------------- ikon komik kecil ala @jadi_gini_ya (? ! HEHE keringat), menempel di kepala ----------------
  const kp = (k) => () => (k.root.visible ? [{ p: kepala(k), r: k.U.kepalaR * (k.D.skala || 1) }] : []);
  const EFEK = [
    { t: T(11, 0) + 0.3, d: 1.5, jenis: "ikon", teks: "?", di: kp(darmin) },
    { t: T(11, 9), d: 0.9, jenis: "ikon", teks: "!", di: kp(darmin), sisi: -1 },
    { t: T(11, 9), d: 0.5, jenis: "garis", warna: "#ffffff" },
    { t: T(12, 4), d: 1.5, jenis: "ikon", teks: "HEHE", di: kp(tambal) },
    { t: T(18, 0), d: TB - T(18, 0), jenis: "garis", warna: "#ffffff" },
    { t: TB + 0.12, d: 1.3, jenis: "ledak", teks: "BLOP!", di: () => D(PUSAT.x, PUSAT.y + 1.6, PUSAT.z), geser: [0.14, -0.3], besar: 0.24 },
    { t: TB + 2.0, d: 0.7, jenis: "ikon", teks: "!", di: kp(darmin) },
    { t: T(19, 0) + 0.8, d: 0.9, jenis: "ikon", teks: "!", di: kp(fig) },
    { t: T(22, 0) + 0.3, d: 1.8, jenis: "ikon", teks: "keringat", di: kp(darmin) },
    { t: T(23, 0), d: 1.0, jenis: "ikon", teks: "keringat", di: kp(darmin) },
    { t: T(30, 12) + 0.15, d: 1.2, jenis: "ikon", teks: "keringat", di: kp(darmin) }
  ];

  // ---------------- keadaan dunia per shot ----------------
  K.mulai({
    nama: "BanKempes", DUR, SHOT, BENDA: [...BENDA, ...LMP_SEMUA()], flash: [[TB + 0.1, 0.3]],
    GRADE: { cerah: { sat: 0.94, kon: 1.0, suhu: 0.03, exp: 1.02, vig: 0.14 }, hangat: { sat: 0.95, kon: 1.03, suhu: 0.1, exp: 1.02, vig: 0.24 }, mendung: { sat: 0.8, kon: 1.03, suhu: -0.04, exp: 0.95, vig: 0.32 },
      malam: { sat: 0.9, kon: 1.08, suhu: -0.05, exp: 1.0, vig: 0.36 }, redup: { sat: 0.86, kon: 1.05, suhu: -0.02, exp: 0.96, vig: 0.32 }, tegang: { sat: 0.82, kon: 1.12, suhu: -0.04, exp: 0.95, vig: 0.38 } },
    env: ["pagi", "senja", "malam", "mendung", "subuh"], KATA,
    LUNCUR: 0.55, SUB: { kata: 2, kapital: false }, geserLuncur: (pv, sh) => v3(0, (pv.lt || 0) - (sh.lt || 0), 0), EFEK,
    KUNING: new Set(["KALI", "NGEMPESIN", "ENAM-ENAMNYA", "ATURAN", "AMBLAS", "DITARIK", "RATUS", "RIBU", "DARMIN", "BANGGA", "PAGI", "SORE", "DIPOMPA", "TAMBAL", "TALI", "TAMBANG", "DIPAKE", "PSSS", "NAHAN", "KETAWA", "GERAH", "PELAN-PELAN", "HUJAN", "LEMBEK", "METER", "PELAN", "MULUS", "PERTAMA", "MELEBAR", "LUAS", "SEJUTA", "ANGIN", "DOMPETNYA", "POMPA"]),
    reset(t, sh) {
      LANTAI = sh.lt || 0; DUNIA.position.y = -LANTAI; DUNIA.updateMatrixWorld(true);
      const s = t - (sh.t0 || 0); GL.setLembek(typeof sh.lembek === "function" ? sh.lembek(s) : (sh.lembek || 0)); GL.setHujan(sh.hujan || 0);
      GL.kompresor.visible = true; debuD.userData.set(t, 0); debuA.userData.set(t, 0);
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) {
      Object.values(TR).forEach((tr) => tr.visible && tr.userData.update(t)); GL.update(t, K.camera);
      { const dt = TAU(t) - TI; LMP.grup.visible = true; LMP.update(dt); GEL.update(dt, PUSAT); const sS = t - sh.t0; LAYAR.impak(sh.impak || (sh.impakT && sS >= sh.impakT[0] && sS < sh.impakT[1]) ? 1 : 0, Math.floor(t * 30));
        if (PS.a > 0.02 && PS.tr) { const tr = PS.tr, rdW = tr.userData.titik.roda(PS.i), ax = arahT(tr, 1, 0), sg = Math.sign(ax.dot(rdW.clone().sub(TL(tr, 0, 0, 0)))) || 1, pt = DUNIA.worldToLocal(tr.userData.titik.pentil(PS.i)), rd = DUNIA.worldToLocal(rdW.clone());   // semburan ke LUAR sumbu roda (bukan masuk karet), sedikit radial & naik
          ANGIN.update(t, pt.clone().addScaledVector(ax, sg * 0.03), ax.clone().multiplyScalar(sg * 0.22).add(pt.clone().sub(rd).normalize().multiplyScalar(0.6)).add(v3(0, 0.55, 0)), Math.min(1, PS.a * 1.15), rd.y - 0.46); } else ANGIN.update(t, null, null, 0);
        if (sh.riak) { const rd = DUNIA.worldToLocal(TR.dia.userData.titik.roda(1)); RIAK.update(sS % 0.75, rd.setY(rd.y - 0.38)); } else RIAK.update(-1, v3(0, 0, 0));
        UANG.update(sh.uang ? sS - 0.1 : -1, DUNIA.worldToLocal(kepala(dia)).add(v3(0, 0.1, 0))); PS.a = 0;
        Object.keys(LA).forEach((n) => LA[n].update(t - AMB_T[n])); LT.forEach((L, i) => L.update(TARIK_DT[i] >= 0 ? TARIK_DT[i] : (t > TARIK_SELESAI[i] ? 99 : -1))); TARIK_DT.fill(-1); }
      if (scene.fog) { scene.fog.near = 26; scene.fog.far = sh.w === "malam" ? 120 : 170; }   // kabut tipis di kejauhan ala referensi
      const dg = sh.diag; if (dg) { if (DG.dataset.k !== String(dg[0])) { DG.dataset.k = dg[0]; DG.innerHTML = DIAG[dg[0]]; DG.className = "diag" + (dg[0] === 3 ? " catat" : ""); } const s = t - sh.t0; DG.style.opacity = seg(s, dg[1], dg[1] + 0.2) * (1 - seg(s, sh.d - 0.15, sh.d)); } else DG.style.opacity = 0;
    },
    awal: 0.4
  });
})();
