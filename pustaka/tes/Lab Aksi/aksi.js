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
  const dudukKabin = (k, tr, u, o) => { o = o || {}; Gerak.duduk(k, u, Object.assign({ kursi: [0, 0], arah: 0, dudukY: tr.userData.titik.dudukY, tDuduk: -5 }, o)); const ks = tr.userData.titik.kursiSopir; tempel(k, tr, v3(ks.x, ks.y, ks.z)); };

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
    tr.userData.psss(1, o.psss != null ? o.psss : ps);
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
    if (u < 1.6) { dudukKabin(k, tr, u, { tBerdiri: 1.1 }); k.lihat(u < 0.6 ? TL(tr, -0.45, 1.8, 4) : TL(tr, -2, 1.3, 1.9)); k.J.dada.rotation.y -= 0.4 * seg(u, 0.4, 1.0); }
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
    tr.userData.setJendela(true); k.root.visible = true; dudukKabin(k, tr, t);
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


  // =====================================================================
  // LAB AKSI — truk Pak Darmin ngebut -> speed ramp -> IMPACT FRAME -> slow-mo lumpur meledak (kamera mengorbit) -> kembali normal -> amblas
  // Pola acuan: Zack D. Films (cahaya dramatis, slow-mo di benturan). Waktu cerita tau(t) dari EfekAksi.waktu.
  // =====================================================================
  const EA = EfekAksi, TBEN = 2.4;                                         // detik nyata benturan
  const WK = EA.waktu([[0, 1], [2.05, 1], [2.4, 0.6], [2.95, 0.1], [5.5, 0.1], [6.0, 1]]), TAU = WK.tau, TI = TAU(TBEN);
  const V0 = 6.5, DI = 13.0;                                               // laju truk (m/dtk cerita), jarak di jalur saat benturan
  function poseTruk(tau, duduk) {
    const x = tau - TI, d = x < 0 ? DI + V0 * x : DI + 1.1 * (1 - (1 - Math.min(x / 0.35, 1)) ** 2), a = x < 0 ? 0 : 0.9 * ss(x / 1.1);
    const tr = diJalur(TR.darmin, J_TURUN, Math.max(0, d), (u) => { u.setAmblas(a, 0.7); u.muncrat(x > 0 && x < 2.6 ? 1 : 0); u.setJendela(true); });
    tr.userData.setJalan(Math.max(0, d) + Math.max(0, x) * 6); if (duduk !== false) kKabin(darmin, tr, tauKe(tau), 0, x < 0 ? "yakin" : "kaget"); debuD.userData.set(tau, x < 0 ? 1 : Math.max(0, 1 - x * 2), 1.3); return tr;
  }
  // titik benturan (dihitung sekali, koordinat DUNIA)
  const LMP = EA.lumpur(DUNIA, { n: 170, tetes: 160, warna: 0x4a2c16, warnaTetes: 0x5c3a1e }), GEL = EA.gelombang(DUNIA), LAYAR = EA.layar();
  let PUSAT; { DUNIA.position.y = 0; DUNIA.updateMatrixWorld(true); const tr = poseTruk(TI + 0.35, false), ti = tr.userData.titik, r0 = DUNIA.worldToLocal(ti.roda(0)), r1 = DUNIA.worldToLocal(ti.roda(1)), r2 = DUNIA.worldToLocal(ti.roda(3)), r3 = DUNIA.worldToLocal(ti.roda(5));
    const lantai = Math.min(r0.y, r1.y) - 0.46; PUSAT = r0.clone().lerp(r1, 0.5).setY(lantai);
    [r0, r1, r2, r3].forEach((p) => (p.y = lantai + 0.1)); LMP.ledak([r0, r1, r0, r1, r0, r1, r2, r3], arahT(tr, 0, 1), { lantai, kuat: 1.3, besar: 1.45 }); }
  const tauKe = (tau) => tau;   // napas tokoh cukup ikut waktu cerita
  const pusatD = () => D(PUSAT.x, PUSAT.y, PUSAT.z);
  const goyang = (t, c, t0, kuat, redam) => { const g = EA.guncang(t, t0, kuat, redam); c.p.add(g); c.l.add(g.multiplyScalar(0.4)); return c; };

  const SHOT = [
    // HOOK: kamera rendah di dasar kali, truk menerjang ke arah kamera, getar makin kuat
    { t: 0.0, n: "A HOOK low-angle truk menerjang turun", w: "senja", m: "aksi", lebar: true, sisip: true, tanpaZoom: true, lembek: 1,
      a(s, t) { poseTruk(TAU(t)); },
      c: (s, u) => { const q = TR.darmin.position.clone(); DUNIA.localToWorld(q); const c = { p: D(4.9, 0.3, -1.6), l: q.add(v3(0, 1.2, 0)), mm: lerp(70, 34, ss(u)), gg: 0.05 }; return goyang(s, c, 0, 0.025 * ss(u) + 0.004, 0.01); } },
    // ORANG: Pak Darmin di kabin, sok yakin
    { t: 1.25, n: "B ORANG Pak Darmin di kabin, yakin", w: "senja", m: "aksi", subjek: () => darmin, tanpaZoom: true, lembek: 1,
      a(s, t) { const tr = poseTruk(TAU(t)); kKabin(darmin, tr, t, 0.1, "yakin", 0.6); darmin.lihat(CAM()); },
      c: (s, u) => ({ p: BL(TR.darmin, lerp(-0.1, -0.25, u), 2.15, lerp(4.9, 4.5, ss(u))), l: kepala(darmin).add(v3(0, -0.12, 0)), mm: 45, gg: 0.1 }) },
    // TRACKING rendah sejajar roda depan, garis kecepatan + motion blur ringan, laju mulai melambat (speed ramp)
    { t: 1.75, n: "C tracking roda depan, speed ramp", w: "senja", m: "aksi", sisip: true, tanpaZoom: true, lembek: 1, blur: () => ({ mblur: 0.6 }),
      a(s, t) { poseTruk(TAU(t)); },
      c: (s, u) => { const tr = TR.darmin, w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), F = arahT(tr, 0, 1); return goyang(s, { p: w.clone().addScaledVector(O, 2.3).addScaledVector(F, lerp(1.6, 0.6, u)).add(v3(0, 0.05, 0)), l: w.clone().addScaledVector(F, 0.3).add(v3(0, 0.15, 0)), mm: 30, gg: 0.04 }, 0, 0.012, 0.01); } },
    // IMPACT FRAME (3 frame)
    { t: TBEN, n: "D IMPACT FRAME", w: "senja", m: "aksi", sisip: true, tanpaZoom: true, lembek: 1, impak: true,
      a(s, t) { poseTruk(TAU(t)); }, c: (s, u) => kamOrbit(0) },
    // SLOW-MO: lumpur meledak, kamera mengorbit roda depan
    { t: TBEN + 0.1, n: "E SLOW-MO orbit lumpur meledak", w: "senja", m: "aksi", sisip: true, tanpaZoom: true, lembek: 1,
      a(s, t) { poseTruk(TAU(t)); }, c: (s, u) => goyang(t0E + s, kamOrbit(u), t0E, 0.03, 2.5) },
    // KEMBALI NORMAL: kamera ditarik mundur cepat, bongkah lumpur berjatuhan, guncang
    { t: 5.5, n: "F kembali normal, tarik mundur, lumpur jatuh", w: "senja", m: "aksi", lebar: true, sisip: true, tanpaZoom: true, lembek: 1, luncur: false,
      a(s, t) { poseTruk(TAU(t)); }, c: (s, u) => goyang(s, cs([9.6, 2.2, -5.5], [3.5, 0.9, 1.2], 28, [11.5, 3.0, -7.0], [3.5, 0.8, 0.8])(s, u), 0.3, 0.06, 4) },
    // ORANG: Pak Darmin panik melongok dari jendela
    { t: 6.5, n: "G ORANG Pak Darmin panik melongok", w: "senja", m: "aksi", subjek: () => darmin, lembek: 1, tanpaZoom: true,
      a(s, t) { const tr = poseTruk(TAU(t)); kKabin(darmin, tr, t, ss(s / 0.35), campur("kaget", "panik", s / 0.5), 1); }, c: (s, u) => goyang(s, cKabin(TR.darmin, 36, 0.4)(s, u), 0, 0.012, 3) },
    // LEBAR high-angle: truk amblas, lumpur menempel di tanah
    { t: 8.0, n: "H LEBAR high-angle truk amblas", w: "senja", m: "aksi", lebar: true, sisip: true, tanpaZoom: true, lembek: 1, teks: [[0.25, 1.75, "AMBLAS!"]],
      a(s, t) { poseTruk(TAU(t)); }, c: cs([8.5, 6.8, -8.5], [3.5, 0.4, 1.0], 28, [7.6, 6.0, -7.4], [3.5, 0.4, 1.0]) }
  ];
  const t0E = TBEN + 0.1;
  function kamOrbit(u) {
    const tr = TR.darmin, w = tr.userData.titik.roda(1), O = arahT(tr, -1, 0), F = arahT(tr, 0, 1), th = lerp(0.95, -0.35, ss(u)), r = lerp(6.6, 5.8, u);
    const dir = O.clone().multiplyScalar(Math.cos(th)).addScaledVector(F, Math.sin(th));
    return { p: w.clone().addScaledVector(dir, r).add(v3(0, lerp(0.6, 1.9, ss(u)), 0)), l: w.clone().addScaledVector(O, 1.2).add(v3(0, lerp(1.0, 1.3, u), 0)), mm: 30, gg: 0.03 };
  }
  const DUR = 9.8;
  const EFEK = [
    { t: 1.75, d: 0.65, jenis: "garis", warna: "#ffffff" },
    { t: TBEN + 0.12, d: 1.4, jenis: "ledak", teks: "BLOP!", di: () => pusatD().add(v3(0, 1.6, 0)), geser: [0.14, -0.3], besar: 0.24 }
  ];

  K.mulai({
    nama: "LabAksi", DUR, SHOT, BENDA: [...BENDA, LMP.grup],
    GRADE: { aksi: { sat: 1.06, kon: 1.16, suhu: 0.09, exp: 1.0, vig: 0.42 } },
    env: ["senja"], KATA: [], EFEK, LUNCUR: 0, flash: [[TBEN + 0.1, 0.3]],
    reset(t, sh) {
      LANTAI = sh.lt || 0; DUNIA.position.y = -LANTAI; DUNIA.updateMatrixWorld(true);
      GL.setLembek(sh.lembek || 0); GL.setHujan(0); GL.kompresor.visible = false; debuD.userData.set(t, 0); debuA.userData.set(t, 0);
      for (const k of K.TOKOH) { k.st.bicara = 0; k.st.tembus = false; }
    },
    setelahAksi(t, sh) {
      Object.values(TR).forEach((tr) => tr.visible && tr.userData.update(t)); GL.update(t, K.camera);
      if (scene.fog) { scene.fog.near = 26; scene.fog.far = 170; }
      const dt = TAU(t) - TI; LMP.grup.visible = true; LMP.update(dt); GEL.update(dt, PUSAT); LAYAR.impak(sh.impak ? 1 : 0, Math.floor(t * 30));
    },
    awal: 0.4
  });
})();
