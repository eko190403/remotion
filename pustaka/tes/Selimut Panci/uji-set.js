/* UJI SET kos "Selimut Panci": update(t) → sudut ke-floor(t).
   0 luar kos siang · 1 HOOK CU panci berselimut di kasur · 2 kamar lebar (dia + panci) · 3 dapur: tabung berlabel · 4 Riko masak, api besar
   5 CU kompor + api · 6 panci di kardus + handuk · 7 selimut setengah menutup · 8 dia & tabung · 9 agen gas di gerbang
   10 selimut dibuka: nasi pulen + uap · 11 lorong: semua panci berselimut · 12 lapak agen jual selimut · 13 jajaran 4 tokoh */
(() => {
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z), P = Math.PI;
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700); const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene); const S = Sinematik(R, scene, camera, { bloom: 0.35, ambang: 1.3, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.2, grain: 0.02, aberasi: 0, kontras: 1.04, saturasi: 1.0 });
  const ISI = new T3.DirectionalLight(0xffffff, 0.5); scene.add(ISI, ISI.target);
  const K = SetKampung.kos(scene, v3(0, 0, 0)), PR = Properti;
  // panci utama + selimut + kardus + handuk + bantal kecil (di atas kasur kamar 2)
  const panci = PR.panciNasi(); scene.add(panci);
  const sel = PR.selimutPanci({ lebar: 0.95 }); scene.add(sel);
  const kardus = PR.kardusTerbuka({ lebar: 0.4, tinggi: 0.26, dalam: 0.36 }); scene.add(kardus);
  const handuk = PR.handukBungkus(); scene.add(handuk);
  const bantalKecil = PR.bantal(); bantalKecil.scale.setScalar(0.42); scene.add(bantalKecil);
  const uap = PR.uapSembur(scene, { n: 34 });
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const dia = tk("anak_kos"), riko = tk("riko"), bukos = tk("bu_kos"), agen = tk("agen_gas");
  let KAM = v3(); const hadap = (x, z, sudut) => Math.atan2(KAM.x - x, KAM.z - z) + (sudut || 0);
  const berdiri = (k, t, x, z, arah) => { k.root.visible = true; if (arah && arah.isVector3) arah = hadap(x, z, arah.x); Gerak.diam(k, t, { asal: [x, z], arah }); k.root.updateMatrixWorld(true); };
  const KS = K.titik.kasur;

  function tata(i, t) {
    [dia, riko, bukos, agen].forEach((k) => (k.root.visible = false));
    [panci, sel, kardus, handuk, bantalKecil].forEach((o) => (o.visible = false)); kardus.userData.setLipat(0); uap.update(t, v3(0, -9, 0), 0, 0);
    K.setPotong(false); K.setJualSelimut(false); K.setLorongPanci(false); K.setCoret(0); K.kompor.forEach((k) => k.userData.setApi(0)); panci.userData.setTutup(0); panci.userData.setIsi(1);
    const taruhPanci = (p) => { panci.visible = true; panci.position.copy(p); };
    const selimuti = (p, s, bentuk) => { sel.visible = true; sel.position.set(0, 0, 0); sel.userData.set(s, p, bentuk || { r: 0.15, h: 0.18 }); };
    switch (i) {
      case 0: berdiri(riko, t, 1.5, 1.0, 0.3); return [v3(-6.5, 1.7, 11.5), v3(0.5, 1.5, 0), 26, "pagi"];
      case 1: K.setPotong(true); taruhPanci(KS); selimuti(KS, 1); bantalKecil.visible = true; bantalKecil.position.set(KS.x - 0.3, KS.y + 0.0, KS.z); bantalKecil.rotation.y = P / 2;
        return [v3(KS.x + 0.35, KS.y + 0.5, KS.z + 0.95), v3(KS.x - 0.05, KS.y + 0.1, KS.z), 40, "pagi"];
      case 2: K.setPotong(true); taruhPanci(KS); selimuti(KS, 1); bantalKecil.visible = true; bantalKecil.position.set(KS.x - 0.24, KS.y + 0.02, KS.z); berdiri(dia, t, KS.x + 0.75, KS.z + 0.55, v3(0.3, 0, 0));
        return [v3(-0.6, 1.35, 2.2), v3(-1.6, 0.6, -1.9), 24, "pagi"];
      case 3: K.setCoret(0); return [v3(7.7, 0.9, -0.7), v3(7.8, 0.45, -2.8), 30, "pagi"];
      case 4: { const kp = K.titik.kompor(1); K.kompor[1].userData.setApi(1); taruhPanci(kp); panci.userData.setTutup(0.0); berdiri(riko, t, kp.x + 0.05, kp.z + 0.62, v3(-2.3, 0, 0)); return [v3(kp.x + 1.3, 1.45, kp.z + 2.2), v3(kp.x, 1.0, kp.z), 28, "pagi"]; }
      case 5: { const kp = K.titik.kompor(2); K.kompor[2].userData.setApi(1); taruhPanci(kp); return [v3(kp.x + 0.35, kp.y + 0.22, kp.z + 0.5), v3(kp.x, kp.y + 0.05, kp.z), 36, "pagi"]; }
      case 6: { K.setPotong(true); const p = KS.clone().add(v3(0.1, 0, 0)); kardus.visible = true; kardus.position.copy(p); taruhPanci(p.clone().add(v3(0, 0.006, 0))); handuk.visible = true; handuk.position.copy(panci.position); handuk.userData.set(1); return [v3(p.x + 0.45, p.y + 0.95, p.z + 0.65), v3(p.x, p.y + 0.12, p.z), 34, "pagi"]; }
      case 7: { K.setPotong(true); const p = KS.clone().add(v3(0.1, 0, 0)); kardus.visible = true; kardus.position.copy(p); kardus.userData.setLipat(1); selimuti(p, 0.8, { r: 0.2, rz: 0.18, h: 0.27, kotak: true }); return [v3(p.x + 0.7, p.y + 0.7, p.z + 0.9), v3(p.x, p.y + 0.15, p.z), 32, "pagi"]; }
      case 8: { const tb = K.titik.tabung(2); tb.updateMatrixWorld(true); const w = tb.getWorldPosition(v3()); berdiri(dia, t, w.x - 0.1, w.z + 0.75, v3(-0.4, 0, 0)); berdiri(riko, t, w.x + 0.9, w.z + 1.2, v3(-0.9, 0, 0)); return [v3(w.x - 0.4, 1.25, w.z + 3.2), v3(w.x + 0.3, 0.75, w.z + 0.4), 30, "senja"]; }
      case 9: { const g = K.titik.gerbang; berdiri(agen, t, g.x, g.z - 0.6, P); return [v3(g.x + 0.8, 1.45, g.z - 3.2), v3(g.x, 1.4, g.z), 34, "pagi"]; }
      case 10: K.setPotong(true); taruhPanci(KS); panci.userData.setTutup(1); selimuti(KS, 0.08); uap.update(t, KS.clone().add(v3(0, 0.15, 0)), 0.35, 1); berdiri(riko, t, KS.x + 0.85, KS.z + 0.25, v3(-0.9, 0, 0));
        return [v3(KS.x + 0.15, KS.y + 0.85, KS.z + 0.95), v3(KS.x, KS.y + 0.18, KS.z), 34, "senja"];
      case 11: K.setLorongPanci(true); berdiri(riko, t, 2.2, 1.2, -0.4); return [v3(10.5, 1.0, 1.0), v3(-2, 0.35, 0.6), 30, "pagi"];
      case 12: { K.setJualSelimut(true); const l = K.titik.lapak; berdiri(agen, t, l.x - 0.9, l.z - 0.6, v3(0, 0, 0)); return [v3(l.x - 0.4, 1.6, l.z - 4.8), v3(l.x - 0.4, 1.1, l.z + 0.8), 28, "pagi"]; }
      default: berdiri(dia, t, -1.05, 3.5, v3()); berdiri(riko, t, -0.35, 3.4, v3()); berdiri(bukos, t, 0.35, 3.4, v3()); berdiri(agen, t, 1.05, 3.5, v3()); return [v3(0, 1.0, 8.2), v3(0, 0.85, 3.4), 34, "pagi"];
    }
  }
  function update(t) {
    const i = Math.max(0, Math.min(13, Math.floor(t))); KAM = tata(i, t)[0]; const [p, l, mm, wkt] = tata(i, t);
    W.set(wkt, v3(0, 0, 4)); scene.environment = S.envDariLangit(W.sky);
    camera.position.copy(p); camera.lookAt(l); camera.fov = Sinematik.lensa(mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera); K.update(t);
    ISI.position.copy(p).add(v3(0, 0.6, 0)); ISI.target.position.copy(l); ISI.target.updateMatrixWorld(); ISI.intensity = 0.45;
    S.set({ saturasi: 1.0, kontras: 1.04, suhu: wkt === "senja" ? 0.08 : 0.03, vignette: 0.2, dof: 0, mblur: 0, aberasi: 0 }); S.render(t);
  }
  window.UjiSet = { update, render: update }; update(+(location.hash.slice(1) || 0) + 0.5);
})();
