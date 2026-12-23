/* UJI SET kebun kendi: update(t) → sudut kamera ke-floor(t). 0 wide, 1 pagar dua kebun, 2 kebun Ujang+pompa, 3 bale+dua kendi, 4 sumur dari atas, 5 kios harga, 6 layu vs hijau, 7 kendi berbatu dekat */
(() => {
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z);
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700); const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene); W.set("pagi", v3(0, 0, 0)); const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.1 }); scene.environment = S.envDariLangit(W.sky);
  const ISI = new T3.DirectionalLight(0xffffff, 0.5); scene.add(ISI, ISI.target);
  const K = SetKampung.kebunKendi(scene, v3(0, 0, 0)), Tt = K.titik;
  const VIEW = [
    [v3(0.5, 3.6, 9.5), v3(0.2, 0.6, -1.0), 28, 0],
    [v3(0.0, 1.3, 3.6), v3(0.0, 0.45, -0.2), 35, 0],
    [v3(-1.6, 1.4, 3.6), v3(-3.0, 0.6, 0.9), 35, 0],
    [v3(3.3, 1.1, -0.6), v3(2.9, 0.65, -2.6), 40, 0],
    [v3(6.85, 1.3, -4.0), v3(6.6, 0.3, -4.45), 40, 0.2],
    [v3(-5.6, 1.5, 0.4), v3(-7.5, 1.2, -0.6), 40, 0],
    [v3(0.0, 2.2, 3.4), v3(0.0, 0.3, -0.2), 35, 1],
    [v3(1.6, 0.6, 0.0), v3(1.3, 0.1, -0.9), 40, 0]
  ];
  function update(t) {
    const i = Math.max(0, Math.min(VIEW.length - 1, Math.floor(t))), [p, l, mm, mode] = VIEW[i];
    K.setLayu(i === 6 ? 1 : 0, 0); K.setAirSumur(i === 4 ? 0.1 : 1); K.papanHarga.userData.set(i === 5 ? 120 : 40, i === 5); K.update(t);
    camera.position.copy(p); camera.lookAt(l); camera.fov = Sinematik.lensa(mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    ISI.position.copy(p).add(v3(0, 0.6, 0)); ISI.target.position.copy(l); ISI.target.updateMatrixWorld();
    S.set({ saturasi: 1.1, kontras: 1.05, suhu: i === 6 ? -0.06 : 0.05, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t);
  }
  window.UjiSet = { update, render: update }; update(+(location.hash.slice(1) || 0) + 0.5);
})();
