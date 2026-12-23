/* GERAK "POHON DIKULITI" (23 Des 2026) — GerakPohon.buat(K) -> GP.*  (semua fungsi GerakMangga = GerakSepatu + GerakHujan ikut tersedia)
   Pasang setelah ../Jalan Buntu/gerak-jalan.js + ../Alpukat Gundul/gerak-alpukat.js + ../Air Hujan/gerak-hujan.js + ../Sepatu Kuning/gerak-sepatu.js + ../Mangga Muda/gerak-mangga.js.
   Deterministik: t = waktu global, u = detik sejak aksi mulai. Lokal tokoh: +z maju, +x = KIRI tokoh. o = { asal:[x,z], arah, naik }
     cincin(pohon, a)                          -> { p, rad, tan } titik di permukaan cincin kerat pada sudut DUNIA a (p = (sin a, cos a) dari poros)
     keArah(pohon, x, z)                       sudut dunia dari poros pohon ke titik (x, z)
     kerat(k,t,u,o,{pohon,alat,jenis,a0,a1,per,turun})  membungkuk, kiri menahan batang, kanan menarik pisau/alat melingkar di cincin (a0 -> a1 bolak-balik tiap per detik); return {a, p}
     tarikKulit(k,t,u,o,{pohon,a,kulit,turun}) kanan menarik pita kulit dari cincin menjauh dari batang (pita terbentang antara batang & tangan)
     oles(k,t,u,o,{pohon,a,turun})             telapak kanan mengoles lumpur melingkar di luka batang, kiri bertumpu di lutut
     lempar(k,t,u,o,{benda,ke,tLepas,terbang}) tangan kanan melempar benda (tas) dari dada ke titik ke (parabola), lalu menunjuk keluar
     perut(k,t,u,o)                            dua telapak memegang perut (lapar)
     jinjit(k,t,u,o,{ke})                      berjinjit melongok ke titik ke, tangan memegang bahu orang depan (kanan) / santai
     kupasDepan(k,t,u,o,{buah})                buah di depan dada: kiri menyangga, jempol kanan mengupas
     ikat(k,t,u,o,{titik})                     dua tangan mengikat simpul di titik (meja/bale)
     alatDi(k,s,obj,tip,dir,rad,lenTip,gripX,hadap,sc)  taruh benda bersumbu +X (pisau/alat PropPohon) dengan ujung di tip, lalu tangan s menggenggam gagangnya */
