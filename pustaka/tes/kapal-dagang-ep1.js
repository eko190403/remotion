// ==========================================================================
// EPISODE 1 — KAPAL DAGANG BARU + ADEGAN PERAMPASAN + LINGKUNGAN HIDUP
// Dimuat SETELAH mesin kapal utama (ship, scene, loft, bm, hTop, hw, ST, mer) dan SEBELUM episode1-visual.js.
// Isi:
//  1) Kapal dagang baru 3 tiang (lambung hijau-krem, layar penuh bergambar lambang dagang, buritan berjendela,
//     kargo peti/tong/karung, tali-temali, bendera, jangkar+rantai) menggantikan `mer` lama.
//  2) Kapal dagang mendekat -> berhenti -> layar diturunkan, bendera putih naik, jangkar jatuh (ST.a),
//     tali kait + papan titian dipasang ke kapal bajak laut, peti dipindahkan, lalu kapal dagang berlayar pergi.
//  3) Armada & bangunan angkatan laut (kapal musuh, pelabuhan, mercusuar, gedung pengadilan) DISEMBUNYIKAN.
//  4) Latar hidup: pulau jauh + kawanan camar.
// Semua gerak = fungsi waktu audio narasi (#vo-narator) -> deterministik, aman untuk seek.
// ==========================================================================
(() => {
  "use strict";
  if (typeof THREE === "undefined" || typeof ship === "undefined" || typeof scene === "undefined" ||
      typeof mer === "undefined" || typeof loft !== "function" || typeof mk !== "function") {
    console.error("KapalDagang: mesin kapal utama belum tersedia."); return;
  }
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, Y = new V(0, 1, 0);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // Jam adegan: Episode 2 memasang window.EpisodeVT (waktu virtual adegan Episode 1 yang sedang dipinjam). Episode 1 tidak memasangnya -> memakai waktu audio seperti biasa.
  const audioT = () => { if (typeof window.EpisodeVT === "number" && Number.isFinite(window.EpisodeVT)) return window.EpisodeVT; const a = document.getElementById("vo-narator"); return a && Number.isFinite(a.currentTime) ? a.currentTime : 0; };

  // ------------------------------------------------------------------ 0. Sembunyikan angkatan laut
  const kunci = (o) => { try { Object.defineProperty(o, "visible", { get: () => false, set: () => {}, configurable: true }); } catch (e) { o.visible = false; } };
  if (typeof armadaMusuh !== "undefined") kunci(armadaMusuh);
  if (typeof harbor !== "undefined") kunci(harbor);
  kunci(mer);                                           // kapal dagang lama (kloning lambung bajak laut) dibuang

  // ------------------------------------------------------------------ bahan & helper
  const std = (c, r, m) => new T3.MeshStandardMaterial({ color: c, roughness: r == null ? .8 : r, metalness: m || 0 });
  const stdD = (c, r) => new T3.MeshStandardMaterial({ color: c, roughness: r == null ? .8 : r, side: T3.DoubleSide });
  const basic = (c) => new T3.MeshBasicMaterial({ color: c });
  const woodM = std(0x6b4423, .85), woodD = std(0x3b2414, .85), brass = std(0xc9962e, .35, .85), iron = std(0x24262a, .5, .7);
  const ropeM = std(0x9a7a46, 1), creamM = std(0xe6d5a3, .85), greenM = std(0x2e6b57, .8), redM = std(0x8f2020, .8);
  const grup = new T3.Group(); scene.add(grup); grup.visible = false;
  const add = (g, m, x, y, z, par) => mk(g, m, x, y, z, par || grup);
  const line = (a, b, r, m, par) => {                  // silinder tipis dari a ke b
    const d = b.clone().sub(a), len = d.length(), o = new T3.Mesh(new T3.CylinderGeometry(r, r, len, 5), m || ropeM);
    o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(Y, d.normalize()); (par || grup).add(o); return o;
  };
  const v3 = (x, y, z) => new V(x, y, z);

  // ------------------------------------------------------------------ tekstur
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  const plankT = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, y, w, 2); }
    for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(0,0,0,${Math.random() * .06})`; g.lineWidth = 1 + Math.random(); const a = Math.random() * w, b = Math.random() * h; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 20 + Math.random() * 80, b + Math.random() * 3 - 1.5); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,.35)"; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, (Math.random() * 8 | 0) * 32 + 16, 2, 2);
  });
  const sailTex = (emb) => canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = "#efe3c2"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "120,95,60" : "255,250,235"},${Math.random() * .09})`; g.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 26, 1 + Math.random() * 2); }
    g.strokeStyle = "rgba(90,70,40,.35)"; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = "rgba(90,70,40,.5)"; g.lineWidth = 12; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = "rgba(90,70,40,.35)"; for (let y = 58; y < h; y += 90) g.fillRect(0, y, w, 5);
    if (emb) {                                              // lambang rumah dagang: koin emas di lingkaran biru + timbangan
      const cx = w / 2, cy = h * .52, r = h * .31;
      g.fillStyle = "#1d4f9c"; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill();
      g.strokeStyle = "#e0b040"; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.stroke();
      g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(cx, cy - r * .12, r * .42, 0, PI * 2); g.fill();
      g.strokeStyle = "#a8791a"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy - r * .12, r * .3, 0, PI * 2); g.stroke();
      g.strokeStyle = "#f4ecd6"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(cx - r * .62, cy + r * .5); g.lineTo(cx + r * .62, cy + r * .5); g.moveTo(cx, cy + r * .3); g.lineTo(cx, cy + r * .5); g.stroke();
    }
  });
  const crateT = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = "#b98b55"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = `hsl(32,${35 + Math.random() * 10}%,${42 + Math.random() * 10}%)`; g.fillRect(0, y, w, 30); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, y + 30, w, 2); }
    g.strokeStyle = "#5a3a1c"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.lineWidth = 8; g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, h - 8); g.moveTo(w - 8, 8); g.lineTo(8, h - 8); g.stroke();
  });
  const sternT = canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = "#5a3a1f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e0b040"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 156, gr = g.createLinearGradient(0, 22, 0, 138); gr.addColorStop(0, "#ffe9a8"); gr.addColorStop(1, "#ffb454");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, 138); g.lineTo(x, 60); g.quadraticCurveTo(x + 40, 6, x + 80, 60); g.lineTo(x + 80, 138); g.closePath(); g.fill();
      g.strokeStyle = "#3a230f"; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(x + 40, 28); g.lineTo(x + 40, 138); g.moveTo(x, 92); g.lineTo(x + 80, 92); g.stroke();
    }
  });
  const nameT = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = "#1f4a3d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e0b040"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#f2c94c"; g.font = "bold 54px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SRI REJEKI", w / 2, h / 2 + 3);
  });
  const flagTex = canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = "#1d4f9c"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4ecd6"; g.fillRect(0, h * .78, w, h * .22);
    g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(w / 2, h * .42, h * .27, 0, PI * 2); g.fill();
    g.strokeStyle = "#a8791a"; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * .42, h * .19, 0, PI * 2); g.stroke();
  });

  // ------------------------------------------------------------------ 1. LAMBUNG
  const Lm = 30, Bh = 4.3, DKM = 1.55;
  const wid = (t) => t < .18 ? Bh * (.62 + .38 * Math.sin(t / .18 * PI / 2)) : t < .6 ? Bh : Bh * Math.pow(Math.cos((t - .6) / .4 * PI / 2), .75);
  const bot = (t) => -1.7 + (t < .15 ? (.15 - t) / .15 : 0) + (t > .6 ? Math.pow((t - .6) / .4, 2) * 1.9 : 0);
  const top = (t) => 2.6 + .9 * t * t * t + .5 * (1 - t) * (1 - t);
  const hullP = (t, s) => { const f = s * PI / 2, b = bot(t), tp = top(t); return [Math.sign(s) * wid(t) * Math.pow(Math.abs(Math.sin(f)), .85), b + (tp - b) * (1 - Math.cos(f)), -Lm / 2 + Lm * t]; };
  const hullG = loft(60, 26, hullP, (t, s, v) => [v[2] / 5, v[1] / 1.2]);
  {
    const p = hullG.attributes.position, cols = [], C = (h) => new T3.Color(h);
    const tar = C(0x2a1d12), grn = C(0x2f6b58), cream = C(0xeadba8), brn = C(0x4a2f1a), out = new T3.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), t = (p.getZ(i) + Lm / 2) / Lm, tp = top(t);
      out.copy(grn);
      if (y > .9 && y < 1.4) out.copy(cream);
      if (y > tp - .26) out.copy(brn);
      if (y < .15) out.lerp(tar, sm(.15, -.45, y));
      cols.push(out.r, out.g, out.b);
    }
    hullG.setAttribute("color", new T3.Float32BufferAttribute(cols, 3));
  }
  add(hullG, new T3.MeshStandardMaterial({ map: plankT, vertexColors: true, roughness: .8, side: T3.DoubleSide }), 0, 0, 0);
  add(loft(40, 2, (t, s) => [s * wid(t) * .97, DKM, -Lm / 2 + Lm * t], (t, s, v) => [v[0] / 5, v[2] / 5]), M.deck, 0, 0, 0);
  // pagar tepi lambung (rel atas)
  [-1, 1].forEach((sd) => {
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(v3(sd * wid(t) * .995, top(t) + .02, -Lm / 2 + Lm * t)); }
    add(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, .11, 6), std(0x3a2414, .7), 0, 0, 0);
  });
  // tutup buritan bawah (transom) + papan nama
  add(new T3.BoxGeometry(5.5, 3.1, .32), greenM, 0, .75, -14.95);
  const nm = add(new T3.PlaneGeometry(4.5, .84), new T3.MeshStandardMaterial({ map: nameT, roughness: .6 }), 0, .85, -15.13); nm.rotation.y = PI;
  // lubang meriam dengan penutup merah
  [-1, 1].forEach((sd) => [-7, -3.6, -.2, 2.4].forEach((z) => {
    const t = (z + Lm / 2) / Lm, f = Math.acos(1 - (.5 - bot(t)) / (top(t) - bot(t))), x = wid(t) * Math.pow(Math.sin(f), .85);
    const b = add(new T3.BoxGeometry(.14, .56, .66), redM, sd * (x + .02), .5, z); b.rotation.z = -sd * .1;
    add(new T3.CylinderGeometry(.08, .1, .3, 8), iron, sd * (x + .14), .5, z).rotation.z = PI / 2;
  }));

  // ------------------------------------------------------------------ kasteel buritan (kabin kapten) + geladak atas
  add(new T3.BoxGeometry(6.6, 1.95, 6.2), creamM, 0, DKM + .975, -11.55);
  add(new T3.BoxGeometry(7.1, .24, 6.9), M.deck, 0, 3.62, -11.45);
  const jendela = add(new T3.PlaneGeometry(6.0, 1.5), new T3.MeshStandardMaterial({ map: sternT, emissiveMap: sternT, emissive: 0xffffff, emissiveIntensity: .35, roughness: .6 }), 0, 2.55, -14.68); jendela.rotation.y = PI;
  [-1, 1].forEach((sd) => [-13, -11.6, -10.2, -8.9].forEach((z, i) => {            // jendela kecil sisi kabin
    const w = add(new T3.PlaneGeometry(.9, .7), new T3.MeshBasicMaterial({ color: 0xffd991 }), sd * 3.31, 2.6, z); w.rotation.y = sd * PI / 2; w.castShadow = false;
    add(new T3.BoxGeometry(.06, .82, 1.02), woodD, sd * 3.3, 2.6, z);
  }));
  const rail = (a, b, y, par) => { line(v3(a[0], y, a[1]), v3(b[0], y, b[1]), .05, woodD, par); const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .9)); for (let i = 0; i <= n; i++) add(new T3.CylinderGeometry(.05, .06, .75, 6), woodD, lerp(a[0], b[0], i / n), y - .38, lerp(a[1], b[1], i / n), par); };
  rail([-3.5, -14.9], [3.5, -14.9], 4.45); rail([-3.5, -14.9], [-3.5, -8.2], 4.45); rail([3.5, -14.9], [3.5, -8.2], 4.45); rail([-3.5, -8.15], [-1.0, -8.15], 4.45); rail([1.0, -8.15], [3.5, -8.15], 4.45);
  for (let i = 0; i < 4; i++) add(new T3.BoxGeometry(1.7, .26, .55), M.deck, 0, 1.8 + i * .5, -7.0 - i * .4);
  [-1, 1].forEach((sd) => {                                                                // lentera buritan
    add(new T3.CylinderGeometry(.06, .07, 1.5, 8), woodD, sd * 3.35, 4.45, -14.7);
    add(new T3.BoxGeometry(.4, .55, .4), basic(0xffd27a), sd * 3.35, 5.45, -14.7).castShadow = false;
    add(new T3.ConeGeometry(.36, .3, 4), iron, sd * 3.35, 5.88, -14.7).rotation.y = PI / 4;
    add(new T3.SphereGeometry(.7, 12, 10), new T3.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: .16, depthWrite: false }), sd * 3.35, 5.45, -14.7).castShadow = false;
  });
  // kemudi
  add(new T3.BoxGeometry(.22, .9, .22), woodD, 0, 4.15, -9.3);
  { const w = new T3.Group(); w.position.set(0, 4.85, -9.3); grup.add(w); add(new T3.TorusGeometry(.42, .045, 6, 20), woodM, 0, 0, 0, w); for (let i = 0; i < 4; i++) add(new T3.CylinderGeometry(.03, .03, 1.0, 6), woodM, 0, 0, 0, w).rotation.z = i * PI / 4; add(new T3.SphereGeometry(.1, 8, 6), brass, 0, 0, 0, w); }

  // ------------------------------------------------------------------ kasteel haluan + bowsprit
  add(new T3.BoxGeometry(3.8, 1.6, 2.6), creamM, 0, 2.35, 10.8);
  add(new T3.BoxGeometry(4.0, .22, 2.9), M.deck, 0, 3.17, 10.8);
  rail([-2.0, 9.4], [-2.0, 12.2], 3.95); rail([2.0, 9.4], [2.0, 12.2], 3.95); rail([-2.0, 12.2], [2.0, 12.2], 3.95);
  const bs0 = v3(0, 3.1, 12.4), bs1 = v3(0, 5.6, 19.4); line(bs0, bs1, .13, woodM);
  add(new T3.ConeGeometry(.2, .75, 6), brass, 0, 3.4, 13.0).rotation.x = PI / 2;                // hiasan haluan emas
  add(new T3.SphereGeometry(.28, 10, 8), brass, 0, 3.55, 12.55);

  // ------------------------------------------------------------------ tiang, para, layar
  const sails = [];
  function tiang(z, y0, y1, r0, r1) { add(new T3.CylinderGeometry(r1, r0, y1 - y0, 10), woodM, 0, (y0 + y1) / 2, z); add(new T3.CylinderGeometry(r0 * 1.5, r0 * 1.5, .3, 10), brass, 0, y0 + .6, z); }
  tiang(-.5, DKM, 26, .34, .15); tiang(7.2, DKM + .2, 21.5, .3, .13); tiang(-10.8, 3.7, 17, .22, .11);
  const plainT = sailTex(false), embT = sailTex(true);
  function layarPersegi(z, y, w, h, tx, ph) {
    add(new T3.CylinderGeometry(.1, .1, w + 1.4, 8), woodM, 0, y, z + .5).rotation.z = PI / 2;
    const g = new T3.PlaneGeometry(w, h, 12, 9); g.translate(0, -h / 2, 0);
    const holder = new T3.Group(); holder.position.set(0, y, z + .55); grup.add(holder);
    const m = mk(g, new T3.MeshStandardMaterial({ map: tx, roughness: 1, side: T3.DoubleSide }), 0, 0, 0, holder);
    sails.push({ holder, g, base: g.attributes.position.array.slice(), w, h, ph, b: 1.15 });
  }
  layarPersegi(-.5, 8.4, 13.6, 6.0, embT, 0); layarPersegi(-.5, 15.0, 10.6, 5.6, plainT, 1); layarPersegi(-.5, 20.4, 7.2, 4.4, plainT, 2);
  layarPersegi(7.2, 7.6, 11.0, 5.0, plainT, 3); layarPersegi(7.2, 13.4, 8.6, 4.8, plainT, 4); layarPersegi(7.2, 18.2, 5.8, 3.4, plainT, 5);
  // layar segitiga belakang (lateen) di tiang mizzen
  const lat = new T3.Group(); lat.position.set(0, 15.7, -6.9); grup.add(lat);
  { const A = v3(0, 5.6 - 15.7, -14.9 + 6.9), B = v3(0, 0, 0), Cc = v3(0, 5.0 - 15.7, -8.2 + 6.9);
    line(v3(0, 5.6, -14.9), v3(0, 15.9, -6.8), .09, woodM);
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute([A.x, A.y, A.z, B.x, B.y, B.z, Cc.x, Cc.y, Cc.z], 3)); g.setAttribute("uv", new T3.Float32BufferAttribute([0, 0, 1, 1, .6, 0], 2)); g.computeVertexNormals();
    mk(g, new T3.MeshStandardMaterial({ map: plainT, roughness: 1, side: T3.DoubleSide }), 0, 0, 0, lat); lat.userData.baseZ = lat.position.z; }
  // layar depan (jib)
  const jib = (() => {
    const A = v3(0, 17.4, 7.5), B = v3(0, 5.8, 18.6), Cc = v3(0, 4.4, 11.4), g = new T3.PlaneGeometry(1, 1, 8, 8);
    const pos = g.attributes.position, base = [];
    for (let i = 0; i < pos.count; i++) { const u = pos.getX(i) + .5, v = pos.getY(i) + .5; const q = v3(0, 0, 0).addScaledVector(Cc, 1 - v).addScaledVector(A, v * (1 - u)).addScaledVector(B, v * u); pos.setXYZ(i, 0, q.y, q.z); base.push(q.y, q.z, u, v); }
    g.computeVertexNormals(); mk(g, new T3.MeshStandardMaterial({ map: plainT, roughness: 1, side: T3.DoubleSide }), 0, 0, 0, grup);
    return { pos, base };
  })();
  // ketinggian "sarang gagak" + tiang bendera
  add(new T3.CylinderGeometry(1.0, .82, .6, 16, 1, true), stdD(0x5a3a1c), 0, 16.7, -.5); add(new T3.CylinderGeometry(.95, .95, .12, 16), woodD, 0, 16.4, -.5);
  add(new T3.CylinderGeometry(.04, .04, 2.6, 6), woodM, 0, 27.2, -.5);
  const bendera = (() => {
    const g = new T3.PlaneGeometry(3.4, 2.1, 14, 6); g.translate(1.7, 0, 0); const o = new T3.Mesh(g, new T3.MeshBasicMaterial({ map: flagTex, side: T3.DoubleSide }));
    o.rotation.y = PI / 2; o.position.set(0, 27.4, -.5); grup.add(o); return { o, base: g.attributes.position.array.slice() };
  })();
  // bendera putih menyerah (naik di tiang buritan)
  add(new T3.CylinderGeometry(.05, .05, 5.2, 6), woodM, 0, 6.3, -14.6);
  const putih = (() => { const g = new T3.PlaneGeometry(2.8, 1.7, 10, 5); g.translate(1.4, 0, 0); const o = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide })); o.rotation.y = PI / 2; o.position.set(0, 4.3, -14.6); grup.add(o); return { o, base: g.attributes.position.array.slice() }; })();

  // tali-temali
  const dark = std(0x2a2118, 1);
  [-1, 1].forEach((sd) => {
    [-2.4, -.5, 1.4].forEach((z) => line(v3(0, 15.6, -.5), v3(sd * 3.6, 2.9, z), .028, dark));
    [5.8, 7.2, 8.6].forEach((z) => line(v3(0, 12.6, 7.2), v3(sd * 2.5, 3.3, z), .028, dark));
    [-11.7, -10.1].forEach((z) => line(v3(0, 12.6, -10.8), v3(sd * 3.2, 4.4, z), .028, dark));
    line(v3(sd * .12, 20.4, -.5), v3(sd * 3.5, 2.9, -.5), .02, dark);
  });
  line(v3(0, 25.5, -.5), v3(0, 18.6, 7.2), .03, dark); line(v3(0, 21.2, 7.2), bs1, .03, dark); line(v3(0, 16.6, -.5), v3(0, 16.4, -10.8), .03, dark); line(v3(0, 16.9, 7.2), v3(0, 4.4, 11.4), .025, dark);

  // ------------------------------------------------------------------ kargo geladak
  const crateM = new T3.MeshStandardMaterial({ map: crateT, roughness: .9 });
  const crate = (x, y, z, s, r) => { const c = add(new T3.BoxGeometry(1.15 * s, 1.0 * s, 1.15 * s), crateM, x, y, z); c.rotation.y = r || 0; return c; };
  [[-2.5, -3.6, 0], [-2.5, -5.0, .1], [-1.1, -5.0, -.15], [-2.5, -4.3, .05, 1], [2.6, -6.2, .2], [1.3, -6.5, -.1]].forEach(([x, z, r, up]) => crate(x, DKM + .5 + (up ? 1.0 : 0), z, 1, r));
  crate(-2.6, DKM + .5, 3.4, .9, .3); crate(-1.5, DKM + .5, 3.9, .9, -.2); crate(-2.2, DKM + 1.4, 3.6, .8, .5);
  const barrelG = new T3.LatheGeometry([[.34, 0], [.42, .22], [.46, .5], [.42, .78], [.34, 1]].map(([x, y]) => new T3.Vector2(x, y)), 14);
  const barrelM = std(0x9a6b3a, .85);
  const barrel = (x, z, s) => { const b = add(barrelG, barrelM, x, DKM, z); b.scale.setScalar(s || 1); [.2, .8].forEach((h) => { const r = add(new T3.TorusGeometry(.43, .03, 6, 14), iron, x, DKM + h * (s || 1), z); r.rotation.x = PI / 2; r.scale.setScalar(s || 1); }); };
  [[-2.4, 5.3], [-1.5, 5.7], [-2.5, 6.4], [2.3, 5.4], [2.5, 6.3], [1.5, 5.9], [2.6, -7.2]].forEach(([x, z]) => barrel(x, z, .85));
  const sackM = std(0xcdb78c, 1);
  [[-2.3, 0.6], [-1.6, 1.2], [-2.5, 1.5], [2.7, 3.4], [2.3, 4.2], [-.6, -3.2]].forEach(([x, z], i) => { const s = add(new T3.SphereGeometry(.45, 10, 8), sackM, x, DKM + .3, z); s.scale.set(1, .72, .82); s.rotation.y = i; });
  add(new T3.TorusGeometry(.5, .13, 6, 14), ropeM, 1.1, DKM + .13, 3.2).rotation.x = PI / 2;
  add(new T3.BoxGeometry(2.2, .16, 1.8), woodD, 0, DKM + .1, -3.0);                          // palka kargo

  // ------------------------------------------------------------------ peti harta kapal dagang (dipindah ke kapal bajak laut)
  const peti = new T3.Group(); scene.add(peti); peti.visible = false;
  { const pm = std(0x7a4a22, .8);
    mk(new T3.BoxGeometry(1.5, .62, .92), pm, 0, 0, 0, peti);
    const lg = new T3.CylinderGeometry(.46, .46, 1.5, 14, 1, false, 0, PI); lg.rotateZ(PI / 2); mk(lg, pm, 0, .31, 0, peti);
    [-.5, 0, .5].forEach((x) => { mk(new T3.BoxGeometry(.1, .66, .96), brass, x, 0, 0, peti); const b = new T3.CylinderGeometry(.47, .47, .1, 14, 1, false, 0, PI); b.rotateZ(PI / 2); mk(b, brass, x, .31, 0, peti); });
    mk(new T3.BoxGeometry(.2, .22, .08), brass, 0, .22, .48, peti); }
  const petiLama = (() => { const g = peti.clone(true); scene.add(g); g.visible = false; return g; })();   // peti yang masih di geladak kapal dagang
  const tiang2 = (() => { const o = new T3.Mesh(new T3.CylinderGeometry(.05, .05, 3.0, 6), std(0x5a3a1c, .9)); o.rotation.z = PI / 2; o.visible = false; scene.add(o); return o; })();

  // ------------------------------------------------------------------ jangkar + rantai + cipratan
  const jang = new T3.Group(); grup.add(jang);
  { const m = iron; mk(new T3.TorusGeometry(.17, .045, 6, 10), m, 0, 0, 0, jang); mk(new T3.CylinderGeometry(.07, .07, 1.7, 6), m, 0, -.95, 0, jang); mk(new T3.BoxGeometry(.8, .09, .09), m, 0, -.35, 0, jang);
    const arc = mk(new T3.TorusGeometry(.5, .07, 6, 12, PI), m, 0, -1.65, 0, jang); arc.rotation.z = PI; }
  const rantai = add(new T3.CylinderGeometry(.04, .04, 1, 5), iron, -3.25, 2.5, 9.3);
  const cipratan = new T3.Group(); scene.add(cipratan); cipratan.visible = false;
  const ring = mk(new T3.RingGeometry(.7, 1.0, 28), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, side: T3.DoubleSide, depthWrite: false }), 0, 0, 0, cipratan); ring.rotation.x = -PI / 2; ring.castShadow = false;
  const tetes = [...Array(10)].map((_, i) => { const d = mk(new T3.SphereGeometry(.14, 6, 5), basic(0xe8f4ff), 0, 0, 0, cipratan); d.castShadow = false; d.userData.a = i / 10 * PI * 2; d.userData.s = .7 + (i % 3) * .3; return d; });

  // ------------------------------------------------------------------ papan titian + tali kait
  const papan = mk(new T3.BoxGeometry(1.15, .12, 1), M.deck, 0, 0, 0, scene); papan.visible = false;
  const papanRel = [-1, 1].map(() => { const r = new T3.Mesh(new T3.CylinderGeometry(.03, .03, 1, 5), ropeM); r.visible = false; scene.add(r); return r; });
  const kait = [0, 1, 2].map(() => { const r = new T3.Mesh(new T3.BufferGeometry(), ropeM); r.visible = false; scene.add(r); const h = mk(new T3.ConeGeometry(.12, .38, 5), iron, 0, 0, 0, scene); h.visible = false; return { r, h }; });
  const KAIT_Z = [3.2, 11.2, 13.0];                      // z lambung bajak laut tempat tali kait mengait
  const ZP = 7.4;                                       // z papan titian (kapal bajak laut)

  // ------------------------------------------------------------------ posisi & gerak kapal dagang (fungsi waktu audio)
  const NEAR = new V(15.2, 0, 6.4), FAR = new V(32, 0, 54), T_DATANG = 44.9, T_BERHENTI = 49.0, T_PERGI = 53.2;
  const state = { vis: false, pos: new V(), yaw: PI };
  function pose(t, mode) {
    let p = NEAR.clone(), yaw = PI + .035, vis = t >= 44.2 && t < 61;
    if (t < T_BERHENTI) { const u = clamp((t - T_DATANG) / (T_BERHENTI - T_DATANG), 0, 1), e = 1 - Math.pow(1 - u, 2.2); p.lerpVectors(FAR, NEAR, e); yaw = PI + .33 * (1 - e) + .035; }
    else if (t > T_PERGI) { const e = sm(T_PERGI, T_PERGI + 7.5, t); p.x += 55 * e * e; p.z += 80 * e * e; yaw = lerp(PI + .035, .5, sm(T_PERGI + .5, T_PERGI + 5, t)); }
    if (mode === 12) vis = true;                        // tombol kamera "Kapal Dagang" (pratinjau manual)
    return { p, yaw, vis };
  }

  // ------------------------------------------------------------------ latar hidup: pulau jauh + camar
  const pulau = new T3.Group(); scene.add(pulau);
  [[-190, 110, 34, 1], [165, -170, 42, 2], [240, 50, 24, 3], [-120, -230, 30, 4]].forEach(([x, z, s, k]) => {
    const g = new T3.Group(); g.position.set(x, -1.2, z); g.scale.setScalar(s); g.rotation.y = k;
    const sandM = std(0xe5cd91, 1), leaf = std(0x3f8a4a, .95), leaf2 = std(0x2f6f3c, .95);
    mk(new T3.CylinderGeometry(1.4, 1.7, .35, 20), sandM, 0, .15, 0, g);
    [[0, 0, .9, 1.0, leaf], [-.9, .3, .7, .7, leaf2], [.95, -.2, .62, .6, leaf]].forEach(([px, pz, r, h, m]) => { const s2 = mk(new T3.SphereGeometry(r, 16, 10), m, px, .25, pz, g); s2.scale.y = h; s2.castShadow = false; });
    pulau.add(g);
  });
  // camar kecil di kejauhan (sayap mengepak), terbang melingkar tinggi di atas laut
  const putihM = new T3.MeshBasicMaterial({ color: 0xf6f6f2 }), abuM = new T3.MeshBasicMaterial({ color: 0xb9bdc4 });
  const camar = [...Array(12)].map((_, i) => {
    const g = new T3.Group(), body = new T3.Mesh(new T3.SphereGeometry(.3, 8, 6), putihM); body.scale.set(.8, .75, 2.1); g.add(body);
    const hd = new T3.Mesh(new T3.SphereGeometry(.17, 8, 6), putihM); hd.position.set(0, .1, .6); g.add(hd);
    const bk = new T3.Mesh(new T3.ConeGeometry(.05, .26, 5), new T3.MeshBasicMaterial({ color: 0xf59e0b })); bk.rotation.x = PI / 2; bk.position.set(0, .06, .82); g.add(bk);
    const w = [-1, 1].map((sd) => { const p = new T3.Group(); p.position.set(sd * .18, .08, .05); const f = new T3.Mesh(new T3.BoxGeometry(1.25, .035, .5), putihM); f.position.x = sd * .62; p.add(f); const u = new T3.Mesh(new T3.BoxGeometry(.6, .036, .34), abuM); u.position.set(sd * 1.5, 0, -.05); p.add(u); g.add(p); return p; });
    g.scale.setScalar(2.4); scene.add(g); return { g, w, r: 70 + (i % 4) * 16, h: 30 + (i % 5) * 4.5, ph: i * .85, sp: (i % 2 ? 1 : -1) * (.045 + (i % 3) * .012) };
  });
  function updCamar(T) {
    camar.forEach((c) => { const a = T * c.sp + c.ph, x = Math.cos(a) * c.r - 10, z = Math.sin(a) * c.r + 15, y = c.h + Math.sin(T * .7 + c.ph) * 1.6;
      c.g.position.set(x, y, z); const dir = c.sp > 0 ? 1 : -1; c.g.rotation.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), -.22 * dir);
      c.w.forEach((p, k) => { p.rotation.z = (k ? -1 : 1) * Math.sin(T * 6.5 + c.ph * 3) * .6; }); });
  }

  // ------------------------------------------------------------------ kapal dagang JAUH (adegan bendera hitam 28-36.6)
  // Kloning kapal dagang berskala kecil yang berlayar mendekat & menolak menyerah.
  putih.o.visible = false; jang.visible = false; rantai.visible = false;
  const jauh = grup.clone(true); scene.add(jauh); jauh.visible = false; jauh.scale.setScalar(.8);
  jang.visible = true; rantai.visible = true;
  const jauhPose = (t) => { const u = clamp((t - 28) / 8.6, 0, 1); return { x: lerp(20, 15.5, u), z: lerp(78, 52, u) }; };

  // ------------------------------------------------------------------ update per frame
  const tmpA = new V(), tmpB = new V();
  function titikBajak(z) { const t = (z + 20) / 40; return ship.localToWorld(new V(bm(t) * .985, hTop(t) + .16, z)); }
  function titikDagang(zw) { const zl = clamp(NEAR.z - zw, -9, 8), t = (zl + Lm / 2) / Lm; return grup.localToWorld(new V(wid(t) * .985, top(t) + .16, zl)); }
  function bentukTali(r, A, B, sag) {
    const mid = A.clone().add(B).multiplyScalar(.5); mid.y -= sag;
    r.geometry.dispose(); r.geometry = new T3.TubeGeometry(new T3.QuadraticBezierCurve3(A, mid, B), 10, .032, 5);
  }
  function upd(T) {
    const t = audioT(), md = typeof mode === "number" ? mode : 0, ps = pose(t, md);
    grup.visible = state.vis = ps.vis;
    if (!ps.vis) { peti.visible = petiLama.visible = papan.visible = tiang2.visible = cipratan.visible = false; papanRel.forEach((r) => r.visible = false); kait.forEach((k) => { k.r.visible = k.h.visible = false; }); }
    updCamar(T);
    const jv = t >= 27.5 && t < 37; jauh.visible = jv;
    if (!ps.vis && !jv) return;
    const a = typeof ST !== "undefined" ? ST.a : 0;
    // gerak di laut
    const px = ps.p.x, pz = ps.p.z, y0 = hw(px, pz, T) * .9, pf = hw(px, pz + 8, T), pr = hw(px, pz - 8, T);
    grup.position.set(px, y0, pz);
    grup.rotation.set(0, 0, 0); grup.rotation.order = "YXZ";
    grup.rotation.set(Math.atan2(pr - pf, 16) * .8 + Math.sin(T * .6) * .015, ps.yaw, Math.atan2(hw(px - 4, pz, T) - hw(px + 4, pz, T), 8) * .9 + Math.sin(T * .5) * .02);
    grup.updateMatrixWorld(true); state.pos.copy(ps.p); state.yaw = ps.yaw;
    if (jv) { const q = jauhPose(t); jauh.position.set(q.x, hw(q.x, q.z, T) * .9, q.z); jauh.rotation.set(Math.sin(T * .6) * .02, PI + .1, Math.sin(T * .5) * .03); }
    // layar: kembung tertiup angin; saat menyerah layar ditarik naik (dibrail) & kendur
    const tarik = sm(0, .8, a), angin = 1 + .16 * Math.sin(T * 1.3);
    sails.forEach((s, k) => {
      const p = s.g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = s.base[i * 3], yv = s.base[i * 3 + 1], u = x / s.w + .5, v = -yv / s.h;
        p.setZ(i, s.b * (1 - .85 * tarik) * angin * Math.sin(PI * u) * Math.pow(Math.sin(PI * (.04 + .9 * v)), .8) + .06 * Math.sin(u * 8 + v * 4 - T * 2.4 + s.ph) * (.5 + tarik));
      }
      p.needsUpdate = true; s.g.computeVertexNormals(); s.holder.scale.y = 1 - .72 * tarik; s.holder.rotation.x = -.02 * Math.sin(T * 1.1 + k);
    });
    lat.scale.set(1, 1 - .55 * tarik, 1 - .55 * tarik); lat.rotation.x = Math.sin(T * 1.2) * .02;
    { const p = jib.pos; for (let i = 0; i < p.count; i++) { const u = jib.base[i * 4 + 2], v = jib.base[i * 4 + 3]; p.setX(i, (1 - .8 * tarik) * 1.1 * Math.sin(PI * u) * Math.sin(PI * v) * angin); } p.needsUpdate = true; }
    // bendera
    [[bendera, 1], [putih, 1]].forEach(([f]) => { const p = f.o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = f.base[i * 3]; p.setZ(i, Math.sin(x * 2.4 - T * 6) * .22 * (x / 3)); } p.needsUpdate = true; });
    putih.o.visible = a > .03; putih.o.position.y = 4.3 + 4.0 * sm(.05, .6, a);
    // jangkar jatuh + rantai
    const dj = 6.2 * sm(.45, .95, a), ay = 2.3 - dj;
    jang.position.set(-3.25, ay, 9.3); rantai.position.set(-3.25, (2.55 + ay + .2) / 2, 9.3); rantai.scale.y = Math.max(.05, 2.55 - ay - .2); rantai.visible = true;
    // cipratan saat jangkar menyentuh air
    { const q = sm(.55, .85, a), on = a > .56 && a < .9, w = jang.getWorldPosition(tmpA);
      cipratan.visible = on; if (on) { cipratan.position.set(w.x, hw(w.x, w.z, T) * .95 + .08, w.z); ring.scale.setScalar(.4 + q * 3.2); ring.material.opacity = .75 * (1 - q);
        tetes.forEach((d) => { const h = Math.sin(PI * clamp(q * 1.6, 0, 1)) * 1.9 * d.userData.s; d.position.set(Math.cos(d.userData.a) * q * 1.4 * d.userData.s, h, Math.sin(d.userData.a) * q * 1.4 * d.userData.s); d.visible = q < .8; }); } }
    // papan titian + tali kait
    const tKait = sm(49.0, 49.55, t) * (1 - sm(52.3, 52.7, t)), tPapan = sm(49.6, 50.3, t) * (1 - sm(52.3, 52.7, t));
    kait.forEach((k, i) => {
      const on = tKait > .01 && ps.p.distanceTo(NEAR) < .5; k.r.visible = k.h.visible = on; if (!on) return;
      const A = titikBajak(KAIT_Z[i]), B = titikDagang(KAIT_Z[i]), e = clamp(tKait * 1.2 - i * .05, 0, 1);
      const E = A.clone().lerp(B, e); 
      bentukTali(k.r, A, E, .55 * e + .05); k.h.position.copy(E); k.h.lookAt(B); k.h.rotateX(PI / 2);
    });
    const onP = tPapan > .01 && ps.p.distanceTo(NEAR) < .5; papan.visible = onP; papanRel.forEach((r) => r.visible = onP);
    if (onP) {
      const A = titikBajak(ZP), B = titikDagang(ZP).add(tmpB.set(0, 0, 0)), D = B.clone().sub(A), len = D.length() + .7, e = tPapan;
      const end = A.clone().addScaledVector(D.clone().normalize(), len * e);
      papan.position.copy(A).addScaledVector(D.clone().normalize(), len * e / 2 - .25); papan.scale.set(1, 1, Math.max(.01, len * e)); papan.lookAt(end);
      [-1, 1].forEach((sd, i) => { const r = papanRel[i], s = A.clone(), f = end.clone(); const side = new V().crossVectors(D, Y).normalize().multiplyScalar(sd * .55); s.add(side).add(tmpB.set(0, .85, 0)); f.add(side).add(tmpB.set(0, .85, 0)); const dd = f.clone().sub(s); r.position.copy(s).addScaledVector(dd, .5); r.quaternion.setFromUnitVectors(Y, dd.clone().normalize()); r.scale.set(1, Math.max(.01, dd.length()), 1); });
    }
    // peti: di geladak kapal dagang -> dipikul dua bajak laut -> tiba di kapal bajak laut
    const tp0 = 51.0, tp1 = 52.3, up = clamp((t - tp0) / (tp1 - tp0), 0, 1);
    const letak = grup.localToWorld(new V(2.5, DKM + .62, -1.5));
    petiLama.visible = t < tp0 + .05 && t >= 44.2; petiLama.position.copy(letak); petiLama.rotation.y = grup.rotation.y + PI / 2;
    const bawa = t >= tp0 + .05 && t < tp1;
    peti.visible = tiang2.visible = bawa;
    if (bawa) {
      const w = jalurPeti(up); peti.position.copy(w.p); peti.position.y += .5; peti.rotation.y = w.yaw + PI / 2;
      tiang2.position.copy(w.p).add(tmpB.set(0, 1.12, 0)); tiang2.rotation.set(0, w.yaw + PI / 2, PI / 2); tiang2.rotation.order = "YXZ";
      tiang2.rotation.set(0, w.yaw, 0); tiang2.rotateX(PI / 2);
    }
  }
  // jalur pikul peti sepanjang papan titian (dunia). Dipakai juga oleh episode1-visual untuk menaruh pemikul.
  function jalurPeti(u) {
    grup.updateMatrixWorld(true);
    const A = titikDagang(ZP), B = titikBajak(ZP), k = sm(.08, .95, u), p = A.clone().lerp(B, k), d = B.clone().sub(A).normalize();
    p.y += .1; return { p, yaw: Math.atan2(d.x, d.z), dir: d, A, B, k };
  }
  window.__episode4AssetsUpdate = ((prev) => (T) => { if (prev) prev(T); upd(T); })(window.__episode4AssetsUpdate);

  window.KapalDagang = Object.freeze({
    grup, DKM, NEAR, T_DATANG, T_BERHENTI, T_PERGI, ZP,
    W: (x, y, z) => { grup.updateMatrixWorld(true); return grup.localToWorld(new V(x, y, z)); },
    pos: () => (state.vis ? grup.position.clone() : NEAR.clone()),
    jalurPeti, titikBajak, titikDagang, pose: (t) => pose(t, 0),
    jauhPos: () => { const q = jauhPose(audioT()); return new V(q.x, 0, q.z); }
  });
})();