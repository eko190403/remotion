/* GERAK "SEPATU KUNING" (23 Des 2026) — GerakSepatu.buat(K) -> GS.*  (pasang setelah gerak-jalan.js + gerak-alpukat.js + ../Air Hujan/gerak-hujan.js)
   Semua fungsi GerakHujan ikut tersedia (diri, tulis, sodorUang, semangat, rentang, ngakakTunjuk, jinjingCool, ...).
   Deterministik: t = waktu global, u = detik sejak aksi mulai. Lokal tokoh: +z maju, +x = KIRI tokoh. o = { asal:[x,z], arah, naik }
     pegang2(k, S)                          dua tangan memegang sepatu S (tumit & ujung) di posisinya sekarang
     pamerSepatu(k,t,u,o,{sepatu,miring})   sepatu diangkat ke dada, solnya diputar ke kamera (miring 0..1)
     olesKrim(k,t,u,o,{sepatu,sikat,k})     kiri memegang tumit, kanan menyikat sol dengan sikat gigi; sepatu.krim = k
     bungkus(k,t,u,o,{sepatu,k})            kanan melilitkan plastik memutari sepatu; sepatu.plastik = k
     taruhSepatu(k,t,u,o,{sepatu,ke,ry,turun})  dua tangan membawa sepatu dari dada ke titik ke (dunia), lalu melepas (0..1,1 dtk)
     naikTangga(k,t,u,{tangga,dari,ke,dur}) memanjat tangga (badan menghadap tangga, tangan bergantian di ibu tangga)
     diTangga(k,t,u,{tangga,tinggi,sepatu,ke,ry})  berdiri di anak tangga, kiri memegang ibu tangga, kanan menaruh sepatu di genteng
     bukaLemari(k,t,u,o,{lemari})           dua tangan menarik gagang, pintu terbuka (0–1,2 dtk), lalu tangan turun
     payungi(k,t,o,{payung,jalan,sisi})     memegang payung terbuka tinggi (sisi "L" = memayungi orang di kiri)
     jahit(k,t,u,{kursi,arah,dudukY,sepatu,jarum})  duduk di bangku pendek, kiri memegang sepatu, kanan menarik jarum
     pikulKarung(k,t,o,{karung,jalan})      karung di bahu kanan, tangan kanan memegang ujungnya
     hitungUang(k,t,u,o,{uang})             uang di tangan kiri, jempol kanan menghitung
     angkatUang(k,t,u,o,{uang})             mengacungkan uang tinggi sambil melambai ("war mesen")
     peleset(k,t,u,o,{tumpukan})            terpeleset (Gerak.terpeleset) sambil sepatu di tangan terlempar */
