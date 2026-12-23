// ==========================================================================
// PROPERTI3D.JS — properti 3D bersama untuk adegan Rig3D (pustaka bersama, satuan meter).
//   Properti.kasur({ tebal }) · Properti.bantal() · Properti.selimut() · Properti.kursi({ tinggi })
//   Properti.cangkul() -> { grup, gagang: { bawah, atas } (titik lokal pegangan) } · Properti.ikanAsin()
//   Properti.ember({ jumbo, lubang, label, tambalan }) · Properti.gentong() · Properti.sumur() · Properti.semburan(scene) (partikel air)
//   Masjid/alas kaki: sandal({warna,sisi,putus,debu,kilap}) sarangLaba() rakSandal({lebar,tingkat}) isiRak(rak,daftar) sepatu({warna}) pasangPeci(k) alasKaki(k,mode)
//   Kebun mangga: mangga({matang}) kulitMangga() pohonMangga({buah,daun,tinggi,lebar,seed}) papanTulisan({baris,latar}) lonceng({tali}) keranjangMangga() kotakJanganDibuka()
//   Panci Sakti: panciGosong() kalengKas() cctv({bohong})
//   Modern: uang({nominal}) koin() meja() laptop({judul,buka}) jamDinding({jam,menit}) hp({layar}) gelasKopi() labelHarga(teks) kardus({stiker,harga}) koinBesar({pecah}) stopwatch() kalender() dompet() selotip() lampuTiang()
// Setiap fungsi mengembalikan Group (asal di lantai / titik pakai), memakai MeshStandardMaterial + bayangan.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  // kotak membulat (untuk kasur, bantal): BoxGeometry tersegmentasi lalu sudutnya dibulatkan
  function kotakBulat(w, h, d, r, seg) {
    const g = new T3.BoxGeometry(w, h, d, seg || 10, seg || 6, seg || 10), p = g.attributes.position, v = new V();
    const iw = w / 2 - r, ih = h / 2 - r, id = d / 2 - r;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = new V(Math.max(-iw, Math.min(iw, v.x)), Math.max(-ih, Math.min(ih, v.y)), Math.max(-id, Math.min(id, v.z))); const n = v.clone().sub(c); if (n.lengthSq() > 1e-12) v.copy(c.add(n.normalize().multiplyScalar(r))); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  }
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // kasur tipis di lantai (gaya rumah kampung): kain bergaris pudar + noda; atasnya di y = tebal
  function kasur(o) {
    o = o || {}; const W = o.lebar || 0.95, Pj = o.panjang || 1.95, T = o.tebal || 0.13, g = new T3.Group();
    const tx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "rgba(180,120,90,.35)" : "rgba(120,150,180,.25)"; c.fillRect(i * 32, 0, 12, h); }
      for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(140,110,70,.18)"; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 40, 14 + rnd() * 30, rnd() * 3, 0, PI * 2); c.fill(); } }, [1, 2]);
    const k = mesh(kotakBulat(W, T, Pj, 0.045), mat("#ffffff", 0.95, { map: tx }), g, 0, T / 2, 0);
    g.userData.atas = T; return g;
  }
  function bantal(o) {
    o = o || {}; const g = new T3.Group();
    const tx = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#f1ead8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(150,120,80,.2)"; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 30, 10 + rnd() * 20, rnd() * 3, 0, PI * 2); c.fill(); } });
    const b = mesh(kotakBulat(0.55, 0.12, 0.36, 0.055, 12), mat("#ffffff", 0.95, { map: tx }), g, 0, 0.06, 0);
    // gembung di tengah
    const p = b.geometry.attributes.position, v = new V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const f = (1 - (v.x / 0.275) ** 2) * (1 - (v.z / 0.18) ** 2); p.setY(i, v.y * (1 + Math.max(0, f) * 0.5)); } b.geometry.computeVertexNormals();
    return g;
  }
  // selimut kotak-kotak (lembaran tipis melengkung menutupi kaki)
  function selimut(o) {
    o = o || {}; const W = o.lebar || 1.0, Pj = o.panjang || 1.0, g = new T3.Group();
    const tx = kanvas(512, 512, (c, w, h) => { const a = ["#c84a3a", "#2a6ab8", "#f2c230"]; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? a[(x + 2 * y) % 3] : "#f4efe2"; c.fillRect(x * 64, y * 64, 64, 64); } c.globalAlpha = 0.25; c.fillStyle = "#000"; for (let i = 0; i < 8; i++) { c.fillRect(i * 64 + 30, 0, 4, h); c.fillRect(0, i * 64 + 30, w, 4); } });
    const geo = new T3.PlaneGeometry(W, Pj, 24, 24), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), tepi = Math.max(0, Math.abs(x) - W * 0.28) / (W * 0.22); p.setZ(i, (o.tinggi || 0.12) * (1 - Math.min(1, tepi) ** 2) + Math.sin(y * 9 + x * 4) * 0.008); }
    geo.computeVertexNormals();
    const m = mesh(geo, mat("#ffffff", 0.95, { map: tx, side: T3.DoubleSide }), g); m.rotation.x = -PI / 2; return g;
  }
  function kursi(o) {
    o = o || {}; const H = o.tinggi || 0.45, g = new T3.Group(), kayu = mat("#8a5a34", 0.6);
    mesh(new T3.BoxGeometry(0.44, 0.04, 0.42), kayu, g, 0, H - 0.02, 0);
    for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) mesh(new T3.BoxGeometry(0.04, H - 0.04, 0.04), kayu, g, x, (H - 0.04) / 2, z);
    for (const x of [-0.19, 0.19]) mesh(new T3.BoxGeometry(0.04, 0.42, 0.04), kayu, g, x, H + 0.21, -0.19);
    mesh(new T3.BoxGeometry(0.42, 0.12, 0.03), kayu, g, 0, H + 0.34, -0.19);
    g.userData.dudukY = H; return g;   // kursi menghadap +Z, dudukan di y=H
  }
  // cangkul: gagang kayu ~1.15 m sepanjang +Y lokal, mata besi di ujung atas menghadap +Z
  function cangkul() {
    const g = new T3.Group(), L = 1.15;
    const gg = mesh(new T3.CylinderGeometry(0.018, 0.021, L, 14), mat("#9a6a3a", 0.55), g, 0, L / 2, 0);
    const mata = new T3.Group(); mata.position.set(0, L - 0.04, 0.02); g.add(mata);
    const besi = mat("#7c8388", 0.35, { metalness: 0.75 }), karat = mat("#8a5a3a", 0.8, { metalness: 0.3 });
    mesh(new T3.CylinderGeometry(0.035, 0.035, 0.09, 16), besi, mata, 0, 0, 0).rotation.x = PI / 2;   // lubang pangkal
    const sh = new T3.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0.125, -0.21); sh.quadraticCurveTo(0, -0.235, -0.125, -0.21); sh.closePath();
    const bil = mesh(new T3.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }), besi, mata, 0, 0.02, 0.03); bil.rotation.x = -PI / 2 + 0.25;
    mesh(new T3.BoxGeometry(0.2, 0.012, 0.02), karat, mata, 0, -0.005, 0.07).rotation.x = 0.25;
    g.userData.gagang = { bawah: new V(0, 0.45, 0), atas: new V(0, 0.78, 0), sumbu: new V(0, 1, 0) };
    return g;
  }
  // ikan asin pipih (kompres lucu)
  function ikanAsin() {
    const g = new T3.Group(), sh = new T3.Shape();
    sh.moveTo(-0.09, 0); sh.quadraticCurveTo(-0.02, 0.035, 0.07, 0.012); sh.lineTo(0.11, 0.03); sh.lineTo(0.1, 0); sh.lineTo(0.11, -0.03); sh.lineTo(0.07, -0.012); sh.quadraticCurveTo(-0.02, -0.035, -0.09, 0);
    const tx = kanvas(128, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9a8a6a"); gr.addColorStop(0.5, "#d8cba0"); gr.addColorStop(1, "#9a8a6a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(80,60,40,.4)"; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(i * 10, h / 2, 6, -1, 1); c.stroke(); } });
    const m = mesh(new T3.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }), mat("#ffffff", 0.7, { map: tx }), g);
    const geo = m.geometry, p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.09) / 0.2, (p.getY(i) + 0.035) / 0.07);
    mesh(new T3.SphereGeometry(0.006, 8, 6), mat("#1a1a1a", 0.3), g, -0.07, 0.006, 0.01);
    return g;
  }

  // piring nasi + lauk (asal di dasar piring)
  function piringNasi() {
    const g = new T3.Group();
    mesh(new T3.CylinderGeometry(0.13, 0.1, 0.022, 32), mat("#f6f6f2", 0.3), g, 0, 0.011, 0);
    const n = mesh(new T3.SphereGeometry(0.075, 20, 12, 0, PI * 2, 0, PI / 2), mat("#fbfaf2", 0.9), g, -0.02, 0.02, 0); n.scale.y = 0.75;
    const ik = mesh(new T3.SphereGeometry(0.05, 16, 10), mat("#a8642a", 0.6), g, 0.06, 0.03, 0.02); ik.scale.set(1.4, 0.45, 0.8);
    mesh(new T3.CylinderGeometry(0.03, 0.03, 0.006, 16), mat("#f2c84a", 0.7), g, -0.03, 0.025, 0.07);   // kerupuk
    return g;
  }
  // sendok: asal di pegangan (dipasang di telapak), cekungan di ujung -Y
  function sendok() {
    const g = new T3.Group(), m = mat("#c8c8d0", 0.25, { metalness: 0.85 });
    mesh(new T3.BoxGeometry(0.012, 0.11, 0.004), m, g, 0, -0.04, 0);
    const c = mesh(new T3.SphereGeometry(0.02, 14, 10), m, g, 0, -0.105, 0.004); c.scale.set(0.9, 1.3, 0.35);
    return g;
  }
  function tikar(o) {
    o = o || {}; const W = o.lebar || 3.2, Pj = o.panjang || 1.4, g = new T3.Group();
    const tx = kanvas(512, 256, (c, w, h) => { c.fillStyle = "#d8b46a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { c.fillStyle = (y / 8) % 2 ? "rgba(120,80,30,.25)" : "rgba(255,240,200,.2)"; c.fillRect(0, y, w, 4); } c.strokeStyle = "#a8342a"; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); c.strokeStyle = "#2a6a3a"; c.lineWidth = 5; c.strokeRect(26, 26, w - 52, h - 52); }, [1, 1]);
    const m = mesh(new T3.BoxGeometry(W, 0.008, Pj), mat("#ffffff", 0.95, { map: tx }), g, 0, 0.004, 0); return g;
  }
  // buku catatan Pak RT: sampul bisa dibuka (bukuCatatan().userData.buka(0..1)); halaman berisi teks petunjuk
  function bukuCatatan(teks) {
    const g = new T3.Group(), W = 0.11, H = 0.15;
    const hal = kanvas(512, 700, (c, w, h) => { c.fillStyle = "#fbf8ee"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(80,120,200,.35)"; c.lineWidth = 2; for (let y = 90; y < h; y += 44) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
      c.strokeStyle = "rgba(220,60,60,.5)"; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, h); c.stroke();
      c.fillStyle = "#1a2a6a"; c.font = "bold 40px 'Comic Sans MS', 'Segoe Print', cursive"; c.textAlign = "left";
      (teks || ["DAFTAR WARGA", "", "JONI →", "PASTI PURA-PURA", "SAKIT ✔"]).forEach((l, i) => c.fillText(l, 84, 128 + i * 88));
      c.strokeStyle = "#c81a1a"; c.lineWidth = 6; c.beginPath(); c.ellipse(260, 128 + 2 * 88 + 60, 220, 120, -0.05, 0, PI * 2); c.stroke(); });
    const isi = mesh(new T3.BoxGeometry(W, 0.012, H), mat("#fbf8ee", 0.9), g, 0, 0.006, 0);
    const h = mesh(new T3.PlaneGeometry(W * 0.96, H * 0.96), mat("#ffffff", 0.9, { map: hal }), g, 0, 0.0125, 0); h.rotation.x = -PI / 2;
    const engsel = new T3.Group(); engsel.position.set(-W / 2, 0.013, 0); g.add(engsel);
    const sm = mesh(new T3.BoxGeometry(W, 0.003, H), mat("#2a4a8a", 0.6), engsel, W / 2, 0.0015, 0);
    g.userData.buka = (k) => { engsel.rotation.z = Math.PI * Math.min(1, Math.max(0, k)) * 0.98; };
    return g;
  }
  // ---------- EMBER (bocor opsional) ----------
  // Properti.ember({ jumbo, lubang, warna, label, tambalan:[teks..] }) -> Group, asal di dasar.
  //   userData: gagang (titik lokal pegangan, sumbu z lokal), lubang [{p,n}] lokal, setAir(0..1), tambal(i,k), gantung(pivotWorld, ayun, arah, miring)
  function ember(o) {
    o = o || {}; const s = o.jumbo ? 1.75 : 1, g = new T3.Group(), isi = new T3.Group(); isi.scale.setScalar(s); g.add(isi);
    const RA = 0.14, RB = 0.11, H = 0.24, warna = o.warna || "#2a8ad8", rY = (y) => RB + (RA - RB) * (y / H);
    const bm = mat(warna, 0.38, { side: T3.DoubleSide });
    mesh(new T3.CylinderGeometry(RA, RB, H, 28, 1, true), bm, isi, 0, H / 2, 0);
    mesh(new T3.CircleGeometry(RB, 28), mat(warna, 0.45, { side: T3.DoubleSide }), isi, 0, 0.003, 0).rotation.x = -PI / 2;
    const bibir = mesh(new T3.TorusGeometry(RA, 0.009, 8, 36), mat(warna, 0.35), isi, 0, H, 0); bibir.rotation.x = PI / 2;
    for (const y of [0.07, 0.15]) { const rg = mesh(new T3.TorusGeometry(rY(y) + 0.002, 0.004, 6, 36), mat(warna, 0.35), isi, 0, y, 0); rg.rotation.x = PI / 2; }
    // air di dalam
    const airM = new T3.MeshPhysicalMaterial({ color: lin("#5aa8d8"), roughness: 0.08, metalness: 0, transmission: 0, transparent: true, opacity: 0.85, clearcoat: 1 });
    const air = mesh(new T3.CircleGeometry(1, 28), airM, isi, 0, 0.1, 0); air.rotation.x = -PI / 2; air.castShadow = false;
    const setAir = (k) => { k = Math.max(0, Math.min(1, k)); air.visible = k > 0.02; const y = 0.01 + k * (H - 0.03); air.position.y = y; air.scale.setScalar(rY(y) - 0.004); };
    setAir(o.air == null ? 0.8 : o.air);
    // gagang kawat melengkung di atas (sumbu z) + pegangan plastik
    const gm = mat("#8a8a8a", 0.35, { metalness: 0.7 }), bail = new T3.Group(); bail.position.y = H; isi.add(bail);
    const kawat = mesh(new T3.TorusGeometry(RA + 0.004, 0.0035, 6, 32, PI), gm, bail); kawat.rotation.y = PI / 2;
    const pg = mesh(new T3.CylinderGeometry(0.011, 0.011, 0.09, 10), mat("#1a1a1a", 0.6), bail, 0, RA + 0.004, 0); pg.rotation.x = PI / 2;
    for (const z of [-1, 1]) mesh(new T3.SphereGeometry(0.012, 8, 6), mat(warna, 0.4), isi, 0, H - 0.012, z * (RA - 0.004));
    // label (ember jumbo)
    if (o.label) {
      const tx = kanvas(512, 160, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = "#c81e1e"; c.font = "900 120px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.label, w / 2, h / 2 + 6); });
      const lb = mesh(new T3.CylinderGeometry(rY(0.17) + 0.002, rY(0.1) + 0.002, 0.07, 28, 1, true, (o.labelArah || 0) - 0.75, 1.5), mat("#ffffff", 0.5, { map: tx }), isi, 0, 0.135, 0); lb.castShadow = false;
    }
    // lubang: lingkaran gelap di dinding bawah, sisi depan (+z) dan samping
    const lubang = [], n = o.lubang == null ? 6 : o.lubang, hm = mat("#0a1420", 0.9, { side: T3.DoubleSide });
    const tambalan = [];
    for (let i = 0; i < n; i++) {
      const a = -1.5 + (3.0 * (i + 0.5)) / n + (i % 2 ? 0.12 : -0.1), y = 0.035 + (i % 3) * 0.028, r = rY(y);
      const p = new V(Math.sin(a) * (r + 0.0015), y, Math.cos(a) * (r + 0.0015)), nn = new V(Math.sin(a), -0.12, Math.cos(a)).normalize();
      const d = mesh(new T3.CircleGeometry(0.0075, 10), hm, isi, p.x, p.y, p.z); d.lookAt(p.clone().add(nn)); d.castShadow = false;
      lubang.push({ p: p.clone().multiplyScalar(s), n: nn });
      // tambalan (tersembunyi): selotip berlabel
      const teks = (o.tambalan && o.tambalan[i]) || "";
      const tx = kanvas(256, 128, (c, w, h) => { c.fillStyle = "#f4ecd0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8b890"; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); if (teks) { c.fillStyle = "#c81e1e"; c.font = "900 " + (teks.length > 5 ? 50 : 64) + "px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(teks, w / 2, h / 2 + 4); } });
      const tb = mesh(new T3.PlaneGeometry(0.07, 0.035), mat("#ffffff", 0.7, { map: tx, side: T3.DoubleSide }), isi, Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004));
      tb.lookAt(new V(Math.sin(a) * 2, y, Math.cos(a) * 2)); tb.rotation.z += (i % 2 ? 0.15 : -0.12); tb.visible = false; tb.castShadow = false; tambalan.push(tb);
    }
    const tambal = (i, k) => { const t = tambalan[i]; if (!t) return; t.visible = k > 0.001; const e = k < 1 ? 1 + Math.sin(k * PI) * 0.35 : 1; t.scale.setScalar(Math.max(0.001, k) * e); };
    const gagang = new V(0, (H + RA + 0.004) * s, 0);
    // gantungkan ember dari titik pegangan world (ayun = rotasi depan-belakang, miring = samping)
    function gantung(pv, ayun, arah, miring) {
      g.rotation.set(ayun || 0, arah || 0, miring || 0, "YXZ"); g.updateMatrix();
      const off = gagang.clone().applyEuler(g.rotation); g.position.copy(pv).sub(off); g.updateMatrixWorld(true);
    }
    g.userData = { gagang, lubang, setAir, tambal, gantung, tinggi: H * s, rAtas: RA * s, rBawah: RB * s, bail, pegangan: pg, isi };
    return g;
  }

  // ---------- GENTONG tanah liat ----------
  function gentong(o) {
    o = o || {}; const g = new T3.Group(), prof = [[0.0, 0.14], [0.08, 0.22], [0.22, 0.27], [0.38, 0.26], [0.52, 0.21], [0.6, 0.18], [0.63, 0.2], [0.65, 0.2]];
    const pts = prof.map(([y, r]) => new T3.Vector2(r, y)); pts.unshift(new T3.Vector2(0, 0));
    const tx = kanvas(512, 256, (c, w, h) => { c.fillStyle = "#a8552e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${60 + Math.random() * 60},${25 + Math.random() * 30},10,${Math.random() * 0.25})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 2); } c.strokeStyle = "rgba(60,25,10,.35)"; c.lineWidth = 3; for (const y of [0.55, 0.62]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); } });
    mesh(new T3.LatheGeometry(pts, 40), mat("#ffffff", 0.88, { map: tx, side: T3.DoubleSide }), g);
    const rAt = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const [y0, r0] = prof[i - 1], [y1, r1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.2; };
    const airM = new T3.MeshPhysicalMaterial({ color: lin("#3a7aa8"), roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 });
    const air = mesh(new T3.CircleGeometry(1, 40), airM, g); air.rotation.x = -PI / 2; air.castShadow = false;
    const setAir = (k) => { k = Math.max(0, Math.min(1.05, k)); air.visible = k > 0.01; const y = 0.03 + k * 0.6; air.position.y = Math.min(y, 0.645); air.scale.setScalar(rAt(Math.min(y, 0.64)) - 0.01); };
    setAir(o.air || 0);
    g.userData = { setAir, mulut: new V(0, 0.65, 0), rMulut: 0.2 };
    return g;
  }

  // ---------- SUMUR TIMBA batu + kerangka kayu, atap genteng, katrol & tali ----------
  // userData: katrol (titik lokal ujung atas tali), setTali(panjang) -> titik lokal ujung bawah tali, mulutY, rDalam
  function sumur(o) {
    o = o || {}; const g = new T3.Group(), RL = 0.5, RD = 0.38, HT = 0.62;
    const batu = kanvas(1024, 256, (c, w, h) => { c.fillStyle = "#6a6258"; c.fillRect(0, 0, w, h); let y = 0, r = 0; while (y < h) { const bh = 36 + (r % 2) * 6; let x = (r % 2) * -40; while (x < w) { const bw = 70 + ((x * 7 + r * 13) % 50); const v = 120 + ((x * 3 + r * 29) % 50); c.fillStyle = `rgb(${v},${v - 8},${v - 18})`; c.fillRect(x + 3, y + 3, bw - 6, bh - 6); x += bw; } y += bh; r++; } for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(40,60,30,${Math.random() * 0.25})`; c.fillRect(Math.random() * w, h * 0.6 + Math.random() * h * 0.4, 6, 4); } }, [3, 1]);
    const bm = mat("#ffffff", 0.95, { map: batu });
    mesh(new T3.CylinderGeometry(RL, RL + 0.02, HT, 40, 1, true), bm, g, 0, HT / 2, 0);
    mesh(new T3.CylinderGeometry(RD, RD, HT, 40, 1, true), mat("#2a2622", 0.95, { side: T3.BackSide }), g, 0, HT / 2, 0);
    const bibir = mesh(new T3.RingGeometry(RD - 0.01, RL + 0.03, 40), mat("#8a8278", 0.9), g, 0, HT, 0); bibir.rotation.x = -PI / 2;
    const airM = new T3.MeshPhysicalMaterial({ color: lin("#1e3a48"), roughness: 0.05, clearcoat: 1 });
    const air = mesh(new T3.CircleGeometry(RD, 40), airM, g, 0, 0.12, 0); air.rotation.x = -PI / 2; air.castShadow = false;
    // kerangka kayu: 2 tiang, palang, atap genteng kecil
    const kayu = mat("#7a5230", 0.8), HP = 1.55;
    for (const x of [-1, 1]) mesh(new T3.BoxGeometry(0.08, HP, 0.08), kayu, g, x * (RL + 0.04), HP / 2, 0);
    const palang = mesh(new T3.CylinderGeometry(0.035, 0.035, RL * 2 + 0.2, 12), kayu, g, 0, HP - 0.18, 0); palang.rotation.z = PI / 2;
    const genteng = mat("#b84a2a", 0.75), AT = HP + 0.02;
    for (const z of [-1, 1]) { const a = mesh(new T3.BoxGeometry(RL * 2 + 0.4, 0.03, 0.5), genteng, g, 0, AT + 0.13, z * 0.2); a.rotation.x = z * 0.55; }
    mesh(new T3.BoxGeometry(RL * 2 + 0.42, 0.05, 0.06), mat("#8a3a20", 0.7), g, 0, AT + 0.26, 0);
    // katrol + tali
    const katrolY = HP - 0.27;
    const roda = mesh(new T3.TorusGeometry(0.07, 0.018, 8, 20), mat("#4a4a4a", 0.4, { metalness: 0.6 }), g, 0, katrolY, 0); roda.rotation.y = PI / 2;
    mesh(new T3.BoxGeometry(0.03, 0.1, 0.03), mat("#4a4a4a", 0.4, { metalness: 0.6 }), g, 0, katrolY + 0.07, 0);
    const tali = mesh(new T3.CylinderGeometry(0.007, 0.007, 1, 6), mat("#c8a870", 0.95), g, 0, 0, 0.07);
    const setTali = (pj) => { tali.scale.y = Math.max(0.01, pj); tali.position.y = katrolY - pj / 2; return new V(0, katrolY - pj, 0.07); };
    setTali(o.tali == null ? 0.9 : o.tali);
    // ujung tali kedua menjuntai ke samping (yang ditarik)
    const tali2 = mesh(new T3.CylinderGeometry(0.007, 0.007, 0.9, 6), mat("#c8a870", 0.95), g, 0.0, katrolY - 0.45, -0.07);
    g.userData = { katrol: new V(0, katrolY, 0.07), setTali, mulutY: HT, rDalam: RD, rLuar: RL, tali, tali2 };
    return g;
  }

  // ================= PROPERTI KEHIDUPAN MODERN (uang, kantor, HP, kopi, paket) =================
  const teksKanvas = (c, t, x, y, px, warna, rata, berat) => { c.fillStyle = warna; c.font = (berat || "800") + " " + px + "px Arial, sans-serif"; c.textAlign = rata || "center"; c.textBaseline = "middle"; c.fillText(t, x, y); };
  // uang kertas (pink 100rb / biru 50rb); asal di tengah, rebah di bidang XZ
  function uang(o) {
    o = o || {}; const biru = o.nominal === 50, g = new T3.Group();
    const tx = kanvas(512, 240, (c, w, h) => { const a = biru ? "#3a78c8" : "#e0588a", b = biru ? "#a8c8f0" : "#f6b8cc"; const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, b); gr.addColorStop(0.5, "#fff3f6"); gr.addColorStop(1, b); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = a; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.globalAlpha = 0.35; c.fillStyle = a; c.beginPath(); c.arc(w * 0.7, h / 2, 70, 0, PI * 2); c.fill(); c.globalAlpha = 1;
      teksKanvas(c, biru ? "50.000" : "100.000", w * 0.3, h * 0.5, 64, a, "center", "900"); teksKanvas(c, "RUPIAH", w * 0.3, h * 0.78, 26, a); });
    const m = mesh(new T3.PlaneGeometry(0.15, 0.07, 6, 2), mat("#ffffff", 0.7, { map: tx, side: T3.DoubleSide }), g); m.rotation.x = -PI / 2; m.castShadow = false;
    return g;
  }
  function koin() { const g = new T3.Group(); const k = mesh(new T3.CylinderGeometry(0.013, 0.013, 0.003, 20), mat("#d8b040", 0.3, { metalness: 0.85 }), g, 0, 0.0015, 0); return g; }
  function meja(o) {
    o = o || {}; const W = o.lebar || 1.0, D = o.dalam || 0.55, H = o.tinggi || 0.62, g = new T3.Group(), k = mat(o.warna || "#8a5a32", 0.7);
    mesh(new T3.BoxGeometry(W, 0.035, D), k, g, 0, H, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(new T3.BoxGeometry(0.04, H, 0.04), k, g, x * (W / 2 - 0.04), H / 2, z * (D / 2 - 0.04));
    g.userData = { atas: H + 0.018 }; return g;
  }
  function laptop(o) {
    o = o || {}; const g = new T3.Group(), abu = mat("#3a3e46", 0.4, { metalness: 0.5 });
    mesh(new T3.BoxGeometry(0.32, 0.015, 0.22), abu, g, 0, 0.0075, 0);
    const kb = kanvas(256, 160, (c, w, h) => { c.fillStyle = "#2a2d33"; c.fillRect(0, 0, w, h); c.fillStyle = "#555a64"; for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) c.fillRect(8 + x * 18.5, 10 + y * 18, 15, 14); c.fillRect(70, 112, 116, 36); });
    const kbm = mesh(new T3.PlaneGeometry(0.3, 0.19), mat("#ffffff", 0.6, { map: kb }), g, 0, 0.0155, 0); kbm.rotation.x = -PI / 2; kbm.castShadow = false;
    const engsel = new T3.Group(); engsel.position.set(0, 0.015, -0.11); g.add(engsel);
    mesh(new T3.BoxGeometry(0.32, 0.21, 0.01), abu, engsel, 0, 0.105, 0);
    const lyr = kanvas(512, 320, (c, w, h) => { c.fillStyle = "#e8eef6"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6ad8"; c.fillRect(0, 0, w, 34); teksKanvas(c, o.judul || "LAPORAN_LEMBUR.xlsx", 14, 17, 20, "#fff", "left"); c.strokeStyle = "#b8c4d4"; c.lineWidth = 2; for (let y = 50; y < h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 90) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, h); c.stroke(); } c.fillStyle = "#3a3a3a"; for (let i = 0; i < 40; i++) c.fillRect(8 + (i % 5) * 90 + 6, 56 + Math.floor(i / 5) * 26, 40 + (i * 13) % 30, 8); });
    const layar = mesh(new T3.PlaneGeometry(0.29, 0.18), new T3.MeshBasicMaterial({ map: lyr, toneMapped: false }), engsel, 0, 0.108, 0.006); layar.castShadow = false;
    engsel.rotation.x = -(o.buka == null ? 0.25 : o.buka);
    g.userData = { engsel, layar }; return g;
  }
  function jamDinding(o) {
    o = o || {}; const g = new T3.Group(), jam = o.jam == null ? 11 : o.jam, menit = o.menit || 0;
    mesh(new T3.CylinderGeometry(0.16, 0.16, 0.035, 32), mat("#2a2a2a", 0.5), g, 0, 0, 0).rotation.x = PI / 2;
    const tx = kanvas(256, 256, (c, w) => { c.fillStyle = "#fbf8f0"; c.beginPath(); c.arc(128, 128, 124, 0, PI * 2); c.fill(); for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; teksKanvas(c, String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96, 28, "#222"); } if (o.merek) teksKanvas(c, o.merek, 128, 175, 16, "#888", "center", "600"); });
    const muka = mesh(new T3.CircleGeometry(0.145, 32), mat("#ffffff", 0.6, { map: tx }), g, 0, 0, 0.019); muka.castShadow = false;
    const jarum = (pj, lb, sudut, z) => { const j = new T3.Group(); j.position.z = z; j.rotation.z = -sudut; g.add(j); mesh(new T3.BoxGeometry(lb, pj, 0.004), mat("#1a1a1a", 0.4), j, 0, pj / 2 - 0.01, 0); return j; };
    const jJam = jarum(0.075, 0.012, ((jam % 12) + menit / 60) / 12 * PI * 2, 0.024), jMenit = jarum(0.11, 0.008, menit / 60 * PI * 2, 0.028);
    g.userData = { setWaktu: (h, m) => { jJam.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; jMenit.rotation.z = -m / 60 * PI * 2; } }; return g;
  }
  // HP: layar canvas yang bisa diganti; setLayar({ judul, isi, warna, saldo }) menggambar notifikasi
  function hp(o) {
    o = o || {}; const g = new T3.Group();
    mesh(kotakBulat(0.075, 0.15, 0.009, 0.004, 4), mat("#1a1c22", 0.35, { metalness: 0.3 }), g);
    const c = document.createElement("canvas"); c.width = 300; c.height = 600; const x = c.getContext("2d"), tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding;
    const layar = mesh(new T3.PlaneGeometry(0.068, 0.138), new T3.MeshBasicMaterial({ map: tx, toneMapped: false }), g, 0, 0, 0.0047); layar.castShadow = false;
    function setLayar(n) {
      n = n || {}; const gr = x.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#2a3a6a"); gr.addColorStop(1, "#6a3a7a"); x.fillStyle = gr; x.fillRect(0, 0, 300, 600);
      teksKanvas(x, n.jam || "23:47", 150, 90, 64, "#fff", "center", "300");
      if (n.judul) { x.fillStyle = "rgba(255,255,255,.93)"; x.beginPath(); x.roundRect ? x.roundRect(14, 200, 272, 150, 22) : x.rect(14, 200, 272, 150); x.fill();
        x.fillStyle = n.warna || "#e8403a"; x.beginPath(); x.arc(52, 238, 22, 0, PI * 2); x.fill();
        teksKanvas(x, n.judul, 86, 238, 24, "#111", "left", "800"); const baris = (n.isi || "").split("\n"); baris.forEach((b, i) => teksKanvas(x, b, 30, 285 + i * 30, 22, "#333", "left", "500")); }
      if (n.saldo) teksKanvas(x, n.saldo, 150, 420, 38, n.saldoWarna || "#ff6a6a", "center", "900");
      tx.needsUpdate = true;
    }
    setLayar(o.layar); g.userData = { setLayar }; return g;
  }
  // gelas kopi kekinian (plastik, tutup, sedotan) + label harga
  function gelasKopi(o) {
    o = o || {}; const g = new T3.Group(), H = 0.15;
    mesh(new T3.CylinderGeometry(0.045, 0.034, H, 24, 1, true), new T3.MeshPhysicalMaterial({ color: lin("#ffffff"), roughness: 0.15, transparent: true, opacity: 0.35, side: T3.DoubleSide }), g, 0, H / 2, 0);
    mesh(new T3.CylinderGeometry(0.041, 0.033, H * 0.8, 24), mat("#8a5a3a", 0.4), g, 0, H * 0.4, 0);
    mesh(new T3.CylinderGeometry(0.039, 0.035, H * 0.15, 24), mat("#e8d8c0", 0.6), g, 0, H * 0.72, 0);
    mesh(new T3.CylinderGeometry(0.047, 0.047, 0.008, 24), mat("#ffffff", 0.3), g, 0, H + 0.004, 0);
    const sd = mesh(new T3.CylinderGeometry(0.004, 0.004, 0.12, 8), mat("#1a1a1a", 0.4), g, 0.01, H + 0.05, 0); sd.rotation.z = 0.12;
    const lt = kanvas(256, 96, (c, w, h) => { c.fillStyle = "#2a1a10"; c.fillRect(0, 0, w, h); teksKanvas(c, o.merek || "KOPI SUSU", w / 2, h / 2, 40, "#f2d8a8", "center", "900"); });
    mesh(new T3.CylinderGeometry(0.0435, 0.039, 0.04, 24, 1, true, -0.9, 1.8), mat("#ffffff", 0.5, { map: lt }), g, 0, H * 0.5, 0).castShadow = false;
    g.userData = { tinggi: H }; return g;
  }
  // label harga gantung/berdiri (kartu kuning, teks merah); kartu menghadap +z
  function labelHarga(teks, o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 0.2, H = W * 0.45;
    const tx = kanvas(512, 230, (c, w, h) => { c.fillStyle = o.dasar || "#ffd21a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c81e1e"; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); teksKanvas(c, teks, w / 2, h / 2 + 4, teks.length > 7 ? 92 : 120, o.warna || "#c81e1e", "center", "900"); });
    mesh(new T3.BoxGeometry(W, H, 0.006), [mat("#ffd21a"), mat("#ffd21a"), mat("#ffd21a"), mat("#ffd21a"), mat("#ffffff", 0.5, { map: tx }), mat("#ffd21a")], g, 0, 0, 0);
    return g;
  }
  function kardus(o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 0.32, H = o.tinggi || 0.2, D = o.dalam || 0.24;
    const kt = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#c8945a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(120,80,40,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 8); } });
    mesh(new T3.BoxGeometry(W, H, D), mat("#ffffff", 0.9, { map: kt }), g, 0, H / 2, 0);
    mesh(new T3.BoxGeometry(0.05, 0.002, D + 0.002), mat("#d8c8a0", 0.4), g, 0, H + 0.001, 0);
    if (o.stiker !== false) { const st = kanvas(320, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8403a"; c.fillRect(0, 0, w, 60); teksKanvas(c, "PAKET", w / 2, 30, 36, "#fff", "center", "900"); teksKanvas(c, o.stiker || "ONGKIR", w / 2, 105, 56, "#c81e1e", "center", "900"); teksKanvas(c, o.harga || "Rp 15.000", w / 2, 160, 34, "#222", "center", "800"); for (let i = 0; i < 24; i++) c.fillRect(30 + i * 11, 182, i % 3 ? 4 : 7, 14); });
      const s = mesh(new T3.PlaneGeometry(W * 0.55, W * 0.34), mat("#ffffff", 0.6, { map: st }), g, 0, H * 0.5, D / 2 + 0.002); s.castShadow = false; }
    return g;
  }
  // kalender 1 bulan (30 kotak); userData.kotak(i) -> posisi lokal tengah kotak ke-i (untuk menaruh gelas kopi mini)
  function kalender(o) {
    o = o || {}; const g = new T3.Group(), W = o.lebar || 1.4, H = W * 0.95, kol = 7, bar = 5, top = 0.16 * H;
    const tx = kanvas(1024, 972, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8403a"; c.fillRect(0, 0, w, h * 0.16); teksKanvas(c, o.bulan || "SEBULAN = 30 HARI", w / 2, h * 0.08, 70, "#fff", "center", "900");
      const cw = w / kol, ch = (h * 0.84) / bar, nH = o.hari || 30; c.strokeStyle = o.jelas ? "#8a8070" : "#d8d0c0"; c.lineWidth = o.jelas ? 5 : 4; for (let i = 0; i < 35; i++) { const x = (i % kol) * cw, y = h * 0.16 + Math.floor(i / kol) * ch; c.strokeRect(x, y, cw, ch); if (i < nH && i < 35) { if (o.jelas) teksKanvas(c, String(i + 1), x + cw / 2, y + ch / 2, 78, i % kol === 0 ? "#d8201a" : "#1e1e1e", "center", "900"); else teksKanvas(c, String(i + 1), x + 26, y + 26, 30, "#888", "center", "700"); } } });   // jelas: angka besar gelap di tengah kotak (terbaca di CU), Minggu merah
    mesh(new T3.BoxGeometry(W, H, 0.02), [mat("#eee"), mat("#eee"), mat("#eee"), mat("#eee"), mat("#ffffff", 0.8, { map: tx }), mat("#eee")], g, 0, H / 2, 0);
    const cw = W / kol, ch = (H - top) / bar;
    g.userData = { kotak: (i) => new V(-W / 2 + (i % kol + 0.5) * cw, H - top - (Math.floor(i / kol) + 0.55) * ch, 0.011), cw, ch }; return g;
  }
  // gulungan selotip: inti karton + gulungan pita bening kekuningan + ujung pita menjuntai (sumbu = y lokal)
  function selotipGulung() {
    const g = new T3.Group(), W = 0.026, ring = (rIn, rOut, w) => new T3.LatheGeometry([new T3.Vector2(rIn, -w / 2), new T3.Vector2(rOut, -w / 2), new T3.Vector2(rOut, w / 2), new T3.Vector2(rIn, w / 2), new T3.Vector2(rIn, -w / 2)], 32);
    mesh(ring(0.026, 0.03, W + 0.002), mat("#b08a5a", 0.9, { side: T3.DoubleSide }), g, 0, W / 2, 0);
    mesh(ring(0.03, 0.047, W), new T3.MeshPhysicalMaterial({ color: lin("#e8d498"), roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.92, side: T3.DoubleSide }), g, 0, W / 2, 0);
    const ujung = mesh(new T3.PlaneGeometry(W, 0.05), new T3.MeshPhysicalMaterial({ color: lin("#efe0aa"), roughness: 0.3, transparent: true, opacity: 0.85, side: T3.DoubleSide }), g, 0.047, W / 2, 0.02); ujung.rotation.set(0, P_2, 0.25);
    return g;
  }
  const P_2 = PI / 2;
  // ================= PROPERTI PASAR =================
  // wajan besi hitam berkilau + gagang kayu (asal di dasar, gagang ke +x); userData.gagang titik lokal pegangan
  function wajan(o) {
    o = o || {}; const g = new T3.Group(), s = o.besar ? 1.25 : 1, R = 0.17 * s;
    const pts = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * (PI / 2); pts.push(new T3.Vector2(Math.sin(a) * R, (1 - Math.cos(a)) * R * 0.42)); }
    const besi = new T3.MeshPhysicalMaterial({ color: lin("#2a2a2e"), roughness: 0.22, metalness: 0.85, clearcoat: 0.6, side: T3.DoubleSide });
    mesh(new T3.LatheGeometry(pts, 36), besi, g, 0, 0.004, 0);
    mesh(new T3.TorusGeometry(R, 0.006, 6, 36), besi, g, 0, R * 0.42, 0).rotation.x = PI / 2;
    const gg = mesh(new T3.CylinderGeometry(0.014, 0.017, 0.2 * s, 10), mat("#6a3a1a", 0.6), g, R + 0.1 * s, R * 0.42 + 0.025, 0); gg.rotation.z = PI / 2 - 0.25;
    g.userData = { gagang: new V(R + 0.13 * s, R * 0.42 + 0.035, 0) }; return g;
  }
  // panci aluminium + tutup + dua kuping
  function panci(o) {
    o = o || {}; const g = new T3.Group(), R = 0.13, H = 0.15, al = new T3.MeshPhysicalMaterial({ color: lin("#e4e8ee"), roughness: 0.3, metalness: 0.55, clearcoat: 0.8 });
    mesh(new T3.CylinderGeometry(R, R * 0.97, H, 32, 1, true), new T3.MeshPhysicalMaterial({ color: lin("#e4e8ee"), roughness: 0.3, metalness: 0.55, clearcoat: 0.8, side: T3.DoubleSide }), g, 0, H / 2, 0);
    mesh(new T3.CircleGeometry(R * 0.97, 32), al, g, 0, 0.003, 0).rotation.x = -PI / 2;
    const tutup = new T3.Group(); tutup.position.y = H; g.add(tutup); /* tutup selebar mulut panci (dulu kubah r 4,5 cm = tampak mini) */ const TQ = 0.55, TR = R * 1.04 / Math.sin(TQ), TC = TR * Math.cos(TQ); mesh(new T3.SphereGeometry(TR, 32, 8, 0, PI * 2, 0, TQ), new T3.MeshPhysicalMaterial({ color: lin("#e4e8ee"), roughness: 0.3, metalness: 0.55, clearcoat: 0.8, side: T3.DoubleSide }), tutup, 0, -TC, 0); mesh(new T3.TorusGeometry(R * 1.02, 0.005, 6, 32), al, tutup, 0, 0.002, 0).rotation.x = PI / 2; mesh(new T3.SphereGeometry(0.016, 10, 8), mat("#1a1a1a", 0.5), tutup, 0, TR - TC + 0.008, 0); tutup.userData.tombol = new V(0, TR - TC + 0.012, 0);
    for (const sx of [-1, 1]) { const k = mesh(new T3.TorusGeometry(0.025, 0.007, 6, 12, PI), mat("#1a1a1a", 0.5), g, sx * (R + 0.012), H * 0.8, 0); k.rotation.set(0, sx > 0 ? -PI / 2 : PI / 2, 0); }
    g.userData = { kuping: [new V(-R - 0.03, H * 0.8, 0), new V(R + 0.03, H * 0.8, 0)], tutup }; return g;
  }
  // baskom plastik
  function baskom(o) { o = o || {}; const g = new T3.Group(), w = mat(o.warna || "#e83a3a", 0.35, { side: T3.DoubleSide }); mesh(new T3.CylinderGeometry(0.17, 0.11, 0.09, 28, 1, true), w, g, 0, 0.045, 0); mesh(new T3.CircleGeometry(0.11, 28), w, g, 0, 0.002, 0).rotation.x = -PI / 2; mesh(new T3.TorusGeometry(0.17, 0.008, 6, 28), w, g, 0, 0.09, 0).rotation.x = PI / 2; return g; }
  // tumpukan sayur: kol, tomat, cabai, wortel
  function sayurTumpuk() {
    const g = new T3.Group(); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5; i++) { const k = mesh(new T3.IcosahedronGeometry(0.075, 1), mat("#8ac84a", 0.8), g, -0.8 + i * 0.12, 0.07, -0.05 + (i % 2) * 0.08); k.scale.set(1, 0.85, 1); }
    for (let i = 0; i < 14; i++) mesh(new T3.SphereGeometry(0.035, 12, 10), mat("#e8302a", 0.35), g, -0.1 + r() * 0.35, 0.035 + (i > 8 ? 0.05 : 0), -0.08 + r() * 0.2);
    for (let i = 0; i < 18; i++) { const c = mesh(new T3.ConeGeometry(0.009, 0.07, 6), mat(i % 3 ? "#d8201a" : "#3a9a2a", 0.4), g, 0.4 + r() * 0.25, 0.012, -0.08 + r() * 0.2); c.rotation.set(PI / 2, r() * PI, 0); }
    for (let i = 0; i < 8; i++) { const w = mesh(new T3.ConeGeometry(0.018, 0.13, 8), mat("#f08a2a", 0.5), g, 0.75 + r() * 0.2, 0.02, -0.06 + r() * 0.15); w.rotation.set(PI / 2, r() * PI, 0); }
    return g;
  }
  // kacamata hitam: pasang ke kepala tokoh (cari objek "mata"), kembalikan grup
  function kacamataHitam(k) {
    const m = k.root.getObjectByName("mata"); if (!m) return null; const KP = m.parent, mataAll = []; KP.children.forEach((c) => c.name === "mata" && mataAll.push(c));
    const g = new T3.Group(); g.name = "kacamata"; KP.add(g);
    const pusat = mataAll.reduce((a, c) => a.add(c.position), new V()).multiplyScalar(1 / mataAll.length), R = mataAll[0].position.length(), jarak = Math.abs(mataAll[0].position.x - (mataAll[1] || mataAll[0]).position.x) || R * 0.6;
    const lensa = new T3.MeshPhysicalMaterial({ color: 0x0a0a10, roughness: 0.05, metalness: 0.3, clearcoat: 1 }), bingkai = mat("#111111", 0.4);
    for (const sx of [-1, 1]) { const p = pusat.clone().add(new V(sx * jarak / 2, -R * 0.07, 0)).normalize().multiplyScalar(R * 1.26); const l = mesh(new T3.CircleGeometry(R * 0.36, 24), lensa, g, p.x, p.y, p.z); l.lookAt(p.clone().multiplyScalar(3)); l.scale.set(1.15, 0.85, 1); const b = mesh(new T3.TorusGeometry(R * 0.36, R * 0.035, 6, 24), bingkai, g, p.x, p.y, p.z); b.lookAt(p.clone().multiplyScalar(3)); b.scale.set(1.15, 0.85, 1); }
    const jem = pusat.clone().normalize().multiplyScalar(R * 1.24); mesh(new T3.BoxGeometry(jarak * 0.35, R * 0.03, R * 0.03), bingkai, g, jem.x, jem.y - R * 0.05, jem.z);
    return g;
  }
  // ikon gelas kopi datar (1x1, menghadap +z) untuk ditempel di kalender/grafis
  function ikonKopi() {
    const tx = kanvas(256, 256, (c) => { c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(70, 70); c.lineTo(186, 70); c.lineTo(170, 236); c.lineTo(86, 236); c.closePath(); c.fill(); c.fillStyle = "#8a5a3a"; c.beginPath(); c.moveTo(76, 100); c.lineTo(180, 100); c.lineTo(168, 228); c.lineTo(88, 228); c.closePath(); c.fill(); c.fillStyle = "#e8d8c0"; c.fillRect(78, 100, 100, 22); c.fillStyle = "#2a1a10"; c.fillRect(60, 56, 136, 18); c.fillRect(136, 8, 10, 52); c.strokeStyle = "#2a1a10"; c.lineWidth = 6; c.strokeRect(70, 70, 116, 166); });
    const m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.1, roughness: 0.7 })); return m;
  }
  // dompet lipat; userData.buka(k) 0 tertutup .. 1 terbuka
  function dompet() {
    const g = new T3.Group(), kulit = mat("#5a3420", 0.55), W = 0.11, H = 0.085;
    mesh(new T3.BoxGeometry(W, H, 0.012), kulit, g, 0, H / 2, 0);
    const e = new T3.Group(); e.position.set(-W / 2, 0, 0.006); g.add(e); mesh(new T3.BoxGeometry(W, H, 0.01), kulit, e, W / 2, H / 2, 0.005);
    const kartu = mesh(new T3.BoxGeometry(W * 0.8, 0.05, 0.002), mat("#2a8ad8", 0.4), g, 0.004, H * 0.7, 0.007);
    for (let i = 0; i < 3; i++) { const u = uang(); u.rotation.set(PI / 2, 0, 0); u.scale.setScalar(0.65); u.position.set(0, H * 0.62 + i * 0.004, -0.002); g.add(u); }
    // lubang di dasar dompet (untuk koin jatuh)
    mesh(new T3.CircleGeometry(0.01, 12), mat("#0a0a0a", 0.9, { side: T3.DoubleSide }), g, 0.02, -0.0005, 0).rotation.x = PI / 2;
    g.userData = { buka: (k) => { e.rotation.y = -PI * 0.85 * Math.min(1, Math.max(0, k)); }, lubang: new V(0.02, 0, 0) };
    return g;
  }
  function selotipLama() { const g = new T3.Group(); const r = mesh(new T3.TorusGeometry(0.035, 0.016, 12, 28), mat("#d8d0b0", 0.45), g, 0, 0.016, 0); r.rotation.x = PI / 2; mesh(new T3.CylinderGeometry(0.028, 0.028, 0.03, 20, 1, true), mat("#c8b890", 0.8, { side: T3.DoubleSide }), g, 0, 0.016, 0); const ujung = mesh(new T3.PlaneGeometry(0.03, 0.05), mat("#e8e0c0", 0.4, { side: T3.DoubleSide }), g, 0.05, 0.016, 0.02); ujung.rotation.y = 0.6; return g; }
  // tiang lampu jalan kayu + bohlam (emissive); userData.nyala(k)
  function lampuTiang() {
    const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.05, 0.06, 2.6, 10), mat("#6a4a2a", 0.85), g, 0, 1.3, 0);
    const lengan = mesh(new T3.BoxGeometry(0.5, 0.05, 0.05), mat("#6a4a2a", 0.85), g, 0.22, 2.45, 0);
    mesh(new T3.ConeGeometry(0.12, 0.08, 16, 1, true), mat("#3a3a3a", 0.5, { side: T3.DoubleSide }), g, 0.42, 2.38, 0);
    const bm = new T3.MeshStandardMaterial({ color: lin("#fff2c8"), emissive: lin("#ffd890"), emissiveIntensity: 3 }); const b = mesh(new T3.SphereGeometry(0.045, 14, 10), bm, g, 0.42, 2.33, 0); b.castShadow = false;
    const pl = new T3.PointLight(new T3.Color(1, 0.82, 0.55), 1.2, 6, 2); pl.position.set(0.42, 2.25, 0); g.add(pl);
    g.userData = { nyala: (k) => { bm.emissiveIntensity = 3 * k; pl.intensity = 1.2 * k; }, cahaya: pl }; return g;
  }

  // ---------- KERINGAT kartun (tetes terlempar dari kepala + tetes mengalir di pelipis + keringat dingin besar) ----------
  // const kr = Properti.keringat(scene, { realis: true }) -> hanya bulir kecil bening mengalir di dahi/pelipis (tanpa tetes terlempar & tetes dingin besar). tiap frame: kr.update(t, objekKepala, { kuat 0..1, R, pusat:V lokal, dingin 0..1, vel:V })
  function keringat(scene, o) {
    o = o || {}; const N = o.jumlah || 14, NS = 3;
    const pts = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (PI / 2); pts.push(new T3.Vector2(Math.sin(a), -Math.cos(a))); } for (let i = 1; i <= 8; i++) { const k = i / 8; pts.push(new T3.Vector2(Math.pow(1 - k, 1.6), k * 1.9)); }
    const geo = new T3.LatheGeometry(pts, 16);
    const m = new T3.MeshPhysicalMaterial({ color: lin("#a8dcff"), roughness: 0.05, clearcoat: 1, emissive: lin("#3a8ac8"), emissiveIntensity: 0.35 });
    const garis = new T3.MeshBasicMaterial({ color: 0x1a3a5a, side: T3.BackSide });
    if (o.realis) { m.emissiveIntensity = 0; m.transparent = true; m.opacity = 0.6; m.color = lin("#e8f4ff"); m.roughness = 0.0; m.transmission = 0; }
    const buat = () => { const g = new T3.Group(); const a = new T3.Mesh(geo, m); g.add(a); if (!o.realis) { const b = new T3.Mesh(geo, garis); b.scale.setScalar(1.18); g.add(b); } g.visible = false; scene.add(g); return g; };
    const terbang = Array.from({ length: N }, buat), alir = Array.from({ length: NS }, buat), dingin = buat();
    const hash = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
    const UP = new V(0, 1, 0), q = new T3.Quaternion(), c = new V(), d = new V();
    function update(t, kepala, u) {
      u = u || {}; const kuat = u.kuat || 0, R = u.R || 0.27, vel = u.vel || new V();
      if (!kepala) { [...terbang, ...alir, dingin].forEach((g) => (g.visible = false)); return; }
      kepala.updateWorldMatrix(true, false); kepala.getWorldQuaternion(q); c.copy(u.pusat || new V(0, 0.05, 0)); kepala.localToWorld(c);
      terbang.forEach((g, i) => {
        const T = 0.55 + hash(i) * 0.3, p = (t / T + hash(i + 5)) % 1, s = p * T;
        g.visible = !o.realis && kuat > 0.05 && hash(i + 9) < kuat;
        if (!g.visible) return;
        const sx = i % 2 ? 1 : -1; d.set(sx * (0.55 + hash(i + 1) * 0.45), 0.35 + hash(i + 2) * 0.55, -0.1 + hash(i + 3) * 0.5).normalize().applyQuaternion(q);
        const v = d.clone().multiplyScalar(0.7 + hash(i + 4) * 0.6).add(new V(0, 0.9, 0)).sub(vel.clone().multiplyScalar(0.25));
        g.position.copy(c).addScaledVector(d, R * 1.02).addScaledVector(v, s); g.position.y -= 4.9 * s * s;
        const vt = v.clone(); vt.y -= 9.8 * s; g.quaternion.setFromUnitVectors(UP, vt.normalize().negate());
        g.scale.setScalar((0.024 + hash(i + 6) * 0.014) * (1 - p * 0.35) * Math.min(1, p * 8));
      });
      alir.forEach((g, i) => {
        g.visible = kuat > 0.25; if (!g.visible) return;
        const lama = o.realis ? 3.2 : 1.6, p = (t / lama + i * 0.37) % 1, sx = i === 2 ? 0.15 : i ? 1 : -1, el = o.realis ? 0.45 - p * 0.35 : 0.55 - p * 0.75;
        d.set(sx * Math.cos(el) * 0.85, Math.sin(el), 0.45).normalize();
        g.position.copy(d).multiplyScalar(R * 1.01).add(u.pusat || new V(0, 0.05, 0)); kepala.localToWorld(g.position);
        g.quaternion.copy(q); g.scale.setScalar((o.realis ? 0.009 * Math.min(1, kuat * 1.5) : 0.02) * Math.min(1, p * 6) * (1 - Math.max(0, p - 0.85) * 6));
      });
      const dg = o.realis ? 0 : u.dingin || 0; dingin.visible = dg > 0.01;
      if (dingin.visible) { d.set(-0.78, 0.5, 0.38).normalize(); dingin.position.copy(d).multiplyScalar(R * 1.03).add(u.pusat || new V(0, 0.05, 0)); kepala.localToWorld(dingin.position); dingin.position.y -= (1 - dg) * 0.02; dingin.quaternion.copy(q); dingin.scale.setScalar(0.065 * dg); }
    }
    return { update };
  }

  // ---------- SEMBURAN AIR (partikel instanced, world space) ----------
  // const sb = Properti.semburan(scene, { perLubang }) ; sb.update(t, sumber:[{p:V world, n:V world}], { kuat, vel:V, v0 })
  function semburan(scene, o) {
    o = o || {}; const N = o.perLubang || 16, MAX = N * 12;
    const m = new T3.MeshPhysicalMaterial({ color: lin("#9fd4f2"), roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9, emissive: lin("#3a7aa8"), emissiveIntensity: 0.45 });
    const im = new T3.InstancedMesh(new T3.SphereGeometry(1, 8, 6), m, MAX); im.frustumCulled = false; im.castShadow = false; scene.add(im);
    const M = new T3.Matrix4(), q = new T3.Quaternion(), sc = new V(), p = new V(), ar = new V(), UP = new V(0, 1, 0);
    const hash = (i) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
    function update(t, src, u) {
      u = u || {}; const kuat = u.kuat == null ? 1 : u.kuat, vel = u.vel || new V(), v0 = (u.v0 || 1.1) * (0.4 + 0.6 * kuat), g = 9.8, T = 0.45; let c = 0;
      src.forEach((h, j) => { for (let i = 0; i < N && c < MAX; i++) {
        const id = j * N + i, ph = ((t * (1.6 + hash(id) * 0.6) + i / N + hash(id + 7)) % 1), s = ph * T;
        const vv = h.n.clone().multiplyScalar(v0 * (0.85 + hash(id + 3) * 0.3)).add(new V((hash(id + 1) - 0.5) * 0.12, 0, (hash(id + 2) - 0.5) * 0.12)).sub(vel);
        p.copy(h.p).addScaledVector(vv, s); p.y -= 0.5 * g * s * s;
        if (p.y < 0.004 || kuat < 0.02 || hash(id + 9) > 0.35 + 0.65 * kuat) { M.makeScale(0, 0, 0); im.setMatrixAt(c++, M); continue; }
        ar.copy(vv).setY(vv.y - g * s).normalize(); q.setFromUnitVectors(UP, ar);
        const r = (0.009 + hash(id + 5) * 0.006) * (1 - ph * 0.35); sc.set(r, r * 3, r); M.compose(p, q, sc); im.setMatrixAt(c++, M);
      } });
      for (; c < MAX; c++) { M.makeScale(0, 0, 0); im.setMatrixAt(c, M); }
      im.instanceMatrix.needsUpdate = true;
    }
    // tetes tunggal: posisi jatuh bebas dari titik p0 sejak waktu tAwal
    return { update, mesh: im };
  }


  // ================= ALAS KAKI & MASJID (konten Sandal Masjid) =================
  // garis telapak kaki (bidang XY, ujung jari di +y). sisi: "kiri" | "kanan" (jempol di sisi dalam)
  function telapak(L, W, sisi) {
    const s = new T3.Shape(), N = 48, dalam = sisi === "kiri" ? -1 : 1;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * PI * 2, sx = Math.sin(a), y = Math.cos(a) * L / 2, k = y / (L / 2);
      let w = (W / 2) * (0.8 + 0.2 * k);
      if (Math.sign(sx) === dalam) w -= (W / 2) * 0.16 * Math.exp(-(((k + 0.1) / 0.35) ** 2));
      if (k > 0.55) w *= 1 - ((k - 0.55) / 0.45) ** 2 * 0.25;
      const x = sx * w + (k > 0.3 ? dalam * 0.06 * W * (k - 0.3) : 0);
      if (i) s.lineTo(x, y); else s.moveTo(x, y);
    }
    return s;
  }
  const extrudeTelapak = (L, W, sisi, T, bev) => { const g = new T3.ExtrudeGeometry(telapak(L, W, sisi), { depth: T, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 }); g.rotateX(PI / 2); g.translate(0, T + bev, 0); return g; };
  // SANDAL JEPIT. Properti.sandal({ warna, alas, tali, sisi, putus, debu, kilap }) — asal di lantai, ujung ke +Z. userData.atas = tinggi pijakan
  function sandal(o) {
    o = o || {}; const g = new T3.Group(), L = o.panjang || 0.25, W = 0.095, sisi = o.sisi || "kanan", dl = sisi === "kiri" ? -1 : 1;
    const kusam = (h) => { const c = new T3.Color(h); if (o.debu) c.lerp(new T3.Color("#9a9286"), o.debu); return "#" + c.getHexString(); };
    const r = o.kilap ? 0.32 : o.debu ? 1 : 0.7;
    mesh(extrudeTelapak(L, W, sisi, 0.009, 0.0025), mat(kusam(o.alas || "#f2f0ea"), r), g);
    mesh(extrudeTelapak(L * 0.97, W * 0.95, sisi, 0.004, 0.0015), mat(kusam(o.warna || "#2a8ad8"), r), g, 0, 0.011, 0);
    const Y = 0.0185; g.userData.atas = Y;
    const tm = mat(kusam(o.tali || o.warna || "#2a8ad8"), o.kilap ? 0.3 : 0.6);
    const p0 = new V(dl * 0.012, Y, L * 0.29), tabung = (pts) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 20, 0.0055, 8), tm, g);
    if (!o.tanpaTali) mesh(new T3.CylinderGeometry(0.007, 0.009, 0.012, 10), tm, g, p0.x, Y + 0.004, p0.z);
    if (!o.tanpaTali) for (const sx of [1, -1]) {
      const a = new V(sx * W * 0.43, Y, -L * 0.03), m1 = new V(sx * W * 0.22 + p0.x * 0.5, Y + 0.032, L * 0.15);
      if (o.putus && sx === -dl) tabung([p0.clone().setY(Y + 0.008), new V(sx * W * 0.25, Y + 0.022, L * 0.18), new V(sx * W * 0.62, Y + 0.008, L * 0.1), new V(sx * W * 0.78, 0.004, L * 0.02)]);
      else { mesh(new T3.SphereGeometry(0.007, 10, 8), tm, g, a.x, Y + 0.002, a.z).scale.y = 0.6; tabung([p0.clone().setY(Y + 0.008), m1, new V(sx * W * 0.4, Y + 0.018, L * 0.04), a.clone().setY(Y + 0.004)]); }
    }
    if (o.putus) mesh(new T3.CylinderGeometry(0.004, 0.004, 0.006, 8), tm, g, -dl * W * 0.43, Y + 0.003, -L * 0.03);
    g.userData.sisi = sisi; return g;
  }
  // SARANG LABA-LABA (bidang transparan, sudut di kiri-bawah lokal). Properti.sarangLaba({ ukuran })
  function sarangLaba(o) {
    o = o || {}; const S = o.ukuran || 0.22, g = new T3.Group();
    const tx = kanvas(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2.5; const cx = 4, cy = h - 4, N = 9;
      for (let i = 0; i < N; i++) { const a = (i / (N - 1)) * PI / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * w, cy - Math.sin(a) * h); c.stroke(); }
      for (let r = 40; r < w; r += 44) { c.beginPath(); for (let i = 0; i < N; i++) { const a = (i / (N - 1)) * PI / 2, rr = r * (0.9 + rnd() * 0.12), x = cx + Math.cos(a) * rr, y = cy - Math.sin(a) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } });
    const m = mesh(new T3.PlaneGeometry(S, S), new T3.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.05, side: T3.DoubleSide, roughness: 0.4, emissive: lin("#ffffff"), emissiveIntensity: 0.2, depthWrite: false }), g, S / 2, S / 2, 0);
    m.castShadow = false; return g;
  }
  // RAK SANDAL kayu bertingkat. Properti.rakSandal({ lebar, tingkat, warna }) -> userData.slot(i, tk) = posisi lokal titik taruh, userData.nSlot
  function rakSandal(o) {
    o = o || {}; const g = new T3.Group(), L = o.lebar || 1.4, D = 0.34, n = o.tingkat || 3, jarak = 0.22, kaki = 0.06;
    const kayu = mat(o.warna || "#8a5a32", 0.75), gelap = mat("#5a3a1e", 0.8);
    const tinggi = kaki + n * jarak + 0.04;
    for (const x of [-L / 2, L / 2]) for (const z of [-D / 2, D / 2]) mesh(new T3.BoxGeometry(0.04, tinggi, 0.04), gelap, g, x, tinggi / 2, z);
    for (let t = 0; t < n; t++) { const y = kaki + t * jarak;
      for (let b = 0; b < 4; b++) mesh(new T3.BoxGeometry(L, 0.016, D / 4 - 0.012), kayu, g, 0, y, -D / 2 + D / 8 + b * D / 4);
      mesh(new T3.BoxGeometry(L, 0.03, 0.02), gelap, g, 0, y + 0.012, D / 2); }
    mesh(new T3.BoxGeometry(L + 0.06, 0.03, D + 0.04), gelap, g, 0, tinggi, 0);
    const nS = Math.floor(L / 0.24);
    g.userData = { nSlot: nS, tingkat: n, slot: (i, tk) => new V(-L / 2 + (L / nS) * (i + 0.5), kaki + tk * jarak + 0.008, 0), tinggi };
    return g;
  }
  // isi rak: daftar { i, tk, warna, tali, sepasang (default true), sisi, putus, debu, kilap, nama, geser } -> objek sandal per nama
  function isiRak(rak, daftar) {
    const out = {};
    daftar.forEach((d) => { const p = rak.userData.slot(d.i, d.tk), dua = d.sepasang !== false;
      const buat = (sisi, dx) => { const s = sandal(Object.assign({}, d, { sisi })); s.position.set(p.x + dx, p.y, p.z + (rnd() - 0.5) * 0.02); s.rotation.y = (rnd() - 0.5) * 0.18; rak.add(s); return s; };
      if (dua) { const a = buat("kiri", 0.052), b = buat("kanan", -0.052); if (d.nama) out[d.nama] = [a, b]; }
      else { const s = buat(d.sisi || "kanan", d.geser || 0); if (d.nama) out[d.nama] = s; } });
    return out;
  }
  // SEPATU TOKO (sneaker tanpa merek). Properti.sepatu({ warna, aksen, sol, sisi })
  function sepatu(o) {
    o = o || {}; const g = new T3.Group(), L = 0.28, sisi = o.sisi || "kanan", wr = mat(o.warna || "#e8403a", 0.55);
    mesh(extrudeTelapak(L, 0.105, sisi, 0.022, 0.004), mat(o.sol || "#f4f2ec", 0.6), g);
    mesh(new T3.SphereGeometry(1, 32, 20), wr, g, 0, 0.045, -0.005).scale.set(0.05, 0.05, 0.13);
    mesh(new T3.SphereGeometry(1, 24, 16), wr, g, 0, 0.075, -0.07).scale.set(0.048, 0.055, 0.06);
    const lb = mesh(new T3.CircleGeometry(1, 24), mat("#2a2420", 0.9), g, 0, 0.129, -0.075); lb.scale.set(0.034, 0.042, 1); lb.rotation.x = -PI / 2 + 0.15;
    for (const sx of [1, -1]) { const ak = mesh(new T3.TorusGeometry(0.06, 0.007, 6, 24, PI * 0.9), mat(o.aksen || "#ffffff", 0.5), g, sx * 0.049, 0.05, -0.02); ak.rotation.set(0, sx * PI / 2, 0.2); ak.scale.set(1, 0.7, 1.4); }
    for (let i = 0; i < 4; i++) mesh(new T3.BoxGeometry(0.05, 0.006, 0.008), mat("#ffffff", 0.6), g, 0, 0.093 - i * 0.008, 0.01 + i * 0.022).rotation.x = 0.5;
    mesh(new T3.SphereGeometry(1, 20, 12), mat(o.sol || "#f4f2ec", 0.6), g, 0, 0.03, 0.105).scale.set(0.046, 0.022, 0.03);
    return g;
  }
  // PECI hitam di kepala tokoh Rig3D. Properti.pasangPeci(k, { warna, lepasTopi:true }) -> grup peci
  function pasangPeci(k, o) {
    o = o || {}; const R = k.U.kepalaR, f = R / 0.28, pc = new T3.Group(); pc.name = "peci"; k.J.tengkorak.add(pc); pc.rotation.x = -0.08;
    const hm = mat(o.warna || "#141414", 0.75);
    // badan peci: tutup atas harus di atas ubun-ubun (R) agar kepala tidak menembus (dulu tampak "bolong")
    const Y0 = R * 0.8, Hc = 0.135 * f, atas = Y0 + Hc / 2;
    mesh(new T3.CylinderGeometry(0.205 * f, 0.214 * f, Hc, 48, 1, true), mat(o.warna || "#141414", 0.75, { side: T3.DoubleSide }), pc, 0, Y0, 0);
    const tp = mesh(new T3.SphereGeometry(0.205 * f, 40, 10, 0, PI * 2, 0, 0.35), hm, pc, 0, atas - 0.205 * f * Math.cos(0.35), 0); tp.scale.y = 0.6;
    mesh(new T3.CircleGeometry(0.206 * f, 40), hm, pc, 0, atas - 0.001 * f, 0).rotation.x = -PI / 2;
    const ls = new T3.Mesh(new T3.TorusGeometry(0.212 * f, 0.005, 6, 48), mat("#3a3a3a", 0.6)); ls.rotation.x = PI / 2; ls.position.y = Y0 - 0.035 * f; pc.add(ls);
    if (o.lepasTopi !== false && k.topi) k.topi(false);
    const ra = k.root.getObjectByName("rambutAtas"); if (ra) ra.visible = false;   // poni runcing tidak menembus peci
    return pc;
  }
  // ALAS KAKI tokoh Rig3D: Properti.alasKaki(k, "sepatu" | "sandal" | "nyeker", { warna, kilap })
  function alasKaki(k, mode, o) {
    o = o || {}; const kunci = mode + "|" + (o.warna || "") + "|" + (o.warnaKanan || "") + "|" + (o.kilap ? 1 : 0);
    if (k.st._alas === kunci) return; k.st._alas = kunci;   // bangun ulang hanya bila berubah (aman dipanggil tiap frame)
    const mk = k.U.mata_kaki, kulit = mat(k.D.warna.kulit, 0.6);
    for (const s of ["L", "R"]) {
      const sp = k.root.getObjectByName("sepatu" + s); if (!sp) continue; sp.visible = mode === "sepatu";
      let al = k.root.getObjectByName("alas" + s); if (al) al.parent.remove(al);
      if (mode === "sepatu") continue;
      al = new T3.Group(); al.name = "alas" + s; sp.parent.add(al);
      const naik = mode === "sandal" ? 0.015 : 0, sg = s === "L" ? 1 : -1;
      mesh(new T3.SphereGeometry(1, 24, 16), kulit, al, 0, -mk + 0.028 + naik, 0.035).scale.set(0.042, 0.028, 0.098);
      for (let i = 0; i < 5; i++) { const sdl = mode === "sandal", j = mesh(new T3.SphereGeometry(i ? (sdl ? 0.0075 : 0.009) : (sdl ? 0.0095 : 0.012), 10, 8), kulit, al, sg * (0.025 - i * 0.0115), -mk + (sdl ? 0.017 : 0.012) + naik, (sdl ? 0.11 : 0.118) - Math.abs(i - 0.6) * 0.006); j.scale.y = 0.8; }   // jari kaki: versi bersandal lebih kecil & menyatu dengan punggung kaki
      if (mode === "sandal") { const w = (s === "R" && o.warnaKanan) || o.warna || "#2a8ad8";
        const sd = sandal({ warna: w, kilap: o.kilap, sisi: s === "L" ? "kiri" : "kanan", tanpaTali: true }); sd.position.set(0, -mk, 0.035); sd.scale.set(0.95, 0.8, 0.86); al.add(sd);
        // tali jepit DIPAKAI: pasak di sela jempol & jari kedua, tali melengkung di atas punggung kaki lalu turun ke tepi sol (bentuk Y)
        const tm = mat(w, o.kilap ? 0.3 : 0.6), alas = -mk + 0.0185 * 0.8, cy = -mk + 0.043 + naik, px = sg * 0.019, pz = 0.108;
        const tabung = (pts, r) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 24, r || 0.0058, 8), tm, al);
        mesh(new T3.CylinderGeometry(0.0045, 0.006, 0.014, 10), tm, al, px, alas + 0.007, pz);
        for (const sx of [1, -1]) tabung([new V(px, alas + 0.012, pz), new V(px * 0.7 + sx * 0.01, cy + 0.004, 0.094), new V(sx * 0.028, cy + 0.012, 0.066), new V(sx * 0.043, cy - 0.002, 0.046), new V(sx * 0.046, alas + 0.004, 0.036)]);
        for (const sx of [1, -1]) mesh(new T3.SphereGeometry(0.0065, 10, 8), tm, al, sx * 0.046, alas + 0.003, 0.036).scale.y = 0.6; }
    }
  }


  // KANTONG KRESEK (plastik, kusut) untuk membawa sandal. Properti.kresek({ warna }) — asal di titik pegangan (atas), menggantung ke -Y
  function kresek(o) {
    o = o || {}; const g = new T3.Group(), m = mat(o.warna || "#2a2a2a", 0.35, { side: T3.DoubleSide });
    const geo = new T3.SphereGeometry(0.1, 20, 14), p = geo.attributes.position, v = new V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + Math.sin(v.x * 60) * 0.04 + Math.cos(v.y * 70 + v.z * 40) * 0.05; p.setXYZ(i, v.x * 1.05 * k, v.y * 1.25 * k, v.z * 0.7 * k); }
    geo.computeVertexNormals(); mesh(geo, m, g, 0, -0.17, 0);
    for (const sx of [1, -1]) { const t = mesh(new T3.TorusGeometry(0.035, 0.008, 6, 14, PI), m, g, sx * 0.03, -0.045, 0); t.rotation.z = sx * 0.2; }
    return g;
  }

  // KOIN BESAR penjelasan (diameter ±0,24 m, berdiri menghadap +z). koinBesar({ pecah:true }) -> dua belahan kusam bergeser
  function koinBesar(o) {
    o = o || {}; const g = new T3.Group(), Rr = 0.12, T = 0.03, pecah = !!o.pecah;
    const muka = kanvas(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, pecah ? "#c8c0a8" : "#ffe680"); gr.addColorStop(1, pecah ? "#8a8270" : "#d8a020"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = pecah ? "#6a6250" : "#b07a10"; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 18, 0, PI * 2); c.stroke(); teksKanvas(c, "Rp", w / 2, h / 2 + 4, 104, pecah ? "#5a5240" : "#9a6408", "center", "900"); });
    muka.center.set(0.5, 0.5); muka.rotation = PI / 2;
    const mSisi = mat(pecah ? "#9a927e" : "#e8b030", 0.35, { metalness: pecah ? 0.2 : 0.8 }), mMuka = mat("#ffffff", 0.35, { map: muka, metalness: pecah ? 0.1 : 0.5 });
    const belah = (a0, dx, rz) => { const b = new T3.Group(); const m = mesh(new T3.CylinderGeometry(Rr, Rr, T, 40, 1, false, a0, pecah ? PI : PI * 2), [mSisi, mMuka, mMuka], b); m.rotation.x = PI / 2; b.position.set(dx, Rr, 0); b.rotation.z = rz; g.add(b); return b; };
    if (!pecah) belah(0, 0, 0); else { belah(0, 0.03, -0.18); belah(PI, -0.03, 0.18); }
    g.userData = { jari: Rr }; return g;
  }
  // STOPWATCH besar (diameter ±0,26 m, muka ke +z). userData.setDetik(d) memutar jarum merah (60 dtk = 1 putaran)
  function stopwatch(o) {
    o = o || {}; const g = new T3.Group(), Rr = 0.13;
    const badan = mesh(new T3.CylinderGeometry(Rr, Rr, 0.05, 48), mat(o.warna || "#f2c230", 0.4, { metalness: 0.3 }), g, 0, Rr + 0.02, 0); badan.rotation.x = PI / 2;
    const muka = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#fbfaf4"; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, PI * 2); c.fill(); c.strokeStyle = "#222"; c.lineCap = "round";
      for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, r1 = w / 2 - 22, r0 = i % 5 ? r1 - 18 : r1 - 40; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0); c.lineTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1); c.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; teksKanvas(c, String(i * 5 || 60), w / 2 + Math.sin(a) * 160, h / 2 - Math.cos(a) * 160, 40, "#222", "center", "900"); } });
    const mk2 = mesh(new T3.CircleGeometry(Rr * 0.86, 48), mat("#ffffff", 0.5, { map: muka }), g, 0, Rr + 0.02, 0.026); mk2.castShadow = false;
    const jarum = new T3.Group(); jarum.position.set(0, Rr + 0.02, 0.03); g.add(jarum);
    mesh(new T3.BoxGeometry(0.008, Rr * 0.8, 0.004), mat("#e8281e", 0.5), jarum, 0, Rr * 0.32, 0); mesh(new T3.CylinderGeometry(0.012, 0.012, 0.01, 16), mat("#e8281e", 0.5), jarum).rotation.x = PI / 2;
    mesh(new T3.CylinderGeometry(0.018, 0.018, 0.04, 16), mat("#c8c8c8", 0.3, { metalness: 0.8 }), g, 0, 2 * Rr + 0.04, 0);
    mesh(new T3.CylinderGeometry(0.03, 0.03, 0.018, 16), mat(o.warna || "#f2c230", 0.4, { metalness: 0.3 }), g, 0, 2 * Rr + 0.07, 0);
    const tb = mesh(new T3.CylinderGeometry(0.014, 0.014, 0.03, 12), mat("#c8c8c8", 0.3, { metalness: 0.8 }), g, Rr * 0.78, Rr * 1.78 + 0.02, 0); tb.rotation.z = -0.8;
    mesh(new T3.BoxGeometry(0.1, 0.02, 0.06), mat("#2a2a2a", 0.7), g, 0, 0.01, 0);
    g.userData = { setDetik: (d) => { jarum.rotation.z = -(d / 60) * PI * 2; } }; return g;
  }
  // ======================= KEBUN MANGGA (konten Mangga Gratis) =======================
  // MANGGA satu buah (asal di pangkal tangkai, buah menggantung ke -y). Properti.mangga({ matang 0..1, ukuran })
  function mangga(o) {
    o = o || {}; const g = new T3.Group(), k = o.matang == null ? 0.4 : o.matang, s = o.ukuran || 1;
    const c = new T3.Color("#5a9a2a").lerp(new T3.Color("#f2b62a"), k), pipi = new T3.Color("#e8602a");
    const geo = new T3.SphereGeometry(1, 20, 14), p = geo.attributes.position, warnaV = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, x * (1 - 0.18 * y), y, z + 0.18 * (1 - y * y) * (x > 0 ? 0.6 : 0) - 0.12 * y * y);   // bentuk ginjal, ujung bawah melengkung
      const cc = c.clone(); if (k > 0.5 && x > 0.2 && y > -0.2) cc.lerp(pipi, (k - 0.5) * 0.9 * x); cc.convertSRGBToLinear(); warnaV.push(cc.r, cc.g, cc.b); }
    geo.setAttribute("color", new T3.Float32BufferAttribute(warnaV, 3)); geo.computeVertexNormals();
    const b = mesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }), g, 0, -0.105 * s, 0); b.scale.set(0.068 * s, 0.1 * s, 0.06 * s); b.rotation.z = 0.15;
    mesh(new T3.CylinderGeometry(0.004, 0.005, 0.03, 6), mat("#5a4a2a", 0.8), g, 0, -0.012, 0);
    return g;
  }
  // KULIT MANGGA bekas makan (tergeletak di tanah) + biji. Properti.kulitMangga()
  function kulitMangga() {
    const g = new T3.Group(), km = mat("#e8b22a", 0.6, { side: T3.DoubleSide });
    for (let i = 0; i < 3; i++) { const k = mesh(new T3.SphereGeometry(0.06, 12, 8, 0, PI * 2, 0, 1.1), km, g, (rnd() - 0.5) * 0.12, 0.012, (rnd() - 0.5) * 0.12); k.rotation.set(PI + 0.3 * rnd(), rnd() * 6, 0.4); k.scale.set(1, 0.35, 1.4); }
    const bj = mesh(new T3.SphereGeometry(0.045, 12, 10), mat("#f2e2a8", 0.8), g, 0.05, 0.02, 0.03); bj.scale.set(1, 0.5, 1.6);
    return g;
  }
  // POHON MANGGA. Properti.pohonMangga({ buah 0..1, daun 0..1, tinggi, lebar, seed })
  //   userData: { buah: [Group mangga...] (urut dari yang terendah), setBuah(f) tampilkan sebagian, tajuk, dahan: [ujung dahan lokal], tinggi }
  function pohonMangga(o) {
    o = o || {}; const g = new T3.Group(), H = o.tinggi || 4.4, L = o.lebar || 2.2, f = o.daun == null ? 1 : o.daun; let sd = o.seed || 7; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const kulitTx = kanvas(256, 512, (c, w, h) => { c.fillStyle = "#6a4a2e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = ["#4a3220", "#7a5a3a", "#5a3e26"][i % 3]; c.fillRect(r2() * w, r2() * h, 2 + r2() * 4, 20 + r2() * 60); } }, [2, 1]);
    const kulit = new T3.MeshStandardMaterial({ map: kulitTx, roughness: 0.95 }), Tb = H * 0.38;
    mesh(new T3.CylinderGeometry(0.15, 0.24, Tb, 14), kulit, g, 0, Tb / 2, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.3, ak = mesh(new T3.ConeGeometry(0.08, 0.5, 6), kulit, g, Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2); ak.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }   // akar
    const pusat = new V(0, H * 0.66, 0), dahan = [];
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, ujung = new V(Math.cos(a) * L * 0.55, Tb + 0.5 + r2() * 0.9, Math.sin(a) * L * 0.45);
      mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([new V(0, Tb - 0.25, 0), new V(ujung.x * 0.4, Tb + 0.15, ujung.z * 0.4), ujung]), 12, 0.07 - i * 0.004, 7), kulit, g); dahan.push(ujung); }
    const daunTx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#2f6e2a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const x = r2() * w, y = r2() * h, a = r2() * PI; c.fillStyle = ["#3f8a34", "#2a5e24", "#4f9a3a", "#357a2e", "#6aaa48"][i % 5];
      c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 14, 4.5, 0, 0, PI * 2); c.fill(); c.restore(); } }, [2, 2]);
    const daunM = new T3.MeshStandardMaterial({ map: daunTx, roughness: 0.8, vertexColors: true });
    const tajuk = new T3.Group(); g.add(tajuk); const nGumpal = Math.max(3, Math.round(11 * (0.4 + 0.6 * f))), gumpal = [];
    for (let i = 0; i < nGumpal; i++) { const a = (i / nGumpal) * PI * 2 * 1.7 + r2(), rr = i === 0 ? 0 : (0.45 + r2() * 0.55) * L * 0.62, R = (0.75 + r2() * 0.45) * L * 0.42 * (f < 0.6 ? 0.25 + 0.75 * f : 0.75 + 0.25 * f);
      let p = new V(Math.cos(a) * rr, pusat.y + (r2() - 0.4) * H * 0.2 + (i === 0 ? 0.3 : 0), Math.sin(a) * rr * 0.85);
      if (f < 0.6) p = dahan[i % dahan.length].clone().add(new V((r2() - 0.5) * 0.3, 0.1 + r2() * 0.15, (r2() - 0.5) * 0.3));   // daun jarang: gumpal kecil menempel di ujung dahan (tidak melayang)
      const geo = new T3.IcosahedronGeometry(1, 3), ps = geo.attributes.position, cw = [];
      for (let j = 0; j < ps.count; j++) { const v = new V().fromBufferAttribute(ps, j), n = 1 + 0.16 * Math.sin(v.x * 5.1 + i) * Math.sin(v.y * 4.3) * Math.sin(v.z * 4.7 + i * 2); v.multiplyScalar(n); v.y *= 0.82; ps.setXYZ(j, v.x, v.y, v.z);
        const t = 0.55 + 0.45 * (v.y * 0.5 + 0.5); cw.push(t * 0.95, t, t * 0.9); }
      geo.setAttribute("color", new T3.Float32BufferAttribute(cw, 3)); geo.computeVertexNormals();
      const m = mesh(geo, daunM, tajuk, p.x, p.y, p.z); m.scale.setScalar(R); gumpal.push({ p, R }); }
    // buah: menggantung di sisi bawah gumpal
    const calon = []; gumpal.forEach(({ p, R }) => { for (let j = 0; j < 7; j++) { const a = r2() * PI * 2, el = -0.15 - r2() * 0.55, d = new V(Math.cos(a) * Math.cos(el), Math.sin(el) * 0.82, Math.sin(a) * Math.cos(el)); calon.push(p.clone().add(d.multiplyScalar(R * 0.97))); } });
    calon.sort((a, b) => a.y - b.y); const nBuah = Math.round(Math.min(calon.length, 60) * (o.buah == null ? 1 : o.buah)), buah = [];
    for (let i = 0; i < nBuah; i++) { const b = mangga({ matang: 0.25 + r2() * 0.7, ukuran: (o.ukuranBuah || 1.35) * (0.9 + r2() * 0.25) }); b.position.copy(calon[Math.floor(i * calon.length / Math.max(nBuah, 1))]); b.rotation.y = r2() * 6; b.userData.asal = b.position.clone(); g.add(b); buah.push(b); }
    buah.sort((a, b) => a.position.y - b.position.y);
    g.userData = { buah, tajuk, dahan, tinggi: H, setBuah(f2) { const n = Math.round(buah.length * f2); buah.forEach((b, i) => (b.visible = i >= buah.length - n)); } };
    return g;
  }
  // PAPAN TULISAN di tiang (asal di tanah, muka ke +z). Properti.papanTulisan({ baris: [[teks, px, warna]], latar, bingkai, lebar, tinggi, tiang, miring })
  function papanTulisan(o) {
    o = o || {}; const g = new T3.Group(), Wd = o.lebar || 0.9, Ht = o.tinggi || 0.6, Tg = o.tiang == null ? 0.9 : o.tiang;
    const kayu = mat("#7a5230", 0.85);
    for (const sx of [-1, 1]) mesh(new T3.BoxGeometry(0.06, Tg + Ht, 0.06), kayu, g, sx * Wd * 0.4, (Tg + Ht) / 2, -0.04);
    const ph = 1024, pw = Math.round(1024 * Wd / Ht);
    const tx = kanvas(pw, ph, (c, w, h) => { c.fillStyle = o.latar || "#f4ecd8"; c.fillRect(0, 0, w, h);
      c.globalAlpha = 0.12; c.fillStyle = "#000"; for (let i = 0; i < 9; i++) c.fillRect(0, (i + 1) * h / 10, w, 4); c.globalAlpha = 1;
      c.lineWidth = 34; c.strokeStyle = o.bingkai || "#6a4a2a"; c.strokeRect(17, 17, w - 34, h - 34);
      const B = o.baris || [["GRATIS", 300, "#1a8a3a"]], tot = B.reduce((s, b) => s + b[1] * 1.12, 0); let y = (h - tot) / 2;
      B.forEach(([t, px, wr]) => { y += px * 0.56; c.font = "900 " + px + "px Arial Black, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        let s = 1; const mw = c.measureText(t).width; if (mw > w * 0.86) s = (w * 0.86) / mw; c.save(); c.translate(w / 2, y); c.scale(s, 1);
        c.lineWidth = px * 0.12; c.strokeStyle = "rgba(255,255,255,.85)"; c.strokeText(t, 0, 0); c.fillStyle = wr; c.fillText(t, 0, 0); c.restore(); y += px * 0.56; }); });
    const papan = mesh(new T3.BoxGeometry(Wd, Ht, 0.035), [kayu, kayu, kayu, kayu, mat("#ffffff", 0.75, { map: tx }), kayu], g, 0, Tg + Ht / 2, 0);
    papan.rotation.z = o.miring || 0; g.userData = { papan, tengah: new V(0, Tg + Ht / 2, 0) }; return g;
  }
  // LONCENG kecil bertali (asal di titik gantung, menggantung ke -y). userData.ayun(sudut)
  function lonceng(o) {
    o = o || {}; const g = new T3.Group(), ay = new T3.Group(), Tl = o.tali || 0.3; g.add(ay);   // o.tali: panjang tali (m)
    mesh(new T3.CylinderGeometry(0.005, 0.005, Tl, 5), mat("#c8a65a", 0.8), ay, 0, -Tl / 2, 0); const isi = new T3.Group(); isi.position.y = 0.3 - Tl; ay.add(isi);
    const pts = [new T3.Vector2(0.002, 0), new T3.Vector2(0.03, -0.005), new T3.Vector2(0.04, -0.04), new T3.Vector2(0.05, -0.09), new T3.Vector2(0.07, -0.12), new T3.Vector2(0.065, -0.125)];
    mesh(new T3.LatheGeometry(pts, 24), mat("#e8b830", 0.3, { metalness: 0.85, side: T3.DoubleSide }), isi, 0, -0.29, 0);
    mesh(new T3.SphereGeometry(0.016, 10, 8), mat("#8a6a2a", 0.4, { metalness: 0.6 }), isi, 0, -0.4, 0);
    g.userData = { ayun: (a) => { ay.rotation.z = a; } }; return g;
  }
  // KERANJANG BAMBU berisi mangga. Properti.keranjangMangga({ isi })
  function keranjangMangga(o) {
    o = o || {}; const g = new T3.Group();
    const anyam = kanvas(256, 128, (c, w, h) => { c.fillStyle = "#b8904a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { c.fillStyle = ((x + y) / 16) % 4 < 2 ? "#d8b064" : "#9a7438"; c.fillRect(x + (y / 16 % 2) * 16, y, 16, 15); } }, [6, 2]);
    const pts = [new T3.Vector2(0.001, 0), new T3.Vector2(0.15, 0), new T3.Vector2(0.2, 0.08), new T3.Vector2(0.24, 0.17), new T3.Vector2(0.25, 0.18)];
    mesh(new T3.LatheGeometry(pts, 28), new T3.MeshStandardMaterial({ map: anyam, roughness: 0.9, side: T3.DoubleSide }), g);
    const rim = mesh(new T3.TorusGeometry(0.245, 0.014, 8, 32), mat("#8a6a32", 0.8), g, 0, 0.18, 0); rim.rotation.x = PI / 2;
    // 3 lapis (pusat buah di y 0,07 / 0,13 / 0,19), buah rebah searah keliling supaya tidak menembus dinding
    const LAPIS = [[0, 0.07, 0.0], [5, 0.07, 0.11], [6, 0.135, 0.12], [3, 0.195, 0.06]], n = o.isi || 15; let i = 0;
    LAPIS.forEach(([m, y, r], L) => { for (let j = 0; j < Math.max(1, m) && i < n; j++, i++) { const a = j * (2 * PI / Math.max(1, m)) + L * 0.6, b = mangga({ matang: 0.55 + rnd() * 0.4 });
      b.rotation.set(PI / 2 + (rnd() - 0.5) * 0.3, -a + (rnd() - 0.5) * 0.3, 0); const off = new T3.Vector3(0, -0.105, 0).applyEuler(b.rotation); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r).sub(off); g.add(b); } });
    return g;
  }
  // KARDUS "JANGAN DIBUKA!" (muka ke +z). userData.tutup = Group tutup (rotasi x untuk getar/membuka)
  function kotakJanganDibuka(o) {
    o = o || {}; const g = new T3.Group(), S = o.ukuran || 0.45;
    const kt = (teks) => kanvas(512, 512, (c, w, h) => { c.fillStyle = "#c8945a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = "rgba(120,80,40," + rnd() * 0.15 + ")"; c.fillRect(rnd() * w, rnd() * h, 2, 8); }
      if (teks) { c.save(); c.translate(w / 2, h / 2); c.rotate(-0.08); c.font = "900 108px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#d8201a"; c.fillText("JANGAN", 0, -70); c.fillText("DIBUKA!", 0, 60);
        c.lineWidth = 14; c.strokeStyle = "#d8201a"; c.strokeRect(-230, -150, 460, 290); c.restore(); } });
    const polos = mat("#ffffff", 0.9, { map: kt(false) }), muka = mat("#ffffff", 0.9, { map: kt(true) });
    mesh(new T3.BoxGeometry(S, S, S), [polos, polos, polos, polos, muka, polos], g, 0, S / 2, 0);
    const tutup = new T3.Group(); tutup.position.set(0, S, -S / 2); g.add(tutup);
    mesh(new T3.BoxGeometry(S * 1.02, 0.02, S * 1.02), polos, tutup, 0, 0.01, S / 2);
    mesh(new T3.BoxGeometry(0.08, 0.022, S * 1.03), mat("#d8c898", 0.5), tutup, 0, 0.013, S / 2);   // selotip
    g.userData = { tutup }; return g;
  }
  // SAPU LIDI bergagang. Asal di ujung lidi (menyentuh tanah), sumbu +y ke gagang. userData.genggam(f) = titik lokal sepanjang gagang (0 bawah .. 1 atas)
  function sapuLidi(o) {
    o = o || {}; const g = new T3.Group(), Lg = o.gagang || 1.0, Ll = 0.42, lidi = mat("#c8a050", 0.8);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2, r = 0.03 + (i % 3) * 0.025, x = Math.cos(a) * r * 2.2, z = Math.sin(a) * r * 0.7;
      const m = mesh(new T3.CylinderGeometry(0.0025, 0.004, Ll, 4), lidi, g, x / 2, Ll / 2, z / 2); m.rotation.set(-z * 1.3, 0, x * 1.3); }
    const ikat = mesh(new T3.CylinderGeometry(0.03, 0.035, 0.07, 10), mat("#8a3a2a", 0.7), g, 0, Ll, 0);
    mesh(new T3.CylinderGeometry(0.016, 0.016, Lg, 8), mat("#9a6a3a", 0.6), g, 0, Ll + Lg / 2, 0);
    g.userData = { genggam: (f) => new V(0, Ll + Lg * f, 0), panjang: Ll + Lg }; return g;
  }
  // --- PANCI SAKTI ---
  // panci gosong terbalik (pantat hitam di atas). Asal = bibir panci di meja; userData.atas = tinggi permukaan jelaga
  function panciGosong(o) {
    o = o || {}; const g = new T3.Group(), R = o.r || 0.17, H = o.h || 0.16, al = new T3.MeshPhysicalMaterial({ color: lin("#c8ccd2"), roughness: 0.4, metalness: 0.5, side: T3.DoubleSide });
    const tx = kanvas(1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0c0b0a"); gr.addColorStop(0.45, "#1c1916"); gr.addColorStop(0.75, "#6e6862"); gr.addColorStop(1, "#c8ccd2"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { const x = (i * 173) % w, l = h * (0.35 + ((i * 37) % 40) / 100), g2 = c.createLinearGradient(0, 0, 0, l); g2.addColorStop(0, "rgba(10,9,8,.95)"); g2.addColorStop(1, "rgba(10,9,8,0)"); c.fillStyle = g2; c.fillRect(x, 0, 14 + (i % 5) * 8, l); } });
    mesh(new T3.CylinderGeometry(R * 0.96, R, H, 48, 1, true), mat("#ffffff", 0.75, { map: tx, side: T3.DoubleSide }), g, 0, H / 2, 0);
    const ta = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#100e0d"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { const a = i * 2.4, r = Math.sqrt(i / 500) * 250; c.fillStyle = ["#1d1a18", "#080707", "#2a2522"][i % 3]; c.globalAlpha = 0.6; c.beginPath(); c.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 5 + (i * 7) % 14, 0, PI * 2); c.fill(); } });
    mesh(new T3.CircleGeometry(R * 0.96, 48), mat("#ffffff", 0.95, { map: ta }), g, 0, H, 0).rotation.x = -PI / 2;
    mesh(new T3.TorusGeometry(R * 0.955, 0.008, 8, 48), mat("#12100f", 0.9), g, 0, H - 0.002, 0).rotation.x = PI / 2;
    mesh(new T3.TorusGeometry(R, 0.008, 8, 48), al, g, 0, 0.008, 0).rotation.x = PI / 2;
    for (const sx of [-1, 1]) { const k = mesh(new T3.TorusGeometry(0.035, 0.009, 8, 16, PI), mat("#1a1a1a", 0.5), g, sx * R, H * 0.3, 0); k.rotation.set(PI / 2, 0, sx > 0 ? -PI / 2 : PI / 2); }
    g.userData = { atas: H, r: R, kuping: [new V(-R - 0.035, H * 0.3, 0), new V(R + 0.035, H * 0.3, 0)] }; return g;
  }
  // kaleng kas RT: kotak bertulisan, tutup berengsel (userData.buka(0..1))
  function kalengKas() {
    const g = new T3.Group(), W = 0.3, H = 0.16, D = 0.2, t = 0.008, m = mat("#d84a3a", 0.4, { metalness: 0.2 });
    const tx = kanvas(512, 272, (c, w, h) => { c.fillStyle = "#d84a3a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff4d8"; c.fillRect(50, 50, w - 100, h - 100); c.fillStyle = "#7a1a10"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 110px Arial Black, Arial"; c.fillText("KAS RT", w / 2, h / 2 + 6, w - 130); });
    mesh(new T3.BoxGeometry(W, H, t), m, g, 0, H / 2, -D / 2); mesh(new T3.BoxGeometry(W, H, t), mat("#ffffff", 0.45, { map: tx }), g, 0, H / 2, D / 2);
    for (const sx of [-1, 1]) mesh(new T3.BoxGeometry(t, H, D), m, g, sx * W / 2, H / 2, 0);
    mesh(new T3.BoxGeometry(W, t, D), mat("#5a1a14", 0.8), g, 0, t / 2, 0);
    const eng = new T3.Group(); eng.position.set(0, H, -D / 2); g.add(eng); mesh(new T3.BoxGeometry(W + 0.014, 0.02, D + 0.014), m, eng, 0, 0.01, D / 2);
    g.userData = { buka: (w) => { eng.rotation.x = -1.9 * w; } }; return g;
  }
  // kamera CCTV; o.bohong = kabel putus menjuntai
  function cctv(o) {
    o = o || {}; const g = new T3.Group(), p = mat("#eef0f2", 0.35), h = mat("#15161a", 0.25);
    mesh(new T3.CylinderGeometry(0.06, 0.06, 0.02, 24), p, g, 0, 0.16, -0.12).rotation.x = PI / 2; mesh(new T3.CylinderGeometry(0.016, 0.016, 0.16, 12), p, g, 0, 0.11, -0.05).rotation.x = 0.95;
    const b = new T3.Group(); b.rotation.x = 0.22; g.add(b); mesh(new T3.CylinderGeometry(0.065, 0.065, 0.24, 32), p, b, 0, 0, 0.03).rotation.x = PI / 2; mesh(new T3.CylinderGeometry(0.05, 0.05, 0.02, 32), h, b, 0, 0, 0.145).rotation.x = PI / 2;
    mesh(new T3.SphereGeometry(0.026, 20, 14), new T3.MeshPhysicalMaterial({ color: lin("#22304a"), roughness: 0.08, clearcoat: 1 }), b, 0, 0, 0.152);
    if (o.bohong) { const kv = new T3.CatmullRomCurve3([new V(0, 0, -0.09), new V(0.03, -0.1, -0.12), new V(-0.02, -0.2, -0.1), new V(0.03, -0.27, -0.06)]); mesh(new T3.TubeGeometry(kv, 24, 0.008, 8), h, g); mesh(new T3.CylinderGeometry(0.004, 0.004, 0.03, 6), mat("#d88a3a", 0.3, { metalness: 0.8 }), g, 0.035, -0.28, -0.055); }
    return g;
  }
  window.Properti = { panciGosong, kalengKas, cctv, piringNasi, sendok, tikar, bukuCatatan, kasur, bantal, selimut, kursi, cangkul, ikanAsin, kotakBulat, ember, gentong, sumur, semburan, uang, koin, meja, laptop, jamDinding, hp, gelasKopi, labelHarga, kardus, kalender, ikonKopi, dompet, selotip: selotipGulung, lampuTiang, keringat, wajan, panci, baskom, sayurTumpuk, kacamataHitam, sandal, sarangLaba, rakSandal, isiRak, sepatu, pasangPeci, alasKaki, kresek, koinBesar, stopwatch, mangga, kulitMangga, pohonMangga, papanTulisan, lonceng, keranjangMangga, kotakJanganDibuka, sapuLidi };
})();
