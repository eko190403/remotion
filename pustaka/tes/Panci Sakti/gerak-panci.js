/* PANCI SAKTI — LAB GERAK. Kartu (detik awal):
   0 Ujang gemetar · 4 Darto menuduh · 8 Wiryo menengahi · 12 Joni taruh panci · 16.5 Mak Ijah sentuh panci · 21 Wiryo pura-pura sentuh
   26 Lima orang angkat telapak · 31 Wiryo menatap telapaknya, menunduk · 35.5 Darto merangkul Ujang, cap tangan · 41.5 Ujang melihat bajunya */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, DUR = 45;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target); const L = Sinematik.lensa;
  const TAKUT = { alis: -0.42, alisT: 0.006, miring: 0, kelopak: 0.1, pupil: 0.75, lebar: 0.5, senyum: -0.6, buka: 0.12, gigi: 1, pipi: 0 };
  const PASRAH = { alis: -0.4, alisT: 0, miring: 0, kelopak: 0.62, pupil: 1, lebar: 0.4, senyum: -0.7, buka: 0, gigi: 0, pipi: 0 };
  const buat = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = buat("joni"), darto = buat("pak_darto"), ijah = buat("mak_ijah"), mbah = buat("mbah_sumi"), ujang = buat("ujang"), wiryo = buat("pak_wiryo");
  const SEMUA = [joni, darto, ijah, mbah, ujang, wiryo], JL = new Map(SEMUA.map((k) => [k, TanganX.jelaga(k)]));
  const cap1 = TanganX.capBadan(ujang, { y: 0.2, sudut: -0.22, putar: -1.2 }), cap2 = TanganX.capBadan(ujang, { y: 0.13, sudut: 0.22, putar: -1.0 });
  const meja = new T3.Group(); scene.add(meja);
  { const m = new T3.MeshStandardMaterial({ color: new T3.Color("#8a5a32").convertSRGBToLinear(), roughness: 0.65 }), b = (w, h, d, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; meja.add(o); };
    b(0.8, 0.05, 0.5, 0, 0.675, 0); for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) b(0.05, 0.65, 0.05, x, 0.325, z); }
  const panci = Properti.panciGosong(); scene.add(panci); const YM = 0.7;
  const KARTU = [["Ujang gemetar", 0], ["Darto menuduh", 4], ["Wiryo menengahi", 8], ["Joni taruh panci", 12], ["Mak Ijah sentuh panci", 16.5], ["Wiryo pura-pura sentuh", 21], ["Lima orang angkat telapak", 26], ["Wiryo menatap telapak, menunduk", 31], ["Darto merangkul, cap tangan", 35.5], ["Ujang melihat bajunya", 41.5]].map(([n, t0]) => ({ n, t0 }));
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  const lok = (k, x, y, z) => k.root.localToWorld(new V(x, y, z)), arahL = (k, x, y, z) => new V(x, y, z).applyQuaternion(k.root.quaternion);
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);
  const SISI = [["L", 1], ["R", -1]];
  // angkat dua telapak ke depan (menghadap kamera), jari ke atas
  function angkatTelapak(k, w, o) {
    o = o || {}; const bY = k.U.pinggul + 0.03 + k.U.bahuY, bX = k.U.bahuX;
    for (const [s, sx] of SISI) { tel(k, s, [sx * (bX + 0.055), bY - 0.06 + (o.y || 0), 0.27], [0, 0, 1], [sx * 0.15, 1, 0], [sx * (bX + 0.4), bY - 0.6, -0.15], w); k.tangan(s, "santai", "buka", w); }
  }
  // tangan kanan di atas panci; jarak = celah telapak ke permukaan jelaga (0 = menempel)
  function raihPanci(k, w, jarak, z, gem) { const y = YM + panci.userData.atas + 0.022 + jarak; tel(k, "R", [-0.03 + (gem || 0), y, z - 0.07], [0, -1, 0], [0.05, 0, 1], [-0.7, 0.55, -0.2], w); k.tangan("R", "santai", "buka", w); }
  function pasangMeja() { meja.visible = panci.visible = true; meja.position.set(0, 0, 0.47); panci.position.set(0, YM, 0.44); }
  let cam = null;
  function poseDi(t) {
    const i = kartu(t), u = t - KARTU[i].t0;
    SEMUA.forEach((k) => { k.lihat(null); k.root.position.set(0, -50, 0); k.st.mulutTambah = 0; k.st.kedipManual = null; JL.get(k).set(0); });
    meja.visible = panci.visible = cap1.visible = cap2.visible = false;
    if (i === 0) {
      Gerak.diam(ujang, t, { asal: [0, 0], arah: 0 }); const J = ujang.J, g = (f, a) => a * (Math.sin(u * f) + 0.5 * Math.sin(u * f * 1.37 + 1));
      J.perut.rotation.x += 0.1; J.dada.rotation.x += 0.08; J.kepala.rotation.x += 0.02; J.kepala.rotation.z += g(31, 0.006); ujang.root.updateMatrixWorld(true);
      for (const [s, sx] of SISI) { tel(ujang, s, [sx * 0.1 + g(43, 0.005), 0.93 + g(37 + sx * 3, 0.007), 0.27], [0, 0.75, 0.65], [-sx * 0.35, 0.3, 1], [sx * 0.6, 0.5, -0.2], ss((u - 0.2) / 0.6)); ujang.tangan(s, "santai", "buka", 0.5 + g(29, 0.1)); }
      ujang.setEkspresiLangsung(TAKUT); ujang.lihat(u < 1.8 ? lok(ujang, 0, 0.9, 0.4) : camera.position);
      cam = u < 2.4 ? { p: new V(0.3, 1.35, 1.75), l: new V(0, 1.12, 0), mm: 32 } : { p: new V(0.12, 1.22, 0.95), l: new V(0, 0.95, 0.28), mm: 40 };
    } else if (i === 1) {
      Gerak.diam(darto, t, { asal: [0, 0], arah: 0.35 }); const w = ss((u - 0.35) / 0.22), b = Gerak.redam ? Gerak.redam(u - 0.5, 16, 5) * 0.03 : 0;
      darto.J.perut.rotation.x += 0.1 * w; darto.J.dada.rotation.y += 0.12 * w; darto.root.updateMatrixWorld(true);
      tel(darto, "R", [-0.1, 1.02 + b, 0.43], [0.6, -0.7, 0], [0.12, 0, 1], [-0.8, 0.7, 0], w); darto.tangan("R", "santai", "tunjuk", w);
      tel(darto, "L", [0.235, 0.72, 0.06], [-1, 0, 0], [-0.1, -0.6, 0.8], [0.9, 0.85, -0.5], w);
      darto.setEkspresiLangsung(u < 0.3 ? "curiga" : "marah"); darto.st.mulutTambah = 0.35 * Math.abs(Math.sin(u * 10)) * env(u, 0.5, 0.6, 2.6, 2.9);
      cam = { p: new V(0.75, 0.85, 2.1), l: new V(0.08, 1.08, 0), mm: 32 };
    } else if (i === 2) {
      Gerak.diam(wiryo, t, { asal: [0, 0], arah: -0.1 }); const w = ss((u - 0.4) / 0.7), tep = Math.sin(u * 4.2) * 0.02 * env(u, 1.1, 1.4, 2.6, 3);
      for (const [s, sx] of SISI) { tel(wiryo, s, [sx * 0.2, 0.9 + tep, 0.3], [0, -0.35, 1], [sx * 0.1, 1, 0.25], [sx * 0.7, 0.5, -0.2], w); wiryo.tangan(s, "santai", "buka", w * 0.8); }
      wiryo.J.kepala.rotation.z += 0.08 * w; wiryo.lihat(camera.position); wiryo.setEkspresiLangsung("kalem"); wiryo.st.mulutTambah = 0.2 * Math.abs(Math.sin(u * 8)) * env(u, 1, 1.2, 2.6, 2.9);
      cam = { p: new V(0.25, 1.2, 1.95), l: new V(0, 1.12, 0), mm: 32 };
    } else if (i === 3) {
      pasangMeja(); Gerak.diam(joni, t, { asal: [0, 0], arah: 0 });
      const turun = ss((u - 0.8) / 1.0), lepas = ss((u - 2.3) / 0.5); joni.J.perut.rotation.x += 0.16 * turun * (1 - lepas * 0.7); joni.root.updateMatrixWorld(true);
      panci.position.set(0, lerp(0.98, YM, turun), lerp(0.36, 0.44, turun));
      for (const [s, sx] of SISI) { const q = panci.userData.kuping[s === "L" ? 1 : 0].clone().add(panci.position);
        TanganX.telapak(joni, s, q.add(new V(sx * 0.03, 0, -0.075)), new V(-sx, 0, 0.1), new V(-sx * 0.25, -0.05, 1), lok(joni, sx * 0.8, 0.6, -0.3), 1 - lepas); joni.tangan(s, "santai", "genggam", (1 - lepas) * 0.7); }
      joni.lihat(u < 2.4 ? panci.position : camera.position); joni.setEkspresiLangsung(u < 2.5 ? "kalem" : "licik");
      cam = { p: new V(0.55, 1.4, 2.15), l: new V(0, 1.0, 0.2), mm: 30 };
    } else if (i === 4) {
      pasangMeja(); Gerak.diam(ijah, t, { asal: [0, 0], arah: 0 });
      const w = ss((u - 0.4) / 0.6), kn = ss((u - 1.5) / 0.35) * (1 - ss((u - 2.6) / 0.4)), tj = ss((u - 2.9) / 0.5);
      ijah.J.perut.rotation.x += 0.15 * kn + 0.06 * w; ijah.J.kepala.rotation.x += 0.05; ijah.root.updateMatrixWorld(true);
      const y0 = YM + panci.userData.atas + 0.142;
      if (tj <= 0) raihPanci(ijah, w, 0.12 * (1 - kn), 0.42, 0.004 * Math.sin(u * 30) * (1 - kn));
      else { tel(ijah, "R", [lerp(-0.03, -0.3, tj), lerp(y0, 0.98, tj), lerp(0.35, 0.28, tj)], [0, tj - 1, tj], [0, tj, 1 - tj], [-0.7, 0.5, -0.2], 1); ijah.tangan("R", "buka"); }
      JL.get(ijah).set(u > 1.8 ? 1 : 0, "R"); ijah.lihat(panci.position.clone().add(new V(0, 0.15, 0))); ijah.setEkspresiLangsung(u < 1.9 ? TAKUT : u < 2.9 ? "kaget" : "kalem");
      cam = { p: new V(1.0, 1.25, 1.95), l: new V(0, 1.0, 0.22), mm: 30 };
    } else if (i === 5) {
      pasangMeja(); Gerak.diam(wiryo, t, { asal: [0, 0], arah: 0 });
      const w = ss((u - 0.4) / 0.7) * (1 - ss((u - 3.6) / 0.5)), dekat = ss((u - 1.1) / 0.8), mundur = ss((u - 1.95) / 0.18), lir = env(u, 2.3, 2.45, 2.85, 3.0) - env(u, 2.95, 3.1, 3.4, 3.55);
      const jr = lerp(lerp(0.2, 0.04, dekat), 0.1, mundur); wiryo.J.perut.rotation.x += 0.1 * w; wiryo.J.kepala.rotation.y += 0.35 * lir; wiryo.root.updateMatrixWorld(true);
      raihPanci(wiryo, w, jr, 0.42, 0.003 * Math.sin(u * 36) * mundur);
      wiryo.lihat(u < 2.3 || u > 3.5 ? panci.position.clone().add(new V(0, 0.15, 0)) : lok(wiryo, 2 * lir, 1.45, 1.5)); wiryo.setEkspresiLangsung(u < 1.95 ? "curiga" : u < 3.5 ? TAKUT : "licik");
      cam = { p: new V(1.0, 1.02, 2.0), l: new V(0, 1.02, 0.22), mm: 30 };
    } else if (i === 6) {
      [[ijah, -1.54], [darto, -0.76], [ujang, 0.02], [mbah, 0.78], [wiryo, 1.54]].forEach(([k, x], j) => {
        Gerak.diam(k, t + j * 0.7, { asal: [x, 0], arah: -x * 0.12 }); angkatTelapak(k, ss((u - 0.4 - j * 0.08) / 0.45)); JL.get(k).set(k === wiryo ? 0 : 1);
        k.setEkspresiLangsung(k === wiryo && u > 1.4 ? TAKUT : "kaget"); k.lihat(u < 1.6 || k === wiryo ? camera.position : wiryo.posisi("kepala")); if (u > 1.6 && k !== wiryo) k.J.kepala.rotation.y += 0.4 * ss((u - 1.6 - j * 0.1) / 0.3); });
      cam = u < 3 ? { p: new V(0, 1.1, 5.1), l: new V(0, 0.9, 0), mm: 22 } : { p: new V(1.42, 1.2, 1.7), l: new V(1.52, 1.12, 0), mm: 30 };
    } else if (i === 7) {
      Gerak.diam(wiryo, t, { asal: [0, 0], arah: 0 }); const w = ss((u - 0.2) / 0.5), tn = ss((u - 2.0) / 1.1), J = wiryo.J;
      J.kepala.rotation.x += 0.06 * w + 0.1 * tn; J.leher.rotation.x += 0.12 * tn; J.dada.rotation.x += 0.12 * tn; J.perut.rotation.x += 0.08 * tn; wiryo.root.updateMatrixWorld(true);
      for (const [s, sx] of SISI) { tel(wiryo, s, [sx * 0.13, 0.9 - 0.05 * tn, 0.29], [0, 0.8, 0.45], [-sx * 0.2, 0.25, 1], [sx * 0.6, 0.5, -0.2], w); wiryo.tangan(s, "santai", "buka", w); }
      wiryo.lihat(lok(wiryo, 0, 0.85, 0.4)); wiryo.setEkspresiLangsung(u < 1.6 ? "kaget" : PASRAH);
      cam = { p: new V(0.35, 1.45, 1.75), l: new V(0, 1.05, 0.05), mm: 32 };
    } else {
      const v = i === 8 ? u : u + 6, dk = ss((v - 0.3) / 0.9), jx = lerp(-0.95, -0.64, dk);
      Gerak.diam(ujang, t, { asal: [0.26, 0], arah: -0.12 }); Gerak.diam(darto, t + 1, { asal: [0.26 + jx, 0.02], arah: lerp(0.6, 0.42, dk) });
      JL.get(darto).set(1); JL.get(ujang).set(1);
      const rk = ss((v - 1.0) / 0.5) * (1 - ss((v - 5.2) / 0.5)), tepuk = ss((v - 1.5) / 0.4) * (1 - ss((v - 4.0) / 0.5)), geser = ss((v - 2.4) / 0.4), tp = Math.abs(Math.cos((v - 2.15) * 3.5));
      ujang.J.perut.rotation.z += 0.03 * rk; ujang.J.perut.rotation.x += 0.02 * tp; darto.root.updateMatrixWorld(true); ujang.root.updateMatrixWorld(true);
      // tangan kiri Darto di bahu dekat Ujang, tangan kanan menepuk dada Ujang
      const bh = ujang.posisi("lenganR").add(new V(0, 0.075, 0)); const pB = bh.add(new V(-0.07, 0.01, 0.02)), dd = ujang.J.perut.localToWorld(new V(lerp(-0.05, 0.01, geser), lerp(0.2, 0.14, geser), 0.14)), pD = dd.add(new V(-0.085, -0.03, 0.03 + 0.09 * (1 - tp)));
      TanganX.telapak(darto, "L", pB.lerp(pD, tepuk), new V(0.1, tepuk - 1, -tepuk), new V(1, 0.3 * tepuk, 0.1), lok(darto, 0.5, 0.5, 0.2), rk); darto.tangan("L", "santai", "buka", rk);
      tel(darto, "R", [-0.09, 0.93, 0.235], [0.1, 0, -1], [1, 0.5, 0.1], [-0.7, 0.5, 0.1], rk); darto.tangan("R", "santai", "buka", rk);
      cap1.visible = v > 2.15; cap2.visible = v > 3.05;
      if (v > 6.1) { ujang.J.kepala.rotation.x += 0.22 * env(v, 6.2, 6.6, 7.9, 8.2); angkatTelapak(ujang, ss((v - 6.1) / 0.5), { y: -0.16 }); }
      ujang.lihat(v < 1.6 ? darto.posisi("kepala") : v > 6.2 && v < 7.9 ? lok(ujang, 0, 0.9, 0.3) : camera.position); darto.lihat(v < 5 ? ujang.posisi("kepala") : camera.position);
      ujang.setEkspresiLangsung(v < 1.2 ? "kaget" : v < 6.2 ? "senang" : v < 7.9 ? "kaget" : "senang"); darto.setEkspresiLangsung(v < 1.4 ? "sedih" : v < 6.3 ? "senang" : "kaget");
      cam = { p: new V(0, 1.22, 2.5), l: new V(-0.1, 1.08, 0), mm: 30 };
    }
  }
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t); poseDi(t); SEMUA.forEach((k) => k.update(t, 1 / 30));
    camera.position.copy(cam.p); camera.lookAt(cam.l); camera.fov = L(cam.mm); camera.updateProjectionMatrix(); key.position.set(cam.l.x + 2.5, 4.2, cam.l.z + 3.2); key.target.position.copy(cam.l);
    S.set({ fokus: cam.p.distanceTo(cam.l), bukaan: 0, dof: 0, mblur: 0 }); S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabPanci = { update, render: update, DUR }; update(1);
})();
