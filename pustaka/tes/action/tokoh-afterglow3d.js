// ==========================================================================
// TOKOH AFTERGLOW 3D — tokoh khusus konten AFTERGLOW (animasi aksi). Pasang setelah rig3d.js.
// Memakai Rig3D yang sama dengan seri Joni, tetapi berproporsi AKSI (±7 kepala): kepala dibangun
// pada ukuran normal lalu grup tengkorak diperkecil, sehingga wajah, mata, mulut, garis tepi tetap utuh.
//
//   const k = Afterglow.buat("sena" | "garda" | "nala");   scene.add(k.root);
//   Afterglow.sarungTangan(k, "R", true, nyala)   pakai/lepas sarung tangan; nyala 0..1 = jahitan & sulaman berpendar
//   Afterglow.dial(k, campur, kuat)               (garda) 0 = ungu EMP .. 1 = putih redam; kuat = pendar 0..1
//   Afterglow.gelang(k, "Adik · 9%", "#ffb43a")   (sena) layar gelang kurir
//   Afterglow.topeng(k, kiriPecah)                (garda) separuh kiri topeng lepas -> bekas luka alis kiri tampak
//   Afterglow.tas(k, tampil)                      (sena) tas punggung
//   const K = Afterglow.kapsul();  K.update(t, { denyut, retak, nyala })   kapsul inti energi (kaca + inti emas + lampu)
// Sumbu & satuan sama dengan Rig3D: menghadap +Z, kiri tokoh = +X, meter.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const kanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const tex = (c) => { const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const R0 = 0.26;   // jari-jari kepala saat dibangun (sebelum diperkecil)

  // kepala diperkecil: grup tengkorak diskalakan; posisinya dihitung ulang dari jari-jari efektif
  function kecilkanKepala(KP, sk, J) { KP.scale.set(sk, sk, sk); KP.position.y = R0 * sk * 1.02; if (J) { J.leher.position.y -= 0.035; J.kepala.position.y = 0.035; } }

  // ---------- BENTUK WAJAH TEGAS: deformasi kepala bulat -> rahang lancip, dagu tegas, wajah memanjang ----------
  // Cangkang (bola berpusat di tengkorak: kepala, mulut, rambut, topeng) dideformasi per verteks;
  // fitur (mata, alis, hidung, telinga, helai rambut, bekas luka) digeser mengikuti titik pangkalnya.
  const clp = (x, a, b) => Math.min(b, Math.max(a, x));
  function deformasi(v, k) {
    const R = R0, u = clp(-v.y / R, 0, 1), atas = clp((v.y / R - 0.55) / 0.45, 0, 1);
    let x = v.x, y = v.y, z = v.z;
    x *= k.lebar - k.rahang * Math.pow(u, 1.35);                      // menyempit ke dagu (bentuk V)
    y -= k.dagu * R * Math.pow(u, 1.6) + 0.05 * R * atas;              // wajah bawah memanjang, ubun-ubun sedikit rata
    if (z > 0) z = z * (1 - 0.1 * u) + k.maju * R * Math.sin(u * PI / 2) * (z / R);   // dagu sedikit maju
    else z *= 1 - 0.42 * u;                                             // belakang rahang masuk ke leher
    z *= k.pipih;                                                        // kepala sedikit pipih depan-belakang
    return v.set(x, y, z);
  }
  function bentukWajah(KP, k) {
    k = Object.assign({ lebar: 0.92, rahang: 0.3, dagu: 0.17, maju: 0.06, pipih: 0.95, mata: [1.15, 0.78], hidung: true }, k);
    const _v = new V(), M = new T3.Matrix4(), Mi = new T3.Matrix4();
    const cangkang = (o) => o.isMesh && o.geometry && (o.geometry.type === "SphereGeometry" || o.userData.cangkang) && o.position.length() < 0.02;
    function deformMesh(o, rel) {   // rel: matriks o -> ruang tengkorak
      if (o.geometry.userData.sudahBentuk) return; const P = o.geometry.attributes.position; Mi.copy(rel).invert();
      for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(rel); deformasi(_v, k); _v.applyMatrix4(Mi); P.setXYZ(i, _v.x, _v.y, _v.z); }
      P.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); o.geometry.userData.sudahBentuk = true;
    }
    function jalani(par, relPar) {
      for (const c of par.children.slice()) {
        const rel = new T3.Matrix4().multiplyMatrices(relPar, new T3.Matrix4().compose(c.position, c.quaternion, c.scale));
        if (cangkang(c)) deformMesh(c, rel);
        else if (!c.isMesh && c.position.length() < 0.02) jalani(c, rel);   // grup di pusat (topeng, rambut) -> telusuri
        else { const p0 = new V().setFromMatrixPosition(relPar.clone().multiply(new T3.Matrix4().makeTranslation(c.position.x, c.position.y, c.position.z))), p1 = deformasi(p0.clone(), k);
          const d = p1.sub(p0).applyMatrix4(new T3.Matrix4().extractRotation(relPar).invert()); c.position.add(d); }
      }
    }
    jalani(KP, new T3.Matrix4());
    // mata sipit tajam (almond), hidung ramping memanjang
    KP.children.forEach((c) => { if (c.name === "mata") c.scale.set(k.mata[0], k.mata[1], 1); });
    if (k.hidung) { const h = KP.children.find((c) => c.isMesh && c.geometry.type === "SphereGeometry" && Math.abs(c.position.x) < 0.005 && c.position.z > R0 * 0.85); if (h) { h.scale.set(0.017, 0.042, 0.03); h.position.y -= 0.012; h.position.z += 0.004; } }
  }

  // rambut berhelai disisir (ellipsoid pipih rebah di kulit kepala), ganti jabrik kerucut
  function helai(KP, R, mesh, mat, dir, arah, ukuran, angkat) {
    const n = new V().fromArray(dir).normalize(), p = n.clone().multiplyScalar(R * (1 + (angkat || 0)));
    let t = new V().fromArray(arah); t.sub(n.clone().multiplyScalar(t.dot(n))).normalize();   // arah sisir menyinggung kulit kepala
    t.add(n.clone().multiplyScalar(angkat ? 0.35 : 0.12)).normalize();
    const Y = n.clone().sub(t.clone().multiplyScalar(n.dot(t))).normalize(), X = new V().crossVectors(Y, t);
    const m = mesh(new T3.SphereGeometry(1, 14, 10), mat, KP, p.x, p.y, p.z); m.scale.set(ukuran[0], ukuran[1], ukuran[2]);
    m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X, Y, t)); return m;
  }
  // JUMPUT runcing ala anime: pita meruncing yang menempel di kulit kepala dari arah a ke arah b (vektor satuan),
  // lalu ujungnya terangkat (angkat) / jatuh (jatuh). Penampang elips pipih: lebar x tebal (kali R).
  function jumput(R, a, b, o) {
    o = Object.assign({ lebar: 0.3, tebal: 0.1, angkat: 0.05, jatuh: 0.1, vol: 0.06, lepas: 0.6, N: 16, M: 7, belok: 0 }, o);
    const A = new V().fromArray(a).normalize(), B = new V().fromArray(b).normalize(), ang = A.angleTo(B), ax = new V().crossVectors(A, B).normalize();
    const pts = [];
    for (let i = 0; i <= o.N; i++) {
      const s = i / o.N, d = A.clone().applyAxisAngle(ax, ang * s), rr = R * (1.03 + o.vol * Math.sin(PI * Math.min(1, s * 1.15)));
      const p = d.clone().multiplyScalar(rr), w = Math.max(0, (s - o.lepas) / (1 - o.lepas));
      p.addScaledVector(d, R * o.angkat * w * w).add(new V(0, -R * o.jatuh * w * w, 0));
      if (o.belok) p.addScaledVector(ax, R * o.belok * s * s);
      pts.push(p);
    }
    const pos = [], idx = [];
    for (let i = 0; i <= o.N; i++) {
      const s = i / o.N, p = pts[i], t = pts[Math.min(o.N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      const n = p.clone().normalize(); n.sub(t.clone().multiplyScalar(n.dot(t))).normalize(); const bn = new V().crossVectors(t, n);
      const k = Math.pow(1 - s, 0.75) * Math.min(1, 0.55 + s * 4), w = o.lebar * R * k + 1e-4, h = o.tebal * R * k + 1e-4;
      for (let j = 0; j < o.M; j++) { const th = (j / o.M) * PI * 2, q = p.clone().addScaledVector(bn, Math.cos(th) * w).addScaledVector(n, Math.sin(th) * h * (Math.sin(th) > 0 ? 1 : 0.5)); pos.push(q.x, q.y, q.z); }
    }
    for (let i = 0; i < o.N; i++) for (let j = 0; j < o.M; j++) { const a0 = i * o.M + j, a1 = i * o.M + (j + 1) % o.M, b0 = a0 + o.M, b1 = a1 + o.M; idx.push(a0, b0, a1, a1, b0, b1); }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // UV kosong agar material ber-map tetap aman
    g.setAttribute("uv", new T3.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g;
  }
  const arahKutub = (az, pol) => [Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az)];
  function rambutSisir(KP, R, mesh, warna, gaya) {
    const hm = new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.42, metalness: 0.05 });
    const pasang = (g) => { const m = mesh(g, hm, KP); m.userData.cangkang = true; return m; };
    if (gaya === "cepak") {   // GARDA: undercut — sisi dicukur tipis (abu), atas disisir licin ke belakang
      const tipis = new T3.MeshStandardMaterial({ color: lin("#3c3836"), roughness: 0.9 });
      const sc = mesh(new T3.SphereGeometry(R + 0.006, 48, 24, PI / 2 + 0.95, PI * 2 - 1.9, 0.3, 1.45), tipis, KP);
      mesh(new T3.SphereGeometry(R + 0.01, 48, 24, 0, PI * 2, 0, 0.82), hm, KP).rotation.x = -0.3;
      for (let i = 0; i < 9; i++) { const az = -0.75 + i * 0.19;
        pasang(jumput(R, arahKutub(az * 0.9, 0.62 + Math.abs(az) * 0.15), arahKutub(PI - az * 0.6, 1.25), { lebar: 0.22, tebal: 0.09, vol: 0.07, angkat: 0.04, jatuh: 0, lepas: 0.85 })); }
      return hm;
    }
    // SENA: rambut anime bervolume — jumput memancar dari ubun-ubun, poni runcing jatuh menyamping ke dahi kanan
    mesh(new T3.SphereGeometry(R + 0.012, 48, 24, 0, PI * 2, 0, 1.15), hm, KP).rotation.x = -0.25;
    mesh(new T3.SphereGeometry(R + 0.01, 48, 24, PI / 2 + 1.15, PI * 2 - 2.3, 0.3, 1.55), hm, KP);
    const ubun = arahKutub(PI, 0.35);
    // poni: 6 jumput dari ubun-ubun ke dahi, disapu ke kanan tokoh (-X), ujung jatuh
    [[-0.95, 0.95, 0.24], [-0.6, 0.98, 0.3], [-0.28, 1.02, 0.34], [0.05, 1.0, 0.3], [0.38, 0.96, 0.24], [0.72, 0.98, 0.18]].forEach(([az, pol, j], i) =>
      pasang(jumput(R, ubun, arahKutub(az - 0.22, pol), { lebar: 0.34, tebal: 0.13, vol: 0.24, angkat: 0.16, jatuh: j * 1.5, lepas: 0.58, belok: i % 2 ? 0.07 : -0.05 })));
    // samping atas telinga
    for (const sx of [1, -1]) for (const [az, pol] of [[1.2, 1.28], [1.6, 1.38]]) pasang(jumput(R, ubun, arahKutub(sx * az, pol), { lebar: 0.3, tebal: 0.12, vol: 0.2, angkat: 0.2, jatuh: 0.16, lepas: 0.6 }));
    // belakang: ujung mencuat ke luar
    for (const az of [2.05, 2.55, PI, -2.55, -2.05]) pasang(jumput(R, ubun, arahKutub(az, 1.75), { lebar: 0.34, tebal: 0.13, vol: 0.2, angkat: 0.34, jatuh: 0.06, lepas: 0.55 }));
    // volume atas: jumput pendek mencuat ke atas-belakang
    for (const az of [-1.0, -0.35, 0.3, 0.95, 2.3, -2.3]) pasang(jumput(R, arahKutub(az * 0.5, 0.6), arahKutub(PI + az * 0.3, 0.55), { lebar: 0.3, tebal: 0.13, vol: 0.3, angkat: 0.5, jatuh: 0, lepas: 0.4 }));
    return hm;
  }


  // grup menempel di permukaan kepala, +Z lokal = normal permukaan
  function diPermukaan(par, dir, r) { const d = new V().fromArray(dir).normalize(), g = new T3.Group(); g.position.copy(d.clone().multiplyScalar(r)); g.quaternion.setFromUnitVectors(new V(0, 0, 1), d); par.add(g); return g; }

  // ---------- pelukis badan ----------
  const bump = (u, c, w) => { let d = Math.abs(u - c); d = Math.min(d, 1 - d); return Math.exp(-((d / w) ** 2)); };
  function bayanganBadan(c, W, H, row) {
    // gelap di sisi (u 0.25 / 0.75) & bawah ketiak -> volume
    for (let x = 0; x < W; x += 4) { const u = x / W, s = 0.16 * (bump(u, 0.25, 0.09) + bump(u, 0.75, 0.09)); c.fillStyle = `rgba(0,0,0,${s})`; c.fillRect(x, 0, 4, H); }
    const g = c.createLinearGradient(0, row(0.46), 0, row(-0.1)); g.addColorStop(0, "rgba(255,255,255,.06)"); g.addColorStop(1, "rgba(0,0,0,.18)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function lukisJaketSena(c, W, H, vDari, Wr) {
    const row = (y) => (1 - vDari(y)) * H;
    c.fillStyle = Wr.baju; c.fillRect(0, 0, W, H);
    // panel bahu lebih gelap (yoke) depan & belakang
    c.fillStyle = Wr.bajuGelap; c.fillRect(0, 0, W, row(0.43));
    // kerah tinggi
    c.fillStyle = "#10222c"; c.fillRect(0, 0, W, row(0.495));
    // pita reflektif emas: melintang di dada depan (terputus resleting) & punggung
    c.fillStyle = Wr.aksen; for (const [a, b] of [[0.035, 0.2], [0.8, 0.965], [0.36, 0.64]]) c.fillRect(W * a, row(0.33), W * (b - a), row(0.3) - row(0.33));
    // resleting tengah depan (u = 0 / 1)
    c.fillStyle = "#0c1a22"; c.fillRect(0, 0, 12, H); c.fillRect(W - 12, 0, 12, H);
    c.fillStyle = "#d8b25a"; c.fillRect(0, 0, 4, row(-0.0)); c.fillRect(W - 4, 0, 4, row(-0.0));
    // tali tas punggung (menyilang bahu, turun di dada)
    c.fillStyle = "#151515"; for (const u of [0.11, 0.89, 0.39, 0.61]) c.fillRect(W * u - 16, row(0.5), 32, row(0.04) - row(0.5));
    c.fillStyle = "#8a8a8a"; for (const u of [0.11, 0.89]) c.fillRect(W * u - 18, row(0.2), 36, 14);
    // keliman jaket
    c.fillStyle = "#10222c"; c.fillRect(0, row(0.02), W, row(-0.02) - row(0.02));
    bayanganBadan(c, W, H, row);
    c.fillStyle = Wr.celana; c.fillRect(0, row(-0.03), W, H);
  }
  function lukisMantelGarda(c, W, H, vDari, Wr) {
    const row = (y) => (1 - vDari(y)) * H;
    c.fillStyle = Wr.baju; c.fillRect(0, 0, W, H);
    // panel dada berlapis (armor kain) depan
    c.fillStyle = Wr.bajuGelap; c.beginPath(); c.moveTo(-W * 0.2, row(0.48)); c.lineTo(W * 0.2, row(0.48)); c.lineTo(W * 0.16, row(0.22)); c.lineTo(-W * 0.16, row(0.22)); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(W * 0.8, row(0.48)); c.lineTo(W * 1.2, row(0.48)); c.lineTo(W * 1.16, row(0.22)); c.lineTo(W * 0.84, row(0.22)); c.closePath(); c.fill();
    // kancing menyilang asimetris: dari bahu kiri tokoh (u ~0.1) ke pinggang kanan (u ~0.9 lewat depan)
    c.strokeStyle = Wr.aksen; c.lineWidth = 7; c.beginPath(); c.moveTo(W * 0.13, row(0.47)); c.lineTo(W * 0.0, row(0.1)); c.stroke(); c.beginPath(); c.moveTo(W, row(0.1)); c.lineTo(W * 0.93, row(-0.0)); c.stroke();
    // garis ungu tipis di sisi badan (sirkuit EMP)
    c.strokeStyle = Wr.aksen; c.lineWidth = 4; for (const u of [0.27, 0.73]) { c.beginPath(); c.moveTo(W * u, row(0.44)); c.lineTo(W * u, row(0.12)); c.lineTo(W * (u + (u < 0.5 ? 0.03 : -0.03)), row(0.04)); c.stroke(); }
    // kerah tinggi berdiri
    c.fillStyle = "#14141a"; c.fillRect(0, 0, W, row(0.5));
    // sabuk
    c.fillStyle = "#121216"; c.fillRect(0, row(0.06), W, row(0.0) - row(0.06)); c.fillStyle = "#6a6a74"; c.fillRect(W * 0.46, row(0.055), W * 0.08, row(0.005) - row(0.055));
    bayanganBadan(c, W, H, row);
    c.fillStyle = Wr.celana; c.fillRect(0, row(-0.03), W, H);
  }
  function lukisBajuNala(c, W, H, vDari, Wr) {
    const row = (y) => (1 - vDari(y)) * H;
    c.fillStyle = Wr.baju; c.fillRect(0, 0, W, H);
    // piyama klinik bergaris tipis
    c.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 10, H);
    // kerah bulat
    c.fillStyle = Wr.kulit; c.beginPath(); c.ellipse(0, 0, W * 0.07, row(0.4), 0, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(W, 0, W * 0.07, row(0.4), 0, 0, PI * 2); c.fill();
    c.fillStyle = "#ffffff"; for (const y of [0.3, 0.2, 0.1]) { c.beginPath(); c.arc(6, row(y), 8, 0, PI * 2); c.fill(); c.beginPath(); c.arc(W - 6, row(y), 8, 0, PI * 2); c.fill(); }
    bayanganBadan(c, W, H, row);
    c.fillStyle = Wr.celana; c.fillRect(0, row(-0.03), W, H);
  }

  // ---------- rambut ----------
  function rambutAcak(KP, R, mesh, warna, o) {
    o = o || {}; const hm = new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.75 });
    const tutup = mesh(new T3.SphereGeometry(R + 0.012, 48, 24, 0, PI * 2, 0, o.tutup || 1.25), hm, KP); tutup.rotation.x = o.miring == null ? -0.3 : o.miring;
    const belakang = mesh(new T3.SphereGeometry(R + 0.01, 48, 24, PI / 2 + 1.2, PI * 2 - 2.4, 0.4, 1.35), hm, KP);
    // jumput runcing ke atas-belakang + poni jatuh ke dahi
    const n = o.jumput || 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2, el = 0.35 + (i % 3) * 0.12, dir = new V(Math.sin(a) * Math.sin(el), Math.cos(el), Math.cos(a) * Math.sin(el)).normalize();
      if (dir.z > 0.55) continue;
      const p = mesh(new T3.ConeGeometry(0.05, 0.13 + (i % 2) * 0.04, 6), hm, KP, dir.x * R * 0.98, dir.y * R * 0.98, dir.z * R * 0.98);
      p.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.clone().add(new V(0, 0.2, -0.45)).normalize());
    }
    for (let i = 0; i < (o.poni || 5); i++) {
      const x = -0.5 + i * 0.25, p = mesh(new T3.ConeGeometry(0.045, 0.14, 6), hm, KP, x * R * 0.7, R * 0.72, R * 0.62);
      p.rotation.set(2.2 + (i % 2) * 0.15, 0, x * 0.5);
    }
    return { hm, tutup, belakang };
  }

  // ---------- definisi tokoh ----------
  const TUBUH_DEWASA = {
    dalam: 0.62,
    panggul: [[-0.15, 0.02], [-0.14, 0.09], [-0.11, 0.132], [-0.04, 0.142], [0.03, 0.138], [0.07, 0.132], [0.085, 0.1], [0.09, 0.02]],
    tangan: { lebar: 0.07, panjang: 0.07, tebal: 0.032, jari: [0.034, 0.028], rJari: 0.0105 },
    mata_kaki: 0.07, kepalaR: R0
  };

  // SENA — kurir, 20-an, ramping atletis. Jaket kurir teal tua + pita reflektif emas, celana kargo, sepatu lari.
  Rig3D.TOKOH.sena = {
    label: "Sena (kurir)",
    warna: { kulit: "#C68A62", baju: "#1f4656", bajuGelap: "#173542", aksen: "#e8b04a", celana: "#2b2f36", celanaGelap: "#1b1e23", sepatu: "#e9e4d8" },
    ukuran: Object.assign({}, TUBUH_DEWASA, {
      pinggul: 0.94,
      badan: [[-0.12, 0.13], [0, 0.126], [0.12, 0.134], [0.26, 0.155], [0.35, 0.17], [0.41, 0.172], [0.455, 0.155], [0.49, 0.118], [0.51, 0.065], [0.52, 0.0]],
      sabuk: [0.07, 0.138],
      bahuX: 0.17, bahuY: 0.44,
      lengan: [0.29, 0.26], rLengan: [0.042, 0.036, 0.036, 0.03], ototLengan: [0.044, 0.042, 0.033, 0.036, 0.027],
      pahaX: 0.08, kaki: [0.42, 0.40], rKaki: [0.058, 0.05, 0.05, 0.038], ototKaki: [0.062, 0.058, 0.044, 0.048, 0.034],
      celanaPenuh: true, lapis: { lenganAtas: "#1f4656", lenganBawah: "#1f4656", paha: "#2b2f36", betis: "#2b2f36" },
      leherR: 0.05, mataR: 0.042, alisR: 0.016, alisL: 0.1
    }),
    lukisBadan: lukisJaketSena,
    aksesori({ KP, R, J, mesh, grup, kain }) {
      kecilkanKepala(KP, 0.5, J);
      rambutSisir(KP, R, mesh, "#16110e");
      const W = this.warna, U = this.ukuran;
      // manset jaket emas di pergelangan
      for (const s of ["L", "R"]) { const m = mesh(new T3.TorusGeometry(0.034, 0.008, 8, 28), kain(W.aksen, 0.5), J["siku" + s], 0, -U.lengan[1] + 0.03, 0); m.rotation.x = PI / 2; }
      // kerah tinggi 3D
      const kr = mesh(new T3.CylinderGeometry(0.06, 0.074, 0.05, 28, 1, true), new T3.MeshStandardMaterial({ color: lin("#10222c"), roughness: 0.8, side: T3.DoubleSide }), J.leher, 0, 0.0, 0.0); kr.name = "kerah";
      // gelang kurir di pergelangan kiri: pita + layar (luar = +X untuk tangan kiri)
      const gl = grup(J.sikuL, 0, -U.lengan[1] + 0.065, 0, "gelang");
      const pita = mesh(new T3.CylinderGeometry(0.036, 0.036, 0.034, 28, 1, true), new T3.MeshStandardMaterial({ color: lin("#111"), roughness: 0.4, side: T3.DoubleSide }), gl); pita.userData.tanpaGaris = true;
      const lc = kanvas(256, 128), layar = new T3.Mesh(new T3.PlaneGeometry(0.05, 0.028), new T3.MeshBasicMaterial({ map: tex(lc), toneMapped: false }));
      layar.position.set(0.0372, 0, 0); layar.rotation.y = PI / 2; layar.userData = { tanpaGaris: true, kanvas: lc }; layar.name = "layarGelang"; gl.add(layar);
      // tas punggung kurir (grup 'tas' di dada, bisa disembunyikan)
      const tas = grup(J.dada, 0, 0.12, -0.125, "tas");
      const mt = kain("#24282e", 0.7), badan = mesh(new T3.BoxGeometry(0.27, 0.32, 0.11), mt, tas, 0, 0, -0.05);
      const tutup = mesh(new T3.BoxGeometry(0.28, 0.13, 0.12), kain("#1a1d22", 0.7), tas, 0, 0.1, -0.052);
      mesh(new T3.BoxGeometry(0.2, 0.018, 0.005), kain(W.aksen, 0.4), tas, 0, 0.02, -0.112);
      // ujung sarung tangan tua menyembul dari celah tas (ditanam di 0:06)
      const ujung = mesh(new T3.BoxGeometry(0.05, 0.06, 0.025), kain("#6a4424", 0.8), tas, 0.08, 0.17, -0.06); ujung.rotation.z = 0.4; ujung.name = "ujungSarungTangan";
      bentukWajah(KP, {});
    }
  };

  // GARDA — mantan rekan Tim Sambung, 40-an, tinggi besar. Mantel taktis arang + garis ungu, topeng logam dua belahan,
  // pelindung lengan kanan berdial (ungu EMP / putih redam), sarung tangan gelap bersulam setengah lambang putih.
  Rig3D.TOKOH.garda = {
    label: "Garda (pemburu)",
    warna: { kulit: "#B07850", baju: "#2a2a33", bajuGelap: "#1c1c23", aksen: "#7b55d8", celana: "#202026", celanaGelap: "#131317", sepatu: "#18181c" },
    ukuran: Object.assign({}, TUBUH_DEWASA, {
      pinggul: 0.97, dalam: 0.66,
      badan: [[-0.12, 0.15], [0, 0.146], [0.12, 0.156], [0.26, 0.182], [0.36, 0.2], [0.42, 0.2], [0.465, 0.178], [0.5, 0.13], [0.525, 0.07], [0.535, 0.0]],
      panggul: [[-0.15, 0.02], [-0.14, 0.1], [-0.11, 0.145], [-0.04, 0.156], [0.03, 0.152], [0.07, 0.145], [0.085, 0.11], [0.09, 0.02]],
      sabuk: [0.07, 0.15],
      bahuX: 0.198, bahuY: 0.455, bukaLengan: 0.05,
      lengan: [0.30, 0.27], rLengan: [0.05, 0.043, 0.043, 0.035], ototLengan: [0.052, 0.05, 0.039, 0.043, 0.031],
      pahaX: 0.088, kaki: [0.44, 0.41], rKaki: [0.064, 0.055, 0.055, 0.042], ototKaki: [0.068, 0.064, 0.048, 0.053, 0.038],
      celanaPenuh: true, lapis: { lenganAtas: "#2a2a33", lenganBawah: "#2a2a33", paha: "#202026", betis: "#202026" },
      leherR: 0.058, mataR: 0.038, alisR: 0.019, alisL: 0.1
    }),
    lukisBadan: lukisMantelGarda,
    aksesori({ KP, R, J, mesh, grup, kain }) {
      kecilkanKepala(KP, 0.5, J);
      const W = this.warna, U = this.ukuran;
      rambutSisir(KP, R, mesh, "#2a2624", "cepak");
      // BEKAS LUKA alis kiri (+X): goresan miring memotong alis
      const lk = diPermukaan(KP, [0.34, 0.4, 0.85], R + 0.006); lk.name = "bekasLuka";
      const gores = mesh(Rig3D.kapsul(0.008, 0.006, 0.12, 10), new T3.MeshStandardMaterial({ color: lin("#8a4a40"), roughness: 0.6 }), lk, 0, 0.05, -0.002); gores.rotation.z = 0.35; gores.scale.z = 0.45; gores.castShadow = false; gores.userData.tanpaGaris = true;
      // TOPENG: dua belahan (kiri = +X, kanan = -X), visor ungu menyala
      const mTop = new T3.MeshStandardMaterial({ color: lin("#1e1e25"), roughness: 0.38, metalness: 0.6, flatShading: true, side: T3.DoubleSide });
      const mTepi = new T3.MeshStandardMaterial({ color: lin("#6c6c7a"), roughness: 0.25, metalness: 0.85, flatShading: true });
      const mVis = new T3.MeshBasicMaterial({ color: new T3.Color(0.9, 0.35, 2.2), toneMapped: false });
      const mLubang = new T3.MeshStandardMaterial({ color: lin("#08080a"), roughness: 0.7 });
      const WS = 6, HS = 9, T0 = 0.74, TL = 1.62;
      for (const [nama, f0, sx] of [["topengKiri", PI / 2, 1], ["topengKanan", PI / 2 - 1.12, -1]]) {
        const g = grup(KP, 0, 0, 0, nama);
        // cangkang bersisi (low-poly): tulang tengah menonjol, alis tegas, dagu meruncing
        const geo = new T3.SphereGeometry(R + 0.045, WS, HS, f0, 1.12, T0, TL), P = geo.attributes.position, q = new V();
        for (let i2 = 0; i2 < P.count; i2++) { const ix = i2 % (WS + 1), iy = Math.floor(i2 / (WS + 1)); q.fromBufferAttribute(P, i2); let dr = 0;
          const tengah = sx > 0 ? ix === 0 : ix === WS; if (tengah && iy > 0 && iy < HS) dr += 0.032;         // tulang tengah
          if (iy === 3) dr += 0.02;                                                                           // alis
          if (ix === (sx > 0 ? 2 : WS - 2) && iy >= 5 && iy <= 7) dr += 0.012;                                 // tulang pipi
          if (iy === HS) dr -= 0.012;
          q.multiplyScalar((q.length() + dr) / q.length()); P.setXYZ(i2, q.x, q.y, q.z); }
        geo.computeVertexNormals();
        // CELAH MATA KIRI terbuka: sisi cangkang di area mata-alis dibuang -> mata, alis & bekas luka terlihat menembus topeng
        if (sx > 0) { const id = geo.index.array, baru = [], a = new V(), b = new V(), c = new V();
          for (let f = 0; f < id.length; f += 3) { a.fromBufferAttribute(P, id[f]); b.fromBufferAttribute(P, id[f + 1]); c.fromBufferAttribute(P, id[f + 2]); const m = a.add(b).add(c).normalize();
            if (!(m.x > 0.12 && m.x < 0.62 && m.y > -0.06 && m.y < 0.5 && m.z > 0.5)) baru.push(id[f], id[f + 1], id[f + 2]); }
          geo.setIndex(baru);
          // bingkai logam di tepi celah: sisi milik tepat satu segitiga tersisa & bersebelahan dengan yang dibuang
          const kunci = (x, y) => (x < y ? x + "_" + y : y + "_" + x);
          const pakai = {}, buang = {}; for (let f = 0; f < id.length; f += 3) { const tri = [id[f], id[f + 1], id[f + 2]]; let disimpan = false; for (let q2 = 0; q2 < baru.length; q2 += 3) if (baru[q2] === tri[0] && baru[q2 + 1] === tri[1] && baru[q2 + 2] === tri[2]) { disimpan = true; break; }
            for (let e = 0; e < 3; e++) { const k2 = kunci(tri[e], tri[(e + 1) % 3]); (disimpan ? pakai : buang)[k2] = 1; } }
          const pa = new V(), pb = new V(); for (const k2 in buang) if (pakai[k2]) { const [i1, i2] = k2.split("_").map(Number); pa.fromBufferAttribute(P, i1); pb.fromBufferAttribute(P, i2); const pj = pa.distanceTo(pb); if (pj < 1e-4) continue;
            const bt = mesh(new T3.CylinderGeometry(0.0055, 0.0055, pj, 6), mTepi, g); bt.position.copy(pa).add(pb).multiplyScalar(0.5); bt.quaternion.setFromUnitVectors(new V(0, 1, 0), pb.clone().sub(pa).normalize()); bt.userData.tanpaGaris = true; } }
        const cg = mesh(geo, mTop, g); cg.name = "cangkangTopeng";
        // visor: celah miring membentuk V (ujung dalam lebih rendah) — tatapan marah
        const vg = diPermukaan(g, [sx * 0.36, 0.13, 0.92], R + 0.058);
        if (sx < 0) { const vs = mesh(new T3.BoxGeometry(0.15, 0.022, 0.02), mVis, vg); vs.rotation.z = sx * 0.3; vs.name = "visor"; vs.userData.tanpaGaris = true;
          const vb = mesh(new T3.BoxGeometry(0.17, 0.04, 0.012), mLubang, vg, 0, 0, -0.004); vb.rotation.z = sx * 0.3; }
        else { const bawah = mesh(new T3.BoxGeometry(0.14, 0.008, 0.012), mVis, vg, 0.01, -0.085, -0.01); bawah.rotation.z = 0.15; bawah.name = "visor"; bawah.userData.tanpaGaris = true; }   // garis ungu tipis di bibir bawah celah
        // ventilasi pipi
        for (let v = 0; v < 3; v++) { const pg = diPermukaan(g, [sx * 0.46, -0.3 - v * 0.09, 0.84], R + 0.052); const b = mesh(new T3.BoxGeometry(0.07 - v * 0.012, 0.012, 0.014), mLubang, pg); b.rotation.z = sx * 0.55; b.userData.tanpaGaris = true; }
        // titik ungu di rahang
        { const pg = diPermukaan(g, [sx * 0.62, -0.45, 0.64], R + 0.05); const d = mesh(new T3.BoxGeometry(0.03, 0.01, 0.01), mVis, pg); d.rotation.z = sx * 0.9; d.name = "visor"; d.userData.tanpaGaris = true; }
        // sirip pelipis menyapu ke belakang-atas
        const fg = diPermukaan(g, [sx * 0.86, 0.32, 0.28], R + 0.03);
        const fin = mesh(new T3.ConeGeometry(0.045, 0.3, 4), mTepi, fg, 0, 0, 0.0); fin.scale.set(1, 1, 0.25);
        fin.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(sx * 0.15, 0.55, -1).normalize().applyQuaternion(fg.quaternion.clone().invert()));
        fin.position.copy(new V(sx * 0.02, 0.07, -0.13).applyQuaternion(fg.quaternion.clone().invert()));
      }
      // retakan di belahan kiri (garis gelap) agar "pecah" terbaca
      // kerah tinggi berdiri
      mesh(new T3.CylinderGeometry(0.068, 0.086, 0.065, 28, 1, true), new T3.MeshStandardMaterial({ color: lin("#14141a"), roughness: 0.8, side: T3.DoubleSide }), J.leher, 0, 0.01, 0);
      // bantalan bahu kanan (asimetris)
      const bp = mesh(new T3.SphereGeometry(1, 24, 16, 0, PI * 2, 0, PI / 2), new T3.MeshStandardMaterial({ color: lin("#33333d"), roughness: 0.4, metalness: 0.5 }), J.bahuR, 0, 0.01, 0); bp.scale.set(0.085, 0.06, 0.085);
      // PELINDUNG LENGAN KANAN + DIAL (luar = -X untuk tangan kanan)
      const gt = grup(J.sikuR, 0, -U.lengan[1] * 0.62, 0, "pelindung");
      mesh(new T3.CylinderGeometry(0.046, 0.042, 0.13, 24), new T3.MeshStandardMaterial({ color: lin("#30303a"), roughness: 0.35, metalness: 0.6 }), gt);
      const dl = grup(gt, -0.046, 0.0, 0, "dial"); dl.rotation.z = PI / 2;
      mesh(new T3.CylinderGeometry(0.03, 0.032, 0.016, 32), new T3.MeshStandardMaterial({ color: lin("#1a1a20"), roughness: 0.3, metalness: 0.8 }), dl, 0, 0.008, 0);
      const cincin = mesh(new T3.TorusGeometry(0.026, 0.0045, 8, 40), new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 0.8, 3.2), toneMapped: false }), dl, 0, 0.017, 0); cincin.rotation.x = PI / 2; cincin.name = "cincinDial"; cincin.userData.tanpaGaris = true;
      const jarum = mesh(new T3.BoxGeometry(0.006, 0.006, 0.022), new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 0.8, 3.2), toneMapped: false }), dl, 0, 0.018, 0.009); jarum.name = "jarumDial"; jarum.userData.tanpaGaris = true;
      // garis sirkuit menyala di lengan bawah kanan
      for (const z of [0.02, -0.02]) { const gs = mesh(new T3.BoxGeometry(0.003, 0.1, 0.004), cincin.material, gt, -0.047, 0, z); gs.userData.tanpaGaris = true; gs.name = "sirkuit"; }
      bentukWajah(KP, { lebar: 0.95, rahang: 0.26, dagu: 0.16, maju: 0.07, mata: [1.18, 0.72] });
    }
  };

  // NALA — adik Sena, ±9 tahun, dirawat di klinik. Piyama klinik biru muda, benang merah di pergelangan kiri.
  Rig3D.TOKOH.nala = {
    label: "Nala (adik)",
    skala: 0.66,
    warna: { kulit: "#C99070", baju: "#9cc8e0", bajuGelap: "#78a8c4", celana: "#9cc8e0", celanaGelap: "#78a8c4", sepatu: "#f2efe8" },
    ukuran: Object.assign({}, TUBUH_DEWASA, {
      pinggul: 0.86, dalam: 0.7,
      badan: [[-0.12, 0.13], [0, 0.128], [0.12, 0.13], [0.26, 0.138], [0.35, 0.14], [0.41, 0.134], [0.45, 0.115], [0.48, 0.08], [0.5, 0.04], [0.505, 0.0]],
      sabuk: null,
      bahuX: 0.14, bahuY: 0.43,
      lengan: [0.27, 0.24], rLengan: [0.036, 0.031, 0.031, 0.026], ototLengan: [0.037, 0.035, 0.028, 0.03, 0.024],
      pahaX: 0.075, kaki: [0.38, 0.36], rKaki: [0.052, 0.045, 0.045, 0.034], ototKaki: [0.054, 0.05, 0.04, 0.042, 0.031],
      celanaPenuh: true, lapis: { lenganAtas: "#9cc8e0", lenganBawah: "#9cc8e0", paha: "#9cc8e0", betis: "#9cc8e0" },
      leherR: 0.045, mataR: 0.058, alisR: 0.012, alisL: 0.075
    }),
    lukisBadan: lukisBajuNala,
    aksesori({ KP, R, J, mesh, grup, kain }) {
      kecilkanKepala(KP, 0.66, J);
      const U = this.ukuran, hm = new T3.MeshStandardMaterial({ color: lin("#1a1310"), roughness: 0.8 });
      const rb = mesh(new T3.SphereGeometry(R + 0.012, 48, 24, 0, PI * 2, 0, 1.3), hm, KP); rb.rotation.x = -0.2;
      mesh(new T3.SphereGeometry(R + 0.01, 48, 24, PI / 2 + 1.1, PI * 2 - 2.2, 0.4, 1.6), hm, KP);
      // kuncir dua kecil
      for (const sx of [1, -1]) { const k = mesh(new T3.SphereGeometry(1, 16, 12), hm, KP, sx * R * 0.85, R * 0.1, -R * 0.45); k.scale.set(0.07, 0.11, 0.07); k.rotation.z = sx * 0.5; }
      // BENANG MERAH di pergelangan kiri + simpul
      const bn = new T3.MeshStandardMaterial({ color: lin("#d8202a"), roughness: 0.6 });
      const gl = grup(J.sikuL, 0, -U.lengan[1] + 0.04, 0, "benangMerah");
      const t = mesh(new T3.TorusGeometry(0.03, 0.0045, 8, 32), bn, gl); t.rotation.x = PI / 2; t.userData.tanpaGaris = true;
      const s = mesh(new T3.SphereGeometry(0.008, 10, 8), bn, gl, 0.031, -0.004, 0); s.userData.tanpaGaris = true;
      for (const a of [0.5, -0.4]) { const e = mesh(new T3.CylinderGeometry(0.003, 0.003, 0.026, 6), bn, gl, 0.034, -0.016, a * 0.01); e.rotation.z = a; e.userData.tanpaGaris = true; }
    }
  };

  // ---------- ekspresi tambahan (objek EKSPRESI, dipakai lewat k.setEkspresiLangsung(Afterglow.EKS.tegang)) ----------
  const isi = (o) => Object.assign({ alis: 0, alisT: 0, miring: 0, kelopak: 0.2, pupil: 1, lebar: 0.4, senyum: 0, buka: 0, gigi: 0, pipi: 0, lidah: 0, sebelah: 0 }, o);
  const EKS = {
    tegang:  isi({ alis: 0.32, alisT: -0.006, kelopak: 0.4, pupil: 0.85, lebar: 0.36, senyum: -0.3, buka: 0.04 }),
    tekad:   isi({ alis: 0.4, alisT: -0.01, kelopak: 0.42, pupil: 0.9, lebar: 0.5, senyum: -0.15, buka: 0.12, gigi: 1 }),
    terengah: isi({ alis: -0.1, alisT: 0.004, kelopak: 0.3, lebar: 0.42, senyum: -0.2, buka: 0.42 }),
    dingin:  isi({ alis: 0.2, alisT: -0.008, kelopak: 0.5, pupil: 0.8, lebar: 0.36, senyum: -0.1 }),
    getir:   isi({ alis: -0.3, alisT: 0.003, kelopak: 0.4, lebar: 0.4, senyum: -0.45, buka: 0.04 }),
    lega:    isi({ alis: -0.18, alisT: 0.004, kelopak: 0.35, lebar: 0.55, senyum: 0.45, pipi: 0.2 }),
    tidur:   isi({ alis: -0.05, kelopak: 1, lebar: 0.3, senyum: 0.05 })
  };

  // ---------- pembuat & alat ----------
  function buat(nama, opt) {
    const D = Rig3D.TOKOH[nama]; D.ukuran.kepalaR = R0;              // bangun kepala pada ukuran normal
    const k = Rig3D.buat(nama, opt);
    const sk = k.J.tengkorak.scale.x; D.ukuran.kepalaR = R0 * sk;     // jari-jari efektif (dorongan tangan keluar kepala) — U dibaca saat dipakai
    k.kulitMat = k.J.tengkorak.children.find((o) => o.isMesh).material;
    k.afterglow = { nama };
    if (nama === "garda") { dial(k, 0, 1); topeng(k, false); }
    if (nama === "sena") gelang(k, "ADIK|9%", "#ffb43a");
    k.setEkspresiLangsung(EKS.dingin);
    return k;
  }

  // sulaman setengah lambang Tim Sambung: satu tangan terbuka membentuk setengah lingkaran
  function teksturSulaman(warna, cermin) {
    const c = kanvas(256, 256), x = c.getContext("2d"); x.translate(128, 128); if (cermin) x.scale(-1, 1);
    x.strokeStyle = warna; x.fillStyle = warna; x.lineCap = "round"; x.lineJoin = "round";
    x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 86, PI * 0.5, PI * 1.5); x.stroke();                   // setengah lingkaran
    x.beginPath(); x.ellipse(-40, 6, 30, 38, 0, 0, PI * 2); x.fill();                                     // telapak
    for (let i = 0; i < 4; i++) { x.lineWidth = 13; x.beginPath(); x.moveTo(-32 + i * 0, -22 + i * 16); x.lineTo(14, -44 + i * 22); x.stroke(); }   // jari menjulur ke tengah
    x.lineWidth = 12; x.beginPath(); x.moveTo(-58, 30); x.lineTo(-30, 60); x.stroke();                     // jempol
    x.setLineDash([10, 9]); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 104, PI * 0.5, PI * 1.5); x.stroke();   // jahitan
    return tex(c);
  }
  // pakai/lepas sarung tangan s; nyala 0..1 (Sena: jahitan & sulaman emas menyala; Garda: sulaman putih)
  function sarungTangan(k, s, pakai, nyala) {
    const A = k.afterglow, J = k.J, key = "st" + s;
    if (!A[key]) {
      const sena = A.nama === "sena", sx = s === "L" ? 1 : -1;
      const warnaKulit = sena ? "#6a4424" : "#1e1e24", aksen = sena ? [3.2, 2.1, 0.6] : [2.6, 2.6, 2.6];
      const m = new T3.MeshStandardMaterial({ color: lin(warnaKulit), roughness: sena ? 0.75 : 0.45, metalness: sena ? 0 : 0.2, emissive: new T3.Color(aksen[0] * 0.1, aksen[1] * 0.1, aksen[2] * 0.1), emissiveIntensity: 0 });
      const meshes = []; J["tangan" + s].traverse((o) => { if (o.isMesh && o.material === k.kulitMat) meshes.push(o); });
      // manset
      const mns = new T3.Mesh(new T3.CylinderGeometry(0.037, 0.034, 0.05, 24, 1, true), m); mns.position.y = 0.0; mns.material.side = T3.DoubleSide; J["tangan" + s].add(mns);
      // sulaman di punggung tangan (punggung = -Z lokal telapak)
      const tel = J["tangan" + s].getObjectByName("telapak" + s), H = k.U.tangan;
      const sMat = new T3.MeshBasicMaterial({ map: teksturSulaman(sena ? "#f0b848" : "#f4f4f4", s === "R"), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const sul = new T3.Mesh(new T3.PlaneGeometry(H.lebar * 0.95, H.lebar * 0.95), sMat); sul.position.set(0, -H.panjang * 0.55, -H.tebal / 2 - 0.0035); sul.rotation.y = PI; sul.userData.tanpaGaris = true; sul.renderOrder = 3; tel.add(sul);
      const jh = new T3.Mesh(new T3.TorusGeometry(0.0365, 0.0025, 6, 32), new T3.MeshBasicMaterial({ color: new T3.Color(aksen[0] * 0.35, aksen[1] * 0.35, aksen[2] * 0.35), toneMapped: false })); jh.rotation.x = PI / 2; jh.position.y = -0.024; jh.userData.tanpaGaris = true; J["tangan" + s].add(jh);
      A[key] = { m, meshes, mns, sul, sMat, jh, aksen };
    }
    const G = A[key], n = Math.max(0, Math.min(1, nyala || 0));
    G.meshes.forEach((o) => (o.material = pakai ? G.m : k.kulitMat));
    G.mns.visible = G.sul.visible = G.jh.visible = !!pakai;
    G.m.emissiveIntensity = n * 0.55;
    const b = 0.55 + n * 1.9; G.sMat.color.setRGB(b, b, b);
    G.jh.material.color.setRGB(G.aksen[0] * (0.25 + n * 0.75), G.aksen[1] * (0.25 + n * 0.75), G.aksen[2] * (0.25 + n * 0.75));
  }
  // dial Garda: campur 0 = ungu (EMP) .. 1 = putih (redam); kuat = pendar
  const UNGU = [0.9, 0.32, 2.3], PUTIH = [2.6, 2.6, 2.7];
  function dial(k, campur, kuat) {
    const c = Math.max(0, Math.min(1, campur)), q = kuat == null ? 1 : kuat, col = UNGU.map((u, i) => (u + (PUTIH[i] - u) * c) * (0.25 + 0.75 * q));
    const cn = k.root.getObjectByName("cincinDial"); if (cn) cn.material.color.setRGB(col[0], col[1], col[2]);   // material dipakai bersama jarum? tidak: jarum & sirkuit
    k.root.traverse((o) => { if (o.name === "jarumDial" || o.name === "sirkuit" || o.name === "visor") o.material.color.setRGB(col[0], col[1], col[2]); });
    const jr = k.root.getObjectByName("dial"); if (jr) jr.children.forEach((o) => { if (o.name === "jarumDial") { o.position.set(Math.sin(-c * 2.4) * 0.009, 0.018, Math.cos(-c * 2.4) * 0.009); o.rotation.y = -c * 2.4; } });
  }
  function topeng(k, kiriPecah) { const a = k.root.getObjectByName("topengKiri"); if (a) a.visible = !kiriPecah; const b = k.root.getObjectByName("topengKanan"); if (b) b.visible = true; }
  function lepasTopeng(k) { for (const n of ["topengKiri", "topengKanan"]) { const a = k.root.getObjectByName(n); if (a) a.visible = false; } }
  function tas(k, tampil) { const t = k.root.getObjectByName("tas"); if (t) t.visible = !!tampil; }
  // layar gelang: "JUDUL|ANGKA"
  function gelang(k, teks, warna) {
    const L = k.root.getObjectByName("layarGelang"); if (!L) return; const c = L.userData.kanvas, x = c.getContext("2d"), [a, b] = String(teks).split("|");
    x.fillStyle = "#050607"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = warna || "#ffb43a"; x.textAlign = "center"; x.textBaseline = "middle";
    if (b) { x.font = "700 26px Arial"; x.fillText(a, 128, 26); x.font = "900 74px Arial Black, Arial"; x.fillText(b, 128, 84); }
    else { x.font = "800 34px Arial"; x.fillText(a, 128, 64); }
    L.material.map.needsUpdate = true; L.material.color.setRGB(1.5, 1.5, 1.5);
  }

  // ---------- KAPSUL inti energi ----------
  function kapsul() {
    const g = new T3.Group(); g.name = "kapsul";
    const panjang = 0.2, r = 0.036;
    const kaca = new T3.Mesh(new T3.CylinderGeometry(r, r, panjang * 0.78, 36, 1, true), new T3.MeshStandardMaterial({ color: lin("#cfe8ff"), roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, side: T3.DoubleSide, depthWrite: false }));
    kaca.userData.tanpaGaris = true; g.add(kaca);
    // retakan: tekstur garis emas di permukaan kaca (muncul bertahap)
    const rc = kanvas(512, 256), rx = rc.getContext("2d"); let sd = 5; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    rx.strokeStyle = "#fff"; rx.lineWidth = 3; for (let i = 0; i < 9; i++) { let px = 200 + rn() * 110, py = 128 + (rn() - 0.5) * 40; rx.beginPath(); rx.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (rn() - 0.5) * 90; py += (rn() - 0.5) * 70; rx.lineTo(px, py); } rx.stroke(); }
    const retakM = new T3.MeshBasicMaterial({ map: tex(rc), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, color: new T3.Color(3.2, 2.2, 0.8), blending: T3.AdditiveBlending });
    const retak = new T3.Mesh(new T3.CylinderGeometry(r * 1.004, r * 1.004, panjang * 0.78, 36, 1, true), retakM); retak.userData.tanpaGaris = true; g.add(retak);
    // inti bercahaya
    const intiM = new T3.MeshBasicMaterial({ color: new T3.Color(4.2, 2.7, 0.9), toneMapped: false });
    const inti = new T3.Mesh(new T3.SphereGeometry(r * 0.55, 24, 18), intiM); inti.scale.y = 2.4; inti.userData.tanpaGaris = true; g.add(inti);
    const halo = new T3.Mesh(new T3.SphereGeometry(r * 0.85, 24, 18), new T3.MeshBasicMaterial({ color: new T3.Color(1.4, 0.8, 0.2), transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, blending: T3.AdditiveBlending })); halo.scale.y = 2.2; halo.userData.tanpaGaris = true; g.add(halo);
    // tutup logam + cincin emas
    const logam = new T3.MeshStandardMaterial({ color: lin("#3a3d44"), roughness: 0.3, metalness: 0.85 }), emas = new T3.MeshStandardMaterial({ color: lin("#d8a840"), roughness: 0.25, metalness: 0.9 });
    for (const sy of [1, -1]) {
      const tp = new T3.Mesh(new T3.CylinderGeometry(r * 1.12, r * 1.05, panjang * 0.13, 32), logam); tp.position.y = sy * panjang * 0.43; tp.castShadow = true; g.add(tp);
      const cn = new T3.Mesh(new T3.TorusGeometry(r * 1.1, 0.004, 8, 32), emas); cn.rotation.x = PI / 2; cn.position.y = sy * panjang * 0.375; g.add(cn);
      const uj = new T3.Mesh(new T3.SphereGeometry(r * 0.7, 20, 10, 0, PI * 2, 0, PI / 2), logam); uj.position.y = sy * panjang * 0.495; if (sy < 0) uj.rotation.x = PI; g.add(uj);
    }
    const lampu = new T3.PointLight(new T3.Color(1, 0.72, 0.32), 1.6, 3.2, 2); g.add(lampu);
    function update(t, o) {
      o = o || {}; const n = o.nyala == null ? 1 : o.nyala, kacau = o.kacau || 0;
      const d = 0.5 + 0.5 * Math.sin(t * (o.laju || 3.2) + Math.sin(t * 7.3) * kacau * 2.5);
      const den = (o.denyut == null ? 1 : o.denyut) * d, s = 1 + 0.08 * den + kacau * 0.25 * Math.abs(Math.sin(t * 17));
      inti.scale.set(s, 2.4 * s, s); halo.scale.set(s * 1.05, 2.2 * s, s * 1.05);
      const b = n * (0.75 + 0.35 * den); intiM.color.setRGB(4.2 * b, 2.7 * b, 0.9 * b); halo.material.opacity = 0.35 * n;
      lampu.intensity = (o.lampu == null ? 1.6 : o.lampu) * n * (0.8 + 0.3 * den);
      retakM.opacity = Math.min(1, o.retak || 0) * (0.6 + 0.4 * den);
    }
    update(0); return { grup: g, inti, lampu, update };
  }

  // ---------- pose aksi siap pakai (rotasi sendi radian; lihat Rig3D.POSE_DASAR) ----------
  const POSE = {
    lari: { pinggulP: [0, -0.05, 0], pinggul: [0.14, 0.12, 0], perut: [0.1, -0.06, 0], dada: [0.1, -0.12, 0], leher: [-0.1, 0, 0], kepala: [-0.18, 0.06, 0],
      pahaL: [-1.15, 0, 0.04], lututL: [0.85, 0, 0], kakiL: [0.15, 0, 0], pahaR: [0.5, 0, -0.04], lututR: [1.45, 0, 0], kakiR: [0.45, 0, 0],
      lenganL: [0.75, 0, 0.18], sikuL: [-1.35, 0, 0], lenganR: [-0.85, 0, -0.22], sikuR: [-0.75, 0, 0] },
    kudaKuda: { pinggulP: [0, -0.07, 0], pinggul: [0, 0.55, 0], perut: [0.06, -0.2, 0], dada: [0.08, -0.32, 0], kepala: [-0.05, -0.05, 0],
      pahaL: [-0.55, 0, 0.18], lututL: [0.6, 0, 0], kakiL: [-0.05, 0, -0.1], pahaR: [0.35, 0, -0.2], lututR: [0.35, 0, 0], kakiR: [0, 0, 0.1],
      lenganL: [-0.75, 0, 0.35], sikuL: [-2.0, 0, 0], lenganR: [-1.45, 0.1, -0.12], sikuR: [-0.15, 0, 0] },
    kepalTinju: { pinggulP: [0, -0.03, 0], dada: [0.04, 0, 0], kepala: [0.2, 0, 0], lenganR: [-1.2, 0, -0.35], sikuR: [-1.6, 0, 0], lenganL: [0.05, 0, 0.12], sikuL: [-0.2, 0, 0] }
  };

  window.Afterglow = { buat, sarungTangan, dial, topeng, lepasTopeng, tas, gelang, kapsul, EKS, POSE, R0 };
})();
