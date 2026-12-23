// TOKOH-IJO.JS — pemeran Got Ijo (22 Des 2026). Pasang setelah gaya-tokoh3d.js. Pakai: Rig3D.buat("bimo") / ("bimo_gosong") / ("bimo_kuli") / ("pak_darmo") / ("pengepul") / ("smp_a".."smp_d")
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Bimo: pemuda ±22 th, peternak lele, tokoh utama. Beda dari Raka (ombak, hoodie hitam): rambut jabrik, kaos oranye bata (kontras dgn kolam hijau), celana digulung, sepatu bot karet hijau tua
  const BIMO = { bentuk: "kotak", mata: { besar: 1.04, sayu: 0.08, jarak: 0.34, alis: 0.15 }, label: "Bimo", tipe: "bapak", kulit: "#b07a4e", wajah: { dagu: 0.95, hidung: [0.9, 0.95, 1] }, badan: { lebar: 0.94, tinggi: 1.02, kaki: 1.08 },
    rambut: { gaya: "jabrik", warna: "#15100c" }, pernik: ["jam"], warnaPernik: { jam: "#1e1e22" },
    kaos: { warna: "#d8622c" }, lengan: "pendek",
    celana: { jenis: "gulung", warna: "#3e4650" }, kaki: { jenis: "bot", warna: "#2e4a2c", sol: "#1c241a" } };
  B("bimo", BIMO);
  // Bimo gosong (rintangan kemarau): kulit lebih gelap, handuk di kepala-bahu
  B("bimo_gosong", Object.assign({}, BIMO, { label: "Bimo (gosong)", kulit: "#7e5234", pernik: ["handuk"], warnaPernik: { handuk: "#f2efe6" } }));
  // Bimo kuli angkut di pasar: kaos lusuh abu, handuk di bahu, sandal
  B("bimo_kuli", Object.assign({}, BIMO, { label: "Bimo (kuli pasar)", kaos: { warna: "#8a8a84" }, pernik: ["handuk"], warnaPernik: { handuk: "#e9e3d2" }, kaki: { jenis: "sandal", warna: "#2a2a2e", sol: "#3a3a3e" } }));
  // Pak Darmo: juragan pelet, rival. Beda dari Pak Broto (pet, kumis tebal, kaos kuning): peci hitam, kumis melintang, kemeja batik parang cokelat-emas, buncit, jam & kalung emas
  B("pak_darmo", { bentuk: "pir", tipe: "gendut", mata: { besar: 0.92, sayu: 0.2, jarak: 0.35 }, label: "Pak Darmo (juragan pelet)", kulit: "#9c6842", wajah: { pipi: 1.0, gelambir: 0.6, hidung: [1.1, 1.05, 1.1] }, badan: { lebar: 1.1, tinggi: 0.98, perut: 0.6 },
    rambut: { gaya: "cepak", warna: "#2a2522" }, topi: { jenis: "peci", warna: "#18181c" }, kumis: "melintang", warnaJenggot: "#1e1a18", pernik: ["jam", "kalungLuar"], warnaPernik: { jam: "#d8a92e" },
    luar: { warna: "#7a4a22", motif: M.parang("#7a4a22", "#e2b45a", "#3a2412"), kerah: "lipat", lengan: "pendek", kancing: "#e2b45a", gelap: "#4a2c14", bawah: -0.2 },
    celana: { jenis: "kain", warna: "#1e1e24" }, kaki: { jenis: "sandal", warna: "#5a3a22", sol: "#2a1c12" } });
  // Pengepul lele: topi pet, kaos putih + rompi biru dongker, celana cargo, bot karet hitam
  B("pengepul", { bentuk: "lonjong", label: "Pengepul lele", tipe: "bapak", kulit: "#a87450", mata: { besar: 0.96, sayu: 0.14 }, rambut: { gaya: "botakDepan", warna: "#1a1512" }, topi: { jenis: "ikat", warna: "#2c6a3a" }, kumis: "tipis",
    kaos: { warna: "#f2f0ea" }, luar: { warna: "#22305a", buka: 1, kerah: "bulat", lengan: "tanpa", gelap: "#161f3c", saku: true, bawah: -0.16 },
    celana: { jenis: "cargo", warna: "#5a5a4c" }, kaki: { jenis: "bot", warna: "#1a1a1e", sol: "#111" } });
  // Pelajar SMP putih-biru (pembeli lele crispy di depan sekolah)
  const SMP = [["smp_a", "#b8784e", "rapi", "#1a120d", 0], ["smp_b", "#a86a40", "mangkok", "#141210", 0], ["smp_c", "#c89068", "kuncirKuda", "#1a120d", 1], ["smp_d", "#9a6038", "bob", "#141210", 1]];
  SMP.forEach(([n, kl, rb, rw, cw]) => B(n, { label: "Pelajar SMP", tipe: cw ? "ibu" : "bapak", kulit: kl, badan: { tinggi: 0.82, kepala: [1.08, 1.08] }, mata: { besar: 1.12 }, rambut: { gaya: rb, warna: rw },
    luar: { warna: "#f6f4ee", kerah: "lipat", lengan: "pendek", kancing: "#d8d4ca", saku: true, bawah: -0.16 }, celana: cw ? { jenis: "rok", warna: "#1f3f8a" } : { jenis: "panjang", warna: "#1f3f8a" }, kaki: { jenis: "sepatu", warna: "#1a1a1e" } }));
  window.TOKOH_IJO = ["bimo", "bimo_gosong", "bimo_kuli", "pak_darmo", "pengepul", "smp_a", "smp_b", "smp_c", "smp_d"];
})();
