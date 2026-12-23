/* ==========================================================================
   VASA — "Kapal Perang Terkuat Tenggelam Setelah 20 Menit" (Arsip Samudra)
   3D kartun (rig karakter seri Kapal Bajak Laut), 1080x1920, semua = fungsi waktu VO -> aman untuk seek & rekam.
   Lokasi: pelabuhan Stockholm (x 0..80), ruang kantor (x=1000), museum (x=2000), dasar laut (di bawah pelabuhan).
   ========================================================================== */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 63.48;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  let seed = 777; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.toneMapping = T3.ACESFilmicToneMapping; R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 0.82;
  const scene = new T3.Scene(); scene.fog = new T3.Fog(0xcfe2f2, 160, 900);
  const camera = new T3.PerspectiveCamera(55, 9 / 16, 0.1, 3000);
  // framing aman Shorts: gambar 3D digeser 8% ke atas agar objek utama tidak jatuh di area subtitle (69-79%) & UI bawah YouTube
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.08, innerWidth, innerHeight); camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  const skyU = { top: { value: new T3.Color(0x2f78d0) }, hor: { value: new T3.Color(0xd4e8f7) }, sunDir: { value: new V(0.4, 0.5, -0.7).normalize() } };
  const sky = new T3.Mesh(new T3.SphereGeometry(2500, 32, 16), new T3.ShaderMaterial({ uniforms: skyU, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 top,hor,sunDir;varying vec3 d;void main(){float y=max(d.y,0.);vec3 c=mix(hor,top,pow(y,.5));float s=max(dot(d,sunDir),0.);c+=vec3(1.,.95,.8)*(pow(s,900.)*3.+pow(s,10.)*.2);gl_FragColor=vec4(c,1.);}" }));
  scene.add(sky);
  const hemi = new T3.HemisphereLight(0xdbeeff, 0x50606a, 0.8); scene.add(hemi);
  const sun = new T3.DirectionalLight(0xfff1d6, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 260 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);

  const std = (c, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, x, y, z, par) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; (par || scene).add(o); return o; };
  const garis = (o, s) => { const g = new T3.Mesh(o.geometry, new T3.MeshBasicMaterial({ color: 0x111111, side: T3.BackSide })); g.scale.setScalar(s || 1.04); o.add(g); return g; };
  function kanvas(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; }
  const asapTx = kanvas(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.6, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const sprite = (tx, color, par) => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color, transparent: true, depthWrite: false })); (par || scene).add(s); return s; };

  // ================= PELABUHAN STOCKHOLM =================
  const OG = new T3.PlaneGeometry(700, 500, 120, 90); OG.rotateX(-P / 2);
  const op = OG.attributes.position, ox = Float32Array.from({ length: op.count }, (_, i) => op.getX(i)), oz = Float32Array.from({ length: op.count }, (_, i) => op.getZ(i));
  const air = new T3.Mesh(OG, std(0x3a7aa0, 0.18, { metalness: 0.25, side: T3.DoubleSide, transparent: true, opacity: 0.96 })); air.receiveShadow = true; scene.add(air);
  function updateAir(t, angin) { for (let i = 0; i < op.count; i++) { const x = ox[i], z = oz[i]; op.setY(i, (0.18 + angin * 0.4) * Math.sin(x * 0.12 + t * 1.3) * Math.cos(z * 0.09 + t * 0.9) + 0.08 * Math.sin(x * 0.4 - t * 2.2)); } op.needsUpdate = true; OG.computeVertexNormals(); }
  // dermaga & deretan rumah bergaya Stockholm abad ke-17 (atap curam, warna oker/merah/kuning)
  const kayuDermaga = std(0x7a5a3a);
  mk(new T3.BoxGeometry(260, 2, 14), std(0x8a8478, 0.95), 40, 0.4, -46);                 // dermaga batu utara
  mk(new T3.BoxGeometry(40, 1.2, 8), kayuDermaga, -10, 0.6, -24);                          // dermaga kayu tempat Vasa bersandar
  const WARNA_RUMAH = [0xc9873e, 0xb04a32, 0xe0b85a, 0xd9c7a0, 0x8a4a2a, 0xc66a3a];
  for (let i = 0; i < 22; i++) {
    const w = 7 + rnd() * 4, h = 10 + rnd() * 8, x = -80 + i * 10.5, z = -60 - rnd() * 3;
    const r = new T3.Group(); r.position.set(x, 1.4, z); scene.add(r);
    const b = mk(new T3.BoxGeometry(w, h, 8), std(WARNA_RUMAH[i % 6], 0.9), 0, h / 2, 0, r);
    const atap = mk(new T3.ConeGeometry(w * 0.78, 5, 4), std(0x3a2a22), 0, h + 2.4, 0, r); atap.rotation.y = P / 4; atap.scale.z = 0.75;
    for (let k = 0; k < 3; k++) for (let j = 0; j < Math.floor(h / 4); j++) mk(new T3.BoxGeometry(1, 1.4, 0.1), std(0x2a3a4a, 0.3), -w / 3 + k * w / 3, 2.5 + j * 3.2, 4.05, r);
  }
  // menara gereja di kejauhan
  mk(new T3.BoxGeometry(6, 26, 6), std(0xb04a32), 30, 14, -80); mk(new T3.ConeGeometry(4.6, 16, 4), std(0x3f6a5a), 30, 35, -80);
  // tanjung hijau di seberang
  for (let i = 0; i < 6; i++) { const b = mk(new T3.SphereGeometry(30 + rnd() * 20, 18, 10), std(0x5f8a4a), -100 + i * 70, -8, 160 + rnd() * 30); b.scale.y = 0.35; }

  // ================= KERUMUNAN PENONTON (siluet berlapis) =================
  const silTx = (kaget) => kanvas(256, 128, (c) => {
    c.fillStyle = "#1e2630";
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 28 + (i % 2) * 4, hy = 46 + (i % 3) * 6;
      c.beginPath(); c.arc(x, hy, 9, 0, P * 2); c.fill();                                              // kepala
      c.fillRect(x - 12, hy - 14, 24, 4); c.fillRect(x - 6, hy - 22, 12, 9);                            // topi
      c.beginPath(); c.moveTo(x - 12, 128); c.lineTo(x - 10, hy + 10); c.lineTo(x + 10, hy + 10); c.lineTo(x + 12, 128); c.fill();   // badan
      if (kaget) { c.fillRect(x - 3, hy - 2, 6, 8); }                                                   // tangan menutup mulut
      else if (i % 2) { c.fillRect(x + 8, hy - 26, 4, 30); }                                            // tangan terangkat (bersorak)
      if (i % 3 === 0 && !kaget) { c.fillRect(x + 11, hy - 40, 2, 20); c.fillStyle = "#2a5a9a"; c.fillRect(x + 13, hy - 40, 12, 8); c.fillStyle = "#e8c020"; c.fillRect(x + 16, hy - 40, 2, 8); c.fillStyle = "#1e2630"; }
    }
  });
  const silSorak = silTx(false), silKaget = silTx(true);
  const kerumunan = [];
  for (let lapis = 0; lapis < 3; lapis++) for (let i = 0; i < 10; i++) {
    const m = new T3.Mesh(new T3.PlaneGeometry(14, 7), new T3.MeshBasicMaterial({ map: silSorak, transparent: true, alphaTest: 0.3, side: T3.DoubleSide, color: new T3.Color().setHSL(0.58, 0.15, 0.25 + lapis * 0.12) }));
    m.position.set(-40 + i * 13 + lapis * 4, 4.6 + lapis * 0.6, -40.5 - lapis * 1.4); scene.add(m); kerumunan.push({ m, lapis, i });
  }

  // ================= KAPAL VASA (tokoh utama) =================
  const vasa = new T3.Group(); scene.add(vasa);
  const lambung = new T3.Group(); vasa.add(lambung);      // diolengkan (roll) di sini
  const emas = std(0xd4a52a, 0.35, { metalness: 0.7 }), kayuTua = std(0x5a3a22, 0.85), kayuMuda = std(0x8a6038, 0.8), merahTua = std(0x8e1b16, 0.7), biruKap = std(0x23406e, 0.7);
  function badanKapal() {
    // lambung: kotak yang ditekuk (haluan runcing +x, buritan tinggi -x), bagian bawah menyempit
    const g = new T3.BoxGeometry(30, 7, 7, 16, 4, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), kd = cl((x - 6) / 9, 0, 1), kb = cl((-x - 11) / 4, 0, 1);
      let zz = z * (1 - 0.9 * kd * kd) * (1 - 0.25 * kb);
      if (y < 0) zz *= 0.55 + 0.45 * (y + 3.5) / 3.5;                        // lunas sempit
      p.setXYZ(i, x, y + kd * kd * 1.6, zz);
    }
    g.computeVertexNormals();
    const m = mk(g, kayuTua, 0, 1.5, 0, lambung); garis(m, 1.012); return m;
  }
  badanKapal();
  mk(new T3.BoxGeometry(27, 0.5, 6.2), kayuMuda, -0.5, 5.1, 0, lambung);                    // dek atas
  // pita biru & emas sepanjang lambung
  [[2.0, biruKap, 0.5], [3.6, biruKap, 0.4], [4.9, emas, 0.25]].forEach(([y, m, h]) => { const s = mk(new T3.BoxGeometry(25, h, 7.15), m, -1.5, y, 0, lambung); s.scale.z = 1; });
  // KASTIL BURITAN tinggi berukir emas (sumber masalah: terlalu tinggi & berat)
  const kastil = mk(new T3.BoxGeometry(8, 7, 6.4), kayuTua, -11.5, 8.6, 0, lambung); garis(kastil, 1.02);
  mk(new T3.BoxGeometry(8.4, 0.4, 6.8), emas, -11.5, 12.2, 0, lambung);
  for (let k = 0; k < 4; k++) { mk(new T3.BoxGeometry(0.2, 6, 0.4), emas, -15.4, 8.6, -2.4 + k * 1.6, lambung); }
  for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) mk(new T3.BoxGeometry(0.12, 1.2, 1.0), std(0x2a3a4a, 0.3), -15.55, 7.2 + j * 2.4, -1.6 + k * 1.6, lambung);   // jendela buritan
  const mahkota = mk(new T3.SphereGeometry(0.9, 12, 8), emas, -15.6, 13.0, 0, lambung); mahkota.scale.set(0.5, 1, 1.4);
  [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) mk(new T3.SphereGeometry(0.28, 8, 6), emas, -14 + k * 1.1, 11.4, s * 3.25, lambung); });
  // LUBANG MERIAM: 2 dek x 12 per sisi, tutup merah bisa dibuka, meriam perunggu
  const tutup = [], meriam = [];
  [-1, 1].forEach((s) => [1.6, 3.3].forEach((y, dek) => {
    for (let k = 0; k < 12; k++) {
      const x = -9 + k * 1.75, zSisi = s * (3.55 * (1 - 0.9 * Math.pow(cl((x - 6) / 9, 0, 1), 2)));
      const lub = mk(new T3.BoxGeometry(0.7, 0.7, 0.08), std(0x140c08), x, y, zSisi, lambung); lub.castShadow = false;
      const ms = mk(new T3.CylinderGeometry(0.16, 0.2, 1.4, 10), std(0xb07a30, 0.35, { metalness: 0.8 }), x, y, zSisi + s * 0.3, lambung); ms.rotation.x = P / 2; meriam.push(ms);
      const engsel = new T3.Group(); engsel.position.set(x, y + 0.36, zSisi + s * 0.05); lambung.add(engsel);
      mk(new T3.BoxGeometry(0.78, 0.74, 0.08), merahTua, 0, -0.37, 0, engsel);
      tutup.push({ engsel, s, dek, x });
    }
  }));
  // PATUNG SINGA EMAS di haluan (dengan "wajah")
  const singa = new T3.Group(); singa.position.set(15.8, 5.2, 0); lambung.add(singa);
  const tubuhSinga = mk(new T3.BoxGeometry(2.6, 1.1, 1.2), emas, 0, 0, 0, singa); tubuhSinga.rotation.z = 0.35;
  const kepalaSinga = mk(new T3.SphereGeometry(0.75, 16, 12), emas, 1.4, 0.9, 0, singa);
  for (let k = 0; k < 10; k++) { const r = mk(new T3.ConeGeometry(0.22, 0.6, 6), emas, 1.4 + Math.cos(k * 0.63) * 0.7, 0.9 + Math.sin(k * 0.63) * 0.7, 0, singa); r.rotation.z = k * 0.63 - P / 2; }
  const mataSinga = [-0.28, 0.28].map((z) => { const m = new T3.Mesh(new T3.SphereGeometry(0.13, 10, 8), new T3.MeshBasicMaterial({ color: 0x141414 })); m.position.set(2.05, 1.05, z); singa.add(m); return m; });
  const mulutSinga = new T3.Mesh(new T3.TorusGeometry(0.16, 0.05, 6, 12), new T3.MeshBasicMaterial({ color: 0x141414 })); mulutSinga.position.set(2.1, 0.7, 0); mulutSinga.rotation.y = P / 2; singa.add(mulutSinga);
  // TIANG, LAYAR, bendera Swedia
  const layar = [];
  [[7.5, 26], [-1, 30], [-8.5, 21]].forEach(([x, h], i) => {
    mk(new T3.CylinderGeometry(0.28, 0.4, h, 10), kayuMuda, x, 5 + h / 2, 0, lambung);
    [0.42, 0.72].forEach((f, j) => {
      const yy = 5 + h * f, lebar = (j ? 7 : 10) - i * 0.8;
      mk(new T3.CylinderGeometry(0.12, 0.12, lebar + 1, 6), kayuMuda, x, yy + (j ? 3.2 : 4.6), 0, lambung).rotation.x = P / 2;
      const g = new T3.PlaneGeometry(lebar, j ? 6 : 8.5, 8, 6), pp = g.attributes.position;
      for (let q = 0; q < pp.count; q++) pp.setZ(q, 0.6 * Math.cos(pp.getX(q) / lebar * P));
      g.computeVertexNormals();
      const ly = mk(g, std(0xf0e8d2, 0.95, { side: T3.DoubleSide }), x + 0.25, yy + (j ? 0 : 0.3), 0, lambung); ly.rotation.y = P / 2; layar.push(ly);
    });
  });
  const benderaTx = kanvas(160, 100, (c) => { c.fillStyle = "#006AA7"; c.fillRect(0, 0, 160, 100); c.fillStyle = "#FECC00"; c.fillRect(0, 40, 160, 20); c.fillRect(50, 0, 20, 100); });
  mk(new T3.CylinderGeometry(0.1, 0.12, 6, 8), kayuMuda, -15.2, 15, 0, lambung);
  const bendera = mk(new T3.PlaneGeometry(3.2, 2, 12, 4), std(0xffffff, 0.9, { map: benderaTx, side: T3.DoubleSide }), -16.8, 16.8, 0, lambung); bendera.castShadow = false;
  const bPos = bendera.geometry.attributes.position, bX = Float32Array.from({ length: bPos.count }, (_, i) => bPos.getX(i));
  const benderaTiang = mk(new T3.PlaneGeometry(2.4, 1.5, 10, 4), std(0xffffff, 0.9, { map: benderaTx, side: T3.DoubleSide }), -0.3, 36.2, 0, lambung); benderaTiang.castShadow = false;
  // tali temali sederhana
  const taliM = new T3.LineBasicMaterial({ color: 0x3a2a1a });
  [[7.5, 31], [-1, 35], [-8.5, 26]].forEach(([x, top]) => [-1, 1].forEach((s) => { const g = new T3.BufferGeometry().setFromPoints([new V(x, top, 0), new V(x - 2, 5.2, s * 3.3)]); lambung.add(new T3.Line(g, taliM)); }));
  // asap meriam salam & semburan air
  const asapMeriam = Array.from({ length: 24 }, () => ({ s: sprite(asapTx, 0xd8d4cc), o: [rnd(), rnd(), rnd()] }));
  const semburan = Array.from({ length: 30 }, () => ({ s: sprite(asapTx, 0xcfe8f5), o: [rnd(), rnd(), rnd()] }));
  const gelembung = Array.from({ length: 40 }, () => ({ s: sprite(asapTx, 0xbfe0d8), o: [rnd(), rnd(), rnd()] }));
  const garisAngin = Array.from({ length: 14 }, () => { const m = new T3.Mesh(new T3.PlaneGeometry(8, 0.12), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return { m, o: [rnd(), rnd(), rnd()] }; });

  // ================= TOKOH (rig 3D + kostum Vasa) =================
  const K3 = window.Karakter3D, SK = 1.35;
  const laksamana = K3({ outfit: "laksamana_vasa", scale: SK });
  const kru = [K3({ outfit: "pelaut_vasa_a", scale: SK }), K3({ outfit: "pelaut_vasa_b", scale: SK }), K3({ outfit: "pelaut_vasa_a", scale: SK }), K3({ outfit: "pelaut_vasa_b", scale: SK })];
  const pejabat = [K3({ outfit: "pejabat_vasa", scale: SK }), K3({ outfit: "pejabat_vasa", scale: SK })];
  [laksamana, ...kru].forEach((c) => lambung.add(c.obj));

  // ================= RUANG KANTOR (x=1000) =================
  const KANTOR = new V(1000, 0, 0), kantor = new T3.Group(); kantor.position.copy(KANTOR); scene.add(kantor);
  const kayuDinding = std(0x6b4a2e, 0.9);
  mk(new T3.BoxGeometry(14, 0.3, 12), std(0x4a3220), 0, -0.15, 0, kantor);
  mk(new T3.BoxGeometry(14, 8, 0.3), kayuDinding, 0, 4, -6, kantor); mk(new T3.BoxGeometry(0.3, 8, 12), kayuDinding, -7, 4, 0, kantor); mk(new T3.BoxGeometry(0.3, 8, 12), kayuDinding, 7, 4, 0, kantor);
  for (let k = -3; k <= 3; k++) mk(new T3.BoxGeometry(0.12, 8, 0.1), std(0x4a3220), k * 2, 4, -5.8, kantor);
  const meja = mk(new T3.BoxGeometry(5, 0.25, 2.6), std(0x5a3a22), 0, 1.6, 0, kantor);
  [[-2.2, -1.1], [2.2, -1.1], [-2.2, 1.1], [2.2, 1.1]].forEach(([x, z]) => mk(new T3.BoxGeometry(0.2, 1.6, 0.2), std(0x4a3220), x, 0.8, z, kantor));
  const lilin = [-1.8, 1.9].map((x) => { mk(new T3.CylinderGeometry(0.08, 0.08, 0.5, 8), std(0xf3ecd8), x, 1.98, -0.7, kantor); const api = sprite(asapTx, 0xffc060, kantor); api.position.set(x, 2.35, -0.7); api.scale.set(0.25, 0.4, 1); const L = new T3.PointLight(0xffb060, 1.4, 9, 2); L.position.set(x, 2.6, -0.7); kantor.add(L); return { api, L }; });
  // lukisan raja Gustav II Adolf (menunjuk tidak sabar)
  const lukisanTx = kanvas(512, 640, (c, w, h) => {
    c.fillStyle = "#c9a227"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a3a2a"; c.fillRect(30, 30, w - 60, h - 60);
    c.fillStyle = "#8a8f96"; c.beginPath(); c.moveTo(130, 620); c.lineTo(160, 400); c.lineTo(352, 400); c.lineTo(382, 620); c.fill(); c.strokeStyle = "#141414"; c.lineWidth = 8; c.stroke();   // zirah
    c.fillStyle = "#c9c2b0"; c.fillRect(220, 395, 72, 22);
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(256, 300, 92, 0, P * 2); c.fill(); c.stroke();                                // kepala gaya seri
    c.fillStyle = "#141414"; c.beginPath(); c.ellipse(222, 290, 10, 14, 0, 0, P * 2); c.ellipse(290, 290, 10, 14, 0, 0, P * 2); c.fill();
    c.lineWidth = 9; c.beginPath(); c.moveTo(200, 262); c.lineTo(240, 274); c.moveTo(312, 262); c.lineTo(272, 274); c.stroke();     // alis marah
    c.fillStyle = "#7a5a2a"; c.beginPath(); c.moveTo(230, 345); c.lineTo(256, 420); c.lineTo(282, 345); c.closePath(); c.fill(); c.stroke();   // janggut runcing
    c.fillStyle = "#1d1d1d"; c.beginPath(); c.ellipse(256, 222, 170, 34, 0, 0, P * 2); c.fill(); c.beginPath(); c.ellipse(256, 196, 84, 52, 0, P, 0); c.fill();   // topi lebar
    c.fillStyle = "#f4f2ea"; c.beginPath(); c.ellipse(320, 170, 60, 16, -0.6, 0, P * 2); c.fill();                            // bulu
    c.strokeStyle = "#141414"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(352, 440); c.quadraticCurveTo(430, 420, 452, 360); c.stroke();   // lengan menunjuk
    c.fillStyle = "#141414"; c.beginPath(); c.arc(456, 352, 13, 0, P * 2); c.fill(); c.lineWidth = 8; c.beginPath(); c.moveTo(456, 352); c.lineTo(470, 318); c.stroke();
    c.fillStyle = "#e8c45a"; c.font = "bold 34px Georgia"; c.textAlign = "center"; c.fillText("GUSTAV II ADOLF", 256, 600);
  });
  const lukisan = mk(new T3.PlaneGeometry(3.2, 4), new T3.MeshStandardMaterial({ map: lukisanTx, roughness: 0.8 }), 0, 4.6, -5.8, kantor); lukisan.castShadow = false;
  // surat bersegel lilin & stempel BERANGKAT
  const suratTx = kanvas(400, 300, (c) => { c.fillStyle = "#f2e6c8"; c.fillRect(0, 0, 400, 300); c.fillStyle = "#3a2a1a"; c.font = "italic 22px Georgia"; ["Kepada Laksamana,", "Vasa harus segera", "berlayar. Tanpa alasan.", "— G. A. Rex"].forEach((l, i) => c.fillText(l, 30, 60 + i * 42)); });
  const surat = new T3.Group(); surat.position.set(0.3, 1.74, 0.2); kantor.add(surat);
  const kertas = mk(new T3.PlaneGeometry(1.6, 1.2), std(0xffffff, 1, { map: suratTx, side: T3.DoubleSide }), 0, 0, 0, surat); kertas.rotation.x = -P / 2;
  const segel = mk(new T3.CylinderGeometry(0.16, 0.16, 0.04, 16), std(0xa01818, 0.5), 0.0, 0.03, 0.35, surat);
  const stempelTx = kanvas(360, 140, (c) => { c.strokeStyle = "#c01818"; c.lineWidth = 10; c.strokeRect(8, 8, 344, 124); c.fillStyle = "#c01818"; c.font = "bold 70px Impact"; c.textAlign = "center"; c.fillText("BERANGKAT", 180, 98); });
  const stempel = new T3.Mesh(new T3.PlaneGeometry(1.2, 0.47), new T3.MeshBasicMaterial({ map: stempelTx, transparent: true, depthWrite: false })); stempel.rotation.set(-P / 2, 0, 0.25); stempel.position.set(0, 0.012, -0.05); surat.add(stempel);
  pejabat.forEach((c) => kantor.add(c.obj));

  // ================= DASAR LAUT & MUSEUM =================
  const dasar = mk(new T3.PlaneGeometry(300, 300, 1, 1), std(0x4a5a44, 1), 60, -32, 0); dasar.rotation.x = -P / 2;
  const MUSEUM = new V(2000, 0, 0), museum = new T3.Group(); museum.position.copy(MUSEUM); scene.add(museum);
  mk(new T3.BoxGeometry(90, 0.4, 50), std(0x2a2a30, 0.6), 0, -0.2, 0, museum);
  const dindingM = std(0x1c1c22, 0.9);
  mk(new T3.BoxGeometry(90, 60, 0.5), dindingM, 0, 30, -25, museum); mk(new T3.BoxGeometry(0.5, 60, 50), dindingM, -45, 30, 0, museum); mk(new T3.BoxGeometry(0.5, 60, 50), dindingM, 45, 30, 0, museum);
  mk(new T3.BoxGeometry(90, 0.5, 50), dindingM, 0, 60, 0, museum);
  for (let k = -3; k <= 3; k++) { const s = new T3.SpotLight(0xfff2dc, 3.2, 140, 0.45, 0.6, 1); s.position.set(k * 10, 58, 10); s.target.position.set(k * 6, 8, 0); museum.add(s, s.target); if (k === 0) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); } }
  mk(new T3.BoxGeometry(34, 2, 5), std(0x3a3a40), 0, 1, 0, museum);                                   // penyangga kapal
  const pengunjung = [];
  for (let i = 0; i < 14; i++) { const m = new T3.Mesh(new T3.PlaneGeometry(1.2, 2.4), new T3.MeshBasicMaterial({ map: silSorak, transparent: true, alphaTest: 0.3, color: 0x9aa4b0 })); m.position.set(-22 + i * 3.4, 1.2, 9 + (i % 3) * 1.5); museum.add(m); pengunjung.push(m); }
  const lampuMuseum = new T3.HemisphereLight(0x8899aa, 0x222222, 0.6); museum.add(lampuMuseum);
  // derek / ponton pengangkat (1961)
  const ponton = [-1, 1].map((s) => mk(new T3.BoxGeometry(34, 3, 5), std(0x6a6a6a, 0.7), 60, 0.6, s * 9));
  const kabel = Array.from({ length: 8 }, (_, i) => { const m = mk(new T3.CylinderGeometry(0.06, 0.06, 1, 6), std(0x222222), 0, 0, 0); m.visible = false; return m; });

  // ================= LINTASAN & KEADAAN KAPAL =================
  const DERMAGA = new V(-10, 0, -15), TENGGELAM_X = 64;
  function keadaan(t) {
    const s = { p: new V(), yaw: 0, roll: 0, tempat: "pelabuhan", layar: true };
    const tl = t >= 60.3 ? t - 60.3 : t;                                   // loop: 60.3+ = mengulang awal Scene 1
    if (t < 5.3 || t >= 60.3) { s.p.copy(DERMAGA); s.roll = -0.28 * ss(2.4, 4.8, tl) * (t >= 60.3 ? 0 : 1); return s; }
    if (t < 16.6) { s.p.copy(DERMAGA); s.roll = Math.sin(t * 0.9) * 0.015; return s; }
    if (t < 27.8) { s.p.copy(DERMAGA); const goyang = ss(21.4, 26.5, t); s.roll = Math.sin(t * 3.6) * (0.03 + goyang * 0.2) * (t < 26.8 ? 1 : 1 - ss(26.8, 27.8, t)); return s; }
    if (t < 34.2) { s.tempat = "kantor"; s.p.copy(DERMAGA); return s; }
    if (t < 44.7) {
      const u = ss(36.6, 44.7, t); s.p.set(lerp(DERMAGA.x, TENGGELAM_X, u), 0, lerp(DERMAGA.z, 4, u));
      const a1 = ss(38.9, 39.8, t) * (1 - ss(39.9, 41.0, t)), a2 = ss(41.3, 42.4, t);
      s.roll = -(a1 * 0.32 + a2 * 0.62) + Math.sin(t * 1.2) * 0.02; return s;
    }
    if (t < 51.0) { const u = ss(44.7, 48.4, t); s.p.set(TENGGELAM_X, -u * 24, 4); s.roll = lerp(-0.62, -0.22, u); return s; }
    if (t < 53.4) { s.p.set(TENGGELAM_X, -28.5, 4); s.roll = -0.12; s.layar = false; s.tempat = "dasar"; return s; }
    if (t < 55.4) { const u = ss(53.4, 55.3, t); s.p.set(TENGGELAM_X, lerp(-28.5, 0.3, u), 4); s.roll = lerp(-0.12, 0, u); s.layar = false; s.tempat = "angkat"; return s; }
    s.p.copy(MUSEUM).add(new V(0, 2.4, 0)); s.layar = false; s.tempat = "museum"; return s;
  }

  // ================= KAMERA =================
  const KAM_AWAL = { p: new V(DERMAGA.x + 22, 1.2, DERMAGA.z + 20), t: new V(DERMAGA.x, 14, DERMAGA.z), f: 58 };   // low angle megah (= akhir loop)
  function kam(t, ks) {
    const kp = ks.p, W = (x, y, z) => new V(x, y, z).add(kp), sh = (a, b) => ss(a, b, t);
    if (t < 2.4) return KAM_AWAL;
    if (t < 5.3) { const u = sh(2.4, 5.3); return { p: KAM_AWAL.p.clone().lerp(W(10, 14, 16), u), t: KAM_AWAL.t.clone().lerp(W(-1, 26, 0), u), f: lerp(58, 46, u) }; }   // 1b zoom ke tiang condong
    if (t < 8.8) { const u = sh(5.3, 8.8); return { p: W(-10 + u * 18, 3.0, 9.5), t: W(-6 + u * 18, 2.6, 2), f: 48 }; }            // 2a menyusuri meriam
    if (t < 12.6) { const u = sh(8.8, 12.6); return { p: W(22.5 - u * 1.2, 6.9, 2.6), t: W(17.0, 6.1, 0), f: 42 - u * 6 }; }          // 2b close singa emas
    if (t < 16.6) { const u = sh(12.6, 16.6); return { p: W(-6 - u * 4, 14 + u * 3, 14), t: W(-14, 13, 0), f: 52 }; }               // 2c bendera Swedia + buritan
    if (t < 21.3) return { p: W(2, 9, 36), t: W(0, 9, 0), f: 54 };                                                                  // 3a diagram (sisi kapal)
    if (t < 25.6) { return { p: W(6, 13, 9), t: W(-2, 5.2, 0), f: 56 }; }                                                           // 3b kru berlari
    if (t < 27.8) { const u = sh(25.6, 27.8); return { p: W(1.6, 7.7, 6.8 - u * 0.6), t: W(6.0, 6.8, 0.6), f: 48 }; }               // 3c laksamana STOP
    if (t < 30.5) { const u = sh(27.8, 30.5); return { p: KANTOR.clone().add(new V(0, 3.2, 8.4 - u * 0.8)), t: KANTOR.clone().add(new V(0, 2.3, 0.6)), f: 58 }; }   // 4a saling pandang
    if (t < 32.3) { const u = sh(30.5, 32.3); return { p: KANTOR.clone().add(new V(0.1, 4.5, 1.2 - u * 0.8)), t: KANTOR.clone().add(new V(0, 4.4, -5.8)), f: 44 - u * 6 }; }   // 4b lukisan raja menunjuk
    if (t < 34.2) return { p: KANTOR.clone().add(new V(0.5, 3.6, 1.4)), t: KANTOR.clone().add(new V(0.3, 1.7, 0.1)), f: 46 };     // 4c stempel BERANGKAT
    if (t < 37.0) { const u = sh(34.2, 37.0); return { p: new V(DERMAGA.x + 2 + u * 6, 15, -58), t: new V(DERMAGA.x + 4, 6, DERMAGA.z), f: 52 }; }   // 5a kerumunan + salam meriam
    if (t < 38.9) return { p: new V(kp.x + 28, 8, kp.z + 34), t: new V(kp.x, 9, kp.z), f: 52 };                                   // 5 berlayar
    if (t < 43.4) return { p: new V(kp.x + 6, 9, kp.z + 40), t: new V(kp.x, 11, kp.z), f: 54 };                                   // 5b/5c angin 1 & 2
    if (t < 44.7) return { p: W(-4, 3.6, -10.5), t: W(-2, 0.8, -3.4), f: 50 };                                                       // 5d air masuk lubang meriam
    if (t < 47.5) return { p: new V(TENGGELAM_X - 34, 9, -32), t: new V(TENGGELAM_X, 4, 4), f: 50 };                             // 6a tenggelam, penonton
    if (t < 51.0) return { p: new V(TENGGELAM_X + 16, 7, 24), t: new V(TENGGELAM_X - 2, 5, 4), f: 50 };                              // 6b ujung tiang + peta
    if (t < 53.4) { const u = sh(51.0, 53.4); return { p: new V(TENGGELAM_X + 22 - u * 4, -22, 18), t: new V(TENGGELAM_X, -26, 4), f: 56 }; }   // 7a dasar laut + kalender
    if (t < 55.4) return { p: new V(TENGGELAM_X + 34, 10, 36), t: new V(TENGGELAM_X, 3, 4), f: 54 };                            // 7b diangkat
    if (t < 57.8) { const u = sh(55.4, 57.8); return { p: MUSEUM.clone().add(new V(-6 + u * 8, 4.5, 40)), t: MUSEUM.clone().add(new V(0, 12, 0)), f: 66 }; }   // 7c museum, pengunjung kecil
    if (t < 60.3) { const u = sh(57.8, 60.3); return { p: MUSEUM.clone().add(new V(20, 8 + u * 3, 38)), t: MUSEUM.clone().add(new V(0, 12, 0)), f: 62 }; }   // museum + pertanyaan
    const u = sh(60.3, 61.4); return KAM_AWAL;                                                                                     // kembali ke Scene 1 (loop)
  }

  // ================= TEKS LAYAR =================
  const css = document.createElement("style");
  css.textContent = `
    .ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20}
    .judul{font:900 clamp(26px,8.6vw,66px)/1.02 Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:2px #000;text-shadow:0 5px 0 #000,0 9px 20px rgba(0,0,0,.55);letter-spacing:1px}
    .sub{font:900 clamp(16px,5vw,38px)/1.18 'Arial Black',Impact,sans-serif;color:#fff;-webkit-text-stroke:1.4px #000;text-shadow:0 3px 0 #000;padding:0 8%}
    .sub b{color:#ffd400}
    #wm{position:fixed;left:4%;top:2.4%;z-index:21;font:800 clamp(11px,3vw,20px) system-ui,Arial;color:rgba(255,255,255,.6);text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}
    #kilat{position:fixed;inset:0;background:#fff;z-index:16;opacity:0;pointer-events:none}
    #tint{position:fixed;inset:0;background:radial-gradient(ellipse at center,rgba(40,80,60,.15),rgba(10,30,25,.6));z-index:14;opacity:0;pointer-events:none}
    #diag,#peta,#kal{position:fixed;z-index:20;opacity:0;pointer-events:none}
    #diag{left:50%;top:17%;width:min(88vw,46vh,560px);filter:drop-shadow(0 8px 0 #111)}
    #diag .gr{stroke-dasharray:1600;stroke-dashoffset:1600}
    #peta{right:4%;top:8%;width:32vw;height:32vw;max-width:260px;max-height:260px;border:3px solid #111;border-radius:14px;box-shadow:0 5px 0 #111}
    #kal{left:50%;top:24%;transform:translateX(-50%);width:44vw;max-width:340px;background:#fff;border:5px solid #111;border-radius:16px;box-shadow:0 7px 0 #111;font:900 clamp(30px,12vw,92px) Impact,'Arial Black';text-align:center;padding:4px 0 10px;color:#111}
    #kal div{background:#c01818;color:#fff;font:800 clamp(12px,3.6vw,26px) system-ui;padding:6px;margin:-4px 0 4px;border-radius:10px 10px 0 0}
  `;
  document.head.appendChild(css);
  const el = (id, cls, html, style) => { const d = document.createElement("div"); if (id) d.id = id; if (cls) d.className = cls; d.innerHTML = html || ""; if (style) d.style.cssText += style; document.body.appendChild(d); return d; };
  el("wm", "", "Arsip Samudra"); const kilat = el("kilat"), tint = el("tint");
  const judul = el("", "ov judul", "", "top:13%;opacity:0"), sub = el("", "ov sub", "", "bottom:21%;opacity:0");
  const diag = el("diag", "", `<svg viewBox="0 0 420 360" width="100%" font-family="Impact,'Arial Black',sans-serif">
    <defs>
      <pattern id="kisi" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/></pattern>
      <linearGradient id="lautG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f86c8" stop-opacity=".55"/><stop offset="1" stop-color="#0b3a66" stop-opacity=".9"/></linearGradient>
      <radialGradient id="cogG"><stop offset="0" stop-color="#ffdddd"/><stop offset=".5" stop-color="#ff3b3b"/><stop offset="1" stop-color="#ff3b3b" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="3" y="3" width="414" height="354" rx="22" fill="#0d3b66" stroke="#111" stroke-width="6"/>
    <rect x="3" y="3" width="414" height="354" rx="22" fill="url(#kisi)"/>
    <text x="22" y="38" font-size="22" fill="#9fd2ff" letter-spacing="2">CETAK BIRU · VASA 1628</text>
    <!-- meteran kemiringan -->
    <g transform="translate(352,62)">
      <path d="M-38 0 A38 38 0 0 1 38 0" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="7"/>
      <path d="M18 -33 A38 38 0 0 1 38 0" fill="none" stroke="#ff3b3b" stroke-width="7"/><path d="M-38 0 A38 38 0 0 1 -18 -33" fill="none" stroke="#ff3b3b" stroke-width="7"/>
      <path id="dgJarum" d="M0 0 L0 -34" stroke="#ffd400" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="#ffd400"/>
      <text x="0" y="20" font-size="13" fill="#fff" text-anchor="middle">KEMIRINGAN</text>
    </g>
    <!-- laut -->
    <path id="dgOmbak" d="M0 238 Q 35 230 70 238 T 140 238 T 210 238 T 280 238 T 350 238 T 420 238 V 357 H 0 Z" fill="url(#lautG)"/>
    <!-- kapal (diolengkan di sekitar titik apung) -->
    <g id="dgKapal">
      <g fill="none" stroke="#e8f4ff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path class="gr" d="M60 120 L60 200 Q 70 250 130 262 L 300 262 Q 345 250 362 200 L 372 196"/>
        <path class="gr" d="M60 120 L140 120 L140 196 L362 196"/>
        <path class="gr" d="M74 132 h52 M74 150 h52 M74 168 h52"/>
        <path class="gr" d="M300 196 V 50 M220 196 V 32 M112 120 V 62"/>
        <path class="gr" d="M266 76 Q 300 84 334 76 L 330 150 Q 300 158 270 150 Z M186 56 Q 220 64 254 56 L 250 150 Q 220 158 190 150 Z M88 80 Q 112 86 136 80 L 133 112 Q 112 117 91 112 Z"/>
        <path class="gr" d="M362 196 L 404 176"/>
      </g>
      <!-- lubang meriam 2 dek -->
      <g fill="#ffd400">${Array.from({ length: 10 }, (_, k) => `<rect x="${150 + k * 20}" y="206" width="9" height="7" rx="1"/><rect x="${150 + k * 20}" y="226" width="9" height="7" rx="1"/>`).join("")}</g>
      <circle cx="368" cy="186" r="7" fill="#ffd400"/>
      <!-- tumpukan meriam di atas (BERAT) -->
      <g id="dgMeriam" fill="#ff8a3a" stroke="#111" stroke-width="1.5">${Array.from({ length: 8 }, (_, k) => `<rect x="${150 + (k % 4) * 30}" y="${168 - Math.floor(k / 4) * 13}" width="24" height="9" rx="4"/>`).join("")}</g>
      <text x="146" y="186" font-size="15" fill="#ff8a3a" text-anchor="end">64 MERIAM</text>
      <!-- kurung: KASTIL TINGGI & LAMBUNG KECIL -->
      <path d="M50 120 h-10 v76 h10" fill="none" stroke="#ff6a6a" stroke-width="3"/>
      <text x="34" y="164" font-size="15" fill="#ff6a6a" text-anchor="middle" transform="rotate(-90 34 164)">TINGGI &amp; BERAT</text>
      <!-- titik berat (tinggi) & daya apung (rendah) -->
      <g id="dgCog"><circle cx="210" cy="150" r="22" fill="url(#cogG)"/><circle cx="210" cy="150" r="10" fill="#fff" stroke="#111" stroke-width="2"/><path d="M210 140 V160 M200 150 H220" stroke="#111" stroke-width="2.5"/><path d="M210 140 A10 10 0 0 1 220 150 L210 150 Z M210 160 A10 10 0 0 1 200 150 L210 150 Z" fill="#111"/></g>
      <path d="M210 166 V 196" stroke="#ff3b3b" stroke-width="5"/><path d="M200 190 L210 206 L220 190 Z" fill="#ff3b3b"/>
      <circle cx="214" cy="250" r="8" fill="#6cc4ff" stroke="#111" stroke-width="2"/>
      <path d="M214 242 V 222" stroke="#6cc4ff" stroke-width="4"/><path d="M206 228 L214 214 L222 228 Z" fill="#6cc4ff"/>
    </g>
    <!-- label -->
    <g font-size="20">
      <rect x="236" y="104" width="128" height="30" rx="8" fill="#ff3b3b"/><text x="300" y="126" fill="#fff" text-anchor="middle">TITIK BERAT</text>
      <rect x="236" y="300" width="160" height="30" rx="8" fill="#6cc4ff"/><text x="316" y="322" fill="#0d3b66" text-anchor="middle">LAMBUNG KECIL</text>
    </g>
    <g id="dgBalik" opacity="0"><path d="M120 92 Q 210 40 300 92" fill="none" stroke="#ff3b3b" stroke-width="7" stroke-linecap="round"/><path d="M290 76 L310 98 L284 104 Z" fill="#ff3b3b"/>
      <text x="210" y="74" font-size="30" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" text-anchor="middle">TERBALIK!</text></g>
  </svg>`);
  const petaCv = document.createElement("canvas"); petaCv.id = "peta"; petaCv.width = 260; petaCv.height = 260; document.body.appendChild(petaCv);
  const kal = el("kal", "", "<div>TAHUN</div><span>1628</span>");
  const JUDUL = [
    [0.25, 5.2, "CUMA<br><span style='color:#ffd400'>20 MENIT?!</span>"],
    [6.9, 16.4, "SWEDIA, 1628<br><span style='color:#ffd400;font-size:.8em'>64 MERIAM</span>"],
    [25.7, 27.8, "HAMPIR<br><span style='color:#ff5a3a'>TERBALIK!</span>"],
    [29.8, 34.1, "TETAP<br><span style='color:#ffd400'>BERANGKAT</span>"],
    [34.3, 38.6, "10 AGUSTUS<br><span style='color:#ffd400'>1628</span>"],
    [44.9, 51.0, "1.300 METER<br><span style='color:#ff5a3a;font-size:.8em'>±30 TEWAS</span>"],
    [53.4, 57.6, "333 TAHUN<br><span style='color:#ffd400'>KEMUDIAN</span>"],
    [57.9, 60.3, "BERANI<br><span style='color:#ffd400'>PROTES? 👇</span>"],
  ];
  const SUB = [
    [0.0, 2.16, "Kapal perang <b>paling mewah</b> di dunia."],
    [2.49, 4.79, "Umurnya cuma... <b>DUA PULUH MENIT.</b>"],
    [5.32, 10.09, "Namanya <b>Vasa</b>. Swedia, tahun 1628."],
    [10.09, 16.38, "Dipenuhi <b>64 meriam perunggu</b>, salah satu kapal perang terkuat saat itu."],
    [16.81, 21.26, "Tapi bagian atasnya <b>terlalu tinggi dan berat</b> dibanding lambungnya."],
    [21.63, 27.53, "Saat uji coba, 30 orang berlari bolak-balik di dek... kapalnya <b>HAMPIR TERBALIK.</b>"],
    [27.99, 29.23, "Uji coba <b>dihentikan.</b>"],
    [29.65, 31.93, "Tapi pelayaran perdana... <b>tetap jalan.</b>"],
    [32.29, 33.95, "Tidak ada yang berani <b>bilang ke raja.</b>"],
    [34.33, 38.61, "10 Agustus 1628. <b>Kerumunan besar</b> menonton."],
    [38.94, 44.5, "Angin pertama, kapal miring. Angin kedua, air masuk lewat <b>lubang meriam yang TERBUKA.</b>"],
    [44.88, 48.57, "Vasa tenggelam setelah berlayar sekitar <b>1.300 meter</b>..."],
    [49.01, 50.86, "Sekitar <b>30 orang</b> tewas."],
    [51.21, 57.51, "Plot twist: <b>333 tahun kemudian</b>, Vasa diangkat hampir utuh, dan jadi <b>museum!</b>"],
    [57.88, 60.17, "Kalau kamu awaknya, <b>berani protes ke raja?</b>"],
    [60.52, 63.48, "Karena kapal ini... cuma hidup <b>dua puluh menit.</b>"],
  ];
  function teks(t) {
    const J = JUDUL.find((j) => t >= j[0] && t < j[1]);
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const k = ss(J[0], J[0] + 0.18, t) * (1 - ss(J[1] - 0.2, J[1], t)); judul.style.opacity = k.toFixed(3); judul.style.transform = `scale(${(1.35 - 0.35 * ss(J[0], J[0] + 0.18, t)).toFixed(3)})`; } else judul.style.opacity = "0";
    const S = SUB.find((j) => t >= j[0] && t < j[1]);
    if (S) { if (sub.dataset.k !== S[2]) { sub.dataset.k = S[2]; sub.innerHTML = S[2]; } sub.style.opacity = (ss(S[0], S[0] + 0.1, t) * (1 - ss(S[1] - 0.1, S[1], t))).toFixed(3); } else sub.style.opacity = "0";
    const dk = ss(16.9, 17.3, t) * (1 - ss(21.0, 21.4, t));
    diag.style.opacity = dk.toFixed(3);
    diag.style.transform = `translateX(-50%) scale(${(1.12 - 0.12 * ss(16.9, 17.3, t)).toFixed(3)})`;
    if (dk > 0) {
      const gores = ss(17.0, 18.2, t);                                                       // garis kapal "tergores" seperti digambar
      diag.querySelectorAll(".gr").forEach((g) => { g.style.strokeDashoffset = String(1600 * (1 - gores)); });
      const oleng = ss(18.4, 20.6, t), sudut = Math.sin((t - 18.4) * 3.2) * (3 + oleng * 13);   // makin lama makin miring
      diag.querySelector("#dgKapal").setAttribute("transform", `rotate(${sudut.toFixed(2)} 214 238)`);
      diag.querySelector("#dgJarum").setAttribute("transform", `rotate(${(sudut * 3).toFixed(1)})`);
      const den = 1 + 0.18 * Math.max(0, Math.sin(t * 9));
      diag.querySelector("#dgCog").setAttribute("transform", `translate(210 150) scale(${den.toFixed(3)}) translate(-210 -150)`);
      diag.querySelector("#dgMeriam").style.opacity = ss(18.0, 18.4, t).toFixed(3);
      diag.querySelector("#dgBalik").setAttribute("opacity", ss(19.6, 20.0, t).toFixed(3));
      const o = (t * 40) % 70; diag.querySelector("#dgOmbak").setAttribute("transform", `translate(${-o.toFixed(1)} 0)`);
    }
    const pm = ss(49.0, 49.4, t) * (1 - ss(50.8, 51.1, t)); petaCv.style.opacity = pm.toFixed(3); if (pm > 0) gambarPeta(ss(49.0, 50.6, t));
    const kk = ss(51.1, 51.4, t) * (1 - ss(53.2, 53.5, t)); kal.style.opacity = kk.toFixed(3);
    if (kk > 0) kal.querySelector("span").textContent = String(Math.round(lerp(1628, 1961, Math.pow(ss(51.3, 53.0, t), 1.4))));
    tint.style.opacity = (t >= 51.0 && t < 53.4 ? 1 : 0).toFixed(2);
    // kilat dentum meriam salam & stempel
    let f = 0; [35.2, 35.7, 36.2, 33.0].forEach((d) => { const u = t - d; if (u >= 0 && u < 0.1) f = Math.max(f, 0.35 * (1 - u / 0.1)); }); kilat.style.opacity = f.toFixed(3);
  }
  function gambarPeta(u) {
    const c = petaCv.getContext("2d"), W = 260;
    c.fillStyle = "#7fb6d6"; c.fillRect(0, 0, W, W);
    c.fillStyle = "#8aa86a"; c.fillRect(0, 0, W, 70); c.fillRect(0, 200, W, 60);
    c.fillStyle = "#b04a32"; for (let i = 0; i < 8; i++) c.fillRect(10 + i * 30, 40, 20, 26);
    const x0 = 40, y0 = 110, x1 = 220, y1 = 140;
    c.setLineDash([8, 6]); c.strokeStyle = "#c0161a"; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, u), lerp(y0, y1, u)); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#c0161a"; c.beginPath(); c.arc(lerp(x0, x1, u), lerp(y0, y1, u), 7, 0, P * 2); c.fill();
    c.fillStyle = "#fff"; c.strokeStyle = "#000"; c.lineWidth = 6; c.font = "900 40px Impact, Arial Black"; c.textAlign = "center";
    const tx = `${Math.round(u * 1300).toLocaleString("id-ID")} M`; c.strokeText(tx, 130, 190); c.fillText(tx, 130, 190); c.textAlign = "left";
    c.fillStyle = "#111"; c.font = "bold 15px Arial"; c.fillText("STOCKHOLM", 80, 24);
  }

  // ================= UPDATE =================
  function update(t) {
    t = cl(t, 0, DUR);
    const ks = keadaan(t);
    vasa.position.copy(ks.p); vasa.rotation.y = ks.yaw; lambung.rotation.x = ks.roll;
    vasa.visible = ks.tempat !== "kantor";
    layar.forEach((l) => (l.visible = ks.layar));
    bendera.visible = benderaTiang.visible = ks.layar;
    for (let i = 0; i < bPos.count; i++) { const x = bX[i]; bPos.setZ(i, Math.sin(x * 2.4 + t * 6) * 0.18 * (1.6 - x)); } bPos.needsUpdate = true;
    // langit & lingkungan per lokasi
    const bawahAir = ks.tempat === "dasar", diMuseum = ks.tempat === "museum";
    const angin = ss(38.7, 39.2, t) * (1 - ss(44.7, 46, t));
    if (bawahAir) { scene.fog.color.set(0x2e4a40); scene.fog.near = 2; scene.fog.far = 70; skyU.top.value.set(0x1d3a33); skyU.hor.value.set(0x2e4a40); hemi.intensity = 0.55; sun.intensity = 0.4; }
    else if (diMuseum) { scene.fog.color.set(0x101014); scene.fog.near = 60; scene.fog.far = 220; skyU.top.value.set(0x050508); skyU.hor.value.set(0x0c0c10); hemi.intensity = 0.35; sun.intensity = 0.0; }
    else { scene.fog.color.set(0xcfe2f2); scene.fog.near = 160; scene.fog.far = 900; skyU.top.value.set(t >= 44.7 && t < 51 ? 0x55779a : 0x2f78d0); skyU.hor.value.set(0xd4e8f7); hemi.intensity = 0.55; sun.intensity = 1.7; }
    updateAir(t, angin);
    // tutup lubang meriam: terbuka saat pamer meriam & pelayaran (salam); dek bawah terbuka -> air masuk
    tutup.forEach((q) => { const buka = (t >= 5.3 && t < 16.6) || (t >= 34.2 && t < 51) || t >= 55.4 ? 1 : 0; q.engsel.rotation.x = q.s * (-1.25 * buka); });
    // singa: mata bergerak, kaget saat miring
    const kaget = t >= 38.9 && t < 51; mataSinga.forEach((m) => m.scale.setScalar(kaget ? 1.6 : 1)); mulutSinga.scale.set(kaget ? 1.6 : 1, kaget ? 1.8 : 0.6, 1);
    // tokoh di kapal
    const diKapal = (t >= 16.6 && t < 27.8);
    laksamana.obj.visible = diKapal || (t >= 34.2 && t < 44.7);
    laksamana.obj.position.set(6.2, 5.35, 0.6); laksamana.obj.rotation.y = t >= 25.6 && t < 27.8 ? -0.6 : P / 2 + 0.5;
    laksamana.set(t < 25.6 ? { e: "fokus", p: "tangan_pinggang", b: "", bk: "", m: "napas", f: "" } : t < 27.8 ? { e: "takut", p: "tangkis_tangan", b: "", bk: "", m: "getar_marah", f: "keringat" } : { e: "takut", p: "peluk", b: "", bk: "", m: "getar_marah", f: "keringat" });
    kru.forEach((c, i) => {
      c.obj.visible = diKapal || (t >= 38.9 && t < 44.7);
      const lari = t >= 21.6 && t < 25.6, fase = Math.sin((t - 21.6) * 1.3 + i * 0.3);
      c.obj.position.set(-5 + i * 2.6, 5.35, lari ? fase * 2.3 : [-1.6, 1.4, -0.4, 2.0][i]);
      c.obj.rotation.y = lari ? (Math.cos((t - 21.6) * 1.3 + i * 0.3) > 0 ? 0 : P) : P / 2 + (i % 2 ? 0.4 : -0.3);
      c.set(lari ? { e: "girang", p: "idle", b: "", bk: "", m: "lari", f: "" } : t >= 25.6 ? { e: "takut", p: "peluk", b: "", bk: "", m: "getar_marah", f: i % 2 ? "keringat" : "" } : { e: "kalem", p: "tangan_pinggang", b: "", bk: "", m: "napas", f: "" });
    });
    // ruang kantor: pejabat saling pandang berkeringat, surat dibuka, stempel BERANGKAT
    kantor.visible = ks.tempat === "kantor";
    pejabat.forEach((c, i) => { c.obj.position.set(i ? 1.7 : -1.7, 0, 1.3); c.obj.rotation.y = (i ? -1 : 1) * (t < 29.4 ? 0.9 : 0.25); c.set({ e: t < 29.4 ? "takut" : "syok", p: t < 29.4 ? "tutup_mulut" : "garuk_kepala", b: "", bk: "", m: "getar_marah", f: "keringat" }); c.obj.visible = kantor.visible; });
    segel.visible = t < 30.8; surat.rotation.x = 0;
    const us = t - 33.0; stempel.visible = us >= 0; if (us >= 0) { const k = Math.min(1, us / 0.18); stempel.scale.setScalar(1 + 1.4 * (1 - k)); stempel.material.opacity = k; }
    lilin.forEach((l, i) => { const f = 1 + Math.sin(t * 13 + i * 2) * 0.12; l.L.intensity = 1.4 * f; l.api.scale.set(0.25 * f, 0.42 * f, 1); });
    // kerumunan: bersorak (bobbing) -> kaget (tutup mulut)
    const kerumunanKaget = t >= 44.7;
    kerumunan.forEach((k) => { k.m.material.map = kerumunanKaget ? silKaget : silSorak; k.m.position.y = 4.6 + k.lapis * 0.6 + (!kerumunanKaget && t >= 34.2 ? Math.abs(Math.sin(t * 5 + k.i)) * 0.25 : 0); k.m.visible = t >= 34.2 && t < 51; });
    // asap meriam salam (35.2, 35.7, 36.2)
    asapMeriam.forEach((a, i) => { const d0 = [35.2, 35.7, 36.2][i % 3], u = t - d0, on = u > 0 && u < 3; a.s.visible = on; if (!on) return; const x = ks.p.x - 9 + (a.o[0]) * 20; a.s.position.set(x + u * 1.5, ks.p.y + 3.3 + u * 1.2 + a.o[1], ks.p.z - 4 - u * 2); a.s.scale.setScalar(1.2 + u * 2.4); a.s.material.opacity = 0.75 * (1 - u / 3); });
    // garis angin (2 hembusan)
    garisAngin.forEach((g, i) => { const d0 = i % 2 ? 41.3 : 38.9, u = t - d0, on = u > 0 && u < 1.6; g.m.material.opacity = on ? 0.7 * Math.sin(u / 1.6 * P) : 0; if (!on) return; g.m.position.set(ks.p.x - 30 + u * 40 + g.o[0] * 6, 6 + g.o[1] * 16, ks.p.z + 6 + g.o[2] * 8); g.m.lookAt(camera.position); });
    // semburan air masuk lubang meriam dek bawah (sisi kiri yang miring)
    const sm = t >= 42.0 && t < 48.0;
    semburan.forEach((s, i) => { s.s.visible = sm; if (!sm) return; const k = (t * 1.8 + s.o[0]) % 1, x = -9 + Math.floor(s.o[1] * 12) * 1.75; const w = new V(x, 1.6 - k * 0.8, -3.6 + k * 1.2).applyAxisAngle(new V(1, 0, 0), ks.roll).add(ks.p); s.s.position.copy(w); s.s.scale.setScalar(0.5 + k * 1.2); s.s.material.opacity = 0.8 * (1 - k); });
    gelembung.forEach((g, i) => { const on = (t >= 46.5 && t < 49) || (t >= 51 && t < 53.4); g.s.visible = on; if (!on) return; const k = (t * 0.6 + g.o[0]) % 1; g.s.position.set(TENGGELAM_X + (g.o[1] - 0.5) * 20, (t < 51 ? -2 : -26) + k * (t < 51 ? 2 : 18), 4 + (g.o[2] - 0.5) * 10); g.s.scale.setScalar(0.3 + g.o[2] * 0.4); g.s.material.opacity = 0.6 * (1 - k * 0.6); });
    // pengangkatan 1961: ponton & kabel
    const angkat = ks.tempat === "angkat"; ponton.forEach((p) => (p.visible = angkat));
    kabel.forEach((k, i) => { k.visible = angkat; if (!angkat) return; const s = i % 2 ? 1 : -1, x = TENGGELAM_X - 12 + Math.floor(i / 2) * 8, a = new V(x, 2, s * 8), b = new V(x, ks.p.y + 3, 4 + s * 3.4); k.position.copy(a).add(b).multiplyScalar(0.5); k.scale.set(1, a.distanceTo(b), 1); k.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); });
    museum.visible = diMuseum; air.visible = !diMuseum;
    pengunjung.forEach((m, i) => { m.lookAt(camera.position.x, m.getWorldPosition(new V()).y, camera.position.z); });
    // kamera + getaran
    const cm = kam(t, ks);
    const g1 = [35.2, 35.7, 36.2, 33.0].reduce((s, d) => s + (t >= d && t < d + 0.35 ? (1 - (t - d) / 0.35) * 0.25 : 0), 0);
    const g2 = t >= 42.0 && t < 45 ? 0.12 : 0;
    const gg = g1 + g2;
    camera.position.copy(cm.p).add(new V(Math.sin(t * 61) * gg, Math.sin(t * 47) * gg * 0.6, 0)); camera.lookAt(cm.t); camera.fov = cm.f; camera.updateProjectionMatrix();
    sun.position.copy(ks.p).add(new V(-30, 60, 30)); sun.target.position.copy(ks.p);
    [laksamana, ...kru, ...pejabat].forEach((c) => { if (c.obj.visible) c.update(t, 1 / 30); });
    teks(t);
  }

  // ================= PEMUTAR =================
  const audio = document.getElementById("vo-narator"), sfx = document.getElementById("sfx-vasa");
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
  window.VasaAnimation = Object.freeze({ durasi: DUR, update });
})();
