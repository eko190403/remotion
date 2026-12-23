/* UJI SET Menu Umpan: depan SD + 2 gerobak es teh + papan menu + tokoh. 1 dtk per sudut.
   node cuplik.js "Menu Umpan/Uji_Set.html" UjiSet 0.5 1.5 2.5 3.5 4.5 5.5 6.5 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.3, ambang: 1.4 } }), { v3, scene, tk } = K;
  const SK = SetKampung.depanSekolah(scene, v3(0, 0, 0), {}), GL = SK.gerobak.laras, GU = SK.gerobak.ucok, T = SK.titik;
  const laras = tk("laras"), bapak = tk("pak_es"), ucok = tk("bang_ucok"), a1 = tk("anak_sd1"), a2 = tk("anak_sd2"), a3 = tk("anak_topi");
  const diri = (k, t, x, z, arah, eks) => { k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah }); if (eks) k.setEkspresiLangsung(eks); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 });
  const PL = T.penjualLaras, PU = T.penjualUcok, BL = T.pembeliLaras;
  const orang = (t) => { diri(laras, t, PL.x + 0.15, PL.z, 0, "senang"); diri(bapak, t, PL.x - 0.75, PL.z - 0.1, 0.3); diri(ucok, t, PU.x, PU.z, Math.PI); };
  const menuW = () => GL.userData.menu.localToWorld(v3(0, GL.userData.menu.userData.H * 0.55, 0));

  const SHOT = [
    { t: 0, n: "0 lebar depan SD dari seberang", w: "siang", m: "cerah", a(s, t) { orang(t); diri(a1, t, BL.x - 0.3, BL.z + 0.1, Math.PI); diri(a2, t, BL.x + 0.4, BL.z + 0.3, Math.PI + 0.3); }, c: tetap([1.2, 1.6, 4.3], [-0.8, 1.0, -3.0], 24) },
    { t: 1, n: "1 CU papan menu, baris tengah disorot", w: "siang", m: "cerah", a(s, t) { GL.userData.menu.userData.set({ sorot: 1 }); }, c: () => { const m = menuW(); return { p: m.clone().add(v3(-0.35, 0.05, 1.55)), l: m, mm: 40, gg: 0 }; } },
    { t: 2, n: "2 gerobak Laras: Laras + Bapak", w: "siang", m: "cerah", a(s, t) { orang(t); }, c: tetap([-1.1, 1.35, 0.4], [-1.7, 1.1, -3.4], 32) },
    { t: 3, n: "3 seberang: Ucok di gerobaknya", w: "siang", m: "cerah", a(s, t) { orang(t); ucok.setEkspresiLangsung("senang"); }, c: tetap([2.2, 1.45, 0.2], [2.6, 1.15, 3.8], 32) },
    { t: 4, n: "4 lebar jalan: anak menyeberang", w: "siang", m: "cerah", a(s, t) { orang(t); diri(a1, t, 0.4, 0.6, -2.6); diri(a2, t, 0.9, -0.2, -2.5); diri(a3, t, 1.3, 1.2, -2.7); }, c: tetap([7.5, 2.4, 0.8], [0.4, 0.8, 0.0], 30) },
    { t: 5, n: "5 malam: Laras menulis papan", w: "malam", m: "malam", a(s, t) { GL.userData.menu.userData.set({ tulis: { 1: 0.6 } }); diri(laras, t, BL.x + 0.55, BL.z + 0.55, 2.0, "kalem"); }, c: () => { const m = menuW(); return { p: m.clone().add(v3(-1.3, 0.25, 1.5)), l: m.clone().add(v3(-0.2, -0.05, 0)), mm: 30, gg: 0 }; } },
    { t: 6, n: "6 CU gelas 3 ukuran + kaleng", w: "siang", m: "cerah", a(s, t) { GL.userData.kaleng.userData.isi(0.25); }, c: () => { const r = GL.localToWorld(v3(0.1, 0.86, 0.25)); return { p: r.clone().add(v3(0.05, 0.12, 0.85)), l: r, mm: 40, gg: 0 }; } },
  ];
  K.mulai({ nama: "UjiSet", DUR: 7, SHOT, BENDA: [], env: ["siang", "malam"], reset() { GL.userData.menu.userData.set({}); GL.userData.kaleng.userData.isi(0.6); }, setelahAksi(t) { SK.update(t); }, awal: 0.5 });
})();
