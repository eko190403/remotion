/* LAB GERAK #1 — JALAN (Joni). Kartu 4 detik:
   0 santai samping (tracking) · 1 santai 3/4 depan · 2 semangat samping · 3 lesu 3/4 depan · 4 (3 dtk) kamera rendah statis cek tapak */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 19;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const L = Sinematik.lensa;
  // cam: offset kamera relatif posisi tokoh (null = statis di p)
  const KARTU = [
    { n: "Jalan santai — samping", t0: 0, gaya: "santai", cam: [3.4, 0.95, 0], lihat: [0, 0.85, 0], mm: 40, e: "kalem" },
    { n: "Jalan santai — 3/4 depan", t0: 4, gaya: "santai", cam: [2.0, 1.2, 2.9], lihat: [0, 0.9, 0.2], mm: 40, e: "senang" },
    { n: "Jalan semangat — samping", t0: 8, gaya: "semangat", cam: [3.4, 0.95, 0], lihat: [0, 0.85, 0], mm: 40, e: "senang" },
    { n: "Jalan lesu — 3/4 depan", t0: 12, gaya: "lesu", cam: [1.8, 1.25, 2.6], lihat: [0, 0.8, 0.2], mm: 40, e: "sedih" },
    { n: "Cek tapak — kamera rendah statis", t0: 16, gaya: "santai", statis: [1.7, 0.3, 0.2], lihatS: [0, 0.2, -0.5], mm: 35, e: "kalem" }
  ];
  let cur = -1;
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); const K = KARTU[i], tl = t - K.t0;
    if (i !== cur) { cur = i; joni.setEkspresiLangsung(K.e); }
    Gerak.jalan(joni, tl, { gaya: K.gaya, asal: [0, -1.4] }); joni.update(t, 1 / 30);
    const rp = joni.root.position;
    key.position.set(rp.x + 2.5, 4.2, rp.z + 3.2); key.target.position.copy(rp);
    if (K.statis) { camera.position.fromArray(K.statis); camera.lookAt(new V().fromArray(K.lihatS)); }
    else { camera.position.set(rp.x + K.cam[0], K.cam[1], rp.z + K.cam[2]); camera.lookAt(new V(rp.x + K.lihat[0], K.lihat[1], rp.z + K.lihat[2])); }
    camera.fov = L(K.mm); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(K.statis ? new V().fromArray(K.lihatS) : rp.clone().add(new V(0, 0.85, 0))), bukaan: 3 });
    S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabJalan = { update, render: update, DUR, joni };
  update(0.5);
})();
