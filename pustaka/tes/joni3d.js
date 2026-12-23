// JONI 3D (tokoh tetap seri twist lucu) — dipakai Rig3D.buat("joni"). Pasang setelah rig3d.js.
// Desain dari joni-kostum.js: 30-an, kurus, sawo matang, singlet putih, celana pendek biru, sepatu biru, topi pancing hijau miring + umpan kuning.
(() => {
  const T3 = THREE, PI = Math.PI;
  Rig3D.TOKOH.joni = {
    label: "Joni",
    warna: { kulit: "#C89068", singlet: "#f4f4ee", celana: "#2a6ab8", celanaGelap: "#1d4f8c", sepatu: "#2a8ad8", topi: "#9ab45a", topiGelap: "#5a6a2a" },
    ukuran: {
      pinggul: 0.70, dalam: 0.7,
      // badan (lokal perut): [y, jari-jari]
      badan: [[-0.12, 0.124], [0, 0.122], [0.12, 0.124], [0.24, 0.137], [0.31, 0.148], [0.35, 0.153], [0.378, 0.143], [0.402, 0.112], [0.42, 0.064], [0.43, 0.0]],
      panggul: [[-0.135, 0.02], [-0.128, 0.085], [-0.1, 0.128], [-0.04, 0.14], [0.03, 0.137], [0.07, 0.131], [0.085, 0.1], [0.09, 0.02]],
      sabuk: [0.068, 0.132],
      bahuX: 0.154, bahuY: 0.335,
      lengan: [0.25, 0.22], rLengan: [0.04, 0.034, 0.034, 0.029], ototLengan: [0.04, 0.039, 0.031, 0.034, 0.026],
      pahaX: 0.08, kaki: [0.30, 0.28], rKaki: [0.052, 0.045, 0.045, 0.035], ototKaki: [0.056, 0.052, 0.041, 0.045, 0.032], mata_kaki: 0.07,
      celanaPanjang: 0.15, rCelana: 0.077,
      kepalaR: 0.28, leherR: 0.048, mataR: 0.056, alisR: 0.012, alisL: 0.078
    },
    // tekstur badan: kulit + singlet (kerah U depan/belakang, lubang lengan, tali di bahu) + pinggang celana
    lukisBadan(c, W, H, vDari, Wr) {
      const row = (y) => (1 - vDari(y)) * H;
      c.fillStyle = Wr.kulit; c.fillRect(0, 0, W, H);
      const bump = (u, ctr, w) => { let d = Math.abs(u - ctr); d = Math.min(d, 1 - d); return Math.exp(-((d / w) ** 2)); };
      const potong = (u) => 0.43 - 0.125 * bump(u, 0, 0.07) - 0.08 * bump(u, 0.5, 0.075) - 0.165 * bump(u, 0.25, 0.058) - 0.165 * bump(u, 0.75, 0.058);
      c.fillStyle = Wr.singlet; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) c.lineTo(x, row(potong(x / W))); c.lineTo(W, H); c.closePath(); c.fill();
      // rusuk kain halus
      c.globalAlpha = 0.06; c.fillStyle = "#8a8a80"; for (let x = 0; x < W; x += 6) c.fillRect(x, row(0.43), 2, H); c.globalAlpha = 1;
      // lis tepi singlet
      c.strokeStyle = "#d8d8cc"; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= W; x += 2) { const y = row(potong(x / W)) + 3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      // bayangan lembut di bawah ketiak & lipatan perut (memberi volume)
      const g = c.createLinearGradient(0, row(0.05), 0, row(-0.05)); g.addColorStop(0, "rgba(120,110,95,0)"); g.addColorStop(1, "rgba(120,110,95,.25)"); c.fillStyle = g; c.fillRect(0, row(0.05), W, row(-0.12) - row(0.05));
      c.fillStyle = Wr.celana; c.fillRect(0, row(-0.03), W, H);
    },
    // gerak sekunder (sekunder3d.js): pegas sudut terhadap sumber gerak. K = kekakuan, C = redaman, gl = respon percepatan, ga = respon putaran
    sekunder: [
      { nama: "topi", sumber: "tengkorak", K: 170, C: 6.5, gl: 4.2, ga: 0.32, batas: 0.2, naik: 0.006 },
      { nama: "umpan", sumber: "tengkorak", K: 90, C: 2.2, gl: 3.0, ga: 0.12, batas: 0.7 },
      { nama: "celanaL", sumber: "pahaL", K: 260, C: 8, gl: 1.4, ga: 0.13, batas: 0.12, sumbu: "x" },
      { nama: "celanaR", sumber: "pahaR", K: 260, C: 8, gl: 1.4, ga: 0.13, batas: 0.12, sumbu: "x" }
    ],
    aksesori({ KP, R, mesh, grup, kain }) {
      // rambut pendek hitam di belakang & samping (di bawah topi) + cambang
      const rb = mesh(new T3.SphereGeometry(R + 0.006, 48, 24, PI / 2 + 1.45, PI * 2 - 2.9, 0.45, 1.2), new T3.MeshStandardMaterial({ color: new T3.Color("#1c1612").convertSRGBToLinear(), roughness: 0.9 }), KP);
      // rambut atas (tampil hanya saat topi dilepas: k.topi(false)) — potongan pendek, poni sedikit berantakan
      const ra = new T3.Group(); ra.name = "rambutAtas"; ra.visible = false; KP.add(ra);
      const hm = new T3.MeshStandardMaterial({ color: new T3.Color("#1c1612").convertSRGBToLinear(), roughness: 0.9 });
      mesh(new T3.SphereGeometry(R + 0.008, 48, 20, 0, PI * 2, 0, 0.98), hm, ra);
      for (let i = 0; i < 7; i++) { const a = -0.55 + i * 0.18, p = mesh(new T3.ConeGeometry(0.03, 0.07, 6), hm, ra, Math.sin(a) * R * 0.86, R * 0.47, Math.cos(a) * R * 0.86); p.rotation.set(1.95, 0, -a * 0.6); }
      for (const sx of [1, -1]) { const cb = mesh(new T3.SphereGeometry(1, 12, 10), rb.material, KP, sx * R * 0.955, 0.03, R * 0.12); cb.scale.set(0.012, 0.045, 0.022); cb.rotation.y = sx * 0.4; }
      const W = this.warna, tp = grup(KP, 0, 0, 0, "topi"); tp.rotation.set(-0.1, 0, -0.2);
      const pr = (a) => a.map(([r, y]) => new T3.Vector2(r, y));
      // mahkota topi (lathe tertutup)
      const mh = new T3.LatheGeometry(pr([[0.264, 0.115], [0.257, 0.18], [0.24, 0.235], [0.205, 0.275], [0.15, 0.297], [0.07, 0.305], [0.0001, 0.306]]), 48);
      mesh(mh, kain(W.topi, 0.92), tp);
      // lingkar dalam (agar dari bawah tidak bolong)
      mesh(new T3.CircleGeometry(0.262, 40), kain(W.topiGelap, 0.95), tp, 0, 0.116, 0).rotation.x = PI / 2;
      // pita
      const pita = mesh(new T3.TorusGeometry(0.262, 0.018, 10, 56), kain(W.topiGelap, 0.8), tp, 0, 0.135, 0); pita.rotation.x = PI / 2; pita.scale.z = 1.4;
      // pinggiran melengkung turun (profil tertutup berketebalan)
      const br = new T3.LatheGeometry(pr([[0.255, 0.128], [0.31, 0.118], [0.37, 0.094], [0.415, 0.07], [0.422, 0.062], [0.41, 0.06], [0.365, 0.083], [0.31, 0.106], [0.255, 0.114], [0.255, 0.128]]), 64);
      mesh(br, kain(W.topi, 0.92), tp);
      for (const r of [0.3, 0.35, 0.395]) { const j = mesh(new T3.TorusGeometry(r, 0.0022, 4, 64), kain(W.topiGelap, 0.9), tp, 0, 0.128 - (r - 0.255) * 0.42, 0); j.rotation.x = PI / 2 + 0.0; j.castShadow = false; }
      // umpan pancing kuning tersangkut di pita
      const um = grup(tp, 0.2, 0.17, 0.15, "umpan"); um.rotation.set(0.3, 0.7, -0.5);
      const b = mesh(new T3.SphereGeometry(1, 16, 10), new T3.MeshStandardMaterial({ color: new T3.Color("#f5c518").convertSRGBToLinear(), roughness: 0.3, metalness: 0.1 }), um); b.scale.set(0.022, 0.012, 0.04);
      const ek = mesh(new T3.ConeGeometry(0.016, 0.03, 4), new T3.MeshStandardMaterial({ color: new T3.Color("#e8452a").convertSRGBToLinear(), roughness: 0.4 }), um, 0, 0, -0.05); ek.rotation.x = -PI / 2;
      const kail = mesh(new T3.TorusGeometry(0.014, 0.0025, 6, 16, PI * 1.4), new T3.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.2, metalness: 0.9 }), um, 0, -0.016, 0.03); kail.rotation.y = PI / 2;
      tp.traverse((o) => { o.castShadow = false; });   // bayangan pinggiran topi di wajah terbaca seperti kumis -> dimatikan
    }
  };
})();
