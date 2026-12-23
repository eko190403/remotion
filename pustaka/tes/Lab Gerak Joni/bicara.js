/* LAB GERAK #10 — BICARA (lip-sync VO asli "Pura-Pura Sakit") + akting per kalimat.
   Joni mengucapkan dialognya sendiri (siapa 0); saat tokoh lain bicara, Joni mendengarkan (lirik, kedip, reaksi kecil).
   Tekan Putar -> audio VO ikut diputar sinkron. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 32.8;
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const sek = Sekunder.buat(joni), L = Sinematik.lensa;
  // dialog (waktu dari timeline konten): siapa 0 Joni, 1 Mak Ijah, 2 Pak RT, 3 kentongan
  const BARIS = [
    { t0: 0.0, t1: 0.98, teks: "Kerja bakti!", siapa: 3 }, { t0: 1.32, t1: 2.29, teks: "Kerja bakti!", siapa: 3 },
    { t0: 2.73, t1: 4.3, teks: "Mak, bilang aku sakit.", siapa: 0, e: "licik" },
    { t0: 4.72, t1: 6.2, teks: "Joni mana? Kerja bakti!", siapa: 2 }, { t0: 6.46, t1: 9.11, teks: "Joni demam, Pak. Parah banget.", siapa: 1 },
    { t0: 9.42, t1: 11.46, teks: "Uhuk... uhuk... aduh...", siapa: 0, e: "sedih" },
    { t0: 11.64, t1: 12.41, teks: "Wah, sayang.", siapa: 2 }, { t0: 12.72, t1: 13.88, teks: "Padahal kerja baktinya...", siapa: 2 },
    { t0: 14.31, t1: 17.1, teks: "...diganti makan-makan gratis.", siapa: 2 }, { t0: 17.48, t1: 18.32, teks: "Di rumah Pak Darto.", siapa: 2 },
    { t0: 18.58, t1: 19.58, teks: "Saya sembuh, Pak!", siapa: 0, e: "senang" }, { t0: 22.22, t1: 23.55, teks: "Mana makanannya?", siapa: 0, e: "senang" },
    { t0: 24.31, t1: 26.86, teks: "Yang sakit nggak boleh makan berat, Jon.", siapa: 2 }, { t0: 27.45, t1: 28.21, teks: "Nyangkul aja,", siapa: 2 }, { t0: 28.45, t1: 29.19, teks: "biar keringetan.", siapa: 2 }
  ];
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_PURA });
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.25)) * (1 - ss((t - b) / (r || 0.25)));
  function ekspresiDi(t) {
    if (t < 2.6) return "curiga"; if (t < 4.5) return "licik"; if (t < 9.3) return "curiga"; if (t < 11.6) return "sedih";
    if (t < 14.2) return "curiga"; if (t < 18.4) return "kaget"; if (t < 21.5) return "senang"; if (t < 24.2) return "senang"; if (t < 27.3) return "kaget"; return "sedih";
  }
  function poseDi(t) {
    Gerak.diam(joni, t, {}); joni.tangan("L", "santai"); joni.tangan("R", "santai");
    const v = ls.visem(t, 0), en = v ? v.energi : 0;
    // tolehan: dengar kentongan (kanan), bisik ke Mak (kiri), dengar Pak RT (kanan), ke kamera saat bicara
    Gerak.menoleh(joni, t, [{ t0: 0.2, yaw: -0.6, pitch: -0.05 }, { t0: 2.5, yaw: 0.55, pitch: 0.05 }, { t0: 4.6, yaw: -0.5 }, { t0: 9.3, yaw: 0.0, pitch: 0.1 },
      { t0: 11.6, yaw: -0.45 }, { t0: 14.4, yaw: -0.7, pitch: -0.08 }, { t0: 18.4, yaw: 0.0, pitch: -0.05 }, { t0: 22.0, yaw: 0.35 }, { t0: 22.9, yaw: -0.35 }, { t0: 24.3, yaw: -0.5 }, { t0: 29.4, yaw: 0, pitch: 0.05 }]);
    // penekanan: kepala mengangguk kecil mengikuti energi suku kata
    joni.J.kepala.rotation.x += en * 0.07;
    // akting per kalimat
    const bisik = jendela(t, 2.55, 4.4), batuk = jendela(t, 9.3, 11.6, 0.2), sembuh = jendela(t, 18.45, 21.3, 0.15), mana = jendela(t, 22.05, 23.9);
    if (bisik > 0) { joni.ik("tanganL", new V(0.19, 1.25, 0.26).lerp(new V(0.2, 0.62, 0.03), 1 - bisik), new V(1.2, -0.3, -0.4)); joni.tangan("L", "santai", "buka", bisik); joni.J.perut.rotation.z += 0.08 * bisik; joni.J.kepala.rotation.z += 0.12 * bisik; }
    if (batuk > 0) { const j = Math.max(0, Math.sin((t - 9.42) * P / 0.5)) ** 6 * (t < 11.0 ? 1 : 0);   // sentakan tiap "uhuk"
      joni.ik("tanganR", new V(-0.1, 1.2, 0.22).lerp(new V(-0.2, 0.62, 0.03), 1 - batuk), new V(-1.2, -0.3, -0.4)); joni.tangan("R", "santai", "kepal", batuk);
      joni.J.perut.rotation.x += (0.12 + j * 0.18) * batuk; joni.J.kepala.rotation.x += j * 0.15 * batuk; joni.J.pinggul.position.y -= 0.02 * batuk; }
    if (sembuh > 0) { const k = ss((t - 18.45) / 0.18); joni.ik("tanganR", new V(-0.2, 0.62, 0.03).lerp(new V(-0.42, 1.62, 0.2), k * sembuh), new V(-1.5, -0.2, -0.6)); joni.tangan("R", "santai", "kepal", sembuh); joni.J.dada.rotation.x -= 0.1 * sembuh; }
    if (mana > 0) { for (const [s, sx] of [["L", 1], ["R", -1]]) { joni.ik("tangan" + s, new V(sx * 0.2, 0.62, 0.03).lerp(new V(sx * 0.33, 0.98, 0.28), mana), new V(sx * 1.2, -0.5, -0.8)); joni.tangan(s, "santai", "buka", mana); } }
    joni.st.visem = v; joni.setEkspresiLangsung(ekspresiDi(t));
  }
  const vo = document.getElementById("vo");
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t));
    poseDi(t); sek.update(t, poseDi); joni.update(t, 1 / 30);
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0);
    camera.position.set(0.28, 1.42, 2.2); const l = new V(-0.02, 1.25, 0); camera.lookAt(l); camera.fov = L(58); camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(l), bukaan: 4 }); S.render(t);
    const b = BARIS.find((x) => t >= x.t0 && t < x.t1); document.getElementById("time").textContent = t.toFixed(1) + (b ? " · " + ["Joni", "Mak Ijah", "Pak RT", "kentongan"][b.siapa] + ": " + b.teks : "");
  }
  let main = false, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => { tm = +seek.value; vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.LabBicara = { update, render: update, DUR, joni, ls };
  update(3.2);
})();
