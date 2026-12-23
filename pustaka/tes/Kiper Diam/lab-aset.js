/* LAB ASET "KIPER DIAM": node cuplik.js "Kiper Diam/Lab_Aset.html" LabAset <detik>   (tengah kartu ke-n = 3n + 1.5); lembar: python lembar.py <keluar.jpg> <n...> */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: Object.assign({ bloom: 0.22, ambang: 1.5, ao: 0 }, window.UJI_SINEMA || {}) }), { v3 } = K, P = Math.PI, S = SetLapangan.buat(K), N = {};
  ["bejo", "bejo_kotor", "kapten_mandi", "mandi_a", "mandi_b", "raka_bola", "celana_a", "celana_b", "pelatih_celana", "wasit"].forEach((n) => (N[n] = K.tk(n)));
  // penonton: warga yang sudah ada, di balik tali belakang gawang
  const PEN = [["warga_peci", -5.7, -3.35], ["warga_ibu_biru", -4.6, -3.2], ["warga_pemuda", -3.6, -3.4], ["warga_sarung", -2.5, -3.25], ["anak_hijau", -1.6, -3.05], ["warga_caping", 1.8, -3.3], ["warga_ibu_ungu", 2.9, -3.2], ["warga_topi", 3.9, -3.4], ["warga_kakek", 4.9, -3.25], ["anak_oranye", 0.7, -3.05]].map(([n, x, z], i) => ({ k: K.tk(n), x, z, f: i * 1.3 }));
  const diri = (k, x, z, arah, t, e) => { Gerak.diam(k, t || 0, { asal: [x, z], arah: arah || 0 }); k.root.visible = true; if (e) k.setEkspresiLangsung(e); };
  const ramai = (t) => PEN.forEach((p, i) => diri(p.k, p.x, p.z, -p.x * 0.07, t + p.f, ["kaget", "senang", "kalem"][i % 3]));
  const KARTU = [], kartu = (n, w, m, a, p, l, mm) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m, sisip: true, lebar: true, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }),
    a: (s, t) => { S.bola.visible = true; S.bola.position.set(0, 0.125, 6.6); S.bola.rotation.set(0.4, 0.6, 0); S.jejak.visible = false; S.gawang.userData.jaring(0, 1, 0); a(s, t); } });
  const SG = "siang", C = "cerah";
  kartu("A0 HOOK", SG, C, (s, t) => { ramai(t); diri(N.bejo, 0, 0.18, 0, t, "datar"); S.bola.position.set(0.62, 1.36, 1.75); }, [0.3, 1.15, 3.75], [0.22, 1.2, 0], 28);
  kartu("A1 Lebar dari titik penalti", SG, C, (s, t) => { ramai(t); diri(N.bejo, 0, 0.18, 0, t); diri(N.raka_bola, -0.5, 8.2, P, t); diri(N.wasit, 2.6, 5.4, -2.3, t); }, [0.9, 2.1, 12.6], [0, 1.15, 0], 34);
  kartu("A2 Dari belakang gawang", SG, C, (s, t) => { diri(N.bejo, 0, 0.18, 0, t); diri(N.raka_bola, -0.5, 8, P, t); [["kapten_mandi", -1.7], ["mandi_a", -2.5], ["mandi_b", -3.3], ["celana_a", 1.7], ["celana_b", 2.5]].forEach(([n, x]) => diri(N[n], x, 11, P, t)); }, [1.1, 1.75, -2.2], [-0.2, 1.0, 6], 30);
  kartu("A3 Bejo bersih depan", SG, C, (s, t) => diri(N.bejo, 0, 0.6, 0, t), [0, 1.05, 4.6], [0, 0.88, 0.6], 40);
  kartu("A4 Bejo belakang", SG, C, (s, t) => diri(N.bejo, 0, 3, P * 0.94, t), [0, 1.05, 7], [0, 0.88, 3], 40);
  kartu("A5 Bejo kotor", SG, C, (s, t) => diri(N.bejo_kotor, 0, 0.6, 0.2, t, "senang"), [0, 1.05, 4.6], [0, 0.88, 0.6], 40);
  kartu("A6 Raka depan", SG, C, (s, t) => diri(N.raka_bola, 0, 3, -0.2, t, "licik"), [0, 1.05, 7], [0, 0.88, 3], 40);
  kartu("A7 Punggung Kapten & Raka", SG, C, (s, t) => { diri(N.raka_bola, 0.42, 3, P + 0.2, t); diri(N.kapten_mandi, -0.42, 3, P - 0.2, t); }, [0, 1.1, 7.2], [0, 0.88, 3], 34);
  kartu("A8 Tim Real Mandi", SG, C, (s, t) => { diri(N.mandi_a, -0.72, 3, 0, t); diri(N.kapten_mandi, 0, 3, 0, t, "marah"); diri(N.mandi_b, 0.72, 3, 0, t); }, [0, 1.1, 8], [0, 0.88, 3], 32);
  kartu("A9 Barcelana & pelatih", SG, C, (s, t) => { diri(N.celana_a, -0.72, 3, 0, t); diri(N.pelatih_celana, 0, 3, 0, t, "curiga"); diri(N.celana_b, 0.72, 3, 0, t); }, [0, 1.1, 8], [0, 0.88, 3], 32);
  kartu("A10 Wasit", SG, C, (s, t) => diri(N.wasit, 0, 3, -0.15, t), [0, 1.05, 7], [0, 0.88, 3], 40);
  kartu("A11 Bola di titik putih", SG, C, () => {}, [0.35, 0.42, 7.75], [0, 0.13, 6.6], 45);
  kartu("A12 Gol: jaring menonjol", SG, C, (s, t) => { diri(N.bejo, 0, 0.18, 0, t); S.gawang.userData.jaring(1.55, 1.3, 0.42); S.bola.position.set(1.55, 1.3, -1.12); }, [4.3, 1.5, 0.9], [0.7, 1.05, -0.7], 30);
  kartu("A13 Papan skor", SG, C, () => S.papan.userData.skor([1, 1, 0, 1, 0], [1, 0, 0, 1]), [-3.7, 1.5, 1.5], [-4.9, 1.45, -0.9], 36);
  kartu("A14 Piala", SG, C, () => {}, [4.65, 1.25, 0.65], [5.3, 1.02, -0.8], 45);
  kartu("A15 Jejak kaki vs tanda tengah", SG, C, () => (S.jejak.visible = true), [-0.08, 1.15, 1.05], [-0.1, 0, 0.14], 42);
  kartu("A16 Wajah Bejo & Raka", SG, C, (s, t) => { diri(N.bejo, -0.34, 3, 0.15, t); diri(N.raka_bola, 0.34, 3, -0.15, t, "licik"); }, [0, 1.42, 5.4], [0, 1.25, 3], 42);
  kartu("A17 Pandangan Raka", SG, C, (s, t) => { ramai(t); diri(N.bejo, -0.2, 0.18, 0, t); }, [0, 1.45, 8.6], [0, 1.0, 0], 34);
  kartu("A18 Sisi lapangan", SG, C, (s, t) => { diri(N.pelatih_celana, 5.8, 4.4, -P / 2 + 0.5, t); diri(N.celana_a, 6.2, 5.6, -P / 2 + 0.3, t); }, [2.4, 1.4, 7.2], [6.0, 0.95, 4.6], 30);
  kartu("A19 Sore kemenangan", "senja", "senja", (s, t) => { ramai(t); diri(N.bejo_kotor, 0.38, 1.4, -0.35, t, "senang"); diri(N.kapten_mandi, -0.38, 1.4, 0.35, t, "senang"); }, [0, 1.25, 5.6], [0, 0.98, 1.4], 34);
  K.mulai({ nama: "LabAset", DUR: KARTU.length * 3, SHOT: KARTU, env: [SG, "senja"], setelahAksi: (t) => S.update(t) });
  window.LabAset.KARTU = KARTU;
})();
