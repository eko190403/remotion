/* LAB GERAK #7-9 — AKSI DENGAN ANCANG-ANCANG (Joni): kaget, lompat (di tempat & maju), terpeleset. Gerak sekunder aktif. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 16.5;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const sek = Sekunder.buat(joni), L = Sinematik.lensa;
  const KARTU = [
    { n: "Kaget (take): mengkerut → meledak → gemetar → siaga", t0: 0, f: (u) => Gerak.kaget(joni, u, 0.6), cam: [1.6, 1.2, 2.6], lk: [0, 1.0, 0], mm: 45 },
    { n: "Lompat di tempat — samping", t0: 3, f: (u) => Gerak.lompat(joni, u, 0.4, {}), cam: [3.2, 1.0, 0], lk: [0, 0.95, 0], mm: 40 },
    { n: "Lompat maju — 3/4 depan", t0: 6, f: (u) => Gerak.lompat(joni, u, 0.4, { jarak: 0.55, tinggi: 0.36 }), cam: [2.0, 1.1, 3.0], lk: [0, 0.9, 0.3], mm: 40 },
    { n: "Terpeleset — samping", t0: 9.5, f: (u) => Gerak.terpeleset(joni, u, 0.6), cam: [3.6, 0.95, -0.25], lk: [0, 0.5, -0.3], mm: 38 },
    { n: "Terpeleset — 3/4 depan", t0: 13, f: (u) => Gerak.terpeleset(joni, u, 0.6), cam: [2.1, 1.4, 2.3], lk: [0, 0.35, -0.3], mm: 38 }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  function poseDi(t) { const i = kartu(t); joni.lihat(null); joni.st.kedipManual = null; KARTU[i].f(t - KARTU[i].t0); }
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const K = KARTU[kartu(t)];
    poseDi(t); sek.update(t, poseDi); joni.update(t, 1 / 30);
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0);
    camera.position.fromArray(K.cam); const l = new V().fromArray(K.lk); camera.lookAt(l); camera.fov = L(K.mm); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(l), bukaan: 3 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabAksi = { update, render: update, DUR, joni, KARTU, poseDi };
  update(0.5);
})();