(() => {
  "use strict";
  function buat(K) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { cl, ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const GH = GerakHujan.buat(K), { ada, cekam, jari, pas, genggam, tempelGagang, tg } = GH;
    const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1);
    const yaw = (k) => Math.atan2(maju(k).x, maju(k).z), tlp = (k, s) => k.J["tangan" + s].getObjectByName("telapak" + s);
    const lihat = (k, p) => { if (k.lihat) k.lihat(p); };
    // orientasi sepatu: ujung (+Z sepatu) mengarah ke d, lalu diputar di sumbu panjangnya (guling, +: sol ke depan tokoh)
    const arahkan = (S, d, guling, k) => { const q = new T3.Quaternion().setFromUnitVectors(v3(0, 0, 1), d.clone().normalize()); S.quaternion.copy(q); if (guling) S.rotateZ(guling); S.updateMatrixWorld(true); };

    function pegang2(k, S, w) {
      S.updateMatrixWorld(true); const c = S.localToWorld(v3(0, 0.05, 0)), tm = S.localToWorld(v3(0, 0.06, -0.125)), uj = S.localToWorld(v3(0, 0.035, 0.115)), kiri = aL(k, 1, 0, 0);
      const [pL, pR] = tm.clone().sub(c).dot(kiri) > 0 ? [tm, uj] : [uj, tm];
      for (const [s, p] of [["L", pL], ["R", pR]]) { const n = c.clone().sub(p).normalize(), j = v3(0, 1, 0).addScaledVector(n, -n.y).normalize().lerp(maju(k), 0.3).normalize(); cekam(k, s, p, n, j, 0.004, 0.05, w == null ? 1 : w); jari(k, s, 0.5, 0.7, 0.4); }
    }
    // ---------- pamer sepatu ----------
    function pamerSepatu(k, t, u, o, q) {
      const w = ss(u / 0.5), m = q.miring == null ? ss((u - 0.4) / 0.6) : q.miring; GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.12; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), S = q.sepatu; S.visible = true; S.position.copy(lok(k, 0, lerp(y - 0.42, y - 0.1, w), lerp(0.22, 0.3, w)));
      arahkan(S, aL(k, -1, 0, 0), -1.25 * m, k); pegang2(k, S, 1); lihat(k, S.position);
    }
    // ---------- oles krim ----------
    function olesKrim(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.16; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), S = q.sepatu, c = lok(k, 0.04, y - 0.4, 0.3); S.visible = true; S.position.copy(c); arahkan(S, aL(k, -1, 0, 0), -0.35, k);
      if (q.k != null) S.userData.set({ krim: q.k });
      const tm = S.localToWorld(v3(0, 0.06, -0.125)), nL = aL(k, -1, 0, 0); cekam(k, "L", tm, nL, v3(0, 1, 0).addScaledVector(maju(k), 0.4), 0.004, 0.05); jari(k, "L", 0.6, 0.8, 0.4);
      const sk = S.localToWorld(v3(0, 0.016, 0)).add(aL(k, 0.07 * Math.sin(u * 9), 0, 0)).addScaledVector(S.localToWorld(v3(1, 0, 0)).sub(S.localToWorld(v3(0, 0, 0))).normalize(), 0);
      let sisiDepan = S.localToWorld(v3(-0.06, 0.016, 0)).sub(S.localToWorld(v3(0, 0.016, 0))).normalize(); if (sisiDepan.dot(maju(k)) < 0) sisiDepan.negate(); sisiDepan.y = 0; sisiDepan.normalize(); const tujuan = sk.clone().addScaledVector(sisiDepan, 0.058);
      const X = aL(k, 1, 0, 0), Yb = sisiDepan.clone(), Z = v3(0, 0, 0).crossVectors(X, Yb).normalize(), B = q.sikat;
      const asal = tujuan.clone().addScaledVector(X, -0.055).addScaledVector(Yb, 0.02), grip = asal.clone().addScaledVector(X, -0.045);
      genggam(k, "R", grip, X, Yb.clone().negate().add(v3(0, -0.6, 0)).normalize(), 1); k.tangan("R", "santai", "genggam", 1);
      if (B) { B.visible = true; B.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X, Yb, Z)); B.position.copy(asal); B.updateMatrixWorld(true); }
      lihat(k, tujuan); return tujuan;
    }
    // ---------- bungkus plastik ----------
    function bungkus(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.14; Q.kepala[0] += 0.28; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), S = q.sepatu, c = lok(k, 0.05, y - 0.38, 0.3); S.visible = true; S.position.copy(c); arahkan(S, aL(k, -1, 0, 0), 0, k);
      S.userData.set({ plastik: q.k == null ? ss(u / 2.4) : q.k });
      const tm = S.localToWorld(v3(0, 0.06, -0.13)); cekam(k, "L", tm, aL(k, -1, 0, 0), v3(0, 1, 0).addScaledVector(maju(k), 0.4), 0.004, 0.05); jari(k, "L", 0.6, 0.8, 0.4);
      const a = u * 6, pc = S.localToWorld(v3(0, 0.05, 0.03)), r = 0.1, p = pc.clone().add(v3(0, Math.cos(a) * r, 0)).addScaledVector(maju(k), Math.sin(a) * r * 0.9);
      cekam(k, "R", p, pc.clone().sub(p).normalize(), aL(k, 1, 0, 0), 0.01, 0.05); jari(k, "R", 0.4, 0.6, 0.3); lihat(k, pc);
    }
    // ---------- taruh sepatu ----------
    function taruhSepatu(k, t, u, o, q) {
      const r = ss(u / 0.8), lep = ss((u - 0.85) / 0.3), S = q.sepatu, ke = q.ke.clone(), turun = q.turun || 0;
      if (turun > 0) GerakX.jongkokRaih(k, t, Object.assign({ turun: turun * ss(u / 0.6), lihat: ke }, o)); else GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.25 * r; Q.kepala[0] += 0.3 * r; });
      if (o.naik) J.naik(k, o.naik); k.root.updateMatrixWorld(true);
      const y = tBahu(k), awal = lok(k, 0, y - 0.35, 0.28); S.visible = true; S.position.copy(awal.lerp(ke, r)); S.rotation.set(0, lerp(yaw(k) - P / 2, q.ry == null ? yaw(k) - P / 2 : q.ry, r), 0); S.updateMatrixWorld(true);
      if (lep < 1) pegang2(k, S, 1 - lep); lihat(k, ke);
    }
    // ---------- tangga ----------
    const titikTangga = (Tg, y, z) => { Tg.updateMatrixWorld(true); return Tg.localToWorld(v3(0, y, z)); };
    function badanTangga(k, t, Tg, yf, e) {
      const yawT = Math.atan2(...(() => { const d = Tg.localToWorld(v3(0, 0, 1)).sub(Tg.localToWorld(v3(0, 0, 0))); return [d.x, d.z]; })()) + P;
      const f = titikTangga(Tg, yf, 0.26); Gerak.diam(ada(k, e), t, { asal: [f.x, f.z], arah: yawT }); J.naik(k, yf); k.root.updateMatrixWorld(true);
    }
    function naikTangga(k, t, u, q) {
      const Tg = q.tangga, d = q.dur || 1.6, yf = lerp(q.dari || 0, q.ke == null ? 1.0 : q.ke, ss(u / d)); badanTangga(k, t, Tg, yf, q.e);
      const fase = u * 5.2; for (const [s, sx, ph] of [["L", 1, 0], ["R", -1, P]]) { const yy = yf + 1.05 + 0.12 * Math.sin(fase + ph) * (u < d ? 1 : 0), p = titikTangga(Tg, yy, 0.03).add(aL(k, sx * 0.2, 0, 0));
        genggam(k, s, p, v3(0, 1, 0), maju(k), 1); k.tangan(s, "santai", "genggam", 1); }
      lihat(k, titikTangga(Tg, yf + 1.9, 0));
    }
    function diTangga(k, t, u, q) {
      const Tg = q.tangga, yf = q.tinggi == null ? 1.0 : q.tinggi; badanTangga(k, t, Tg, yf, q.e); const pL = titikTangga(Tg, yf + 1.05, 0.03).add(aL(k, 0.2, 0, 0));
      genggam(k, "L", pL, v3(0, 1, 0), maju(k), 1); k.tangan("L", "santai", "genggam", 1);
      if (q.sepatu && q.ke) { const r = ss(u / 0.9), lep = ss((u - 0.95) / 0.3), S = q.sepatu, awal = lok(k, -0.12, tBahu(k) - 0.25, 0.25); S.visible = true; S.position.copy(awal.lerp(q.ke, r));
        S.rotation.set(SetSepatu.SUDUT * r, q.ry == null ? 0 : q.ry, 0); S.updateMatrixWorld(true);
        if (lep < 1) { const p = S.localToWorld(v3(0, 0.07, -0.11)); cekam(k, "R", p, v3(0, -1, 0), maju(k), 0.0, 0.05, 1 - lep * 0.7); jari(k, "R", 0.5, 0.7, 0.3); } lihat(k, q.ke); }
      else { tg(k, "R", lok(k, -0.2, tBahu(k) - 0.45, 0.12), v3(0, -1, 0), maju(k), 1); }
    }
    // ---------- lemari ----------
    function bukaLemari(k, t, u, o, q) {
      const L = q.lemari, r = ss(u / 1.0), lep = ss((u - 1.0) / 0.35); L.userData.pintu(r * 0.9);
      GA.diri(k, t, o, (Q) => { Q.perut[0] -= 0.05 * r; Q.kepala[0] += 0.1; }); k.root.updateMatrixWorld(true);
      if (lep < 1) for (const [s, i] of [["L", 1], ["R", 0]]) { let g = L.userData.gagang(i); const kiriT = aL(k, 1, 0, 0); if (s === "L" && g.clone().sub(k.root.position).dot(kiriT) < 0) g = L.userData.gagang(1 - i);
        if (s === "R" && g.clone().sub(k.root.position).dot(kiriT) > 0) g = L.userData.gagang(1 - i); genggam(k, s, g.clone().addScaledVector(maju(k), -0.03), v3(0, 1, 0), maju(k), 1 - lep); k.tangan(s, "santai", "genggam", 1 - lep); }
      lihat(k, L.getWorldPosition(v3(0, 0, 0)).add(v3(0, 1.0, 0)));
    }
    // ---------- payung ----------
    function payungi(k, t, o, q) {
      if (q.jalan) Gerak.jalan(ada(k), t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o); k.root.updateMatrixWorld(true);
      const sx = q.sisi === "L" ? 1 : q.sisi === "R" ? -1 : 0, y = tBahu(k), Pg = q.payung, p = lok(k, -0.08 + sx * 0.3, y + 0.14 + (sx ? 0.05 : 0), 0.2);
      genggam(k, "R", p, v3(0, 1, 0), aL(k, 0.3, 0, -1), 1); k.tangan("R", "santai", "genggam", 1); Pg.visible = true; Pg.rotation.set(0, yaw(k), 0); Pg.userData.buka(1); tempelGagang(k, "R", Pg, v3(0, 0.1, 0));
      if (!q.jalan) tg(k, "L", lok(k, 0.18, y - 0.5, 0.1), v3(0, -1, 0), maju(k), 1);
    }
    // ---------- jahit sol ----------
    function jahit(k, t, u, q) {
      const a = q.arah || 0; Gerak.duduk(ada(k), t, { kursi: q.kursi, arah: a, dudukY: q.dudukY || 0.2, tDuduk: -9 }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), S = q.sepatu, c = lok(k, 0.02, y - 0.42, 0.34); S.visible = true; S.position.copy(c); arahkan(S, aL(k, -1, 0, 0.3), -0.5, k);
      const tm = S.localToWorld(v3(0, 0.06, -0.125)); cekam(k, "L", tm, aL(k, -1, 0, 0), v3(0, 1, 0).addScaledVector(maju(k), 0.4), 0.004, 0.05); jari(k, "L", 0.6, 0.8, 0.4);
      const f = 0.5 - 0.5 * Math.cos(u * 4.4), tusuk = S.localToWorld(v3(-0.055, 0.03, 0.02 + 0.04 * Math.floor(u * 0.7) % 0.08)), tarik = tusuk.clone().add(aL(k, -0.16, 0.18, 0.05)), p = tusuk.clone().lerp(tarik, f);
      genggam(k, "R", p.clone().add(v3(0, 0.05, 0)), v3(0, 1, 0), aL(k, 0.3, -0.2, -1), 1); k.tangan("R", "santai", "genggam", 1);
      if (q.jarum) { const Jr = q.jarum; Jr.visible = true; Jr.rotation.set(P * (1 - f * 0.4), yaw(k), 0); tempelGagang(k, "R", Jr, v3(0, 0.04, 0)); } lihat(k, tusuk);
    }
    // ---------- pikul karung ----------
    function pikulKarung(k, t, o, q) {
      if (q.jalan) Gerak.jalan(ada(k), t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o); k.root.updateMatrixWorld(true);
      const y = tBahu(k), C = q.karung, sh = lok(k, -k.U.bahuX - 0.02, y + 0.2, -0.04); C.visible = true; C.scale.setScalar(0.62);
      C.quaternion.setFromUnitVectors(v3(0, 1, 0), maju(k)); C.position.copy(sh).addScaledVector(maju(k), -0.22); C.updateMatrixWorld(true);
      genggam(k, "R", lok(k, -k.U.bahuX + 0.03, y + 0.27, 0.16), aL(k, 1, 0, 0), v3(0, -1, 0), 1); k.tangan("R", "santai", "genggam", 1);
    }
    // ---------- uang ----------
    function hitungUang(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.28; Q.perut[0] += 0.06; }); k.root.updateMatrixWorld(true); const y = tBahu(k), p = lok(k, 0.05, y - 0.3, 0.27);
      cekam(k, "L", p, v3(0, 1, 0), aL(k, -0.3, 0, 1), 0.0, 0.08); jari(k, "L", 0.2, 0.3, 0.6); if (q.uang) pas(k, "L", q.uang, [0, -0.105, -0.0155], [0, -1, 0], [0, 0, 1]);
      const fl = Math.max(0, Math.sin(u * 10)); cekam(k, "R", p.clone().add(aL(k, -0.05, 0.03 + 0.02 * fl, 0.02)), v3(0, -1, 0), aL(k, 0.4, 0, 1), 0.0, 0.07); jari(k, "R", 0.4, 0.5, 0.8 * fl); lihat(k, p);
    }
    function angkatUang(k, t, u, o, q) {
      const w = ss(u / 0.3), b = Math.sin(u * 9) * 0.06; GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.12 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      J.tel(k, "R", [-(k.U.bahuX - 0.04) + b, y + T * 0.5, T * 0.78], [0, -0.3, 1], [0, 1, 0.4], [-0.7, y - 0.2, -0.2], w); k.tangan("R", "santai", "genggam", w); if (q.uang) pas(k, "R", q.uang, [0, -0.105, -0.0155], [0, -1, 0], [0, 0, 1]);
      J.tel(k, "L", [0.1, y - 0.3, 0.2], [-0.4, 0, 0.6], [0, 1, 0.3], [0.7, y - 0.5, -0.2], w * 0.7);
    }
    // ---------- terpeleset ----------
    function peleset(k, t, u, o, q) {
      Gerak.terpeleset(ada(k), t, t - u, o); k.root.updateMatrixWorld(true);
      if (q && q.tumpukan) q.tumpukan.forEach((S, i) => { const s = Math.max(0, u - 0.15), a = i * 1.3, h = lok(k, 0, tBahu(k) - 0.3, 0.3); S.visible = true; S.position.copy(h).add(v3(Math.sin(a) * 0.9 * s, 2.6 * s - 4.9 * s * s, Math.cos(a) * 0.5 * s + 0.4 * s)); S.position.y = Math.max(0.01, S.position.y); S.rotation.set(s * (6 + i), a, s * 4); });
    }
    return Object.assign({}, GH, { pegang2, pamerSepatu, olesKrim, bungkus, taruhSepatu, naikTangga, diTangga, bukaLemari, payungi, jahit, pikulKarung, hitungUang, angkatUang, peleset, arahkan });
  }
  window.GerakSepatu = { buat };
})();
