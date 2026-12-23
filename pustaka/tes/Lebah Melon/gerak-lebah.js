/* GERAK "LEBAH MELON" — GerakLebah.buat(K, GH) -> GL.*   (pasang setelah ../Air Hujan/gerak-hujan.js; GH = GerakHujan.buat(K))
   Deterministik: t = waktu global, u = detik sejak aksi mulai. o = { asal:[x,z], arah, naik }. Lokal tokoh: +z maju, +x = KIRI tokoh.
     punggung(k, tangki)                         tangki semprot menempel di punggung (tongkat bawaan disembunyikan)
     semprot(k,t,u,o,{tangki,tongkat,kabut,ke,kuat,angin,ayun})  tangan kanan memegang tongkat ke arah ke (mengayun kiri-kanan), kabut keluar dari ujung; tangan kiri di pinggang
     kibasSemut(k,t,u,o,{ke})                    membungkuk, dua telapak bergantian mengibas di titik ke (semut di kaki kotak), meringis
     angkatKotak(k,t,o,{kotak,jalan,turun})      kotak lebah dijinjing dua tangan di depan perut (o.jalan = berjalan)
     belah(k,t,u,o,{meja,pisau,melon,belahan})   tangan kiri menahan melon di meja, tangan kanan menekan pisau turun (u 0,3..0,9), lalu dua belahan terbuka
     aduk(k,t,u,o,{mangkuk,sendok})              tangan kiri memegang bibir mangkuk, tangan kanan mengaduk melingkar
     tuang(k,t,u,o,{toples,ke})                  toples madu dimiringkan di atas mangkuk
     bawaTampah(k,t,o,{tampah,jalan})            tampah kue di atas telapak kiri setinggi bahu, tangan kanan menahan tepi
     sodorKue(k,t,u,o,{tampah,kue})              tampah di tangan kiri, tangan kanan menyodorkan bungkus kue
     tunjukLebah(k,t,u,o,{jari})                 telunjuk kanan terangkat setinggi wajah, lebah hinggap di ujungnya (return posisi ujung jari)
     buzz(k,t,u,o)                               menirukan lebah: dua jari mengepak di depan wajah (Pak Harjo mengejek)
     peluk(k,t,o,{benda})                        memeluk buku ke dada
     acung(k,t,u,o,{benda})                      mengacungkan benda tinggi di tangan kanan
     garuk(k,t,u,o)                              tangan kanan menggaruk kepala
     tanam(k,t,u,o,{target,B})                   jongkok menanam (GA.tanam) */
