/* PROPERTI "JANGAN RUSH" (21 Des 2026) -> window.PropRush. Pasang setelah properti3d.js, properti-esteh3d.js, ../Telur Ngambang/properti-telur.js.
   Telur bebek (asal di tengah telur, sumbu +Y = ujung tumpul; TINGGI 0,065 m):
     telur(o)            mulus, hijau kebiruan pucat · o.s skala
     balut()             telur berbalut adonan bata merah + garam (kasar, ±1,3x)
     retak()             telur mentah retak + noda busuk (userData.telur)
     pecahRebus()        telur asin rebus, cangkang retak putih (layak jual? tidak: numpuk)
     belah(o)            separuh telur asin rebus, kuning oranye masir; userData.minyak(k 0..1) tetes minyak
     terawang(retak)     telur di atas cahaya senter: cangkang jingga bercahaya; retak = garis terang
   Wadah & alat: krat(o.isi 0..1) · amplas() · emberPeram() .userData.tutup(k) .isi(n) · baskomAdonan() · garam() · senterGelas() .userData.nyala(k)
                 karung() · panciRebus() .userData.didih(t) · pisau() · cobek() · wajanSaus() · ayam() · kotakAyam() · gerobakAyam()
   Catatan & HP: buku() .userData.set(hal 1|2, n baris penuh, q 0..1 baris berikut, ling 0..1 lingkar hasil) · bukuTutup()
                 hp({layar}) layar: "game" | "toko" | "kamera" | "mati"; .userData.setLayar(nama) · kalender() (14 dilingkari) · bau() .userData.update(t, k)
   Tulisan game (bidang 3D menghadap +Z): labelGame(teks, {warna, lebar}) · barFarming() .userData.set(k)
   Penjelas osmosis: penjelas() -> { grup, set({ pori, garam, air, masir }) } tinggi 1,6 m, bidang potong menghadap +Z */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3, PT = PropTelur;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 2112; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kanvas = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const kotak = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
  const S = 1.12, TG = PT.TINGGI * S, JR = PT.JARI * S;   // ukuran telur bebek
  const WARNA = ["#cfe3da", "#d7e9e0", "#c6ddd3", "#dbeae3"];
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };

  // ---------- TELUR ----------
  function telur(o) { o = o || {}; const e = PT.telur({ warna: o.warna || WARNA[Math.floor(rnd() * WARNA.length)], s: S * (o.s || 1) }); return e; }
  const txBalut = kanvas(256, 256, bintik("#a54a2e", ["#8e3c24", "#bb5a38", "#f2ece2", "#7a3220", "#c9684a"], 900, 5));
  const gBalut = (() => { const g = new T3.SphereGeometry(1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.06 * Math.sin(x * 9 + y * 5) * Math.cos(z * 7 - y * 3) + 0.03 * Math.sin(x * 21 + z * 17); p.setXYZ(i, x * JR * 1.42 * n, y * TG * 0.62 * n, z * JR * 1.42 * n); } g.computeVertexNormals(); return g; })();
  function balut() { const g = grup(null); mk(gBalut, mat("#ffffff", 0.98, { map: txBalut }), g); g.userData.telur = true; return g; }
  const txRetak = (garis, dasar, noda) => kanvas(512, 256, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); if (noda) { const gr = c.createRadialGradient(w * 0.55, h * 0.5, 4, w * 0.55, h * 0.5, 90); gr.addColorStop(0, "rgba(70,60,30,.85)"); gr.addColorStop(1, "rgba(70,60,30,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    c.strokeStyle = garis; c.lineWidth = 8; c.lineJoin = "round"; const cab = (x, y, a, n, L) => { c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) { a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * L; y += Math.sin(a) * L; c.lineTo(x, y); if (rnd() < 0.3 && n > 3) { c.stroke(); cab(x, y, a + (rnd() < 0.5 ? 1 : -1), Math.floor(n / 2), L * 0.8); c.beginPath(); c.moveTo(x, y); } } c.stroke(); }; cab(w * 0.3, h * 0.5, 0, 9, 26); cab(w * 0.55, h * 0.48, P * 0.6, 5, 20); });
  let gUV = null; const pakaiUV = (e) => { if (!gUV) { gUV = e.geometry.clone(); const p = gUV.attributes.position, uv = new Float32Array(p.count * 2); gUV.computeBoundingBox(); const b = gUV.boundingBox; for (let i = 0; i < p.count; i++) { uv[i * 2] = (Math.atan2(p.getZ(i), p.getX(i)) / (P * 2) + 1) % 1; uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y); } gUV.setAttribute("uv", new T3.BufferAttribute(uv, 2)); } e.geometry = gUV; return e; };   // telur pustaka tak ber-UV
  function retak() { const e = pakaiUV(telur({ warna: "#ffffff" })); e.material = mat("#c2d2c6", 0.7, { map: txRetak("#2a2216", "#c7d8cd", true) }); const g = grup(null); g.add(e); g.userData.telur = e; return g; }
  function pecahRebus() { const e = pakaiUV(telur({ warna: "#ffffff" })); e.material = mat("#d6e4dc", 0.6, { map: txRetak("#f8f6ee", "#c9dcd2", false) }); const g = grup(null); g.add(e);
    const k = mk(new T3.SphereGeometry(0.008, 12, 8), mat("#f7f3e8", 0.5), g, JR * 0.92, 0.004, 0.006); k.scale.set(0.35, 1, 1); g.userData.telur = e; return g; }   // serpih putih telur terlihat
  const txMasir = kanvas(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w * 0.45, h * 0.42, 10, w / 2, h / 2, w * 0.55); gr.addColorStop(0, "#ffb22a"); gr.addColorStop(1, "#e2650c"); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,214,120,.7)" : "rgba(170,60,0,.45)"; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 0, P * 2); c.fill(); } });
  const mMinyak = new T3.MeshStandardMaterial({ color: lin("#ff9a1a"), roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: lin("#ff7a00"), emissiveIntensity: 0.25 });
  function belah(o) {
    o = o || {}; const g = grup(null), cang = new T3.SphereGeometry(1, 32, 16, 0, P * 2, P / 2, P / 2); cang.scale(TG / 2, JR, JR);   // separuh bawah elipsoid, bidang potong di y=0 (telur rebah memanjang sumbu X)
    const kulit = mk(cang, mat("#cfe3da", 0.55, { side: T3.DoubleSide }), g); kulit.rotation.z = 0;
    const putih = mk(new T3.CircleGeometry(1, 40), mat("#fbf8ef", 0.45), g, 0, 0.0005, 0, false); putih.scale.set(TG / 2 * 0.97, JR * 0.97, 1); putih.rotation.x = -P / 2;
    const kuning = mk(new T3.SphereGeometry(1, 28, 12, 0, P * 2, 0, P / 2), mat("#ffffff", 0.5, { map: txMasir }), g, -TG * 0.04, 0, 0); kuning.scale.set(JR * 0.66, JR * 0.28, JR * 0.62);   // kubah kuning sedikit menonjol
    const tetes = []; for (let i = 0; i < 6; i++) { const a = i / 6 * P * 2; const t = mk(new T3.SphereGeometry(0.0032, 10, 8), mMinyak, g, -TG * 0.04 + Math.cos(a) * JR * 0.6, 0.001, Math.sin(a) * JR * 0.56, false); t.scale.set(1.4, 0.45, 1.4); tetes.push(t); }
    const leleh = mk(new T3.SphereGeometry(0.0022, 10, 8), mMinyak, g, -TG * 0.04, -0.002, JR * 0.98, false); leleh.scale.set(1, 1.8, 0.6); tetes.push(leleh);   // menetes di bibir kulit
    g.userData.minyak = (k) => tetes.forEach((t, i) => { t.visible = k > 0.02; if (i === tetes.length - 1) { t.position.y = -0.002 - 0.006 * k; t.scale.y = 1.2 + 1.2 * k; } else t.scale.x = t.scale.z = 1.4 * (0.4 + 0.6 * k); });
    g.userData.minyak(o.minyak == null ? 1 : o.minyak); return g;
  }
  const mBercahaya = (retakk) => new T3.MeshStandardMaterial({ color: lin("#ffbf70"), roughness: 0.4, emissive: lin("#ff9a3a"), emissiveIntensity: 1.6, emissiveMap: retakk ? kanvas(512, 256, (c, w, h) => { c.fillStyle = "#3a2008"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.beginPath(); c.moveTo(w * 0.18, h * 0.55); let x = w * 0.18, y = h * 0.55; for (let i = 0; i < 10; i++) { x += 22 + rnd() * 10; y += (rnd() - 0.5) * 34; c.lineTo(x, y); } c.stroke(); }) : null });
  function terawang(retakk) { const e = pakaiUV(telur({ warna: "#ffffff" })); e.material = mBercahaya(retakk); if (!retakk) e.material.emissiveIntensity = 1.1; else { e.material.color = lin("#5a3010"); e.material.emissive = lin("#ffd890"); e.material.emissiveIntensity = 2.4; } const g = grup(null); g.add(e); g.userData.telur = e; return g; }

  // ---------- KRAT TELUR BEBEK (peti kayu berisi nampan) ----------
  const txKayu = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#c99a5e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = rnd() < 0.5 ? "rgba(120,80,40,.35)" : "rgba(240,210,160,.3)"; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const y = rnd() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 3); c.stroke(); } });
  const gTelur = (() => { const e = telur({ warna: "#ffffff" }); return e.geometry; })();
  function krat(o) {
    o = o || {}; const g = grup(null), m = mat("#ffffff", 0.85, { map: txKayu }), W = 0.4, D = 0.32, H = 0.26;
    mk(new T3.BoxGeometry(W, 0.02, D), m, g, 0, 0.01, 0); for (const sz of [-1, 1]) for (const y of [0.05, 0.13, 0.21]) mk(new T3.BoxGeometry(W, 0.05, 0.014), m, g, 0, y + 0.02, sz * D / 2); for (const sx of [-1, 1]) for (const y of [0.05, 0.13, 0.21]) mk(new T3.BoxGeometry(0.014, 0.05, D), m, g, sx * W / 2, y + 0.02, 0);
    const n = 6 * 5, im = new T3.InstancedMesh(gTelur, mat("#d4e6dd", 0.55), n), d = new T3.Object3D(); let k = 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { d.position.set(-W / 2 + 0.04 + i * 0.064, H - 0.01, -D / 2 + 0.04 + j * 0.06); d.rotation.set((rnd() - 0.5) * 0.2, rnd() * 3, (rnd() - 0.5) * 0.2); d.scale.setScalar(S * (0.96 + rnd() * 0.08)); d.updateMatrix(); im.setMatrixAt(k++, d.matrix); }
    im.castShadow = true; im.receiveShadow = true; g.add(im); mk(new T3.BoxGeometry(W - 0.03, 0.012, D - 0.03), mat("#bba68a", 0.95), g, 0, H - 0.04, 0);   // nampan karton
    g.userData.isi = (q) => { im.count = Math.round(n * Math.max(0, Math.min(1, q))); }; g.userData.isi(o.isi == null ? 1 : o.isi); return g;
  }

  // ---------- ALAT ----------
  const txAmplas = kanvas(256, 256, bintik("#b8925a", ["#8a6a3a", "#d8b680", "#6e5430"], 2400, 1.3));
  function amplas() { const g = grup(null); const a = mk(new T3.BoxGeometry(0.07, 0.002, 0.095), mat("#ffffff", 1, { map: txAmplas }), g); const b = mk(new T3.BoxGeometry(0.07, 0.0012, 0.095), mat("#e8e0d0", 0.9), g, 0, 0.0016, 0); return g; }
  function emberPeram() {
    const g = grup(null), RA = 0.17, RB = 0.14, H = 0.3, m = mat("#1e1f25", 0.45, { side: T3.DoubleSide });
    mk(new T3.CylinderGeometry(RA, RB, H, 32, 1, true), m, g, 0, H / 2, 0); mk(new T3.CircleGeometry(RB, 32), m, g, 0, 0.004, 0).rotation.x = -P / 2;
    for (const y of [0.06, H - 0.015]) { const t = mk(new T3.TorusGeometry(RB + (RA - RB) * y / H + 0.004, 0.007, 8, 40), m, g, 0, y, 0); t.rotation.x = P / 2; }
    const isi = grup(g, 0, 0, 0), L = []; for (let i = 0; i < 18; i++) { const r = rnd() * (RA - 0.05), a = rnd() * P * 2, b = balut(); b.position.set(Math.cos(a) * r, H - 0.05 + rnd() * 0.02, Math.sin(a) * r); b.rotation.set(P / 2 + (rnd() - 0.5) * 0.4, rnd() * 3, 0); isi.add(b); L.push(b); }
    const tp = grup(g, 0, H, 0); mk(new T3.CylinderGeometry(RA + 0.012, RA + 0.012, 0.025, 32), m, tp, 0, 0.012, 0); mk(new T3.BoxGeometry(0.1, 0.02, 0.03), m, tp, 0, 0.034, 0);
    const pg = mk(new T3.TorusGeometry(RA + 0.01, 0.005, 6, 32, P), mat("#3a3b42", 0.4), g, 0, H - 0.02, 0); pg.rotation.order = "ZYX"; pg.rotation.set(0, P / 2, -P * 0.52);   // gagang rebah ke sisi, tak menembus tangan/tutup
    g.userData.tp = tp; g.userData.tutup = (k) => { tp.position.set(-0.235 * k, H + (0.178 - H) * k + 0.16 * Math.sin(k * P), 0); tp.rotation.set(0, 0, 1.25 * k); };   // k 0 tertutup .. 1 terbuka: tutup bersandar di lantai & bibir ember
    g.userData.isi = (n) => L.forEach((b, i) => (b.visible = i < n)); g.userData.retak = (() => { const r = retak(); r.position.set(0.03, H - 0.035, 0.02); r.rotation.set(0, 0.4, P / 2); g.add(r); r.visible = false; return r; })();
    g.userData.tutup(0); return g;
  }
  function baskomAdonan() { const g = Properti.baskom({ warna: "#2a8ad8" }), m = mk(new T3.CircleGeometry(0.15, 36), mat("#ffffff", 0.98, { map: txBalut }), g, 0, 0.075, 0, false); m.rotation.x = -P / 2; return g; }
  function garam() { const g = grup(null), b = mk(new T3.BoxGeometry(0.1, 0.13, 0.05), mat("#f4f4f0", 0.6, { transparent: true, opacity: 0.92 }), g, 0, 0.065, 0); const l = mk(new T3.PlaneGeometry(0.08, 0.04), new T3.MeshStandardMaterial({ map: kanvas(256, 128, (c, w, h) => { c.fillStyle = "#1f5fbf"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 64px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GARAM", w / 2, h / 2); }) }), g, 0, 0.075, 0.0255, false); return g; }
  // senter berdiri (lensa ke ATAS) + gelas terbalik terpisah; nyala(k), gelas(dx, dy, tampak); tinggi gelas 0,15
  function senterGelas() {
    const g = grup(null), H = 0.15, sn = grup(g, 0, 0, 0), gl = grup(g, 0, 0, 0);
    const kn = mat("#ffc21a", 0.4), mr = mat("#e0261e", 0.4), ht = mat("#1c1d22", 0.5);
    mk(new T3.CylinderGeometry(0.021, 0.021, 0.008, 24), ht, sn, 0, 0.004, 0); mk(new T3.CylinderGeometry(0.0195, 0.0195, 0.046, 24), kn, sn, 0, 0.031, 0); mk(new T3.CylinderGeometry(0.0205, 0.0205, 0.006, 24), ht, sn, 0, 0.055, 0);
    mk(new T3.CylinderGeometry(0.032, 0.02, 0.026, 28), mr, sn, 0, 0.071, 0); mk(new T3.CylinderGeometry(0.034, 0.034, 0.007, 28), ht, sn, 0, 0.0875, 0); mk(new T3.BoxGeometry(0.011, 0.018, 0.007), mr, sn, 0, 0.036, 0.02);
    const lensa = new T3.MeshBasicMaterial({ color: 0xffffff }), ln = mk(new T3.CircleGeometry(0.0295, 28), lensa, sn, 0, 0.0915, 0, false); ln.rotation.x = -P / 2;
    const ks = mat("#cfe8f0", 0.05, { transparent: true, opacity: 0.09, side: T3.DoubleSide, depthWrite: false }), tp = mat("#eaf8ff", 0.05, { transparent: true, opacity: 0.6, depthWrite: false });
    mk(new T3.CylinderGeometry(0.045, 0.056, H, 32, 1, true), ks, gl, 0, H / 2, 0, false); mk(new T3.CircleGeometry(0.045, 32), ks, gl, 0, H, 0, false).rotation.x = -P / 2;
    for (const [r, y] of [[0.045, H], [0.056, 0.003]]) mk(new T3.TorusGeometry(r, 0.0016, 8, 40), tp, gl, 0, y, 0, false).rotation.x = P / 2;
    // sinar melebar ke atas dari lensa, memudar di ujung
    const grad = kanvas(8, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#000"); q.addColorStop(0.45, "#4a4a4a"); q.addColorStop(1, "#fff"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const sinarM = (o) => new T3.MeshBasicMaterial({ color: new T3.Color("#ffd35a"), transparent: true, opacity: o, alphaMap: grad, depthWrite: false, blending: T3.AdditiveBlending, side: T3.BackSide });
    const S1 = sinarM(0.42), S2 = sinarM(0.5), TS = 0.4, sinar = grup(g, 0, 0.092, 0);
    mk(new T3.CylinderGeometry(0.14, 0.028, TS, 36, 1, true), S1, sinar, 0, TS / 2, 0, false); mk(new T3.CylinderGeometry(0.07, 0.02, TS * 0.8, 36, 1, true), S2, sinar, 0, TS * 0.4, 0, false);
    const lampu = new T3.PointLight(new T3.Color("#ffc860"), 0, 1.3, 1.6); lampu.position.set(0, 0.24, 0.1); g.add(lampu);
    sinar.traverse((o) => (o.userData.garisTepi = true));
    g.userData.nyala = (k) => { lensa.color.set(k > 0.02 ? "#fffbe0" : "#8b8f94"); S1.opacity = 0.62 * k; S2.opacity = 0.75 * k; sinar.visible = k > 0.02; lampu.intensity = 1.6 * k; };
    g.userData.gelas = (dx, dy, ada) => { gl.visible = ada !== false; gl.position.set(dx || 0, dy || 0, 0); };
    g.userData.senter = sn; g.userData.atas = H; g.userData.nyala(1); return g;
  }
  function karung() { const g = grup(null), ge = new T3.SphereGeometry(0.22, 20, 14), p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y > 0 ? y * 1.5 : y * 0.7); const s = 1 + 0.05 * Math.sin(p.getX(i) * 30) * Math.cos(p.getZ(i) * 27); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } ge.computeVertexNormals(); ge.translate(0, 0.16, 0);
    mk(ge, mat("#ffffff", 1, { map: kanvas(128, 128, (c, w, h) => { c.fillStyle = "#b89a6a"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,70,40,.5)"; for (let i = 0; i < w; i += 4) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, 3, 3) }), g); return g; }
  function panciRebus() { const g = Properti.panci({}), air = mk(new T3.CircleGeometry(0.13, 30), mat("#cfe6ee", 0.05, { transparent: true, opacity: 0.38, depthWrite: false }), g, 0, 0.13, 0, false); air.rotation.x = -P / 2; if (g.userData.tutup) g.userData.tutup.visible = false;
    const gl = []; for (let i = 0; i < 10; i++) { const b = mk(new T3.SphereGeometry(0.008, 8, 6), mat("#f2fbff", 0.1, { transparent: true, opacity: 0.8 }), g, 0, 0.131, 0, false); gl.push(b); }
    g.userData.didih = (t) => gl.forEach((b, i) => { const a = i * 2.4 + t * 0.7, r = 0.02 + ((i * 37) % 10) / 10 * 0.09, f = (t * 2 + i * 0.37) % 1; b.position.set(Math.cos(a) * r, 0.131 + f * 0.012, Math.sin(a) * r); b.scale.setScalar(0.5 + f); }); g.userData.didih(0); return g; }
  function pisau() { const g = grup(null); const b = mk(new T3.BoxGeometry(0.12, 0.002, 0.024), mat("#d8dde2", 0.2, { metalness: 0.8 }), g, 0.06, 0, 0); mk(new T3.BoxGeometry(0.09, 0.016, 0.02), mat("#3a2414", 0.6), g, -0.045, 0, 0); return g; }
  function cobek() { const g = grup(null), m = mat("#4a4440", 0.95); const c = mk(new T3.CylinderGeometry(0.11, 0.08, 0.045, 28), m, g, 0, 0.022, 0); const isi = mk(new T3.CircleGeometry(0.085, 24), mat("#f2b23a", 0.4), g, 0, 0.046, 0, false); isi.rotation.x = -P / 2;
    const u = grup(g, 0.02, 0.05, 0); mk(new T3.CylinderGeometry(0.018, 0.026, 0.11, 14), m, u, 0, 0.05, 0); u.rotation.z = -0.5; g.userData.ulekan = u; return g; }
  function wajanSaus() { const g = Properti.wajan({}), s = mk(new T3.CircleGeometry(0.136, 32), mat("#f6c23e", 0.35, { emissive: lin("#7a4a00"), emissiveIntensity: 0.15 }), g, 0, 0.035, 0, false); s.rotation.x = -P / 2; return g; }
  const txAyam = kanvas(128, 128, bintik("#c8782e", ["#a85a1e", "#e0a050", "#8a4614", "#f2c06a"], 500, 3));
  function ayam(saus) { const g = grup(null); for (let i = 0; i < 4; i++) { const ge = new T3.SphereGeometry(0.03, 14, 10), p = ge.attributes.position; for (let j = 0; j < p.count; j++) { const s = 1 + 0.15 * Math.sin(p.getX(j) * 160 + i) * Math.cos(p.getY(j) * 140); p.setXYZ(j, p.getX(j) * s * 1.4, p.getY(j) * s * 0.8, p.getZ(j) * s); } ge.computeVertexNormals();
      mk(ge, mat("#ffffff", 0.7, { map: txAyam }), g, (i % 2 - 0.5) * 0.05, 0.022 + (i > 1 ? 0.02 : 0), (Math.floor(i / 2) - 0.5) * 0.04).rotation.y = i * 1.3; }
    if (saus !== false) { const sm = mat("#f8c640", 0.3, { transparent: true, opacity: 0.92 }); for (let i = 0; i < 5; i++) mk(new T3.SphereGeometry(0.018, 10, 8), sm, g, (rnd() - 0.5) * 0.06, 0.05, (rnd() - 0.5) * 0.05, false).scale.set(1.3, 0.35, 1.1); } return g; }
  function kotakAyam() { const g = grup(null), m = mat("#f2ead8", 0.9, { side: T3.DoubleSide }); mk(new T3.BoxGeometry(0.15, 0.005, 0.12), m, g, 0, 0.0025, 0); for (const s of [-1, 1]) { mk(new T3.BoxGeometry(0.15, 0.05, 0.004), m, g, 0, 0.025, s * 0.06); mk(new T3.BoxGeometry(0.004, 0.05, 0.12), m, g, s * 0.075, 0.025, 0); }
    const tp = mk(new T3.BoxGeometry(0.15, 0.004, 0.12), m, g, 0, 0.05, -0.06); tp.geometry.translate(0, 0, -0.06); tp.rotation.x = -1.9; tp.position.set(0, 0.05, -0.06); const a = ayam(); a.scale.setScalar(0.85); g.add(a); return g; }
  function gerobakAyam() { const g = Properti.gerobakEs({ warna: "#f2c230", warnaTeks: "#7a2e10", teks: "AYAM TELUR ASIN", payung: ["#2fe07a", "#ffffff"], menu: false }); const u = g.userData; if (u.dispenser) u.dispenser.visible = false; if (u.rak) u.rak.visible = false; return g; }

  // ---------- BUKU CATATAN BIRU ----------
  const HAL = { 1: [["600 × Rp5.000", "Rp3.000.000", "#1d3f8a"], ["Modal (HP)", "Rp3.500.000", "#1d3f8a"], ["RUGI", "−Rp500.000", "#d0261c"]],
    2: [["Telur 2.400 × 5.000", "Rp12.000.000", "#1d3f8a"], ["Ayam 600 × 15.000", "+Rp9.000.000", "#1d3f8a"], ["Biaya", "−Rp13.700.000", "#d0261c"], ["Rugi dulu", "−Rp500.000", "#d0261c"], ["SISA", "Rp7.000.000", "#1b7a35"]] };
  function buku() {
    const g = grup(null), W = 0.3, H = 0.42, c0 = document.createElement("canvas"); c0.width = 1024; c0.height = 1434; const c = c0.getContext("2d"), tx = new T3.CanvasTexture(c0); tx.encoding = T3.sRGBEncoding; tx.anisotropy = 8; let kunci = "";
    mk(new T3.BoxGeometry(W + 0.03, 0.012, H + 0.03), mat("#1f4f9a", 0.6), g, 0, 0.006, 0); mk(new T3.BoxGeometry(W, 0.016, H), mat("#e8dfc8", 0.9), g, 0, 0.02, 0);
    const p = mk(new T3.PlaneGeometry(W, H), mat("#8f8776", 1, { map: tx }), g, 0, 0.0292, 0); p.rotation.set(-P / 2, 0, 0); p.castShadow = false;
    g.userData.set = (hal, n, q, ling) => { q = Math.max(0, Math.min(1, q == null ? 1 : q)); ling = Math.max(0, Math.min(1, ling || 0)); const k = [hal, n, q.toFixed(2), ling.toFixed(2)].join(); if (k === kunci) return; kunci = k;
      c.fillStyle = "#fbf5e2"; c.fillRect(0, 0, 1024, 1434); c.strokeStyle = "#b9cbe0"; c.lineWidth = 4; for (let y = 160; y < 1420; y += 160) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } c.strokeStyle = "#e79a90"; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, 1434); c.stroke();
      const L = HAL[hal], dy = hal === 1 ? 320 : 250, y0 = hal === 1 ? 330 : 270;
      L.forEach(([a, b, w], i) => { if (i > n || (i === n && q <= 0)) return; c.save(); if (i === n) { c.beginPath(); c.rect(0, y0 + i * dy - 200, 100 + 924 * q, 320); c.clip(); }
        const akhir = i === L.length - 1; c.fillStyle = w; c.font = `italic 700 ${akhir ? 86 : 62}px Georgia, serif`; c.textAlign = "left"; c.fillText(a, 100, y0 + i * dy - 70); c.font = `900 ${akhir ? 120 : 92}px "Segoe UI", Arial`; c.textAlign = "right"; c.fillText(b, 980, y0 + i * dy + 40);
        if (i === L.length - 2) { c.fillStyle = "#3a3a3a"; c.fillRect(420, y0 + i * dy + 80, 560, 8); } c.restore(); });
      if (ling > 0) { const i = L.length - 1; c.strokeStyle = "#e0261c"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.ellipse(700, y0 + i * dy - 2, 300, 108, -0.03, -2.2, -2.2 + ling * P * 2.08); c.stroke(); } tx.needsUpdate = true; };
    g.userData.set(1, 0, 1); return g;
  }
  function bukuTutup() { const g = grup(null); mk(new T3.BoxGeometry(0.3, 0.03, 0.42), mat("#e8dfc8", 0.9), g, 0, 0.015, 0); mk(new T3.BoxGeometry(0.31, 0.006, 0.43), mat("#1f4f9a", 0.6), g, 0, 0.032, 0); mk(new T3.PlaneGeometry(0.16, 0.08), new T3.MeshStandardMaterial({ map: kanvas(256, 128, (c, w, h) => { c.fillStyle = "#f6ecd2"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f2a4a"; c.font = "800 44px Segoe UI, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CATATAN", w / 2, h / 2); }) }), g, 0, 0.0356, -0.06, false).rotation.x = -P / 2; return g; }

  // ---------- HP GAMING (case hijau neon) ----------
  function layarHP(c, w, h, nama) {
    if (nama === "mati") { c.fillStyle = "#07080b"; c.fillRect(0, 0, w, h); return; }
    if (nama === "game") { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1b2a5c"); gr.addColorStop(1, "#2c7a4a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#e8d6a0"; c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w, h * 0.38); c.lineTo(w, h * 0.5); c.lineTo(0, h * 0.74); c.fill();
      for (const [x, y, col] of [[0.3, 0.6, "#3ac8ff"], [0.7, 0.4, "#ff4a4a"], [0.55, 0.5, "#ff4a4a"]]) { c.fillStyle = col; c.beginPath(); c.arc(x * w, y * h, 18, 0, P * 2); c.fill(); }
      c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(0, 0, w, 60); c.fillStyle = "#fff"; c.font = "800 34px Arial"; c.textAlign = "center"; c.fillText("RANK  ★★★", w / 2, 44); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(70, h - 90, 46, 0, P * 2); c.fill(); for (const [x, y] of [[w - 70, h - 80], [w - 150, h - 60], [w - 60, h - 170]]) { c.beginPath(); c.arc(x, y, 30, 0, P * 2); c.fill(); } return; }
    if (nama === "kamera") { c.fillStyle = "#c08a4a"; c.fillRect(0, 0, w, h); c.fillStyle = "#cfe3da"; for (const [x, y] of [[0.35, 0.45], [0.62, 0.5], [0.48, 0.62]]) { c.beginPath(); c.ellipse(x * w, y * h, 54, 72, 0.3, 0, P * 2); c.fill(); }
      c.fillStyle = "#ff9a1a"; c.beginPath(); c.arc(0.5 * w, 0.38 * h, 40, 0, P * 2); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h - 80, 40, 0, P * 2); c.stroke(); return; }
    // toko online
    c.fillStyle = "#f4f6f8"; c.fillRect(0, 0, w, h); c.fillStyle = "#1fa85a"; c.fillRect(0, 0, w, 110); c.fillStyle = "#fff"; c.font = "900 34px Arial"; c.textAlign = "center"; c.fillText("Toko Telur Asin", w / 2, 50); c.fillText("RAKA", w / 2, 92);
    for (let i = 0; i < 4; i++) { const x = 20 + (i % 2) * 140, y = 140 + Math.floor(i / 2) * 210; c.fillStyle = "#fff"; kotak(c, x, y, 120, 190, 14); c.fill(); c.fillStyle = "#cfe3da"; c.beginPath(); c.ellipse(x + 60, y + 70, 34, 46, 0, 0, P * 2); c.fill(); c.fillStyle = "#ff9a1a"; c.beginPath(); c.arc(x + 60, y + 64, 16, 0, P * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.font = "700 22px Arial"; c.fillText("Rp5.000", x + 60, y + 160); }
  }
  function hp(o) {
    o = o || {}; const g = grup(null); mk(Properti.kotakBulat(0.082, 0.162, 0.013, 0.005, 4), mat("#2fe07a", 0.35, { emissive: lin("#0f6a32"), emissiveIntensity: 0.25 }), g, 0, 0, -0.001);   // case hijau neon
    mk(Properti.kotakBulat(0.075, 0.155, 0.009, 0.004, 4), mat("#16171c", 0.3, { metalness: 0.3 }), g, 0, 0, 0.002);
    const c0 = document.createElement("canvas"); c0.width = 300; c0.height = 620; const c = c0.getContext("2d"), tx = new T3.CanvasTexture(c0); tx.encoding = T3.sRGBEncoding;
    const ly = mk(new T3.PlaneGeometry(0.069, 0.146), new T3.MeshBasicMaterial({ map: tx, toneMapped: false }), g, 0, 0, 0.0068, false);
    const kam = mk(new T3.CylinderGeometry(0.009, 0.009, 0.004, 16), mat("#111", 0.2), g, -0.022, 0.06, -0.008); kam.rotation.x = P / 2;
    g.userData.setLayar = (n) => { layarHP(c, 300, 620, n || "game"); tx.needsUpdate = true; }; g.userData.setLayar(o.layar || "game"); return g;
  }
  function kalender() { const g = grup(null); mk(new T3.PlaneGeometry(0.34, 0.46), new T3.MeshStandardMaterial({ map: kanvas(340, 460, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8281e"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.font = "900 46px Arial"; c.textAlign = "center"; c.fillText("DESEMBER", w / 2, 62);
      c.font = "700 26px Arial"; for (let i = 0; i < 31; i++) { const x = 30 + (i % 7) * 46, y = 140 + Math.floor(i / 7) * 62; c.fillStyle = i % 7 === 6 ? "#c8281e" : "#222"; c.fillText(String(i + 1), x + 10, y); }
      const x = 30 + (13 % 7) * 46 + 10, y = 140 + Math.floor(13 / 7) * 62 - 9; c.strokeStyle = "#e0261c"; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, 24, 20, 0, 0, P * 2); c.stroke(); }), roughness: 0.9 }), g, 0, 0, 0, false); return g; }
  function bau() { const g = grup(null), m = new T3.MeshBasicMaterial({ color: new T3.Color(0.45, 0.85, 0.25), transparent: true, opacity: 0.8, depthWrite: false }), L = [];
    for (let i = 0; i < 3; i++) { const pts = []; for (let j = 0; j <= 16; j++) pts.push(new V((i - 1) * 0.08 + 0.025 * Math.sin(j * 0.9 + i), j * 0.022, 0)); const t = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 40, 0.006, 6), m, g, 0, 0, 0, false); L.push(t); }
    g.userData.update = (t, k) => { m.opacity = 0.8 * (k == null ? 1 : k); L.forEach((l, i) => { l.position.y = ((t * 0.12 + i * 0.05) % 0.12); l.position.x = 0.01 * Math.sin(t * 2 + i); }); }; return g; }

  // ---------- TULISAN GAME ----------
  function labelGame(teks, o) {
    o = o || {}; const w = 1024, h = 256, warna = o.warna || "#ffd21a", tx = kanvas(w, h, (c) => { c.font = "italic 900 150px 'Arial Black', Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      c.shadowColor = warna; c.shadowBlur = 30; c.strokeStyle = "#101018"; c.lineWidth = 26; c.strokeText(teks, w / 2, h / 2); c.shadowBlur = 0; const gr = c.createLinearGradient(0, h * 0.2, 0, h * 0.8); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.5, warna); gr.addColorStop(1, warna); c.fillStyle = gr; c.fillText(teks, w / 2, h / 2); });
    const L = o.lebar || 1.6, m = mk(new T3.PlaneGeometry(L, L / 4), new T3.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, side: T3.DoubleSide }), null, 0, 0, 0, false); m.renderOrder = 20; return m;
  }
  function barFarming() {
    const w = 1024, h = 256, c0 = document.createElement("canvas"); c0.width = w; c0.height = h; const c = c0.getContext("2d"), tx = new T3.CanvasTexture(c0); tx.encoding = T3.sRGBEncoding; let kk = -1;
    const m = mk(new T3.PlaneGeometry(1.2, 0.3), new T3.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, side: T3.DoubleSide }), null, 0, 0, 0, false); m.renderOrder = 20;
    m.userData.set = (k) => { k = Math.max(0, Math.min(1, k)); const p = Math.round(k * 100); if (p === kk) return; kk = p; c.clearRect(0, 0, w, h); c.fillStyle = "rgba(10,12,20,.78)"; kotak(c, 10, 10, w - 20, h - 20, 40); c.fill(); c.strokeStyle = "#2fe07a"; c.lineWidth = 8; c.stroke();
      c.fillStyle = "#fff"; c.font = "italic 900 70px 'Arial Black', Arial"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText("FARMING…", 50, 82); c.textAlign = "right"; c.fillStyle = "#2fe07a"; c.fillText(p + "%", w - 50, 82);
      c.fillStyle = "#24303a"; kotak(c, 50, 150, w - 100, 56, 28); c.fill(); if (k > 0.005) { const gr = c.createLinearGradient(50, 0, w - 50, 0); gr.addColorStop(0, "#1fbf5a"); gr.addColorStop(1, "#7dff9a"); c.fillStyle = gr; kotak(c, 50, 150, Math.max(56, (w - 100) * k), 56, 28); c.fill(); } tx.needsUpdate = true; };
    m.userData.set(0); return m;
  }

  // ---------- PENJELAS OSMOSIS (penampang telur raksasa) ----------
  function penjelas() {
    const g = grup(null), A = 0.62, B = 0.8;   // setengah lebar / setengah tinggi bidang potong (tinggi 1,6 m)
    const elips = (a, b, n) => { const s = new T3.Shape(); for (let i = 0; i <= 64; i++) { const t = i / 64 * P * 2, k = 1 + 0.12 * Math.sin(t) * (n || 1); s[i ? "lineTo" : "moveTo"](Math.cos(t) * a, Math.sin(t) * b * (Math.sin(t) > 0 ? 1.04 : 0.96)); } return new T3.ShapeGeometry(s, 64); };
    const kulitTx = kanvas(256, 256, bintik("#bcd8cc", ["#a9c9bb", "#cfe6dc"], 300, 6));
    mk(elips(A, B), mat("#ffffff", 0.6, { map: kulitTx }), g, 0, 0, 0, false);   // cangkang
    mk(elips(A - 0.035, B - 0.035), mat("#f6f2e8", 0.6), g, 0, 0, 0.002, false);   // selaput
    mk(elips(A - 0.05, B - 0.05), mat("#eef0d8", 0.5), g, 0, 0, 0.004, false);   // putih telur
    const kuningM = mat("#f3a21c", 0.45), kuning = mk(new T3.CircleGeometry(0.3, 48), kuningM, g, 0, -0.06, 0.006, false);
    const masirM = new T3.MeshStandardMaterial({ map: txMasir, roughness: 0.6, transparent: true, opacity: 0 }), masir = mk(new T3.CircleGeometry(0.3, 48), masirM, g, 0, -0.06, 0.008, false);
    const minyak = []; for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2; const t = mk(new T3.CircleGeometry(0.022, 16), mMinyak, g, Math.cos(a) * 0.33, -0.06 + Math.sin(a) * 0.33, 0.009, false); t.visible = false; minyak.push(t); }
    // pori: celah terang di cangkang
    const pori = []; for (let i = 0; i < 26; i++) { const t = i / 26 * P * 2 + 0.1, pm = new T3.MeshBasicMaterial({ color: new T3.Color(0.25, 0.22, 0.2) }); const p = mk(new T3.PlaneGeometry(0.03, 0.012), pm, g, Math.cos(t) * (A - 0.017), Math.sin(t) * (B - 0.017), 0.01, false); p.rotation.z = t; pori.push(p); }
    // garam masuk (kubus putih) dan air keluar (tetes biru)
    const nG = 40, gG = new T3.BoxGeometry(0.04, 0.04, 0.04), garam = new T3.InstancedMesh(gG, new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x666666 }), nG), air = new T3.InstancedMesh(new T3.SphereGeometry(0.03, 10, 8), new T3.MeshStandardMaterial({ color: lin("#3aa0ff"), roughness: 0.1, emissive: lin("#1a60c0"), emissiveIntensity: 0.4 }), nG), d = new T3.Object3D();
    g.add(garam); g.add(air); const jalur = []; for (let i = 0; i < nG; i++) { const t = (i % 26) / 26 * P * 2 + 0.1 + (rnd() - 0.5) * 0.05; jalur.push({ t, f: rnd(), r: rnd() }); }
    let st = { pori: 0, garam: 0, air: 0, masir: 0 };
    const atur = (o) => { st = Object.assign(st, o); pori.forEach((p) => p.material.color.setRGB(0.25 + 1.3 * st.pori, 0.22 + 1.2 * st.pori, 0.2 + 0.8 * st.pori));
      jalur.forEach((j, i) => { const fg = Math.max(0, Math.min(1, st.garam * 1.4 - j.f * 0.4)), luar = new V(Math.cos(j.t) * (A + 0.25), Math.sin(j.t) * (B + 0.25), 0.02), dlm = new V(Math.cos(j.t) * 0.38 * (0.7 + j.r * 0.3), -0.06 + Math.sin(j.t) * 0.38 * (0.7 + j.r * 0.3), 0.02);
        d.position.lerpVectors(luar, dlm, fg); d.rotation.set(j.f * 3, j.r * 3, 0); d.scale.setScalar(st.garam > 0.01 ? 1 : 0.0001); d.updateMatrix(); garam.setMatrixAt(i, d.matrix);
        const fa = Math.max(0, Math.min(1, st.air * 1.4 - j.r * 0.4)), y0 = new V(Math.cos(j.t + 0.12) * 0.2, -0.06 + Math.sin(j.t + 0.12) * 0.2, 0.025), y1 = new V(Math.cos(j.t + 0.12) * (A + 0.3), Math.sin(j.t + 0.12) * (B + 0.3), 0.025);
        d.position.lerpVectors(y0, y1, fa); d.rotation.set(0, 0, 0); d.scale.setScalar(st.air > 0.01 && i % 2 ? 1 : 0.0001); d.updateMatrix(); air.setMatrixAt(i, d.matrix); });
      garam.instanceMatrix.needsUpdate = true; air.instanceMatrix.needsUpdate = true; masirM.opacity = st.masir; kuning.scale.setScalar(1 - 0.08 * st.air); masir.scale.setScalar(1 - 0.08 * st.air); minyak.forEach((m, i) => { m.visible = st.masir > 0.5 && i < Math.round((st.masir - 0.5) * 20); }); };
    atur({}); return { grup: g, set: atur };
  }

  window.PropRush = { telur, balut, retak, pecahRebus, belah, terawang, krat, amplas, emberPeram, baskomAdonan, garam, senterGelas, karung, panciRebus, pisau, cobek, wajanSaus, ayam, kotakAyam, gerobakAyam, buku, bukuTutup, hp, kalender, bau, labelGame, barFarming, penjelas, TG, JR };
})();
