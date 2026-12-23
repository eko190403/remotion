/* UJI SET & TOKOH "MIRIP MANTAN": node cuplik.js "Mirip Mantan/Uji_Set.html" UjiKantor <detik>  · tiap kartu 2 dtk */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.6 } }), { v3, scene, add, tk } = K, P = Math.PI;
  const KT = SetKantorSiang.buat(scene, {}), M = KT.meja;
  const rina = tk("bu_rina"), joni = tk("joni_kantor"), dodi = tk("mas_dodi"), bos = tk("pak_bos"), pj = tk("pegawai_jilbab"), pk = tk("pegawai_kumis"), mantan = tk("joni_mantan"), muda = tk("bu_rina_muda");
  const kopi = add(Properti.cangkirKopi(), "kopi"), gor = add(Properti.kotakGorengan(), "gorengan");
  const duduk = (k, m, t) => { const c = m.kursi(); k.root.visible = true; Gerak.duduk(k, t, { kursi: [c.x, c.z], arah: 0, dudukY: 0.5, tDuduk: -10 }); };
  const diri = (k, x, z, arah, t) => { k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); };
  function semua(t) { duduk(rina, M.rina, t); duduk(dodi, M.dodi, t + 1); duduk(pj, M.latar1, t + 2); duduk(pk, M.latar3, t + 3); diri(joni, -1.2, 0.85, P, t); kopi.visible = true; kopi.position.copy(M.rina.W(0.3, 0.75, 0.1)); gor.visible = true; gor.position.copy(M.dodi.W(0.25, 0.75, 0.1)); }
  const SHOT = [
    { t: 0, n: "lebar frontal kantor", w: "siang", m: "cerah", isi: 1.25, lebar: true, subjek: () => rina, a: (s, t) => semua(t), c: () => ({ p: v3(-0.5, 1.55, 6.2), l: v3(-0.5, 1.15, -0.8), mm: 26, gg: 0.08 }) },
    { t: 2, n: "medium Bu Rina", w: "siang", m: "cerah", isi: 1.25, subjek: () => rina, a: (s, t) => semua(t), c: K.potret(rina, "sedang", { mm: 45 }) },
    { t: 4, n: "wajah Bu Rina", w: "siang", m: "cerah", isi: 1.25, subjek: () => rina, a: (s, t) => semua(t), c: K.potret(rina, "dekat", { mm: 50 }) },
    { t: 6, n: "Joni berdiri", w: "siang", m: "cerah", isi: 1.25, subjek: () => joni, a: (s, t) => { semua(t); joni.root.rotation.y = 0; joni.root.position.set(1.2, 0, 1.2); }, c: K.potret(joni, "penuh", { mm: 40 }) },
    { t: 8, n: "wajah Joni", w: "siang", m: "cerah", isi: 1.25, subjek: () => joni, a: (s, t) => { semua(t); joni.root.rotation.y = 0; joni.root.position.set(1.2, 0, 1.2); }, c: K.potret(joni, "dekat", { mm: 50 }) },
    { t: 10, n: "Pak Bos & Mas Dodi", w: "siang", m: "cerah", isi: 1.25, subjek: () => bos, a: (s, t) => { semua(t); diri(bos, 0.6, 1.4, 0, t); }, c: K.potret(bos, "penuh", { mm: 38, dengan: dodi }) },
    { t: 12, n: "untuk foto: mantan & Rina muda", w: "siang", m: "cerah", isi: 1.25, subjek: () => mantan, a: (s, t) => { diri(mantan, 2.6, 1.4, -0.2, t); diri(muda, 3.3, 1.4, 0.2, t); }, c: K.potret(mantan, "sedang", { mm: 40, dengan: muda }) },
    { t: 14, n: "samping: bingkai & pot", w: "siang", m: "cerah", isi: 1.25, sisip: true, a: (s, t) => semua(t), c: () => ({ p: v3(0.3, 1.25, 1.2), l: M.rina.W(-0.5, 0.82, 0.02), mm: 35, gg: 0 }) }
  ];
  K.mulai({ nama: "UjiKantor", DUR: 16, SHOT, BENDA: [kopi, gor], KATA: [], env: ["siang"], GRADE: { cerah: { sat: 1.02, kon: 1.03, suhu: 0.05, exp: 1.02, vig: 0.14 } },
    reset() { for (const k of K.TOKOH) { k.root.visible = false; k.st.bicara = 0; } }, setelahAksi(t) { KT.update(t); } });
})();
