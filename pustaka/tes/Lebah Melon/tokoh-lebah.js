// TOKOH-LEBAH.JS — pemeran Lebah Melon (22 Des 2026). Pasang setelah gaya-tokoh3d.js. Pakai: Rig3D.buat("wulan") / ("wulan_seragam") / ("wulan_hujan") / ("pak_harjo") / ("tengkulak") / ("penjual_lebah") / ("satpam") / ("ibu_kantin") / ("buruh_a".."buruh_d")
(() => {
  "use strict";
  const B = GayaTokoh.buat, M = GayaTokoh.MOTIF;
  // Wulan: mantan buruh pabrik ±23 th, peternak lebah & petani melon, tokoh utama, wajah ayu.
  // Beda dari Nala (rambut panjang terurai, kaos tosca) & Lastri (kepang): kuncir kuda tinggi, kaos hijau lumut, kemeja kotak-kotak cokelat diikat di pinggang tidak (dibuka), celana cokelat, bot karet kuning
  const WULAN = { bentuk: "ayu", ayu: { iris: "#4a2e1a", bibir: "#c4525a" }, mata: { besar: 1.1, sayu: 0.05, jarak: 0.35, tinggi: 0.1 }, label: "Wulan", tipe: "ibu", kulit: "#b98258", wajah: { hidung: [0.62, 0.66, 0.7] }, badan: { lebar: 0.84, tinggi: 1.0, kaki: 1.12 },
    rambut: { gaya: "kuncirKuda", warna: "#140d09" }, pernik: ["jam"], warnaPernik: { jam: "#3a2a1c" },
    kaos: { warna: "#4f6b2a" }, luar: { warna: "#8a5a32", motif: M.flanel("#8a5a32", "#5a3a1e", "#c49a6a"), buka: 0.5, kerah: "lipat", lengan: "gulung", kancing: "#e8dcc4", gelap: "#5a3a1e", bawah: -0.17 },
    celana: { jenis: "panjang", warna: "#6e5236" }, kaki: { jenis: "bot", warna: "#e0b62a", sol: "#5a4a20" } };
  B("wulan", WULAN);
  // Wulan berseragam pabrik (1–8): kemeja kerja biru dongker berkerah, saku, kancing putih
  const SERAGAM = { warna: "#2a4a8a", buka: 0, kerah: "lipat", lengan: "pendek", kancing: "#f0f0f0", gelap: "#1c3466", saku: true, bawah: -0.16 };
  B("wulan_seragam", Object.assign({}, WULAN, { label: "Wulan (seragam pabrik)", luar: SERAGAM, celana: { jenis: "panjang", warna: "#22283a" }, kaki: { jenis: "sepatu", warna: "#1a1a1e" } }));
  // Wulan berjas hujan plastik kuning bening (23–28)
  B("wulan_hujan", Object.assign({}, WULAN, { label: "Wulan (jas hujan)", luar: { warna: "#e8c83a", buka: 0.2, kerah: "hood", lengan: "panjang", gelap: "#b89a20", bawah: -0.14 } }));
  // Pak Harjo: juragan melon, rival. Beda dari Pak Broto (pet, kaos kuning) & Pak Darmo (peci, batik): topi bucket khaki, kumis tebal, gendut, kemeja hijau pudar setengah terbuka di atas kaos krem, celana cokelat digulung, bot hitam
  B("pak_harjo", { bentuk: "lebar", tipe: "gendut", mata: { besar: 0.9, sayu: 0.22, jarak: 0.36 }, label: "Pak Harjo (juragan melon)", kulit: "#94603c", wajah: { pipi: 1.05, gelambir: 0.5, hidung: [1.12, 1.08, 1.1] }, badan: { lebar: 1.12, tinggi: 0.97, perut: 0.65 },
    rambut: { gaya: "cepak", warna: "#3a3430" }, topi: { jenis: "bucket", warna: "#b8a272" }, kumis: "tebal", warnaJenggot: "#2a2420", pernik: ["jam"], warnaPernik: { jam: "#c8a030" },
    kaos: { warna: "#d9d2bf" }, luar: { warna: "#6e8a5a", buka: 0.55, kerah: "lipat", lengan: "gulung", kancing: "#d8d4c4", gelap: "#4a5e3a", saku: true, bawah: -0.18 },
    celana: { jenis: "gulung", warna: "#6a5e44" }, kaki: { jenis: "bot", warna: "#1a1a1a", sol: "#0e0e0e" } });
  // Tengkulak: topi pet merah, kaos abu + rompi hitam, celana cargo, sandal
  B("tengkulak", { bentuk: "lonjong", label: "Tengkulak", tipe: "bapak", kulit: "#a06a44", mata: { besar: 0.95, sayu: 0.18 }, rambut: { gaya: "rapi", warna: "#1a1512" }, topi: { jenis: "pet", warna: "#b0302a" }, kumis: "tipis",
    kaos: { warna: "#8a8c90" }, luar: { warna: "#222226", buka: 1, kerah: "bulat", lengan: "tanpa", gelap: "#141416", saku: true, bawah: -0.16 }, celana: { jenis: "cargo", warna: "#4e4a3e" }, kaki: { jenis: "sandal", warna: "#2a2a2e", sol: "#3a3a3e" } });
  // Penjual lebah: bapak kurus berkacamata, kemeja batik mega biru, peci putih
  B("penjual_lebah", { bentuk: "lancip", label: "Penjual lebah", tipe: "bapak", kulit: "#a8764e", badan: { lebar: 0.88 }, mata: { besar: 0.96, sayu: 0.1 }, rambut: { gaya: "botakDepan", warna: "#d8d4cc" }, topi: { jenis: "peciPutih", warna: "#f4f2ec" }, pernik: ["kacamata"],
    luar: { warna: "#2a5a8a", motif: M.mega("#2a5a8a", "#9ac4e8", "#16304a"), kerah: "lipat", lengan: "pendek", kancing: "#e8e4d8", gelap: "#16304a", bawah: -0.18 }, celana: { jenis: "kain", warna: "#2a2a2e" }, kaki: { jenis: "sandal", warna: "#4a3a2a", sol: "#2a2018" } });
  // Satpam pabrik: kemeja putih, celana & topi pet biru dongker
  B("satpam", { bentuk: "kotak", label: "Satpam pabrik", tipe: "bapak", kulit: "#9a6640", mata: { besar: 0.94, sayu: 0.12 }, rambut: { gaya: "cepak", warna: "#141210" }, topi: { jenis: "pet", warna: "#1c2440" }, kumis: "tipis",
    luar: { warna: "#f4f4f0", kerah: "lipat", lengan: "pendek", kancing: "#d8d8d0", gelap: "#cfcfc6", saku: true, bawah: -0.16 }, celana: { jenis: "panjang", warna: "#1c2440" }, kaki: { jenis: "pantofel", warna: "#111" } });
  // Ibu kantin: sanggul, daster kembang oranye, celemek tidak (luar putih pendek)
  B("ibu_kantin", { bentuk: "pir", tipe: "ibu", label: "Ibu kantin", kulit: "#a87048", mata: { besar: 1.0, sayu: 0.12 }, wajah: { pipi: 1.0, gelambir: 0.4 }, badan: { lebar: 1.06, perut: 0.35 }, rambut: { gaya: "sanggul", warna: "#1e1612" },
    kaos: { warna: "#e07a3a", motif: M.kembang("#e07a3a", "#f8d8a0", "#a04a1a") }, lengan: "pendek", celana: { jenis: "rok", warna: "#6a3a22" }, kaki: { jenis: "sandal", warna: "#a04a1a", sol: "#5a2a10" } });
  // Buruh pabrik berseragam biru (sama dengan seragam Wulan): 2 pria, 2 wanita, rambut & kulit beda
  const BR = [["buruh_a", "#b07a4e", "jabrik", "#16100c", 0], ["buruh_b", "#9a6640", "belahSamping", "#1a1410", 0], ["buruh_c", "#c08a60", "bob", "#1a120d", 1], ["buruh_d", "#a87048", "cepol", "#16100c", 1]];
  BR.forEach(([n, kl, rb, rw, cw]) => B(n, { label: "Buruh pabrik", tipe: cw ? "ibu" : "bapak", kulit: kl, mata: { besar: cw ? 1.06 : 0.96 }, rambut: { gaya: rb, warna: rw }, luar: SERAGAM, celana: { jenis: "panjang", warna: "#22283a" }, kaki: { jenis: "sepatu", warna: "#1a1a1e" } }));
  window.TOKOH_LEBAH = ["wulan", "wulan_seragam", "wulan_hujan", "pak_harjo", "tengkulak", "penjual_lebah", "satpam", "ibu_kantin", "buruh_a", "buruh_b", "buruh_c", "buruh_d"];
})();
