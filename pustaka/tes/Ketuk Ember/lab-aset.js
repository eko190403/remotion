/* LAB ASET "KETUK EMBER" — uji kolam & banjir sebelum adegan final.
   node cuplik.js "Ketuk Ember/Lab_Aset.html" LabAset <detik...>   (detik tengah kartu ke-n = 3n + 1.5) */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.25, ambang: 1.5 } }), { v3, scene, ss, lerp } = K, P = Math.PI;
  const S = SetKolam.buat(K), T = S.T, L = Lele.buat(scene, { n: 300 });
  const sarmin = K.tk("pak_sarmin"), dia = K.tk("dia_caping"), galonK = K.tk("tukang_galon");
  const motor = Properti.motorMatic({ warna: "#d83a2a" }); PropLele.rakGalon(motor); scene.add(motor); motor.visible = false;
  const TL = SetTeluk.buat(K, S), petugas = K.tk("warga_pemuda");
  const serokan = PropLele.serok(); scene.add(serokan); serokan.visible = false;
  const emberDia = PropLele.emberPelet({ isi: 0.6 }); scene.add(emberDia); emberDia.visible = false;
  const bS = [S.kolamS.x0, S.kolamS.x1, S.kolamS.z0, S.kolamS.z1], bD = [S.kolamD.x0, S.kolamD.x1, S.kolamD.z0, S.kolamD.z1];
  const diri = (k, x, y, z, arah) => { k.root.visible = true; k.root.position.set(x, y, z); k.root.rotation.y = arah; };
  const sembunyi = (...ks) => ks.forEach((k) => (k.root.visible = false));
  const seg = (s, a, b) => ss((s - a) / (b - a));
  // bebek Pak Sarmin (6 ekor, gendut, warna sedikit beda)
  const BB = [0, 1, 2, 3, 4, 5].map((i) => { const b = Hewan.bebek({ fase: i * 0.37, warna: ["#f6f2e8", "#f2ece0", "#f6f2e8", "#efe8d8", "#f6f2e8", "#f4efe4"][i], sayap: i === 3 ? "#d8ccb4" : null }); scene.add(b.root); b.root.visible = false; return b; });
  const bebek = (i, mode, x, y, z, arah, tt, ex) => { const b = BB[i]; b.root.visible = true; b.update(tt, Object.assign({ mode, tAwal: 0 }, ex || {})); const gs = b.root.userData.geser || v3(0, 0, 0); b.root.position.set(x + gs.x, y, z + gs.z); b.root.rotation.y = arah; };
  const normal = () => { serokan.visible = false; TL.aktif(false); TL.bunyi(null); TL.ikan.atur([]); petugas.root.visible = false; motor.visible = false; emberDia.visible = false; galonK.root.visible = false; BB.forEach((b) => (b.root.visible = false)); S.dia("keruh"); S.air({ kali: -0.75, banjir: null, sarmin: T.airNormal }); S.sampah("mati"); L.atur([]); };

  const KARTU = [], kartu = (d, n, w, m, a, c, o) => { const t = KARTU.reduce((x, k) => x + k.d, 0); KARTU.push(Object.assign({ t, d, n, w, m, sisip: true, lebar: true, a: (s, tt) => { normal(); a(s, tt); }, c }, o || {})); };
  const tetap = (p, l, mm) => () => ({ p: v3(...p), l: v3(...l), mm });

  // A1 sore cerah, lebar dari jalan: dua kolam, lele berebut di pojok Pak Sarmin, Dia di pematang, Pak Sarmin di teras
  kartu(3, "A1 Lebar dari jalan: dua kolam, lele berebut di pojok, Pak Sarmin di teras", "siang", "cerah", (s) => {
    L.atur([{ mode: "berebut", n: 30, pusat: T.pojokS, r: 0.7, y: T.airNormal, batas: bS }, { mode: "tenang", n: 90, pusat: T.kolamS, r: 1.8, y: T.airNormal, batas: bS }]);
    diri(dia, -0.1, 0, -5.05, -P / 2); diri(sarmin, -2.6, 0.36, -9.4, 0.2); },
    tetap([1.3, 2.3, 1.2], [-0.6, -0.3, -6.3], 22));
  // A2 hook dekat: pojok kolam, lele berebut, Dia di pematang
  kartu(3, "A2 HOOK dekat: lele berebut di pojok, kepala menyembul", "siang", "cerah", (s) => {
    L.atur([{ mode: "berebut", n: 30, pusat: T.pojokS, r: 0.7, y: T.airNormal, batas: bS }, { mode: "tenang", n: 60, pusat: T.kolamS, r: 1.6, y: T.airNormal, batas: bS }]);
    diri(dia, 0.0, 0, -5.4, -P / 2 + 0.3); sembunyi(sarmin); },
    tetap([-0.25, 1.0, -3.35], [-1.0, -0.25, -5.1], 28));
  // A3 kolam Dia dikuras kering
  kartu(3, "A3 Kolam Dia dikuras: dasar lumpur basah, genangan kecil", "siang", "cerah", (s) => { S.dia("kering"); sembunyi(dia, sarmin);
    L.atur([{ mode: "tenang", n: 90, pusat: T.kolamS, r: 1.8, y: T.airNormal, batas: bS }]); },
    tetap([2.4, 1.9, -2.7], [2.4, -0.9, -6.1], 24));
  // A4 kolam Dia digali makin dalam + tumpukan tanah + cangkul (pagi)
  kartu(3, "A4 Pagi: kolam Dia digali makin dalam, tumpukan tanah + cangkul", "pagi", "cerah", (s) => { S.dia("galian"); sembunyi(dia, sarmin); },
    tetap([2.0, 2.0, -2.6], [3.0, -1.0, -6.2], 24));
  // A5 malam hujan: kali meluap ke pekarangan
  kartu(3, "A5 Malam hujan: kali meluap, air mulai menggenangi pekarangan", "malam", "malam", (s) => { sembunyi(dia, sarmin);
    const k = seg(s, 0.2, 2.8); S.air({ kali: lerp(-0.35, 0, k), banjir: k > 0.55 ? lerp(0.0, 0.1, (k - 0.55) / 0.45) : null }); S.sampah("banjir"); },
    tetap([8.6, 1.5, -1.9], [8.4, -0.55, -12.0], 26), { hujan: 1 });
  // A6 pagi mendung: banjir rata, dua kolam jadi satu, ujung pagar menyembul, Pak Sarmin selutut
  kartu(3, "A6 WOW 1 pagi mendung: banjir rata dari atas, ujung pagar menyembul, Pak Sarmin selutut", "mendung", "redup", (s) => {
    S.air({ banjir: 0.28 }); S.sampah("banjir"); diri(sarmin, -0.25, 0, -6.6, 0.15); sembunyi(dia); },
    tetap([0.4, 3.8, -1.0], [0, 0, -7.0], 24));
  // A7 ketukan tiga kali: air di sisi Dia bergolak, sisi Pak Sarmin rata
  kartu(3, "A7 WOW 2: air di sisi Dia bergolak penuh lele, sisi Pak Sarmin rata", "mendung", "redup", (s) => {
    S.air({ banjir: 0.28 }); S.sampah("banjir"); L.atur([{ mode: "bergolak", n: 170, pusat: v3(2.4, 0, -5.8), r: 1.25, y: 0.28, kuat: 1 }]);
    diri(sarmin, -1.6, 0, -5.8, P / 2 - 0.2); diri(dia, 3.0, 0, -4.0, P + 0.3); },
    tetap([-2.6, 1.5, -1.6], [1.8, 0.15, -6.4], 26));
  // A8 surut: kiri tenang & sepi + sampah, kanan penuh lele
  kartu(3, "A8 BUKTI surut: kolam Pak Sarmin sepi + sampah, kolam Dia penuh lele", "pagi", "cerah", (s) => {
    S.air({ banjir: null, sarmin: -0.2, dia: -0.2 }); S.sampah("kolamSarmin");
    L.atur([{ mode: "bergolak", n: 200, pusat: T.kolamD, r: 1.6, y: -0.2, kuat: 0.55, batas: bD }]);
    diri(sarmin, 0.0, 0, -4.2, 0); sembunyi(dia); },
    tetap([0, 2.7, 0.9], [0, -0.4, -6.4], 22));
  // A9 garis bekas banjir di tembok rumah Pak Sarmin
  kartu(3, "A9 Garis bekas banjir di dinding rumah Pak Sarmin (petunjuk diam)", "siang", "cerah", (s) => { sembunyi(dia, sarmin); },
    tetap([-3.6, 0.95, -9.45], [-3.85, 0.72, -10.25], 22));
  // A10 transisi: banjir naik lalu surut (6 dtk)
  kartu(6, "A10 Uji transisi: banjir naik 0→0,3 m lalu surut", "mendung", "redup", (s) => { sembunyi(dia);
    const h = 0.3 * Math.sin(P * Math.min(1, s / 6)); S.air({ kali: h > 0 ? 0 : -0.75, banjir: h > 0.01 ? h : null, sarmin: T.airNormal, dia: T.airNormal }); S.sampah("banjir"); diri(sarmin, -0.25, 0, -6.6, 0.15); },
    tetap([1.3, 2.4, 1.2], [0, -0.2, -6.5], 22));

  // A11 close-up lele berebut (bentuk badan, kepala pipih, kumis, riak)
  kartu(3, "A11 Close-up lele berebut di pojok", "siang", "cerah", (s) => { sembunyi(dia, sarmin);
    L.atur([{ mode: "berebut", n: 24, pusat: T.pojokS, r: 0.75, y: T.airNormal, batas: bS }]); },
    tetap([-0.7, 0.85, -4.05], [-1.2, -0.3, -5.25], 34));
  // A12 rumah rapi: gunungan tertutup, genteng, bubungan, kusen (sudut rendah serong)
  kartu(3, "A12 Rumah rapi: atap genteng, gunungan tertutup", "siang", "cerah", (s) => { sembunyi(dia, sarmin); },
    tetap([0.9, 2.6, -3.4], [-3.4, 2.9, -12.0], 26));
  // A13 pot tanaman teras (lidah mertua, bunga, sirih)
  kartu(3, "A13 Pot tanaman teras", "siang", "cerah", (s) => { sembunyi(dia, sarmin); },
    tetap([-2.0, 1.15, -7.3], [-2.75, 0.55, -9.15], 30));
  // A14 langit, gunung & pohon latar (kamera menengadah ke belakang kampung)
  kartu(3, "A14 Latar: awan, gunung, pohon", "siang", "cerah", (s) => { sembunyi(dia, sarmin); },
    tetap([0.0, 1.6, 1.2], [6.0, 6.0, -40.0], 22));
  // A15 gubuk Dia: bilik bambu, atap rumbia, teras bale-bale
  kartu(3, "A15 Gubuk Dia (bilik bambu, atap rumbia)", "siang", "cerah", (s) => { sembunyi(sarmin); diri(dia, 1.2, 0.42, -9.75, 0.2); },
    tetap([4.6, 1.5, -6.0], [1.6, 1.4, -11.2], 26));
  // A16 karung pelet di teras Pak Sarmin + ember berisi pelet
  kartu(3, "A16 Karung pelet + ember pelet di teras Pak Sarmin", "siang", "cerah", (s) => { sembunyi(dia, sarmin); },
    tetap([-1.95, 1.25, -7.75], [-2.2, 0.55, -9.8], 32));
  // A17 bebek: diam, jalan megal-megol, patuk, kwek, tidur, renang
  kartu(3, "A17 Bebek: diam · jalan · patuk · kwek · tidur", "siang", "cerah", (s, tt) => { sembunyi(dia, sarmin);
    bebek(0, "diam", -1.6, 0, -3.3, 0.4, tt); bebek(1, "jalan", -0.6, 0, -3.9, P / 2, s, { kecepatan: 0.3 }); bebek(2, "patuk", 0.9, 0, -3.25, -0.5, tt); bebek(3, "kwek", 1.7, 0, -3.6, -0.9, tt, { tAwal: 0 }); bebek(4, "tidur", -0.2, 0, -3.0, 1.2, tt, { melek: 0 }); },
    tetap([0.0, 0.55, -1.2], [0.0, 0.2, -3.5], 30));
  // A18 bebek berenang di kolam Dia + satu tidur di bibir kolam membuka mata
  kartu(3, "A18 Bebek berenang di kolam Dia, satu tidur di bibir kolam", "siang", "cerah", (s, tt) => { sembunyi(dia, sarmin);
    [[1.4, -5.6, 0.6], [2.2, -6.1, 0.2], [3.0, -5.4, -0.4], [2.6, -6.8, 1.0]].forEach(([x, z, a], i) => bebek(i, "renang", x, T.airNormal, z, a, tt));
    bebek(4, "tidur", 1.0, 0, -4.25, 2.6, tt, { melek: Math.max(0, Math.sin(s * 1.2)) }); bebek(5, "jalan", 3.9, 0, -4.2, -P / 2, s, { kecepatan: 0.25 }); },
    tetap([1.6, 1.0, -2.9], [2.3, -0.1, -5.6], 28));
  // A19 close-up wajah bebek (mata, paruh) — bebek kwek
  kartu(3, "A19 Close-up bebek: mata & paruh", "siang", "cerah", (s, tt) => { sembunyi(dia, sarmin); bebek(0, "kwek", -1.0, 0, -3.0, 0.3, tt); bebek(1, "diam", -0.55, 0, -3.25, -0.4, tt); },
    tetap([-0.6, 0.42, -2.1], [-0.85, 0.3, -3.0], 34));
  // A20 tiga tokoh baru berjajar frontal (cek proporsi, warna, wajah) + ember biru
  kartu(3, "A20 Tokoh: Dia · Pak Sarmin · Tukang galon", "siang", "cerah", (s) => {
    diri(dia, -0.95, 0, -0.9, 0.1); diri(sarmin, 0.15, 0, -1.0, 0); diri(galonK, 1.25, 0, -0.9, -0.15);
    emberDia.visible = true; emberDia.position.set(-1.4, 0, -0.75); },
    tetap([0.15, 1.15, 2.9], [0.15, 0.95, -1.0], 30));
  // A21 tukang galon + motor matic berboncengan galon di jalan
  kartu(3, "A21 Tukang galon & motor galon di jalan", "siang", "cerah", (s) => { sembunyi(dia, sarmin);
    motor.visible = true; motor.position.set(-0.6, 0, 0.3); motor.rotation.y = 0; diri(galonK, 0.4, 0, 0.95, -0.4); },
    tetap([1.6, 1.25, 3.6], [-0.4, 0.7, 0.3], 30));
  // A22 kilas teluk: pelampung berbunyi, kawanan ikan laut berbondong pulang (tampak di bawah air bening)
  kartu(3, "A22 Teluk: bunyi pelampung, ikan berbondong pulang", "siang", "cerah", (s, tt) => { sembunyi(dia, sarmin); TL.aktif(true); TL.bunyi(tt - s);
    TL.ikan.atur([{ mode: "datang", n: 140, pusat: TL.T.pelampung, r: 1.6, y: 0, tAwal: tt - s - 0.5, durasi: 3, jauh: 9, arah: 2.4, dalam: 0.9 }]); },
    tetap([2.4, 3.4, 2.6], [-0.9, -0.8, -4.6], 24));
  // A23 petugas di perahu + pelampung dekat (gelombang bunyi)
  kartu(3, "A23 Teluk dekat: petugas di perahu, pelampung berbunyi", "siang", "cerah", (s, tt) => { sembunyi(dia, sarmin); TL.aktif(true); TL.bunyi(tt - s - 0.4);
    diri(petugas, TL.T.dek.x, TL.T.dek.y, TL.T.dek.z, 0.75); petugas.lihat(v3(6.3, 1.6, 3.7)); },
    tetap([6.3, 1.7, 3.9], [3.4, 0.9, -1.8], 26));
  // A24 serokan ikan bersandar di pagar pematang (properti shot 5)
  kartu(3, "A24 Serokan ikan", "siang", "cerah", (s) => { sembunyi(dia, sarmin); serokan.visible = true; serokan.position.set(-0.3, 0, -4.3); serokan.rotation.set(0.35, 0.6, 0); },
    tetap([0.9, 1.3, -2.4], [-0.4, 0.9, -4.6], 30));
  const DUR = KARTU.reduce((x, k) => x + k.d, 0);
  K.mulai({ nama: "LabAset", DUR, SHOT: KARTU, BENDA: [], KATA: [], env: ["siang", "pagi", "mendung", "malam"],
    GRADE: { redup: { sat: 0.92, kon: 1.04, suhu: -0.02, exp: 1.02, vig: 0.22 } },
    reset() {}, setelahAksi(t) { S.update(t); L.update(t); TL.update(t); } });
  window.LabAset.KARTU = KARTU;
})();
