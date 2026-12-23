/* LAB GERAK #6 — GERAK SEKUNDER (Joni): topi, umpan, ujung celana.
   0 jalan semangat lalu berhenti mendadak (0-5) · 1 menoleh cepat kiri-kanan (5-10) · 2 jalan semangat, kamera rendah: celana (10-15) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 15;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const sek = Sekunder.buat(joni), L = Sinematik.lensa;
  const KARTU = [
    { n: "Berhenti mendadak: topi terdorong maju & bergoyang", t0: 0, e: "kaget" },
    { n: "Menoleh cepat: topi & umpan tertinggal", t0: 5, e: "curiga" },
    { n: "Jalan semangat: ujung celana ikut berayun", t0: 10, e: "senang" }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  function poseDi(t) {
    const i = kartu(t), u = t - KARTU[i].t0;
    if (i === 0) { Gerak.jalanBerhenti(joni, u, { gaya: "semangat", tBerhenti: 1.4, asal: [0, -1.6] }); joni.lihat(null); joni.st.kedipManual = null; }
    else if (i === 1) { Gerak.diam(joni, t, {}); Gerak.menoleh(joni, u, [{ t0: 0.8, yaw: 1.05 }, { t0: 2.1, yaw: -1.05 }, { t0: 3.4, yaw: 0 }]); }
    else { Gerak.jalan(joni, u, { gaya: "semangat", asal: [0, -1.8] }); joni.lihat(null); joni.st.kedipManual = null; }
    joni.tangan("L", "santai"); joni.tangan("R", "santai");
  }
  let cur = -1;
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t), K = KARTU[i];
    if (i !== cur) { cur = i; joni.setEkspresiLangsung(K.e); }
    poseDi(t); sek.update(t, poseDi); joni.update(t, 1 / 30);
    const rp = joni.root.position; let cp, lk, mm;
    if (i === 0) { cp = [rp.x + 2.3, 1.35, rp.z + 0.2]; lk = [rp.x, 1.3, rp.z + 0.2]; mm = 50; }
    else if (i === 1) { cp = [0.5, 1.45, 2.4]; lk = [0, 1.4, 0]; mm = 60; }
    else { cp = [rp.x + 1.1, 0.35, rp.z + 1.3]; lk = [rp.x, 0.5, rp.z]; mm = 35; }
    key.position.set(rp.x + 2.5, 4.2, rp.z + 3.2); key.target.position.copy(rp);
    camera.position.fromArray(cp); const l = new V().fromArray(lk); camera.lookAt(l); camera.fov = L(mm); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(l), bukaan: 3 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabSekunder = { update, render: update, DUR, joni, sek, poseDi };
  update(0.5);
})();
