/* LAB "ALPUKAT GUNDUL": node lembar.js Lab.html LabAlpukat _cuplik/aset.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PA = PropAlpukat, S = SetAlpukat.buat(K), N = {}; ["lastri", "bu_retno", "pak_dul", "kang_asep", "mbak_sinta"].forEach((n) => (N[n] = K.tk(n)));
  const BENDA = {}, bd = (n, o) => { BENDA[n] = o; scene.add(o); return o; }, KARTU = [], kartu = (n, w, p, l, mm, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a }, ex || {}));
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  ["ikat", "ranting", "esLilin", "buah", "buahBelah", "gelang", "keranjang", "tumpukRanting", "api", "karungPupuk", "karungBiji", "biji", "blender", "gunting", "kayuGelondong"].forEach((n) => bd(n, PA[n]({}))); const bk = bd("buahKecil", PA.buah({ kecil: true })), PB = [0, 1, 2, 3].map((i) => bd("poly" + i, PA.polybag({ seed: 3 + i }))); [{ tunas: 0.02 }, { tunas: 1 }, { sambung: 1 }, { sambung: 1, jadi: 1 }].forEach((q, i) => PB[i].userData.set(q));
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); };
  const ph = (n, w, q, p, l, mm, ex) => kartu(n, w, p || [0.4, 2.1, 9.4], l || [0, 1.9, 0], mm || 34, (s, t) => { S.atur(q); diri(N.lastri, p && p[2] < 4 ? 2.6 : 1.1, 0.9, -0.5, t); }, ex);
  ph("P1 kebun rimbun", "pagi", { rimbun: 1 }, [2, 2.4, 13], [0, 2.1, 0], 30); ph("P2 gundul", "siang", {}, [2, 2.4, 13], [0, 1.6, 0], 30); ph("P2b gundul udara", "siang", {}, [5, 9, 14], [0, 0, -2], 28);
  ph("P3 batang dekat", "siang", {}, [0.3, 1.5, 3.4], [0, 0.95, 0], 40); ph("P4 sambung", "siang", { sambung: 1 }, [0.3, 1.6, 3.0], [0, 1.05, 0], 45); ph("P4b plastik dekat", "siang", { sambung: 1 }, [0.9, 1.55, 1.2], [0.28, 1.28, 0.2], 60);
  ph("P5 busuk", "mendung", { sambung: 1, busuk: 1 }, [0.9, 1.55, 1.2], [0.28, 1.28, 0.2], 60); ph("P6 tunas", "pagi", { sambung: 1, plastik: false, tunas: 1 }, [0.9, 1.55, 1.2], [0.28, 1.28, 0.2], 60);
  ph("P7 tahun 1", "siang", { muda: 0.45 }); ph("P8 tahun 3 berbuah", "siang", { muda: 1, buah: 1 }); ph("P8b buah dekat", "siang", { muda: 1, buah: 1 }, [0.8, 1.7, 3.6], [0.1, 1.9, 0], 42); ph("P9 dipangkas", "senja", { muda: 0.35 });
  kartu("B1 ranting, es lilin, gelang", "siang", [0, 1.35, 4.95], [0, 1.2, 4.1], 46, () => { S.atur({}); taruh(BENDA.ikat, -0.14, 1.2, 4.1); taruh(BENDA.esLilin, 0, 1.12, 4.1); taruh(BENDA.ranting, 0.05, 1.12, 4.1); taruh(BENDA.gelang, 0.13, 1.2, 4.1); BENDA.gelang.rotation.y = 0.5; });
  kartu("B2 buah", "siang", [0, 1.3, 5.05], [0, 1.2, 4.1], 46, () => { S.atur({}); taruh(bk, -0.2, 1.24, 4.1); taruh(BENDA.buah, -0.07, 1.28, 4.1); taruh(BENDA.buahBelah, 0.08, 1.28, 4.1); taruh(BENDA.biji, 0.19, 1.17, 4.1); });
  kartu("B3 keranjang karung", "siang", [0, 1.3, 8.3], [0, 0.4, 4.6], 36, () => { S.atur({ muda: 1, buah: 1 }); taruh(BENDA.keranjang, -0.75, 0, 4.9); taruh(BENDA.karungPupuk, 0, 0, 4.7); taruh(BENDA.karungBiji, 0.75, 0, 4.9); });
  kartu("B4 tumpuk ranting + api", "siang", [0.2, 1.3, 7.6], [0, 0.3, 4.9], 42, (s, t) => { S.atur({ muda: 0.35 }); taruh(BENDA.tumpukRanting, -0.2, 0, 4.8); taruh(BENDA.api, 0.3, 0.6, 6.2); BENDA.api.userData.update(t); });
  kartu("B5 polybag 4 tahap", "siang", [0, 0.75, 7.1], [0, 0.22, 5.0], 42, () => { S.atur({}); PB.forEach((b, i) => taruh(b, -0.48 + i * 0.32, 0, 5.0)); });
  kartu("B6 gunting blender kayu", "siang", [0, 1.1, 7.6], [0, 0.5, 4.6], 38, () => { S.atur({}); taruh(BENDA.kayuGelondong, 0.4, 0, 4.4, 0.4); taruh(BENDA.blender, -0.35, 0.2, 5.4); taruh(BENDA.gunting, 0.0, 0.5, 5.8); });
  kartu("S1 rumah", "siang", [4.6, 1.7, 0.6], [6.8, 1.5, -10], 30, (s, t) => { S.atur({}); diri(N.bu_retno, 6.4, -8.4, 0, t); diri(N.lastri, 5.2, -7.8, 0.5, t); });
  kartu("S2 persemaian", "siang", [-12.6, 1.8, 6.8], [-14, 0.8, -0.6], 30, (s, t) => { S.atur({ muda: 0.6 }); S.bibitAtur(44, { sambung: 1, jadi: 1 }); diri(N.lastri, -13.6, 0, 0, t); });
  kartu("S3 gerobak jus", "siang", [12.4, 1.5, 4.2], [14, 1.05, 9.4], 32, (s, t) => { S.atur({ muda: 1 }); diri(N.kang_asep, 14, 10.1, P, t, "senang"); diri(N.lastri, 12.9, 8.6, 0.9, t); });
  kartu("S4 jemuran", "siang", [13.4, 1.5, 0.2], [14.4, 1.0, -6.2], 32, (s, t) => { S.atur({}); diri(N.lastri, 13.9, -5.4, 0, t); });
  kartu("S5 malam hujan", "malam", [1.4, 1.9, 8.6], [0, 1.3, 0], 34, (s, t) => { S.atur({ sambung: 1 }); diri(N.lastri, 1.1, 0.9, 0, t, "sedih"); }, { hujan: 1 });
  kartu("C1 pemeran", "siang", [0, 1.35, 8.2], [0, 0.95, 4.6], 36, (s, t) => { S.atur({}); ["bu_retno", "lastri", "pak_dul"].forEach((n, i) => diri(N[n], -0.85 + i * 0.85, 4.7, 0.2 - i * 0.2, t, ["sedih", "kalem", "senang"][i])); });
  kartu("C2 wajah Lastri", "pagi", [0.15, 1.3, 6.5], [0, 1.2, 4.7], 60, (s, t) => { S.atur({ rimbun: 1 }); diri(N.lastri, 0, 4.7, 0, t, "senang"); });
  K.mulai({ nama: "LabAlpukat", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() { S.bibitAtur(0); } });
  window.LabAlpukat.SHOT = KARTU; window.LabAlpukat.R = K.R; window.LabAlpukat.K = K;
})();
