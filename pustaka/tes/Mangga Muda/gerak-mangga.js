/* GERAK "MANGGA MUDA" (23 Des 2026) — GerakMangga.buat(K) -> GM.*  (semua fungsi GerakSepatu + GerakHujan ikut tersedia)
   Pasang setelah gerak-jalan.js + gerak-alpukat.js + ../Air Hujan/gerak-hujan.js + ../Sepatu Kuning/gerak-sepatu.js.
   Deterministik: t = waktu global, u = detik sejak aksi mulai. Lokal tokoh: +z maju, +x = KIRI tokoh. o = { asal:[x,z], arah, naik }
     tumpah(k,t,u,o,{keranjang,ke})            keranjang dipeluk dua tangan di pinggang lalu dimiringkan ke depan (ke = titik jatuh); return miring 0..1
     tikus(k,t,u,o)                            dua telunjuk di depan mulut menirukan gigi tikus, badan terguncang tertawa
     petik(k,t,u,{tangga,tinggi,ke,n})         di anak tangga: kiri memegang ibu tangga, kanan meraih titik ke lalu menarik (n kali per detik)
     bungkusTangga(k,t,u,{tangga,tinggi,ke})   di anak tangga: dua tangan melingkari titik ke (membungkus kantong)
     pikulTangga(k,t,o,{tangga})               berjalan memikul tangga di bahu kanan (tangga mendatar sejajar arah jalan)
     pindai(k,t,u,o,{barang,dari,ke})          kasir: kanan memindahkan barang melewati pemindai, kiri di meja
     balikKaleng(k,t,u,o,{kaleng})             kaleng dibalik di depan dada, digoyang
     ambil(k,t,u,o,{ke,benda})                 membungkuk meraih titik ke lalu mengangkat benda ke dada (u 0..1,1)
     kupas(k,t,u,o,{meja,mangga,pisau})        kiri memegang mangga di atas talenan, kanan menggerakkan pisau mengupas/mengiris
     tata(k,t,u,o,{benda,dari,ke})             dua tangan memindahkan benda dari titik dari ke titik ke (u 0..0,9)
     angkatKeranjang(k,t,o,{keranjang,jalan,turun})  keranjang dijinjing dua tangan di depan perut */
