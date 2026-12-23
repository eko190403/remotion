// ==========================================================================
// PROPERTI-KOS3D.JS — properti & set "Selimut Panci" (pustaka bersama, 9 Des 2026). Pasang setelah properti3d.js (+ set-kampung3d.js untuk set).
//   Properti.tabungMelon({ label })  -> tabung LPG 3 kg hijau (tinggi ±0,52, R 0,15), label nama spidol di badan. userData.pegangan (V lokal cincin atas), puncak
//   Properti.komporGas({ warna })    -> kompor 1 tungku (atas tungku y 0,11). userData.setApi(0..1) · update(t) · titikPanci (V lokal) · tombol (Object3D)
//   Properti.panciNasi()             -> panci + isi nasi. userData.setIsi(0 berair .. 1 pulen) · setTutup(0..1 terangkat) · tutup · kuping · R 0,13 · H 0,15
//   Properti.selimutPanci({ lebar, motif }) -> selimut yang membungkus benda.
//        userData.set(s, pusat V lokal-induk, bentuk { r, h, kotak }) s 0 = tergelar di samping (−x), 1 = menutup benda (gundukan lembut + kerutan)
//   Properti.kardusTerbuka({ lebar, tinggi, dalam }) -> kardus bekas mi, tutup terbuka 4 sisi (asal di dasar)
//   Properti.handukBungkus()         -> handuk melingkari panci (userData.set(0..1) naik membungkus)
//   SetKampung.kos(scene, asal, o)   -> kos putra 1 lantai menghadap +Z + dapur bersama + jalan + lapak agen gas di seberang.
//        Kamar 2 ("dia", x −3..0) punya interior; dinding depannya bisa disembunyikan: setPotong(true).
//        titik: kasur (V atas kasur tempat panci), pintuK2, pintuK3, dapur, kompor(i) (V atas tungku), tabung(i) (Group), lapak, jalan, gerbang
//        setJualSelimut(on) papan & tumpukan selimut di lapak · setLorongPanci(on) panci berselimut di depan tiap kamar · update(t, kamera)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const kotak = (w, h, d, m, p, x, y, z) => mk(new T3.BoxGeometry(w, h, d), m, p, x, y, z);
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const acak = (i, n) => { const x = Math.sin((i + (n || 0)) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const teks = (c, s, x, y, px, warna, rata, berat, font) => { c.font = `${berat || "900"} ${px}px ${font || "Arial Black, Arial"}`; c.fillStyle = warna; c.textAlign = rata || "center"; c.textBaseline = "middle"; c.fillText(s, x, y); };
  const PR = window.Properti;

  // ---------- tabung LPG 3 kg ("melon") ----------
  PR.tabungMelon = function (o) {
    o = o || {}; const g = new T3.Group(), H = 0.36, R = 0.15;
    const tx = kv(512, 256, (c, w, h) => { c.fillStyle = "#3fa84a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(20,60,20,${acak(i, 3) * 0.18})`; c.fillRect(acak(i, 1) * w, acak(i, 2) * h, 6 + acak(i, 4) * 30, 2 + acak(i, 5) * 5); }
      c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(w * 0.5, h * 0.36, w * 0.3, h * 0.08); /* garis putih pabrik (belakang) */
      if (o.label) { c.save(); c.translate(w * 0.25, h * 0.5); c.rotate(-0.06); /* u 0,25 = menghadap +Z setelah rotasi −P/2 */ c.fillStyle = "rgba(255,255,255,.92)"; c.fillRect(-92, -38, 184, 76); teks(c, o.label, 0, 2, o.label.length > 5 ? 40 : 52, "#141414", "center", "700", "Comic Sans MS, Arial"); c.restore(); } });
    const hijau = M("#ffffff", 0.45, { map: tx }), hj = M("#3fa84a", 0.45);
    mk(new T3.CylinderGeometry(R, R, H, 32), hijau, g, 0, 0.06 + H / 2, 0).rotation.y = -P / 2;
    mk(new T3.SphereGeometry(R, 32, 12, 0, P * 2, 0, P / 2), hj, g, 0, 0.06 + H, 0).scale.y = 0.5;
    mk(new T3.SphereGeometry(R, 32, 12, 0, P * 2, P / 2, P / 2), hj, g, 0, 0.06, 0).scale.y = 0.4;
    mk(new T3.CylinderGeometry(R * 0.92, R * 0.92, 0.06, 28, 1, true), M("#2e8a3a", 0.5, { side: T3.DoubleSide }), g, 0, 0.03, 0);   // kaki
    const top = 0.06 + H + R * 0.5;
    // cincin pegangan (2 lengkung) + katup
    for (const sx of [1, -1]) { const a = mk(new T3.TorusGeometry(0.075, 0.012, 8, 20, P), hj, g, 0, top - 0.02, sx * 0.0); a.rotation.y = sx > 0 ? 0 : P; a.scale.set(1, 0.9, 1); }
    mk(new T3.CylinderGeometry(0.022, 0.026, 0.05, 12), M("#c8c8c8", 0.3, { metalness: 0.7 }), g, 0, top + 0.01, 0);
    mk(new T3.CylinderGeometry(0.03, 0.03, 0.012, 14), M("#d8281e", 0.5), g, 0, top + 0.04, 0);
    g.userData = { pegangan: new V(0, top + 0.05, 0), puncak: top + 0.05, R }; return g;
  };

  // ---------- kompor gas 1 tungku ----------
  PR.komporGas = function (o) {
    o = o || {}; const g = new T3.Group(), body = M(o.warna || "#2a2a2e", 0.35, { metalness: 0.4 }), krom = M("#d8dce0", 0.25, { metalness: 0.85 });
    kotak(0.34, 0.07, 0.36, body, g, 0, 0.045, 0);
    kotak(0.3, 0.004, 0.32, M("#141416", 0.2, { metalness: 0.3 }), g, 0, 0.081, 0);
    for (const [x, z] of [[-0.15, -0.16], [0.15, -0.16], [-0.15, 0.16], [0.15, 0.16]]) mk(new T3.CylinderGeometry(0.012, 0.012, 0.012, 8), M("#111", 0.6), g, x, 0.006, z);
    mk(new T3.CylinderGeometry(0.06, 0.07, 0.02, 24), M("#3a3a3a", 0.4, { metalness: 0.6 }), g, 0, 0.092, 0);
    mk(new T3.CylinderGeometry(0.045, 0.045, 0.012, 24), M("#1a1a1a", 0.5), g, 0, 0.106, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * P * 2 + P / 4, k = kotak(0.12, 0.012, 0.014, krom, g, Math.cos(a) * 0.08, 0.108, Math.sin(a) * 0.08); k.rotation.y = -a; }
    const tombol = new T3.Group(); tombol.position.set(0, 0.045, 0.185); g.add(tombol); mk(new T3.CylinderGeometry(0.022, 0.022, 0.02, 16), M("#e8e8e8", 0.4), tombol).rotation.x = P / 2; kotak(0.006, 0.03, 0.008, M("#d8281e", 0.5), tombol, 0, 0, 0.012);
    // api biru: cincin lidah kerucut aditif
    const apiG = new T3.Group(); apiG.position.y = 0.11; g.add(apiG); const apiM = new T3.MeshBasicMaterial({ color: new T3.Color(0.35, 0.6, 2.6), transparent: true, opacity: 0.85, blending: T3.AdditiveBlending, depthWrite: false });
    const lidah = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * P * 2, l = new T3.Mesh(new T3.ConeGeometry(0.009, 0.04, 6), apiM); l.position.set(Math.cos(a) * 0.05, 0.018, Math.sin(a) * 0.05); l.rotation.z = -Math.cos(a) * 0.35; l.rotation.x = Math.sin(a) * 0.35; apiG.add(l); lidah.push(l); }
    const pijar = new T3.PointLight(0x6a9aff, 0, 0.8, 2); pijar.position.y = 0.05; apiG.add(pijar);
    let api = 0; apiG.visible = false;
    g.userData = { tombol, titikPanci: new V(0, 0.115, 0), setApi(a) { api = a; apiG.visible = a > 0.01; pijar.intensity = a * 0.6; tombol.rotation.z = -a * 1.4; },
      update(t) { if (!apiG.visible) return; lidah.forEach((l, i) => { l.scale.set(1, (0.7 + 0.3 * Math.sin(t * 23 + i * 1.7)) * (0.4 + api * 0.9), 1); }); } };
    return g;
  };

  // ---------- panci + isi nasi ----------
  PR.panciNasi = function () {
    const g = PR.panci(), R = 0.13, H = 0.15;
    const txAir = kv(256, 256, (c, w, h) => { c.fillStyle = "#e8e2cc"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,250,${0.5 + acak(i, 1) * 0.5})`; c.beginPath(); c.ellipse(acak(i, 2) * w, acak(i, 3) * h, 5, 2.4, acak(i, 4) * 3, 0, P * 2); c.fill(); } });
    const nasi = mk(new T3.CylinderGeometry(R * 0.95, R * 0.95, 0.06, 32), M("#ffffff", 0.7, { map: txAir }), g, 0, 0.05, 0);
    const kubah = mk(new T3.SphereGeometry(R * 0.95, 32, 10, 0, P * 2, 0, 0.5), M("#ffffff", 0.75, { map: txAir }), g, 0, 0.0, 0); kubah.scale.y = 0.35;
    const air = mk(new T3.CircleGeometry(R * 0.95, 32), new T3.MeshPhysicalMaterial({ color: lin("#e6dfc6"), roughness: 0.05, transparent: true, opacity: 0.78, clearcoat: 1 }), g, 0, 0.09, 0); air.rotation.x = -P / 2;
    const tutup = g.userData.tutup;
    g.userData.setIsi = (a) => { air.visible = a < 0.95; air.material.opacity = 0.78 * (1 - a); air.position.y = 0.092 - a * 0.008; nasi.position.y = 0.05; kubah.position.y = 0.08; kubah.scale.y = 0.12 + a * 0.55; kubah.position.y = 0.07 + a * 0.01; nasi.material.color.setScalar(0.9 + a * 0.1); };
    g.userData.setTutup = (a) => { tutup.position.set(a * 0.16, H + a * 0.12, 0); tutup.rotation.z = -a * 0.9; };
    g.userData.R = R; g.userData.H = H; g.userData.setIsi(1); return g;
  };

  // ---------- selimut yang membungkus benda (lembaran grid + medan tinggi) ----------
  PR.selimutPanci = function (o) {
    o = o || {}; const W = o.lebar || 0.78, N = 44, g = new T3.Group();
    const tx = kv(512, 512, o.motif || ((c, w, h) => { c.fillStyle = "#b8302a"; c.fillRect(0, 0, w, h);   // flanel kotak-kotak merah + biru tua (selimut kos klasik)
      c.globalAlpha = 0.55; c.fillStyle = "#1e2e5a"; for (let i = 0; i < 6; i++) { c.fillRect(i * 86 + 20, 0, 34, h); c.fillRect(0, i * 86 + 20, w, 34); }
      c.globalAlpha = 0.5; c.fillStyle = "#f2e6c8"; for (let i = 0; i < 6; i++) { c.fillRect(i * 86 + 64, 0, 5, h); c.fillRect(0, i * 86 + 64, w, 5); }
      c.globalAlpha = 0.08; c.fillStyle = "#000"; for (let i = 0; i < 4000; i++) c.fillRect(acak(i, 61) * w, acak(i, 62) * h, 2, 2); c.globalAlpha = 1; }));
    const geo = new T3.PlaneGeometry(W, W, N, N); geo.rotateX(-P / 2); const pos = geo.attributes.position, asal = Float32Array.from(pos.array);
    const m = mk(geo, M("#ffffff", 0.95, { map: tx, side: T3.DoubleSide }), g); m.castShadow = true;
    g.userData.set = (s, pusat, bentuk) => {
      s = Math.max(0, Math.min(1, s)); bentuk = bentuk || { r: 0.15, h: 0.18 }; pusat = pusat || new V();
      const ox = (s - 1) * (W * 0.75), lip = 1 - s;   // geser dari kiri (−x) ke atas benda; saat s kecil selimut terlipat setengah
      for (let i = 0; i < pos.count; i++) {
        let x = asal[i * 3], z = asal[i * 3 + 2];
        // lipatan saat tergelar: separuh kanan dilipat ke atas separuh kiri
        let yL = 0; if (lip > 0 && x > 0) { const xf = -x; x = x + (xf - x) * lip; yL = 0.012 * lip; }
        const wx = x + ox + pusat.x, wz = z + pusat.z, dx = wx - pusat.x, dz = wz - pusat.z;
        let d = bentuk.kotak ? Math.max(Math.abs(dx) - bentuk.r, Math.abs(dz) - (bentuk.rz || bentuk.r), 0) : Math.max(0, Math.hypot(dx, dz) - bentuk.r);
        const dalam = bentuk.kotak ? 1 : Math.max(0, 1 - Math.hypot(dx, dz) / Math.max(0.001, bentuk.r));
        let y = d <= 0 ? bentuk.h + (bentuk.kotak ? 0.015 : 0.03 * Math.sqrt(dalam)) : bentuk.h * Math.exp(-((d / 0.07) ** 1.4));
        y += Math.sin(wx * 31 + wz * 9) * 0.004 * Math.min(1, d * 12) + (d > 0 ? Math.sin(Math.atan2(dz, dx) * 7) * 0.012 * Math.exp(-d / 0.06) * Math.min(1, d * 20) : 0);   // kerutan menjuntai
        pos.setXYZ(i, wx - pusat.x + pusat.x, pusat.y + 0.006 + y + yL, wz);
      }
      pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    };
    g.userData.set(0); return g;
  };

  // ---------- kardus bekas mi, terbuka ----------
  PR.kardusTerbuka = function (o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 0.4, H = o.tinggi || 0.26, D = o.dalam || 0.36;
    const tx = kv(512, 256, (c, w, h) => { c.fillStyle = "#c8945a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(120,80,40,${acak(i, 7) * 0.15})`; c.fillRect(acak(i, 8) * w, acak(i, 9) * h, 2, 9); }
      c.fillStyle = "#d8281e"; c.fillRect(w * 0.12, h * 0.25, w * 0.76, h * 0.42); teks(c, "MI GORENG", w / 2, h * 0.46, 54, "#ffd21a"); teks(c, "40 bks", w / 2, h * 0.78, 30, "#5a3a1a", "center", "700"); });
    const m = M("#ffffff", 0.9, { map: tx, side: T3.DoubleSide }), polos = M("#c8945a", 0.9, { side: T3.DoubleSide });
    kotak(W, 0.006, D, polos, g, 0, 0.003, 0);
    mk(new T3.PlaneGeometry(W, H), m, g, 0, H / 2, D / 2); const bl = mk(new T3.PlaneGeometry(W, H), m, g, 0, H / 2, -D / 2); bl.rotation.y = P;
    for (const sx of [1, -1]) { const s = mk(new T3.PlaneGeometry(D, H), polos, g, sx * W / 2, H / 2, 0); s.rotation.y = sx * P / 2; }
    // tutup terbuka: lembar miring keluar
    const flap = [];
    for (const [w, d, x, z, ry] of [[W, D * 0.5, 0, D / 2, 0], [W, D * 0.5, 0, -D / 2, P], [D, W * 0.5, W / 2, 0, P / 2], [D, W * 0.5, -W / 2, 0, -P / 2]]) {
      const p = new T3.Group(); p.position.set(x, H, z); p.rotation.y = ry; g.add(p); const f = mk(new T3.PlaneGeometry(w, d), polos, p); f.geometry.translate(0, d / 2, 0); f.rotation.x = 0.55; flap.push(f);
    }
    // setLipat(a): 0 tutup terbuka keluar, 1 tutup terlipat rebah ke luar menempel dinding (agar selimut menutup rapi tanpa tembus)
    g.userData = { dalam: new V(0, 0.006, 0), W, H, D, setLipat: (a) => flap.forEach((f) => (f.rotation.x = 0.55 + a * (P - 0.55 - 0.05))) }; return g;
  };

  // ---------- handuk membungkus panci ----------
  PR.handukBungkus = function () {
    const g = new T3.Group(), tx = kv(256, 256, (c, w, h) => { c.fillStyle = "#f2a83a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(255,255,255,${acak(i, 11) * 0.25})`; c.fillRect(acak(i, 12) * w, acak(i, 13) * h, 2, 2); } c.fillStyle = "#e8403a"; c.fillRect(0, h * 0.82, w, 16); });
    const m = M("#ffffff", 1, { map: tx, side: T3.DoubleSide });
    const lilit = mk(new T3.CylinderGeometry(0.17, 0.165, 0.2, 28, 6, true), m, g, 0, 0.1, 0);
    const pos = lilit.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), a = Math.atan2(z, x), r = 1 + Math.sin(a * 6 + y * 20) * 0.04; pos.setX(i, x * r); pos.setZ(i, z * r); } lilit.geometry.computeVertexNormals();
    const atas = mk(new T3.SphereGeometry(0.17, 28, 8, 0, P * 2, 0, 0.9), m, g, 0, 0.2, 0); atas.scale.y = 0.35;
    g.userData.set = (a) => { lilit.scale.y = Math.max(0.01, a); lilit.position.y = 0.1 * a; atas.visible = a > 0.85; }; return g;
  };

  // ---------- semburan uap (selimut dibuka): lebih pekat & besar dari uap() biasa, sedikit abu agar terlihat di latar terang ----------
  PR.uapSembur = function (scene, o) {
    o = o || {}; const g = new T3.Group(); scene.add(g); const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.5, "rgba(236,236,240,.55)"); gr.addColorStop(1, "rgba(220,220,228,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const tx = new T3.CanvasTexture(c), N = o.n || 34, L = []; for (let i = 0; i < N; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: new T3.Color(0.92, 0.93, 0.97), transparent: true, depthWrite: false })); g.add(s); L.push(s); }
    // b = 0..1 umur semburan (0 baru dibuka); setelah 1 menjadi uap tenang mengepul
    return { update(t, p, b, kuat) { g.visible = kuat > 0.01; if (!g.visible) return; L.forEach((s, i) => { const a = i * 2.39996, r0 = acak(i, 71), sembur = Math.max(0, 1 - b), f = (t * 0.35 + r0) % 1;
        const naik = sembur > 0 ? (0.15 + r0 * 0.55) * Math.min(1, b * 3 + 0.2) : f * 0.55, sebar = sembur > 0 ? 0.05 + r0 * 0.18 * Math.min(1, b * 3 + 0.2) : 0.06 + f * 0.05;
        s.position.set(p.x + Math.cos(a) * sebar + Math.sin(t * 1.3 + i) * 0.02, p.y + naik, p.z + Math.sin(a) * sebar);
        s.scale.setScalar(sembur > 0 ? 0.1 + r0 * 0.28 * Math.min(1, b * 2.5 + 0.3) : 0.06 + 0.2 * f);
        s.material.opacity = kuat * (sembur > 0 ? 0.75 * sembur + 0.25 : 0.45 * (f < 0.2 ? f / 0.2 : 1 - (f - 0.2) / 0.8)); }); } };
  };

  // ---------- (v5) sendok sayur / irus: asal = titik genggam, gagang sepanjang +Y, cekungan di ujung atas menghadap +Z ----------
  PR.sendokSayur = function () {
    const g = new T3.Group(), baja = M("#c8ccd0", 0.25, { metalness: 0.85 });
    mk(new T3.CylinderGeometry(0.009, 0.011, 0.3, 10), M("#3a2a1e", 0.5), g, 0, 0.06, 0);   // gagang kayu (genggaman)
    mk(new T3.CylinderGeometry(0.005, 0.005, 0.12, 8), baja, g, 0, 0.27, 0);
    const mangkuk = mk(new T3.SphereGeometry(0.045, 16, 8, 0, P * 2, P / 2, P / 2), M("#c8ccd0", 0.25, { metalness: 0.85, side: T3.DoubleSide }), g, 0, 0.34, 0.03); mangkuk.rotation.x = -P / 2 + 0.25;
    g.userData.ujung = new V(0, 0.34, 0.03); return g;
  };
  // ---------- (v5) celemek yang menempel di badan tokoh: bib di J.dada, rok di J.pinggul; bentuk mengikuti badan (raycast dari depan pada pose diam) ----------
  PR.celemek = function (k, o) {
    o = o || {}; const warna = o.warna || "#e8a03a";
    const tx = kv(256, 256, (c, w, h) => { c.fillStyle = warna; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.85)"; for (let y = 12; y < h; y += 36) for (let x = (y / 36 % 2) * 18 + 8; x < w; x += 36) { c.beginPath(); c.arc(x, y, 5, 0, P * 2); c.fill(); }
      c.strokeStyle = "rgba(120,50,10,.6)"; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); });
    const mat = M("#ffffff", 0.9, { map: tx, side: T3.DoubleSide });
    k.root.updateMatrixWorld(true); const target = []; k.root.traverse((m) => { if (m.isMesh && m.material && m.material.side !== T3.BackSide && m.visible) target.push(m); });
    const rc = new T3.Raycaster(), hasil = [];
    const lembar = (tulang, x0, x1, y0, y1, nx, ny, tebal, lebarBawah) => {
      const pos = [], uv = [], idx = [], dirW = new V(0, 0, -1).transformDirection(tulang.matrixWorld); let zPrev = 0.15;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const v = j / ny, sk = 1 + (lebarBawah - 1) * (1 - v), x = (x0 + (x1 - x0) * i / nx) * sk, y = y0 + (y1 - y0) * v;
        rc.set(tulang.localToWorld(new V(x, y, 0.8)), dirW); rc.far = 1.6; const h = rc.intersectObjects(target, false)[0];
        let z = zPrev; if (h) { z = tulang.worldToLocal(h.point.clone()).z; zPrev = z; } pos.push(x, y, z + tebal); uv.push(i / nx, v);
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c2 = a + nx + 1, d = c2 + 1; idx.push(a, c2, b, b, c2, d); }
      const gm = new T3.BufferGeometry(); gm.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); gm.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2)); gm.setIndex(idx); gm.computeVertexNormals();
      const m = new T3.Mesh(gm, mat); m.castShadow = true; tulang.add(m); hasil.push(m); return m;
    };
    const U = k.U, hD = U.bahuY - 0.2;   // tinggi dada (lokal J.dada) sampai pangkal leher
    // ukuran diperbesar (12 Des): bib dulu 20 cm & rok cuma sampai pinggul -> tertelan gaun, nyaris tak terlihat
    lembar(k.J.dada, -0.14, 0.14, -0.12, hD - 0.03, 10, 12, 0.02, 1.0);
    lembar(k.J.pinggul, -0.17, 0.17, -(o.panjang || 0.5), 0.12, 12, 16, 0.026, 1.35);
    return { bagian: hasil, set(on) { hasil.forEach((m) => (m.visible = !!on)); } };
  };
  // ---------- (v5) stopkontak tunggal di dinding + charger HP tertancap (asal = tengah stopkontak, menghadap +Z) ----------
  PR.stopkontak = function () {
    const g = new T3.Group(); kotak(0.08, 0.08, 0.02, M("#f4f2ea", 0.4), g, 0, 0, 0.01);
    for (const x of [-0.012, 0.012]) mk(new T3.CylinderGeometry(0.004, 0.004, 0.005, 8), M("#141414", 0.6), g, x, 0, 0.021).rotation.x = P / 2;
    const cas = new T3.Group(); g.add(cas); kotak(0.035, 0.045, 0.03, M("#f8f8f8", 0.35), cas, 0, 0, 0.037);
    const kabel = new T3.CatmullRomCurve3([new V(0, -0.02, 0.05), new V(0, -0.12, 0.08), new V(0.05, -0.28, 0.12), new V(0.12, -0.35, 0.2)]);
    mk(new T3.TubeGeometry(kabel, 20, 0.003, 5), M("#f0f0f0", 0.4), cas);
    g.userData.cas = cas; return g;
  };
  // ---------- (v5) kertas tenggat 7 kotak ditempel di dinding: "7 HARI", coret merah bertahap (asal di bawah-tengah, menghadap +Z) ----------
  PR.kertas7Hari = function () {
    const g = new T3.Group(), W = 0.56, H = 0.3, coret = [];
    const tx = kv(512, 276, (c, w, h) => { c.fillStyle = "#fffdf2"; c.fillRect(0, 0, w, h); teks(c, "WAKTU 7 HARI!", w / 2, 44, 44, "#c8281e"); c.strokeStyle = "#2a2a30"; c.lineWidth = 4; for (let i = 0; i < 7; i++) { c.strokeRect(14 + i * 69, 92, 62, 110); teks(c, String(i + 1), 45 + i * 69, 232, 30, "#2a2a30"); } });
    mk(new T3.PlaneGeometry(W, H), M("#ffffff", 0.85, { map: tx }), g, 0, H / 2, 0).castShadow = false;
    kotak(0.06, 0.02, 0.004, M("#d8c87a", 0.6, { transparent: true, opacity: 0.8 }), g, -0.2, H - 0.005, 0.003); kotak(0.06, 0.02, 0.004, M("#d8c87a", 0.6, { transparent: true, opacity: 0.8 }), g, 0.2, H - 0.005, 0.003);
    const xm = new T3.MeshBasicMaterial({ map: kv(64, 96, (c) => { c.strokeStyle = "#d8281e"; c.lineWidth = 9; c.beginPath(); c.moveTo(8, 10); c.lineTo(56, 86); c.moveTo(56, 10); c.lineTo(8, 86); c.stroke(); }), transparent: true });
    for (let i = 0; i < 7; i++) { const m = mk(new T3.PlaneGeometry(0.06, 0.11), xm, g, -W / 2 + (45 + i * 69) / 512 * W, H - (147 / 276) * H, 0.003); m.castShadow = false; m.visible = false; coret.push(m); }
    g.userData.setCoret = (n) => coret.forEach((m, i) => (m.visible = i < n)); return g;
  };

  // ======================= SET: KOS PUTRA =======================
  window.SetKampung = window.SetKampung || {};
  SetKampung.kos = function (scene, asal, o) {
    o = o || {}; if (o.warung && !o.namaTabung) o.namaTabung = ["UDIN", "KMR 2", "AGUS", "RIKO"];   // v5: tabung Riko paling ujung, mepet tembok warung
    const G = new T3.Group(); G.position.copy(asal); scene.add(G);
    const cat = M("#e8dcc0", 0.92), catBawah = M("#7aa0b8", 0.85), keramik = M("#ffffff", 0.35, { map: kv(256, 256, (c, w, h) => { c.fillStyle = "#e8e4dc"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b8b0a4"; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, [6, 6]) });
    const kayu = M("#7a5232", 0.65), genteng = M("#b8522e", 0.8), semen = M("#a8a49c", 0.95);
    const HD = 2.8, DZ = 3.2;   // tinggi dinding, kedalaman kamar (z −3,2..0)
    // lantai teras & kamar
    kotak(17, 0.12, DZ + 1.8, keramik, G, 1.5, 0.06 - 0.12, -DZ / 2 + 0.9).receiveShadow = true;
    kotak(17, 0.12, 0.12, semen, G, 1.5, -0.0, 1.85);
    // halaman semen + jalan aspal + seberang
    kotak(19, 0.1, 5, semen, G, 1.5, -0.11, 4.4);
    kotak(160, 0.1, 5, M("#4a4a4e", 0.9), G, 1.5, -0.12, 9.4);
    kotak(160, 0.1, 6, M("#8aa860", 0.95), G, 1.5, -0.13, 15);
    for (let i = -32; i < 34; i++) kotak(1.2, 0.012, 0.12, M("#e8e4d8", 0.6), G, i * 2.4, -0.065, 9.4);
    // dinding belakang & sekat kamar
    kotak(17, HD, 0.15, cat, G, 1.5, HD / 2, -DZ - 0.07);
    for (const x of o.warung ? [-7, -3, 0, 3, 6] : [-7, -3, 0, 3, 6, 10]) kotak(0.15, HD, DZ, cat, G, x, HD / 2, -DZ / 2);
    // dinding depan per kamar (pintu + jendela) — kamar 2 bisa dipotong
    const depan = {};
    const dindingDepan = (x0, x1, no, pintuDi) => {
      const D = new T3.Group(); G.add(D); const cx = (x0 + x1) / 2, w = x1 - x0, pw = 0.85, px = x0 + (pintuDi || 0.75);
      const seg = (a, b, y0, y1, m) => kotak(b - a, y1 - y0, 0.14, m || cat, D, (a + b) / 2, (y0 + y1) / 2, 0);
      seg(x0, px - pw / 2, 1.0, HD); seg(x0, px - pw / 2, 0, 1.0, catBawah);
      seg(px + pw / 2, x1, 2.0, HD); seg(px + pw / 2, x1, 0, 0.9, catBawah); seg(px - pw / 2, px + pw / 2, 2.1, HD);
      // jendela (kanan pintu)
      const jx0 = px + pw / 2 + 0.35, jx1 = x1 - 0.3; seg(px + pw / 2, jx0, 0.9, 2.0); seg(jx1, x1, 0.9, 2.0);
      const kaca = M("#bcd8e8", 0.08, { metalness: 0.2, transparent: true, opacity: 0.35 }); kotak(jx1 - jx0, 1.1, 0.02, kaca, D, (jx0 + jx1) / 2, 1.45, 0).castShadow = false;
      for (const x of [jx0, (jx0 + jx1) / 2, jx1]) kotak(0.05, 1.1, 0.08, kayu, D, x, 1.45, 0); kotak(jx1 - jx0, 0.05, 0.08, kayu, D, (jx0 + jx1) / 2, 0.9, 0); kotak(jx1 - jx0, 0.05, 0.08, kayu, D, (jx0 + jx1) / 2, 2.0, 0);
      // kusen + daun pintu (terbuka ke dalam)
      kotak(0.06, 2.1, 0.16, kayu, D, px - pw / 2, 1.05, 0); kotak(0.06, 2.1, 0.16, kayu, D, px + pw / 2, 1.05, 0); kotak(pw, 0.06, 0.16, kayu, D, px, 2.1, 0);
      const daun = new T3.Group(); daun.position.set(px - pw / 2 + 0.03, 0, -0.04); D.add(daun); kotak(pw - 0.06, 2.04, 0.04, M("#8a5a34", 0.6), daun, (pw - 0.06) / 2, 1.02, 0);
      daun.rotation.y = o.tutupPintu && o.tutupPintu.includes(no) ? 0 : 1.75;
      // nomor kamar
      const nt = kv(128, 128, (c, w2, h2) => { c.fillStyle = "#1a3a6a"; c.beginPath(); c.arc(64, 64, 60, 0, P * 2); c.fill(); teks(c, String(no), 64, 68, 78, "#fff"); });
      const nm = mk(new T3.CircleGeometry(0.09, 24), M("#ffffff", 0.5, { map: nt }), D, px, 2.32, 0.075); nm.castShadow = false;
      D.position.z = 0; depan[no] = { grup: D, daun, pintu: new V(asal.x + px, 0, asal.z), jendela: new V(asal.x + (jx0 + jx1) / 2, 1.45, asal.z) }; return D;
    };
    dindingDepan(-7, -3, 1); dindingDepan(-3, 0, 2, 0.7); dindingDepan(0, 3, 3, 0.7); dindingDepan(3, 6, 4);
    // plafon kamar + atap teras + genteng
    kotak(17, 0.06, DZ, M("#f2ece0", 0.9), G, 1.5, HD, -DZ / 2);
    kotak(17.4, 0.08, 2.0, M("#f2ece0", 0.9), G, 1.5, HD, 0.95);
    for (const x of [-6.9, -3, 0, 3, 6, 9.9]) mk(new T3.CylinderGeometry(0.07, 0.07, HD, 12), M("#f2f2ee", 0.6), G, x, HD / 2, 1.8);
    const atap = kotak(17.6, 0.08, DZ + 2.6, genteng, G, 1.5, HD + 0.55, -DZ / 2 + 0.6); atap.rotation.x = -0.32;
    kotak(17.6, 0.25, 0.1, M("#f2f2ee", 0.6), G, 1.5, HD + 0.12, 1.92);
    // papan nama kos
    const pk = kv(1024, 256, (c, w, h) => { c.fillStyle = "#f4efe2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1a3a6a"; c.lineWidth = 14; c.strokeRect(8, 8, w - 16, h - 16); teks(c, "KOS PUTRA", w / 2, h * 0.38, 96, "#1a3a6a"); teks(c, "MENERIMA KOS · Hub. Ibu Kos", w / 2, h * 0.75, 44, "#c8281e", "center", "800"); });
    const papan = new T3.Group(); papan.position.set(-8.6, 0, 6.6); G.add(papan); mk(new T3.PlaneGeometry(1.8, 0.45), M("#ffffff", 0.6, { map: pk, side: T3.DoubleSide }), papan, 0, 1.9, 0); for (const x of [-0.8, 0.8]) mk(new T3.CylinderGeometry(0.03, 0.03, 2.0, 8), M("#555", 0.4, { metalness: 0.6 }), papan, x, 1.0, -0.01);
    // pagar besi rendah + gerbang
    for (let x = -9; x <= 12; x += 0.25) if (x < -1.2 || x > 1.2) mk(new T3.CylinderGeometry(0.012, 0.012, 1.0, 6), M("#2a3a5a", 0.4, { metalness: 0.6 }), G, x, 0.5, 6.85);
    for (const y of [0.15, 0.95]) { kotak(7.8, 0.04, 0.04, M("#2a3a5a", 0.4, { metalness: 0.6 }), G, -5.1, y, 6.85); kotak(10.8, 0.04, 0.04, M("#2a3a5a", 0.4, { metalness: 0.6 }), G, 6.6, y, 6.85); }

    // ---------- interior kamar 2 ("dia"): x −3..0, z −3,2..0 ----------
    const K2 = new T3.Group(); G.add(K2);
    const kasur = PR.kasur({ lebar: 1.0, panjang: 1.95, tebal: 0.16 }); kasur.position.set(-2.4, 0, -2.15); kasur.rotation.y = P / 2; K2.add(kasur);
    const bantalK = PR.bantal(); bantalK.position.set(-2.4 - 0.7, 0.16, -2.15); bantalK.rotation.y = P / 2; K2.add(bantalK);
    // tikar/karpet kecil
    kotak(1.1, 0.01, 0.8, M("#c8504a", 0.95), K2, -1.2, 0.005, -1.3);
    // poster (motor balap fiktif + band fiktif)
    const poster = (w, h, fn, x, y, z, ry) => { const p = mk(new T3.PlaneGeometry(w, h), M("#ffffff", 0.7, { map: kv(256, Math.round(256 * h / w), fn) }), K2, x, y, z); p.rotation.y = ry || 0; p.castShadow = false; return p; };
    poster(0.6, 0.85, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#1a1a3a"); g2.addColorStop(1, "#c8281e"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "#ffd21a"; c.beginPath(); c.ellipse(w * 0.3, h * 0.66, 34, 34, 0, 0, P * 2); c.ellipse(w * 0.74, h * 0.66, 34, 34, 0, 0, P * 2); c.fill(); c.fillStyle = "#f4f4f4"; c.fillRect(w * 0.28, h * 0.52, w * 0.46, 26); teks(c, "SPEED", w / 2, h * 0.18, 52, "#fff"); }, -2.0, 1.65, -DZ + 0.01);
    poster(0.5, 0.7, (c, w, h) => { c.fillStyle = "#141414"; c.fillRect(0, 0, w, h); teks(c, "SUARA", w / 2, h * 0.2, 46, "#e8e4d8"); teks(c, "KAMPUNG", w / 2, h * 0.32, 40, "#e8403a"); c.fillStyle = "#e8e4d8"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(40 + i * 58, h * 0.66, 18, 0, P * 2); c.fill(); c.fillRect(28 + i * 58, h * 0.66 + 14, 24, 70); } }, -1.2, 1.7, -DZ + 0.01);
    // jam dinding + gantungan baju + tas + meja kecil + rak
    const jam = PR.jamDinding({ jam: 4, menit: 0 }); jam.position.set(-0.6, 2.2, -DZ + 0.03); K2.add(jam);
    const gantung = new T3.Group(); gantung.position.set(-0.12, 0, -1.6); gantung.rotation.y = -P / 2; K2.add(gantung);
    kotak(0.9, 0.04, 0.04, kayu, gantung, 0, 1.8, 0); for (let i = 0; i < 4; i++) mk(new T3.CylinderGeometry(0.008, 0.008, 0.08, 6), kayu, gantung, -0.33 + i * 0.22, 1.76, 0.04).rotation.x = P / 2;
    [["#e8e4dc", -0.33], ["#2a4a7a", -0.11], ["#c8281e", 0.11]].forEach(([w, x]) => { const k = kotak(0.32, 0.5, 0.02, M(w, 0.9), gantung, x, 1.48, 0.06); k.rotation.z = (acak(x * 10, 1) - 0.5) * 0.1; });
    const tas = new T3.Group(); tas.position.set(-0.45, 0, -0.55); K2.add(tas); kotak(0.3, 0.38, 0.16, M("#1a2a4a", 0.7), tas, 0, 0.19, 0); kotak(0.22, 0.14, 0.04, M("#2a3a6a", 0.7), tas, 0, 0.14, 0.09);
    const mejaK = new T3.Group(); mejaK.position.set(-0.7, 0, -2.75); K2.add(mejaK); kotak(0.8, 0.03, 0.45, kayu, mejaK, 0, 0.32, 0); for (const [x, z] of [[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.18], [0.36, 0.18]]) kotak(0.03, 0.32, 0.03, kayu, mejaK, x, 0.16, z);
    [["#3a8ad8", -0.25], ["#e8a03a", -0.18], ["#5aa84a", -0.11]].forEach(([w, x]) => kotak(0.05, 0.22, 0.16, M(w, 0.7), mejaK, x, 0.445, 0));
    const hpm = PR.hp ? PR.hp({}) : null; if (hpm) { hpm.position.set(0.15, 0.34, 0.02); hpm.rotation.x = -P / 2; mejaK.add(hpm); }
    // lemari plastik 3 laci, gitar bersandar, kipas kecil, baju & kaus kaki di lantai, gelas kopi
    const lemari = new T3.Group(); lemari.position.set(-0.35, 0, -2.85); K2.add(lemari); kotak(0.45, 0.85, 0.4, M("#e8f0f4", 0.4), lemari, 0, 0.425, 0);
    ["#5aa8e8", "#ffd21a", "#e8607a"].forEach((w, i) => { kotak(0.4, 0.22, 0.02, M(w, 0.35, { transparent: true, opacity: 0.85 }), lemari, 0, 0.16 + i * 0.27, 0.205); kotak(0.12, 0.025, 0.02, M("#ffffff", 0.4), lemari, 0, 0.22 + i * 0.27, 0.22); });
    const gitar = new T3.Group(); gitar.position.set(-2.85, 0, -0.9); gitar.rotation.set(0.0, P / 2, -0.22); K2.add(gitar);
    const bodi = mk(new T3.CylinderGeometry(0.2, 0.2, 0.09, 24), M("#c87a3a", 0.35), gitar, 0, 0.22, 0); bodi.rotation.x = P / 2; bodi.scale.set(1, 1, 1.25);
    const bodi2 = mk(new T3.CylinderGeometry(0.15, 0.15, 0.09, 24), M("#c87a3a", 0.35), gitar, 0, 0.5, 0); bodi2.rotation.x = P / 2;
    mk(new T3.CircleGeometry(0.055, 20), M("#141414", 0.6), gitar, 0, 0.42, 0.046); kotak(0.05, 0.5, 0.03, M("#3a2214", 0.5), gitar, 0, 0.88, 0); kotak(0.08, 0.14, 0.03, M("#3a2214", 0.5), gitar, 0, 1.18, 0);
    const kipas = new T3.Group(); kipas.position.set(-0.4, 0, -1.9); kipas.rotation.y = -1.9; K2.add(kipas); mk(new T3.CylinderGeometry(0.11, 0.13, 0.04, 18), M("#3a8ad8", 0.5), kipas, 0, 0.02, 0); mk(new T3.CylinderGeometry(0.015, 0.015, 0.32, 8), M("#e8e8e8", 0.4), kipas, 0, 0.2, 0);
    mk(new T3.TorusGeometry(0.16, 0.008, 6, 28), M("#3a8ad8", 0.5), kipas, 0, 0.5, 0.02); mk(new T3.CylinderGeometry(0.05, 0.05, 0.06, 12), M("#3a8ad8", 0.5), kipas, 0, 0.5, -0.02).rotation.x = P / 2;
    [[-1.6, -0.5, "#e8e4dc", 0.4], [-1.9, -0.8, "#2a2a30", 1.2], [-0.9, -0.9, "#5a7a3a", 2.4]].forEach(([x, z, w, ry]) => { const b = kotak(0.36, 0.025, 0.3, M(w, 0.95), K2, x, 0.013, z); b.rotation.y = ry; });
    const gls = mk(new T3.CylinderGeometry(0.035, 0.03, 0.09, 14), M("#f4f2ea", 0.4), K2, -1.75, 0.045, -2.75);
    // lampu neon kamar
    kotak(0.6, 0.04, 0.06, M("#ffffff", 0.3, { emissive: lin("#ffffff"), emissiveIntensity: 1.2 }), K2, -1.5, HD - 0.05, -1.6);
    const lampuK = new T3.PointLight(0xfff4e0, 0.9, 6, 2); lampuK.position.set(-1.5, HD - 0.3, -1.6); K2.add(lampuK);

    // ---------- kamar 3 (Riko), berantakan, dilihat lewat pintu ----------
    const K3 = new T3.Group(); G.add(K3);
    const kasur3 = PR.kasur({ lebar: 1.0, panjang: 1.95, tebal: 0.14 }); kasur3.position.set(2.0, 0, -2.2); kasur3.rotation.y = P / 2; K3.add(kasur3);
    for (let i = 0; i < 7; i++) { const b = kotak(0.28 + acak(i, 21) * 0.2, 0.03, 0.22, M(["#c8281e", "#e8e4dc", "#2a2a30", "#3a8ad8"][i % 4], 0.95), K3, 0.6 + acak(i, 22) * 1.8, 0.02 + i * 0.002, -1.2 - acak(i, 23) * 1.6); b.rotation.y = acak(i, 24) * 3; }
    for (let i = 0; i < 5; i++) { const bm = kotak(0.12, 0.03, 0.12, M("#e8d8a0", 0.6), K3, 1.2 + acak(i, 31) * 1.2, 0.016, -0.6 - acak(i, 32) * 1.0); bm.rotation.y = acak(i, 33) * 3; }   // bungkus mi
    const lampu3 = new T3.PointLight(0xfff4e0, 0.6, 5, 2); lampu3.position.set(1.5, HD - 0.3, -1.6); K3.add(lampu3);

    // ---------- dapur bersama: x 6..10, setengah terbuka ke teras ----------
    const DP = new T3.Group(); G.add(DP);
    kotak(4.0, 0.9, 0.14, catBawah, DP, 8, 0.45, 0);   // dinding depan setengah (konter)
    if (!o.warung) kotak(0.15, HD, DZ, cat, DP, 10, HD / 2, -DZ / 2);
    else {   // v5: tembok dapur–warung berjendela loket (z −1,15..−0,25, y 1,05..2,0): panci warung ngebul terlihat dari dapur (petunjuk a)
      const J0 = -1.15, J1 = -0.25, Y0 = 1.05, Y1 = 2.0;
      kotak(0.15, HD, J0 + DZ, cat, DP, 10, HD / 2, (-DZ + J0) / 2); kotak(0.15, HD, -J1, cat, DP, 10, HD / 2, J1 / 2);
      kotak(0.15, Y0, J1 - J0, cat, DP, 10, Y0 / 2, (J0 + J1) / 2); kotak(0.15, HD - Y1, J1 - J0, cat, DP, 10, (HD + Y1) / 2, (J0 + J1) / 2);
      for (const z of [J0, J1]) kotak(0.2, Y1 - Y0 + 0.08, 0.06, kayu, DP, 10, (Y0 + Y1) / 2, z); for (const y of [Y0, Y1]) kotak(0.2, 0.06, J1 - J0 + 0.06, kayu, DP, 10, y, (J0 + J1) / 2);
      for (let i = 1; i < 5; i++) mk(new T3.CylinderGeometry(0.008, 0.008, Y1 - Y0, 6), M("#3a3a40", 0.4, { metalness: 0.7 }), DP, 10, (Y0 + Y1) / 2, J0 + (J1 - J0) * i / 5);   // teralis
    }
    // meja beton berkeramik sepanjang dinding belakang
    const mejaY = 0.8; kotak(3.7, 0.08, 0.6, keramik, DP, 8, mejaY - 0.04, -DZ + 0.32);     for (const x of [6.3, 8.0, 9.7]) kotak(0.08, mejaY - 0.08, 0.56, M("#d8d0c4", 0.9), DP, x, (mejaY - 0.08) / 2, -DZ + 0.32);
    // ubin dinding dapur
    mk(new T3.PlaneGeometry(3.7, 0.7), M("#ffffff", 0.3, { map: kv(256, 64, (c, w, h) => { c.fillStyle = "#cfe6ee"; c.fillRect(0, 0, w, h); c.strokeStyle = "#9ab8c4"; c.lineWidth = 3; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16, h); c.stroke(); } for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(0, j * 16); c.lineTo(w, j * 16); c.stroke(); } }, [3, 1]) }), DP, 8, mejaY + 0.35, -DZ + 0.005).castShadow = false;
    // 3 kompor + 4 tabung berlabel
    const kompor = [], tabung = [], NAMA = o.namaTabung || ["UDIN", "RIKO", "KMR 2", "AGUS"];
    [6.75, 7.65, 8.55].forEach((x, i) => { const k = PR.komporGas({ warna: ["#2a2a2e", "#8a1e1a", "#2a3a5a"][i] }); k.position.set(x, mejaY, -DZ + 0.34); DP.add(k); kompor.push(k); });
    NAMA.forEach((n, i) => { const t = PR.tabungMelon({ label: n }); t.position.set(6.55 + i * 0.85, 0, -DZ + 0.36); t.rotation.y = 0.15 * (i - 1.5); DP.add(t); tabung.push(t); });
    // selang tabung → kompor (lengkung tipis)
    kompor.forEach((k, i) => { const tb = tabung[Math.min(i + 1, tabung.length - 1)], a = new V(tb.position.x, tb.userData.puncak, tb.position.z + 0.02), b = new V(k.position.x - 0.17, mejaY + 0.04, k.position.z);
      const c = new T3.CatmullRomCurve3([a, new V(a.x, a.y + 0.08, a.z + 0.12), new V((a.x + b.x) / 2, mejaY - 0.14, -DZ + 0.45), new V(b.x - 0.04, b.y - 0.02, b.z + 0.1), b]); mk(new T3.TubeGeometry(c, 30, 0.008, 6), M("#d8281e", 0.5), DP); });
    // rak piring, galon, kalender, jam dapur, jendela
    const rak = new T3.Group(); rak.position.set(9.5, mejaY, -DZ + 0.3); DP.add(rak); for (let i = 0; i < 5; i++) mk(new T3.CylinderGeometry(0.1, 0.1, 0.012, 20), M("#f4f4f0", 0.3), rak, 0, 0.12 + i * 0.002, 0).rotation.x = 1.3 - i * 0.04;
    const galon = new T3.Group(); galon.position.set(6.25, 0, -1.3); DP.add(galon); kotak(0.3, 0.9, 0.3, M("#f2f2ee", 0.4), galon, 0, 0.45, 0); mk(new T3.CylinderGeometry(0.13, 0.13, 0.42, 20), new T3.MeshPhysicalMaterial({ color: lin("#9ad0f0"), roughness: 0.05, transparent: true, opacity: 0.5 }), galon, 0, 1.12, 0);
    const kal = PR.kalender({ lebar: 0.5, bulan: "DESEMBER" }); kal.position.set(9.9, 1.25, -1.6); kal.rotation.y = -P / 2; DP.add(kal);
    const jamD = PR.jamDinding({ jam: 4, menit: 5 }); jamD.position.set(7.2, 2.15, -DZ + 0.02); DP.add(jamD);
    const lampuD = new T3.PointLight(0xfff4e0, 0.8, 6, 2); lampuD.position.set(8, HD - 0.3, -1.6); DP.add(lampuD);
    // coretan kalender (Riko beli gas): tanda merah, ditampilkan bertahap
    const coret = []; [3, 13].forEach((hari) => { const c2 = mk(new T3.PlaneGeometry(0.06, 0.06), new T3.MeshBasicMaterial({ map: kv(64, 64, (c) => { c.strokeStyle = "#d8281e"; c.lineWidth = 8; c.beginPath(); c.arc(32, 32, 24, 0, P * 2); c.stroke(); }), transparent: true }), kal, 0, 0, 0.012); const p = kal.userData.kotak(hari); c2.position.copy(p).setZ(0.013); c2.scale.setScalar(kal.userData.cw / 0.06); coret.push(c2); });

    // ---------- lorong: sandal, jemuran kecil, panci berselimut (akhir) ----------
    [[-5.6, 0.4], [-1.9, 0.5], [1.5, 0.4], [4.4, 0.45]].forEach(([x, z], i) => { for (let s = 0; s < 2; s++) { const sd = kotak(0.1, 0.018, 0.25, M(["#2a8ad8", "#e8403a", "#141414", "#5aa84a"][i], 0.6), G, x + s * 0.13, 0.01, z); sd.rotation.y = 0.2 * (acak(i, s) - 0.5); } });
    const lorongPanci = new T3.Group(); G.add(lorongPanci); lorongPanci.visible = false;
    [[-5.0, 0.6], [1.0, 0.6], [4.0, 0.6], [8.0, 0.55]].forEach(([x, z], i) => { const pc = PR.panciNasi(); pc.position.set(x, 0, z); lorongPanci.add(pc); const sl = PR.selimutPanci({ lebar: 0.62, motif: [null, (c, w, h) => { c.fillStyle = "#e8a03a"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8281e"; for (let y = 0; y < h; y += 48) c.fillRect(0, y, w, 16); }, (c, w, h) => { c.fillStyle = "#5aa84a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (let i2 = 0; i2 < 60; i2++) { c.beginPath(); c.arc(acak(i2, 41) * w, acak(i2, 42) * h, 10, 0, P * 2); c.fill(); } }, (c, w, h) => { c.fillStyle = "#c84a8a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 10; for (let i2 = -h; i2 < w; i2 += 40) { c.beginPath(); c.moveTo(i2, 0); c.lineTo(i2 + h, h); c.stroke(); } }][i] || undefined }); sl.position.set(x, 0, z); lorongPanci.add(sl); sl.userData.set(1, new V(0, 0, 0), { r: 0.14, h: 0.2 }); });

    // ---------- lapak agen gas di seberang jalan (z ≈ 13) ----------
    const LP = new T3.Group(); LP.position.set(-2.5, 0, 13.2); LP.rotation.y = P; G.add(LP);
    kotak(4.4, 0.1, 2.6, semen, LP, 0, 0.05, 0);
    kotak(4.4, 2.6, 0.12, M("#f2e6c8", 0.9), LP, 0, 1.3, -1.3); for (const sx of [1, -1]) kotak(0.12, 2.6, 2.6, M("#f2e6c8", 0.9), LP, sx * 2.2, 1.3, 0);
    const atapL = kotak(4.8, 0.06, 3.2, M("#2a6ab8", 0.6), LP, 0, 2.75, 0.2); atapL.rotation.x = 0.08;
    const pl = kv(1024, 256, (c, w, h) => { c.fillStyle = "#1f7a3a"; c.fillRect(0, 0, w, h); teks(c, "AGEN GAS LPG", w / 2, h * 0.4, 110, "#fff"); teks(c, "3 KG · 12 KG · ANTAR", w / 2, h * 0.8, 50, "#ffd21a", "center", "800"); });
    mk(new T3.PlaneGeometry(3.6, 0.9), M("#ffffff", 0.6, { map: pl }), LP, 0, 3.2, 1.25);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const t = PR.tabungMelon(); t.position.set(-1.7 + i * 0.32, r * 0.47, -0.9 + (r % 2) * 0.1); t.scale.setScalar(0.98); LP.add(t); }
    for (let i = 0; i < 5; i++) { const t = PR.tabungMelon(); t.position.set(0.5 + i * 0.33, 0.1, 0.6); LP.add(t); }
    const jualSel = new T3.Group(); jualSel.visible = false; LP.add(jualSel);
    const warnaS = ["#3a7ac8", "#e8a03a", "#5aa84a", "#c84a8a", "#c8281e", "#8a5ac8"];
    for (let i = 0; i < 9; i++) kotak(0.6, 0.07, 0.42, M(warnaS[i % 6], 0.95), jualSel, 1.3, 0.12 + i * 0.075, -0.6).rotation.y = (acak(i, 51) - 0.5) * 0.2;
    for (let i = 0; i < 7; i++) kotak(0.6, 0.07, 0.42, M(warnaS[(i + 3) % 6], 0.95), jualSel, 0.55, 0.12 + i * 0.075, -0.65).rotation.y = (acak(i, 52) - 0.5) * 0.2;
    const ps = kv(512, 256, (c, w, h) => { c.fillStyle = "#fffdf2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8281e"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12); teks(c, "SELIMUT PANCI", w / 2, h * 0.36, 58, "#c8281e"); teks(c, "Rp25.000", w / 2, h * 0.72, 72, "#141414"); });
    const papanS = new T3.Group(); papanS.position.set(1.0, 0, 0.9); jualSel.add(papanS); mk(new T3.PlaneGeometry(0.9, 0.45), M("#ffffff", 0.6, { map: ps, side: T3.DoubleSide }), papanS, 0, 1.15, 0); kotak(0.04, 1.0, 0.04, kayu, papanS, 0, 0.5, -0.01);

    // ---------- lingkungan sekitar (agar latar tak kosong/putus): tanah rumput luas + gunung jauh, rumah tetangga, pohon ----------
    if (o.lingkungan !== false && SetKampung.latarJauh) {
      const LJ = SetKampung.latarJauh(G).grup; LJ.position.y = -0.1;   // tanah rumput di bawah semua lantai set
      LJ.traverse((m) => { if (m.isMesh && m.material && m.material.flatShading && m.material.fog === false) { if (m.material.emissiveIntensity > 0) m.visible = false; else { m.material.flatShading = false; m.material.needsUpdate = true; } } });   // lapis gunung pucat bergerigi disembunyikan
      const RK = SetKampung.rumahKampung, WR = [["#e8c86a", "#d8b058"], ["#9ac8e8", "#84b4d8"], ["#f0a8a0", "#e0948c"], ["#b8e0a0", "#a4cc8c"], ["#f4efe2", "#e4dccc"], ["#e8b0d8", "#d89cc8"]], AT = ["#b8502a", "#7a8a9a", "#a83a2a", "#5a6a7a"];
      // kiri & kanan kos (menghadap jalan), belakang kos, seberang jalan (menghadap kos)
      [[-13.6, -0.6, 0], [-20.4, -0.2, 0], [-27.2, -0.8, 0], [16.4, -0.5, 0], [23.2, -0.9, 0], [30, -0.4, 0], [-9, -9.5, 0], [-2, -10, 0], [5, -9.6, 0], [12, -10.2, 0],
        [-11.5, 20.6, P], [-18.3, 20.8, P], [-25.1, 20.4, P], [4.2, 20.6, P], [11, 20.9, P], [17.8, 20.5, P], [24.6, 20.8, P]].forEach(([x, z, ry], i) => RK(G, x, z, ry, WR[i % WR.length], { atap: AT[i % AT.length], kanopi: ["#3a8ac8", "#d8a03a", "#5aa84a"][i % 3] }));
      [[-10.2, 4.6, 6.5], [13.4, 4.2, 7], [-4.2, 19.0, 6], [7.6, 18.6, 6.8], [-16.5, 17.2, 7.2], [19.5, 16.8, 6.4], [-6, -6.4, 7.5], [9, -6.8, 7], [2.5, -7.2, 6.2], [-17, 4.5, 6.8], [26, 4.8, 7.4]].forEach(([x, z, h], i) => { if (!(o.warung && x > 10 && x < 15 && z < 7)) SetKampung.kelapa(G, x, z, h, 0.08 + 0.05 * (i % 3)); });   // o.warung: halaman warung bersih
      [[-9.6, 2.6], [12.6, 2.4], [-1.2, 18.3], [9.8, 18.0], [-15.6, 4.0], [20, 3.8]].forEach(([x, z]) => { if (!(o.warung && x > 10 && x < 15 && z < 7)) SetKampung.pisang(G, x, z); });
      [[-9.2, 6.4], [-11, 6.2], [12.6, 6.4], [14.4, 6.2], [-6.8, 18.2], [2.2, 18.1], [-13.5, 18.0], [14.6, 18.2], [-3.6, -4.2], [6.5, -4.4]].forEach(([x, z], i) => SetKampung.semak(G, x, z, 0.8 + 0.3 * (i % 2)));
      for (let x = -40; x <= 44; x += 0.25) if (x < -9 || x > 12) mk(new T3.CylinderGeometry(0.012, 0.012, 1.0, 6), M("#2a3a5a", 0.4, { metalness: 0.6 }), G, x, 0.5, 6.85);   // pagar besi menerus ke tetangga
      for (const y of [0.15, 0.95]) { kotak(31, 0.04, 0.04, M("#2a3a5a", 0.4, { metalness: 0.6 }), G, -24.5, y, 6.85); kotak(32, 0.04, 0.04, M("#2a3a5a", 0.4, { metalness: 0.6 }), G, 28, y, 6.85); }
      kotak(70, 0.1, 1.2, M("#b8b4ac", 0.95), G, -43, -0.1, 6.3); kotak(70, 0.1, 1.2, M("#b8b4ac", 0.95), G, 46, -0.1, 6.3);   // trotoar semen di luar halaman kos
    }


    // ---------- (opsi o.warung, Selimut v5) warung nasi Bu Kos menempel di balik dinding dapur (x 10..14,2) + selang cabang curian ----------
    // Selang dari tabung RIKO (paling ujung) lewat di belakang lemari bumbu, menembus tembok x=10, berakhir di kompor besar warung (warung tak punya tabung sendiri).
    let WR = null, lemariB = null, jalurSelang = null, uapW = null, selangM = null, pbW = null, KMW = null; const LM0 = new V(9.6, 0, -1.8);
    if (o.warung) {
      WR = new T3.Group(); G.add(WR); const ky = M("#9a6236", 0.6), seng = M("#8a98a6", 0.5, { metalness: 0.3 }), catW = M("#f0d8a8", 0.9);
      kotak(4.2, 0.12, 4.1, semen, WR, 12.15, -0.05, -1.25);
      kotak(4.2, HD, 0.15, catW, WR, 12.15, HD / 2, -3.27); kotak(0.15, HD, 4.1, catW, WR, 14.2, HD / 2, -1.25); kotak(0.15, HD, 0.8, cat, WR, 10.0, HD / 2, 0.4);
      const at = kotak(4.6, 0.05, 4.8, seng, WR, 12.15, HD + 0.2, -1.0); at.rotation.x = -0.12;
      // etalase depan: meja kayu + lemari kaca berisi lauk
      kotak(3.2, 0.85, 0.5, ky, WR, 12.2, 0.425, 0.45); kotak(3.3, 0.05, 0.6, M("#6e4426", 0.6), WR, 12.2, 0.87, 0.45);
      const kc = M("#cfe6ea", 0.05, { transparent: true, opacity: 0.3 }); kotak(1.8, 0.45, 0.42, kc, WR, 12.5, 1.12, 0.45).castShadow = false;
      [["#c8501e", 11.85], ["#e8c84a", 12.25], ["#5a8a3a", 12.65], ["#8a3a1e", 13.05]].forEach(([w, x]) => { mk(new T3.CylinderGeometry(0.15, 0.11, 0.07, 18), M("#f4f2ea", 0.4), WR, x, 0.94, 0.45); mk(new T3.SphereGeometry(0.11, 14, 8, 0, P * 2, 0, P / 2), M(w, 0.7), WR, x, 0.96, 0.45).scale.y = 0.45; });
      mk(new T3.CylinderGeometry(0.2, 0.16, 0.32, 20), M("#c8a060", 0.8), WR, 11.05, 1.03, 0.45);   // bakul nasi
      const pw = kv(1024, 256, (c, w, h) => { c.fillStyle = "#b8281e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffd21a"; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); teks(c, "WARUNG NASI", w / 2, h * 0.42, 104, "#ffd21a"); teks(c, "BU KOS · murah meriah", w / 2, h * 0.78, 50, "#fff", "center", "800"); });
      mk(new T3.PlaneGeometry(2.8, 0.7), M("#ffffff", 0.6, { map: pw }), WR, 12.15, HD - 0.15, 0.86).castShadow = false;
      // dapur warung: meja beton berubin + kompor mawar besar + dandang, tepat di balik jendela loket (z −1,1..−0,1)
      const MZ0 = -1.1, MZ1 = -0.1, MY = 0.72, mz = (MZ0 + MZ1) / 2;
      const ubinW = (rep) => M("#ffffff", 0.3, { map: kv(128, 128, (c, w, h) => { c.fillStyle = "#e8743a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f6e6d0"; c.lineWidth = 5; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } }, rep) });
      kotak(0.72, MY, MZ1 - MZ0, M("#b8b0a4", 0.9), WR, 10.44, MY / 2, mz);
      mk(new T3.PlaneGeometry(MZ1 - MZ0, MY - 0.06), ubinW([4, 3]), WR, 10.805, (MY - 0.06) / 2, mz).rotation.y = P / 2;   // muka meja berubin oranye
      kotak(0.76, 0.05, MZ1 - MZ0 + 0.04, M("#d8d4cc", 0.5), WR, 10.44, MY + 0.025, mz);
      for (const [w, h, y, z, r] of [[1.6, 0.31, MY + 0.2, mz - 0.1, [6, 1]], [0.35, 0.9, MY + 0.5, -1.325, [1, 3]], [0.35, 0.9, MY + 0.5, -0.075, [1, 3]]]) mk(new T3.PlaneGeometry(w, h), ubinW(r), WR, 10.081, y, z).rotation.y = P / 2;   // ubin dinding di balik kompor (sisi warung), mengelilingi loket
      const jelaga = mk(new T3.PlaneGeometry(0.9, 0.55), new T3.MeshBasicMaterial({ map: kv(128, 192, (c, w, h) => { const g2 = c.createRadialGradient(w / 2, h * 0.75, 6, w / 2, h * 0.6, w * 0.7); g2.addColorStop(0, "rgba(30,24,20,.55)"); g2.addColorStop(1, "rgba(30,24,20,0)"); c.fillStyle = g2; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }), WR, 10.084, MY + 1.58, mz); jelaga.rotation.y = P / 2; jelaga.castShadow = false;   // bekas jelaga
      // kompor mawar: tungku besi 3 kaki + burner bunga + keran kuningan
      const KM = new T3.Group(); KM.position.set(10.42, MY + 0.05, mz + 0.05); WR.add(KM); const besi = M("#2a2624", 0.6, { metalness: 0.5 }), kuning = M("#c8a03a", 0.3, { metalness: 0.75 });
      mk(new T3.TorusGeometry(0.2, 0.018, 8, 28), besi, KM, 0, 0.26, 0).rotation.x = P / 2;
      for (let i = 0; i < 3; i++) { const a = i / 3 * P * 2 + 0.5, kk = kotak(0.03, 0.27, 0.03, besi, KM, Math.cos(a) * 0.2, 0.135, Math.sin(a) * 0.2); kk.rotation.y = -a; const dg = kotak(0.1, 0.03, 0.025, besi, KM, Math.cos(a) * 0.15, 0.285, Math.sin(a) * 0.15); dg.rotation.y = -a; }
      mk(new T3.CylinderGeometry(0.075, 0.09, 0.07, 18), M("#4a4440", 0.5, { metalness: 0.6 }), KM, 0, 0.06, 0);
      mk(new T3.CylinderGeometry(0.06, 0.06, 0.02, 18), M("#141210", 0.6), KM, 0, 0.1, 0);
      const pipa = mk(new T3.CylinderGeometry(0.014, 0.014, 0.26, 8), kuning, KM, 0, 0.05, -0.15); pipa.rotation.x = P / 2;
      mk(new T3.CylinderGeometry(0.03, 0.03, 0.04, 10), kuning, KM, 0, 0.05, -0.27).rotation.x = P / 2; kotak(0.07, 0.02, 0.015, M("#d8281e", 0.5), KM, 0, 0.08, -0.27);
      const apiMW = new T3.MeshBasicMaterial({ color: new T3.Color(0.5, 0.75, 2.8), transparent: true, opacity: 0.85, blending: T3.AdditiveBlending, depthWrite: false });
      const apiUjung = new T3.MeshBasicMaterial({ color: new T3.Color(2.4, 1.1, 0.25), transparent: true, opacity: 0.6, blending: T3.AdditiveBlending, depthWrite: false });
      const lidahW = []; for (let i = 0; i < 22; i++) { const a = i / 22 * P * 2, l = new T3.Mesh(new T3.ConeGeometry(0.016, 0.12, 6), i % 3 ? apiMW : apiUjung); l.position.set(Math.cos(a) * 0.065, 0.17, Math.sin(a) * 0.065); l.rotation.z = -Math.cos(a) * 0.4; l.rotation.x = Math.sin(a) * 0.4; KM.add(l); lidahW.push(l); }
      const pijarW = new T3.PointLight(0xff9a4a, 0.7, 2.2, 2); pijarW.position.set(0, 0.2, 0); KM.add(pijarW);
      const pb = PR.panciNasi(); pb.scale.setScalar(2.1); pb.position.set(KM.position.x, KM.position.y + 0.275, KM.position.z); WR.add(pb); pb.userData.setIsi(1);
      const tp = pb.position.clone(); pbW = pb; KMW = KM;
      uapW = { pos: tp.clone().add(new V(0, 0.36, 0)), lidah: lidahW };
      // perabot warung: wajan & sotil tergantung, rak bumbu, karung beras, ember, tumpukan piring, galon
      const wajan = new T3.Group(); wajan.position.set(10.1, MY + 0.85, -1.75); wajan.rotation.y = P / 2; WR.add(wajan);
      const wj = mk(new T3.CylinderGeometry(0.19, 0.13, 0.06, 22, 1, true), M("#2a2624", 0.45, { metalness: 0.6, side: T3.DoubleSide }), wajan, 0, 0, 0.035); wj.rotation.x = P / 2;   // wajan menggantung, cekung menghadap ke luar
      mk(new T3.CircleGeometry(0.13, 22), M("#1e1c1c", 0.5, { metalness: 0.5 }), wajan, 0, 0, 0.005);
      kotak(0.03, 0.03, 0.12, kayu, wajan, 0, 0.21, 0.04).rotation.x = -0.4;
      kotak(0.05, 0.4, 0.01, M("#b8bcc0", 0.3, { metalness: 0.8 }), WR, 10.09, MY + 0.95, mz + 0.55).rotation.x = 0.1;
      const rakW = new T3.Group(); rakW.position.set(10.2, MY + 0.62, mz + 0.45); WR.add(rakW); kotak(0.2, 0.02, 0.4, kayu, rakW, 0, 0, 0);
      [["#c8281e", -0.13], ["#e8c84a", -0.04], ["#5a8a3a", 0.05], ["#8a3a1e", 0.14]].forEach(([w, z]) => mk(new T3.CylinderGeometry(0.035, 0.035, 0.1, 10), M(w, 0.5), rakW, 0, 0.06, z));
      const karung = mk(new T3.CylinderGeometry(0.2, 0.24, 0.55, 14), M("#e8e0c8", 0.95), WR, 10.45, 0.27, -2.75); karung.scale.z = 0.75;
      mk(new T3.CylinderGeometry(0.15, 0.12, 0.28, 16), M("#3a8ad8", 0.5), WR, 10.9, 0.14, -2.85);
      [12.9, 13.4].forEach((x) => { mk(new T3.CylinderGeometry(0.3, 0.3, 0.02, 20), M("#f4f4f0", 0.3), WR, x, 0.9, -3.0).rotation.x = 1.25; });
      kotak(1.4, 0.04, 0.5, kayu, WR, 13.1, 0.75, -2.95); for (const x of [12.45, 13.75]) kotak(0.04, 0.75, 0.45, kayu, WR, x, 0.375, -2.95);
      for (let i = 0; i < 6; i++) mk(new T3.CylinderGeometry(0.11, 0.08, 0.015, 18), M("#f4f2ea", 0.35), WR, 12.6, 0.78 + i * 0.016, -2.95);
      const lw = new T3.PointLight(0xffd8a0, 0.9, 6, 2); lw.position.set(12.2, HD - 0.3, -1.2); WR.add(lw); WR.userData.lampu = lw;
      if (window.SuasanaWaktu) SuasanaWaktu.lampu(G, new V(12.15, HD - 0.05, 0.75), { warna: "#ffc070", kuat: 1.2, jarak: 6, r: 0.05, haloUk: 0.7 });
      // lemari bumbu (bisa digeser +z) menutupi lubang selang di tembok dapur
      lemariB = new T3.Group(); lemariB.position.copy(LM0); DP.add(lemariB); kotak(0.5, 0.9, 0.5, M("#8a5a34", 0.6), lemariB, 0, 0.45, 0);
      for (const y of [0.25, 0.65]) { kotak(0.44, 0.34, 0.02, M("#a8744a", 0.55), lemariB, 0, y, -0.26).rotation.y = 0; }
      [["#c8281e", -0.12], ["#e8c84a", 0.0], ["#5a8a3a", 0.12]].forEach(([w, x]) => mk(new T3.CylinderGeometry(0.04, 0.04, 0.12, 10), M(w, 0.5), lemariB, x, 0.96, 0));
      lemariB.rotation.y = P / 2;
      // lubang di tembok (sisi dapur & sisi warung)
      const lub = new T3.MeshBasicMaterial({ color: 0x120c08 }); [[9.915, -P / 2], [10.085, P / 2]].forEach(([x, ry]) => { const d = mk(new T3.CircleGeometry(0.055, 18), lub, DP, x, 0.2, -1.8); d.rotation.y = ry; d.castShadow = false; });
      // selang cabang: tabung RIKO -> lantai -> celah lemari/tembok -> lubang -> kompor besar
      const tR = tabung[tabung.length - 1], ta = new V(tR.position.x + 0.04, tR.userData.puncak - 0.02, tR.position.z + 0.06), inlet = KM.position.clone().add(new V(0, 0.05, -0.3));
      // sisi warung: keluar lubang -> merayap di kaki tembok -> naik di sisi meja -> keran kompor mawar
      jalurSelang = new T3.CatmullRomCurve3([ta, new V(ta.x + 0.15, 0.25, ta.z + 0.2), new V(9.55, 0.04, -2.45), new V(9.9, 0.04, -2.15), new V(9.9, 0.18, -1.85), new V(10.0, 0.2, -1.8), new V(10.16, 0.14, -1.76),
        new V(10.2, 0.03, -1.6), new V(10.24, 0.03, -1.3), new V(10.5, 0.04, -1.16), new V(10.52, MY * 0.5, -1.125), new V(10.5, MY + 0.06, -1.12), new V(10.44, MY + 0.07, -1.0), inlet]);
      selangM = mk(new T3.TubeGeometry(jalurSelang, 140, 0.009, 6), M("#d8281e", 0.5), DP); selangM.castShadow = false;
      mk(new T3.CylinderGeometry(0.018, 0.018, 0.06, 8), M("#c8a03a", 0.3, { metalness: 0.7 }), DP, ta.x, ta.y + 0.01, ta.z).rotation.z = P / 2;   // sambungan T kuningan
    }

    // ---------- titik ----------
    const lw = (obj, v) => { obj.updateMatrixWorld(true); return obj.localToWorld(v.clone()); };
    G.updateMatrixWorld(true);
    const titik = {
      kasur: lw(G, new V(-2.0, 0.16, -2.1)), kamar2: lw(G, new V(-1.5, 0, -1.6)), pintuK2: depan[2].pintu.clone(), pintuK3: depan[3].pintu.clone(), jendelaK2: depan[2].jendela.clone(),
      dapur: lw(G, new V(8, 0, -1.5)), lapak: lw(LP, new V(0, 0, 1.6)), jalan: lw(G, new V(0, 0, 9.4)), gerbang: lw(G, new V(0, 0, 6.85)), lorong: lw(G, new V(0, 0, 0.9)), papanKos: lw(papan, new V(0, 1.9, 0)),
      kompor: (i) => lw(kompor[i], kompor[i].userData.titikPanci.clone()), warungDepan: lw(G, new V(12.2, 0, 1.4)), warungDalam: lw(G, new V(12.2, 0, -0.2)), komporWarung: uapW ? lw(G, uapW.pos) : null, lubang: lw(G, new V(9.92, 0.2, -1.8)), tabung: (i) => tabung[i], kalender: lw(kal, new V(0, 0.25, 0.02)), jamDapur: lw(jamD, new V(0, 0, 0.02)), jamKamar: lw(jam, new V(0, 0, 0.02))
    };
    const potong = (on) => { depan[2].grup.visible = !on; };
    return {
      grup: G, titik, depan, kompor, tabung, K2, K3, DP, LP, mejaY,
      setPotong: potong, warung: WR, lemari: lemariB, lemariK2: lemari, selangCabang: selangM, panciWarung: pbW, komporMawar: KMW, jalurSelang: jalurSelang ? (u) => lw(G, jalurSelang.getPoint(u)) : null,
      setLemari: (k) => { if (lemariB) lemariB.position.set(LM0.x, 0, LM0.z + 0.7 * k); },   // 0 = menutup lubang, 1 = digeser 0,7 m
      setJualSelimut: (on) => { jualSel.visible = !!on; }, setLorongPanci: (on) => { lorongPanci.visible = !!on; },
      setCoret: (n) => coret.forEach((c, i) => (c.visible = i < n)),
      setLampu: (a) => { lampuK.intensity = 0.9 * a; lampu3.intensity = 0.6 * a; lampuD.intensity = 0.8 * a; },
      update(t) { kompor.forEach((k) => k.userData.update(t)); if (uapW) uapW.lidah.forEach((l, i) => l.scale.set(1, 0.75 + 0.3 * Math.sin(t * 21 + i * 1.9), 1)); }
    };
  };
})();
