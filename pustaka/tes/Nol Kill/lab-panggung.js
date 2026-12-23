/* LAB PANGGUNG: node lembar.js LabPanggung.html LabPg _cuplik/pg.jpg 1 99 1 400 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.35, ambang: 1.3, ao: 0, ghost: 0 } }), { v3, scene } = K, P = Math.PI, S = SetPanggung.buat(K), Y = S.Y, KARTU = [];
  const kartu = (n, w, p, l, mm, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.3, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a });
  const di = (n, x, y, z) => { const d = S.duduk0[n]; return [d.kursi[0] + d.f.x * z + d.r.x * x, Y + y, d.kursi[1] + d.f.z * z + d.r.z * x]; };
  const biasa = { ucup: { muka: "girang", layar: "menara" }, jaka: { muka: "ngotot" }, dion: { muka: "jahil" } };
  kartu("P1 panggung lebar", "panggung", [0, 5.2, 15.5], [0, 3.0, 0], 31, (s, t) => { S.atur({ t }); S.semuaDuduk(t, biasa); S.semuaSorak(t, (i) => ({ mode: "nol" })); });
  kartu("P2 dua tim berhadapan", "panggung", [0, 2.6, 9.6], [0, 2.3, 0], 25, (s, t) => { S.atur({ t }); S.semuaDuduk(t, biasa); });
  kartu("P3 Ucup & Jaka", "panggung", di("jaka", 0.36, 1.15, 3.4), di("jaka", 0.32, 0.92, 0), 46, (s, t) => { S.atur({ t }); S.semuaDuduk(t, Object.assign({}, biasa, { jaka: { muka: "ngotot", tengok: 0.7, condong: 0.06 } })); });
  kartu("P4 dari sisi Ucup", "panggung", di("ucup", 0.95, 1.12, 1.75), di("ucup", -0.3, 0.92, 0), 42, (s, t) => { S.atur({ t }); S.semuaDuduk(t, { ucup: { layar: "mati", tanpaTongkat: true }, jaka: { muka: "ngotot", tengok: 0.9 } }); });
  kartu("P5 layar HP", "panggung", di("ucup", 0.12, 1.36, 0.2), di("ucup", 0, 0.82, 0.36), 34, (s, t) => { S.atur({ t }); S.duduk("ucup", t, { layar: "menara" }); });
  KARTU[KARTU.length - 1].c = () => S.kamHp("ucup", 0.25, 26);
  kartu("P6 tim RRKuy", "panggung", di("dion", 0, 1.25, 5), di("dion", 0, 0.8, 0), 42, (s, t) => { S.atur({ t }); S.semuaDuduk(t, { dion: { muka: "girang", angguk: -0.1 }, nia: { muka: "jahil" }, bagas: { muka: "jahil" } }); });
  kartu("P7 papan skor", "panggung", [0, Y + 2.6, 5.4], [0, Y + 2.95, -2.3], 36, (s, t) => S.atur({ t, skor: { ucup: 1, t } }));
  kartu("P8 skor emas", "panggung", [-0.5, Y + 2.2, 1.6], [-0.75, Y + 2.2, -2.3], 40, (s, t) => S.atur({ t, skor: { emas: 1, t } }));
  const HD = (n) => (s, t) => { S.atur({ t, hadiah: { nyala: n } }); const k = S.warga[0].k; k.root.visible = true; GA.diri(k, t, { asal: [0, 1.5], arah: 0, naik: Y }); k.setEkspresiLangsung(GA.E.lega); const h = S.hadiah; h.position.set(0, Y + 0.62, 1.94); h.rotation.set(-0.06, 0, 0); for (const [s2, sx] of [["L", 1], ["R", -1]]) { GA.TP(k, s2, v3(sx * 0.3, Y + 1.02, 1.93), v3(0, 0, 1), v3(0, -0.4, 1), v3(sx * 0.9, Y + 0.6, 1.4), 1); k.tangan(s2, "santai", "genggam", 0.7); } };
  kartu("P9 papan hadiah", "panggung", [0.5, Y + 1.0, 6.2], [0, Y + 0.85, 1.6], 44, HD(0)); kartu("P10 enam nol menyala", "panggung", [0.1, Y + 0.7, 4.6], [0.1, Y + 0.62, 1.9], 62, HD(6));
  kartu("P11 warga nol", "panggungBalik", [-0.6, 2.3, -0.6], [0, 1.5, 5.6], 30, (s, t) => { S.atur({ t }); S.semuaSorak(t, (i) => ({ mode: "nol", lompat: 1 })); });
  kartu("P12 warga dekat", "panggungBalik", [-1.2, 1.6, 0.6], [-1.0, 1.25, 4.8], 44, (s, t) => { S.atur({ t }); S.semuaSorak(t, { mode: "nol" }); });
  const diri = (n, o) => (s, t) => { S.atur({ t }); const k = S.P[n]; k.root.visible = true; GA.diri(k, t, { asal: [0, 1.6], arah: o.a || 0, naik: Y }); k.setEkspresiLangsung(GA.E[o.e]); if (k.kibar) { k.kibar(t, 0); k.melorot(o.m || 0); } if (o.nol) S.angkatNol(k, t, S.kartonJaka); if (n === "ucup") { GA.tel(k, "R", [-0.3, 0.66, 0.16], [0.3, 0, 1], [0.2, 0.9, 0.4], [-0.8, 0.3, 0], 1); HeroNol.pegangAlat(k, "R", k.tongkat, v3(0.1, 1, 0.06), v3(0, 0, 1), 0.1); k.tongkat.visible = true; } };
  kartu("P13 kostum Ucup", "panggung", [0.3, Y + 0.95, 6.2], [0, Y + 0.85, 1.6], 44, diri("ucup", { e: "jahil" })); kartu("P14 ikat melorot", "panggung", [0.2, Y + 1.2, 4.4], [0, Y + 1.15, 1.6], 62, diri("ucup", { e: "girang", m: 1 })); kartu("P15 Jaka angkat nol", "panggung", [-1.3, Y + 1.2, 5.6], [-0.1, Y + 1.15, 1.6], 42, diri("jaka", { e: "girang", nol: 1 })); kartu("P16 kapten RRKuy", "panggung", [-0.3, Y + 0.95, 6.2], [0, Y + 0.85, 1.6], 44, diri("dion", { e: "cemas" }));
  K.mulai({ nama: "LabPg", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: [], KATA: [], pusatZ: true, kabut: [30, 120], SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.12, kon: 1.06, suhu: 0.03, exp: 0.62, vig: 0.1 } }, reset() {} });
  window.LabPg.SHOT = KARTU; window.LabPg.K = K; window.LabPg.S = S;
})();
