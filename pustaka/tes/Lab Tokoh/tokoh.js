/* LAB TOKOH — tokoh seri Joni di rig 3D: barisan 4 angle, close-up wajah, uji jalan bersama (skala langkah per panjang kaki). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 9;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const NAMA = ["mak_ijah", "joni", "pak_rt", "pak_darto"], X = [-1.35, -0.45, 0.45, 1.4];
  const T = NAMA.map((n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; });
  const L = Sinematik.lensa;
  const KARTU = [
    { n: "Barisan — depan", p: [0, 1.15, 5.6], l: [0, 0.95, 0], mm: 35 },
    { n: "Barisan — 3/4", p: [3.6, 1.3, 4.4], l: [0, 0.9, 0], mm: 35 },
    { n: "Barisan — samping", p: [5.8, 1.1, 0.4], l: [0, 0.9, 0], mm: 30 },
    { n: "Barisan — belakang 3/4", p: [-3.2, 1.5, -4.4], l: [0, 0.95, 0], mm: 35 },
    { n: "Wajah: Mak Ijah", p: [-1.2, 1.32, 1.45], l: [-1.35, 1.28, 0], mm: 70, e: "senang", i: 0 },
    { n: "Wajah: Pak RT", p: [0.6, 1.5, 1.5], l: [0.45, 1.42, 0], mm: 70, e: "curiga", i: 2 },
    { n: "Wajah: Pak Darto", p: [1.55, 1.42, 1.5], l: [1.4, 1.36, 0], mm: 70, e: "licik", i: 3 },
    { n: "Jalan bersama (langkah menyesuaikan panjang kaki)", p: [4.2, 1.2, 2.6], l: [0, 0.85, 0.9], mm: 35, jalan: true }
  ];
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = Math.min(KARTU.length - 1, Math.floor(t)), K = KARTU[i], u = t - i;
    T.forEach((k, j) => {
      if (K.jalan) Gerak.jalan(k, u + 0.3, { asal: [X[j], -0.6] }); else Gerak.diam(k, t + j * 0.7, { asal: [X[j], 0] });
      k.tangan("L", "santai"); k.tangan("R", "santai"); k.setEkspresiLangsung(K.i === j ? K.e : "kalem");
      k.lihat(K.i === j ? camera.position.clone() : null); k.update(t, 1 / 30);
    });
    camera.position.fromArray(K.p); const l = new V().fromArray(K.l); camera.lookAt(l); camera.fov = L(K.mm); camera.updateProjectionMatrix();
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0); Object.assign(key.shadow.camera, { left: -3, right: 3 }); key.shadow.camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(l), bukaan: K.mm > 60 ? 5 : 2 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabTokoh = { update, render: update, DUR, T };
  update(0.5);
})();
