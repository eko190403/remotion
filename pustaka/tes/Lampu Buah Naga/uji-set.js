/* UJI SET kebun buah naga: update(t) → sudut ke-floor(t).
   0 malam wide (40 lampu, bunga mekar) · 1 malam dari jalan/pagar (tempat Bu Sanggul mengintip) · 2 malam dekat tiang: bunga mekar di bawah bohlam
   3 malam kurungan ayam + serangga · 4 pagi: tanah bawah lampu penuh serangga, ayam rebutan · 5 siang musim hujan: semua kebun berbuah, lapak penuh
   6 siang kemarau: kebun tetangga kosong vs kebun Pak Wiryo berbuah · 7 lapak + timbangan dekat · 8 senja 30 lampu baru menyala · 9 malam tinggi (kebun bercahaya, tetangga gelap) */
(() => {
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z);
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700); const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene); const S = Sinematik(R, scene, camera, { bloom: 0.5, ambang: 1.2, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.05 });
  const ISI = new T3.DirectionalLight(0xffffff, 0.5); scene.add(ISI, ISI.target);
  const K = SetKampung.kebunNaga(scene, v3(0, 0, 0));
  const VIEW = [
    // [posisi, target, mm, waktu, lampu, {tanaman}, {tetangga}, serangga, jatuh, lapak]
    [v3(-2.2, 2.6, 5.8), v3(3.0, 1.4, -6), 24, "malam", 40, { mekar: 1 }, {}, 1, 0, 0.2],
    [v3(1.3, 1.3, 1.9), v3(2.2, 1.6, -4), 28, "malam", 30, { kuncup: 0.6 }, {}, 1, 0, 0.2],
    [v3(2.25, 1.45, 0.05), v3(1.75, 1.3, -0.75), 45, "malam", 40, { mekar: 1 }, {}, 1, 0, 0.2],
    [v3(2.4, 0.9, 0.8), v3(1.75, 0.6, -1.0), 35, "malam", 40, { kuncup: 0.5 }, {}, 1, 0.4, 0.2],
    [v3(2.4, 0.9, 0.8), v3(1.75, 0.2, -0.9), 35, "pagi", 0, { kuncup: 0.5 }, {}, 0, 1, 0.2],
    [v3(-1.5, 2.4, 6.5), v3(-0.5, 1.0, -3), 26, "pagi", 0, { buah: 1 }, { buah: 1 }, 0, 0, 1],
    [v3(-1.2, 2.0, 2.6), v3(-1.0, 1.2, -4), 26, "pagi", 0, { buah: 1 }, {}, 0, 0, 0],
    [v3(-3.6, 1.6, 3.2), v3(-4.2, 0.9, 4.6), 32, "pagi", 0, { buah: 1 }, {}, 0, 0, 1],
    [v3(-2.0, 1.8, 5.5), v3(2.5, 1.5, -5), 26, "senja", 30, {}, {}, 0.5, 0, 0.2],
    [v3(-7.0, 7.5, 8.0), v3(1.0, 0.5, -6), 26, "malam", 40, { mekar: 1 }, {}, 1, 0, 0.2]
  ];
  function update(t) {
    const i = Math.max(0, Math.min(VIEW.length - 1, Math.floor(t))); let [p, l, mm, wkt, nl, tan, tet, se, ja, lap] = VIEW[i];
    if (+location.hash.slice(1) === 10 || t >= 10) { K.setLapak(1); const kr = K.keranjang[1]; kr.updateMatrixWorld(true); const c = kr.localToWorld(new V(0, 0.12, 0)); l = c; p = c.clone().add(v3(0.0, 0.32, -0.38)); mm = 40; wkt = "pagi"; nl = 0; lap = 1; }
    if (i === 2) { K.setTanaman(tan); const b = K.tiang[1].userData.bunga[1]; b.updateMatrixWorld(true); const c = b.localToWorld(new V(0, 0.16, 0)), up = new V(0, 1, 0).applyQuaternion(b.getWorldQuaternion(new T3.Quaternion())); l = c; p = c.clone().addScaledVector(up, 0.55).add(v3(0, 0.12, 0)); }
    W.set(wkt, v3(2, 0, -4)); scene.environment = S.envDariLangit(W.sky);
    K.setMalam(wkt === "malam" ? 1 : 0); K.setLampu(nl, 1); K.setTanaman(tan); K.setTetangga(tet); K.setSerangga(se, ja); K.setLapak(lap); K.update(t);
    camera.position.copy(p); camera.lookAt(l); camera.fov = Sinematik.lensa(mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    ISI.position.copy(p).add(v3(0, 0.6, 0)); ISI.target.position.copy(l); ISI.target.updateMatrixWorld(); ISI.intensity = wkt === "malam" ? 0.12 : 0.5;
    S.set({ saturasi: 1.05, kontras: 1.05, suhu: wkt === "malam" ? -0.04 : 0.05, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t);
  }
  window.UjiSet = { update, render: update }; update(+(location.hash.slice(1) || 0) + 0.5);
})();
