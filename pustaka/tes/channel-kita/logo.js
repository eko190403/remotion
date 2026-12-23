/* LOGO CHANNEL "AKAL SI JONI" — foto bareng sekampung: Joni depan-tengah (telunjuk teracung + bola lampu menyala = "punya akal"),
   Mak Ijah (kiri), Pak Darto (kanan, bertolak pinggang sombong), Pak RT + warga di baris belakang. Latar sinar kuning (CSS).
   Tambahkan ?pratinjau di URL untuk melihat potongan lingkaran YouTube. window.LogoJoni.render() untuk tangkap layar. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z), cl = (x, a, b) => Math.min(b, Math.max(a, x));
  if (location.search.includes("pratinjau")) document.body.classList.add("pratinjau");
  const cv = document.getElementById("c"), box = document.getElementById("logo");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.NoToneMapping;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(30, 1, 0.05, 50);
  scene.add(new T3.HemisphereLight(0xfff6e0, 0xffb060, 0.75));
  const key = new T3.DirectionalLight(0xffffff, 1.35); key.position.set(-1.5, 2.6, 3); scene.add(key);
  const isi = new T3.DirectionalLight(0xffe0b0, 0.6); isi.position.set(2.2, 1.2, 2); scene.add(isi);
  const rim = new T3.DirectionalLight(0xffffff, 1.1); rim.position.set(0.5, 2, -3); scene.add(rim);

  const TAWA = { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.75, pupil: 1, lebar: 1, senyum: 1, buka: 1, gigi: 1, pipi: 0.9 };
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  // [tokoh, x, z, arah, ekspresi, naik (berdiri di undakan supaya wajah baris belakang terlihat)]
  const ATUR = [
    [tk("warga_caping"), -0.98, -1.0, 0.3, "senang", 0.3], [tk("warga_ibu_biru"), 0.98, -1.0, -0.3, TAWA, 0.3],
    [tk("pak_rt"), -0.36, -0.8, 0.1, "senang", 0.3], [tk("warga_peci"), 0.38, -0.85, -0.1, TAWA, 0.3],
    [tk("mak_ijah"), -0.7, -0.15, 0.3, "senang"], [tk("pak_darto"), 0.72, -0.15, -0.3, "licik"],
  ];
  const joni = tk("joni"), darto = ATUR[5][0];
  // bola lampu menyala ("ide!") melayang di atas topi Joni
  const lampu = new T3.Group(); scene.add(lampu);
  { const kaca = new T3.Mesh(new T3.SphereGeometry(0.1, 32, 24), new T3.MeshStandardMaterial({ color: 0xfff4a0, emissive: 0xffd21a, emissiveIntensity: 1.1, roughness: 0.2 })); kaca.position.y = 0.1; lampu.add(kaca);
    const leher = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.065, 0.06, 20), kaca.material); leher.position.y = 0.015; lampu.add(leher);
    const logam = new T3.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.8, roughness: 0.3 });
    for (let i = 0; i < 3; i++) { const c = new T3.Mesh(new T3.CylinderGeometry(0.048, 0.048, 0.022, 20), logam); c.position.y = -0.025 - i * 0.026; lampu.add(c); }
    const uj = new T3.Mesh(new T3.SphereGeometry(0.025, 12, 8), new T3.MeshStandardMaterial({ color: 0x333333 })); uj.position.y = -0.1; lampu.add(uj);
    const cv2 = document.createElement("canvas"); cv2.width = cv2.height = 256; const g = cv2.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.25, "rgba(255,230,90,.7)"); gr.addColorStop(1, "rgba(255,200,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    // sinar pendek di sekeliling lampu
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); }
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(cv2), depthWrite: false, transparent: true })); sp.scale.setScalar(0.56); sp.position.y = 0.1; sp.renderOrder = -1; lampu.add(sp);
    const pl = new T3.PointLight(0xffe070, 0.8, 1.5); pl.position.y = 0.1; lampu.add(pl); }

  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const raih = (k, s, tg, w, bentuk, pole) => { const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(tg, cl(w, 0, 1)), pole); k.tangan(s, "santai", bentuk, w); };

  function render() {
    const t = 2.0;
    camera.position.set(0.12, 1.6, 5.0); camera.lookAt(0, 1.3, -0.3);
    ATUR.forEach(([k, x, z, arah, eks, nk], i) => { Gerak.diam(k, t + i * 0.7, { asal: [x, z], arah }); if (nk) { k.root.position.y += nk; k.root.updateMatrixWorld(true); } k.setEkspresiLangsung(eks); k.lihat(camera.position.clone()); });
    // Pak Darto bertolak pinggang sombong, dagu terangkat
    raih(darto, "R", lok(darto, -0.3, 0.86, 0.04), 1, "genggam", lok(darto, -1.0, 1.0, -0.4)); raih(darto, "L", lok(darto, 0.3, 0.86, 0.04), 1, "genggam", lok(darto, 1.0, 1.0, -0.4));
    darto.J.kepala.rotation.x -= 0.12;
    // Joni: telunjuk teracung ke atas di samping wajah ("aha, punya akal!") 
    Gerak.diam(joni, t, { asal: [0, 0.85], arah: 0.15 }); joni.J.kepala.rotation.z -= 0.08;
    raih(joni, "R", lok(joni, -0.34, 1.36, 0.26), 1, "tunjuk", lok(joni, -0.9, 0.7, -0.1));
    joni.setEkspresiLangsung("licik"); joni.lihat(camera.position.clone());
    [joni, ...ATUR.map((a) => a[0])].forEach((k) => k.update(t, 1 / 30));
    joni.J.tengkorak.updateWorldMatrix(true, false); lampu.position.copy(joni.J.tengkorak.getWorldPosition(v3(0, 0, 0))).add(v3(0.0, 0.62, 0.15)); lampu.rotation.z = 0.12;   // tepat di atas topi
    const s = box.clientWidth; R.setSize(s, s, false); camera.aspect = 1; camera.updateProjectionMatrix();
    R.render(scene, camera);
  }
  addEventListener("resize", render); render();
  window.LogoJoni = { render, update: render };
})();
