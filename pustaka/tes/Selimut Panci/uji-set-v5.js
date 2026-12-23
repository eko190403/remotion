/* UJI SET v5 (Selimut Panci, naskah v5b): warung Bu Kos + selang cabang + lemari geser. 1 dtk per sudut.
   0 dapur lebar dari teras (petunjuk a: warung ngebul di kanan; b: tabung RIKO mepet tembok) · 1 CU tabung RIKO + lemari (petunjuk tak ditekan)
   2 warung depan, Bu Kos di balik etalase · 3 lemari digeser: lubang + selang masuk tembok · 4 sisi warung: selang ke kompor besar · 5 malam: warung menyala
   node cuplik.js "Selimut Panci/Uji_Set_v5.html" UjiSetV5 0.5 1.5 2.5 3.5 4.5 5.5 6.5 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.32, ambang: 1.35 } }), { v3, scene, tk } = K;
  const SK = SetKampung.kos(scene, v3(0, 0, 0), { warung: true }), PR = Properti;
  const uap = PR.uapSembur(scene, { n: 30 });
  const bukos = tk("bu_kos"), riko = tk("riko");
  const diri = (k, t, x, z, arah, eks) => { k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah }); if (eks) k.setEkspresiLangsung(eks); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 });
  const KW = SK.titik.komporWarung, WD = SK.titik.warungDalam;

  const SHOT = [
    { t: 0, n: "0 dapur lebar + warung", w: "senja", m: "senja", a(s, t) { diri(riko, t, 7.4, -1.2, 0.2); }, c: tetap([6.8, 1.85, 2.9], [9.4, 0.9, -1.4], 22) },
    { t: 1, n: "1 tabung RIKO + lemari", w: "senja", m: "senja", a() {}, c: tetap([8.35, 1.15, -0.55], [9.35, 0.4, -2.3], 28) },
    { t: 2, n: "2 warung depan", w: "senja", m: "senja", a(s, t) { diri(bukos, t, WD.x - 0.4, WD.z - 0.3, 0, "senang"); }, c: tetap([11.6, 1.5, 4.4], [12.2, 1.3, -0.4], 30) },
    { t: 3, n: "3 lemari digeser: lubang", w: "malam", m: "malam", a(s, t) { SK.setLemari(1); diri(riko, t, 8.6, -0.3, -1.4, "kaget"); }, c: tetap([9.05, 0.55, -2.25], [9.92, 0.2, -1.75], 30) },
    { t: 4, n: "4 sisi warung: selang ke kompor", w: "malam", m: "malam", a() { SK.setLemari(1); }, c: tetap([11.5, 0.75, -2.5], [10.3, 0.45, -1.2], 24) },
    { t: 5, n: "5 malam: warung menyala", w: "malam", m: "malam", a(s, t) { diri(bukos, t, WD.x - 0.4, WD.z - 0.3, 0, "kaget"); }, c: tetap([10.2, 1.6, 6.4], [12.0, 1.2, -0.4], 30) },
    { t: 6, n: "6 dari dapur: jendela loket, panci warung ngebul", w: "senja", m: "senja", a(s, t) { diri(bukos, t, 11.3, -1.0, -1.9, "senang"); }, c: tetap([8.7, 1.4, -0.45], [10.6, 1.2, -0.75], 26) },
  ];

  K.mulai({
    nama: "UjiSetV5", DUR: 7, SHOT, BENDA: [], env: ["senja", "malam"],
    reset() { SK.setLemari(0); SK.setPotong(false); },
    setelahAksi(t) { SK.update(t); if (KW) uap.update(t, KW, 2, 0.8); },
    awal: 0.5
  });
})();
