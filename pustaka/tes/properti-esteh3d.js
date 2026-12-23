// ==========================================================================
// PROPERTI-ESTEH3D.JS — properti & set "Menu Umpan" (pustaka bersama, 13 Des 2026). Pasang setelah properti3d.js, set-kampung3d.js, rincian3d.js.
//   Properti.papanMenu({ judul, baris:[[nama,harga],...], lebar }) -> papan kapur berkaki-sandar, menghadap +Z.
//        userData.set({ tulis: {i: 0..1}, hapus: {i: 0..1}, samar: {i: 0..1}, sorot: i|null, kedip: 0..1 })  tulis = baris ke-i tertulis sebagian (kiri→kanan); hapus = noda spons; samar = tulisan dikaburkan (rahasia)
//        userData.titikBaris(i) -> V lokal tengah baris (untuk tangan/kapur/kamera)
//   Properti.gelasEs(ukuran "kecil"|"sedang"|"jumbo", { isi 0..1 }) -> gelas plastik + teh + es batu + sedotan. userData.tinggi
//   Properti.kalengUang() -> kaleng uang. userData.isi(0..1) (lembaran + koin naik)
//   Properti.radioKecil() · Properti.karungGula({ harga, coret }) · Properti.dispenserTeh()
//   Properti.gerobakEs({ warna, teks, payung, menu }) -> gerobak es teh menghadap +Z (pembeli di +Z).
//        userData: { menu (papanMenu), kaleng, gelas: {kecil, sedang, jumbo} (Group pajang), rak, titik: { penjual (lokal, di belakang −Z), pembeli, atas } }
//   SetKampung.depanSekolah(scene, asal, o) -> jalan aspal sepanjang X (z 0), SD di utara (z −), deretan rumah/kios di selatan (z +).
//        titik: gerobakLaras (V), gerobakUcok (V), gerbang (V), seberang (V) · gerobak: { laras, ucok } · update(t)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const kotak = (w, h, d, m, p, x, y, z) => mk(new T3.BoxGeometry(w, h, d), m, p, x, y, z);
  const silinder = (r1, r2, h, m, p, x, y, z, seg) => mk(new T3.CylinderGeometry(r1, r2, h, seg || 20), m, p, x, y, z);
  const kv = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.userData = { c, x: c.getContext("2d") }; return t; };
  let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const PR = window.Properti;

  // ---------------- PAPAN MENU KAPUR ----------------
  function papanMenu(o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 0.62, H = W * 1.25, BAR = o.baris || [["KECIL", "3.000"], ["SEDANG", "5.500"], ["JUMBO", "6.000"]], JD = o.judul || "ES TEH";
    const PW = 640, PH = 800, tx = kv(PW, PH, () => {}), c = tx.userData.x;
    // noda kapur latar (tetap) digambar sekali ke kanvas cadangan
    const latar = document.createElement("canvas"); latar.width = PW; latar.height = PH; { const b = latar.getContext("2d"); b.fillStyle = "#23392f"; b.fillRect(0, 0, PW, PH);
      for (let i = 0; i < 70; i++) { b.fillStyle = `rgba(255,255,255,${0.015 + rnd() * 0.035})`; b.beginPath(); b.ellipse(rnd() * PW, rnd() * PH, 30 + rnd() * 110, 10 + rnd() * 30, rnd() * P, 0, P * 2); b.fill(); } }
    const y0 = 285, dy = 165, kapur = "#f4f1e4";
    const tulisBaris = (i, k) => { if (k <= 0) return; const [n, h] = BAR[i], y = y0 + i * dy; c.save(); c.beginPath(); c.rect(0, y - 70, 40 + (PW - 60) * k, 140); c.clip();
      c.font = "900 66px 'Comic Sans MS','Segoe Print',Arial"; c.fillStyle = kapur; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText(n, 52, y); c.textAlign = "right"; c.fillText(h, PW - 46, y);
      c.strokeStyle = "rgba(244,241,228,.35)"; c.lineWidth = 4; c.setLineDash([6, 14]); c.beginPath(); c.moveTo(52 + c.measureText(n).width * 0 + 250, y + 6); c.lineTo(PW - 240, y + 6); c.stroke(); c.setLineDash([]); c.restore(); };
    let kunci = "";
    function set(s) {
      s = s || {}; const k = JSON.stringify(s); if (k === kunci) return; kunci = k; c.drawImage(latar, 0, 0);
      c.font = "900 104px 'Comic Sans MS','Segoe Print',Arial"; c.fillStyle = "#ffd84a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(JD, PW / 2, 118);
      c.strokeStyle = "rgba(255,216,74,.7)"; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 178); c.quadraticCurveTo(PW / 2, 196, PW - 150, 176); c.stroke();
      BAR.forEach((_, i) => { const tl = s.tulis && s.tulis[i] != null ? s.tulis[i] : 1, sm = s.samar && s.samar[i] ? s.samar[i] : 0;
        if (sm > 0) { c.save(); c.filter = `blur(${Math.round(4 + 20 * sm)}px)`; tulisBaris(i, tl); c.restore(); } else tulisBaris(i, tl);   // samar: tulisan baris dirahasiakan (kabur), 0..1
        const hp = s.hapus && s.hapus[i]; if (hp > 0) { const y = y0 + i * dy; c.save(); c.beginPath(); c.rect(0, y - 74, 30 + (PW - 40) * hp, 148); c.clip(); c.fillStyle = "#2a4136"; c.fillRect(0, y - 74, PW, 148);
          for (let j = 0; j < 10; j++) { c.fillStyle = "rgba(244,241,228,.07)"; c.beginPath(); c.ellipse(40 + j * 60, y + (j % 3 - 1) * 18, 70, 34, 0.3, 0, P * 2); c.fill(); } c.restore(); }
        if (s.sorot === i) { const y = y0 + i * dy, a = 0.55 + 0.45 * (s.kedip == null ? 1 : s.kedip); c.strokeStyle = `rgba(255,216,74,${a})`; c.lineWidth = 9; c.beginPath(); c.ellipse(PW / 2, y, PW / 2 - 18, 70, 0, 0, P * 2); c.stroke(); } });
      tx.needsUpdate = true;
    }
    set({});
    const ky = M("#8a5a32", 0.6);
    mk(new T3.PlaneGeometry(W, H), new T3.MeshStandardMaterial({ map: tx, roughness: 0.95 }), g, 0, H / 2, 0.012).castShadow = false;
    kotak(W, H, 0.02, M("#1e2e26", 0.9), g, 0, H / 2, 0);
    for (const s of [-1, 1]) { kotak(0.035, H + 0.04, 0.035, ky, g, s * (W / 2 + 0.01), H / 2, 0.006); kotak(W + 0.06, 0.035, 0.035, ky, g, 0, H / 2 + s * (H / 2 + 0.005), 0.006); }
    kotak(W * 0.7, 0.02, 0.04, ky, g, 0, -0.005, 0.03);   // talang kapur
    for (let i = 0; i < 2; i++) { const k = silinder(0.006, 0.006, 0.05, M(i ? "#ffd84a" : "#f4f1e4", 0.9), g, -0.1 + i * 0.08, 0.012, 0.035, 8); k.rotation.z = P / 2; }
    g.userData = { set, W, H, titikBaris: (i) => new V(0, H - (y0 + i * dy) / PH * H, 0.02) };
    return g;
  }

  // ---------------- GELAS ES TEH ----------------
  const UK = { kecil: [0.034, 0.028, 0.1], sedang: [0.041, 0.031, 0.135], jumbo: [0.05, 0.035, 0.185] };
  function gelasEs(uk, o) {
    o = o || {}; const g = new T3.Group(), [rA, rB, h] = UK[uk || "sedang"], isi = o.isi == null ? 0.92 : o.isi;
    const plastik = new T3.MeshStandardMaterial({ color: lin("#eef6f8"), roughness: 0.12, transparent: true, opacity: 0.1, side: T3.DoubleSide, depthWrite: false });
    const gl = mk(new T3.CylinderGeometry(rA, rB, h, 28, 1, true), plastik, g, 0, h / 2, 0); gl.castShadow = false;
    mk(new T3.TorusGeometry(rA, 0.0025, 6, 28), M("#ffffff", 0.3), g, 0, h, 0).rotation.x = P / 2;
    const hi = h * isi, rI = rB + (rA - rB) * isi; silinder(rI * 0.96, rB * 0.95, hi, M("#c86a10", 0.35, { emissive: lin("#7a3400"), emissiveIntensity: 0.55 }), g, 0, hi / 2 + 0.002, 0, 24);
    const es = M("#f4fbff", 0.1, { transparent: true, opacity: 0.75 }); for (let i = 0; i < (uk === "jumbo" ? 5 : uk === "sedang" ? 4 : 3); i++) { const b = kotak(rA * 0.62, rA * 0.55, rA * 0.6, es, g, (rnd() - 0.5) * rA * 0.8, hi - rA * 0.35 - (i % 2) * rA * 0.3, (rnd() - 0.5) * rA * 0.8); b.rotation.set(rnd(), rnd(), rnd()); }
    // tutup segel plastik + sedotan
    const sg = mk(new T3.CircleGeometry(rA, 28), new T3.MeshStandardMaterial({ color: lin("#ffffff"), roughness: 0.2, transparent: true, opacity: 0.45, side: T3.DoubleSide }), g, 0, h + 0.001, 0); sg.rotation.x = -P / 2; sg.castShadow = false;
    const sd = silinder(0.0045, 0.0045, h * 0.85, M(o.sedotan || "#e8402a", 0.5), g, rA * 0.3, h * 0.82, 0, 8); sd.rotation.z = -0.18;
    g.userData = { tinggi: h, r: rA, ukuran: uk }; return g;
  }

  // ---------------- KALENG UANG ----------------
  function kalengUang() {
    const g = new T3.Group(), R = 0.085, H = 0.13, kl = M("#c8ccd4", 0.3, { metalness: 0.75, side: T3.DoubleSide });
    mk(new T3.CylinderGeometry(R, R, H, 32, 1, true), kl, g, 0, H / 2, 0); silinder(R, R, 0.006, kl, g, 0, 0.003, 0, 32);
    const lb = kv(512, 128, (c, w, h) => { c.fillStyle = "#e8402a"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffd84a"; c.font = "900 62px Arial Black"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("KHONG GUAN", w / 2, h / 2 + 2); });
    mk(new T3.CylinderGeometry(R + 0.001, R + 0.001, H * 0.5, 32, 1, true), new T3.MeshStandardMaterial({ map: lb, roughness: 0.5 }), g, 0, H * 0.45, 0);
    mk(new T3.TorusGeometry(R, 0.004, 6, 32), kl, g, 0, H, 0).rotation.x = P / 2;
    const isiG = new T3.Group(); g.add(isiG); const W8 = ["#4a9ac8", "#e88a3a", "#7ac860", "#c8505a"];
    for (let i = 0; i < 14; i++) { const l = kotak(0.07, 0.003, 0.034, M(W8[i % 4], 0.8), isiG, (rnd() - 0.5) * 0.08, 0, (rnd() - 0.5) * 0.08); l.rotation.set((rnd() - 0.5) * 0.6, rnd() * P, (rnd() - 0.5) * 0.6); l.userData.y = i / 14; }
    for (let i = 0; i < 10; i++) { const k = silinder(0.012, 0.012, 0.003, M(i % 3 ? "#d8b040" : "#c8ccd4", 0.3, { metalness: 0.8 }), isiG, (rnd() - 0.5) * 0.1, 0, (rnd() - 0.5) * 0.1, 14); k.rotation.set((rnd() - 0.5) * 0.8, 0, (rnd() - 0.5) * 0.8); k.userData.y = rnd(); }
    function isi(a) { isiG.children.forEach((m) => { m.visible = m.userData.y <= a + 0.02; m.position.y = 0.008 + m.userData.y * (H - 0.03); }); }
    isi(0.2); g.userData = { isi, R, H }; return g;
  }

  // ---------------- LAIN-LAIN ----------------
  function radioKecil() {
    const g = new T3.Group(), bd = M("#2a2a30", 0.5); kotak(0.26, 0.14, 0.08, bd, g, 0, 0.07, 0);
    const sp = M("#55555e", 0.7); for (const s of [-1, 1]) { const c = mk(new T3.CircleGeometry(0.042, 24), sp, g, s * 0.07, 0.07, 0.041); c.castShadow = false; }
    kotak(0.06, 0.025, 0.01, M("#9ad0a0", 0.3, { emissive: lin("#3a8a4a"), emissiveIntensity: 0.6 }), g, 0, 0.115, 0.04);
    const an = silinder(0.003, 0.003, 0.3, M("#c8ccd4", 0.3, { metalness: 0.8 }), g, 0.1, 0.27, -0.02, 6); an.rotation.z = -0.3;
    const pg = new T3.Mesh(new T3.TorusGeometry(0.07, 0.008, 6, 20, P), bd); pg.position.set(0, 0.14, 0); g.add(pg);
    g.userData.speaker = [new V(-0.07, 0.07, 0.05), new V(0.07, 0.07, 0.05)]; return g;
  }
  function karungGula(o) {
    o = o || {}; const g = new T3.Group(), tx = kv(512, 640, (c, w, h) => { c.fillStyle = "#f2ede0"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(160,150,130,.35)"; c.lineWidth = 3; for (let y = 0; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = "#2a5aa8"; c.font = "900 120px Arial Black"; c.textAlign = "center"; c.fillText("GULA", w / 2, 230); c.fillStyle = "#e8402a"; c.font = "900 56px Arial Black"; c.fillText("PASIR 1 KG", w / 2, 320); });
    const k = mk(new T3.SphereGeometry(1, 28, 20), new T3.MeshStandardMaterial({ map: tx, roughness: 0.95 }), g, 0, 0.17, 0); k.scale.set(0.15, 0.19, 0.1);
    const ik = silinder(0.03, 0.05, 0.08, M("#e8e2d0", 0.95), g, 0, 0.37, 0, 12);
    const lab = kv(400, 220, (c, w, h) => { c.fillStyle = "#fff8c8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#111"; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#111"; c.font = "900 78px Arial Black"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(o.harga || "14.000", w / 2, o.coret ? 62 : h / 2); if (o.coret) { c.strokeStyle = "#e8202a"; c.lineWidth = 12; c.beginPath(); c.moveTo(40, 66); c.lineTo(w - 40, 56); c.stroke(); c.fillStyle = "#e8202a"; c.fillText(o.coret, w / 2, 160); } });
    const l = mk(new T3.PlaneGeometry(0.17, 0.094), new T3.MeshStandardMaterial({ map: lab, roughness: 0.6, side: T3.DoubleSide }), g, 0.04, 0.24, 0.105); l.rotation.set(-0.15, 0, -0.12); l.castShadow = false;
    return g;
  }
  function dispenserTeh() {
    const g = new T3.Group(), R = 0.13, H = 0.34;
    mk(new T3.CylinderGeometry(R, R, H, 28, 1, true), new T3.MeshStandardMaterial({ color: lin("#f2f8fa"), roughness: 0.1, transparent: true, opacity: 0.3, side: T3.DoubleSide, depthWrite: false }), g, 0, H / 2 + 0.04, 0).castShadow = false;
    silinder(R * 0.96, R * 0.96, H * 0.8, M("#c86a10", 0.35, { emissive: lin("#7a3400"), emissiveIntensity: 0.55 }), g, 0, H * 0.4 + 0.045, 0, 28);
    for (let i = 0; i < 7; i++) { const b = kotak(0.05, 0.045, 0.05, M("#f4fbff", 0.1, { transparent: true, opacity: 0.7 }), g, (rnd() - 0.5) * 0.15, H * 0.75, (rnd() - 0.5) * 0.15); b.rotation.set(rnd(), rnd(), rnd()); }
    silinder(R + 0.01, R + 0.01, 0.04, M("#e8402a", 0.5), g, 0, H + 0.06, 0, 28); silinder(R + 0.005, R + 0.005, 0.04, M("#e8402a", 0.5), g, 0, 0.02, 0, 28);
    kotak(0.04, 0.03, 0.06, M("#e8402a", 0.5), g, 0, 0.07, R + 0.02);
    return g;
  }

  // ---------------- GEROBAK ES TEH ----------------
  function gerobakEs(o) {
    o = o || {}; const g = new T3.Group(), cat = M(o.warna || "#e8a82a", 0.55), ky = M("#9a6236", 0.6), tua = M("#5a3a22", 0.6);
    const L = 1.4, D = 0.5, T = 0.76;   // dangkal: penjual & pembeli bisa serah-terima di tengah meja
    kotak(L, 0.5, D, cat, g, 0, 0.5, 0); kotak(L + 0.08, 0.05, D + 0.1, ky, g, 0, T, 0.02);
    const pn = kv(768, 200, (c, w, h) => { c.fillStyle = o.warna || "#e8a82a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff8e0"; c.fillRect(30, 26, w - 60, h - 52); c.fillStyle = o.warnaTeks || "#c8201a"; c.font = "900 112px Arial Black"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.teks || "ES TEH", w / 2, h / 2 + 4, w - 100); });
    const pm = mk(new T3.PlaneGeometry(L * 0.82, 0.22), new T3.MeshStandardMaterial({ map: pn, roughness: 0.6 }), g, 0, 0.52, D / 2 + 0.003); pm.castShadow = false;
    for (const s of [-0.48, 0.48]) { mk(new T3.TorusGeometry(0.22, 0.04, 8, 22), M("#1c1a22", 0.7), g, s, 0.24, D / 2 + 0.06); for (let i = 0; i < 3; i++) { const j = silinder(0.012, 0.012, 0.42, M("#c8c4bc", 0.4), g, s, 0.24, D / 2 + 0.06, 5); j.rotation.z = (i * P) / 3; } }
    kotak(0.05, 0.27, 0.05, tua, g, 0, 0.13, -D / 2 + 0.05);   // kaki penahan
    for (const q of [-0.22, 0.22]) { const t = silinder(0.022, 0.022, 0.55, ky, g, -L / 2 - 0.25, 0.8, q, 8); t.rotation.z = P / 2; }
    // atas meja: dispenser, rak gelas, kaleng, menu
    const dsp = dispenserTeh(); dsp.position.set(-0.56, T + 0.025, -0.12); dsp.scale.setScalar(0.85); g.add(dsp);
    const tum = new T3.Group(); tum.position.set(0.25, T + 0.025, -0.15); g.add(tum); for (let i = 0; i < 6; i++) { const c = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.035, 0.18, 20, 1, true), new T3.MeshStandardMaterial({ color: lin("#f4fafc"), roughness: 0.15, transparent: true, opacity: 0.45, side: T3.DoubleSide, depthWrite: false })); c.position.y = 0.09 + i * 0.025; tum.add(c); }
    const rak = new T3.Group(); rak.position.set(0.02, T + 0.025, -0.06); g.add(rak);
    const gl = {}; [["kecil", -0.13], ["sedang", 0.0], ["jumbo", 0.15]].forEach(([u, x]) => { const q = gelasEs(u); q.position.set(x, 0, 0); rak.add(q); gl[u] = q; });
    const kal = kalengUang(); kal.position.set(0.47, T + 0.025, 0.02); g.add(kal);
    let menu = null; if (o.menu !== false) { menu = papanMenu(o.menuOpsi); const peti = new T3.Group(); peti.position.set(L / 2 + 0.5, 0, D / 2 - 0.05); peti.rotation.y = -0.2; g.add(peti); kotak(0.62, 0.36, 0.36, M("#b88a52", 0.8), peti, 0, 0.18, -0.08); for (const y of [0.08, 0.2, 0.31]) kotak(0.63, 0.03, 0.37, tua, peti, 0, y, -0.08);   // peti kayu penyangga papan
      menu.position.set(L / 2 + 0.5, 0.36, D / 2 - 0.05); menu.rotation.set(-0.08, -0.2, 0); menu.scale.setScalar(1.1); g.add(menu);
      const kk = kotak(0.03, 0.7, 0.03, ky, menu, 0, 0.32, -0.22); kk.rotation.x = 0.35; }
    // payung
    if (o.payung !== false) { const pw = o.payung || ["#e8402a", "#ffffff"], tiang = silinder(0.018, 0.018, 1.55, M("#d8d8dc", 0.3, { metalness: 0.6 }), g, -0.15, T + 0.78, -0.18, 8);
      const kn = new T3.Group(); kn.position.set(-0.15, T + 1.55, -0.18); g.add(kn); for (let i = 0; i < 8; i++) { const s = mk(new T3.ConeGeometry(1.05, 0.34, 3, 1, true, (i / 8) * P * 2, (P * 2) / 8), M(pw[i % 2], 0.7, { side: T3.DoubleSide }), kn, 0, 0, 0); s.castShadow = true; } }
    g.userData = { menu, kaleng: kal, gelas: gl, rak, dispenser: dsp, titik: { penjual: new V(0, 0, -D / 2 - 0.22), pembeli: new V(0, 0, D / 2 + 0.32), atas: new V(0, T + 0.03, 0) } };
    return g;
  }

  // ---------------- SET: DEPAN SEKOLAH ----------------
  function depanSekolah(scene, asal, o) {
    o = o || {}; const G = new T3.Group(); G.position.copy(asal); scene.add(G);
    // tanah & jalan aspal
    const tanah = kv(512, 512, (c, w, h) => { c.fillStyle = "#b8986a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = ["#a8885a", "#c8a87a", "#98784e"][i % 3]; c.globalAlpha = 0.45; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } c.globalAlpha = 1; }, [24, 18]);
    mk(new T3.PlaneGeometry(90, 70), new T3.MeshStandardMaterial({ map: tanah, roughness: 0.95 }), G, 0, -0.012, 0).rotation.x = -P / 2;
    const asp = kv(1024, 256, (c, w, h) => { c.fillStyle = "#4a4a52"; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
      c.fillStyle = "#f4f0e0"; for (let x = 10; x < w; x += 128) c.fillRect(x, h / 2 - 5, 70, 10); c.fillStyle = "#3e3e46"; for (let i = 0; i < 14; i++) { c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 40, 8 + rnd() * 14, 0, 0, P * 2); c.fill(); } c.globalAlpha = 1; }, [6, 1]);
    const jl = mk(new T3.PlaneGeometry(70, 4.6), new T3.MeshStandardMaterial({ map: asp, roughness: 0.92 }), G, 0, 0, 0); jl.rotation.x = -P / 2; jl.castShadow = false;
    const trot = M("#b8b2a8", 0.9), garis = M("#e8e2d0", 0.8);
    for (const s of [-1, 1]) { kotak(70, 0.12, 0.16, garis, G, 0, 0.06, s * 2.38); }
    if (window.Rincian) Rincian.paving(G, { x: 0, z: -3.35, lebar: 30, dalam: 1.8, bata: "#c8b49a" });
    // pagar sekolah + gerbang
    const hijau = M("#2a8a5a", 0.45, { metalness: 0.3 }), tembok = M("#f2ead8", 0.85), merah = M("#c83a2a", 0.7);
    const ZP = -4.3, gerbangX = o.gerbangX == null ? 1.6 : o.gerbangX;
    for (let x = -15; x <= 15; x += 2.5) { if (Math.abs(x - gerbangX) < 1.8) continue; kotak(0.32, 1.5, 0.32, tembok, G, x, 0.75, ZP); kotak(0.38, 0.08, 0.38, merah, G, x, 1.54, ZP); }
    kotak(30, 0.42, 0.22, tembok, G, 0, 0.21, ZP);
    for (let x = -15; x < 15; x += 0.18) { if (Math.abs(x - gerbangX) < 1.6) continue; silinder(0.012, 0.012, 1.05, hijau, G, x, 0.95, ZP, 6); }
    for (const y of [0.55, 1.4]) for (const [a, b] of [[-15, gerbangX - 1.6], [gerbangX + 1.6, 15]]) { const r = silinder(0.018, 0.018, b - a, hijau, G, (a + b) / 2, y, ZP, 6); r.rotation.z = P / 2; }
    for (const s of [-1, 1]) { kotak(0.45, 2.6, 0.45, tembok, G, gerbangX + s * 1.6, 1.3, ZP); kotak(0.5, 0.1, 0.5, merah, G, gerbangX + s * 1.6, 2.62, ZP); }
    const pnS = kv(1024, 220, (c, w, h) => { c.fillStyle = "#1f6a42"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffd84a"; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = "#fff"; c.font = "900 96px Arial Black"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.namaSekolah || "SD NEGERI 2", w / 2, h / 2 + 4); });
    kotak(3.6, 0.6, 0.08, [hijau, hijau, hijau, hijau, new T3.MeshStandardMaterial({ map: pnS, roughness: 0.6 }), hijau].map((m) => m), G, gerbangX, 2.95, ZP);
    for (const s of [-1, 1]) { const d = kotak(1.5, 1.2, 0.04, hijau, G, gerbangX + s * 0.78, 0.85, ZP - 0.4 + 0.35); d.rotation.y = s * 1.1; d.position.x = gerbangX + s * 1.2; }
    // halaman + gedung sekolah
    mk(new T3.PlaneGeometry(30, 9), M("#c8b88a", 0.95), G, 0, 0.001, -9).rotation.x = -P / 2;
    const GZ = -12.5; kotak(26, 3.2, 3, tembok, G, 0, 1.6, GZ); kotak(26.6, 0.4, 3.6, M("#c8582a", 0.7), G, 0, 3.3, GZ + 0.1);
    { const s = new T3.Shape(); s.moveTo(-13.6, 0); s.lineTo(13.6, 0); s.lineTo(12, 1.3); s.lineTo(-12, 1.3); s.lineTo(-13.6, 0); mk(new T3.ExtrudeGeometry(s, { depth: 3.8, bevelEnabled: false }), M("#b84a2a", 0.75), G, 0, 3.4, GZ - 1.9); }   // atap limasan
    kotak(26.2, 0.5, 3.4, M("#2a8a5a", 0.6), G, 0, 0.25, GZ + 0.2);
    const kaca = M("#8ac8e0", 0.15, { metalness: 0.2 }), kus = M("#2a6a4a", 0.6);
    for (let i = 0; i < 8; i++) { const x = -11 + i * 3.15; if (i === 4) { kotak(1.2, 2.1, 0.06, M("#7a4a2a", 0.6), G, x, 1.3, GZ + 1.52); continue; } kotak(1.6, 1.2, 0.05, kaca, G, x, 1.85, GZ + 1.52); kotak(1.7, 0.08, 0.08, kus, G, x, 2.48, GZ + 1.55); kotak(1.7, 0.08, 0.08, kus, G, x, 1.22, GZ + 1.55); kotak(0.06, 1.2, 0.07, kus, G, x, 1.85, GZ + 1.55); }
    // tiang bendera
    silinder(0.04, 0.05, 6.5, M("#e8e8ec", 0.3, { metalness: 0.6 }), G, -3.2, 3.25, -8.2, 10); kotak(0.9, 0.3, 0.01, M("#e8202a", 0.7, { side: T3.DoubleSide }), G, -2.72, 6.15, -8.2); kotak(0.9, 0.3, 0.01, M("#ffffff", 0.7, { side: T3.DoubleSide }), G, -2.72, 5.85, -8.2);
    // pohon ketapang peneduh
    const pohon = (x, z, s) => { const p = new T3.Group(); p.position.set(x, 0, z); G.add(p); silinder(0.14 * s, 0.2 * s, 2.6 * s, M("#6a4a32", 0.9), p, 0, 1.3 * s, 0, 10);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const a = (i / 6) * P * 2 + j * 0.5, r = (1.3 - j * 0.35) * s; const d = mk(new T3.IcosahedronGeometry((0.85 - j * 0.15) * s, 1), M(["#3a8a34", "#4a9a3a", "#2f7a2e"][(i + j) % 3], 0.8, { flatShading: true }), p, Math.cos(a) * r, (2.7 + j * 0.55) * s, Math.sin(a) * r); d.scale.y = 0.55; } return p; };
    pohon(-5.6, -3.6, 1.15); pohon(8.5, -3.7, 1.0); pohon(-14, -6, 1.2); pohon(13, -7, 1.1);
    // sisi seberang (z +): kios & rumah
    const WR = [["#ff9a8a", "#c8402a"], ["#9ad0ff", "#2a6ab8"], ["#ffe07a", "#c88a1a"], ["#b8e09a", "#3a8a3a"], ["#f4c0e0", "#a84a8a"], ["#f2ead8", "#7a5a3a"]];
    for (let i = 0; i < 7; i++) { const x = -15 + i * 5, z = 6.2, [d, a] = WR[i % WR.length]; const r = new T3.Group(); r.position.set(x, 0, z); G.add(r);
      kotak(4.2, 2.8, 3, M(d, 0.85), r, 0, 1.4, 0); const at = kotak(4.6, 0.12, 1.6, M(a, 0.7), r, 0, 2.55, -1.95); at.rotation.x = 0.25;
      kotak(4.5, 0.6, 3.4, M("#8a3a2a", 0.75), r, 0, 3.05, 0); kotak(1.0, 2.0, 0.05, M("#6a4a2a", 0.6), r, -0.8, 1.0, -1.52); kotak(1.2, 0.9, 0.05, M("#cfe6f0", 0.2), r, 1.0, 1.5, -1.52);
      if (window.SuasanaWaktu) SuasanaWaktu.jendela(scene, new V(asal.x + x + 1.0, asal.y + 1.5, asal.z + z - 1.56), { lebar: 1.1, tinggi: 0.8, rotY: P }); }
    if (window.Rincian) { Rincian.tiang(G, -7, 3.0, 7); Rincian.tiang(G, 7, 3.0, 7); Rincian.kabel(G, new V(-7.6, 6.55, 3.0), new V(6.4, 6.55, 3.0), 0.45); Rincian.kabel(G, new V(-6.4, 6.55, 3.0), new V(7.6, 6.55, 3.0), 0.5);
      Rincian.rumput(G, Array.from({ length: 60 }, (_, i) => [-15 + i * 0.5, -4.6 + (rnd() - 0.5) * 0.2, 1]), { tinggi: 0.3 }); Rincian.rumput(G, Array.from({ length: 50 }, (_, i) => [-15 + i * 0.6, 3.1 + rnd() * 0.5, 1]), { tinggi: 0.28 }); }
    // lampu jalan
    if (window.SuasanaWaktu) { SuasanaWaktu.lampu(scene, new V(asal.x - 7, asal.y + 5.4, asal.z + 2.6), { kuat: 2.2, jarak: 9 }); SuasanaWaktu.lampu(scene, new V(asal.x + 7, asal.y + 5.4, asal.z + 2.6), { kuat: 2.2, jarak: 9 }); }
    // awan
    const awM = new T3.MeshBasicMaterial({ color: new T3.Color(1.15, 1.15, 1.15), fog: false }); (window.AWAN_MAT = window.AWAN_MAT || []).push(awM); const AW = [];
    [[-25, 24, -70, 1.6], [10, 28, -80, 2.1], [35, 22, -65, 1.4], [-5, 26, 70, 1.8]].forEach(([x, y, z, s]) => { const a = new T3.Group(); a.position.set(x, y, z); G.add(a); AW.push([a, x]); [[0, 0, 3], [2.6, -0.4, 2.2], [-2.6, -0.4, 2.4], [1, 1.2, 2.2]].forEach(([p, q, r]) => { const m = new T3.Mesh(new T3.SphereGeometry(r * s, 14, 10), awM); m.position.set(p * s, q * s, 0); a.add(m); }); });
    // gerobak
    const GL = gerobakEs({ warna: "#f0b42a", teks: "ES TEH", payung: ["#e8402a", "#fff6e0"] }); GL.position.set(o.larasX == null ? -1.6 : o.larasX, 0, -2.85); G.add(GL);
    const GU = gerobakEs({ warna: "#2a8ad8", teks: "ES TEH UCOK", warnaTeks: "#1a4a8a", payung: ["#2a8ad8", "#ffd84a"], menuOpsi: { baris: [["KECIL", "3.000"], ["JUMBO", "6.000"]] } }); GU.position.set(o.ucokX == null ? 2.6 : o.ucokX, 0, 3.15); GU.rotation.y = P; G.add(GU);
    const rad = radioKecil(); rad.position.set(-0.35, 0.785, 0.12); rad.rotation.y = 0.2; GU.add(rad); GU.userData.radio = rad;   // duduk di atas meja (T 0,76 + tebal 0,025)
    const W0 = (v) => G.localToWorld(v.clone());
    G.updateMatrixWorld(true);
    return { grup: G, gerobak: { laras: GL, ucok: GU },
      titik: { gerobakLaras: W0(GL.position), gerobakUcok: W0(GU.position), gerbang: W0(new V(gerbangX, 0, ZP + 0.6)), penjualLaras: GL.localToWorld(GL.userData.titik.penjual.clone()), pembeliLaras: GL.localToWorld(GL.userData.titik.pembeli.clone()),
        penjualUcok: GU.localToWorld(GU.userData.titik.penjual.clone()), pembeliUcok: GU.localToWorld(GU.userData.titik.pembeli.clone()) },
      update(t) { AW.forEach(([a, x]) => (a.position.x = x + t * 0.35)); } };
  }

  Object.assign(PR, { papanMenu, gelasEs, kalengUang, radioKecil, karungGula, dispenserTeh, gerobakEs });
  if (window.SetKampung) SetKampung.depanSekolah = depanSekolah;
})();
