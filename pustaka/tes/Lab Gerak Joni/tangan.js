/* LAB GERAK #5 — TANGAN & JARI (Joni).
   0-6: close-up 8 pose tangan (0.75 dtk/pose, transisi halus) · 6-14: gestur seluruh badan (tunjuk, jempol, lambai). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 14;
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const L = Sinematik.lensa, POSE = ["santai", "buka", "kepal", "tunjuk", "jempol", "genggam", "dua", "cubit"];
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); let nama = "";
    Gerak.diam(joni, t, {}); joni.tangan("L", "santai");
    if (t < 6) {   // close-up: tangan kanan di depan dada, telapak menghadap kamera
      const i = Math.min(7, Math.floor(t / 0.75)), u = t - i * 0.75, prev = POSE[Math.max(0, i - 1)];
      joni.ik("tanganR", new V(-0.12, 1.1, 0.32), new V(-1.2, -0.4, -0.6)); joni.ratakan("tanganR", 0, P / 2, P);
      joni.tangan("R", prev, POSE[i], ss(u / 0.25)); nama = "Pose tangan: " + POSE[i];
      joni.lihat(new V(-0.1, 1.16, 0.3)); joni.setEkspresiLangsung("kalem");
      camera.position.set(-0.34, 1.12, 1.1); camera.lookAt(new V(-0.12, 1.13, 0.32)); camera.fov = L(85);
      S.set({ fokus: 0.65, bukaan: 6 });
    } else {
      const u = t - 6;
      if (u < 2.8) {   // menunjuk ke depan-kanan: ancang-ancang kecil (tarik ke dada), lalu lengan memanjang + jari telunjuk
        const k1 = ss((u - 0.2) / 0.25), k2 = ss((u - 0.45) / 0.3);
        const dada = new V(-0.12, 1.08, 0.12), jauh = new V(-0.5, 1.32, 0.42), tg = dada.clone().lerp(jauh, k2);
        if (u < 0.45) tg.copy(new V(-0.16, 0.6, 0.02).lerp(dada, k1));
        joni.ik("tanganR", tg, new V(-1.2, 0.4, -1)); joni.J.tanganR.rotation.set(0.1 * k2, 0, -0.15 * k2);   // telunjuk melanjutkan arah lengan bawah
        joni.tangan("R", "santai", "tunjuk", ss((u - 0.35) / 0.25)); joni.J.kepala.rotation.y -= 0.35 * k2; joni.J.dada.rotation.y -= 0.12 * k2;
        joni.lihat(new V(-2, 1.4, 2)); joni.setEkspresiLangsung(u > 0.4 ? "kaget" : "kalem"); nama = "Gestur: menunjuk (ancang-ancang → tunjuk)";
      } else if (u < 5.3) {   // jempol: tangan naik ke depan dada, acungan jempol dengan sedikit "pop"
        const w = u - 2.8, k = ss(w / 0.35), pop = Math.sin(Math.min(1, Math.max(0, (w - 0.35) / 0.3)) * P) * 0.03;
        joni.ik("tanganR", new V(-0.2, 0.62, 0.03).lerp(new V(-0.17, 1.08 + pop, 0.3), k), new V(-1.2, -0.3, -0.3));
        joni.ratakan("tanganR", -P / 2 * k, 0.3 * k, 0);   // jari ke depan, jempol ke atas
        joni.tangan("R", "santai", "jempol", ss((w - 0.15) / 0.25)); joni.lihat(null); joni.setEkspresiLangsung("senang"); nama = "Gestur: jempol";
      } else {   // lambai: telapak terbuka, pergelangan berayun
        const w = u - 5.3, k = ss(w / 0.35);
        joni.ik("tanganR", new V(-0.2, 0.62, 0.03).lerp(new V(-0.42, 1.42, 0.16), k), new V(-1.5, 0.3, -0.4));
        joni.ratakan("tanganR", 0, P / 2, P + 0.35 * Math.sin(w * 9) * k); joni.tangan("R", "santai", "buka", k);
        joni.lihat(null); joni.setEkspresiLangsung("senang"); nama = "Gestur: melambai";
      }
      camera.position.set(-0.9, 1.25, 2.6); camera.lookAt(new V(-0.15, 1.05, 0)); camera.fov = L(50); S.set({ fokus: 2.7, bukaan: 3 });
    }
    camera.updateProjectionMatrix(); joni.update(t, 1 / 30);
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0);
    S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + nama;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabTangan = { update, render: update, DUR, joni };
  update(0.5);
})();
