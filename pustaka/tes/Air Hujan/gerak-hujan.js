/* GERAK "AIR HUJAN" — GerakHujan.buat(K) -> GH.*   (pasang setelah gerak-jalan.js + gerak-alpukat.js)
   Deterministik: t = waktu global, u = detik sejak aksi mulai. Lokal tokoh: +z maju, +x = KIRI tokoh.
   Pegang benda: telapak menghadap benda (cekam/pas/gagang), bukan IK polos (aturan pose-tangan-benar).
     diri(k,x,z,a,t,e)                    berdiri
     gantungJaket(k,t,u,o,{jaket,paku,lepas}) tangan kanan mengangkat jaket ke paku (lepas: kebalikannya, ambil dari paku)
     pakaiJaket(k,t,u,o)                  lengan masuk jaket (lapis: badan jaket dinaikkan bertahap via k.D luar)
     jongkokKeran(k,t,u,o,{keran})        jongkok, tangan kanan memutar keran
     tepukParalon(k,t,u,o,{titik})        telapak menepuk paralon
     bukaTutup(k,t,u,o,{drum})            mengangkat tutup drum ke samping, tutup tetap di tangan (melongo)
     dalamDrum(k,t,u,{drum,sikat})        berdiri DI DALAM drum (dada ke atas tampak), menyikat dinding
     bungkus(k,t,u,o,{drum})              dua tangan melilitkan karung (karung drum naik 0..1)
     roll(k,t,u,o,{drum,kuas})            mengecat dengan kuas roll naik-turun (cat drum 0..1)
     rentang(k,t,u,o)                     merentangkan tangan senang
     pegangHP(k,t,o,{hp})                 HP di tangan kanan, layar ke wajah ±45°
     angkatEs(k,t,u,o,{es})               es diangkat ke cahaya dengan dua tangan
     dorongGerobak(k,t,o,{gerobak})       jalan mendorong gerobak (gerobak ikut di depan tokoh)
     jinjingCool(k,t,o,{cool})            jalan menjinjing cool box di tangan kanan
     tulis(k,t,u,{meja,pulpen,jarak})    duduk di kursi, menulis (kursi tinggi 0,44 di teras; jarak kursi->titik tulis, bawaan 0,6 — tokoh lengan pendek perlu ±0,42)
     ulek(k,t,u,o,{es,ulekan})            memukul es dengan ulekan
     kepal(k,t,u,o,{serutan,kepal})       dua tangan mengepal serutan
     sodorUang(k,t,u,o,{uang})            menyerahkan uang (loket/pembeli)
     semangat(k,t,u,o)                    tangan mengepal ke atas "gaskeun"
     lemparPulpen(k,t,u,o,{pulpen})       pulpen dilempar ke atas
     ngakakTunjuk(k,t,u,o,{ke})           tertawa sambil menunjuk (Bu Darsih)
     tuangJeriken(k,t,u,o,{jer})          jeriken diangkat, dimiringkan seperti menuang
     angkatDrum(a,b,t,u,oa,ob,{drum})     dua orang mengangkat drum
     timbang(k,t,u,o,{ikan})              menaruh ikan di timbangan */
