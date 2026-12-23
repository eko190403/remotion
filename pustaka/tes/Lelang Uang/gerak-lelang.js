/* LELANG UANG — LAB GERAK. Kartu (detik awal):
   0 Darto menggebrak motor · 5 Joni angkat uang · 9 warga menawar · 14 Joni ketok palu · 19 duel Ijah-Darto · 24 Ijah lemas duduk · 28 Darto tertawa pegang perut · 32 Joni kembalikan uang · 37 warga kabur · 41 Darto lelang motor */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 45;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target); const L = Sinematik.lensa;
  const buat = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = buat("joni"), darto = buat("pak_darto"), ijah = buat("mak_ijah"), mbah = buat("mbah_sumi"), ujang = buat("ujang"), pemuda = buat("warga_pemuda"), ibu = buat("warga_ibu_biru"), topi = buat("warga_topi");
  const SEMUA = [joni, darto, ijah, mbah, ujang, pemuda, ibu, topi];
  const motor = Properti.motorRongsok(), as = Properti.asap(scene), palu = Properti.paluLelang(), alas = Properti.alasPalu(), meja = Properti.meja({ lebar: 1.15, dalam: 0.5, tinggi: 0.72 }), uang = Properti.uang(), kursi = Properti.kursi(); uang.scale.setScalar(1.35);
  const plang = new Map([[darto, [7, "#e8a01a"]], [ijah, [12, "#e0408a"]], [mbah, [3, "#8a5a3a"]], [ujang, [5, "#2a7ad8"]], [pemuda, [9, "#c83a3a"]], [ibu, [8, "#1a9a8a"]], [topi, [4, "#5a9a2a"]]].map(([k, [n, w]]) => [k, Properti.plangNomor(n, { warna: w })]));
  const BENDA = [...plang.values(), motor, palu, alas, meja, uang, kursi]; BENDA.forEach((o) => scene.add(o));
  const lok = (k, x, y, z) => k.root.localToWorld(new V(x, y, z)), arahL = (k, x, y, z) => new V(x, y, z).applyQuaternion(k.root.quaternion);
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);
  const bicara = (k, u, a, b, f) => { k.st.mulutTambah = 0.35 * Math.abs(Math.sin(u * (f || 10))) * env(u, a, a + 0.15, b - 0.15, b); };
  const KARTU = [["Darto menggebrak motor mogok", 0], ["Joni angkat uang", 5], ["Warga menawar", 9], ["Joni ketok palu", 14], ["Duel Ijah-Darto", 19], ["Ijah lemas", 24], ["Darto tertawa", 28], ["Joni kembalikan uang", 32], ["Warga kabur", 37], ["Darto lelang motor", 41]].map(([n, t0]) => ({ n, t0 }));
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  // ---- gerak pakai ulang ----
  // angkat tangan menawar: w 0..1, o.g = goyang semangat
  function tawar(k, w, u, o) {
    o = o || {}; const s = o.s || "R", sx = s === "L" ? 1 : -1, y = k.U.pinggul + 0.03 + k.U.bahuY, T = k.U.lengan[0] + k.U.lengan[1], bX = k.U.bahuX, R = k.U.kepalaR, go = Math.sin(u * 9) * (o.g || 0);
    k.J.perut.rotation.z += sx * -0.05 * w; k.root.updateMatrixWorld(true);
    tel(k, s, [sx * (bX + T * 0.6 + 0.02 * go), y + T * 0.6 + 0.03 * go, T * 0.42], [0, 0, 1], [sx * 0.25 + 0.12 * go, 1, 0.1], [sx * (bX + 0.6), y - 0.4, -0.1], w); k.tangan(s, "santai", o.bentuk || "buka", w);
  }
  // menawar dengan PLANG nomor: w 0 = plang dipegang rendah di samping, 1 = diangkat tinggi di samping kepala; o.g = goyang
  function tawarPlang(k, w, u, o) {
    o = o || {}; const p = plang.get(k), s = o.s || "R", sx = s === "L" ? 1 : -1, y = k.U.pinggul + 0.03 + k.U.bahuY, T = k.U.lengan[0] + k.U.lengan[1], bX = k.U.bahuX, go = Math.sin(u * 9) * (o.g || 0) * w; p.visible = true;
    k.J.perut.rotation.z += sx * -0.05 * w; k.root.updateMatrixWorld(true);
    const lengkung = Math.sin(Math.PI * w) * 0.06, pos = lok(k, sx * lerp(bX + 0.09, bX + T * 0.42, w) + sx * lengkung, lerp(y - T * 0.5, y + T * 0.68 + 0.02 * go, w), lerp(0.3, T * 0.42, w) + lengkung);
    const d = arahL(k, sx * (lerp(0.35, 0.14, w)) + 0.14 * go, 1, lerp(0.35, 0.05, w)).normalize(), z = arahL(k, 0, 0, 1); z.addScaledVector(d, -z.dot(d)).normalize(); const X = new V().crossVectors(d, z);
    k.genggamBatang(s, pos, d, arahL(k, -sx, 0, 0.35), lok(k, sx * (bX + 0.6), y - 0.4, -0.1), 1);
    p.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X, d, z)); p.position.copy(pos).addScaledVector(d, -p.userData.genggam);
  }
  // palu: a = sudut gagang di atas mendatar; titik = muka alas (tokoh menghadap +Z)
  function ketok(k, titik, a) {
    const d = new V(0, Math.sin(a), Math.cos(a)), n = new V(0, Math.cos(a), -Math.sin(a)), X = new V(-1, 0, 0), pv = titik.clone().add(new V(0, 0.085, -0.21)).add(new V(0, 0.2 * Math.sin(a), -0.04 * Math.sin(a)));
    palu.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X, d, n)); palu.position.copy(pv).addScaledVector(d, -0.05);
    k.genggamBatang("R", pv, d, new V(1, 0, 0), lok(k, -0.7, 0.45, -0.25), 1);
  }
  function tertawa(k, t, w, o) {
    Gerak.diam(k, t, o); const h = Math.abs(Math.sin(t * 9.5)); k.J.perut.rotation.x -= (0.1 + 0.05 * h) * w; k.J.kepala.rotation.x -= 0.1 * w; k.J.bahuL.position.y += 0.015 * h * w; k.J.bahuR.position.y += 0.015 * h * w; k.root.updateMatrixWorld(true);
    const D = k.J.perut, z = 0.19 + 0.01 * h;
    for (const [s, sx] of [["L", 1], ["R", -1]]) { TanganX.telapak(k, s, D.localToWorld(new V(sx * 0.16, 0.1, z)), arahL(k, -sx * 0.2, 0, -1), arahL(k, -sx, -0.25, 0.1), lok(k, sx * 0.8, 0.6, -0.2), w); k.tangan(s, "santai", "buka", w * 0.8); }
    k.setEkspresiLangsung("senang"); k.st.mulutTambah = 0.3 + 0.35 * h;
  }
  let cam = null;
  function poseDi(t) {
    const i = kartu(t), u = t - KARTU[i].t0; as.sembunyi();
    SEMUA.forEach((k) => { k.lihat(null); k.root.position.set(0, -50, 0); k.st.mulutTambah = 0; k.st.kedipManual = null; }); BENDA.forEach((o) => { o.visible = false; });
    if (i === 0) {
      motor.visible = true; motor.position.set(0, 0, 0); motor.rotation.set(0, 0, 0);
      const K = [1.1, 1.9, 2.7], siap = ss((u - 0.2) / 0.4), g = Math.max(...K.map((h) => { const q = u - h; return q < -0.35 || q > 0.3 ? 0 : q < -0.1 ? ss((q + 0.35) / 0.25) : q < 0 ? -q / 0.1 : 0; })), hd = Math.max(...K.map((h) => (u > h ? Math.exp(-(u - h) * 4) : 0)));
      motor.userData.engkol(0); motor.userData.hidup(t, hd); as.update(t, motor.localToWorld(motor.userData.titik.knalpot.clone()), ss((u - 1) / 0.5) * 0.9);
      Gerak.diam(darto, t, { asal: [-0.08, -0.5], arah: 0 }); darto.J.perut.rotation.x += 0.2 * siap - 0.14 * g; darto.J.kepala.rotation.x -= 0.08 * siap; darto.root.updateMatrixWorld(true); const m = (x, y, z) => motor.localToWorld(new V(x, y, z));
      TanganX.telapak(darto, "L", m(0.33, 1.05, -0.3), new V(0, -1, 0), new V(0.5, 0, 1), lok(darto, 0.8, 0.8, -0.2), siap); darto.tangan("L", "santai", "genggam", siap);
      TanganX.telapak(darto, "R", m(-0.32, 0.91 + 0.26 * g, -0.09), new V(0, -1, 0), new V(-0.15, 0, 1), lok(darto, -0.8, 0.9, -0.2), siap); darto.tangan("R", "santai", "buka", siap * 0.6);
      darto.lihat(u < 3.4 ? m(0.1, 0.5, 0.2) : camera.position); darto.setEkspresiLangsung(u < 0.8 ? "kalem" : u < 3.3 ? "marah" : "sedih"); cam = { p: new V(0.7, 1.05, 3.0), l: new V(-0.05, 0.75, 0), mm: 26 };
    } else if (i === 1) {
      Gerak.diam(joni, t, { asal: [0, 0], arah: 0 }); const w = ss((u - 0.3) / 0.5); uang.visible = true; tel(joni, "R", [-0.24, 0.93 + 0.01 * Math.sin(u * 5), 0.3], [0.1, -0.1, 1], [0.15, 1, 0], [-0.8, 0.5, -0.2], w); joni.tangan("R", "santai", "cubit", w);
      joni.root.updateMatrixWorld(true); uang.position.copy(joni.posisi("tanganR")).add(new V(0.035, 0.12, 0.035)); uang.rotation.set(P / 2 - 0.1, 0, 0.08); joni.setEkspresiLangsung(u < 0.8 ? "kalem" : "licik"); bicara(joni, u, 1.2, 3.4); joni.lihat(camera.position);
      cam = { p: new V(0.15, 1.1, 1.75), l: new V(-0.05, 1.05, 0), mm: 32 };
    } else if (i === 2) {
      [[ujang, -0.75, 0, 0.4, "R"], [mbah, -0.02, 0.35, 1.1, "R"], [pemuda, -0.4, -0.75, 1.8, "R"], [ibu, 0.45, -0.7, 2.3, "L"], [topi, 0.72, 0.05, 2.8, "L"]].forEach(([k, x, z, a, s], j) => { Gerak.diam(k, t + j, { asal: [x, z], arah: -x * 0.1 }); const w = ss((u - a) / 0.28); tawarPlang(k, w, u, { s, g: 1 }); k.setEkspresiLangsung(w > 0.3 ? "senang" : "kalem"); bicara(k, u, a, a + 1); k.lihat(camera.position); });
      cam = { p: new V(0, 1.25, 3.9), l: new V(0, 1.05, 0), mm: 25 };
    } else if (i === 3) {
      [palu, alas, meja].forEach((o) => { o.visible = true; }); meja.position.set(0, 0, 0.5); alas.position.set(-0.26, 0.738, 0.5); Gerak.diam(joni, t, { asal: [0, 0], arah: 0 }); const tk = alas.position.clone().add(new V(0, 0.036, 0));
      let a = 0.75; for (const h of [1.0, 1.9, 2.8]) { const q = u - h; if (q > -0.45 && q < 0.6) a = q < -0.12 ? lerp(0.75, 1.35, ss((q + 0.45) / 0.33)) : q < 0 ? lerp(1.35, 0, (q + 0.12) / 0.12) : q < 0.1 ? 0.12 * Math.sin(q / 0.1 * P) : lerp(0, 0.75, ss((q - 0.15) / 0.4)); }
      joni.J.perut.rotation.x += 0.12 - 0.06 * a; joni.root.updateMatrixWorld(true); ketok(joni, tk, a); joni.setEkspresiLangsung("senang"); bicara(joni, u, 2.9, 4.4); joni.lihat(u > 2.8 ? camera.position : tk);
      cam = { p: new V(0.55, 1.2, 2.0), l: new V(-0.05, 0.95, 0.2), mm: 30 };
    } else if (i === 4) {
      Gerak.diam(ijah, t, { asal: [-0.42, 0], arah: 0.35 }); Gerak.diam(darto, t + 1, { asal: [0.42, 0], arah: -0.35 }); const a = env(u, 0.3, 0.55, 1.3, 1.6) + env(u, 2.9, 3.1, 4, 4.3), b = env(u, 1.5, 1.75, 2.6, 2.9) + env(u, 4.0, 4.2, 4.9, 5.2);
      tawarPlang(ijah, a, u, { s: "R", g: 1 }); tawarPlang(darto, b, u, { s: "L", g: 1 }); ijah.setEkspresiLangsung("marah"); darto.setEkspresiLangsung(a > 0.5 ? "kaget" : "marah"); bicara(ijah, u, 0.4, 1.4); bicara(darto, u, 1.6, 2.7); if (u > 3) bicara(ijah, u, 3, 4); if (u > 4.1) bicara(darto, u, 4.1, 5);
      ijah.lihat(a > 0.5 ? camera.position : darto.posisi("kepala")); darto.lihat(b > 0.5 ? camera.position : ijah.posisi("kepala")); cam = { p: new V(0, 1.15, 2.75), l: new V(0, 1.1, 0), mm: 28 };
    } else if (i === 5) {
      kursi.visible = true; kursi.position.set(0, 0, -0.15); kursi.rotation.y = 0;
      if (u < 1.2) Gerak.duduk(ijah, t, { kursi: [0, -0.15], arah: 0, dudukY: 0.45, tDuduk: KARTU[5].t0 + 0.1 }), GerakX.tanganDiRok(ijah, ss((u - 0.35) / 0.5)); else GerakX.dudukLesu(ijah, t, { kursi: [0, -0.15], arah: 0, dudukY: 0.45, lesu: ss((u - 1.2) / 0.8) });
      ijah.setEkspresiLangsung(u < 1 ? "kaget" : "sedih"); cam = { p: new V(0.6, 0.95, 2.2), l: new V(0, 0.72, 0), mm: 32 };
    } else if (i === 6) {
      tertawa(darto, t, ss(u / 0.4), { asal: [0, 0], arah: 0.1 }); darto.lihat(camera.position); cam = { p: new V(0.3, 1.0, 1.9), l: new V(0, 1.05, 0), mm: 32 };
    } else if (i === 7) {
      Gerak.diam(joni, t, { asal: [-0.42, 0], arah: 0.75 }); Gerak.diam(darto, t + 1, { asal: [0.42, 0], arah: -0.75 }); const w = ss((u - 0.4) / 0.6), tr = ss((u - 1.5) / 0.6), lp = ss((u - 2.5) / 0.5), tn = ss((u - 2.4) / 0.5); darto.J.kepala.rotation.x += 0.22 * tn; darto.J.dada.rotation.x += 0.08 * tn; darto.root.updateMatrixWorld(true);
      uang.visible = true; const gj = new V(-0.16, 0.84, 0.2), gd = new V(0.17, 0.84, 0.2);
      TanganX.telapak(joni, "R", gj, new V(0, 1, 0.1), new V(1, 0, 0.1), lok(joni, -0.8, 0.5, -0.1), w * (1 - lp)); joni.tangan("R", "santai", "cubit", w * (1 - lp) * 0.7);
      TanganX.telapak(darto, "L", gd.lerp(lok(darto, 0.06, 0.87, 0.36), lp), new V(0, 1, 0.1), new V(-1, 0, 0.1), lok(darto, 0.8, 0.5, -0.1), tr); darto.tangan("L", "santai", "cubit", tr * 0.7);
      const hJ = joni.posisi("tanganR").add(new V(0.13, 0.05, 0.03)), hD = darto.posisi("tanganL").add(new V(-0.11, 0.05, 0.03)); uang.position.copy(hJ).lerp(hD, lp); uang.rotation.set(0.95, 0, 0);
      darto.lihat(uang.position); joni.lihat(darto.posisi("kepala")); joni.setEkspresiLangsung("kalem"); darto.setEkspresiLangsung(u < 1.4 ? "kaget" : "sedih"); bicara(joni, u, 2.8, 4.4, 8); cam = { p: new V(0, 1.1, 2.5), l: new V(0, 1.0, 0.1), mm: 30 };
    } else if (i === 8) {
      [[ujang, -0.8, 0], [mbah, -0.2, 0.5], [pemuda, 0.5, 0.2], [ibu, 1.0, 0.7], [topi, -1.2, 0.8]].forEach(([k, x, f], j) => { if (u < 0.5) Gerak.diam(k, t + j, { asal: [x, -2.6 + f], arah: 0 }); else Gerak.jalan(k, u - 0.5 + j * 0.13, { gaya: "lari", asal: [x, -2.6 + f], arah: -0.1 + j * 0.05 }); k.setEkspresiLangsung("kaget"); });
      cam = { p: new V(0, 0.8, 6.6), l: new V(0, 0.85, 0), mm: 24 };
    } else {
      motor.visible = true; motor.position.set(0.15, 0, -0.1); motor.rotation.set(0, -0.35, 0); motor.userData.engkol(0); motor.userData.hidup(t, 0); Gerak.diam(darto, t, { asal: [-0.62, 0.52], arah: 0.12 });
      motor.updateMatrixWorld(true); const w = ss((u - 0.3) / 0.4), tp = Math.abs(Math.sin(u * 5)) * env(u, 0.7, 0.9, 1.7, 1.9); TanganX.telapak(darto, "L", motor.localToWorld(new V(-0.5, 0.885 + 0.09 * tp, 0.07)), new V(0, -1, 0), new V(0.8, 0, -0.4), lok(darto, 0.9, 0.8, -0.2), w); darto.tangan("L", "santai", "buka", w * 0.7);
      tawar(darto, ss((u - 1.8) / 0.3), u, { s: "R", bentuk: "tunjuk" }); darto.lihat(camera.position); darto.setEkspresiLangsung("senang"); bicara(darto, u, 0.5, 3.8); cam = { p: new V(0.1, 0.95, 3.1), l: new V(-0.1, 0.82, 0), mm: 27 };
    }
  }
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t); poseDi(t); SEMUA.forEach((k) => k.update(t, 1 / 30));
    camera.position.copy(cam.p); camera.lookAt(cam.l); camera.fov = L(cam.mm); camera.updateProjectionMatrix(); key.position.set(cam.l.x + 2.5, 4.2, cam.l.z + 3.2); key.target.position.copy(cam.l);
    S.set({ fokus: 2, bukaan: 0, dof: 0, mblur: 0 }); S.render(t); document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabLelang = { update, render: update, DUR }; update(1);
})();
