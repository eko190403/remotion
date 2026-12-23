// ==========================================================================
// GERAK-KENDARA3D.JS — gerak di kendaraan (pustaka bersama). Pasang setelah gerak3d.js, tangan3d.js, gerak-motor3d.js, properti-jalanraya3d.js.
//   GerakKendara.sopir(k, kend, { condong, samping, putar, kepala:[x,y,z], lepas:"L"|"R"|"LR", geser:[x,y,z] })   duduk menyetir mobil/bus (kend.userData.kursi & setirTangan)
//        condong + = maju, samping + = miring ke kanan sopir (ke jendela). Tangan yang dilepas bebas diatur sendiri setelahnya.
//   GerakKendara.gantung(k, t, { asal, arah, s, ring:V, sumbu:V, lempar:0..1, goyang })   berdiri memegang gantungan bus; lempar = badan terlempar ke depan
//   GerakKendara.sentak(u, a)  0 -> 1 cepat -> redam berayun -> 0 (u detik sejak kejadian)
//   GerakKendara.wajahHijau(k, warna) -> set(0..1)   (warna bawaan hijau mual; "#e2412a" = merah padam)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const RL = (k, x, y, z) => k.root.localToWorld(new V(x, y, z));
  function sopir(k, kend, o) {
    o = o || {}; Gerak.resetBahu(k); const ud = kend.userData, B = ud.kabin, j = ud.kursi; kend.updateMatrixWorld(true);
    const pos = B.localToWorld(j.clone().add(new V(0, 0.1 - k.U.pinggul, 0).add(new V(...(o.geser || [0, 0, 0]))))); B.getWorldQuaternion(k.root.quaternion); k.root.position.copy(pos);
    const cd = o.condong == null ? 0.06 : o.condong, sm = o.samping || 0, kp = o.kepala || [0, 0, 0];
    k.pose({ perut: [cd * 0.65, (o.putar || 0) * 0.5, sm * 0.6], dada: [cd * 0.35, (o.putar || 0) * 0.5, sm * 0.4], kepala: [-cd * 0.6 + kp[0], kp[1], -sm * 0.5 + kp[2]] }); k.root.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) {
      k.ik("kaki" + s, RL(k, sx * 0.11, k.U.pinggul - 0.22, 0.42), RL(k, sx * 0.2, k.U.pinggul + 0.8, 0.4)); k.ratakan("kaki" + s, -0.25, 0, 0);
      if ((o.lepas || "").includes(s)) continue;
      k.genggamBatang(s, ud.setirTangan(s), ud.setirSumbu(s), new V(0, -0.35, 1).transformDirection(B.matrixWorld), RL(k, sx * 0.6, k.U.pinggul - 0.1, 0.1), 1);
    }
  }
  function gantung(k, t, o) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), S = Gerak.keadaanDiam(t, oo), P = S.pose, L = o.lempar || 0, g = o.goyang || 0, LD = oo.lebarDiam;
    P.pinggulP[2] += 0.16 * L; P.pinggulP[1] -= 0.03 * Math.abs(g) + 0.03 * L; P.perut[0] += 0.62 * L + g * 0.10; P.dada[0] += 0.3 * L + g * 0.05; P.kepala[0] -= (o.kepalaTahan == null ? 0.35 : o.kepalaTahan) * L + g * 0.08;
    S.kaki.L.x = LD + 0.03; S.kaki.R.x = -LD - 0.03; S.kaki.L.z = 0.06 + 0.16 * L; S.kaki.R.z = -0.06 - 0.06 * L; S.kaki.R.pitch = 0.55 * L;
    Gerak.terapkan(k, S, oo); const s = o.s || "R", sx = s === "L" ? 1 : -1;
    if (o.ring) k.genggamBatang(s, o.ring, (o.sumbu || new V(0, 0, 1)), new V(0, 0, 1).transformDirection(k.root.matrixWorld).multiplyScalar(0.6).add(new V(0, 0.8, 0)), RL(k, sx * 0.8, k.U.pinggul + 0.3, 0.1), 1);
  }
  const sentak = (u, a) => (u <= 0 ? 0 : u < 0.07 ? u / 0.07 : Math.exp(-(a || 5) * (u - 0.07)) * Math.cos(15 * (u - 0.07)));
  function wajahHijau(k, warna) { const ms = new Set(); k.root.traverse((o) => { if (o.isMesh && o.material === k.J.tengkorak.children.find((c) => c.isMesh).material) ms.add(o.material); }); const D = [...ms].map((m) => [m, m.color.clone()]), H = new T3.Color(warna || "#7fbf3a").convertSRGBToLinear(); return (w) => D.forEach(([m, c]) => m.color.copy(c).lerp(H, cl(w, 0, 1))); }
  window.GerakKendara = { sopir, gantung, sentak, wajahHijau };
})();
