/* LAB KILAS BALIK AFTERGLOW — 3 lukisan: (1) gardu, Garda muda menangkup inti putih + anak di belakang, (2) tangan anak di ujung jas, (3) jas hangus. Filter lukisan di atas Sinematik. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, KA = KilasAfterglow, L = Sinematik.lensa;
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.05, 100);
  scene.background = new T3.Color(0.05, 0.035, 0.025);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();
  const S = Sinematik(R, scene, camera, { bloom: 0.55, ambang: 1.0, ghost: 0, dof: 0, ao: 1, aoRadius: 0.1, aoKuat: 0.8, mblur: 0, vignette: 0.2, grain: 0, aberasi: 0, kontras: 1.0, saturasi: 1.0 });
  const PL = KA.pelukis(R);
  const KB = KA.buat(scene);
  const garda = A.buat("garda"), anak = KA.anak(); scene.add(garda.root, anak.root);
  const jas = KA.pasangJas(garda);

  function tapak(k, x, z, yaw, pose) {
    k.pose(pose); k.root.position.set(x, 0, z); k.root.rotation.set(0, yaw, 0); k.root.updateMatrixWorld(true);
    k.root.position.y = -Gerak.titikTerendah(k); k.root.updateMatrixWorld(true);
  }
  const MEMBUNGKUK = { pinggulP: [0, 0, 0], pinggul: [0.12, 0, 0], perut: [0.3, 0, 0], dada: [0.22, 0, 0], leher: [0.02, 0, 0], kepala: [0.15, 0, 0],
    pahaL: [-0.45, 0, 0.12], lututL: [0.55, 0, 0], kakiL: [-0.1, 0, 0], pahaR: [0.3, 0, -0.1], lututR: [0.3, 0, 0], kakiR: [0.05, 0, 0] };
  const ANAK = { pinggulP: [0, 0, 0], perut: [0.06, 0, 0], dada: [0.04, 0, 0], kepala: [0.05, -0.35, 0], pahaL: [-0.12, 0, 0.05], lututL: [0.2, 0, 0], pahaR: [0.1, 0, -0.04], lututR: [0.08, 0, 0], lenganL: [0.25, 0, 0.35], sikuL: [-0.9, 0, 0] };

  function aturTokoh(t, panik) {
    tapak(garda, 0.74, 0.02, -P / 2, MEMBUNGKUK);
    A.lepasTopeng(garda); A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0); A.dial(garda, 1, 1);
    garda.ik("tanganR", new V(0.13, 0.99, -0.1), new V(0.55, 0.65, -0.6)); garda.ik("tanganL", new V(0.13, 0.99, 0.1), new V(0.55, 0.65, 0.6));
    garda.tangan("R", "buka"); garda.tangan("L", "buka");
    garda.setEkspresiLangsung(panik ? A.EKS.tegang : A.EKS.tekad); garda.lihat(panik ? new V(-0.4, 0.95, -0.05) : KB.titik.inti); garda.update(t, 1 / 30);
    garda.root.updateMatrixWorld(true); jas.userData.tegakkan();
    // anak berdiri di belakang Garda, tangan kanan mencengkeram ujung jas
    tapak(anak, 1.0, 0.42, -P / 2 - 0.75, ANAK);
    anak.update(t, 1 / 30); anak.root.updateMatrixWorld(true);
    const bahuA = anak.posisi("bahuR"), raih = bahuA.clone().add(new V(-0.12, -0.24, 0)); let hem = null; for (let s = -1; s <= 0.001; s += 0.1) for (let n = 0; n <= 0.2; n += 0.04) { const q = jas.userData.ujung(s, n); if (!hem || q.distanceTo(raih) < hem.distanceTo(raih)) hem = q; } hem.add(new V(0.03, 0, 0.035)); anak.ik("tanganR", hem, hem.clone().add(new V(0.3, -0.3, 0.2))); anak.tangan("R", { jari: [0.85, 0.9, 0.92, 0.95], jempol: 0.7, sebar: 0 });
    anak.setEkspresiLangsung(A.EKS.tegang); anak.lihat(KB.titik.inti); anak.update(t, 1 / 30);
  }

  const KARTU = [
    { n: "Lukisan 1 (#12): Garda menangkup inti putih, anak di belakang", p: [-1.35, 1.3, 2.0], l: [0.45, 0.85, 0.08], mm: 30 },
    { n: "Lukisan 1 pan (#14a): soket emas KOSONG, inti membengkak", p: [-0.85, 1.12, 0.62], l: [-0.1, 0.95, 0], mm: 50, besar: 0.5, kacau: 0.7 },
    { n: "Lukisan 1 pan (#14b): wajah panik, bekas luka alis kiri", cam: "wajah", mm: 55, besar: 0.6, kacau: 0.8, panik: 1 },
    { n: "Lukisan 1 pan (#14c): anak", cam: "anak", mm: 45, besar: 0.7, kacau: 0.9, panik: 1 },
    { n: "Lukisan 2 (#13): tangan kecil lengan biru mencengkeram ujung jas", cam: "tangan", mm: 55 },
    { n: "#15: layar memutih", p: [-1.35, 1.3, 2.0], l: [0.45, 0.85, 0.08], mm: 30, besar: 1, kacau: 1, putih: 0.7, panik: 1 },
    { n: "Lukisan 3 (#16): ujung jas hangus tanpa tangan", p: [0.45, 0.55, 1.45], l: [0.92, 0.02, 0.72], mm: 40, kosong: 1 }
  ];
  const DUR = KARTU.length;

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = Math.floor(t), C = KARTU[i];
    garda.root.visible = anak.root.visible = !C.kosong;
    if (!C.kosong) aturTokoh(t, C.panik);
    KB.update(t, { intiBesar: C.besar || 0, intiKacau: C.kacau || 0, jasHangus: !!C.kosong });
    KB.inti.visible = !C.kosong;
    let p, l;
    if (C.cam === "wajah") { const h = garda.posisi("kepala").add(new V(0, 0.07, 0)); p = h.clone().add(new V(-0.78, -0.24, 0.45)); l = h.clone().add(new V(-0.08, -0.06, 0)); }
    else if (C.cam === "anak") { const h = anak.posisi("kepala").add(new V(0, 0.02, 0)); p = h.clone().add(new V(-0.75, 0.12, 0.55)); l = h.clone().add(new V(0, -0.12, 0)); }
    else if (C.cam === "tangan") { const h = anak.posisi("tanganR"); p = h.clone().add(new V(-0.16, 0.1, 0.52)); l = h.clone().add(new V(0.0, 0.02, 0)); }
    else { p = new V().fromArray(C.p); l = new V().fromArray(C.l); }
    camera.position.copy(p); camera.lookAt(l); camera.fov = L(C.mm); camera.updateProjectionMatrix();
    S.render(t, PL.target()); PL.render(t, { putih: C.putih || 0, kuas: 7 });
    document.getElementById("time").textContent = t.toFixed(2) + " · " + C.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabKilas = { update, render: update, DUR, _anak: anak, _garda: garda, _jas: jas };
  update(0.5);
})();
