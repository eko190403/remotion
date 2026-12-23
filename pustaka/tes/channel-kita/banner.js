/* BANNER CHANNEL "AKAL SI JONI" (2560x1440) — kampung 3D (set kebun mangga) + rombongan tokoh di kanan area aman,
   Joni depan-tengah dengan telunjuk teracung + bola lampu menyala. Judul & tagline = HTML di kiri area aman.
   ?pratinjau -> garis area aman. window.BannerJoni.render() untuk tangkap layar. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z), cl = (x, a, b) => Math.min(b, Math.max(a, x));
  if (location.search.includes("pratinjau")) document.body.classList.add("pratinjau");
  const cv = document.getElementById("c"), box = document.getElementById("banner");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(48.8, 16 / 9, 0.05, 700); camera.userData.tanpaAman = true;
  const W = Suasana.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.2, grain: 0.0, aberasi: 0, kontras: 1.06, saturasi: 1.15 });
  const K = SetKampung.kebunMangga(scene, v3(0, 0, 0));
  K.papanJoni.visible = true; K.gerbang.rotation.y = -1.5;

  const TAWA = { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 };
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const GX = 2.02, GZ = 0.9;   // pusat rombongan (kanan area aman, di jalan)
  // [tokoh, x, z, arah, ekspresi, naik]
  const ATUR = [
    [tk("warga_caping"), -0.78, -1.0, 0.3, "senang", 0.3], [tk("warga_ibu_biru"), 0.64, -1.0, -0.3, TAWA, 0.3],
    [tk("pak_rt"), -0.28, -0.8, 0.1, "senang", 0.3], [tk("warga_peci"), 0.3, -0.85, -0.1, TAWA, 0.3],
    [tk("mak_ijah"), -0.56, -0.15, 0.3, "senang"], [tk("pak_darto"), 0.44, -0.1, -0.3, "licik"],
  ];
  const joni = tk("joni"), darto = ATUR[5][0];
  // undakan kayu untuk baris belakang
  { const m = new T3.MeshStandardMaterial({ color: new T3.Color("#a8783e").convertSRGBToLinear(), roughness: 0.8 }); const b = new T3.Mesh(new T3.BoxGeometry(2.2, 0.3, 0.55), m); b.position.set(GX, 0.15, GZ - 0.9); b.castShadow = b.receiveShadow = true; scene.add(b); }
  const lampu = new T3.Group(); scene.add(lampu);
  { const kaca = new T3.Mesh(new T3.SphereGeometry(0.1, 32, 24), new T3.MeshStandardMaterial({ color: 0xfff4a0, emissive: 0xffd21a, emissiveIntensity: 2.2, roughness: 0.2 })); kaca.position.y = 0.1; lampu.add(kaca);
    const leher = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.065, 0.06, 20), kaca.material); leher.position.y = 0.015; lampu.add(leher);
    const logam = new T3.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.8, roughness: 0.3 });
    for (let i = 0; i < 3; i++) { const c = new T3.Mesh(new T3.CylinderGeometry(0.048, 0.048, 0.022, 20), logam); c.position.y = -0.025 - i * 0.026; lampu.add(c); }
    const cv2 = document.createElement("canvas"); cv2.width = cv2.height = 256; const g = cv2.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.25, "rgba(255,230,90,.7)"); gr.addColorStop(1, "rgba(255,200,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); }
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv2), depthWrite: false, transparent: true })); sp.scale.setScalar(0.56); sp.position.y = 0.1; lampu.add(sp); }
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const raih = (k, s, tg, w, bentuk, pole) => { const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(tg, cl(w, 0, 1)), pole); k.tangan(s, "santai", bentuk, w); };

  function render() {
    const t = 2.0;
    camera.position.set(0.0, 1.62, GZ + 6.5); camera.lookAt(0.0, 1.6, GZ); camera.fov = 48.8;   // area aman: x ±3,1 m, y 0,6–2,3 m di bidang rombongan
    ATUR.forEach(([k, x, z, arah, eks, nk], i) => { Gerak.diam(k, t + i * 0.7, { asal: [GX + x, GZ + z], arah: arah - 0.12 }); if (nk) { k.root.position.y += nk; k.root.updateMatrixWorld(true); } k.setEkspresiLangsung(eks); k.lihat(camera.position.clone()); });
    raih(darto, "R", lok(darto, -0.3, 0.86, 0.04), 1, "genggam", lok(darto, -1.0, 1.0, -0.4)); raih(darto, "L", lok(darto, 0.3, 0.86, 0.04), 1, "genggam", lok(darto, 1.0, 1.0, -0.4)); darto.J.kepala.rotation.x -= 0.12;
    Gerak.diam(joni, t, { asal: [GX - 0.2, GZ + 0.45], arah: -0.05 }); joni.J.kepala.rotation.z -= 0.08;
    raih(joni, "R", lok(joni, -0.34, 1.36, 0.26), 1, "tunjuk", lok(joni, -0.9, 0.7, -0.1));
    joni.setEkspresiLangsung("licik"); joni.lihat(camera.position.clone());
    [joni, ...ATUR.map((a) => a[0])].forEach((k) => k.update(t, 1 / 30));
    joni.J.tengkorak.updateWorldMatrix(true, false); lampu.position.copy(joni.J.tengkorak.getWorldPosition(v3(0, 0, 0))).add(v3(0.0, 0.62, 0.15)); lampu.rotation.z = 0.12;
    K.update(t);
    const w = box.clientWidth, h = box.clientHeight; R.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    W.set("pagi", v3(0, 0, 0)); scene.environment = S.envDariLangit(W.sky); W.ikutiKamera(camera);
    S.set({ fokus: 8, bukaan: 0, dof: 0, mblur: 0 }); S.P.potong = true; S.render(t);
  }
  addEventListener("resize", render); render();
  window.BannerJoni = { render, update: render };
})();
