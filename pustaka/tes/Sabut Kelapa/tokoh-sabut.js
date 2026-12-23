// TOKOH-SABUT.JS — pemeran Sabut Kelapa (23 Des 2026). Pasang setelah gaya-tokoh3d.js + warga-baru3d.js.
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Wulan: pelajar SMA, tokoh utama perempuan (wajib cantik & simetris: ayu + kepangAyu), kaos toska, celemek kerja cokelat
  B("wulan", { label: "Wulan", tipe: "ibu", bentuk: "ayu", ayu: {}, kulit: "#b8805a", mata: { besar: 1.08, jarak: 0.34 }, badan: { lebar: 0.86, tinggi: 0.96 },
    rambut: { gaya: "kepangAyu", warna: "#22140e" }, kaos: { warna: "#2f9e94" }, luar: { warna: "#e9b949", buka: 0.3, kerah: "lipat", lengan: "pendek", saku: "bawah", gelap: "#a87c22", bawah: -0.16, tebal: 1.3 }, lengan: "pendek", celana: { jenis: "panjang", warna: "#34465e", motif: M.denim("#34465e") }, kaki: { jenis: "sandal", warna: "#c8553a", sol: "#3a2418" } });
  // Pak Gimin: ±58 th, penjual bibit cabai; topi caping/pet hijau, rambut uban, kumis tebal, rompi kebun di atas kaos krem, sarung cokelat
  B("pak_gimin", { label: "Pak Gimin", tipe: "bapak", bentuk: "bulat", kulit: "#8a5636", mata: { besar: 0.92, sayu: 0.24, jarak: 0.34 }, wajah: { pipi: 0.6, hidung: [1.3, 1, 1.15] },
    badan: { lebar: 1.12, tinggi: 0.94, perut: 0.55 }, alis: [1.1, 1.25], alisWarna: "#cfc8ba", rambut: { gaya: "botakDepan", warna: "#c9c2b4" }, kumis: "tebal", warnaJenggot: "#ddd8ce", topi: { jenis: "pet", warna: "#3f6b32" },
    kaos: { warna: "#e6d6ae" }, luar: { warna: "#6b7a3a", buka: 0.5, kerah: "lipat", lengan: "tanpa", saku: "dada", gelap: "#475222", bawah: -0.12 }, celana: { jenis: "sarung", warna: "#7a3e2a", motif: M.flanel("#7a3e2a", "#46201a", "#d0a860") }, kaki: { jenis: "sandal", warna: "#3a2a1e", sol: "#1e1610" } });
})();
