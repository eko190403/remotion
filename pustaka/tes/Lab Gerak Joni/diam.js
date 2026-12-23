/* LAB GERAK #2-4 — DIAM BERNAPAS, MENOLEH, BERHENTI (Joni).
   0 diam bernapas (0-6) · 1 menoleh kiri/kanan/ke kamera (6-13) · 2 jalan lalu berhenti, samping (13-20) · 3 jalan lalu berhenti, 3/4 depan (20-26) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 26;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const L = Sinematik.lensa;
  const KARTU = [
    { n: "Diam bernapas", t0: 0, e: "kalem", cam: (rp, u) => [[1.4, 1.15, 2.7 - u * 0.08], [0, 1.0, 0], 50] },
    { n: "Menoleh (mata dulu, kepala menyusul)", t0: 6, e: "curiga", toleh: [{ t0: 1.0, yaw: 0.95 }, { t0: 3.0, yaw: -0.85, pitch: 0.12 }, { t0: 5.0, yaw: 0.3, pitch: -0.1 }],
      cam: (rp, u) => [[0.7, 1.42, 2.7], [0, 1.3, 0], 60] },
    { n: "Jalan lalu berhenti — samping", t0: 13, e: "kalem", stop: 2.5, toleh: [{ t0: 4.6, yaw: 1.2, pitch: -0.05 }],
      cam: (rp, u) => [[rp.x + 3.6, 1.0, rp.z + 0.3], [rp.x, 0.85, rp.z + 0.3], 40] },
    { n: "Jalan lalu berhenti — 3/4 depan", t0: 20, e: "kalem", stop: 2.5, toleh: [{ t0: 4.4, yaw: 0.55, pitch: -0.05 }],
      cam: (rp, u) => [[2.0, 1.25, 2.6], [rp.x, 0.9, rp.z], 40] }
  ];
  let cur = -1;
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); const K = KARTU[i], u = t - K.t0;
    if (i !== cur) { cur = i; joni.setEkspresiLangsung(K.e); }
    if (K.stop != null) Gerak.jalanBerhenti(joni, u, { tBerhenti: K.stop, asal: [0, -1.9] });
    else Gerak.diam(joni, t, {});
    if (K.toleh) Gerak.menoleh(joni, u, K.toleh); else { joni.lihat(null); joni.st.kedipManual = null; }
    joni.update(t, 1 / 30);
    const rp = joni.root.position, [cp, cl, mm] = K.cam(rp, u);
    key.position.set(rp.x + 2.5, 4.2, rp.z + 3.2); key.target.position.copy(rp);
    camera.position.fromArray(cp); const lk = new V().fromArray(cl); camera.lookAt(lk); camera.fov = L(mm); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(lk), bukaan: mm > 60 ? 5 : 3 });
    S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabDiam = { update, render: update, DUR, joni };
  update(0.5);
})();
