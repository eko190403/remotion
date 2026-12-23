/* GERAK "GOT IJO" — GerakIjo.buat(K, GH) -> GI.*   (pasang setelah ../Air Hujan/gerak-hujan.js; GH = GerakHujan.buat(K))
   Deterministik: t = waktu global, u = detik sejak aksi mulai. o = { asal:[x,z], arah, naik }. Lokal tokoh: +z maju, +x = KIRI tokoh.
     godam(k,t,u,o,{godam,periode})      dua tangan mengayun palu godam dari atas kepala ke depan; return fase hantam 0..1 (1 = kena)
     tabur(k,t,u,o,{az,ke})              tangan kanan melempar segenggam azolla ke titik ke (az jatuh ke muka air)
     serok(k,t,u,o,{serok,ke,naik})      dua tangan memegang gagang bambu, mulut serok mencelup ke titik ke lalu terangkat (return isi 0..1)
     siram(k,t,u,o,{ember,aliran})       ember disangga dua tangan lalu dimiringkan ke depan, aliran air (silinder) jatuh
     pikul(k,t,o,{karung,jalan,bungkuk,off}) karung dipanggul di punggung, badan membungkuk, tangan di ujung atas karung; jalan bila o.jalan
     tarik(k,t,u,o,{titik})              dua tangan terangkat memegang ujung spanduk di titik dunia
     goreng(k,t,u,o,{wajan,sutil})       tangan kanan mengaduk sutil di wajan, tangan kiri memegang gagang wajan
     gigit(k,t,u,o,{benda})              tangan kanan membawa benda ke mulut (u 0..0,5), gigit, lalu turun sedikit
     bungkusin(k,t,u,o,{meja,benda,bungkus}) duduk/berdiri di meja: tangan kiri memegang plastik, tangan kanan memasukkan benda
     raup(k,t,u,o,{tumpuk,ke})           jongkok di tepi kolam, dua telapak meraup azolla dari muka air lalu mengangkat
     tutupMotor(k,t,u,o,{jok,karung})    dua tangan membentangkan karung di atas jok motor
     tepuk(k,t,u,o,{titik,s})            telapak menepuk-nepuk benda (karung)
     seka(k,t,u,o)                       tangan kanan menyeka keringat di dahi
     bawaDua(k,t,o,{benda,jalan,turun})  benda (ember) dijinjing dua tangan di depan perut; jalan bila o.jalan */
