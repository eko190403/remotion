/* LAB GERAK AFTERGLOW — tiap gerak aksi diputar berurutan; kamera samping 3/4 mengikuti tokoh. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, GA = GerakAksi;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const sena = A.buat("sena"), garda = A.buat("garda"); scene.add(sena.root, garda.root);
  A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0);
  const K = A.kapsul(); const tel = sena.J.tanganR.getObjectByName("telapakR"); tel.add(K.grup); K.grup.position.set(0, -0.075, 0.045); K.grup.rotation.set(0, 0, P / 2);
  const SEG = [
    { n: "Sena — lari", k: sena, g: "lari", dur: 1.12, sisi: 1 },
    { n: "Sena — lompat jauh", k: sena, g: "lompatJauh", sisi: 1 },
    { n: "Sena — meluncur", k: sena, g: "meluncur", sisi: 1 },
    { n: "Sena — kombo 3 pukulan", k: sena, g: "kombo", sisi: 1, kapsulLepas: true },
    { n: "Sena — terlempar", k: sena, g: "terlempar", sisi: 1, kapsulLepas: true },
    { n: "Sena — bangkit & mengepal", k: sena, g: "bangkitKepal", sisi: -1, kapsulLepas: true, sudut: 0.9 },
    { n: "Garda — lari", k: garda, g: "lari", dur: 1.12, sisi: 1 },
    { n: "Garda — hantaman EMP", k: garda, g: "hantamEMP", sisi: 1, sudut: 0.8 },
    { n: "Garda — putar dial", k: garda, g: "putarDial", sisi: 1, sudut: 0.35, dekat: true },
    { n: "Garda — putar dial (close-up)", k: garda, g: "putarDial", closeDial: true },
    { n: "Garda — terkam", k: garda, g: "terkam", sisi: 1 }
  ];
  let t0 = 0; SEG.forEach((s) => { s.dur = s.dur || GA.DEF[s.g].dur; s.t0 = t0; t0 += s.dur + 0.3; }); const DUR = t0;

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t));
    let s = SEG[0]; for (const x of SEG) if (t >= x.t0) s = x;
    const u = Math.min(t - s.t0, s.dur), k = s.k;
    sena.root.visible = k === sena; garda.root.visible = k === garda; K.grup.visible = k === sena && !s.kapsulLepas;
    if (s.g === "lari") { GA.lari(k, u, { berat: k === garda ? 1.15 : 1 }); k.tangan("L", "kepal"); k.tangan("R", k === sena ? "genggam" : "kepal"); k.setEkspresiLangsung(A.EKS.tekad); }
    else GA.main(k, s.g, u);
    if (k === garda) A.dial(garda, s.g === "putarDial" ? (garda.root.userData.putaranDial || 0) : 0, s.g === "hantamEMP" ? 0.7 + 0.3 * (garda.root.userData.tinjuLantai || 0) : 1);
    if (k === sena) { A.sarungTangan(sena, "R", s.g === "bangkitKepal" && u > 0.9, s.g === "bangkitKepal" ? Math.min(1, (u - 0.9) / 0.4) : 0); K.update(t, { lampu: 0.6 }); }
    k.lihat(null); k.update(t, 1 / 30);
    // kamera: samping 3/4 mengikuti akar
    if (s.closeDial) { const dl = garda.root.getObjectByName("dial"); dl.updateWorldMatrix(true, false); const p = new V(0, 0.01, 0).applyMatrix4(dl.matrixWorld);
      camera.position.copy(p).add(new V(-0.35, 0.18, 0.62)); camera.lookAt(p); camera.fov = L(55); camera.updateProjectionMatrix();
      S.set({ fokus: camera.position.distanceTo(p), bukaan: 1.5 }); S.render(t); document.getElementById("time").textContent = t.toFixed(2) + " · " + s.n; return; }
    const r = k.root.position, sd = s.sudut || 1.25, d = s.dekat ? 1.9 : 3.6, c = new V(r.x, 0.9, r.z);
    camera.position.set(c.x + Math.sin(sd) * d * s.sisi, 1.15, c.z + Math.cos(sd) * d); camera.lookAt(c.x, s.dekat ? 1.2 : 0.85, c.z); camera.fov = L(s.dekat ? 45 : 32); camera.updateProjectionMatrix();
    key.position.set(r.x + 2.5, 4.2, r.z + 3.2); key.target.position.set(r.x, 0, r.z); Object.assign(key.shadow.camera, { left: -3, right: 3 }); key.shadow.camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(c), bukaan: 1.2 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(2) + " · " + s.n + " " + u.toFixed(2);
  }
  let main = false, tA = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; tA = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - tA) % DUR; seek.value = tm; update(tm); } })();
  window.LabGerakAfterglow = { update, render: update, DUR, SEG };
  update(0.3);
})();
