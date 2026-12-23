/* PROPERTI LELE "KETUK EMBER" — karung pelet, tumpukan pelet, ember berisi pelet, segenggam pelet.
   PropLele.karung({ buka })            -> Group (asal di dasar). Karung anyaman plastik putih bercetak "PELET IKAN" (tanpa merek asli). buka: bagian atas digulung, pelet terlihat
   PropLele.tumpuk(par, r, h, n, y)     -> InstancedMesh butir pelet bertumpuk kerucut (r jari-jari, h tinggi) + inti kerucut
   PropLele.emberPelet(o)               -> Properti.ember biru tanpa lubang + pelet di dalamnya (o.isi 0..1)
   PropLele.genggam()                   -> segenggam pelet kecil (untuk ditempel ke telapak tangan) */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; par.add(o); return o; };
  let sd = 29; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

  // anyaman karung plastik + cetakan hijau
  const txKarung = () => kanvas(660, 1024, (c, w, h) => {
    c.fillStyle = "#eeebe2"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { c.fillStyle = y % 12 ? "rgba(190,184,170,.35)" : "rgba(255,255,255,.5)"; c.fillRect(0, y, w, 3); }
    for (let x = 0; x < w; x += 6) { c.fillStyle = "rgba(170,164,150,.18)"; c.fillRect(x, 0, 2, h); }
    // cetakan (UV box: tiap sisi memakai seluruh tekstur)
    for (const ox of [0]) {
      const cx = w / 2;
      c.fillStyle = "#1f8a4a"; c.fillRect(30, 150, w - 60, 16); c.fillRect(30, h - 210, w - 60, 16);
      c.fillStyle = "#1f8a4a"; c.font = "900 92px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("PELET", cx, 300, w - 140);
      c.font = "900 54px Arial Black, Arial"; c.fillStyle = "#e8742a"; c.fillText("IKAN LELE", cx, 395, w - 160);
      // ikon lele
      c.save(); c.translate(cx, 560); c.scale(0.8, 0.8); c.fillStyle = "#3a3a36"; c.beginPath(); c.ellipse(0, 0, 150, 42, 0, 0, P * 2); c.fill();
      c.beginPath(); c.moveTo(140, 0); c.lineTo(205, -45); c.lineTo(205, 45); c.closePath(); c.fill();
      c.fillStyle = "#d8d0c0"; c.beginPath(); c.ellipse(-10, 16, 120, 16, 0, 0, P * 2); c.fill();
      c.strokeStyle = "#3a3a36"; c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-140, 6 * s); c.quadraticCurveTo(-200, 40 * s, -235, 70 * s); c.stroke(); }
      c.fillStyle = "#fff"; c.beginPath(); c.arc(-105, -12, 10, 0, P * 2); c.fill(); c.restore();
      c.fillStyle = "#1f8a4a"; c.font = "900 76px Arial Black, Arial"; c.fillText("30 KG", cx, 730, w - 160);
      c.font = "700 30px Arial"; c.fillStyle = "#4a4a44"; c.fillText("protein tinggi · apung", cx, 800, w - 160);
    }
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(110,90,60,${0.03 + rnd() * 0.06})`; c.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 30, 4 + rnd() * 20); }   // kotor debu
  });

  // butir pelet: silinder pendek cokelat, instanced
  const gButir = new T3.CylinderGeometry(0.0042, 0.0042, 0.007, 6);
  const mButir = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const WARNA = ["#7a5430", "#8a6236", "#6a4828", "#94703e"].map(lin);
  function tumpuk(par, r, h, n, y) {
    const g = new T3.Group(); g.position.y = y || 0; par.add(g);
    const inti = mk(new T3.ConeGeometry(r * 0.96, h * 0.92, 24, 1, true), mat("#6e4c2a", 0.9), g, 0, h * 0.46, 0); inti.castShadow = false;
    const im = new T3.InstancedMesh(gButir, mButir, n), D = new T3.Object3D(); im.castShadow = true; im.receiveShadow = true;
    for (let i = 0; i < n; i++) {
      const a = rnd() * P * 2, u = Math.sqrt(rnd()), rr = u * r, yy = (1 - u) * h + (rnd() - 0.5) * 0.006;
      D.position.set(Math.cos(a) * rr, Math.max(0.003, yy), Math.sin(a) * rr); D.rotation.set(rnd() * P, rnd() * P, rnd() * P); D.scale.setScalar(0.85 + rnd() * 0.35); D.updateMatrix(); im.setMatrixAt(i, D.matrix);
      im.setColorAt(i, WARNA[i % 4].clone().multiplyScalar(0.85 + rnd() * 0.3));
    }
    g.add(im); return g;
  }

  // karung: kotak bersegmen yang "digembungkan" (antara kotak & bola) — empuk, sudut membulat, atas mengecil
  function karung(o) {
    o = o || {}; const g = new T3.Group(), W = 0.46, H = o.buka ? 0.6 : 0.7, D = 0.3;
    const geo = new T3.BoxGeometry(W, H, D, 12, 16, 8), p = geo.attributes.position;
    for (let v = 0; v < p.count; v++) {
      let x = p.getX(v) / (W / 2), y = p.getY(v) / (H / 2), z = p.getZ(v) / (D / 2);
      const gemb = 1 + 0.16 * (1 - y * y), atas = y > 0.6 ? 1 - (y - 0.6) * (o.buka ? 0.15 : 0.9) : 1, bawah = y < -0.85 ? 1 + (y + 0.85) * 0.6 : 1;
      x *= gemb * atas * bawah * (1 - 0.12 * z * z); z *= gemb * atas * bawah * (1 - 0.12 * x * x);
      x += Math.sin(y * 7 + z * 3) * 0.012; p.setXYZ(v, x * W / 2, y * H / 2 + H / 2, z * D / 2);
    }
    geo.computeVertexNormals();
    const k = mk(geo, new T3.MeshStandardMaterial({ map: txKarung(), roughness: 0.8 }), g, 0, 0, 0);
    if (o.buka) {   // tepi atas digulung ke luar + isi pelet menggunung
      const gl = mk(new T3.TorusGeometry(0.2, 0.035, 10, 32), mat("#e4e0d4", 0.8), g, 0, H - 0.01, 0); gl.rotation.x = P / 2; gl.scale.set(1.08, 0.72, 1);
      tumpuk(g, 0.19, 0.09, 420, H - 0.04).scale.set(1.12, 1, 0.72);
    } else {   // ikatan tali rafia di leher karung + jumbai
      const ik = mk(new T3.CylinderGeometry(0.05, 0.07, 0.05, 14), mat("#e4e0d4", 0.8), g, 0, H + 0.01, 0);
      mk(new T3.TorusGeometry(0.055, 0.009, 6, 20), mat("#e8402a", 0.6), g, 0, H + 0.0, 0).rotation.x = P / 2;
      const jb = mk(new T3.ConeGeometry(0.08, 0.08, 10, 1, true), mat("#e4e0d4", 0.8, { side: T3.DoubleSide }), g, 0, H + 0.06, 0); jb.rotation.x = P;
    }
    g.userData.tinggi = H; return g;
  }

  function emberPelet(o) {
    o = o || {}; const e = Properti.ember({ lubang: 0, air: 0, warna: o.warna }), isi = o.isi == null ? 0.7 : o.isi;
    const y = 0.02 + isi * 0.17, r = 0.11 + 0.03 * (y / 0.24);
    const t = tumpuk(e.children[0] || e, r * 0.95, 0.04, 380, y - 0.02); e.userData.pelet = t; return e;
  }
  function genggam() { const g = new T3.Group(); tumpuk(g, 0.035, 0.025, 70, 0); return g; }


  // galon air 19 L: biru bening berusuk, tutup segel, pegangan cekung; asal di dasar, tinggi 0,49
  function galon(o) {
    o = o || {}; const g = new T3.Group(), prof = [];
    const R = 0.135, H = 0.49; [[0.0, 0.0], [0.11, 0.004], [0.13, 0.02], [0.135, 0.06], [0.128, 0.09], [0.135, 0.12], [0.135, 0.2], [0.128, 0.23], [0.135, 0.26], [0.135, 0.33], [0.128, 0.36], [0.132, 0.38], [0.1, 0.43], [0.045, 0.455], [0.035, 0.47], [0.0, 0.47]].forEach(([r, y]) => prof.push(new T3.Vector2(r, y)));
    const bodi = new T3.MeshPhysicalMaterial({ color: lin(o.isi === 0 ? "#c8e4f4" : "#6ab4e8"), roughness: 0.06, clearcoat: 1, transparent: true, opacity: o.isi === 0 ? 0.45 : 0.72, side: T3.DoubleSide, depthWrite: false });
    const b = mk(new T3.LatheGeometry(prof, 32), bodi, g, 0, 0, 0); b.renderOrder = 3;
    mk(new T3.CylinderGeometry(0.04, 0.04, 0.035, 18), mat(o.tutup || "#2a6ad8", 0.35), g, 0, 0.485, 0);
    const lb = kanvas(512, 128, (c, w, h) => { c.fillStyle = "#f4f8fc"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6ad8"; c.font = "900 64px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AIR ISI ULANG", w / 2, h / 2 + 2, w - 30); });
    mk(new T3.CylinderGeometry(0.1365, 0.1365, 0.07, 32, 1, true, -0.9, 1.8), mat("#ffffff", 0.5, { map: lb }), g, 0, 0.16, 0, false);
    return g;
  }
  // rak galon di boncengan motor matic (motor menghadap +X): 2 galon kiri-kanan, rangka besi + tali karet
  function rakGalon(motor, n) {   // keranjang besi kiri-kanan roda belakang (motor menghadap +X), galon berdiri di dalamnya, diikat karet ban merah
    const g = new T3.Group(); motor.add(g); const besi = mat("#2e2e32", 0.45, { metalness: 0.6 });
    const bt = (x0, y0, z0, x1, y1, z1) => { const a = new T3.Vector3(x0, y0, z0), b = new T3.Vector3(x1, y1, z1), m = mk(new T3.CylinderGeometry(0.011, 0.011, a.distanceTo(b), 6), besi, g); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), b.sub(a).normalize()); return m; };
    const X = -0.72, Zs = n === 1 ? [0.31] : [-0.31, 0.31], G = [];
    bt(X - 0.2, 0.84, -0.18, X + 0.15, 0.84, -0.18); bt(X - 0.2, 0.84, 0.18, X + 0.15, 0.84, 0.18);   // rangka atas di belakang jok
    for (const z of Zs) { const sz = Math.sign(z);
      for (const dx of [-0.15, 0.15]) { bt(X + dx, 0.84, sz * 0.18, X + dx, 0.84, z + sz * 0.15); bt(X + dx, 0.84, z + sz * 0.15, X + dx, 0.3, z + sz * 0.15); bt(X + dx, 0.84, z - sz * 0.15, X + dx, 0.3, z - sz * 0.15); }
      for (const y of [0.3, 0.56]) { bt(X - 0.15, y, z - 0.15, X + 0.15, y, z - 0.15); bt(X - 0.15, y, z + 0.15, X + 0.15, y, z + 0.15); bt(X - 0.15, y, z - 0.15, X - 0.15, y, z + 0.15); bt(X + 0.15, y, z - 0.15, X + 0.15, y, z + 0.15); }
      mk(new T3.BoxGeometry(0.3, 0.015, 0.3), besi, g, X, 0.3, z);
      const gl = galon(); gl.position.set(X, 0.31, z); g.add(gl); G.push(gl);
      const tk = mk(new T3.TorusGeometry(0.14, 0.01, 6, 24), mat("#c81e1e", 0.6), g, X, 0.66, z); tk.rotation.x = P / 2; }
    g.userData.galon = G; return g;
  }

  // serokan ikan: gagang bambu 1,6 m (sumbu +Y, asal di ujung pegangan), bingkai lingkaran, jaring kantong (tekstur jala tembus)
  function serok(o) {
    o = o || {}; const g = new T3.Group(), L = o.panjang || 1.6, R = 0.24;
    const bam = mat("#c8a65a", 0.6); mk(new T3.CylinderGeometry(0.016, 0.019, L, 10), bam, g, 0, L / 2, 0);
    for (let i = 1; i < 4; i++) mk(new T3.TorusGeometry(0.019, 0.004, 5, 12), bam, g, 0, (i * L) / 4, 0).rotation.x = P / 2;
    const ring = mk(new T3.TorusGeometry(R, 0.01, 8, 40), mat("#5a5a5e", 0.4, { metalness: 0.6 }), g, 0, L + R, 0);   // bingkai tegak di ujung gagang
    // kantong jala: setengah bola berkawat (wireframe) = mata jaring rapi tanpa moire
    const jm = new T3.MeshBasicMaterial({ color: lin("#2a7a4a"), wireframe: true, transparent: true, opacity: 0.85 });
    const kantong = mk(new T3.SphereGeometry(R * 0.98, 16, 8, 0, P * 2, 0, P / 2), jm, g, 0, L + R, 0, false); kantong.rotation.x = -P / 2; kantong.scale.set(1, 1, 1.6); kantong.userData.tanpaTinta = true;
    g.userData.mulut = new T3.Vector3(0, L + R, 0); return g;
  }
  window.PropLele = { serok, galon, rakGalon, karung, tumpuk, emberPelet, genggam, butirGeo: gButir, butirMat: mButir };
})();
