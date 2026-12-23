// TOKOH SERI JONI 3D — Mak Ijah, Pak RT, Pak Darto (+ Nenek, warga figuran, maling). Dipakai Rig3D.buat(nama). Pasang setelah rig3d.js.
// Desain mengikuti versi 2D (joni-kostum.js, pura-kostum.js) agar identitas tokoh tetap sama.
(() => {
  const T3 = THREE, PI = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bump = (u, c, w) => { let d = Math.abs(u - c); d = Math.min(d, 1 - d); return Math.exp(-((d / w) ** 2)); };

  // ---------- pelukis tekstur badan ----------
  // kemeja/daster: kulit hanya di kerah V depan; motif diulang; garis kancing di depan
  function lukisKemeja(c, W, H, vDari, Wr, o) {
    const row = (y) => (1 - vDari(y)) * H;
    c.fillStyle = o.dasar; c.fillRect(0, 0, W, H);
    if (o.motif) o.motif(c, W, H);
    // kerah V (kulit) di depan atas
    const vDalam = o.vDalam || 0.09, atas = o.atas || 0.42;
    c.fillStyle = Wr.kulit; c.beginPath(); c.moveTo(W * -0.06, row(atas + 0.05)); c.lineTo(0, row(atas - vDalam)); c.lineTo(W * 0.06, row(atas + 0.05)); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(W * 0.94, row(atas + 0.05)); c.lineTo(W, row(atas - vDalam)); c.lineTo(W * 1.06, row(atas + 0.05)); c.closePath(); c.fill();
    if (o.kerah) { c.strokeStyle = o.kerah; c.lineWidth = 10; for (const x0 of [0, W]) { c.beginPath(); c.moveTo(x0 - W * 0.07, row(atas + 0.04)); c.lineTo(x0, row(atas - vDalam - 0.01)); c.lineTo(x0 + W * 0.07, row(atas + 0.04)); c.stroke(); } }
    if (o.kancing) { c.fillStyle = o.kancing; for (let y = atas - vDalam - 0.04; y > -0.02; y -= 0.07) for (const x0 of [2, W - 2]) { c.beginPath(); c.arc(x0, row(y), 7, 0, PI * 2); c.fill(); } }
    if (o.ekstra) o.ekstra(c, W, H, row);
    if (o.celana) { c.fillStyle = o.celana; c.fillRect(0, row(-0.02), W, H); }
  }
  const motifBunga = (kelopak, inti, n, r) => (c, W, H) => { for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * H; c.save(); c.translate(x, y); for (let a = 0; a < 5; a++) { c.rotate(PI * 2 / 5); c.fillStyle = kelopak; c.beginPath(); c.ellipse(0, -r * 0.9, r * 0.55, r * 0.9, 0, 0, PI * 2); c.fill(); } c.fillStyle = inti; c.beginPath(); c.arc(0, 0, r * 0.5, 0, PI * 2); c.fill(); c.restore(); } };
  const motifBatik = (c, W, H) => { c.globalAlpha = 0.85; for (let y = 0; y < H; y += 46) for (let x = 0; x < W; x += 46) { const dx = ((y / 46) % 2) * 23; c.fillStyle = "#e8b84a"; c.beginPath(); c.ellipse(x + dx, y, 14, 7, 0.6, 0, PI * 2); c.fill(); c.fillStyle = "#5a2a10"; c.beginPath(); c.arc(x + dx, y, 4, 0, PI * 2); c.fill(); c.strokeStyle = "#c8902a"; c.lineWidth = 3; c.beginPath(); c.arc(x + dx + 23, y + 23, 9, 0, PI * 1.3); c.stroke(); } c.globalAlpha = 1; };

  // ---------- pembangun aksesori kepala ----------
  function jilbab(KP, R, mesh, warna, rimWarna) {
    const m = new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.9, side: T3.DoubleSide }), g = new T3.Group(); g.name = "jilbab"; KP.add(g);
    const r = R + 0.014;
    mesh(new T3.SphereGeometry(r, 56, 36, PI / 2 + 0.86, PI * 2 - 1.72, 0, 2.45), m, g);                   // belakang + samping, bukaan wajah di depan
    mesh(new T3.SphereGeometry(r, 32, 14, PI / 2 - 0.95, 1.9, 0, 0.98), m, g);                               // dahi
    mesh(new T3.SphereGeometry(r, 32, 12, PI / 2 - 0.95, 1.9, 2.38, 0.5), m, g);                             // dagu
    // kain menjuntai menutup leher & bahu (ikut kepala)
    const dr = Rig3D.lathe([[-R * 1.85, 0.37], [-R * 1.6, 0.35], [-R * 1.1, 0.27], [-R * 0.8, r * 0.82], [-R * 0.62, r * 0.7]], 18, 56); dr.g.scale(1, 1, 0.9);
    mesh(dr.g, m, g);
    const tepi = new T3.Mesh(new T3.TorusGeometry(r * 0.99, 0.006, 6, 48, 1.9), new T3.MeshStandardMaterial({ color: lin(rimWarna), roughness: 0.8 }));
    tepi.rotation.set(0, PI / 2 - 0.95, 0); tepi.position.y = Math.cos(0.98) * r * 0.0; g.add(tepi);
    const pin = mesh(new T3.SphereGeometry(0.012, 10, 8), new T3.MeshStandardMaterial({ color: lin("#ffd21a"), roughness: 0.3, metalness: 0.6 }), g, R * 0.55, -R * 0.78, R * 0.55);
    return g;
  }
  function kacamataHitam(KP, R, mesh) {
    // kacamata hitam menutup penuh bola mata (arah mata rig = (±0.34, 0.13, 0.93)); lensa menempel melengkung di wajah, gagang pendek menyusur permukaan
    const g = new T3.Group(); g.name = "kacamata"; KP.add(g);
    const kaca = new T3.MeshStandardMaterial({ color: lin("#0c0c0e"), roughness: 0.06, metalness: 0.4 }), bingkai = new T3.MeshStandardMaterial({ color: lin("#151515"), roughness: 0.4 });
    const LW = 0.165, LH = 0.125, D = R + 0.036, dalam = [];
    for (const sx of [1, -1]) {
      const n = new V(sx * 0.33, 0.14, 0.93).normalize(), p = n.clone().multiplyScalar(D);
      const l = mesh(Properti.kotakBulat(LW, LH, 0.014, 0.03, 8), kaca, g, p.x, p.y, p.z); l.quaternion.setFromUnitVectors(new V(0, 0, 1), new V(n.x * 0.9, n.y * 0.8, n.z).normalize());
      const kl = new T3.Mesh(new T3.SphereGeometry(0.01, 8, 6), new T3.MeshBasicMaterial({ color: new T3.Color(1.8, 1.8, 1.8) })); kl.scale.set(1.8, 0.55, 0.3); kl.position.set(-0.035, 0.03, 0.009); l.add(kl);
      // tepi dalam (dekat hidung) & luar (ke pelipis) dalam koordinat kepala
      const tepiDalam = new V(-sx * LW / 2, 0.012, 0).applyQuaternion(l.quaternion).add(p), tepiLuar = new V(sx * LW / 2, 0.012, 0).applyQuaternion(l.quaternion).add(p);
      dalam.push(tepiDalam);
      // gagang: dari tepi luar menyusur permukaan kepala ke belakang (titik-titik di radius R+0.006)
      const pts = [tepiLuar]; for (let k = 1; k <= 4; k++) { const a = Math.atan2(tepiLuar.x, tepiLuar.z) + sx * k * 0.22; pts.push(new V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(Math.sqrt(Math.max(0, (R + 0.006) ** 2 - tepiLuar.y ** 2))).setY(tepiLuar.y)); }
      mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 16, 0.0055, 6), bingkai, g);
    }
    const jm = dalam[0].clone().add(dalam[1]).multiplyScalar(0.5); jm.z += 0.006;
    mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([dalam[0], jm.clone().setY(jm.y + 0.008), dalam[1]]), 10, 0.006, 6), bingkai, g);   // jembatan hidung
    return g;
  }

  // ======================= MAK IJAH =======================
  Rig3D.TOKOH.mak_ijah = {
    label: "Mak Ijah",
    warna: { kulit: "#C89068", baju: "#7a5ad8", bajuGelap: "#5a3ab0", celana: "#7a5ad8", celanaGelap: "#5a3ab0", sepatu: "#e85a8a" },
    ukuran: {
      pinggul: 0.6, dalam: 0.84,
      badan: [[-0.12, 0.17], [0, 0.185], [0.1, 0.19], [0.2, 0.182], [0.27, 0.172], [0.32, 0.165], [0.355, 0.145], [0.38, 0.11], [0.398, 0.06], [0.405, 0.0]],
      panggul: [[-0.13, 0.03], [-0.12, 0.12], [-0.08, 0.175], [0.0, 0.19], [0.06, 0.185], [0.08, 0.15], [0.09, 0.03]],
      sabuk: null,   // tidak ada sabuk (tertutup daster)
      bahuX: 0.178, bahuY: 0.31, bukaLengan: 0.22,
      lengan: [0.22, 0.2], rLengan: [0.05, 0.044, 0.044, 0.036], ototLengan: [0.05, 0.05, 0.039, 0.042, 0.031],
      pahaX: 0.085, kaki: [0.27, 0.26], rKaki: [0.06, 0.05, 0.05, 0.04], ototKaki: [0.064, 0.058, 0.046, 0.05, 0.035], mata_kaki: 0.07,
      rok: { panjang: 0.47, rAtas: 0.2, rBawah: 0.27, dalam: 0.86 },
      lenganBaju: { panjang: 0.1, r: 0.06 },
      kepalaR: 0.28, leherR: 0.05, mataR: 0.056, alisR: 0.011, alisL: 0.07
    },
    lukisBadan(c, W, H, vDari, Wr) { lukisKemeja(c, W, H, vDari, Wr, { dasar: Wr.baju, motif: motifBunga("#fff4a0", "#ff8a3a", 70, 14), vDalam: 0.07, atas: 0.4 }); },
    lukisRok(c, W, H, Wr) { c.fillStyle = Wr.baju; c.fillRect(0, 0, W, H); motifBunga("#fff4a0", "#ff8a3a", 110, 16)(c, W, H); c.fillStyle = "rgba(60,30,120,.35)"; c.fillRect(0, H - 26, W, 26); },
    aksesori({ KP, R, mesh }) { jilbab(KP, R, mesh, "#e85a8a", "#ffb0c8"); }
  };

  // ======================= PAK RT =======================
  Rig3D.TOKOH.pak_rt = {
    label: "Pak RT",
    warna: { kulit: "#B07848", baju: "#8a4a22", bajuGelap: "#5a2a10", celana: "#2a2a32", celanaGelap: "#16161c", sepatu: "#2a1a10" },
    ukuran: {
      pinggul: 0.72, dalam: 0.74,
      badan: [[-0.12, 0.142], [0, 0.142], [0.12, 0.147], [0.24, 0.156], [0.31, 0.161], [0.35, 0.157], [0.38, 0.14], [0.404, 0.106], [0.42, 0.062], [0.43, 0.0]],
      panggul: [[-0.135, 0.02], [-0.128, 0.09], [-0.1, 0.135], [-0.04, 0.148], [0.03, 0.146], [0.07, 0.14], [0.085, 0.1], [0.09, 0.02]],
      sabuk: [0.068, 0.141],
      bahuX: 0.163, bahuY: 0.335, bukaLengan: 0.06,
      lengan: [0.26, 0.23], rLengan: [0.043, 0.037, 0.037, 0.031], ototLengan: [0.043, 0.042, 0.033, 0.036, 0.028],
      pahaX: 0.082, kaki: [0.31, 0.29], rKaki: [0.055, 0.047, 0.047, 0.037], ototKaki: [0.06, 0.056, 0.046, 0.048, 0.04], mata_kaki: 0.07,
      celanaPanjang: 0.2, rCelana: 0.08, celanaPenuh: true, lapis: { paha: "#2a2a32", betis: "#2a2a32" },
      lenganBaju: { panjang: 0.13, r: 0.054 },
      kepalaR: 0.28, leherR: 0.05, mataR: 0.052, alisR: 0.017, alisL: 0.085
    },
    lukisBadan(c, W, H, vDari, Wr) {
      lukisKemeja(c, W, H, vDari, Wr, { dasar: Wr.baju, motif: motifBatik, vDalam: 0.08, atas: 0.42, kerah: "#7a3a18", kancing: "#e8d8b0", celana: Wr.celana,
        ekstra: (c2, W2, H2, row) => { const x = W2 * 0.06, y = row(0.33); c2.fillStyle = "#fff"; c2.fillRect(x - 40, y - 20, 80, 40); c2.strokeStyle = "#141414"; c2.lineWidth = 3; c2.strokeRect(x - 40, y - 20, 80, 40); c2.fillStyle = "#1a4a9a"; c2.font = "900 26px Arial Black, Arial"; c2.textAlign = "center"; c2.fillText("RT 05", x, y + 9); } });
    },
    aksesori({ KP, R, mesh }) {
      // peci hitam
      const pc = new T3.Group(); pc.name = "peci"; KP.add(pc); pc.rotation.x = -0.08;
      const hm = new T3.MeshStandardMaterial({ color: lin("#141414"), roughness: 0.75 });
      mesh(new T3.CylinderGeometry(0.205, 0.214, 0.12, 48, 1, true), new T3.MeshStandardMaterial({ color: lin("#141414"), roughness: 0.75, side: T3.DoubleSide }), pc, 0, R * 0.68, 0);
      const tp = mesh(new T3.SphereGeometry(0.205, 40, 10, 0, PI * 2, 0, 0.35), hm, pc, 0, R * 0.68 + 0.06 - 0.205 * Math.cos(0.35) + 0.0, 0); tp.scale.y = 0.6;
      mesh(new T3.CircleGeometry(0.206, 40), hm, pc, 0, R * 0.68 + 0.059, 0).rotation.x = -PI / 2;
      const ls = new T3.Mesh(new T3.TorusGeometry(0.212, 0.005, 6, 48), new T3.MeshStandardMaterial({ color: lin("#3a3a3a"), roughness: 0.6 })); ls.rotation.x = PI / 2; ls.position.y = R * 0.68 - 0.03; pc.add(ls);
      // kumis tebal (dua gumpal melengkung)
      const km = new T3.MeshStandardMaterial({ color: lin("#1a1210"), roughness: 0.85 });
      for (const sx of [1, -1]) { const d = new V(sx * 0.13, -0.2, 0.97).normalize(), p = d.multiplyScalar(R + 0.006); const k = mesh(new T3.SphereGeometry(1, 20, 12), km, KP, p.x, p.y, p.z); k.scale.set(0.055, 0.017, 0.02); k.rotation.set(0, sx * 0.25, sx * -0.28); }
    }
  };

  // ======================= PAK DARTO =======================
  Rig3D.TOKOH.pak_darto = {
    label: "Pak Darto",
    warna: { kulit: "#B87850", baju: "#d83a2a", bajuGelap: "#a02418", celana: "#f2ead8", celanaGelap: "#c8bca0", sepatu: "#3a2a1a" },
    ukuran: {
      pinggul: 0.66, dalam: 0.9,
      badan: [[-0.12, 0.18], [0, 0.2], [0.08, 0.212], [0.17, 0.205], [0.26, 0.185], [0.32, 0.17], [0.36, 0.148], [0.39, 0.11], [0.41, 0.06], [0.418, 0.0]],
      panggul: [[-0.135, 0.03], [-0.125, 0.12], [-0.09, 0.175], [0.0, 0.195], [0.06, 0.19], [0.08, 0.16], [0.09, 0.03]],
      sabuk: [0.072, 0.188],
      bahuX: 0.185, bahuY: 0.32, bukaLengan: 0.26,
      lengan: [0.23, 0.21], rLengan: [0.052, 0.045, 0.045, 0.037], ototLengan: [0.052, 0.052, 0.041, 0.044, 0.032],
      pahaX: 0.095, kaki: [0.28, 0.27], rKaki: [0.068, 0.056, 0.056, 0.043], ototKaki: [0.072, 0.066, 0.052, 0.054, 0.042], mata_kaki: 0.07,
      celanaPanjang: 0.18, rCelana: 0.095, celanaPenuh: true, lapis: { paha: "#f2ead8", betis: "#f2ead8" },
      lenganBaju: { panjang: 0.12, r: 0.064 },
      kepalaR: 0.285, leherR: 0.056, mataR: 0.05, alisR: 0.013, alisL: 0.075
    },
    lukisBadan(c, W, H, vDari, Wr) {
      lukisKemeja(c, W, H, vDari, Wr, { dasar: Wr.baju, motif: motifBunga("#ffe14a", "#ff8a1a", 60, 16), vDalam: 0.13, atas: 0.4, kerah: "#a02418", kancing: "#f4e0b0", celana: Wr.celana });
    },
    aksesori({ KP, R, J, mesh }) {
      // rambut klimis (licin mengkilap, belahan samping)
      const hm = new T3.MeshStandardMaterial({ color: lin("#141414"), roughness: 0.22, metalness: 0.1 });
      const rb = mesh(new T3.SphereGeometry(R + 0.01, 56, 24, 0, PI * 2, 0, 1.2), hm, KP); rb.name = "rambut"; rb.rotation.x = -0.32;   // garis rambut depan naik di atas alis
      kacamataHitam(KP, R, mesh);
      // tusuk gigi di sudut mulut
      const d = new V(0.16, -0.36, 0.92).normalize().multiplyScalar(R); const tk = mesh(new T3.CylinderGeometry(0.0025, 0.0025, 0.08, 6), new T3.MeshStandardMaterial({ color: lin("#e8d8a8"), roughness: 0.6 }), KP, d.x + 0.03, d.y, d.z + 0.01); tk.rotation.set(0.3, 0, -1.3);
      // kalung emas di dada (ikut dada)
      const kl = new T3.Mesh(new T3.TorusGeometry(0.1, 0.007, 8, 40, PI * 1.1), new T3.MeshStandardMaterial({ color: lin("#f2c230"), roughness: 0.25, metalness: 0.9 }));
      kl.position.set(0, J.leher.position.y - 0.045, 0.072); kl.rotation.set(0.25, 0, PI + (PI * 0.95 - PI * 1.1) / 2 + PI * 0.03); J.dada.add(kl);
      const lt = new T3.Mesh(new T3.SphereGeometry(0.016, 12, 10), kl.material); lt.position.set(0, J.leher.position.y - 0.15, 0.155); J.dada.add(lt);
    }
  };

  // ======================= NENEK (varian Mak Ijah) =======================
  Rig3D.TOKOH.nenek = Object.assign({}, Rig3D.TOKOH.mak_ijah, {
    label: "Nenek", warna: { kulit: "#C8987A", baju: "#8a9aa8", bajuGelap: "#5a6a78", celana: "#8a9aa8", celanaGelap: "#5a6a78", sepatu: "#6a4a2a" },
    aksesori({ KP, R, mesh }) { jilbab(KP, R, mesh, "#f4f0e8", "#d8d0c0"); }
  });

  // ======================= NENEK JONI (versi muda, 1994): jilbab hijau zaitun, gamis merah bata bermotif bunga kecil putih =======================
  Rig3D.TOKOH.nenek_joni = Object.assign({}, Rig3D.TOKOH.mak_ijah, {
    label: "Nenek Joni", warna: { kulit: "#C99A72", baju: "#a8442e", bajuGelap: "#7a2c1c", celana: "#a8442e", celanaGelap: "#7a2c1c", sepatu: "#5a3a22" },
    lukisBadan(c, W, H, vDari, Wr) { lukisKemeja(c, W, H, vDari, Wr, { dasar: Wr.baju, motif: motifBunga("#fff8ec", "#f2c84a", 60, 9), vDalam: 0.07, atas: 0.4 }); },
    lukisRok(c, W, H, Wr) { c.fillStyle = Wr.baju; c.fillRect(0, 0, W, H); motifBunga("#fff8ec", "#f2c84a", 90, 10)(c, W, H); c.fillStyle = "rgba(60,20,10,.35)"; c.fillRect(0, H - 26, W, 26); },
    aksesori({ KP, R, mesh }) { jilbab(KP, R, mesh, "#5a8a5e", "#b8d4b0"); }
  });

  // ======================= MBAH SUMI (nenek tanpa jilbab: rambut putih bersanggul, kebaya krem, kain batik) =======================
  const batikParang = (c, W, H) => { c.fillStyle = "#6a3a1e"; c.fillRect(0, 0, W, H); c.lineWidth = 14;
    for (let i = -H; i < W + H; i += 46) { c.strokeStyle = "#c8904a"; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); c.strokeStyle = "#3a1e0e"; c.lineWidth = 5; c.beginPath(); c.moveTo(i + 18, 0); c.lineTo(i + 18 + H, H); c.stroke(); c.lineWidth = 14; }
    c.fillStyle = "#e8c070"; for (let y = 10; y < H; y += 40) for (let x = 10; x < W; x += 46) { c.beginPath(); c.arc(x + y * 0.98 % 46, y, 4, 0, PI * 2); c.fill(); } };
  Rig3D.TOKOH.mbah_sumi = Object.assign({}, Rig3D.TOKOH.mak_ijah, {
    label: "Mbah Sumi", warna: { kulit: "#B8886A", baju: "#f2e6cc", bajuGelap: "#c8b896", celana: "#6a3a1e", celanaGelap: "#3a1e0e", sepatu: "#5a3a22" },
    ukuran: Object.assign({}, Rig3D.TOKOH.mak_ijah.ukuran, { lenganBaju: { panjang: 0.2, r: 0.056 } }),
    lukisBadan(c, W, H, vDari, Wr) { lukisKemeja(c, W, H, vDari, Wr, { dasar: Wr.baju, motif: motifBunga("#d88aa0", "#8a6a3a", 50, 8), vDalam: 0.12, atas: 0.4, kancing: "#c8a040" }); },
    lukisRok(c, W, H) { batikParang(c, W, H); },
    aksesori({ KP, R, mesh }) {
      const rm = new T3.MeshStandardMaterial({ color: lin("#e6e2da"), roughness: 0.7 }), gelap = new T3.MeshStandardMaterial({ color: lin("#b8b2a8"), roughness: 0.75 });
      const rb = mesh(new T3.SphereGeometry(R + 0.012, 56, 24, 0, PI * 2, 0, 1.25), rm, KP); rb.rotation.x = -0.42; rb.name = "rambut";   // rambut disisir ke belakang, dahi terbuka
      const kd = mesh(new T3.SphereGeometry(R * 0.38, 28, 20), rm, KP, 0, R * 0.25, -R * 1.05); kd.scale.set(1.15, 0.9, 0.85); kd.name = "konde";   // sanggul
      const ik = new T3.Mesh(new T3.TorusGeometry(R * 0.36, 0.008, 6, 32), gelap); ik.position.set(0, R * 0.25, -R * 0.82); KP.add(ik);
      const tusuk = mesh(new T3.CylinderGeometry(0.004, 0.004, R * 1.1, 6), new T3.MeshStandardMaterial({ color: lin("#c8a040"), roughness: 0.3, metalness: 0.7 }), KP, 0, R * 0.38, -R * 1.05); tusuk.rotation.z = 1.2;
      for (const sx of [1, -1]) { const k = mesh(new T3.SphereGeometry(0.012, 10, 8), new T3.MeshStandardMaterial({ color: lin("#f2c230"), roughness: 0.3, metalness: 0.8 }), KP, sx * R * 0.98, -R * 0.2, R * 0.05); k.name = "anting"; }
      // kerutan halus di dahi
      for (let i = 0; i < 2; i++) { const kr = new T3.Mesh(new T3.TorusGeometry(R * 0.45, 0.0025, 4, 24, 1.1), gelap); const d = new V(0, 0.55 + i * 0.1, 0.83).normalize().multiplyScalar(R + 0.001); kr.position.copy(d); kr.rotation.set(-0.6 - i * 0.1, 0, PI / 2 - 0.55); KP.add(kr); }
    }
  });

  // ======================= WARGA FIGURAN (variasi dari bentuk tokoh seri) =======================
  // tipe: "bapak" (bentuk Pak RT), "gendut" (bentuk Pak Darto), "ibu" (bentuk Mak Ijah). bawah: "celana" | "sarung" | "pendek"
  const motifKotak = (a, b) => (c, W, H) => { for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) { c.fillStyle = ((x + y) / 64) % 2 ? a : b; c.globalAlpha = 0.55; c.fillRect(x, y, 64, 64); } c.globalAlpha = 0.35; c.fillStyle = "#000"; for (let i = 0; i < W; i += 64) { c.fillRect(i + 28, 0, 8, H); c.fillRect(0, i + 28, W, 8); } c.globalAlpha = 1; };
  const motifGaris = (a) => (c, W, H) => { c.fillStyle = a; for (let y = 0; y < H; y += 36) c.fillRect(0, y, W, 12); };
  function rambutPendek(KP, R, mesh, warna) { const m = new T3.MeshStandardMaterial({ color: lin(warna || "#1a1612"), roughness: 0.85 }); const r = mesh(new T3.SphereGeometry(R + 0.008, 48, 20, 0, PI * 2, 0, 1.15), m, KP); r.rotation.x = -0.3; return r; }
  // rambut wanita tanpa jilbab: tudung belakang+samping (bukaan wajah seperti jilbab) + poni; gaya: "kuncir" | "sanggul" | "panjang"
  function rambutWanita(KP, R, mesh, warna, gaya, ikat) {
    const m = new T3.MeshStandardMaterial({ color: lin(warna || "#1a1410"), roughness: 0.55, side: T3.DoubleSide }), g = new T3.Group(); g.name = "rambut"; KP.add(g); const r = R + 0.012;
    mesh(new T3.SphereGeometry(r, 56, 30, PI / 2 + 0.95, PI * 2 - 1.9, 0, 1.95), m, g);          // belakang + samping sampai bawah telinga
    mesh(new T3.SphereGeometry(r + 0.003, 32, 12, PI / 2 - 1.0, 2.0, 0, 0.86), m, g);             // poni / garis rambut dahi
    const im = new T3.MeshStandardMaterial({ color: lin(ikat || "#e83a6a"), roughness: 0.5 });
    if (gaya === "kuncir") {   // kuncir kuda: pangkal di belakang atas, ekor menjuntai
      mesh(new T3.SphereGeometry(R * 0.2, 16, 12), m, g, 0, R * 0.42, -R * 1.0);
      const ek = mesh(new T3.SphereGeometry(1, 20, 14), m, g, 0, -R * 0.05, -R * 1.2); ek.scale.set(R * 0.19, R * 0.58, R * 0.19); ek.rotation.x = 0.3;
      const ik = mesh(new T3.TorusGeometry(R * 0.15, 0.012, 6, 20), im, g, 0, R * 0.36, -R * 1.08); ik.rotation.x = 1.2;
    } else if (gaya === "sanggul") {   // sanggul + jepit
      const kd = mesh(new T3.SphereGeometry(R * 0.36, 24, 18), m, g, 0, R * 0.2, -R * 1.04); kd.scale.set(1.15, 0.9, 0.85);
      const jp = mesh(new T3.BoxGeometry(R * 0.5, 0.018, 0.02), im, g, 0, R * 0.42, -R * 0.98); jp.rotation.z = 0.35;
    } else if (gaya === "panjang") {   // tergerai panjang melewati bahu: tirai belakang + 2 helai depan membingkai wajah sampai dada
      const bl = mesh(new T3.SphereGeometry(1, 28, 18), m, g, 0, -R * 1.05, -R * 0.58); bl.scale.set(R * 0.98, R * 1.5, R * 0.5);
      for (const sx of [1, -1]) {
        const hl = mesh(new T3.SphereGeometry(1, 18, 14), m, g, sx * R * 0.92, -R * 1.0, R * 0.02); hl.scale.set(R * 0.17, R * 0.98, R * 0.16); hl.rotation.z = sx * 0.08;
        const uj = mesh(new T3.SphereGeometry(1, 14, 10), m, g, sx * R * 0.86, -R * 1.9, R * 0.1); uj.scale.set(R * 0.13, R * 0.18, R * 0.12);   // ujung sedikit melengkung ke depan
      }
    }
    return g;
  }
  function caping(KP, R, mesh) { const g = new T3.Group(); g.name = "topi"; KP.add(g); g.rotation.x = -0.12; const m = new T3.MeshStandardMaterial({ color: lin("#d8b46a"), roughness: 0.9, side: T3.DoubleSide });
    mesh(new T3.ConeGeometry(0.46, 0.2, 40, 1, true), m, g, 0, R * 0.78 + 0.08, 0); const t = new T3.Mesh(new T3.TorusGeometry(0.455, 0.008, 6, 48), new T3.MeshStandardMaterial({ color: lin("#8a6a3a"), roughness: 0.8 })); t.rotation.x = PI / 2; t.position.y = R * 0.78 - 0.02; g.add(t); return g; }
  function topiBaseball(KP, R, mesh, warna) { const g = new T3.Group(); g.name = "topi"; KP.add(g); g.rotation.x = -0.12; const m = new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.7 });
    mesh(new T3.SphereGeometry(R + 0.012, 40, 16, 0, PI * 2, 0, 1.1), m, g); const v = mesh(new T3.CylinderGeometry(0.16, 0.16, 0.012, 32, 1, false, -0.9, 1.8), m, g, 0, R * 0.45, R * 0.82); v.rotation.x = 0.12; return g; }
  function peciPutih(KP, R, mesh) { const m = new T3.MeshStandardMaterial({ color: lin("#f4f2ea"), roughness: 0.8 }); const p = mesh(new T3.SphereGeometry(R + 0.012, 40, 14, 0, PI * 2, 0, 0.72), m, KP); p.name = "peci"; return p; }

  function warga(nama, o) {
    const dasar = { bapak: Rig3D.TOKOH.pak_rt, gendut: Rig3D.TOKOH.pak_darto, ibu: Rig3D.TOKOH.mak_ijah }[o.tipe];
    const U = JSON.parse(JSON.stringify(dasar.ukuran));
    const Wr = { kulit: o.kulit, baju: o.baju, bajuGelap: o.bajuGelap || "#333", celana: o.celana || "#333", celanaGelap: o.celanaGelap || "#222", sepatu: o.sepatu || "#3a2a1a" };
    if (o.tipe !== "ibu") {
      if (o.bawah === "sarung") { delete U.rCelana; delete U.celanaPenuh; U.lapis = {}; U.rok = { panjang: U.pinggul - 0.17, rAtas: o.tipe === "gendut" ? 0.2 : 0.155, rBawah: o.tipe === "gendut" ? 0.24 : 0.2, dalam: 0.8 }; }
      else if (o.bawah === "pendek") { delete U.celanaPenuh; U.lapis = {}; U.celanaPanjang = 0.16; }
      else U.lapis = { paha: o.celana, betis: o.celana };
    }
    if (o.tipe === "ibu" && o.bawah === "celana") { U.rok = { panjang: o.panjangAtasan || 0.15, rAtas: 0.198, rBawah: 0.208, dalam: 0.86 }; U.lapis = { paha: o.celana, betis: o.celana }; U.celanaPenuh = true; U.sabuk = null; }   // wanita bercelana: atasan DIKELUARKAN (ujung baju melebar menutupi pinggul), tidak dimasukkan
    U.kepalaR = o.kepalaR || U.kepalaR;
    Rig3D.TOKOH[nama] = {
      label: nama, warna: Wr, ukuran: U,
      lukisBadan(c, W, H, vDari, Wr2) { lukisKemeja(c, W, H, vDari, Wr2, { dasar: o.baju, motif: o.motif, vDalam: o.kaos ? 0.035 : 0.08, atas: o.tipe === "ibu" ? 0.4 : 0.42, kancing: o.kaos ? null : "#f0e8d0", kerah: o.kaos ? null : o.bajuGelap, ekstra: o.ekstra, celana: (o.tipe === "ibu" && o.bawah !== "celana") || o.bawah === "sarung" ? null : o.celana }); },
      lukisRok: o.bawah === "celana" ? (c, W, H) => { c.fillStyle = o.baju; c.fillRect(0, 0, W, H); if (o.motif) o.motif(c, W, H); c.fillStyle = o.bajuGelap || "#333"; c.fillRect(0, H - 50, W, 50); c.fillRect(0, 0, W, 50); } : o.bawah === "sarung" ? (c, W, H) => { c.fillStyle = o.celana; c.fillRect(0, 0, W, H); motifKotak(o.celanaGelap, "#ffffff")(c, W, H); } : o.tipe === "ibu" ? (c, W, H) => { c.fillStyle = o.rok || o.baju; c.fillRect(0, 0, W, H); if (o.rok) { c.fillStyle = "rgba(0,0,0,.18)"; for (let x = 0; x < W; x += 48) c.fillRect(x, 0, 5, H); } else if (o.motif) o.motif(c, W, H); } : undefined,   // o.rok: warna rok beda dari atasan (seragam sekolah), lipit tipis
      aksesori({ KP, R, M, mesh }) {
        // 16 Des: wajah khas per tokoh. o.wajah = { pipi 0..1 (tembam), dagu 0..1 (lancip/menonjol), gelambir 0..1 (dagu berlipat), hidung [sx,sy,sz] pengali, tulangPipi 0..1 }
        if (o.wajah) { const Wj = o.wajah, B = [];   // tonjolan halus (gauss) di permukaan kepala: [arah, sigma, tinggi (x R)]
          const tb = (d, sg, a) => B.push([new V(...d).normalize(), sg, a]);
          if (Wj.pipi) for (const sx of [1, -1]) tb([sx * 0.62, -0.4, 0.68], 0.3, 0.085 * Wj.pipi);
          if (Wj.gelambir) tb([0, -0.93, 0.36], 0.3, 0.075 * Wj.gelambir);
          if (Wj.dagu) tb([0, -0.8, 0.6], 0.2, 0.065 * Wj.dagu);
          if (Wj.tulangPipi) for (const sx of [1, -1]) { tb([sx * 0.72, -0.04, 0.69], 0.17, 0.04 * Wj.tulangPipi); tb([sx * 0.6, -0.56, 0.57], 0.2, -0.045 * Wj.tulangPipi); }
          const f = (n) => { let h = 0; for (const [c, sg, a] of B) { const d2 = n.distanceToSquared(c); h += a * Math.exp(-d2 / (2 * sg * sg)); } return h; };
          const n = new V(); KP.children.forEach((c) => { const g = c.geometry; if (!c.isMesh || !g || g.type !== "SphereGeometry" || c.position.lengthSq() > 1e-8) return; const r0 = g.parameters.radius; if (Math.abs(r0 - R) > 0.003) return;
            const p = g.attributes.position; for (let v = 0; v < p.count; v++) { n.set(p.getX(v), p.getY(v), p.getZ(v)); const L = n.length(); n.divideScalar(L); const k = 1 + f(n) * R / r0; p.setXYZ(v, n.x * L * k, n.y * L * k, n.z * L * k); } p.needsUpdate = true; g.computeVertexNormals(); });
          if (Wj.hidung) KP.children.forEach((c) => { if (c.isMesh && Math.abs(c.position.z - R * 0.985) < 1e-4 && Math.abs(c.position.y + 0.025) < 1e-4) { c.scale.x *= Wj.hidung[0]; c.scale.y *= Wj.hidung[1]; c.scale.z *= Wj.hidung[2]; c.position.z += (Wj.hidung[2] - 1) * 0.012; } }); }
        if (o.tipe === "ibu" && o.rambutW) rambutWanita(KP, R, mesh, o.rambutW, o.gaya, o.ikat);   // wanita tanpa jilbab (beda siluet dari Mak Ijah)
        else if (o.tipe === "ibu") jilbab(KP, R, mesh, o.jilbab, "#ffffff");
        else { rambutPendek(KP, R, mesh, o.rambut); if (o.topi === "caping") caping(KP, R, mesh); else if (o.topi === "baseball") topiBaseball(KP, R, mesh, o.topiWarna); else if (o.topi === "peciPutih") peciPutih(KP, R, mesh); }
        if (o.kumis) { const km = new T3.MeshStandardMaterial({ color: lin(o.kumis), roughness: 0.85 }); for (const sx of [1, -1]) { const d = new V(sx * 0.13, -0.2, 0.97).normalize().multiplyScalar(R + 0.006); const k = mesh(new T3.SphereGeometry(1, 16, 10), km, KP, d.x, d.y, d.z); k.scale.set(0.045, 0.014, 0.018); k.rotation.set(0, sx * 0.25, sx * -0.25); } }
      }
    };
  }
  const WARGA = [
    ["warga_caping", { tipe: "bapak", kulit: "#A86A40", baju: "#3a9a5a", bajuGelap: "#1f6a3a", kaos: true, celana: "#5a4a3a", celanaGelap: "#3a2e22", topi: "caping", kumis: "#2a2018" }],
    ["warga_ibu_biru", { tipe: "ibu", kulit: "#C89068", baju: "#e8a03a", jilbab: "#3ab0a0", motif: motifBunga("#fff4c0", "#c86a1a", 70, 13) }],
    ["warga_peci", { tipe: "bapak", kulit: "#B88058", baju: "#3a6ab8", bajuGelap: "#22447a", motif: motifKotak("#2a4a8a", "#8ab0e8"), celana: "#1e1e24", rambut: "#1a1612" }],
    ["warga_pemuda", { tipe: "bapak", kulit: "#C89068", baju: "#c83a3a", bajuGelap: "#8a2020", kaos: true, celana: "#2a4a7a", celanaGelap: "#1a3050" }],
    ["warga_ibu_ungu", { tipe: "ibu", kulit: "#B88058", baju: "#3aa86a", jilbab: "#8a4ad8", motif: motifBunga("#ffffff", "#ffd21a", 60, 12) }],
    ["warga_sarung", { tipe: "gendut", kulit: "#A87048", baju: "#eeeeea", bajuGelap: "#aaaaaa", kaos: true, motif: motifGaris("#9ab0c8"), bawah: "sarung", celana: "#2a5aa8", celanaGelap: "#1a3a78", kumis: "#2a2018" }],
    ["warga_topi", { tipe: "bapak", kulit: "#D8A078", baju: "#ffd21a", bajuGelap: "#c8a010", kaos: true, bawah: "pendek", celana: "#7a7a82", celanaGelap: "#55555c", topi: "baseball", topiWarna: "#e83a3a" }],
    ["warga_ibu_coklat", { tipe: "ibu", kulit: "#C89068", baju: "#f28aa8", jilbab: "#8a5a3a", motif: motifBunga("#ffffff", "#e83a6a", 60, 12) }],
    ["warga_kakek", { tipe: "bapak", kulit: "#B8906A", baju: "#f4f2ea", bajuGelap: "#c8c4b8", bawah: "sarung", celana: "#2a8a5a", celanaGelap: "#1a5a3a", topi: "peciPutih", kumis: "#e8e4d8" }]
  ];
  WARGA.forEach(([n, o]) => warga(n, o));
  // MALING (figuran konten Sandal Masjid; tidak masuk Rig3D.WARGA agar tidak muncul acak di keramaian): kaos belang hitam-putih, topi hitam, kumis tipis
  warga("maling", { tipe: "bapak", kulit: "#A8784E", baju: "#f2f0ea", bajuGelap: "#1a1a1a", kaos: true, motif: motifGaris("#1a1a1a"), celana: "#22222a", celanaGelap: "#111116", topi: "baseball", topiWarna: "#1a1a1e", kumis: "#1a1410" });
  // WARGA WANITA TANPA JILBAB (masukan penonton 7 Des: jangan mirip Mak Ijah) — tidak masuk Rig3D.WARGA
  warga("warga_mbak_kuncir", { tipe: "ibu", kulit: "#C89068", baju: "#f28aa8", bajuGelap: "#c85a7a", kaos: true, motif: motifGaris("#fff4f8"), bawah: "celana", celana: "#2a4a7a", celanaGelap: "#1a3050", sepatu: "#f4f2ea", rambutW: "#1a1410", gaya: "panjang", ikat: "#ffd21a" });   // kaos pink + jeans Rig3D.TOKOH.warga_mbak_kuncir.label = "Mbak Rambut Panjang";
  warga("warga_bu_sanggul", { tipe: "ibu", kulit: "#B88058", baju: "#e8783a", motif: motifBunga("#fff4c0", "#a03a10", 70, 12), rambutW: "#2a1a12", gaya: "sanggul", ikat: "#f2c230" }); Rig3D.TOKOH.warga_bu_sanggul.label = "Bu Sanggul";
  // UJANG & PAK WIRYO (konten Panci Sakti; tidak masuk Rig3D.WARGA)
  warga("ujang", { tipe: "bapak", kulit: "#C08A60", baju: "#f4f2ea", bajuGelap: "#c8c4b8", kaos: true, celana: "#2a4a7a", celanaGelap: "#1a3050", rambut: "#141210" }); Rig3D.TOKOH.ujang.label = "Ujang";
  warga("pak_wiryo", { tipe: "bapak", kulit: "#C89470", baju: "#9cc4e8", bajuGelap: "#5a8ab8", celana: "#3a3a44", celanaGelap: "#24242c", rambut: "#6a6a70" });
  { const Dw = Rig3D.TOKOH.pak_wiryo, aks = Dw.aksesori; Dw.label = "Pak Wiryo";
    Dw.aksesori = (a) => { aks(a); const { KP, R, mesh } = a, kc = new T3.MeshStandardMaterial({ color: lin("#3a2a1a"), roughness: 0.35 }), g = new T3.Group(); g.name = "kacamata"; KP.add(g);
      for (const sx of [1, -1]) { const d = new V(sx * 0.34, 0.13, 0.93).normalize(), t = mesh(new T3.TorusGeometry(0.068, 0.006, 8, 36), kc, g, d.x * (R + 0.022), d.y * (R + 0.022), d.z * (R + 0.022)); t.quaternion.setFromUnitVectors(new V(0, 0, 1), d); t.castShadow = false; }
      const j = mesh(new T3.CylinderGeometry(0.005, 0.005, 0.06, 8), kc, g, 0, 0.045, R + 0.018); j.rotation.z = PI / 2; j.castShadow = false; }; }
  // BANG UDIN (konten Ayam Pink): penjual sate, kaos belang merah-putih, kumis tebal, sarung
  warga("bang_udin", { tipe: "bapak", kulit: "#B07A50", baju: "#f6f2ea", bajuGelap: "#c8201a", kaos: true, motif: motifGaris("#d8281e"), celana: "#22222a", celanaGelap: "#111116", topi: "peciPutih", kumis: "#141010" }); Rig3D.TOKOH.bang_udin.label = "Bang Udin";
  // KONTEN BAN KEMPES (8 Des 2026; tidak masuk Rig3D.WARGA)
  // si sopir ban kempes ("dia"): kalem, kaos hijau zaitun + handuk kecil di leher, topi biru dongker, jeans pudar
  warga("sopir_kempes", { tipe: "bapak", kulit: "#B07A50", baju: "#6a7a3a", bajuGelap: "#4a5826", kaos: true, celana: "#5a6a8a", celanaGelap: "#3a4a6a", topi: "baseball", topiWarna: "#22385e", rambut: "#141210" });
  { const D = Rig3D.TOKOH.sopir_kempes, aks = D.aksesori; D.label = "Sopir Ban Kempes";
    D.aksesori = (a) => { aks(a); const { J, mesh } = a; if (!J || !J.dada) return; const hd = new T3.MeshStandardMaterial({ color: lin("#f4f2ea"), roughness: 0.95 }), g = new T3.Group(); g.name = "handuk"; J.dada.add(g);
      const y0 = J.leher.position.y - 0.02; const k = mesh(new T3.TorusGeometry(0.1, 0.028, 8, 24, PI * 1.25), hd, g, 0, y0, 0.0); k.rotation.set(PI / 2 + 0.25, 0, PI * 0.375 + PI);
      const uj = mesh(new T3.BoxGeometry(0.07, 0.16, 0.02), hd, g, 0.085, y0 - 0.1, 0.085); uj.rotation.z = 0.12; }; }
  // Pak Darmin: sopir senior bangga, kemeja polos hitam + celana krem, kumis tebal, rambut cepak hitam
  warga("pak_darmin", { tipe: "bapak", kulit: "#A87048", baju: "#2a2a30", bajuGelap: "#141418", celana: "#a8906a", celanaGelap: "#7a6648", rambut: "#2a2624", kumis: "#2a2420" });
  Rig3D.TOKOH.pak_darmin.label = "Pak Darmin";
  // tukang tambal ban: pemuda, kaos abu bernoda oli, celana pendek, topi merah dibalik
  warga("tukang_tambal", { tipe: "bapak", kulit: "#C08A60", baju: "#9a9aa0", bajuGelap: "#6a6a70", kaos: true, bawah: "pendek", celana: "#2a2a30", celanaGelap: "#16161c", topi: "baseball", topiWarna: "#c8281e",
    motif: (c, W, H) => { for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(30,26,22,${0.25 + rnd() * 0.3})`; c.beginPath(); c.ellipse(rnd() * W, H * 0.45 + rnd() * H * 0.5, 6 + rnd() * 18, 4 + rnd() * 10, rnd() * 3, 0, PI * 2); c.fill(); } } });
  Rig3D.TOKOH.tukang_tambal.label = "Tukang Tambal Ban";
  { const D = Rig3D.TOKOH.tukang_tambal, aks = D.aksesori; D.aksesori = (a) => { aks(a); const tp = a.KP.getObjectByName("topi"); if (tp) tp.rotation.y = PI; }; }
  // KONTEN SELIMUT PANCI (9 Des 2026; tidak masuk Rig3D.WARGA). Remaja ±17 th = bentuk Pak RT skala 0,93 + kepala sedikit besar
  function remaja(nama, o, label) { warga(nama, Object.assign({ tipe: "bapak", kaos: true, kepalaR: 0.29 }, o)); const D = Rig3D.TOKOH[nama]; D.skala = 0.93; D.ukuran.mataR = 0.058; D.label = label; }
  // "dia" (anak kos selimut): kalem, kaos biru muda polos, celana training abu, rambut rapi
  remaja("anak_kos", { kulit: "#C08A60", baju: "#8ec4e8", bajuGelap: "#5a94bc", celana: "#5a5a66", celanaGelap: "#3a3a44", sepatu: "#2a2a30", rambut: "#141210" }, "Anak Kos (dia)");
  // Riko: teman sekos boros, kaos merah bergaris putih, celana pendek hitam, rambut jabrik
  remaja("riko", { kulit: "#B07A50", baju: "#d8342a", bajuGelap: "#9a1e18", motif: motifGaris("#f4efe6"), bawah: "pendek", celana: "#22222a", celanaGelap: "#111116", sepatu: "#e8e4dc", rambut: "#1a1410" }, "Riko");
  { const D = Rig3D.TOKOH.riko, aks = D.aksesori; D.aksesori = (a) => { aks(a); const { KP, R, mesh } = a, m = new T3.MeshStandardMaterial({ color: lin("#1a1410"), roughness: 0.8 }), g = new T3.Group(); g.name = "jabrik"; KP.add(g);
      for (let i = 0; i < 9; i++) { const u = -0.9 + (i % 5) * 0.45, w = i < 5 ? 0.55 : 0.85, d = new V(Math.sin(u) * Math.sin(w), Math.cos(w), Math.cos(u) * Math.sin(w) * 0.6 - 0.2).normalize(); const c = mesh(new T3.ConeGeometry(R * 0.16, R * 0.42, 6), m, g, d.x * R * 0.95, d.y * R * 0.95, d.z * R * 0.95); c.quaternion.setFromUnitVectors(new V(0, 1, 0), d); } }; }
  // Bu Kos: daster ungu bermotif bunga, rambut pendek bergelombang dengan rol rambut warna-warni
  warga("bu_kos", { tipe: "ibu", kulit: "#C49070", baju: "#8a4ab8", bajuGelap: "#5e2e88", motif: motifBunga("#ffe8f4", "#ffd21a", 60, 12), rambutW: "#2a1a14", gaya: "kuncir", ikat: "#e83a6a", sepatu: "#c8504a" });
  { const D = Rig3D.TOKOH.bu_kos, aks = D.aksesori; D.label = "Bu Kos"; D.aksesori = (a) => { aks(a); const { KP, R, mesh } = a, g = new T3.Group(); g.name = "rol"; KP.add(g);
      ["#ff7aa8", "#7ad0ff", "#ffd21a", "#8ae07a", "#ff7aa8", "#7ad0ff"].forEach((w, i) => { const u = -0.75 + (i % 3) * 0.75, v = i < 3 ? 0.45 : 0.95, d = new V(Math.sin(u) * Math.sin(v), Math.cos(v), Math.cos(u) * Math.sin(v) * 0.5 - 0.35).normalize();
        const r = mesh(new T3.CylinderGeometry(R * 0.13, R * 0.13, R * 0.42, 14), new T3.MeshStandardMaterial({ color: lin(w), roughness: 0.5 }), g, d.x * (R + 0.03), d.y * (R + 0.03), d.z * (R + 0.03)); r.rotation.set(0, u, PI / 2); }); }; }
  // agen gas: bapak 40-an, kaos hijau tua, topi hijau, kumis, celana kerja coklat
  warga("agen_gas", { tipe: "bapak", kulit: "#A87048", baju: "#1f7a3a", bajuGelap: "#145226", kaos: true, celana: "#6a5a44", celanaGelap: "#4a3e2e", topi: "baseball", topiWarna: "#1f7a3a", rambut: "#1a1612", kumis: "#1a1410" });
  Rig3D.TOKOH.agen_gas.label = "Agen Gas";
  // ANAK-ANAK KAMPUNG (konten Mangga Gratis; tidak masuk Rig3D.WARGA): bentuk Pak RT diperkecil (skala 0.68), kepala & mata lebih besar, kaos + celana pendek
  function anak(nama, o) {
    warga(nama, Object.assign({ tipe: "bapak", kaos: true, bawah: "pendek", kepalaR: 0.31 }, o));
    const D = Rig3D.TOKOH[nama]; D.skala = 0.68; D.ukuran.mataR = 0.062; D.ukuran.leherR = 0.045; D.label = o.label || nama;
  }
  anak("anak_ketua", { label: "Anak (ketua)", kulit: "#B87850", baju: "#e8403a", bajuGelap: "#a02418", celana: "#2a4a7a", celanaGelap: "#1a3050", rambut: "#141210" });
  anak("anak_topi", { label: "Anak (topi)", kulit: "#C89068", baju: "#ffd21a", bajuGelap: "#c8a010", celana: "#5a5a62", celanaGelap: "#3a3a42", topi: "baseball", topiWarna: "#2a8ad8" });
  anak("anak_biru", { label: "Anak (biru)", kulit: "#A86A40", baju: "#3ab0e8", bajuGelap: "#1a7ab0", motif: motifGaris("#ffffff"), celana: "#2a2a30", celanaGelap: "#16161c" });
  anak("anak_hijau", { label: "Anak (hijau)", kulit: "#C89068", baju: "#3aa86a", bajuGelap: "#1f6a3a", celana: "#8a5a3a", celanaGelap: "#5a3a22" });
  anak("anak_oranye", { label: "Anak (oranye)", kulit: "#B88058", baju: "#f28a2a", bajuGelap: "#b85a10", celana: "#2a4a7a", celanaGelap: "#1a3050", rambut: "#2a1a10" });
  // anak berseragam SD (konten Helm Maling): kemeja putih, celana merah
  anak("anak_sd1", { label: "Anak SD (putra)", kulit: "#B88058", baju: "#f6f6f2", bajuGelap: "#c8c8c0", celana: "#c8201a", celanaGelap: "#8a1410", rambut: "#141210" });
  anak("anak_sd2", { label: "Anak SD (topi)", kulit: "#C89068", baju: "#f6f6f2", bajuGelap: "#c8c8c0", celana: "#c8201a", celanaGelap: "#8a1410", topi: "baseball", topiWarna: "#c8201a" });
  // KONTEN MENU UMPAN (13 Des 2026; tidak masuk Rig3D.WARGA)
  //   Laras: siswi SMP (bentuk Mak Ijah skala 0,82, kepala & mata besar), kemeja putih kerah biru tua, rok biru tua panjang, rambut kuncir ikat kuning
  warga("laras", { tipe: "ibu", kulit: "#C08A62", baju: "#f6f6f2", bajuGelap: "#1e3a6e", rok: "#1e3a6e", rambutW: "#16110e", gaya: "kuncir", ikat: "#ffd21a", sepatu: "#1a1a1e", kepalaR: 0.3 });
  { const D = Rig3D.TOKOH.laras; D.skala = 0.86; D.ukuran.mataR = 0.06; D.label = "Laras"; }
  //   Bapak Laras: penjual es (bentuk Pak RT), kaos oblong abu lusuh, handuk kecil di bahu (lewat warna kerah), celana kain coklat, kumis
  warga("pak_es", { tipe: "bapak", kulit: "#A8704A", baju: "#9aa0a8", bajuGelap: "#6a7078", kaos: true, celana: "#6a4a32", celanaGelap: "#4a3222", rambut: "#2a2420", kumis: "#2a2018", sepatu: "#3a2a1a" });
  Rig3D.TOKOH.pak_es.label = "Bapak";
  //   Bang Ucok: penjual es seberang (bentuk Pak Darto), kaos biru cerah bergaris, celana pendek, topi baseball kuning
  warga("bang_ucok", { tipe: "gendut", kulit: "#B07850", baju: "#2a8ad8", bajuGelap: "#1a5a9a", kaos: true, motif: motifGaris("#bfe0ff"), bawah: "pendek", celana: "#2a2a30", celanaGelap: "#16161c", topi: "baseball", topiWarna: "#ffd21a", kumis: "#1a1410", sepatu: "#e8e4dc" });
  Rig3D.TOKOH.bang_ucok.label = "Bang Ucok";
  // --- Layangan Sawah (14 Des 2026) ---
  remaja("raka", { kulit: "#B87C52", baju: "#1fa89a", bajuGelap: "#13786e", bawah: "pendek", celana: "#3a3a44", celanaGelap: "#24242c", sepatu: "#2a2a30", rambut: "#141010" }, "Raka");
  warga("mbah_karto", { tipe: "bapak", kulit: "#B08462", baju: "#8a6440", bajuGelap: "#5a3e24", motif: motifGaris("#5e4228"), bawah: "sarung", celana: "#3a5a7a", celanaGelap: "#243a52", rambut: "#e4e0d6", kumis: "#ece8de", sepatu: "#5a3a22" });
  Rig3D.TOKOH.mbah_karto.label = "Mbah";
  warga("bang_juki", { tipe: "bapak", kulit: "#B07A50", baju: "#e8701e", bajuGelap: "#a84a10", motif: motifKotak("#b84a10", "#ffb060"), celana: "#22222a", celanaGelap: "#111116", rambut: "#0e0c0a", kumis: "#0e0c0a", sepatu: "#1a1a1e" });
  { const D = Rig3D.TOKOH.bang_juki, aks = D.aksesori; D.label = "Bang Juki";
    D.aksesori = (a) => { aks(a); const { J } = a; if (!J || !J.dada) return;   // kalung emas tebal (juragan)
      const kl = new T3.Mesh(new T3.TorusGeometry(0.095, 0.009, 8, 40, PI * 1.1), new T3.MeshStandardMaterial({ color: lin("#f2c230"), roughness: 0.25, metalness: 0.9 }));
      kl.position.set(0, J.leher.position.y - 0.05, 0.07); kl.rotation.set(0.25, 0, PI + (PI * 0.95 - PI * 1.1) / 2 + PI * 0.03); J.dada.add(kl); }; }
  // --- Temen Ambis vs Temen Nakal (15 Des 2026; tidak masuk Rig3D.WARGA) ---
  //   kacamataBaca(a, warna): bingkai bundar tipis di depan mata (dipakai Dimas & dosen; sama dengan Pak Wiryo)
  function kacamataBaca(a, warna) { const { KP, R, mesh } = a, kc = new T3.MeshStandardMaterial({ color: lin(warna || "#1a1a1e"), roughness: 0.35 }), g = new T3.Group(); g.name = "kacamata"; KP.add(g);
    for (const sx of [1, -1]) { const d = new V(sx * 0.34, 0.13, 0.93).normalize(), t = mesh(new T3.TorusGeometry(0.07, 0.007, 8, 36), kc, g, d.x * (R + 0.022), d.y * (R + 0.022), d.z * (R + 0.022)); t.quaternion.setFromUnitVectors(new V(0, 0, 1), d); t.castShadow = false; }
    const j = mesh(new T3.CylinderGeometry(0.005, 0.005, 0.06, 8), kc, g, 0, 0.045, R + 0.018); j.rotation.z = PI / 2; j.castShadow = false; }
  function mahasiswa(nama, o, label) { warga(nama, Object.assign({ tipe: "bapak", kepalaR: 0.285 }, o)); const D = Rig3D.TOKOH[nama]; D.skala = 0.97; D.ukuran.mataR = 0.056; D.label = label; return D; }
  //   Bayu (narator): kemeja flanel kotak biru-merah terbuka di atas kaos abu, jeans, rambut agak gondrong berantakan
  mahasiswa("bayu", { kulit: "#B98058", baju: "#2a4e8a", bajuGelap: "#a8282a", motif: motifKotak("#a8282a", "#1a2e5a"), celana: "#3a4e72", celanaGelap: "#26344e", sepatu: "#2a2a30", rambut: "#16110e" }, "Bayu");
  { const D = Rig3D.TOKOH.bayu, aks = D.aksesori; D.aksesori = (a) => { aks(a); const { KP, R, mesh } = a, m = new T3.MeshStandardMaterial({ color: lin("#16110e"), roughness: 0.85 }), g = new T3.Group(); g.name = "poni"; KP.add(g);
      for (let i = 0; i < 5; i++) { const u = -0.5 + i * 0.25, d = new V(Math.sin(u) * 0.8, 0.62, 0.55).normalize(); const c = mesh(new T3.SphereGeometry(1, 12, 8), m, g, d.x * R * 0.98, d.y * R * 0.98, d.z * R * 0.98); c.scale.set(R * 0.2, R * 0.11, R * 0.16); c.rotation.set(0.5, u, (i - 2) * 0.25); } }; }
  //   Dimas (ambis): kemeja putih rapi berkancing, celana bahan abu tua, kacamata, rambut belah samping klimis
  mahasiswa("dimas", { kulit: "#C8946C", baju: "#f6f6f2", bajuGelap: "#cfd4dc", celana: "#3a3e48", celanaGelap: "#24272e", sepatu: "#1a1a1e", rambut: "#0e0c0a" }, "Dimas");
  { const D = Rig3D.TOKOH.dimas, aks = D.aksesori; D.aksesori = (a) => { aks(a); kacamataBaca(a, "#1a1a1e"); const { KP, R, mesh } = a, m = new T3.MeshStandardMaterial({ color: lin("#0e0c0a"), roughness: 0.4 });
      const b = mesh(new T3.SphereGeometry(1, 20, 12), m, KP, R * 0.25, R * 0.8, R * 0.38); b.scale.set(R * 0.62, R * 0.2, R * 0.42); b.rotation.set(0.35, 0, -0.2); }; }   // jambul belah samping
  //   Dosen: bapak 50-an, kemeja batik coklat, celana kain hitam, kacamata, rambut beruban
  warga("dosen", { tipe: "bapak", kulit: "#B88A64", baju: "#8a5226", bajuGelap: "#5a3216", motif: motifBatik, celana: "#22222a", celanaGelap: "#111116", rambut: "#9a9aa0", kumis: "#8a8a90", sepatu: "#141414" });
  { const D = Rig3D.TOKOH.dosen, aks = D.aksesori; D.label = "Dosen"; D.aksesori = (a) => { aks(a); kacamataBaca(a, "#3a2a1a"); }; }
  // JONI KE MASJID (varian joni: baju koko putih lengan pendek + sarung kotak biru; wajah & tubuh sama). Butuh joni3d.js dimuat sebelum file ini.
  const J0 = Rig3D.TOKOH.joni;
  if (J0) {
    const U = JSON.parse(JSON.stringify(J0.ukuran)); delete U.rCelana; U.lapis = {};
    U.rok = { panjang: U.pinggul - 0.17, rAtas: 0.15, rBawah: 0.19, dalam: 0.8 }; U.lenganBaju = { panjang: 0.12, r: 0.054 };
    Rig3D.TOKOH.joni_masjid = Object.assign({}, J0, {
      label: "Joni (ke masjid)", ukuran: U,
      warna: Object.assign({}, J0.warna, { baju: "#f4f2ea", bajuGelap: "#c8c4b8", celana: "#2a6a8a", celanaGelap: "#1a4a6a" }),
      sekunder: J0.sekunder.filter((x) => !/^celana/.test(x.nama)),
      lukisBadan(c, W, H, vDari, Wr) { lukisKemeja(c, W, H, vDari, Wr, { dasar: "#f4f2ea", vDalam: 0.07, atas: 0.42, kancing: "#c8a060", kerah: "#2a8a5a", celana: null }); },
      lukisRok(c, W, H) { c.fillStyle = "#2a6a8a"; c.fillRect(0, 0, W, H); motifKotak("#1a3a5a", "#ffffff")(c, W, H); }
    });
  }
  // ======================= MIRIP MANTAN (15 Des 2026; tidak masuk Rig3D.WARGA) =======================
  //   seragam batik kantor biru (dipakai Bu Rina, Mas Dodi, pegawai latar: lelucon "Ini seragam" butuh motif SAMA PERSIS)
  const motifSeragam = (c, W, H) => { for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) { const dx = ((y / 64) % 2) * 32, cx = x + dx, cy = y;
      c.fillStyle = "#f4ecd2"; for (let a = 0; a < 4; a++) { c.save(); c.translate(cx, cy); c.rotate(a * PI / 2 + PI / 4); c.beginPath(); c.ellipse(0, -13, 7, 12, 0, 0, PI * 2); c.fill(); c.restore(); }
      c.fillStyle = "#e8b84a"; c.beginPath(); c.arc(cx, cy, 5, 0, PI * 2); c.fill(); c.strokeStyle = "rgba(244,236,210,.55)"; c.lineWidth = 3; c.beginPath(); c.arc(cx + 32, cy + 32, 10, 0, PI * 2); c.stroke(); } };
  const SERAGAM = { baju: "#2c5aa0", bajuGelap: "#1a3a72", motif: motifSeragam };
  //   Bu Rina: senior 15 tahun, jutek, rambut disanggul ketat, kacamata, seragam batik biru, rok hitam panjang
  warga("bu_rina", Object.assign({ tipe: "ibu", kulit: "#C08A64", rok: "#22222a", rambutW: "#16110e", gaya: "sanggul", ikat: "#8a6a3a", sepatu: "#1a1a1e" }, SERAGAM));
  { const D = Rig3D.TOKOH.bu_rina, aks = D.aksesori; D.label = "Bu Rina"; D.aksesori = (a) => { aks(a); kacamataBaca(a, "#5a1a2a"); const { KP, R, mesh } = a, em = new T3.MeshStandardMaterial({ color: lin("#f2c230"), roughness: 0.25, metalness: 0.9 }); for (const sx of [1, -1]) mesh(new T3.SphereGeometry(0.018, 12, 10), em, KP, sx * R * 0.99, -R * 0.28, R * 0.02); }; }   // anting emas kecil
  //   Bu Rina versi muda (hanya di foto lama): rambut tergerai, kaos kuning
  warga("bu_rina_muda", { tipe: "ibu", kulit: "#C08A64", baju: "#ffd23a", bajuGelap: "#d8a010", kaos: true, motif: null, bawah: "celana", celana: "#3a5a8a", celanaGelap: "#26406a", rambutW: "#16110e", gaya: "panjang", ikat: "#e83a6a" });
  Rig3D.TOKOH.bu_rina_muda.label = "Bu Rina (muda)";
  // ---------- LEMPAR KOIN ----------
  //   Sinta: pacar Joni, 20-an, rambut panjang tergerai, kaos lilac + celana jeans, sepatu putih
  warga("sinta", { tipe: "ibu", kulit: "#C99470", baju: "#b89ae0", bajuGelap: "#8a6ab8", kaos: true, motif: null, bawah: "celana", celana: "#3a5478", celanaGelap: "#26384e", sepatu: "#f2f0ea", rambutW: "#1a120e", gaya: "panjang", ikat: "#f2f0ea", kepalaR: 0.3 });
  Rig3D.TOKOH.sinta.label = "Sinta";
  //   Dimas (sahabat santai, BEDA dari "dimas" mahasiswa ambis): kaos hijau tua bergaris, celana pendek, sandal, rambut cepak
  mahasiswa("dimas_santai", { kulit: "#B07A52", baju: "#2f6a4a", bajuGelap: "#1e4a32", kaos: true, motif: motifGaris("#3f8a62"), bawah: "pendek", celana: "#6a6a72", celanaGelap: "#4a4a52", sepatu: "#3a2a1e", rambut: "#0e0c0a" }, "Dimas");
  //   Penjual warung tenda (figuran): bapak 50-an, kaos putih kusam, sarung, kumis, rambut beruban
  warga("penjual_warung", { tipe: "bapak", kulit: "#A8704A", baju: "#ecE6d8", bajuGelap: "#bab2a2", kaos: true, bawah: "sarung", celana: "#7a3a2a", celanaGelap: "#4e2418", rambut: "#7a7672", kumis: "#5a5652", sepatu: "#3a2a1e" });
  Rig3D.TOKOH.penjual_warung.label = "Penjual warung";
  //   Mas Dodi: rekan sebangku Bu Rina (pemilik gorengan), seragam sama, celana hitam
  warga("mas_dodi", Object.assign({ tipe: "bapak", kulit: "#B07A50", celana: "#22222a", celanaGelap: "#111116", sepatu: "#141414", rambut: "#141210" }, SERAGAM)); Rig3D.TOKOH.mas_dodi.label = "Mas Dodi";
  //   pegawai latar: seragam sama
  warga("pegawai_jilbab", Object.assign({ tipe: "ibu", kulit: "#C89068", rok: "#22222a", jilbab: "#f2efe6", sepatu: "#1a1a1e" }, SERAGAM)); Rig3D.TOKOH.pegawai_jilbab.label = "Pegawai (jilbab)";
  warga("pegawai_kumis", Object.assign({ tipe: "gendut", kulit: "#A87048", celana: "#22222a", celanaGelap: "#111116", sepatu: "#141414", rambut: "#1a1612", kumis: "#1a1410" }, SERAGAM)); Rig3D.TOKOH.pegawai_kumis.label = "Pegawai (kumis)";
  //   Pak Bos: bentuk Pak Darto, batik sutra marun-emas (beda dari seragam), rambut beruban, kumis
  warga("pak_bos", { tipe: "gendut", kulit: "#B88058", baju: "#7a1a22", bajuGelap: "#4a0e14", motif: motifBatik, celana: "#1e1e24", celanaGelap: "#101014", sepatu: "#0e0e0e", rambut: "#8a8a92", kumis: "#6a6a70" });
  Rig3D.TOKOH.pak_bos.label = "Pak Bos";
  // KETUK EMBER (16 Des): Dia (pemuda caping, kaus abu lusuh, celana pendek) · Pak Sarmin (gempal, singlet putih, sarung marun, kumis) · tukang galon (kaus biru, topi putih)
  warga("dia_caping", { tipe: "bapak", kulit: "#A86C44", baju: "#8c8a82", bajuGelap: "#62605a", kaos: true, bawah: "pendek", celana: "#4a4034", celanaGelap: "#302a22", topi: "caping", rambut: "#141210", sepatu: "#3a2a1e", wajah: { dagu: 1.5, tulangPipi: 0.6, hidung: [0.85, 0.9, 0.9] } }); Rig3D.TOKOH.dia_caping.label = "Dia (caping)";
  warga("pak_sarmin", { tipe: "gendut", kulit: "#A8704A", baju: "#f4f2ea", bajuGelap: "#cfcbc0", kaos: true, bawah: "sarung", celana: "#8a2a2a", celanaGelap: "#5a1a1a", rambut: "#1a1612", kumis: "#1a1410", sepatu: "#3a2a1e", wajah: { pipi: 1, gelambir: 1, hidung: [1.25, 1.15, 1.1] } }); Rig3D.TOKOH.pak_sarmin.label = "Pak Sarmin";
  warga("tukang_galon", { tipe: "bapak", kulit: "#B07A50", baju: "#2a6ac8", bajuGelap: "#1a4a8a", kaos: true, celana: "#2a2a30", celanaGelap: "#16161c", topi: "baseball", topiWarna: "#f2f0ea", rambut: "#141210", sepatu: "#1a1a1e", wajah: { tulangPipi: 1.5, dagu: 1.3, hidung: [0.85, 1.05, 1.6] } }); Rig3D.TOKOH.tukang_galon.label = "Tukang galon";
  // TELUR NGAMBANG (17 Des): Bagas (SMP, celemek hijau) · Bagas kecil (kenangan) · Juragan Kusno (gendut, handuk leher, kalkulator di saku) · Bu Ratmi (juragan kue, kacamata) · ibu Bagas (kurus, kerudung krem, daster)
  //   o.ekstra(c, W, H, row): lukisan tambahan di tekstur baju (depan = x 0 / W, row(y) = tinggi badan)
  const celemek = (warna, gelap) => (c, W, H, row) => { const a = row(0.36), b = row(-0.02), lb = W * 0.15;
    c.fillStyle = warna; for (const x0 of [0, W]) { c.beginPath(); c.moveTo(x0 - lb * 0.62, a); c.lineTo(x0 + lb * 0.62, a); c.lineTo(x0 + lb, row(0.2)); c.lineTo(x0 + lb, b); c.lineTo(x0 - lb, b); c.lineTo(x0 - lb, row(0.2)); c.closePath(); c.fill(); }
    c.strokeStyle = gelap; c.lineWidth = 7; for (const x0 of [0, W]) { c.beginPath(); c.moveTo(x0 - lb * 0.62, a); c.lineTo(x0 - lb * 0.5, row(0.47)); c.moveTo(x0 + lb * 0.62, a); c.lineTo(x0 + lb * 0.5, row(0.47)); c.stroke(); }   // tali leher
    c.lineWidth = 6; for (const xs of [W * 0.25, W * 0.75]) { c.beginPath(); c.moveTo(xs - W * 0.1, row(0.17)); c.lineTo(xs + W * 0.1, row(0.17)); c.stroke(); }   // tali pinggang ke belakang
    c.fillStyle = gelap; for (const x0 of [0, W]) c.fillRect(x0 - lb * 0.55, row(0.13), lb * 1.1, row(0.03) - row(0.13));   // saku depan
    c.fillStyle = "#f4efe2"; c.font = "900 30px Arial Black, Arial"; c.textAlign = "center"; for (const x0 of [0, W]) c.fillText("TELUR", x0, row(0.27)); };
  remaja("bagas", { kulit: "#B98058", baju: "#f6f6f2", bajuGelap: "#c8ccd2", bawah: "pendek", celana: "#1e3a6e", celanaGelap: "#14284e", sepatu: "#1a1a1e", rambut: "#141010", ekstra: celemek("#2f7a52", "#1d5236"), wajah: { dagu: 0.5, hidung: [0.9, 0.95, 0.95] } }, "Bagas");
  anak("bagas_kecil", { label: "Bagas kecil", kulit: "#B98058", baju: "#f2c84a", bajuGelap: "#c89a20", celana: "#2a4a7a", celanaGelap: "#1a3050", rambut: "#141010" });
  warga("juragan_kusno", { tipe: "gendut", kulit: "#B07848", baju: "#d8b23a", bajuGelap: "#a8841e", kaos: true, celana: "#3a3a42", celanaGelap: "#24242a", rambut: "#141210", kumis: "#141010", sepatu: "#3a2a1e",
    ekstra: (c, W, H, row) => { const x = W * 0.08, y = row(0.33); c.fillStyle = "#a8841e"; c.fillRect(x - 34, y - 6, 68, 62); c.fillStyle = "#2a2a30"; c.fillRect(x - 22, y - 30, 44, 34); c.fillStyle = "#9ac8a0"; c.fillRect(x - 16, y - 25, 32, 12); },   // saku dada + kalkulator menyembul
    wajah: { pipi: 1.1, gelambir: 0.8, hidung: [1.2, 1.1, 1.05] } });
  { const D = Rig3D.TOKOH.juragan_kusno, aks = D.aksesori; D.label = "Juragan Kusno";
    D.aksesori = (a) => { aks(a); const { J, mesh } = a; if (!J || !J.dada) return; const hd = new T3.MeshStandardMaterial({ color: lin("#f2f0e6"), roughness: 0.95 }), g = new T3.Group(); g.name = "handuk"; J.dada.add(g);
      const y0 = J.leher.position.y - 0.02; const k = mesh(new T3.TorusGeometry(0.115, 0.032, 8, 24, PI * 1.25), hd, g, 0, y0, 0.0); k.rotation.set(PI / 2 + 0.25, 0, PI * 0.375 + PI);
      for (const sx of [1, -1]) { const uj = mesh(new T3.BoxGeometry(0.08, 0.2, 0.022), hd, g, sx * 0.1, y0 - 0.12, 0.11); uj.rotation.z = sx * 0.1; } }; }
  warga("bu_ratmi", { tipe: "ibu", kulit: "#C49270", baju: "#8a4a2a", bajuGelap: "#5a2e16", motif: motifBatik, jilbab: "#7a1e3a", sepatu: "#2a1a14", wajah: { pipi: 0.5, hidung: [0.95, 1.0, 1.0] } });
  { const D = Rig3D.TOKOH.bu_ratmi, aks = D.aksesori; D.label = "Bu Ratmi"; D.aksesori = (a) => { aks(a); kacamataBaca(a, "#2a1a1a"); }; }
  warga("ibu_bagas", { tipe: "ibu", kulit: "#B98a66", baju: "#8ab09a", bajuGelap: "#5e8a72", motif: motifBunga("#f4f0e0", "#e8c05a", 50, 9), jilbab: "#e8dcc4", sepatu: "#3a2a1e", wajah: { tulangPipi: 0.8, dagu: 0.5 } });
  { const D = Rig3D.TOKOH.ibu_bagas; D.label = "Ibu Bagas"; D.skala = 0.97; }
  // ======================= KIPER DIAM (19 Des 2026; tidak masuk Rig3D.WARGA) =======================
  //   Real Mandi: putih, lengan biru muda, lambang GAYUNG. Barcelana: merah-biru selang-seling DIAGONAL, lambang CELANA. Plesetan: tanpa logo/nama/nomor khas klub & pemain asli.
  //   kotor 0..2 = banyak bercak lumpur. Acak sendiri (tak memakai rnd bersama agar motif tokoh lama tak bergeser).
  { const acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cipratan = (c, W, H, n, s) => { const r = acak(s), w = ["#5a3d24", "#6b4a2c", "#4a301b"];
      for (let i = 0; i < n; i++) { const x = r() * W, y = H * (0.2 + 0.78 * Math.sqrt(r())), b = 12 + r() * r() * 62, q = 0.65 + r() * 0.35, a0 = r() * 3; c.fillStyle = w[i % 3];
        for (const dx of [-W, 0, W]) { c.beginPath(); for (let u = 0; u <= 24; u++) { const a = u / 24 * PI * 2, k = 1 + 0.2 * Math.sin(a * 3 + a0) + 0.12 * Math.sin(a * 5 + x); c[u ? "lineTo" : "moveTo"](x + dx + Math.cos(a) * b * k, y + Math.sin(a) * b * q * k); } c.fill(); }
        for (let k = 0; k < 4; k++) { const a = r() * PI * 2, d = b * (1.1 + r() * 0.9); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + r() * 5, 0, PI * 2); c.fill(); } } };
    const kainKotor = (m, warna, n, s) => { const k = document.createElement("canvas"); k.width = k.height = 512; const c = k.getContext("2d"); c.fillStyle = warna; c.fillRect(0, 0, 512, 512); cipratan(c, 512, 512, n, s); const t = new T3.CanvasTexture(k); t.encoding = T3.sRGBEncoding; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; };   // noda lumpur pada kain polos
    const perisai = (c, x, y, isi, tepi, gambar) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-34, -38); c.lineTo(34, -38); c.lineTo(34, 8); c.quadraticCurveTo(30, 34, 0, 48); c.quadraticCurveTo(-30, 34, -34, 8); c.closePath();
      c.fillStyle = isi; c.fill(); c.lineWidth = 7; c.strokeStyle = tepi; c.stroke(); gambar(c); c.restore(); };
    const lbGayung = (c) => { c.fillStyle = "#2a8ad8"; c.beginPath(); c.moveTo(-20, -12); c.lineTo(8, -12); c.lineTo(4, 18); c.lineTo(-16, 18); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = "#2a8ad8"; c.beginPath(); c.moveTo(6, -8); c.lineTo(26, -20); c.stroke(); };
    const lbCelana = (c) => { c.fillStyle = "#ffd21a"; c.beginPath(); c.moveTo(-19, -20); c.lineTo(19, -20); c.lineTo(23, 24); c.lineTo(5, 24); c.lineTo(0, -2); c.lineTo(-5, 24); c.lineTo(-23, 24); c.closePath(); c.fill(); };
    const diagonal = (a, b, n) => (c, W, H) => { const p = W / n, g = H * 0.75; c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b;
      for (let i = -n * 2; i < n * 2; i++) { const x = i * p; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + p / 2, 0); c.lineTo(x + p / 2 + g, H); c.lineTo(x + g, H); c.closePath(); c.fill(); } };
    const nomor = (c, W, row, n, isi, tepi) => { c.font = "900 190px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 16; c.strokeStyle = tepi; c.strokeText(n, W / 2, row(0.2)); c.fillStyle = isi; c.fillText(n, W / 2, row(0.2)); };
    const TIM = {
      mandi: { baju: "#f8f8f4", bajuGelap: "#58b4e4", celana: "#f4f4f0", celanaGelap: "#58b4e4", kaus: "#f2f2ee", lengan: "#8fd0f2", isi: "#1f5f9a", tepi: "#ffffff", lambang: (c, x, y) => perisai(c, x, y, "#ffffff", "#2a6ab0", lbGayung) },
      celana: { baju: "#b3202e", bajuGelap: "#ffd21a", celana: "#1d3478", celanaGelap: "#ffd21a", kaus: "#1d3478", lengan: "#1f3f96", motif: diagonal("#b8202e", "#1f3f96", 8), isi: "#ffd21a", tepi: "#14204a", lambang: (c, x, y) => perisai(c, x, y, "#14204a", "#ffd21a", lbCelana) } };
    const pemain = (nama, label, tim, no, o) => {
      const T = TIM[tim], kotor = o.kotor || 0, benih = [...nama].reduce((a, h) => (a * 31 + h.charCodeAt(0)) % 99991, 7) + 17;
      warga(nama, Object.assign({ tipe: "bapak", kaos: true, bawah: "pendek", baju: T.baju, bajuGelap: T.bajuGelap, motif: T.motif, celana: T.celana, celanaGelap: T.celanaGelap, sepatu: "#1a1a1e", rambut: "#141010", kepalaR: 0.285,
        ekstra: (c, W, H, row) => { nomor(c, W, row, no, T.isi, T.tepi); T.lambang(c, W * 0.085, row(0.29)); if (kotor) cipratan(c, W, H, Math.round(26 * kotor), benih); } }, o));
      const D = Rig3D.TOKOH[nama], U = D.ukuran; D.label = label; D.skala = o.skala || 0.97; U.mataR = 0.056; U.celanaPanjang = 0.19; U.rCelana = 0.088;
      U.lapis = { betis: T.kaus }; if (o.panjang) U.lapis.lenganAtas = U.lapis.lenganBawah = T.lengan;
      const aks = D.aksesori;
      D.aksesori = (a) => { aks(a); const { J, M, mesh, kain } = a, r = acak(benih * 7 + 3), lm = new T3.MeshStandardMaterial({ color: lin("#5a3d24"), roughness: 0.45 });
        M.baju.color.copy(lin(T.lengan));   // M.baju hanya dipakai bahu & lengan baju (badan punya tekstur sendiri)
        if (kotor) { kainKotor(M.seg.betis, T.kaus, Math.round(16 * kotor), benih + 1); [J.pinggul.children.find((q) => q.isMesh), J.pahaL.getObjectByName("celanaL"), J.pahaR.getObjectByName("celanaR")].forEach((q, i) => q && kainKotor(q.material, T.celana, Math.round(8 * kotor), benih + 20 + i)); if (kotor > 1.2) { kainKotor(M.seg.lenganAtas, T.lengan, 14, benih + 3); kainKotor(M.seg.lenganBawah, T.lengan, 18, benih + 4); kainKotor(M.baju, T.lengan, 14, benih + 5); } }
        for (const s of ["L", "R"]) { const tb = U.ototKaki[1] * 0.78, cu = mesh(new T3.CylinderGeometry(tb * 1.2, tb * 1.14, 0.06, 28), kain(T.bajuGelap, 0.8), J["lutut" + s], 0, 0.014, 0); cu.name = "lipatanKaus";   // lipatan kaus kaki, menutup sambungan lutut
          if (!kotor) continue;
          const sp = J["kaki" + s].getObjectByName("sepatu" + s);
          if (sp) for (let i = 0; i < 7; i++) { const u = r() * PI * 2, b = 0.012 + r() * 0.014, g = mesh(new T3.SphereGeometry(1, 10, 8), lm, sp, Math.sin(u) * 0.052, -U.mata_kaki + 0.025 + r() * 0.02, 0.045 + Math.cos(u) * 0.1); g.scale.set(b, b * 0.7, b); g.userData.tanpaGaris = true; } }
        if (o.tambah) o.tambah(a); };
    };
    const jambul = ({ KP, R, mesh }) => { const m = new T3.MeshStandardMaterial({ color: lin("#141010"), roughness: 0.3 }), g = new T3.Group(); g.name = "jambul"; KP.add(g);   // rambut klimis ditarik ke atas-belakang
      for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.19, b = mesh(new T3.SphereGeometry(1, 18, 12), m, g, Math.sin(u) * R * 0.72, R * (0.93 - Math.abs(i - 2) * 0.035), R * 0.34 * Math.cos(u)); b.scale.set(R * 0.2, R * 0.2, R * 0.42); b.rotation.set(-0.55, u * 0.6, -u * 0.5); } };
    const rambutIkal = (warna) => ({ KP, R, mesh }) => { const m = new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.75 }), g = new T3.Group(); g.name = "rambutIkal"; KP.add(g);   // rambut keriting tebal
      for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 46 * 0.66, q = Math.sqrt(1 - y * y), a = i * 2.39996; if (Math.sin(a) * q > 0.62 && y < 0.6) continue; const b = mesh(new T3.SphereGeometry(R * 0.19, 14, 10), m, g, Math.cos(a) * q * R, y * R, Math.sin(a) * q * R); b.scale.y = 0.9; } };
    const ikatKepala = (warna) => ({ KP, R, mesh, kain }) => { const b = mesh(new T3.CylinderGeometry(R * 0.885, R * 0.945, R * 0.16, 40, 1, true), new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.7, side: T3.DoubleSide }), KP, 0, R * 0.46, 0); b.scale.setScalar(1.02); b.name = "ikatKepala"; };
    const banKapten = ({ J, mesh }) => { const b = mesh(new T3.CylinderGeometry(0.063, 0.061, 0.045, 28, 1, true), new T3.MeshStandardMaterial({ color: lin("#ffd21a"), roughness: 0.7, side: T3.DoubleSide }), J.lenganL, 0, -0.085, 0); b.name = "banKapten"; };
    const sarungTangan = ({ J, mesh, kain }) => { const m = kain("#ffb21a", 0.6), m2 = kain("#1a1a1e", 0.7);
      for (const s of ["L", "R"]) { const tg = J["tangan" + s].getObjectByName("telapak" + s); if (!tg) continue; tg.scale.setScalar(1.45); tg.traverse((q) => { if (q.isMesh) q.material = m; });
        mesh(new T3.CylinderGeometry(0.042, 0.039, 0.055, 24), m2, J["siku" + s], 0, -0.205, 0).name = "manset"; } };
    const bejo = { kulit: "#B98058", panjang: true, wajah: { dagu: 0.4, pipi: 0.35, hidung: [1.05, 1, 1] }, tambah: sarungTangan };
    pemain("bejo", "Bejo", "mandi", "1", bejo);
    pemain("bejo_kotor", "Bejo (kotor)", "mandi", "1", Object.assign({ kotor: 1.9 }, bejo));
    pemain("kapten_mandi", "Kapten", "mandi", "5", { kulit: "#A87048", kotor: 0.9, kumis: "#141010", skala: 1.0, wajah: { tulangPipi: 1.2, dagu: 1.2, hidung: [1.15, 1.05, 1.15] }, tambah: banKapten });
    pemain("mandi_a", "Pemain Mandi A", "mandi", "14", { kulit: "#C89068", kotor: 0.8, rambut: "#2a1a10", tambah: rambutIkal("#2a1a10") });
    pemain("mandi_b", "Pemain Mandi B", "mandi", "21", { kulit: "#9A6238", kotor: 1.0, wajah: { pipi: 0.8 }, tambah: ikatKepala("#e8e4dc") });
    pemain("raka_bola", "Raka", "celana", "88", { kulit: "#C8946C", kotor: 0.55, wajah: { dagu: 1.1, tulangPipi: 0.8, hidung: [0.85, 1.0, 1.25] }, tambah: jambul });
    pemain("celana_a", "Pemain Barcelana A", "celana", "16", { kulit: "#B07A50", kotor: 0.8, kumis: "#141010", tambah: ikatKepala("#ffd21a") });
    pemain("celana_b", "Pemain Barcelana B", "celana", "27", { kulit: "#C89068", kotor: 0.9, rambut: "#3a2416", wajah: { pipi: 0.7 }, tambah: rambutIkal("#3a2416") });
    //   Pelatih Barcelana: gempal, jaket latihan biru tua bergaris kuning, topi merah, kumis · Wasit: baju hitam kerah kuning
    warga("pelatih_celana", { tipe: "gendut", kulit: "#B07848", baju: "#1d3478", bajuGelap: "#ffd21a", kaos: true, celana: "#1d3478", celanaGelap: "#1d3478", topi: "baseball", topiWarna: "#b3202e", kumis: "#2a2018", sepatu: "#e8e4dc", wajah: { pipi: 0.9, gelambir: 0.9, hidung: [1.2, 1.1, 1.1] },
      ekstra: (c, W, H, row) => { c.strokeStyle = "#e8e4dc"; c.lineWidth = 7; for (const x of [1, W - 1]) { c.beginPath(); c.moveTo(x, row(0.36)); c.lineTo(x, row(-0.02)); c.stroke(); }
        c.fillStyle = "#ffd21a"; for (const x of [W * 0.2, W * 0.8]) c.fillRect(x - 9, row(0.36), 18, H); TIM.celana.lambang(c, W * 0.085, row(0.27)); c.fillStyle = "#ffd21a"; c.font = "900 64px Arial Black, Arial"; c.textAlign = "center"; c.fillText("PELATIH", W / 2, row(0.26)); } });
    { const D = Rig3D.TOKOH.pelatih_celana; D.label = "Pelatih Barcelana"; D.ukuran.lapis.lenganAtas = D.ukuran.lapis.lenganBawah = "#1d3478"; }
    warga("wasit", { tipe: "bapak", kulit: "#A86C44", baju: "#26262c", bajuGelap: "#e8e24a", kaos: true, bawah: "pendek", celana: "#1a1a1e", celanaGelap: "#e8e24a", rambut: "#3a3632", sepatu: "#101014", wajah: { tulangPipi: 1, hidung: [1, 1, 1.2] },
      ekstra: (c, W, H, row) => { c.fillStyle = "#e8e24a"; c.fillRect(W * 0.045, row(0.31), 74, 78); c.strokeStyle = "#e8e24a"; c.lineWidth = 8; for (const x0 of [0, W]) { c.beginPath(); c.moveTo(x0 - W * 0.07, row(0.43)); c.lineTo(x0, row(0.35)); c.lineTo(x0 + W * 0.07, row(0.43)); c.stroke(); } } });
    { const D = Rig3D.TOKOH.wasit; D.label = "Wasit"; D.ukuran.lapis = { betis: "#1a1a1e" }; const aks = D.aksesori; D.aksesori = (a) => { aks(a); for (const s of ["L", "R"]) { const tb = D.ukuran.ototKaki[1] * 0.78; a.mesh(new T3.CylinderGeometry(tb * 1.2, tb * 1.14, 0.06, 28), a.kain("#e8e24a", 0.8), a.J["lutut" + s], 0, 0.014, 0); } }; }
  }
  //   JONI KANTOR (hari pertama): kemeja putih lengan pendek, kartu pegawai berpita biru, celana bahan hitam, sepatu hitam, tanpa topi (rambut atas tetap)
  //   JONI MANTAN (hanya di foto lama Bu Rina): wajah sama, kemeja flanel hijau, jeans
  if (J0) {
    const varian = (nama, label, baju, lukis, kaki) => {
      const U = JSON.parse(JSON.stringify(J0.ukuran)); U.lapis = { paha: kaki, betis: kaki }; U.celanaPenuh = true; U.rCelana = 0.064; U.celanaPanjang = 0.24; U.lenganBaju = { panjang: 0.13, r: 0.054, gelap: baju[1] };
      Rig3D.TOKOH[nama] = Object.assign({}, J0, { label, ukuran: U,
        warna: Object.assign({}, J0.warna, { baju: baju[0], bajuGelap: baju[1], celana: kaki, celanaGelap: kaki, sepatu: "#18181c" }),
        sekunder: J0.sekunder.filter((x) => x.nama !== "topi" && x.nama !== "umpan"), lukisBadan: lukis,
        aksesori(a) { J0.aksesori.call(this, a); const tp = a.KP.getObjectByName("topi"); if (tp) tp.parent.remove(tp); const ra = a.KP.getObjectByName("rambutAtas"); if (ra) { ra.visible = true; ra.name = "rambutTetap"; } } });
    };
    varian("joni_kantor", "Joni (kantor)", ["#f6f6f2", "#d4d8de"], (c, W, H, vDari, Wr) => lukisKemeja(c, W, H, vDari, Wr, { dasar: "#f6f6f2", vDalam: 0.06, atas: 0.42, kancing: "#c8ccd2", kerah: "#e2e6ec", celana: "#24242c",
      ekstra: (c2, W2, H2, row) => { c2.strokeStyle = "#1f5fc8"; c2.lineWidth = 12; for (const x0 of [0, W2]) { c2.beginPath(); c2.moveTo(x0 - W2 * 0.06, row(0.44)); c2.lineTo(x0, row(0.2)); c2.lineTo(x0 + W2 * 0.06, row(0.44)); c2.stroke(); }
        for (const x0 of [0, W2]) { c2.fillStyle = "#ffffff"; c2.fillRect(x0 - 40, row(0.205), 80, 104); c2.strokeStyle = "#1f5fc8"; c2.lineWidth = 6; c2.strokeRect(x0 - 40, row(0.205), 80, 104); c2.fillStyle = "#1f5fc8"; c2.fillRect(x0 - 40, row(0.205), 80, 26); c2.fillStyle = "#c8a078"; c2.fillRect(x0 - 16, row(0.205) + 34, 32, 32); c2.fillStyle = "#333"; c2.fillRect(x0 - 28, row(0.205) + 76, 56, 8); } } }), "#24242c");
    varian("joni_mantan", "Joni (mantan di foto)", ["#2f8a4a", "#1d5a2e"], (c, W, H, vDari, Wr) => lukisKemeja(c, W, H, vDari, Wr, { dasar: "#2f8a4a", motif: motifKotak("#1d5a2e", "#8ad0a0"), vDalam: 0.08, atas: 0.42, kancing: "#f0e8d0", kerah: "#1d5a2e", celana: "#3a5478" }), "#3a5478");
    //   JONI RUMAH (Lempar Koin): kaos oblong oranye polos, celana pendek jeans, tanpa topi
    varian("joni_rumah", "Joni (rumah)", ["#ec9a3a", "#b8701c"], (c, W, H, vDari, Wr) => lukisKemeja(c, W, H, vDari, Wr, { dasar: "#ec9a3a", vDalam: 0.035, atas: 0.42, kancing: null, kerah: null, celana: "#3a5478" }), "#3a5478");
  }
  Rig3D.WARGA = WARGA.map(([n]) => n);
  Rig3D.buatWarga = warga; Rig3D.buatAnak = anak;   // 19 Des: dipakai berkas tokoh khusus konten (Jalan Buntu/tokoh-jalan.js)
})();