(() => {
  "use strict";
  function buat(K) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const GS = GerakSepatu.buat(K), { ada, cekam, jari, genggam, tg } = GS;
    const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1);
    const yaw = (k) => Math.atan2(maju(k).x, maju(k).z), lihat = (k, p) => { if (k.lihat) k.lihat(p); };
    const titikTangga = (Tg, y, z) => { Tg.updateMatrixWorld(true); return Tg.localToWorld(v3(0, y, z)); };
    const keTangga = (k, t, Tg, yf, e, jr) => { const d = Tg.localToWorld(v3(0, 0, 1)).sub(Tg.localToWorld(v3(0, 0, 0))), yawT = Math.atan2(d.x, d.z) + P, f = titikTangga(Tg, 0, jr || 0.32);
      Gerak.diam(ada(k, e), t, { asal: [f.x, f.z], arah: yawT }); J.naik(k, yf); k.root.updateMatrixWorld(true); };

    function tumpah(k, t, u, o, q) {
      const w = ss(u / 0.35), m = ss((u - 0.25) / 0.55); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12 + 0.18 * m; Q.kepala[0] += 0.2 * m; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), c = lok(k, 0, y - 0.5 + 0.12 * m, 0.34 + 0.12 * m), Kr = q.keranjang; Kr.visible = true; Kr.position.copy(c).add(v3(0, -0.1, 0)); Kr.rotation.set(0, yaw(k), 0); Kr.rotateX(1.5 * m); Kr.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = Kr.localToWorld(v3(sx * 0.255, 0.21, 0)); cekam(k, s, p, aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.7, 0.3); }
      if (q.ke) lihat(k, q.ke); return m;
    }
    function tikus(k, t, u, o) {
      const g = Math.abs(Math.sin(u * 8)), w = ss(u / 0.3); GA.diri(k, t, o, (Q) => { Q.perut[0] += (-0.12 + 0.06 * g) * w; Q.kepala[0] += (-0.08 + 0.08 * g) * w; }); k.root.updateMatrixWorld(true);
      const kp = k.posisi("kepala"), mulut = kp.clone().add(v3(0, -0.09, 0)).addScaledVector(maju(k), 0.24);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { tg(k, s, mulut.clone().add(aL(k, sx * 0.03, 0.01 * g, 0)), v3(0, -1, 0), maju(k), w); k.tangan(s, "santai", "tunjuk", w); }
    }
    function petik(k, t, u, q) {
      const Tg = q.tangga, yf = q.tinggi == null ? 0.8 : q.tinggi; keTangga(k, t, Tg, yf, q.e, q.jarak); const pL = titikTangga(Tg, yf + 1.05, 0.03).add(aL(k, 0.2, 0, 0));
      genggam(k, "L", pL, v3(0, 1, 0), maju(k), 1); k.tangan("L", "santai", "genggam", 1);
      const f = (u * (q.n || 1.2)) % 1, tarik = f < 0.6 ? ss(f / 0.6) : 1 - ss((f - 0.6) / 0.4), p = q.ke.clone().add(v3(0, -0.04 * tarik, 0)).addScaledVector(maju(k), -0.06 * tarik);
      cekam(k, "R", p, maju(k).negate(), v3(0, 1, 0), 0, 0.05); jari(k, "R", 0.6 + 0.3 * (1 - tarik), 0.8, 0.5); lihat(k, q.ke);
    }
    function naik(k, t, u, q) {   // memanjat bertahap per anak tangga: kaki depan naik -> badan terangkat -> kaki belakang menyusul; tangan bergantian meraih tiang
      const Tg = q.tangga, d = q.dur || 1.6, a = q.dari || 0, b = q.ke == null ? 1.0 : q.ke, n = Math.max(1, Math.round((b - a) / (q.rung || 0.366))), st = (b - a) / n;
      const uu = Math.min(u, d - 1e-4) / d * n, i = Math.min(n - 1, Math.floor(uu)), f = u >= d ? 1 : uu - i, L0 = a + st * i;
      const yb = L0 + st * ss((f - 0.3) / 0.6); keTangga(k, t, Tg, yb, q.e, q.jarak); k.J.perut.rotation.x += 0.04; k.root.updateMatrixWorld(true);
      const kd = i % 2 ? "R" : "L", kb = kd === "L" ? "R" : "L", fw = maju(k);
      const kakiY = { [kd]: L0 + st * ss(f / 0.45), [kb]: L0 + st * ss((f - 0.6) / 0.4) }, ang = { [kd]: Math.sin(P * Math.min(1, f / 0.45)), [kb]: f > 0.6 ? Math.sin(P * (f - 0.6) / 0.4) : 0 };
      for (const s of ["L", "R"]) { const p0 = k.posisi("kaki" + s), dy = kakiY[s] - yb; if (Math.abs(dy) < 1e-3 && ang[s] < 1e-3) continue;
        const tg_ = p0.clone().add(v3(0, dy + 0.06 * ang[s], 0)).addScaledVector(fw, 0.05 * ang[s] + 0.08 * Math.min(1, Math.max(0, dy) / st));
        k.ik("kaki" + s, tg_, p0.clone().addScaledVector(fw, 1).add(v3(0, 0.5, 0))); }
      const td = kd === "L" ? "R" : "L", tb2 = kd, hY = { [td]: L0 + st * ss(f / 0.4), [tb2]: L0 + st * ss((f - 0.55) / 0.4) };
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = titikTangga(Tg, hY[s] + 1.05 + 0.08 * (s === td ? Math.sin(P * Math.min(1, f / 0.4)) : 0), 0.03).add(aL(k, sx * 0.2, 0, 0));
        genggam(k, s, p, v3(0, 1, 0), maju(k), 1); k.tangan(s, "santai", "genggam", 1); }
      lihat(k, titikTangga(Tg, yb + 1.9, 0));
    }
    function bungkusTangga(k, t, u, q) {
      const Tg = q.tangga, yf = q.tinggi == null ? 0.8 : q.tinggi; keTangga(k, t, Tg, yf, q.e, q.jarak); const a = u * 7;
      if (q.kantong) {   // 23 Des: tangan benar-benar memegang kantong — kanan menarik bibir kantong turun menutup buah lalu memelintir kawat di leher, kiri menyangga buah dari bawah lalu memegang badan kantong
        const kt = q.kantong; kt.updateMatrixWorld(true); const top = kt.getWorldPosition(v3(0, 0, 0)), sc = kt.getWorldScale(v3(0, 0, 0)).y, w = kt.visible ? kt.children[0].scale.y : 0, len = 0.232 * sc * w;
        const bx = new T3.Box3().setFromObject(q.buah), bc = bx.getCenter(v3(0, 0, 0)), kiri = aL(k, 1, 0, 0), mj = maju(k), a3 = q.a3 != null ? q.a3 : ss((u - 1.65) / 0.35), tw = Math.sin(u * 16);
        const rim = top.clone().add(v3(0, -len, 0)), pRim = rim, pLeher = top.clone().add(v3(0, -0.004, 0)).addScaledVector(mj, 0.003 * tw);
        cekam(k, "R", pRim.clone().lerp(pLeher, a3), mj.clone().lerp(kiri.clone().add(mj.clone().multiplyScalar(0.6)), a3), v3(0, -1, 0).lerp(v3(0, 1, 0), a3), lerp(0.062 * sc, 0.012 * sc, a3), lerp(0.03, 0.05, a3));
        jari(k, "R", lerp(0.7, 0.85 + 0.05 * tw, a3), lerp(0.8, 0.95, a3), lerp(0.6, 0.8, a3));
        const lepas = ss((w - 0.75) / 0.2), bawah = v3(bc.x, Math.min(bx.min.y, rim.y) - 0.004, bc.z), sisi = top.clone().add(v3(0, -0.12 * sc, 0));
        cekam(k, "L", bawah.clone().lerp(sisi, lepas), v3(0, 1, 0).lerp(kiri.clone().negate(), lepas), mj.clone().addScaledVector(kiri, -0.3).lerp(v3(0, 1, 0), lepas), lerp(0.004, 0.07 * sc, lepas), lerp(0.03, 0.05, lepas));
        jari(k, "L", lerp(0.35, 0.5, lepas), lerp(0.45, 0.6, lepas), 0.3); lihat(k, bc); return;
      }
      for (const [s, sx, ph] of [["L", 1, 0], ["R", -1, P]]) { const p = q.ke.clone().add(aL(k, sx * (0.07 + 0.015 * Math.sin(a + ph)), 0.02 * Math.cos(a + ph), -0.05)); cekam(k, s, p, aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, s, 0.4, 0.6, 0.3); }
      lihat(k, q.ke);
    }
    function pikulTangga(k, t, o, q) {
      Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); k.root.updateMatrixWorld(true); const y = tBahu(k), Tg = q.tangga, bahu = lok(k, -(k.U.bahuX + 0.05), y + 0.1, 0);
      Tg.visible = true; Tg.position.copy(bahu).addScaledVector(maju(k), -1.3).add(aL(k, -0.2, 0, 0)); Tg.quaternion.setFromUnitVectors(v3(0, 1, 0), maju(k)); Tg.rotateY(P / 2); Tg.updateMatrixWorld(true);
      genggam(k, "R", lok(k, -(k.U.bahuX - 0.02), y + 0.1, 0.28), maju(k), v3(0, 1, 0), 1); k.tangan("R", "santai", "genggam", 1);
    }
    function pindai(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12; Q.kepala[0] += 0.2; }); k.root.updateMatrixWorld(true); const f = (u * 0.9) % 1, w = ss(f / 0.7), B = q.barang;
      const p = q.dari.clone().lerp(q.ke, w).add(v3(0, 0.07 * Math.sin(P * w), 0)); if (B) { B.visible = true; B.position.copy(p).add(v3(0, -0.03, 0)); B.rotation.set(0, yaw(k), 0); }
      cekam(k, "R", p.clone().add(v3(0, 0.05, 0)), v3(0, -1, 0), maju(k), 0, 0.06); jari(k, "R", 0.5, 0.7, 0.4);
      tg(k, "L", lok(k, 0.25, tBahu(k) - 0.48, 0.32).setY(q.dari.y + 0.01), v3(0, -1, 0), maju(k), 1); lihat(k, p);
    }
    function balikKaleng(k, t, u, o, q) {
      const w = ss(u / 0.5), g = Math.sin(u * 14) * 0.02 * ss((u - 0.5) / 0.2); GA.diri(k, t, o, (Q) => { Q.kepala[0] += 0.25; }); k.root.updateMatrixWorld(true);
      const p = lok(k, 0, tBahu(k) - 0.06 + g, 0.4), C = q.kaleng; C.visible = true; C.position.copy(p).add(v3(0, 0.07 * Math.cos(P * w), 0)); C.rotation.set(0, yaw(k), P * w); C.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, p.clone().add(aL(k, sx * 0.085, 0, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, s, 0.5, 0.7, 0.3); }
      lihat(k, p);
    }
    function ambil(k, t, u, o, q) {
      const r = ss(u / 0.55), a = ss((u - 0.55) / 0.5), b = r * (1 - a); GA.diri(k, t, o, (Q) => { const bk = q.bungkuk == null ? 1 : q.bungkuk; Q.perut[0] += 0.55 * b * bk + 0.08; Q.kepala[0] += 0.3 * b * bk; }); k.root.updateMatrixWorld(true);
      const dada = q.dada ? lok(k, q.dada[0], tBahu(k) + q.dada[1], q.dada[2]) : lok(k, -0.05, tBahu(k) - 0.22, 0.26), awal = lok(k, -0.12, tBahu(k) - 0.55, 0.2); if (q.minY != null) { awal.y = Math.max(awal.y, q.minY); dada.y = Math.max(dada.y, q.minY); } const p = a > 0 ? q.ke.clone().lerp(dada, a) : awal.lerp(q.ke, r);
      cekam(k, "R", p, v3(0, -1, 0).lerp(aL(k, 0, 0, -1), a), maju(k), 0, 0.05); jari(k, "R", 0.6, 0.8, 0.4);
      if (q.benda) { const B = q.benda; B.visible = r > 0.95 || a > 0; B.position.copy(p).add(v3(0, -0.02, 0)); }
      tg(k, "L", lok(k, 0.2, tBahu(k) - 0.45, 0.1), v3(0, -1, 0), maju(k), 1); lihat(k, q.ke);
    }
    function kupas(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2; Q.kepala[0] += 0.35; }); k.root.updateMatrixWorld(true);
      const m = q.meja.clone(), c = m.clone().add(v3(0, 0.09, 0)).addScaledVector(maju(k), -0.02), s = Math.sin(u * 9);
      if (q.mangga) { const M = q.mangga; M.visible = true; M.position.copy(c).add(aL(k, 0.03, 0.08, 0)); M.rotation.set(0, yaw(k), P / 2 - 0.3); }
      cekam(k, "L", c.clone().add(aL(k, 0.08, 0.02, 0)), aL(k, -1, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, "L", 0.6, 0.8, 0.4);
      const pr = c.clone().add(aL(k, -0.07, 0.03 + 0.03 * s, 0.02 * s)); cekam(k, "R", pr, aL(k, 1, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, "R", 0.8, 0.9, 0.6);
      if (q.pisau) { const Ps = q.pisau; Ps.visible = true; Ps.position.copy(pr).add(aL(k, 0.05, 0, 0)); Ps.quaternion.setFromUnitVectors(v3(0, 0, 1), aL(k, 1, 0.2, 0).normalize()); }
      lihat(k, c);
    }
    // pisau ditaruh di pose benar dulu (ujung tip, sumbu bilah dK, lebar bilah wX), lalu tangan meraih gagangnya: bilah tak pernah menembus benda
    function pisauDi(k, s, Ps, tip, dK, wX, hadap, sc) {
      sc = sc || 0.45; Ps.visible = true; Ps.scale.setScalar(sc); const z = dK.clone().normalize(), x = wX.clone().addScaledVector(z, -wX.dot(z)).normalize(), y = new V().crossVectors(z, x);
      Ps.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(x, y, z)); Ps.position.copy(tip).addScaledVector(z, -0.22 * sc); Ps.updateMatrixWorld(true);
      const gg = tip.clone().addScaledVector(z, -(0.22 + 0.05) * sc); genggam(k, s, gg, z, hadap, 1); k.tangan(s, "santai", "genggam", 1); return gg;
    }
    function lubangiBotol(k, t, u, o, q) {   // botol tegak dipegang kiri; kanan menusukkan ujung pisau ke sisi botol (lubang samping y 0,16), dua kali
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.22; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const c = q.dasar, Bt = q.botol, kiri = aL(k, 1, 0, 0); Bt.visible = true; Bt.position.copy(c); Bt.rotation.set(0, 0, 0); Bt.updateMatrixWorld(true);
      cekam(k, "L", c.clone().add(v3(0, 0.11, 0)).addScaledVector(kiri, 0.047), kiri.clone().negate(), v3(0, 1, 0).addScaledVector(maju(k), 0.6), 0, 0.05); jari(k, "L", 0.7, 0.8, 0.5);
      const f = (u * 1.5) % 1, dor = f < 0.4 ? ss(f / 0.4) : 1 - ss((f - 0.4) / 0.6), dK = kiri.clone(), lub = c.clone().add(v3(0, 0.16, 0)).addScaledVector(dK, -0.046);
      pisauDi(k, "R", q.pisau, lub.clone().addScaledVector(dK, -0.08 + 0.088 * dor), dK, v3(0, 1, 0), v3(0, -1, 0).addScaledVector(maju(k), 0.3), 0.42);
      lihat(k, lub); return { kena: u * 1.5 >= 0.38 };
    }
    function kupasIris(k, t, u, o, q) {   // u < tk: kiri memegang mangga miring di atas talenan, bilah pisau menyusuri kulit (tidak menembus), kulit memanjang; sesudahnya: mangga kupas di talenan diiris
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.24; Q.kepala[0] += 0.36; }); k.root.updateMatrixWorld(true);
      const tk = q.tk == null ? 0.75 : q.tk, m0 = q.meja.clone(), kiri = aL(k, 1, 0, 0), fw = maju(k), Mg = q.mangga, Kp = q.kupasan;
      if (u < tk) {
        const ax = kiri.clone().add(v3(0, 0.45, 0)).addScaledVector(fw, -0.15).normalize(), M = m0.clone().add(v3(0, 0.13, 0)).addScaledVector(kiri, 0.02);
        Mg.visible = true; Mg.quaternion.setFromUnitVectors(v3(0, 1, 0), ax); Mg.position.copy(M).addScaledVector(ax, 0.085); Mg.updateMatrixWorld(true); if (Kp) Kp.visible = false;
        cekam(k, "L", M.clone().addScaledVector(ax, 0.055).add(v3(0, -0.045, 0)), v3(0, 1, 0), fw.clone().addScaledVector(kiri, 0.2), 0, 0.045); jari(k, "L", 0.75, 0.85, 0.5);
        const g = (u * 2.6) % 1, w = ss(g / 0.75), atas = v3(0, 1, 0).addScaledVector(ax, -ax.y).normalize().lerp(fw.clone().negate(), 0.25).normalize(),   // normal permukaan sisi atas-depan
          kontak = M.clone().addScaledVector(ax, lerp(0.03, -0.075, w)).addScaledVector(atas, 0.053 + 0.012 * (g > 0.75 ? ss((g - 0.75) / 0.25) : 0));
        pisauDi(k, "R", q.pisau, kontak.clone().addScaledVector(ax, 0.035), ax.clone(), ax.clone().cross(atas), atas.clone().negate(), 0.46);
        if (q.kulit) { q.kulit.visible = true; q.kulit.children.forEach((c, i) => (c.visible = i < 1 + u * 5)); }
        lihat(k, M); return { fase: 0 };
      }
      const v = u - tk, h = (v * 2.8) % 1, turun = h < 0.45 ? ss(h / 0.45) : 1 - ss((h - 0.45) / 0.55), C = m0.clone().add(v3(0, 0.0, 0)).addScaledVector(kiri, 0.03).addScaledVector(fw, 0.02);
      Mg.visible = false; if (Kp) { Kp.visible = true; Kp.quaternion.setFromUnitVectors(v3(0, 1, 0), kiri.clone().addScaledVector(fw, 0.2).normalize()); Kp.position.copy(C).add(v3(0, 0.045, 0)).addScaledVector(kiri, 0.075); }
      cekam(k, "L", C.clone().add(v3(0, 0.09, 0)).addScaledVector(kiri, 0.06), v3(0, -1, 0), fw.clone(), 0, 0.04); jari(k, "L", 0.9, 1.0, 0.4);   // jari mencengkeram dari atas (cakar)
      const potong = C.clone().addScaledVector(kiri, -0.01 + 0.006 * Math.floor(v * 2.8)), dK = fw.clone().add(v3(0, -0.12, 0)).normalize();
      pisauDi(k, "R", q.pisau, potong.clone().add(v3(0, 0.03 + 0.08 * (1 - turun), 0)).addScaledVector(dK, 0.04), dK, v3(0, 1, 0), kiri.clone(), 0.46);
      if (q.kulit) q.kulit.visible = true; if (q.irisan) { q.irisan.visible = true; q.irisan.children.forEach((c, i) => (c.visible = i < 1 + v * 2.8 * 1.2)); }
      lihat(k, C); return { fase: 1 };
    }
    function tulis(k, t, u, q) {   // salinan GH.tulis dengan pena lebih tegak & dijepit lebih tinggi: pergelangan terangkat, lengan bawah tak masuk meja
      const M = q.meja; M.updateMatrixWorld(true); const m = M.localToWorld(v3(0, 0.55, 0)), a = q.arah == null ? 0 : q.arah, skl = k.root.getWorldScale(v3(0, 0, 0)).x;
      Gerak.duduk(ada(k), t, { kursi: [m.x, m.z - (q.jarak || 0.6)], arah: a, dudukY: q.dudukY || 0.31, tDuduk: -9 }); J.naik(k, q.naik == null ? 0.18 : q.naik); if (q.buku) k.J.perut.rotation.x += 0.34; k.root.updateMatrixWorld(true);
      const B0 = q.buku; B0.updateMatrixWorld(true); const pen = B0.localToWorld(B0.userData.ujung()).add(v3(0.004 * Math.sin(u * 13), 0, 0.003 * Math.sin(u * 9)));
      const P0 = q.pulpen, dP = v3(0, q.tegak || 1.0, 0).addScaledVector(maju(k), -0.4).addScaledVector(aL(k, -1, 0, 0), 0.42).normalize();
      genggam(k, "R", pen.clone().addScaledVector(dP, (q.jepit || 0.056) * skl), dP, aL(k, 0.75, -0.55, 0.25), 1); k.tangan("R", { jari: [0.38, 0.55, 0.82, 0.9], jempol: 0.5, sebar: 0.05 });
      if (P0) { P0.visible = true; P0.position.copy(pen).addScaledVector(dP, 0.065); P0.quaternion.setFromUnitVectors(v3(0, 0, 1), dP); }
      cekam(k, "L", m.clone().add(v3(0.22, 0.005, -0.07)), v3(0, -1, 0), v3(-0.3, 0, 1), 0.0, 0.07); jari(k, "L", 0.06, 0.08, 0.1); lihat(k, pen);
    }
    function tata(k, t, u, o, q) {
      const w = ss(u / 0.9); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true);
      const p = q.dari.clone().lerp(q.ke, w).add(v3(0, 0.1 * Math.sin(P * w), 0)); if (q.benda) { q.benda.visible = true; q.benda.position.copy(p); }
      for (const [s, sx] of [["L", 1], ["R", -1]]) { cekam(k, s, p.clone().add(aL(k, sx * 0.05, 0.05, 0)), aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.05); jari(k, s, 0.5, 0.7, 0.3); }
      lihat(k, p);
    }
    function angkatKeranjang(k, t, o, q) {
      if (o.jalan) Gerak.jalan(k, t, Object.assign({ gaya: "santai" }, o)); else GA.diri(k, t, o, (Q) => { Q.perut[0] -= 0.05; }); k.root.updateMatrixWorld(true); const y = tBahu(k);
      const c = lok(k, 0, y - (q.turun == null ? 0.5 : q.turun), 0.38), Kr = q.keranjang; Kr.visible = true; Kr.position.copy(c).add(v3(0, -0.12, 0)); Kr.rotation.set(0, yaw(k), 0); Kr.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = Kr.localToWorld(v3(sx * 0.255, 0.21, 0)); cekam(k, s, p, aL(k, -sx, 0, 0), v3(0, 1, 0), 0, 0.06); jari(k, s, 0.5, 0.7, 0.3); }
    }
    return Object.assign({}, GS, { tulis, pisauDi, lubangiBotol, kupasIris, tumpah, tikus, petik, naik, bungkusTangga, pikulTangga, pindai, balikKaleng, ambil, kupas, tata, angkatKeranjang, aL, maju, yaw, titikTangga });
  }
  window.GerakMangga = { buat };
})();
