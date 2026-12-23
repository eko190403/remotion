/* PROPERTI "KIPER DIAM" — PropBola: bola(), gawang(), papanSkor(), piala(), jejak(), bangku(), spanduk(). Satuan meter. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pipa = (par, a, b, r, m) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), 16), m, par); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); return o; };

  // ---------- BOLA klasik: 12 segi lima hitam + 20 segi enam putih (dihitung per piksel) + bercak lumpur ----------
  let TXB = null;
  function texBola() {
    if (TXB) return TXB;
    const f = (1 + Math.sqrt(5)) / 2, L = [], q = new T3.IcosahedronGeometry(1, 0).attributes.position, ada = {};
    for (let i = 0; i < q.count; i++) { const v = new V().fromBufferAttribute(q, i).normalize(), k = v.toArray().map((x) => x.toFixed(2)).join(); if (!ada[k]) { ada[k] = 1; L.push([v, 2.32744, 1]); } }   // segi lima = titik sudut ikosahedron
    for (let i = 0; i < q.count; i += 3) L.push([new V().fromBufferAttribute(q, i).add(new V().fromBufferAttribute(q, i + 1)).add(new V().fromBufferAttribute(q, i + 2)).normalize(), 2.26728, 0]);
    const r = acak(91), LUM = []; for (let i = 0; i < 14; i++) LUM.push([new V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.05 + r() * 0.14]);
    TXB = kanvas(1024, 512, (c, w, h) => { const im = c.createImageData(w, h), d = new V();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const ph = (x / w) * P * 2, th = (y / h) * P; d.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
        let m1 = -9, m2 = -9, j = 0; for (const [n, jr, l] of L) { const v = n.dot(d) / jr; if (v > m1) { m2 = m1; m1 = v; j = l; } else if (v > m2) m2 = v; }
        let R = j ? 26 : 244, G = j ? 26 : 242, B = j ? 30 : 234; if (m1 - m2 < 0.005 && !j) R = G = B = 92;
        for (const [n, u] of LUM) { const a = Math.acos(Math.min(1, n.dot(d))) + 0.025 * Math.sin(d.x * 31 + d.y * 23 + d.z * 17); if (a < u) { const k = Math.min(1, (u - a) / 0.03) * 0.85; R += (104 - R) * k; G += (72 - G) * k; B += (44 - B) * k; } }
        const i = (y * w + x) * 4; im.data[i] = R; im.data[i + 1] = G; im.data[i + 2] = B; im.data[i + 3] = 255; }
      c.putImageData(im, 0, 0); });
    return TXB;
  }
  function bola(r) { const o = mk(new T3.SphereGeometry(r || 0.125, 48, 32), new T3.MeshStandardMaterial({ map: texBola(), roughness: 0.42 })); o.name = "bola"; return o; }

  // ---------- GAWANG: pusat di origin, mulut menghadap +Z. userData.jaring(x, y, k): jaring belakang menonjol ke -Z sekuat k (m) ----------
  function gawang(o) {
    o = Object.assign({ W: 4.6, H: 2.05, D: 1.35 }, o); const g = new T3.Group(), { W, H, D } = o, r = 0.052, Da = 0.55; g.name = "gawang";
    const cat = new T3.MeshStandardMaterial({ roughness: 0.4, map: kanvas(64, 512, (c, w, h) => { const q = acak(5); c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { c.fillStyle = ["#a8602e", "#8a4a22", "#c9c4b6"][i % 3]; c.globalAlpha = 0.6; c.fillRect(q() * w, q() * h, 2 + q() * 7, 2 + q() * 9); } c.globalAlpha = 1; }) });
    const besi = mat("#c9ccd0", 0.5), v = (x, y, z) => new V(x, y, z);
    for (const s of [-1, 1]) { const x = s * W / 2; pipa(g, v(x, -0.05, 0), v(x, H, 0), r, cat); mk(new T3.SphereGeometry(r, 18, 12), cat, g, x, H, 0);
      pipa(g, v(x, H, 0), v(x, H - 0.02, -Da), 0.022, besi); pipa(g, v(x, H - 0.02, -Da), v(x, 0, -D), 0.022, besi); pipa(g, v(x, 0.02, 0), v(x, 0.02, -D), 0.022, besi); }
    pipa(g, v(-W / 2, H, 0), v(W / 2, H, 0), r, cat); pipa(g, v(-W / 2, H - 0.02, -Da), v(W / 2, H - 0.02, -Da), 0.022, besi); pipa(g, v(-W / 2, 0.02, -D), v(W / 2, 0.02, -D), 0.022, besi);
    const tali = (nx, ny) => { const t = kanvas(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "#ffffff"; c.lineWidth = 12; c.strokeRect(0, 0, w, h); }); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(nx, ny);
      return new T3.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.2, side: T3.DoubleSide, roughness: 0.9 }); };
    const sel = 0.13, pj = Math.hypot(H, D - Da), blk = new T3.PlaneGeometry(W, pj, 46, 24), bp = blk.attributes.position, dasar = [];
    for (let i = 0; i < bp.count; i++) { const u = bp.getY(i) / pj + 0.5; dasar.push([bp.getX(i), u * (H - 0.02), -D + u * (D - Da), u]); }
    const atur = (px, py, k) => { for (let i = 0; i < bp.count; i++) { const [x, y, z, u] = dasar[i], tepi = Math.min(1, (W / 2 - Math.abs(x)) / 0.35) * Math.min(1, u / 0.14) * Math.min(1, (1 - u) / 0.14), d2 = ((x - px) ** 2 + (y - py) ** 2) / 0.22;
        bp.setXYZ(i, x, y, z - 0.07 * tepi - (k || 0) * Math.exp(-d2) * tepi); } bp.needsUpdate = true; blk.computeVertexNormals(); };
    atur(0, 1, 0); const jr = [mk(blk, tali(W / sel, pj / sel), g)]; jr[0].frustumCulled = false;
    const at = mk(new T3.PlaneGeometry(W, Da), tali(W / sel, Da / sel), g, 0, H - 0.01, -Da / 2); at.rotation.x = -P / 2; jr.push(at);
    for (const s of [-1, 1]) { const sh = new T3.Shape(); sh.moveTo(0, 0.02); sh.lineTo(D, 0.02); sh.lineTo(Da, H - 0.02); sh.lineTo(0, H - 0.02); const m = mk(new T3.ShapeGeometry(sh), tali(1 / sel, 1 / sel), g, s * W / 2, 0, 0); m.rotation.y = P / 2; jr.push(m); }   // x lokal bentuk -> -Z dunia
    jr.forEach((q) => { q.castShadow = false; q.userData.tanpaTinta = true; q.name = "jaring"; });
    g.userData = { W, H, D, jaring: atur }; return g;
  }

  // ---------- PAPAN SKOR kapur. userData.skor(mandi[], celana[]): 1 gol, 0 gagal, kosong = belum ----------
  function papanSkor() {
    const g = new T3.Group(), ky = mat("#8a5a32", 0.75), c = document.createElement("canvas"); c.width = 1024; c.height = 640; const x = c.getContext("2d"), t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8;
    for (const s of [-1, 1]) { mk(new T3.BoxGeometry(0.07, 2.1, 0.07), ky, g, s * 0.72, 1.05, -0.06); mk(new T3.BoxGeometry(0.05, 1.5, 0.05), ky, g, s * 0.72, 0.68, -0.36).rotation.x = 0.42; }
    mk(new T3.BoxGeometry(1.72, 1.1, 0.05), ky, g, 0, 1.5, 0); mk(new T3.PlaneGeometry(1.6, 1.0), new T3.MeshStandardMaterial({ map: t, roughness: 0.95 }), g, 0, 1.5, 0.028).castShadow = false;
    const F = "'Comic Sans MS',Arial";
    const skor = (A, B) => { x.fillStyle = "#20342c"; x.fillRect(0, 0, 1024, 640); const q = acak(33); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${q() * 0.035})`; x.beginPath(); x.ellipse(q() * 1024, q() * 640, 40 + q() * 120, 12 + q() * 30, q() * 3, 0, P * 2); x.fill(); }
      x.fillStyle = "#f4f2e6"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 66px " + F; x.fillText("ADU PENALTI", 512, 62); x.strokeStyle = "rgba(244,242,230,.75)"; x.lineWidth = 6; x.beginPath(); x.moveTo(50, 112); x.lineTo(974, 112); x.moveTo(50, 372); x.lineTo(974, 372); x.stroke();
      [[A, "REAL MANDI", "#9fdcff", 120], [B, "BARCELANA", "#ffb0a8", 380]].forEach(([L, n, w, y]) => { x.textAlign = "left"; x.fillStyle = w; x.font = "900 72px " + F; x.fillText(n, 56, y + 62); x.textAlign = "right"; x.fillStyle = "#fff6c8"; x.font = "900 130px " + F; x.fillText(String(L.filter((v) => v === 1).length), 966, y + 130);
        for (let i = 0; i < 5; i++) { const cx = 104 + i * 136, cy = y + 178, v = L[i]; x.lineWidth = 9; x.lineCap = "round"; x.strokeStyle = "rgba(244,242,230,.6)"; x.beginPath(); x.arc(cx, cy, 40, 0, P * 2); x.stroke();
          if (v === 1) { x.fillStyle = "#7be08a"; x.beginPath(); x.arc(cx, cy, 30, 0, P * 2); x.fill(); } if (v === 0) { x.strokeStyle = "#ff7a6a"; x.lineWidth = 13; x.beginPath(); x.moveTo(cx - 22, cy - 22); x.lineTo(cx + 22, cy + 22); x.moveTo(cx + 22, cy - 22); x.lineTo(cx - 22, cy + 22); x.stroke(); } } });
      t.needsUpdate = true; };
    skor([], []); g.name = "papanSkor"; g.userData = { skor }; return g;
  }

  // ---------- PIALA emas + alas kayu ----------
  function piala() {
    const g = new T3.Group(), em = new T3.MeshStandardMaterial({ color: lin("#ffc93a"), roughness: 0.28, metalness: 0.35, emissive: lin("#7a4a00"), emissiveIntensity: 0.35, side: T3.DoubleSide }), ky = mat("#4a2a18", 0.5);
    mk(new T3.BoxGeometry(0.2, 0.07, 0.2), ky, g, 0, 0.035, 0); mk(new T3.BoxGeometry(0.16, 0.05, 0.16), ky, g, 0, 0.095, 0);
    const p = [[0.001, 0.12], [0.07, 0.12], [0.065, 0.135], [0.022, 0.16], [0.018, 0.21], [0.032, 0.225], [0.02, 0.24], [0.06, 0.27], [0.1, 0.34], [0.115, 0.43], [0.122, 0.44], [0.112, 0.445], [0.105, 0.43], [0.085, 0.34], [0.03, 0.28], [0.001, 0.275]].map(([r, y]) => new T3.Vector2(r, y));
    mk(new T3.LatheGeometry(p, 40), em, g);
    for (const s of [-1, 1]) { const c = new T3.CatmullRomCurve3([[0.1, 0.415], [0.15, 0.425], [0.17, 0.385], [0.145, 0.33], [0.088, 0.315]].map(([a, b]) => new V(s * a, b, 0))); mk(new T3.TubeGeometry(c, 28, 0.009, 10), em, g); }
    mk(new T3.PlaneGeometry(0.17, 0.056), new T3.MeshStandardMaterial({ roughness: 0.4, map: kanvas(384, 128, (c, w, h) => { c.fillStyle = "#e8c65a"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2410"; c.font = "900 50px Arial Black, Arial"; c.textAlign = "center"; c.fillText("JUARA 1", w / 2, 82); }) }), g, 0, 0.037, 0.1015).castShadow = false;
    g.name = "piala"; return g;
  }

  // ---------- JEJAK SEPATU di lumpur: cekungan gelap basah + bibir lumpur terangkat (ujung kaki ke -Z; putar P agar menghadap +Z) ----------
  let TXJ = null;
  function jejak() {
    TXJ = TXJ || kanvas(256, 512, (c, w, h) => { const bentuk = (k) => { c.beginPath(); c.ellipse(w / 2, h * 0.31, 66 * k, 112 * k, 0, 0, P * 2); c.fill(); c.beginPath(); c.ellipse(w / 2, h * 0.73, 50 * k, 78 * k, 0, 0, P * 2); c.fill(); }; for (const [k, f] of [[1.3, "rgba(120,84,52,.5)"], [1.18, "rgba(146,106,70,1)"], [1.05, "#1c1008"], [0.97, "#33200f"]]) { c.fillStyle = f; bentuk(k); const u = 44 * k; c.fillRect(w / 2 - u, h * 0.42, u * 2, h * 0.2); }
      c.fillStyle = "#150b05"; for (const [x, y] of [[92, 100], [164, 100], [84, 165], [172, 165], [128, 130], [128, 215], [104, 350], [152, 350], [104, 410], [152, 410]]) { c.beginPath(); c.arc(x, y, 12, 0, P * 2); c.fill(); } });
    const g = new T3.Group(), m = mk(new T3.PlaneGeometry(0.16, 0.31), new T3.MeshStandardMaterial({ map: TXJ, transparent: true, alphaTest: 0.2, roughness: 0.28, polygonOffset: true, polygonOffsetFactor: -4 }), g); m.rotation.x = -P / 2; m.castShadow = false; m.userData.tanpaTinta = true;
    g.name = "jejak"; return g;
  }

  function bangku(W) { const g = new T3.Group(), k = mat("#9a6236", 0.75), t = mat("#6e4426", 0.8); for (const z of [-0.09, 0.09]) mk(new T3.BoxGeometry(W, 0.04, 0.15), k, g, 0, 0.43, z); for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.06, 0.41, 0.3), t, g, s * (W / 2 - 0.2), 0.205, 0); return g; }
  function spanduk(teks, sub, W, H, bg, fg) {
    const g = new T3.Group(), t = kanvas(2048, Math.round(2048 * H / W), (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(18, 18, w - 36, h - 36); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
      const tulis = (s, f, y) => { c.font = `900 ${f}px Arial Black, Arial`; const l = c.measureText(s).width; if (l > w * 0.9) c.font = `900 ${f * w * 0.9 / l}px Arial Black, Arial`; c.fillText(s, w / 2, y); }; tulis(teks, h * 0.46, h * 0.38); tulis(sub, h * 0.24, h * 0.76); });
    const geo = new T3.PlaneGeometry(W, H, 24, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.6 + p.getY(i)) * 0.035); geo.computeVertexNormals();
    mk(geo, new T3.MeshStandardMaterial({ map: t, roughness: 0.85 }), g); mk(geo, mat(bg, 0.9, { side: T3.BackSide }), g, 0, 0, -0.004).castShadow = false; return g;
  }
  function peluit() { const g = new T3.Group(), m = mat("#f0b020", 0.3); mk(new T3.CylinderGeometry(0.021, 0.021, 0.024, 22), m, g, 0, -0.004, 0.022).rotation.z = P / 2; mk(new T3.BoxGeometry(0.022, 0.014, 0.045), m, g, 0, 0.008, -0.004); return g; }
  window.PropBola = { peluit, bola, gawang, papanSkor, piala, jejak, bangku, spanduk };
})();
