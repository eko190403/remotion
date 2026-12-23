// ==========================================================================
// KERAMAIAN3D.JS — figuran warga (pustaka bersama). Pasang setelah rig3d.js, tokoh-seri3d.js, gerak3d.js.
//   const kr = Keramaian.buat(scene, { pejalan: [{ tipe, z, x0, x1, arah: 1|-1, gaya, fase }], pembeli: [{ tipe, pos:[x,z], arah }] });
//   tiap frame: kr.update(t)   — pejalan bolak-balik/berulang di jalur x0..x1 (pindah posisi saat di ujung, di luar layar);
//   pembeli berdiri menghadap lapak: menoleh, mengangguk, menunjuk barang bergantian.  kr.tampil(bool) menyembunyikan semua.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function buat(scene, o) {
    o = o || {}; const semua = [];
    const pejalan = (o.pejalan || []).map((p, i) => { const k = Rig3D.buat(p.tipe); scene.add(k.root); semua.push(k); return Object.assign({ k, gaya: "santai", fase: i * 1.7 }, p); });
    const pembeli = (o.pembeli || []).map((p, i) => { const k = Rig3D.buat(p.tipe); scene.add(k.root); semua.push(k); return Object.assign({ k, fase: i * 2.3 }, p); });
    function update(t) {
      for (const p of pejalan) {
        const G = Gerak.GAYA_JALAN[p.gaya], v = G.v * ((p.k.U.kaki[0] + p.k.U.kaki[1]) / 0.58), pj = Math.abs(p.x1 - p.x0), periode = pj / v;
        const tt = (t + p.fase) % periode, dir = p.arah || 1, arah = dir > 0 ? P / 2 : -P / 2, x0 = dir > 0 ? Math.min(p.x0, p.x1) : Math.max(p.x0, p.x1);
        Gerak.jalan(p.k, tt, { gaya: p.gaya, asal: [x0, p.z], arah }); p.k.setEkspresiLangsung(p.ekspresi || "kalem");
        p.k.update(t, 1 / 30);
      }
      for (const p of pembeli) {
        Gerak.diam(p.k, t + p.fase, { asal: p.pos, arah: p.arah || 0 }); const u = (t + p.fase) % 6;
        const tunjuk = ss((u - 1.5) / 0.4) * (1 - ss((u - 3.2) / 0.4)), angguk = Math.max(0, Math.sin(u * 4)) * ss((u - 3.6) / 0.3) * (1 - ss((u - 5.2) / 0.3));
        if (tunjuk > 0) { const r = p.k.posisi("tanganR").lerp(p.k.root.localToWorld(new V(-0.12, 0.95, 0.5)), tunjuk); p.k.ik("tanganR", r, p.k.root.localToWorld(new V(-0.8, 0.6, -0.4))); p.k.tangan("R", "santai", "tunjuk", tunjuk); }
        p.k.J.kepala.rotation.x += 0.1 * angguk; p.k.J.kepala.rotation.y += Math.sin((t + p.fase) * 0.7) * 0.25;
        p.k.setEkspresiLangsung(u < 3.5 ? "kalem" : "senang"); p.k.update(t, 1 / 30);
      }
    }
    const tampil = (b) => semua.forEach((k) => (k.root.visible = b));
    return { update, tampil, semua };
  }
  window.Keramaian = { buat };
})();