(() => {
  "use strict";
  function buat(K) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { cl, ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1), sisi = (s) => (s === "L" ? 1 : -1);
    const EX = GA.E;
    const ada = (k, e) => { k.root.visible = true; if (e) k.setEkspresiLangsung(EX[e] || e); return k; };
    const diri = (k, x, z, a, t, e, y) => { Gerak.diam(ada(k, e), t, { asal: [x, z], arah: a || 0 }); k.tangan("L", "santai"); k.tangan("R", "santai"); if (y) J.naik(k, y); return k; };
    const plTg = (k, s) => lok(k, sisi(s) * 0.75, tBahu(k) - 0.55, -0.35);
    const tg = (k, s, pos, n, j, w, pl) => { k.root.updateMatrixWorld(true); GA.TP(k, s, pos, n || v3(0, -1, 0), j || maju(k), pl || plTg(k, s), w == null ? 1 : w); };
    const tlp = (k, s) => k.J["tangan" + s].getObjectByName("telapak" + s), skl = (k) => k.root.getWorldScale(v3(0, 0, 0)).x;
    const jari = (k, s, a1, a2, jp) => { k.tangan(s, { jari: [0, 0, 0, 0], jempol: jp || 0, sebar: 0 }); const t = tlp(k, s); if (t && t.userData.jari) t.userData.jari.forEach((q, i) => { q.g1.rotation.x = -a1 * (1 + i * 0.04); q.g2.rotation.x = -a2; }); };
    const cekam = (k, s, p, n, j, r, m, w) => { n = n.clone().normalize(); j = j.clone().addScaledVector(n, -j.dot(n)).normalize(); const f = skl(k); tg(k, s, p.clone().addScaledVector(j, -(m == null ? 0.062 : m) * f).addScaledVector(n, -(0.015 * f + (r || 0))), n, j, w); };
    // pasang benda ke telapak; g titik di ruang telapak, X,Y sumbu X,Y benda dalam ruang telapak
    const pas = (k, s, o, g, X, Y) => { o.visible = true; const t = tlp(k, s); t.updateWorldMatrix(true, false); o.position.copy(t.localToWorld(v3(...g))); const x = v3(...X).normalize(), y = v3(...Y).normalize(), q = new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x, y, v3(0, 0, 0).crossVectors(x, y))); t.getWorldQuaternion(o.quaternion); o.quaternion.multiply(q); if (o.parent && o.parent.type !== "Scene") { const pq = new T3.Quaternion(); o.parent.getWorldQuaternion(pq); o.quaternion.premultiply(pq.invert()); o.parent.worldToLocal(o.position); } o.updateMatrixWorld(true); };
    // genggam batang: tangan s menggenggam di titik dunia p, batang searah d, telapak menghadap hadap
    const genggam = (k, s, p, d, hadap, w) => { k.root.updateMatrixWorld(true); k.genggamBatang(s, p, d.clone().normalize(), hadap.clone().normalize(), plTg(k, s), w == null ? 1 : w); };
    // benda dengan titik pegang lokal gp ikut genggaman tangan s (benda sudah diputar oleh pemanggil)
    const tempelGagang = (k, s, o, gp) => { k.root.updateMatrixWorld(true); const g = tlp(k, s).localToWorld(v3(0, -0.058, 0.034)); o.visible = true; o.updateMatrixWorld(true); const off = gp.clone().multiply(o.scale).applyQuaternion(o.quaternion); o.position.copy(g).sub(off); if (o.parent && o.parent.type !== "Scene") o.parent.worldToLocal(o.position); o.updateMatrixWorld(true); };
    const yaw = (k) => Math.atan2(maju(k).x, maju(k).z);
    const geleng = (k, u, w) => { k.J.kepala.rotation.y += 0.34 * Math.sin(u * 8.5) * (w == null ? 1 : w); };
    const lihat = (k, p) => { if (k.lihat) k.lihat(p); };

    // ---------- jaket ke paku ----------
    function gantungJaket(k, t, u, o, q) {
      const paku = q.paku.getWorldPosition(v3(0, 0, 0)), r = q.lepas ? 1 - ss((u - 1.2) / 0.8) : ss(u / 1.2), up = q.lepas ? ss(u / 0.9) : 1 - ss((u - 1.9) / 0.6);
      GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.12 * up; Q.perut[0] -= 0.04 * up; }); Gerak.jagaLantai(k, 0); k.root.updateMatrixWorld(true);
      const sd = q.s || "R", sx = sd === "R" ? 1 : -1, y = tBahu(k), T = pjL(k), awal = lok(k, -0.14 * sx, y - 0.28, 0.24), tgt = paku.clone().addScaledVector(maju(k), -0.035).add(v3(0, 0.02, 0)), p = awal.clone().lerp(tgt, r);
      tg(k, sd, p, maju(k), v3(0, 1, 0).addScaledVector(maju(k), 0.15), up, lok(k, -0.7 * sx, y - 0.3, -0.2)); k.tangan(sd, "santai", "cubit", 1); k.root.updateMatrixWorld(true);   // matriks lengan baru, kalau tidak jaket ikut posisi tangan lama (di bawah)
      const J0 = q.jaket.getObjectByName("badanJaket"); J0.visible = true; if (r < 0.98) { const h = tlp(k, sd).localToWorld(v3(0, -0.075, 0.02)); J0.parent.updateMatrixWorld(true); J0.position.copy(J0.parent.worldToLocal(h)).add(v3(0, -0.01, 0)); }
      else J0.position.set(0, -0.03, 0.05);
      lihat(k, paku); return up;
    }
    // ---------- jongkok buka keran ----------
    function jongkokKeran(k, t, u, o, q) {
      const kr = q.keran.clone(); GerakX.jongkokRaih(k, t, Object.assign({ turun: 0.85 * ss(u / 0.5), s: "R", lihat: kr }, o)); if (o.naik) J.naik(k, o.naik); k.root.updateMatrixWorld(true);
      const pt = 0.5 * Math.sin(u * 5) * ss((u - 0.5) / 0.3); genggam(k, "R", kr.clone().add(v3(0, 0.03, 0)), v3(Math.cos(pt), 0, Math.sin(pt)), v3(0, -1, 0), ss(u / 0.45)); k.tangan("R", "santai", "genggam", 1);
      tg(k, "L", lok(k, 0.12, 0.42, 0.26), v3(0, -1, 0), maju(k), 1); jari(k, "L", 0.2, 0.3, 0.2); return kr;
    }
    // ---------- tepuk paralon ----------
    function tepukParalon(k, t, u, o, q) {
      GA.diri(k, t, o); k.root.updateMatrixWorld(true); const p = q.titik.clone(), d = p.clone().sub(k.posisi("bahuR")).setY(0).normalize(), tap = Math.max(0, Math.sin(u * 7)) * ss(u / 0.3) * (1 - ss((u - 1.4) / 0.3));
      cekam(k, "R", p.clone().addScaledVector(d, -0.05 * tap), d, v3(0, 1, 0), 0.055, 0.07); jari(k, "R", 0.15, 0.2, 0.1); lihat(k, p.clone().add(v3(0, 0.2, 0)));
    }
    // ---------- buka tutup drum ----------
    function bukaTutup(k, t, u, o, q) {
      const D = q.drum; D.updateMatrixWorld(true); const c = D.localToWorld(v3(0, 0.92, 0)), r = ss((u - 0.3) / 0.9);
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2 - 0.1 * r; Q.kepala[0] += 0.3; }); Gerak.jagaLantai(k, 0); k.root.updateMatrixWorld(true);
      const tt = D.getObjectByName("tutupDrum"), kanan = aL(k, -1, 0, 0), dekat = maju(k).negate();
      // tutup: dari menutup drum -> diangkat 0,3 m dan digeser ke kanan tokoh, sedikit dimiringkan menghadap tokoh
      const pc = c.clone().addScaledVector(kanan, 0.18 * r).add(v3(0, 0.32 * r, 0)).addScaledVector(dekat, 0.1 * r);
      tt.visible = true; tt.position.copy(D.worldToLocal(pc.clone().add(v3(0, -0.02, 0)))); tt.rotation.set(0, 0, 0); const ax = D.worldToLocal(D.position.clone().add(kanan.clone())).sub(D.worldToLocal(D.position.clone())).normalize(); tt.quaternion.setFromAxisAngle(v3(ax.z, 0, -ax.x).normalize(), -0.9 * r); tt.updateMatrixWorld(true);
      const tepi = tt.localToWorld(v3(0, 0.04, 0)).addScaledVector(dekat, 0.29); genggam(k, "R", tepi, kanan, v3(0, -1, 0).lerp(dekat.clone().negate(), r).normalize(), ss(u / 0.3)); k.tangan("R", "santai", "genggam", 1);
      cekam(k, "L", c.clone().addScaledVector(dekat, 0.3).addScaledVector(kanan, -0.12), v3(0, -1, 0), maju(k), 0, 0.07); jari(k, "L", 0.3, 0.6, 0.2);
      lihat(k, c.clone().add(v3(0, -0.2, 0))); return c;
    }
    // ---------- di dalam drum menyikat ----------
    function dalamDrum(k, t, u, q) {
      const D = q.drum; D.updateMatrixWorld(true); const c = D.localToWorld(v3(0, 0, 0)), a = q.arah || 0, y0 = q.dasar == null ? 0.2 : q.dasar;
      Gerak.diam(k, t, { asal: [c.x, c.z], arah: a }); J.naik(k, y0); k.root.updateMatrixWorld(true); const y = tBahu(k);
      const s1 = Math.sin(u * 9), s2 = Math.sin(u * 9 + 1.6), yd = y0 + 0.62; // dinding dalam di depan, tangan menyikat di dekat bibir drum
      const pR = c.clone().add(aL(k, -0.1 + 0.07 * s1, 0, 0.17)).setY(yd + 0.06 * s2), pL = c.clone().add(aL(k, 0.14, 0, 0.12)).setY(yd + 0.1);
      cekam(k, "R", pR, maju(k), v3(0, 1, 0), 0.035, 0.07); jari(k, "R", 0.6, 1.0, 0.4);
      tg(k, "L", pL.clone().add(v3(0, 0.25, 0)).addScaledVector(maju(k), 0.05), v3(0, -1, 0), maju(k), 1); jari(k, "L", 0.3, 0.4, 0.2);
      if (q.sikat) { const S = q.sikat; S.visible = true; const h = tlp(k, "R").localToWorld(v3(0, -0.07, 0.05)); S.position.copy(h); S.rotation.set(-P / 2, yaw(k), 0, "YXZ"); }
      lihat(k, pR); return pR;
    }
    // ---------- bungkus karung ----------
    function bungkus(k, t, u, o, q) {
      const D = q.drum; D.updateMatrixWorld(true); const c = D.localToWorld(v3(0, 0, 0)); GerakX.jongkokRaih(k, t, Object.assign({ turun: 0.35, lihat: c.clone().add(v3(0, 0.45, 0)) }, o)); k.root.updateMatrixWorld(true);
      const kk = cl(q.k == null ? u / 2 : q.k, 0, 1); D.userData.karung(kk); const yh = 0.06 + 0.85 * kk, sw = Math.sin(u * 4) * 0.35, dTokoh = k.root.position.clone().sub(c).setY(0).normalize();
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const a = Math.atan2(dTokoh.x, dTokoh.z) + sx * (0.75 + 0.1 * sw), n = v3(-Math.sin(a), 0, -Math.cos(a)); const p = c.clone().add(v3(Math.sin(a) * 0.31, Math.max(0.45, yh), Math.cos(a) * 0.31)); cekam(k, s, p, n, v3(0, 1, 0).addScaledVector(n, 0.2), 0.0, 0.07); jari(k, s, 0.2, 0.3, 0.2); }
    }
    // ---------- kuas roll ----------
    function roll(k, t, u, o, q) {
      const D = q.drum; D.updateMatrixWorld(true); const c = D.localToWorld(v3(0, 0, 0)); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2; }); k.root.updateMatrixWorld(true);
      const d = c.clone().sub(k.root.position).setY(0).normalize(), f = 0.5 + 0.5 * Math.sin(u * 4.2), yy = 0.25 + 0.55 * f, p = c.clone().addScaledVector(d, -0.31 - 0.04).setY(yy + 0.17);
      const R = q.kuas; R.visible = true; R.rotation.set(0, Math.atan2(d.x, d.z) + P / 2, 0); R.updateMatrixWorld(true);
      genggam(k, "R", p.clone().addScaledVector(d, -0.11), v3(0, 1, 0), d, 1); k.tangan("R", "santai", "genggam", 1); tempelGagang(k, "R", R, v3(0, 0.17, 0));
      tg(k, "L", lok(k, 0.16, tBahu(k) - 0.42, 0.14), v3(0, -1, 0), maju(k), 1); jari(k, "L", 0.3, 0.4, 0.2);
      if (q.k != null) D.userData.cat(q.k); lihat(k, p);
    }
    // ---------- rentang ----------
    function rentang(k, t, u, o) {
      const w = ss(u / 0.5), b = 0.06 * Math.sin(u * 3); GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.15 * w; Q.perut[0] -= 0.08 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { J.tel(k, s, [sx * (k.U.bahuX + T * 0.75), y + T * (0.45 + b), 0.08], [0, 0.2, 1], [sx, 0.5, 0], [sx * 0.6, y - 0.2, -0.4], w); k.tangan(s, "santai", "buka", w); }
    }
    // ---------- HP ----------
    function pegangHP(k, t, o, q) {
      GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true); const y = tBahu(k), p = lok(k, -0.04, y + 0.02, 0.25), n = aL(k, 0, 0.75, -1).normalize().negate();
      cekam(k, "R", p, n, aL(k, 0.25, 1, 0.5), 0.009, 0.054); jari(k, "R", 0.02, 1.35, 0); pas(k, "R", q.hp, [0, -0.054, 0.015 + 0.009 / skl(k)], [0, -1, 0], [-1, 0, 0]); lihat(k, p);
    }
    // ---------- es ke cahaya ----------
    function angkatEs(k, t, u, o, q) {
      const w = ss(u / 0.6); GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.3 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k), p = lok(k, q.x == null ? -0.15 : q.x, y - 0.05 + 0.2 * w, 0.3 + 0.04 * w);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, p.clone().add(aL(k, sx * 0.055, 0, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0).addScaledVector(maju(k), 0.3), 0.0, 0.06); jari(k, s, 0.3, 0.5, 0.3); }
      const E = q.es; E.visible = true; E.position.copy(p).add(v3(0, -0.06, 0)); E.rotation.set(0, yaw(k), 0); lihat(k, p);
    }
    // ---------- dorong gerobak ----------
    function dorongGerobak(k, t, o, q) {
      Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); k.root.updateMatrixWorld(true); const G = q.gerobak, a = yaw(k), y = tBahu(k);
      G.visible = true; G.rotation.set(0, a - P / 2, 0); G.position.copy(lok(k, 0, 0, 0.42 + 0.85)).setY(0); G.updateMatrixWorld(true);
      const [h1, h2] = G.userData.pegangan.map((p) => G.localToWorld(p.clone())), d = h2.clone().sub(h1).normalize();
      // pegangan kiri tokoh = yang searah +x lokal tokoh
      const kiri = aL(k, 1, 0, 0), hL = h1.clone().sub(k.root.position).dot(kiri) > 0 ? h1 : h2, hR = hL === h1 ? h2 : h1;
      for (const [s, h] of [["L", hL], ["R", hR]]) { genggam(k, s, h.clone().add(v3(0, 0.0, 0)), d, aL(k, 0, -0.5, 1), 1); k.tangan(s, "santai", "genggam", 1); }
      lihat(k, G.position.clone().add(v3(0, 0.6, 0)).addScaledVector(maju(k), 2));
    }
    // ---------- jinjing cool box ----------
    function jinjingCool(k, t, o, q) {
      Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); k.root.updateMatrixWorld(true); const C = q.cool, y = tBahu(k), T = pjL(k);
      const h = lok(k, -(k.U.bahuX + 0.22), y - T * 0.9 + 0.02, 0.03); genggam(k, "R", h, maju(k), aL(k, 1, 0, 0), 1); k.tangan("R", "santai", "genggam", 1);
      C.visible = true; C.rotation.set(0, yaw(k) + P / 2, 0); C.position.copy(h).add(v3(0, -0.34, 0)).add(aL(k, -0.05, 0, 0));
    }
    // ---------- duduk menulis ----------
    function tulis(k, t, u, q) {
      const M = q.meja; M.updateMatrixWorld(true); const m = M.localToWorld(v3(0, 0.55, 0)), a = q.arah == null ? 0 : q.arah;
      Gerak.duduk(ada(k), t, { kursi: [m.x, m.z - (q.jarak || 0.6)], arah: a, dudukY: q.dudukY || 0.31, tDuduk: -9 }); J.naik(k, q.naik == null ? 0.18 : q.naik); if (q.buku) { k.J.perut.rotation.x += 0.34; } k.root.updateMatrixWorld(true);   // condong ke buku saat menulis
      // 23 Des: ujung pena di akhir tulisan terakhir (q.buku) + pegangan tripod: pena miring ±45° ke arah bahu kanan, bukan digenggam tegak seperti pisau
      const B0 = q.buku; let pen; if (B0) { B0.updateMatrixWorld(true); pen = B0.localToWorld(B0.userData.ujung()).add(v3(0.004 * Math.sin(u * 13), 0, 0.003 * Math.sin(u * 9))); } else pen = m.clone().add(v3(-0.06 + 0.04 * Math.sin(u * 3.1), 0.0, 0.03 + 0.012 * Math.sin(u * 11)));
      const P0 = q.pulpen, dP = v3(0, 0.78, 0).addScaledVector(maju(k), -0.42).addScaledVector(aL(k, -1, 0, 0), 0.46).normalize();
      const gP = pen.clone().addScaledVector(dP, 0.042 * skl(k)), hd = aL(k, 0.75, -0.55, 0.25);
      genggam(k, "R", gP, dP, hd, 1); k.tangan("R", { jari: [0.38, 0.55, 0.82, 0.9], jempol: 0.5, sebar: 0.05 });
      if (P0) { k.root.updateMatrixWorld(true); P0.visible = true; P0.position.copy(pen).addScaledVector(dP, 0.065); P0.quaternion.setFromUnitVectors(v3(0, 0, 1), dP); }
      cekam(k, "L", m.clone().add(v3(q.buku ? 0.22 : 0.14, 0.005, q.buku ? -0.07 : -0.02)), v3(0, -1, 0), v3(-0.3, 0, 1), 0.0, 0.07); jari(k, "L", 0.06, 0.08, 0.1); lihat(k, pen);
    }
    // ---------- ulek es ----------
    function ulek(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.18; Q.kepala[0] += 0.25; }); k.root.updateMatrixWorld(true);
      const e = q.es.getWorldPosition(v3(0, 0, 0)), f = Math.abs(Math.sin(u * P / 0.65)), U = q.ulekan;   // hantaman (f = 0) di u = 0, 0,65, 1,3 …
      q.es.updateMatrixWorld(true); const atas = new T3.Box3().setFromObject(q.es).max.y, ujung = atas + 0.2 * f;
      U.visible = true; U.rotation.set(0, 0, 0); let p = e.clone().setY(ujung + 0.19);
      for (let n = 0; n < 2; n++) { genggam(k, "R", p, v3(0, 1, 0), aL(k, 1, 0, 0), 1); k.tangan("R", "santai", "genggam", 1); tempelGagang(k, "R", U, v3(0, 0.11, 0)); U.updateMatrixWorld(true); p.y += ujung - new T3.Box3().setFromObject(U).min.y; }
      cekam(k, "L", e.clone().add(aL(k, 0.09, 0.05, 0)), aL(k, -1, 0, 0), v3(0, 1, 0).addScaledVector(maju(k), 0.4), 0.0, 0.06); jari(k, "L", 0.3, 0.5, 0.2); lihat(k, e);
    }
    // ---------- kepal serutan ----------
    function kepal(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12; Q.kepala[0] += 0.28; }); k.root.updateMatrixWorld(true); const y = tBahu(k), p = lok(k, 0, y - 0.12, 0.27), sq = 0.5 + 0.5 * Math.sin(u * 6);
      cekam(k, "L", p.clone().add(v3(0, -0.035, 0)), v3(0, 1, 0), aL(k, -0.4, 0, 1), 0.0, 0.065); jari(k, "L", 0.35 + 0.2 * sq, 0.5, 0.2);
      cekam(k, "R", p.clone().add(v3(0, 0.045, 0)), v3(0, -1, 0), aL(k, 0.4, 0, 1), 0.0, 0.065); jari(k, "R", 0.4 + 0.3 * sq, 0.6, 0.3);
      const B = q.kepal; if (B) { B.visible = true; B.position.copy(p).add(v3(0, -0.03, 0)); B.scale.setScalar(0.8 - 0.06 * sq); } lihat(k, p);
    }
    // ---------- sodor uang ----------
    function sodorUang(k, t, u, o, q) {
      const w = ss(u / 0.6); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.08 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k), p = lok(k, -0.06, y - 0.2 + 0.05 * w, 0.14 + T * 0.55 * w);
      cekam(k, "R", p, v3(0, 1, 0), aL(k, 0.1, 0, 1), 0.0, 0.1); jari(k, "R", 0.05, 0.1, 0.55); if (q.uang) pas(k, "R", q.uang, [0, -0.105, -0.0155], [0, -1, 0], [0, 0, 1]); return p;
    }
    // ---------- semangat ----------
    function semangat(k, t, u, o) {
      const w = ss(u / 0.35), b = Math.max(0, Math.sin(u * 9)) * ss(u / 0.4) * 0.05; GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.1 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      J.tel(k, "R", [-(k.U.bahuX + 0.02), y + T * 0.55 + b, 0.12], [0, 0, 1], [0, 1, 0.1], [-0.7, y - 0.2, -0.2], w); k.tangan("R", "santai", "genggam", w);
      J.tel(k, "L", [0.08, y - 0.28, 0.24], [-0.6, 0.2, 0.6], [0, 1, 0.3], [0.7, y - 0.5, -0.2], w * 0.9); k.tangan("L", "santai", "genggam", w);
    }
    // ---------- lempar pulpen ----------
    function lemparPulpen(k, t, u, o, q) {
      const w = ss(u / 0.25); GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.25 * ss((u - 0.3) / 0.4); }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k);
      J.tel(k, "R", [-(k.U.bahuX + 0.02), y + T * (0.3 + 0.65 * w), 0.06 + 0.06 * (1 - w)], [0, 0.4, 1], [0, 1, 0.2], [-0.7, y - 0.2, -0.2], 1); k.tangan("R", "santai", w > 0.6 ? "buka" : "genggam", 1);
      const P0 = q.pulpen; if (P0) { P0.visible = true; const s = Math.max(0, u - 0.3), h = tlp(k, "R").localToWorld(v3(0, -0.06, 0.02)); P0.position.copy(h).add(v3(0, 3.2 * s - 4.9 * s * s, 0)); P0.rotation.set(s * 12, 0, s * 5); }
    }
    // ---------- ngakak menunjuk ----------
    const ngakakTunjuk = (k, t, u, o, q) => GA.ngakak(k, t, u, Object.assign({ tunjuk: q && q.ke }, o));
    // ---------- tuang jeriken (mengejek) ----------
    function tuangJeriken(k, t, u, o, q) {
      const r = ss(u / 0.6), mr = ss((u - 0.6) / 0.5); GA.diri(k, t, o, (Q) => { Q.perut[0] -= 0.06 * mr; }); k.root.updateMatrixWorld(true); const y = tBahu(k), T = pjL(k), Jr = q.jer;
      const p = lok(k, -0.02, y - 0.25 + 0.3 * r, 0.32); Jr.visible = true; Jr.rotation.set(0, yaw(k) + P / 2, mr * 1.1, "YXZ"); Jr.position.copy(p).add(v3(0, -0.2, 0));
      Jr.updateMatrixWorld(true); const gg = Jr.localToWorld(v3(0, 0.37, 0)), dd = aL(k, 1, 0, 0);
      genggam(k, "R", gg, dd, v3(0, -1, 0), 1); k.tangan("R", "santai", "genggam", 1); const bw = Jr.localToWorld(v3(0.0, -0.01, 0));
      k.tangan("L", "santai");   // tangan kiri bebas, satu tangan menjinjing gagang (gaya mengejek) lihat(k, q.lihat || p.clone().addScaledVector(maju(k), 3));
    }
    // ---------- dua orang angkat drum ----------
    function angkatDrum(a, b, t, u, oa, ob, q) {
      const D = q.drum, h = 0.15 + 0.25 * ss(u / 0.8); const pa = v3(oa.asal[0], 0, oa.asal[1]), pb = v3(ob.asal[0], 0, ob.asal[1]), c = pa.clone().lerp(pb, 0.5);
      D.visible = true; D.position.copy(c).setY(h); D.rotation.set(0, 0, 0); D.updateMatrixWorld(true);
      for (const [k, o] of [[a, oa], [b, ob]]) { GerakX.jongkokRaih(k, t, Object.assign({ turun: 0.35 * (1 - ss(u / 0.8)) + 0.1 }, o)); k.root.updateMatrixWorld(true); const d = c.clone().sub(k.root.position).setY(0).normalize();
        for (const [s, sx] of [["L", 1], ["R", -1]]) { const n0 = aL(k, sx * 0.55, 0, 0), p = c.clone().addScaledVector(d, -0.27).addScaledVector(n0, 0.4).setY(h + 0.45); cekam(k, s, p, d.clone().addScaledVector(aL(k, -sx, 0, 0), 0.6), v3(0, 1, 0), 0.0, 0.06); jari(k, s, 0.5, 0.7, 0.3); } }
    }
    // ---------- timbang ikan ----------
    function timbang(k, t, u, o, q) {   // 23 Des: aksi utuh (dulu diam sesudah 0,8 dtk): angkat -> taruh di timbangan (piring turun) -> serahkan ke q.ke
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.15; Q.kepala[0] += 0.25; }); k.root.updateMatrixWorld(true); const tb = q.timbangan.getWorldPosition(v3(0, 0, 0));
      const a = ss(u / 0.55), b = ss((u - 0.55) / 0.3), c = q.ke ? ss((u - 1.05) / 0.6) : 0, dip = 0.018 * b * (1 - c) * (1 + 0.4 * Math.sin((u - 0.55) * 16) * Math.exp(-(u - 0.55) * 5));
      const awal = lok(k, -0.08, tBahu(k) - 0.3, 0.25), atas = tb.clone().add(v3(0, 0.24, 0)), taruh = tb.clone().add(v3(0, 0.19 - dip, 0));
      let p = awal.clone().lerp(atas, a).add(v3(0, 0.08 * Math.sin(P * a), 0)); p.lerp(taruh, b);
      if (q.ke) { const ke = q.ke.clone().setY(tb.y + 0.32), d = ke.clone().sub(tb).setY(0).normalize(); p.lerp(tb.clone().addScaledVector(d, 0.32).setY(tb.y + 0.3), c); }
      const piring = q.timbangan.children[1]; if (piring) piring.position.y = 0.14 - dip;
      cekam(k, "R", p, v3(0, -1, 0), maju(k), 0.0, 0.07); jari(k, "R", 0.5, 0.7, 0.4); if (q.ikan) { q.ikan.visible = true; q.ikan.position.copy(tlp(k, "R").localToWorld(v3(0, -0.07, 0.03))); q.ikan.rotation.set(0, yaw(k) + P / 2, 0); }
      tg(k, "L", tb.clone().add(aL(k, 0.18, 0.06, -0.05)), v3(0, -1, 0), maju(k), 1); lihat(k, c > 0.3 && q.ke ? q.ke.clone().setY(tb.y + 0.5) : tb); return p;
    }
    return { diri, ada, tg, cekam, jari, pas, genggam, tempelGagang, geleng, gantungJaket, jongkokKeran, tepukParalon, bukaTutup, dalamDrum, bungkus, roll, rentang, pegangHP, angkatEs, dorongGerobak, jinjingCool, tulis, ulek, kepal, sodorUang, semangat, lemparPulpen, ngakakTunjuk, tuangJeriken, angkatDrum, timbang };
  }
  window.GerakHujan = { buat };
})();
