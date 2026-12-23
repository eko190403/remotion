/* LAMPU BUAH NAGA — gaya @jadi_gini_ya (narator dominan, Pola A). 9:16, 112,2 dtk. Waktu shot dikunci ke kata VO (kata-naga.js).
   Set = SetKampung.kebunNaga: tiang (k·1,6 ; −0,8−b·1,8), lampu di tengah bentang (z tiang −0,9), pagar z 0,7 (celah x 3,2), jalan z 2,4, lapak Bu Sanggul (−4,6 ; 4,9) menghadap jalan.
   Kartu gerak lab (gerak-naga.js) dipakai ulang lewat BINGKAI lokal: koordinat lab (tokoh di asal menghadap +Z, +x = kiri tokoh) -> dunia. */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.45, ambang: 1.25 } }), { T3, cl, ss, lerp, v3, scene, add, tk, kepala, CAM, RL, frontal, potret } = K;
  const P = Math.PI, GX = GerakX, PR = Properti, seg = (u, a, b) => ss((u - a) / (b - a));
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const bingkai = (ox, oz, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), d = (x, y, z) => v3(x * c + z * s, y, -x * s + z * c);
    return { yaw, d, p: (x, y, z) => d(x, y, z).add(v3(ox, 0, oz)), asal: (x, z) => { const q = d(x, 0, z); return [q.x + ox, q.z + oz]; } }; };

  // ---------------- SET ----------------
  const SK = SetKampung.kebunNaga(scene, v3(0, 0, 0));
  const LMP = (i) => SK.lampu[i].position, AYAM0 = SK.ayam.map((a) => a.root.position.clone());
  const sorot = new T3.PointLight(0xffc878, 0, 5, 2); scene.add(sorot);   // cahaya bantu wajah malam (seolah dari bohlam terdekat)

  // ---------------- PROPERTI ----------------
  const kayu = new T3.MeshStandardMaterial({ color: lin("#a8763e"), roughness: 0.75 });
  const tangga = add(new T3.Group(), "tangga"); { const bx = (w, h, d, x, y, z, rx) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), kayu); m.position.set(x, y, z); m.rotation.x = rx || 0; m.castShadow = m.receiveShadow = true; tangga.add(m); };
    bx(0.46, 0.04, 0.34, 0, 0.8, 0); for (const x of [-0.21, 0.21]) { bx(0.04, 0.86, 0.05, x, 0.4, 0.2, 0.22); bx(0.04, 0.86, 0.05, x, 0.4, -0.2, -0.22); } for (const y of [0.27, 0.54]) bx(0.42, 0.03, 0.12, 0, y, 0.2 + (0.4 - y) * 0.22 - 0.06); }
  const saklar = add(new T3.Group(), "saklar"); { const tS = new T3.Mesh(new T3.CylinderGeometry(0.035, 0.04, 1.5, 6), kayu); tS.position.y = 0.75; saklar.add(tS);
    const kotak = new T3.Mesh(new T3.BoxGeometry(0.18, 0.24, 0.08), new T3.MeshStandardMaterial({ color: 0xdad8d0, roughness: 0.5 })); kotak.position.set(0, 1.12, 0.06); saklar.add(kotak);
    const tombol = new T3.Mesh(new T3.BoxGeometry(0.035, 0.06, 0.03), new T3.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 })); tombol.position.set(0, 1.12, 0.11); saklar.add(tombol); saklar.userData.tombol = tombol; saklar.traverse((o) => o.isMesh && (o.castShadow = true)); }
  const kurB = add(PR.kurungan(), "kurungan bawa"), ayamB = [0, 1].map((i) => { const a = Hewan.ayam({ warna: i ? "#c8742a" : "#f6f2ea", fase: i * 0.6 }); a.root.scale.setScalar(0.9); add(a.root, "ayam bawa"); return a; });
  const bohlamT = add(PR.lampuBohlam({ kabel: 0.001 }), "bohlam tangan"), buahT = add(PR.buahNaga(), "buah tangan"), uang = add(PR.uang(), "uang");
  const meja = add(PR.meja({ lebar: 1.0, dalam: 0.5, tinggi: 0.72 }), "meja"), timb = add(PR.timbanganDuduk(), "timbangan"), keranjW = add(PR.keranjangBuah(9), "keranjang Pak Wiryo");
  const timbL = add(PR.timbanganDuduk(), "timbangan lapak"), keranjL = add(PR.keranjangBuah(4), "keranjang lapak");
  const BENDA = [tangga, saklar, kurB, ...ayamB.map((a) => a.root), bohlamT, buahT, uang, meja, timb, keranjW, timbL, keranjL];

  // ---------------- TOKOH ----------------
  const wiryo = tk("pak_wiryo"), sanggul = tk("warga_bu_sanggul"); wiryo.D.label = "Pak Wiryo"; sanggul.D.label = "Bu Sanggul";
  const warga = ["warga_ibu_biru", "warga_peci", "warga_kakek"].map((n) => { const k = tk(n); k.D.label = "warga"; return k; });
  const E = Rig3D.EKSPRESI, E0 = E.kalem, EX = {
    senyum: Object.assign({}, E0, { senyum: 0.45, kelopak: 0.3, alis: 0.0 }),
    hangat: Object.assign({}, E.senang, { senyum: 0.6, buka: 0.04, kelopak: 0.38 }),
    fokus: Object.assign({}, E0, { alis: 0.12, kelopak: 0.32, senyum: 0.1 }),
    silau: Object.assign({}, E.senang, { kelopak: 0.62, senyum: 0.5, buka: 0.05 }),
    nyinyir: Object.assign({}, E.licik, { senyum: 0.35, buka: 0.05, kelopak: 0.42, miring: 0.8 }),
    ketus: Object.assign({}, E.marah, { alis: 0.3, senyum: -0.2, kelopak: 0.35 }),
    curiga: Object.assign({}, E.curiga, {}),
    ngantuk: Object.assign({}, E0, { kelopak: 0.78, alis: -0.1, senyum: -0.05 }),
    tidur: Object.assign({}, E0, { kelopak: 1, alis: -0.05, senyum: 0.05, buka: 0.14, lebar: 0.3 }),
    menguap: Object.assign({}, E0, { kelopak: 0.85, alis: -0.15, buka: 0.75, lebar: 0.35, senyum: -0.1 }),
    kikuk: Object.assign({}, E.senang, { alis: -0.32, alisT: 0.008, kelopak: 0.4, senyum: 0.35, buka: 0.04 }),
    pasrah: Object.assign({}, E0, { alis: -0.25, kelopak: 0.45, senyum: 0.1 }),
    lesu: Object.assign({}, E.sedih, { kelopak: 0.5, senyum: -0.35 }),
    sok: Object.assign({}, E.licik, { senyum: 0.6, buka: 0.05, kelopak: 0.45 }),
    heran: Object.assign({}, E0, { alis: -0.22, alisT: 0.012, miring: 0.6, kelopak: 0.15, senyum: -0.1 })
  };
  const ek = (n) => (typeof n === "string" ? (EX[n] || E[n]) : n);
  const campur = (a, b, w) => { a = ek(a); b = ek(b); w = ss(w); const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * w)); return o; };
  const ekspresi = (k, a, b, w) => k.setEkspresiLangsung(b == null ? ek(a) : campur(a, b, w));

  // ---------------- PEMBANTU (sama dengan lab) ----------------
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05), kutubLuar = (k, s) => RL(k, s === "R" ? -0.9 : 0.9, 1.0, -0.3);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const diam = (k, t, asal, arah) => { k.root.visible = true; return Gerak.diam(k, t + asal[0] * 3, { asal, arah: arah || 0 }); };
  function bungkuk(k, t, o, w) {
    k.root.visible = true; Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.015 * Math.max(0, w);
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.05; St.kaki.R.x = -LD - 0.05; St.kaki.L.z = 0.08; St.kaki.R.z = -0.08;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  const posJalan = (k, dt, o) => { Gerak.jalan(k, dt, o); k.root.updateMatrixWorld(true); return [k.root.position.x, k.root.position.z]; };
  const angguk = (k, u, a, b, n) => { if (u > a && u < b) k.J.kepala.rotation.x += 0.12 * Math.max(0, Math.sin(((u - a) / (b - a)) * P * 2 * (n || 1))); };
  const kpl = (k) => kepala(k).add(v3(0, -0.12, 0));
  const tunjukKe = (k, s, ke, w) => { if (w <= 0.01) return; const bahu = k.posisi(s === "R" ? "lenganR" : "lenganL"), ar = ke.clone().sub(bahu).normalize(); k.ik(s === "R" ? "tanganR" : "tanganL", bahu.clone().addScaledVector(ar, 0.5).lerp(RL(k, s === "R" ? -0.2 : 0.2, 0.8, 0.1), 1 - w), kutubLuar(k, s)); k.tangan(s, "santai", "tunjuk", w); };

  // ---------------- BINGKAI KARTU ----------------
  const jarak = (k, dt, arah) => { const a = posJalan(k, dt, { asal: [0, 0], arah, gaya: "santai" }); return Math.hypot(a[0], a[1]); };
  const FS = bingkai(0.8, -0.1, 0.35);                     // kartu 1: saklar di depan kebun (lampu di belakang-atas)
  const L1 = LMP(1), FTyaw = 0.9, FT = (() => { const c = Math.cos(FTyaw), s = Math.sin(FTyaw), dx = -0.14 * c + 0.34 * s, dz = 0.14 * s + 0.34 * c; return bingkai(L1.x - dx, L1.z - dz, FTyaw); })();   // kartu 2: tangga di bawah lampu 1
  const LK = jarak(wiryo, 1.6, 0), FK = bingkai(0.3 + (-0.1 + LK), -1.55, -P / 2);   // kartu 3: kurungan berakhir di posisi kurungan[0]
  const F4 = bingkai(1.0, -0.35, 0.3);                    // kartu 4: diejek, senyum (memegang bohlam baru)
  const F5 = bingkai(1.0, 2.3, P);                        // kartu 5: Bu Sanggul lewat di jalan (berjalan ke −X), berbalik ke kebun
  const F6 = bingkai(-4.85, 3.95, P);                     // kartu 6: di depan lapak, menghadap jalan
  const F7 = bingkai(1.4, 1.12, P);                       // kartu 7: bersandar di pagar (palang 0,72 di z 0,7)
  const L8 = jarak(sanggul, 2.5, 0), F8 = bingkai(3.2, 2.85, P), A8 = 0.25 - L8;   // kartu 8: jalan membawa timbangan ke meja di gerbang
  const F10 = bingkai(3.2, 1.3, 0);                       // kartu 10: Pak Wiryo di balik meja gerbang
  const F11 = bingkai(1.9, 2.3, 0);                       // kartu 11: serah uang di samping meja
  const F12 = bingkai(-4.0, 5.75, P);                     // kartu 12: Bu Sanggul di balik meja lapak
  const WG = [[-5.75, 3.3], [-3.95, 3.35], [-6.4, 2.6]];

  // ---------------- AKSI ----------------
  function aksiSaklar(t, u, o) {   // kartu 1: tekan saklar (u 1,0–1,35) -> kembalian fraksi nyala (1,2–1,85); menoleh ke lampu, senyum
    o = o || {}; saklar.visible = true; saklar.position.copy(FS.p(0.36, 0, 0.55)); saklar.rotation.set(0, FS.yaw + P + 0.5, 0); saklar.updateMatrixWorld(true);
    diam(wiryo, t, FS.asal(0, 0), FS.yaw); wiryo.root.updateMatrixWorld(true);
    const raih = seg(u, 0.3, 0.9) * (1 - seg(u, 1.7, 2.2)), tekan = Math.max(0, Math.sin(cl((u - 1.0) / 0.35, 0, 1) * P));
    const tb = saklar.userData.tombol.getWorldPosition(v3(0, 0, 0)), nS = v3(0, 0, 1).applyQuaternion(saklar.quaternion);
    if (raih > 0.01) telapak(wiryo, "L", tb.clone().addScaledVector(nS, 0.02 - 0.02 * tekan), nS.clone().negate(), v3(0, -1, 0), "tunjuk", kutubLuar(wiryo, "L"), raih, 0.1);
    saklar.userData.tombol.rotation.x = u > 1.15 ? -0.5 : 0.3;
    if (o.buah) {   // penutup: memegang buah setinggi dada (kartu 10)
      buahT.visible = true; const angkat = seg(u, 0.2, 0.7); telapak(wiryo, "R", RL(wiryo, -0.12, 1.12, 0.3).lerp(RL(wiryo, -0.2, 0.8, 0.1), 1 - angkat), AK(wiryo, 0.2, 0.2, 1), AK(wiryo, 0, 1, 0), "genggam", kutubBawah(wiryo, "R"), angkat, 0.05);
      GX.pegang(wiryo, "R", buahT, { geser: [0, 0.03, 0.02], putar: [-1.3, 0, 0] });
    }
    wiryo.lihat(o.lihat || (u < 1.6 ? tb : LMP(0).clone().add(v3(0, -0.1, 0))));
    ekspresi(wiryo, o.e || campur("fokus", "senyum", (u - 2.3) / 0.6));
    return seg(u, 1.2, 1.85);
  }
  function aksiTangga(t, u) {   // kartu 2: di atas tangga 0,8 m, kiri memegang fitting, kanan memutar bohlam (lampu 1) -> menyala u 2,6
    tangga.visible = true; tangga.position.copy(FT.p(0, 0, 0)); tangga.rotation.set(0, FT.yaw, 0);
    diam(wiryo, t, FT.asal(0, 0), FT.yaw); wiryo.root.position.y += 0.82; wiryo.root.updateMatrixWorld(true);
    const L0 = SK.lampu[1]; L0.updateMatrixWorld(true);
    const bh = L0.localToWorld(v3(0, -0.085, 0)), fit = L0.localToWorld(v3(0, -0.01, 0)), naik = seg(u, 0.2, 0.8), turun = seg(u, 3.3, 3.8);
    wiryo.lihat(u < 3.2 ? bh : CAM()); wiryo.J.kepala.rotation.x -= 0.15 * naik * (1 - turun);
    telapak(wiryo, "L", fit.clone().add(v3(0.035, 0.01, -0.01)), v3(0, 1, 0), AK(wiryo, -1, 0, 0), "genggam", kutubLuar(wiryo, "L"), naik * (1 - turun), 0.07);
    const putar = u > 0.9 && u < 2.6 ? Math.sin((u - 0.9) * 9) * 0.6 : 0, nR = AK(wiryo, 0, 1, 0), jari = AK(wiryo, Math.sin(putar), 0, Math.cos(putar));
    telapak(wiryo, "R", bh.clone().add(v3(0, -0.035, 0)).addScaledVector(jari, 0.03), jari, nR, "genggam", kutubLuar(wiryo, "R"), naik * (1 - turun), 0.06);
    const a = seg(u, 2.6, 2.75); L0.userData.nyala(a); sorot.position.copy(bh).add(v3(0, -0.1, 0.2)); sorot.intensity = 1.6 * a;
    ekspresi(wiryo, u < 2.6 ? "fokus" : campur("silau", "hangat", (u - 3.0) / 0.6));
  }
  function aksiKurung(t, u) {   // kartu 3: bungkuk angkat kurungan -> jalan 1,6 dtk -> taruh di bawah lampu 0; ayam mengikuti
    kurB.visible = true; SK.kurungan[0].visible = false; SK.ayam[0].root.visible = SK.ayam[1].root.visible = false;
    const tJ = 1.6, asal0 = FK.asal(0, -0.6), akhir = posJalan(wiryo, tJ, { asal: asal0, arah: FK.yaw, gaya: "santai" });
    let pegangW = 0, tinggiK = 0; u = Math.min(u, 4.0);
    if (u < 1.2) { const w = u < 0.6 ? seg(u, 0, 0.6) : 1 - seg(u, 0.75, 1.2); bungkuk(wiryo, t, { asal: asal0, arah: FK.yaw }, 0.95 * w); pegangW = seg(u, 0.35, 0.6); tinggiK = u < 0.6 ? 0 : 1 - w; }
    else if (u < 1.2 + tJ) { wiryo.root.visible = true; Gerak.jalan(wiryo, u - 1.2, { asal: asal0, arah: FK.yaw, gaya: "santai" }); pegangW = 1; tinggiK = 1; }
    else { const v = u - 1.2 - tJ, w = v < 0.5 ? seg(v, 0, 0.5) : 1 - seg(v, 0.75, 1.2); bungkuk(wiryo, t, { asal: akhir, arah: FK.yaw }, 0.95 * w); pegangW = 1 - seg(v, 0.5, 0.75); tinggiK = v < 0.5 ? 1 - w : 0; }
    wiryo.root.updateMatrixWorld(true);
    const depanTanah = RL(wiryo, 0, 0, 0.5), depanBawa = RL(wiryo, 0, wiryo.U.pinggul - 0.12, 0.42), awalK = FK.p(0, 0, -0.1), akhirK = v3(akhir[0], 0, akhir[1]).add(FK.d(0, 0, 0.5));
    if (u < 0.6) kurB.position.copy(awalK); else if (u >= 1.2 + tJ + 0.75) kurB.position.copy(akhirK); else kurB.position.copy(depanTanah.clone().lerp(depanBawa, tinggiK));
    kurB.quaternion.copy(wiryo.root.quaternion); kurB.updateMatrixWorld(true);
    if (pegangW > 0.01) { genggam(wiryo, "L", kurB.localToWorld(v3(0.3, 0.22, 0)), AK(wiryo, 0, 0, 1), AK(wiryo, -1, 0, 0), kutubBawah(wiryo, "L"), pegangW); genggam(wiryo, "R", kurB.localToWorld(v3(-0.3, 0.22, 0)), AK(wiryo, 0, 0, 1), AK(wiryo, 1, 0, 0), kutubBawah(wiryo, "R"), pegangW); }
    ayamB.forEach((a, j) => { a.root.visible = true; const ikut = seg(u, 1.0 + j * 0.2, 1.4 + tJ + j * 0.2), x = j ? 0.12 : -0.12, p = awalK.clone().lerp(akhirK, ikut).add(FK.d(x, 0, ikut > 0 && ikut < 1 ? -0.35 : 0));
      a.root.position.copy(p); a.root.rotation.y = ikut > 0 && ikut < 1 ? FK.yaw : FK.yaw + (j ? 2 : -0.5); a.update(t, { mode: "patuk" }); if (ikut > 0 && ikut < 1) a.root.position.y = 0.02 * Math.abs(Math.sin(u * 18 + j)); });
    ekspresi(wiryo, "fokus"); wiryo.lihat(u < 1.2 || u > 1.2 + tJ ? kurB.position.clone().add(v3(0, 0.2, 0)) : RL(wiryo, 0, 1.2, 2));
  }
  function aksiEjek(t, u, ke) {   // kartu 4: diam memegang bohlam baru, menoleh ke peledek, senyum kecil, angguk
    diam(wiryo, t, F4.asal(0, 0), F4.yaw); wiryo.lihat(ke || RL(wiryo, -1.6, 1.5, 2.2));
    bohlamT.visible = true; telapak(wiryo, "R", RL(wiryo, -0.12, 0.98, 0.28), AK(wiryo, 0.3, 0, 1), AK(wiryo, 0, 1, 0), "genggam", kutubBawah(wiryo, "R"), 1, 0.06); wiryo.root.updateMatrixWorld(true); bohlamT.position.copy(RL(wiryo, -0.12, 1.07, 0.32)); bohlamT.quaternion.copy(wiryo.root.quaternion);
    ekspresi(wiryo, "kalem", "senyum", (u - 0.5) / 0.7); angguk(wiryo, u, 1.1, 1.9);
  }
  const S5 = 1.7;
  function aksiLewat(t, u, ke) {   // kartu 5: berjalan di jalan ke −X, berhenti (S5), berbalik ke kebun, menunjuk lampu (2,3–3,6)
    const asal0 = F5.asal(-1.4, 0), arahJ = F5.yaw + P / 2, akhir = posJalan(sanggul, S5, { asal: asal0, arah: arahJ, gaya: "santai" }); sanggul.root.visible = true;
    if (u < S5) Gerak.jalan(sanggul, u, { asal: asal0, arah: arahJ, gaya: "santai" });
    else { const w = seg(u, S5, S5 + 0.6); Gerak.diam(sanggul, t, { asal: akhir, arah: F5.yaw + lerp(P / 2, 0.15, w) }); }
    sanggul.root.updateMatrixWorld(true);
    tunjukKe(sanggul, "R", ke, seg(u, 2.3, 2.7) * (1 - seg(u, 3.7, 4.0)));
    sanggul.lihat(u > S5 ? (u < 2.9 ? ke : CAM()) : null); if (u > 2.3) sanggul.J.kepala.rotation.x -= 0.08;
    ekspresi(sanggul, u < S5 ? "kalem" : campur("curiga", "nyinyir", (u - 2.2) / 0.4));
  }
  function aksiUmum(t, u, mode) {   // kartu 6 di depan lapak. mode "ketus": tangan di pinggang + telunjuk mengibas · "pasrah": kibas tangan lemah · "angkat": angkat bahu
    diam(sanggul, t, F6.asal(0, 0), F6.yaw); sanggul.root.updateMatrixWorld(true);
    if (mode === "ketus") {
      sanggul.ik("tanganL", RL(sanggul, 0.2, sanggul.U.pinggul + 0.08, 0.02), RL(sanggul, 0.75, 1.0, -0.4)); sanggul.ratakan("tanganL", 0, 0, -0.9); sanggul.tangan("L", "santai", "genggam", 0.4);
      const kibas = Math.sin(u * 7) * 0.08 * seg(u, 0.6, 0.9) * (1 - seg(u, 3.3, 3.6)), naik = seg(u, 0.4, 0.8);
      sanggul.ik("tanganR", RL(sanggul, -0.22 + kibas, 1.02, 0.42).lerp(RL(sanggul, -0.22, 0.8, 0.05), 1 - naik), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "tunjuk", naik);
      sanggul.J.kepala.rotation.y += 0.45 * Math.sin(u * 1.4); sanggul.J.dada.rotation.y += 0.12 * Math.sin(u * 1.4);
      ekspresi(sanggul, "kalem", "ketus", u / 0.5);
    } else if (mode === "pasrah") {
      const k = seg(u, 0.3, 0.6) * (1 - seg(u, 1.6, 1.9)); if (k > 0.01) { sanggul.ik("tanganR", RL(sanggul, -0.28, 0.95 + 0.03 * Math.sin(u * 9), 0.3).lerp(RL(sanggul, -0.22, 0.8, 0.05), 1 - k), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "buka", k); }
      sanggul.J.kepala.rotation.x += 0.15 * seg(u, 0.2, 0.6); sanggul.lihat(RL(sanggul, -0.3, 0.6, 1.5)); ekspresi(sanggul, "kalem", "pasrah", u / 0.5);
    } else {
      const k = seg(u, 0.4, 0.7) * (1 - seg(u, 1.7, 2.0)); for (const s of ["L", "R"]) { const x = s === "L" ? 0.32 : -0.32; if (k > 0.01) { sanggul.ik(s === "L" ? "tanganL" : "tanganR", RL(sanggul, x, 0.95, 0.22).lerp(RL(sanggul, x * 0.7, 0.8, 0.05), 1 - k), kutubLuar(sanggul, s)); sanggul.tangan(s, "santai", "buka", k); } }
      sanggul.root.position.y += 0.015 * k; sanggul.J.kepala.rotation.z += 0.12 * k; sanggul.lihat(kpl(warga[1])); ekspresi(sanggul, "kalem", "lesu", u / 0.5);
    }
  }
  function aksiWarga(t, n, ke, o) {   // figuran berdiri di jalan menghadap Bu Sanggul
    o = o || {}; warga.slice(0, n).forEach((k, i) => { const [x, z] = WG[i]; diam(k, t + i, [x, z], Math.atan2(ke.x - x, ke.z - z) + (i - 1) * 0.15); k.lihat(kpl(sanggul)); ekspresi(k, o.e ? o.e[i] : "kalem");
      if (o.tunjuk === i) { tunjukKe(k, "R", keranjangLapak(1).add(v3(0, -0.1, 0)), seg(o.u, 0.3, 0.6)); } });
  }
  const keranjangLapak = (i) => { const kr = SK.keranjang[i]; kr.updateMatrixWorld(true); return kr.localToWorld(v3(0, 0.12, 0)); };
  function aksiIntip(t, u) {   // kartu 7: bersandar di palang pagar, mengintip -> mengantuk (terantuk 2×) -> tidur
    const lesu = seg(u, 2.9, 3.6); bungkuk(sanggul, t, { asal: F7.asal(0, 0), arah: F7.yaw }, 0.18 + 0.22 * lesu); sanggul.root.updateMatrixWorld(true);
    telapak(sanggul, "L", F7.p(0.06, 0.75, 0.42), AK(sanggul, -1, 0, 0.25), v3(0, -1, 0), "santai", kutubLuar(sanggul, "L"), 1, 0.06);
    telapak(sanggul, "R", F7.p(-0.06, 0.75, 0.42), AK(sanggul, 1, 0, 0.25), v3(0, -1, 0), "santai", kutubLuar(sanggul, "R"), 1, 0.06);
    const antuk = (a) => (u > a && u < a + 0.7 ? (u < a + 0.55 ? seg(u, a, a + 0.55) : 1 - seg(u, a + 0.55, a + 0.7)) : 0);
    if (u < 1.4) sanggul.J.kepala.rotation.y += 0.35 * Math.sin(u * 2.2);
    sanggul.J.kepala.rotation.x += 0.4 * (antuk(1.6) + antuk(2.3)) + 0.35 * lesu; sanggul.J.kepala.rotation.z += 0.22 * lesu;
    ekspresi(sanggul, u < 1.4 ? "curiga" : u < 2.9 ? campur("curiga", "ngantuk", (u - 1.4) / 0.6) : campur("ngantuk", "tidur", (u - 2.9) / 0.5));
  }
  const T8 = 2.5, MEJA8 = F8.p(0, 0, 0.85);
  function pasangMeja(isi) { meja.visible = keranjW.visible = true; meja.position.copy(MEJA8); meja.rotation.set(0, F8.yaw, 0); keranjW.position.copy(F8.p(0.32, 0.72, 0.85)); keranjW.userData.set(isi == null ? 9 : isi); }
  function aksiTimbang(t, u) {   // kartu 8: jalan membawa timbangan (T8) -> taruh di meja -> tangan bertaut, kikuk
    pasangMeja(); timb.visible = true; const asal0 = F8.asal(0, A8), akhir = posJalan(sanggul, T8, { asal: asal0, arah: F8.yaw, gaya: "santai" }); sanggul.root.visible = true; let w = 0;
    if (u < T8) Gerak.jalan(sanggul, u, { asal: asal0, arah: F8.yaw, gaya: "santai" });
    else { const v = u - T8; w = v < 0.5 ? seg(v, 0, 0.5) : 1 - seg(v, 0.7, 1.1); bungkuk(sanggul, t, { asal: akhir, arah: F8.yaw }, 0.4 * w); }
    sanggul.root.updateMatrixWorld(true);
    const lepas = u > T8 + 0.6, taruh = F8.p(-0.12, 0.72, 0.8);
    if (!lepas) { timb.position.copy(RL(sanggul, 0, sanggul.U.pinggul - 0.05 - 0.05 * w, 0.3)); if (u > T8) timb.position.lerp(taruh, seg(u - T8, 0, 0.5)); } else timb.position.copy(taruh);
    timb.quaternion.copy(sanggul.root.quaternion); timb.updateMatrixWorld(true);
    if (!lepas) { genggam(sanggul, "L", timb.localToWorld(v3(0.135, 0.13, 0)), AK(sanggul, 0, 0, 1), AK(sanggul, -1, 0, 0), kutubBawah(sanggul, "L")); genggam(sanggul, "R", timb.localToWorld(v3(-0.135, 0.13, 0)), AK(sanggul, 0, 0, 1), AK(sanggul, 1, 0, 0), kutubBawah(sanggul, "R")); }
    else { const taut = seg(u, T8 + 0.8, T8 + 1.2), c = RL(sanggul, 0, sanggul.U.pinggul + 0.02, 0.2); telapak(sanggul, "L", c.clone().add(AK(sanggul, -0.03, 0, 0.04)), AK(sanggul, -1, 0, 0.3), AK(sanggul, 0, 0, -1), "santai", kutubBawah(sanggul, "L"), taut, 0.05); telapak(sanggul, "R", c.clone().add(AK(sanggul, 0.03, 0, 0.02)), AK(sanggul, 1, 0, 0.3), AK(sanggul, 0, 0, 1), "santai", kutubBawah(sanggul, "R"), taut, 0.05); }
    sanggul.lihat(u > T8 + 1 ? kpl(wiryo) : null); if (u > T8 + 1) sanggul.J.kepala.rotation.x += 0.1;
    ekspresi(sanggul, u < T8 + 0.8 ? "pasrah" : campur("pasrah", "kikuk", (u - T8 - 0.8) / 0.4));
  }
  function wiryoGerbang(t, e) { diam(wiryo, t, F10.asal(0, 0), F10.yaw); wiryo.lihat(sanggul.root.visible ? kpl(sanggul) : CAM()); ekspresi(wiryo, e || "kalem"); }
  function aksiHarga(t, u) {   // kartu 10: memegang buah setinggi dada, bicara kalem
    wiryoGerbang(t); wiryo.root.updateMatrixWorld(true); buahT.visible = true;
    const angkat = seg(u, 0.2, 0.7); telapak(wiryo, "L", RL(wiryo, 0.15, 0.98, 0.34).lerp(RL(wiryo, 0.2, 0.8, 0.1), 1 - angkat), AK(wiryo, -0.2, 0.2, 1), AK(wiryo, 0, 1, 0), "genggam", kutubBawah(wiryo, "L"), angkat, 0.05);
    GX.pegang(wiryo, "L", buahT, { geser: [0, 0.03, 0.02], putar: [-1.3, 0, 0] });
    ekspresi(wiryo, "kalem", "senyum", (u - 0.4) / 0.5); wiryo.J.kepala.rotation.z += 0.06 * seg(u, 0.9, 1.3);
  }
  function aksiBayar(t, u) {   // kartu 11: Bu Sanggul menjepit uang, Pak Wiryo menadah -> uang pindah (2,1) -> digenggam
    diam(sanggul, t, F11.asal(-0.4, 0), F11.yaw + P / 2 - 0.45); diam(wiryo, t, F11.asal(0.4, 0), F11.yaw - P / 2 + 0.45); sanggul.root.updateMatrixWorld(true); wiryo.root.updateMatrixWorld(true); uang.visible = true;
    const tengah = F11.p(0, 1.0, 0.18), jS = wiryo.root.position.clone().sub(sanggul.root.position).setY(0).normalize(), jW = jS.clone().negate();
    const sodor = seg(u, 0.5, 1.4), terima = seg(u, 1.4, 1.95), tarikS = seg(u, 2.15, 2.7), tarikW = seg(u, 2.35, 3.1), pindah = u >= 2.1;
    const ujungS = RL(sanggul, -0.12, 0.62, 0.22).lerp(tengah.clone().addScaledVector(jS, -0.08), sodor).lerp(RL(sanggul, -0.02, 0.66, 0.2), tarikS);
    telapak(sanggul, "R", ujungS, jS, v3(0, -1, 0).addScaledVector(AK(sanggul, -1, 0, 0), 0.4).normalize(), pindah ? "santai" : "cubit", kutubBawah(sanggul, "R"), Math.max(0.0001, sodor), 0.08);
    const yaw = Math.atan2(jS.x, jS.z) - P / 2, pusatUangS = ujungS.clone().addScaledVector(jS, 0.06).add(v3(0, -0.004, 0));
    const istirahatW = RL(wiryo, 0.12, 0.62, 0.22), siapW = pusatUangS.clone().addScaledVector(jS, 0.02).add(v3(0, -0.018, 0));
    const telapakW = istirahatW.clone().lerp(siapW, terima * (1 - tarikW)).lerp(RL(wiryo, 0.1, 0.9, 0.25), tarikW);
    if (terima > 0.01 || pindah) telapak(wiryo, "R", telapakW.clone().addScaledVector(jW, 0.06), jW, v3(0, 1, 0), pindah ? "genggam" : "buka", kutubBawah(wiryo, "R"), Math.max(terima, pindah ? 1 : 0), 0.11);
    if (!pindah) uang.position.copy(pusatUangS); else uang.position.copy(telapakW).add(v3(0, 0.02, 0));
    uang.rotation.set(0, yaw, 0); uang.rotateX(pindah ? 0.5 : 0.9); uang.scale.setScalar(1.25);
    sanggul.lihat(u < 2.2 ? pusatUangS : RL(wiryo, 0, 1.25, 0)); wiryo.lihat(u < 2.2 ? pusatUangS : RL(sanggul, 0, 1.1, 0));
    ekspresi(sanggul, "pasrah", "kikuk", (u - 2.2) / 0.5); ekspresi(wiryo, "kalem", "hangat", (u - 2.3) / 0.6); angguk(wiryo, u, 2.6, 3.4);
  }
  function aksiLapak(t, u) {   // kartu 12: di balik meja lapak, taruh buah ke timbangan -> jarum naik; tangan kanan mengibas "murah", sok
    SK.timbangan.visible = false; timbL.visible = keranjL.visible = true; timbL.position.copy(F12.p(-0.22, 0.75, 0.45)); timbL.rotation.set(0, F12.yaw, 0); keranjL.position.copy(F12.p(0.25, 0.75, 0.45)); keranjL.userData.set(4);
    diam(sanggul, t, F12.asal(0, 0), F12.yaw); sanggul.root.updateMatrixWorld(true); timbL.updateMatrixWorld(true);
    const piring = timbL.localToWorld(v3(0, timbL.userData.atas + 0.04, 0)), ambil = keranjL.position.clone().add(v3(0, 0.25, 0));
    const w1 = seg(u, 0.3, 0.8), w2 = seg(u, 0.9, 1.6), buka = u > 1.7;
    const pR = ambil.clone().lerp(piring, w2).lerp(RL(sanggul, -0.2, 0.85, 0.12), seg(u, 1.9, 2.4)), raihR = w1 * (1 - seg(u, 2.2, 2.6));
    telapak(sanggul, "L", pR, AK(sanggul, 0, -0.3, 1), AK(sanggul, 0, -1, 0), buka ? "buka" : "genggam", kutubBawah(sanggul, "L"), Math.max(0.0001, raihR), 0.05);
    buahT.visible = true; if (!buka) GX.pegang(sanggul, "L", buahT, { geser: [0, -0.04, 0.02], putar: [0.4, 0, 0] }); else { buahT.position.copy(piring); buahT.rotation.set(1.4, 0.3, 0); }
    timbL.userData.set(buka ? 0.45 + 0.05 * Math.sin(u * 6) * Math.max(0, 1 - (u - 1.7) * 2) : 0);
    const kibas = seg(u, 2.4, 2.7) * (1 - seg(u, 3.6, 3.9)); if (kibas > 0.01) { sanggul.ik("tanganR", RL(sanggul, -0.3, 1.05 + 0.04 * Math.sin(u * 16), 0.3).lerp(RL(sanggul, -0.22, 0.8, 0.05), 1 - kibas), kutubLuar(sanggul, "R")); sanggul.tangan("R", "santai", "buka", kibas); }
    sanggul.lihat(u < 2.2 ? piring : CAM()); ekspresi(sanggul, "fokus", "sok", (u - 2.0) / 0.5);
  }
  function rebutan(t, kuat) {   // ayam di kurungan 0 berebut serangga: berputar & mematuk cepat
    [0, 1].forEach((j) => { const a = SK.ayam[j], b = AYAM0[j], f = t * (2.2 + j * 0.7) + j * 2; a.root.position.set(b.x + 0.06 * kuat * Math.cos(f), 0, b.z + 0.06 * kuat * Math.sin(f)); a.root.rotation.y = -f + (j ? P : 0); a.update(t * 1.6, { mode: "patuk" }); });
  }
  // kamera bantu (dunia)
  const cw = (p0, l0, mm, p1, l1, mm1) => (s, u) => ({ p: v3(...p0).lerp(v3(...(p1 || p0)), ss(u)), l: v3(...l0).lerp(v3(...(l1 || l0)), ss(u)), mm: lerp(mm, mm1 || mm, ss(u)), gg: 0.1 });
  const bunga = () => { const t = SK.tiang[1], b = t.userData.bunga[1]; b.updateMatrixWorld(true); return b; };
  const kamBunga = (jauh) => (s, u) => { const b = bunga(), c = b.localToWorld(v3(0, 0.16, 0)), up = v3(0, 1, 0).applyQuaternion(b.getWorldQuaternion(new T3.Quaternion())); return { p: c.clone().addScaledVector(up, lerp(jauh, jauh * 0.82, ss(u))).add(v3(0, 0.12, 0)), l: c, mm: 45, gg: 0.06 }; };
  const buahTiang = () => { const t = SK.tiang[2]; t.updateMatrixWorld(true); return t.userData.buah[0].getWorldPosition(v3(0, 0, 0)); };
  const lampuDekat = (i, o) => frontal(() => LMP(i).clone().add(v3(0, -0.22, 0)), Object.assign({ tinggi: 0.95, yaw: 0.45, naik: -0.12, mm: 50 }, o || {}));
  const MALAM = { L: [40, 1], tan: { mekar: 1 } };

  // ---------------- SHOT (waktu dari kata-naga.js; s = detik sejak awal shot) ----------------
  const SHOT = [
    // 01 "Tiap malam, Pak Wiryo nyalain lampu di kebun."
    { t: 0.0, dorong: true, n: "01a HOOK malam gelap -> lampu menyala berantai", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [0, 1], tan: { mekar: 1 } }, teks: [[0.05, 1.6, "LAMPU<br>BUAT KAKTUS?!", "judul atas"]],
      a(s, t) { aksiSaklar(t, 1.4); SK.setLampu(Math.round(40 * seg(s, 0.15, 1.05)), 1); },
      c: cw([2.3, 0.85, 3.4], [1.1, 1.45, -4.0], 24, [2.0, 0.95, 2.9], [0.9, 1.5, -4.0], 26) },
    { t: 1.24, n: "01b ORANG Pak Wiryo menoleh ke lampu, senyum", w: "malam", m: "malam", subjek: () => wiryo, st: MALAM,
      a(s, t) { aksiSaklar(t, 1.75 + s * 0.9); }, c: potret(wiryo, "sedang", { sudut: -0.55 }) },
    { t: 2.38, n: "01c BARANG bohlam menyala di atas kaktus", w: "malam", m: "malam", sisip: true, st: MALAM,
      a(s, t) { }, c: lampuDekat(0, { tinggi: 1.25, yaw: 0.6 }) },
    // 02 "Bukan buat jaga maling. Buat buah naga."
    { t: 3.54, n: "02a LEBAR gerbang terang, sepi, tak ada maling", w: "malam", m: "malam", lebar: true, sisip: true, st: MALAM,
      a(s, t) { aksiSaklar(t, 3.5, { e: "senyum" }); }, c: cw([5.0, 1.5, 3.8], [2.2, 1.1, -3.0], 28, [4.7, 1.45, 3.4]) },
    { t: 5.6, dorong: true, n: "02b BARANG bunga buah naga mekar di bawah bohlam", w: "malam", m: "malam", sisip: true, st: MALAM,
      a(s, t) { }, c: kamBunga(0.6) },
    // 03 "Jadi gini, buah naga cuma berbuah musim hujan."
    { t: 7.62, n: "03a LEBAR musim hujan: semua kebun berbuah", w: "mendung", m: "mendung", lebar: true, sisip: true, st: { tan: { buah: 1 }, tet: { buah: 1 } },
      a(s, t) { }, c: cw([0.2, 2.3, 6.4], [-0.6, 1.0, -3], 26, [0.4, 2.0, 6.0]) },
    { t: 9.2, n: "03b BARANG buah naga merah di tiang", w: "mendung", m: "mendung", sisip: true, st: { tan: { buah: 1 }, tet: { buah: 1 } },
      a(s, t) { }, c: frontal(() => buahTiang(), { tinggi: 0.6, tinggi1: 0.5, yaw: 0.3, naik: 0.1, mm: 50 }) },
    // 04 "Semua kebun panen barengan. Harganya jatuh."
    { t: 11.08, n: "04a LEBAR lapak penuh keranjang, warga antre jual", w: "mendung", m: "mendung", lebar: true, sisip: true, st: { tan: { buah: 1 }, tet: { buah: 1 } },
      a(s, t) { aksiLapak(t, 0.1); aksiWarga(t, 3, sanggul.root.position); }, c: cw([-2.6, 1.7, 0.9], [-4.6, 1.0, 4.4], 26, [-2.8, 1.65, 1.1]) },
    { t: 12.9, n: "04b BARANG keranjang menumpuk + harga jatuh", w: "mendung", m: "mendung", sisip: true, teks: [[0.12, 1.4, "Rp5.000/kg"]],
      a(s, t) { }, c: (s, u) => { const c = keranjangLapak(1); return { p: c.clone().add(v3(0.05, 0.36 - 0.04 * u, -0.45 + 0.05 * u)), l: c, mm: 40, gg: 0.06 }; } },
    // 05 "Yang borong cuma satu. Bu Sanggul, tengkulak."
    { t: 14.3, n: "05a ORANG Bu Sanggul menimbang di lapak, sok", w: "mendung", m: "mendung", subjek: () => sanggul, st: { tan: { buah: 1 }, tet: { buah: 1 } },
      a(s, t) { aksiLapak(t, s * 1.15); }, c: (s, u) => ({ p: F12.p(-0.5 + 0.1 * u, 1.45, 2.4), l: F12.p(-0.05, 1.05, 0.3), mm: 32, gg: 0.1 }) },
    { t: 16.0, dorong: true, n: "05b ORANG dekat: Bu Sanggul sok", w: "mendung", m: "mendung", subjek: () => sanggul, st: { tan: { buah: 1 }, tet: { buah: 1 } },
      teks: [[0.1, 1.95, "BU SANGGUL<br><span style=\"font-size:.5em\">tengkulak</span>"]],
      a(s, t) { aksiLapak(t, 3.0 + s * 0.4); sanggul.lihat(CAM()); ekspresi(sanggul, "sok"); }, c: potret(sanggul, "dekat", { sudut: 0.2 }) },
    // 06 "Musim hujan hampir habis. Hari pertama lampu nyala, Bu Sanggul lewat."
    { t: 18.24, n: "06a LEBAR senja: Pak Wiryo naik tangga memasang bohlam", w: "senja", m: "hangat", lebar: true, subjek: () => wiryo, st: { tan: { buah: 0.25 }, tet: { buah: 0.25 } },
      a(s, t) { aksiTangga(t, t - 18.18); }, c: cw([3.8, 1.25, 3.5], [1.6, 1.7, -1.9], 28, [3.6, 1.3, 3.2]) },
    { t: 19.9, n: "06b ORANG bohlam diputar -> menyala (20,78)", w: "senja", m: "hangat", subjek: () => wiryo, st: { tan: { buah: 0.25 }, tet: { buah: 0.25 } },
      a(s, t) { aksiTangga(t, t - 18.18); }, c: (s, u) => ({ p: FT.p(1.5, 1.95, 2.0).add(FT.d(0.1 * u, 0, 0)), l: FT.p(0, 1.95, 0.15), mm: 36, gg: 0.08 }) },
    { t: 21.48, n: "06c LEBAR Bu Sanggul lewat di jalan", w: "senja", m: "hangat", lebar: true, subjek: () => sanggul, st: { tan: { buah: 0.25 }, tet: { buah: 0.25 } },
      a(s, t) { aksiLewat(t, t - 20.9, LMP(1)); SK.lampu[1].userData.nyala(1); }, c: cw([0.9, 1.25, -0.2], [1.9, 1.05, 2.3], 30, [0.95, 1.25, -0.1], [1.6, 1.05, 2.3]) },
    // 07 BU SANGGUL "Kaktus kok dikasih lampu, Pak?"
    { t: 22.96, n: "07a ORANG Bu Sanggul menunjuk lampu, nyinyir (bicara)", w: "senja", m: "hangat", bicara: () => sanggul, st: { tan: { buah: 0.25 }, tet: { buah: 0.25 } },
      a(s, t) { aksiLewat(t, t - 20.9, LMP(1)); SK.lampu[1].userData.nyala(1); }, c: potret(sanggul, "sedang", { sudut: 0.3 }) },
    { t: 24.1, n: "07b BARANG lampu menyala di atas kaktus, Pak Wiryo di tangga", w: "senja", m: "hangat", sisip: true, st: { tan: { buah: 0.25 }, tet: { buah: 0.25 } },
      a(s, t) { aksiTangga(t, 3.0 + s); }, c: (s, u) => ({ p: FT.p(1.9, 1.8, 2.5), l: FT.p(-0.1, 1.9, 0.2), mm: 30, gg: 0.08 }) },
    // 08 "Seminggu kemudian, lampunya tiga puluh."
    { t: 25.18, dorong: true, n: "08a LEBAR crane naik: 30 lampu", w: "senja", m: "hangat", lebar: true, sisip: true, st: { L: [30, 1] }, teks: [[1.32, 2.15, "30 LAMPU"]],
      a(s, t) { }, c: cw([1.0, 1.35, 5.2], [2.5, 1.3, -5], 26, [0.8, 3.1, 5.9], [2.5, 1.0, -5]) },
    // 09 "Nyalanya jam sepuluh malam. Matinya jam dua."
    { t: 27.34, n: "09a ORANG jam 22.00: Pak Wiryo menekan saklar", w: "malam", m: "malam", subjek: () => wiryo, st: { L: [0, 1], tan: { kuncup: 0.3 } }, teks: [[1.24, 2.45, "22.00"]],
      a(s, t) { const a = aksiSaklar(t, s); SK.setLampu(30, a); }, c: cw([1.35, 1.3, 2.5], [0.8, 1.35, -0.3], 30, [1.3, 1.3, 2.3]) },
    { t: 29.8, n: "09b LEBAR jam 02.00: lampu padam", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [30, 1], tan: { kuncup: 0.3 } }, teks: [[0.4, 1.26, "02.00"]],
      a(s, t) { SK.setLampu(30, 1 - seg(s, 0.4, 0.55)); }, c: cw([-0.4, 2.6, 5.8], [3.0, 1.4, -6], 24) },
    // 10 "Dan tiap sore, kandang ayamnya dipindah. Ke bawah tiang lampu."
    { t: 31.06, n: "10a ORANG sore: Pak Wiryo memindah kurungan ayam", w: "senja", m: "hangat", subjek: () => wiryo, st: { tan: { kuncup: 0.3 } },
      a(s, t) { aksiKurung(t, s); }, c: (s, u) => { const r = wiryo.root.position; return { p: v3(-1.5, 1.1, -1.6), l: v3(r.x, 0.8, r.z), mm: 32, gg: 0.1 }; } },
    { t: 33.64, n: "10b BARANG kurungan diletakkan, kamera naik ke lampu", w: "senja", m: "hangat", sisip: true, st: { tan: { kuncup: 0.3 } },
      a(s, t) { aksiKurung(t, t - 31.06); }, c: cw([-1.3, 1.0, -1.6], [0.4, 0.5, -1.55], 32, [-1.35, 1.15, -1.6], [0.05, 1.85, -1.7], 30) },
    // 11 BU SANGGUL "Buah naganya takut gelap, Pak?"
    { t: 35.6, n: "11a ORANG Bu Sanggul di jalan menunjuk kurungan (bicara)", w: "senja", m: "hangat", bicara: () => sanggul, st: { L: [30, 1], tan: { kuncup: 0.3 } },
      a(s, t) { diam(sanggul, t, [1.0, 1.6], P + 0.2); sanggul.root.updateMatrixWorld(true); tunjukKe(sanggul, "R", LMP(0), seg(s, 0.4, 0.75)); sanggul.lihat(s < 1.2 ? LMP(0) : CAM()); ekspresi(sanggul, "curiga", "nyinyir", (s - 0.3) / 0.4); },
      c: potret(sanggul, "sedang", { sudut: -0.9 }) },
    { t: 37.2, n: "11b BARANG ayam di kurungan, di bawah lampu", w: "senja", m: "hangat", sisip: true, st: { L: [30, 1], tan: { kuncup: 0.3 } },
      a(s, t) { }, c: frontal(() => v3(0.3, 0.6, -1.6), { tinggi: 1.5, tinggi1: 1.3, yaw: 0.5, naik: 0.12, mm: 40 }) },
    // 12 "Pak Wiryo cuma senyum."
    { t: 38.26, dorong: true, n: "12a ORANG Pak Wiryo memegang bohlam, cuma senyum", w: "senja", m: "hangat", subjek: () => wiryo, st: { L: [30, 1], tan: { kuncup: 0.3 } },
      a(s, t) { aksiEjek(t, s, v3(1.0, 1.25, 1.6)); }, c: potret(wiryo, "sedang", { sudut: 0.35 }) },
    // 13 "Lama-lama, Bu Sanggul ngumumin ke sekampung."
    { t: 40.08, n: "13a LEBAR depan lapak: warga berkumpul", w: "pagi", m: "hangat", lebar: true, subjek: () => sanggul, st: { tan: { kuncup: 0.3 }, lap: 0.4 },
      a(s, t) { aksiUmum(t, s * 0.3, "ketus"); aksiWarga(t, 3, sanggul.root.position); }, c: cw([-4.0, 1.25, 0.6], [-4.85, 1.1, 3.6], 28, [-4.2, 1.25, 0.9]) },
    // 14 BU SANGGUL "Buah dari kebun lampu, nggak saya beli."
    { t: 43.2, n: "14a ORANG Bu Sanggul mengumumkan, ketus (bicara)", w: "pagi", m: "hangat", bicara: () => sanggul, st: { tan: { kuncup: 0.3 }, lap: 0.4 },
      a(s, t) { aksiUmum(t, 0.5 + s, "ketus"); aksiWarga(t, 3, sanggul.root.position); }, c: potret(sanggul, "sedang", { sudut: 0.15 }) },
    { t: 44.7, n: "14b BARANG kebun lampu di seberang jalan, warga menoleh", w: "senja", m: "hangat", sisip: true, lebar: true, st: { L: [30, 1], tan: { kuncup: 0.3 }, lap: 0.4 },
      a(s, t) { aksiWarga(t, 3, v3(1.5, 0, -2)); }, c: cw([-3.2, 2.0, 5.2], [1.8, 1.3, -3.0], 30, [-3.1, 1.95, 5.0]) },
    // 15 "Malamnya, lampunya nambah sepuluh."
    { t: 46.04, dorong: true, n: "15a LEBAR atas: 30 -> 40 lampu", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [30, 1], tan: { kuncup: 0.4 } }, teks: [[1.62, 2.46, "40 LAMPU"]],
      a(s, t) { SK.setLampu(30 + Math.round(10 * seg(s, 1.5, 2.0)), 1); }, c: cw([-7.0, 7.5, 8.0], [1.0, 0.5, -6], 26, [-6.2, 6.6, 7.2]) },
    // 16 "Bu Sanggul ngintip semalaman. Jam dua, lampu mati. Dia ketiduran."
    { t: 48.54, n: "16a ORANG Bu Sanggul mengintip dari pagar", w: "malam", m: "malam", subjek: () => sanggul, st: { L: [40, 1], tan: { kuncup: 0.45 } },
      a(s, t) { aksiIntip(t, s * 0.5); sorot.position.set(1.1, 1.9, -0.2); sorot.intensity = 1.4; }, c: cw([0.85, 1.2, -0.75], [1.4, 1.0, 1.05], 34, [0.9, 1.2, -0.65]) },
    { t: 51.38, n: "16b LEBAR dari balik bahu: lampu padam", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [40, 1], tan: { kuncup: 0.45 } },
      a(s, t) { aksiIntip(t, 1.5); SK.setLampu(40, 1 - seg(s, 0.05, 0.2)); }, c: cw([2.35, 1.6, 2.6], [1.6, 1.2, -4], 28) },
    { t: 52.6, n: "16c ORANG gelap: Bu Sanggul ketiduran di pagar", w: "malam", m: "malam", subjek: () => sanggul, isi: 0.32, st: { L: [0, 0], tan: { kuncup: 0.45 } },
      a(s, t) { aksiIntip(t, 2.2 + s * 1.2); }, c: cw([0.85, 1.2, -0.72], [1.4, 1.0, 1.05], 40, [0.88, 1.18, -0.66]) },
    // 17 "Paginya, ayam-ayam rebutan sesuatu di tanah. Bu Sanggul nggak peduli."
    { t: 53.74, n: "17a BARANG pagi: ayam di kurungan bawah lampu", w: "pagi", m: "cerah", sisip: true, st: { tan: { kuncup: 0.5 }, ser: [0, 1] },
      a(s, t) { }, c: frontal(() => v3(0.3, 0.25, -1.55), { tinggi: 1.0, tinggi1: 0.85, yaw: 0.6, naik: 0.3, mm: 45 }) },
    { t: 55.3, n: "17b BARANG makro: serangga di tanah, ayam rebutan", w: "pagi", m: "cerah", sisip: true, st: { tan: { kuncup: 0.5 }, ser: [0, 1] }, rebut: 1,
      a(s, t) { }, c: frontal(() => v3(0.15, 0.08, -1.45), { tinggi: 0.6, yaw: 0.35, naik: 0.45, mm: 50 }) },
    { t: 57.04, n: "17c ORANG Bu Sanggul pulang menguap, tak menoleh", w: "pagi", m: "cerah", subjek: () => sanggul, lebar: true, st: { tan: { kuncup: 0.5 }, ser: [0, 1] },
      a(s, t) { sanggul.root.visible = true; Gerak.jalan(sanggul, s, { asal: [2.2, 2.35], arah: -P / 2, gaya: "santai" }); const m = seg(s, 0.3, 0.6) * (1 - seg(s, 1.0, 1.3)); ekspresi(sanggul, "ngantuk", "menguap", m); sanggul.J.kepala.rotation.x -= 0.2 * m; },
      c: (s, u) => { const r = sanggul.root.position; return { p: r.clone().add(v3(-2.3, 1.2, 0.75)), l: r.clone().add(v3(0, 0.95, 0)), mm: 32, gg: 0.1 }; } },
    // 18 "Dia nyerah. Ya udah, buang-buang listrik."
    { t: 58.4, n: "18a ORANG Bu Sanggul di lapak, kibas tangan pasrah", w: "pagi", m: "redup", subjek: () => sanggul, st: { tan: { kuncup: 0.5 }, lap: 0.3 },
      a(s, t) { aksiUmum(t, s, "pasrah"); }, c: potret(sanggul, "sedang", { sudut: 0.3 }) },
    { t: 59.9, n: "18b BARANG meteran listrik di tiang", w: "pagi", m: "redup", sisip: true, st: { tan: { kuncup: 0.5 }, lap: 0.3 },
      a(s, t) { }, c: frontal(() => v3(-1.5, 1.6, 3.9), { tinggi: 0.7, tinggi1: 0.6, yaw: P - 0.35, naik: 0.05, mm: 50 }) },
    // 19 "Musim hujan lewat. Kebun sekampung kosong."
    { t: 61.48, n: "19a LEBAR kemarau: kebun sekampung kosong", w: "pagi", m: "hangat", lebar: true, sisip: true, st: { tan: {}, tet: {}, lap: 0 },
      a(s, t) { }, c: cw([-1.2, 2.0, 2.6], [-1.6, 1.2, -4], 26, [-0.9, 2.1, 2.4]) },
    { t: 62.78, n: "19b BARANG tiang tetangga kosong", w: "pagi", m: "redup", sisip: true, st: { tan: {}, tet: {}, lap: 0 },
      a(s, t) { }, c: frontal(() => v3(-3.4, 1.15, -0.8), { tinggi: 1.6, tinggi1: 1.4, yaw: 0.4, naik: 0.05, mm: 45 }) },
    // 20 "Tapi kebun Pak Wiryo, malam-malam, bunganya mekar putih."
    { t: 64.78, dorong: true, n: "20a LEBAR atas: kebun bercahaya, tetangga gelap", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [40, 1], tan: { kuncup: 1 }, tet: {} },
      a(s, t) { }, c: cw([-7.0, 7.5, 8.0], [1.0, 0.5, -6], 26, [-6.0, 6.8, 7.0]) },
    { t: 67.0, dorong: true, n: "20b WOW bunga mekar putih", w: "malam", m: "sorot", sisip: true, st: { L: [40, 1], tan: { kuncup: 1 }, tet: {} },
      a(s, t) { SK.setTanaman({ kuncup: 1, mekar: seg(s, 0.15, 1.3) }); }, c: kamBunga(0.62) },
    // 21 "Sebulan kemudian, pasar nyari buah naga. Nggak ada."
    { t: 68.92, n: "21a LEBAR lapak kosong, warga mencari", w: "pagi", m: "hangat", lebar: true, subjek: () => sanggul, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { aksiUmum(t, s * 0.7, "angkat"); aksiWarga(t, 2, sanggul.root.position, { tunjuk: 1, u: s, e: ["heran", "heran"] }); }, c: cw([-3.4, 1.4, 1.2], [-4.85, 1.0, 3.9], 28, [-3.6, 1.4, 1.45]) },
    { t: 71.64, n: "21b BARANG keranjang kosong", w: "pagi", m: "redup", sisip: true, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { }, c: (s, u) => { const c = keranjangLapak(1); return { p: c.clone().add(v3(0.05, 0.4, -0.45)), l: c, mm: 40, gg: 0.06 }; } },
    // 22 "Pagi itu, Bu Sanggul datang bawa timbangan."
    { t: 72.72, n: "22a LEBAR Bu Sanggul menyeberang membawa timbangan ke gerbang", w: "pagi", m: "cerah", lebar: true, subjek: () => sanggul, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { aksiTimbang(t, s); wiryoGerbang(t); }, c: cw([5.9, 1.3, 4.0], [3.2, 1.0, 3.3], 26, [5.6, 1.3, 3.7], [3.2, 1.0, 2.8]) },
    { t: 74.42, n: "22b BARANG timbangan di tangan", w: "pagi", m: "cerah", sisip: true, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { aksiTimbang(t, t - 72.72); wiryoGerbang(t); }, c: frontal(() => timb.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.12, 0)), { tinggi: 0.85, yaw: 2.3, naik: 0.15, mm: 45 }) },
    // 23 BU SANGGUL "Buah dari kebun lampu... saya beli, Pak."
    { t: 75.5, n: "23a ORANG Bu Sanggul kikuk (bicara)", w: "pagi", m: "cerah", bicara: () => sanggul, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { aksiTimbang(t, t - 72.72); wiryoGerbang(t); }, c: potret(sanggul, "sedang", { sudut: 0.85 }) },
    { t: 77.45, n: "23b BARANG keranjang buah Pak Wiryo di meja", w: "pagi", m: "cerah", sisip: true, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { aksiTimbang(t, t - 72.72); wiryoGerbang(t); }, c: frontal(() => keranjW.position.clone().add(v3(0, 0.12, 0)), { tinggi: 0.75, tinggi1: 0.65, yaw: -1.3, naik: 0.4, mm: 45 }) },
    // 24 PAK WIRYO "Dua puluh ribu, Bu."
    { t: 78.8, dorong: true, n: "24a ORANG Pak Wiryo memegang buah (bicara)", w: "pagi", m: "cerah", bicara: () => wiryo, st: { tan: { buah: 1 }, tet: {}, lap: 0 }, teks: [[1.1, 2.7, "Rp20.000/kg"]],
      a(s, t) { aksiTimbang(t, 8); pasangMeja(8); aksiHarga(t, s); }, c: potret(wiryo, "sedang", { sudut: 0.55 }) },
    // 25 "Hari itu, pertama kalinya, Bu Sanggul beli tanpa nawar."
    { t: 81.52, n: "25a DUA ORANG serah uang", w: "pagi", m: "hangat", subjek: () => sanggul, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { pasangMeja(8); timb.visible = true; timb.position.copy(F8.p(-0.12, 0.72, 0.8)); timb.rotation.set(0, F8.yaw, 0); aksiBayar(t, s * 0.9); },
      c: (s, u) => ({ p: F11.p(0.05 - 0.1 * u, 1.25, 2.3), l: F11.p(0, 1.0, 0), mm: 30, gg: 0.1 }) },
    { t: 84.14, dorong: true, n: "25b ORANG Bu Sanggul kikuk, tanpa nawar", w: "pagi", m: "hangat", subjek: () => sanggul, st: { tan: { buah: 1 }, tet: {}, lap: 0 },
      a(s, t) { pasangMeja(8); aksiBayar(t, 3.0 + s * 0.3); }, c: potret(sanggul, "dekat", { sudut: -0.5 }) },
    // 26 "Konon, buah naga mau berbunga kalau malamnya pendek."
    { t: 86.76, n: "26a LEBAR malam panjang, kebun gelap", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [0, 0], tan: {}, tet: {} }, teks: [[2.08, 3.3, "MALAM PENDEK<br>= BERBUNGA"]],
      a(s, t) { }, c: cw([-0.4, 2.6, 5.8], [3.0, 1.4, -6], 24, [-0.2, 2.3, 5.3]) },
    // 27 "Lampu tengah malam motong malamnya jadi dua."
    { t: 90.1, n: "27a BARANG bohlam menyala di tengah gelap", w: "malam", m: "malam", sisip: true, st: { L: [0, 0], tan: {} }, teks: [[1.3, 2.55, "MALAM<br>JADI DUA"]],
      a(s, t) { SK.setLampu(5, seg(s, 0.2, 0.32)); }, c: lampuDekat(1, { tinggi: 1.1, tinggi1: 0.95 }) },
    // 28 "Tanamannya ngira, musimnya udah datang."
    { t: 92.7, dorong: true, n: "28a BARANG kuncup bermunculan", w: "malam", m: "malam", sisip: true, st: { L: [40, 1], tan: {} },
      a(s, t) { SK.setTanaman({ kuncup: seg(s, 0.1, 1.9) }); }, c: frontal(() => v3(1.6, 1.5, -1.7), { tinggi: 1.7, tinggi1: 1.45, yaw: P / 2, naik: 0.12, mm: 45 }) },
    // 29 "Pas panen raya, pernah cuma lima ribu sekilo. Ini, empat kali lipat."
    { t: 95.12, n: "29a KILAS panen raya: lapak, Rp5.000", w: "mendung", m: "kilas", subjek: () => sanggul, st: { tan: { buah: 1 }, tet: { buah: 1 } }, teks: [[1.7, 3.1, "Rp5.000/kg"]],
      a(s, t) { aksiLapak(t, s); }, c: (s, u) => ({ p: F12.p(-0.6, 1.4, 2.6), l: F12.p(-0.05, 1.0, 0.3), mm: 32, gg: 0.1 }) },
    { t: 98.24, dorong: true, n: "29b BARANG buah Pak Wiryo, Rp20.000 = 4×", w: "pagi", m: "cerah", sisip: true, st: { tan: { buah: 1 } }, teks: [[0.76, 1.92, "Rp20.000<br>4× LIPAT"]],
      a(s, t) { pasangMeja(9); }, c: frontal(() => keranjW.position.clone().add(v3(0, 0.12, 0)), { tinggi: 0.9, tinggi1: 0.75, yaw: 0.3, naik: 0.3, mm: 45 }) },
    // 30 "Lampunya cuma nyala empat jam."
    { t: 100.16, n: "30a BARANG bohlam menyala", w: "malam", m: "malam", sisip: true, st: MALAM, teks: [[0.82, 1.9, "4 JAM"]],
      a(s, t) { }, c: lampuDekat(2, { yaw: -0.3 }) },
    // 31 "Serangga datang sendiri, jatuh ke tanah."
    { t: 102.06, n: "31a BARANG serangga mengerubungi lampu", w: "malam", m: "malam", sisip: true, st: { L: [40, 1], tan: { mekar: 1 }, ser: [1, 0] },
      a(s, t) { }, c: lampuDekat(0, { tinggi: 1.15, yaw: 0.5, naik: -0.05 }) },
    { t: 103.36, n: "31b BARANG serangga berjatuhan di tanah", w: "malam", m: "malam", sisip: true, st: { L: [40, 1], tan: { mekar: 1 }, ser: [1, 1] },
      a(s, t) { }, c: frontal(() => v3(-0.3, 0.03, -1.95), { tinggi: 0.85, tinggi1: 0.7, yaw: -0.8, naik: 0.45, mm: 45 }) },
    // 32 "Ayamnya, sebulan nggak dibeliin dedak."
    { t: 104.72, n: "32a ORANG pagi: ayam kenyang, Pak Wiryo senyum", w: "pagi", m: "cerah", lebar: true, subjek: () => wiryo, st: { tan: { buah: 1 }, ser: [0, 1] }, rebut: 0.6, teks: [[1.3, 2.0, "DEDAK: Rp0"]],
      a(s, t) { diam(wiryo, t, [0.65, -2.35], 0); wiryo.lihat(v3(0.3, 0.2, -1.55)); ekspresi(wiryo, "senyum"); }, c: cw([0.9, 0.95, 0.15], [0.5, 0.65, -1.9], 30, [0.85, 0.92, 0.05]) },
    // 33 "Yang Pak Wiryo jual, bukan cuma buahnya. Musimnya."
    { t: 107.24, n: "33a ORANG malam: Pak Wiryo memegang buah di bawah lampu", w: "malam", m: "malam", subjek: () => wiryo, st: { L: [40, 1], tan: { mekar: 1 } },
      a(s, t) { aksiSaklar(t, 3.0 + s, { buah: true, lihat: CAM(), e: "senyum" }); }, c: potret(wiryo, "sedang", { sudut: -0.25 }) },
    { t: 109.6, dorong: true, n: "33b AKHIR push-in: senyum ke kamera", w: "malam", m: "malam", subjek: () => wiryo, st: { L: [40, 1], tan: { mekar: 1 } }, teks: [[0.1, 2.0, "MUSIMNYA."]],
      a(s, t) { aksiSaklar(t, 4.0 + s, { buah: true, lihat: CAM(), e: "hangat" }); }, c: potret(wiryo, "dekat", { sudut: -0.15 }) },
    // 34 LOOP: kembali ke awal hook (gelap, belum menyala)
    { t: 111.8, n: "34a LOOP kembali ke hook", w: "malam", m: "malam", lebar: true, sisip: true, st: { L: [0, 1], tan: { mekar: 1 } },
      a(s, t) { aksiSaklar(t, 1.4); }, c: cw([2.3, 0.85, 3.4], [1.1, 1.45, -4.0], 24) }
  ];
  const DUR = 112.2;
  SHOT.forEach((sh) => { if (sh.w === "malam" && sh.isi == null) sh.isi = 0.4; });

  // ---------------- lapis bersama: lip-sync dari VO (hanya penutur dialog) + gerak kamera pelan ----------------
  const KATA = window.KATA_NAGA, BARIS = []; KATA.forEach((k) => { const b = BARIS[BARIS.length - 1]; if (b && b.no === k[3]) { b.t1 = k[2]; b.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa: k[4] }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_NAGA }), PENUTUR = [[sanggul, "Bu Sanggul"], [wiryo, "Pak Wiryo"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.05; } };
    if (sh.tanpaZoom) return;
    if (sh.dorong) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.08 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };
    else sh.c = (s, u) => { const c = c0(s, u), d = c.p.clone().sub(c.l), sm = v3(d.z, 0, -d.x).normalize().multiplyScalar(0.035 * d.length() * (ss(u) - 0.5)); c.p.add(sm); return c; };
  });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}.ov.judul{font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:900;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.9),0 0 .35em rgba(0,0,0,.5)}.ov.judul.atas{top:36%!important;bottom:auto!important}"; document.head.appendChild(css);

  // ---------------- keadaan dunia per shot ----------------
  let kTan = "", kTet = "", kLap = -1;
  K.mulai({
    nama: "LampuBuahNaga", DUR, SHOT, BENDA,
    GRADE: { cerah: { sat: 1.05, kon: 1.03, suhu: 0.04, exp: 1, vig: 0.2 }, hangat: { sat: 1.0, kon: 1.03, suhu: 0.09, exp: 1.02, vig: 0.22 }, mendung: { sat: 0.82, kon: 1.02, suhu: -0.03, exp: 0.95, vig: 0.3 },
      malam: { sat: 0.98, kon: 1.06, suhu: -0.03, exp: 1.0, vig: 0.32 }, redup: { sat: 0.8, kon: 1.04, suhu: -0.02, exp: 0.94, vig: 0.34 }, sorot: { sat: 1.05, kon: 1.08, suhu: -0.01, exp: 1.04, vig: 0.38 } },
    env: ["pagi", "senja", "malam", "mendung"], KATA,
    KUNING: new Set(["LAMPU", "LAMPUNYA", "NAGA", "HUJAN", "JATUH", "TENGKULAK", "KAKTUS", "TIGA", "PULUH", "SEPULUH", "DUA", "KANDANG", "GELAP", "SENYUM", "NAMBAH", "MATI", "KETIDURAN", "KOSONG", "MEKAR", "PUTIH", "TIMBANGAN", "RIBU", "NAWAR", "PENDEK", "MOTONG", "LIMA", "EMPAT", "SERANGGA", "DEDAK", "MUSIMNYA", "LISTRIK"]),
    reset(t, sh) {
      const st = sh.st || {};
      SK.setMalam(sh.w === "malam" ? 1 : sh.w === "senja" ? 0.3 : 0);
      SK.setLampu(st.L ? st.L[0] : 0, st.L ? st.L[1] : 1);
      const tn = JSON.stringify(st.tan || {}); if (tn !== kTan) { SK.setTanaman(st.tan || {}); kTan = tn; }
      const te = JSON.stringify(st.tet || {}); if (te !== kTet) { SK.setTetangga(st.tet || {}); kTet = te; }
      const lp = st.lap == null ? 1 : st.lap; if (lp !== kLap) { SK.setLapak(lp); kLap = lp; }
      SK.setSerangga(st.ser ? st.ser[0] : 1, st.ser ? st.ser[1] : 0);
      SK.kurungan.forEach((c) => (c.visible = true)); SK.ayam.forEach((a, i) => { a.root.visible = true; a.root.position.copy(AYAM0[i]); });
      SK.timbangan.visible = true; sorot.intensity = 0; uang.scale.setScalar(1);
      for (const k of K.TOKOH) k.st.bicara = 0;
    },
    setelahAksi(t, sh) { SK.update(t); if (sh.rebut) rebutan(t, sh.rebut); if (sh.n.startsWith("20b") || sh.n.startsWith("28a")) kTan = "*"; },
    awal: 0.4
  });
})();
