/* PROPERTI "TELUR NGAMBANG" (17 Des 2026)
   PropTelur.telur(o)            -> Mesh telur ayam ras (asal di tengah; sumbu +Y = ujung TUMPUL). o.warna, o.s (skala), o.kotor
   PropTelur.pose(e, mode, y0)   -> atur telur: "rebah" (tidur di dasar), "berdiri" (tegak, lancip di bawah), "miring", "ngambang" (mengapung, tumpul di atas)
   PropTelur.tray(o)             -> nampan karton 6x5 (asal di dasar). o.isi: jumlah telur (0..30), o.lancipBawah (susunan "terbalik")
   PropTelur.tumpukTray(n, o)    -> tumpukan n nampan berisi
   PropTelur.rak(o)              -> rak kayu dua bagian kiri/kanan + papan "KANAN: HARI INI"
   PropTelur.terpal(o)           -> bilik terpal biru (3 sisi) di belakang lapak; o.buka 0..1 (sisi depan tersibak)
   PropTelur.tong()              -> tong sampah plastik hijau
   PropTelur.akuarium(o)         -> akuarium bekas bersekat: { grup, air(h 0..1), luber(k), slot: { kiri, kanan } (titik dasar dunia-lokal), dalam: grup isi, W, D, H }
   PropTelur.krat()              -> peti kayu telur (berisi tumpukan nampan), asal di dasar
   PropTelur.jeriken(o)          -> jeriken air biru
   PropTelur.buku(mode)          -> buku pesanan terbuka: "kosong" | "coret" (KUSNO dicoret) | "bagas" (coret + 1.000 BUTIR — BAGAS)
   PropTelur.pecah()             -> telur retak + isi keruh menetes (asal di tengah telur)
   PropTelur.penampang(o)        -> penampang telur raksasa: { grup, rongga(k 0..1), pori(k) } untuk dunia penjelas
   PropTelur.papan(teks, o)      -> papan kecil bertulisan (asal di dasar tiang) */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 71; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

  // ---------- TELUR: profil lathe (tinggi 0,058 m, jari-jari 0,0215 m), ujung tumpul di +Y ----------
  const TINGGI = 0.058, JARI = 0.0215;
  const profil = (() => { const pts = []; const n = 44;   // sampel sudut: ujung lancip & tumpul tetap mulus (tak bersegi)
    for (let i = 0; i <= n; i++) { const th = P * i / n, u = -Math.cos(th), y = u * TINGGI / 2;   // i=0 lancip (bawah), i=n tumpul (atas)
      const r = JARI * Math.sin(th) * (1 + 0.16 * u); pts.push(new T3.Vector2(i === 0 || i === n ? 0 : Math.max(r, 1e-4), y)); }
    return pts; })();
  const gTelur = new T3.LatheGeometry(profil, 28);
  const txKulit = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(150,100,60,${0.03 + rnd() * 0.06})`; c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.6, 0, P * 2); c.fill(); } });
  const MAT_TELUR = {};
  const matTelur = (warna) => MAT_TELUR[warna] || (MAT_TELUR[warna] = mat(warna, 0.62, { map: txKulit }));
  function telur(o) { o = o || {}; const e = mk(gTelur, matTelur(o.warna || ["#c98f5a", "#d29a64", "#bf8550"][Math.floor(rnd() * 3)]), null); if (o.s) e.scale.setScalar(o.s); e.userData.telur = true; return e; }
  // pose: y0 = tinggi dasar (lantai/dasar air) dalam koordinat induk
  function pose(e, mode, y0, ex) {
    ex = ex || {}; const s = e.scale.y, yaw = ex.yaw || 0;
    if (mode === "rebah") { e.rotation.set(0, yaw, P / 2 + (ex.miring || 0.06)); e.position.y = y0 + JARI * s; }
    else if (mode === "berdiri") { e.rotation.set(ex.goyang || 0.08, yaw, 0); e.position.y = y0 + TINGGI / 2 * s; }      // lancip di bawah, tumpul di atas
    else if (mode === "miring") { e.rotation.set(0, yaw, P / 4); e.position.y = y0 + (JARI * 0.7 + TINGGI * 0.25) * s; }
    else if (mode === "ngambang") { e.rotation.set(0.25, yaw, 0.35); e.position.y = y0 - TINGGI * 0.18 * s; }            // y0 = permukaan air, tumpul menyembul
    else if (mode === "lancipBawah") { e.rotation.set(0, yaw, 0); e.position.y = y0 + TINGGI / 2 * s; }
    return e;
  }

  // ---------- NAMPAN KARTON 6x5 ----------
  const matKarton = mat("#c8bca8", 0.95), matKartonG = mat("#b4a892", 0.95);
  const gCekung = new T3.CylinderGeometry(0.022, 0.016, 0.03, 10, 1, true);
  function tray(o) {
    o = o || {}; const g = grup(null), S = 0.05, nX = 6, nZ = 5; const isi = o.isi == null ? 30 : o.isi;
    mk(new T3.BoxGeometry(S * nX + 0.012, 0.006, S * nZ + 0.012), matKarton, g, 0, 0.003, 0);
    let k = 0; const telurs = [];
    for (let iz = 0; iz < nZ; iz++) for (let ix = 0; ix < nX; ix++) {
      const x = (ix - (nX - 1) / 2) * S, z = (iz - (nZ - 1) / 2) * S;
      const c = mk(gCekung, matKartonG, g, x, 0.018, z, false); c.material.side = T3.DoubleSide;
      if (k < isi) { const e = telur(); e.position.set(x, 0.034, z); if (o.lancipBawah === false) e.rotation.set(P, 0, 0); else e.rotation.set(0, rnd() * P, 0); g.add(e); telurs.push(e); }
      k++;
    }
    for (let i = 0; i < 4; i++) { const t = mk(new T3.ConeGeometry(0.012, 0.03, 8), matKarton, g, ((i % 2) - 0.5) * S * 2, 0.02, (Math.floor(i / 2) - 0.5) * S * 2, false); }
    g.userData.telurs = telurs; g.userData.tinggi = 0.06; return g;
  }
  function tumpukTray(n, o) { const g = grup(null); for (let i = 0; i < n; i++) { const t = tray(o); t.position.y = i * 0.062; t.rotation.y = (rnd() - 0.5) * 0.06; g.add(t); } return g; }

  // ---------- PAPAN TULISAN KECIL ----------
  function papan(teks, o) {
    o = o || {}; const g = grup(null), W = o.w || 0.34, H = o.h || 0.14;
    const tx = kanvas(512, Math.round(512 * H / W), (c, w, h) => { c.fillStyle = o.dasar || "#f4efe0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3a2a1a"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = o.warna || "#c8281e"; c.font = `900 ${Math.round(h * 0.42)}px Arial Black, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; const L = teks.split("\n"); L.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * h * 0.42, w - 30)); });
    mk(new T3.BoxGeometry(W, H, 0.01), [mat("#6a4a2a"), mat("#6a4a2a"), mat("#6a4a2a"), mat("#6a4a2a"), mat("#ffffff", 0.8, { map: tx }), mat("#6a4a2a")], g, 0, (o.tiang || 0) + H / 2, 0);
    if (o.tiang) mk(new T3.BoxGeometry(0.02, o.tiang, 0.02), mat("#6a4a2a"), g, 0, o.tiang / 2, -0.01);
    return g;
  }

  // ---------- RAK KAYU KIRI / KANAN (dua susun) ----------
  function rak(o) {
    o = o || {}; const g = grup(null), kayu = mat("#9a6a3a", 0.75), kayuG = mat("#6e4826", 0.8), W = 0.72, D = 0.3;
    for (const sx of [-1, 0, 1]) mk(new T3.BoxGeometry(0.03, 0.5, D), kayuG, g, sx * W / 2, 0.25, 0);
    for (const y of [0.02, 0.25]) for (const sx of [-1, 1]) { mk(new T3.BoxGeometry(W / 2 - 0.03, 0.02, D), kayu, g, sx * W / 4, y, 0); const t = tray({ isi: o.isi == null ? 30 : o.isi }); t.scale.setScalar(1.06); t.position.set(sx * W / 4, y + 0.012, 0); g.add(t); }
    const pk = papan("KANAN:\nHARI INI", { w: 0.26, h: 0.13, warna: "#c8281e" }); pk.position.set(W / 4, 0.5, D / 2 + 0.01); g.add(pk);
    const pkr = papan("KIRI", { w: 0.18, h: 0.08, warna: "#2a6a3a" }); pkr.position.set(-W / 4, 0.5, D / 2 + 0.01); g.add(pkr);
    return g;
  }

  // ---------- BILIK TERPAL BIRU ----------
  const txTerpal = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#2a62b8"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { c.fillStyle = y % 8 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)"; c.fillRect(0, y, w, 2); } for (let x = 0; x < w; x += 4) { c.fillStyle = "rgba(0,0,0,.04)"; c.fillRect(x, 0, 2, h); }
    c.fillStyle = "#c8d4e8"; for (let x = 18; x < w; x += 64) { c.beginPath(); c.arc(x, 14, 6, 0, P * 2); c.fill(); } });
  function kainTerpal(W, H, kerut) { const geo = new T3.PlaneGeometry(W, H, 24, 12), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 9) * 0.025 * kerut + Math.sin(x * 23 + y * 3) * 0.006); } geo.computeVertexNormals(); return mk(geo, mat("#ffffff", 0.7, { map: txTerpal, side: T3.DoubleSide }), null); }
  function terpal(o) {
    o = o || {}; const g = grup(null), W = o.w || 1.3, D = o.d || 1.0, H = o.h || 1.75, tiang = mat("#6a5a4a", 0.8);
    for (const [x, z] of [[-W / 2, 0], [W / 2, 0], [-W / 2, -D], [W / 2, -D]]) mk(new T3.CylinderGeometry(0.02, 0.022, H + 0.05, 8), tiang, g, x, (H + 0.05) / 2, z);
    const bl = kainTerpal(W, H, 1); bl.position.set(0, H / 2, -D); g.add(bl);
    for (const sx of [-1, 1]) { const sp = kainTerpal(D, H, 0.8); sp.position.set(sx * W / 2, H / 2, -D / 2); sp.rotation.y = P / 2; g.add(sp); }
    // sisi depan: dua lembar, tersibak sesuai o.buka (0 tertutup)
    const depan = []; for (const sx of [-1, 1]) { const piv = grup(g, sx * W / 2, 0, 0); const d = kainTerpal(W / 2 + 0.04, H, 1.2); d.position.set(-sx * (W / 4 + 0.02), H / 2, 0); piv.add(d); depan.push([piv, sx]); }
    mk(new T3.BoxGeometry(W + 0.1, 0.03, 0.03), tiang, g, 0, H + 0.02, 0);
    const atur = (k) => depan.forEach(([piv, sx]) => (piv.rotation.y = sx * k * 1.45));
    atur(o.buka == null ? 0 : o.buka); g.userData.buka = atur;
    // titik pegangan tepi dalam lembar depan (dunia): sx -1 kiri / 1 kanan, y tinggi
    g.userData.tepi = (sx, y) => { const d = depan.find((x) => x[1] === sx)[0]; d.updateMatrixWorld(true); return d.localToWorld(new V(-sx * (W / 2 + 0.02), y, 0.02)); };
    return g;
  }

  // ---------- TONG SAMPAH ----------
  function tong() { const g = grup(null), m = mat("#2e8a4a", 0.5); const b = mk(new T3.CylinderGeometry(0.2, 0.17, 0.55, 24, 1, true), m, g, 0, 0.275, 0); b.material.side = T3.DoubleSide;
    mk(new T3.CylinderGeometry(0.17, 0.17, 0.01, 24), m, g, 0, 0.005, 0); mk(new T3.TorusGeometry(0.2, 0.012, 8, 32), mat("#246e3a", 0.5), g, 0, 0.55, 0).rotation.x = P / 2;
    for (let i = 0; i < 5; i++) { const e = telur(); e.position.set((rnd() - 0.5) * 0.16, 0.42 + rnd() * 0.05, (rnd() - 0.5) * 0.16); e.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); g.add(e); }
    // kantong kresek hitam: bola kusut (lipatan acak) + dua telinga simpul, mengilap seperti plastik
    const gks = new T3.SphereGeometry(0.1, 40, 24), pk = gks.attributes.position, vv = new V();
    for (let i = 0; i < pk.count; i++) { vv.fromBufferAttribute(pk, i); const n = 1 + 0.07 * Math.sin(vv.x * 90 + vv.y * 40) * Math.cos(vv.z * 85 - vv.y * 30) + 0.04 * Math.sin(vv.y * 160 + vv.x * 55); vv.multiplyScalar(n); pk.setXYZ(i, vv.x, vv.y, vv.z); }
    gks.computeVertexNormals(); const mKr = new T3.MeshStandardMaterial({ color: lin("#1c1d20"), roughness: 0.28, metalness: 0.1 });
    const ks = mk(gks, mKr, g, 0.01, 0.33, 0.0, false); ks.scale.set(1.25, 0.55, 1.1);
    const simpul = mk(new T3.SphereGeometry(0.018, 16, 10), mKr, g, 0.06, 0.375, -0.07, false); simpul.scale.set(1.3, 0.8, 1);   // simpul ikatan
    for (const sx of [-1, 1]) { const tl = mk(new T3.SphereGeometry(0.016, 14, 8), mKr, g, 0.06 + sx * 0.022, 0.385, -0.085, false); tl.scale.set(1.6, 0.45, 0.9); tl.rotation.z = sx * 0.5; }
    return g; }

  // ---------- AKUARIUM BEKAS BERSEKAT ----------
  function akuarium(o) {
    o = o || {}; const g = grup(null), W = o.w || 0.62, D = o.d || 0.34, H = o.h || 0.4, t = 0.006;
    const kaca = new T3.MeshStandardMaterial({ color: lin("#bfe0dc"), roughness: 0.12, metalness: 0, transparent: true, opacity: 0.07, side: T3.DoubleSide, depthWrite: false, envMapIntensity: 0 });
    const kacaSisi = (w, h, x, y, z, ry) => { const m = mk(new T3.PlaneGeometry(w, h), kaca, g, x, y, z, false); m.rotation.y = ry || 0; m.renderOrder = 3; return m; };
    kacaSisi(W, H, 0, H / 2, D / 2); kacaSisi(W, H, 0, H / 2, -D / 2); kacaSisi(D, H, -W / 2, H / 2, 0, P / 2); kacaSisi(D, H, W / 2, H / 2, 0, P / 2); const sekat = kacaSisi(D, H * 0.96, 0, H * 0.48, 0, P / 2);
    mk(new T3.BoxGeometry(W, t, D), new T3.MeshStandardMaterial({ color: lin("#d8e4e0"), roughness: 0.3, transparent: true, opacity: 0.5 }), g, 0, t / 2, 0, false);
    // bingkai plastik hitam (atas & bawah) + tepi tegak
    const bk = mat("#1e2226", 0.45);
    for (const y of [0.008, H - 0.008]) { mk(new T3.BoxGeometry(W + 0.02, 0.018, 0.02), bk, g, 0, y, D / 2); mk(new T3.BoxGeometry(W + 0.02, 0.018, 0.02), bk, g, 0, y, -D / 2); mk(new T3.BoxGeometry(0.02, 0.018, D + 0.02), bk, g, -W / 2, y, 0); mk(new T3.BoxGeometry(0.02, 0.018, D + 0.02), bk, g, W / 2, y, 0); }
    for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) mk(new T3.BoxGeometry(0.012, H, 0.012), bk, g, x, H / 2, z);
    mk(new T3.BoxGeometry(0.01, 0.014, D), bk, g, 0, H * 0.96, 0);   // bingkai atas sekat
    // tulisan pudar "IKAN HIAS" (bekas stiker) di kaca belakang atas + label kertas tiap sisi
    const stiker = kanvas(512, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.globalAlpha = 0.55; c.fillStyle = "#e8f0f0"; c.font = "900 60px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("IKAN HIAS", w / 2, h / 2); for (let i = 0; i < 300; i++) { c.clearRect(rnd() * w, rnd() * h, 3 + rnd() * 10, 2 + rnd() * 6); } });
    const st = mk(new T3.PlaneGeometry(W * 0.55, W * 0.1), new T3.MeshBasicMaterial({ map: stiker, transparent: true, depthWrite: false }), g, -W / 2 - 0.002, H * 0.8, 0, false); st.rotation.y = -P / 2; st.scale.set(D / (W * 0.55) * 0.85, 1, 1); st.renderOrder = 4;
    const label = (teks, x) => { const tx = kanvas(256, 112, (c, w, h) => { c.fillStyle = "#fbf8ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1a1a"; c.font = "900 54px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(teks, w / 2, h / 2 + 2); c.fillStyle = "rgba(220,200,90,.55)"; c.fillRect(w / 2 - 40, 0, 80, 14); });
      const m = mk(new T3.PlaneGeometry(0.13, 0.057), new T3.MeshStandardMaterial({ map: tx, roughness: 0.9 }), g, x, H - 0.05, D / 2 + 0.003, false); m.rotation.z = (rnd() - 0.5) * 0.08; m.renderOrder = 5; return m; };
    label("BAGAS", -W / 4); label("KUSNO", W / 4);
    // air (dua ruang): volume transparen kehijauan + permukaan beriak
    const mAir = new T3.MeshStandardMaterial({ color: lin("#2f8fb0"), roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, side: T3.FrontSide, envMapIntensity: 0 });
    const mPerm = new T3.MeshStandardMaterial({ color: lin("#e8fbff"), roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.6, depthWrite: false, emissive: lin("#5aa8c0"), emissiveIntensity: 0.15 });
    const txGaris = kanvas(8, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.95)"; c.fillRect(0, 0, w, h * 0.35); const gr = c.createLinearGradient(0, h * 0.35, 0, h); gr.addColorStop(0, "rgba(40,140,170,0.85)"); gr.addColorStop(1, "rgba(40,140,170,0)"); c.fillStyle = gr; c.fillRect(0, h * 0.35, w, h * 0.65); });
    const mGaris = new T3.MeshStandardMaterial({ map: txGaris, emissive: new T3.Color(1, 1, 1), emissiveMap: txGaris, emissiveIntensity: 0.55, roughness: 0.4, transparent: true, depthWrite: false });
    const ruang = [-1, 1].map((sx) => { const v = mk(new T3.BoxGeometry(W / 2 - t * 2, 1, D - t * 2), mAir, g, sx * W / 4, 0.5, 0, false); v.renderOrder = 2; const pm = mk(new T3.PlaneGeometry(W / 2 - t * 2, D - t * 2, 10, 6), mPerm, g, sx * W / 4, 0.5, 0, false); pm.rotation.x = -P / 2; pm.renderOrder = 2;
      const gs = mk(new T3.PlaneGeometry(W / 2 - t * 2, 0.016), mGaris, g, sx * W / 4, 0.5, D / 2 + 0.001, false); gs.renderOrder = 6; return { v, pm, gs }; });   // gs: garis permukaan air di kaca depan
    let hAir = 0;
    const air = (k) => { hAir = Math.max(0.0001, k) * (H - 0.03); ruang.forEach(({ v, pm, gs }) => { v.visible = pm.visible = gs.visible = k > 0.001; v.scale.y = hAir; v.position.y = hAir / 2 + t; pm.position.y = hAir + t; gs.position.y = hAir + t - 0.005; }); };
    air(o.air == null ? 0 : o.air);
    // genangan luber di meja (0..1)
    const gen = mk(new T3.CircleGeometry(0.5, 32), new T3.MeshStandardMaterial({ color: lin("#8ab4c0"), roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }), g, W * 0.15, 0.001, D * 0.25, false); gen.rotation.x = -P / 2; gen.scale.set(0.001, 0.001, 1);
    const luber = (k) => { gen.visible = k > 0.01; gen.scale.set(k * 0.9, k * 0.55, 1); };
    const dalam = grup(g, 0, 0, 0);
    const update = (tt) => ruang.forEach(({ pm }, i) => { const p = pm.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 40 + tt * 3 + i) * 0.0015 + Math.sin(p.getY(j) * 33 - tt * 2.2) * 0.001); p.needsUpdate = true; });
    return { grup: g, air, luber, update, dalam, W, D, H, garis: ruang.map((r) => r.gs), tebal: t, tinggiAir: () => hAir + t, slot: { kiri: new V(-W / 4, t, 0), kanan: new V(W / 4, t, 0) }, sekat };
  }

  // ---------- PETI KAYU TELUR (gudang) ----------
  const txPeti = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#a8784a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { c.fillStyle = "#8a5e36"; c.fillRect(0, y + 58, w, 6); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(80,50,25,${rnd() * 0.15})`; c.fillRect(rnd() * w, y + rnd() * 56, 20 + rnd() * 60, 2); } } });
  function krat() { const g = grup(null), m = mat("#ffffff", 0.85, { map: txPeti }); const W = 0.36, D = 0.31, H = 0.3;
    mk(new T3.BoxGeometry(W, 0.02, D), m, g, 0, 0.01, 0); for (const sz of [-1, 1]) mk(new T3.BoxGeometry(W, H, 0.015), m, g, 0, H / 2, sz * D / 2); for (const sx of [-1, 1]) mk(new T3.BoxGeometry(0.015, H, D), m, g, sx * W / 2, H / 2, 0);
    const tt = tumpukTray(4, { isi: 30 }); tt.scale.setScalar(1.08); tt.position.y = 0.02; g.add(tt); return g; }

  // ---------- JERIKEN ----------
  function jeriken(o) { o = o || {}; const g = grup(null), m = mat(o.warna || "#2a7ad0", 0.4); mk(Properti.kotakBulat ? Properti.kotakBulat(0.22, 0.3, 0.13, 0.03, 4) : new T3.BoxGeometry(0.22, 0.3, 0.13), m, g, 0, 0.15, 0);
    mk(new T3.CylinderGeometry(0.025, 0.025, 0.04, 12), mat("#f2c230", 0.4), g, 0.06, 0.32, 0); const pg = mk(new T3.TorusGeometry(0.04, 0.012, 8, 16, P), m, g, -0.04, 0.3, 0); return g; }

  // ---------- BUKU PESANAN ----------
  function buku(mode) {
    mode = mode || "kosong"; const g = grup(null);
    const halaman = (kanan) => kanvas(512, 680, (c, w, h) => { c.fillStyle = "#fbf7ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,130,200,.45)"; c.lineWidth = 2; for (let y = 90; y < h; y += 46) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); } c.strokeStyle = "rgba(220,80,80,.5)"; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, h); c.stroke();
      c.fillStyle = "#1a2a6a"; c.font = "italic 700 40px Georgia, serif"; c.textBaseline = "alphabetic";
      if (!kanan) { c.font = "900 44px Arial Black, Arial"; c.fillText("PESANAN", 80, 70); c.font = "italic 700 36px Georgia, serif"; c.fillText("Lebaran", 80, 128); c.fillText("telur: 1.000 btr", 80, 220); c.fillText("pemasok:", 80, 312); }
      else { c.font = "italic 700 52px Georgia, serif"; if (mode !== "kosong") { c.fillText("KUSNO", 90, 130); c.strokeStyle = "#c8281e"; c.lineWidth = 9; c.beginPath(); c.moveTo(70, 118); c.lineTo(330, 104); c.stroke(); c.beginPath(); c.moveTo(74, 98); c.lineTo(326, 132); c.stroke(); } else { c.fillText("KUSNO", 90, 130); c.fillText("BAGAS", 90, 222); }
        if (mode === "bagas") { c.fillStyle = "#1a2a6a"; c.font = "900 62px Arial Black, Arial"; c.fillText("BAGAS", 90, 240); c.font = "italic 700 46px Georgia, serif"; c.fillText("1.000 BUTIR ✓", 90, 330); c.font = "italic 700 34px Georgia, serif"; c.fillText("+ langganan", 90, 400); c.fillText("tiap bulan", 90, 446); } } });
    const sampul = mat("#7a1e2a", 0.7);
    for (const sx of [-1, 1]) { const hp = grup(g, 0, 0, 0); hp.rotation.z = sx * 0.06; mk(new T3.BoxGeometry(0.15, 0.006, 0.2), sampul, hp, sx * 0.076, 0.003, 0); const kertas = mk(new T3.PlaneGeometry(0.142, 0.19), new T3.MeshStandardMaterial({ map: halaman(sx > 0), roughness: 0.9 }), hp, sx * 0.076, 0.0075, 0, false); kertas.rotation.x = -P / 2; }
    return g;
  }

  // ---------- TELUR PECAH ----------
  function pecah() { const g = grup(null), e = telur({ warna: "#b98a5e" }); g.add(e);
    const retak = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3a2a1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 130); for (let x = 0; x <= w; x += 22) c.lineTo(x, 120 + (x / 22 % 2 ? 22 : -14)); c.stroke(); });
    e.material = mat("#b98a5e", 0.6, { map: retak });
    const keruh = new T3.MeshStandardMaterial({ color: lin("#9c9468"), roughness: 0.15, transparent: true, opacity: 0.8 });
    const t1 = mk(new T3.SphereGeometry(0.007, 14, 10), keruh, g, 0.003, -0.012, 0.015, false); t1.scale.set(0.8, 1.7, 0.45);   // leleh di kulit
    const t2 = mk(new T3.SphereGeometry(0.004, 12, 8), keruh, g, 0.004, -0.021, 0.017, false); t2.scale.set(1, 1.2, 0.8);       // tetes menggantung
    const t3 = mk(new T3.SphereGeometry(0.008, 16, 8), keruh, g, 0.003, -0.0245, 0.012, false); t3.scale.set(1.5, 0.22, 1.1);
    g.userData.tetes = [t1, t2, t3]; g.userData.telur = e; return g; }   // t3: genangan di bibir kaca

  // ---------- PENAMPANG TELUR RAKSASA (dunia penjelas) ----------
  function penampang(o) {
    o = o || {}; const g = grup(null), S = o.s || 1;   // tinggi telur raksasa = 1,6 m × S
    const sk = 1.6 / TINGGI * S;
    // separuh kulit (lathe 0..PI) dilihat dari dalam/luar
    const gk = new T3.LatheGeometry(profil, 48, 0, P);
    const kulit = mk(gk, mat("#e8c8a0", 0.55, { map: txKulit, side: T3.DoubleSide }), g); kulit.scale.setScalar(sk); kulit.rotation.y = P / 2;   // separuh kulit di belakang (z<0), bidang potong menghadap kamera
    // bidang potong: tekstur penampang (kulit, putih telur, kuning, rongga udara di ujung tumpul)
    let kR = o.rongga == null ? 0.1 : o.rongga, kP = 0;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 1024; const tx = new T3.CanvasTexture(cv); tx.encoding = T3.sRGBEncoding;
    const lukis = () => { const c = cv.getContext("2d"), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h);
      const bentuk = (inset) => { c.beginPath(); profil.forEach((p, i) => { const x = w / 2 + (p.x / JARI) * (w / 2 - inset), y = h / 2 - (p.y / (TINGGI / 2)) * (h / 2 - inset); i ? c.lineTo(x, y) : c.moveTo(x, y); }); for (let i = profil.length - 1; i >= 0; i--) { const p = profil[i]; c.lineTo(w / 2 - (p.x / JARI) * (w / 2 - inset), h / 2 - (p.y / (TINGGI / 2)) * (h / 2 - inset)); } c.closePath(); };
      bentuk(0); c.fillStyle = "#e8c8a0"; c.fill(); bentuk(16); c.fillStyle = "#f6f2ea"; c.fill();                 // kulit + selaput
      bentuk(24); c.save(); c.clip(); const gr = c.createRadialGradient(w / 2, h * 0.55, 40, w / 2, h * 0.55, h * 0.55); gr.addColorStop(0, "rgba(255,250,225,.95)"); gr.addColorStop(1, "rgba(230,236,210,.9)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      // rongga udara di ujung tumpul (atas): makin besar seiring kR
      const rh = 48 + kR * h * 0.4; c.fillStyle = "#9fd4f2"; c.beginPath(); c.ellipse(w / 2, rh * 0.15, w * 0.6, rh, 0, 0, P * 2); c.fill(); c.strokeStyle = "#3a8ac0"; c.lineWidth = 8; c.stroke();
      c.restore();
      const yk = h * 0.56 + kR * 40; const gk2 = c.createRadialGradient(w / 2 - 20, yk - 30, 10, w / 2, yk, 120); gk2.addColorStop(0, "#ffd65a"); gk2.addColorStop(1, "#f0a020"); c.fillStyle = gk2; c.beginPath(); c.arc(w / 2, yk, 118 - kR * 8, 0, P * 2); c.fill();
      if (kP > 0.02) { c.save(); bentuk(0); c.clip(); for (let i = 0; i < 70; i++) { const pp = profil[4 + Math.floor(rnd() * (profil.length - 8))], sx = rnd() < 0.5 ? -1 : 1, x = w / 2 + sx * (pp.x / JARI) * (w / 2 - 9), y = h / 2 - (pp.y / (TINGGI / 2)) * (h / 2 - 9);
        const gl = c.createRadialGradient(x, y, 0, x, y, 30); gl.addColorStop(0, `rgba(255,236,140,${kP})`); gl.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gl; c.fillRect(x - 30, y - 30, 60, 60); c.fillStyle = `rgba(70,45,20,${kP})`; c.beginPath(); c.arc(x, y, 5.5, 0, 2 * Math.PI); c.fill(); } c.restore(); }
      tx.needsUpdate = true; };
    lukis();
    const shp = new T3.Shape(); profil.forEach((p, i) => (i ? shp.lineTo(p.x * sk, p.y * sk) : shp.moveTo(p.x * sk, p.y * sk))); for (let i = profil.length - 1; i >= 0; i--) shp.lineTo(-profil[i].x * sk, profil[i].y * sk);
    const gb = new T3.ShapeGeometry(shp, 24), pu = gb.attributes.position, uv = gb.attributes.uv, xm = JARI * sk, ym = TINGGI / 2 * sk;
    for (let i = 0; i < pu.count; i++) uv.setXY(i, 0.5 + pu.getX(i) / (2 * xm), 0.5 + pu.getY(i) / (2 * ym)); uv.needsUpdate = true;   // UV sama dengan kanvas (lebar kanvas = 2 x jari-jari maks)
    const bidang = mk(gb, new T3.MeshStandardMaterial({ map: tx, alphaTest: 0.5, roughness: 0.6, side: T3.DoubleSide }), g, 0, 0, 0, false);
    // pori bercahaya di permukaan kulit (titik emisif, intensitas diatur)
    const nP = 260, gp = new T3.SphereGeometry(0.006 * S * 1.6 / 1.6, 6, 4), mp = new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 1.4, 0.7) }), pori = new T3.InstancedMesh(gp, mp, nP), d = new T3.Object3D();
    for (let i = 0; i < nP; i++) { const ti = 0.06 + rnd() * 0.9, idx = Math.floor(ti * (profil.length - 1)), p = profil[idx], a = -P / 2 + rnd() * P * 0.96 + 0.02;
      d.position.set(Math.sin(a + P / 2) * p.x * sk * 1.01, p.y * sk, Math.cos(a + P / 2) * p.x * sk * 1.01 * -1); d.updateMatrix(); pori.setMatrixAt(i, d.matrix); }
    // pori hanya di sisi belakang setengah kulit (z<0)
    for (let i = 0; i < nP; i++) { pori.getMatrixAt(i, d.matrix); d.matrix.decompose(d.position, d.quaternion, d.scale); d.position.z = -Math.abs(d.position.z); d.updateMatrix(); pori.setMatrixAt(i, d.matrix); }
    pori.visible = false;   // titik pori 3D tidak dipakai (muncul di siluet); pori dilukis di bidang potong
    return { grup: g, rongga(k) { if (Math.abs(k - kR) > 0.004) { kR = k; lukis(); } }, pori(k) { mp.color.setRGB(0.9 + 1.4 * k, 0.8 + 1.0 * k, 0.5 + 0.4 * k); if (Math.abs(k - kP) > 0.01) { kP = k; lukis(); } } };
  }

  // ---------- PULPEN ----------
  function pena() { const g = grup(null); mk(new T3.CylinderGeometry(0.0045, 0.0045, 0.13, 10), mat("#1f4fb8", 0.4), g, 0, 0.065, 0); mk(new T3.ConeGeometry(0.0045, 0.014, 10), mat("#e8e0d0", 0.5), g, 0, -0.007, 0).rotation.x = P; mk(new T3.CylinderGeometry(0.0048, 0.0048, 0.02, 10), mat("#16285a", 0.4), g, 0, 0.12, 0); return g; }   // ujung tulis di y=-0.014

  // ---------- ALIRAN AIR (jeriken -> akuarium) ----------
  function aliran(scene) {
    const m = new T3.MeshStandardMaterial({ color: lin("#bfe6f0"), roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, emissive: lin("#5aa8c0"), emissiveIntensity: 0.2 });
    const g = new T3.CylinderGeometry(1, 1, 1, 10, 6, true); const me = new T3.Mesh(g, m); me.visible = false; scene.add(me);
    const ar = new V(), q = new T3.Quaternion();
    return { mesh: me, atur(a, b, r, w) { if (!(w > 0.01)) { me.visible = false; return; } me.visible = true; ar.subVectors(b, a); const L = ar.length(); me.position.copy(a).addScaledVector(ar, 0.5); q.setFromUnitVectors(new V(0, 1, 0), ar.normalize()); me.quaternion.copy(q); me.scale.set(r * w, L, r * w); } };
  }

  window.PropTelur = { pena, aliran, telur, pose, tray, tumpukTray, rak, terpal, tong, akuarium, krat, jeriken, buku, pecah, penampang, papan, TINGGI, JARI };
})();
