/* SET "PENALTI TARKAM" (turunan set-lapangan.js Kiper Diam, 22 Des 2026): lapangan KERING berdebu, tanpa genangan/lumpur, gawang tiang bambu, spanduk PIALA KADES, tenda panitia + Piala Kades, kursi lipat + payung Bang Ronal.
   Asal: SET "KIPER DIAM" — SetLapangan.buat(K) -> { T, gawang, bola, papan, piala, jejak, ..., update(t) }
   Garis gawang di z = 0 (mulut gawang menghadap +Z), titik putih z = 6,6. Kanan PENENDANG = +X (pojok kanan). Bejo bergeser ke -X.
   Lapangan tarkam sehabis hujan: rumput botak, lumpur di mulut gawang & titik putih, genangan, garis kapur pudar, tali + penonton, pohon & rumah. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  let sd = 211; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function derau(s) { const n = 64, g = new Float32Array(n * n); let q = s; for (let i = 0; i < n * n; i++) g[i] = (q = (q * 16807) % 2147483647) / 2147483647;
    const h = (x, y) => g[(((y % n) + n) % n) * n + (((x % n) + n) % n)], sm = (t) => t * t * (3 - 2 * t);
    const f = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b); return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; };
    return (x, y) => f(x, y) * 0.55 + f(x * 2.1, y * 2.1) * 0.28 + f(x * 4.3, y * 4.3) * 0.17; }

  function buat(K) {
    const { scene } = K, PB = window.PropBola, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = !window.TANPA_BAYANG;   // kerangka-adegan.js: baris penyala bayangan tertelan komentar (ditemukan 19 Des)
    SetKampung.latarJauh(G, { kecuali: 21, rumah: [[-12, -15, 0.35], [-3.5, -17, 0.05], [6, -16.5, -0.1], [14, -14, -0.4], [-19, -4, 1.2], [19.5, -3, -1.2], [-19, 9, P / 2], [20, 10, -P / 2]] });

    // ---------- tanah lapangan: 1 tekstur unik (x -13..13, z -7..19): rumput, tanah botak, lumpur, garis kapur ----------
    const X0 = -13, Z0 = -7, L = 26, N = 2048, GW = 4.6, n1 = derau(17), n2 = derau(71);
    const GEN = []; const GEN_LAMA = [[-1.75, 1.5, 0.62, 0.3], [1.35, 2.6, 0.75, 0.36], [0.75, 7.6, 0.5, 0.26], [-3.3, 4.4, 0.8, 0.42], [3.6, 5.6, 0.7, 0.34], [-1.2, 10, 0.9, 0.4], [4.8, 1.2, 0.6, 0.3], [-0.75, 3.7, 0.55, 0.25], [0.95, 1.15, 0.42, 0.2], [-2.6, 7.4, 0.8, 0.4], [2.2, 8.6, 0.8, 0.36], [0.2, 12.2, 0.8, 0.34]];   // genangan: x, z, jari-jari x, z
    const basah = (x, z) => { const a = Math.exp(-((x / 2.9) ** 2 + ((z - 0.75) / 1.5) ** 2)), b = Math.exp(-((x / 1.0) ** 2 + ((z - 6.7) / 1.1) ** 2)), j = 0.62 * Math.exp(-((x / 1.2) ** 2)) * ss(-0.4, 1, z) * (1 - ss(9, 12, z)); let m = Math.max(a, b, j);
      for (const [gx, gz, ra, rb] of GEN) m = Math.max(m, 1.15 * Math.exp(-(((x - gx) / (ra * 1.35)) ** 2 + ((z - gz) / (rb * 1.5)) ** 2))); return m; };
    const kadar = (x, z) => basah(x, z) + (n1(x * 1.3, z * 1.3) - 0.5) * 0.75;
    // lukis(x0, z0, lebar, dalam, piksel/m): warna + kasar/tinggi; dipakai untuk lapangan penuh & tambalan rinci (mulut gawang, titik putih) agar close-up tetap tajam
    const lukis = (X0, Z0, LX, LZ, m2, y) => { const N = Math.round(LX * m2), NZ = Math.round(LZ * m2), cv = document.createElement("canvas"), rv = document.createElement("canvas"); cv.width = rv.width = N; cv.height = rv.height = NZ; sd = 977;
    const c = cv.getContext("2d"), c2 = rv.getContext("2d"), im = c.createImageData(N, NZ), ir = c2.createImageData(N, NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < N; i++) {
      const x = X0 + (i + 0.5) / m2, z = Z0 + (j + 0.5) / m2, e = n2(x * 5, z * 5) * 0.6 + n2(x * 17, z * 17) * 0.4, f = rnd(), b = kadar(x, z), lum = 0, tn = Math.max(ss(0.18, 0.42, b), 0.7 * ss(0.58, 0.78, n1(x * 0.55 + 31, z * 0.55 - 7))), pita = Math.floor(z / 1.6) & 1 ? 8 : -6;
      const W = [[112 + e * 38 + f * 16 + pita, 120 + e * 30 + f * 10, 64 + e * 26 + f * 6], [168 + e * 40 + f * 18 + pita, 136 + e * 30 + f * 10, 92 + e * 26 + f * 8], [40 + e * 22 + f * 10, 48 + e * 24 + f * 6, 22 + e * 22 + f * 4]], k = (j * N + i) * 4;
      for (let q = 0; q < 3; q++) { const [r, t, l] = W[q], v = r + (t - r) * tn; im.data[k + q] = v + (l - v) * lum; ir.data[k + q] = 235 - lum * (215 - 150 * e); } im.data[k + 3] = ir.data[k + 3] = 255; }
    c.putImageData(im, 0, 0); c2.putImageData(ir, 0, 0);
    const px = (x) => (x - X0) * m2, pz = (z) => (z - Z0) * m2;
    const kapur = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) * 110); for (let i = 0; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, a = 0.6 + 0.6 * (n1(x * 4 + 9, z * 4) - 0.35); if (a < 0.28) continue;
        c.fillStyle = `rgba(248,246,236,${Math.min(0.9, a)})`; c.beginPath(); c.arc(px(x) + (rnd() - 0.5) * 0.006 * m2, pz(z) + (rnd() - 0.5) * 0.006 * m2, 0.034 * m2 * (0.75 + 0.5 * n2(x * 9, z * 9)), 0, P * 2); c.fill(); } };
    [[-11, 0, 11, 0], [-3.5, 0, -3.5, 2.6], [3.5, 0, 3.5, 2.6], [-3.5, 2.6, 3.5, 2.6], [-6.4, 0, -6.4, 9], [6.4, 0, 6.4, 9], [-6.4, 9, 6.4, 9], [-11, 0, -11, 18], [11, 0, 11, 18]].forEach((q) => kapur(...q));
    c.fillStyle = "rgba(250,248,240,.95)"; c.beginPath(); c.arc(px(0), pz(6.6), 0.11 * m2, 0, P * 2); c.fill(); kapur(0, 0, 0, 0.34);   // titik putih + tanda tengah garis gawang (pembanding jejak kaki)
    if (y) { c.globalCompositeOperation = "destination-out"; const f = 0.3 * m2; for (const [a, b, p, q, w, h] of [[0, 0, f, 0, f, NZ], [N, 0, N - f, 0, -f, NZ], [0, 0, 0, f, N, f], [0, NZ, 0, NZ - f, N, -f]]) { const g = c.createLinearGradient(a, b, p, q); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(a, b, w, h); } c.globalCompositeOperation = "source-over"; }   // tepi tambalan memudar: tak ada garis sambungan
    const tx = new T3.CanvasTexture(cv), tr = new T3.CanvasTexture(rv); tx.encoding = T3.sRGBEncoding; tx.anisotropy = tr.anisotropy = 16;
    const tnh = mk(new T3.PlaneGeometry(LX, LZ), new T3.MeshStandardMaterial({ map: tx, roughnessMap: tr, roughness: 1, bumpMap: tr, bumpScale: 0.012, transparent: !!y, depthWrite: !y, polygonOffset: !!y, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), G, X0 + LX / 2, y, Z0 + LZ / 2); tnh.rotation.x = -P / 2; tnh.castShadow = false; tnh.userData.tanpaTinta = true; tnh.name = "lapangan"; if (y) tnh.renderOrder = -5; };
    lukis(X0, Z0, L, L, N / L, 0); lukis(-2.6, -0.3, 5.2, 2.4, 330, 0.002); lukis(-1.2, 5.5, 2.4, 2.4, 330, 0.002);
    // genangan: permukaan licin memantulkan langit, tepi bergelombang
    const air = new T3.MeshStandardMaterial({ color: lin("#86a6bc"), roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.9, envMapIntensity: 1.6 });
    const kc = document.createElement("canvas"); kc.width = 256; kc.height = 32; { const q = kc.getContext("2d"); q.fillStyle = "#fff"; q.beginPath(); q.ellipse(128, 16, 126, 13, 0, 0, P * 2); q.fill(); }
    const kil = new T3.MeshStandardMaterial({ color: lin("#e8f4fc"), alphaMap: new T3.CanvasTexture(kc), transparent: true, opacity: 0.75, roughness: 0.3, depthWrite: false });
    GEN.forEach(([x, z, a, b], i) => { const s = new T3.Shape(), n = 40; for (let k = 0; k <= n; k++) { const u = (k / n) * P * 2, r = 1 + 0.16 * Math.sin(u * 3 + i * 1.7) + 0.09 * Math.sin(u * 5 + i); s[k ? "lineTo" : "moveTo"](Math.cos(u) * a * r, Math.sin(u) * b * r); }
      const o = mk(new T3.ShapeGeometry(s, 4), air, G, x, 0.005, z); o.rotation.x = -P / 2; o.castShadow = false; o.userData.tanpaTinta = true; o.name = "genangan";
      for (let k = 0; k < 2; k++) { const q = mk(new T3.PlaneGeometry(a * (0.7 - k * 0.3), b * 0.1), kil, G, x - a * (0.15 - k * 0.35), 0.007, z - b * (0.3 - k * 0.5)); q.rotation.x = -P / 2; q.castShadow = false; q.userData.tanpaTinta = true; q.renderOrder = 2; } });   // kilau pantulan langit
    // gumpalan lumpur kecil + rumpun rumput di area yang tak botak
    const lm = mat("#b08a5a", 0.95); for (let i = 0; i < 70; i++) { const t = i % 3 === 2, x = (rnd() - 0.5) * (t ? 2 : 5.2), z = t ? 6.7 + (rnd() - 0.5) * 2 : 0.2 + rnd() * 2, s = 0.014 + rnd() * 0.03; if (Math.abs(x) < 0.6 && z < 0.5) continue; const o = mk(new T3.SphereGeometry(1, 8, 6), lm, G, x, 0.002, z); o.scale.set(s * 1.4, s * 0.45, s); o.rotation.y = rnd() * 3; o.userData.tanpaTinta = true; }
    { const A = [], B = []; for (let i = 0; i < 1700; i++) { const x = (rnd() - 0.5) * 25, z = -6.5 + rnd() * 24; if (kadar(x, z) < 0.16) (Math.abs(x) > 9 || z < -2 ? B : A).push([x, z]); } Rincian.rumput(G, A, { n: 4, tinggi: 0.075, sebar: 0.18 }); Rincian.rumput(G, B, { n: 6, tinggi: 0.2, sebar: 0.22 }); }

    // ---------- tiang bambu, umbul-umbul, tali pembatas, spanduk ----------
    const bambu = mat("#c9a45a", 0.6), bmT = mat("#8f6f34", 0.7), tiang = (x, z, h) => { mk(new T3.CylinderGeometry(0.035, 0.045, h, 10), bambu, G, x, h / 2, z); for (let y = 0.35; y < h; y += 0.42) mk(new T3.CylinderGeometry(0.046, 0.046, 0.018, 10), bmT, G, x, y, z); };
    [[-9.2, -3.95], [-2.4, -3.95], [2.4, -3.95], [9.2, -3.95]].forEach(([x, z]) => tiang(x, z, Math.abs(x) < 3 ? 4.2 : 3.4));
    Rincian.umbul(G, new V(-9.2, 3.3, -3.95), new V(-2.4, 3.3, -3.95), { n: 17, turun: 0.3 }); Rincian.umbul(G, new V(2.4, 3.3, -3.95), new V(9.2, 3.3, -3.95), { n: 17, turun: 0.3 });
    const sp = PB.spanduk(window.SPANDUK_ATAS || "PIALA KADES", window.SPANDUK_BAWAH || "TARKAM ANTARKAMPUNG", 4.7, 0.95, "#ffd21a", "#14204a"); sp.position.set(0, 3.62, -3.88); G.add(sp);
    const tali = mat("#e8e2cc", 0.8), bentang = (a, b) => mk(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).setY(a.y - 0.07), b), 12, 0.011, 6), tali, G);
    const ruas = (Q) => { Q.forEach(([x, z]) => tiang(x, z, 1.0)); for (let i = 0; i + 1 < Q.length; i++) for (const y of [0.55, 0.9]) bentang(new V(Q[i][0], y, Q[i][1]), new V(Q[i + 1][0], y, Q[i + 1][1])); };
    { const q = []; for (let x = -7.6; x <= 7.7; x += 1.9) q.push([x, -2.7]); ruas(q); } for (const s of [-1, 1]) { const q = []; for (let z = -2.7; z <= 16; z += 2.1) q.push([s * 7.6, z]); ruas(q); }

    // ---------- gawang, bola, papan skor, meja piala, bangku, jejak ----------
    const gawang = PB.gawang({ W: GW }); G.add(gawang); { const PP = window.PropPenalti; if (PP) gawang.traverse((m) => { if (m.isMesh && m.material && m.material.map && !m.material.transparent) m.material = PP.matBambu(); }); } const bola = PB.bola(); scene.add(bola); bola.position.set(0, 0.125, 6.6);
    const papan = PB.papanSkor(); papan.position.set(-4.9, 0, -0.9); papan.rotation.y = 0.5; G.add(papan);
    const meja = new T3.Group(); meja.position.set(5.3, 0, -0.8); meja.rotation.y = -0.45; G.add(meja); mk(new T3.BoxGeometry(0.95, 0.04, 0.55), mat("#b5793e", 0.7), meja, 0, 0.73, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) mk(new T3.BoxGeometry(0.05, 0.71, 0.05), mat("#7a4e28", 0.8), meja, a * 0.42, 0.355, b * 0.22);
    mk(new T3.BoxGeometry(1.0, 0.26, 0.6), mat("#c8281e", 0.8), meja, 0, 0.635, 0).name = "taplak"; const piala = PB.piala(); piala.position.set(0, 0.766, 0.02); piala.scale.setScalar(1.9); meja.add(piala);
    const PP = window.PropPenalti, X = {}; if (PP) { X.tenda = PP.tenda(); X.tenda.position.copy(meja.position); X.tenda.rotation.y = meja.rotation.y; G.add(X.tenda); X.kursi = PP.kursiLipat(); X.kursi.position.set(-6.3, 0, 3.2); X.kursi.rotation.y = 1.25; G.add(X.kursi); X.payung = PP.payung(); X.payung.position.set(-6.58, 0, 2.9); G.add(X.payung); }
    for (const s of [-1, 1]) { const b = PB.bangku(2.6); b.position.set(s * 6.9, 0, 6.2); b.rotation.y = -s * P / 2; G.add(b); }
    const jejak = new T3.Group(); G.add(jejak); [[-0.32, 0.17, -0.16], [-0.08, 0.17, 0.16]].forEach(([x, z, r]) => { const j = PB.jejak(); j.position.set(x, 0.006, z); j.rotation.y = P + r; jejak.add(j); }); jejak.visible = false;   // pusat -0,2 m dari tanda tengah
    return { grup: G, gawang, bola, papan, piala, meja, jejak, spanduk: sp, X, T: { kursiRonal: new V(-6.3, 0, 3.2), titikPutih: new V(0, 0, 6.6), kiper: new V(0, 0, 0.18), kiperGeser: new V(-0.2, 0, 0.18), pojokKanan: new V(GW / 2 - 0.3, 1.45, 0), pojokKiri: new V(-GW / 2 + 0.35, 0.35, 0), kapten: new V(-2.9, 0, 3.4), pelatih: new V(5.8, 0, 4.4), wasit: new V(2.6, 0, 5.4) }, update() {} };
  }
  window.SetTarkam = { buat };
})();
