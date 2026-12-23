/* Gerak khusus konten ramalan: tiap aksi deterministik agar aman saat timeline di-seek. */
(() => {
  "use strict";
  const P = Math.PI, V = THREE.Vector3, G = GerakLucu, M = Gerak;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const lokal = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(new V(x, y, z)); };
  const berdiri = (k, t, o) => M.diam(k, t, { asal: o.asal, arah: o.arah || 0 });

  function siaga(k, t, u, o) {
    o = o || {}; berdiri(k, t, o);
    const lihat = o.petunjuk;
    if (lihat) M.menoleh(k, t, [
      { t0: t - u + 0.18, yaw: 0.45, pitch: -0.08 },
      { t0: t - u + 0.72, yaw: -0.18, pitch: 0.04 }
    ]);
    const napas = 0.5 + 0.5 * Math.sin(u * 3.2);
    k.J.perut.rotation.x -= 0.035 * napas;
    k.J.dada.rotation.z += 0.025 * Math.sin(u * 2.2);
    k.root.updateMatrixWorld(true);
    const bahu = k.U.pinggul + k.U.bahuY;
    k.ik("tanganR", lokal(k, -k.U.bahuX - 0.12, bahu - 0.08, 0.28), lokal(k, -k.U.bahuX - 0.55, bahu - 0.35, 0.05));
    k.tangan("R", "santai", "buka", 0.8);
    k.setEkspresiLangsung(u < 0.45 ? "curiga" : "senang");
    if (u > 0.3 && u < 1.25) k.st.mulutTambah = 0.08 * Math.abs(Math.sin(u * 5));
  }

  function meramal(k, t, u, o) {
    o = o || {};
    if (u < 0.78) {
      berdiri(k, t, o);
      const antisipasi = ss(u / 0.28);
      k.J.perut.rotation.x -= 0.12 * antisipasi;
      k.J.kepala.rotation.z += 0.07 * Math.sin(u * 5) * antisipasi;
      k.setEkspresiLangsung("curiga");
      if (o.petunjuk) G.toleh(k, u - 0.16, o.petunjuk, { maks: 0.55 });
      k.root.updateMatrixWorld(true);
      const y = k.U.pinggul + k.U.bahuY;
      const mulut = k.posisi("kepala").add(new V(0.02, -0.03, k.U.kepalaR * 0.8));
      const dekat = lokal(k, -0.2, y - 0.02, 0.06);
      k.ik("tanganR", dekat.lerp(mulut, ss((u - 0.18) / 0.32)), lokal(k, -0.7, y - 0.28, -0.2));
      k.tangan("R", "santai", "buka", 1);
      return;
    }
    G.tunjuk(k, t, u - 0.78, o);
    if (o.petunjuk) { G.toleh(k, u - 0.65, o.petunjuk, { maks: 0.7 }); k.lihat(o.petunjuk); }
    k.setEkspresiLangsung(u > 1.2 ? "senang" : "curiga");
  }

  function tunjuk(k, t, u, o) {
    o = o || {}; G.tunjuk(k, t, u, o);
    if (o.target) { G.toleh(k, u - 0.08, o.target, { maks: o.maks || 0.8 }); k.lihat(o.target); }
    if (u > 0.2 && u < 0.65) k.J.kepala.rotation.x -= 0.06 * Math.sin(P * (u - 0.2) / 0.45);
  }

  function kaget(k, t, u, o) {
    o = o || {};
    const tunggu = o.tunggu || 0, mulai = t - (u - tunggu);
    M.kaget(k, t, mulai, { asal: o.asal, arah: o.arah || 0 });
    if (u >= tunggu + 0.12 && o.target) k.lihat(o.target);
    if (u > tunggu + 1.25) {
      k.J.kepala.rotation.z += 0.025 * Math.sin((u - tunggu) * 9);
      k.st.kedipManual = null;
    }
  }

  function tarik(k, t, u, o) {
    o = o || {}; berdiri(k, t, o);
    const jangkau = ss((u - 0.12) / 0.34), sentak = ss((u - 0.62) / 0.16), pulih = ss((u - 0.95) / 0.32);
    const tangan = jangkau * (1 - 0.46 * sentak) * (1 - 0.16 * pulih);
    const y = k.U.pinggul + k.U.bahuY;
    k.J.perut.rotation.x -= 0.16 * jangkau;
    k.J.dada.rotation.x += 0.08 * sentak - 0.05 * pulih;
    k.J.dada.rotation.z -= 0.06 * sentak - 0.025 * pulih;
    k.J.kepala.rotation.x += 0.06 * sentak - 0.035 * pulih;
    k.J.kepala.rotation.z += 0.045 * sentak - 0.02 * pulih;
    const tarikan = (o.target || k.root.position).clone().sub(k.root.position); tarikan.y = 0;
    if (tarikan.lengthSq() > 0.0001) {
      tarikan.normalize();
      k.root.position.addScaledVector(tarikan, 0.07 * jangkau - 0.16 * sentak + 0.07 * pulih);
    }
    G.gepeng(k, 1 - 0.025 * jangkau + 0.055 * sentak - 0.02 * pulih);
    k.root.updateMatrixWorld(true);
    const start = lokal(k, -k.U.bahuX - 0.12, y - 0.1, 0.05);
    const pole = lokal(k, -k.U.bahuX - 0.55, y - 0.3, -0.2);
    const tujuan = o.target || lokal(k, -0.2, y + 0.15, 0.48);
    k.ik("tanganR", start.lerp(tujuan, tangan), pole);
    k.tangan("R", "santai", tangan > 0.55 ? "genggam" : "buka", ss((u - 0.15) / 0.3));
    if (o.tanganKiri) {
      const kiri = lokal(k, k.U.bahuX + 0.12, y - 0.12, 0.04);
      k.ik("tanganL", kiri.lerp(tujuan, tangan * 0.78), lokal(k, 0.7, y - 0.3, -0.2));
      k.tangan("L", "santai", "genggam", tangan);
    }
    k.setEkspresiLangsung(u < 0.75 ? "curiga" : "senang");
  }

  function tahan(k, t, u, o) {
    o = o || {}; berdiri(k, t, o);
    const ambilNapas = ss(u / 0.22) * (1 - ss((u - 0.38) / 0.18));
    const susulan = Math.exp(-Math.max(0, u - 0.55) * 4) * Math.sin(Math.max(0, u - 0.55) * 18);
    k.J.perut.rotation.x -= 0.05 * ambilNapas;
    k.J.kepala.rotation.z += 0.05 * susulan;
    k.J.dada.rotation.x += 0.04 * susulan;
    k.setEkspresiLangsung(u < 0.5 ? "curiga" : G.EK.BEKU);
    k.st.kedipManual = u > 0.5 && u < 1.7 ? 0 : null;
  }

  window.GerakRamalan = { siaga, meramal, tunjuk, kaget, tarik, tahan };
})();
