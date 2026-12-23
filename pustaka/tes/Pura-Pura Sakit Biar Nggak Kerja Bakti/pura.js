/* ==========================================================================
   PURA-PURA SAKIT BIAR NGGAK KERJA BAKTI (seri Joni #8, dialog saja) — fiksi lucu — Arsip Samudra
   3D kartun cerah, 1080x1920, semua = fungsi waktu VO (31.8 dtk) -> aman untuk seek & rekam.
   Pakai ulang: rumah Joni (Cari Sinyal), halaman pesta + jalan kampung (Pindang), tokoh seri Joni.
   Baru: Pak RT, nenek, kasur + kompres IKAN ASIN, buku catatan RT (petunjuk), cangkul, terop, panggangan, bekas kerja bakti.
   ========================================================================== */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 32.8;   // VO dengan jeda sisipan (lari 2.4 dtk, scratch 0.5 dtk, penutup 3.6 dtk)
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  let seed = 88; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.toneMapping = T3.ACESFilmicToneMapping; R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 0.95;
  const scene = new T3.Scene(); scene.fog = new T3.Fog(0xcfefff, 100, 560);
  const camera = new T3.PerspectiveCamera(50, 9 / 16, 0.05, 3000);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.08, innerWidth, innerHeight); camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  const skyU = { top: { value: new T3.Color(0x2a86d8) }, hor: { value: new T3.Color(0xcfefff) }, sunDir: { value: new V(-0.5, 0.85, 0.5).normalize() }, sc: { value: new T3.Color(0xfff4d0) } };
  const sky = new T3.Mesh(new T3.SphereGeometry(1500, 32, 16), new T3.ShaderMaterial({ uniforms: skyU, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 top,hor,sunDir,sc;varying vec3 d;void main(){float y=max(d.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(d,sunDir),0.);c+=sc*(pow(s,600.)*3.+pow(s,10.)*.35);gl_FragColor=vec4(c,1.);}" }));
  scene.add(sky);
  const hemi = new T3.HemisphereLight(0xeaf8ff, 0x8a7a5a, 0.65); scene.add(hemi);
  const sun = new T3.DirectionalLight(0xfff2dc, 1.55); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 300 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);

  const std = (c, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, x, y, z, par, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = bayang !== false; (par || scene).add(o); return o; };
  const garis = (o, s) => { const g = new T3.Mesh(o.geometry, new T3.MeshBasicMaterial({ color: 0x111111, side: T3.BackSide })); g.scale.setScalar(s || 1.04); o.add(g); return g; };
  function kanvas(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; }
  const papanTx = (a, b, rx, ry) => { const t = kanvas(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(0, i * 32, 256, 32); c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(0, i * 32, 256, 2); c.fillStyle = "#3a2a1a"; for (let x = 20; x < 256; x += 64) c.fillRect(x, i * 32 + 14, 4, 4); } }); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); (par || scene).add(g); return g; };
  const bulatTx = kanvas(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const tetesTx = kanvas(64, 64, (c) => { c.fillStyle = "#ffffff"; c.strokeStyle = "#4a9ac8"; c.lineWidth = 3; c.beginPath(); c.arc(32, 32, 26, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(24, 24, 7, 0, Math.PI * 2); c.fill(); });
  const buihTx = kanvas(64, 64, (c) => { c.fillStyle = "#ffffff"; [[22, 34, 14], [38, 30, 16], [30, 40, 12], [46, 40, 10]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }); });
  const keringatTx = kanvas(64, 64, (c) => { c.fillStyle = "#bfeeff"; c.strokeStyle = "#2a7ab8"; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 4); c.quadraticCurveTo(54, 36, 46, 48); c.arc(32, 46, 15, 0.2, Math.PI - 0.2); c.quadraticCurveTo(10, 36, 32, 4); c.fill(); c.stroke(); });
  const sprite = (color, par, tx) => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx || bulatTx, color, transparent: true, depthWrite: false })); (par || scene).add(s); return s; };
  const teksTx = (s, w, h, warna, ukuran) => kanvas(w, h, (c) => { c.font = `900 ${ukuran}px Impact, Arial Black`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = ukuran * 0.14; c.strokeStyle = "#141414"; c.strokeText(s, w / 2, h / 2 + 4); c.fillStyle = warna; c.fillText(s, w / 2, h / 2 + 4); });

  const rumputTx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#7cb84a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#6aa83c", "#8cc85a", "#5a9a34", "#9ad06a", "#7ab04a"][i % 5]; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 5 + rnd() * 7); } }); rumputTx.wrapS = rumputTx.wrapT = T3.RepeatWrapping; rumputTx.repeat.set(30, 30);
  const pasirTx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#e8d29a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = ["#d8c08a", "#f0dcaa", "#c8b07a", "#fff0c0"][i % 4]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 0, P * 2); c.fill(); } }); pasirTx.wrapS = pasirTx.wrapT = T3.RepeatWrapping; pasirTx.repeat.set(20, 6);
  const kelapa = (par, x, z, h, miring, y0) => { const p = grup(par, x, y0 || 0, z); mk(new T3.CylinderGeometry(0.16, 0.26, h, 7), std(0x9a7a4a), 0, h / 2, 0, p).rotation.z = miring || 0; const atas = new V(-Math.sin(miring || 0) * h / 2, h, 0); const daun = []; for (let k = 0; k < 7; k++) { const d = mk(new T3.ConeGeometry(0.45, 3.0, 4), std(0x3aa84a, 0.7), atas.x, atas.y, 0, p); d.rotation.set(0, k * P / 3.5, P / 2.2); d.position.add(new V(Math.cos(k * 0.9) * 1.1, -0.2, Math.sin(k * 0.9) * 1.1)); daun.push(d); } for (let k = 0; k < 3; k++) mk(new T3.SphereGeometry(0.2, 8, 6), std(0x6a8a2a), atas.x + Math.cos(k * 2) * 0.25, atas.y - 0.35, Math.sin(k * 2) * 0.25, p); return { p, daun }; };
  const rindang = (par, x, z, s) => { const p = grup(par, x, 0, z); mk(new T3.CylinderGeometry(0.22 * s, 0.32 * s, 2.6 * s, 7), std(0x7a5a3a), 0, 1.3 * s, 0, p); [[0, 3.2, 0, 1.6], [0.9, 2.9, 0.3, 1.2], [-0.9, 3.0, -0.2, 1.25], [0.2, 3.9, -0.3, 1.1]].forEach(([a, b, c2, r]) => mk(new T3.SphereGeometry(r * s, 12, 10), std(0x4a9a3a, 0.85), a * s, b * s, c2 * s, p)); };
  const pisang = (par, x, z) => { const p = grup(par, x, 0, z); mk(new T3.CylinderGeometry(0.15, 0.2, 2.2, 7), std(0x8aa04a), 0, 1.1, 0, p); for (let k = 0; k < 5; k++) { const d = mk(new T3.BoxGeometry(1.8, 0.04, 0.55), std(0x5ab83a, 0.7), Math.cos(k * 1.25) * 0.8, 2.3, Math.sin(k * 1.25) * 0.8, p); d.rotation.set(0.2, -k * 1.25, -0.5); } };
  const semak = (par, x, z, s) => { [[0, 0], [0.6, 0.2], [-0.5, 0.1]].forEach(([a, b], k) => mk(new T3.SphereGeometry((0.6 - k * 0.1) * s, 10, 8), std(k % 2 ? 0x5aaa44 : 0x4a9a3a, 0.85), x + a * s, 0.35 * s, z + b * s, par)); };
  function kucing(par, x, y, z, ry, tidur) { const g = grup(par, x, y, z); g.rotation.y = ry || 0; const bulu = std(0xe8963a, 0.8); const b = mk(new T3.SphereGeometry(0.22, 12, 10), bulu, 0, 0.2, 0, g); b.scale.set(tidur ? 1.6 : 1, tidur ? 0.7 : 1.2, 1); const h = grup(g, tidur ? 0.3 : 0, tidur ? 0.22 : 0.48, tidur ? 0 : 0.08); mk(new T3.SphereGeometry(0.16, 12, 10), bulu, 0, 0, 0, h); [-1, 1].forEach((s) => { mk(new T3.ConeGeometry(0.06, 0.12, 4), bulu, s * 0.09, 0.15, 0, h); if (!tidur) mk(new T3.SphereGeometry(0.03, 6, 4), new T3.MeshBasicMaterial({ color: 0x141414 }), s * 0.06, 0.02, 0.14, h, false); }); const ek = mk(new T3.CylinderGeometry(0.03, 0.04, 0.4, 6), bulu, tidur ? -0.35 : 0, tidur ? 0.15 : 0.25, tidur ? 0 : -0.2, g); ek.rotation.x = tidur ? 0 : 0.8; ek.rotation.z = tidur ? 1.3 : 0; return { g, ek, h }; }
  function ayam(par, x, z) { const g = grup(par, x, 0.3, z); mk(new T3.SphereGeometry(0.22, 10, 8), std(0xf6f0e0), 0, 0.3, 0, g).scale.set(1.2, 1, 0.9); const h = grup(g, 0.2, 0.52, 0); mk(new T3.SphereGeometry(0.11, 10, 8), std(0xf6f0e0), 0, 0, 0, h); mk(new T3.BoxGeometry(0.05, 0.1, 0.03), std(0xe8201a), 0, 0.1, 0, h); mk(new T3.ConeGeometry(0.03, 0.08, 4), std(0xf2b020), 0.1, 0, 0, h).rotation.z = -P / 2; [-0.06, 0.06].forEach((zz) => mk(new T3.CylinderGeometry(0.015, 0.015, 0.2, 4), std(0xf2b020), 0, 0.1, zz, g)); return { g, h }; }

  const C = (p, t, f) => ({ p, t, f: f || 46 });
  const add = (b, x, y, z) => b.clone().add(new V(x, y, z));
  const awan = [[-40, 40, -120], [10, 46, -130], [55, 38, -120], [-90, 44, -140], [95, 42, -135]].map(([x, y, z]) => { const g = grup(scene, x, y, z); [[0, 0, 7], [6, -1, 5], [-6, -1, 5.5], [2, 3, 5]].forEach(([a, b, r]) => mk(new T3.SphereGeometry(r, 12, 8), new T3.MeshBasicMaterial({ color: 0xffffff, fog: false }), a, b, 0, g, false)); g.userData.p0 = new V(x, y, z); return g; });

  // ================= RUMAH JONI dalam (x=2000, pakai ulang dari Cari Sinyal + kasur, pintu terbuka) =================
  const RM = new V(2000, 0, 0), rmh = grup(scene, 2000, 0, 0);
  mk(new T3.BoxGeometry(9, 0.2, 7), new T3.MeshStandardMaterial({ map: papanTx("#a07444", "#946a3e", 3, 3), roughness: 0.85 }), 0, -0.1, 0, rmh);
  const dindingR = new T3.MeshStandardMaterial({ map: papanTx("#c8a070", "#b8925e", 3, 2), roughness: 0.9 });
  mk(new T3.BoxGeometry(9, 4.6, 0.2), dindingR, 0, 2.3, -3.1, rmh); const plafon = mk(new T3.BoxGeometry(9, 0.2, 7), std(0xb8925e), 0, 4.6, 0, rmh);
  [[-4.5, 2.3, 2.6], [4.5, 2.3, 2.6]].forEach(() => {});
  mk(new T3.BoxGeometry(0.2, 4.6, 2.2), dindingR, 4.5, 2.3, -2.0, rmh); mk(new T3.BoxGeometry(0.2, 4.6, 2.2), dindingR, 4.5, 2.3, 2.4, rmh); mk(new T3.BoxGeometry(0.2, 1.2, 2.4), dindingR, 4.5, 0.6, 0.2, rmh); mk(new T3.BoxGeometry(0.2, 1.0, 2.4), dindingR, 4.5, 4.1, 0.2, rmh);
  const pandang = kanvas(256, 256, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#6ab8f0"); g2.addColorStop(0.55, "#cfefff"); g2.addColorStop(0.56, "#2bb3b1"); g2.addColorStop(1, "#1a8a8a"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(70, 50, 40, 14, 0, 0, P * 2); c.fill(); c.fillStyle = "#F5C518"; c.fillRect(150, 150, 50, 10); });
  const jendela = mk(new T3.PlaneGeometry(2.4, 2.2), new T3.MeshBasicMaterial({ map: pandang }), 4.62, 2.3, 0.2, rmh, false); jendela.rotation.y = -P / 2;
  const gorden = mk(new T3.PlaneGeometry(0.8, 2.3, 4, 6), std(0xe8503a, 0.8, { side: T3.DoubleSide }), 4.35, 2.4, -0.7, rmh, false); gorden.rotation.y = -P / 2;
  const kalTx = kanvas(256, 320, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a8ad8"; c.fillRect(0, 0, w, 140); c.fillStyle = "#ffa83a"; c.beginPath(); c.ellipse(128, 70, 70, 34, 0, 0, P * 2); c.fill(); c.beginPath(); c.moveTo(60, 70); c.lineTo(20, 40); c.lineTo(20, 100); c.fill(); c.fillStyle = "#141414"; c.font = "900 30px Arial"; c.textAlign = "center"; c.fillText("NOVEMBER", w / 2, 175); c.font = "20px Arial"; for (let i = 0; i < 28; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 210 + Math.floor(i / 7) * 28); });
  mk(new T3.PlaneGeometry(0.9, 1.15), new T3.MeshBasicMaterial({ map: kalTx }), -2.6, 3.0, -2.98, rmh, false);
  const jamTx = kanvas(128, 128, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 60, 0, P * 2); c.fill(); c.lineWidth = 6; c.strokeStyle = "#141414"; c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(50, 88); c.stroke(); });
  mk(new T3.CircleGeometry(0.38, 24), new T3.MeshBasicMaterial({ map: jamTx }), 0.6, 3.6, -2.98, rmh, false);
  const jaringW = mk(new T3.PlaneGeometry(1.8, 1.4, 8, 6), new T3.MeshBasicMaterial({ color: 0x5a6a5a, wireframe: true }), 2.4, 2.8, -2.95, rmh, false); jaringW.visible = false;
  const meja = grup(rmh, 3.0, 0, -1.9); mk(new T3.BoxGeometry(1.4, 0.08, 0.9), std(0x8a5a32), 0, 0.9, 0, meja); [[-0.6, -0.38], [0.6, -0.38], [-0.6, 0.38], [0.6, 0.38]].forEach(([x, z]) => mk(new T3.BoxGeometry(0.07, 0.9, 0.07), std(0x7a4a2a), x, 0.45, z, meja));
  mk(new T3.CylinderGeometry(0.13, 0.13, 0.5, 14), std(0xe8403a, 0.4), -0.35, 1.19, 0, meja); mk(new T3.CylinderGeometry(0.08, 0.07, 0.16, 12), std(0xf6f6f2, 0.3), 0.15, 1.02, 0.1, meja); mk(new T3.CylinderGeometry(0.07, 0.07, 0.01, 12), std(0x3a1a0a), 0.15, 1.1, 0.1, meja, false);
  const radio = mk(new T3.BoxGeometry(0.6, 0.35, 0.22), std(0x8a5a32, 0.6), 0.45, 1.12, -0.2, meja); mk(new T3.CircleGeometry(0.11, 14), std(0x2a2a2a), 0.62, 1.12, -0.08, meja, false); mk(new T3.CylinderGeometry(0.01, 0.01, 0.5, 4), std(0xcccccc, 0.3, { metalness: 0.8 }), 0.25, 1.5, -0.25, meja, false).rotation.z = 0.4;
  [[-0.2, 0], [0.2, 0.1]].forEach(([x, z], k) => { const s2 = mk(new T3.BoxGeometry(0.16, 0.03, 0.4), std(k ? 0x2a8ad8 : 0xe8403a, 0.6), 3.4 + x, 0.02, 2.6 + z, rmh, false); s2.rotation.y = 0.3 * k; });
  const kipasR = grup(rmh, -3.4, 0, -2.3); mk(new T3.CylinderGeometry(0.05, 0.05, 1.6, 6), std(0x3a3a3a), 0, 0.8, 0, kipasR); const kepalaKR = grup(kipasR, 0, 1.7, 0); kepalaKR.rotation.y = 0.8; mk(new T3.TorusGeometry(0.35, 0.02, 6, 20), std(0x9ab8d8, 0.4), 0, 0, 0.05, kepalaKR); const balingR = grup(kepalaKR, 0, 0, 0.04); for (let k = 0; k < 3; k++) { const pv = grup(balingR); pv.rotation.z = k * 2.09; mk(new T3.BoxGeometry(0.12, 0.3, 0.02), std(0x6ab0e8, 0.4), 0, 0.15, 0, pv); }
  // pintu depan di dinding kiri (terbuka) + pemandangan kampung di luar
  const luarTx = kanvas(512, 320, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#5ab0f0"); g2.addColorStop(0.6, "#d8f2ff"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "#7cc04a"; c.fillRect(0, h * 0.62, w, h); c.fillStyle = "#c8a46a"; c.fillRect(0, h * 0.78, w, h * 0.1);
    [["#ff9a9a", 40], ["#9ad0ff", 200], ["#ffe07a", 360]].forEach(([wr, x]) => { c.fillStyle = wr; c.fillRect(x, h * 0.4, 110, 80); c.fillStyle = "#c04a2a"; c.beginPath(); c.moveTo(x - 12, h * 0.4); c.lineTo(x + 55, h * 0.22); c.lineTo(x + 122, h * 0.4); c.fill(); c.fillStyle = "#6a4a2a"; c.fillRect(x + 40, h * 0.48, 26, 32); });
    c.strokeStyle = "#9a7a4a"; c.lineWidth = 8; [[150, 0.62], [470, 0.62]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, h * y); c.lineTo(x - 10, h * 0.12); c.stroke(); c.fillStyle = "#4aa83a"; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x - 10 + Math.cos(k) * 30, h * 0.12 + Math.sin(k) * 10, 34, 9, k, 0, P * 2); c.fill(); } });
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(320, 40, 50, 16, 0, 0, P * 2); c.fill(); });
  const luarP = mk(new T3.PlaneGeometry(9, 5.6), new T3.MeshBasicMaterial({ map: luarTx }), -6.5, 2.2, 1.4, rmh, false); luarP.rotation.y = P / 2;
  mk(new T3.BoxGeometry(0.2, 4.6, 3.9), dindingR, -4.5, 2.3, -1.55, rmh); mk(new T3.BoxGeometry(0.2, 4.6, 1.1), dindingR, -4.5, 2.3, 2.95, rmh); mk(new T3.BoxGeometry(0.2, 1.8, 2.0), dindingR, -4.5, 3.7, 1.4, rmh);
  const kusen = std(0x6a4a2a, 0.7); mk(new T3.BoxGeometry(0.26, 2.9, 0.12), kusen, -4.5, 1.45, 0.4, rmh); mk(new T3.BoxGeometry(0.26, 2.9, 0.12), kusen, -4.5, 1.45, 2.4, rmh); mk(new T3.BoxGeometry(0.26, 0.12, 2.1), kusen, -4.5, 2.86, 1.4, rmh);
  const daunPintu = grup(rmh, -4.5, 0, 2.38); mk(new T3.BoxGeometry(0.08, 2.75, 1.9), new T3.MeshStandardMaterial({ map: papanTx("#8a5a32", "#7a4e2a", 1, 1), roughness: 0.8 }), 0, 1.4, -0.95, daunPintu); daunPintu.rotation.y = 1.25;
  mk(new T3.BoxGeometry(2.6, 0.12, 2.4), new T3.MeshStandardMaterial({ map: papanTx("#a07444", "#946a3e", 1, 1), roughness: 0.85 }), -5.8, -0.06, 1.4, rmh);
  // kasur tipis + bantal kumal + selimut kotak-kotak
  const kasur = grup(rmh, 0.5, 0, 0.2); kasur.rotation.y = P / 2;
  const kasurM = std(0xe8eef6, 0.9), garisKasurTx = kanvas(128, 64, (c, w, h) => { c.fillStyle = "#e8eef6"; c.fillRect(0, 0, w, h); c.fillStyle = "#9ab8e0"; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 6, h); });
  const kasurB = mk(new T3.BoxGeometry(3.9, 0.3, 1.7), new T3.MeshStandardMaterial({ map: garisKasurTx, roughness: 0.9 }), 0, 0.15, 0, kasur); garis(kasurB, 1.01);
  const bantal = mk(new T3.BoxGeometry(0.75, 0.24, 1.15), std(0xe8dcc0, 0.95), 1.5, 0.4, 0, kasur); bantal.scale.y = 0.9; const bantal2 = mk(new T3.BoxGeometry(0.72, 0.16, 1.05), std(0xd8c8a0, 0.95), 1.5, 0.58, 0, kasur); garis(bantal2, 1.02); mk(new T3.CircleGeometry(0.12, 12), std(0xc8b48a, 0.95), 1.4, 0.53, 0.2, kasur, false).rotation.x = -P / 2;
  const kotakTx = kanvas(256, 256, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#e8503a" : "#ffd27a"; c.fillRect(x * 32, y * 32, 32, 32); } c.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 8; i++) { c.fillRect(i * 32 + 14, 0, 4, h); c.fillRect(0, i * 32 + 14, w, 4); } });
  const sarungTx = kanvas(256, 256, (c, w, h) => { c.fillStyle = "#2a5ab8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "rgba(255,210,60,.55)" : "rgba(220,40,40,.5)"; c.fillRect(i * 32 + 8, 0, 10, h); c.fillRect(0, i * 32 + 8, w, 10); } }); sarungTx.wrapS = sarungTx.wrapT = T3.RepeatWrapping; sarungTx.repeat.set(1.5, 2);
  const selimut = grup(scene); const selB = mk(new T3.BoxGeometry(1.75, 0.16, 2.3), std(0xffffff, 0.9, { map: sarungTx }), 0, 0, 0, selimut); garis(selB, 1.01); [-1, 1].forEach((sd) => mk(new T3.BoxGeometry(0.06, 0.42, 2.3), std(0xffffff, 0.9, { map: sarungTx }), sd * 0.86, -0.2, 0, selimut));
  const lantaiDepan = mk(new T3.PlaneGeometry(40, 24), new T3.MeshStandardMaterial({ map: papanTx("#a07444", "#946a3e", 8, 6), roughness: 0.85 }), 0, -0.01, 14, rmh); lantaiDepan.rotation.x = -P / 2;
  const obat = grup(rmh); mk(new T3.BoxGeometry(0.34, 0.02, 0.18), std(0xd8dce4, 0.3, { metalness: 0.6 }), 0, 0, 0, obat); [-1, 0, 1].forEach((k) => mk(new T3.SphereGeometry(0.035, 8, 6), std(0xffffff, 0.4), k * 0.1, 0.015, 0, obat, false)); obat.position.set(RM.x + 3.35, 0.97, -1.7);
  // kompres = IKAN ASIN (petunjuk lucu)
  const asinTx = kanvas(256, 112, (c, w, h) => { c.fillStyle = "#c89a5a"; c.strokeStyle = "#141414"; c.lineWidth = 5; c.beginPath(); c.moveTo(18, h / 2); c.quadraticCurveTo(80, 8, 190, h / 2 - 8); c.lineTo(240, 18); c.lineTo(228, h / 2); c.lineTo(240, h - 18); c.lineTo(190, h / 2 + 8); c.quadraticCurveTo(80, h - 8, 18, h / 2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#8a6a32"; c.lineWidth = 3; for (let x = 70; x < 180; x += 18) { c.beginPath(); c.moveTo(x, h / 2 - 22); c.lineTo(x + 8, h / 2); c.lineTo(x, h / 2 + 22); c.stroke(); } c.fillStyle = "#141414"; c.beginPath(); c.arc(44, h / 2 - 6, 6, 0, P * 2); c.fill(); });
  const asin = mk(new T3.PlaneGeometry(0.95, 0.42), new T3.MeshBasicMaterial({ map: asinTx, transparent: true, alphaTest: 0.4, side: T3.DoubleSide }), 0, 0, 0, scene, false);
  const kucingKasur = kucing(scene, 0, 0, 0, 0.3, true).g;
  const topi3 = grup(scene); { const tp = mk(new T3.CylinderGeometry(0.62, 0.66, 0.05, 24), std(0x8aa04a, 0.7), 0, 0, 0, topi3); garis(tp, 1.03); const kb = mk(new T3.SphereGeometry(0.4, 18, 10, 0, P * 2, 0, P / 2), std(0x9ab45a, 0.7), 0, 0.02, 0, topi3); garis(kb, 1.03); mk(new T3.TorusGeometry(0.4, 0.05, 6, 20), std(0x5a6a2a, 0.7), 0, 0.08, 0, topi3, false).rotation.x = P / 2; }
  const paha = grup(scene); { const d = mk(new T3.SphereGeometry(0.2, 12, 10), std(0xb8641e, 0.55), 0, 0.18, 0, paha); d.scale.set(0.9, 1.35, 0.9); garis(d, 1.04); mk(new T3.CylinderGeometry(0.035, 0.035, 0.22, 8), std(0xf6f0e0, 0.5), 0, -0.08, 0, paha); [-1, 1].forEach((s2) => mk(new T3.SphereGeometry(0.05, 8, 6), std(0xf6f0e0, 0.5), s2 * 0.035, -0.2, 0, paha)); }
  const debu = Array.from({ length: 22 }, () => ({ s: sprite(0xfff4c8), o: [rnd(), rnd(), rnd()] }));
  const sinarM = new T3.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.16, depthWrite: false, side: T3.DoubleSide });
  const sinar = mk(new T3.PlaneGeometry(2.4, 6.5), sinarM, 2.6, 1.8, 0.4, rmh, false); sinar.visible = false; sinar.rotation.set(-P / 2 + 0.35, 0, 1.05);
  // buku catatan Pak RT (insert close-up): "JONI -> PASTI PURA-PURA SAKIT ✔"
  const bukuTx = kanvas(512, 340, (c, w, h) => { c.fillStyle = "#fffbe8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#9ac0e8"; c.lineWidth = 2; for (let y = 60; y < h; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = "#e88a8a"; c.beginPath(); c.moveTo(56, 0); c.lineTo(56, h); c.stroke();
    c.fillStyle = "#1a2a6a"; c.font = "italic 700 30px 'Comic Sans MS', 'Segoe Print', cursive"; c.fillText("Absen kerja bakti:", 70, 50); c.font = "italic 600 26px 'Comic Sans MS', 'Segoe Print', cursive"; ["Pak Udin  - hadir", "Bu Sri  - hadir"].forEach((s, i) => c.fillText(s, 70, 118 + i * 34));
    c.fillStyle = "#d81a1a"; c.font = "italic 900 27px 'Comic Sans MS', 'Segoe Print', cursive"; c.fillText("JONI → PASTI PURA-PURA", 66, 218); c.fillText("SAKIT ✔", 66, 256); c.strokeStyle = "#d81a1a"; c.lineWidth = 4; c.beginPath(); c.ellipse(250, 234, 205, 52, -0.03, 0, P * 2); c.stroke(); });
  const buku3 = grup(scene); const bukuHal = mk(new T3.PlaneGeometry(1.0, 0.66), new T3.MeshBasicMaterial({ map: bukuTx }), 0, 0, 0.012, buku3, false); mk(new T3.BoxGeometry(1.06, 0.72, 0.03), std(0x2a5ab8, 0.6), 0, 0, -0.005, buku3, false);

  // ================= HALAMAN RUMAH PAK DARTO (x=0, pakai ulang halaman pesta Pindang) =================
  const hlm = grup(scene, 0, 0, 0);
  const tanahTx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#c8a46a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = ["#b8945a", "#d8b47a", "#a8844e", "#e0c08a"][i % 4]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, P * 2); c.fill(); } }); tanahTx.wrapS = tanahTx.wrapT = T3.RepeatWrapping; tanahTx.repeat.set(5, 5);
  const tanah = mk(new T3.PlaneGeometry(160, 160), std(0xffffff, 0.95, { map: rumputTx }), 0, 0, 0, hlm); tanah.rotation.x = -P / 2;
  const halaman = mk(new T3.CircleGeometry(9, 40), std(0xffffff, 0.95, { map: tanahTx }), 0, 0.012, 6, hlm); halaman.rotation.x = -P / 2; halaman.scale.set(1.25, 1, 1);
  kelapa(hlm, -9, -6, 8, 0.12); kelapa(hlm, 9.5, -5, 7, -0.15); kelapa(hlm, -13, 6, 7.5, 0.1); kelapa(hlm, 14, 9, 8, -0.1); kelapa(hlm, 6, -14, 9, 0.05);
  rindang(hlm, -8, 10, 1.1); rindang(hlm, 10, 2, 1.2); rindang(hlm, -16, -2, 1.3); rindang(hlm, 18, -8, 1.4);
  [[-6, 3.5], [6.5, 3.2], [-7.5, 12], [8, 12.5], [-4, 14.5], [3, 15], [-11, 1], [12, 5]].forEach(([x, z], i) => semak(hlm, x, z, 0.9 + (i % 3) * 0.2));
  for (let x = -18; x <= 18; x += 0.45) { const b = mk(new T3.CylinderGeometry(0.06, 0.06, 1.3 + (Math.round(x * 2) % 2) * 0.15, 5), std(0xd8c070, 0.8), x, 0.65, -8.5, hlm); }
  [-1, 1].forEach((sd) => mk(new T3.BoxGeometry(36, 0.06, 0.06), std(0xb89a50), 0, 0.9 + sd * 0.3, -8.45, hlm));
  [[-15, -2, "#9ad0ff"], [15.5, -1, "#ffd08a"], [-22, 8, "#ff9a9a"], [23, 6, "#b8e09a"]].forEach(([x, z, w]) => { const r = grup(hlm, x, 0, z); r.rotation.y = x < 0 ? 0.5 : -0.5; const b = mk(new T3.BoxGeometry(6, 3.2, 4.4), std(w, 0.85), 0, 1.6, 0, r); garis(b, 1.01); const a = mk(new T3.CylinderGeometry(0.01, 4.2, 2.2, 4), std(0xb84a2a, 0.75), 0, 4.3, 0, r); a.rotation.y = P / 4; a.scale.set(1.2, 1, 0.9); mk(new T3.PlaneGeometry(1.0, 1.8), std(0x6a4a2a), 1, 0.9, 2.21, r, false); });
  [[-40, -70, 26], [10, -80, 34], [55, -70, 24], [-80, -40, 30]].forEach(([x, z, r]) => { const b = mk(new T3.SphereGeometry(r, 20, 12), std(0x6aa85a, 0.95), x, -r * 0.55, z, hlm, false); b.scale.y = 0.6; });
  const rumah = grup(hlm, 0, 0, -2.5);
  const dindingM = new T3.MeshStandardMaterial({ map: papanTx("#ffe07a", "#ffd04a", 1, 3), roughness: 0.85 });
  const dd = mk(new T3.BoxGeometry(10, 3.6, 5), dindingM, 0, 2.2, 0, rumah); garis(dd, 1.01);
  const atap = mk(new T3.CylinderGeometry(0.01, 4.4, 2.6, 4, 1), std(0x2a6ad8, 0.6), 0, 5.3, 0, rumah); atap.rotation.y = P / 4; atap.scale.set(1.75, 1, 0.95);
  mk(new T3.BoxGeometry(1.3, 2.3, 0.1), std(0x6a4a2a), 1.2, 1.55, 2.52, rumah); [-3, 3.6].forEach((x) => mk(new T3.BoxGeometry(1.4, 1.1, 0.1), std(0x6ac0e8, 0.3), x, 2.3, 2.52, rumah));
  const teras = mk(new T3.BoxGeometry(10.4, 0.4, 3.0), new T3.MeshStandardMaterial({ map: papanTx("#b0804e", "#a07444", 4, 1), roughness: 0.85 }), 0, 0.2, 1.0, hlm);
  [-4.8, 4.8].forEach((x) => mk(new T3.CylinderGeometry(0.12, 0.12, 3.4, 8), std(0x7a5a3a), x, 2.1, 2.3, hlm));
  const kayuM = std(0x8a5a32, 0.7);
  const kulitM = std(0x3a5a9a, 0.25, { metalness: 0.45 }), dagingIkanM = std(0xd8b080, 0.8), cabaiM = std(0xe8201a, 0.4), kemangiM = std(0x3aa83a, 0.6), tomatM = std(0xff5a3a, 0.45);
  function potongan(par, x, y, z, s, ry) { const g2 = grup(par, x, y, z); g2.scale.setScalar(s || 1); g2.rotation.y = ry || 0; mk(new T3.BoxGeometry(0.3, 0.14, 0.2), dagingIkanM, 0, 0, 0, g2, false); const k = mk(new T3.BoxGeometry(0.31, 0.035, 0.08), kulitM, 0, 0.085, -0.065, g2, false); mk(new T3.BoxGeometry(0.31, 0.02, 0.03), std(0xd8e0ec, 0.3, { metalness: 0.5 }), 0, 0.09, -0.01, g2, false); return g2; }
  function hiasan(par, x, y, z, r, n) { for (let i = 0; i < n; i++) { const a = i * 2.4, rr = r * (0.4 + (i % 3) * 0.25); const c = mk(new T3.CylinderGeometry(0.035, 0.035, 0.02, 8), i % 3 === 2 ? tomatM : cabaiM, x + Math.cos(a) * rr, y, z + Math.sin(a) * rr, par, false); const d = mk(new T3.SphereGeometry(0.05, 6, 4), kemangiM, x + Math.cos(a + 1.2) * rr, y + 0.01, z + Math.sin(a + 1.2) * rr, par, false); d.scale.set(1.4, 0.3, 0.8); d.rotation.y = a; } }
  const tikarTx = kanvas(512, 128, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = ["#e8c870", "#c84a3a", "#e8c870", "#3a8a5a"][i % 4]; c.fillRect(i * 32, 0, 32, h); } c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 2); });
  const taplakTx = kanvas(256, 256, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#ffffff" : "#e8403a"; c.fillRect(x * 32, y * 32, 32, 32); } }); taplakTx.wrapS = taplakTx.wrapT = T3.RepeatWrapping; taplakTx.repeat.set(6, 1);
  const meja2 = grup(hlm, -1.2, 0, 8.4); const taplakM = std(0xffffff, 0.8, { map: taplakTx });
  mk(new T3.BoxGeometry(7.6, 0.1, 1.4), std(0x8a5a32), 0, 1.0, 0, meja2); const kain = mk(new T3.BoxGeometry(7.7, 0.95, 1.5), taplakM, 0, 0.55, 0, meja2); garis(kain, 1.01);
  const piringM = std(0xf6f6f2, 0.3), nasiM = std(0xfff8e8, 0.9), dagingM = std(0x8a9ab8, 0.4, { metalness: 0.35 }), kuahM = std(0x9a5a0e, 0.9);
  const piringTikar = [];
  for (let i = 0; i < 6; i++) { const x = -4.2 + i * 1.2, z = 8.1; const g = grup(hlm, x, 1.08, z); mk(new T3.CylinderGeometry(0.34, 0.28, 0.05, 20), piringM, 0, 0, 0, g); mk(new T3.SphereGeometry(0.16, 12, 8), nasiM, -0.08, 0.06, 0, g).scale.y = 0.6; mk(new T3.CylinderGeometry(0.25, 0.25, 0.012, 18), std(0x9a5a0e, 0.9), 0.06, 0.03, 0, g, false); potongan(g, 0.12, 0.1, 0.02, 0.75, i); hiasan(g, 0.1, 0.05, 0, 0.14, 4); piringTikar.push(g); }
  rumah.scale.set(1.25, 1.2, 1.05);
  // pagar besi + pot bunga besar + motor baru (rumah paling mencolok)
  const besiM = std(0x2a2a2e, 0.4, { metalness: 0.6 }), emasM = std(0xf2c230, 0.3, { metalness: 0.7 });
  [-10, 10].forEach((x) => { for (let z = -4; z <= 13; z += 0.5) { mk(new T3.CylinderGeometry(0.035, 0.035, 1.5, 5), besiM, x, 0.75, z, hlm); mk(new T3.ConeGeometry(0.07, 0.16, 5), emasM, x, 1.58, z, hlm, false); } [0.3, 1.25].forEach((y) => mk(new T3.BoxGeometry(0.06, 0.07, 17), besiM, x, y, 4.5, hlm)); });
  [[-5.9, 3.0], [5.9, 3.0]].forEach(([x, z]) => { const pt = grup(hlm, x, 0, z); mk(new T3.CylinderGeometry(0.5, 0.36, 0.8, 14), std(0xc8643a, 0.8), 0, 0.4, 0, pt); for (let k = 0; k < 9; k++) mk(new T3.SphereGeometry(0.28, 8, 6), std(k % 3 ? 0x4aa83a : 0xff5a8a, 0.7), Math.cos(k) * 0.3, 1.0 + (k % 3) * 0.18, Math.sin(k) * 0.3, pt); });
  const motor = grup(hlm, 7.2, 0, 3.4); motor.rotation.y = -0.6; [-0.62, 0.62].forEach((x) => { const r = mk(new T3.TorusGeometry(0.3, 0.1, 8, 18), std(0x1a1a1a, 0.7), x, 0.4, 0, motor); garis(r, 1.03); });
  const bodiM = std(0xe8201a, 0.25, { metalness: 0.3 }); mk(new T3.BoxGeometry(1.1, 0.42, 0.42), bodiM, 0, 0.72, 0, motor); mk(new T3.BoxGeometry(0.7, 0.14, 0.4), std(0x1a1a1a, 0.6), -0.2, 1.0, 0, motor); mk(new T3.BoxGeometry(0.16, 0.6, 0.1), besiM, 0.62, 0.9, 0, motor).rotation.z = -0.4; mk(new T3.CylinderGeometry(0.03, 0.03, 0.8, 6), besiM, 0.76, 1.22, 0, motor).rotation.x = P / 2;
  // tenda kecil (terop) di atas meja makan
  const terop = grup(hlm, -1.2, 0, 8.2);
  [[-4.0, -1.4], [4.0, -1.4], [-4.0, 1.5], [4.0, 1.5]].forEach(([x, z]) => mk(new T3.CylinderGeometry(0.06, 0.06, 3.4, 6), std(0xcccccc, 0.4, { metalness: 0.6 }), x, 1.7, z, terop));
  const teropTx = kanvas(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e8403a"; c.fillRect(i * 32, 0, 32, h); } });
  const atapT = mk(new T3.PlaneGeometry(8.4, 3.2), std(0xffffff, 0.8, { map: teropTx, side: T3.DoubleSide }), 0, 3.4, 0.05, terop); atapT.rotation.x = -P / 2;
  const rumbai = []; for (let i = 0; i < 16; i++) { const rb = mk(new T3.PlaneGeometry(0.5, 0.32), std(i % 2 ? 0xffffff : 0xe8403a, 0.8, { side: T3.DoubleSide }), -3.95 + i * 0.527, 3.25, 1.62, terop, false); rumbai.push(rb); }
  // nampan nasi + ikan bakar + kerupuk + teko
  const nampan = grup(hlm, -1.4, 1.06, 8.5); mk(new T3.CylinderGeometry(0.75, 0.7, 0.06, 28), std(0xc8c8d0, 0.3, { metalness: 0.7 }), 0, 0, 0, nampan); const gunung = mk(new T3.ConeGeometry(0.45, 0.6, 20), nasiM, -0.15, 0.32, 0, nampan); garis(gunung, 1.02);
  const ikanBakar = (par, x, y, z, ry) => { const g2 = grup(par, x, y, z); g2.rotation.y = ry || 0; const b = mk(new T3.SphereGeometry(0.2, 14, 10), std(0x8a4a1a, 0.6), 0, 0, 0, g2); b.scale.set(1.8, 0.5, 0.8); const ek = new T3.Shape(); ek.moveTo(0, 0); ek.lineTo(-0.18, 0.12); ek.lineTo(-0.18, -0.12); const e2 = mk(new T3.ShapeGeometry(ek), std(0x6a3a12, 0.6, { side: T3.DoubleSide }), -0.34, 0.02, 0, g2, false); e2.rotation.x = -P / 2; for (let k = 0; k < 3; k++) mk(new T3.BoxGeometry(0.03, 0.02, 0.3), std(0x2a1208, 0.8), -0.12 + k * 0.12, 0.1, 0, g2, false); return g2; };
  [[0.35, 0.08, 0.25, 0.4], [0.4, 0.08, -0.25, -0.3], [0.1, 0.08, 0.45, 1.2]].forEach(([x, y, z, r]) => ikanBakar(nampan, x, y, z, r));
  const toples = grup(hlm, 1.6, 1.06, 8.4); const kaca = mk(new T3.CylinderGeometry(0.22, 0.22, 0.5, 16), new T3.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.35, roughness: 0.1 }), 0, 0.25, 0, toples, false); mk(new T3.CylinderGeometry(0.23, 0.23, 0.06, 16), std(0xe8403a, 0.5), 0, 0.52, 0, toples, false); for (let k = 0; k < 8; k++) { const kr = mk(new T3.CylinderGeometry(0.11, 0.11, 0.02, 10), std(0xffe08a, 0.6), Math.cos(k) * 0.07, 0.06 + k * 0.055, Math.sin(k) * 0.07, toples, false); kr.rotation.x = 0.4 * Math.sin(k); }
  const teko = grup(hlm, -3.9, 1.06, 8.5); const tb = mk(new T3.SphereGeometry(0.22, 14, 10), std(0x3a8a5a, 0.4), 0, 0.2, 0, teko); tb.scale.y = 0.9; mk(new T3.CylinderGeometry(0.03, 0.05, 0.3, 8), std(0x3a8a5a, 0.4), 0.25, 0.28, 0, teko, false).rotation.z = -0.9; mk(new T3.TorusGeometry(0.1, 0.025, 6, 12), std(0x2a6a4a, 0.4), -0.22, 0.24, 0, teko, false);
  // panggangan ikan bakar + bara + asap
  const bakar = grup(hlm, 5.0, 0, 6.6); [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(([x, z]) => mk(new T3.CylinderGeometry(0.04, 0.04, 0.9, 6), besiM, x, 0.45, z, bakar));
  mk(new T3.BoxGeometry(1.4, 0.25, 0.8), std(0x3a3a3a, 0.5, { metalness: 0.4 }), 0, 0.95, 0, bakar); mk(new T3.BoxGeometry(1.3, 0.04, 0.7), std(0xff5a1a, 0.6, { emissive: 0xff3a00, emissiveIntensity: 0.9 }), 0, 1.05, 0, bakar, false);
  for (let k = 0; k < 10; k++) mk(new T3.CylinderGeometry(0.01, 0.01, 1.4, 4), besiM, 0, 1.12, -0.32 + k * 0.07, bakar, false).rotation.z = P / 2;
  [-0.35, 0.05, 0.42].forEach((x, k) => ikanBakar(bakar, x, 1.18, (k % 2 ? 0.12 : -0.12), P / 2));
  const asap = Array.from({ length: 14 }, () => ({ s: sprite(0xe8e8e8), o: [rnd(), rnd(), rnd()] }));
  const bara = Array.from({ length: 6 }, (_, i) => sprite(i % 2 ? 0xff8a1a : 0xffd21a, bakar));
  // bekas kerja bakti: tumpukan cangkul, sapu lidi, karung sampah, got bersih (tanda kerja bakti SUDAH selesai)
  const gagangM = std(0xb8864a, 0.7), mataM = std(0x9aa0a8, 0.35, { metalness: 0.7 });
  function cangkul3(par) { const g2 = grup(par); mk(new T3.CylinderGeometry(0.05, 0.055, 1.9, 8), gagangM, 0, 0.95, 0, g2); const m = mk(new T3.BoxGeometry(0.46, 0.4, 0.045), mataM, 0, 0.12, 0.13, g2); m.rotation.x = 0.35; garis(m, 1.04); mk(new T3.CylinderGeometry(0.07, 0.07, 0.14, 8), mataM, 0, 0.12, 0.05, g2).rotation.x = P / 2; return g2; }
  const tumpukan = grup(hlm, -7.4, 0, 6.0);
  [[-0.5, 0.1, 0.3], [-0.15, -0.1, 0.18], [0.2, 0.05, 0.05], [0.55, -0.05, -0.12]].forEach(([x, z, rz]) => { const ck = cangkul3(tumpukan); ck.position.set(x, 0, z); ck.rotation.set(-0.15, 0.4, rz); });
  [[1.1, 0.1], [1.35, -0.1]].forEach(([x, z], k) => { const sp = grup(tumpukan, x, 0, z); sp.rotation.z = -0.2 - k * 0.1; mk(new T3.CylinderGeometry(0.03, 0.03, 1.4, 6), gagangM, 0, 0.95, 0, sp); mk(new T3.ConeGeometry(0.3, 0.5, 10, 1, true), std(0xd8c070, 0.8, { side: T3.DoubleSide }), 0, 0.2, 0, sp); });
  [[-1.3, 0.4], [-1.0, -0.4], [-1.7, -0.1]].forEach(([x, z], k) => { const kr = mk(new T3.SphereGeometry(0.4, 12, 10), std(k === 1 ? 0xf2ead8 : 0x3a3a3a, 0.9), x, 0.36, z, tumpukan); kr.scale.set(1, 0.95, 0.85); garis(kr, 1.03); mk(new T3.CylinderGeometry(0.08, 0.14, 0.18, 8), std(k === 1 ? 0xe8e0c8 : 0x2a2a2a, 0.9), x, 0.78, z, tumpukan); });
  const got = grup(hlm, 0, 0, 13.0); mk(new T3.BoxGeometry(19, 0.2, 0.14), std(0xb8b8b0, 0.9), 0, 0.05, -0.4, got); mk(new T3.BoxGeometry(19, 0.2, 0.14), std(0xb8b8b0, 0.9), 0, 0.05, 0.4, got); const airGot = mk(new T3.PlaneGeometry(19, 0.66), std(0x5ab8d8, 0.2, { metalness: 0.2 }), 0, 0.02, 0, got, false); airGot.rotation.x = -P / 2;
  const cangkulRT = cangkul3(scene);

  // ================= JALAN KAMPUNG (x=4000, pakai ulang dari Pindang) =================
  const JL = new V(4000, 0, 0), jln = grup(scene, 4000, 0, 0);
  const rumput2 = rumputTx.clone(); rumput2.needsUpdate = true; rumput2.repeat.set(36, 14);
  const tanah2 = mk(new T3.PlaneGeometry(160, 60), std(0xffffff, 0.95, { map: rumput2 }), 0, 0, 0, jln); tanah2.rotation.x = -P / 2;
  const jalanTx = tanahTx.clone(); jalanTx.needsUpdate = true; jalanTx.repeat.set(40, 1.2);
  const jalan = mk(new T3.PlaneGeometry(160, 4.2), std(0xffffff, 0.95, { map: jalanTx }), 0, 0.012, 0.3, jln, false); jalan.rotation.x = -P / 2; jalan.receiveShadow = true;
  [-1.85, 2.45].forEach((z) => { const tp = mk(new T3.PlaneGeometry(160, 0.35), std(0x9a8a5a, 0.95), 0, 0.015, z, jln, false); tp.rotation.x = -P / 2; });
  const warnaR = ["#ff8a8a", "#8ad0ff", "#ffe07a", "#9ae08a", "#d0a8ff", "#ffb07a"];
  for (let i = 0; i < 14; i++) { const x = -40 + i * 6.5, r = grup(jln, x, 0, -7.5); const b = mk(new T3.BoxGeometry(4.6, 3.0, 3.6), std(warnaR[i % 6], 0.8), 0, 1.5, 0, r); garis(b, 1.02); const a = mk(new T3.ConeGeometry(3.7, 1.8, 4), std(0xc04a2a, 0.8), 0, 3.9, 0, r); a.rotation.y = P / 4; mk(new T3.PlaneGeometry(0.9, 1.6), std(0x6a4a2a), 0.8, 0.8, 1.81, r, false);
    if (i % 3 === 0) kelapa(jln, x + 3.2, -4.6, 7 + (i % 2), 0.1 * (i % 2 ? 1 : -1)); else if (i % 3 === 1) rindang(jln, x + 3.2, -4.8, 1.0); semak(jln, x - 1.6, -3.9, 0.8); }
  for (let i = 0; i < 40; i++) { const f = mk(new T3.SphereGeometry(0.09, 6, 4), std([0xff5a8a, 0xffd21a, 0xffffff, 0xff8a3a][i % 4], 0.6), -40 + i * 2.2 + rnd(), 0.18, -3.5 + rnd() * 0.4, jln, false); }
  for (let i = 0; i < 10; i++) { rindang(jln, -36 + i * 9, 17 + (i % 2) * 2, 1.1); semak(jln, -32 + i * 9, 15, 1.0); }
  for (let x = -40; x < 50; x += 0.5) mk(new T3.CylinderGeometry(0.05, 0.05, 0.9 + (Math.round(x * 2) % 2) * 0.12, 5), std(0xd8c070, 0.8), x, 0.45, -3.2, jln);
  [0.35, 0.75].forEach((y) => mk(new T3.BoxGeometry(90, 0.06, 0.06), std(0xb89a50), 5, y, -3.18, jln));
  const jemuran = grup(jln, -3.0, 0, -5.4); [-1.6, 1.6].forEach((x) => mk(new T3.CylinderGeometry(0.05, 0.05, 2.2, 6), std(0x8a6a42), x, 1.1, 0, jemuran)); mk(new T3.CylinderGeometry(0.012, 0.012, 3.2, 4), std(0xeeeeee), 0, 2.1, 0, jemuran, false).rotation.z = P / 2;
  const baju = [0xff5a5a, 0x5ab0ff, 0xffd21a, 0x6ad08a, 0xffffff].map((w, i) => { const b = mk(new T3.PlaneGeometry(0.5, 0.62), std(w, 0.8, { side: T3.DoubleSide }), -1.2 + i * 0.6, 1.76, 0, jemuran, false); return b; });
  const sepeda = grup(jln, 4.6, 0, -2.75); sepeda.rotation.set(0, 0, 0.12); [-0.55, 0.55].forEach((x) => { const r = mk(new T3.TorusGeometry(0.34, 0.03, 6, 22), std(0x1a1a1a, 0.6), x, 0.36, 0, sepeda); garis(r, 1.05); }); [[-0.25, 0.62, 0.62, 0.7], [0.25, 0.62, 0.62, -0.7], [0, 0.82, 0.7, P / 2]].forEach(([x, y, l, r]) => mk(new T3.CylinderGeometry(0.025, 0.025, l, 5), std(0x2a6ab8, 0.4, { metalness: 0.4 }), x, y, 0, sepeda).rotation.z = r);
  const ayamJ = [ayam(jln, -1.5, 0.8), ayam(jln, 0.6, -0.2), ayam(jln, 1.6, 1.2), ayam(jln, 3.2, 0.4)]; ayamJ.forEach((a) => { a.userData = { x0: a.g.position.x, z0: a.g.position.z }; });
  const garisLari = Array.from({ length: 10 }, () => mk(new T3.PlaneGeometry(1.6, 0.05), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: T3.DoubleSide }), 0, 0, 0, scene, false));
  const debuLari = Array.from({ length: 12 }, () => ({ s: sprite(0xd8c49a), o: [rnd(), rnd(), rnd()] }));
  const tongTx = teksTx("TONG!", 256, 128, "#ffd21a", 78), tong = [0, 1].map(() => sprite(0xffffff, null, tongTx));
  const tokTx = teksTx("TOK TOK!", 320, 128, "#ffffff", 70), tok = sprite(0xffffff, null, tokTx);
  const krikTx = teksTx("krik...", 256, 110, "#d8ffd0", 60), krik = sprite(0xffffff, null, krikTx);
  const seruTx = teksTx("!", 128, 160, "#ffd21a", 130), seru = sprite(0xffffff, null, seruTx);
  const boomTx = teksTx("BOOM!", 320, 140, "#ff4a3a", 96), boom = sprite(0xffffff, null, boomTx);
  const keringat = Array.from({ length: 8 }, () => sprite(0xffffff, null, keringatTx));
  const bintangS = Array.from({ length: 6 }, () => sprite(0xfff4a0));

  // ================= TOKOH =================
  const K3 = window.Karakter3D, SK = 1.35;
  const tk = (outfit) => K3({ outfit, scale: SK });
  const joni = tk("joni"), ijah = tk("mak_ijah"), rt = tk("pak_rt"), darto = tk("pak_darto"), nenek = tk("nenek"), kentong = tk("peserta_b");
  const warga = ["peserta_a", "bapak_raka", "ibu_jilbab_a", "peserta_c", "ibu_jilbab_b", "peserta_b"].map(tk);
  const SEMUA = [joni, ijah, rt, darto, nenek, kentong, ...warga];
  SEMUA.forEach((c) => c.obj.traverse((m) => { if (m.isMesh) m.castShadow = true; }));
  const taruh = (c, x, y, z, ry, st) => { if (c.obj.parent !== scene) scene.add(c.obj); c.obj.position.set(x, y, z); c.obj.rotation.order = "XYZ"; c.obj.rotation.set(0, ry || 0, 0); c.obj.scale.setScalar(c.obj.userData.sk0 || (c.obj.userData.sk0 = c.obj.scale.x)); c.obj.visible = true; if (st) c.set(Object.assign({ e: "kalem", p: "idle", b: "", bk: "", m: "napas", f: "", talk: false, nohat: false }, st)); };
  const muka = (c) => { c.obj.updateMatrixWorld(true); return c.obj.localToWorld(new V(0, 2.95 / SK, 0)); };
  const lokal = (c, x, y, z) => { c.obj.updateMatrixWorld(true); return c.obj.localToWorld(new V(x / SK, y / SK, z / SK)); };
  const blobTx = kanvas(128, 128, (c) => { const g2 = c.createRadialGradient(64, 64, 4, 64, 64, 62); g2.addColorStop(0, "rgba(0,0,0,.5)"); g2.addColorStop(0.6, "rgba(0,0,0,.25)"); g2.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g2; c.fillRect(0, 0, 128, 128); });
  const blobM = new T3.MeshBasicMaterial({ map: blobTx, transparent: true, depthWrite: false });
  const blobTokoh = SEMUA.map((c) => { const m = new T3.Mesh(new T3.PlaneGeometry(1.5, 1.5), blobM); m.rotation.x = -P / 2; m.renderOrder = 2; scene.add(m); return { c, m }; });

  // ================= SUASANA & ADEGAN =================
  const PRESET = {
    siang: { top: 0x2a86d8, hor: 0xcfefff, sd: [-0.5, 0.85, 0.5], sc: 0xfff4d0, fog: 0xcfefff, fn: 90, ff: 520, hc: 0xeaf8ff, hi: 0.7, su: 0xfff2dc, si: 1.6, ex: 0.98 },
    jalan: { top: 0x2a86d8, hor: 0xcfefff, sd: [-0.35, 0.85, 0.7], sc: 0xfff4d0, fog: 0xcfefff, fn: 90, ff: 520, hc: 0xeaf8ff, hi: 0.72, su: 0xfff2dc, si: 1.8, ex: 1.0 },
    dalam: { top: 0x5ab0f0, hor: 0xffecc8, sd: [0.9, 0.55, 0.35], sc: 0xffe0a0, fog: 0xd8b888, fn: 30, ff: 90, hc: 0xfff0e0, hi: 0.62, su: 0xfff0d8, si: 0.75, ex: 0.95 },
  };
  const sdTmp = new V();
  function terapkan(nm) { const s = PRESET[nm]; skyU.top.value.set(s.top); skyU.hor.value.set(s.hor); skyU.sunDir.value.copy(sdTmp.set(...s.sd).normalize()); skyU.sc.value.set(s.sc); scene.fog.color.set(s.fog); scene.fog.near = s.fn; scene.fog.far = s.ff; hemi.color.set(s.hc); hemi.intensity = s.hi; sun.color.set(s.su); sun.intensity = s.si; R.toneMappingExposure = s.ex; return s; }
  const ADEGAN = [[0, "a_hook", "dalam"], [1.25, "a_kentong", "jalan"], [2.6, "b_bisik", "dalam"], [4.5, "c_rt", "dalam"], [5.55, "c_buku", "dalam"], [6.4, "d_ijah", "dalam"],
    [9.2, "e_uhuk", "dalam"], [11.6, "f_rt", "dalam"], [12.75, "f_lirik", "dalam"], [14.2, "g_telinga", "dalam"], [15.9, "g_rt2", "dalam"], [17.2, "h_darto", "dalam"], [18.5, "i_sembuh", "dalam"],
    [19.7, "j_lari", "jalan"], [21.1, "k_pesta", "siang"], [22.2, "l_mana", "siang"], [23.65, "m_scratch", "siang"], [24.3, "m_rt", "siang"], [25.6, "m_joni", "siang"],
    [26.9, "n_serah", "siang"], [28.4, "n_keringat", "siang"], [29.25, "o_akhir", "siang"], [31.0, "p_nyangkul", "siang"]];
  const adegan = (t) => { let a = ADEGAN[0]; for (const x of ADEGAN) if (t >= x[0]) a = x; return a; };
  // tempat-tempat
  const KS = new V(RM.x + 0.5, 0, 0.2);                   // pusat kasur (memanjang sumbu z, bantal di z = -1.3)
  const KAKI = new V(KS.x, 0.42, KS.z + 1.45);             // titik kaki Joni telentang (kepala ke -z, menempel bantal)
  const MIRING = 0.27;                                     // badan sedikit naik ke arah bantal
  const LPING = 1.24, arahBadan = (th) => new V(0, Math.sin(th), -Math.cos(th));
  const PINGGUL = KAKI.clone().addScaledVector(arahBadan(MIRING), LPING);   // poros duduk
  const asalBaring = (angkat) => PINGGUL.clone().addScaledVector(arahBadan(MIRING + angkat), -LPING);
  const PINTU = new V(RM.x - 3.95, 0, 1.4), MAK_R = new V(RM.x - 2.3, 0, 1.75);
  const JONI_H = new V(-0.9, 0, 11.6), RT_H = new V(1.5, 0, 11.3);   // halaman Darto
  const xLari = (t) => JL.x - 7 + (t - 19.7) * 9.5;
  function kam(t, nama) {
    const sh = (a, b) => ss(a, b, t), fj = muka(joni), fr = muka(rt), fi = muka(ijah), fd = muka(darto);
    switch (nama) {
      case "a_hook": return C(add(fj, 0.3, 4.4 - sh(0, 1.25) * 0.5, 3.4 - sh(0, 1.25) * 0.4), add(fj, 0, -0.3, 0.1), 46);
      case "a_kentong": { const p = kentong.obj.position; return C(add(p, 3.4 - sh(1.25, 2.6) * 1.2, 1.4, 5.0), add(p, 0.3, 2.0, 0), 46); }
      case "b_bisik": return C(add(KS, 0.5, 4.6, 3.2), add(KS, 0.6, 1.0, -0.6), 50);
      case "c_rt": return C(add(PINTU, 3.6, 1.5, 4.6), add(PINTU, -0.2, 2.0, 0), 46);
      case "c_buku": { const b = buku3.position; return C(add(b, 0.05, 0.05, 2.6), add(b, 0, 0, 0), 42); }
      case "d_ijah": return C(add(PINTU, 3.0 - sh(6.4, 9.2) * 0.5, 1.7, 4.8), add(PINTU, 1.15, 1.85, 0.2), 48);
      case "e_uhuk": return C(add(fj, 0.3, 4.0, 3.0), add(fj, 0, -0.3, 0.45), 46);
      case "f_rt": return C(add(fr, 2.2, -0.3, 3.9), add(fr, 0.25, -0.45, 0), 46);
      case "f_lirik": return C(add(fr, 0.2, -0.15, 3.1 - sh(12.75, 14.2) * 0.5), add(fr, 0, -0.3, 0), 44);
      case "g_telinga": return C(add(fj, 0.2, 3.6 - sh(14.2, 15.0) * 0.6, 2.6 - sh(14.2, 15.0) * 0.4), add(fj, 0, -0.3, -0.25), 44);
      case "g_rt2": return C(add(PINTU, 3.2, 1.6, 5.2), add(PINTU, 1.0, 1.9, 0), 46);
      case "h_darto": return C(add(fj, 0.3, 1.5, 3.9), add(fj, 0, -0.45, 0.4), 46);
      case "i_sembuh": return C(add(KS, 0.3, 2.5, 7.6), add(KS, -0.1, 1.95, 1.4), 52);
      case "j_lari": { const x = joni.obj.position.x; return C(new V(x + 4.0, 1.5, 6.4), new V(x - 0.8, 1.5, -0.6), 52); }
      case "k_pesta": { const u = sh(21.1, 22.2); return C(new V(-0.2 + u * 1.2, 4.4 - u * 0.8, 21.5 - u * 3.0), new V(-1.0, 1.7, 7.6), 50); }
      case "l_mana": return C(add(fj, 1.4, -0.45, 3.8), add(fj, 0.2, -0.35, 0), 46);
      case "m_scratch": return C(new V(0.4, 2.3, 17.8), new V(0.35, 1.75, 11.2), 50);
      case "m_rt": return C(add(fr, -1.3, -0.4, 3.4), add(fr, 0, -0.55, 0), 46);
      case "m_joni": return C(add(fj, 1.0, -0.2, 3.0), add(fj, 0, -0.4, 0), 44);
      case "n_serah": return C(new V(0.4, 2.2, 17.6), new V(0.35, 1.7, 11.2), 50);
      case "n_keringat": return C(add(fr, -1.0, -0.3, 3.0), add(fr, 0, -0.45, 0), 44);
      case "o_akhir": { const u = sh(29.25, 31.0); return C(add(fj, 0.3, 0.05, 4.8 + u * 0.8), add(fj, 0, -0.4 - u * 0.1, 0), 46); }
      case "p_nyangkul": return C(new V(-0.2, 2.1, 17.6), new V(0.0, 1.7, 10.8), 46);
    }
  }

  // ================= TEKS LAYAR =================
  const css = document.createElement("style");
  css.textContent = `
    .ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20}
    .judul{font:900 clamp(28px,9.4vw,72px)/1.02 Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:2.5px #000;text-shadow:0 6px 0 #000,0 10px 22px rgba(0,0,0,.45);letter-spacing:1px;padding:0 6%}
    .judul .k{color:#ffd21a}.judul .m{color:#ff4a3a}.judul .c{color:#9ae8ff}.judul .h{color:#5aff7a}
    .sub{font:900 clamp(18px,5.8vw,44px)/1.18 'Arial Black',Impact,sans-serif;color:#fff;-webkit-text-stroke:1.4px #000;text-shadow:0 3px 0 #000;padding:0 8%}
    .sub b{color:#ffd21a}
    #wm{position:fixed;left:4%;top:2.4%;z-index:21;font:800 clamp(11px,3vw,20px) system-ui,Arial;color:rgba(255,255,255,.6);text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}
  `;
  document.head.appendChild(css);
  const el = (id, cls, html, style) => { const d = document.createElement("div"); if (id) d.id = id; if (cls) d.className = cls; d.innerHTML = html || ""; if (style) d.style.cssText += style; document.body.appendChild(d); return d; };
  el("wm", "", "Arsip Samudra");
  const judul = el("", "ov judul", "", "top:13%;opacity:0"), sub = el("", "ov sub", "", "bottom:21%;opacity:0");
  const JUDUL = [
    [0.0, 1.25, "KERJA<br><span class='k'>BAKTI!</span>"], [14.31, 15.9, "MAKAN<br><span class='k'>GRATIS?!</span>"], [18.5, 19.7, "<span class='h'>SEMBUH!</span>"],
    [21.1, 22.2, "<span class='k'>PESTA!</span>"], [26.9, 28.4, "<span class='m'>NYANGKUL!</span>"], [29.25, 31.0, "KENA<br><span class='m'>JEBAK!</span>"],
  ];
  // [mulai, selesai, teks, penutur] 0 = Joni (putih), 1 = Mak Ijah (merah muda), 2 = Pak RT (biru muda), 3 = kentongan (kuning)
  const WARNA = ["#ffffff", "#ffb0d8", "#a8e6ff", "#ffe08a"];
  const SUB = [
    [0.0, 0.98, "\"Kerja bakti!\"", 3], [1.32, 2.29, "\"Kerja bakti!\"", 3], [2.73, 4.3, "\"Mak, bilang aku sakit.\"", 0],
    [4.72, 6.2, "\"Joni mana? Kerja bakti!\"", 2], [6.46, 9.11, "\"Joni demam, Pak. Parah banget.\"", 1], [9.42, 11.46, "\"Uhuk... uhuk... aduh...\"", 0],
    [11.64, 12.41, "\"Wah, sayang.\"", 2], [12.72, 13.88, "\"Padahal kerja baktinya...\"", 2], [14.31, 17.1, "\"...diganti <b>makan-makan gratis</b>.\"", 2], [17.48, 18.32, "\"Di rumah Pak Darto.\"", 2],
    [18.58, 19.58, "\"<b>Saya sembuh, Pak!</b>\"", 0], [22.22, 23.55, "\"Mana makanannya?\"", 0],
    [24.31, 26.86, "\"Yang sakit nggak boleh makan berat, Jon.\"", 2], [27.45, 28.21, "\"<b>Nyangkul aja,</b>\"", 2], [28.45, 29.19, "\"biar keringetan.\"", 2],
  ];
  const bicara = (t, who) => SUB.some((s) => s[3] === who && t >= s[0] && t < s[1]);
  function teks(t) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]);
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = J[0] === 0 ? 1 : ss(J[0], J[0] + 0.12, t), k = u * (1 - ss(J[1] - 0.15, J[1], t)); judul.style.opacity = k.toFixed(2); judul.style.transform = `scale(${(J[0] === 0 ? 1 + 0.25 * Math.exp(-t * 6) : 0.7 + 0.3 * u).toFixed(3)}) rotate(${(-3 + 3 * u).toFixed(1)}deg)`; } else judul.style.opacity = "0";
    const S = SUB.find((j) => t >= j[0] && t < j[1]);
    if (S) { if (sub.dataset.k !== S[2]) { sub.dataset.k = S[2]; sub.innerHTML = S[2]; sub.style.color = WARNA[S[3]]; } const pop = S[0] === 0 ? 1 : ss(S[0], S[0] + 0.1, t); sub.style.opacity = (pop * (1 - ss(S[1] - 0.08, S[1], t))).toFixed(2); sub.style.transform = `scale(${(0.85 + 0.15 * pop).toFixed(3)})`; } else sub.style.opacity = "0";
  }

  // ================= UPDATE =================
  const AMP = window.AMP_PURA || [];
  function update(t) {
    t = cl(t, 0, DUR); const mv = AMP[Math.floor(t * 30)] || 0;
    const [, nama, nm] = adegan(t), pr = terapkan(nm);
    const diRumah = nm === "dalam", diJalan = nm === "jalan", diHalaman = nm === "siang";
    rmh.visible = diRumah; hlm.visible = diHalaman; jln.visible = diJalan; sky.visible = !diRumah;
    SEMUA.forEach((c) => (c.obj.visible = false));
    [asin, kucingKasur, buku3, cangkulRT, topi3, paha, selimut, tok, krik, seru, boom, ...tong].forEach((o) => (o.visible = false));
    keringat.forEach((s) => (s.visible = false)); bintangS.forEach((s) => (s.visible = false));
    const jB = bicara(t, 0), iB = bicara(t, 1), rB = bicara(t, 2);
    // ---------- RUMAH JONI ----------
    if (diRumah) {
      balingR.rotation.z = t * 18; kepalaKR.rotation.y = 0.8 + Math.sin(t * 0.8) * 0.5; gorden.rotation.z = Math.sin(t * 1.3) * 0.08; gorden.position.x = 4.35 - Math.abs(Math.sin(t * 1.1)) * 0.15;
      debu.forEach(({ s, o }) => { s.visible = true; const u = (t * 0.05 + o[0]) % 1; s.position.set(RM.x + 1.6 + o[1] * 2.6 + Math.sin(t * 0.7 + o[2] * 6) * 0.2, 0.6 + u * 3.2, -0.6 + o[2] * 2.0); s.scale.setScalar(0.035 + o[2] * 0.03); s.material.opacity = 0.8 * Math.sin(u * P); });
      plafon.visible = !["a_hook", "b_bisik", "e_uhuk", "g_telinga", "h_darto"].includes(nama);
      // Joni di kasur
      const rebah = (st, angkat) => { const o = asalBaring(angkat || 0); taruh(joni, o.x, o.y, o.z, 0, Object.assign({ nohat: true }, st)); joni.obj.rotation.set(-P / 2 + MIRING + (angkat || 0), 0, 0); };
      const uhuk = nama === "e_uhuk" && mv >= 2;
      let jst = null, angkat = 0;
      const hentak = nama === "e_uhuk" ? cl(mv / 3, 0, 1) : 0;
      if (nama === "a_hook") jst = { e: "sakit_intip", p: "tangan_perut" };
      else if (nama === "b_bisik") jst = { e: jB ? "licik_bicara" : "licik", p: "jari_bibir", talk: jB, mulut: mv };
      else if (nama === "e_uhuk") { jst = { e: uhuk ? "batuk" : "sakit_lebay", p: uhuk ? "tutup_mulut" : "tangan_perut", m: uhuk ? "getar_marah" : "napas" }; angkat = hentak * 0.16; }
      else if (nama === "g_telinga") jst = { e: t < 14.9 ? "sakit_intip" : "berbinar", p: "tangan_perut", f: t > 14.9 ? "garis_kaget" : "" };
      else if (nama === "h_darto") { jst = { e: "berbinar", p: "tangan_perut" }; angkat = ss(17.3, 18.3, t) * 1.0; }
      else if (nama === "i_sembuh") jst = null;
      else jst = { e: nama === "d_ijah" || nama === "c_rt" || nama === "c_buku" ? "sakit_lebay" : "sakit_intip", p: "tangan_perut" };
      if (jst) rebah(jst, angkat);
      selimut.visible = true; { const sib = nama === "i_sembuh" ? ss(18.5, 18.8, t) : 0; const th = MIRING, dir = new V(0, Math.sin(th), -Math.cos(th)), nrm = new V(0, Math.cos(th), Math.sin(th)), merosot = nama === "h_darto" ? ss(17.3, 18.3, t) : nama === "i_sembuh" ? 1 : 0;
        const pos = KAKI.clone().addScaledVector(dir, 0.42 - merosot * 0.3).addScaledVector(nrm, 0.3 - merosot * 0.08); selimut.position.set(pos.x + sib * 1.5, pos.y + Math.sin(sib * P) * 0.5 - sib * (pos.y - 0.2), pos.z + sib * 0.6); selimut.rotation.set(th * (1 - sib), 0, sib * 0.35); }
      if (nama === "i_sembuh") {
        const u = ss(18.5, 18.72, t), terbang = cl((t - 18.6) / 0.5, 0, 1), darat = new V(KS.x - 0.2, 0, KS.z + 2.9);
        const awal = asalBaring(1.0 * (1 - u)), pos = awal.lerp(darat, terbang); pos.y += Math.sin(terbang * P) * 1.2 + (terbang >= 1 ? 0 : 0);
        taruh(joni, pos.x, Math.max(0, pos.y), pos.z, 0.1, { e: t < 18.58 ? "berbinar" : jB ? "girang_bicara" : "girang", p: "angkat_tangan", f: t < 19.0 ? "garis_kaget" : "", talk: jB, mulut: mv, m: terbang >= 1 ? "lompat" : "napas", nohat: t < 19.02 });
        joni.obj.rotation.x = (-P / 2 + MIRING + 1.0) * (1 - u) * (1 - terbang);
        const sq = t > 19.08 && t < 19.3 ? 1 - Math.sin((t - 19.08) / 0.22 * P) * 0.25 : 1; joni.obj.scale.set(joni.obj.userData.sk0 * (2 - sq), joni.obj.userData.sk0 * sq, joni.obj.userData.sk0 * (2 - sq));
      }
      // kompres ikan asin di dahi -> terbang saat sembuh
      asin.visible = true;
      if (nama !== "i_sembuh") { const p = lokal(joni, 0, 3.08, 0.62); asin.position.copy(p); asin.rotation.set(joni.obj.rotation.x, 0, 0); if (nama === "g_telinga" && t > 14.9) asin.position.y += Math.abs(Math.sin(t * 20)) * 0.06; }
      else { const v = cl((t - 18.52) / 0.9, 0, 1); asin.position.set(KS.x + v * 2.2, 1.2 + Math.sin(v * P) * 2.2 - v * 0.9, KS.z - 1.2 + v * 2.6); asin.rotation.set(0, 0, t * 14); }
      topi3.visible = !(nama === "i_sembuh" && t >= 19.02); { const k = nama === "i_sembuh" ? ss(18.62, 19.02, t) : 0, a = new V(RM.x + 2.75, 0.98, -1.75), b = k > 0 ? muka(joni).add(new V(0, 0.5, 0)) : a; topi3.position.copy(a).lerp(b, k); topi3.position.y += Math.sin(k * P) * 1.0; topi3.rotation.set(0, k * 9, Math.sin(k * P) * 0.5); }
      // kucing tidur di ujung kasur, kabur saat Joni lompat
      kucingKasur.visible = true; { const k = nama === "i_sembuh" ? cl((t - 18.55) / 0.5, 0, 1) : 0; kucingKasur.position.set(KS.x + 0.5 - k * 3.2, 0.32 + Math.sin(k * P) * 1.2 - k * 0.32, KS.z + 1.85 + k * 0.4); kucingKasur.rotation.set(0, k > 0 ? -P / 2 : 1.2, 0); kucingKasur.scale.setScalar(k > 0 ? 1 + 0.25 * Math.sin(k * P) : 1); }
      // Mak Ijah
      if (nama === "b_bisik" || nama === "a_hook") taruh(ijah, KS.x + 1.45, 0, KS.z - 0.55, -1.2, { e: nama === "a_hook" ? "kalem" : "curiga", p: "tangan_pinggang" });
      if (nama[0] === "c" || nama === "d_ijah" || nama[0] === "f" || nama === "g_rt2" || nama === "e_uhuk") taruh(ijah, MAK_R.x, 0, MAK_R.z, nama === "d_ijah" ? -0.9 : -0.5, { e: nama === "d_ijah" ? (iB ? "sedih_bicara" : "nangis") : nama === "g_rt2" ? "kaget" : nama === "e_uhuk" ? "curiga" : "kalem", p: nama === "d_ijah" ? "peluk" : "idle", talk: iB, mulut: mv, m: nama === "d_ijah" ? "getar_marah" : "napas" });
      if (nama === "i_sembuh" || nama === "h_darto") taruh(ijah, MAK_R.x + 0.4, 0, MAK_R.z, 0.3, { e: "kaget", p: "tutup_mulut" });
      // Pak RT di pintu
      const rtAda = nama[0] === "c" || nama === "d_ijah" || nama[0] === "f" || nama === "g_rt2" || nama === "h_darto" || nama === "i_sembuh";
      if (rtAda) {
        const masuk = nama === "c_rt" ? ss(4.5, 4.9, t) : 1, lirik = nama === "f_lirik";
        taruh(rt, PINTU.x - 0.8 + masuk * 0.8, 0, PINTU.z, lirik ? 0.05 : 0.95, { e: lirik ? (rB ? "lirik_bicara" : "lirik") : nama === "i_sembuh" ? "lirik" : rB ? (nama === "f_rt" ? "senang_bicara" : "datar_bicara") : "datar", p: "catat_buku", talk: rB, mulut: mv });
        if (nama === "c_buku") { buku3.visible = true; const b = rt.obj.position.clone().add(new V(0.85, 1.85, 0.8)); buku3.position.copy(b); buku3.lookAt(camera.position); }
      }
      if (nama === "c_rt" && t < 5.0) { tok.visible = true; const u = (t - 4.5) / 0.5; tok.position.set(PINTU.x + 0.2, 2.8 + u * 0.3, PINTU.z + 0.6); tok.scale.set(1.6 * (1 + 0.2 * Math.sin(u * 20)), 0.64, 1); tok.material.opacity = 1 - u * 0.4; }
      if (nama === "e_uhuk" && t > 10.6) { krik.visible = true; krik.position.copy(muka(joni)).add(new V(-0.1, 0.95 + Math.sin(t * 6) * 0.05, 0.5)); krik.scale.set(0.9, 0.39, 1); krik.material.opacity = ss(10.6, 10.8, t); }
      if (nama === "g_telinga" && t > 14.9) { seru.visible = true; const u = cl((t - 14.9) / 0.25, 0, 1); seru.position.copy(muka(joni)).add(new V(0.9, 0.7 + u * 0.2, 0.3)); seru.scale.set(0.45 * u, 0.56 * u, 1); bintangS.forEach((s, i) => { s.visible = true; const a = i / 6 * P * 2 + t * 3; s.position.copy(muka(joni)).add(new V(Math.cos(a) * 0.9, Math.sin(a) * 0.6, 0.4)); s.scale.setScalar(0.12 + 0.05 * Math.sin(t * 9 + i)); }); }
    } else debu.forEach(({ s }) => (s.visible = false));
    // ---------- JALAN KAMPUNG ----------
    if (diJalan) {
      if (nama === "a_kentong") { const x = JL.x - 1.5 + (t - 1.25) * 0.9; taruh(kentong, x, 0, 0.4, 0.9, { e: "girang_bicara", p: "pegang_benda", b: "kentongan", m: "jalan", talk: true, mulut: mv }); tong.forEach((s, i) => { const u = ((t - 1.25) * 1.6 + i * 0.5) % 1; s.visible = true; s.position.copy(muka(kentong)).add(new V(0.9 + i * 0.4, 0.4 + u * 0.8, 0.3)); s.scale.set(1.1 * (1 - u * 0.3), 0.55 * (1 - u * 0.3), 1); s.material.opacity = 1 - u; }); }
      if (nama === "j_lari") {
        const x = xLari(t); taruh(joni, x, Math.abs(Math.sin(t * 16)) * 0.15, 0.3, P / 2, { e: "berbinar", p: "angkat_tangan", m: "lari", f: "keringat" }); joni.obj.rotation.x = 0.3;
        garisLari.forEach((g, i) => { g.visible = true; const u = (t * 3 + i / 10) % 1; g.position.set(x - 1.0 - u * 3.0, 0.6 + (i % 5) * 0.45, 0.3 + ((i * 7) % 5 - 2) * 0.15); g.material.opacity = 0.8 * (1 - u); });
        debuLari.forEach(({ s, o }) => { s.visible = true; const u = (t * 2.5 + o[0]) % 1; s.position.set(x - 0.4 - u * 1.8, 0.15 + u * 0.5, 0.3 + (o[1] - 0.5) * 0.6); s.scale.setScalar(0.25 + u * 0.4); s.material.opacity = 0.6 * (1 - u); });
        taruh(nenek, JL.x - 0.4, 0, -2.4, lerp(0.8, -0.8, ss(19.9, 20.8, t)), { e: "kaget", p: "tutup_mulut" });
        ayamJ.forEach((a, i) => { const xl = x - JL.x, dekat = xl > a.userData.x0 - 1.5; const k = dekat ? cl((xl - a.userData.x0 + 1.5) / 3, 0, 1) : 0; a.g.position.set(a.userData.x0 + k * 1.5, 0.3 + Math.sin(k * P) * 0.9, a.userData.z0 + (i % 2 ? 1 : -1) * k * 2.2); a.h.rotation.z = Math.sin(t * 20 + i) * 0.5; });
      } else { garisLari.forEach((g) => (g.visible = false)); debuLari.forEach(({ s }) => (s.visible = false)); }
      baju.forEach((b, i) => (b.rotation.y = Math.sin(t * 2 + i) * 0.25));
    } else { garisLari.forEach((g) => (g.visible = false)); debuLari.forEach(({ s }) => (s.visible = false)); }
    // ---------- HALAMAN PAK DARTO ----------
    if (diHalaman) {
      rumbai.forEach((r, i) => (r.rotation.x = Math.sin(t * 3 + i * 0.6) * 0.15));
      asap.forEach(({ s, o }) => { s.visible = true; const u = (t * 0.4 + o[0]) % 1; s.position.set(bakar.position.x + (o[1] - 0.5) * 0.8 + Math.sin(t + o[2] * 6) * 0.4 * u, 1.3 + u * 3.6, bakar.position.z + (o[2] - 0.5) * 0.6); s.scale.setScalar(0.4 + u * 1.2); s.material.opacity = 0.45 * Math.sin(u * P); });
      bara.forEach((s, i) => { const u = (t * 3 + i / 6) % 1; s.position.set(Math.cos(i * 1.1) * 0.5, 1.1 + u * 0.3, Math.sin(i * 1.1) * 0.25); s.scale.setScalar(0.22 * (1 - u) + 0.05); s.material.opacity = 1 - u; });
      const akhir = nama === "o_akhir" || nama === "p_nyangkul", berhenti = nama === "m_scratch";
      // warga makan lahap di balik meja (bergantian menyuap); di akhir tertawa sambil makan
      const posW = [[-4.6, 7.25, 0.1], [-2.2, 7.25, -0.1], [-1.1, 7.25, 0.12], [0.0, 7.25, -0.12], [3.6, 8.5, -1.2], [-6.0, 8.5, 1.2]];
      warga.forEach((c, i) => { const [x, z, ry] = posW[i]; const suap = Math.floor(t * 2.6 + i * 0.7) % 2; taruh(c, x, 0, z, ry, { e: akhir ? "ketawa" : berhenti ? "kaget" : ["ketawa", "girang", "pede", "ketawa", "girang", "pede"][i], p: akhir && i % 2 ? "tunjuk_jelaskan" : (!berhenti && suap ? "pegang_benda" : "idle"), b: !berhenti && suap && !(akhir && i % 2) ? "sendok_makan" : "" }); });
      // Mak Ijah ikut makan, pura-pura tidak kenal Joni
      const pura = nama[0] === "l" || nama[0] === "m" || nama[0] === "n" || akhir; const suapI = Math.floor(t * 2.2) % 2;
      taruh(ijah, -3.4, 0, 7.25, pura ? 1.9 : 0.1, { e: pura ? "pede" : "girang", p: suapI && !berhenti ? "pegang_benda" : "idle", b: suapI && !berhenti ? "sendok_makan" : "", m: "napas" });
      // Pak Darto menyendok banyak
      const sendokD = Math.floor(t * 3) % 2; taruh(darto, 1.25, 0, 7.25, -0.15, { e: akhir ? "ketawa" : sendokD ? "ngeden" : "ketawa", p: "pegang_benda", b: sendokD ? "sendok_sayur" : "piring_kosong" }); darto.obj.position.y = Math.abs(Math.sin(t * 9)) * 0.03;
      // Joni datang, Pak RT dengan cangkul
      if (nama !== "k_pesta") {
        const lelah = nama === "l_mana"; const pegang = t >= 27.45;
        taruh(joni, JONI_H.x, 0, JONI_H.z, 0.55, { e: lelah ? (jB ? "berbinar_bicara" : "berbinar") : nama === "m_scratch" ? "kaget" : pegang ? (nama === "n_serah" && t < 28.1 ? "syok" : "datar") : "bengong", p: nama === "p_nyangkul" ? "nyangkul" : pegang ? "pegang_cangkul" : lelah ? "angkat_tangan" : "idle", f: lelah || akhir ? "keringat" : "", talk: jB, mulut: mv, m: lelah ? "napas" : "napas" });
        if (lelah) joni.obj.position.y = Math.abs(Math.sin(t * 7)) * 0.05;
        if (akhir) { joni.obj.rotation.y = nama === "p_nyangkul" ? 0.15 : 0.05; if (nama === "o_akhir") joni.obj.rotation.x = 0.08; }
        const majuRT = nama === "m_scratch" ? ss(23.65, 24.0, t) : 1;
        taruh(rt, RT_H.x + (1 - majuRT) * 1.8, 0, RT_H.z - (1 - majuRT) * 2.2, -1.0, { e: nama === "n_keringat" ? (rB ? "lirik_bicara" : "lirik") : rB ? "datar_bicara" : akhir ? "lirik" : "datar", p: pegang ? "idle" : "serahkan", talk: rB, mulut: mv });
        if (akhir) { const gigit = Math.floor(t * 2.4) % 2; rt.set({ e: gigit ? "ngeden" : "ketawa", p: "pegang_benda", talk: false }); rt.obj.position.set(JONI_H.x + 1.5, 0, JONI_H.z - 1.7); rt.obj.rotation.y = -0.25; }
        // cangkul: dipegang Pak RT -> disodorkan (squash) -> di tangan Joni
        cangkulRT.visible = true; cangkulRT.userData.pegang = pegang ? joni : rt; cangkulRT.userData.akhir = akhir;
        if (pegang) { const k = cl((t - 27.45) / 0.3, 0, 1); joni.obj.scale.set(joni.obj.userData.sk0 * (1 + 0.12 * Math.sin(k * P)), joni.obj.userData.sk0 * (1 - 0.15 * Math.sin(k * P)), joni.obj.userData.sk0); cangkulRT.userData.sq = Math.sin(k * P); } else cangkulRT.userData.sq = 0;
        if (t >= 27.45 && t < 28.2) { boom.visible = true; const u = (t - 27.45) / 0.75; boom.position.copy(muka(joni)).add(new V(0.55, -1.45 + u * 0.2, 0.8)); boom.scale.set(1.5 * (1.2 - 0.2 * u), 0.66 * (1.2 - 0.2 * u), 1); boom.material.opacity = 1 - u * u; }
        if (lelah || akhir || nama === "n_keringat") keringat.forEach((s, i) => { s.visible = true; const u = (t * 1.6 + i / 8) % 1, f = muka(joni), sx = i % 2 ? 1 : -1; s.position.set(f.x + sx * (0.42 + u * 0.55), f.y + 0.25 + Math.sin(u * P) * 0.35 - u * 0.2, f.z + 0.15); s.scale.setScalar(0.13); s.material.rotation = -sx * (0.4 + u * 0.8); s.material.opacity = 1 - u; });
      }
    } else { asap.forEach(({ s }) => (s.visible = false)); }
    // bayangan kontak
    blobTokoh.forEach(({ c, m }) => { const baring = c === joni && diRumah && nama !== "i_sembuh"; m.visible = c.obj.visible && !baring; if (!m.visible) return; const p = c.obj.position; m.position.set(p.x, 0.02, p.z); const s = c === darto || c === ijah ? 1.25 : 1; m.scale.setScalar(s * (1 - Math.min(0.5, p.y * 0.25))); });
    awan.forEach((g) => { const base = diJalan ? JL.x : 0; g.position.set(g.userData.p0.x + base + ((t * 0.6) % 40), g.userData.p0.y, g.userData.p0.z); });
    // kamera
    const cm = kam(t, nama);
    const gg = (nama === "i_sembuh" && t < 18.8 ? 0.06 : 0) + (nama === "m_scratch" && t < 23.85 ? 0.05 : 0) + (nama === "n_serah" && t > 27.45 && t < 27.75 ? 0.08 : 0) + (nama === "a_hook" && t < 0.35 ? 0.04 : 0);
    camera.position.copy(cm.p).add(new V(Math.sin(t * 61) * gg, Math.sin(t * 47) * gg * 0.6, 0)); camera.lookAt(cm.t); camera.fov = cm.f; camera.updateProjectionMatrix();
    const fokus = diRumah ? RM.clone().add(new V(0, 0, 0)) : diJalan ? new V(joni.obj.visible ? joni.obj.position.x : JL.x, 0, 0) : new V(0, 0, 8);
    sun.position.copy(fokus).add(sdTmp.set(...pr.sd).normalize().multiplyScalar(120)); sun.target.position.copy(fokus);
    sky.position.copy(camera.position);
    SEMUA.forEach((c) => { if (c.obj.visible) c.update(t, 1 / 30); });
    pasangCangkul(t);
    if (buku3.visible) buku3.lookAt(camera.position);
    teks(t);
  }

  const ARAH_ATAS = new V(0, 1, 0), tmpA = new V(), tmpB = new V();
  function pasangCangkul(t) {
    paha.visible = false;
    if (!cangkulRT.visible) return;
    const c = cangkulRT.userData.pegang, tg = c.tangan ? c.tangan() : [];
    if (c === joni && tg.length >= 2) {
      // gagang melewati kedua tangan; mata cangkul di ujung bawah (lewat tangan bawah)
      tg[0].getWorldPosition(tmpA); tg[1].getWorldPosition(tmpB); const dir = tmpB.clone().sub(tmpA).normalize();
      const L2 = dir.y < -0.45 ? Math.max(0.3, (tmpB.y - 0.06) / -dir.y) : 0.95, ujung = tmpB.clone().addScaledVector(dir, L2);
      cangkulRT.position.copy(ujung); cangkulRT.quaternion.setFromUnitVectors(ARAH_ATAS, dir.clone().negate());
      const sq = cangkulRT.userData.sq || 0; cangkulRT.scale.set(1 + 0.3 * sq, 1 - 0.2 * sq, 1 + 0.3 * sq);
    } else if (tg.length) {
      // Pak RT: digenggam tangan kanan, cangkul tegak di tanah
      tg[tg.length - 1].getWorldPosition(tmpA); cangkulRT.position.set(tmpA.x, 0.02, tmpA.z); cangkulRT.quaternion.identity(); cangkulRT.rotation.set(0, rt.obj.rotation.y + P / 2, 0.06); cangkulRT.scale.setScalar(1);
    }
    if (cangkulRT.userData.akhir && rt.obj.visible) { const r = rt.tangan(); if (r.length) { r[r.length - 1].getWorldPosition(tmpA); paha.visible = true; paha.position.copy(tmpA).add(new V(0, 0.15, 0.05)); paha.rotation.set(0.3, 0, -0.5 + Math.sin(t * 4.8) * 0.15); } }
  }

  // ================= PEMUTAR =================
  const audio = document.getElementById("vo-narator"), sfx = document.getElementById("sfx-pura");
  const tombol = document.getElementById("play"), seek = document.getElementById("seek"), waktu = document.getElementById("time");
  tombol.onclick = () => { if (audio.paused) { audio.play(); tombol.textContent = "❚❚ Jeda"; } else { audio.pause(); tombol.textContent = "▶ Putar"; } };
  seek.oninput = () => { audio.currentTime = Number(seek.value); };
  addEventListener("keydown", (e) => { if (e.key === "h" || e.key === "H") document.getElementById("ui").style.display = "none"; });
  function loop() {
    requestAnimationFrame(loop);
    const t = audio.currentTime || 0; update(t);
    if (sfx && sfx.readyState >= 2) { if (!audio.paused) { if (sfx.paused) sfx.play().catch(() => {}); if (Math.abs(sfx.currentTime - t) > 0.2) sfx.currentTime = t; } else if (!sfx.paused) sfx.pause(); }
    if (!seek.matches(":active")) seek.value = t.toFixed(2);
    waktu.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    R.render(scene, camera);
  }
  update(0); requestAnimationFrame(loop);
  window.PuraAnimation = Object.freeze({ durasi: DUR, update });
})();
