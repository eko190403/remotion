/* LAB ASET "PENALTI TARKAM": node cuplik.js "Penalti Tarkam/Lab_Aset.html" LabAset <detik>  (tengah kartu ke-n = 3n + 1.5); lembar: python "Penalti Tarkam/lembar.py" <keluar.jpg> <n...> */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, S = SetTarkam.buat(K), PP = PropPenalti, N = {};
  ["lio", "lio_flanel", "bang_ronal", "kurtowo", "mbah_kolina", "teman_jabrik", "kiper_anp", "ima_a", "ima_b", "anp_a", "anp_b"].forEach((n) => (N[n] = K.tk(n)));
  const NP = [PP.nomorPunggung(N.lio, 10, "#1a1a1e"), PP.nomorPunggung(N.bang_ronal, 7, "#1f3f8f"), PP.nomorPunggung(N.teman_jabrik, 8, "#1a1a1e")];
  const PEN = [["warga_peci", -5.7, -3.35], ["warga_ibu_biru", -4.6, -3.2], ["warga_pemuda", -3.6, -3.4], ["warga_sarung", -2.5, -3.25], ["anak_hijau", -1.6, -3.05], ["warga_caping", 1.8, -3.3], ["warga_ibu_ungu", 2.9, -3.2], ["warga_topi", 3.9, -3.4], ["warga_kakek", 4.9, -3.25], ["anak_oranye", 0.7, -3.05]].map(([n, x, z], i) => ({ k: K.tk(n), x, z, f: i * 1.3 }));
  const diri = (k, x, z, arah, t, e) => { Gerak.diam(k, t || 0, { asal: [x, z], arah: arah || 0 }); k.root.visible = true; if (e) k.setEkspresiLangsung(e); };
  const ramai = (t) => PEN.forEach((p, i) => diri(p.k, p.x, p.z, -p.x * 0.07, t + p.f, ["senang", "kaget", "kalem"][i % 3]));
  // properti lepas
  const ban = PP.ban(); ban.position.set(-1.72, 1.6, 0.05); scene.add(ban);
  const pPlastik = PP.pialaPlastik(); scene.add(pPlastik); const hp1 = PP.hp("rec"), hp2 = PP.hp("fb"), hp3 = PP.hp("komentar"); [hp1, hp2, hp3].forEach((h) => scene.add(h));
  const kardus = PP.papanKardus(); kardus.position.set(-7.2, 0, 7); kardus.rotation.y = 0.9; scene.add(kardus);
  const kaleng = PP.kalengKas(); scene.add(kaleng); const bagan = PP.papanBagan(); bagan.position.set(7.6, 0, 1.6); bagan.rotation.y = -1.0; scene.add(bagan);
  const buku = Properti.bukuCatatan ? Properti.bukuCatatan(["BUKU CATATAN", "", "Daftar   1.000.000", "Hadiah        0", "RUGI  -1.000.000"]) : new THREE.Group(); scene.add(buku);
  const sembunyi = () => { [pPlastik, hp1, hp2, hp3, kaleng, buku].forEach((o) => (o.visible = false)); };
  const KARTU = [], kartu = (n, w, m, a, p, l, mm) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m, sisip: true, lebar: true, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { sembunyi(); S.bola.visible = true; S.bola.position.set(0, 0.125, 6.6); S.jejak.visible = false; a(s, t); } });
  const SG = "siang", C = "cerah";
  kartu("A0 HOOK: Lio di depan bola", SG, C, (s, t) => { ramai(t); diri(N.kiper_anp, 0, 0.3, 0, t, "datar"); diri(N.lio, -0.45, 7.3, P - 0.3, t, "kalem"); }, [-2.2, 0.7, 9.6], [-0.3, 0.8, 5.5], 30);
  kartu("A1 Lapangan kering lebar", SG, C, (s, t) => { ramai(t); diri(N.kiper_anp, 0, 0.3, 0, t); diri(N.lio, -0.5, 8.2, P, t); diri(N.mbah_kolina, 2.6, 5.4, -2.3, t); }, [0.9, 2.1, 12.6], [0, 1.15, 0], 34);
  kartu("A2 Gawang bambu dekat", SG, C, () => {}, [3.4, 1.3, 2.4], [1.6, 1.1, 0], 34);
  kartu("A3 Tenda panitia + Piala Kades", SG, C, () => {}, [4.0, 1.4, 1.4], [5.3, 1.2, -0.8], 34);
  kartu("A4 Bang Ronal di kursi lipat", SG, C, (s, t) => { diri(N.bang_ronal, -6.3, 3.5, 1.25, t, "senang"); diri(N.anp_a, -6.6, 2.4, 1.0, t); diri(N.anp_b, -7.0, 3.9, 1.2, t); }, [-3.6, 1.4, 4.6], [-6.4, 1.2, 3.2], 32);
  kartu("A5 Lio & Bang Ronal berdampingan", SG, C, (s, t) => { diri(N.lio, -0.45, 3, 0.15, t, "kalem"); diri(N.bang_ronal, 0.45, 3, -0.15, t, "senang"); }, [0, 1.25, 6.4], [0, 1.0, 3], 36);
  kartu("A6 Punggung: nomor 10 & 7", SG, C, (s, t) => { diri(N.lio, -0.45, 3, P - 0.1, t); diri(N.bang_ronal, 0.45, 3, P + 0.1, t); }, [0, 1.2, 6.2], [0, 1.05, 3], 36);
  kartu("A7 Tim Inter Mie Ayam", SG, C, (s, t) => { diri(N.ima_a, -1.1, 3, 0.2, t); diri(N.lio, -0.35, 3, 0.05, t); diri(N.teman_jabrik, 0.4, 3, -0.05, t); diri(N.ima_b, 1.1, 3, -0.2, t); }, [0, 1.2, 7.6], [0, 0.95, 3], 32);
  kartu("A8 Kurtowo di gawang (sore)", "senja", "senja", (s, t) => diri(N.kurtowo, 0, 0.3, 0, t, "kalem"), [0.4, 1.1, 5.2], [0, 1.0, 0.3], 34);
  kartu("A9 Ban di pojok atas", "senja", "senja", (s, t) => diri(N.kurtowo, 0, 0.3, 0, t, "kalem"), [-1.0, 1.4, 3.6], [-1.6, 1.5, 0], 36);
  kartu("A10 Mbah Kolina", SG, C, (s, t) => diri(N.mbah_kolina, 0, 3, -0.15, t, "kalem"), [0, 1.1, 6.6], [0, 0.9, 3], 40);
  kartu("A11 Piala plastik vs Piala Kades", SG, C, () => { pPlastik.visible = true; pPlastik.position.set(4.78, 0.766, -0.35); pPlastik.scale.setScalar(1.6); }, [4.2, 1.2, 1.1], [5.0, 0.9, -0.6], 32);
  kartu("A12 HP: REC / Facebook / komentar", SG, C, () => { [hp1, hp2, hp3].forEach((h, i) => { h.visible = true; h.position.set(-0.11 + i * 0.11, 1.2, 4); }); }, [0, 1.2, 4.42], [0, 1.2, 4], 40);
  kartu("A13 Papan kardus kelas", "senja", "senja", () => {}, [-5.6, 1.4, 8.6], [-7.2, 1.2, 7], 34);
  kartu("A14 Papan bagan", SG, C, () => {}, [6.2, 1.4, 2.8], [7.6, 1.2, 1.6], 36);
  kartu("A15 Kaleng kas + buku catatan", "senja", "senja", () => { kaleng.visible = true; kaleng.position.set(0.12, 0.8, 4); buku.visible = true; buku.position.set(-0.12, 0.8, 4); }, [0, 1.25, 4.6], [0, 0.82, 4], 40);
  kartu("A16 Kiper Al Nasi Padang", SG, C, (s, t) => diri(N.kiper_anp, 0, 0.3, 0, t, "datar"), [0.2, 1.2, 4.6], [0, 1.0, 0.3], 36);
  K.mulai({ nama: "LabAset", DUR: KARTU.length * 3, SHOT: KARTU, env: [SG, "senja"], setelahAksi: (t) => S.update(t) });
  window.LabAset.KARTU = KARTU;
})();
