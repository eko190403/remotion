/* LAB DUEL AFTERGLOW — pasangan aksi ↔ reaksi duel atap (gerak-afterglow3d-c.js). Sena di z=+0.75 menghadap -z, Garda di z=-0.75 menghadap +z. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, GA = GerakAksi;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const sena = A.buat("sena"), garda = A.buat("garda"); scene.add(sena.root, garda.root);
  A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0); A.sarungTangan(sena, "R", true, 1);
  const OS = { asal: [0, 0.75], arah: P }, OG = { asal: [0, -0.75], arah: 0 };
  // [nama, durasi, gerak Garda, mulai G, gerak Sena, mulai S, sudut kamera]
  const SEG = [
    ["1 tinjuLunge ↔ merunduk", 1.0, "tinjuLunge", 0, "merunduk", 0.08, 1.4],
    ["2 tinjuAtas ↔ terhuyung", 1.1, "terhuyung", 0.28, "tinjuAtas", 0, 1.4],
    ["3 tendang ↔ tangkisSeret", 1.2, "tendang", 0, "tangkisSeret", 0.15, 1.5],
    ["4 aduTinju", 1.0, "aduTinju", 0, "aduTinju", 0, 1.57],
    ["5 sikut ↔ terpukulKepala", 1.0, "sikut", 0, "terpukulKepala", 0.32, 1.2],
    ["6 dibanting ↔ tangkapBanting", 1.5, "dibanting", 0, "tangkapBanting", 0, 1.5],
    ["7 bangkitCepat", 1.1, "bangkitCepat", 0, null, 0, 1.5],
  ];
  let DUR = 0; SEG.forEach((s) => { s.t0 = DUR; DUR += s[1]; });
  function update(t) {
    t = Math.min(Math.max(t, 0), DUR - 0.001); let s = SEG[0]; for (const x of SEG) if (t >= x.t0) s = x; const u = t - s.t0;
    const oG = Object.assign({}, OG, s[2] === "dibanting" || s[2] === "bangkitCepat" ? { asal: [0, -0.75] } : {});
    GA.main(garda, s[2], Math.max(0, u - s[3]), oG);
    if (s[4]) { sena.root.visible = true; GA.main(sena, s[4], Math.max(0, u - s[5]), OS); } else sena.root.visible = false;
    for (const k of [sena, garda]) if (k.root.visible) { k.lihat(null); k.update(t, 1 / 30); }
    const c = new V(0, 1.0, 0), sd = s[6], d = 4.6;
    camera.position.set(Math.sin(sd) * d, 1.25, Math.cos(sd) * d); camera.lookAt(c); camera.fov = L(32); camera.updateProjectionMatrix();
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.5 }); key.shadow.camera.updateProjectionMatrix();
    S.render(t); const el = document.getElementById("time"); if (el) el.textContent = t.toFixed(2) + " · " + s[0] + " " + u.toFixed(2);
  }
  let main = false, tA = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; tA = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - tA) % DUR; seek.value = tm; update(tm); } })();
  window.LabDuel = { update, render: update, DUR, SEG };
  update(0.3);
})();
