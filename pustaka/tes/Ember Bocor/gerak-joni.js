/* EMBER BOCOR — LAB GERAK JONI. Kartu:
   0 lari bawa ember bocor (samping, tracking) · 4 lari bawa ember (3/4 depan, low, kamera mundur)
   8 menuang ke gentong -> cuma 3 tetes -> melotot ke dalam ember · 12 angkat ember JUMBO, bangga, lutut gemetar */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 16;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const sek = Sekunder.buat(joni), L = Sinematik.lensa;
  const ember = Properti.ember(); scene.add(ember);
  const jumbo = Properti.ember({ jumbo: true, label: "JUMBO", labelArah: -Math.PI / 2, lubang: 8 }); scene.add(jumbo);
  const gentong = Properti.gentong(); scene.add(gentong);
  const sembur = Properti.semburan(scene, { perLubang: 16 });
  const tetes = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(0.011, 10, 8), sembur.mesh.material); scene.add(m); return m; });
  const V_LARI = Gerak.GAYA_JALAN.lari.v * ((joni.U.kaki[0] + joni.U.kaki[1]) / 0.58);

  const KARTU = [
    { n: "Lari bawa ember bocor — samping", t0: 0 },
    { n: "Lari bawa ember — 3/4 depan, low", t0: 4 },
    { n: "Menuang ke gentong → 3 tetes → melotot", t0: 8 },
    { n: "Angkat ember JUMBO — bangga, lutut gemetar", t0: 12 }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  const keDunia = (x, y, z) => joni.root.localToWorld(new V(x, y, z));
  const lenganPj = () => Math.abs(joni.J.sikuR.position.y) + Math.abs(joni.J.tanganR.position.y);
  const lebarDiam = Math.max(Gerak.LEBAR_DIAM, joni.U.pahaX + 0.02);

  // pegang pegangan ember dengan tangan s (genggam batang sepanjang sumbu pegangan)
  function pegang(s, E, geser, kuat) {
    const pg = E.userData.pegangan; pg.updateWorldMatrix(true, false);
    const sumbu = new V(0, 1, 0).applyQuaternion(pg.getWorldQuaternion(new T3.Quaternion())).normalize();   // silinder: sumbu y lokal
    const titik = pg.getWorldPosition(new V()).addScaledVector(sumbu, geser || 0);
    const bahu = joni.posisi("bahu" + s), sx = s === "L" ? 1 : -1;
    const pole = keDunia(sx * 0.7, 0.3, -0.4);
    joni.genggamBatang(s, titik, sumbu, titik.clone().sub(bahu), pole, kuat == null ? 1 : kuat);
  }
  // titik gantung ember di sisi kanan badan (lengan hampir lurus)
  const titikGantungKanan = (maju) => { const b = joni.posisi("bahuR"), d = lenganPj() * 0.82; return b.add(new V(0, -d, 0)).add(new V(-0.21, 0, maju || 0.04).applyQuaternion(joni.root.quaternion)); };

  // ---------- lari bawa ember ----------
  function lari(t, asal) {
    Gerak.jalan(joni, t, { gaya: "lari", asal });
    const ph = (2 * P * t) / Gerak.GAYA_JALAN.lari.siklus;
    // badan miring menjauh dari ember (beban kanan), lengan kiri terentang menyeimbangkan
    joni.J.perut.rotation.z += 0.1; joni.J.dada.rotation.z += 0.06; joni.J.kepala.rotation.z -= 0.08;
    joni.J.lenganL.rotation.z += 0.55; joni.J.lenganR.rotation.x = 0.12; joni.J.lenganR.rotation.z = -0.4;
    joni.root.updateMatrixWorld(true);
    const pv = titikGantungKanan(0.05);
    ember.userData.gantung(pv, -0.22 + 0.16 * Math.sin(ph), 0, -0.12 + 0.05 * Math.sin(ph * 2));
    pegang("R", ember, 0);
    joni.setEkspresiLangsung("marah"); joni.lihat(keDunia(0, 0.9, 3));
    return ph;
  }
  // ---------- menuang ----------
  // gentong di depan Joni; ember: gantung -> miring di atas mulut gentong -> ditarik ke wajah, mulut ember menghadap Joni
  const ASAL_TUANG = [0, 0];
  gentong.position.set(0, 0, 0.5);
  function poseEmberTuang(u) {
    const kAngkat = ss(u / 0.7), kTuang = ss((u - 0.7) / 0.35), kTarik = ss((u - 2.3) / 0.45);
    const mulut = gentong.position.clone().add(new V(0, 0.8, -0.02));
    const gantung = titikGantungKanan(0.04).sub(new V(0, ember.userData.gagang.y, 0));
    const intip = joni.posisi("kepala").add(new V(-0.12, -0.17, 0.27));
    const tinggi = ember.userData.tinggi;
    // posisi pusat bibir ember (world) & kemiringan (sekitar sumbu x world; + = mulut ke depan)
    const phi = lerp(lerp(0, 0.35, kAngkat) + 1.55 * kTuang, -1.05, kTarik) + (kTuang > 0.99 && kTarik < 0.01 ? Math.sin(u * 22) * 0.06 * ss((u - 1.05) / 0.2) * (1 - ss((u - 2.0) / 0.3)) : 0);
    let bibir = gantung.clone().add(new V(0, tinggi, 0)).lerp(mulut, kAngkat);
    bibir.lerp(intip, kTarik);
    ember.rotation.set(0, P / 2, phi, "YXZ"); ember.updateMatrix();
    const off = new V(0, tinggi, 0).applyEuler(ember.rotation); ember.position.copy(bibir).sub(off);
    ember.userData.bail.rotation.z = -phi * 0.92; ember.updateMatrixWorld(true);
    return { kTuang, kTarik, phi };
  }
  function tuang(t) {
    const u = t - 8;
    Gerak.diam(joni, t, { asal: ASAL_TUANG });
    const k = poseEmberTuang(u);
    joni.J.perut.rotation.x += 0.16 * k.kTuang * (1 - k.kTarik); joni.J.kepala.rotation.x += 0.2 * k.kTuang * (1 - k.kTarik);
    joni.root.updateMatrixWorld(true); poseEmberTuang(u);
    pegang("R", ember, 0);
    // tangan kiri menahan dasar ember (sisi yang menjauh dari mulut)
    const dasar = ember.localToWorld(new V(0, 0.02, ember.userData.rBawah * 0.2).add(new V(ember.userData.rBawah * 0.95, 0, 0)));
    dasar.lerp(ember.localToWorld(new V(0, 0.1, ember.userData.rBawah + 0.02)), k.kTarik);
    const raihL = ss((u - 0.35) / 0.4);
    if (raihL > 0) { joni.ik("tanganL", joni.posisi("tanganL").lerp(dasar, raihL), keDunia(0.8, 0.2, -0.3)); joni.tangan("L", "santai", "buka", raihL * 0.6); }
    const melotot = ss((u - 2.5) / 0.15);
    if (u < 2.4) { joni.setEkspresiLangsung(u < 1.0 ? "senang" : u < 1.9 ? "kalem" : "curiga"); joni.lihat(gentong.position.clone().add(new V(0, 0.6, 0))); }
    else { joni.setEkspresiLangsung("kaget"); joni.lihat(ember.localToWorld(new V(0, 0.05, 0))); joni.J.leher.rotation.x += 0.18 * melotot; }
    return { u, ...k };
  }
  // ---------- angkat jumbo ----------
  const ASAL_JUMBO = [0, 0], LANTAI_JUMBO = new V(0, 0, 0.36);
  function angkat(t) {
    const u = t - 12, kRaih = ss(u / 0.55), kAngkat = ss((u - 0.7) / 1.0), gemetar = ss((u - 1.2) / 0.6);
    const jongkok = 0.13 * kRaih * (1 - kAngkat) + 0.05 * kAngkat;
    const Sd = Gerak.keadaanDiam(t, { lebarDiam: lebarDiam + 0.04 * kAngkat, asal: ASAL_JUMBO });
    const g = Math.sin(u * 46) * 0.012 * gemetar + Math.sin(u * 31) * 0.006 * gemetar;
    Sd.pose.pinggulP = [Sd.pose.pinggulP[0], Sd.pose.pinggulP[1] - jongkok + g, Sd.pose.pinggulP[2] - 0.03 * kAngkat];
    Sd.pose.perut = [Sd.pose.perut[0] + 0.38 * kRaih * (1 - kAngkat) - 0.14 * kAngkat, Sd.pose.perut[1], Sd.pose.perut[2] + g * 2];
    Sd.pose.kepala = [Sd.pose.kepala[0] + 0.2 * kRaih * (1 - kAngkat) - 0.18 * kAngkat, 0, 0];
    Gerak.terapkan(joni, Sd, { asal: ASAL_JUMBO });
    // pegangan: dari atas ember di lantai -> setinggi perut
    const gy = jumbo.userData.gagang.y, dari = LANTAI_JUMBO.clone().add(new V(0, gy, 0));
    const ke = keDunia(0, joni.posisi("bahuL").y - 0.2, 0.3); ke.y = joni.posisi("bahuL").y - 0.18;
    const pv = dari.lerp(ke, kAngkat); pv.y += g * 1.5;
    jumbo.userData.gantung(pv, 0.04 * Math.sin(u * 3) * kAngkat, P / 2, g * 3);
    if (kAngkat < 0.01) { jumbo.position.y = 0; jumbo.updateMatrixWorld(true); }
    joni.root.updateMatrixWorld(true);
    if (kRaih < 0.999) { for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; const pg = jumbo.userData.pegangan.getWorldPosition(new V()).add(new V(sx * 0.04, 0.02, 0)); joni.ik("tangan" + s, joni.posisi("tangan" + s).lerp(pg, kRaih), keDunia(sx * 0.7, 0.3, -0.4)); joni.tangan(s, "santai", "buka", kRaih); } }
    else { pegang("L", jumbo, -0.045); pegang("R", jumbo, 0.045); }
    joni.setEkspresiLangsung(u < 0.7 ? "kalem" : u < 1.5 ? "marah" : "senang");
    joni.lihat(u < 0.7 ? jumbo.position.clone().add(new V(0, 0.4, 0)) : camera.position.clone());
    return { u, kAngkat };
  }

  let info = {};
  function poseDi(t) {
    const i = kartu(t); joni.lihat(null); joni.st.kedipManual = null; joni.st.visem = null;
    ember.visible = i <= 2; jumbo.visible = i === 3; gentong.visible = i === 2;
    if (i === 0) info = { ph: lari(t, [0, -4]) };
    else if (i === 1) info = { ph: lari(t - 4, [0, -6]) };
    else if (i === 2) info = tuang(t);
    else { info = angkat(t); }
    if (i !== 3) { jumbo.position.set(LANTAI_JUMBO.x, -5, LANTAI_JUMBO.z); }
  }
  // sumber semburan = lubang ember (world)
  function sumber(E) { const q = E.userData.isi.getWorldQuaternion(new T3.Quaternion()); return E.userData.lubang.map((l) => ({ p: E.userData.isi.localToWorld(l.p.clone().divideScalar(E.userData.isi.scale.x)), n: l.n.clone().applyQuaternion(q) })); }

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t), K = KARTU[i];
    poseDi(t); sek.update(t, poseDi); joni.update(t, 1 / 30); joni.root.updateMatrixWorld(true);
    const rp = joni.root.position.clone();
    // air & semburan
    if (i <= 1) { const tl = t - K.t0; ember.userData.setAir(0.85 - tl * 0.14); sembur.update(t, sumber(ember), { kuat: 1 - tl * 0.12, vel: new V(0, 0, V_LARI), v0: 1.15 }); }
    else if (i === 2) { ember.userData.setAir(info.u < 1.0 ? 0.05 : 0); gentong.userData.setAir(0.04); sembur.update(t, sumber(ember), { kuat: info.u < 0.8 ? 0.25 : 0, v0: 0.6 }); }
    else { jumbo.userData.setAir(info.kAngkat > 0.5 ? 0.6 : 0.75); sembur.update(t, sumber(jumbo), { kuat: info.kAngkat > 0.3 ? 0.9 : 0.35, v0: 1.0 }); }
    // 3 tetes dari bibir ember saat menuang
    tetes.forEach((m, j) => {
      const tA = 8 + 1.05 + j * 0.32, s = t - tA; m.visible = i === 2 && s >= 0 && s < 0.5;
      if (m.visible) { const bibir = ember.localToWorld(new V(-ember.userData.rAtas, ember.userData.tinggi, 0)); m.position.copy(bibir); m.position.y -= 0.5 * 9.8 * s * s; m.scale.set(1, 1 + s * 3, 1); if (m.position.y < 0.06) m.visible = false; }
    });
    // kamera per kartu (selalu bergerak)
    const tl = t - K.t0; let cp, lk, mm;
    if (i === 0) { cp = rp.clone().add(new V(-2.7, 0.62, 0.45 + tl * 0.05)); lk = rp.clone().add(new V(0, 0.62, 0.15)); mm = 35; }
    else if (i === 1) { cp = rp.clone().add(new V(1.25, 0.42, 2.5 - tl * 0.15)); lk = rp.clone().add(new V(0, 0.78, 0)); mm = 30; }
    else if (i === 2) { const k = ss(tl / 4); cp = new V(lerp(1.75, 1.3, k), lerp(1.15, 1.0, k), lerp(2.1, 1.55, k)); const kp = joni.posisi("kepala"), kk = ss((tl - 2.2) / 0.6); lk = new V(lerp(0.05, -0.1, kk), lerp(0.68, kp.y - 0.14, kk), lerp(0.3, 0.35, kk)); cp.lerp(new V(1.35, kp.y + 0.1, 1.95), kk); mm = 38; }
    else { const k = ss(tl / 4); cp = new V(lerp(1.2, 0.95, k), lerp(0.32, 0.28, k), lerp(2.0, 1.6, k)); lk = new V(0, lerp(0.6, 0.85, ss((tl - 0.7) / 1.0)), 0.2); mm = 28; }
    camera.position.copy(cp); camera.lookAt(lk); camera.fov = L(mm); camera.updateProjectionMatrix();
    key.position.set(rp.x + 2.5, 4.2, rp.z + 3.2); key.target.position.copy(rp);
    S.set({ fokus: cp.distanceTo(lk), bukaan: 0, dof: 0, mblur: 0 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + K.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabEmber = { update, render: update, DUR, joni, poseDi };
  update(1.0);
})();
