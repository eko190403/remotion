/* UJI ASET "HUKUM JALAN RAYA" — node cuplik.js "Hukum Jalan Raya/Uji_Set.html" UjiSet <detik> · tiap kartu 2 dtk */
(() => {
  const T3 = THREE, V = T3.Vector3, { scene, camera, S, key } = StudioLab(); camera.far = 400; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 }); key.position.set(5, 9, 7); key.shadow.camera.updateProjectionMatrix();
  const isi = new T3.DirectionalLight(0xfff4e6, 0.8); scene.add(isi, isi.target);
  const m = Properti.mobil(), b = Properti.bus(), j = Rig3D.buat("joni_jaket"), p = Rig3D.buat("bapak_ketiak"), g = Properti.genangan(), c = Properti.cipratan({ arah: new V(1, 0, 0) }); scene.add(m, b, j.root, p.root, g, c);
  // [tampil, posisi kamera, target, mm]
  const K = [[[m], [-3.6, 1.6, 4.6], [0, 0.8, 0], 45], [[m], [3.8, 1.9, -4.4], [0, 0.8, 0], 45], [[m], [-0.1, 1.35, 3.6], [-0.2, 1.15, 0], 45], [[b], [-7, 2.4, 12], [0, 1.5, 0], 45], [[b], [8, 2.6, 11], [0, 1.5, 0], 45], [[b], [0, 2.3, 2.6], [0, 1.9, -3], 24], [[j.root], [0.7, 1.1, 2.9], [0, 0.9, 0], 45], [[j.root], [0.35, 0.5, 0.9], [0, 0.08, 0.03], 45], [[p.root], [1.6, 1.2, 2.9], [0, 1.0, 0], 45], [[g, c], [0.5, 1.4, 4], [0.8, 0.6, 0], 35], [[b], [0.3, 2.2, 7], [-0.3, 1.8, 2], 35]];
  function update(t) { const i = Math.min(K.length - 1, Math.floor(t / 2)), u = t - i * 2, [o, a, q, mm] = K[i]; [m, b, j.root, p.root, g, c].forEach((x) => (x.visible = o.includes(x))); c.userData.update(i === 9 ? u * 0.5 : -1);
    for (const k of [j, p]) { Gerak.diam(k, t, { asal: [0, 0], arah: 0 }); k.update(t, 1 / 30); }
    camera.position.set(...a); camera.lookAt(...q); camera.fov = Sinematik.lensa(mm); camera.updateProjectionMatrix(); isi.position.copy(camera.position); isi.target.position.set(...q); S.set({ dof: 0, mblur: 0, aberasi: 0, saturasi: 1.05 }); S.render(t); }
  window.UjiSet = { update, render: update, DUR: K.length * 2 }; update(0);
})();
