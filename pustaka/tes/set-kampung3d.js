// ==========================================================================
// SET-KAMPUNG3D.JS — set lingkungan kampung skala meter untuk Rig3D (pustaka bersama). Pasang setelah properti3d.js & hewan3d.js.
//   SetKampung.rumahDalam(scene, asal, o)  -> kamar/ruang depan rumah panggung kayu: jendela kiri (sinar pagi), pintu kanan terbuka
//   SetKampung.jalan(scene, asal, o)       -> jalan tanah kampung sepanjang sumbu X, rumah warna-warni, kelapa, pisang, jemuran, pagar bambu, sepeda
//   SetKampung.pasar(scene, asal, o)       -> pasar kampung: lapak beratap terpal (oranye panci/wajan, biru baskom, hijau sayur), tumpukan kardus persembunyian
//   SetKampung.halamanPesta(scene, asal, o)-> halaman rumah besar (pagar besi, pot, motor), tikar panjang, terop, panggangan berasap, tumpukan cangkul
//   SetKampung.masjid(scene, asal, o)     -> masjid kampung: teras keramik, tangga, rak sandal depan & belakang, tempat wudu, pos ronda
//   SetKampung.tokoSepatu(scene, asal, o) -> toko sepatu: rak dinding, tiap model dipajang sebelah
//   SetKampung.balaiRT(scene, asal, {siang}) -> serambi Balai RT 05 + halaman
//   SetKampung.papanHitung(scene, asal)   -> "isi kepala": dinding papan kapur + 3 tatakan properti (penjelasan berlabel)
//   SetKampung.gudangSepatu(scene, asal)  -> gudang toko: rak besi kardus sepatu berstiker KANAN/KIRI, bohlam gantung
// Setiap fungsi mengembalikan objek { grup, titik:{...}, update(t) } — titik = koordinat penting (world) untuk menata tokoh & kamera.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P2 = Math.PI;
  let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  function kanvas(w, h, fn, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
  // papan kayu: bilah horizontal/vertikal dengan serat & paku
  const papanTx = (a, b, rep, vertikal) => kanvas(512, 512, (c, w, h) => {
    const n = 8, s = (vertikal ? w : h) / n;
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; vertikal ? c.fillRect(i * s, 0, s, h) : c.fillRect(0, i * s, w, s);
      c.strokeStyle = "rgba(60,35,15,.18)"; c.lineWidth = 1.5; for (let k = 0; k < 6; k++) { c.beginPath(); if (vertikal) { const x = i * s + rnd() * s; c.moveTo(x, 0); c.bezierCurveTo(x + 4, h * 0.3, x - 4, h * 0.7, x + 2, h); } else { const y = i * s + rnd() * s; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y + 2); } c.stroke(); }
      c.fillStyle = "rgba(30,18,8,.55)"; vertikal ? c.fillRect(i * s, 0, 3, h) : c.fillRect(0, i * s, w, 3); }
    c.fillStyle = "#2a2a2a"; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(rnd() * w, rnd() * h, 2, 0, PI * 2); c.fill(); }
  }, rep);
  const tanahTx = (rep) => kanvas(512, 512, (c, w, h) => { c.fillStyle = "#b08a5e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = ["#9a7a52", "#c49a6a", "#8a6a44", "#a8885e"][i % 4]; c.globalAlpha = 0.5; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } c.globalAlpha = 1; }, rep);
  const rumputTx = (rep) => kanvas(512, 512, (c, w, h) => { c.fillStyle = "#6aa84a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { c.fillStyle = ["#5a9a3a", "#7ab85a", "#4a8a30", "#8ac86a"][i % 4]; c.globalAlpha = 0.6; c.fillRect(rnd() * w, rnd() * h, 1.5, 3 + rnd() * 4); } c.globalAlpha = 1; }, rep);

  // ---------------- elemen alam ----------------
  function kelapa(par, x, z, tinggi, condong) {
    const g = grup(par, x, 0, z), H = tinggi || 6, cg = condong || 0.12, m = mat("#8a6a44", 0.9);
    const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push(new V(Math.sin(k * 1.2) * H * cg, k * H, 0)); }
    mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 24, 0.14, 8), m, g);
    const top = pts[8], daun = mat("#3f9a3a", 0.7, { side: T3.DoubleSide });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2, d = grup(g, top.x, top.y, top.z); d.rotation.set(0, a, 0); const L = 2.2 + rnd() * 0.6;
      const sh = new T3.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(L * 0.5, 0.35, L, -0.2); sh.quadraticCurveTo(L * 0.5, -0.05, 0, 0);
      const dm = mk(new T3.ShapeGeometry(sh, 8), daun, d); dm.rotation.set(-PI / 2 + 0.2, 0, -0.45 - rnd() * 0.3); }
    for (let i = 0; i < 3; i++) mk(new T3.SphereGeometry(0.16, 10, 8), mat("#5a7a2a", 0.6), g, top.x + Math.cos(i * 2.1) * 0.2, top.y - 0.25, Math.sin(i * 2.1) * 0.2);
    return g;
  }
  function pisang(par, x, z) {
    const g = grup(par, x, 0, z); mk(new T3.CylinderGeometry(0.09, 0.13, 1.8, 10), mat("#7a9a4a", 0.8), g, 0, 0.9, 0);
    const daun = mat("#4aa83a", 0.7, { side: T3.DoubleSide });
    for (let i = 0; i < 6; i++) { const d = grup(g, 0, 1.75, 0); d.rotation.y = i * 1.05; const m = mk(new T3.PlaneGeometry(1.5, 0.45, 6, 1), daun, d, 0.75, 0, 0); m.rotation.set(-0.4 - rnd() * 0.4, 0, -0.5 - rnd() * 0.3); }
    return g;
  }
  function semak(par, x, z, s) { if (rapiOn()) return semakRapi(par, x, z, s); const g = grup(par, x, 0, z); for (let i = 0; i < 5; i++) mk(new T3.IcosahedronGeometry((0.35 + rnd() * 0.2) * (s || 1), 1), mat(["#3f8a34", "#4a9a3a", "#357a2e"][i % 3], 0.8, { flatShading: true }), g, (rnd() - 0.5) * 0.7 * (s || 1), 0.3 * (s || 1), (rnd() - 0.5) * 0.5 * (s || 1)); return g; }
  function awan(par, x, y, z, s) { if (rapiOn()) return awanRapi(par, x, y, z, s); const g = grup(par, x, y, z), m = new T3.MeshBasicMaterial({ color: new T3.Color(1.15, 1.15, 1.15), fog: false }); (window.AWAN_MAT = window.AWAN_MAT || []).push(m);   /* diredupkan SuasanaWaktu.malam */ [[0, 0, 3], [2.6, -0.4, 2.2], [-2.6, -0.4, 2.4], [1, 1.2, 2.2]].forEach(([a, b, r]) => mk(new T3.SphereGeometry(r * (s || 1), 14, 10), m, g, a * (s || 1), b * (s || 1), 0, false)); return g; }


  // ---------- MODE RAPI (SetKampung.rapi = true sebelum membangun set): alam latar halus & bergradasi ----------
  const rapiOn = () => !!(window.SetKampung && window.SetKampung.rapi);
  const cA = new T3.Color(), cB = new T3.Color();
  function gradasi(geo, atas, bawah, y0, y1, pw) {   // warna vertex: bawah gelap -> atas terang (rentang y0..y1)
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), A = atas.isColor ? atas : lin(atas), B = bawah.isColor ? bawah : lin(bawah);
    for (let v = 0; v < p.count; v++) { const u = Math.min(1, Math.max(0, (p.getY(v) - y0) / (y1 - y0))); cA.copy(B).lerp(A, Math.pow(u, pw || 1)); col.set([cA.r, cA.g, cA.b], v * 3); }
    geo.setAttribute("color", new T3.BufferAttribute(col, 3)); return geo;
  }
  function gumpal(r, s, kasar, seg) {   // bola bergelombang lembut (daun rimbun / awan)
    const geo = new T3.SphereGeometry(r, seg || 22, Math.round((seg || 22) * 0.7)), p = geo.attributes.position, k = kasar == null ? 0.12 : kasar;
    for (let v = 0; v < p.count; v++) { const x = p.getX(v) / r, y = p.getY(v) / r, z = p.getZ(v) / r, f = 1 + k * (Math.sin(x * 5.1 + s) * Math.sin(y * 4.3 + s * 1.7) * Math.sin(z * 4.7 + s * 2.3) + 0.35 * Math.sin(x * 11 + y * 9 + s)); p.setXYZ(v, x * r * f, y * r * f, z * r * f); }
    geo.computeVertexNormals(); return geo;
  }
  const matGrad = (ex) => new T3.MeshStandardMaterial(Object.assign({ color: 0xffffff, vertexColors: true, roughness: 0.85 }, ex || {}));
  const DAUN_W = [["#8ccc52", "#2f6a2a"], ["#7cbc48", "#2a5e2c"], ["#9ad05a", "#36722e"], ["#6aae44", "#245626"]];
  function semakRapi(par, x, z, s) {
    const g = grup(par, x, 0, z); s = s || 1; const n = 4 + Math.floor(rnd() * 3), w = DAUN_W[Math.floor(rnd() * 4)], H = 0.95 * s, geos = [];
    for (let i = 0; i < n; i++) { const r = (0.3 + rnd() * 0.18) * s, a = (i / n) * PI * 2 + rnd(), d = i === 0 ? 0 : 0.28 * s; const geo = gumpal(r, rnd() * 9, 0.14); geo.translate(Math.cos(a) * d, r * 0.85 + (i === 0 ? 0.18 * s : 0), Math.sin(a) * d * 0.8); geos.push(geo); }
    geos.forEach((geo) => { gradasi(geo, w[0], w[1], 0, H, 0.8); mk(geo, matGrad(), g, 0, 0, 0); }); return g;
  }
  function pohonRapi(par, x, z, H, s) {
    const g = grup(par, x, 0, z), w = DAUN_W[Math.floor(rnd() * 4)], kayu = mat("#6a4a30", 0.9);
    mk(new T3.CylinderGeometry(0.16 * s, 0.32 * s, H, 9), kayu, g, 0, H / 2, 0, false);
    for (const sx of [-1, 1]) { const c = mk(new T3.CylinderGeometry(0.06 * s, 0.12 * s, H * 0.4, 6), kayu, g, sx * 0.35 * s, H * 0.82, 0, false); c.rotation.z = -sx * 0.7; }
    const R = 1.9 * s, y0 = H - 0.4 * s, y1 = H + 2.6 * s;
    for (let i = 0; i < 7; i++) { const a = (i / 6) * PI * 2 + rnd(), d = i === 0 ? 0 : R * 0.6, r = R * (0.6 + rnd() * 0.25), geo = gumpal(r, rnd() * 9, 0.13, 18);
      geo.translate(Math.cos(a) * d, H + R * 0.45 + (i === 0 ? R * 0.55 : rnd() * R * 0.3), Math.sin(a) * d); gradasi(geo, w[0], w[1], y0, y1, 0.9); mk(geo, matGrad(), g, 0, 0, 0, false); }
    return g;
  }
  function awanRapi(par, x, y, z, s) {
    const g = grup(par, x, y, z), m = new T3.MeshBasicMaterial({ color: new T3.Color(1.15, 1.15, 1.15), vertexColors: true, fog: false }); (window.AWAN_MAT = window.AWAN_MAT || []).push(m);
    const bawah = new T3.Color(0.7, 0.75, 0.86), atas = new T3.Color(1, 1, 1), bl = [];
    for (let i = 0; i < 6; i++) bl.push([(i - 2.5) * 1.7, 0, (rnd() - 0.5) * 1.2, 1.5 + rnd() * 0.8]);
    for (let i = 0; i < 4; i++) bl.push([(i - 1.5) * 1.9 + (rnd() - 0.5), 1.1 + rnd() * 0.6, (rnd() - 0.5) * 0.8, 1.8 + rnd() * 0.7]);
    bl.push([(rnd() - 0.5) * 1.5, 2.3, 0, 1.9]);
    for (const [a, b, c, r] of bl) { const geo = gumpal(r, rnd() * 9, 0.06, 20), p = geo.attributes.position;
      for (let v = 0; v < p.count; v++) { const yy = p.getY(v) + b; if (yy < -0.45) p.setY(v, -0.45 - b + (yy + 0.45) * 0.15); }   // alas awan rata
      geo.translate(a, b, c); geo.computeVertexNormals(); gradasi(geo, atas, bawah, -0.5, 3.2, 0.7); mk(geo, m, g, 0, 0, 0, false); }
    g.scale.setScalar(s || 1); return g;
  }
  function gunungRapi(g) {
    // 3 punggung bukit bersambung (siluet halus), makin jauh makin biru-berkabut
    const LAPIS = [[100, "#5e9a54", "#3e7a44", 20, 0.0], [145, "#7fa8b0", "#6a98a8", 32, 0.3], [195, "#a8c6da", "#98b8d0", 44, 0.55]];
    LAPIS.forEach(([r, wAtas, wBawah, h, kabut], li) => {
      const seg = 260, rows = 9, pos = [], idx = [], ph = li * 1.7 + 0.4;
      for (let j = 0; j < rows; j++) { const u = j / (rows - 1), rr = r - 30 + u * 40, f = u < 0.75 ? Math.pow(Math.sin((u / 0.75) * PI / 2), 1.6) : 1 - (u - 0.75) * 1.5;
        for (let i = 0; i <= seg; i++) { const a = (i / seg) * PI * 2, H = h * Math.max(0.3, 0.6 + 0.24 * Math.sin(3 * a + ph) + 0.13 * Math.sin(7 * a + ph * 2) + 0.06 * Math.sin(17 * a + ph * 3));
          pos.push(Math.cos(a) * rr, f * H - 1.5, Math.sin(a) * rr); } }
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < seg; i++) { const A = j * (seg + 1) + i, B = A + seg + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
      const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      gradasi(geo, wAtas, wBawah, 0, h * 0.9, 0.8);
      const m = matGrad({ roughness: 1, fog: false, side: T3.DoubleSide, emissive: lin("#bcd8f0"), emissiveIntensity: kabut * 0.55 });
      const o = mk(geo, m, g, 0, 0, 0, false); o.receiveShadow = false;
    });
  }
  function tanamanPot(par, x, y, z, k) {
    k = ((k % 3) + 3) % 3; const g = grup(par, x, y, z), warnaPot = ["#c8743a", "#3a6ab8", "#e8e2d6"][k];
    const prof = [[0.0, 0], [0.11, 0], [0.12, 0.02], [0.155, 0.26], [0.18, 0.27], [0.185, 0.31], [0.165, 0.31], [0.15, 0.29], [0, 0.29]].map(([a, b]) => new T3.Vector2(a, b));
    mk(new T3.LatheGeometry(prof, 20), mat(warnaPot, 0.6), g, 0, 0, 0);
    mk(new T3.CircleGeometry(0.15, 16), mat("#4a3424", 1), g, 0, 0.285, 0, false).rotation.x = -PI / 2;
    const dm = matGrad({ side: T3.DoubleSide, roughness: 0.6 });
    if (k % 3 === 0) {   // lidah mertua: daun tegak meruncing bergaris kuning
      for (let i = 0; i < 9; i++) { const L = 0.42 + rnd() * 0.25, sh = new T3.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, L * 0.5, 0, L); sh.quadraticCurveTo(0.05, L * 0.5, 0.035, 0); sh.lineTo(-0.035, 0);
        const geo = new T3.ShapeGeometry(sh, 6); gradasi(geo, "#9ac85a", "#2e6a32", 0, L, 1); const d = mk(geo, dm, g, (rnd() - 0.5) * 0.12, 0.28, (rnd() - 0.5) * 0.12);
        d.rotation.set((rnd() - 0.5) * 0.35, rnd() * PI, (rnd() - 0.5) * 0.35); }
    } else if (k % 3 === 1) {   // bunga kertas/semak bunga: rimbun + bunga merah muda
      for (let i = 0; i < 4; i++) { const r = 0.13 + rnd() * 0.05, geo = gumpal(r, rnd() * 9, 0.16, 16), a = i * 1.7; geo.translate(Math.cos(a) * (i ? 0.08 : 0), 0.4 + (i ? 0 : 0.08), Math.sin(a) * (i ? 0.08 : 0)); gradasi(geo, "#8ccc52", "#2f6a2a", 0.28, 0.65); mk(geo, matGrad(), g, 0, 0, 0); }
      const bm = mat("#ff5a9a", 0.5); for (let i = 0; i < 14; i++) { const a = rnd() * PI * 2, b = rnd() * 1.2; mk(new T3.IcosahedronGeometry(0.028, 0), bm, g, Math.cos(a) * Math.sin(b + 0.3) * 0.21, 0.45 + Math.cos(b) * 0.14, Math.sin(a) * Math.sin(b + 0.3) * 0.21, false); }
    } else {   // pakis/sirih: daun lebar menjuntai ke luar
      for (let i = 0; i < 11; i++) { const L = 0.3 + rnd() * 0.12, sh = new T3.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.09, L * 0.45, 0, L); sh.quadraticCurveTo(-0.09, L * 0.45, 0, 0);
        const geo = new T3.ShapeGeometry(sh, 6); gradasi(geo, "#8ad05a", "#2a6a2e", 0, L, 1); const piv = grup(g, 0, 0.3, 0); piv.rotation.y = (i / 11) * PI * 2 + rnd() * 0.3; const d = mk(geo, dm, piv, 0, 0, 0.03); d.rotation.x = 0.5 + rnd() * 0.6; }
    }
    return g;
  }
  // ---------- RUMAH RAPI (o.rapi / SetKampung.rapi = true): atap genteng 2 sisi bertekstur + bubungan, segitiga atap (gunungan) tertutup papan + lubang angin,
  // lisplang depan/belakang, talang, plafon teritis, tiang sudut, kusen jendela bersilang, gagang pintu, jendela samping. Tanpa celah dinding–atap.
  const TX_RAPI = {};
  const gentengTx = () => TX_RAPI.genteng || (TX_RAPI.genteng = kanvas(512, 512, (c, w, h) => {
    c.fillStyle = "#d8d8d8"; c.fillRect(0, 0, w, h); const nk = 8, nb = 8, kw = w / nk, bh = h / nb;
    for (let i = 0; i < nk; i++) { const gr = c.createLinearGradient(i * kw, 0, (i + 1) * kw, 0); gr.addColorStop(0, "#9a9a9a"); gr.addColorStop(0.25, "#f2f2f2"); gr.addColorStop(0.8, "#d0d0d0"); gr.addColorStop(1, "#6a6a6a"); c.fillStyle = gr; c.fillRect(i * kw, 0, kw, h);
      for (let j = 0; j < nb; j++) { const y = j * bh + (i % 2) * bh * 0.5; c.fillStyle = "rgba(40,30,25,.55)"; c.fillRect(i * kw, y, kw, 3); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(i * kw, y + 3, kw, 2); } }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? "60,45,30" : "255,250,240"},${0.05 + rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); }
  }));
  function atapRapi(g, W, D, H, warna, o) {
    const yT = H + 0.25, k = 0.56, a = W / 2 + 0.4, R = yT + 0.06 + (W / 2) * k, tb = 0.09, L = a * Math.sqrt(1 + k * k), DD = D + 1.0, ang = Math.atan(k);
    const warnaA = o.atap || "#b8502a", tg = gentengTx().clone(); tg.needsUpdate = true; tg.wrapS = tg.wrapT = T3.RepeatWrapping; tg.repeat.set(L / 2.2, DD / 2.2);
    const mAtas = mat(warnaA, 0.55, { map: tg }), mBawah = mat("#7a5a3a", 0.85, { map: papanTx("#8a6a48", "#7a5a3a", [1, 3], true) }), mTepi = mat(warnaA, 0.7);
    mAtas.color.multiplyScalar(1.25);
    for (const sx of [-1, 1]) {
      const s = mk(new T3.BoxGeometry(L, tb, DD), [mTepi, mTepi, mAtas, mBawah, mTepi, mTepi], g, sx * a / 2, R - k * a / 2 + tb / 2 * Math.cos(ang), 0); s.rotation.z = -sx * ang;
      // talang/listplang samping di ujung teritis
      mk(new T3.BoxGeometry(0.1, 0.16, DD + 0.02), mat("#f4efe4", 0.6), g, sx * (a - 0.02), R - k * a - 0.02, 0);
    }
    // bubungan (nok) di puncak
    const nok = mk(new T3.CylinderGeometry(0.12, 0.12, DD + 0.06, 10, 1, false, 0, Math.PI), mat(warnaA, 0.55), g, 0, R + tb * 0.75, 0); nok.rotation.x = Math.PI / 2; nok.rotation.y = Math.PI / 2; nok.material.color.multiplyScalar(0.8);
    // gunungan: prisma segitiga mengisi loteng (tak ada lubang dari sudut mana pun), papan vertikal
    const sh = new T3.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, R - yT + 0.02); sh.lineTo(-W / 2, 0);
    const tp = papanTx(warna[1], warna[0], [1, 1], true); tp.repeat.set(0.45, 0.45); tp.offset.set(0.5, 0);
    const gun = mk(new T3.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }), [mat("#ffffff", 0.85, { map: tp }), mat(warna[1], 0.85)], g, 0, yT, -D / 2);
    // lubang angin segitiga kecil (depan & belakang) + lisplang miring putih di tepi atap depan/belakang
    const la = new T3.Shape(); la.moveTo(-0.35, 0); la.lineTo(0.35, 0); la.lineTo(0, 0.32); la.lineTo(-0.35, 0);
    const mLa = mat("#2a2420", 0.9), mPu = mat("#f4efe4", 0.55);
    for (const sz of [-1, 1]) {
      const l = mk(new T3.ShapeGeometry(la), mLa, g, 0, yT + (R - yT) * 0.42, sz * (D / 2 + 0.006), false); if (sz < 0) l.rotation.y = Math.PI;
      for (let i = 0; i < 3; i++) mk(new T3.BoxGeometry(0.5 - i * 0.14, 0.03, 0.03), mPu, g, 0, yT + (R - yT) * 0.42 + 0.07 + i * 0.08, sz * (D / 2 + 0.02), false);
      for (const sx of [-1, 1]) { const lp = mk(new T3.BoxGeometry(L + 0.04, 0.2, 0.06), mPu, g, sx * a / 2, R - k * a / 2 - 0.05, sz * (DD / 2 + 0.02)); lp.rotation.z = -sx * ang; }
      mk(new T3.BoxGeometry(W + 0.04, 0.08, 0.06), mPu, g, 0, yT + 0.02, sz * (D / 2 + 0.035));   // balok pemisah dinding–gunungan
    }
  }
  function rincianRapi(g, W, D, H, warna, o) {
    const kayu = mat("#5a3e26", 0.7), pu = mat("#f4efe4", 0.55), yT = H + 0.25;
    // tiang sudut
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.14, H, 0.14), pu, g, sx * (W / 2 - 0.02), H / 2 + 0.25, sz * (D / 2 - 0.02));
    // kusen jendela depan: bingkai + silang
    const jx = W * 0.22, jy = 1.8, jz = D / 2 + 0.07;
    for (const [w, h, x, y] of [[1.26, 0.08, 0, 0.49], [0.08, 1.06, -0.59, 0], [0.08, 1.06, 0.59, 0], [0.05, 0.9, 0, 0], [1.1, 0.05, 0, 0.05]]) mk(new T3.BoxGeometry(w, h, 0.06), pu, g, jx + x, jy + y, jz, false);
    // gagang & kusen pintu
    mk(new T3.SphereGeometry(0.045, 10, 8), mat("#d8b04a", 0.3, { metalness: 0.7 }), g, -W * 0.2 + 0.36, 1.2, D / 2 + 0.07, false);
    for (const [w, h, x, y] of [[1.34, 0.08, 0, 2.43], [0.08, 2.2, -0.63, 1.33], [0.08, 2.2, 0.63, 1.33]]) mk(new T3.BoxGeometry(w, h, 0.08), pu, g, -W * 0.2 + x, y, D / 2 + 0.04, false);
    // jendela samping kecil (kiri & kanan), ikut menyala malam
    for (const sx of [-1, 1]) {
      const kj = new T3.MeshStandardMaterial({ color: lin("#2a3a4a"), roughness: 0.1, emissive: lin("#ffb85a"), emissiveIntensity: 0 }); (window.JENDELA_MAT = window.JENDELA_MAT || []).push(kj);
      const j = mk(new T3.BoxGeometry(0.06, 0.8, 0.9), kj, g, sx * (W / 2 + 0.02), 1.85, -0.3, false);
      for (const [h, w, y, z] of [[0.07, 1.04, 0.43, 0], [0.07, 1.04, -0.43, 0], [0.86, 0.07, 0, 0.5], [0.86, 0.07, 0, -0.5], [0.8, 0.04, 0, 0]]) mk(new T3.BoxGeometry(0.05, h, w), pu, g, sx * (W / 2 + 0.05), 1.85 + y, -0.3 + z, false);
    }
    // balok kanopi teras (penyangga ke dinding)
    for (const tx of [-W / 2 + 0.15, W / 2 - 0.15]) mk(new T3.BoxGeometry(0.08, 0.1, 1.5), kayu, g, tx, 2.78, D / 2 + 0.75);
  }
  // rumah kampung sederhana berwarna (dinding papan/plester, atap seng/genteng, teras)
  function rumahKampung(par, x, z, ry, warna, o) {
    o = o || {}; const g = grup(par, x, 0, z); g.rotation.y = ry || 0; const W = o.lebar || 5, D = o.dalam || 4.5, H = o.tinggi || 3.0;
    const dinding = new T3.MeshStandardMaterial({ map: papanTx(warna[0], warna[1], [2, 1]), roughness: 0.85 });
    mk(new T3.BoxGeometry(W, H, D), dinding, g, 0, H / 2 + 0.25, 0); mk(new T3.BoxGeometry(W + 0.1, 0.5, D + 0.1), mat("#8a7a6a", 0.9), g, 0, 0.25, 0);
    const RAPI = o.rapi || window.SetKampung && window.SetKampung.rapi;
    if (RAPI) atapRapi(g, W, D, H, warna, o); else {
    const sh = new T3.Shape(); sh.moveTo(-W / 2 - 0.5, 0); sh.lineTo(0, 1.6); sh.lineTo(W / 2 + 0.5, 0); sh.lineTo(W / 2 + 0.5, -0.12); sh.lineTo(0, 1.48); sh.lineTo(-W / 2 - 0.5, -0.12);
    mk(new T3.ExtrudeGeometry(sh, { depth: D + 1.0, bevelEnabled: false }), mat(o.atap || "#b8502a", 0.6), g, 0, H + 0.25, -(D + 1.0) / 2); }
    mk(new T3.BoxGeometry(1.0, 2.0, 0.08), mat("#6a4a2a", 0.6), g, -W * 0.2, 1.25, D / 2 + 0.02);
    for (const jx of [W * 0.22]) { const kj = new T3.MeshStandardMaterial({ color: new T3.Color("#2a3a4a").convertSRGBToLinear(), roughness: 0.1, emissive: new T3.Color("#ffb85a").convertSRGBToLinear(), emissiveIntensity: 0 }); (window.JENDELA_MAT = window.JENDELA_MAT || []).push(kj);   /* menyala otomatis saat malam (SuasanaWaktu.malam) */
      mk(new T3.BoxGeometry(1.1, 0.9, 0.06), kj, g, jx, 1.8, D / 2 + 0.03, false); mk(new T3.BoxGeometry(1.25, 0.08, 0.2), mat("#f2ece0", 0.6), g, jx, 1.32, D / 2 + 0.08); }
    // teras: lantai + tiang + kanopi
    mk(new T3.BoxGeometry(W, 0.12, 1.4), mat("#9a8a7a", 0.9), g, 0, 0.3, D / 2 + 0.7);
    for (const tx of [-W / 2 + 0.15, W / 2 - 0.15]) mk(new T3.CylinderGeometry(0.06, 0.06, 2.6, 8), mat("#e8e2d6", 0.6), g, tx, 1.6, D / 2 + 1.3);
    const kn = mk(new T3.BoxGeometry(W + (o.rapi || window.SetKampung && window.SetKampung.rapi ? 0.05 : 0.3), 0.06, 1.6), mat(o.kanopi || "#3a8ac8", 0.45, { metalness: 0.3 }), g, 0, 2.9, D / 2 + 0.75); kn.rotation.x = 0.12;
    // detail: lisplang atap, kusen & daun jendela, roster ventilasi, noda bawah dinding, pot tanaman & sandal di teras
    const putih = mat("#f4efe4", 0.6), kayuG = mat("#6a4a2a", 0.6);
    if (!RAPI) for (const sx of [-1, 1]) { const ls = mk(new T3.BoxGeometry(0.12, 0.22, D + 1.0), putih, g, sx * (W / 4 + 0.13), H + 0.25 + 0.8, 0); ls.rotation.z = -sx * Math.atan2(1.6, W / 2 + 0.5); }
    if (RAPI) rincianRapi(g, W, D, H, warna, o);
    mk(new T3.BoxGeometry(1.2, 2.2, 0.06), kayuG, g, -W * 0.2, 1.3, D / 2 + 0.01);
    for (const jx of [W * 0.22]) for (const sx of [-1, 1]) { const dj = mk(new T3.BoxGeometry(0.5, 0.95, 0.04), mat(warna[1], 0.7), g, jx + sx * 0.82, 1.8, D / 2 + 0.08); dj.rotation.y = sx * 0.3; }
    const roster = mk(new T3.BoxGeometry(1.0, 0.22, 0.05), mat("#e8e0d0", 0.8), g, -W * 0.2, 2.6, D / 2 + 0.03);
    const noda = kanvas(64, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(80,60,40,0)"); gr.addColorStop(1, "rgba(80,60,40,.45)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const nd = mk(new T3.PlaneGeometry(W, 0.7), new T3.MeshBasicMaterial({ map: noda, transparent: true, depthWrite: false }), g, 0, 0.85, D / 2 + 0.006, false);
    if (!o.tanpaPot && rapiOn()) for (let k = 0; k < 3; k++) tanamanPot(g, W * (0.08 + k * 0.1), 0.36, D / 2 + 1.1, k + Math.floor(x * 7)); else
    if (!o.tanpaPot) for (let k = 0; k < 3; k++) { const px = W * (0.08 + k * 0.1), pz = D / 2 + 1.1; mk(new T3.CylinderGeometry(0.16, 0.12, 0.28, 12), mat(["#c8743a", "#3a6ab8", "#e8e2d6"][k], 0.7), g, px, 0.5, pz); semak(g, px, pz, 0.45).position.y = 0.6; }
    mk(Properti.kotakBulat(0.09, 0.015, 0.24, 0.006, 4), mat("#e8403a", 0.6), g, -W * 0.2 + 0.4, 0.37, D / 2 + 0.9).rotation.y = 0.3;
    return g;
  }

  // ======================= RUMAH JONI (DALAM) =======================
  // Lebar 6 (x -3..3), dalam 5 (z -2.5..2.5), tinggi 3. Jendela di dinding kiri (x=-3), pintu terbuka di dinding kanan (x=+3, z -1.0..0.2).
  function rumahDalam(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z);
    const lantai = new T3.MeshStandardMaterial({ map: papanTx("#a07444", "#946a3e", [3, 2], true), roughness: 0.8 });
    const dinding = new T3.MeshStandardMaterial({ map: papanTx("#c8a070", "#b8925e", [3, 1.2], true), roughness: 0.9 });
    mk(new T3.BoxGeometry(6, 0.1, 5), lantai, G, 0, -0.05, 0, false);
    mk(new T3.BoxGeometry(6, 3, 0.12), dinding, G, 0, 1.5, -2.56);                                   // belakang
    mk(new T3.BoxGeometry(6.2, 0.1, 5.2), mat("#b8925e", 0.9), G, 0, 3.05, 0);                            // plafon
    // dinding kiri dengan lubang jendela (z 0.1..1.5, y 0.9..2.1)
    const kiri = (z0, z1, y0, y1) => mk(new T3.BoxGeometry(0.12, y1 - y0, z1 - z0), dinding, G, -3.06, (y0 + y1) / 2, (z0 + z1) / 2);
    kiri(-2.5, 0.1, 0, 3); kiri(1.5, 2.5, 0, 3); kiri(0.1, 1.5, 0, 0.9); kiri(0.1, 1.5, 2.1, 3);
    // dinding kanan dengan lubang pintu (z -1.0..0.2, y 0..2.15)
    const kanan = (z0, z1, y0, y1) => mk(new T3.BoxGeometry(0.12, y1 - y0, z1 - z0), dinding, G, 3.06, (y0 + y1) / 2, (z0 + z1) / 2);
    kanan(-2.5, -1.0, 0, 3); kanan(0.2, 2.5, 0, 3); kanan(-1.0, 0.2, 2.15, 3);
    const kusen = mat("#6a4a2a", 0.7);
    mk(new T3.BoxGeometry(0.18, 2.2, 0.09), kusen, G, 3.0, 1.1, -1.03); mk(new T3.BoxGeometry(0.18, 2.2, 0.09), kusen, G, 3.0, 1.1, 0.23); mk(new T3.BoxGeometry(0.18, 0.09, 1.32), kusen, G, 3.0, 2.18, -0.4);
    const daun = grup(G, 3.0, 0, 0.2); mk(new T3.BoxGeometry(0.05, 2.1, 1.15), new T3.MeshStandardMaterial({ map: papanTx("#8a5a32", "#7a4e2a", [1, 1], true), roughness: 0.8 }), daun, 0, 1.06, -0.58); daun.rotation.y = Math.PI - 0.12;   // terbuka penuh ke dalam, menempel dinding (tidak menghalangi pandangan lewat pintu)
    // jendela: kusen, kisi, gorden, pemandangan
    mk(new T3.BoxGeometry(0.16, 0.08, 1.5), kusen, G, -3.0, 0.88, 0.8); mk(new T3.BoxGeometry(0.16, 0.08, 1.5), kusen, G, -3.0, 2.12, 0.8);
    mk(new T3.BoxGeometry(0.08, 1.2, 0.06), kusen, G, -3.0, 1.5, 0.8);
    const gorden = mk(new T3.PlaneGeometry(0.55, 1.5, 6, 8), mat("#e8503a", 0.8, { side: T3.DoubleSide }), G, -2.9, 1.6, 0.25, false); gorden.rotation.y = PI / 2;
    const luarJ = kanvas(512, 512, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#5aa8e8"); g2.addColorStop(0.6, "#d8f0ff"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "#5aa84a"; c.fillRect(0, h * 0.62, w, h); c.fillStyle = "#3a8a3a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(rnd() * w, h * 0.62, 40 + rnd() * 50, PI, 0); c.fill(); } });
    const pj = mk(new T3.PlaneGeometry(6, 4), new T3.MeshBasicMaterial({ map: luarJ, color: new T3.Color(1.6, 1.5, 1.3) }), G, -6, 1.6, 0.8, false); pj.rotation.y = PI / 2;
    // pemandangan luar pintu (kampung)
    const luarP = kanvas(1024, 512, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#4aa0ea"); g2.addColorStop(0.55, "#d8f2ff"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "#7cc04a"; c.fillRect(0, h * 0.6, w, h); c.fillStyle = "#c8a46a"; c.fillRect(0, h * 0.74, w, h * 0.12);
      [["#ff9a9a", 80], ["#9ad0ff", 400], ["#ffe07a", 720]].forEach(([wr, x]) => { c.fillStyle = wr; c.fillRect(x, h * 0.38, 200, 120); c.fillStyle = "#c04a2a"; c.beginPath(); c.moveTo(x - 20, h * 0.38); c.lineTo(x + 100, h * 0.2); c.lineTo(x + 220, h * 0.38); c.fill(); });
      c.strokeStyle = "#8a6a44"; c.lineWidth = 12; for (const x of [330, 940]) { c.beginPath(); c.moveTo(x, h * 0.6); c.lineTo(x - 14, h * 0.06); c.stroke(); c.fillStyle = "#3f9a3a"; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x - 14 + Math.cos(k) * 60, h * 0.07 + Math.sin(k) * 16, 64, 14, k, 0, PI * 2); c.fill(); } } });
    const pp = mk(new T3.PlaneGeometry(14, 7), new T3.MeshBasicMaterial({ map: luarP, color: new T3.Color(1.5, 1.45, 1.3) }), G, 8.5, 2.2, -0.4, false); pp.rotation.y = -PI / 2;
    mk(new T3.BoxGeometry(5, 0.1, 4), new T3.MeshStandardMaterial({ map: papanTx("#a07444", "#946a3e", [2, 2], true), roughness: 0.85 }), G, 5.6, -0.06, -0.4, false);   // teras luar
    // dinding belakang: kalender ikan, jam (jam 7), foto
    const kal = kanvas(256, 340, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a8ad8"; c.fillRect(0, 0, w, 150); c.fillStyle = "#ffa83a"; c.beginPath(); c.ellipse(140, 75, 70, 32, 0, 0, PI * 2); c.fill(); c.beginPath(); c.moveTo(75, 75); c.lineTo(35, 45); c.lineTo(35, 105); c.fill(); c.fillStyle = "#141414"; c.beginPath(); c.arc(180, 66, 6, 0, PI * 2); c.fill();
      c.fillStyle = "#c81a1a"; c.font = "900 30px Arial Black, Arial"; c.textAlign = "center"; c.fillText("OKTOBER", w / 2, 190); c.fillStyle = "#333"; c.font = "18px Arial"; for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) c.fillText(String(r * 7 + q + 1).slice(0, 2), 22 + q * 35, 225 + r * 24); });
    mk(new T3.PlaneGeometry(0.5, 0.66), mat("#ffffff", 0.8, { map: kal }), G, -0.6, 1.85, -2.49, false);
    const jam = kanvas(256, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 120, 0, PI * 2); c.fill(); c.lineWidth = 12; c.strokeStyle = "#8a2a1a"; c.stroke(); c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(128 + Math.sin(a) * 98 - 3, 128 - Math.cos(a) * 98 - 3, 6, 6); } c.lineCap = "round"; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(7 / 12 * PI * 2) * 55, 128 - Math.cos(7 / 12 * PI * 2) * 55); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 40); c.stroke(); });
    mk(new T3.CircleGeometry(0.2, 32), mat("#ffffff", 0.6, { map: jam }), G, 0.5, 2.3, -2.49, false);
    // meja + termos + gelas teh + obat warung
    const meja = grup(G, 1.7, 0, -2.1), kayu = mat("#8a5a32", 0.6);
    mk(new T3.BoxGeometry(1.0, 0.05, 0.6), kayu, meja, 0, 0.72, 0); for (const [x, z] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]]) mk(new T3.BoxGeometry(0.05, 0.72, 0.05), kayu, meja, x, 0.36, z);
    mk(new T3.CylinderGeometry(0.07, 0.07, 0.3, 16), mat("#e8403a", 0.35), meja, -0.25, 0.9, 0); mk(new T3.CylinderGeometry(0.05, 0.07, 0.04, 16), mat("#f2f2f2", 0.3), meja, -0.25, 1.07, 0);
    mk(new T3.CylinderGeometry(0.04, 0.035, 0.1, 14), mat("#f6f6f2", 0.15, { transparent: true, opacity: 0.6 }), meja, 0.05, 0.8, 0.08); mk(new T3.CylinderGeometry(0.036, 0.036, 0.005, 14), mat("#7a3a10", 0.2), meja, 0.05, 0.83, 0.08, false);
    const obat = grup(meja, 0.3, 0.75, 0.1); mk(new T3.BoxGeometry(0.16, 0.012, 0.09), mat("#d8dce4", 0.3, { metalness: 0.6 }), obat); for (let i = 0; i < 3; i++) mk(new T3.SphereGeometry(0.014, 8, 6), mat("#ffffff", 0.4), obat, -0.05 + i * 0.05, 0.008, 0, false);
    // kipas angin berdiri (baling-baling berputar)
    const kp = grup(G, -2.45, 0, -2.05); kp.rotation.y = 0.6; mk(new T3.CylinderGeometry(0.16, 0.18, 0.04, 20), mat("#3a3a3a", 0.5), kp, 0, 0.02, 0); mk(new T3.CylinderGeometry(0.02, 0.02, 1.1, 8), mat("#c8c8c8", 0.3, { metalness: 0.6 }), kp, 0, 0.57, 0);
    const kk = grup(kp, 0, 1.15, 0); mk(new T3.TorusGeometry(0.22, 0.008, 6, 32), mat("#9ab8d8", 0.4), kk, 0, 0, 0.04); const bal = grup(kk, 0, 0, 0.03); for (let i = 0; i < 3; i++) { const b = mk(new T3.BoxGeometry(0.07, 0.19, 0.01), mat("#7ab0e0", 0.4, { transparent: true, opacity: 0.85 }), bal, 0, 0.1, 0); b.geometry.translate(0, 0, 0); const h = grup(bal); h.rotation.z = i * PI * 2 / 3; h.add(b); }
    // sandal jepit
    [[1.0, 0.95, 0.2], [1.12, 1.0, -0.15]].forEach(([x, z, r], i) => { const s = mk(Properti.kotakBulat(0.09, 0.015, 0.24, 0.006, 4), mat(i ? "#2a8ad8" : "#e8403a", 0.6), G, x, 0.008, z); s.rotation.y = r; });
    // cahaya pagi dari jendela: matahari rendah dari kiri + berkas volumetrik + debu
    const sinar = Sinematik.berkas(G, new V(-3.8, 2.6, 0.8), new V(-0.6, 0.0, 0.6), 0.55, 1.3, 0xffe6b0, 0.22);
    const debu = Sinematik.debu(G, new V(-1.7, 0, 0.7), [2.6, 2.4, 1.6], 220, 0xffe0b0);
    const titik = { kasur: new V(asal.x - 0.9, 0, asal.z - 0.15), pintu: new V(asal.x + 3.0, 0, asal.z - 0.4), luarPintu: new V(asal.x + 3.6, 0, asal.z - 0.62), jendela: new V(asal.x - 3, 1.5, asal.z + 0.8) };
    return { grup: G, titik, update(t) { bal.rotation.z = t * 18; kk.rotation.y = Math.sin(t * 0.6) * 0.6; gorden.position.z = asal.z * 0 + 0.25 + Math.sin(t * 1.3) * 0.03; debu.material.uniforms.t.value = t; sinar.material.uniforms.t.value = t; } };
  }

  // ======================= JALAN KAMPUNG =======================
  // Jalan tanah sepanjang X (z -1.5..1.5). Rumah di belakang (z -6), kelapa/pisang, jemuran, pagar bambu, sepeda, teras nenek.
  function jalan(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z);
    mk(new T3.PlaneGeometry(80, 60), new T3.MeshStandardMaterial({ map: rumputTx([16, 12]), roughness: 0.95 }), G, 0, -0.01, -10, false).rotation.x = -PI / 2;
    mk(new T3.PlaneGeometry(80, 3.2), new T3.MeshStandardMaterial({ map: tanahTx([20, 1]), roughness: 0.95 }), G, 0, 0.0, 0, false).rotation.x = -PI / 2;
    const W = [["#ff9a9a", "#f08a8a"], ["#9ad0ff", "#8ac0f0"], ["#ffe07a", "#f0d06a"], ["#b8e09a", "#a8d08a"], ["#f4c0e0", "#e4b0d0"]];
    // o.rumahZ: z rumah ke-i (angka untuk semua, atau array per rumah) — teras menjorok 3,65 m di depan z ini
    const RZ = (i) => (Array.isArray(o.rumahZ) ? o.rumahZ[i] : o.rumahZ) ?? -6.2;
    for (let i = 0; i < 7; i++) if (!(o.lewati || []).includes(i)) rumahKampung(G, -15 + i * 5.6, RZ(i), 0, W[i % 5], { atap: ["#b8502a", "#3a6a9a", "#8a3a2a"][i % 3], kanopi: ["#3a8ac8", "#2aa86a", "#d8503a"][i % 3], rapi: o.rapi, lebar: o.rapi ? 4.6 : undefined });
    // o.bersih: [[x0,x1],...] area tanpa kelapa/pisang/semak/sepeda/jemuran · o.celah: [[x0,x1],...] celah pagar bambu (untuk gerbang)
    const di = (x, L) => (L || []).some(([a, b]) => x >= a && x <= b), bersih = (x) => di(x, o.bersih);
    for (let i = 0; i < 6; i++) { const x = -13 + i * 6.1 + rnd(), z = -3.4 - rnd() * 0.6, h = 5.5 + rnd() * 1.5, c = 0.08 + rnd() * 0.1; if (!bersih(x)) kelapa(G, x, z, h, c); }
    for (let i = 0; i < 5; i++) if (!bersih(-11 + i * 6.5)) pisang(G, -11 + i * 6.5, -3.0); for (let i = 0; i < 10; i++) { const z = -2.4 - rnd() * 0.4; if (!bersih(-16 + i * 3.4)) semak(G, -16 + i * 3.4, z, 0.7); }
    // pagar bambu
    const bm = mat("#c8a65a", 0.7); for (let i = 0; i < 60; i++) if (!di(-18 + i * 0.6, o.celah)) mk(new T3.CylinderGeometry(0.03, 0.03, 0.9, 6), bm, G, -18 + i * 0.6, 0.45, -2.05);
    const ruas = [-18]; (o.celah || []).slice().sort((a, b) => a[0] - b[0]).forEach(([a, b]) => ruas.push(a, b)); ruas.push(18);
    for (let r = 0; r < ruas.length; r += 2) { const a = ruas[r], b = ruas[r + 1]; if (b - a < 0.05) continue; for (const y of [0.35, 0.75]) mk(new T3.CylinderGeometry(0.025, 0.025, b - a, 6), bm, G, (a + b) / 2, y, -2.0).rotation.z = PI / 2; }
    // jemuran
    const jm = grup(G, 4.5, 0, -4.2); jm.visible = !bersih(4.5); for (const x of [-1.4, 1.4]) mk(new T3.CylinderGeometry(0.04, 0.04, 1.9, 6), bm, jm, x, 0.95, 0);
    mk(new T3.CylinderGeometry(0.008, 0.008, 2.8, 4), mat("#eeeeee"), jm, 0, 1.8, 0).rotation.z = PI / 2;
    [["#e83a3a", -0.9, 0.6], ["#3a8ad8", -0.2, 0.5], ["#ffd21a", 0.5, 0.45], ["#3aa86a", 1.0, 0.55]].forEach(([w, x, h]) => mk(new T3.PlaneGeometry(0.45, h, 2, 4), mat(w, 0.85, { side: T3.DoubleSide }), jm, x, 1.8 - h / 2, 0));
    // sepeda tua bersandar
    const sp = grup(G, -3.5, 0, -2.3); sp.rotation.y = 0.15; sp.visible = !bersih(-3.5); const besi = mat("#2a5a3a", 0.4, { metalness: 0.5 });
    for (const x of [-0.5, 0.5]) { const r = mk(new T3.TorusGeometry(0.32, 0.02, 8, 30), mat("#1a1a1a", 0.6), sp, x, 0.34, 0); }
    mk(new T3.CylinderGeometry(0.015, 0.015, 1.0, 6), besi, sp, 0, 0.55, 0).rotation.z = PI / 2 - 0.3; mk(new T3.CylinderGeometry(0.015, 0.015, 0.6, 6), besi, sp, 0.1, 0.55, 0).rotation.z = -0.6;
    // teras nenek (rumah terdekat): kursi rotan
    const titik = { teras: new V(asal.x + 1.2, 0.36, asal.z - 3.4 + (RZ(3) + 6.2)) };
    const aw = [awan(G, -20, 22, -60, 1.6), awan(G, 8, 26, -70, 2), awan(G, 30, 20, -55, 1.4)];
    latarJauh(G, { kecuali: 0, rumah: [[-12, 9, P2], [-4, 9.5, P2], [5, 9, P2], [13, 9.5, P2]] });
    return { grup: G, titik, update(t) { aw.forEach((a, i) => (a.position.x = [-20, 8, 30][i] + t * 0.4)); } };
  }

  // ======================= HALAMAN PESTA PAK DARTO =======================
  // Rumah besar mencolok di belakang (z -8), pagar besi, pot besar, motor baru, tikar panjang (z -1.4) di bawah terop,
  // panggangan ikan berasap (kiri), tumpukan cangkul + sapu lidi + karung (kanan belakang) = bekas kerja bakti.
  function halamanPesta(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z);
    mk(new T3.PlaneGeometry(60, 50), new T3.MeshStandardMaterial({ map: rumputTx([14, 12]), roughness: 0.95 }), G, 0, -0.01, -6, false).rotation.x = -PI / 2;
    const paving = kanvas(1024, 1024, (c, w, h) => { c.fillStyle = "#cfc4b0"; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) for (let x = -((y / 64) % 2) * 48; x < w; x += 96) { const v = 0.82 + rnd() * 0.22, tone = rnd(); c.fillStyle = tone < 0.15 ? `rgb(${178 * v | 0},${150 * v | 0},${122 * v | 0})` : `rgb(${214 * v | 0},${204 * v | 0},${186 * v | 0})`; c.beginPath(); c.roundRect ? c.roundRect(x + 3, y + 3, 90, 58, 8) : c.rect(x + 3, y + 3, 90, 58); c.fill(); }
      for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 90, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(120,95,60,.18)"); gr.addColorStop(1, "rgba(120,95,60,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.strokeStyle = "rgba(90,110,60,.35)"; c.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 7); c.stroke(); } }, [4, 3]);
    mk(new T3.PlaneGeometry(14, 10), new T3.MeshStandardMaterial({ map: paving, roughness: 0.9 }), G, 0, 0.002, -2, false).rotation.x = -PI / 2;
    // rumah besar 2 lantai, hijau toska mencolok, balkon
    const rb = grup(G, 0, 0, -9); const dm = mat("#5ac8b8", 0.7), list = mat("#f6f2e8", 0.6);
    mk(new T3.BoxGeometry(11, 3.4, 5), dm, rb, 0, 1.7, 0); mk(new T3.BoxGeometry(9, 3.0, 4.6), dm, rb, 0, 4.9, 0);
    mk(new T3.BoxGeometry(11.6, 0.25, 5.6), list, rb, 0, 3.45, 0); mk(new T3.BoxGeometry(9.8, 0.3, 5.2), mat("#c8402a", 0.5), rb, 0, 6.5, 0);
    for (const x of [-3.5, 3.5]) { mk(new T3.BoxGeometry(1.6, 1.6, 0.1), mat("#2a3a4a", 0.1), rb, x, 1.9, 2.52, false); mk(new T3.BoxGeometry(1.6, 1.4, 0.1), mat("#2a3a4a", 0.1), rb, x, 5.0, 2.32, false); }
    mk(new T3.BoxGeometry(1.6, 2.6, 0.1), mat("#7a4a2a", 0.5), rb, 0, 1.3, 2.53); for (const x of [-4.8, -1.6, 1.6, 4.8]) mk(new T3.CylinderGeometry(0.16, 0.18, 3.4, 12), list, rb, x, 1.7, 3.2);
    // pagar besi + gerbang
    const besi = mat("#2a2a2a", 0.4, { metalness: 0.6 }); for (let i = 0; i < 46; i++) { const x = -11.5 + i * 0.5; if (Math.abs(x) < 1.6) continue; mk(new T3.BoxGeometry(0.04, 1.2, 0.04), besi, G, x, 0.6, -5.6); mk(new T3.ConeGeometry(0.05, 0.12, 4), mat("#d8b030", 0.3, { metalness: 0.8 }), G, x, 1.26, -5.6); }
    mk(new T3.BoxGeometry(23, 0.05, 0.05), besi, G, 0, 1.0, -5.6);
    // pot bunga besar + motor baru
    for (const x of [-2.2, 2.2]) { mk(new T3.CylinderGeometry(0.45, 0.32, 0.7, 20), mat("#c8742a", 0.7), G, x, 0.35, -5.0); semak(G, x, -5.0, 0.9).position.y = 0.5; }
    const mt = grup(G, 4.6, 0, -4.6); mt.rotation.y = -0.6; mk(Properti.kotakBulat(1.5, 0.45, 0.4, 0.15, 6), mat("#d81a2a", 0.25, { metalness: 0.4 }), mt, 0, 0.75, 0); for (const x of [-0.6, 0.6]) mk(new T3.TorusGeometry(0.3, 0.08, 10, 24), mat("#1a1a1a", 0.7), mt, x, 0.32, 0);
    mk(new T3.BoxGeometry(0.7, 0.12, 0.3), mat("#1a1a1a", 0.6), mt, -0.15, 1.02, 0);
    // terop (tenda) bergaris di atas tikar
    const garisTx = kanvas(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#e83a3a" : "#f8f4ec"; c.fillRect(i * 64, 0, 64, h); } }, [3, 1]);
    const tr = grup(G, 0, 0, -1.6); mk(new T3.BoxGeometry(8.0, 0.05, 3.2), new T3.MeshStandardMaterial({ map: garisTx, roughness: 0.8, side: T3.DoubleSide }), tr, 0, 3.0, 0, false);
    for (const [x, z] of [[-3.9, -1.5], [3.9, -1.5], [-3.9, 1.5], [3.9, 1.5]]) mk(new T3.CylinderGeometry(0.05, 0.05, 3.0, 8), mat("#c8c8c8", 0.4, { metalness: 0.6 }), tr, x, 1.5, z);
    for (let i = 0; i < 16; i++) { const f = mk(new T3.ConeGeometry(0.16, 0.22, 3), mat(i % 2 ? "#e83a3a" : "#ffd21a", 0.8), tr, -3.75 + i * 0.5, 2.85, 1.6, false); f.rotation.x = PI; }
    const tk = Properti.tikar({ lebar: 6.8, panjang: 1.7 }); tk.position.set(0, 0.002, -1.45); G.add(tk);
    // rumah besar: teritis atap, bingkai jendela putih, pagar balkon, AC luar, tanaman rambat
    const teritis = mat("#c8402a", 0.5); mk(new T3.BoxGeometry(12.2, 0.18, 6.2), teritis, rb, 0, 3.62, 0);
    for (const [x, y, z, w, h] of [[-3.5, 1.9, 2.56, 1.6, 1.6], [3.5, 1.9, 2.56, 1.6, 1.6], [-3.5, 5.0, 2.36, 1.6, 1.4], [3.5, 5.0, 2.36, 1.6, 1.4]]) {
      mk(new T3.BoxGeometry(w + 0.18, 0.12, 0.08), list, rb, x, y + h / 2 + 0.03, z); mk(new T3.BoxGeometry(w + 0.18, 0.12, 0.08), list, rb, x, y - h / 2 - 0.03, z);
      mk(new T3.BoxGeometry(0.1, h, 0.08), list, rb, x - w / 2 - 0.04, y, z); mk(new T3.BoxGeometry(0.1, h, 0.08), list, rb, x + w / 2 + 0.04, y, z); mk(new T3.BoxGeometry(0.06, h, 0.1), list, rb, x, y, z + 0.01); }
    for (let i = 0; i < 18; i++) mk(new T3.BoxGeometry(0.05, 0.8, 0.05), list, rb, -4.25 + i * 0.5, 3.95, 2.5); mk(new T3.BoxGeometry(8.6, 0.08, 0.1), list, rb, 0, 4.36, 2.5);
    const ac = grup(rb, 4.9, 2.3, 2.55); mk(new T3.BoxGeometry(0.8, 0.55, 0.3), mat("#eeeeea", 0.4), ac); mk(new T3.CircleGeometry(0.2, 20), mat("#555", 0.5), ac, 0.12, 0, 0.16, false);
    for (let i = 0; i < 6; i++) semak(rb, -5.3 + (i % 2) * 10.6, 0, 2.7 + Math.floor(i / 2) * 0.3).scale.set(0.8, 1 + i * 0.1, 0.8);
    // halaman: daun kering berserakan, kursi plastik, ember, tumpukan sandal, teko
    const daunM = [mat("#b8863a", 0.9, { side: T3.DoubleSide }), mat("#8a6a2a", 0.9, { side: T3.DoubleSide }), mat("#c8a050", 0.9, { side: T3.DoubleSide })];
    for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * 13, z = -6 + rnd() * 9; if (Math.abs(z + 1.45) < 0.9 && Math.abs(x) < 3.4) continue; const d = mk(new T3.CircleGeometry(0.05 + rnd() * 0.04, 5), daunM[i % 3], G, x, 0.006 + rnd() * 0.004, z, false); d.rotation.set(-PI / 2 + (rnd() - 0.5) * 0.4, 0, rnd() * PI); d.scale.set(1, 0.5, 1); }
    for (const [x, z, r, w] of [[-5.6, -0.4, 0.4, "#e83a3a"], [-5.0, 0.4, -0.3, "#2a8ad8"], [5.4, -0.2, 2.6, "#2aa86a"]]) { const kp = grup(G, x, 0, z); kp.rotation.y = r; const pm = mat(w, 0.45);
      mk(new T3.BoxGeometry(0.44, 0.04, 0.42), pm, kp, 0, 0.44, 0); mk(new T3.BoxGeometry(0.44, 0.42, 0.04), pm, kp, 0, 0.66, -0.2); for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) mk(new T3.CylinderGeometry(0.02, 0.025, 0.44, 6), pm, kp, lx, 0.22, lz); }
    const em = grup(G, -4.0, 0, 0.6); mk(new T3.CylinderGeometry(0.17, 0.13, 0.3, 16, 1, true), mat("#2a8ad8", 0.4, { side: T3.DoubleSide }), em, 0, 0.15, 0); mk(new T3.CircleGeometry(0.13, 16), mat("#2a8ad8", 0.4), em, 0, 0.005, 0).rotation.x = -PI / 2;
    for (let i = 0; i < 10; i++) { const sx = -3.6 + (i % 5) * 0.16, sz = -0.35 + Math.floor(i / 5) * 0.12; const sd = mk(Properti.kotakBulat(0.09, 0.015, 0.24, 0.006, 4), mat(["#e8403a", "#2a8ad8", "#1a1a1a", "#3aa86a", "#f2c230"][i % 5], 0.6), G, sx, 0.008, sz); sd.rotation.y = (rnd() - 0.5) * 0.8; }
    // hidangan di tengah tikar: nasi tumpeng kecil, teko, toples kerupuk
    mk(new T3.ConeGeometry(0.22, 0.35, 20), mat("#f2d24a", 0.8), G, 0.6, 0.18, -1.05); mk(new T3.CylinderGeometry(0.32, 0.3, 0.03, 24), mat("#3a8a3a", 0.8), G, 0.6, 0.015, -1.05);
    mk(new T3.CylinderGeometry(0.09, 0.11, 0.2, 14), mat("#e8e2d6", 0.3), G, -1.5, 0.1, -1.0); mk(new T3.CylinderGeometry(0.1, 0.1, 0.26, 14), mat("#cfeaff", 0.1, { transparent: true, opacity: 0.55 }), G, 1.9, 0.13, -1.0);
    // panggangan ikan berasap (kiri belakang)
    const pg = grup(G, -4.6, 0, -3.4); mk(new T3.BoxGeometry(1.1, 0.5, 0.45), mat("#4a4a4a", 0.6, { metalness: 0.5 }), pg, 0, 0.55, 0); for (const [x, z] of [[-0.45, -0.18], [0.45, -0.18], [-0.45, 0.18], [0.45, 0.18]]) mk(new T3.BoxGeometry(0.04, 0.55, 0.04), besi, pg, x, 0.27, z);
    mk(new T3.BoxGeometry(1.0, 0.04, 0.38), mat("#ff5a1a", 0.9, { emissive: lin("#ff3a0a"), emissiveIntensity: 0.6 }), pg, 0, 0.78, 0);
    for (let i = 0; i < 4; i++) { const ik = mk(new T3.SphereGeometry(0.1, 12, 8), mat("#8a4a1a", 0.5), pg, -0.35 + i * 0.23, 0.85, 0); ik.scale.set(1.6, 0.35, 0.6); }
    const asap = []; for (let i = 0; i < 9; i++) { const s = mk(new T3.SphereGeometry(0.18, 10, 8), new T3.MeshStandardMaterial({ color: lin("#d8d8d8"), roughness: 1, transparent: true, opacity: 0.35, depthWrite: false }), pg, 0, 1, 0, false); asap.push(s); }
    // bekas kerja bakti: tumpukan cangkul, sapu lidi, karung sampah (petunjuk twist kedua)
    const bk = grup(G, 4.3, 0, -3.3); bk.rotation.y = -0.4;
    for (let i = 0; i < 5; i++) { const c = Properti.cangkul(); c.position.set(-0.3 + i * 0.15, 0.0, -0.1 + (i % 2) * 0.1); c.rotation.set(0.15 + i * 0.04, i * 0.5, 0.25 - i * 0.12); bk.add(c); }
    for (let i = 0; i < 3; i++) { const s = grup(bk, 0.8 + i * 0.12, 0, 0.2); s.rotation.z = -0.25 - i * 0.05; mk(new T3.CylinderGeometry(0.02, 0.02, 1.0, 6), mat("#c8a65a", 0.7), s, 0, 0.8, 0); mk(new T3.ConeGeometry(0.12, 0.45, 10), mat("#d8b46a", 0.9), s, 0, 0.2, 0); }
    for (let i = 0; i < 3; i++) { const k = mk(new T3.SphereGeometry(0.3, 12, 10), mat(["#e8e2c8", "#d8d2b8", "#c8b890"][i], 0.95), bk, -0.9 + i * 0.4, 0.28, 0.5 + (i % 2) * 0.2); k.scale.set(1, 1.1, 0.9); }
    const aw = [awan(G, -18, 24, -60, 1.8), awan(G, 12, 28, -70, 2.2)];
    latarJauh(G, { kecuali: 18, rumah: [[-14, -6, 0.5], [14, -7, -0.5], [-17, 3, 1.3], [17, 2, -1.3], [-9, -15, 0.2], [9, -16, -0.2]] });
    for (let i = 0; i < 8; i++) kelapa(G, (i < 4 ? -1 : 1) * (8 + (i % 4) * 2.3), -4 - (i % 4) * 2.5, 6 + (i % 3), 0.1);   // kelapa di sekeliling halaman
    const titik = { tikar: new V(asal.x, 0.002, asal.z - 1.45), panggangan: new V(asal.x - 4.6, 0, asal.z - 3.4), cangkul: new V(asal.x + 4.3, 0, asal.z - 3.3) };
    return { grup: G, titik, update(t) { asap.forEach((s, i) => { const f = ((t * 0.35 + i / asap.length) % 1); s.position.set(Math.sin(f * 6 + i) * 0.15, 0.95 + f * 2.2, Math.cos(f * 5 + i) * 0.1); s.scale.setScalar(0.6 + f * 2.2); s.material.opacity = 0.35 * (1 - f); }); aw.forEach((a, i) => (a.position.x = [-18, 12][i] + t * 0.4)); } };
  }


  // ======================= LATAR JAUH (dipakai set luar) =======================
  // tanah luas, cincin gunung berlapis (makin jauh makin pudar kebiruan), deretan pohon & rumah tetangga, awan.
  function latarJauh(par, o) {
    o = o || {}; const g = grup(par, 0, 0, 0), kecuali = o.kecuali || 0;   // kecuali: radius area set yang dibiarkan kosong
    mk(new T3.CircleGeometry(260, 64), new T3.MeshStandardMaterial({ map: rumputTx([60, 60]), roughness: 0.95 }), g, 0, -0.03, 0, false).rotation.x = -PI / 2;
    // gunung: 3 lapis (dekat hijau tua -> jauh biru pucat), tiap gunung = ikosahedron pipih bergerigi
    const LAPIS = [[95, "#4f8a52", 22, 0.0], [140, "#6f9eae", 34, 0.35], [190, "#9fc0d8", 46, 0.6]];
    if (rapiOn()) gunungRapi(g); else LAPIS.forEach(([r, w, h, kabut], li) => {
      const m = new T3.MeshStandardMaterial({ color: lin(w), roughness: 1, flatShading: true, fog: false, emissive: lin("#bcd8f0"), emissiveIntensity: kabut * 0.5 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * PI * 2 + li * 0.37 + rnd() * 0.2, rr = r * (0.9 + rnd() * 0.2), geo = new T3.IcosahedronGeometry(1, 2), pp = geo.attributes.position;
        for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); pp.setY(k, Math.max(-0.2, y) * (1 + (rnd() - 0.5) * 0.25)); pp.setX(k, pp.getX(k) * (1 + (rnd() - 0.5) * 0.2)); }
        geo.computeVertexNormals();
        const gn = mk(geo, m, g, Math.cos(a) * rr, -h * 0.15, Math.sin(a) * rr, false); gn.scale.set(h * (1.4 + rnd()), h * (0.7 + rnd() * 0.6), h * (1.2 + rnd() * 0.6)); gn.receiveShadow = false;
      }
    });
    // pepohonan & semak di cincin tengah (radius 22-60), dilewati di area set
    for (let i = 0; i < 70; i++) { const a = rnd() * PI * 2, r = 22 + rnd() * 40; if (r < kecuali) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const j = i % 4; if (j === 0) kelapa(g, x, z, 6 + rnd() * 3, 0.06 + rnd() * 0.12); else if (j === 1) pisang(g, x, z); else { const sm = semak(g, x, z, 1.6 + rnd() * 1.4); } }
    // pohon rimbun (bulat) sebagai siluet di belakang
    const daun = [mat("#3f7f3a", 0.9, { flatShading: true }), mat("#4f8f40", 0.9, { flatShading: true }), mat("#356f34", 0.9, { flatShading: true })];
    if (rapiOn()) for (let i = 0; i < 40; i++) { const a = rnd() * PI * 2, r = 45 + rnd() * 30; pohonRapi(g, Math.cos(a) * r, Math.sin(a) * r, 3.5 + rnd() * 3, 1 + rnd() * 0.6); }
    else for (let i = 0; i < 40; i++) { const a = rnd() * PI * 2, r = 45 + rnd() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r, t = grup(g, x, 0, z), H = 4 + rnd() * 4;
      mk(new T3.CylinderGeometry(0.25, 0.35, H, 6), mat("#6a4a2a", 0.9), t, 0, H / 2, 0, false); for (let k = 0; k < 3; k++) mk(new T3.IcosahedronGeometry(2 + rnd() * 1.5, 1), daun[k], t, (rnd() - 0.5) * 2, H + rnd() * 1.5, (rnd() - 0.5) * 2, false); }
    // rumah tetangga
    const W = [["#ff9a9a", "#f08a8a"], ["#9ad0ff", "#8ac0f0"], ["#ffe07a", "#f0d06a"], ["#b8e09a", "#a8d08a"], ["#f4c0e0", "#e4b0d0"], ["#ffc89a", "#f0b88a"]];
    (o.rumah || []).forEach(([x, z, ry], i) => rumahKampung(g, x, z, ry, W[i % W.length], { atap: ["#b8502a", "#3a6a9a", "#8a3a2a", "#4a7a3a"][i % 4], kanopi: ["#3a8ac8", "#2aa86a", "#d8503a"][i % 3] }));
    // awan di berbagai arah
    const aw = []; for (let i = 0; i < 14; i++) { const a = rnd() * PI * 2, r = 70 + rnd() * 60; aw.push(awan(g, Math.cos(a) * r, 24 + rnd() * 18, Math.sin(a) * r, 1.4 + rnd() * 1.4)); }
    return { grup: g, update(t) { aw.forEach((a, i) => (a.position.x += 0)); } };
  }

  // ---------- PASAR KAMPUNG: deretan lapak beratap terpal, meja kayu, barang dagangan, tumpukan kardus ----------
  // SetKampung.pasar(scene, asal, o) -> titik: lapakPanci (depan meja lapak oranye), penjualPanci, lapakBiru, penjualBiru, sembunyi (balik kardus), sayur
  function pasar(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z);
    mk(new T3.PlaneGeometry(60, 40), new T3.MeshStandardMaterial({ map: tanahTx([14, 10]), roughness: 0.95 }), G, 0, -0.01, -6, false).rotation.x = -PI / 2;
    const kayu = mat("#8a5a32", 0.75), kayuG = mat("#6a4224", 0.8);
    const lapak = (x, z, warna, ry) => {
      const L = grup(G, x, 0, z); L.rotation.y = ry || 0; const W = 2.2, D = 1.3;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new T3.CylinderGeometry(0.045, 0.05, sz < 0 ? 2.5 : 2.15, 8), kayuG, L, sx * W / 2, (sz < 0 ? 2.5 : 2.15) / 2, sz * D / 2);
      const terpal = mk(new T3.PlaneGeometry(W + 0.5, D + 0.7, 8, 6), mat(warna, 0.7, { side: T3.DoubleSide }), L, 0, 2.33, 0.05);
      terpal.rotation.x = -PI / 2 + 0.28; const p = terpal.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / (W + 0.5) + 0.5) * PI * 3) * 0.04); p.needsUpdate = true; terpal.geometry.computeVertexNormals();
      mk(new T3.BoxGeometry(W, 0.06, D * 0.65), kayu, L, 0, 0.78, 0.15); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.06, 0.78, 0.06), kayuG, L, sx * (W / 2 - 0.08), 0.39, 0.15 + sz * (D * 0.3));
      mk(new T3.BoxGeometry(W, 0.4, 0.04), mat(warna, 0.8), L, 0, 0.55, 0.15 + D * 0.33);   // kain penutup depan meja
      return L;
    };
    const L1 = lapak(0, -1.4, "#e8742a"), L2 = lapak(3.2, -1.6, "#2a7ad8"), L3 = lapak(-3.3, -1.7, "#3aa86a"), L4 = lapak(6.5, -1.9, "#d83a5a"), L5 = lapak(-6.6, -1.9, "#e8c02a");
    // barang dagangan
    const P = window.Properti;
    if (P && P.wajan) {
      [[-0.75, 0.3], [-0.35, 0.36], [0.05, 0.28]].forEach(([x, ry], i) => { const w = P.wajan({ besar: i === 0 }); w.position.set(x, 0.81, 0.2); w.rotation.y = ry; L1.add(w); });
      [[0.45, 0], [0.78, 0.4]].forEach(([x, ry]) => { const p = P.panci(); p.position.set(x, 0.81, 0.15); p.rotation.y = ry; L1.add(p); });

      [["#e83a3a", -0.7], ["#3aa86a", -0.25], ["#ffd21a", 0.2], ["#3a8ad8", 0.65]].forEach(([w, x]) => { const b = P.baskom({ warna: w }); b.position.set(x, 0.81, 0.2); L2.add(b); const b2 = P.baskom({ warna: w }); b2.position.set(x, 0.86, 0.2); b2.scale.setScalar(0.85); L2.add(b2); });
      const e = P.ember({ lubang: 0, air: 0, warna: "#e8742a" }); e.position.set(0.95, 0.81, 0.1); L2.add(e);
      const sy = P.sayurTumpuk(); sy.position.set(0, 0.81, 0.15); L3.add(sy);
    }
    // persembunyian Joni: tumpukan kardus di samping lapak sayur
    const sembunyi = grup(G, -1.85, 0, 0.35);
    if (P && P.kardus) [[0, 0, 0], [0.36, 0, 0.05], [0.18, 0.2, 0.02], [-0.34, 0, -0.04], [-0.17, 0.2, 0], [0.02, 0.4, 0.01]].forEach(([x, y, z], i) => { const k = P.kardus({ stiker: false, lebar: 0.34, tinggi: 0.2, dalam: 0.28 }); k.position.set(x, y, z); k.rotation.y = (i % 3 - 1) * 0.12; sembunyi.add(k); });
    // latar jauh: rumah & pepohonan
    for (let i = 0; i < 6; i++) rumahKampung(G, -14 + i * 5.6, -8.5, 0, [["#ff9a9a", "#f08a8a"], ["#9ad0ff", "#8ac0f0"], ["#ffe07a", "#f0d06a"], ["#b8e09a", "#a8d08a"]][i % 4], { atap: ["#b8502a", "#3a6a9a", "#8a3a2a"][i % 3], kanopi: ["#3a8ac8", "#2aa86a", "#d8503a"][i % 3] });
    for (let i = 0; i < 5; i++) kelapa(G, -12 + i * 6.3, -6.2, 5.5 + i % 2, 0.1);
    const aw = [awan(G, -18, 22, -60, 1.5), awan(G, 12, 25, -70, 1.8)];
    // sisi seberang (z+): deretan lapak menghadap ke lorong, rumah & pohon di belakangnya, awan — agar sudut kamera ke arah depan tidak kosong
    if (o.seberang !== false) {
      const warna = ["#d8503a", "#3a8ac8", "#e8c02a", "#2aa86a", "#e8742a", "#8a5ac8"];
      for (let i = 0; i < 6; i++) { const Ls = lapak(-8.2 + i * 3.3, 4.6 + (i % 2) * 0.25, warna[i], PI);
        if (P && P.baskom && i % 3 === 0) [-0.6, 0, 0.6].forEach((x, j) => { const b = P.baskom({ warna: ["#e83a3a", "#ffd21a", "#3a8ad8"][j] }); b.position.set(x, 0.81, 0.2); Ls.add(b); });
        else if (P && P.sayurTumpuk && i % 3 === 1) { const sy = P.sayurTumpuk(); sy.position.set(0, 0.81, 0.15); Ls.add(sy); }
        else if (P && P.kardus) [-0.5, 0.1, 0.6].forEach((x) => { const k = P.kardus({ stiker: false, lebar: 0.34, tinggi: 0.22, dalam: 0.28 }); k.position.set(x, 0.81, 0.2); Ls.add(k); }); }
      for (let i = 0; i < 6; i++) { const r = grup(G, 0, 0, 0); rumahKampung(r, -14 + i * 5.6, -9.5, 0, [["#ffe07a", "#f0d06a"], ["#ff9a9a", "#f08a8a"], ["#b8e09a", "#a8d08a"], ["#9ad0ff", "#8ac0f0"]][i % 4], { atap: ["#8a3a2a", "#b8502a", "#3a6a9a"][i % 3], kanopi: ["#d8503a", "#3a8ac8", "#2aa86a"][i % 3] }); r.rotation.y = PI; }
      for (let i = 0; i < 6; i++) kelapa(G, -13 + i * 5.4, 7.6 + (i % 2) * 0.8, 5 + (i % 3) * 0.6, -0.1);
      aw.push(awan(G, -10, 20, 60, 1.6), awan(G, 22, 24, 70, 1.9));
    }
    if (o.latar !== false) latarJauh(G, { kecuali: 20, rumah: [[-22, -14, 0.4], [22, -15, -0.4], [-24, 12, 2.6], [24, 13, -2.6]] });   // gunung, rumput & pohon di kejauhan
    const W0 = (x, z) => new V(asal.x + x, 0, asal.z + z);
    const titik = { lapakPanci: W0(0, -0.15), penjualPanci: W0(0.1, -1.95), lapakBiru: W0(3.2, -0.35), penjualBiru: W0(3.3, -2.15), sembunyi: W0(-1.85, 0.0), sayur: W0(-3.3, -1.5) };
    return { grup: G, titik, update(t) { aw.forEach((a) => { if (a.userData.x0 == null) a.userData.x0 = a.position.x; a.position.x = a.userData.x0 + t * 0.4; }); } };
  }


  // ================= MASJID KAMPUNG (konten Sandal Masjid) =================
  const keramikTx = (dasar, garis, rep, aksen) => kanvas(512, 512, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 0.96 + rnd() * 0.06; c.globalAlpha = 0.12; c.fillStyle = v > 1 ? "#ffffff" : "#000000"; c.fillRect(x * s, y * s, s, s); c.globalAlpha = 1;
      if (aksen && (x + y) % 2 === 0) { c.fillStyle = aksen; c.save(); c.translate(x * s + s / 2, y * s + s / 2); c.rotate(PI / 4); c.fillRect(-s * 0.12, -s * 0.12, s * 0.24, s * 0.24); c.restore(); } }
    c.strokeStyle = garis; c.lineWidth = 4; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, rep);
  const plesterTx = (dasar, rep) => kanvas(512, 512, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)"; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4); }
    const g = c.createLinearGradient(0, h * 0.8, 0, h); g.addColorStop(0, "rgba(90,70,40,0)"); g.addColorStop(1, "rgba(90,70,40,.22)"); c.fillStyle = g; c.fillRect(0, h * 0.8, w, h * 0.2); }, rep);
  // bentuk lengkung (pintu/jendela): lebar W, tinggi H (puncak lengkung), asal di tengah bawah
  function lengkung(W, H) { const s = new T3.Shape(), r = W / 2; s.moveTo(-r, 0); s.lineTo(-r, H - r); s.absarc(0, H - r, r, PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0); return s; }
  function bukaanLengkung(par, x, y, z, W, H, warnaBingkai, gelap) {
    const g = grup(par, x, y, z);
    mk(new T3.ShapeGeometry(lengkung(W, H), 24), mat(gelap || "#2a221c", 0.95), g, 0, 0, 0.005, false);
    const luar = lengkung(W + 0.18, H + 0.09), dalam = lengkung(W, H); luar.holes.push(new T3.Path(dalam.getPoints(24)));
    mk(new T3.ExtrudeGeometry(luar, { depth: 0.06, bevelEnabled: false, curveSegments: 24 }), mat(warnaBingkai, 0.5), g, 0, 0, 0);
    return g;
  }
  // POS RONDA kayu (pustaka bersama). SetKampung.posRonda(par, x, z, ry)
  function posRonda(par, x, z, ry) {
    const g = grup(par, x, 0, z); g.rotation.y = ry || 0; const kayu = new T3.MeshStandardMaterial({ map: papanTx("#9a6a3a", "#8a5a30", [1, 1]), roughness: 0.85 }), tiang = mat("#6a4422", 0.8);
    mk(new T3.BoxGeometry(2.2, 0.08, 1.6), kayu, g, 0, 0.5, 0);
    for (const [a, b] of [[-1.05, -0.75], [1.05, -0.75], [-1.05, 0.75], [1.05, 0.75]]) mk(new T3.BoxGeometry(0.1, 2.5, 0.1), tiang, g, a, 1.25, b);
    mk(new T3.BoxGeometry(2.2, 0.5, 0.05), kayu, g, 0, 0.8, -0.78);
    const seng = mat("#9aa4ac", 0.45, { metalness: 0.5, side: T3.DoubleSide });
    for (const s of [1, -1]) { const a = mk(new T3.BoxGeometry(2.6, 0.03, 1.15), seng, g, 0, 2.72, s * 0.5); a.rotation.x = s * 0.42; }
    const kt = mk(new T3.CylinderGeometry(0.07, 0.07, 0.55, 12), mat("#b07a3a", 0.7), g, 0.85, 1.75, 0.8); mk(new T3.BoxGeometry(0.02, 0.3, 0.03), mat("#2a1a0a", 0.9), kt, 0, 0, 0.068);
    const pp = kanvas(512, 128, (c, w, h) => { c.fillStyle = "#f4ead0"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a5a2a"; c.font = "bold 70px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POS RONDA", w / 2, h / 2 + 4); });
    mk(new T3.BoxGeometry(1.1, 0.27, 0.03), [mat("#f4ead0"), mat("#f4ead0"), mat("#f4ead0"), mat("#f4ead0"), mat("#ffffff", 0.7, { map: pp }), mat("#f4ead0")], g, 0, 2.3, 0.8);
    const titik = { duduk: new V(0, 0.54, 0.1) }; g.userData.titik = titik; return g;
  }
  // SetKampung.masjid(scene, asal, o) -> masjid kampung menghadap +Z: teras keramik + tangga, rak sandal depan (kiri tangga), tempat wudu + rak belakang (kanan), pos ronda di seberang jalan
  //   o.isi:false = rak kosong. Hasil: { grup, rakDepan, rakBelakang, titik:{ tangga, terasDuduk, rakDepan, rakBelakang, wudu, pintu, jalan, posRonda }, update(t) }
  function masjid(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z);
    mk(new T3.PlaneGeometry(70, 60), new T3.MeshStandardMaterial({ map: rumputTx([16, 14]), roughness: 0.95 }), G, 0, -0.01, 0, false).rotation.x = -PI / 2;
    const jl = mk(new T3.PlaneGeometry(70, 5), new T3.MeshStandardMaterial({ map: tanahTx([14, 1]), roughness: 0.95 }), G, 0, 0.001, 7.5, false); jl.rotation.x = -PI / 2;
    const halaman = mk(new T3.PlaneGeometry(16, 5), new T3.MeshStandardMaterial({ map: keramikTx("#c8c0b0", "#a89e8c", [10, 3]), roughness: 0.8 }), G, 1.5, 0.003, 3.6, false); halaman.rotation.x = -PI / 2;
    // bangunan utama
    const BW = 10, BD = 8, BH = 3.6, TH = 0.45, putih = new T3.MeshStandardMaterial({ map: plesterTx("#f2ecd8", [2, 1]), roughness: 0.85 }), hijau = mat("#2a9a5a", 0.5), emas = mat("#e8c040", 0.3, { metalness: 0.7 });
    const bg = grup(G, 0, 0, -BD / 2);
    mk(new T3.BoxGeometry(BW + 0.4, TH, BD + 3.4), mat("#8a8276", 0.9), bg, 0, TH / 2, 1.5);
    mk(new T3.BoxGeometry(BW, BH, BD), putih, bg, 0, TH + BH / 2, 0);
    mk(new T3.BoxGeometry(BW + 0.06, 0.35, BD + 0.06), mat("#3a7a4a", 0.7), bg, 0, TH + 0.175, 0);
    const lantaiTeras = mk(new T3.PlaneGeometry(BW + 0.4, 3.4), new T3.MeshStandardMaterial({ map: keramikTx("#f6f2ea", "#c8c0b0", [6, 2], "#3aa86a"), roughness: 0.35 }), G, 0, TH + 0.002, 1.7, false); lantaiTeras.rotation.x = -PI / 2;
    // pintu lengkung 3 + jendela lengkung
    for (const x of [-2.2, 0, 2.2]) bukaanLengkung(G, x, TH, 0.005, x ? 1.1 : 1.4, x ? 2.3 : 2.6, "#2a9a5a");
    for (const x of [-4.1, 4.1]) { const j = bukaanLengkung(G, x, TH + 0.9, 0.005, 0.8, 1.5, "#2a9a5a", "#3a4a58"); for (let i = 1; i < 4; i++) mk(new T3.BoxGeometry(0.02, 1.4, 0.02), mat("#1a3a2a", 0.4), j, -0.4 + i * 0.2, 0.7, 0.04); }
    // kanopi teras + tiang
    mk(new T3.BoxGeometry(BW + 0.6, 0.16, 3.7), mat("#f6f2ea", 0.7), G, 0, TH + 3.2, 1.75);
    mk(new T3.BoxGeometry(BW + 0.66, 0.26, 0.08), hijau, G, 0, TH + 3.1, 3.62);
    for (const x of [-4.6, -1.15, 1.15, 4.6]) { mk(new T3.CylinderGeometry(0.15, 0.15, 3.15, 16), mat("#f6f2ea", 0.6), G, x, TH + 1.58, 3.25); mk(new T3.CylinderGeometry(0.19, 0.19, 0.22, 16), hijau, G, x, TH + 0.11, 3.25); mk(new T3.CylinderGeometry(0.2, 0.17, 0.18, 16), hijau, G, x, TH + 3.04, 3.25); }
    // papan nama
    const pn = kanvas(1024, 192, (c, w, h) => { c.fillStyle = "#1f7a46"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e8c040"; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#ffffff"; c.font = "bold 92px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MASJID AL-IKHLAS", w / 2, h / 2 + 6); });
    mk(new T3.BoxGeometry(3.4, 0.62, 0.06), [hijau, hijau, hijau, hijau, mat("#ffffff", 0.6, { map: pn }), hijau], G, 0, TH + 3.62, 3.62);
    // atap tumpang 2 susun + kubah kecil + bulan sabit
    const atapM = mat("#2a8a52", 0.45);
    const a1 = mk(new T3.ConeGeometry(BW * 0.78, 2.2, 4, 1), atapM, bg, 0, TH + BH + 1.1, 0); a1.rotation.y = PI / 4; a1.scale.set(1, 1, BD / BW);
    mk(new T3.BoxGeometry(3.0, 0.8, 3.0), putih, bg, 0, TH + BH + 2.4, 0);
    const a2 = mk(new T3.ConeGeometry(2.6, 1.4, 4, 1), atapM, bg, 0, TH + BH + 3.4, 0); a2.rotation.y = PI / 4;
    const kb = mk(new T3.SphereGeometry(0.55, 24, 16, 0, PI * 2, 0, PI / 2), mat("#e8c040", 0.35, { metalness: 0.6 }), bg, 0, TH + BH + 3.9, 0);
    mk(new T3.CylinderGeometry(0.03, 0.03, 0.7, 8), emas, bg, 0, TH + BH + 4.75, 0);
    const bs = mk(new T3.TorusGeometry(0.2, 0.045, 8, 24, PI * 1.35), emas, bg, 0, TH + BH + 5.3, 0); bs.rotation.z = -PI * 0.18;
    // tangga 3 anak di tengah
    for (let i = 0; i < 3; i++) mk(new T3.BoxGeometry(3.2, TH / 3, 0.32), new T3.MeshStandardMaterial({ map: keramikTx("#ece6da", "#b8b0a0", [3, 0.4]), roughness: 0.5 }), G, 0, (TH / 3) * (i + 0.5), 3.62 + (2 - i) * 0.32);
    // sisi kanan: tempat wudu (atap seng, dinding keramik biru, keran berderet)
    const wd = grup(G, 7.6, 0, 0.8), biru = new T3.MeshStandardMaterial({ map: keramikTx("#7ac0e0", "#4a90b8", [4, 2]), roughness: 0.3 });
    const lw = mk(new T3.PlaneGeometry(3.4, 2.8), new T3.MeshStandardMaterial({ map: keramikTx("#dfe8ea", "#a8b8bc", [5, 4]), roughness: 0.4 }), wd, 0, 0.012, 0.2, false); lw.rotation.x = -PI / 2;
    mk(new T3.BoxGeometry(3.4, 1.5, 0.15), biru, wd, 0, 0.75, -1.2);
    mk(new T3.BoxGeometry(3.4, 0.3, 0.4), biru, wd, 0, 0.15, -0.95);
    mk(new T3.BoxGeometry(3.2, 0.04, 0.22), mat("#5a7a8a", 0.2, { metalness: 0.2 }), wd, 0, 0.31, -0.95);
    mk(new T3.CylinderGeometry(0.025, 0.025, 3.2, 10), mat("#c8ccd0", 0.25, { metalness: 0.8 }), wd, 0, 0.95, -1.08).rotation.z = PI / 2;
    for (let i = 0; i < 6; i++) { const x = -1.35 + i * 0.54; mk(new T3.CylinderGeometry(0.014, 0.014, 0.12, 8), mat("#c8ccd0", 0.25, { metalness: 0.8 }), wd, x, 0.88, -1.08); mk(new T3.BoxGeometry(0.06, 0.02, 0.02), mat("#d84030", 0.5), wd, x, 0.98, -1.04); }
    for (const [a, b] of [[-1.65, -1.25], [1.65, -1.25], [-1.65, 1.5], [1.65, 1.5]]) mk(new T3.BoxGeometry(0.1, 2.6, 0.1), mat("#5a6a6a", 0.6), wd, a, 1.3, b);
    const sw = mk(new T3.BoxGeometry(3.7, 0.03, 3.2), mat("#9aa4ac", 0.45, { metalness: 0.5 }), wd, 0, 2.65, 0.15); sw.rotation.x = 0.12;
    const pw = kanvas(512, 128, (c, w, h) => { c.fillStyle = "#1f7a46"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 58px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TEMPAT WUDHU", w / 2, h / 2 + 4); });
    mk(new T3.BoxGeometry(1.3, 0.32, 0.03), [hijau, hijau, hijau, hijau, mat("#ffffff", 0.6, { map: pw }), hijau], wd, 0, 2.2, 1.55);
    // genangan air di lantai wudu
    for (let i = 0; i < 4; i++) { const p = mk(new T3.CircleGeometry(0.25 + rnd() * 0.2, 20), mat("#a8c8d8", 0.05, { transparent: true, opacity: 0.5 }), wd, -1.2 + i * 0.8, 0.014, -0.4 + rnd() * 0.5, false); p.rotation.x = -PI / 2; }
    // rak sandal: depan (kiri tangga, di halaman) & belakang (dekat tempat wudu)
    const rakDepan = Properti.rakSandal({ lebar: 1.45, tingkat: 3 }); rakDepan.position.set(-2.55, 0.003, 4.0); G.add(rakDepan);
    const rakBelakang = Properti.rakSandal({ lebar: 1.2, tingkat: 3, warna: "#7a4a2a" }); rakBelakang.position.set(5.6, 0.003, 2.6); rakBelakang.rotation.y = -0.35; G.add(rakBelakang);
    const WARNA = ["#e8403a", "#2a8a4a", "#f2c230", "#3a3a3a", "#8a4ad8", "#f28a3a", "#2a5aa8", "#e86aa0", "#6a4a2a", "#1aa8a8"];
    if (o.isi !== false) {
      const isi = (rak, kecuali) => { const d = []; for (let tk = 0; tk < 3; tk++) for (let i = 0; i < rak.userData.nSlot; i++) { if (kecuali && kecuali(i, tk)) continue; if (rnd() < 0.2) continue; d.push({ i, tk, warna: WARNA[Math.floor(rnd() * WARNA.length)], debu: rnd() < 0.4 ? 0.4 : 0 }); } Properti.isiRak(rak, d); };
      isi(rakDepan, (i, tk) => (tk === 1 && i === 2) || (tk === 0 && i === 0));   // celah: slot Joni (tk1,i2) & sandal putus (tk0,i0)
      isi(rakBelakang, (i, tk) => tk === 1 && i === 2);
    }
    // lingkungan: rumah warga, kelapa, semak, pos ronda di seberang jalan, latar jauh
    rumahKampung(G, -12, -2, 0.25, ["#e8b04a", "#d89a3a"], { atap: "#a8402a" }); rumahKampung(G, 15, -3, -0.3, ["#7ab8d8", "#5a98c0"]);
    kelapa(G, -7.2, -1.5, 7, 0.1); kelapa(G, 11.5, 3.0, 6.2, -0.14); kelapa(G, -9.5, 11.5, 6.5, 0.12);
    semak(G, -5.6, 3.6); semak(G, 5.6, 4.4, 0.8); semak(G, 10.6, -1.2); semak(G, -4.0, 4.8, 0.7);
    const pr = posRonda(G, -6.5, 11.4, PI); rumahKampung(G, 3, 15, PI, ["#f28aa8", "#e06a8a"]); rumahKampung(G, -14, 15, PI, ["#9ad87a", "#7ab85a"]);
    if (o.latar !== false) latarJauh(G, { kecuali: 26, rumah: [[-26, -18, 0.4], [26, -20, -0.4]] });
    const aw = [awan(G, -14, 16, -30, 1.1), awan(G, 12, 18, -34, 1.3), awan(G, 30, 15, -28, 0.9)];
    const W0 = (x, y, z) => new V(asal.x + x, asal.y + (y || 0), asal.z + z);
    const titik = { tangga: W0(0, 0, 4.4), terasDuduk: W0(-1.2, TH / 3 * 2, 3.9), rakDepan: W0(-2.55, 0, 4.0), rakBelakang: W0(5.6, 0, 2.6), wudu: W0(7.6, 0, 0.6), pintu: W0(0, TH, 0.3), teras: W0(0, TH, 2.0), jalan: W0(0, 0, 7.5), posRonda: W0(-6.5, 0, 11.4) };
    return { grup: G, rakDepan, rakBelakang, posRonda: pr, titik, update(t) { aw.forEach((a) => { if (a.userData.x0 == null) a.userData.x0 = a.position.x; a.position.x = a.userData.x0 + t * 0.4; }); } };
  }
  // SetKampung.tokoSepatu(scene, asal, o) -> ruko sepatu terbuka ke +Z: dinding belakang penuh rak, tiap model dipajang SEBELAH saja, papan nama, lampu hangat
  //   Hasil: { grup, titik:{ awal, akhir, kasir }, update }
  function tokoSepatu(scene, asal, o) {
    o = o || {}; const G = grup(scene, asal.x, asal.y, asal.z), RW = 8, RD = 5, RH = 3.2;
    const lt = mk(new T3.PlaneGeometry(RW, RD + 3), new T3.MeshStandardMaterial({ map: papanTx("#c8925a", "#b8824a", [3, 3]), roughness: 0.55 }), G, 0, 0, 0.5, false); lt.rotation.x = -PI / 2;
    const dm = new T3.MeshStandardMaterial({ map: plesterTx("#f4e8d4", [2, 1]), roughness: 0.9 });
    mk(new T3.BoxGeometry(RW, RH, 0.15), dm, G, 0, RH / 2, -RD / 2); for (const s of [1, -1]) mk(new T3.BoxGeometry(0.15, RH, RD), dm, G, s * RW / 2, RH / 2, 0);
    mk(new T3.BoxGeometry(RW, 0.1, RD), mat("#fbf6ee", 0.9), G, 0, RH, 0);
    // rak dinding: 5 tingkat, sepatu sebelah-sebelah
    const rakM = mat("#ffffff", 0.5), WS = [["#e8403a", "#ffffff"], ["#2a5aa8", "#f2c230"], ["#1a1a1a", "#e8403a"], ["#f4f2ec", "#2a8a4a"], ["#f2c230", "#1a1a1a"], ["#8a4ad8", "#ffffff"], ["#2a8a4a", "#ffffff"], ["#f28a3a", "#2a2a2a"], ["#e86aa0", "#ffffff"], ["#5a3a22", "#c8a070"]];
    const HARGA = ["149.000", "199.000", "99.000", "249.000", "179.000", "129.000", "219.000", "159.000"];
    let n = 0; for (let tk = 0; tk < 5; tk++) { const y = 0.35 + tk * 0.5;
      mk(new T3.BoxGeometry(RW - 0.6, 0.04, 0.4), rakM, G, 0, y, -RD / 2 + 0.28);
      const lampu = mk(new T3.BoxGeometry(RW - 0.6, 0.012, 0.02), new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 2.0, 1.7) }), G, 0, y + 0.46, -RD / 2 + 0.45, false);
      for (let i = 0; i < 12; i++) { const x = -RW / 2 + 0.75 + i * ((RW - 1.5) / 11), w = WS[(n++ * 7 + tk) % WS.length];
        const sp = Properti.sepatu({ warna: w[0], aksen: w[1], sisi: (i + tk) % 2 ? "kiri" : "kanan" }); sp.position.set(x, y + 0.02, -RD / 2 + 0.3); sp.rotation.y = 0.55 * ((i + tk) % 2 ? 1 : -1); sp.scale.setScalar(1.25); G.add(sp);
        if (i % 2 === 0) { const lh = Properti.labelHarga(HARGA[(i + tk) % HARGA.length], { lebar: 0.14 }); lh.position.set(x + 0.08, y + 0.012, -RD / 2 + 0.49); lh.rotation.x = -0.3; G.add(lh); } } }
    // papan nama di dinding
    const pn = kanvas(1024, 192, (c, w, h) => { c.fillStyle = "#e8403a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 110px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TOKO SEPATU", w / 2, h / 2 + 6); });
    mk(new T3.BoxGeometry(3.0, 0.5, 0.05), [mat("#e8403a"), mat("#e8403a"), mat("#e8403a"), mat("#e8403a"), new T3.MeshStandardMaterial({ map: pn, roughness: 0.5, emissive: lin("#ffffff"), emissiveMap: pn, emissiveIntensity: 0.35 }), mat("#e8403a")], G, 0, RH - 0.25, -RD / 2 + 0.1);
    // meja etalase kaca di tengah (sepatu sebelah di atasnya) + kasir di kanan + kardus pasangan
    const kaca = new T3.MeshPhysicalMaterial({ color: lin("#dfeff4"), roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.35 });
    mk(new T3.BoxGeometry(2.6, 0.75, 0.7), mat("#ffffff", 0.4), G, -0.6, 0.375, 0.4); mk(new T3.BoxGeometry(2.6, 0.02, 0.7), kaca, G, -0.6, 0.76, 0.4);
    for (let i = 0; i < 4; i++) { const w = WS[(i * 3) % WS.length], sp = Properti.sepatu({ warna: w[0], aksen: w[1], sisi: i % 2 ? "kiri" : "kanan" }); sp.position.set(-1.6 + i * 0.66, 0.77, 0.4); sp.rotation.y = 0.5 - i * 0.3; G.add(sp); }
    mk(new T3.BoxGeometry(1.2, 1.0, 0.6), mat("#8a5a32", 0.7), G, 2.9, 0.5, -0.6);
    for (let i = 0; i < 6; i++) { const k = Properti.kardus({ stiker: "1 PASANG" }); k.position.set(3.4 - (i % 3) * 0.02, (Math.floor(i / 3)) * 0.0, 1.0 + (i % 3) * 0.45); k.rotation.y = rnd() * 0.3; if (i > 2) k.position.y = 0.32; G.add(k); }
    // lampu hangat interior
    for (const x of [-2.4, 0, 2.4]) { const l = new T3.PointLight(new T3.Color(1, 0.88, 0.7), 2.2, 6, 2); l.position.set(x, RH - 0.3, -0.4); G.add(l); mk(new T3.CylinderGeometry(0.12, 0.12, 0.03, 16), new T3.MeshBasicMaterial({ color: new T3.Color(2.5, 2.3, 2.0) }), G, x, RH - 0.06, -0.4, false); }
    const W0 = (x, y, z) => new V(asal.x + x, asal.y + (y || 0), asal.z + z);
    return { grup: G, titik: { awal: W0(-3.3, 1.2, -1.6), akhir: W0(3.3, 1.2, -1.6), ujung: W0(3.6, 0, -0.9), kasir: W0(2.9, 0, -0.1) }, update() {} };
  }


  // SetKampung.papanHitung(scene, asal) -> "isi kepala maling": dinding papan kapur hijau penuh coretan samar, 3 tatakan putih (kiri/tengah/kanan), lampu sorot hangat
  //   Hasil: { grup, titik:{ kiri, tengah, kanan, kamera }, update }
  function papanHitung(scene, asal) {
    const G = grup(scene, asal.x, asal.y, asal.z);
    const kapur = kanvas(1024, 640, (c, w, h) => { c.fillStyle = "#24443a"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.04})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 120, 14 + rnd() * 40, rnd() * PI, 0, PI * 2); c.fill(); }
      c.strokeStyle = "rgba(240,240,230,.22)"; c.lineWidth = 4; c.lineCap = "round"; c.font = "bold 46px Arial"; c.fillStyle = "rgba(240,240,230,.2)";
      for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, k = i % 4;
        if (k === 0) c.fillText(["+", "=", "?", "x", "Rp", "÷"][i % 6], x, y);
        else if (k === 1) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 60, y - 40, x + 130, y); c.lineTo(x + 112, y - 16); c.moveTo(x + 130, y); c.lineTo(x + 108, y + 8); c.stroke(); }
        else if (k === 2) { c.beginPath(); c.arc(x, y, 30 + rnd() * 20, 0, PI * 2); c.stroke(); }
        else { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y + 6); c.stroke(); } } });
    const PW = 6, PH = 3.6;
    mk(new T3.PlaneGeometry(PW, PH), new T3.MeshStandardMaterial({ map: kapur, roughness: 0.95 }), G, 0, PH / 2, -0.6, false);
    const kayu = mat("#8a5a32", 0.6);
    mk(new T3.BoxGeometry(PW + 0.2, 0.12, 0.08), kayu, G, 0, PH, -0.56); mk(new T3.BoxGeometry(PW + 0.2, 0.08, 0.14), kayu, G, 0, 0.62, -0.53);
    for (const s of [1, -1]) mk(new T3.BoxGeometry(0.1, PH, 0.08), kayu, G, s * PW / 2, PH / 2, -0.56);
    for (let i = 0; i < 3; i++) mk(new T3.CylinderGeometry(0.012, 0.012, 0.08, 8), mat("#f4f2ea", 0.9), G, -1.8 + i * 0.12, 0.67, -0.5).rotation.z = PI / 2;
    const lt = mk(new T3.PlaneGeometry(PW + 2, 4), new T3.MeshStandardMaterial({ map: papanTx("#6a4a2e", "#5a3e26", [3, 2]), roughness: 0.7 }), G, 0, 0, 1.2, false); lt.rotation.x = -PI / 2;
    const XS = [-0.75, 0, 0.75], tH = 0.55;
    XS.forEach((x) => { mk(new T3.CylinderGeometry(0.22, 0.24, tH, 32), mat("#f4f0e6", 0.5), G, x, tH / 2, 0.2); mk(new T3.CylinderGeometry(0.25, 0.25, 0.03, 32), mat("#e0d8c8", 0.5), G, x, tH + 0.015, 0.2); });
    for (const x of [-1.2, 1.2]) { const l = new T3.SpotLight(new T3.Color(1, 0.92, 0.78), 6, 7, 0.6, 0.6, 1.5); l.position.set(x, 3.2, 2.4); l.target.position.set(x * 0.3, 0.6, 0.2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); G.add(l, l.target); }
    const W0 = (x, y, z) => new V(asal.x + x, asal.y + y, asal.z + z), atas = tH + 0.03;
    return { grup: G, titik: { kiri: W0(XS[0], atas, 0.2), tengah: W0(0, atas, 0.2), kanan: W0(XS[2], atas, 0.2), kamera: W0(0, 1.05, 3.4) }, update() {} };
  }
  // SetKampung.gudangSepatu(scene, asal) -> gudang belakang toko: rak besi penuh kardus sepatu bertutup warna, stiker "KANAN"/"KIRI", bohlam gantung berayun
  //   Hasil: { grup, titik:{ pintu, rak, kamera }, update(t) }
  function gudangSepatu(scene, asal) {
    const G = grup(scene, asal.x, asal.y, asal.z), RW = 5, RD = 4, RH = 3;
    const lt = mk(new T3.PlaneGeometry(RW, RD), mat("#8a8680", 0.9), G, 0, 0, 0, false); lt.rotation.x = -PI / 2;
    const dm = new T3.MeshStandardMaterial({ map: plesterTx("#d8d0c0", [2, 1]), roughness: 0.95 });
    mk(new T3.BoxGeometry(RW, RH, 0.12), dm, G, 0, RH / 2, -RD / 2); for (const s of [1, -1]) mk(new T3.BoxGeometry(0.12, RH, RD), dm, G, s * RW / 2, RH / 2, 0);
    mk(new T3.BoxGeometry(RW, 0.1, RD), mat("#c8c0b0", 0.9), G, 0, RH, 0);
    const besi = mat("#5a6a7a", 0.4, { metalness: 0.6 }), TUTUP = ["#e8403a", "#2a5aa8", "#1a1a1a", "#2a8a4a", "#f28a3a", "#8a4ad8", "#f2c230"];
    const stk = (t) => kanvas(256, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = t === "KANAN" ? "#c81e1e" : "#2a5aa8"; c.font = "900 64px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, w / 2, h / 2 + 4); });
    const sK = mat("#ffffff", 0.6, { map: stk("KANAN") }), sL = mat("#ffffff", 0.6, { map: stk("KIRI") });
    const kt = mat("#c8945a", 0.9);
    for (const rx of [-1.3, 1.3]) { const g = grup(G, rx, 0, -RD / 2 + 0.4);
      for (const s of [1, -1]) for (const z of [-0.25, 0.25]) mk(new T3.BoxGeometry(0.04, 2.5, 0.04), besi, g, s * 1.0, 1.25, z);
      for (let tk = 0; tk < 4; tk++) { const y = 0.15 + tk * 0.6; mk(new T3.BoxGeometry(2.04, 0.03, 0.56), besi, g, 0, y, 0);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = -0.8 + i * 0.4, bh = 0.13, by = y + 0.015 + j * bh;
          mk(new T3.BoxGeometry(0.34, bh - 0.008, 0.46), kt, g, x, by + bh / 2, 0);
          mk(new T3.BoxGeometry(0.35, 0.025, 0.47), mat(TUTUP[(i + tk * 2 + j * 3 + (rx > 0 ? 1 : 0)) % TUTUP.length], 0.6), g, x, by + bh - 0.01, 0);
          mk(new T3.PlaneGeometry(0.14, 0.07), (i + j + tk) % 3 ? sK : sL, g, x, by + bh / 2 - 0.01, 0.232, false); } } }
    const kabel = grup(G, 0, RH, 0.2); mk(new T3.CylinderGeometry(0.005, 0.005, 0.7, 6), mat("#222"), kabel, 0, -0.35, 0);
    mk(new T3.SphereGeometry(0.06, 16, 12), new T3.MeshBasicMaterial({ color: new T3.Color(3, 2.6, 1.8) }), kabel, 0, -0.75, 0, false);
    const bl = new T3.PointLight(new T3.Color(1, 0.85, 0.6), 3.5, 7, 1.6); bl.position.set(0, -0.8, 0); kabel.add(bl);   // tanpa castShadow: bayangan lampu titik bentrok dengan pipeline Sinematik (feedback loop)
    const W0 = (x, y, z) => new V(asal.x + x, asal.y + y, asal.z + z);
    return { grup: G, titik: { pintu: W0(0, 0, RD / 2 - 0.3), rak: W0(0, 1.0, -RD / 2 + 0.7), kamera: W0(0.4, 1.3, 1.6) }, update(t) { kabel.rotation.z = Math.sin(t * 1.3) * 0.06; } };
  }

  // ======================= KEBUN MANGGA (Mangga Gratis) =======================
  // Jalan kampung + halaman Joni (pohon mangga, gerbang bambu bisa dibuka, papan GRATIS, lonceng) bersebelahan dengan
  // halaman Pak Darto (pohon mangga di balik pagar besi tinggi 2,2 m + papan DILARANG MENCURI). Teras Mbah Sumi + keranjang mangga.
  // SetKampung.kebunMangga(scene, asal, { buahJoni, buahDarto }) -> { grup, titik, pohonJoni, pohonDarto, dartoBotak(bool), gerbang (rotation.y buka 0..-1.6), papanJoni, papanDarto, lonceng, kulit (Group kulit mangga berserakan, visible), update }
  function kebunMangga(scene, asal, o) {
    o = o || {}; const J = jalan(scene, asal, { bersih: [[-6.2, 2.6], [3.2, 9.6]], celah: [[-3.15, -1.85], [3.4, 9.4]], rumahZ: [-6.2, -6.2, -7.8, -6.2, -7.8, -6.2, -6.2] }), G = J.grup;   // rumah di belakang pohon Joni (2) & Darto (4) mundur: halaman = tanah, bukan lantai teras
    const tempat = (obj, x, y, z, ry) => { obj.position.set(x, y, z); obj.rotation.y = ry || 0; G.add(obj); return obj; };
    const pJ = tempat(Properti.pohonMangga({ buah: o.buahJoni == null ? 1 : o.buahJoni, seed: 11, tinggi: 5.6, lebar: 2.9 }), -2.6, 0, -3.05, 0.3);
    const pD = tempat(Properti.pohonMangga({ buah: o.buahDarto == null ? 1 : o.buahDarto, seed: 23, tinggi: 5.6, lebar: 2.9 }), 6.4, 0, -3.05, -0.5);
    const pDb = tempat(Properti.pohonMangga({ buah: 0, daun: 0.3, seed: 23, tinggi: 5.6, lebar: 2.9 }), 6.4, 0, -3.05, -0.5); pDb.visible = false;   // versi botak (dahan terlihat)
    for (let i = 0; i < 40; i++) { const d = mk(new T3.CircleGeometry(0.06, 5), mat(["#4a8a34", "#8a9a3a", "#3a6a2a"][i % 3], 0.9, { side: T3.DoubleSide }), pDb, (rnd() - 0.5) * 4, 0.01, (rnd() - 0.5) * 3, false); d.rotation.x = -PI / 2; }   // daun rontok
    // gerbang bambu Joni (engsel di x -3.15)
    const bm = mat("#c8a65a", 0.7), gerbang = grup(G, -3.15, 0, -2.05);
    for (let i = 0; i < 5; i++) mk(new T3.CylinderGeometry(0.03, 0.03, 1.0, 6), bm, gerbang, 0.12 + i * 0.26, 0.5, 0);
    for (const y of [0.3, 0.8]) mk(new T3.CylinderGeometry(0.025, 0.025, 1.3, 6), bm, gerbang, 0.65, y, 0.03).rotation.z = PI / 2;
    mk(new T3.CylinderGeometry(0.025, 0.025, 1.4, 6), bm, gerbang, 0.65, 0.55, 0.04).rotation.z = PI / 2 - 0.62;   // palang miring
    const papanJoni = tempat(Properti.papanTulisan({ baris: [["GRATIS,", 230, "#1a8a3a"], ["AMBIL SAJA", 170, "#1a6a2a"]], latar: "#f8f2dc", bingkai: "#2a8a4a", lebar: 1.0, tinggi: 0.62, tiang: 0.75 }), -1.25, 0, -1.8, -0.15);
    const lc = Properti.lonceng({ tali: 1.3 }); lc.position.copy(pJ.userData.dahan[0]).applyEuler(pJ.rotation).add(pJ.position); lc.position.y -= 0.05; G.add(lc);
    // pagar besi tinggi Pak Darto
    const besi = mat("#2a2a2e", 0.4, { metalness: 0.6 }), emas = mat("#d8b030", 0.3, { metalness: 0.8 }), HP = 2.2;
    const jeruji = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.14); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; mk(new T3.BoxGeometry(0.03, HP, 0.03), besi, G, x, HP / 2, z); mk(new T3.ConeGeometry(0.035, 0.12, 4), emas, G, x, HP + 0.06, z); }
      for (const y of [0.15, HP * 0.5, HP - 0.12]) { const b = mk(new T3.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), 0.05, 0.04), besi, G, (x0 + x1) / 2, y, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } };
    jeruji(3.4, -2.05, 9.4, -2.05); jeruji(3.4, -2.05, 3.4, -5.4); jeruji(9.4, -2.05, 9.4, -5.4);
    const gembok = mk(new T3.BoxGeometry(0.09, 0.11, 0.04), emas, G, 6.4, 1.05, -1.99); mk(new T3.TorusGeometry(0.035, 0.008, 6, 16, PI), mat("#c8c8c8", 0.3, { metalness: 0.9 }), gembok, 0, 0.055, 0);
    mk(new T3.BoxGeometry(0.5, 0.025, 0.03), mat("#8a8a8a", 0.3, { metalness: 0.9 }), G, 6.4, 1.1, -2.01);   // rantai (sederhana)
    const papanDarto = tempat(Properti.papanTulisan({ baris: [["DILARANG", 210, "#d8201a"], ["MENCURI!", 230, "#d8201a"]], latar: "#fff4e0", bingkai: "#c8201a", lebar: 1.05, tinggi: 0.66, tiang: 0.95 }), 4.7, 0, -1.92, 0.08);
    // kulit mangga berserakan di halaman Darto (tampil saat pohon botak)
    const kulit = grup(G, 0, 0, 0); kulit.visible = false; for (let i = 0; i < 16; i++) { const k = Properti.kulitMangga(); k.position.set(4.2 + rnd() * 4.6, 0, -2.6 - rnd() * 2.4); k.rotation.y = rnd() * 6; kulit.add(k); }
    // keranjang mangga di teras Mbah Sumi
    const kr = Properti.keranjangMangga(); const tr = J.titik.teras.clone().sub(asal); kr.position.set(tr.x + 0.55, tr.y, tr.z + 0.25); G.add(kr);
    const w = (x, y, z) => new V(asal.x + x, asal.y + y, asal.z + z);
    const titik = Object.assign({}, J.titik, { pohonJoni: w(-2.6, 0, -3.05), pohonDarto: w(6.4, 0, -3.05), gerbang: w(-2.5, 0, -2.05), papanJoni: w(-1.25, 1.06, -1.8), papanDarto: w(4.7, 1.28, -1.92), keranjang: w(tr.x + 0.55, tr.y + 0.2, tr.z + 0.25), jalanJoni: w(-2.5, 0, -0.6), jalanDarto: w(6.4, 0, -0.6) });
    return { grup: G, titik, pohonJoni: pJ, pohonDarto: pD, gerbang, papanJoni, papanDarto, lonceng: lc, kulit, keranjang: kr, pohonDartoBotak: pDb, dartoBotak(b) { pD.visible = !b; pDb.visible = b; kulit.visible = b; }, update(t) { J.update(t); } };
  }
  // ======================= BALAI RT (Panci Sakti) =======================
  // SetKampung.balaiRT(scene, asal)    -> serambi balai menghadap +Z: dinding papan + pintu gelap (x=1.6), tiang, atap, bohlam gantung, papan nama. { grup, titik:{pintu}, bohlam(k) , update }
  function balaiRT(scene, asal, o) {
    o = o || {};   // o.siang: tanpa bulan & jendela menyala
    const G = grup(scene, asal.x, asal.y, asal.z), H = 2.9;
    mk(new T3.PlaneGeometry(70, 50), new T3.MeshStandardMaterial({ map: rumputTx([14, 10]), roughness: 0.95 }), G, 0, -0.03, -6, false).rotation.x = -PI / 2;
    mk(new T3.PlaneGeometry(70, 5), new T3.MeshStandardMaterial({ map: tanahTx([18, 1.4]), roughness: 0.95 }), G, 0, -0.02, 4.4, false).rotation.x = -PI / 2;
    mk(new T3.BoxGeometry(7.4, 0.1, 3.6), new T3.MeshStandardMaterial({ map: papanTx("#a88058", "#9a744e", [4, 2], true), roughness: 0.8 }), G, 0, -0.05, 0, false);
    const dd = (w, h, x, y) => mk(new T3.BoxGeometry(w, h, 0.12), new T3.MeshStandardMaterial({ map: papanTx("#7fb0a0", "#72a292", [w / 2, h / 2], true), roughness: 0.88 }), G, x, y, -1.7);
    dd(4.7, H, -1.3, H / 2); dd(1.5, H, 2.9, H / 2); dd(1.1, H - 2.15, 1.6, (H + 2.15) / 2);
    const kusen = mat("#5a3a22", 0.7); for (const x of [1.03, 2.17]) mk(new T3.BoxGeometry(0.1, 2.2, 0.18), kusen, G, x, 1.1, -1.68); mk(new T3.BoxGeometry(1.24, 0.1, 0.18), kusen, G, 1.6, 2.18, -1.68);
    mk(new T3.BoxGeometry(1.3, 2.4, 0.9), new T3.MeshBasicMaterial({ color: 0x020306, side: T3.BackSide }), G, 1.6, 1.21, -2.16, false);
    mk(new T3.BoxGeometry(1.5, 0.08, 0.04), mat("#f2ece0", 0.6), G, -1.9, 1.02, -1.62); // jendela
    mk(new T3.BoxGeometry(1.3, 1.0, 0.04), mat("#22303c", 0.15), G, -1.9, 1.55, -1.63, false); for (const x of [-2.55, -1.9, -1.25]) mk(new T3.BoxGeometry(0.07, 1.1, 0.07), mat("#f2ece0", 0.6), G, x, 1.55, -1.61); mk(new T3.BoxGeometry(1.4, 0.07, 0.07), mat("#f2ece0", 0.6), G, -1.9, 2.07, -1.61);
    const nm = kanvas(1024, 200, (c, w, h) => { c.fillStyle = "#f4ead0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1f5a3a"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#1f5a3a"; c.font = "900 120px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BALAI RT 05", w / 2, h / 2 + 6); });
    mk(new T3.BoxGeometry(1.9, 0.38, 0.04), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? mat("#ffffff", 0.7, { map: nm }) : mat("#1f5a3a"))), G, 0, 2.5, -1.6);
    for (const x of [-3.4, 3.4]) { mk(new T3.BoxGeometry(0.14, H, 0.14), kusen, G, x, H / 2, 1.5); mk(new T3.CylinderGeometry(0.16, 0.13, 0.3, 14), mat("#c8743a", 0.7), G, x * 0.93, 0.15, -1.35); semak(G, x * 0.93, -1.35, 0.35); }
    mk(new T3.BoxGeometry(8, 0.1, 4.2), mat("#8a4a2a", 0.7), G, 0, H + 0.08, 0.1);
    mk(new T3.BoxGeometry(8, 0.16, 0.12), kusen, G, 0, H - 0.04, 1.5);
    // bangku panjang di bawah jendela
    mk(new T3.BoxGeometry(1.6, 0.06, 0.32), mat("#8a5a32", 0.6), G, -2.3, 0.42, -1.4); for (const x of [-2.95, -1.65]) mk(new T3.BoxGeometry(0.06, 0.42, 0.28), mat("#7a4a28", 0.7), G, x, 0.21, -1.4);
    rumahKampung(G, -9, -7, 0.15, ["#ffe07a", "#f0d06a"], {}); rumahKampung(G, 9.5, -7, -0.15, ["#9ad0ff", "#8ac0f0"], { atap: "#3a6a9a" });
    for (const [x, z, h] of [[-5.2, -4, 6], [5.6, -4.5, 6.6], [-7, 1, 5.6], [7.2, 0.5, 6]]) kelapa(G, x, z, h, 0.12); for (const x of [-4.4, 4.5, -5.4, 5.6]) semak(G, x, -2.2, 0.7);
    // halaman depan (+Z): rumah berjendela menyala, kelapa, pagar, bulan
    const nyala = o.siang ? mat("#2a3a48", 0.2) : new T3.MeshBasicMaterial({ color: new T3.Color(1.5, 1.0, 0.45) });
    [[-5.5, 13, ["#ff9a9a", "#f08a8a"]], [1.2, 15, ["#9ad0ff", "#8ac0f0"]], [7.5, 13.5, ["#b8e09a", "#a8d08a"]]].forEach(([x, z, w]) => { const r = rumahKampung(G, x, z, PI, w, {}); mk(new T3.PlaneGeometry(1.05, 0.85), nyala, r, 1.1, 1.8, 2.3, false); mk(new T3.PlaneGeometry(0.9, 0.16), nyala, r, -1, 2.6, 2.32, false); });
    for (const [x, z, h] of [[-2.6, 9, 6], [4.2, 10, 6.6], [-8, 8, 5.6], [9, 8, 6]]) kelapa(G, x, z, h, 0.12); for (const x of [-4.2, -1.6, 2.4, 5]) semak(G, x, 8, 0.8);
    const bb = mat("#c8a65a", 0.7); for (let i = 0; i < 28; i++) mk(new T3.CylinderGeometry(0.03, 0.03, 0.9, 6), bb, G, -8 + i * 0.6, 0.45, 7.2); for (const y of [0.35, 0.75]) mk(new T3.CylinderGeometry(0.025, 0.025, 17, 6), bb, G, 0, y, 7.2).rotation.z = PI / 2;
    const bln = mk(new T3.CircleGeometry(1.5, 48), new T3.MeshBasicMaterial({ color: new T3.Color(1.5, 1.6, 1.8), fog: false }), G, -3.4, 9.5, 40, false); bln.rotation.y = PI; bln.visible = !o.siang;
    const kb = grup(G, 0, H, 0.35); mk(new T3.CylinderGeometry(0.006, 0.006, 0.4, 6), mat("#222"), kb, 0, -0.2, 0); mk(new T3.ConeGeometry(0.16, 0.1, 20, 1, true), mat("#2a4a3a", 0.5, { side: T3.DoubleSide }), kb, 0, -0.42, 0);
    const bm = new T3.MeshBasicMaterial({ color: new T3.Color(3, 2.5, 1.6) }); mk(new T3.SphereGeometry(0.055, 16, 12), bm, kb, 0, -0.49, 0, false);
    const pl = new T3.PointLight(new T3.Color(1, 0.8, 0.5), 2.2, 7, 1.5); pl.position.set(0, -0.6, 0); kb.add(pl);
    return { grup: G, titik: { pintu: new V(asal.x + 1.6, 0, asal.z - 1.7) }, bohlam(k) {  bm.color.setRGB(0.12 + 2.9 * k, 0.12 + 2.4 * k, 0.12 + 1.5 * k); pl.intensity = 2.2 * k; }, update(t) { kb.rotation.z = Math.sin(t * 1.2) * 0.03; } };
  }
  // SetKampung.ruangBalai(scene, asal) -> ruang dalam balai (tanpa dinding depan): jendela tengah dinding belakang, rak dapur kiri. waktu("sore"|"malam")
  function ruangBalai(scene, asal) {
    const G = grup(scene, asal.x, asal.y, asal.z), RW = 5, RD = 4, RH = 2.9, zb = -RD / 2;
    mk(new T3.BoxGeometry(RW, 0.1, RD + 2), new T3.MeshStandardMaterial({ map: papanTx("#8a6440", "#7e5a38", [3, 3], true), roughness: 0.8 }), G, 0, -0.05, 1, false);
    const dm = (w, h) => new T3.MeshStandardMaterial({ map: papanTx("#a8a07e", "#9a926f", [w / 2, h / 2], true), roughness: 0.9 });
    const bl = (x0, x1, y0, y1) => mk(new T3.BoxGeometry(x1 - x0, y1 - y0, 0.12), dm(x1 - x0, y1 - y0), G, (x0 + x1) / 2, (y0 + y1) / 2, zb);
    bl(-RW / 2, 0.5, 0, RH); bl(1.7, RW / 2, 0, RH); bl(0.5, 1.7, 0, 1.15); bl(0.5, 1.7, 2.2, RH);   // lubang jendela kanan
    for (const x of [-RW / 2, RW / 2]) mk(new T3.BoxGeometry(0.12, RH, RD + 2), dm(RD, RH), G, x, RH / 2, 1);
    mk(new T3.BoxGeometry(RW, 0.1, RD + 2), mat("#6a5a44", 0.9), G, 0, RH, 1);
    const ks = mat("#4a2e1a", 0.7); for (const x of [0.5, 1.1, 1.7]) mk(new T3.BoxGeometry(0.06, 1.1, 0.16), ks, G, x, 1.67, zb); for (const y of [1.15, 1.67, 2.2]) mk(new T3.BoxGeometry(1.26, 0.06, 0.16), ks, G, 1.1, y, zb);
    const lm = new T3.MeshBasicMaterial({ color: 0xffffff }); mk(new T3.PlaneGeometry(7, 5), lm, G, 1.1, 1.6, zb - 2, false);
    const bulan = mk(new T3.CircleGeometry(0.16, 32), new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 1.8, 2.2) }), G, 1.32, 2.02, zb - 1.2, false);
    // rak dapur di dinding kiri belakang + alat
    const kayu = mat("#8a5a32", 0.65); mk(new T3.BoxGeometry(1.5, 0.05, 0.36), kayu, G, -1.5, 0.85, zb + 0.25); for (const x of [-2.15, -0.85]) mk(new T3.BoxGeometry(0.05, 0.85, 0.3), kayu, G, x, 0.42, zb + 0.25);
    const ps = Properti.panci(); ps.position.set(-1.95, 0.88, zb + 0.25); G.add(ps); const bk = Properti.baskom({ warna: "#3a8ad8" }); bk.position.set(-1.08, 0.88, zb + 0.25); G.add(bk);
    const paku = mk(new T3.CylinderGeometry(0.012, 0.012, 0.1, 8), mat("#333", 0.4), G, -1.5, 1.72, zb + 0.1); paku.rotation.x = PI / 2;
    const sinar = Sinematik.berkas(G, new V(1.2, 2.6, zb - 0.3), new V(0.2, 0.5, zb + 2.0), 0.5, 0.9, 0x9ab8ff, 0.2);
    const W0 = (x, y, z) => new V(asal.x + x, asal.y + y, asal.z + z);
    return { grup: G, titik: { panciDinding: W0(-1.5, 1.45, zb + 0.1) }, waktu(w) { const m = w === "malam"; lm.color.setRGB(...(m ? [0.02, 0.035, 0.1] : [1.5, 0.85, 0.4])); bulan.visible = m; sinar.visible = m; }, update(t) { sinar.material.uniforms.t.value = t; } };
  }
  window.SetKampung = { pohonRapi, semakRapi, tanamanPot, gumpal, gradasi, balaiRT, ruangBalai, kebunMangga, pasar, latarJauh, rumahDalam, jalan, halamanPesta, rumahKampung, kelapa, pisang, semak, awan, papanTx, masjid, posRonda, tokoSepatu, papanHitung, gudangSepatu };
})();
