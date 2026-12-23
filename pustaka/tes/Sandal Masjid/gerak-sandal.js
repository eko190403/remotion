/* SANDAL MASJID — LAB GERAK. Kartu (detik awal):
   0 Joni lepas sandal, taruh kiri di rak, ambil kanan · 6 Joni jalan menenteng sandal kanan, melirik licik
   10 Joni duduk lesu di tangga -> menoleh ke sandal putus -> "TING" bangkit semangat · 15 Joni jinjit nyeker di aspal panas
   18 Joni ketuk pelipis "Biar aman, Pak" · 21.5 Joni angkat bahu pasrah (sandal belang)
   24.5 Maling mengendap · 29 Maling angkat sandal sebelah -> cari pasangan -> garuk kepala -> taruh -> sambar sandal butut
   35 Pak Darto melongo "Lho…" */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 38.5;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const env = (u, a, b, c, d) => ss((u - a) / (b - a)) * (1 - ss((u - c) / (d - c)));   // naik a..b, turun c..d
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;

  const joni = Rig3D.buat("joni_masjid"); scene.add(joni.root); Properti.pasangPeci(joni);
  const maling = Rig3D.buat("maling"); scene.add(maling.root);
  const darto = Rig3D.buat("pak_darto"); scene.add(darto.root); Properti.pasangPeci(darto);
  const SEMUA = [joni, maling, darto];

  // rak di depan tokoh: tokoh di asal menghadap +X (arah P/2), rak memanjang ke -Z agar kamera depan-samping (+Z) tidak terhalang. Slot Joni = (4, 1)
  const rak = Properti.rakSandal({ lebar: 1.2, tingkat: 3 }); rak.position.set(0.56, 0, -0.45); rak.rotation.y = -P / 2; scene.add(rak);
  Properti.isiRak(rak, [{ i: 0, tk: 2, warna: "#2a8a4a" }, { i: 2, tk: 2, warna: "#f2c230" }, { i: 1, tk: 1, warna: "#8a4ad8" }, { i: 0, tk: 0, warna: "#e86aa0" }]);
  const ARAH = P / 2;
  const slotW = (i, tk) => rak.localToWorld(rak.userData.slot(i, tk).clone());
  // sandal yang dimainkan
  const sKiri = Properti.sandal({ warna: "#2a8ad8", kilap: true, sisi: "kiri" }), sKanan = Properti.sandal({ warna: "#2a8ad8", kilap: true, sisi: "kanan" });
  const butut = [Properti.sandal({ warna: "#3a3a3a", alas: "#6a5a4a", sisi: "kiri", debu: 0.5 }), Properti.sandal({ warna: "#3a3a3a", alas: "#6a5a4a", sisi: "kanan", debu: 0.5 })];
  const putus = Properti.sandal({ warna: "#e8403a", putus: true, debu: 0.6, sisi: "kanan" });
  [sKiri, sKanan, putus, ...butut].forEach((s) => scene.add(s));
  // anak tangga (duduk lesu)
  const tangga = new T3.Mesh(new T3.BoxGeometry(1.6, 0.3, 0.5), new T3.MeshStandardMaterial({ color: new T3.Color("#ece6da").convertSRGBToLinear(), roughness: 0.6 })); tangga.castShadow = tangga.receiveShadow = true; scene.add(tangga);

  const KARTU = [
    { n: "Joni lepas sandal → taruh kiri di rak → ambil kanan", t0: 0 },
    { n: "Joni menenteng sandal kanan, melirik licik", t0: 6 },
    { n: "Joni duduk lesu → lihat sandal putus → TING!", t0: 10 },
    { n: "Joni jinjit nyeker di aspal panas", t0: 15 },
    { n: "Joni ketuk pelipis: \"Biar aman, Pak\"", t0: 18 },
    { n: "Joni angkat bahu pasrah (sandal belang)", t0: 21.5 },
    { n: "Maling mengendap", t0: 24.5 },
    { n: "Maling: angkat sebelah → cari → garuk → taruh → sambar butut", t0: 29 },
    { n: "Pak Darto melongo: \"Lho…\"", t0: 35 }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  const lantai = (s, x, z, ry) => { s.position.set(x, 0, z); s.rotation.set(0, ry || 0, 0); s.visible = true; };
  const jauh = (k) => k.root.position.set(0, -50, 0);
  const lempar = (s) => { s.visible = false; };

  let cam = null;
  function poseDi(t) {
    const i = kartu(t), u = t - KARTU[i].t0; SEMUA.forEach((k) => { k.lihat(null); jauh(k); });
    [sKiri, sKanan, putus, ...butut].forEach(lempar); tangga.visible = false; rak.visible = i === 0 || i === 7 || i === 8;
    if (i === 0) {
      // 0-.6 berdiri bersandal · .6 keluar dari sandal (mundur) · 1.2-2.0 jongkok raih kiri · 2.0-3.0 taruh di rak · 3.2-4.1 raih kanan · 4.1-5 berdiri tenteng, licik ke kamera
      const mundur = ss((u - 0.6) / 0.5) * 0.2, asal = [-mundur, 0];
      Properti.alasKaki(joni, u < 0.6 ? "sandal" : "nyeker", { kilap: true });
      const pKiri = new V(0.06, 0, -0.1), pKanan = new V(0.06, 0, 0.1);
      let turun = 0, raih = 0, target = null;
      const slot = slotW(4, 1).add(new V(0, 0.01, 0));
      if (u < 2.0) { turun = env(u, 1.2, 1.75, 2.0, 2.6); raih = ss((u - 1.4) / 0.5); target = pKiri.clone().add(new V(0, 0.03, 0.0)); }
      else if (u < 3.2) { turun = lerp(env(u, 1.2, 1.75, 2.0, 2.6), 0.35, ss((u - 2.0) / 0.5)) * (1 - ss((u - 2.9) / 0.4)); raih = env(u, 2.0, 2.6, 2.9, 3.2) > 0 ? 1 : 0; target = slot.clone().add(new V(-0.02, 0.03, 0)); if (u < 2.6) target = joni.posisi("tanganR").lerp(target, ss((u - 2.0) / 0.6)); }
      else { turun = env(u, 3.2, 3.75, 4.1, 4.8); raih = env(u, 3.35, 3.85, 4.1, 4.7); target = pKanan.clone().add(new V(0, 0.03, 0)); }
      GerakX.jongkokRaih(joni, t, { asal, arah: ARAH, s: "R", turun, raih, target, lihat: u < 4.6 ? (u < 2.0 ? pKiri : u < 3.2 ? slot : pKanan) : camera.position });
      joni.setEkspresiLangsung(u < 4.5 ? "kalem" : "licik");
      // sandal kiri: lantai -> tangan (2.0-2.95) -> rak
      if (u < 0.6) { sKiri.visible = sKanan.visible = false; }
      else {
        if (u < 1.95) lantai(sKiri, pKiri.x, pKiri.z, P / 2 + 0.05); else if (u < 2.95) { sKiri.visible = true; GerakX.pegang(joni, "R", sKiri, { geser: [0, -0.07, 0.03], putar: [-1.2, 0, 0] }); } else { lantai(sKiri, slot.x, slot.z, -P / 2); sKiri.position.y = slot.y; }
        if (u < 3.9) lantai(sKanan, pKanan.x, pKanan.z, P / 2 - 0.05); else { sKanan.visible = true; GerakX.pegang(joni, "R", sKanan, { geser: [0, -0.07, 0.03], putar: [-1.2, 0, 0] }); }
      }
      const rp = new V(-mundur, 0, 0); cam = { p: rp.clone().add(new V(1.35, 0.95, 1.85 - u * 0.05)), l: rp.clone().add(new V(0.25, 0.5, -0.05)), mm: 30 };
    } else if (i === 1) {
      Properti.alasKaki(joni, "nyeker"); const S0 = Gerak.jalan(joni, u, { gaya: "santai", asal: [-1.2, 0], arah: P / 2 });
      joni.J.lenganR.rotation.x = -0.15; joni.root.updateMatrixWorld(true);
      sKanan.visible = true; GerakX.pegang(joni, "R", sKanan, { geser: [0, -0.07, 0.03], putar: [-0.2, P / 2, 0] });
      joni.setEkspresiLangsung(u > 1.4 ? "licik" : "kalem"); if (u > 1.2) joni.lihat(camera.position);
      const rp = joni.root.position.clone(); cam = { p: rp.clone().add(new V(1.6, 0.85, 1.9)), l: rp.clone().add(new V(0, 0.8, 0)), mm: 32 };
    } else if (i === 2) {
      Properti.alasKaki(joni, "nyeker"); tangga.visible = true; tangga.position.set(0, 0.15, -0.2);
      lantai(putus, 0.85, 0.35, 0.6);
      const tengok = 0.75 * env(u, 1.2, 1.8, 2.5, 2.8), ting = ss((u - 2.7) / 0.25);
      GerakX.dudukLesu(joni, t, { kursi: [0, -0.2], arah: 0, dudukY: 0.3, lesu: 1 - ting * 0.95, tengok: tengok + ting * 0.0 });
      if (u > 2.7) { joni.J.dada.rotation.x -= 0.08 * ting; joni.J.kepala.rotation.x -= 0.1 * Gerak.pegas(u - 2.7, 14, 0.35); }
      joni.setEkspresiLangsung(u < 1.3 ? "sedih" : u < 2.7 ? "curiga" : "senang");
      if (u > 1.2 && u < 2.7) joni.lihat(putus.position.clone()); else if (u >= 2.7) joni.lihat(camera.position);
      cam = { p: new V(0.35, 0.75, 2.2 - u * 0.04), l: new V(0.2, 0.62, 0), mm: 30 };
    } else if (i === 3) {
      Properti.alasKaki(joni, "nyeker"); GerakX.panas(joni, u, { asal: [-1.0, 0], arah: P / 2 });
      joni.setEkspresiLangsung("sakit");
      const rp = joni.root.position.clone(); cam = { p: rp.clone().add(new V(1.6, 0.45, 1.7)), l: rp.clone().add(new V(0, 0.6, 0)), mm: 30 };
    } else if (i === 4) {
      Properti.alasKaki(joni, "nyeker"); GerakX.gestur(joni, t, "pelipis", env(u, 0.4, 0.8, 2.6, 3.2), { u: u - 0.4 });
      joni.setEkspresiLangsung(u > 0.5 ? "licik" : "senang"); joni.lihat(camera.position);
      cam = { p: new V(0.5, 1.15, 1.9), l: new V(0, 1.0, 0), mm: 34 };
    } else if (i === 5) {
      Properti.alasKaki(joni, "sandal", { warna: "#2a8a4a", warnaKanan: "#e8403a" }); GerakX.gestur(joni, t, "bahu", env(u, 0.6, 1.0, 2.4, 2.9), { u });
      joni.setEkspresiLangsung(u > 0.6 ? "datar" : "kalem"); joni.lihat(camera.position);
      cam = { p: new V(0.3, 0.8, 2.6), l: new V(0, 0.7, 0), mm: 30 };
    } else if (i === 6) {
      GerakX.endap(maling, u, { asal: [-1.0, 0], arah: P / 2 }); maling.setEkspresiLangsung("licik");
      const rp = maling.root.position.clone(); cam = { p: rp.clone().add(new V(1.5, 0.55, 1.7)), l: rp.clone().add(new V(0, 0.65, 0)), mm: 30 };
    } else if (i === 7) {
      // .0-.9 jongkok raih sandal Joni (L) · .9-1.6 angkat ke depan wajah · 1.6-2.6 menoleh cari di rak · 2.6-3.7 garuk kepala pakai tangan yang memegang sandal · 3.8-4.4 taruh lagi · 4.5-5.3 sambar butut (R) · 5.3-6 bangkit kabur
      const slot = slotW(4, 1).add(new V(0, 0.01, 0)), sb = slotW(3, 0).add(new V(0, 0.01, 0));
      lantai(butut[0], sb.x, sb.z - 0.052, -P / 2); butut[0].position.y = sb.y; lantai(butut[1], sb.x, sb.z + 0.052, -P / 2); butut[1].position.y = sb.y;
      let pegangR = false, pegangB = false;
      if (u < 2.6) {
        const turun = env(u, 0.0, 0.5, 0.9, 1.4) * 0.45 + 0.0, raih = env(u, 0.15, 0.7, 2.0, 2.6);
        const muka = maling.root.localToWorld(new V(-0.05, 1.0, 0.32)), tg = u < 0.9 ? slot.clone().add(new V(-0.02, 0.03, 0)) : slot.clone().add(new V(-0.02, 0.03, 0)).lerp(muka, ss((u - 0.9) / 0.6));
        GerakX.jongkokRaih(maling, t, { asal: [0, 0], arah: ARAH, s: "R", turun, raih: u < 0.9 ? raih : 1, target: tg, lihat: u < 1.6 ? slot : rak.localToWorld(new V(Math.sin(u * 3) * 0.5, 0.3, 0)) });
        pegangR = u > 0.75; maling.setEkspresiLangsung(u < 0.9 ? "licik" : u < 1.6 ? "kaget" : "curiga");
        if (u > 1.6) { maling.J.kepala.rotation.y += Math.sin((u - 1.6) * 5) * 0.4 * env(u, 1.6, 1.8, 2.4, 2.6); maling.J.leher.rotation.x += 0.2; }
      } else if (u < 3.8) {
        GerakX.gestur(maling, t, "garuk", env(u, 2.6, 2.9, 3.4, 3.8), { u: u - 2.6, s: "R", arah: ARAH });   // menggaruk kepala pakai tangan yang masih memegang sandal
        pegangR = true; maling.setEkspresiLangsung("curiga");
      } else {
        const taruh = env(u, 3.8, 4.15, 4.35, 4.6), sambar = env(u, 4.5, 4.85, 5.1, 5.5);
        const turun = Math.max(taruh * 0.45, sambar * 0.8);
        GerakX.jongkokRaih(maling, t, { asal: [0, 0], arah: ARAH, s: "R", turun, raih: u < 4.5 ? taruh : sambar, target: u < 4.5 ? slot.clone().add(new V(-0.02, 0.03, 0)) : sb.clone().add(new V(-0.03, 0.03, 0)), lihat: u < 4.5 ? slot : sb });
        pegangR = u < 4.35; pegangB = u > 4.95; maling.setEkspresiLangsung(u < 4.5 ? "marah" : "licik");
      }
      if (pegangR) { sKiri.visible = true; GerakX.pegang(maling, "R", sKiri, { geser: [0, -0.07, 0.03], putar: [-1.2, 0, 0] }); } else { lantai(sKiri, slot.x, slot.z, -P / 2); sKiri.position.y = slot.y; }
      if (pegangB) { butut.forEach((b, j) => { GerakX.pegang(maling, "R", b, { geser: [j ? -0.02 : 0.02, -0.07, 0.03], putar: [-1.2, 0, 0] }); }); }
      cam = { p: new V(1.4, 0.95, 1.75), l: new V(0.25, 0.55, -0.1), mm: 30 };
    } else {
      const sb = slotW(3, 0);
      GerakX.gestur(darto, t, "melongo", env(u, 0.5, 0.9, 3.0, 3.5), { u, arah: ARAH }); darto.setEkspresiLangsung(u < 0.5 ? "kalem" : "kaget"); darto.lihat(u < 1.6 ? sb : camera.position);
      darto.J.kepala.rotation.x += 0.25 * env(u, 0.3, 0.7, 1.4, 1.9);
      cam = { p: new V(1.3, 1.1, 1.7), l: new V(0.1, 0.95, 0), mm: 32 };
    }
  }

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t);
    poseDi(t); SEMUA.forEach((k) => k.update(t, 1 / 30));
    camera.position.copy(cam.p); camera.lookAt(cam.l); camera.fov = L(cam.mm); camera.updateProjectionMatrix();
    key.position.set(cam.l.x + 2.5, 4.2, cam.l.z + 3.2); key.target.position.copy(cam.l);
    S.set({ fokus: cam.p.distanceTo(cam.l), bukaan: 0, dof: 0, mblur: 0 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabSandal = { update, render: update, DUR };
  update(1.0);
})();
