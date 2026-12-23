// TOKOH-RUSH.JS — pemeran Jangan Rush (21 Des 2026). Pasang setelah gaya-tokoh3d.js. Pakai: Rig3D.buat("raka") / Rig3D.buat("pak_broto")
(() => {
  "use strict";
  const B = GayaTokoh.buat;
  // Raka: gamer ±20 th, kurus tinggi, rambut agak gondrong, hoodie hitam list hijau neon, headset di leher, jogger abu, sandal jepit, mata sayu (begadang)
  B("raka", { bentuk: "lonjong", mata: { besar: 1.02, sayu: 0.22, jarak: 0.34 }, label: "Raka (gamer)", kulit: "#b98256", wajah: { dagu: 0.8, hidung: [0.95, 1, 1.05] }, badan: { lebar: 0.88, tinggi: 1.06, kaki: 1.08 }, alis: [0.95, 0.9],
    rambut: { gaya: "ombak", warna: "#16110e" }, pernik: ["headset"], warnaPernik: { headset: "#2fe07a" },
    kaos: { warna: "#e9e6de" }, luar: { warna: "#1d1d23", kerah: "hood", lengan: "panjang", rib: "#2fe07a", buka: 0, tebal: 1.22, longgar: 0.022, bawah: -0.13 },
    celana: { jenis: "jogger", warna: "#6a6d74", strip: "#2fe07a" }, kaki: { jenis: "sandal", warna: "#1d1d23", sol: "#2fe07a" } });
  // Pak Broto: juragan telur, gempal buncit, kumis tebal, polo kuning telur, topi pet, kalung & jam emas, celana bahan coklat
  B("pak_broto", { bentuk: "bulat", tipe: "gendut", mata: { besar: 0.9, sayu: 0.12, jarak: 0.35 }, label: "Pak Broto (juragan telur)", kulit: "#9a6440", wajah: { pipi: 0.9, gelambir: 0.7, hidung: [1.2, 1.05, 1.1] }, badan: { lebar: 1.14, perut: 0.8, tinggi: 0.98 },
    rambut: { gaya: "botakDepan", warna: "#2a2522" }, kumis: "tebal", topi: { jenis: "pet", warna: "#24386a", warna2: "#f1efe6" }, pernik: ["kalungLuar", "jam"], warnaPernik: { jam: "#d8a92e" },
    kaos: { warna: "#f2c230" }, luar: { warna: "#f2c230", kerah: "lipat", kerahWarna: "#d9a91c", lengan: "pendek", buka: 0, gelap: "#c9991a", bawah: -0.2 },
    celana: { jenis: "panjang", warna: "#6b4a2e" }, kaki: { jenis: "sandal", warna: "#5a3820", sol: "#2b2018" } });
  window.TOKOH_RUSH = ["raka", "pak_broto"];
})();
