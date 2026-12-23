/* ==========================================================================
   KUDIS — "Pembunuh Jutaan Pelaut, Obatnya Ada di Dapurmu" (Arsip Samudra)
   3D kartun (rig karakter seri Kapal Bajak Laut), 1080x1920, semua = fungsi waktu VO -> aman untuk seek & rekam.
   Lokasi: dapur modern (0), dek bawah berhamak (x=1000), dek kapal Anson (x=2000), ruang sakit HMS Salisbury (x=3000),
           peta pelayaran kuno (x=4000), kantor angkatan laut (x=5000).
   Framing Shorts: tokoh di 30-66% tinggi layar; judul/kartu di 11-44%; subtitle 69-79%.
   ========================================================================== */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 70.69;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  let seed = 1747; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.toneMapping = T3.ACESFilmicToneMapping; R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 0.95;
  const scene = new T3.Scene(); scene.fog = new T3.Fog(0xffffff, 60, 400);
  const camera = new T3.PerspectiveCamera(50, 9 / 16, 0.05, 3000);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.08, innerWidth, innerHeight); camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  const skyU = { top: { value: new T3.Color(0x6a9ac8) }, hor: { value: new T3.Color(0xe8f0f4) } };
  const sky = new T3.Mesh(new T3.SphereGeometry(1500, 32, 16), new T3.ShaderMaterial({ uniforms: skyU, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 top,hor;varying vec3 d;void main(){float y=max(d.y,0.);gl_FragColor=vec4(mix(hor,top,pow(y,.5)),1.);}" }));
  scene.add(sky);
  const hemi = new T3.HemisphereLight(0xfff4e8, 0x5a4a3a, 0.9); scene.add(hemi);
  const sun = new T3.DirectionalLight(0xfff0d8, 1.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 200 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);

  const std = (c, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, x, y, z, par, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = bayang !== false; (par || scene).add(o); return o; };
  const garis = (o, s) => { const g = new T3.Mesh(o.geometry, new T3.MeshBasicMaterial({ color: 0x111111, side: T3.BackSide })); g.scale.setScalar(s || 1.04); o.add(g); return g; };
  function kanvas(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; }
  const asapTx = kanvas(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.6, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const kilauTx = kanvas(64, 64, (c) => { c.fillStyle = "#fff"; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * P * 2, r = k % 2 ? 7 : 31; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); });
  const sprite = (tx, color, par, aditif) => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color, transparent: true, depthWrite: false, blending: aditif ? T3.AdditiveBlending : T3.NormalBlending })); (par || scene).add(s); return s; };
  const papanTx = (a, b, rx, ry) => { const t = kanvas(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(0, i * 32, 256, 32); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, i * 32, 256, 2); } }); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const lokasi = (x) => { const g = new T3.Group(); g.position.set(x, 0, 0); scene.add(g); return g; };
  const lampu = (par, x, y, z, warna, kuat, jarak) => { const L = new T3.PointLight(warna, kuat, jarak || 14, 2); L.position.set(x, y, z); par.add(L); const s = sprite(asapTx, warna, par, true); s.position.set(x, y, z); s.scale.setScalar(0.7); mk(new T3.BoxGeometry(0.34, 0.5, 0.34), std(0x2a2a2a, 0.5), x, y, z, par, false).material = new T3.MeshStandardMaterial({ color: 0x3a3020, emissive: warna, emissiveIntensity: 0.6 }); return L; };
  const jerukM = std(0xf06a00, 0.5), lemonM = std(0xe8c010, 0.5), daunM = std(0x3a9a3a, 0.7);
  const jeruk = (par, x, y, z, r, lemon) => { const m = mk(new T3.SphereGeometry(r, 18, 12), lemon ? lemonM : jerukM, x, y, z, par); if (lemon) m.scale.set(1.25, 0.95, 0.95); mk(new T3.ConeGeometry(r * 0.25, r * 0.5, 6), daunM, 0, r * 1.05, 0, m).rotation.z = 0.6; return m; };

  // ================= DAPUR MODERN (0) =================
  const DAPUR = new V(0, 0, 0), dapur = lokasi(0);
  const ubinTx = kanvas(256, 256, (c) => { c.fillStyle = "#e8eef0"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#b8c4c8"; c.lineWidth = 4; for (let k = 0; k <= 256; k += 64) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 256); c.stroke(); c.beginPath(); c.moveTo(0, k); c.lineTo(256, k); c.stroke(); } });
  ubinTx.wrapS = ubinTx.wrapT = T3.RepeatWrapping; ubinTx.repeat.set(4, 2);
  mk(new T3.BoxGeometry(16, 0.2, 12), std(0xc9a77a, 0.7), 0, -0.1, 0, dapur);
  mk(new T3.BoxGeometry(16, 7, 0.2), new T3.MeshStandardMaterial({ map: ubinTx, roughness: 0.4 }), 0, 3.5, -2.2, dapur);
  mk(new T3.BoxGeometry(9, 1.8, 2.0), std(0x3a7a7a, 0.6), 0, 0.9, -1.1, dapur);                                   // lemari bawah
  mk(new T3.BoxGeometry(9.2, 0.12, 2.2), std(0xf4f2ee, 0.25), 0, 1.86, -1.05, dapur);                              // meja dapur
  for (let k = -3; k <= 3; k++) mk(new T3.BoxGeometry(1.15, 1.5, 0.05), std(0x4a8a8a, 0.5), k * 1.25, 0.95, -0.08, dapur, false);
  mk(new T3.BoxGeometry(9, 1.6, 1.0), std(0x3a7a7a, 0.6), 0, 4.6, -1.65, dapur);                                  // lemari atas
  mk(new T3.BoxGeometry(2.0, 4.6, 1.8), std(0xe8ecee, 0.3), -5.6, 2.3, -1.2, dapur);                              // kulkas
  mk(new T3.BoxGeometry(0.08, 1.2, 0.1), std(0x9aa0a4, 0.3, { metalness: 0.8 }), -4.7, 2.9, -0.28, dapur, false);
  mk(new T3.PlaneGeometry(3.0, 1.6), new T3.MeshBasicMaterial({ color: 0xdff2ff }), 3.0, 3.0, -2.08, dapur, false); // jendela
  mk(new T3.BoxGeometry(3.2, 0.12, 0.2), std(0xf4f2ee), 3.0, 2.15, -2.0, dapur);
  const mangkok = mk(new T3.SphereGeometry(0.62, 20, 10, 0, P * 2, P / 2, P / 2), std(0xf2f2f2, 0.3, { side: T3.DoubleSide }), 0.6, 2.5, -0.5, dapur); mangkok.scale.y = 0.55;
  const buahDapur = [[0.35, 2.32, -0.5, 0.26, 0], [0.85, 2.32, -0.42, 0.26, 0], [0.6, 2.33, -0.75, 0.25, 0], [0.62, 2.62, -0.5, 0.24, 1], [0.95, 2.6, -0.7, 0.2, 1]].map(([x, y, z, r, l]) => jeruk(dapur, x, y, z, r, l));
  mk(new T3.BoxGeometry(1.6, 0.08, 1.0), std(0x9a6a3a, 0.7), -1.6, 1.96, -0.6, dapur);                             // talenan
  mk(new T3.BoxGeometry(0.9, 0.03, 0.12), std(0xc0c4c8, 0.2, { metalness: 0.8 }), -1.5, 2.02, -0.4, dapur).rotation.y = 0.4;
  mk(new T3.CylinderGeometry(0.32, 0.38, 0.7, 16), std(0xc03a2a, 0.4), -3.2, 2.27, -0.9, dapur);                    // ketel
  [[2.4, 0x7a5a3a], [2.8, 0x2a6a3a], [3.2, 0xc9a040]].forEach(([x, c]) => mk(new T3.CylinderGeometry(0.15, 0.15, 0.6, 10), std(c, 0.4), x, 2.22, -1.6, dapur));
  mk(new T3.CylinderGeometry(0.25, 0.2, 0.4, 10), std(0xb05a3a), 3.9, 2.12, -1.4, dapur); for (let k = 0; k < 5; k++) mk(new T3.ConeGeometry(0.1, 0.6, 5), daunM, 3.9 + Math.cos(k) * 0.12, 2.55, -1.4 + Math.sin(k) * 0.12, dapur).rotation.set(Math.sin(k) * 0.4, 0, Math.cos(k) * 0.4);
  const kilauDapur = Array.from({ length: 8 }, (_, i) => ({ s: sprite(kilauTx, 0xfff2a0, dapur, true), o: [rnd(), rnd(), rnd()] }));

  // ================= DEK BAWAH BERHAMAK (x=1000) =================
  const BAWAH = new V(1000, 0, 0), bawah = lokasi(1000);
  const dindingB = new T3.MeshStandardMaterial({ map: papanTx("#4a3a26", "#3e3020", 6, 2), roughness: 0.9 });
  mk(new T3.BoxGeometry(30, 0.3, 10), std(0x3a2a1a, 0.9), 0, -0.15, 0, bawah);
  [-1, 1].forEach((s) => mk(new T3.BoxGeometry(30, 5, 0.3), dindingB, 0, 2.5, s * 4.6, bawah));
  mk(new T3.BoxGeometry(0.3, 5, 9.4), dindingB, -14, 2.5, 0, bawah);
  mk(new T3.BoxGeometry(30, 0.3, 10), std(0x2a1e12), 0, 5.0, 0, bawah);
  for (let x = -13.2; x <= 13.2; x += 2.4) mk(new T3.BoxGeometry(0.4, 0.4, 9.4), std(0x2a1e12), x, 4.75, 0, bawah);
  const kainTx = kanvas(64, 128, (c) => { c.fillStyle = "#b8ae90"; c.fillRect(0, 0, 64, 128); c.strokeStyle = "rgba(60,50,30,.4)"; c.lineWidth = 2; for (let y = 0; y < 128; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y); c.stroke(); } });
  const hamakG = (() => { const g = new T3.PlaneGeometry(1.7, 3.9, 8, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -0.3 * Math.cos(y / 3.9 * P) - 0.55 * Math.cos(x / 1.7 * P) + 0.25); } g.rotateX(-P / 2); g.computeVertexNormals(); return g; })();
  const hamakM = new T3.MeshStandardMaterial({ map: kainTx, side: T3.DoubleSide, roughness: 0.95 });
  const selimutG = (() => { const g = new T3.PlaneGeometry(1.5, 2.3, 6, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.22 * Math.cos(x / 1.5 * P) - 0.1 * Math.cos((y + 0.55) / 3.9 * P)); } g.rotateX(-P / 2); g.computeVertexNormals(); return g; })();
  const selimutM = std(0x6a5a4a, 0.95, { side: T3.DoubleSide });
  const taliM = new T3.LineBasicMaterial({ color: 0x2a2018 });
  const hamak = [];
  for (let x = 7.2; x >= -12; x -= 2.4) [-2.1, 2.1].forEach((z) => {
    const g = new T3.Group(); g.position.set(x, 2.6, z); bawah.add(g);
    mk(hamakG, hamakM, 0, 0, 0, g);
    [-1, 1].forEach((s) => g.add(new T3.Line(new T3.BufferGeometry().setFromPoints([new V(0, 0.15, s * 1.9), new V(0, 2.0, s * 2.3)]), taliM)));
    const isiGumpal = mk(new T3.CylinderGeometry(0.45, 0.45, 2.8, 10), std(0x8a8270, 0.95), 0, 0.05, 0, g); isiGumpal.rotation.x = P / 2;
    const selimut = mk(selimutG, selimutM, 0, 0.32, 0.62, g); selimut.visible = false;
    hamak.push({ g, isiGumpal, selimut, f: rnd() * 6 });
  });
  const lampuBawah = [6, -2, -10].map((x) => lampu(bawah, x, 3.9, 0, 0xd8c070, 1.6, 12));
  const peti = mk(new T3.BoxGeometry(1.6, 1.3, 1.0), std(0x5a3a22), 0, 0.65, 0, bawah); peti.visible = false;
  const petiGejala = mk(new T3.BoxGeometry(1.8, 1.25, 1.0), std(0x5a3a22, 0.85), 11.6, 0.62, 0.5, bawah); garis(petiGejala, 1.03);

  // ================= DEK KAPAL ANSON (x=2000) + laut =================
  const DEK = new V(2000, 0, 0), dek = lokasi(2000);
  mk(new T3.BoxGeometry(34, 0.3, 11), new T3.MeshStandardMaterial({ map: papanTx("#9a7a52", "#8e7048", 2, 8), roughness: 0.85 }), 0, 2.85, 0, dek);
  const lambung = mk(new T3.BoxGeometry(34, 3.4, 11.4), std(0x2a2a30, 0.8), 0, 1.2, 0, dek); garis(lambung, 1.01);
  mk(new T3.BoxGeometry(34.2, 0.5, 11.6), std(0xc9a040, 0.6), 0, 2.2, 0, dek, false);
  [-1, 1].forEach((s) => { mk(new T3.BoxGeometry(34, 0.9, 0.2), std(0x6a4a2a), 0, 3.45, s * 5.5, dek); for (let k = -6; k <= 6; k++) mk(new T3.BoxGeometry(0.5, 0.4, 0.3), std(0x141414), k * 2.4, 2.4, s * 5.75, dek, false); });
  [[-9, 26], [1, 30], [10, 22]].forEach(([x, h]) => { mk(new T3.CylinderGeometry(0.3, 0.42, h, 10), std(0x7a5a3a), x, 3 + h / 2, 0, dek); [0.45, 0.75].forEach((f) => { const y = mk(new T3.CylinderGeometry(0.14, 0.14, 11, 6), std(0x7a5a3a), x, 3 + h * f, 0, dek); y.rotation.x = P / 2; const gl = mk(new T3.CylinderGeometry(0.4, 0.4, 10, 8), std(0xd8d0bc, 0.9), x + 0.1, 3 + h * f - 0.45, 0, dek); gl.rotation.x = P / 2; }); });
  const bendTx = kanvas(160, 100, (c) => { c.fillStyle = "#b01818"; c.fillRect(0, 0, 160, 100); c.fillStyle = "#fff"; c.fillRect(0, 0, 70, 46); c.fillStyle = "#c01818"; c.fillRect(28, 0, 14, 46); c.fillRect(0, 16, 70, 14); });
  mk(new T3.CylinderGeometry(0.1, 0.12, 7, 6), std(0x7a5a3a), -16.4, 6.4, 0, dek); const bend = mk(new T3.PlaneGeometry(3.2, 2, 10, 3), new T3.MeshStandardMaterial({ map: bendTx, side: T3.DoubleSide }), -18.1, 8.8, 0, dek, false);
  const bp = bend.geometry.attributes.position, bx = Float32Array.from({ length: bp.count }, (_, i) => bp.getX(i));
  const lonceng = mk(new T3.CylinderGeometry(0.2, 0.36, 0.5, 14, 1, true), std(0xc9a040, 0.3, { metalness: 0.8, side: T3.DoubleSide }), 8, 4.6, 2.4, dek);
  mk(new T3.BoxGeometry(0.12, 1.8, 0.12), std(0x5a3a22), 8, 3.8, 2.4, dek);
  const LS = 700, LN = 120, LANGKAH = LS / LN; const LG = new T3.PlaneGeometry(LS, LS, LN, LN); LG.rotateX(-P / 2);
  const lp = LG.attributes.position, lx = Float32Array.from({ length: lp.count }, (_, i) => lp.getX(i)), lz = Float32Array.from({ length: lp.count }, (_, i) => lp.getZ(i));
  const laut = mk(LG, std(0x3a4a58, 0.22, { metalness: 0.3 }), 0, 0, 0, scene, false); laut.receiveShadow = true;
  const kepul = Array.from({ length: 12 }, () => sprite(asapTx, 0xe8eef2));

  // ================= RUANG SAKIT HMS SALISBURY (x=3000) =================
  const SAKIT = new V(3000, 0, 0), sakit = lokasi(3000);
  const dindingS = new T3.MeshStandardMaterial({ map: papanTx("#5a4630", "#4e3c28", 4, 2), roughness: 0.9 });
  mk(new T3.BoxGeometry(18, 0.3, 14), std(0x3a2a1a, 0.9), 0, -0.15, 0, sakit);
  mk(new T3.BoxGeometry(18, 7, 0.3), dindingS, 0, 3.5, -4.2, sakit); [-1, 1].forEach((s) => mk(new T3.BoxGeometry(0.3, 7, 14), dindingS, s * 9, 3.5, 0, sakit));
  mk(new T3.BoxGeometry(18, 0.3, 14), std(0x2a1e12), 0, 7, 0, sakit); for (let k = -3; k <= 3; k++) mk(new T3.BoxGeometry(0.45, 0.45, 14), std(0x2a1e12), k * 2.6, 6.7, 0, sakit);
  mk(new T3.BoxGeometry(9, 0.7, 2.6), std(0x4a3420), 0, 0.35, -1.9, sakit);                                     // panggung baris belakang
  const meja = (z, y) => { mk(new T3.BoxGeometry(8.6, 0.16, 1.0), std(0x8a6a42, 0.8), 0, y, z, sakit); mk(new T3.BoxGeometry(8.6, y, 0.1), std(0x6a4a2e, 0.85), 0, y / 2, z + 0.5, sakit); };
  meja(0.9, 1.45); meja(-1.3, 2.15);
  [-5.5, 5.5].forEach((x) => lampu(sakit, x, 5.2, -1, 0xffc070, 1.8, 16)); lampu(sakit, 0, 5.4, 2.5, 0xffc070, 1.6, 16);
  const jendelaS = mk(new T3.CircleGeometry(0.6, 20), new T3.MeshBasicMaterial({ color: 0xa8b8c8 }), 6.5, 4.4, -4.03, sakit, false);
  // 6 obat: label kartu + botol di depan tiap pasang
  const ikonObat = (jenis) => kanvas(256, 200, (c, w, h) => {
    c.fillStyle = "#f2ead8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#141414"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
    c.lineWidth = 6; const S = (f, s) => { c.fillStyle = f; c.fill(); c.strokeStyle = s || "#141414"; c.stroke(); };
    c.save(); c.translate(w / 2, 92);
    if (jenis === 0) { c.beginPath(); c.arc(0, 8, 46, 0, P * 2); S("#d8382a"); c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(18, -60, 34, -52); c.lineWidth = 5; c.stroke(); }
    if (jenis === 1) { c.beginPath(); c.rect(-22, -40, 44, 96); S("#a8783a"); c.beginPath(); c.rect(-10, -62, 20, 22); S("#5a3a1a"); c.fillStyle = "#f2ead8"; c.fillRect(-16, -6, 32, 26); }
    if (jenis === 2) { c.fillStyle = "#3a8ac8"; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -70; x <= 70; x += 6) c.lineTo(x, -24 + k * 28 + Math.sin(x * 0.08 + k) * 10); c.lineTo(70, 60); c.lineTo(-70, 60); c.closePath(); c.globalAlpha = 0.6 + k * 0.2; c.fill(); } c.globalAlpha = 1; }
    if (jenis === 3) { for (let k = 0; k < 3; k++) { c.save(); c.rotate(-0.5 + k * 0.5); c.beginPath(); c.rect(-10, -50, 20, 100); S("#8a4a22"); c.restore(); } c.beginPath(); c.arc(40, 34, 16, 0, P * 2); S("#6a3a1a"); }
    if (jenis === 4) { c.beginPath(); c.moveTo(-14, -56); c.lineTo(-14, -14); c.lineTo(-44, 50); c.lineTo(44, 50); c.lineTo(14, -14); c.lineTo(14, -56); c.closePath(); S("#cfe8d0"); c.beginPath(); c.moveTo(-34, 30); c.lineTo(34, 30); c.lineTo(44, 50); c.lineTo(-44, 50); c.closePath(); S("#9ae04a"); }
    if (jenis === 5) { c.fillStyle = "#141414"; c.font = "900 120px Impact"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("???", 0, 10); }
    if (jenis === 6) { c.beginPath(); c.arc(-26, 10, 42, 0, P * 2); S("#ff8a12"); c.beginPath(); c.ellipse(38, 6, 40, 30, 0.3, 0, P * 2); S("#f2d21a"); c.beginPath(); c.moveTo(-26, -32); c.quadraticCurveTo(-8, -58, 6, -44); c.quadraticCurveTo(-10, -36, -26, -32); S("#3a9a3a"); }
    c.restore();
    c.fillStyle = "#141414"; c.font = "900 30px Impact"; c.textAlign = "center"; c.fillText(["SARI APEL", "CUKA", "AIR LAUT", "REMPAH", "CAIRAN ASAM", "???", "JERUK & LEMON"][jenis], w / 2, h - 18);
  });
  const TX_OBAT = Array.from({ length: 7 }, (_, k) => ikonObat(k));
  const PASANG = [[-2.7, 0.9, 0.2, 2], [0, 0.9, 0.2, 5], [2.7, 0.9, 0.2, 0], [-2.7, -1.3, 0.9, 3], [0, -1.3, 0.9, 1], [2.7, -1.3, 0.9, 4]];   // [x, zMeja, yTokoh, jenisObat] -> pasangan tengah depan = jeruk
  const tenda = PASANG.map(([x, z, , j], i) => {
    const y = z > 0 ? 1.45 : 2.15, g = new T3.Group(); g.position.set(x, y + 0.08, z + 0.15); sakit.add(g);
    const kartu = mk(new T3.PlaneGeometry(0.95, 0.74), new T3.MeshStandardMaterial({ map: TX_OBAT[j], side: T3.DoubleSide }), 0.35, 0.42, 0.2, g, false); kartu.rotation.x = -0.25;
    const botol = mk(new T3.CylinderGeometry(0.12, 0.14, 0.5, 12), std([0x9a5a2a, 0x5a3a1a, 0x4a8ac8, 0x8a4a22, 0x9ae04a, 0x9a9aa0][j], 0.2, { transparent: true, opacity: 0.85 }), -0.35, 0.25, 0.1, g);
    mk(new T3.CylinderGeometry(0.06, 0.06, 0.14, 8), std(0x6a4a2a), 0, 0.32, 0, botol);
    g.visible = false; return { g, kartu, botol, j, muncul: 38.3 + i * 0.29 };
  });
  // maskot jeruk berwajah
  const mukaJeruk = kanvas(256, 128, (c) => { c.fillStyle = "#ff8a12"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#141414"; c.beginPath(); c.ellipse(108, 50, 9, 13, 0, 0, P * 2); c.ellipse(148, 50, 9, 13, 0, 0, P * 2); c.fill(); c.lineWidth = 8; c.strokeStyle = "#141414"; c.beginPath(); c.arc(128, 70, 22, 0.15 * P, 0.85 * P); c.stroke(); c.fillStyle = "#ff5a6a"; c.beginPath(); c.arc(92, 74, 9, 0, P * 2); c.arc(164, 74, 9, 0, P * 2); c.fill(); });
  const maskot = new T3.Group(); sakit.add(maskot);
  const mb = mk(new T3.SphereGeometry(0.55, 24, 16), new T3.MeshStandardMaterial({ map: mukaJeruk, roughness: 0.5 }), 0, 0, 0, maskot); mb.rotation.y = -P / 2; garis(mb, 1.05);
  mk(new T3.ConeGeometry(0.16, 0.35, 6), daunM, 0.05, 0.62, 0, maskot).rotation.z = 0.5;
  const maskotLemon = mk(new T3.SphereGeometry(0.4, 18, 12), lemonM, 0.75, -0.2, -0.1, maskot); maskotLemon.scale.set(1.3, 0.95, 0.95); garis(maskotLemon, 1.05);
  const kilauSakit = Array.from({ length: 10 }, () => ({ s: sprite(kilauTx, 0xfff2a0, sakit, true), o: [rnd(), rnd(), rnd()] }));
  const cahayaJeruk = new T3.PointLight(0xffa030, 0, 8, 2); sakit.add(cahayaJeruk);

  // ================= PETA PELAYARAN KUNO (x=4000) =================
  const PETA = new V(4000, 0, 0), peta = lokasi(4000);
  const petaTx = kanvas(640, 1000, (c, w, h) => {
    c.fillStyle = "#e6d2a0"; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, 640); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(1, "rgba(110,70,30,.5)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const isi = (pts) => { c.beginPath(); pts.forEach(([u, v], i) => (i ? c.lineTo(u * w, v * h) : c.moveTo(u * w, v * h))); c.closePath(); c.fillStyle = "#c9a86a"; c.fill(); c.strokeStyle = "#3a2a1a"; c.lineWidth = 5; c.stroke(); };
    isi([[0.3, 0.02], [0.62, 0.02], [0.64, 0.12], [0.54, 0.2], [0.5, 0.16], [0.42, 0.2], [0.34, 0.15], [0.3, 0.08]]);                        // Eropa
    isi([[0.34, 0.26], [0.62, 0.24], [0.74, 0.36], [0.7, 0.5], [0.62, 0.66], [0.55, 0.78], [0.5, 0.8], [0.46, 0.66], [0.44, 0.5], [0.3, 0.4]]);   // Afrika
    isi([[0.8, 0.2], [1, 0.16], [1, 0.4], [0.9, 0.38], [0.84, 0.3]]);                                                                    // Asia
    isi([[0.86, 0.62], [0.96, 0.6], [1, 0.66], [0.92, 0.7]]); isi([[0.78, 0.7], [0.86, 0.72], [0.82, 0.76]]);                                // Hindia Timur
    c.setLineDash([14, 10]); c.strokeStyle = "#c01818"; c.lineWidth = 7; c.beginPath(); [[0.46, 0.14], [0.26, 0.3], [0.3, 0.6], [0.48, 0.88], [0.66, 0.86], [0.8, 0.74], [0.9, 0.66]].forEach(([u, v], i) => (i ? c.lineTo(u * w, v * h) : c.moveTo(u * w, v * h))); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#3a2a1a"; c.font = "bold 32px Georgia"; c.textAlign = "center"; c.fillText("BELANDA", 0.46 * w, 0.11 * h); c.fillText("AFRIKA", 0.56 * w, 0.44 * h); c.fillText("HINDIA TIMUR", 0.86 * w, 0.58 * h);
    c.save(); c.translate(0.2 * w, 0.7 * h); c.rotate(-0.3); c.font = "italic bold 34px Georgia"; c.fillStyle = "rgba(58,42,26,.75)"; c.fillText("Mare Oceanus", 0, 0); c.restore();
    c.strokeStyle = "#5a3a1a"; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.lineWidth = 3; c.strokeRect(28, 28, w - 56, h - 56);
    c.save(); c.translate(0.18 * w, 0.9 * h); c.fillStyle = "#8e1b16"; for (let k = 0; k < 4; k++) { c.rotate(P / 2); c.beginPath(); c.moveTo(0, -50); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill(); } c.restore();
  });
  const PW = 9.6, PD = 15;
  mk(new T3.PlaneGeometry(PW, PD), new T3.MeshStandardMaterial({ map: petaTx, roughness: 0.95 }), 0, 0.01, 0, peta).rotation.x = -P / 2;
  mk(new T3.PlaneGeometry(60, 60), std(0x2a1a10, 0.95), 0, 0, 0, peta).rotation.x = -P / 2;
  const RUTE = [[0.46, 0.14], [0.26, 0.3], [0.3, 0.6], [0.48, 0.88], [0.66, 0.86], [0.8, 0.74], [0.9, 0.66]].map(([u, v]) => new V((u - 0.5) * PW, 0.05, (v - 0.5) * PD));
  const ruteKurva = new T3.CatmullRomCurve3(RUTE);
  const kapalB = new T3.Group(); peta.add(kapalB);
  (() => { const h = mk(new T3.BoxGeometry(1.4, 0.35, 0.5), std(0x6a4426), 0, 0.2, 0, kapalB); garis(h, 1.05); [0.3, -0.3].forEach((x) => { mk(new T3.CylinderGeometry(0.03, 0.03, 1.2, 6), std(0x4a3020), x, 0.9, 0, kapalB); mk(new T3.PlaneGeometry(0.55, 0.5), std(0xf2ead8, 0.9, { side: T3.DoubleSide }), x, 1.0, 0, kapalB).rotation.y = P / 2; });
    const f = kanvas(60, 40, (c) => { ["#ae1c28", "#ffffff", "#21468b"].forEach((w, i) => { c.fillStyle = w; c.fillRect(0, i * 13.4, 60, 13.4); }); }); mk(new T3.PlaneGeometry(0.4, 0.26), new T3.MeshBasicMaterial({ map: f, side: T3.DoubleSide }), -0.5, 0.8, 0, kapalB, false);
    for (let k = 0; k < 6; k++) jeruk(kapalB, -0.4 + (k % 3) * 0.22, 0.46, -0.1 + Math.floor(k / 3) * 0.2, 0.09, k === 4); })();
  const lampuPeta = new T3.PointLight(0xffd8a0, 1.6, 30, 2); lampuPeta.position.set(0, 8, 2); peta.add(lampuPeta);

  // ================= KANTOR ANGKATAN LAUT (x=5000) =================
  const KANTOR = new V(5000, 0, 0), kantor = lokasi(5000);
  mk(new T3.BoxGeometry(14, 0.3, 12), std(0x4a3220), 0, -0.15, 0, kantor);
  mk(new T3.BoxGeometry(14, 8, 0.3), std(0x6a5a46, 0.9), 0, 4, -4.5, kantor); [-1, 1].forEach((s) => mk(new T3.BoxGeometry(0.3, 8, 12), std(0x5e5040, 0.9), s * 7, 4, 0, kantor));
  mk(new T3.PlaneGeometry(2.4, 3.2), new T3.MeshBasicMaterial({ color: 0xdfe8ee }), 3.6, 4.4, -4.33, kantor, false);
  const lukisanTx = kanvas(200, 260, (c, w, h) => { c.fillStyle = "#c9a227"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a4a5a"; c.fillRect(16, 16, w - 32, h - 32); c.fillStyle = "#e8e0d0"; c.beginPath(); c.moveTo(30, 200); c.lineTo(100, 120); c.lineTo(170, 200); c.fill(); c.fillRect(96, 60, 8, 140); });
  mk(new T3.PlaneGeometry(1.8, 2.3), new T3.MeshStandardMaterial({ map: lukisanTx }), -3.4, 4.6, -4.33, kantor, false);
  mk(new T3.BoxGeometry(4.2, 0.18, 1.9), std(0x5a3a22, 0.6), 0, 1.6, -0.6, kantor); mk(new T3.BoxGeometry(4.2, 1.5, 0.1), std(0x4a2e18, 0.8), 0, 0.75, 0.33, kantor);
  const tumpukan = [-1.5, -0.8, 1.0, 1.6].map((x, i) => { const g = new T3.Group(); g.position.set(x, 1.69, -0.8 + (i % 2) * 0.3); kantor.add(g); const m = mk(new T3.BoxGeometry(0.62, 1, 0.82), new T3.MeshStandardMaterial({ map: kanvas(64, 64, (c) => { c.fillStyle = "#f2ead8"; c.fillRect(0, 0, 64, 64); c.fillStyle = "#c9bc9a"; for (let y = 0; y < 64; y += 5) c.fillRect(0, y, 64, 1); }), roughness: 0.95 }), 0, 0.5, 0, g); return g; });
  mk(new T3.CylinderGeometry(0.1, 0.12, 0.3, 10), std(0x2a2a2a), 0.4, 1.84, -1.0, kantor); mk(new T3.CylinderGeometry(0.02, 0.02, 0.5, 6), std(0xf2f2f2), 0.42, 2.1, -1.0, kantor).rotation.z = 0.3;
  const lampuKantor = new T3.PointLight(0xffe0b0, 1.0, 18, 2); lampuKantor.position.set(0, 5.5, 2); kantor.add(lampuKantor);

  // ================= TOKOH =================
  const K3 = window.Karakter3D, SK = 1.35;
  const tk = (outfit, s) => K3({ outfit, scale: SK * (s || 1) });
  const DESAIN = ["pelaut_sakit_a", "pelaut_sakit_b", "pelaut_sakit_c"];
  const pelaut = Array.from({ length: 12 }, (_, i) => tk(i === 2 ? "pelaut_sehat_a" : i === 3 ? "pelaut_sehat_b" : DESAIN[i % 3], 0.98 + (i % 4) * 0.015));   // 2 & 3 = pasangan jeruk
  const anson = tk("anson"), lind = tk("lind"), pejabat = tk("pejabat_admiralty");
  const SEMUA = [...pelaut, anson, lind, pejabat];
  const taruh = (c, par, x, y, z, ry, st) => { if (c.obj.parent !== par) par.add(c.obj); c.obj.position.set(x, y, z); c.obj.rotation.set(0, ry || 0, 0); c.obj.scale.setScalar(1); c.obj.visible = true; if (st) c.set(Object.assign({ e: "kalem", p: "idle", b: "", bk: "", m: "napas", f: "", pucat: 0 }, st)); };
  const hadap = (dx, dz) => Math.atan2(dx, dz);

  // ================= SUASANA =================
  const PRESET = {
    dapur: { top: 0x8ab8e0, hor: 0xf2f6f8, fog: 0xf2f6f8, fn: 60, ff: 300, hc: 0xfff6ea, hi: 0.55, su: 0xfff0d8, si: 1.0, ex: 0.82, sd: [3, 8, 6] },
    bawah: { top: 0x10140c, hor: 0x1a1e14, fog: 0x161a10, fn: 6, ff: 34, hc: 0xa8b890, hi: 0.32, su: 0x000000, si: 0, ex: 1.1, sd: [0, 8, 0] },
    dek: { top: 0x5a6672, hor: 0x9aa4aa, fog: 0x8e989e, fn: 40, ff: 320, hc: 0xd0d8de, hi: 0.75, su: 0xe0e6ea, si: 0.7, ex: 0.92, sd: [-6, 10, 6] },
    sakit: { top: 0x14100a, hor: 0x1e160e, fog: 0x1a120a, fn: 14, ff: 60, hc: 0xd8c8a0, hi: 0.42, su: 0x000000, si: 0, ex: 1.05, sd: [0, 8, 0] },
    peta: { top: 0x1a1008, hor: 0x2a1a0c, fog: 0x1a1008, fn: 30, ff: 90, hc: 0xffe8c0, hi: 0.65, su: 0xffe0b0, si: 0.9, ex: 0.95, sd: [2, 10, 4] },
    kantor: { top: 0x1a1410, hor: 0x2a2018, fog: 0x2a2018, fn: 30, ff: 90, hc: 0xfff0dc, hi: 0.7, su: 0xfff0d8, si: 1.1, ex: 0.95, sd: [4, 8, 6] },
  };
  function suasana(t) {
    if (t < 4.95 || t >= 64.2) return "dapur"; if (t < 19.3) return "bawah"; if (t < 30.6) return "dek"; if (t < 52.6) return "sakit"; if (t < 58.05) return "peta"; return "kantor";
  }
  function terapkan(nm) { const s = PRESET[nm]; skyU.top.value.set(s.top); skyU.hor.value.set(s.hor); scene.fog.color.set(s.fog); scene.fog.near = s.fn; scene.fog.far = s.ff; hemi.color.set(s.hc); hemi.intensity = s.hi; sun.color.set(s.su); sun.intensity = s.si; R.toneMappingExposure = s.ex; return s; }

  // ================= KAMERA =================
  const L = (base) => (x, y, z) => base.clone().add(new V(x, y, z));
  const Dp = L(DAPUR), Bw = L(BAWAH), Dk = L(DEK), Sk = L(SAKIT), Pt = L(PETA), Kt = L(KANTOR);
  const KAM_AWAL = () => ({ p: Dp(-2.2, 3.6, 3.6), t: Dp(0.2, 2.0, -0.6), f: 50 });   // melayang di atas meja dapur (= akhir loop)
  const campur = (a, b, u) => ({ p: a.p.clone().lerp(b.p, u), t: a.t.clone().lerp(b.t, u), f: lerp(a.f, b.f, u) });
  function kam(t) {
    const sh = (a, b) => ss(a, b, t);
    if (t < 4.95) return campur(KAM_AWAL(), { p: Dp(1.2, 3.2, 2.6), t: Dp(0.6, 2.2, -0.6), f: 44 }, sh(0, 4.9));                       // 1 dapur buram
    if (t < 8.45) { const u = sh(4.95, 8.45); return { p: Bw(12.6 - u * 3, 3.0, 0.2), t: Bw(-6, 2.3, 0), f: 56 }; }                          // 2a menyusuri hamak
    if (t < 12.0) { const u = sh(8.45, 12.0); return { p: Bw(11.4, 4.2 + u * 0.3, 3.2), t: Bw(-4, 2.0, -0.6), f: 58 }; }                     // 2b deretan pelaut
    if (t < 15.3) { const u = sh(12.0, 15.2); return { p: Bw(12.4 - u * 1.6, 3.4, 0.4), t: Bw(6.0, 2.5, -2.1), f: 50 - u * 4 }; }           // 2c "KUDIS" dorong ke pelaut
    if (t < 16.9) return { p: Bw(11.9, 2.9, 4.6), t: Bw(11.6, 2.0, -0.2), f: 46 };                                                        // 3a gusi berdarah
    if (t < 19.3) { const u = sh(16.9, 19.3); return { p: Bw(11.8 + u * 0.3, 4.3, 1.4), t: Bw(7.0, 2.9, -2.2), f: 50 }; }                      // 3b lunglai di hamak
    if (t < 21.5) { const u = sh(19.3, 21.5); return { p: Dk(30 - u * 4, 14, 26), t: Dk(0, 5, 0), f: 50 }; }                                 // 4 kapal di laut lepas
    if (t < 28.5) { const u = sh(21.5, 28.4); return { p: Dk(15.5 - u * 1.5, 7.2, 5.4), t: Dk(1.2, 4.9, 0), f: 52 }; }                        // 4a-b kru menghilang
    return { p: Dk(10.6, 6.0, 2.6), t: Dk(6.2, 5.9, 0.2), f: 44 };                                                                       // 4c Anson sendirian
  }
  function kam2(t) {
    const sh = (a, b) => ss(a, b, t);
    if (t < 33.2) { const u = sh(30.6, 33.2); return { p: Sk(6.6, 3.6, 8.6 - u * 0.6), t: Sk(3.6, 2.8, 3.0), f: 50 }; }                        // 5a Lind masuk
    if (t < 35.6) return { p: Sk(5.4, 3.0, 6.2), t: Sk(3.4, 2.85, 3.0), f: 44 };                                                          //    mencatat
    if (t < 40.4) { const u = sh(35.6, 40.3); return { p: Sk(0.8 - u * 0.8, 4.4, 13.6), t: Sk(0, 2.4, 0), f: 50 }; }                        // 5b-c 6 pasang + botol
    if (t < 48.3) return { p: Sk(0, 4.9, 14.4), t: Sk(0, 3.5, 0), f: 50 };                                                                // 6a-b tebakan
    if (t < 49.95) { const u = sh(48.3, 49.9); return { p: Sk(0, 4.9 - u * 1.0, 14.4 - u * 6.0), t: Sk(0, 3.5 - u * 0.6, 0.6 - u * 0.2), f: 50 }; }   // 6c jeruk!
    if (t < 52.6) return { p: Sk(0.6, 3.6, 8.0), t: Sk(0, 2.9, 0.4), f: 50 };                                                             // 6d pasangan jeruk sehat
    if (t < 58.05) { const u = sh(52.6, 57.9), q = ruteKurva.getPoint(cl((t - 53.6) / 4.2, 0, 1)); return { p: Pt(q.x + 2.5, 9 - u * 2, q.z + 7), t: Pt(q.x, 0.4, q.z + 0.8), f: 52 }; }   // 7c peta kuno
    if (t < 60.2) return { p: Kt(3.8, 3.5, 8.2), t: Kt(0.4, 2.6, -0.3), f: 50 };                                                          // 7a laporan diserahkan
    if (t < 62.0) return { p: Kt(0.7, 3.1, 3.2), t: Kt(0, 2.9, -1.4), f: 44 };                                                            //    pejabat menguap
    if (t < 64.2) { const u = sh(62.0, 64.1); return { p: Kt(2.6 - u * 0.6, 4.6, 9.8), t: Kt(0, 3.3, -0.6), f: 50 }; }                       // 7b kertas menumpuk
    if (t < 67.2) { const u = sh(64.2, 67.0); return { p: Dp(2.4 - u * 0.3, 3.3, 2.6 - u * 0.3), t: Dp(0.62, 2.45, -0.55), f: 42 }; }        // 8a fokus ke jeruk
    return campur({ p: Dp(2.1, 3.3, 2.3), t: Dp(0.62, 2.45, -0.55), f: 42 }, KAM_AWAL(), sh(67.3, 69.6));                                 // 8b kembali (loop)
  }

  // ================= TEKS LAYAR =================
  const css = document.createElement("style");
  css.textContent = `
    .ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20}
    .judul{font:900 clamp(26px,8.6vw,66px)/1.02 Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:2px #000;text-shadow:0 5px 0 #000,0 9px 20px rgba(0,0,0,.55);letter-spacing:1px;padding:0 6%}
    .judul .k{color:#ffd400}.judul .m{color:#ff4a3a}.judul .o{color:#ff9a1a}.judul .kc{font-size:.46em;letter-spacing:2px;display:block;margin-top:.25em}
    .sub{font:900 clamp(16px,5vw,38px)/1.18 'Arial Black',Impact,sans-serif;color:#fff;-webkit-text-stroke:1.4px #000;text-shadow:0 3px 0 #000;padding:0 8%}
    .sub b{color:#ffd400}
    #wm{position:fixed;left:4%;top:2.4%;z-index:21;font:800 clamp(11px,3vw,20px) system-ui,Arial;color:rgba(255,255,255,.6);text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}
    #kilat{position:fixed;inset:0;background:#fff;z-index:16;opacity:0;pointer-events:none}
    #vig{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(0,0,0,0) 52%,rgba(0,0,0,.5));z-index:14;pointer-events:none}
    #hijau{position:fixed;inset:0;z-index:13;pointer-events:none;opacity:0;background:rgba(120,150,90,.35);mix-blend-mode:multiply}
    #buram{position:fixed;inset:0;width:100%;height:100%;z-index:12;pointer-events:none;opacity:0}
    #tanya{position:fixed;left:50%;top:40%;z-index:19;pointer-events:none;opacity:0;transform:translate(-50%,-50%);font:900 clamp(120px,58vw,440px)/1 Impact,'Arial Black';color:#ffd400;-webkit-text-stroke:6px #000;text-shadow:0 14px 0 #000,0 20px 40px rgba(0,0,0,.6)}
    #hitung{position:fixed;left:0;right:0;top:12.5%;z-index:20;opacity:0;pointer-events:none;text-align:center;font:900 clamp(30px,13vw,104px)/1 Impact,'Arial Black';color:#ffd400;-webkit-text-stroke:2px #000;text-shadow:0 6px 0 #000,0 10px 22px rgba(0,0,0,.5)}
    #hitung small{display:block;font-size:.4em;color:#fff;margin-top:.12em;letter-spacing:1px}
    #hitung em{display:block;font-style:normal;font-size:.36em;color:#fff;background:#c0161a;border:3px solid #000;border-radius:12px;padding:.18em .5em;margin:.3em auto 0;width:max-content;max-width:86vw;text-shadow:none;-webkit-text-stroke:0}
    #gejala{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:20;pointer-events:none;display:flex;gap:4vw;width:max-content}
    #gejala div{opacity:0;width:min(36vw,20vh,250px);background:#f6efdc;border:4px solid #111;border-radius:16px;box-shadow:0 7px 0 #111;padding:3% 3% 4%;text-align:center;font:900 clamp(13px,4vw,28px)/1.05 Impact,'Arial Black';color:#1a1a1a}
    #gejala svg{width:100%;height:auto;display:block}
    #obat{position:fixed;left:50%;top:10.5%;transform:translateX(-50%);z-index:20;pointer-events:none;width:min(86vw,42vh,600px);opacity:0}
    #obat h3{margin:0 0 2.5%;text-align:center;font:900 clamp(20px,7vw,52px)/1 Impact,'Arial Black';color:#fff;-webkit-text-stroke:2px #000;text-shadow:0 5px 0 #000}
    #obat h3 b{color:#ffd400}
    #obat .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3%}
    #obat .c{position:relative;opacity:0;background:#f6efdc;border:4px solid #111;border-radius:14px;box-shadow:0 6px 0 #111;overflow:hidden;aspect-ratio:1.28}
    #obat .c canvas{width:100%;height:100%;display:block}
    #obat .c i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 clamp(40px,16vw,120px)/1 Impact;color:#d01818;-webkit-text-stroke:3px #000;opacity:0;font-style:normal}
    #kal{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:20;opacity:0;pointer-events:none;width:42vw;max-width:320px;background:#fff;border:5px solid #111;border-radius:16px;box-shadow:0 7px 0 #111;font:900 clamp(30px,12vw,92px) Impact,'Arial Black';text-align:center;padding:4px 0 10px;color:#111}
    #kal div{background:#c01818;color:#fff;font:800 clamp(12px,3.6vw,26px) system-ui;padding:6px;margin:-4px 0 4px;border-radius:10px 10px 0 0}
    #stempel{position:fixed;left:50%;top:44%;z-index:20;opacity:0;pointer-events:none;transform:translate(-50%,-50%) rotate(-10deg);border:8px solid #1a8a2a;border-radius:14px;padding:.18em .4em;font:900 clamp(24px,9vw,70px)/1 Impact,'Arial Black';color:#1a8a2a;text-align:center;background:rgba(240,255,240,.3);letter-spacing:2px}
  `;
  document.head.appendChild(css);
  const el = (id, cls, html, style) => { const d = document.createElement("div"); if (id) d.id = id; if (cls) d.className = cls; d.innerHTML = html || ""; if (style) d.style.cssText += style; document.body.appendChild(d); return d; };
  const buram = document.createElement("canvas"); buram.id = "buram"; document.body.appendChild(buram); const bctx = buram.getContext("2d"); const hijau = el("hijau"); el("vig"); el("wm", "", "Arsip Samudra"); const kilat = el("kilat");
  const tanya = el("tanya", "", "?");
  const hitung = el("hitung", "", "<span>0</span><small></small><em></em>");
  const GIGI = '<svg viewBox="0 0 120 90"><path d="M20 30 Q60 4 100 30 L100 44 Q60 30 20 44 Z" fill="#e86a7a" stroke="#111" stroke-width="4"/>' + [28, 46, 64, 82].map((x) => `<path d="M${x} 38 h14 v22 q-7 8 -14 0 Z" fill="#fff" stroke="#111" stroke-width="3.5"/>`).join("") + '<path d="M58 62 Q52 74 58 80 Q64 74 58 62 Z" fill="#d01818" stroke="#111" stroke-width="3"/></svg>';
  const BATERAI = '<svg viewBox="0 0 120 90"><rect x="14" y="22" width="84" height="46" rx="8" fill="#fff" stroke="#111" stroke-width="5"/><rect x="98" y="36" width="10" height="18" rx="3" fill="#111"/><rect x="22" y="30" width="16" height="30" rx="3" fill="#d01818"/><path d="M60 26 L50 48 H62 L54 66" stroke="#ffb000" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const gejala = el("gejala", "", `<div>${GIGI}GUSI BERDARAH</div><div>${BATERAI}LEMAS</div>`);
  const obat = el("obat", "", `<h3>TEBAK <b>MANA YANG BERHASIL?</b></h3><div class="grid">${[0, 1, 2, 3, 4, 5].map(() => '<div class="c"><i>✕</i></div>').join("")}</div>`);
  const kartuObat = [...obat.querySelectorAll(".c")];
  const URUT = [0, 1, 2, 3, 4, 5];   // urutan VO: sari apel, cuka, air laut, rempah, cairan asam, ???
  kartuObat.forEach((d, i) => { const c = TX_OBAT[URUT[i]].image; const cc = document.createElement("canvas"); cc.width = c.width; cc.height = c.height; cc.getContext("2d").drawImage(c, 0, 0); d.prepend(cc); });
  const kanvasJeruk = TX_OBAT[6].image, kanvasTanya = TX_OBAT[5].image;
  const kal = el("kal", "", "<div>TAHUN</div><span>1747</span>");
  const stempel = el("stempel", "", "DIWAJIBKAN<br>1795");
  const judul = el("", "ov judul", "", "top:13%;opacity:0"), sub = el("", "ov sub", "", "bottom:21%;opacity:0");
  const JUDUL = [
    [0.2, 2.8, "PENYELAMAT<br><span class='k'>JUTAAN PELAUT</span>"],
    [5.25, 8.4, "<span class='k'>1500–1800</span><span class='kc'>DI BAWAH DEK KAPAL</span>"],
    [12.0, 15.25, "<span class='m'>KUDIS</span><span class='kc'>SCURVY</span>"],
    [19.5, 21.5, "<span class='k'>1740</span><span class='kc'>KOMODOR ANSON</span>"],
    [30.8, 35.5, "<span class='k'>1747</span><span class='kc'>DOKTER KAPAL JAMES LIND</span>"],
    [35.6, 40.3, "12 PELAUT<br><span class='k'>6 PASANG</span>"],
    [49.96, 52.5, "BISA KERJA LAGI<br><span class='o'>DALAM 6 HARI</span>"],
    [52.65, 53.95, "TAPI YANG<br><span class='m'>LEBIH GILA...</span>"],
    [54.0, 57.95, "SUDAH DIKETAHUI<br><span class='k'>SEJAK DULU</span>"],
    [58.15, 61.9, "TERBUKTI 1747<br><span class='m'>TAPI DIABAIKAN</span>"],
    [61.95, 64.15, "<span class='k'>48 TAHUN</span> KEMUDIAN"],
    [64.3, 67.1, "KENAPA<br><span class='k'>SELAMA ITU?</span>"],
    [67.4, 70.69, "ADA DI<br><span class='o'>DAPURMU</span>"],
  ];
  const SUB = [
    [0.0, 2.5, "Benda yang bisa menyelamatkan <b>jutaan pelaut</b>"],
    [2.92, 4.75, "mungkin ada di <b>dapurmu</b> sekarang."],
    [5.2, 8.2, "Antara tahun 1500 dan 1800,"],
    [8.45, 11.5, "sekitar <b>dua juta</b> pelaut meninggal karena satu penyakit."],
    [12.06, 14.96, "Namanya <b>kudis</b>, atau <b>scurvy</b>."],
    [15.39, 19.02, "<b>Gusi berdarah</b>, badan lemas, sampai tidak bisa bangun dari hamak."],
    [19.55, 24.46, "Tahun 1740, Komodor <b>Anson</b> berlayar dengan sekitar <b>2.000 orang</b>."],
    [24.96, 30.39, "Dalam 10 bulan, sekitar <b>1.300 meninggal</b>, sebagian besar karena kudis."],
    [30.81, 35.16, "Tahun 1747, dokter kapal <b>James Lind</b> mencoba sesuatu."],
    [35.67, 40.03, "12 pelaut sakit dibagi <b>6 pasang</b>, masing-masing diberi obat yang berbeda."],
    [40.51, 41.7, "<b>Sari apel.</b>"], [41.76, 42.5, "<b>Cuka.</b>"], [42.58, 43.45, "<b>Air laut.</b>"], [43.52, 44.3, "<b>Rempah.</b>"], [44.37, 45.5, "<b>Cairan asam.</b>"], [45.55, 46.9, "Dan satu lagi..."],
    [46.96, 48.08, "<b>Tebak mana yang berhasil?</b>"],
    [48.37, 49.65, "<b>JERUK DAN LEMON.</b>"],
    [49.96, 52.39, "Salah satu pelaut bisa bekerja lagi dalam <b>enam hari</b>."],
    [52.79, 53.8, "Tapi yang <b>lebih gila</b>:"],
    [54.01, 57.8, "hampir dua abad sebelumnya, pelaut <b>Belanda</b> sudah tahu jeruk bermanfaat."],
    [58.16, 61.73, "Dan setelah dibuktikan Lind, angkatan laut Inggris baru mewajibkannya"],
    [61.95, 63.91, "<b>48 tahun</b> kemudian."],
    [64.34, 66.99, "Menurutmu, <b>kenapa selama itu?</b> Tulis di komentar."],
    [67.44, 70.69, "Karena penyelamat jutaan pelaut... ada di <b>dapurmu</b>."],
  ];
  const fmt = (n) => Math.round(n).toLocaleString("id-ID");
  function teks(t) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]);
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const k = ss(J[0], J[0] + 0.18, t) * (1 - ss(J[1] - 0.2, J[1], t)); judul.style.opacity = k.toFixed(3); judul.style.transform = `scale(${(1.35 - 0.35 * ss(J[0], J[0] + 0.18, t)).toFixed(3)})`; } else judul.style.opacity = "0";
    const S = SUB.find((j) => t >= j[0] && t < j[1]);
    if (S) { if (sub.dataset.k !== S[2]) { sub.dataset.k = S[2]; sub.innerHTML = S[2]; } sub.style.opacity = (ss(S[0], S[0] + 0.1, t) * (1 - ss(S[1] - 0.1, S[1], t))).toFixed(3); } else sub.style.opacity = "0";
    buram.style.opacity = (1 - ss(4.6, 4.95, t)) * (t < 4.95 ? 1 : 0) + (t >= 69.3 ? ss(69.3, 70.4, t) : 0) + "";
    const tq = t >= 2.9 && t < 4.95 ? ss(2.9, 3.1, t) * (1 - ss(4.6, 4.95, t)) : 0; tanya.style.opacity = tq.toFixed(3); tanya.style.transform = `translate(-50%,-50%) scale(${(1 + 0.6 * (1 - ss(2.9, 3.1, t)) + 0.04 * Math.sin(t * 8)).toFixed(3)}) rotate(${(Math.sin(t * 3) * 4).toFixed(1)}deg)`;
    hijau.style.opacity = (t >= 4.95 && t < 19.3 ? 1 : t >= 30.6 && t < 48.37 ? 0.6 : 0).toFixed(2);
    // penghitung
    let hk = 0;
    if (t >= 8.45 && t < 11.7) { hk = ss(8.45, 8.7, t) * (1 - ss(11.45, 11.7, t)); hitung.querySelector("span").textContent = "±" + fmt(2000000 * Math.pow(ss(8.6, 11.0, t), 0.8)); hitung.querySelector("small").textContent = "PELAUT MENINGGAL"; hitung.querySelector("em").style.display = "none"; }
    if (t >= 21.57 && t < 30.4) { hk = ss(21.57, 21.8, t) * (1 - ss(30.1, 30.4, t)); hitung.querySelector("span").textContent = fmt(lerp(2000, 700, ss(26.14, 28.2, t))); hitung.querySelector("small").textContent = "AWAK KAPAL ANSON"; const em = hitung.querySelector("em"); em.style.display = "block"; em.textContent = "±1.300 TEWAS"; em.style.opacity = ss(27.4, 27.7, t).toFixed(2); }
    hitung.style.opacity = hk.toFixed(3);
    gejala.querySelectorAll("div").forEach((d, i) => { const a = [15.39, 16.6][i], k = ss(a, a + 0.16, t) * (1 - ss(19.0, 19.3, t)); d.style.opacity = k.toFixed(3); d.style.transform = `scale(${(1.4 - 0.4 * ss(a, a + 0.16, t)).toFixed(3)}) rotate(${i ? 3 : -3}deg)`; });
    // kartu tebakan obat
    const ok = ss(40.4, 40.6, t) * (1 - ss(49.7, 49.95, t)); obat.style.opacity = ok.toFixed(3);
    if (ok > 0) {
      const MUN = [40.51, 41.76, 42.58, 43.52, 44.37, 45.55], buka = t >= 48.37;
      const h3 = obat.querySelector("h3"), hBaru = buka ? "<b style='color:#ff9a1a'>JERUK & LEMON!</b>" : "TEBAK <b>MANA YANG BERHASIL?</b>";
      if (h3.dataset.k !== hBaru) { h3.dataset.k = hBaru; h3.innerHTML = hBaru; }
      h3.style.opacity = (buka ? 1 : ss(46.96, 47.1, t)).toFixed(2); h3.style.transform = `scale(${(buka ? 1 + 0.3 * (1 - ss(48.37, 48.55, t)) : 1 + 0.05 * Math.sin(t * 12) * (t > 46.96 ? 1 : 0)).toFixed(3)})`;
      kartuObat.forEach((d, i) => {
        const k = ss(MUN[i], MUN[i] + 0.14, t), goyang = t >= 46.96 && t < 48.37 ? Math.sin(t * 22 + i) * 3 : 0;
        const jawab = i === 5 && buka, kalah = i !== 5 && buka;
        d.style.opacity = (k * (kalah ? 0.45 : 1)).toFixed(3);
        d.style.transform = `scale(${((1.5 - 0.5 * k) * (jawab ? 1 + 0.12 * (1 + Math.sin(t * 9)) * 0.5 : 1)).toFixed(3)}) rotate(${goyang.toFixed(1)}deg)`;
        d.style.filter = kalah ? "grayscale(1)" : "none"; d.style.boxShadow = jawab ? "0 6px 0 #111,0 0 30px 10px rgba(255,170,30,.9)" : "0 6px 0 #111";
        d.querySelector("i").style.opacity = kalah ? "1" : "0";
        if (i === 5) { const cvs = d.querySelector("canvas"), sumber = buka ? kanvasJeruk : kanvasTanya; if (cvs.dataset.k !== String(buka)) { cvs.dataset.k = String(buka); cvs.getContext("2d").drawImage(sumber, 0, 0); } }
      });
    }
    const kl = ss(61.95, 62.2, t) * (1 - ss(63.95, 64.2, t)); kal.style.opacity = kl.toFixed(3); if (kl > 0) kal.querySelector("span").textContent = String(Math.round(lerp(1747, 1795, Math.pow(ss(62.0, 63.4, t), 1.2))));
    const st = t - 63.5; stempel.style.opacity = (st >= 0 && t < 64.2 ? Math.min(1, st / 0.1) * (1 - ss(63.95, 64.2, t)) : 0).toFixed(3); stempel.style.transform = `translate(-50%,-50%) rotate(-10deg) scale(${(1 + 1.2 * Math.max(0, 1 - st / 0.12)).toFixed(3)})`;
    let f = 0; [[48.37, 0.55]].forEach(([d, a]) => { const u = t - d; if (u >= 0 && u < 0.2) f = Math.max(f, a * (1 - u / 0.2)); }); kilat.style.opacity = f.toFixed(3); kilat.style.background = "#fff3c0";
  }

  // ================= UPDATE =================
  const POS_KRU = Array.from({ length: 12 }, (_, i) => [-3.4 + (i % 4) * 1.7, -2.8 + Math.floor(i / 4) * 2.4 + (i % 2) * 0.2]);
  function update(t) {
    t = cl(t, 0, DUR);
    const nm = suasana(t), pr = terapkan(nm);
    dapur.visible = nm === "dapur"; bawah.visible = nm === "bawah"; dek.visible = nm === "dek"; sakit.visible = nm === "sakit"; peta.visible = nm === "peta"; kantor.visible = nm === "kantor";
    laut.visible = nm === "dek";
    if (laut.visible) { const c = camera.position, ox = Math.round(c.x / LANGKAH) * LANGKAH, oz = Math.round(c.z / LANGKAH) * LANGKAH; laut.position.set(ox, 0, oz); for (let i = 0; i < lp.count; i++) { const x = lx[i] + ox, z = lz[i] + oz; lp.setY(i, 0.45 * (Math.sin(x * 0.09 + t * 1.1) * Math.cos(z * 0.07 + t * 0.8) + 0.35 * Math.sin(x * 0.31 - t * 2.1 + z * 0.13))); } lp.needsUpdate = true; LG.computeVertexNormals(); }
    dek.rotation.x = Math.sin(t * 0.7) * 0.02; dek.position.y = Math.sin(t * 0.9) * 0.15;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(bx[i] * 2.6 + t * 6) * 0.2 * (1.3 - bx[i] * 0.4)); bp.needsUpdate = true;
    hamak.forEach((h) => (h.g.rotation.z = Math.sin(t * 0.8 + h.f) * 0.08));
    lampuBawah.forEach((L, i) => (L.intensity = 1.6 * (1 + Math.sin(t * 7 + i * 2) * 0.08)));
    // dapur: kilau di buah saat terungkap
    kilauDapur.forEach((k, i) => { const on = t >= 64.2 && t < 69.3; k.s.visible = on; if (!on) return; const u = (t * 0.9 + k.o[0]) % 1; k.s.position.set(0.6 + (k.o[1] - 0.5) * 1.2, 2.5 + (k.o[2] - 0.5) * 0.7, -0.4); k.s.scale.setScalar(0.25 * Math.sin(u * P)); k.s.material.rotation = t * 2; });
    // obat di meja
    tenda.forEach((d) => { d.g.visible = t >= d.muncul; if (!d.g.visible) return; const u = Math.min(1, (t - d.muncul) / 0.15); d.g.scale.setScalar(Math.max(0.001, u)); if (d.j === 5) d.kartu.material.map = t >= 48.37 ? TX_OBAT[6] : TX_OBAT[5]; });
    const um = t - 48.37; maskot.visible = nm === "sakit" && um >= 0;
    if (maskot.visible) { const pop = Math.min(1, um / 0.3); maskot.position.set(0, 3.1 + Math.sin(t * 3) * 0.1 + (1 - pop) * -0.8, 1.2); maskot.scale.setScalar(Math.max(0.001, pop * (1 + 0.25 * Math.max(0, 1 - um / 0.4)))); maskot.rotation.y = Math.sin(t * 2) * 0.3; }
    cahayaJeruk.intensity = maskot.visible ? 2.4 : 0; cahayaJeruk.position.set(0, 3.2, 2);
    kilauSakit.forEach((k) => { k.s.visible = maskot.visible; if (!k.s.visible) return; const u = (t * 1.1 + k.o[0]) % 1; k.s.position.set((k.o[1] - 0.5) * 2.6, 2.6 + k.o[2] * 1.4, 1.4); k.s.scale.setScalar(0.35 * Math.sin(u * P)); k.s.material.rotation = t * 3; });
    // kapal Belanda di peta
    const uk = cl((t - 53.6) / 4.2, 0, 1), q = ruteKurva.getPoint(uk), q2 = ruteKurva.getPoint(Math.min(1, uk + 0.01)); kapalB.position.copy(q); kapalB.rotation.y = Math.atan2(-(q2.z - q.z), q2.x - q.x); kapalB.position.y = 0.05 + Math.sin(t * 3) * 0.03;
    // kertas menumpuk
    tumpukan.forEach((g, i) => { g.scale.y = 0.15 + 2.2 * ss(58.8 + i * 0.4, 63.4 + i * 0.1, t); });
    // asap "puff" saat kru menghilang
    kepul.forEach((s, i) => { const d0 = 26.14 + i * 0.17, u = t - d0, on = nm === "dek" && u > 0 && u < 0.6 && i < 11; s.visible = on; if (!on) return; const [x, z] = POS_KRU[(i * 5) % 12]; s.position.copy(DEK).add(new V(x, 4.6 + u, z)); s.scale.setScalar(1 + u * 3); s.material.opacity = 0.8 * (1 - u / 0.6); });
    lonceng.rotation.z = Math.sin(t * 2.2) * 0.25;

    // ---------- tokoh ----------
    SEMUA.forEach((c) => (c.obj.visible = false));
    if (nm === "bawah") {
      [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => { const h = hamak[k], c = pelaut[k + 4]; h.isiGumpal.visible = false; h.selimut.visible = false; taruh(c, h.g, 0, 0.18, 1.75, 0, { e: k % 3 ? "ngantuk" : "takut", p: "idle", pucat: 0.6 }); c.obj.rotation.set(-P / 2, 0.75, 0); });
      hamak.forEach((h, k) => { if (k >= 8) h.isiGumpal.visible = true; });
      if (t >= 15.3 && t < 16.9) taruh(pelaut[0], bawah, 11.6, -0.1, -0.2, 0, { e: "merem", p: "tutup_mulut", m: "getar_marah", pucat: 0.75, f: "keringat" });
    }
    if (nm === "dek") {
      const tinggal = (i) => t < 26.14 + ((i * 7) % 12) * 0.17 ? 1 : 0;   // satu per satu menghilang
      pelaut.forEach((c, i) => { if (i === 11 || !tinggal(i)) return; const [x, z] = POS_KRU[i]; taruh(c, dek, x, 3.0, z, P / 2 + (z * -0.08), { e: i % 3 ? "ngantuk" : "datar", p: "idle", pucat: 0.45 }); });
      taruh(anson, dek, 6.2, 3.0, 0.2, P / 2 + 0.25, { e: t < 28.5 ? "datar" : "ngantuk", p: t < 28.5 ? "tangan_pinggang" : "idle" }); anson.obj.rotation.x = t >= 28.5 ? 0.12 : 0;
    }
    if (nm === "sakit") {
      PASANG.forEach(([x, z, y, j], i) => [-0.45, 0.45].forEach((dx, k) => {
        const c = pelaut[i * 2 + k], sembuh = j === 5 && t >= 49.96;
        taruh(c, sakit, x + dx, y + (sembuh ? Math.abs(Math.sin((t - 49.96) * 5)) * 0.35 : 0), z - 0.7, dx > 0 ? -0.12 : 0.12, sembuh ? { e: "girang", p: "angkat_tangan", pucat: 0 } : { e: j === 5 && t >= 48.37 ? "kaget" : t >= 49.96 ? "ngantuk" : "datar", p: "idle", pucat: j === 5 ? 0.6 : 0.4 });
        c.obj.rotation.x = !sembuh && t >= 49.96 ? 0.18 : 0;
      }));
      const masuk = ss(30.6, 33.0, t);
      const pos = t < 38.26 ? [lerp(6.4, 3.4, masuk), 3.0] : [lerp(3.4, -3.4, ss(38.26, 40.03, t)), 2.1];
      if (t < 40.4) taruh(lind, sakit, pos[0], 0, pos[1], t < 33.0 ? -P / 2 : t < 38.26 ? -0.5 : P, { e: t < 35.6 ? "fokus" : "pede", p: t < 38.26 ? "catat_buku" : "serahkan", m: (t < 33.0 || (t >= 38.26 && t < 40.03)) ? "jalan" : "napas" });
    }
    if (nm === "kantor") {
      taruh(pejabat, kantor, 0, 0, -1.9, 0, t < 59.0 ? { e: "datar", p: "idle" } : t < 61.7 ? { e: "ngantuk", p: "tutup_mulut", talk: true } : t < 63.5 ? { e: "ngantuk", p: "idle" } : { e: "kalem", p: "angkat_jari" });
      pejabat.obj.rotation.x = t >= 63.5 ? 0.18 * Math.max(0, Math.sin((t - 63.5) * 7)) : 0;
      taruh(lind, kantor, 1.9, 0, 1.0, hadap(-1.9, -2.9), t < 59.6 ? { e: "pede", p: "serahkan", b: "laporan" } : t < 63.5 ? { e: "marah", p: "garuk_kepala", m: "getar_marah" } : { e: "kaget", p: "angkat_tangan" });
    }
    // kamera
    const cm = t < 30.6 ? kam(t) : kam2(t);
    camera.position.copy(cm.p); camera.lookAt(cm.t); camera.fov = cm.f; camera.updateProjectionMatrix();
    const fokus = { dapur: DAPUR, bawah: BAWAH, dek: DEK, sakit: SAKIT, peta: PETA, kantor: KANTOR }[nm];
    sun.position.copy(fokus).add(new V(...pr.sd).multiplyScalar(4)); sun.target.position.copy(fokus);
    sky.position.copy(camera.position);
    SEMUA.forEach((c) => { if (c.obj.visible) c.update(t, 1 / 30); });
    teks(t);
  }

  // ================= PEMUTAR =================
  const audio = document.getElementById("vo-narator"), sfx = document.getElementById("sfx-kudis");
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
    if (Number(buram.style.opacity) > 0.001) { const bw = Math.max(8, Math.round(innerWidth / 20)), bh = Math.max(8, Math.round(innerHeight / 20)); if (buram.width !== bw) { buram.width = bw; buram.height = bh; } bctx.imageSmoothingEnabled = true; bctx.drawImage(cv, 0, 0, bw, bh); }
  }
  update(0); requestAnimationFrame(loop);
  window.KudisAnimation = Object.freeze({ durasi: DUR, update });
})();
