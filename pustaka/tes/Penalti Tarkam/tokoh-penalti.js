// TOKOH-PENALTI.JS — pemeran Penalti Tarkam (22 Des 2026). Pasang setelah gaya-tokoh3d.js.
// Lio & Bang Ronal sengaja AGAK MIRIP Messi & Ronaldo (permintaan user) lewat siluet/rambut/jenggot/perawakan; wajah tetap karikatur Komik Kampung.
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  const PINK = "#f2a1c0", HITAM = "#1a1a1e", KUNING = "#f2c81e", BIRU = "#1f3f8f";
  const KAUS_IMA = { warna: PINK, motif: M.garis(PINK, HITAM, true, 5, 0.05) };          // Inter Mie Ayam pink-hitam
  const KAUS_ANP = { warna: KUNING, motif: M.garis(KUNING, BIRU, true, 3, 0.07) };       // Al Nasi Padang kuning-biru
  const CEL_IMA = { jenis: "pendek", warna: HITAM }, CEL_ANP = { jenis: "pendek", warna: BIRU };
  const SEPATU = (w) => ({ jenis: "sneaker", warna: w, sol: "#f4f4f4" });
  // Lio (plesetan Messi): pendek, rambut belah samping cokelat gelap, brewok pendek cokelat (uji 22 Des: paling mirip), wajah kalem, kidal, no. 10
  const LIO = { label: "Lio", tipe: "bapak", bentuk: "lonjong", kulit: "#d4a07a", mata: { besar: 1.0, sayu: 0.2, jarak: 0.34 }, wajah: { hidung: [0.95, 0.95, 1.0] },
    badan: { tinggi: 0.9, lebar: 0.9, kaki: 0.96 }, rambut: { gaya: "belahSamping", warna: "#3a2618" }, jenggot: "brewok", warnaJenggot: "#4a3020",
    kaos: KAUS_IMA, lengan: "pendek", celana: CEL_IMA, kaki: SEPATU("#e8e8ec") };
  B("lio", LIO);
  B("lio_flanel", Object.assign({}, LIO, { label: "Lio (flanel)", kaos: { warna: "#e8e4dc" }, luar: { warna: "#b02a2a", motif: M.flanel("#b02a2a", "#6a1414", "#e8c8a0"), buka: 0.6, kerah: "lipat", lengan: "gulung", kancing: "#eee", gelap: "#6a1414", bawah: -0.17 }, celana: { jenis: "panjang", warna: "#2a3448" }, kaki: SEPATU("#e8e8ec") }));
  B("lio_parkir", Object.assign({}, LIO, { label: "Lio (jaga parkir)", kaos: { warna: "#e8e4dc" }, luar: { warna: "#f07a1a", buka: 1, kerah: "bulat", lengan: "tanpa", gelap: "#b0500a", resleting: true, bawah: -0.15 }, celana: { jenis: "panjang", warna: "#2a3448" } }));
  // Bang Ronal (plesetan Ronaldo): tinggi kekar, undercut hitam klimis, dagu tegas tanpa jenggot, kaus tanpa lengan no. 7, jam emas, kacamata hitam; bos tim (tidak main)
  B("bang_ronal", { label: "Bang Ronal", tipe: "bapak", bentuk: "kotak", kulit: "#c49470", mata: { besar: 0.98, sayu: 0.05, jarak: 0.35, alis: 0.25 }, wajah: { hidung: [0.95, 1.0, 1.05] },
    badan: { tinggi: 1.12, lebar: 1.1, kaki: 1.06 }, rambut: { gaya: "undercut", warna: "#0e0c0b" },
    kaos: KAUS_ANP, lengan: "tanpa", celana: { jenis: "panjang", warna: "#e8e4dc" }, kaki: SEPATU("#f4f4f4"), pernik: ["jam", "kalung"], warnaPernik: { jam: "#d8a830", kalung: "#d8a830" } });
  // Kurtowo: kiper sabar Inter Mie Ayam, tinggi kurus, tanpa jenggot (brewok dipakai Lio), mata sayu santai, kaus kiper hijau
  B("kurtowo", { label: "Kurtowo (kiper)", tipe: "bapak", bentuk: "telur", kulit: "#a8764e", mata: { besar: 0.92, sayu: 0.35, jarak: 0.35 }, badan: { tinggi: 1.14, lebar: 0.86, kaki: 1.1 },
    rambut: { gaya: "cepak", warna: "#1a1512" }, kaos: { warna: "#2f9a54" }, lengan: "panjang", celana: { jenis: "pendek", warna: HITAM }, kaki: SEPATU("#2a2a2e") });
  // Mbah Kolina: wasit, botak, sarungan, kaus wasit hitam, peluit (kalung)
  B("mbah_kolina", { label: "Mbah Kolina (wasit)", tipe: "bapak", bentuk: "lancip", kulit: "#b08060", mata: { besar: 1.08, sayu: 0.0, jarak: 0.36, alis: -0.1 }, badan: { tinggi: 1.02, lebar: 0.9 },
    rambut: { gaya: "botak" }, kaos: { warna: "#18181a" }, lengan: "pendek", celana: { jenis: "sarung", warna: "#3a5a8a", motif: M.garis("#3a5a8a", "#1e3050", false, 8, 0.12) }, kaki: { jenis: "sandal", warna: "#2a2a2e", sol: "#3a3a3e" }, pernik: ["kalungLuar"], warnaPernik: { kalungLuar: "#c0c0c8" } });
  // Teman jabrik: penendang gagal, kurus, rambut jabrik
  B("teman_jabrik", { label: "Teman jabrik", tipe: "bapak", bentuk: "lancip", kulit: "#9a6640", mata: { besar: 1.12, sayu: 0.0, jarak: 0.35 }, badan: { tinggi: 1.04, lebar: 0.82 },
    rambut: { gaya: "jabrik", warna: "#141010" }, kaos: KAUS_IMA, lengan: "pendek", celana: CEL_IMA, kaki: SEPATU("#2a2a2e") });
  // Kiper Al Nasi Padang: besar, plontos, kaus kiper merah
  B("kiper_anp", { label: "Kiper Al Nasi Padang", tipe: "bapak", bentuk: "bulat", kulit: "#8a5a38", mata: { besar: 0.9, sayu: 0.2 }, badan: { tinggi: 1.08, lebar: 1.16, perut: 0 },
    rambut: { gaya: "botak" }, kumis: "tipis", warnaJenggot: "#1a1410", kaos: { warna: "#c8302a" }, lengan: "panjang", celana: CEL_ANP, kaki: SEPATU("#1a1a1e") });
  // Pemain lain (latar): 3 Inter Mie Ayam, 3 Al Nasi Padang
  [["ima_a", "#b07a4e", "cepak"], ["ima_b", "#c08a60", "belahSamping"], ["ima_c", "#9a6640", "keriting"]].forEach(([n, k, r]) => B(n, { label: "Pemain Inter Mie Ayam", tipe: "bapak", kulit: k, rambut: { gaya: r, warna: "#16100c" }, kaos: KAUS_IMA, lengan: "pendek", celana: CEL_IMA, kaki: SEPATU("#e8e8ec") }));
  [["anp_a", "#a87048", "rapi"], ["anp_b", "#94603c", "mangkok"], ["anp_c", "#b88660", "kribo"]].forEach(([n, k, r]) => B(n, { label: "Pemain Al Nasi Padang", tipe: "bapak", kulit: k, rambut: { gaya: r, warna: "#16100c" }, kaos: KAUS_ANP, lengan: "pendek", celana: CEL_ANP, kaki: SEPATU("#1a1a1e") }));
  // Kiper lawan di hook (Demo 1): gempal, kumis tebal, kaus kiper oranye · kiper contoh penjelas (9–10): kurus, keriting, kaus kiper biru muda
  B("kiper_kampung", { label: "Kiper kampung", tipe: "bapak", bentuk: "lebar", kulit: "#a06a44", mata: { besar: 0.95, sayu: 0.1 }, badan: { tinggi: 1.0, lebar: 1.12, perut: 0.3 },
    rambut: { gaya: "cepak", warna: "#16100c" }, kumis: "tebal", warnaJenggot: "#16100c", kaos: { warna: "#f07a1a" }, lengan: "panjang", celana: { jenis: "pendek", warna: "#1a1a1e" }, kaki: SEPATU("#1a1a1e") });
  B("kiper_lain", { label: "Kiper kampung lain", tipe: "bapak", bentuk: "lancip", kulit: "#b07a50", mata: { besar: 1.05 }, badan: { tinggi: 1.06, lebar: 0.86 },
    rambut: { gaya: "keriting", warna: "#1a1410" }, kaos: { warna: "#58b8e8" }, lengan: "panjang", celana: { jenis: "pendek", warna: "#1f3f8f" }, kaki: SEPATU("#2a2a2e") });
  B("penendang_lain", { label: "Penendang kampung", tipe: "bapak", kulit: "#94603c", rambut: { gaya: "mangkok", warna: "#16100c" }, kaos: { warna: "#e8e4dc", motif: M.garis("#e8e4dc", "#2a7a3a", true, 4, 0.08) }, lengan: "pendek", celana: { jenis: "pendek", warna: "#2a7a3a" }, kaki: SEPATU("#f4f4f4") });
  // Panitia Piala Kades: bapak berpeci, batik cokelat, mengipas
  B("panitia", { label: "Panitia", tipe: "gendut", kulit: "#b88660", mata: { besar: 0.95, sayu: 0.25 }, kumis: "tipis", warnaJenggot: "#1a1410", rambut: { gaya: "cepak", warna: "#1a1410" }, topi: { jenis: "peci", warna: "#141414" },
    kaos: { warna: "#8a5a2a", motif: M.parang("#8a5a2a", "#3a2410", "#d8b070") }, lengan: "pendek", celana: { jenis: "panjang", warna: "#2a2a2e" }, kaki: { jenis: "sandal", warna: "#3a2a1a", sol: "#2a1a10" } });
  // Bocah murid kelas penalti (kaus pink kecil Inter Mie Ayam): 10 variasi kulit/rambut, badan kecil kepala besar
  [["bocah_a", "#c08a60", "cepak"], ["bocah_b", "#a87048", "mangkok"], ["bocah_c", "#d4a07a", "jabrik"], ["bocah_d", "#94603c", "keriting"], ["bocah_e", "#b88660", "rapi"], ["bocah_f", "#9a6640", "kuncirKuda"], ["bocah_g", "#c49470", "bob"], ["bocah_h", "#8a5a38", "kribo"], ["bocah_i", "#d0a080", "belahSamping"], ["bocah_j", "#a06a44", "kepang"]]
    .forEach(([n, k, r], i) => B(n, { label: "Bocah murid", tipe: /kuncir|bob|kepang/.test(r) ? "ibu" : "bapak", kulit: k, mata: { besar: 1.18 }, badan: { tinggi: 0.6, lebar: 0.78, kaki: 0.9, kepala: [1.12, 1.12] }, rambut: { gaya: r, warna: "#16100c" }, kaos: KAUS_IMA, lengan: "pendek", celana: CEL_IMA, kaki: SEPATU(["#e8e8ec", "#2a2a2e", "#d8302a"][i % 3]) }));
  // Emak-emak (komentar Facebook): daster bunga + sanggul, dan kerudung-ish rambut cepol
  B("emak_a", { label: "Emak-emak", tipe: "ibu", bentuk: "bulat", kulit: "#c08a60", mata: { besar: 1.0, sayu: 0.1 }, badan: { tinggi: 0.98, lebar: 1.1, perut: 0.25 }, rambut: { gaya: "sanggul", warna: "#1a1410" },
    kaos: { warna: "#e86a8a", motif: M.kembang("#e86a8a", "#fff2a8", "#5ab86a") }, lengan: "pendek", celana: { jenis: "rok", warna: "#e86a8a", motif: M.kembang("#e86a8a", "#fff2a8", "#5ab86a") }, kaki: { jenis: "sandal", warna: "#3a2a1a", sol: "#2a1a10" } });
  B("emak_b", { label: "Emak-emak", tipe: "ibu", bentuk: "telur", kulit: "#a87048", mata: { besar: 1.0 }, badan: { tinggi: 0.95, lebar: 1.02 }, rambut: { gaya: "cepol", warna: "#1a1410" },
    kaos: { warna: "#4a8ad8", motif: M.kembang("#4a8ad8", "#ffffff", "#f2c230") }, lengan: "pendek", celana: { jenis: "rok", warna: "#2a3a6a" }, kaki: { jenis: "sandal", warna: "#3a2a1a", sol: "#2a1a10" } });
  window.TOKOH_PENALTI =["lio", "lio_flanel", "lio_parkir", "bang_ronal", "kurtowo", "mbah_kolina", "teman_jabrik", "kiper_anp"];
})();
