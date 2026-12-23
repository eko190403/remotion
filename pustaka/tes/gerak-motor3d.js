// ==========================================================================
// GERAK-MOTOR3D.JS — tokoh menunggang / membonceng motorRongsok (pustaka bersama). Pasang setelah rig3d.js + properti-lelang3d.js.
//   GerakMotor.duduk(k, motor, o)
//     o.x       posisi duduk di sumbu motor (lokal; jok -0.08 pengemudi, -0.42, papan -0.7 .. -1.4)
//     o.y       tinggi dudukan (jok .84, papan .82)
//     o.kakiMaju (0.3), o.kakiY (0.32), o.kakiZ (0.17) titik pergelangan kaki (lokal motor); o.lututZ (0.25) arah lutut ke samping
//     o.tangan  "stang" | "pinggang" (butuh o.depan = tokoh di depan) | "pangku" | null (lengan bebas)
//     o.condong, o.toleh (yaw kepala), o.angguk, o.putar (yaw dada), o.pose (sendi tambahan)
//     o.tL / o.tR = [targetWorld, poleWorld] menimpa tangan; o.lepasL / o.lepasR = true -> tangan bebas
//     o.hop = { w 0..1, dari: V posisi root berdiri, rotY, tinggi } -> melompat naik (bentuk duduk dibawa ikut melayang)
//   Motor menghadap +X; tokoh duduk menghadap +X (kiri tokoh = -Z motor). Panggil setelah posisi motor diatur.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const SUMBU_Y = new V(0, 1, 0), qPutar = new T3.Quaternion().setFromAxisAngle(SUMBU_Y, P / 2);

  function letak(k, motor, o) {
    const s = k.D.skala || 1; motor.updateMatrixWorld(true);
    const pos = motor.localToWorld(new V(o.x, (o.y == null ? 0.84 : o.y) - (k.U.pinggul - 0.11) * s, o.z || 0));
    const q = motor.getWorldQuaternion(new T3.Quaternion()).multiply(qPutar);
    return { pos, q };
  }

  function duduk(k, motor, o) {
    o = o || {}; const s = k.D.skala || 1, U = k.U, { pos, q } = letak(k, motor, o), cd = o.condong == null ? 0.12 : o.condong;
    k.root.position.copy(pos); k.root.quaternion.copy(q);
    k.pose(Object.assign({ perut: [cd, 0, 0], dada: [0.04, o.putar || 0, 0], kepala: [-cd * 0.7 + (o.angguk || 0), o.toleh || 0, 0] }, o.pose || {}));
    k.root.updateMatrixWorld(true);
    const ML = (x, y, z) => motor.localToWorld(new V(x, y, z)), RL = (x, y, z) => k.root.localToWorld(new V(x, y, z));
    const fx = o.x + (o.kakiMaju == null ? 0.3 : o.kakiMaju) * s, fy = o.kakiY == null ? 0.32 : o.kakiY, lz = o.kakiZ != null ? o.kakiZ : 0.17 * Math.max(s, 0.8), T = {};
    const pz = o.lututZ == null ? 0.25 : o.lututZ; T.kakiL = [ML(fx, fy, -lz), ML(o.x + 1.0, 1.0, -pz)]; T.kakiR = [ML(fx, fy, lz), ML(o.x + 1.0, 1.0, pz)];
    if (o.tangan === "stang") { T.tanganL = [ML(0.31, 1.0, -0.29), ML(o.x + 0.2, 0.85, -0.6)]; T.tanganR = [ML(0.31, 1.0, 0.29), ML(o.x + 0.2, 0.85, 0.6)]; }
    else if (o.tangan === "pinggang" && o.depan) { const d = o.depan; d.root.updateMatrixWorld(true); const pg = (sx) => d.root.localToWorld(new V(sx * 0.16, d.U.pinggul + 0.1, -0.03)); T.tanganL = [pg(1), RL(0.6, U.pinggul + 0.1, -0.1)]; T.tanganR = [pg(-1), RL(-0.6, U.pinggul + 0.1, -0.1)]; }
    else if (o.tangan === "pangku") { T.tanganL = [RL(0.1, U.pinggul - 0.03, 0.27), RL(0.5, U.pinggul + 0.2, 0)]; T.tanganR = [RL(-0.1, U.pinggul - 0.03, 0.27), RL(-0.5, U.pinggul + 0.2, 0)]; }
    if (o.tL) T.tanganL = o.tL; if (o.tR) T.tanganR = o.tR; if (o.lepasL) delete T.tanganL; if (o.lepasR) delete T.tanganR;
    const h = o.hop;
    if (h && h.w < 1) {
      const loc = {}; for (const n in T) loc[n] = T[n].map((v) => k.root.worldToLocal(v.clone()));
      const w = cl(h.w, 0, 1), q0 = new T3.Quaternion().setFromAxisAngle(SUMBU_Y, h.rotY || 0);
      k.root.position.lerpVectors(h.dari, pos, ss(w)); k.root.position.y += (h.tinggi == null ? 0.35 : h.tinggi) * Math.sin(P * w);
      k.root.quaternion.copy(q0).slerp(q, ss(w * 1.4)); k.root.updateMatrixWorld(true);
      for (const n in T) T[n] = loc[n].map((v) => k.root.localToWorld(v));
    }
    for (const n in T) k.ik(n, T[n][0], T[n][1]);
    const gg = o.tangan === "stang" || o.tangan === "pinggang";
    if (T.tanganL && !o.tL) k.tangan("L", "santai", gg ? "genggam" : "santai", 1);
    if (T.tanganR && !o.tR) k.tangan("R", "santai", gg ? "genggam" : "santai", 1);
    return { pos, q };
  }

  // titik helm/penumpang: posisi dunia lokasi duduk (untuk kamera)
  const titik = (motor, x, y) => { motor.updateMatrixWorld(true); return motor.localToWorld(new V(x, y == null ? 1.3 : y, 0)); };

  // profil kecepatan -> posisi: knot [[u, v], ...] linear, integrasi tetap (deterministik)
  function jarak(u, knot) {
    const v = (s) => { if (s <= knot[0][0]) return knot[0][1]; for (let i = 1; i < knot.length; i++) if (s <= knot[i][0]) { const a = knot[i - 1], b = knot[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return knot[knot.length - 1][1]; };
    let x = 0; const dt = 1 / 240; for (let s = 0; s < u; s += dt) x += v(s) * Math.min(dt, u - s); return x;
  }
  // gundukan polisi tidur: { y, angguk } untuk motor di x (pusat motor) melewati xh
  function gundukan(xm, xh, tinggi) {
    const hb = (d) => Math.exp(-((d / 0.16) ** 2)) * (tinggi || 0.08), f = hb(xm + 0.64 - xh), r = hb(xm - 0.56 - xh);
    return { y: Math.max(f, r) * 0.9, angguk: Math.atan2(f - r, 1.2) };
  }

  // DORONG MOTOR (Temen Ambis, 15 Des 2026): tokoh berjalan/lari di sisi KIRI motor, tangan kiri di stang kiri, tangan kanan di ujung jok.
  //   GerakMotor.dorong(k, motor, u, o)  u = detik sejak mulai jalan. o: { asal:[x,z], arah, gaya: "santai"|"lesu"|"lari", v (m/dtk, opsional), jarak (sisi, 0.5), maju (0),
  //                                       condong (tambahan), tahanL/tahanR (false = tangan dilepas untuk gestur adegan), goyang (0..1 motor oleng) }
  //   Motor menghadap arah jalan tokoh. Kembali { d: jarak tempuh, ML(x,y,z) titik lokal motor -> dunia }.
  function dorong(k, motor, u, o) {
    o = o || {}; const a = o.arah || 0, G = { asal: o.asal || [0, 0], arah: a, gaya: o.gaya || "santai" }; if (o.v) G.v = o.v;
    if (o.gaya === "lari") Object.assign(G, { ayunLengan: 0.2, angkat: 0.16 });
    const S = Gerak.jalan(k, Math.max(0, u), G), d = S.z, f = new V(Math.sin(a), 0, Math.cos(a)), r = new V(-Math.cos(a), 0, Math.sin(a)), js = o.jarak == null ? 0.5 : o.jarak;
    const p = k.root.position, gy = o.goyang || 0;
    motor.position.set(p.x, 0, p.z).addScaledVector(r, js).addScaledVector(f, o.maju || 0); motor.rotation.set(0, a - P / 2, 0); motor.rotateX(-0.04 - 0.05 * gy * Math.sin(u * 7)); motor.updateMatrixWorld(true);
    if (motor.userData.putarRoda) motor.userData.putarRoda(d);
    const lari = o.gaya === "lari" ? 1 : 0, cd = 0.12 + 0.12 * lari + (o.condong || 0);
    k.J.perut.rotation.x += cd; k.J.dada.rotation.y -= 0.22; k.J.dada.rotation.z -= 0.05; k.J.kepala.rotation.y += 0.18; k.J.kepala.rotation.x -= cd * 0.6; k.root.updateMatrixWorld(true);
    const ML = (x, y, z) => motor.localToWorld(new V(x, y, z)), RL = (x, y, z) => k.root.localToWorld(new V(x, y, z));
    if (o.tahanL !== false) { k.ik("tanganL", ML(0.31, 1.0, -0.29), RL(0.75, 0.9, -0.1)); k.tangan("L", "santai", "genggam", 1); }
    if (o.tahanR !== false) { k.ik("tanganR", ML(-0.3, 0.88, -0.1), RL(-0.4, 0.7, -0.6)); k.tangan("R", "santai", "genggam", 1); }
    return { d, ML, S };
  }
  window.GerakMotor = { duduk, letak, titik, jarak, gundukan, dorong };
})();
