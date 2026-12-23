// ==========================================================================
// PROPERTI-TEMEN3D.JS — properti "Temen Ambis vs Temen Nakal" (pustaka bersama, 15 Des 2026). Pasang setelah properti3d.js.
//   Properti.kertasKuis({ nama, nilai, warnaNilai }) -> lembar A4 kecil (asal di tengah, rebah di XZ, atas = +Y, kepala kertas ke -Z).
//        userData.cap(w 0..1)  cap nilai muncul (membesar lalu menempel, w>1 tetap)
//   Properti.stabilo(warna) -> stabilo (asal di tengah, panjang sepanjang X). userData.tutup (Group)
//   Properti.kapur() -> sebatang kapur putih (asal di tengah)
//   Properti.rollingDoor({ lebar, tinggi, teks, sub }) -> rolling door bengkel + papan tulisan di atas (menghadap +Z, asal di lantai tengah)
//   Properti.notMusik(warna) -> not balok datar (sprite-like plane, selalu menghadap kamera bila userData.hadap(camera) dipanggil)
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, PI = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, x) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.7 : r }, x || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

  function kertasKuis(o) {
    o = o || {}; const g = new T3.Group(), W = 0.21, H = 0.297;
    const tx = kanvas(420, 594, (c, w, h) => {
      c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#222"; c.font = "bold 30px Arial"; c.fillText("KUIS PENENTU", 28, 52);
      c.font = "bold 26px Arial"; c.fillText("Nama: " + (o.nama || "JONI"), 28, 100);
      c.strokeStyle = "rgba(60,90,160,.35)"; c.lineWidth = 2; for (let y = 140; y < h - 20; y += 34) { c.beginPath(); c.moveTo(24, y); c.lineTo(w - 24, y); c.stroke(); }
      c.fillStyle = "rgba(40,40,60,.55)"; c.font = "18px Arial"; for (let i = 0; i < 8; i++) c.fillText((i + 1) + ". ______________________", 30, 166 + i * 50);
    });
    const kt = mesh(new T3.PlaneGeometry(W, H), new T3.MeshStandardMaterial({ map: tx, roughness: 0.9, side: T3.DoubleSide }), g); kt.rotation.x = -PI / 2;
    const wn = o.warnaNilai || "#d8201a", txC = kanvas(256, 256, (c) => {
      c.strokeStyle = wn; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 110, 0, PI * 2); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(128, 128, 92, 0, PI * 2); c.stroke();
      c.fillStyle = wn; c.font = "bold 170px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.nilai || "E", 128, 140);
      c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + (i * 37 % 10) / 20})`; c.fillRect((i * 97) % 256, (i * 53) % 256, 3 + i % 4, 2 + i % 3); }   // tinta cap tidak rata
    });
    const cap = mesh(new T3.PlaneGeometry(0.12, 0.12), new T3.MeshBasicMaterial({ map: txC, transparent: true, depthWrite: false, toneMapped: false }), g, 0.03, 0.0015, 0.07); cap.rotation.set(-PI / 2, 0, 0.18); cap.castShadow = false;
    g.userData = { cap(w) { cap.visible = w > 0; const s = w >= 1 ? 1 : 1 + 1.6 * (1 - w) * (1 - w); cap.scale.setScalar(s); cap.material.opacity = Math.min(1, w * 2.5); }, W, H };
    g.userData.cap(0); return g;
  }

  function stabilo(warna) {
    const g = new T3.Group(), m = mat(warna || "#f2e21a", 0.45), gl = mat("#1c1c1e", 0.5);
    const b = mesh(new T3.BoxGeometry(0.1, 0.02, 0.026), m, g); const tutup = new T3.Group(); g.add(tutup); tutup.position.x = 0.05;
    mesh(new T3.BoxGeometry(0.035, 0.022, 0.028), mat(warna || "#f2e21a", 0.35), tutup, 0.015, 0, 0); mesh(new T3.BoxGeometry(0.03, 0.004, 0.006), gl, tutup, 0.012, 0.013, 0);
    g.userData = { tutup }; return g;
  }
  function kapur() { const g = new T3.Group(); const k = mesh(new T3.CylinderGeometry(0.0055, 0.0055, 0.06, 10), mat("#f6f4ee", 0.95), g); k.rotation.z = PI / 2; return g; }

  function rollingDoor(o) {
    o = o || {}; const W = o.lebar || 3, H = o.tinggi || 2.6, g = new T3.Group();
    const tx = kanvas(256, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8e9498"); gr.addColorStop(1, "#6e7478"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 12) { c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(0, y, w, 2); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, y + 3, w, 2); }
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(110,60,30,${0.08 + (i % 5) * 0.03})`; c.beginPath(); c.ellipse((i * 71) % w, h * 0.55 + (i * 37) % (h * 0.45), 6 + i % 14, 3 + i % 6, 0, 0, PI * 2); c.fill(); } });   // karat di bawah
    tx.wrapS = T3.RepeatWrapping; tx.repeat.set(W / 1.2, 1);
    mesh(new T3.PlaneGeometry(W, H), new T3.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0.45 }), g, 0, H / 2, 0);
    const kusen = mat("#3a3e44", 0.6); for (const sx of [1, -1]) mesh(new T3.BoxGeometry(0.08, H + 0.3, 0.1), kusen, g, sx * (W / 2 + 0.04), (H + 0.3) / 2, 0.02);
    mesh(new T3.BoxGeometry(W + 0.16, 0.3, 0.32), kusen, g, 0, H + 0.15, 0.1);   // kotak gulungan
    mesh(new T3.BoxGeometry(0.16, 0.05, 0.03), mat("#c8a030", 0.4, { metalness: 0.7 }), g, 0, 0.15, 0.03);   // gembok
    const txP = kanvas(1024, 256, (c, w, h) => { c.fillStyle = "#f2c230"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1a1a1a"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#c8201a"; c.font = "bold 92px Arial Black, Arial"; c.textAlign = "center"; c.fillText(o.teks || "BENGKEL MOTOR", w / 2, 110); c.fillStyle = "#1a1a1a"; c.font = "bold 64px Arial"; c.fillText(o.sub || "BUKA JAM 07.00", w / 2, 200); });
    const papan = mesh(new T3.PlaneGeometry(W * 0.95, W * 0.95 / 4), new T3.MeshStandardMaterial({ map: txP, roughness: 0.7 }), g, 0, H + 0.3 + W * 0.95 / 8 + 0.05, 0.27);
    g.userData = { papan, W, H }; return g;
  }

  function notMusik(warna) {
    const g = new T3.Group(), m = new T3.MeshBasicMaterial({ color: lin(warna || "#1a1a1a"), transparent: true, side: T3.DoubleSide, toneMapped: false });
    const k = new T3.Mesh(new T3.CircleGeometry(0.035, 20), m); k.scale.set(1.25, 0.9, 1); k.rotation.z = 0.4; g.add(k);
    const b = new T3.Mesh(new T3.PlaneGeometry(0.01, 0.12), m); b.position.set(0.036, 0.06, 0); g.add(b);
    const bd = new T3.Mesh(new T3.PlaneGeometry(0.05, 0.016), m); bd.position.set(0.058, 0.115, 0); bd.rotation.z = -0.5; g.add(bd);
    g.userData = { hadap(cam) { g.quaternion.copy(cam.quaternion); }, set(a) { m.opacity = a; g.visible = a > 0.01; } }; return g;
  }

  Object.assign(window.Properti, { kertasKuis, stabilo, kapur, rollingDoor, notMusik });
})();
