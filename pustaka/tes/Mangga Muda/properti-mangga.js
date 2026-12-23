/* PROPERTI "MANGGA MUDA" (23 Des 2026) -> window.PropMangga. Pasang setelah properti3d.js (pohon dasar = Properti.pohonMangga).
   Satuan meter. Benda gantung: asal di titik gantung (tangkai), buah ke -Y.
   buah({ ukuran 0.3 pentil(segede telur)..1 besar(±0,45 kg), matang 0..1, bercak 0..1 })   .userData.set({ ukuran, matang, bercak })
   dompol({ n, seed })  tangkai mangga berisi n pentil. .userData.set({ jarang 0..1 (1 = tinggal satu), besar 0..1, bungkus 0..1 (kantong naik), ulat 0..1, matang 0..1 })
                         .userData.utama (buah yang disisakan), .userData.pentil [..], .userData.titik() posisi dunia buah utama
   kantong()            kantong kertas cokelat (ukuran buah besar); .userData.set(k) k 0..1 naik menutup
   pohon({ seed, tinggi, lebar, nDompol, n }) pohon mangga + dompolan; .userData.set({ jarang, besar, bungkus (porsi dompol terbungkus), ulat (porsi yang tak terbungkus berulat), matang, jatuh 0..1 buah berulat gugur })
                         .userData.dompol [..], .userData.rendah(k) dompol yang paling mudah dijangkau (urut dari bawah)
   keranjang({ isi, muda })  lubang({ isi })  botol({}) .userData.lalat(k 0..1)   lalat() .userData.kepak(t)
   belah({ ulat })  cup({ tutup })  toples({ isi })  baskom()  lapak({ mode: "besar"|"asinan", teks })  timbangan() .userData.berat(kg)
   penjelas() -> { grup, set({ n 1..10, alir 0..1, besar 0..1 }) }  dunia "sepiring nasi" */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, TAU = P * 2, lin = (h) => new T3.Color(h).convertSRGBToLinear(), cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  const acak = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const kapsul = (r, l) => { const g = new T3.SphereGeometry(r, 8, 6); g.scale(1, (l + 2 * r) / (2 * r), 1); return g; };
  let TX = null;
  const tx = () => TX || (TX = {
    kulit: kv(256, 256, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); const r = acak(31); for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(255,250,215,${0.35 + r() * 0.5})`; c.beginPath(); c.arc(r() * w, r() * h, 0.8 + r() * 1.6, 0, TAU); c.fill(); } for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(0,40,0,.05)"; c.beginPath(); c.arc(r() * w, r() * h, 6 + r() * 16, 0, TAU); c.fill(); } }),
    bercak: kv(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const r = acak(77); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, R = 3 + r() * 11; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, "rgba(40,24,10,1)"); g.addColorStop(0.55, "rgba(70,44,18,.95)"); g.addColorStop(1, "rgba(70,44,18,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } }),
    kraft: kv(256, 512, (c, w, h) => { c.fillStyle = "#b8895a"; c.fillRect(0, 0, w, h); const r = acak(9); for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? "rgba(90,60,30,.10)" : "rgba(255,235,200,.10)"; c.fillRect(r() * w, r() * h, 1 + r() * 2, 4 + r() * 18); } c.strokeStyle = "rgba(70,45,20,.25)"; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 20, h * 0.3, x - 20, h * 0.6, x + 8, h); c.stroke(); } }),
    daging: kv(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, "#f6e2a0"); g.addColorStop(0.75, "#f0d68a"); g.addColorStop(0.9, "#e6dc9a"); g.addColorStop(0.97, "#9ac04a"); g.addColorStop(1, "#4f8a2c"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,240,180,.25)"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45); c.stroke(); } }),
    anyam: kv(256, 128, (c, w, h) => { c.fillStyle = "#b8904a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { c.fillStyle = ((x + y) / 16) % 4 < 2 ? "#d8b064" : "#9a7438"; c.fillRect(x + ((y / 16) % 2) * 16, y, 28, 13); } }, 3, 1),
    tanah: kv(256, 256, (c, w, h) => { c.fillStyle = "#6a4a2e"; c.fillRect(0, 0, w, h); const r = acak(5); for (let i = 0; i < 1400; i++) { c.fillStyle = ["#5a3c24", "#7a5838", "#4a3018", "#8a6a48"][i % 4]; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); } }, 2, 2),
    kayu: kv(256, 256, (c, w, h) => { c.fillStyle = "#9a6a3c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "rgba(60,36,16,.14)" : "rgba(255,220,170,.08)"; c.fillRect(0, i * 6.4 + Math.sin(i) * 2, w, 2 + (i % 3)); } }, 1, 1),
  });
  // ---------------- BUAH ----------------
  let GEO_BUAH = null;
  const geoBuah = () => GEO_BUAH || (GEO_BUAH = (() => { const g = new T3.SphereGeometry(1, 30, 22), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = (1 - y) / 2;                  // 0 pangkal, 1 ujung
      const sx = 1 - 0.16 * t * t, sz = 0.88 * (1 - 0.14 * t * t); let nx = x * sx + 0.2 * t * t * t - 0.05 * (1 - t) * (1 - t), ny = y * (y > 0 ? 0.92 : 1), nz = z * sz;   // bahu bulat, ujung menyempit, paruh ke +x
      p.setXYZ(i, nx, ny, nz); }
    g.computeVertexNormals(); return g; })());
  const WARNA = (m) => new T3.Color("#3d7a2a").lerp(new T3.Color("#7fae38"), ss(0, 0.6, m)).lerp(new T3.Color("#b9c43e"), ss(0.55, 1, m)).convertSRGBToLinear();
  function buah(o) {
    o = o || {}; const g = new T3.Group(), m = new T3.MeshStandardMaterial({ map: tx().kulit, roughness: 0.42 }), mb = new T3.MeshStandardMaterial({ map: tx().bercak, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
    const isi = new T3.Group(); g.add(isi); const b = mk(geoBuah(), m, isi, 0, -0.085, 0); b.scale.set(0.054, 0.085, 0.05); b.rotation.z = -0.08;
    const bc = mk(geoBuah(), mb, b); bc.scale.setScalar(1.004); bc.castShadow = false; bc.renderOrder = 2;
    const tk = mk(new T3.CylinderGeometry(0.0045, 0.006, 0.03, 7), mat("#5a6a2a", 0.8), g, 0, -0.008, 0);
    g.userData.set = (q) => { const s = q.ukuran == null ? 1 : q.ukuran; isi.scale.setScalar(s); tk.scale.set(1, lerp(0.6, 1, s), 1); m.color.copy(WARNA(q.matang || 0)); mb.opacity = cl(q.bercak || 0, 0, 1); g.userData.tebal = 0.044 * s; bc.visible = (q.bercak || 0) > 0.01; };
    g.userData.set({ ukuran: o.ukuran == null ? 1 : o.ukuran, matang: o.matang || 0, bercak: o.bercak || 0 }); g.userData.mesh = b; g.userData.baring = (x, y, z, ry) => { g.visible = true; const d = 0.085 * isi.scale.x; g.position.set(x + Math.sin(ry || 0) * d, y + g.userData.tebal, z + Math.cos(ry || 0) * d); g.rotation.set(P / 2, ry || 0, 0, "YXZ"); return g; }; return g;
  }
  // ---------------- KANTONG KERTAS ----------------
  let GEO_KTG = null;
  function kantong() {
    const g = new T3.Group(), geo = GEO_KTG || (GEO_KTG = (() => { const pr = [[0.0105, 0.035], [0.012, 0.012], [0.026, -0.004], [0.058, -0.03], [0.072, -0.07], [0.076, -0.13], [0.074, -0.19], [0.068, -0.225], [0.062, -0.232]].map(([r, y]) => new T3.Vector2(r, y)), gg = new T3.LatheGeometry(pr, 30), p = gg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.06 * Math.sin(a * 7 + y * 30) * ss(0.03, -0.02, y) + 0.03 * Math.sin(a * 3 + 1) ; p.setXYZ(i, x * k, y, z * k); }   // kerut
      gg.computeVertexNormals(); return gg; })());
    const isi = new T3.Group(); g.add(isi); mk(geo, new T3.MeshStandardMaterial({ map: tx().kraft, roughness: 0.95, side: T3.DoubleSide }), isi);
    const ik = mk(new T3.TorusGeometry(0.0125, 0.0028, 6, 16), mat("#c8c8cc", 0.35, { metalness: 0.7 }), isi, 0, 0.022, 0); ik.rotation.x = P / 2;   // kawat pengikat
    g.userData.set = (k) => { g.visible = k > 0.01; isi.scale.set(1, Math.max(0.02, k), 1); }; g.userData.set(1); return g;
  }
  // ---------------- DOMPOL (tangkai berisi pentil) ----------------
  function dompol(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 6, r = acak((o.seed || 3) * 97 + 11), batang = mat("#6a7a34", 0.8);
    const arah = new V(r() - 0.5, 0, r() - 0.5).normalize(), ujung = new V(arah.x * 0.06, -(o.panjang || 0.3), arah.z * 0.06);
    const kurva = new T3.CatmullRomCurve3([new V(0, 0.02, 0), new V(arah.x * 0.045, -0.1, arah.z * 0.045), ujung]); mk(new T3.TubeGeometry(kurva, 10, 0.006, 6), batang, g);
    const pentil = [], utama = buah({ ukuran: 0.32 }); utama.position.copy(ujung); g.add(utama); pentil.push(utama);
    for (let i = 1; i < n; i++) { const t = 0.35 + (i / n) * 0.55, pa = kurva.getPoint(t), a = i * 2.4 + r(), d = new V(Math.cos(a), 0, Math.sin(a)), q = pa.clone().add(d.clone().multiplyScalar(0.045)).add(new V(0, -0.03, 0));
      mk(new T3.TubeGeometry(new T3.CatmullRomCurve3([pa, pa.clone().lerp(q, 0.5).add(new V(0, 0.008, 0)), q]), 5, 0.0032, 5), batang, g).userData.cabang = i;
      const b = buah({ ukuran: 0.24 + r() * 0.08 }); b.position.copy(q); b.rotation.y = r() * TAU; g.add(b); pentil.push(b); }
    const cabang = g.children.filter((c) => c.userData.cabang); const ktg = kantong(); ktg.position.copy(ujung); g.add(ktg);
    let S = {}; g.userData = { utama, pentil, kantong: ktg, set(q) { S = Object.assign({ jarang: 0, besar: 0, bungkus: 0, ulat: 0, matang: 0 }, q);
      const nLain = Math.round((n - 1) * (1 - cl(S.jarang, 0, 1))); for (let i = 1; i < n; i++) { const v = i <= nLain; pentil[i].visible = v; cabang[i - 1].visible = v; pentil[i].userData.set({ ukuran: 0.24 + ((i * 37) % 9) / 100, matang: 0, bercak: S.ulat * (S.bungkus > 0.5 ? 0 : 0.6) }); }
      const s = lerp(0.32, 1, ss(0, 1, S.besar)); utama.userData.set({ ukuran: s, matang: S.matang, bercak: S.bungkus > 0.5 ? 0 : S.ulat }); utama.rotation.z = S.besar * 0.05;
      ktg.scale.setScalar(Math.max(0.36, s)); ktg.userData.set(S.bungkus); utama.visible = !(S.bungkus >= 0.999 && S.besar > 0.98 && o.sembunyi); },
      titik() { g.updateMatrixWorld(true); return utama.localToWorld(new V(0, -0.06 * Math.max(0.32, lerp(0.32, 1, S.besar || 0)), 0)); } };
    g.userData.set({}); return g;
  }
  // ---------------- POHON ----------------
  function tabung(K, rf, n, m) { const L = new T3.TubeGeometry(K, n, 1, m || 12, false), p = L.attributes.position, c = new V(), q = new V(); for (let i = 0; i <= n; i++) { K.getPointAt(i / n, c); const r = rf(i / n); for (let j = 0; j <= (m || 12); j++) { const k = i * ((m || 12) + 1) + j; q.set(p.getX(k), p.getY(k), p.getZ(k)).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, q.x, q.y, q.z); } } L.computeVertexNormals(); return L; }
  const kurva = (L) => new T3.CatmullRomCurve3(L.map((q) => new V(...q)));
  let GDAUN = null; const gDaun = () => GDAUN || (GDAUN = (() => { const g = new T3.PlaneGeometry(1, 1, 2, 8); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), sg = Math.sign(p.getX(i)), w = 0.11 * Math.pow(Math.sin(P * cl(y, 0.02, 0.99)), 0.8); p.setXYZ(i, sg * w, y, -0.25 * y * y + Math.abs(sg) * w * 0.5); } g.computeVertexNormals(); return g; })());
  let TXK = null; const kulitKayu = () => TXK || (TXK = kv(512, 1024, (c, w, h) => { const r = acak(77); c.fillStyle = "#6e5038"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { let x = r() * w, y = r() * h; c.strokeStyle = ["#4a3424", "#5a4030", "#8a6a4c", "#3e2c1e"][i % 4]; c.globalAlpha = 0.6; c.lineWidth = 3 + r() * 8; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += 18 + r() * 40; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; }, 2, 1.5));
  const HIJAU = ["#2f5e2a", "#3a6e30", "#284f24", "#457a36", "#33652c"];
  function pohon(o) {
    o = o || {}; const R = acak((o.seed || 7) * 53 + 5), G = new T3.Group(), s = o.skala || 1, mK = new T3.MeshStandardMaterial({ map: kulitKayu(), roughness: 0.95, bumpMap: kulitKayu(), bumpScale: 0.02 }), B = new T3.Group(); B.rotation.y = R() * TAU; B.scale.setScalar(s); G.add(B);
    mk(tabung(kurva([[0, -0.1, 0], [0.04, 0.5, 0.02], [-0.03, 1.0, 0], [0, 1.4, 0.02]]), (u) => lerp(0.24, 0.17, Math.pow(u, 0.7)) + 0.1 * Math.exp(-u * 10), 24, 16), mK, B);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + R() * 0.4; mk(tabung(kurva([[Math.cos(a) * 0.14, 0.18, Math.sin(a) * 0.14], [Math.cos(a) * 0.3, 0.04, Math.sin(a) * 0.3], [Math.cos(a) * 0.5, -0.04, Math.sin(a) * 0.5]]), (u) => 0.08 * (1 - 0.6 * u), 6, 8), mK, B); }
    const GM = [], CB = 5; for (let i = 0; i < CB; i++) { const a = i / CB * TAU + R() * 0.5, e = new V(Math.cos(a) * (1.25 + R() * 0.3), 2.7 + R() * 0.4, Math.sin(a) * (1.25 + R() * 0.3));
      mk(tabung(kurva([[0, 1.25, 0], [Math.cos(a) * 0.4, 1.8, Math.sin(a) * 0.4], [e.x, e.y, e.z]]), (u) => lerp(0.12, 0.05, u), 10, 10), mK, B);
      const e2 = e.clone().add(new V(Math.cos(a + 0.9) * 0.5, 0.5, Math.sin(a + 0.9) * 0.5)); mk(tabung(kurva([[e.x * 0.6, 2.2, e.z * 0.6], [e.x * 0.8, 2.7, e.z * 0.8], [e2.x, e2.y, e2.z]]), (u) => lerp(0.06, 0.025, u), 8, 8), mK, B);
      GM.push([e.x * 1.05, e.y + 0.25, e.z * 1.05, 0.95 + R() * 0.2, true]); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5; GM.push([Math.cos(a) * 0.6, 3.6 + R() * 0.3, Math.sin(a) * 0.6, 0.95 + R() * 0.15, false]); } GM.push([0, 3.3, 0, 1.25, false]); GM.push([0, 4.1, 0, 0.85, false]);
    const A = new T3.Group(); B.add(A); const mG = mat("#2f5c28", 0.95);
    GM.forEach(([x, y, z, r], i) => { const g = SetKampung.gumpal(1, (o.seed || 7) * 7 + i * 3, 0.15, 18), m = mk(g, mG, A, x, y, z); m.scale.set(r * 0.8, r * 0.64, r * 0.8); });
    { const n = o.daun || 5200, im = new T3.InstancedMesh(gDaun(), mat("#ffffff", 0.55, { side: T3.DoubleSide }), n), D = new T3.Object3D(), c = new T3.Color(); im.castShadow = true; im.receiveShadow = true; A.add(im);
      for (let i = 0; i < n; i++) { const [x, y, z, r] = GM[i % GM.length], a = R() * TAU, u = 1 - 1.85 * R(), sq = Math.sqrt(1 - Math.min(1, u * u)), d = new V(Math.cos(a) * sq, u, Math.sin(a) * sq);
        D.position.set(x + d.x * r, y + d.y * r * 0.8, z + d.z * r); D.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().multiplyScalar(0.6).add(new V((R() - 0.5) * 0.9, -0.45 + R() * 0.3, (R() - 0.5) * 0.9)).normalize()); D.rotateY(R() * TAU); D.scale.setScalar(0.22 + R() * 0.1); D.updateMatrix(); im.setMatrixAt(i, D.matrix);
        im.setColorAt(i, c.copy(lin(HIJAU[i % 5])).multiplyScalar(0.85 + 0.35 * R())); }
      const asli = im.instanceMatrix.array.slice(), nol = new T3.Matrix4().makeScale(0, 0, 0).elements; let kini = null;
      G.userData_potong = (pw, r) => { const kunci = pw ? [pw.x, pw.y, pw.z, r].map((v) => v.toFixed(3)).join() : null; if (kunci === kini) return; kini = kunci; const arr = im.instanceMatrix.array; arr.set(asli);   // sembunyikan daun dalam bola (pw dunia, r meter) agar wajah tokoh di tangga tak tertutup
        if (pw) { G.updateMatrixWorld(true); const p = A.worldToLocal(pw.clone()), rr = r / s; for (let i = 0; i < n; i++) { const o = i * 16; if ((asli[o + 12] - p.x) ** 2 + (asli[o + 13] - p.y) ** 2 + (asli[o + 14] - p.z) ** 2 < rr * rr) arr.set(nol, o); } }
        im.instanceMatrix.needsUpdate = true; }; }
    const calon = []; GM.forEach(([x, y, z, r, cincin]) => { if (!cincin) return; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + R() * 0.4; calon.push(new V(x + Math.cos(a) * r * 0.78, y - r * 0.5, z + Math.sin(a) * r * 0.78)); } });
    const nD = Math.min(calon.length, o.nDompol || 28), DM = []; for (let i = 0; i < nD; i++) { const p = calon[Math.floor(i * calon.length / nD)], d = dompol({ n: o.n || 6, seed: (o.seed || 7) * 131 + i, panjang: 0.26 + R() * 0.14 }); d.position.copy(p); d.rotation.y = R() * TAU; B.add(d); DM.push(d); }
    DM.sort((a, b) => a.position.y - b.position.y);
    G.userData = { dompol: DM, tajuk: A, tinggi: 4.9 * s, rendah: (k) => DM[Math.min(DM.length - 1, k || 0)],
      set(q) { q = q || {}; const nB = Math.round(DM.length * cl(q.bungkus || 0, 0, 1)); DM.forEach((d, i) => { const dibungkus = ((i * 7) % DM.length) < nB, berulat = !dibungkus && ((i * 5) % 10) / 10 < (q.ulat || 0);
        d.userData.set({ jarang: q.jarang || 0, besar: q.besar || 0, bungkus: dibungkus ? 1 : 0, ulat: berulat ? 1 : 0, matang: q.matang || 0 }); d.visible = !(berulat && (q.jatuh || 0) > ((i * 3) % 10) / 10); }); } };
    G.userData.potong = G.userData_potong; G.userData.set({}); return G;
  }
  // ---------------- KERANJANG, LUBANG ----------------
  function tumpuk(par, n, R, y0, s0, r, muda) { const L = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = R * Math.sqrt((i + 0.5) / n), h = Math.sqrt(Math.max(0, 1 - (rr / R) ** 2)) * R * 0.45, uk = s0 * (0.85 + r() * 0.3), b = buah({ ukuran: uk, matang: muda ? 0 : 0.6 + r() * 0.3 });
    b.rotation.set(P / 2 + (r() - 0.5) * 0.8, r() * TAU, (r() - 0.5) * 0.6); b.position.set(Math.cos(a) * rr, y0 + h + 0.045 * uk, Math.sin(a) * rr).sub(new V(0, -0.085 * uk, 0).applyEuler(b.rotation)); par.add(b); L.push(b); } return L; }   // 23 Des: pusat BADAN buah di titik tumpukan (asal grup = pangkal tangkai), tak menembus dinding
  function keranjang(o) {
    o = o || {}; const g = new T3.Group(), r = acak(o.seed || 41);
    const pts = [[0.001, 0], [0.16, 0], [0.21, 0.09], [0.25, 0.2], [0.26, 0.21]].map(([x, y]) => new T3.Vector2(x, y)); mk(new T3.LatheGeometry(pts, 30), new T3.MeshStandardMaterial({ map: tx().anyam, roughness: 0.9, side: T3.DoubleSide }), g);
    const rim = mk(new T3.TorusGeometry(0.255, 0.015, 8, 32), mat("#8a6a32", 0.8), g, 0, 0.21, 0); rim.rotation.x = P / 2;
    for (const s of [1, -1]) { const p = mk(new T3.TorusGeometry(0.1, 0.012, 6, 16, P), mat("#8a6a32", 0.8), g, s * 0.255, 0.21, 0); p.rotation.y = P / 2; }   // pegangan
    const L = tumpuk(g, o.isi || 34, o.muda === false ? 0.15 : 0.18, 0.12, o.muda === false ? 0.95 : 0.36, r, o.muda !== false); g.userData.isi = (k) => L.forEach((b, i) => (b.visible = i < Math.round(L.length * k))); return g;
  }
  function lubang(o) {
    o = o || {}; const g = new T3.Group(), r = acak(13), R = o.jari || 0.75, tn = new T3.MeshStandardMaterial({ map: tx().tanah, roughness: 1, side: T3.DoubleSide });
    const pr = [[R * 0.7, 0.015], [R * 0.95, 0.06], [R + 0.08, 0.3], [R + 0.22, 0.36], [R + 0.45, 0.2], [R + 0.75, 0.0]].map(([x, y]) => new T3.Vector2(x, y)), tg = new T3.LatheGeometry(pr, 48), tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.05 * Math.sin(a * 5) + 0.03 * Math.sin(a * 11 + 1); tp.setXYZ(i, x * k, y * (0.85 + 0.25 * (0.5 + 0.5 * Math.sin(a * 3 + 2))), z * k); } tg.computeVertexNormals(); mk(tg, tn, g);
    for (let i = 0; i < 8; i++) { const a = r() * TAU, k = mk(new T3.IcosahedronGeometry(0.05 + r() * 0.05, 1), tn, g, Math.cos(a) * (R + 0.35 + r() * 0.3), 0.18 + r() * 0.08, Math.sin(a) * (R + 0.35 + r() * 0.3)); k.scale.y = 0.55; }   // gumpalan galian
    mk(new T3.CircleGeometry(R * 0.75, 32), mat("#3a2614", 1), g, 0, 0.012, 0).rotation.x = -P / 2;
    const isiG = new T3.Group(); g.add(isiG); const L = []; for (let lp = 0; lp < 3; lp++) L.push(...tumpuk(isiG, 110, R * (0.8 + lp * 0.05), 0.0 + lp * 0.04, 0.5, r, true));
    g.userData.isi = (k) => L.forEach((b, i) => (b.visible = i < Math.round(L.length * k))); g.userData.isi(o.isi == null ? 0.5 : o.isi); return g;
  }
  // ---------------- BOTOL PERANGKAP & LALAT ----------------
  function lalat() {
    const g = new T3.Group(), hitam = mat("#2a1a10", 0.5), kuning = mat("#d8a028", 0.5);
    const dada = mk(new T3.SphereGeometry(0.0019, 10, 8), hitam, g, 0, 0.0003, 0.0012); dada.scale.set(1, 0.85, 1.2);
    for (const sx of [1, -1]) mk(new T3.BoxGeometry(0.0005, 0.0008, 0.0026), kuning, g, sx * 0.0017, 0.0007, 0.0012);   // garis kuning samping dada
    const pt = mk(new T3.SphereGeometry(0.0019, 10, 8), mat("#b8662a", 0.5), g, 0, 0, -0.0028); pt.scale.set(0.95, 0.7, 1.55);   // perut coklat-jingga
    const tt = mk(new T3.BoxGeometry(0.0006, 0.0004, 0.0036), hitam, g, 0, 0.0013, -0.0028);   // tanda T
    const kp = mk(new T3.SphereGeometry(0.0013, 8, 6), mat("#5a3a1a", 0.5), g, 0, 0.0002, 0.0036); kp.scale.set(1.3, 0.9, 0.8);
    for (const sx of [1, -1]) mk(new T3.SphereGeometry(0.0007, 8, 6), mat("#c82a1a", 0.3), g, sx * 0.0009, 0.0004, 0.0039);   // mata merah
    const kaki = mat("#3a2a1a", 0.6); for (const sx of [1, -1]) for (let k = 0; k < 3; k++) { const l = mk(new T3.CylinderGeometry(0.00018, 0.00012, 0.0034, 4), kaki, g, sx * 0.0018, -0.001, 0.0022 - k * 0.0014); l.rotation.z = sx * 0.9; }
    const sy = []; for (const s of [1, -1]) { const w = mk(new T3.PlaneGeometry(0.0062, 0.0021), new T3.MeshStandardMaterial({ color: lin("#e8eef2"), transparent: true, opacity: 0.45, side: T3.DoubleSide, roughness: 0.2, depthWrite: false }), g, s * 0.003, 0.0015, -0.001); w.rotation.x = -P / 2; w.rotation.z = s * 0.3; w.castShadow = false; sy.push([w, s]); }
    g.userData.kepak = (t) => sy.forEach(([w, s]) => (w.rotation.y = s * (0.2 + 0.5 * Math.abs(Math.sin(t * 60))))); return g;
  }
  function botol(o) {
    o = o || {}; const g = new T3.Group(), pr = [[0.001, 0], [0.04, 0.002], [0.045, 0.02], [0.045, 0.2], [0.04, 0.24], [0.02, 0.28], [0.014, 0.295], [0.014, 0.31]].map(([x, y]) => new T3.Vector2(x, y));
    const pl = mk(new T3.LatheGeometry(pr, 32), new T3.MeshPhysicalMaterial({ color: lin("#dff2f6"), transparent: true, opacity: 0.32, roughness: 0.08, side: T3.DoubleSide, depthWrite: false }), g); pl.castShadow = false; pl.renderOrder = 3;
    mk(new T3.CylinderGeometry(0.016, 0.016, 0.018, 18), mat("#2a6ad8", 0.4), g, 0, 0.318, 0);
    for (let i = 0; i < 4; i++) { const a = i * P / 2, h = mk(new T3.TorusGeometry(0.009, 0.0022, 6, 16), mat("#9ab4bc", 0.3), g, Math.cos(a) * 0.045, 0.16, Math.sin(a) * 0.045); h.rotation.y = -a + P / 2; }   // lubang samping
    const kw = mat("#a8a8ac", 0.4, { metalness: 0.6 }); mk(new T3.CylinderGeometry(0.0012, 0.0012, 0.2, 5), kw, g, 0, 0.23, 0); mk(new T3.TubeGeometry(new T3.CatmullRomCurve3([new V(0, 0.33, 0), new V(0, 0.42, 0.01), new V(0, 0.5, 0)]), 8, 0.0014, 5), kw, g);
    const kps = new T3.Group(); kps.position.y = 0.13; g.add(kps); const km = mat("#f6f4ee", 1); for (let i = 0; i < 6; i++) mk(new T3.IcosahedronGeometry(0.012, 1), km, kps, Math.sin(i * 2) * 0.008, (i % 3) * 0.008, Math.cos(i * 2) * 0.008);
    const air = mk(new T3.CylinderGeometry(0.041, 0.041, 0.025, 24), new T3.MeshStandardMaterial({ color: lin("#d8b860"), transparent: true, opacity: 0.6, roughness: 0.1 }), g, 0, 0.014, 0); air.castShadow = false;
    const N = 160, im = new T3.InstancedMesh(kapsul(0.0018, 0.005), mat("#2a1a10", 0.5), N), D = new T3.Object3D(), r = acak(19); g.add(im);
    const pos = []; for (let i = 0; i < N; i++) { const lp = Math.floor(i / 30), a = r() * TAU, rr = Math.sqrt(r()) * 0.036; pos.push([Math.cos(a) * rr, 0.03 + lp * 0.006 + r() * 0.004, Math.sin(a) * rr, r() * TAU]); }
    g.userData.lalat = (k) => { const n = Math.round(N * cl(k, 0, 1)); im.count = n; for (let i = 0; i < n; i++) { const [x, y, z, a] = pos[i]; D.position.set(x, y, z); D.rotation.set(P / 2, a, 0); D.updateMatrix(); im.setMatrixAt(i, D.matrix); } im.instanceMatrix.needsUpdate = true; air.material.color.copy(lin("#d8b860")).lerp(lin("#3a2a18"), k * 0.8); };
    g.userData.lalat(o.lalat || 0); g.userData.atas = new V(0, 0.5, 0); return g;
  }
  // ---------------- MANGGA DIBELAH ----------------
  function belah(o) {
    o = o || {}; const g = new T3.Group(), sh = new T3.Shape(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, x = Math.sin(t) * 0.05 * (1 - 0.15 * Math.max(0, -Math.cos(t))) + (Math.cos(t) < 0 ? 0.012 * Math.sin(t) ** 2 : 0), y = Math.cos(t) * 0.085; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const sg = new T3.ShapeGeometry(sh, 24); { const u = sg.attributes.uv, q = sg.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + q.getX(i) / 0.11, 0.5 + q.getY(i) / 0.18); }
    const muka = mk(sg, new T3.MeshStandardMaterial({ map: tx().daging, roughness: 0.5 }), g, 0, 0.001, 0); muka.rotation.x = -P / 2;
    const hg = geoBuah().clone(), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) if (hp.getZ(i) > 0) hp.setZ(i, 0); hg.computeVertexNormals();   // separuh (muka datar z = 0)
    const sisi = mk(hg, new T3.MeshStandardMaterial({ map: tx().kulit, color: WARNA(0.5), roughness: 0.42 }), g, 0, 0, 0); sisi.scale.set(0.05, 0.085, 0.045); sisi.rotation.x = -P / 2;
    muka.scale.set(1, 1, 1);
    const biji = mk(new T3.SphereGeometry(1, 16, 10), mat("#f4ecd0", 0.9), g, 0, 0.002, 0); biji.scale.set(0.02, 0.004, 0.056);
    const ul = new T3.Group(); g.add(ul); const r = acak(23), um = mat("#fffdf6", 0.4, { emissive: lin("#3a3a30") });
    const kp = mat("#5a3a1a", 0.5), lg = mat("#8a6a30", 0.95); for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 0.05, z = (r() - 0.5) * 0.11, a = r() * TAU; const u = mk(kapsul(0.0034, 0.016), um, ul, x, 0.004, z); u.rotation.set(P / 2, 0, a); u.rotation.order = "YXZ";
      const h = mk(new T3.SphereGeometry(0.0022, 8, 6), kp, u, 0, 0.011, 0); const lr = mk(new T3.PlaneGeometry(0.004, 0.03), lg, ul, x - Math.sin(a) * 0.02, 0.0018, z - Math.cos(a) * 0.02); lr.rotation.set(-P / 2, 0, a); }
    const busuk = mk(new T3.CircleGeometry(0.03, 20), new T3.MeshStandardMaterial({ color: lin("#6a4a1e"), transparent: true, opacity: 0.85, roughness: 0.9 }), ul, 0.008, 0.0016, 0.02); busuk.rotation.x = -P / 2;
    g.userData.ulat = (k) => { ul.visible = k > 0.01; ul.children.forEach((c, i) => (c.position.y = 0.004 + 0.002 * Math.sin(i + k * 20))); }; g.userData.ulat(o.ulat || 0); return g;
  }
  // ---------------- ASINAN ----------------
  function irisan(par, n, R, y0, h, r) { const m = mat("#d8e07a", 0.4), mc = mat("#d82a1a", 0.4); for (let i = 0; i < n; i++) { const s = mk(new T3.BoxGeometry(0.012, 0.004, 0.034), m, par, (r() - 0.5) * R * 1.4, y0 + r() * h, (r() - 0.5) * R * 1.4); s.rotation.set(r() * 3, r() * 3, r() * 3); }
    for (let i = 0; i < Math.ceil(n / 5); i++) { const c = mk(new T3.CylinderGeometry(0.003, 0.003, 0.008, 8), mc, par, (r() - 0.5) * R * 1.2, y0 + r() * h, (r() - 0.5) * R * 1.2); c.rotation.set(r() * 3, 0, r() * 3); } }
  function cup(o) {
    o = o || {}; const g = new T3.Group(), r = acak(o.seed || 61), H = 0.1, pr = [[0.001, 0], [0.03, 0], [0.042, H]].map(([x, y]) => new T3.Vector2(x, y));
    const air = mk(new T3.CylinderGeometry(0.039, 0.031, H * 0.78, 24), new T3.MeshStandardMaterial({ color: lin("#e8582a"), transparent: true, opacity: 0.55, roughness: 0.1 }), g, 0, H * 0.4, 0); air.castShadow = false;
    irisan(g, 16, 0.024, 0.012, H * 0.66, r);
    const pl = mk(new T3.LatheGeometry(pr, 28), new T3.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, roughness: 0.05, side: T3.DoubleSide, depthWrite: false }), g); pl.castShadow = false; pl.renderOrder = 3;
    const tp = mk(new T3.SphereGeometry(0.043, 24, 8, 0, TAU, 0, P / 2), new T3.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), g, 0, H, 0); tp.scale.y = 0.35; tp.visible = o.tutup !== false; tp.castShadow = false;
    const lb = kv(256, 96, (c, w, h) => { c.fillStyle = "#f2c230"; c.fillRect(0, 0, w, h); c.fillStyle = "#3f7a26"; c.font = "900 40px Arial"; c.textAlign = "center"; c.fillText("ASINAN", w / 2, 44); c.font = "700 26px Arial"; c.fillStyle = "#c8281e"; c.fillText("mangga muda", w / 2, 80); });
    const st = mk(new T3.CylinderGeometry(0.0375, 0.034, 0.03, 24, 1, true, -0.7, 1.4), new T3.MeshStandardMaterial({ map: lb, roughness: 0.6, side: T3.DoubleSide }), g, 0, H * 0.5, 0); st.castShadow = false;
    return g;
  }
  function toples(o) {
    o = o || {}; const g = new T3.Group(), r = acak(71), pr = [[0.001, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.26], [0.1, 0.29], [0.085, 0.3], [0.085, 0.32]].map(([x, y]) => new T3.Vector2(x, y));
    const air = mk(new T3.CylinderGeometry(0.113, 0.113, 0.24, 28), new T3.MeshStandardMaterial({ color: lin("#f2a24a"), transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), g, 0, 0.13, 0); air.castShadow = false; air.renderOrder = 2;
    { const mI = [mat("#cfe04a", 0.35), mat("#e6dc58", 0.35), mat("#b8d23e", 0.35)], mC = mat("#e0261a", 0.35);   // 23 Des: irisan besar & jelas (bukan batang korek), cabai merah, air bening oranye
      for (let i = 0; i < 30; i++) { const a = i * 2.4, rr = 0.025 + (i % 5) * 0.014, m = mk(new T3.BoxGeometry(0.03, 0.011, 0.075), mI[i % 3], g, Math.cos(a) * rr, 0.03 + (i / 30) * 0.2, Math.sin(a) * rr); m.rotation.set(r() * 3, a, r() * 3); }
      for (let i = 0; i < 9; i++) { const a = i * 1.9 + 0.5, c = mk(new T3.TorusGeometry(0.009, 0.004, 6, 10), mC, g, Math.cos(a) * 0.07, 0.05 + (i / 9) * 0.18, Math.sin(a) * 0.07); c.rotation.set(r() * 3, r() * 3, 0); } }
    const pl = mk(new T3.LatheGeometry(pr, 32), new T3.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, roughness: 0.05, side: T3.DoubleSide, depthWrite: false }), g); pl.castShadow = false; pl.renderOrder = 3;
    mk(new T3.CylinderGeometry(0.095, 0.095, 0.035, 28), mat("#d8281e", 0.4), g, 0, 0.335, 0); return g;
  }
  function baskom() { const g = new T3.Group(), r = acak(83); mk(new T3.LatheGeometry([[0.001, 0], [0.12, 0], [0.2, 0.1], [0.21, 0.105]].map(([x, y]) => new T3.Vector2(x, y)), 28), mat("#2a8ad8", 0.4, { side: T3.DoubleSide }), g); irisan(g, 60, 0.12, 0.02, 0.05, r); return g; }
  // ---------------- LAPAK & TIMBANGAN ----------------
  function papan(teks, sub, w, h, bg, fg) { const t = kv(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = fg; c.textAlign = "center"; c.font = `900 ${Math.round(H * 0.34)}px Arial Black, Arial`; c.fillText(teks, W / 2, H * 0.46, W * 0.9); c.font = `800 ${Math.round(H * 0.26)}px Arial`; c.fillStyle = "#c8281e"; c.fillText(sub, W / 2, H * 0.84, W * 0.9); }); return new T3.MeshStandardMaterial({ map: t, roughness: 0.9 }); }
  function lapak(o) {
    o = o || {}; const g = new T3.Group(), r = acak(91), kayu = new T3.MeshStandardMaterial({ map: tx().kayu, roughness: 0.85 }), asinan = o.mode === "asinan";
    mk(new T3.BoxGeometry(1.6, 0.05, 0.7), kayu, g, 0, 0.78, 0); for (const [x, z] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]]) mk(new T3.BoxGeometry(0.06, 0.78, 0.06), kayu, g, x, 0.39, z);
    for (const x of [-0.78, 0.78]) mk(new T3.CylinderGeometry(0.022, 0.022, 2.2, 8), mat("#7a5a32", 0.9), g, x, 1.1, -0.32);
    const tp = mk(new T3.BoxGeometry(1.9, 0.02, 1.1), mat("#2a7ad8", 0.8), g, 0, 2.2, 0.1); tp.rotation.x = 0.12;
    const isi = new T3.Group(); g.add(isi);
    if (!asinan) { [[-0.4, 0], [0.35, 0]].forEach(([x, z], k) => { const q = new T3.Group(); q.position.set(x, 0.805, z); isi.add(q); let i = 0; for (let L = 0; L < 3; L++) { const m = 4 - L; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const bh = buah({ ukuran: 0.95, matang: 0.55 + r() * 0.25 }); bh.rotation.set(P / 2, r() * TAU, 0); bh.position.set((a - (m - 1) / 2) * 0.105, 0.03 + L * 0.075, (b - (m - 1) / 2) * 0.1); q.add(bh); i++; } } }); }
    else { const tl = toples(); tl.position.set(-0.45, 0.805, -0.05); isi.add(tl); const bs = baskom(); bs.position.set(0.05, 0.805, -0.12); isi.add(bs); for (let i = 0; i < 8; i++) { const c = cup({ seed: 61 + i }); c.position.set(0.32 + (i % 4) * 0.095, 0.805, 0.05 + Math.floor(i / 4) * 0.1); isi.add(c); } }
    const pp = mk(new T3.PlaneGeometry(1.2, 0.36), papan(o.teks || (asinan ? "ASINAN MANGGA MUDA" : "MANGGA ARUMANIS"), o.sub || (asinan ? "Rp5.000 / cup" : "Rp15.000 / kg"), 1.2, 0.36, "#f6eed8", "#2f6a1e"), g, 0, 0.55, 0.357);
    g.userData.isi = isi; return g;
  }
  function timbangan() {
    const g = new T3.Group(), mr = mat("#d8322a", 0.45); mk(new T3.BoxGeometry(0.24, 0.16, 0.22), mr, g, 0, 0.08, 0);
    const muka = kv(256, 256, (c, w, h) => { c.fillStyle = "#f6f4ee"; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill(); c.strokeStyle = "#1a1a1e"; c.fillStyle = "#1a1a1e"; c.textAlign = "center"; c.font = "700 20px Arial"; for (let i = 0; i <= 10; i++) { const a = -P * 0.8 + i / 10 * P * 1.6; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.lineTo(128 + Math.sin(a) * 94, 128 - Math.cos(a) * 94); c.stroke(); if (i % 2 === 0) c.fillText((i / 10).toFixed(1).replace(".", ","), 128 + Math.sin(a) * 76, 135 - Math.cos(a) * 76); } c.font = "800 22px Arial"; c.fillText("kg", 128, 190); });
    const f = mk(new T3.CircleGeometry(0.075, 32), new T3.MeshStandardMaterial({ map: muka, roughness: 0.6 }), g, 0, 0.085, 0.1105); f.castShadow = false;
    const jr = new T3.Group(); jr.position.set(0, 0.085, 0.112); g.add(jr); mk(new T3.BoxGeometry(0.003, 0.062, 0.002), mat("#d8281e", 0.4), jr, 0, 0.028, 0);
    mk(new T3.CylinderGeometry(0.008, 0.008, 0.06, 8), mat("#8a8c90", 0.4, { metalness: 0.7 }), g, 0, 0.19, 0); const pr = mk(new T3.CylinderGeometry(0.15, 0.13, 0.03, 28), mat("#c8ccd0", 0.3, { metalness: 0.7 }), g, 0, 0.23, 0);
    g.userData.berat = (kg) => { jr.rotation.z = -(-P * 0.8 + cl(kg, 0, 1) * P * 1.6); }; g.userData.berat(0); g.userData.piring = new V(0, 0.245, 0); return g;
  }
  // ---------------- PENJELAS "SEPIRING NASI" ----------------
  function penjelas() {
    const g = new T3.Group(), piring = mk(new T3.CylinderGeometry(0.5, 0.42, 0.06, 40), mat("#f6f6f2", 0.3), g, 0, 0.03, 0); { const rr = mk(new T3.TorusGeometry(0.47, 0.018, 8, 48), mat("#3a72c8", 0.35), g, 0, 0.06, 0); rr.rotation.x = P / 2; }
    const nasi = mk(new T3.SphereGeometry(0.36, 32, 16, 0, TAU, 0, P / 2), new T3.MeshStandardMaterial({ map: kv(256, 256, (c, w, h) => { c.fillStyle = "#ece6d2"; c.fillRect(0, 0, w, h); const r = acak(3); for (let i = 0; i < 1400; i++) { c.fillStyle = r() < 0.4 ? "#ffffff" : r() < 0.6 ? "#d6ceb6" : "#f6f2e4"; c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 3); c.fillRect(-4, -1.5, 8, 3); c.restore(); } }, 2, 2), roughness: 0.7 }), g, 0, 0.06, 0); nasi.scale.y = 0.6;
    const B = [], A = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, b = buah({ ukuran: 3.2 }); b.position.set(Math.cos(a) * 1.25, 0.95, Math.sin(a) * 1.25); g.add(b); B.push(b);
      const al = mk(new T3.CylinderGeometry(0.025, 0.025, 1, 8), new T3.MeshBasicMaterial({ color: lin("#fff0a0"), transparent: true, opacity: 0.8 }), g); al.castShadow = false; al.userData.tanpaTinta = true; A.push([al, b]); }
    const atur = (q) => { const n = Math.round(cl(q.n == null ? 10 : q.n, 1, 10)), s = lerp(3.2, 7.5, cl(q.besar || 0, 0, 1)); B.forEach((b, i) => { b.visible = i < n; b.userData.set({ ukuran: i === 0 ? s : 3.2 * (n > 1 ? 1 - 0.25 * (q.alir || 0) : 1), matang: i === 0 ? 0.3 * (q.besar || 0) : 0 }); });
      A.forEach(([al, b], i) => { al.visible = i < n && (q.alir || 0) > 0.01; const p0 = new V(0, 0.22, 0), p1 = b.position.clone().add(new V(0, -0.1, 0)), d = p1.clone().sub(p0); al.position.copy(p0).add(d.clone().multiplyScalar(0.5)); al.scale.set(n === 1 ? 3 : 1, d.length(), n === 1 ? 3 : 1); al.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); al.material.opacity = 0.75 * (q.alir || 0); });
      nasi.scale.set(1, 0.75 * (1 - 0.3 * (q.alir || 0) * (n > 1 ? 1 : 0.4)), 1); };
    atur({}); return { grup: g, set: atur };
  }
  window.PropMangga = { buah, kantong, dompol, pohon, keranjang, lubang, lalat, botol, belah, cup, toples, baskom, lapak, timbangan, penjelas };
})();
