// TOKOH-MANGGA.JS — pemeran Mangga Muda (23 Des 2026). Pasang setelah gaya-tokoh3d.js (+ warga-baru3d.js, Sepatu Kuning/tokoh-sepatu.js untuk murid SMA).
// Rig3D.buat("sekar") kebun / ("sekar_kasir") / ("pak_bandi") / ("ibu_hamil_a".."c") / ("tengkulak_kota_a"/"_b") / ("tukang_manjat")
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Sekar: ±22 th, tokoh utama, cantik & simetris (opsi ayu). Beda dari Lastri (kepang, kemeja kotak biru): rambut panjang terurai belah tengah,
  // kemeja bata (terakota) lengan digulung terbuka di atas kaos krem (kontras dengan hijau kebun), celana olive, sepatu bot karet hijau (petani kebun)
  const SEKAR = { bentuk: "ayu", ayu: { iris: "#5e3a1c", bibir: "#c7525f" }, mata: { besar: 1.1, sayu: 0.08, jarak: 0.35, tinggi: 0.1 }, label: "Sekar", tipe: "ibu", kulit: "#c48d62",
    wajah: { hidung: [0.62, 0.66, 0.7] }, badan: { lebar: 0.85, tinggi: 1.0, kaki: 1.14 }, rambut: { gaya: "panjang", warna: "#1a120d" }, pernik: ["anting", "jam"], warnaPernik: { jam: "#3a2a1e" },
    kaos: { warna: "#efe6d2" }, luar: { warna: "#c0573e", buka: 0.3, kerah: "lipat", lengan: "gulung", kancing: "#f0e4d4", gelap: "#8a3a28", saku: "dada", bawah: -0.12 },
    celana: { jenis: "panjang", warna: "#4a5236" }, kaki: { jenis: "bot", warna: "#2f5a32", sol: "#1c2a1c" } };
  B("sekar", SEKAR);
  // Sekar jaga kasir malam: seragam polo oranye toko (bukan merek nyata), celana hitam, sepatu hitam
  B("sekar_kasir", Object.assign({}, SEKAR, { label: "Sekar (kasir)", kaos: { warna: "#f4f0e8" }, luar: { warna: "#e8742a", buka: 0, kerah: "lipat", lengan: "pendek", kancing: "#ffffff", gelap: "#b8541a", saku: "satu", bawah: -0.1 }, celana: { jenis: "panjang", warna: "#1e1e24" }, kaki: { jenis: "sepatu", warna: "#18181c", sol: "#2a2a2e" } }));
  // Pak Bandi: ±48 th, tengkulak mangga, rival. Beda dari Pak Dul (koboi), Om Jefri (cepol), Pak Broto/Darmo: gempal, topi pet hitam,
  // kumis tebal, kemeja motif tropis kuning terbuka di atas kaos, kalung & jam emas, celana kargo, sandal kulit
  B("pak_bandi", { bentuk: "kotak", tipe: "gendut", label: "Pak Bandi (tengkulak)", kulit: "#9a6440", mata: { besar: 0.9, sayu: 0.22, jarak: 0.34, alis: -0.08 },
    wajah: { pipi: 0.7, gelambir: 0.4, hidung: [1.2, 1.05, 1.15] }, badan: { lebar: 1.12, tinggi: 0.98, perut: 0.25 }, rambut: { gaya: "rapi", warna: "#141210" }, topi: { jenis: "pet", warna: "#26262c" },
    kumis: "tebal", warnaJenggot: "#141210", pernik: ["kalungLuar", "jam"], warnaPernik: { kalungLuar: "#e0b23a", jam: "#e0b23a" },
    kaos: { warna: "#f0ead8" }, luar: { warna: "#e8b530", motif: M.hawai("#e8b530", "#3f7a34", "#e8503a"), buka: 0.12, kerah: "lipat", lengan: "pendek", gelap: "#a87a1a", bawah: -0.2 },
    celana: { jenis: "kain", warna: "#6a5a44" }, kaki: { jenis: "sandal", warna: "#5a3a22", sol: "#2a1c12" } });
  // Ibu-ibu hamil (ngidam): daster bermotif, perut besar, rambut beda-beda
  const HAMIL = [["ibu_hamil_a", "Bu Wiwik (hamil)", "#b47e56", "sanggul", "#2a1c14", M.kembang("#e86a8a", "#ffffff", "#f2c230", "#3f7a34"), "#c04a68"],
    ["ibu_hamil_b", "Mbak Rara (hamil)", "#c8946a", "bob", "#3a2117", M.kembang("#4a8ac8", "#f4f0e6", "#e8b530", "#2f6a4a"), "#2e5e94"],
    ["ibu_hamil_c", "Teh Euis (hamil)", "#a8744c", "ikal", "#1a120d", M.kawung("#8a4ab0", "#e8d0f0", "#3a1a50"), "#5e2e7e"]];
  HAMIL.forEach(([n, lb, kl, rb, rw, mt, gl], i) => B(n, { bentuk: ["bulat", "telur", "lebar"][i], tipe: "ibu", label: lb, kulit: kl, mata: { besar: 1.04, sayu: 0.06, jarak: 0.35 }, wajah: { pipi: 0.6, hidung: [0.9, 0.92, 0.95] },
    badan: { lebar: 1.0, tinggi: 0.97, perut: 1.0 }, rambut: { gaya: rb, warna: rw }, pernik: ["anting"], kaos: { warna: gl, motif: mt }, lengan: "pendek", celana: { jenis: "rok", warna: gl, motif: mt }, kaki: { jenis: "sandal", warna: "#d86a8a", sol: "#3a2a2a" } }));
  // Tengkulak kota: A kemeja putih rapi + kacamata, B jaket bomber hijau tua + jeans
  B("tengkulak_kota_a", { bentuk: "lonjong", tipe: "bapak", label: "Tengkulak kota A", kulit: "#c29068", mata: { besar: 0.96, sayu: 0.1, jarak: 0.34 }, wajah: { dagu: 0.8, hidung: [1, 1, 1.05] }, badan: { lebar: 0.96, tinggi: 1.04, kaki: 1.06 },
    rambut: { gaya: "belahSamping", warna: "#1a1410" }, pernik: ["kacamataKotak", "jam"], luar: { warna: "#f6f6f4", kerah: "lipat", lengan: "panjang", kancing: "#dcdcdc", gelap: "#d0d0d0", bawah: -0.19 },
    celana: { jenis: "kain", warna: "#2a2c34" }, kaki: { jenis: "pantofel", warna: "#1a1612", sol: "#0e0c0a" } });
  B("tengkulak_kota_b", { bentuk: "lebar", tipe: "bapak", label: "Tengkulak kota B", kulit: "#a8744c", mata: { besar: 1, sayu: 0.12, jarak: 0.35 }, wajah: { pipi: 0.4, hidung: [1.1, 1, 1.05] }, badan: { lebar: 1.02, tinggi: 1.0 },
    rambut: { gaya: "ombak", warna: "#241a14" }, kumis: "tipis", warnaJenggot: "#241a14", kaos: { warna: "#2a2a2e" }, luar: { warna: "#3e4a30", kerah: "tegak", lengan: "panjang", resleting: true, buka: 0.2, rib: true, gelap: "#2a3220", bawah: -0.2 },
    celana: { jenis: "panjang", warna: "#3a4a6a", motif: M.denim("#3a4a6a") }, kaki: { jenis: "sneaker", warna: "#f2f0ea", sol: "#f2f0ea" } });
  // Tukang manjat (latar penjarangan): kurus, kaos lusuh, celana gulung, topi ikat, kaki telanjang-ish (sandal)
  B("tukang_manjat", { bentuk: "lancip", tipe: "bapak", label: "Tukang manjat", kulit: "#8a5634", mata: { besar: 0.92, sayu: 0.16, jarak: 0.33 }, wajah: { tulangPipi: 1.2, hidung: [1.1, 1, 1.1] }, badan: { lebar: 0.88, tinggi: 0.97 },
    rambut: { gaya: "cepak", warna: "#1a1612" }, topi: { jenis: "ikat", warna: "#c84a2a" }, kaos: { warna: "#7a8aa0" }, lengan: "pendek", celana: { jenis: "gulung", warna: "#4a4038" }, kaki: { jenis: "sandal", warna: "#2a2a30", sol: "#1a1a1e" } });
  window.TOKOH_MANGGA = ["sekar", "sekar_kasir", "pak_bandi", "ibu_hamil_a", "ibu_hamil_b", "ibu_hamil_c", "tengkulak_kota_a", "tengkulak_kota_b", "tukang_manjat"];
})();
