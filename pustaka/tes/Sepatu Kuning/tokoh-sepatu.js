// TOKOH-SEPATU.JS — pemeran Sepatu Kuning (22 Des 2026). Pasang setelah gaya-tokoh3d.js.
// Pakai: Rig3D.buat("dafa") (seragam SMA) / ("dafa_rumah") / ("dafa_tabrakan") / ("om_jefri") / ("pak_rongsok") / ("mbah_sol") / ("teman_gendut") / ("teman_cewek") / ("sma_a".."sma_f")
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Dafa: anak SMA ±17 th, tokoh utama. Beda dari Raka (ombak, hoodie), Bimo (jabrik, kaos oranye), Lio (belah samping): rambut mangkok cokelat tua,
  // badan ramping, seragam putih dikeluarkan + celana abu, sneaker putih (sepatunya sendiri), jam hitam
  const DAFA = { bentuk: "telur", mata: { besar: 1.08, sayu: 0.02, jarak: 0.34, alis: 0.1 }, label: "Dafa", tipe: "bapak", kulit: "#b98458", wajah: { dagu: 0.8, hidung: [0.9, 0.95, 1] }, badan: { lebar: 0.9, tinggi: 1.0, kaki: 1.08 },
    rambut: { gaya: "mangkok", warna: "#2c1a10" }, pernik: ["jam"], warnaPernik: { jam: "#1e1e22" },
    luar: { warna: "#f7f6f2", buka: 0, kerah: "lipat", lengan: "pendek", kancing: "#d8d4ca", gelap: "#d6d2c8", saku: true, bawah: -0.19 },
    celana: { jenis: "panjang", warna: "#7c8088" }, kaki: { jenis: "sneaker", warna: "#f2f0ea", sol: "#f4f2ec" } };
  B("dafa", DAFA);
  // Dafa di rumah / ojek payung: kaos kuning mustard (warna "kuning" jadi benang visual), celana jogger hitam, sandal jepit
  B("dafa_rumah", Object.assign({}, DAFA, { label: "Dafa (rumah)", luar: undefined, kaos: { warna: "#e2aa2c" }, lengan: "pendek", celana: { jenis: "jogger", warna: "#26262c" }, kaki: { jenis: "sandal", warna: "#2a2a30", sol: "#3a3a40" } }));
  // Dafa memakai sepatu tabrakan ke sekolah (bagian 7 & penutup): atas merah, sol biru
  B("dafa_tabrakan", Object.assign({}, DAFA, { label: "Dafa (sepatu tabrakan)", kaki: { jenis: "sneaker", warna: "#d8382e", sol: "#2a5ab0" } }));
  // Om Jefri: ±35 th, juragan laundry sepatu, rival. Beda dari Pak Darmo/Broto/Bang Ronal: rambut cepol pria (man bun), jenggot dagu + kumis tipis,
  // apron biru tua di atas kaos putih, celana jeans, sneaker putih paling bersih se-kampung
  B("om_jefri", { bentuk: "lonjong", tipe: "bapak", mata: { besar: 0.96, sayu: 0.2, jarak: 0.34, alis: -0.05 }, label: "Om Jefri (laundry sepatu)", kulit: "#c29068", wajah: { tulangPipi: 0.7, dagu: 0.9, hidung: [1.05, 1, 1.12] }, badan: { lebar: 0.98, tinggi: 1.07, kaki: 1.08 },
    rambut: { gaya: "cepolPria", warna: "#1a1410" }, jenggot: "dagu", kumis: "tipis", warnaJenggot: "#1a1410", pernik: ["jam"], warnaPernik: { jam: "#c8ccd4" },
    kaos: { warna: "#f4f4f2" }, luar: { warna: "#1f5a8a", buka: 0, kerah: "bulat", lengan: "tanpa", gelap: "#143c5e", saku: true, bawah: -0.27 },
    celana: { jenis: "panjang", warna: "#33363e" }, kaki: { jenis: "sneaker", warna: "#ffffff", sol: "#ffffff" } });
  // Pak Rongsok: tukang rongsok, kurus legam, topi ikat lusuh, kaos hijau pudar, celana pendek, handuk di bahu, sandal jepit
  B("pak_rongsok", { bentuk: "lancip", tipe: "bapak", mata: { besar: 0.9, sayu: 0.22, jarak: 0.33 }, label: "Pak Rongsok", kulit: "#82522f", wajah: { tulangPipi: 1.3, dagu: 1.1, hidung: [1.1, 1, 1.1] }, badan: { lebar: 0.86, tinggi: 0.95 },
    rambut: { gaya: "cepak", warna: "#3a3634" }, topi: { jenis: "ikat", warna: "#8a6a3a" }, kumis: "tipis", warnaJenggot: "#4a4642", pernik: ["handuk"], warnaPernik: { handuk: "#e6dcc4" },
    kaos: { warna: "#6f8a5c" }, lengan: "pendek", celana: { jenis: "pendek", warna: "#4a4038" }, kaki: { jenis: "sandal", warna: "#3a6ab0", sol: "#2a2a2e" } });
  // Mbah Sol: tukang sol pasar, beruban cepak, kacamata kotak, kumis putih tebal, kemeja flanel cokelat, celana kain
  B("mbah_sol", { bentuk: "kotak", tipe: "bapak", mata: { besar: 0.9, sayu: 0.26, jarak: 0.34 }, label: "Mbah Sol (tukang sol)", kulit: "#a8744c", wajah: { tulangPipi: 1.1, dagu: 1.0, pipi: 0.4, hidung: [1.1, 1.05, 1.1] }, badan: { lebar: 0.94, tinggi: 0.93, perut: 0.2 },
    rambut: { gaya: "cepak", warna: "#d8d4cc" }, kumis: "tebal", warnaJenggot: "#dedad2", pernik: ["kacamataKotak"],
    luar: { warna: "#7a4a2c", motif: M.flanel("#7a4a2c", "#c8a070", "#3a2214"), kerah: "lipat", lengan: "gulung", kancing: "#e8dcc0", gelap: "#4a2c18", bawah: -0.2 },
    celana: { jenis: "kain", warna: "#2e2e34" }, kaki: { jenis: "sandal", warna: "#5a3a22", sol: "#2a1c12" } });
  // Squad Dafa: teman gendut berkacamata & teman cewek kuncir kuda (seragam SMA)
  const SMA = (lk) => ({ luar: { warna: "#f7f6f2", kerah: "lipat", lengan: "pendek", kancing: "#d8d4ca", gelap: "#d6d2c8", saku: true, bawah: -0.17 }, celana: lk ? { jenis: "panjang", warna: "#7c8088" } : { jenis: "rok", warna: "#7c8088" } });
  B("teman_gendut", Object.assign({ bentuk: "bulat", tipe: "gendut", mata: { besar: 1.12, sayu: 0, jarak: 0.36 }, label: "Bowo (squad)", kulit: "#a26c44", wajah: { pipi: 1.0, hidung: [1.1, 1, 1] }, badan: { lebar: 1.22, tinggi: 0.95, perut: 0.85 },
    rambut: { gaya: "cepak", warna: "#141210" }, pernik: ["kacamata"], kaki: { jenis: "sneaker", warna: "#1a1a1e", sol: "#f2f0ea" } }, SMA(true)));
  B("teman_cewek", Object.assign({ bentuk: "telur", tipe: "ibu", mata: { besar: 1.14, sayu: 0, jarak: 0.36 }, label: "Salsa (squad)", kulit: "#c89468", wajah: { hidung: [0.8, 0.88, 0.9] }, badan: { lebar: 0.84, tinggi: 0.95, kaki: 1.1 },
    rambut: { gaya: "kuncirKuda", warna: "#1a120d" }, pernik: ["jam"], warnaPernik: { jam: "#e86aa0" }, kaki: { jenis: "sneaker", warna: "#f2f0ea", sol: "#e86aa0" } }, SMA(false)));
  // Murid SMA figuran (yang ngatain "Rongsok" lalu war mesen): ragam rambut & sneaker
  const MURID = [["sma_a", "#b8784e", "jabrik", "#1a120d", 1, "#2a2a30"], ["sma_b", "#a86a40", "undercut", "#141210", 1, "#e8403a"], ["sma_c", "#c89068", "bob", "#1a120d", 0, "#f2f0ea"],
    ["sma_d", "#9a6038", "keriting", "#141210", 1, "#2a5aa8"], ["sma_e", "#bd8960", "panjang", "#1a120d", 0, "#1a1a1e"], ["sma_f", "#b07a50", "rapi", "#2a1a10", 1, "#f2c230"]];
  MURID.forEach(([n, kl, rb, rw, lk, sp]) => B(n, Object.assign({ label: "Murid SMA", tipe: lk ? "bapak" : "ibu", kulit: kl, badan: { tinggi: 0.95 }, mata: { besar: 1.1 }, rambut: { gaya: rb, warna: rw }, kaki: { jenis: "sneaker", warna: sp, sol: "#f2f0ea" } }, SMA(lk))));
  window.TOKOH_SEPATU = ["dafa", "dafa_rumah", "dafa_tabrakan", "om_jefri", "pak_rongsok", "mbah_sol", "teman_gendut", "teman_cewek", "sma_a", "sma_b", "sma_c", "sma_d", "sma_e", "sma_f"];
})();
