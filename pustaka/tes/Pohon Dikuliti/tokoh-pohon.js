// TOKOH-POHON.JS — pemeran Pohon Dikuliti (23 Des 2026). Pasang setelah gaya-tokoh3d.js + warga-baru3d.js.
// Rig3D.buat("galih") kebun / ("galih_parkir") malam / ("togar_juragan") / ("pak_harso") bapak / pembeli: bu_yayuk (penjual wedang), nia, tegar (warga-baru3d.js)
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Galih: ±23 th, tokoh utama. Wajah = galih warga-baru (kribo, kumis tipis), baju kebun: kaos mustard, kemeja denim terbuka lengan digulung,
  // celana kargo khaki, bot cokelat, handuk kecil di leher (kerja keras). Beda dari Sekar (kemeja bata, bot hijau) dan Bimo/Raka.
  const WAJAH = { bentuk: "telur", mata: { besar: 1.02, sayu: 0.18, jarak: 0.34 }, kulit: "#94603c", wajah: { tulangPipi: 0.6, hidung: [1.1, 1, 1] }, badan: { lebar: 0.92, tinggi: 1.04, kaki: 1.06 },
    rambut: { gaya: "kribo", warna: "#2a1a12" }, kumis: "tipis" };
  const GALIH = Object.assign({}, WAJAH, { label: "Galih", tipe: "bapak", pernik: ["handuk", "jam"], warnaPernik: { handuk: "#f2ede0", jam: "#2a2420" },
    kaos: { warna: "#d9a43a" }, luar: { warna: "#4a6a94", motif: M.denim("#4a6a94"), buka: 0.45, kerah: "lipat", lengan: "gulung", kancing: "#e8e0d0", gelap: "#2e4a6e", saku: "dada", bawah: -0.12 },
    celana: { jenis: "cargo", warna: "#8a7a5a" }, kaki: { jenis: "bot", warna: "#5a3a22", sol: "#24180e" } });
  B("galih", GALIH);
  // Galih jaga parkir malam: rompi oranye bergaris (tanpa lengan) di atas kaos abu, topi pet, peluit (pakai kalung)
  B("galih_parkir", Object.assign({}, GALIH, { label: "Galih (parkir)", pernik: ["kalungLuar"], warnaPernik: { kalungLuar: "#d8d8d8" }, topi: { jenis: "pet", warna: "#1e2430" },
    kaos: { warna: "#5a5e66" }, luar: { warna: "#f0741e", motif: M.garis("#f0741e", "#e8eef2", false, 3, 0.1), buka: 0.15, kerah: "bulat", lengan: "tanpa", resleting: true, gelap: "#b8541a", bawah: -0.14 },
    celana: { jenis: "panjang", warna: "#2a2c34" }, kaki: { jenis: "sandal", warna: "#2a2a30", sol: "#1a1a1e" } }));
  // Bang Togar juragan buah: wajah & jaket kulit warga-baru, ditambah kalung & jam emas, topi koboi tidak (Pak Dul), kacamata hitam di saku tidak ada → kacamata
  B("togar_juragan", { bentuk: "kotak", mata: { besar: 0.94, sayu: 0.16, jarak: 0.34 }, label: "Bang Togar (juragan buah)", tipe: "bapak", kulit: "#9c6641", wajah: { tulangPipi: 0.9, dagu: 1.1, hidung: [1.25, 1.05, 1.15] },
    badan: { lebar: 1.14, tinggi: 1.05, perut: 0.3 }, alis: [1.1, 1.3], rambut: { gaya: "gondrong", warna: "#221814" }, jenggot: "brewok", kumis: "tebal", pernik: ["kalungLuar", "jam"], warnaPernik: { kalungLuar: "#e0b23a", jam: "#e0b23a" },
    kaos: { warna: "#b02a26" }, luar: { warna: "#26262b", buka: 0.5, kerah: "tegak", lengan: "panjang", resleting: true, saku: "bawah", kilap: true, gelap: "#141418", tebal: 1.2, bawah: -0.11, garisJahit: "#55555e" },
    celana: { warna: "#2b3b54", motif: M.denim("#2b3b54") }, kaki: { jenis: "bot", warna: "#2c211a" } });
  // Pak Harso: ±55 th, bapak Galih. Wajah mirip anaknya (bentuk telur, kulit sama), rambut botak depan beruban, kumis tebal uban, peci hitam,
  // kaos putih lengan pendek + sarung kotak hijau, sandal. Beda dari Pak RT Basuki (batik + kacamata) dan Mbah Giman (blangkon).
  B("pak_harso", { bentuk: "telur", mata: { besar: 0.94, sayu: 0.26, jarak: 0.34, alis: -0.06 }, label: "Pak Harso (bapak Galih)", tipe: "bapak", kulit: "#8e5a38", wajah: { tulangPipi: 0.9, pipi: 0.4, hidung: [1.15, 1, 1.05] },
    badan: { lebar: 0.98, tinggi: 0.97, perut: 0.35 }, alis: [1.05, 1.15], alisWarna: "#b8b2a6", rambut: { gaya: "botakDepan", warna: "#bdb6aa" }, kumis: "tebal", warnaJenggot: "#d6d0c4", topi: { jenis: "peci", warna: "#1a1a1e" },
    kaos: { warna: "#f2efe6" }, lengan: "pendek", celana: { jenis: "sarung", warna: "#2f6a4a", motif: M.flanel("#2f6a4a", "#1a3e2a", "#c8b070") }, kaki: { jenis: "sandal", warna: "#3a2a1e", sol: "#1e1610" } });
  window.TOKOH_POHON = ["galih", "galih_parkir", "togar_juragan", "pak_harso", "bu_yayuk", "nia", "tegar"];
})();
