// TOKOH-HUJAN.JS — pemeran Air Hujan (22 Des 2026). Pasang setelah gaya-tokoh3d.js. Pakai: Rig3D.buat("nala") / ("nala_almamater") / ("bu_darsih")
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Nala: mahasiswi cuti ±20 th, tokoh utama, wajah ayu (beda dari Lastri: rambut panjang terurai, bukan kepang; kaos tosca + kemeja putih, kulot krem)
  const NALA = { bentuk: "ayu", ayu: { iris: "#5a3a22", bibir: "#c8505e" }, mata: { besar: 1.1, sayu: 0.06, jarak: 0.35, tinggi: 0.1 }, label: "Nala", tipe: "ibu", kulit: "#c48e64", wajah: { hidung: [0.62, 0.66, 0.7] }, badan: { lebar: 0.84, tinggi: 1.0, kaki: 1.14 },
    rambut: { gaya: "panjang", warna: "#1a120d" }, pernik: ["jam"], warnaPernik: { jam: "#2a2a30" },
    kaos: { warna: "#2fa39a" }, luar: { warna: "#f4f1ea", buka: 0.6, kerah: "lipat", lengan: "gulung", kancing: "#e8e2d4", gelap: "#cfc8b8", bawah: -0.17 },
    celana: { jenis: "panjang", warna: "#d9c7a2", lebar: 1.25 }, kaki: { jenis: "sandal", warna: "#2fa39a", sol: "#f4f0e6" } };
  B("nala", NALA);
  // Nala berjaket almamater kuning (adegan 1, 26, 51)
  B("nala_almamater", Object.assign({}, NALA, { label: "Nala (almamater)", luar: { warna: "#f2c62e", buka: 0.35, kerah: "lipat", kerahWarna: "#d8aa18", lengan: "panjang", kancing: "#3a3a46", gelap: "#c9a01a", saku: true, bawah: -0.15 } }));
  // Bu Darsih: juragan air jeriken, rival; gempal pendek, rambut keriting pendek, daster batik ungu, kalung & jam emas, kacamata kotak di kepala tidak (diganti handuk kecil di bahu)
  B("bu_darsih", { bentuk: "pir", tipe: "ibu", mata: { besar: 0.98, sayu: 0.16, jarak: 0.35 }, label: "Bu Darsih (juragan air)", kulit: "#a26a44", wajah: { pipi: 0.95, gelambir: 0.55, hidung: [1.05, 1, 1.05] }, badan: { lebar: 1.12, tinggi: 0.94, perut: 0.45 },
    rambut: { gaya: "keriting", warna: "#2a201c" }, pernik: ["kalungLuar", "jam", "anting"], warnaPernik: { jam: "#d8a92e" },
    luar: { warna: "#6a3a8c", motif: M.kembang("#6a3a8c", "#f2d27a", "#e85a8a", "#4a7a4a"), kerah: "bulat", kerahWarna: "#4a2468", lengan: "pendek", gelap: "#4a2468", bawah: -0.24 },
    celana: { jenis: "rok", warna: "#6a3a8c", motif: M.kembang("#6a3a8c", "#f2d27a", "#e85a8a", "#4a7a4a") }, kaki: { jenis: "sandal", warna: "#3a6ab0", sol: "#f4f0e6" } });
  // Anak SD seragam merah-putih (adegan 43b): badan diperkecil, kepala besar
  const SD = [["sd_a", "#b8784e", "mangkok", "#1a120d"], ["sd_b", "#a86a40", "cepak", "#141210"], ["sd_c", "#c89068", "kuncirKuda", "#1a120d"], ["sd_d", "#9a6038", "jabrik", "#141210"]];
  SD.forEach(([n, kl, rb, rw], i) => { B(n, { label: "Anak SD", tipe: i === 2 ? "ibu" : "bapak", kulit: kl, badan: { tinggi: 0.66, kepala: [1.16, 1.16] }, mata: { besar: 1.18 }, rambut: { gaya: rb, warna: rw }, kaos: { warna: "#f6f4ee" }, lengan: "pendek",
    celana: i === 2 ? { jenis: "rok", warna: "#c41e2a" } : { jenis: "pendek", warna: "#c41e2a" }, kaki: { jenis: "sepatu", warna: "#1a1a1e" } }); });
  // Petugas loket kampus (51b) & pembeli es teh (7b)
  B("petugas_loket", { label: "Petugas loket", tipe: "ibu", kulit: "#b8825a", bentuk: "lonjong", rambut: { gaya: "sanggul", warna: "#1a120d" }, pernik: ["kacamata"], luar: { warna: "#1f3f8a", kerah: "lipat", lengan: "panjang", gelap: "#152a5c" }, celana: { jenis: "rok", warna: "#2a2a33" }, kaki: { jenis: "pantofel", warna: "#1a1a1e" } });
  window.TOKOH_HUJAN = ["nala", "nala_almamater", "bu_darsih", "sd_a", "sd_b", "sd_c", "sd_d", "petugas_loket"];
})();
