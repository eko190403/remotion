/* UJI SET Layangan Sawah: dunia lapangan–rumah–sawah–toko Juki. 1 dtk per sudut (sesuai shot kunci PRA-PRODUKSI.md).
   node cuplik.js "Layangan Sawah/Uji_Set.html" UjiSet 0.5 1.5 2.5 3.5 4.5 5.5 6.5 7.5 8.5 9.5 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.3, ambang: 1.4 } }), { v3, scene, tk } = K, PR = Properti, P = Math.PI;
  const D = SetKampung.duniaLayang(scene, v3(0, 0, 0), {}), T = D.titik, LP = D.benda.lapak;
  const raka = tk("raka"), mbah = tk("mbah_karto"), juki = tk("bang_juki"), a1 = tk("anak_topi"), a2 = tk("anak_biru"), a3 = tk("anak_hijau"), a4 = tk("anak_oranye");
  const diri = (k, t, x, z, arah, eks) => { k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah }); if (eks) k.setEkspresiLangsung(eks); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 });
  // layangan di langit lapangan (masih terikat benang) + layangan promosi Juki
  const WL = [["#e83a2a", "#ffd21a", "belah"], ["#1f7ad8", "#f4f0e0", "bintang"], ["#2aa84a", "#ffd21a", "mata"], ["#f28a1a", "#141414", "garis"], ["#8a3ad8", "#f4f0e0", "belah"], ["#ffd21a", "#e83a2a", "bintang"]];
  const langit = WL.map(([a, b, m], i) => { const L = PR.layangan({ warna: [a, b], motif: m, tinggi: 0.62 }); L.scale.setScalar(1.8); scene.add(L); return L; });
  const promo = PR.layangan({ warna: ["#ffd21a", "#e8701e"], plastik: true, ekor: true, teks: "TOKO\nJUKI", tinggi: 2.0, ekorPanjang: 2.2 }); promo.scale.setScalar(1.6); scene.add(promo);
  const benang = langit.map(() => { const b = PR.benang({ r: 0.012 }); scene.add(b); return b; });
  const ANG = v3(1, 0, 0);
  const terbang = (t) => langit.forEach((L, i) => { L.visible = benang[i].visible = true; const p = v3(-8 + (i % 3) * 8, 22 + (i % 2) * 6 + i, -6 + i * 2.5); PR.posisiLayang(L, t, { pos: p, angin: ANG, seed: i * 1.7 }); benang[i].userData.set(v3(-14 + i * 4, 1, -4 + i * 1.5), L.localToWorld(L.userData.kama.clone()), 0.05); });
  const promoTerbang = (t) => (promo.visible = true) && PR.posisiLayang(promo, t, { pos: v3(-30, 30, 6), angin: ANG, goyang: 0.5, seed: 9 });
  const L0 = T.lapak, Gb = T.galah, TL = T.tiangDekat;

  const SHOT = [
    { t: 0, n: "S1 HOOK lapak sendirian di sawah, lapangan jauh", w: "senja", m: "hangat", a(s, t) { diri(raka, t, L0.x + 0.2, L0.z + 0.7, 0.2, "kalem"); terbang(t); }, c: tetap([L0.x - 9, 2.2, L0.z + 11], [L0.x - 1, 1.6, L0.z - 1], 26) },
    { t: 1, n: "S2 teras Mbah", w: "siang", m: "hangat", a(s, t) { const p = T.terasMbah; mbah.root.visible = true; Gerak.bersila(mbah, t, { asal: [p.x + 0.5, p.z], arah: 0, lantaiY: p.y }); }, c: () => { const p = T.terasMbah; return { p: v3(p.x + 1.4, 1.5, p.z + 3.4), l: v3(p.x + 0.2, 0.9, p.z - 0.2), mm: 30, gg: 0 }; } },
    { t: 2, n: "S3 toko Juki + layangan plastik", w: "siang", m: "cerah", a(s, t) { const p = T.toko; diri(juki, t, p.x + 1.2, p.z - 0.6, 0.3, "senang"); diri(a1, t, p.x - 1.5, p.z - 0.4, P - 0.4); diri(a2, t, p.x - 0.6, p.z - 1.0, P - 0.1); }, c: () => { const p = T.toko; return { p: v3(p.x + 1.5, 1.6, p.z - 7.5), l: v3(p.x, 2.0, p.z + 1.5), mm: 26, gg: 0 }; } },
    { t: 3, n: "S4 pematang (jembatan rumah → sawah)", w: "senja", m: "hangat", a(s, t) { diri(raka, t, 70, 14.5, P / 2, "kalem"); terbang(t); }, c: tetap([66, 1.4, 20], [74, 1.0, 12], 28) },
    { t: 4, n: "S7 galah vs tiang listrik (low-angle)", w: "senja", m: "hangat", a(s, t) { diri(raka, t, Gb.x - 0.7, Gb.z + 0.5, 0.4, "kalem"); }, c: () => { const M = Gb.clone().add(TL).multiplyScalar(0.5), d = TL.clone().sub(Gb).setY(0).normalize(), n = v3(d.z, 0, -d.x); if (n.z < 0) n.negate(); return { p: M.clone().addScaledVector(n, 17).setY(0.8), l: M.clone().setY(5), mm: 20, gg: 0 }; } },
    { t: 5, n: "S10 lapangan dari atas, layangan di langit", w: "siang", m: "cerah", a(s, t) { terbang(t); promoTerbang(t); [a1, a2, a3, a4].forEach((k, i) => diri(k, t, -10 + i * 6, -3 + (i % 2) * 5, P + 0.3)); }, c: tetap([-12, 30, 34], [0, 6, -2], 24) },
    { t: 6, n: "S13 atap rumah → sawah (arah luncur)", w: "senja", m: "hangat", a(s, t) { terbang(t); }, c: tetap([24, 9, 8], [70, 4, 2], 30) },
    { t: 7, n: "S14 udara tinggi: kain merah di sawah", w: "senja", m: "hangat", a(s, t) { diri(raka, t, L0.x + 0.2, L0.z + 0.7, 0.2); }, c: tetap([L0.x - 16, 24, L0.z + 14], [L0.x, 1, L0.z], 30) },
    { t: 8, n: "S17 peta: top-down seluruh kampung", w: "siang", m: "cerah", a(s, t) { terbang(t); }, c: tetap([40, 200, 0.01], [40, 0, 0], 28), kabut: [500, 1200] },
    { t: 9, n: "S23 toko Juki dari kejauhan (penutup)", w: "senja", m: "hangat", a(s, t) { const p = T.toko; diri(raka, t, p.x - 3, p.z - 2.5, P * 0.85, "senang"); diri(juki, t, p.x + 0.5, p.z + 0.4, P); }, c: () => { const p = T.toko; return { p: v3(p.x - 2, 2.2, p.z - 16), l: v3(p.x, 2.2, p.z), mm: 28, gg: 0 }; } },
  ];
  K.mulai({ nama: "UjiSet", DUR: 10, SHOT, BENDA: [...langit, promo, ...benang], env: ["siang", "senja"], kabut: [110, 520], setelahAksi(t, sh) { D.update(t); }, awal: 0.5 });
})();
