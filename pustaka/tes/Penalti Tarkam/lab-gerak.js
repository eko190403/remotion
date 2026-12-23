/* LAB GERAK "PENALTI TARKAM" — buka Lab_Gerak.html; lembar: node film.js <kartu...> lalu python film.py <keluar.jpg> <kartu...> */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, S = SetTarkam.buat(K), GB = GerakBola, GP = GerakPenalti, PP = PropPenalti, { ss, lerp } = GB, N = {};
  ["lio", "bang_ronal", "kurtowo", "mbah_kolina", "teman_jabrik", "kiper_anp", "anp_a"].forEach((n) => (N[n] = K.tk(n)));
  PP.nomorPunggung(N.lio, 10); PP.nomorPunggung(N.bang_ronal, 7, "#1f3f8f"); PP.nomorPunggung(N.teman_jabrik, 8);
  const hp = PP.hp("rec"); scene.add(hp); const peluit = PropBola.peluit(); scene.add(peluit);
  const TP = S.T.titikPutih, B0 = v3(0, 0.125, TP.z), b = S.bola, KIRI = v3(-1.55, 0.55, 0), KANAN = v3(1.55, 1.2, 0);
  const ada = (k, e) => { k.root.visible = true; if (e) k.setEkspresiLangsung(e); return k; };
  const diri = (k, x, z, arah, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); return ada(k, e); };
  const gol = (s, tR, ke, dur) => { const n = v3(ke.x * 1.03, ke.y, -0.98 + ke.y * 0.1), lt = v3(n.x, 0.125, -0.75), t1 = tR + dur, t2 = t1 + dur * 0.15; GB.lintas(b, s, [{ t0: tR, t1, a: B0, b: ke, h: 0.15 }, { t0: t1, t1: t2, a: ke, b: n }, { t0: t2, t1: t2 + 0.42, a: n, b: lt }, { t0: t2 + 0.42, t1: t2 + 0.85, a: lt, b: v3(n.x, 0.125, -0.45), h: 0.1 }]); const u = s - t1; S.gawang.userData.jaring(n.x, n.y, u > 0 ? 0.42 * ss(u / 0.09) * Math.exp(-Math.max(0, u - 0.09) * 3.2) : 0); };
  const KARTU = [], kartu = (d, n, a, c, tanpaBola) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push({ t, t0: t, d, n, w: "siang", m: "cerah", sisip: true, lebar: true, c, a: (s, tt) => { hp.visible = false; peluit.visible = false; b.visible = !tanpaBola; b.position.copy(B0); S.gawang.userData.jaring(0, 1, 0); a(s, tt); } }); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm, gg: 0.1 }), ikut = (k, dx, dy, dz, mm) => () => { const q = k.root.position; return { p: v3(q.x + dx, 1.0 + dy, q.z + dz), l: v3(q.x, 0.85, q.z), mm, gg: 0.1 }; };
  // penalti Lio: jalan nenek -> tendang kiri ke KIRI; kiper loncat ke KANAN 0,4 dtk sebelum bola disentuh
  const penalti = (s, t) => { const tS = GP.lioPenalti(ada(N.lio, s < 4 ? "kalem" : "senang"), t, s, { bola: B0, arah: P - 0.15, jarak: 3.6, ke: KIRI, lihat: N.kiper_anp.posisi("kepala") }); ada(N.kiper_anp, s < tS ? "datar" : "kaget"); if (s < tS - 0.4) diri(N.kiper_anp, 0, 0.3, 0, t, "datar"); else GP.kiperDuluan(N.kiper_anp, t, s - (tS - 0.4), { sisi: -1, bola: v3(1.7, 0.9, 0.3) }); if (s > tS) gol(s, tS, KIRI, 0.5); return tS; };
  kartu(6.8, "G1 Penalti Lio dari samping (jalan nenek → kaki kiri, kiper duluan)", (s, t) => penalti(s, t), () => { const z = Math.max(TP.z + 0.35, N.lio.root.position.z); return { p: v3(3.1, 0.9, z - 0.15), l: v3(0, 0.72, z - 0.25), mm: 32, gg: 0.1 }; });
  kartu(6.8, "G2 Penalti dari belakang Lio (mata ke kiper)", (s, t) => penalti(s, t), tetap([-0.9, 1.6, 12.4], [0, 0.9, 1.5], 32));
  kartu(4, "G3 Jalan nenek dekat", (s, t) => GP.jalanNenek(ada(N.lio, "kalem"), t, s, { asal: [-0.8, 4.6], arah: P / 2 }), (s, u) => ({ p: v3(lerp(-0.6, 0.6, u), 1.05, 7.8), l: v3(lerp(-0.6, 0.6, u), 0.8, 4.6), mm: 34, gg: 0.1 }), true);
  kartu(2.2, "G4 Kiper loncat duluan", (s, t) => { if (s < 0.5) diri(N.kiper_anp, 0, 0.3, 0, t, "datar"); else GP.kiperDuluan(ada(N.kiper_anp, "kaget"), t, s - 0.5, { sisi: -1, bola: v3(1.7, 0.9, 0.3) }); }, tetap([-0.6, 1.3, 6.8], [-0.7, 0.6, 0.3], 24), true);
  kartu(3, "G5 Kurtowo menangkap bola lemah", (s, t) => { const tc = 1.3; GB.lintas(b, s, [{ t0: 0.3, t1: tc, a: B0, b: v3(0.05, 0.75, 0.55), h: 0.05, putar: 2 }]); if (s < tc - 0.16) diri(N.kurtowo, 0, 0.3, 0, t, "kalem"); else { const q = GB.peluk(ada(N.kurtowo, "senang"), t, s - tc, { asal: [0, 0.3], arah: 0 }); if (q) b.position.copy(q); } }, tetap([2.2, 1.3, 4.4], [0, 0.85, 0.5], 32));
  kartu(3, "G6 Bang Ronal duduk merekam + mengejek", (s, t) => { GP.rekam(ada(N.bang_ronal, "senang"), t, s, { duduk: true, asal: [-6.3, 3.2], arah: 1.25, ejek: s > 1.2, lihat: v3(0, 1, 6.6) }, hp); }, tetap([-3.9, 1.25, 4.9], [-6.2, 1.0, 3.3], 32), true);
  kartu(2.4, "G7 Selebrasi lompat-putar Bang Ronal", (s, t) => GP.selebrasi(ada(N.bang_ronal, "senang"), t, s, { asal: [0, 3], arah: P }), tetap([0.4, 1.35, 7.6], [0, 1.25, 3], 28), true);
  kartu(3.4, "G8 Teman jabrik gemetar ke bola", (s, t) => GP.gemetar(ada(N.teman_jabrik, "sedih"), t, s, { asal: [-0.4, 9.2], arah: P - 0.1, lihat: v3(0, 1, 0) }), tetap([2.4, 1.2, 10.6], [-0.3, 0.8, 8.6], 32), true);
  kartu(2.6, "G9 Mbah Kolina menurunkan peluit + angkat bahu", (s, t) => GP.turunPeluit(ada(N.mbah_kolina, "kalem"), t, s, { asal: [2.6, 5.4], arah: -2.3 }, peluit), tetap([1.2, 1.4, 4.2], [2.6, 1.2, 5.4], 36), true);
  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  K.mulai({ nama: "LabGerak", DUR, SHOT: KARTU, env: ["siang"], setelahAksi: (t) => S.update(t) });
  window.LabGerak.KARTU = KARTU;
})();