(() => {
  "use strict";
  function buat(K, GH) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { cl, ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1), yaw = (k) => Math.atan2(maju(k).x, maju(k).z);
    const { tg, cekam, jari, genggam } = GH, lihat = (k, p) => k.lihat && k.lihat(p);
    const qY = (d) => new T3.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());

    function punggung(k, tangki) {
      k.root.updateMatrixWorld(true); const b = k.J.perut.localToWorld(v3(0, k.U.bahuY - 0.14, -0.38 * (k.D.skala || 1) - (k.D.tipe === "gendut" || k.D.bentuk === "gendut" ? 0.08 : 0)));
      tangki.visible = true; tangki.position.copy(b); tangki.rotation.set(0, yaw(k), 0); tangki.userData.tongkat.visible = false; tangki.updateMatrixWorld(true);
    }
    function semprot(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.08; Q.kepala[0] += 0.12; }); k.root.updateMatrixWorld(true); if (q.tangki) punggung(k, q.tangki);
      const y = tBahu(k), h = lok(k, -0.2, y - 0.36, 0.26), ay = (q.ayun == null ? 0.35 : q.ayun) * Math.sin(u * 2.4), ke = q.ke.clone().add(aL(k, ay, 0, 0)), d = ke.clone().sub(h).normalize();
      const W = q.tongkat; W.visible = true; W.position.copy(h).addScaledVector(d, -0.12); W.quaternion.copy(qY(d)); W.updateMatrixWorld(true);
      genggam(k, "R", h, d, aL(k, 0, -1, 0), 1); k.tangan("R", "santai", "genggam", 1);
      tg(k, "L", lok(k, 0.24, y - 0.5, -0.02), aL(k, -1, 0, 0), v3(0, -1, 0), 1); k.tangan("L", "santai", "kepal", 0.6);
      if (q.kabut) { const a = W.userData.ujung.getWorldPosition(v3(0, 0, 0)); q.kabut.visible = true; q.kabut.userData.update(t, { asal: a, arah: d, kuat: q.kuat == null ? 1 : q.kuat, angin: q.angin || v3(0, 0, 0), jauh: q.jauh || 1.3, skala: q.skala || 1, cam: K.camera }); }
      lihat(k, ke); return d;
    }
    function kibasSemut(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.42; Q.kepala[0] += 0.2; }); k.root.updateMatrixWorld(true);
      for (const [s, sx, f] of [["L", 1, 0], ["R", -1, P]]) { const sw = Math.sin(u * 9 + f), p = q.ke.clone().add(aL(k, sx * 0.08 + 0.1 * sw, 0.06 + 0.06 * Math.max(0, -sw), -0.12)); tg(k, s, p, aL(k, -sx * 0.3, -0.6, -0.4).normalize(), maju(k), 1); k.tangan(s, "santai", "buka", 1); }
      lihat(k, q.ke);
    }
    function angkatKotak(k, t, o, q) {
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o, (Q) => { Q.perut[0] -= 0.05; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      const c = lok(k, 0, y - (q.turun == null ? 0.42 : q.turun), Math.max(T * 0.6, 0.4)), B = q.kotak; B.visible = true; B.position.copy(c).add(v3(0, -0.62, 0)); B.rotation.set(0, yaw(k) + P, 0); B.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, c.clone().add(aL(k, sx * 0.235, -0.02, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.7, 0.3); }
    }
    function belah(k, t, u, o, q) {   // pisau tegak (mata ke bawah) memanjang ke depan di garis tengah melon, ditekan turun; tangan kiri menahan melon dari atas
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.22; Q.kepala[0] += 0.35; }); k.root.updateMatrixWorld(true);
      const m = q.meja.clone(), turun = ss((u - 0.3) / 0.6), buka = ss((u - 1.05) / 0.4), M = q.melon, R = 0.1215, fw = maju(k), lat = aL(k, 1, 0, 0);
      if (q.talenan) { const Tl = q.talenan; Tl.visible = true; Tl.position.copy(m).add(aL(k, -0.02, 0, 0)); Tl.rotation.set(0, yaw(k), 0); m.y += 0.02; }
      if (M) { M.visible = buka < 0.02; M.position.copy(m).add(aL(k, -0.02, 0, 0)); M.rotation.set(0, yaw(k) + P / 2, 0); }
      if (q.belahan) q.belahan.forEach((b, i) => { b.visible = buka >= 0.02; const sx = i ? -1 : 1; b.position.copy(m).add(aL(k, sx * 0.07 * buka - 0.02, 0, 0)); b.rotation.set(0, yaw(k), sx * (P / 2) * buka); });
      const tinggi = m.y + R * 2 + 0.04 - (R * 2 + 0.004) * turun + 0.06 * buka, pang = m.clone().add(aL(k, -0.02, 0, -0.11)); pang.y = tinggi;
      const Ps = q.pisau; if (Ps) { Ps.visible = true; Ps.position.copy(pang); Ps.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(v3(0, 1, 0), lat.clone().negate(), fw)); }
      cekam(k, "R", pang.clone().addScaledVector(fw, -0.055).add(v3(0, 0.012, 0)), v3(0, -1, 0), lat, 0, 0.035); jari(k, "R", 0.9, 1.0, 0.7);
      const kiri = m.clone().add(aL(k, 0.06, R * 1.85, 0.02)).lerp(m.clone().add(aL(k, 0.2, 0.09, 0)), buka);
      cekam(k, "L", kiri, v3(0, -1, 0), fw, 0, 0.06); jari(k, "L", 0.25, 0.3, 0.15); lihat(k, m);
      return buka;
    }
    function aduk(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2; Q.kepala[0] += 0.32; }); k.root.updateMatrixWorld(true); const m = q.mangkuk.getWorldPosition(v3(0, 0, 0)), a = u * 5;
      const p = m.clone().add(v3(Math.cos(a) * 0.05, 0.17, Math.sin(a) * 0.05)); if (q.sendok) { q.sendok.visible = true; q.sendok.position.copy(p).add(v3(0, -0.06, 0)); q.sendok.rotation.set(0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)); }
      cekam(k, "R", p.clone().add(v3(0, 0.1, 0)), v3(0, -1, 0), maju(k), 0, 0.05); jari(k, "R", 0.9, 1.0, 0.6);
      cekam(k, "L", m.clone().add(aL(k, 0.14, 0.12, -0.02)), aL(k, -1, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, "L", 0.4, 0.5, 0.3); lihat(k, m);
    }
    function tuang(k, t, u, o, q) {
      const w = ss(u / 0.5); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.15; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const ke = q.ke.clone(), p = ke.clone().add(v3(0, 0.22, 0)).add(aL(k, -0.04, 0, -0.06)), Tp = q.toples; Tp.visible = true; Tp.position.copy(p); Tp.rotation.set(0, yaw(k), 0); Tp.rotateX(1.9 * w); Tp.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, p.clone().add(aL(k, sx * 0.06, 0.03, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.6, 0.3); }
      lihat(k, ke); return w;
    }
    function bawaTampah(k, t, o, q) {
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o); k.root.updateMatrixWorld(true); const y = tBahu(k);
      const c = lok(k, 0.3, y + 0.04, 0.12), B = q.tampah; B.visible = true; B.position.copy(c); B.rotation.set(0, yaw(k), 0);
      tg(k, "L", c.clone().add(v3(0, -0.05, 0)), v3(0, 1, 0), maju(k), 1); k.tangan("L", "santai", "buka", 1);
      if (!q.bebasR) { cekam(k, "R", c.clone().add(aL(k, -0.26, 0.02, 0.02)), aL(k, 1, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, "R", 0.4, 0.5, 0.3); }
      return c;
    }
    function sodorKue(k, t, u, o, q) {
      const c = bawaTampah(k, t, o, { tampah: q.tampah, bebasR: true }), w = ss(u / 0.5), y = tBahu(k), T = pjL(k), p = lok(k, -0.08, y - 0.18, 0.15 + T * 0.55 * w);
      cekam(k, "R", p, v3(0, 1, 0), maju(k), 0, 0.06); jari(k, "R", 0.2, 0.3, 0.4); if (q.kue) { q.kue.visible = true; q.kue.position.copy(p).add(v3(0, 0.02, 0)); q.kue.rotation.set(0, yaw(k), 0); } return p;
    }
    function tunjukLebah(k, t, u, o, q) {
      const w = ss(u / 0.5); GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.05; }); k.root.updateMatrixWorld(true); const kp = k.posisi("kepala");
      const p = kp.clone().add(v3(0, -0.12, 0)).addScaledVector(maju(k), 0.3).add(aL(k, -0.12, 0, 0)), a = lok(k, -0.15, tBahu(k) - 0.45, 0.15);
      tg(k, "R", a.lerp(p, w), maju(k).negate().add(v3(0, -0.3, 0)).normalize(), v3(0, 1, 0), 1); k.tangan("R", "santai", "tunjuk", 1);
      k.root.updateMatrixWorld(true); const tl = k.J.tanganR.getObjectByName("telapakR"), uj = tl ? tl.localToWorld(v3(0, -0.15, 0.0)) : p.clone().add(v3(0, 0.08, 0)); lihat(k, uj); return uj;
    }
    function buzz(k, t, u, o) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.05; Q.perut[0] -= 0.05; }); k.root.updateMatrixWorld(true); const kp = k.posisi("kepala"), f = Math.sin(u * 22);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = kp.clone().add(v3(0, -0.1 + 0.02 * f, 0)).addScaledVector(maju(k), 0.32).add(aL(k, sx * (0.14 + 0.03 * f), 0, 0)); tg(k, s, p, aL(k, -sx, 0, 0), v3(0, 1, 0), 1); k.tangan(s, "santai", "tunjuk", 1); }
    }
    function peluk(k, t, o, q) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.08; }); k.root.updateMatrixWorld(true); const y = tBahu(k), c = lok(k, 0, y - 0.22, 0.2);
      if (q.benda) { const B = q.benda; B.visible = true; B.position.copy(c); B.rotation.set(-P / 2 + 0.15, yaw(k), 0, "YXZ"); }
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, c.clone().add(aL(k, sx * 0.19, -0.02, -0.006)), aL(k, -sx, 0, 0), v3(0, 1, 0).addScaledVector(maju(k), 0.25), 0, 0.055); jari(k, s, 0.55, 0.7, 0.35); }   // buku 36 cm: dipegang di kedua tepinya
    }
    function acung(k, t, u, o, q) {
      const w = ss(u / 0.4), b = Math.max(0, Math.sin(u * 7)) * 0.04; GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.25 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      const p = lok(k, -(k.U.bahuX + (q.dx || 0.05)), y + T * (0.3 + 0.62 * w) + b, q.dz || 0.12); cekam(k, "R", p, aL(k, 0, 0, 1), v3(0, 1, 0), 0, 0.06); jari(k, "R", 0.6, 0.7, 0.4);
      if (q.benda) { const B = q.benda; B.visible = true; B.position.copy(p).add(v3(0, 0.1, 0)).addScaledVector(maju(k), 0.03); B.rotation.set(-P / 2 + 0.2, yaw(k), 0, "YXZ"); }
      tg(k, "L", lok(k, 0.22, y - 0.5, 0.04), v3(0, -1, 0), maju(k), 1); lihat(k, p);
    }
    function garuk(k, t, u, o) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.05; Q.kepala[2] += 0.12; }); k.root.updateMatrixWorld(true); const kp = k.posisi("kepala"), s = Math.sin(u * 10) * 0.03;
      tg(k, "R", kp.clone().add(v3(0, 0.36 + s, 0)).add(aL(k, -0.16, 0, -0.1)), v3(0, -1, 0), maju(k), 1); k.tangan("R", "santai", "kepal", 0.4);
    }
    const tanam = (k, t, u, o, q) => GA.tanam(k, t, u, o, q);
    return { punggung, semprot, kibasSemut, angkatKotak, belah, aduk, tuang, bawaTampah, sodorKue, tunjukLebah, buzz, peluk, acung, garuk, tanam, aL, maju, yaw };
  }
  window.GerakLebah = { buat };
})();
