/* LAB POSE BERSEDEKAP: detik genap = tokoh (0 Darto, 2 warga, 4 Joni, 6 Wiryo); +0 depan, +0.7 serong, +1.4 samping */
(() => { const V = THREE.Vector3, { scene, camera, S, key } = StudioLab(), N = ["pak_darto", "warga_pemuda", "joni", "pak_wiryo"], K = N.map((n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; });
  function update(t) { const i = Math.min(3, Math.floor(t / 2)), a = Math.floor((t - i * 2) / 0.66); K.forEach((k) => k.root.position.set(0, -50, 0)); const k = K[i]; Gerak.diam(k, t, { asal: [0, 0], arah: 0 }); TanganX.bersedekap(k, 1); k.lihat(null); k.setEkspresiLangsung("licik"); k.update(t, 1 / 30);
    const s = [0, 0.75, -1.35][Math.min(2, a)]; camera.position.set(Math.sin(s) * 1.3, 1.1, Math.cos(s) * 1.3); camera.lookAt(0, 1.0, 0.05); camera.fov = Sinematik.lensa(34); camera.updateProjectionMatrix(); S.set({ dof: 0, mblur: 0 }); S.render(t); }
  window.LabSedekap = { update, render: update, DUR: 8 }; update(0); })();
