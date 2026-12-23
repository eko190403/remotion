/* GERAK "PENALTI TARKAM" (22 Des 2026) — window.GerakPenalti. Deterministik dari detik s. Pakai GerakBola (Kiper Diam) untuk tendang/terbang/lintas/peluk/tiup.
   jalanNenek(k, t, s, o)      jalan pelan jinjit, badan bungkuk, tangan di punggung, mata ke kiper. o: { asal:[x,z], arah, v }
   lioPenalti(k, t, s, o)      jalan nenek dari jarak o.jarak lalu menyambung ke tendangan KAKI KIRI (cermin GerakBola.tendang). Bola tersentuh di s = o.tSentuh (dikembalikan)
   kiperDuluan(k, t, s, o)     kiper loncat ke sisi o.sisi; s = 0 saat menjejak (sebelum bola ditendang)
   rekam(k, t, s, o, hp)       berdiri/duduk sambil mengangkat HP ke depan wajah (tangan kanan); o.ejek: tangan kiri menirukan orang nyebrang
   selebrasi(k, t, s, o)       lari kecil, lompat-putar 180°, mendarat kaki lebar, tangan terbuka ke bawah-samping, dada membusung
   gemetar(k, t, s, o)         melangkah pelan ke bola dengan lutut gemetar
   turunPeluit(k, t, s, o, peluit)  peluit di mulut, lalu diturunkan + angkat bahu */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GB = GerakBola, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const NENEK = { v: 0.34, siklus: 0.92, ayunLengan: 0, bob: 0.022, goyang: 0.034, condong: 0.42, angkat: 0.055, lebar: 0.09, kepalaAngguk: 0.035, kepalaTunduk: 0.3, tumit: -0.12, sikuDasar: 0.3 };
  const tanganPunggung = (p, w) => { p.lenganL[0] = lerp(p.lenganL[0], 0.62, w); p.lenganL[2] = lerp(p.lenganL[2], 0.3, w); p.lenganR[0] = lerp(p.lenganR[0], 0.62, w); p.lenganR[2] = lerp(p.lenganR[2], -0.3, w); p.sikuL[0] = lerp(p.sikuL[0], -1.45, w); p.sikuR[0] = lerp(p.sikuR[0], -1.45, w); };
  function jalanNenek(k, t, s, o) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, Object.assign({}, NENEK, o.gaya || {})), G = Gerak.gayaJalan(oo), S = Gerak.keadaanJalan(Math.max(0, s), G);
    tanganPunggung(S.pose, 1); Gerak.terapkan(k, S, Object.assign({}, oo, { asal: o.asal, arah: o.arah }));
    k.tangan("L", "santai", "buka", 0.3); k.tangan("R", "santai", "buka", 0.3); if (o.lihat) k.lihat(o.lihat); return S;
  }
  // tendangan kaki kiri = tendangan kanan GerakBola dicerminkan di sumbu x lokal tokoh
  function tendangKiri(k, t, s, o) { const S = GB.tendang(k, t, s, o); k.root.scale.x = -Math.abs(k.root.scale.x); k.root.updateMatrixWorld(true); return S; }
  // nomor punggung ikut dibalik saat tokoh dicerminkan, supaya tetap terbaca "10"
  function nomorIkut(k) { const d = k.J.dada || k.J.perut, sg = Math.sign(k.root.scale.x) || 1; d.children.forEach((m) => { if (m.name === "nomor punggung") m.scale.x = Math.abs(m.scale.x) * sg; }); }
  function lioPenalti(k, t, s, o) {
    const b = o.bola, ar = o.arah == null ? P : o.arah, d = new V(Math.sin(ar), 0, Math.cos(ar)), jarak = o.jarak || 4.2, sk = Gerak.ukuranK(k, {}).skalaKaki, v = NENEK.v * sk;
    const zSambung = 1.75, tJalan = (jarak - zSambung) / v, s0 = 0.55, blend = 0.3; // tendangan GerakBola: badan di ±1,75 m belakang bola pada s ±0,55
    const asal = [b.x - d.x * jarak, b.z - d.z * jarak], kiri = () => tendangKiri(k, t, s - tJalan + s0, { bola: b, arah: ar + 0.3, ke: o.ke }), jalan = () => { k.root.scale.x = Math.abs(k.root.scale.x); jalanNenek(k, t, s, { asal, arah: ar, lihat: o.lihat }); };
    GB.sambung(k, s - tJalan, blend, jalan, kiri); if (s - tJalan < blend && s > tJalan) k.root.scale.x = -Math.abs(k.root.scale.x);
    nomorIkut(k); return tJalan - s0 + GB.T_TENDANG;
  }
  function kiperDuluan(k, t, s, o) { k.root.scale.x = Math.abs(k.root.scale.x); return GB.terbang(k, t, s, { x0: o.x0 || 0, z: o.z || 0.3, sisi: o.sisi || 1, bola: o.bola || new V((o.sisi || 1) * 1.6, 1.0, 0.3) }); }
  function rekam(k, t, s, o, hp) {
    if (o.duduk) Gerak.duduk(k, t + 5, { kursi: o.asal, arah: o.arah, dudukY: o.dudukY || 0.48, tDuduk: -5 }); else Gerak.diam(k, t, { asal: o.asal, arah: o.arah });
    k.root.updateMatrixWorld(true); const R = k.U.kepalaR || 0.2, w = ss(s / 0.35), hd = new V(Math.sin(o.arah), 0, Math.cos(o.arah)), sp = new V(Math.cos(o.arah), 0, -Math.sin(o.arah));
    const kep = k.J.tengkorak.localToWorld(new V(0, 0, 0)), titik = kep.clone().addScaledVector(hd, R * 2.4 + 0.34).addScaledVector(sp, -0.24).add(new V(0, -0.2, 0)), siku = kep.clone().addScaledVector(sp, -0.35).add(new V(0, -0.45, 0));
    k.st.tembus = true; TanganX.telapak(k, "R", titik, hd.clone().multiplyScalar(-1).add(new V(0, 0.2, 0)), new V(0, 1, 0), siku, w); k.tangan("R", "santai", "genggam", w); k.st.tembus = false;
    if (o.ejek) { const u = Math.sin(t * 7); k.ik("tanganL", kep.clone().addScaledVector(sp, 0.32 + 0.06 * u).addScaledVector(hd, 0.25).add(new V(0, -0.35 + 0.05 * Math.abs(u), 0)), kep.clone().addScaledVector(sp, 0.6).add(new V(0, -0.7, 0))); k.tangan("L", "santai", "tunjuk", 1); }
    if (hp) { k.root.updateMatrixWorld(true); const p = k.posisi("tanganR"); hp.visible = true; hp.position.copy(p).addScaledVector(hd, 0.03).add(new V(0, 0.07, 0)); hp.lookAt(p.clone().addScaledVector(hd, -2)); hp.rotateY(P); }
    if (o.lihat) k.lihat(o.lihat);
  }
  function selebrasi(k, t, s, o) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, {}), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, oo)), p = S.pose, a0 = o.arah || 0;
    const naik = ss((s - 0.2) / 0.1), tinggi = Math.sin(cl((s - 0.28) / 0.64, 0, 1) * P) * 0.78, putar = ss((s - 0.3) / 0.55) * P, darat = ss((s - 0.92) / 0.1), jongkok = Math.exp(-Math.pow((s - 0.96) / 0.07, 2)) * 0.16 + 0.1 * Math.exp(-Math.pow((s - 0.22) / 0.06, 2));
    const lebar = lerp(oo.lebarDiam, 0.3, darat); S.kaki.L.x = lebar; S.kaki.R.x = -lebar; if (tinggi > 0.02) { S.kaki.L.y = S.kaki.R.y = tinggi * 0.4; S.kaki.L.pitch = S.kaki.R.pitch = -0.45; }
    p.pinggulP[1] += tinggi - jongkok; p.dada[0] -= 0.25 * darat; p.kepala[0] -= 0.25 * darat;
    const buka = darat; p.lenganL = [lerp(1.2, 0.1, buka) * naik + 0.05, 0, lerp(0.2, 0.75, buka)]; p.lenganR = [lerp(1.2, 0.1, buka) * naik + 0.05, 0, -lerp(0.2, 0.75, buka)]; p.sikuL[0] = -0.15; p.sikuR[0] = -0.15;
    Gerak.terapkan(k, S, { asal: o.asal, arah: a0 + putar }); k.tangan("L", "santai", "buka", 1); k.tangan("R", "santai", "buka", 1); return S;
  }
  function gemetar(k, t, s, o) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, { gaya: "lesu", v: 0.3, siklus: 1.35 }), G = Gerak.gayaJalan(oo), S = Gerak.keadaanJalan(Math.max(0, s), G), g = Math.sin(t * 58) * 0.022 + Math.sin(t * 41) * 0.012;
    S.kaki.L.x += g; S.kaki.R.x -= g; S.pose.pinggulP[1] -= 0.04 + Math.abs(g) * 0.6; S.pose.pinggul[2] += g * 2; S.pose.lenganL[2] += 0.12; S.pose.lenganR[2] -= 0.12; S.pose.sikuL[0] -= 0.6; S.pose.sikuR[0] -= 0.6;
    Gerak.terapkan(k, S, Object.assign({}, oo, { asal: o.asal, arah: o.arah })); k.tangan("L", "santai", "genggam", 0.8); k.tangan("R", "santai", "genggam", 0.8); if (o.lihat) k.lihat(o.lihat); return S;
  }
  function turunPeluit(k, t, s, o, peluit) {
    const u = s < 0.9 ? s : Math.max(0, 0.9 - (s - 0.9) * 1.6); GB.tiup(k, t, u, { asal: o.asal, arah: o.arah }, peluit);
    const b = ss((s - 1.2) / 0.25) * (1 - ss((s - 1.9) / 0.3)); k.J.bahuL.position.y += 0.06 * b; k.J.bahuR.position.y += 0.06 * b; k.J.kepala.rotation.z += 0.12 * b; k.root.updateMatrixWorld(true);
    if (peluit) { const m = k.J.tengkorak.localToWorld(new V(0, -(k.U.kepalaR || 0.2) * 0.36, (k.U.kepalaR || 0.2) * 1.05)), w = ss(u / 0.3), dada = k.J.dada.localToWorld(new V(0, 0.12, 0.13)); peluit.visible = true; peluit.position.copy(dada.lerp(m, w)); }
  }
  window.GerakPenalti = { NENEK, nomorIkut, jalanNenek, tendangKiri, lioPenalti, kiperDuluan, rekam, selebrasi, gemetar, turunPeluit };
})();
