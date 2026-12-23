// ==========================================================================
// SET-KANTOR3D.JS — kantor kecil siang hari yang cerah (pustaka bersama, 15 Des 2026; dibuat untuk "Mirip Mantan"). Pasang setelah properti3d.js.
//   const KT = SetKantorSiang.buat(scene, { asal })  -> ruangan x −5..5, z −3.6 (dinding belakang)..+3.4 (depan terbuka), plafon y 3.
//     Meja menghadap +Z; pegawai duduk di belakang meja (z meja − 0.55) menghadap +Z ke kamera.
//     KT.meja.{ rina, dodi, joni, latar1, latar2, latar3 } -> { grup, atas (y), kursi (V lantai tempat duduk), depan (V berdiri di depan meja) }
//     KT.pot (pot lidah mertua kecil di meja Rina; userData.tanah = V lokal mulut pot; dunia: KT.pot.localToWorld(tanah)) · KT.bingkai (bingkai foto di meja Rina, telungkup; userData.setFoto(canvas), userData.set(bangun, putar))
//     KT.kipas.update(t) · KT.update(t) · KT.titik.{ pintu, lorong }
//   Properti.kursiKantor() · Properti.monitorPC() · Properti.potLidahMertua() · Properti.dispenserGalon() · Properti.kipasBerdiri() · Properti.lemariArsip() · Properti.bingkaiFoto()
//   Properti.kotakGorengan() (kotak mika berisi gorengan; butuh properti-gorengan3d.js) · Properti.cangkirKopi()
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, P = window.Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  const kanvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const teks = (c, s, x, y, px, warna, al, berat) => { c.font = `${berat || "900"} ${px}px Arial Black, Arial, sans-serif`; c.fillStyle = warna; c.textAlign = al || "center"; c.textBaseline = "middle"; c.fillText(s, x, y); };
  let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------------- PROPERTI ----------------
  function kursiKantor(o) {   // kursi kantor hitam beroda, menghadap +Z, dudukan y 0.47
    o = o || {}; const g = new T3.Group(), hit = mat(o.warna || "#24262c", 0.55), besi = mat("#8a8e96", 0.3, { metalness: 0.7 });
    const dd = mesh(new T3.BoxGeometry(0.48, 0.08, 0.46), hit, g, 0, 0.47, 0); dd.geometry.translate(0, 0, 0);
    const sd = mesh(new T3.BoxGeometry(0.46, 0.5, 0.07), hit, g, 0, 0.82, -0.24); sd.rotation.x = -0.1;
    mesh(new T3.CylinderGeometry(0.025, 0.025, 0.3, 10), besi, g, 0, 0.28, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, k = mesh(new T3.BoxGeometry(0.03, 0.03, 0.28), besi, g, Math.sin(a) * 0.14, 0.07, Math.cos(a) * 0.14); k.rotation.y = a; mesh(new T3.SphereGeometry(0.03, 10, 8), hit, g, Math.sin(a) * 0.27, 0.03, Math.cos(a) * 0.27); }
    for (const sx of [1, -1]) { mesh(new T3.BoxGeometry(0.04, 0.03, 0.26), hit, g, sx * 0.25, 0.66, -0.02); mesh(new T3.BoxGeometry(0.025, 0.18, 0.025), besi, g, sx * 0.25, 0.56, -0.1); }
    g.userData.dudukY = 0.5; return g;
  }
  function monitorPC(o) {   // monitor + keyboard; layar menghadap +Z (ke pegawai di −Z? tidak: layar menghadap pegawai = −Z). Asal di dasar.
    o = o || {}; const g = new T3.Group(), hit = mat("#1e2026", 0.4);
    mesh(new T3.BoxGeometry(0.2, 0.012, 0.14), hit, g, 0, 0.006, 0); mesh(new T3.BoxGeometry(0.04, 0.2, 0.03), hit, g, 0, 0.1, 0.01);
    const lyr = mesh(new T3.BoxGeometry(0.5, 0.31, 0.03), hit, g, 0, 0.33, 0.0);
    const tx = kanvas(500, 310, (c, w, h) => { c.fillStyle = "#e9eef5"; c.fillRect(0, 0, w, h); c.fillStyle = o.warna || "#2a6ad8"; c.fillRect(0, 0, w, 30); c.strokeStyle = "#b8c4d4"; c.lineWidth = 2; for (let y = 50; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 84) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x, h); c.stroke(); } });
    const ly = mesh(new T3.PlaneGeometry(0.47, 0.28), new T3.MeshBasicMaterial({ map: tx, toneMapped: false }), g, 0, 0.33, -0.016, false); ly.rotation.y = PI;
    const kb = mesh(new T3.BoxGeometry(0.42, 0.02, 0.14), mat("#d8dade", 0.5), g, 0, 0.01, -0.28); kb.castShadow = false;
    mesh(new T3.BoxGeometry(0.06, 0.02, 0.1), mat("#d8dade", 0.5), g, 0.3, 0.01, -0.3);
    return g;
  }
  function potLidahMertua() {   // pot plastik coklat + sansevieria; tinggi ±0.95. userData.tanah = mulut pot (lokal)
    const g = new T3.Group(), pm = mat("#8a4a2a", 0.6);
    mesh(new T3.CylinderGeometry(0.2, 0.15, 0.36, 28), pm, g, 0, 0.18, 0); mesh(new T3.TorusGeometry(0.2, 0.018, 8, 28), pm, g, 0, 0.36, 0).rotation.x = PI / 2;
    mesh(new T3.CylinderGeometry(0.19, 0.19, 0.01, 24), mat("#3a2616", 0.95), g, 0, 0.34, 0, false);
    const dm = new T3.MeshStandardMaterial({ map: kanvas(64, 256, (c, w, h) => { c.fillStyle = "#3a7a3a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 18) { c.fillStyle = "#24522a"; c.fillRect(0, y, w, 7); } c.fillStyle = "#d8c84a"; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); }), roughness: 0.6, side: T3.DoubleSide });
    for (let i = 0; i < 11; i++) { const a = i * 2.39, r = 0.04 + 0.08 * rnd(), tg = 0.45 + 0.35 * rnd(), d = new T3.Mesh(new T3.PlaneGeometry(0.075, tg, 1, 4), dm); const p = d.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j) / tg + 0.5; p.setX(j, p.getX(j) * (1 - 0.85 * y * y)); } d.geometry.translate(0, tg / 2, 0); d.position.set(Math.sin(a) * r, 0.34, Math.cos(a) * r); d.rotation.set(Math.cos(a) * 0.15, a, -Math.sin(a) * 0.15); d.castShadow = true; g.add(d); }
    g.userData.tanah = new V(0, 0.36, 0); return g;
  }
  function dispenserGalon() {
    const g = new T3.Group(); mesh(new T3.BoxGeometry(0.32, 0.95, 0.32), mat("#f2f2ee", 0.5), g, 0, 0.475, 0);
    mesh(new T3.BoxGeometry(0.2, 0.12, 0.02), mat("#2a2a30", 0.4), g, 0, 0.62, 0.16); for (const [x, w] of [[-0.05, "#2a6ad8"], [0.05, "#d83a2a"]]) mesh(new T3.CylinderGeometry(0.012, 0.012, 0.04, 8), mat(w, 0.4), g, x, 0.66, 0.18).rotation.x = PI / 2;
    mesh(new T3.CylinderGeometry(0.15, 0.15, 0.42, 28), new T3.MeshPhysicalMaterial({ color: lin("#8ac8f0"), roughness: 0.08, transmission: 0, transparent: true, opacity: 0.55 }), g, 0, 1.16, 0);
    mesh(new T3.CylinderGeometry(0.05, 0.05, 0.03, 16), mat("#2a6ad8", 0.4), g, 0, 1.385, 0); return g;
  }
  function kipasBerdiri() {   // userData.update(t): baling berputar, kepala menoleh pelan
    const g = new T3.Group(), pt = mat("#f2f0ea", 0.5), bir = mat("#3a8ad8", 0.4);
    mesh(new T3.CylinderGeometry(0.2, 0.22, 0.04, 28), pt, g, 0, 0.02, 0); mesh(new T3.CylinderGeometry(0.02, 0.02, 1.1, 10), pt, g, 0, 0.57, 0);
    const kp = grup(g, 0, 1.15, 0); mesh(new T3.SphereGeometry(0.07, 16, 12), pt, kp, 0, 0, -0.06);
    const bl = grup(kp, 0, 0, 0.04); for (let i = 0; i < 3; i++) { const d = mesh(new T3.SphereGeometry(1, 16, 8), bir, bl, Math.sin(i * 2.09) * 0.09, Math.cos(i * 2.09) * 0.09, 0); d.scale.set(0.06, 0.1, 0.01); d.rotation.z = -i * 2.09; }
    const jr = new T3.MeshStandardMaterial({ color: lin("#e8e8e8"), roughness: 0.4, wireframe: true }); mesh(new T3.SphereGeometry(0.2, 16, 6, 0, PI * 2, 0, 0.6), jr, kp, 0, 0, -0.12, false).rotation.x = PI / 2;
    g.userData.update = (t) => { bl.rotation.z = -t * 18; kp.rotation.y = 0.5 * Math.sin(t * 0.5); }; return g;
  }
  function lemariArsip() {   // lemari besi abu + ordner warna-warni di rak atas
    const g = new T3.Group(), ab = mat("#9aa0a8", 0.45, { metalness: 0.4 });
    mesh(new T3.BoxGeometry(0.9, 1.9, 0.42), ab, g, 0, 0.95, 0); mesh(new T3.BoxGeometry(0.84, 0.95, 0.02), mat("#1e2026", 0.6), g, 0, 1.4, 0.2, false);
    const W = ["#d83a2a", "#2a6ad8", "#e8b82a", "#2a9a5a", "#d83a2a", "#8a4ab8", "#2a6ad8", "#e87a2a"];
    for (const y of [1.0, 1.46]) W.forEach((w, i) => { const o = mesh(new T3.BoxGeometry(0.075, 0.36, 0.3), mat(w, 0.6), g, -0.33 + i * 0.094, y + 0.18, 0.02); o.rotation.z = (rnd() - 0.5) * 0.05; mesh(new T3.PlaneGeometry(0.05, 0.12), mat("#f6f2e6", 0.7), o, 0, 0.05, 0.151, false); });
    for (const y of [0.98, 1.44]) mesh(new T3.BoxGeometry(0.86, 0.02, 0.36), ab, g, 0, y, 0.02);
    for (const y of [0.25, 0.7]) { mesh(new T3.BoxGeometry(0.84, 0.4, 0.02), ab, g, 0, y, 0.215); mesh(new T3.BoxGeometry(0.16, 0.03, 0.03), mat("#d8dade", 0.3, { metalness: 0.6 }), g, 0, y + 0.1, 0.235); }
    return g;
  }
  // bingkai foto meja: piv (putar arah) -> engsel di tepi bawah (bangun) -> muka (foto menghadap +Z lokal).
  //   userData.set(bangun 0 = telungkup di meja .. 1 = berdiri, putar rad) · setFoto(canvas) · muka (Object3D untuk kamera insert)
  function bingkaiFoto() {
    const g = new T3.Group(), piv = grup(g, 0, 0, 0), ky = mat("#6a3a20", 0.45), W = 0.24, H = 0.19, D = 0.018;
    const eng = grup(piv, 0, 0, D / 2), muka = grup(eng, 0, 0, -D / 2);
    mesh(new T3.BoxGeometry(W, H, D), ky, muka, 0, H / 2, 0);
    const fm = new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); const foto = mesh(new T3.PlaneGeometry(W - 0.04, H - 0.04), fm, muka, 0, H / 2, D / 2 + 0.0005, false);
    mesh(new T3.PlaneGeometry(W - 0.04, H - 0.04), new T3.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.08 }), muka, 0, H / 2, D / 2 + 0.002, false);
    const sd = mesh(new T3.BoxGeometry(0.03, 0.15, 0.006), ky, muka, 0, 0.07, -0.05); sd.rotation.x = 0.55;
    g.userData = { foto, muka, W: W - 0.04, H: H - 0.04,
      setFoto(cv) { fm.map = new T3.CanvasTexture(cv); fm.map.encoding = T3.sRGBEncoding; fm.needsUpdate = true; },
      set(bangun, putar) { piv.rotation.y = putar || 0; eng.rotation.x = (1 - bangun) * (PI / 2) - 0.18 * bangun; sd.visible = bangun > 0.6; g.updateMatrixWorld(true); } };
    g.userData.set(0, 0); return g;
  }
  function cangkirKopi() {   // gelas kertas kopi panas bertutup + lengan kardus. Asal di dasar. userData.isi = puncak cairan (lokal)
    const g = new T3.Group(), H = 0.12;
    mesh(new T3.CylinderGeometry(0.04, 0.03, H, 24), mat("#f6f2ea", 0.6), g, 0, H / 2, 0);
    mesh(new T3.CylinderGeometry(0.041, 0.037, 0.045, 24), mat("#b07a48", 0.8), g, 0, H * 0.5, 0);
    mesh(new T3.CylinderGeometry(0.043, 0.043, 0.012, 24), mat("#3a2a1e", 0.5), g, 0, H + 0.006, 0);
    g.userData = { tinggi: H, bibir: new V(0.04, H, 0) }; return g;
  }
  function kotakGorengan() {   // kotak mika terbuka berisi 6 gorengan (bakwan & tempe). Asal di dasar
    const g = new T3.Group(); mesh(new T3.BoxGeometry(0.26, 0.05, 0.18), new T3.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.45 }), g, 0, 0.025, 0, false);
    mesh(new T3.BoxGeometry(0.25, 0.004, 0.17), mat("#f4efe2", 0.9), g, 0, 0.004, 0, false);
    const isi = []; if (P.gorengan) for (let i = 0; i < 6; i++) { const q = P.gorengan({ jenis: i % 3 === 1 ? "tempe" : "bakwan", seed: i + 3 }); q.scale.setScalar(0.62); q.position.set(-0.08 + (i % 3) * 0.08, 0.008 + (i > 2 ? 0.02 : 0), -0.045 + (i > 2 ? 0.07 : 0)); q.rotation.y = i * 1.3; g.add(q); isi.push(q); }
    g.userData.isi = isi; return g;
  }
  Object.assign(P, { kursiKantor, monitorPC, potLidahMertua, dispenserGalon, kipasBerdiri, lemariArsip, bingkaiFoto, cangkirKopi, kotakGorengan });

  // ---------------- RUANGAN ----------------
  function buat(scene, o) {
    o = o || {}; const A = o.asal || new V(0, 0, 0), G = grup(scene, A.x, A.y, A.z), X0 = -5, X1 = 5, Z0 = -3.6, Z1 = 3.4, H = 3.0;
    // lantai keramik 40 cm krem
    const lt = kanvas(512, 512, (c, w) => { c.fillStyle = "#cfc6b4"; c.fillRect(0, 0, w, w); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = 236 + Math.round((rnd() - 0.5) * 10); c.fillStyle = `rgb(${k},${k - 6},${k - 16})`; c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } });
    lt.wrapS = lt.wrapT = T3.RepeatWrapping; lt.repeat.set((X1 - X0) / 1.6, (Z1 - Z0 + 4) / 1.6);
    mesh(new T3.PlaneGeometry(X1 - X0, Z1 - Z0 + 4), new T3.MeshStandardMaterial({ map: lt, roughness: 0.35 }), G, 0, 0, (Z0 + Z1 + 4) / 2, false).rotation.x = -PI / 2;
    // dinding hijau pupus + lis bawah kayu
    const dw = mat("#dfe6cf", 0.92), lis = mat("#7a5434", 0.6);
    const dinding = (w, x, z, ry) => { const d = grup(G, x, 0, z); d.rotation.y = ry; mesh(new T3.BoxGeometry(w, H, 0.12), dw, d, 0, H / 2, 0, false); mesh(new T3.BoxGeometry(w, 0.12, 0.14), lis, d, 0, 0.06, 0.01); return d; };
    // dinding belakang dengan 3 jendela (langit siang + kerai)
    const db = grup(G, 0, 0, Z0), JW = 1.3, JY0 = 1.0, JY1 = 2.3, JX = [-3, 0.2, 3.2];
    let xa = X0; [...JX.map((x) => [x - JW / 2, x + JW / 2]), [X1, X1]].forEach(([a, b]) => { if (a > xa) mesh(new T3.BoxGeometry(a - xa, H, 0.12), dw, db, (xa + a) / 2, H / 2, 0, false); xa = b; });
    for (const x of JX) { mesh(new T3.BoxGeometry(JW, JY0, 0.12), dw, db, x, JY0 / 2, 0); mesh(new T3.BoxGeometry(JW, H - JY1, 0.12), dw, db, x, (JY1 + H) / 2, 0);
      const kus = mat("#f4f2ec", 0.5); for (const xx of [-JW / 2, 0, JW / 2]) mesh(new T3.BoxGeometry(0.05, JY1 - JY0, 0.14), kus, db, x + xx, (JY0 + JY1) / 2, 0); for (const y of [JY0, JY1]) mesh(new T3.BoxGeometry(JW + 0.05, 0.05, 0.16), kus, db, x, y, 0);
      for (let y = JY1 - 0.04; y > JY0 + 0.5; y -= 0.06) mesh(new T3.BoxGeometry(JW - 0.06, 0.012, 0.05), mat("#eae6da", 0.6), db, x, y, 0.1, false).rotation.x = 0.5;   // kerai separuh turun
    }
    const luar = kanvas(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#8cc4f2"); g.addColorStop(1, "#e2f0fa"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#6aa86a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 64 + rnd() * 30, h * 0.92, 40 + rnd() * 30, 0, PI * 2); c.fill(); } c.fillStyle = "#c8ccd4"; c.fillRect(300, h * 0.45, 90, h); c.fillStyle = "#b0b6c0"; for (let y = h * 0.5; y < h; y += 22) for (let x = 310; x < 380; x += 22) c.fillRect(x, y, 12, 12); });
    mesh(new T3.PlaneGeometry(12, 3), new T3.MeshBasicMaterial({ map: luar, toneMapped: false, color: new T3.Color(1.25, 1.25, 1.25) }), G, 0, 1.6, Z0 - 0.9, false);
    dinding(Z1 - Z0, X0, (Z0 + Z1) / 2, PI / 2);
    // dinding kanan dengan pintu (x = 5, z 0.6..1.6)
    const dk = grup(G, X1, 0, 0); dk.rotation.y = -PI / 2; const PZ0 = 0.5, PZ1 = 1.5;
    const seg = (a, b, y0, y1) => mesh(new T3.BoxGeometry(b - a, y1 - y0, 0.12), dw, dk, -(a + b) / 2, (y0 + y1) / 2, 0, false);   // dinding tak membayang: tak ada garis bayangan miring di wajah
    seg(Z0, PZ0, 0, H); seg(PZ1, Z1, 0, H); seg(PZ0, PZ1, 2.15, H); const kp = mat("#7a5434", 0.55); for (const z of [PZ0, PZ1]) mesh(new T3.BoxGeometry(0.07, 2.15, 0.16), kp, dk, -z, 1.075, 0); mesh(new T3.BoxGeometry(1.07, 0.07, 0.16), kp, dk, -(PZ0 + PZ1) / 2, 2.15, 0);
    // dinding depan: bidang satu sisi menghadap ke dalam (−Z) -> kamera di luar ruangan menembus, kamera di dalam melihat dinding + jendela
    const dd = kanvas(1024, 300, (c, w, h) => { c.fillStyle = "#dfe6cf"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a5434"; c.fillRect(0, h - 12, w, 12); for (const x0 of [180, 640]) { const g = c.createLinearGradient(0, 70, 0, 200); g.addColorStop(0, "#8cc4f2"); g.addColorStop(1, "#dcefd8"); c.fillStyle = g; c.fillRect(x0, 80, 200, 120); c.strokeStyle = "#f4f2ec"; c.lineWidth = 8; c.strokeRect(x0, 80, 200, 120); c.beginPath(); c.moveTo(x0 + 100, 80); c.lineTo(x0 + 100, 200); c.stroke(); }
      c.fillStyle = "#c89a5a"; c.fillRect(440, 95, 150, 95); c.fillStyle = "#fff"; c.fillRect(452, 106, 50, 36); c.fillRect(512, 112, 64, 30); c.fillStyle = "#ffd23a"; c.fillRect(470, 150, 46, 30); });
    const dDep = mesh(new T3.PlaneGeometry(X1 - X0, H), new T3.MeshStandardMaterial({ map: dd, roughness: 0.9 }), G, 0, H / 2, Z1, false); dDep.rotation.y = PI; dDep.castShadow = false;
    // plafon (tak membayang: matahari tetap menerangi dalam) + lampu TL
    mesh(new T3.BoxGeometry(X1 - X0, 0.06, Z1 - Z0), mat("#f4f2ec", 0.9), G, 0, H, (Z0 + Z1) / 2, false).castShadow = false;
    const tl = new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 2.25, 2.1) }); for (const x of [-2.5, 0, 2.5]) for (const z of [-1.5, 1.2]) { mesh(new T3.BoxGeometry(1.2, 0.04, 0.12), tl, G, x, H - 0.04, z, false); }
    const lampu = []; for (const [x, z] of [[-2.2, -0.4], [1.8, -0.4]]) { const l = new T3.PointLight(new T3.Color(1, 0.98, 0.92), 3.2, 9, 1.6); l.position.set(x, H - 0.3, z); G.add(l); lampu.push(l); }
    // poster ironis + papan + jam
    const poster = kanvas(512, 340, (c, w, h) => { c.fillStyle = "#fff7e0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1f5fc8"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); teks(c, "BUDAYA KERJA", w / 2, 62, 40, "#1f5fc8"); teks(c, "SENYUM", w / 2, 132, 62, "#d83a2a"); teks(c, "SAPA", w / 2, 202, 62, "#e8a01a"); teks(c, "SALAM", w / 2, 272, 62, "#2a9a5a"); c.font = "70px serif"; c.fillText("☺", w - 64, 66); });
    mesh(new T3.PlaneGeometry(0.95, 0.63), mat("#ffffff", 0.7, { map: poster }), G, -1.4, 1.95, Z0 + 0.07, false);
    const papan = kanvas(512, 300, (c, w, h) => { c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a8e96"; c.lineWidth = 14; c.strokeRect(0, 0, w, h); teks(c, "JADWAL PIKET", w / 2, 40, 30, "#333"); c.strokeStyle = "#c8ccd2"; c.lineWidth = 3; for (let y = 70; y < h; y += 38) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); } ["Senin  Dodi", "Selasa  Rina", "Rabu  Tono", "Kamis  Sri"].forEach((s, i) => teks(c, s, 40, 92 + i * 38, 22, "#2a4a8a", "left", "700")); });
    mesh(new T3.PlaneGeometry(0.85, 0.5), mat("#ffffff", 0.6, { map: papan }), G, 1.6, 1.85, Z0 + 0.07, false);
    if (P.jamDinding) { const j = P.jamDinding({ jam: 9, menit: 10 }); j.position.set(1.65, 2.55, Z0 + 0.08); G.add(j); }
    // perabot dinding
    const arsip = lemariArsip(); arsip.position.set(-4.45, 0, -2.2); arsip.rotation.y = PI / 2; G.add(arsip);
    const arsip2 = lemariArsip(); arsip2.position.set(4.45, 0, -2.6); arsip2.rotation.y = -PI / 2; G.add(arsip2);
    const disp = dispenserGalon(); disp.position.set(4.6, 0, 2.6); disp.rotation.y = -PI / 2; G.add(disp);
    const kipas = kipasBerdiri(); kipas.position.set(-4.4, 0, 1.6); kipas.rotation.y = PI / 2 + 0.4; G.add(kipas);
    // meja-meja: [nama, x, z, warna layar, berantakan]
    const MJ = {}, kayu = mat("#b88a5a", 0.55), kayuG = mat("#8a6440", 0.6);
    const pasangMeja = (nama, x, z, layar, isi, sisi) => { sisi = sisi || -1;
      const g = grup(G, x, 0, z), W = 1.3, D = 0.7, T = 0.75;
      mesh(new T3.BoxGeometry(W, 0.04, D), kayu, g, 0, T - 0.02, 0); mesh(new T3.BoxGeometry(0.42, T - 0.04, D - 0.04), kayuG, g, W / 2 - 0.23, (T - 0.04) / 2, 0); mesh(new T3.BoxGeometry(0.04, T - 0.04, D - 0.04), kayuG, g, -W / 2 + 0.03, (T - 0.04) / 2, 0); mesh(new T3.BoxGeometry(W - 0.06, 0.4, 0.02), kayuG, g, 0, T - 0.24, D / 2 - 0.04);
      for (const y of [0.18, 0.42, 0.62]) mesh(new T3.BoxGeometry(0.08, 0.02, 0.02), mat("#d8dade", 0.3, { metalness: 0.6 }), g, W / 2 - 0.23, y, -D / 2 - 0.01);
      if (isi === "rina" && P.laptop) { const l = P.laptop({ judul: "ARSIP_2011.xlsx", buka: 0.2 }); l.position.set(-0.05, T, -0.12); l.rotation.y = PI; g.add(l); }   // laptop rendah: wajah Rina terlihat dari depan, kiri, kanan
      else { const m = monitorPC({ warna: layar }); m.position.set(0.4 * sisi, T, 0.05); m.rotation.y = 0.55 * sisi; g.add(m); }
      const map = (dx, dz, n, w) => { for (let i = 0; i < n; i++) { const q = mesh(new T3.BoxGeometry(0.24, 0.012, 0.32), mat(w[i % w.length], 0.8), g, dx + (rnd() - 0.5) * 0.02, T + 0.006 + i * 0.013, dz); q.rotation.y = (rnd() - 0.5) * 0.15; } };
      if (isi !== "kosong") { if (isi !== "rina") map(-0.47 * sisi, -0.05, 3 + Math.floor(rnd() * 3), ["#e8d8a8", "#f2f0ea", "#d8e8f8"]); const gl = mesh(new T3.CylinderGeometry(0.04, 0.035, 0.1, 16), mat(isi === "rina" ? "#a8282a" : "#3a6ab8", 0.5), g, isi === "rina" ? -0.12 : -0.3 * sisi, T + 0.05, 0.22); for (let i = 0; i < 3; i++) { const p = mesh(new T3.CylinderGeometry(0.005, 0.005, 0.14, 6), mat(["#1a1a1e", "#2a6ad8", "#d83a2a"][i], 0.4), gl, (i - 1) * 0.012, 0.07, 0); p.rotation.z = (i - 1) * 0.15; } }
      const k = kursiKantor(); k.position.set(-0.1, 0, -0.62); g.add(k);
      const W0 = (lx, ly, lz) => { g.updateMatrixWorld(true); return g.localToWorld(new V(lx, ly, lz)); };
      MJ[nama] = { grup: g, atas: T, kursi: () => W0(-0.1, 0, -0.62), depan: () => W0(-0.1, 0, 0.75), kursiObj: k, W: W0 };
    };
    pasangMeja("dodi", -3.3, -0.3, "#2a9a5a"); pasangMeja("rina", -1.4, -0.3, "#a8282a", "rina", 1); pasangMeja("joni", 1.3, -0.3, "#2a6ad8", "kosong", 1);
    pasangMeja("latar1", -2.6, -2.35, "#e8a01a"); pasangMeja("latar2", 0.2, -2.35, "#2a6ad8"); pasangMeja("latar3", 2.9, -2.35, "#8a4ab8");
    // papan nama di meja Rina (tent card) — terbaca dari depan
    const pn = kanvas(320, 90, (c, w, h) => { c.fillStyle = "#1a1a1e"; c.fillRect(0, 0, w, h); teks(c, "RINA S.", w / 2, h / 2 - 2, 46, "#f2d8a8"); });
    const tc = grup(MJ.rina.grup, -0.2, 0.75, 0.3); for (const s of [1, -1]) { const q = mesh(new T3.PlaneGeometry(0.2, 0.06), mat("#ffffff", 0.5, { map: pn, side: T3.DoubleSide }), tc, 0, 0.028, s * 0.012, false); q.rotation.x = s * 0.4; if (s < 0) q.rotation.y = PI; }
    // pot lidah mertua di sisi kiri-depan meja Rina (antara meja Rina & Joni)
    const pot = potLidahMertua(); pot.position.set(-0.47, 0.75, -0.2); pot.scale.setScalar(0.5); MJ.rina.grup.add(pot);   // pot kecil di meja Rina, sisi kanan Rina (−X; terjangkau tangan kanan saat duduk)
    const pot2 = potLidahMertua(); pot2.position.set(4.4, 0, -1.2); pot2.scale.setScalar(1.15); G.add(pot2);
    // bingkai foto di meja Rina, ditelungkupkan (petunjuk putus cinta); twist: diangkat menghadap Joni
    const bingkai = bingkaiFoto(); bingkai.position.set(0.32, 0.75, 0.0); MJ.rina.grup.add(bingkai);
    const W0 = (x, y, z) => new V(A.x + x, A.y + y, A.z + z);
    return { grup: G, meja: MJ, pot, bingkai, kipas: kipas.userData, lampu, titik: { pintu: W0(X1 - 0.3, 0, (PZ0 + PZ1) / 2), lorong: W0(0, 0, 1.4) }, update(t) { kipas.userData.update(t); } };
  }
  window.SetKantorSiang = { buat };
})();
