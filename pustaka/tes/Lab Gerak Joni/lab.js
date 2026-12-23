/* LAB GERAK JONI — studio netral untuk meninjau rig 3D Joni.
   Tiap detik = satu "kartu" tinjauan (cuplik di x.5): 0 depan, 1 3/4, 2 samping, 3 belakang, 4-7 ekspresi close-up,
   8 uji melambai (IK tangan), 9 uji jongkok (kaki dikunci IK). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 10;
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 1.0;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.05, 200);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  // ---- studio: siklorama hangat + lantai bergrid (grid = acuan cek kaki meluncur) ----
  const sky = new T3.Mesh(new T3.SphereGeometry(80, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 d;void main(){vec3 a=vec3(.78,.74,.70),b=vec3(.55,.6,.7);gl_FragColor=vec4(mix(a,b,smoothstep(0.,.7,d.y))*1.05,1.);}" }));
  scene.add(sky);
  const lc = document.createElement("canvas"); lc.width = lc.height = 1024; const x = lc.getContext("2d");
  const gr = x.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "#d9d2c8"); gr.addColorStop(1, "#bdb5aa"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = "rgba(90,80,70,.22)"; x.lineWidth = 2; for (let i = 0; i <= 1024; i += 51.2) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(1024, i); x.stroke(); }
  const lt = new T3.CanvasTexture(lc); lt.encoding = T3.sRGBEncoding; lt.anisotropy = 8;
  const lantai = new T3.Mesh(new T3.CircleGeometry(10, 64), new T3.MeshStandardMaterial({ map: lt, roughness: 0.9 })); lantai.rotation.x = -P / 2; lantai.receiveShadow = true; scene.add(lantai);
  // pencahayaan 3 titik: key hangat kiri-atas, rim dingin belakang, fill dari langit
  scene.add(new T3.HemisphereLight(new T3.Color(0.75, 0.8, 0.95), new T3.Color(0.5, 0.42, 0.35), 0.55));
  const key = new T3.DirectionalLight(new T3.Color(1, 0.9, 0.78), 2.4); key.position.set(2.5, 4.2, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -0.5, near: 0.5, far: 12 }); scene.add(key);
  const rim = new T3.DirectionalLight(new T3.Color(0.7, 0.82, 1), 1.3); rim.position.set(-2.5, 3, -3.5); scene.add(rim);
  const fill = new T3.DirectionalLight(new T3.Color(1, 0.95, 0.9), 0.35); fill.position.set(-3, 1.5, 3); scene.add(fill);

  const S = Sinematik(R, scene, camera, { bloom: 0.2, ambang: 1.6, ghost: 0, dof: 1, ao: 1, aoRadius: 0.07, aoKuat: 0.8, mblur: 0, vignette: 0.22, grain: 0.02, kontras: 1.04, saturasi: 1.06 });
  S.envDariLangit(sky);

  // ---- tokoh ----
  const joni = Rig3D.buat("joni", { tungkai: "kulit" }); scene.add(joni.root);

  // ---- kartu tinjauan: kamera (posisi, sasaran, lensa mm) ----
  const L = Sinematik.lensa;
  const KARTU = [
    { n: "Depan", p: [0, 1.0, 4.2], l: [0, 0.9, 0], mm: 50 },
    { n: "3/4 depan", p: [2.9, 1.15, 3.0], l: [0, 0.9, 0], mm: 50 },
    { n: "Samping", p: [4.2, 1.0, 0], l: [0, 0.9, 0], mm: 50 },
    { n: "Belakang 3/4", p: [-2.6, 1.4, -3.2], l: [0, 0.95, 0], mm: 50 },
    { n: "Wajah: kalem", p: [0.4, 1.5, 1.75], l: [0, 1.43, 0], mm: 85, e: "kalem" },
    { n: "Wajah: senang", p: [0.4, 1.5, 1.75], l: [0, 1.43, 0], mm: 85, e: "senang" },
    { n: "Wajah: kaget", p: [0.4, 1.5, 1.75], l: [0, 1.43, 0], mm: 85, e: "kaget" },
    { n: "Wajah: marah", p: [0.4, 1.5, 1.75], l: [0, 1.43, 0], mm: 85, e: "marah" },
    { n: "Uji: melambai", p: [1.6, 1.25, 3.4], l: [0, 1.0, 0], mm: 45, e: "senang" },
    { n: "Uji: jongkok (kaki terkunci)", p: [2.6, 0.75, 2.6], l: [0, 0.6, 0], mm: 45, e: "curiga" }
  ];

  function posekan(k, i, t) {
    k.pose({});
    if (i === 8) {   // melambai: tangan kanan ke atas samping kepala, siku keluar-bawah, telapak bergoyang
      k.pose({ kepala: [0.05, -0.15, -0.1], perut: [0, 0, 0.04], lenganL: [0.05, 0, 0.12], sikuL: [-0.2, 0, 0] });
      k.ik("tanganR", new V(-0.5, 1.46, 0.14), new V(-1.5, 0.3, -0.4));
      k.ratakan("tanganR", 0, 0, P + 0.35 * Math.sin(t * 9));
    } else if (i === 9) {   // jongkok: pinggul turun & mundur, badan condong, kaki dikunci di lantai, tangan di lutut
      k.pose({ pinggulP: [0, -0.3, -0.12], perut: [0.38, 0, 0], dada: [0.12, 0, 0], kepala: [-0.4, 0.2, 0.05] });
      for (const [s, sx] of [["L", 1], ["R", -1]]) { k.ik("kaki" + s, new V(sx * 0.11, 0.07, 0.06), new V(sx * 0.5, 0.6, 2)); k.ratakan("kaki" + s, 0, sx * 0.15, 0); }
      for (const [s, sx] of [["L", 1], ["R", -1]]) { k.root.updateMatrixWorld(true); const lut = k.posisi("lutut" + s); k.ik("tangan" + s, lut.add(new V(sx * 0.02, 0.06, 0.06)), new V(sx * 1.5, 0.8, -1)); }
    }
  }

  let cur = -1;
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = Math.floor(t), K = KARTU[i];
    const k = joni;
    if (i !== cur) { cur = i; k.setEkspresiLangsung(K.e || "kalem"); }
    posekan(k, i, t); k.lihat(i >= 4 && i <= 7 ? new V(K.p[0], K.p[1], K.p[2]) : null); k.update(t, 1 / 30);
    camera.position.fromArray(K.p); camera.lookAt(new V().fromArray(K.l)); camera.fov = L(K.mm); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(new V().fromArray(K.l)), bukaan: K.mm > 70 ? 6 : 3 });
    S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }

  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabJoni = { update, render: update, DUR, joni, S };
  update(0.5);
})();