(() => {
  "use strict";
  function buat(K) {
    const T3 = THREE, V = T3.Vector3, P = Math.PI, J = GerakJalan, { ss, lerp, lok, tBahu, pjL } = J, v3 = (x, y, z) => new V(x, y, z);
    const GM = GerakMangga.buat(K), { ada, cekam, jari, genggam, tg, aL, maju } = GM;
    const lihat = (k, p) => { if (k.lihat) k.lihat(p); };
    const wpos = (o) => { o.updateMatrixWorld(true); return o.getWorldPosition(v3(0, 0, 0)); };
    function cincin(Ph, a, tambah) { const c = wpos(Ph), r = Ph.userData.keratR + (tambah == null ? 0.006 : tambah); const rad = v3(Math.sin(a), 0, Math.cos(a)); return { p: c.clone().add(v3(0, Ph.userData.keratY, 0)).addScaledVector(rad, r), rad, tan: v3(Math.cos(a), 0, -Math.sin(a)), c }; }
    const keArah = (Ph, x, z) => { const c = wpos(Ph); return Math.atan2(x - c.x, z - c.z); };
    // pose membungkuk ke cincin (0,78 m): pinggul turun (jongkok setengah) + badan condong
    const bungkuk = (k, t, o, turun, condong) => { GerakX.jongkokRaih(k, t, { asal: o.asal, arah: o.arah, turun: turun == null ? 0.42 : turun, target: null }); k.J.perut.rotation.x += condong == null ? 0.3 : condong; k.J.kepala.rotation.x += 0.18; k.root.updateMatrixWorld(true); };
    function alatDi(k, s, obj, tip, dir, rad, lenTip, gripX, hadap, sc) {
      sc = sc || 1; obj.visible = true; obj.scale.setScalar(sc); const x = dir.clone().normalize(), y = rad.clone().addScaledVector(x, -rad.dot(x)).normalize(), z = new V().crossVectors(x, y);
      obj.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(x, y, z)); obj.position.copy(tip).addScaledVector(x, -lenTip * sc); obj.updateMatrixWorld(true);
      const gg = obj.localToWorld(v3(gripX, 0, 0)); genggam(k, s, gg, x, hadap, 1); k.tangan(s, "santai", "genggam", 1); return gg; }
    function kerat(k, t, u, o, q) {
      bungkuk(k, t, o, q.turun, q.condong); const per = q.per || 1.1, f = (u / per) % 2, w = f < 1 ? ss(f) : 1 - ss(f - 1), a = lerp(q.a0, q.a1, q.sekali ? ss(u / per) : w);
      const R = cincin(q.pohon, a, 0.004), alat = q.jenis === "alat", maju1 = q.a1 > q.a0 ? 1 : -1, dir = R.tan.clone().multiplyScalar(q.sekali ? maju1 : (f < 1 ? maju1 : -maju1));
      const geser = alat ? 0.025 * Math.sin(u * 14) : 0, tip = R.p.clone().addScaledVector(R.tan, geser);
      if (q.alat) alatDi(k, "R", q.alat, tip, dir, R.rad, alat ? 0.2 : 0.14, alat ? -0.07 : -0.05, R.rad.clone().negate().add(v3(0, -0.6, 0)), 1);
      const L = cincin(q.pohon, a + (maju1 > 0 ? -0.75 : 0.75), 0.02); cekam(k, "L", L.p.clone().add(v3(0, 0.16, 0)), L.rad.clone().negate(), v3(0, 1, 0), 0, 0.05); jari(k, "L", 0.25, 0.3, 0.3);
      lihat(k, R.p); return { a, p: R.p };
    }
    function tarikKulit(k, t, u, o, q) {
      bungkuk(k, t, o, q.turun, (q.condong == null ? 0.3 : q.condong) - 0.15 * ss(u / 0.9)); const R = cincin(q.pohon, q.a, 0.01), w = ss(u / (q.dur || 0.9));
      const tangan = R.p.clone().addScaledVector(R.rad, 0.08 + 0.32 * w).add(v3(0, 0.05 + 0.18 * w, 0)).addScaledVector(R.tan, 0.06 * w);
      cekam(k, "R", tangan, R.rad.clone().negate().add(v3(0, -0.3, 0)), v3(0, 1, 0), 0, 0.05); jari(k, "R", 0.8, 0.9, 0.5);
      const L = cincin(q.pohon, q.a + 0.8, 0.02); cekam(k, "L", L.p.clone().add(v3(0, 0.2, 0)), L.rad.clone().negate(), v3(0, 1, 0), 0, 0.05); jari(k, "L", 0.25, 0.3, 0.3);
      if (q.kulit) { const Kl = q.kulit, d = tangan.clone().sub(R.p), Ln = d.length(); Kl.visible = true; Kl.position.copy(R.p).addScaledVector(d, 0.5); Kl.quaternion.setFromUnitVectors(v3(0, 0, 1), d.clone().normalize()); Kl.scale.set(1.4, 1.4, Ln / 0.36); }
      lihat(k, tangan); return tangan;
    }
    function oles(k, t, u, o, q) {
      bungkuk(k, t, o, q.turun == null ? 0.5 : q.turun, 0.32); const R = cincin(q.pohon, q.a, 0.03), c = Math.sin(u * 7), d = Math.cos(u * 7);
      const p = R.p.clone().addScaledVector(R.tan, 0.05 * c).add(v3(0, 0.025 * d, 0)); cekam(k, "R", p, R.rad.clone().negate(), v3(0, 1, 0).addScaledVector(R.tan, 0.3), 0, 0.06); k.tangan("R", "santai", "buka", 1);
      const lut = lok(k, 0.12, 0.5, 0.2); tg(k, "L", lut, v3(0, -1, 0), maju(k), 0.8); k.tangan("L", "santai", "buka", 0.6); lihat(k, R.p); return p;
    }
    function lempar(k, t, u, o, q) {
      const tl = q.tLepas == null ? 0.45 : q.tLepas, w = ss(u / tl), b = ss((u - tl) / 0.3); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12 * w - 0.08 * b; Q.kepala[0] += 0.05; }); k.root.updateMatrixWorld(true);
      const y = tBahu(k), T = pjL(k), p0 = lok(k, -0.05, y - 0.32, 0.18), p1 = lok(k, -0.12, y - 0.08, 0.15 + T * 0.75), p = p0.clone().lerp(p1, w);
      cekam(k, "R", p, maju(k).add(v3(0, 0.4 * (1 - b), 0)).normalize(), v3(0, 1, 0), 0, 0.06); jari(k, "R", 0.7 * (1 - b), 0.8 * (1 - b), 0.4); k.tangan("L", "santai");
      if (q.benda) { const Bd = q.benda; Bd.visible = true; const dt = u - tl, tf = q.terbang || 0.5;
        if (dt < 0) { Bd.position.copy(p).add(v3(0, -0.12, 0)).addScaledVector(maju(k), 0.05); Bd.rotation.set(0, Math.atan2(maju(k).x, maju(k).z), 0); }
        else { const a = p1.clone().add(v3(0, -0.12, 0)), e = Math.min(1, dt / tf); Bd.position.copy(a.lerp(q.ke, e)); Bd.position.y += 0.35 * Math.sin(P * e); Bd.rotation.set(1.2 * e, Math.atan2(maju(k).x, maju(k).z) + 0.8 * e, 0.4 * e); } }
      if (q.lihat) lihat(k, q.lihat); return p;
    }
    function perut(k, t, u, o) {
      const w = ss(u / 0.4), g = 0.012 * Math.sin(u * 9); GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.2 * w; Q.kepala[0] += 0.12 * w; }); k.root.updateMatrixWorld(true); const y = tBahu(k);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { tg(k, s, lok(k, sx * 0.07, y - 0.46 + g, 0.17), maju(k).negate(), aL(k, -sx, 0.2, 0), w); k.tangan(s, "santai", "buka", w); }
    }
    function jinjit(k, t, u, o, q) {
      const w = ss(u / 0.35), b = 0.025 * Math.sin(u * 6) * w; GA.diri(k, t, o, (Q) => { Q.kepala[0] -= 0.25 * w; Q.perut[0] -= 0.06 * w; }); k.root.position.y += 0.07 * w + b; k.root.updateMatrixWorld(true);
      if (q && q.ke) lihat(k, q.ke); const y = tBahu(k); tg(k, "R", lok(k, -0.05, y - 0.15, 0.32), v3(0, -1, 0), maju(k), w); k.tangan("R", "santai", "buka", w); k.tangan("L", "santai");
    }
    function kupasDepan(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.12; Q.kepala[0] += 0.32; }); k.root.updateMatrixWorld(true); const y = tBahu(k), c = lok(k, 0, y - 0.3, 0.26), s = Math.sin(u * 8);
      cekam(k, "L", c.clone().add(v3(0, -0.025, 0)), v3(0, 1, 0), maju(k), 0, 0.03); jari(k, "L", 0.7, 0.8, 0.5);
      cekam(k, "R", c.clone().add(aL(k, -0.03, 0.02 + 0.008 * s, 0)), aL(k, 1, 0, 0), v3(0, 1, 0), 0, 0.04); jari(k, "R", 0.6, 0.7, 0.6 + 0.3 * s);
      if (q && q.buah) { q.buah.visible = true; q.buah.position.copy(c); } lihat(k, c); return c;
    }
    function ikat(k, t, u, o, q) {
      GA.diri(k, t, o, (Q) => { Q.perut[0] += 0.28; Q.kepala[0] += 0.3; }); k.root.updateMatrixWorld(true); const c = q.titik, a = u * 9;
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = c.clone().add(aL(k, sx * (0.05 + 0.02 * Math.sin(a + sx)), 0.03 + 0.02 * Math.cos(a), 0)); cekam(k, s, p, aL(k, -sx, 0, 0), maju(k), 0, 0.04); jari(k, s, 0.7, 0.8, 0.5); }
      lihat(k, c);
    }
    return Object.assign({}, GM, { cincin, keArah, kerat, tarikKulit, oles, lempar, perut, jinjit, kupasDepan, ikat, alatDi, bungkuk, wpos });
  }
  window.GerakPohon = { buat };
})();
