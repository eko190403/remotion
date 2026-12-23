/* LAB ASET "TELUR NGAMBANG" — uji tokoh, lapak, akuarium, gudang, kamar ibu, dunia penjelas sebelum adegan final.
   node cuplik.js "Telur Ngambang/Lab_Aset.html" LabAset <detik...>   (detik tengah kartu ke-n (mulai 0) = 3n + 1.5) */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene } = K, P = Math.PI, PT = PropTelur;
  const S = SetTelur.buat(K), T = S.T, AQ = S.AQ;
  const bagas = K.tk("bagas"), kusno = K.tk("juragan_kusno"), ratmi = K.tk("bu_ratmi"), ibu = K.tk("ibu_bagas"), kecil = K.tk("bagas_kecil");
  const pembeli = K.tk("warga_ibu_biru"), pembeli2 = K.tk("warga_ibu_ungu"), warga1 = K.tk("warga_peci"), warga2 = K.tk("warga_sarung");
  const SEMUA = [bagas, kusno, ratmi, ibu, kecil, pembeli, pembeli2, warga1, warga2];
  const diri = (k, p, arah, dy) => { k.root.visible = true; k.root.position.set(p.x, (p.y || 0) + (dy || 0), p.z); k.root.rotation.set(0, arah || 0, 0); };
  const at = (x, z) => v3(x, 0, z);

  // isi akuarium: telur Bagas (kiri) rebah semua; telur Kusno (kanan) sebagian ngambang, sisanya berdiri
  const W2 = AQ.W / 2, D2 = AQ.D / 2, TB = [], TK = [];
  for (let i = 0; i < 10; i++) { const e = PT.telur(); AQ.dalam.add(e); TB.push(e); }
  for (let i = 0; i < 14; i++) { const e = PT.telur({ warna: ["#b98a5e", "#c0925f", "#b4845a"][i % 3] }); AQ.dalam.add(e); TK.push(e); }
  const isiAkuarium = (mode) => {   // mode: "kosong" | "bagas" | "penuh"
    TB.forEach((e, i) => { e.visible = mode !== "kosong"; e.position.set(-W2 + 0.06 + (i % 5) * 0.052, 0, -D2 + 0.08 + Math.floor(i / 5) * 0.12 + (i % 2) * 0.02); PT.pose(e, "rebah", AQ.tebal, { yaw: (i * 0.7) % 1.2 }); });
    TK.forEach((e, i) => { e.visible = mode === "penuh"; const ng = i < 6;
      if (ng) { e.position.set(0.05 + (i % 3) * 0.075, 0, -D2 + 0.08 + Math.floor(i / 3) * 0.13); PT.pose(e, "ngambang", AQ.tinggiAir(), { yaw: i * 0.9 }); }
      else { const j = i - 6; e.position.set(0.04 + (j % 4) * 0.062, 0, -D2 + 0.07 + Math.floor(j / 4) * 0.12 + (j % 2) * 0.03); PT.pose(e, "berdiri", AQ.tebal, { yaw: j, goyang: 0.06 + (j % 3) * 0.05 }); } });
  };
  const pecah = PT.pecah(); scene.add(pecah); pecah.visible = false;
  const telurTerbang = PT.telur(); scene.add(telurTerbang); telurTerbang.visible = false;

  const normal = (tt) => { SEMUA.forEach((k) => { Gerak.diam(k, tt || 0); k.root.visible = false; }); AQ.air(0); AQ.luber(0); isiAkuarium("kosong"); S.terpal.userData.buka(0); pecah.visible = false; telurTerbang.visible = false; S.PN.rongga(0.1); S.PN.pori(0); S.telurCium.visible = false; S.selimut.visible = false; };
  const KARTU = [], kartu = (d, n, w, m, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w, m, sisip: true, lebar: true, a: (s, tt) => { normal(tt); a(s, tt); }, c }, o || {})); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm });

  // A0 lebar pasar pagi: lapak Bagas (hijau) + lapak Kusno (merah) berdampingan, terpal biru di belakang
  kartu(3, "A0 Lebar pasar pagi: lapak Bagas & lapak Kusno berdampingan", "pagi", "cerah", () => {
    diri(bagas, at(9.55, -0.45), -1.0); diri(kusno, at(12.55, -0.5), -1.2); },
    tetap([6.2, 1.6, 1.6], [11.4, 1.05, -1.25], 36));
  // A1 HOOK: Bagas melempar telur ke tong (telur di udara), frame 0
  kartu(3, "A1 HOOK: Bagas & tong, telur melayang ke tong", "pagi", "cerah", () => {
    diri(bagas, at(9.7, -0.2), -1.05); },
    tetap([8.55, 1.3, 1.55], [9.45, 0.95, -0.35], 30));
  // A2 rak kiri/kanan + papan "KANAN: HARI INI", telur lancip di bawah
  kartu(3, "A2 Rak kiri-kanan + papan, telur disusun lancip di bawah", "pagi", "cerah", () => {},
    tetap([9.55, 1.4, -0.3], [9.55, 1.13, -1.48], 32));
  // A3 lapak Kusno menggunung + spanduk TELUR MURAH, Kusno condong
  kartu(3, "A3 Lapak Kusno menggunung, spanduk, Kusno", "pagi", "cerah", () => { diri(kusno, at(13.6, -0.75), -0.35); },
    tetap([12.68, 1.4, 5.3], [12.62, 1.25, -1.3], 32));
  // A4 bilik terpal tertutup dari depan (rahasia)
  kartu(3, "A4 Bilik terpal biru tertutup (rahasia), Bagas di dalam", "pagi", "cerah", () => { diri(bagas, T.dalamTerpal, P); },
    tetap([10.6, 1.6, -0.35], [9.95, 1.0, -2.55], 34));
  // A5 terpal tersibak: meja kecil + baskom (kenangan/akhir)
  kartu(3, "A5 Terpal tersibak: meja kecil + baskom biru", "pagi", "cerah", () => { S.terpal.userData.buka(1); },
    tetap([9.8, 1.85, -1.95], [9.8, 0.7, -3.05], 30));
  // A6 isi tong: telur mulus dibuang
  kartu(3, "A6 Isi tong: telur mulus terbuang", "pagi", "cerah", () => {},
    tetap([9.25, 1.15, -0.25], [9.1, 0.42, -0.55], 34));
  // A7 meja ujian + akuarium kosong (label BAGAS/KUSNO, stiker IKAN HIAS)
  kartu(3, "A7 Meja ujian: akuarium bekas kosong bersekat, jeriken, buku", "siang", "cerah", () => { diri(bagas, v3(T.belakangMeja.x + 0.12, 0, T.belakangMeja.z), 0); },
    tetap([11.15, 1.25, 3.5], [11.2, 0.98, 1.7], 32));
  // A8 akuarium berisi air: kiri rebah, kanan ngambang + berdiri
  kartu(3, "A8 Akuarium berisi: Bagas rebah (kiri) · Kusno ngambang + berdiri (kanan)", "siang", "cerah", () => { AQ.air(0.82); isiAkuarium("penuh"); AQ.luber(0.5); },
    tetap([11.2, 1.02, 2.75], [11.2, 0.93, 1.7], 32));
  // A9 close-up dasar kaca: rebah vs berdiri (sejajar mata dasar akuarium)
  kartu(3, "A9 Close-up dasar: rebah (kiri) vs berdiri (kanan)", "siang", "cerah", () => { AQ.air(0.82); isiAkuarium("penuh"); },
    tetap([11.32, 1.04, 2.5], [11.32, 0.87, 1.7], 36));
  // A10 telur pecah di bibir kaca, isi keruh menetes
  kartu(3, "A10 Telur pecah di bibir kaca, isi keruh menetes", "siang", "cerah", () => { AQ.air(0.82); isiAkuarium("penuh");
    pecah.visible = true; pecah.position.set(11.42, 0.785 + AQ.H + 0.0245, 1.7 + AQ.D / 2 + 0.004); pecah.rotation.set(0, 0, 0); pecah.userData.telur.rotation.set(0.15, 0, 0.75); },
    tetap([11.55, 1.3, 2.25], [11.42, 1.17, 1.86], 40));
  // A11 buku pesanan: KUSNO dicoret
  kartu(3, "A11 Buku pesanan: KUSNO dicoret", "siang", "cerah", () => { S.gantiBuku("coret"); },
    tetap([11.75, 1.2, 2.15], [11.75, 0.79, 1.92], 40));
  // A12 buku pesanan: BAGAS 1.000 BUTIR
  kartu(3, "A12 Buku pesanan: BAGAS · 1.000 BUTIR", "siang", "cerah", () => { S.gantiBuku("bagas"); },
    tetap([11.75, 1.2, 2.15], [11.75, 0.79, 1.92], 40));
  // A13 gudang Kusno: gelap-panas, peti telur sampai atap, berkas cahaya
  kartu(3, "A13 Gudang Kusno: peti sampai atap, berkas cahaya", "siang", "redup", () => { diri(kusno, at(400.6, 0.4), 0.5); },
    tetap([401.9, 1.35, 2.7], [399.8, 1.4, -1.4], 24));
  // A14 kamar ibu sore: ibu berbaring di kasur
  kartu(3, "A14 Kamar ibu sore: ibu berbaring, redup", "senja", "sedih", (s, tt) => { ibu.root.visible = true; S.selimut.visible = true; Gerak.berbaring(ibu, tt, { pos: [-400.55, -1.1], arah: P / 2, kasurY: 0.13, tolehKepala: -0.55 }); ibu.setEkspresiLangsung("sedih", tt); diri(bagas, at(-400.25, -0.45), -P / 2 + 0.55); bagas.setEkspresiLangsung("sedih", tt); },
    tetap([-401.9, 1.3, 1.95], [-400.6, 0.66, -0.95], 33));
  // A15 dunia penjelas: penampang telur segar (rongga kecil)
  kartu(3, "A15 Penjelas: penampang telur segar, rongga kecil", "siang", "cerah", () => { S.PN.rongga(0.08); },
    tetap([600, 1.05, 3.7], [600, 0.98, 0], 32));
  // A16 penampang telur lama: rongga besar + pori menyala
  kartu(3, "A16 Penjelas: telur lama, rongga besar + pori bercahaya", "siang", "cerah", () => { S.PN.rongga(0.85); S.PN.pori(1); },
    tetap([600.9, 1.15, 3.5], [600, 0.98, -0.1], 32));
  // A17 akuarium penjelas: rebah / berdiri / ngambang
  kartu(3, "A17 Penjelas: tiga tingkat telur di akuarium besar", "siang", "cerah", () => {},
    tetap([603.6, 1.15, 4.2], [603.6, 1.0, -0.6], 36));
  // A18 tokoh berjajar frontal
  kartu(3, "A18 Tokoh: Bagas kecil · Bagas · Kusno · Bu Ratmi · Ibu Bagas", "siang", "cerah", () => {
    [[kecil, 5.35], [bagas, 5.9], [kusno, 6.6], [ratmi, 7.38], [ibu, 8.12]].forEach(([k, x]) => diri(k, at(x, 1.2), 0)); },
    tetap([6.73, 1.0, 4.5], [6.73, 0.85, 1.2], 21));
  // A19 close-up wajah Bagas & Kusno
  kartu(3, "A19 Close-up wajah Bagas & Kusno", "siang", "cerah", () => { diri(bagas, at(10.9, 2.9), 0.3); diri(kusno, at(11.58, 2.9), -0.3); },
    tetap([11.25, 1.42, 4.95], [11.25, 1.3, 2.9], 34));
  // A20 kenangan: ibu sehat + Bagas kecil di depan terpal (grade kilas)
  kartu(3, "A20 Kenangan: ibu menarik terpal, Bagas kecil memegang telur", "pagi", "kilas", () => {
    diri(ibu, at(10.75, -2.95), P / 2 + 0.55); diri(kecil, at(11.3, -2.9), -P / 2 - 0.55); S.terpal.userData.buka(0.5); },
    tetap([11.05, 1.05, -4.5], [11.02, 0.82, -2.9], 26));
  // A21 Bu Ratmi + kerumunan di meja ujian
  kartu(3, "A21 Ujian: Bu Ratmi, Bagas, Kusno, kerumunan di meja", "siang", "cerah", () => { AQ.air(0.82); isiAkuarium("penuh");
    diri(bagas, at(10.75, 1.05), 0.2); diri(kusno, at(11.7, 1.05), -0.2); diri(ratmi, at(12.1, 1.85), -P / 2 + 0.35); diri(pembeli, at(10.2, 1.8), P / 2 - 0.1); diri(pembeli2, at(12.4, 0.75), -P / 2 - 0.5); diri(warga1, at(10.3, 0.45), 0.4); diri(warga2, at(12.1, 0.35), -0.4); },
    tetap([11.2, 1.65, 5.2], [11.2, 1.05, 1.4], 26));

  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  K.mulai({ nama: "LabAset", DUR, SHOT: KARTU, BENDA: [], KATA: [], env: ["siang", "pagi", "senja"],
    reset() {}, setelahAksi(t) { S.update(t); } });
  window.LabAset.KARTU = KARTU;
})();
