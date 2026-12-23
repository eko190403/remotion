/* LAB "ALPUKAT GUNDUL": node lembar.js Lab.html LabAlpukat _cuplik/aset.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PA = PropAlpukat, S = SetAlpukat.buat(K), N = {}; ["lastri", "bu_retno", "pak_dul", "kang_asep", "mbak_sinta"].forEach((n) => (N[n] = K.tk(n)));
  const BENDA = {}, bd = (n, o) => { BENDA[n] = o; scene.add(o); return o; }, KARTU = [], kartu = (n, w, p, l, mm, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a }, ex || {}));
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  ["ikat", "ranting", "esLilin", "buah", "buahBelah", "gelang", "keranjang", "tumpukRanting", "api", "karungPupuk", "karungBiji", "biji", "blender", "gunting", "kayuGelondong"].forEach((n) => bd(n, PA[n]({}))); const bk = bd("buahKecil", PA.buah({ kecil: true })), PB = [0, 1, 2, 3].map((i) => bd("poly" + i, PA.polybag({ seed: 3 + i }))); [{ tunas: 0.02 }, { tunas: 1 }, { sambung: 1 }, { sambung: 1, jadi: 1 }].forEach((q, i) => PB[i].userData.set(q));
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); };
  const ph = (n, w, q, p, l, mm, ex) => kartu(n, w, p || [0.4, 2.1, 9.4], l || [0, 1.9, 0], mm || 34, (s, t) => { S.atur(q); diri(N.lastri, p && p[2] < 4 ? 2.6 : 1.1, 0.9, -0.5, t); }, ex);
  const muka = (n, e, r, lh) => kartu(n, "pagi", [0, 1.28, 7.2], [0, 1.22, 4.7], 100, (s, t) => { S.atur({}); diri(N.lastri, 0, 4.7, r, 1.0, e); N.lastri.lihat(lh ? v3(...lh) : null); });
  muka("depan kalem", "kalem", 0); muka("3/4", "kalem", 0.6); muka("samping", "kalem", 1.4); muka("3/4 kiri", "senang", -0.6); muka("senang", "senang", 0); muka("sedih", "sedih", 0); muka("kaget", "kaget", 0); muka("lirik", "kalem", 0, [2, 1, 6]); muka("belakang", "kalem", 3.1); muka("marah", "marah", 0.2);
  K.mulai({ nama: "LabAlpukat", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() { S.bibitAtur(0); } });
  window.LabAlpukat.SHOT = KARTU; window.LabAlpukat.R = K.R; window.LabAlpukat.K = K;
})();
