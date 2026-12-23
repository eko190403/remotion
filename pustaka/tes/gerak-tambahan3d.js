// ==========================================================================
// GERAK-TAMBAHAN3D.JS — gerak tambahan untuk Rig3D (pustaka bersama). Pasang setelah gerak3d.js.
// Semua deterministik: bobot/waktu diberikan adegan (aman untuk seek/render).
//
//   GerakX.jongkokRaih(k, t, { asal, arah, turun:0..1, target:V|null, raih:0..1, s:"R"|"L", bentuk, lihat:V|null })
//        bungkuk + lutut menekuk (kaki terkunci), tangan s meraih target (IK). turun 1 = jongkok dalam.
//   GerakX.pegang(k, s, obj, { geser:[x,y,z], putar:[x,y,z] })   tempel benda ke telapak tangan s (panggil SETELAH pose)
//   GerakX.endap(k, t, { asal, arah, tengok:0..1 })              mengendap-endap: bungkuk, lutut tekuk, tangan "cakar kucing", kepala menengok kiri-kanan
//   GerakX.panas(k, t, { asal, arah })                           jalan berjinjit cepat di aspal panas, lengan mengibas
//   GerakX.dudukLesu(k, t, { kursi, arah, dudukY, lesu:0..1, tengok })   duduk lunglai, siku di lutut, kepala tertunduk
//   GerakX.tanganDiRok(k, w, { d, az })   tokoh berrok duduk: telapak rebah di permukaan rok (dudukLesu memakainya otomatis)
//   GerakX.gestur(k, t, nama, w, { asal, arah, u })              di atas berdiri-bernapas. nama: garuk | pelipis | bahu | melongo. w = bobot 0..1, u = detik sejak mulai (ritme), s = tangan (garuk/pelipis)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const G0 = Gerak;
  const keDuniaF = (o) => { const a = o.asal || [0, 0], r = o.arah || 0, c = Math.cos(r), s = Math.sin(r); return (x, y, z) => new V(a[0] + x * c + z * s, y, a[1] - x * s + z * c); };

  // ---------- JONGKOK + RAIH ----------
  function jongkokRaih(k, t, o) {
    o = o || {}; G0.resetBahu(k); const w = ss(o.turun || 0), s = o.s || "R", sx = s === "L" ? 1 : -1, keDunia = keDuniaF(o);
    const oo = G0.ukuranK(k, o), S = G0.keadaanDiam(t, oo), P = S.pose, dy = 0.36 * w;
    P.pinggulP[1] -= dy; P.pinggulP[2] -= 0.13 * w;
    P.perut[0] += 0.55 * w; P.dada[0] += 0.22 * w; P.kepala[0] -= 0.25 * w;
    P.lenganL[0] -= 0.35 * w; P.lenganR[0] -= 0.35 * w; P.sikuL[0] -= 0.3 * w; P.sikuR[0] -= 0.3 * w;
    const LD = oo.lebarDiam; S.kaki.L.x = LD + 0.04 * w; S.kaki.R.x = -LD - 0.04 * w; S.kaki.L.yaw = 0.1 + 0.25 * w; S.kaki.R.yaw = -0.1 - 0.25 * w;
    S.poleKaki = { L: [0.35 * w, 0.5, 1.2], R: [-0.35 * w, 0.5, 1.2] };
    G0.terapkan(k, S, o);
    const r = ss(o.raih || 0);
    if (o.target && r > 0) {
      const cur = k.posisi("tangan" + s), tg = cur.lerp(o.target, r);
      k.ik("tangan" + s, tg, keDunia(sx * 0.75, k.posisi("bahu" + s).y - 0.1, -0.5));
      k.ratakan("tangan" + s, 0.9 * r, 0, 0); k.tangan(s, "santai", o.bentuk || "cubit", r);
    } else k.tangan(s, "santai");
    k.tangan(s === "L" ? "R" : "L", "santai");
    if (o.lihat) k.lihat(o.lihat);
    G0.jagaLantai(k); return S;
  }
  // ---------- PEGANG BENDA ----------
  const _q = new T3.Quaternion(), _e = new T3.Euler();
  function pegang(k, s, obj, o) {
    o = o || {}; const tg = k.J["tangan" + s]; tg.updateWorldMatrix(true, false);
    const g = o.geser || [0, -0.075, 0.025]; obj.position.copy(tg.localToWorld(new V(g[0], g[1], g[2])));
    tg.getWorldQuaternion(obj.quaternion); const p = o.putar || [0, 0, 0]; obj.quaternion.multiply(_q.setFromEuler(_e.set(p[0], p[1], p[2])));
    obj.updateMatrixWorld(true);
  }
  // ---------- MENGENDAP ----------
  G0.GAYA_JALAN.endap = { v: 0.3, siklus: 1.5, ayunLengan: 0.05, bob: 0.018, turun: 0.11, goyang: 0.03, condong: 0.42, angkat: 0.11, lebar: 0.11, kepalaAngguk: 0.01, kepalaTunduk: -0.32, bahuTurun: 0.06 };
  function endap(k, t, o) {
    o = o || {}; G0.resetBahu(k); const oo = G0.ukuranK(k, Object.assign({ gaya: "endap" }, o)), S = G0.keadaanJalan(t, G0.gayaJalan(oo)), P = S.pose;
    const ph = (2 * PI * t) / 1.5;
    P.lenganL = [-0.85 + 0.06 * Math.sin(ph), 0, 0.28]; P.lenganR = [-0.85 - 0.06 * Math.sin(ph), 0, -0.28];
    P.sikuL = [-1.55, 0, 0]; P.sikuR = [-1.55, 0, 0]; P.tanganL = [0.75, 0, 0]; P.tanganR = [0.75, 0, 0];
    const tg = o.tengok == null ? 1 : o.tengok, yaw = tg * (Math.sin(t * 1.9) * 0.55 + Math.sin(t * 4.1) * 0.08);
    P.kepala[1] += yaw; P.leher[1] += yaw * 0.3; P.dada[1] += yaw * 0.15;
    G0.terapkan(k, S, oo); k.tangan("L", "santai", "cubit", 0.6); k.tangan("R", "santai", "cubit", 0.6);
    k.st.kepalaYaw = yaw; return S;
  }
  // ---------- JINJIT DI ASPAL PANAS ----------
  G0.GAYA_JALAN.panas = { v: 0.55, siklus: 0.42, stance: 0.34, tumit: -0.3, ayunLengan: 0.2, bob: 0.05, geserBob: 0.15, goyang: 0.03, condong: 0.06, angkat: 0.17, lebar: 0.1, kepalaAngguk: 0.05, sikuDasar: 1.0 };
  function panas(k, t, o) {
    o = o || {}; G0.resetBahu(k); const oo = G0.ukuranK(k, Object.assign({ gaya: "panas" }, o)), S = G0.keadaanJalan(t, G0.gayaJalan(oo)), P = S.pose, ph = (2 * PI * t) / 0.42;
    for (const s of ["L", "R"]) if (S.kaki[s].menapak) S.kaki[s].pitch = Math.max(S.kaki[s].pitch, 0.5);   // tumit tak pernah menyentuh aspal
    P.lenganL = [-0.25 + 0.3 * Math.sin(ph), 0, 0.85 + 0.25 * Math.sin(ph * 2)]; P.lenganR = [-0.25 - 0.3 * Math.sin(ph), 0, -0.85 - 0.25 * Math.sin(ph * 2 + 1)];
    P.sikuL[0] = -0.9; P.sikuR[0] = -0.9; P.kepala[2] += 0.08 * Math.sin(ph);
    G0.terapkan(k, S, oo); k.tangan("L", "buka"); k.tangan("R", "buka"); return S;
  }
  // ---------- TANGAN DI PANGKUAN BERROK ----------
  // Titik permukaan rok saat duduk (rumus kubah sama dengan rig3d.js): d 0 pinggang..1 lantai, az = sudut dari depan (+ = kiri tokoh)
  function permukaanRok(k, d, az) {
    const RK = k.U.rok, dz = RK.dalam || 0.85, J = k.J.pinggul; J.updateWorldMatrix(true, false);
    const hH = Math.max(0.05, new V().setFromMatrixPosition(J.matrixWorld).y - (k.st.lantai || 0) - 0.004), r0 = RK.rAtas * 0.86, rD = r0 + (RK.rAtas + 0.25 - r0) * Math.sin(d * PI / 2), cz = Math.cos(az);
    return new V(Math.sin(az) * rD, 0.05 - (hH + 0.05) * (1 - Math.cos(d * PI / 2)) + Math.sin(d * PI) * 0.035, cz * rD * (cz > 0 ? 1 + 0.35 * d * cz : 1 + 0.1 * d * cz));
  }
  // kedua telapak rebah di atas rok, tidak tembus. Perlu tangan3d.js. w 0..1
  function tanganDiRok(k, w, o) {
    o = o || {}; if (w <= 0 || !k.U.rok) return; k.root.updateMatrixWorld(true); const J = k.J.pinggul, d = o.d || 0.36, az = o.az || 0.5, e = 0.02;
    for (const [s, sx] of [["L", 1], ["R", -1]]) {
      const p = permukaanRok(k, d, sx * az), td = permukaanRok(k, d + e, sx * az).sub(p), ta = permukaanRok(k, d, sx * az + e).sub(p), n = new V().crossVectors(ta, td).normalize(); if (n.y < 0) n.negate();
      const jari = td.normalize().addScaledVector(ta.normalize(), -sx * 0.35).normalize(), pg = p.clone().addScaledVector(n, 0.042);
      TanganX.telapak(k, s, J.localToWorld(pg), n.clone().negate().transformDirection(J.matrixWorld), jari.transformDirection(J.matrixWorld), k.root.localToWorld(new V(sx * 0.8, 0.75, -0.25)), w);
      k.tangan(s, "santai", { jari: [0.16, 0.18, 0.2, 0.22], jempol: 0.15, sebar: 0.15 }, w);
    }
  }
  // ---------- DUDUK LESU ----------
  function dudukLesu(k, t, o) {
    o = o || {}; const lesu = o.lesu == null ? 1 : o.lesu;
    G0.duduk(k, t, { kursi: o.kursi, arah: o.arah, dudukY: o.dudukY, tDuduk: -10 });
    const J = k.J; J.perut.rotation.x += 0.2 * lesu; J.dada.rotation.x += 0.1 * lesu; J.kepala.rotation.x += 0.2 * lesu; J.leher.rotation.x += 0.05 * lesu;
    J.kepala.rotation.y += o.tengok || 0;
    k.root.updateMatrixWorld(true);
    if (k.U.rok) tanganDiRok(k, 1); else for (const [s, sx] of [["L", 1], ["R", -1]]) {   // tangan terkulai di atas lutut
      const lt = k.posisi("lutut" + s), tg = lt.clone().add(new V(0, 0.05, 0)).add(new V(-sx * 0.04, 0, 0.06).applyQuaternion(k.root.quaternion));
      const bebas = k.posisi("tangan" + s); k.ik("tangan" + s, bebas.lerp(tg, 0.35 + 0.65 * lesu), k.root.localToWorld(new V(sx * 0.6, 0.4, -0.2)));
      k.tangan(s, "santai");
    }
    G0.jagaLantai(k); return { lesu };
  }
  // ---------- GESTUR DI ATAS BERDIRI ----------
  function gestur(k, t, nama, w, o) {
    o = o || {}; G0.resetBahu(k); w = ss(w); const oo = G0.ukuranK(k, o), S = G0.keadaanDiam(t, oo), P = S.pose, u = o.u || 0, R = k.U.kepalaR;
    if (nama === "bahu") {
      S.bahuNaik += 0.055 * w; P.lenganL = [-0.45 * w + 0.05, 0, 0.1 + 0.32 * w]; P.lenganR = [-0.45 * w + 0.05, 0, -0.1 - 0.32 * w];
      P.sikuL[0] = -0.18 - 1.1 * w; P.sikuR[0] = -0.18 - 1.1 * w; P.tanganL = [0, 0.15, 1.2 * w]; P.tanganR = [0, -0.15, -1.2 * w];
      P.kepala[2] += 0.2 * w; P.kepala[0] -= 0.05 * w; P.dada[0] -= 0.05 * w;
    }
    if (nama === "melongo") { P.perut[0] += 0.1 * w; P.leher[0] += 0.28 * w; P.kepala[0] -= 0.18 * w; P.lenganL[2] += 0.15 * w; P.lenganR[2] -= 0.15 * w; P.sikuL[0] += 0.1 * w; P.sikuR[0] += 0.1 * w; P.pinggulP[1] -= 0.02 * w; }
    if (nama === "garuk") { P.kepala[2] += (o.s === "L" ? -0.16 : 0.16) * w; P.kepala[0] += 0.05 * w; P.dada[2] += 0.04 * w; }
    if (nama === "pelipis") { P.kepala[2] -= 0.1 * w; P.kepala[1] -= 0.08 * w; }
    G0.terapkan(k, S, oo);
    const kp = k.J.tengkorak, sg = o.s || "R", sxR = sg === "L" ? 1 : -1, sl = sg === "L" ? "R" : "L";
    if (nama === "garuk" || nama === "pelipis") {
      kp.updateWorldMatrix(true, false);
      const lok = nama === "garuk" ? new V(sxR * R * 1.08, R * 0.46 + 0.025 * Math.sin(u * 26), R * 0.02) : new V(sxR * R * 1.02, R * 0.18 + 0.022 * Math.max(0, Math.sin(u * 13)), R * 0.38);
      const tg = kp.localToWorld(lok), bebas = k.posisi("tangan" + sg);
      k.ik("tangan" + sg, bebas.lerp(tg, w), k.root.localToWorld(new V(sxR * 0.75, nama === "garuk" ? 1.7 : 0.9, nama === "garuk" ? 0.1 : -0.3)));
      if (nama === "pelipis") k.ratakan("tangan" + sg, -1.2 * w, -sxR * 0.6 * w, 0);
      k.tangan(sg, "santai", nama === "garuk" ? "cubit" : "tunjuk", w); if (!o.bebasLain) k.tangan(sl, "santai");
    } else if (nama === "bahu" || nama === "melongo") { k.tangan("L", "santai", "buka", w); k.tangan("R", "santai", "buka", w); }
    G0.jagaLantai(k); return S;
  }
  window.GerakX = { tanganDiRok, permukaanRok, jongkokRaih, pegang, endap, panas, dudukLesu, gestur };
})();