(() => {
  "use strict";
  function buat(K, GH) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { cl, ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1), yaw = (k) => Math.atan2(maju(k).x, maju(k).z);
    const { tg, cekam, jari, genggam, tempelGagang, pas } = GH, tlp = (k, s) => k.J["tangan" + s].getObjectByName("telapak" + s);
    const qY = (d) => new T3.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());
    const lihat = (k, p) => k.lihat && k.lihat(p);

    function godam(k, t, u, o, q) {
      const per = q.periode || 1.1, f = (((u % per) + per) % per) / per;
      let a = f < 0.62 ? lerp(1.5, -0.3, ss(f / 0.62)) : lerp(-0.3, 1.55, ss((f - 0.62) / 0.14));
      if (q.tHit != null) {   // satu ayunan: diam menempel tembok (hitA) -> angkat ke atas kepala -> hantam berhenti DI MUKA TEMBOK -> memantul kecil
        const hA = q.hitA ?? 1.1, d0 = u - q.tHit;
        a = d0 < -0.68 ? hA : d0 < -0.13 ? lerp(hA, -0.3, ss((d0 + 0.68) / 0.55)) : d0 < 0 ? lerp(-0.3, hA, ((d0 + 0.13) / 0.13) ** 2) : hA - 0.22 * Math.exp(-d0 * 6) * Math.abs(Math.sin(d0 * 14));
      }   // sudut gagang dari tegak: -0,55 di atas kepala (ke belakang), 1,55 ke depan
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12 * Math.sin(a) ; Q.kepala[0] += 0.1; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), piv = lok(k, q.sisi || 0, y - 0.08, 0.27), d = aL(k, 0, Math.cos(a), Math.sin(a)).normalize(), base = piv.clone().addScaledVector(d, -0.02);
      const G = q.godam; G.visible = true; G.position.copy(base); G.quaternion.copy(qY(d)); G.updateMatrixWorld(true);
      genggam(k, "R", base.clone().addScaledVector(d, 0.34), d, aL(k, 1, 0, 0), 1); k.tangan("R", "santai", "genggam", 1);
      genggam(k, "L", base.clone().addScaledVector(d, 0.1), d, aL(k, -1, 0, 0), 1); k.tangan("L", "santai", "genggam", 1);
      lihat(k, lok(k, 0, 1.0, 1.6)); return q.tHit != null ? (u >= q.tHit ? 1 : 0) : f >= 0.74 ? 1 : 0;
    }
    function tabur(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.1; }); k.root.updateMatrixWorld(true); const y = tBahu(k), w = ss(u / 0.5), r = ss((u - 0.5) / 0.35);
      const p = lok(k, -0.12, y - 0.3 + 0.12 * r, 0.22 + 0.3 * r); cekam(k, "R", p, v3(0, 1, 0), maju(k), 0, 0.07, w); jari(k, "R", 0.9 * (1 - r), 1.0 * (1 - r), 0.4);
      if (q.az) { const A = q.az; A.visible = true; if (r < 0.95) { A.position.copy(tlp(k, "R").localToWorld(v3(0, -0.06, 0.03))); A.scale.setScalar(0.35); }
        else { const s = u - 0.85, ke = q.ke, a0 = lok(k, -0.12, y - 0.18, 0.55); A.position.copy(a0.lerp(ke, cl(s / 0.45, 0, 1))); A.position.y = lerp(y - 0.18 + k.root.position.y * 0, ke.y, cl(s / 0.45, 0, 1)) + 0.25 * Math.sin(P * cl(s / 0.45, 0, 1)); A.scale.setScalar(0.35 + 0.4 * cl(s / 0.45, 0, 1)); } }
      tg(k, "L", lok(k, 0.2, y - 0.5, 0.05), v3(0, -1, 0), maju(k), 1); lihat(k, q.ke);
    }
    function serok(k, t, u, o, q) {
      const S = q.serok, c = ((u % 2.2) / 2.2), dip = c < 0.45 ? ss(c / 0.3) : 1 - ss((c - 0.45) / 0.35), naik = (q.naik == null ? 0.55 : q.naik) * (1 - dip);
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.15 + 0.12 * dip; Q.kepala[0] += 0.2; }); k.root.updateMatrixWorld(true); const y = tBahu(k);
      const hR = lok(k, -0.18, y - 0.32 + (q.hY || 0), 0.28), tgt = q.ke.clone().add(v3(0, -0.04 * dip + naik, 0)), d = tgt.clone().sub(hR).normalize(), base = hR.clone().addScaledVector(d, -0.18);
      S.visible = true; S.position.copy(base); S.quaternion.copy(qY(d)); S.updateMatrixWorld(true);
      genggam(k, "R", base.clone().addScaledVector(d, 0.18), d, aL(k, 0, -1, 0.2), 1); k.tangan("R", "santai", "genggam", 1);
      genggam(k, "L", base.clone().addScaledVector(d, q.gripL || 0.62), d, aL(k, 0, -1, -0.2), 1); k.tangan("L", "santai", "genggam", 1);
      const isi = c < 0.4 ? 0 : 1; if (S.userData.isi) S.userData.isi(isi); lihat(k, tgt); return isi;
    }
    function siram(k, t, u, o, q) {
      const m = ss((u - 0.35) / 0.5); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.08 + 0.12 * m; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      const c = lok(k, 0, y - 0.42 + 0.1 * m + (q.naik || 0), T * 0.62 + (q.maju || 0)), E = q.ember; E.visible = true; E.position.copy(c).add(v3(0, -0.14, 0)); E.rotation.set(0, 0, 0); E.rotateY(yaw(k)); E.rotateX(1.15 * m); E.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, E.localToWorld(v3(sx * 0.15, 0.17, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.7, 0.3); }
      if (q.aliran) { const A = q.aliran, bibir = E.localToWorld(v3(0, 0.3, 0.14)), jatuh = q.ke || bibir.clone().setY(0.55); A.visible = m > 0.55; const d = bibir.clone().sub(jatuh); A.position.copy(jatuh).addScaledVector(d, 0.5); A.scale.set(1, d.length(), 1); A.quaternion.copy(qY(d)); }
      lihat(k, c.clone().addScaledVector(maju(k), 0.5).add(v3(0, -0.4, 0)));
    }
    function pikul(k, t, o, q) {   // karung DIPANGGUL DI PUNGGUNG (gaya kuli): badan membungkuk, karung rebah melintang di punggung atas (di bawah kepala), dua tangan memegang ujung atas karung di atas bahu
      // (kepala Bimo r 0,28 > bahu 0,155 dan tangan maks ±1,62 m: di bahu menembus kepala, dijunjung tak terjangkau)
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o);
      const cond = q.bungkuk == null ? 0.42 : q.bungkuk; k.J.perut.rotation.x += cond; k.root.updateMatrixWorld(true);
      const Kr = q.karung, s = q.s || 0.8, H = 0.7 * s, dada = k.J.dada || k.J.perut, qd = dada.getWorldQuaternion(new T3.Quaternion());
      const c = dada.localToWorld((q.off || v3(0, 0.06, -0.3)).clone());
      Kr.visible = true; Kr.scale.setScalar(s); Kr.quaternion.copy(qd).multiply(new T3.Quaternion().setFromAxisAngle(v3(0, 0, 1), P / 2)); Kr.updateMatrixWorld(true);
      const pj = v3(0, 1, 0).applyQuaternion(Kr.quaternion); Kr.position.copy(c).addScaledVector(pj, -H * 0.5); Kr.updateMatrixWorld(true);
      const atas = v3(0, 1, 0).applyQuaternion(qd), lat = v3(1, 0, 0).applyQuaternion(qd), dpn = v3(0, 0, 1).applyQuaternion(qd);
      for (const [sd, sx] of [["L", 1], ["R", -1]]) { cekam(k, sd, c.clone().addScaledVector(atas, 0.19).addScaledVector(lat, sx * 0.25).addScaledVector(dpn, 0.09), atas.clone().negate(), dpn.clone().negate(), 0, 0.075); jari(k, sd, 0.3, 0.4, 0.25); }
    }
    function tarik(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.3; Q.perut[0] -= 0.05; }); k.root.updateMatrixWorld(true); const p = q.titik.clone();
      const y = tBahu(k), T = pjL(k), sw = 0.03 * Math.sin(u * 6);   // dua tangan terangkat lurus ke depan-atas, telapak menggenggam tepi spanduk
      if (q.galah) {   // galah bambu: pangkal di depan pinggang kiri, ujung menyangga tepi spanduk; dua tangan menggenggam batang
        const G = q.galah, bawah = lok(k, -0.17, y - 0.5, 0.2), d = p.clone().sub(bawah), L = d.length(); d.normalize(); G.visible = true; G.position.copy(bawah); G.quaternion.copy(qY(d)); G.scale.set(1, L + 0.03, 1);
        genggam(k, "R", bawah.clone().addScaledVector(d, 0.2), d, aL(k, 0, -1, 0.2), 1); k.tangan("R", "santai", "genggam", 1);
        genggam(k, "L", bawah.clone().addScaledVector(d, 0.5 + sw), d, aL(k, 0, -1, -0.2), 1); k.tangan("L", "santai", "genggam", 1);
      } else for (const [s, sx] of [["L", 1], ["R", -1]]) { J.tel(k, s, [sx * 0.2, y + T * 0.92 + sw * sx, T * 0.18], [0, 0.2, 1], [0, 1, 0], [sx * 0.8, y, -0.3], 1); k.tangan(s, "santai", "genggam", 1); }
      lihat(k, p);
    }
    function goreng(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const W = q.wajan; W.updateMatrixWorld(true); const c = W.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.07, 0)), a = u * 4.5, p = c.clone().add(v3(Math.cos(a) * 0.06, 0.12, Math.sin(a) * 0.05));
      const S = q.sutil; if (S) { S.visible = true; const d = p.clone().sub(c).normalize(); S.position.copy(c).add(v3(Math.cos(a) * 0.04, 0, Math.sin(a) * 0.03)); S.quaternion.copy(qY(d)); }
      genggam(k, "R", p.clone().add(v3(0, 0.08, 0)), p.clone().sub(c).normalize(), aL(k, 1, 0, 0), 1); k.tangan("R", "santai", "genggam", 1);
      if (q.gagang) { genggam(k, "L", q.gagang, aL(k, 1, 0, 0.3).normalize(), v3(0, -1, 0), 1); k.tangan("L", "santai", "genggam", 1); } else tg(k, "L", lok(k, 0.22, tBahu(k) - 0.5, 0.1), v3(0, -1, 0), maju(k), 1);
      lihat(k, c);
    }
    function gigit(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.05 * ss((u - 0.5) / 0.3); }); k.root.updateMatrixWorld(true);
      const w = ss(u / 0.5), kp = k.posisi("kepala").add(v3(0, 0.0, 0)), mulut = kp.clone().add(v3(0, 0.1, 0)).addScaledVector(maju(k), 0.26), dekat = kp.clone().add(v3(0, -0.02, 0)).addScaledVector(maju(k), 0.3), awal = lok(k, -0.12, tBahu(k) - 0.3, 0.3), turun = ss((u - 0.95) / 0.4) * 0.12;
      const p = awal.clone().lerp(dekat, w).add(v3(0, -turun, 0)).addScaledVector(maju(k), 0.06 * turun / 0.12);
      cekam(k, "R", p.clone().add(aL(k, -0.03, -0.03, -0.03)), aL(k, 1, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, "R", 0.6, 0.8, 0.5);
      if (q.benda) { const B = q.benda; k.root.updateMatrixWorld(true); const g = tlp(k, "R").localToWorld(v3(0, -0.058, 0.034)), d = mulut.clone().sub(g); if (d.length() < 0.05) d.copy(maju(k)); d.normalize();   // ekor di genggaman, kepala menunjuk mulut
        B.quaternion.setFromUnitVectors(v3(1, 0, 0), d); tempelGagang(k, "R", B, v3(-0.055, 0, 0)); }
      tg(k, "L", lok(k, 0.22, tBahu(k) - 0.55, 0.06), v3(0, -1, 0), maju(k), 1);
    }
    function bungkusin(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const m = q.meja, f = (u % 1.4) / 1.4, r = f < 0.5 ? ss(f / 0.5) : 1 - ss((f - 0.55) / 0.4), bk = m.clone().addScaledVector(maju(k), -0.02).add(aL(k, 0.12, 0, 0)), asal = m.clone().add(aL(k, -0.2, 0, -0.05));
      if (q.bungkus) { const B = q.bungkus; B.visible = true; B.position.copy(bk); B.rotation.set(0, yaw(k), 0); }
      cekam(k, "L", bk.clone().add(v3(0, 0.08, 0)).add(aL(k, 0.07, 0, 0)), aL(k, -1, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, "L", 0.5, 0.7, 0.4);
      const p = asal.clone().lerp(bk.clone().add(v3(0, 0.12, 0)), r).add(v3(0, 0.06 * Math.sin(P * r), 0)); cekam(k, "R", p.clone().add(v3(0, 0.03, 0)), v3(0, -1, 0), maju(k), 0, 0.06); jari(k, "R", 0.6, 0.8, 0.5);
      if (q.benda) { const B = q.benda; B.visible = true; B.position.copy(p).add(v3(0, -0.005, 0)); B.rotation.set(0, yaw(k) + P / 2, 0); }
      lihat(k, bk);
    }
    function raup(k, t, u, o, q) {
      const r = ss((u - 0.3) / 0.6); GerakX.jongkokRaih(k, t, Object.assign({ turun: q.turun || 0.8, lihat: q.ke }, o)); k.root.updateMatrixWorld(true);
      const p = q.ke.clone().lerp(lok(k, 0, tBahu(k) - 0.58, 0.42), r);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, p.clone().add(aL(k, sx * 0.05, -0.02, 0)), v3(0, 1, 0).add(aL(k, -sx * 0.6, 0, 0)).normalize(), maju(k), 0, 0.06); jari(k, s, 0.35, 0.5, 0.3); }
      if (q.tumpuk) { const A = q.tumpuk; A.visible = true; A.position.copy(p).add(v3(0, 0.01, 0)); A.scale.setScalar(0.55); }
      lihat(k, p);
    }
    function tutupMotor(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.3; Q.kepala[0] += 0.2; }); k.root.updateMatrixWorld(true); const j = q.jok.clone(), sw = Math.sin(u * 3) * 0.06, r = ss(u / 0.8);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, j.clone().add(aL(k, sx * (0.12 + 0.12 * r + sw * sx), 0.06, -0.05)), v3(0, -1, 0), maju(k), 0, 0.06); jari(k, s, 0.3, 0.4, 0.2); }
      if (q.karung) { const Kr = q.karung; Kr.visible = true; Kr.position.copy(j).add(v3(0, 0.03, 0)); Kr.rotation.set(0, yaw(k), 0); Kr.scale.set(0.5 + 0.5 * r, 1, 1); }
      lihat(k, j);
    }
    function tepuk(k, t, u, o, q) {
      GA.diri(k, t, o); k.root.updateMatrixWorld(true); const s = q.s || "R", p = q.titik.clone(), tap = Math.max(0, Math.sin(u * 8)) * ss(u / 0.3);
      cekam(k, s, p.clone().add(v3(0, 0.05 * tap, 0)), v3(0, -1, 0), maju(k), 0, 0.07); jari(k, s, 0.1, 0.15, 0.1);
    }
    function seka(k, t, u, o) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.12; }); k.root.updateMatrixWorld(true); const kp = k.posisi("kepala"), sw = Math.sin(u * 5) * 0.06, w = ss(u / 0.4);
      const p = kp.clone().add(v3(0, 0.27, 0)).addScaledVector(maju(k), 0.27).add(aL(k, sw, 0, 0)); tg(k, "R", p, maju(k).negate(), v3(0, 1, 0), w); k.tangan("R", "santai", "buka", 1);
    }
    function lihatLengan(k, t, u, o) {   // kepanasan: telapak kanan mengipas-ngipas di samping muka (tidak menyentuh kepala), tangan kiri lemas, kepala sedikit mendongak
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.1; }); k.root.updateMatrixWorld(true); const w = ss(u / 0.3), kp = k.posisi("kepala"), f = Math.sin(u * 13);
      const p = kp.clone().add(aL(k, -0.3, -0.08 + 0.02 * f, 0.2)), n = aL(k, 0.75 + 0.35 * f, 0, -0.6).normalize();
      tg(k, "R", p, n, v3(0, 1, 0), w); k.tangan("R", "santai", "buka", 1);
      tg(k, "L", lok(k, 0.24, tBahu(k) - 0.58, 0.04), v3(0, -1, 0), maju(k), 1);
    }
    function bopong(k, t, u, o, q) {   // benda panjang (lele besar) dibopong melintang di depan dada, dua telapak menengadah di bawah kedua ujungnya
      GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.18; }); k.root.updateMatrixWorld(true); const y = tBahu(k), r = ss(u / 0.8), c = lok(k, 0, y - 0.46 + 0.16 * r, 0.3), B = q.benda;
      B.visible = true; B.position.copy(c); B.rotation.set(0, yaw(k), 0.08 * Math.sin(t * 9) * (1 - r));
      for (const [sd, sx] of [["L", 1], ["R", -1]]) { cekam(k, sd, c.clone().add(aL(k, sx * 0.1, -0.022, 0)), v3(0, 1, 0), maju(k), 0, 0.045); jari(k, sd, 0.35, 0.45, 0.2); }
      lihat(k, c);
    }
    function jinjing(k, t, o, q) {   // ember dijinjing satu tangan pada pegangan kawatnya, lengan menjuntai agak keluar (ember tak menabrak kaki)
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o); k.root.updateMatrixWorld(true);
      const sd = q.s || "R", sx = sd === "R" ? -1 : 1, y = tBahu(k), T = pjL(k), h = lok(k, sx * (k.U.bahuX + 0.16), y - T * 0.9, 0.03), E = q.benda;
      genggam(k, sd, h, maju(k), aL(k, -sx, 0, 0), 1); k.tangan(sd, "santai", "genggam", 1);
      E.visible = true; E.rotation.set(0, yaw(k), 0.04 * Math.sin(t * 5)); E.updateMatrixWorld(true); tempelGagang(k, sd, E, v3(0, 0.384 * (q.skala || 1), 0));
    }
    function bawaDua(k, t, o, q) {
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      const c = lok(k, 0, y - (q.turun == null ? 0.38 : q.turun), Math.max(T * 0.62, q.maju || 0.4)), B = q.benda; B.visible = true; B.position.copy(c).add(v3(0, -0.2, 0)); B.rotation.set(0, yaw(k), 0); B.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, c.clone().add(aL(k, sx * 0.15, 0, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.7, 0.3); }
    }
    const ujungRuas = (g) => { g.updateMatrixWorld(true); const o = g.getWorldPosition(v3(0, 0, 0)); let best = o.clone(), bd = 0; g.traverse((c) => { if (!c.isMesh || c.name === "_garis") return; c.geometry.boundingBox || c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox; for (let n = 0; n < 8; n++) { const p = v3(n & 1 ? b.max.x : b.min.x, n & 2 ? b.max.y : b.min.y, n & 4 ? b.max.z : b.min.z).applyMatrix4(c.matrixWorld), dd = p.distanceTo(o); if (dd > bd) { bd = dd; best = p; } } }); return best; };
    function tulis(k, t, u, q) {   /* menulis dengan pena dijepit ujung jempol-telunjuk, batang pena bersandar di sela jempol-telunjuk, sisi kelingking ke kertas (dulu: digenggam tegak seperti pisau) */
      GH.tulis(k, t, u, { meja: q.meja, naik: q.naik, arah: q.arah, dudukY: q.dudukY }); const Z = window.__TQ || {};
      k.J.perut.rotation.x += Z.lean ?? 0.3; k.J.kepala.rotation.x += Z.angguk ?? 0.12; k.root.updateMatrixWorld(true);   /* membungkuk ke meja: bahu lebih dekat ke kertas */
      const M = q.meja, m = M.localToWorld(v3(0, 0.55, 0)), f = k.root.getWorldScale(v3(0, 0, 0)).x, T = tlp(k, "R"), U = T.userData;
      const tip = m.clone().add(v3(-0.06 + 0.04 * Math.sin(u * 3.1), 0.002, (Z.tz ?? -0.02) + 0.012 * Math.sin(u * 11)));
      const n = aL(k, ...(Z.n || [0.85, -0.5, 0.1])), j = aL(k, ...(Z.j || [0.3, -0.5, 0.8])), JR = Z.jr || [0.7, 0.9, 0.6];
      let d = aL(k, ...(Z.d || [-0.3, 0.85, -0.45])).normalize(), tgt = tip.clone().addScaledVector(d, 0.03 * f).add(aL(k, ...(Z.o || [0, 0.03, -0.05])));
      for (let it = 0; it < 4; it++) {
        cekam(k, "R", tgt, n, j, 0, 0.05); jari(k, "R", ...JR); k.root.updateMatrixWorld(true);
        const ti = ujungRuas(U.jari[0].g2), tj = ujungRuas(U.j1 && U.j1.isObject3D ? U.j1 : U.j0), jepit = ti.clone().lerp(tj, 0.5);
        const sela = U.jari[0].g1.getWorldPosition(v3(0, 0, 0)).lerp(U.j0.getWorldPosition(v3(0, 0, 0)), Z.sl ?? 0.25).addScaledVector(n.clone().normalize(), -(Z.sn ?? 0.012)).add(aL(k, ...(Z.so || [0, 0, 0])));
        if (Z.sela) d = sela.clone().sub(tip).normalize(); const gp = tip.clone().addScaledVector(d, (Z.g ?? 0.038) * f);
        if (window.__TQD) window.__TQD.push([it, gp.distanceTo(jepit).toFixed(3), jepit.toArray().map((x) => x.toFixed(3)).join(","), tgt.toArray().map((x) => x.toFixed(3)).join(",")]); tgt.add(gp.sub(jepit));
      }
      const P0 = q.pulpen; if (P0) { P0.visible = true; P0.position.copy(tip).addScaledVector(d, 0.065); P0.quaternion.setFromUnitVectors(v3(0, 0, 1), d); }
    }
    return { tulis, godam, tabur, serok, siram, pikul, tarik, goreng, gigit, bungkusin, raup, tutupMotor, tepuk, seka, lihatLengan, bopong, jinjing, bawaDua };
  }
  window.GerakIjo = { buat };
})();
