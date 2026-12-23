/* LAB TOKOH AFTERGLOW — lembar tokoh: barisan 4 angle, wajah, topeng pecah, sarung tangan & dial, uji malam (kapsul menerangi wajah), pose aksi. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const sena = A.buat("sena"), garda = A.buat("garda"), nala = A.buat("nala");
  const SEMUA = [sena, garda, nala]; SEMUA.forEach((k) => scene.add(k.root));
  const X = { sena: -0.75, garda: 0.15, nala: 0.95 };
  const K = A.kapsul(); scene.add(K.grup);

  // malam: kubah gelap menutup siklorama + cahaya studio diredupkan
  const kubah = new T3.Mesh(new T3.SphereGeometry(60, 24, 12), new T3.MeshBasicMaterial({ color: new T3.Color(0.006, 0.008, 0.02), side: T3.BackSide })); kubah.visible = false; scene.add(kubah);
  const LAMPU = scene.children.filter((o) => o.isLight && !(o.parent && o.parent.name === "kapsul")).map((o) => [o, o.intensity]);
  const neon = new T3.PointLight(new T3.Color(0.55, 0.3, 1), 0, 6, 2); neon.position.set(1.2, 2.2, -1.2); scene.add(neon);
  function malam(on) { kubah.visible = on; LAMPU.forEach(([o, i]) => (o.intensity = on ? i * (o.isHemisphereLight ? 0.08 : 0.05) : i)); neon.intensity = on ? 2.2 : 0; }

  const pegangKapsul = (k) => { const tel = k.J.tanganR.getObjectByName("telapakR"); tel.add(K.grup); K.grup.position.set(0, -0.075, 0.045); K.grup.rotation.set(0, 0, P / 2); k.tangan("R", "genggam"); };
  const lepasKapsul = () => { scene.add(K.grup); K.grup.position.set(0, -10, 0); };
  function poseStatis(k, nama, x, z, yaw) {
    k.pose(A.POSE[nama]); k.root.position.set(x, 0, z || 0); k.root.rotation.set(0, yaw || 0, 0); k.root.updateMatrixWorld(true);
    k.root.position.y -= Gerak.titikTerendah(k); k.root.updateMatrixWorld(true);
  }

  const KARTU = [
    { n: "Barisan — depan", p: [0.1, 1.15, 5.2], l: [0.1, 0.95, 0], mm: 35 },
    { n: "Barisan — 3/4", p: [3.4, 1.3, 4.2], l: [0.1, 0.9, 0], mm: 35 },
    { n: "Barisan — samping", p: [5.6, 1.1, 0.3], l: [0.1, 0.9, 0], mm: 30 },
    { n: "Barisan — belakang 3/4", p: [-3.0, 1.5, -4.2], l: [0.1, 0.95, 0], mm: 35 },
    { n: "Wajah: Sena (tegang)", wajah: "sena", eks: "tegang", mm: 65 },
    { n: "Wajah: Garda bertopeng", wajah: "garda", eks: "dingin", mm: 65 },
    { n: "Wajah: Garda, topeng kiri pecah", wajah: "garda", eks: "getir", pecah: true, mm: 65, sudut: 0.45 },
    { n: "Sarung tangan emas (Sena) & dial ungu/putih (Garda)", tangan: true, mm: 50 },
    { n: "Malam: kapsul menerangi wajah", malam: true, mm: 45 },
    { n: "Pose aksi: lari & kuda-kuda", aksi: true, mm: 32 }
  ];
  const DUR = KARTU.length;

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = Math.min(KARTU.length - 1, Math.floor(t)), C = KARTU[i];
    malam(!!C.malam); lepasKapsul();
    A.sarungTangan(sena, "R", false, 0); A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0);
    A.topeng(garda, false); A.dial(garda, 0, 1); A.tas(sena, true); A.gelang(sena, "ADIK|9%", "#ffb43a");
    SEMUA.forEach((k) => { k.root.visible = true; k.root.rotation.set(0, 0, 0); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    let lihat = new V(), cam = null;

    if (C.wajah) {
      const k = C.wajah === "sena" ? sena : garda;
      SEMUA.forEach((o) => (o.root.visible = o === k));
      Gerak.diam(k, t, { asal: [0, 0] }); if (C.pecah) A.topeng(garda, true);
      k.setEkspresiLangsung(A.EKS[C.eks]);
      const h = k.posisi("kepala"), c = h.clone().add(new V(0, 0.08, 0)); const s = C.sudut || 0.12;
      cam = { p: c.clone().add(new V(Math.sin(s) * 1.15, 0.03, Math.cos(s) * 1.15)), l: c };
      k.lihat(cam.p);
    } else if (C.tangan) {
      nala.root.visible = false;
      poseStatis(sena, "kepalTinju", -0.32, 0, 0.55); poseStatis(garda, "kepalTinju", 0.36, -0.05, -0.55);
      sena.tangan("R", "kepal"); garda.tangan("R", "kepal");
      A.sarungTangan(sena, "R", true, 0.5 + 0.5 * Math.sin(t * 6));
      A.dial(garda, (t % 1) > 0.5 ? 1 : 0, 1);
      sena.setEkspresiLangsung(A.EKS.tekad); garda.setEkspresiLangsung(A.EKS.dingin);
      const pt = sena.posisi("tanganR").add(garda.posisi("tanganR")).multiplyScalar(0.5);
      cam = { p: pt.clone().add(new V(0, 0.02, 1.0)), l: pt };
    } else if (C.malam) {
      nala.root.visible = false;
      Gerak.diam(sena, t, { asal: [0, 0.4] }); Gerak.diam(garda, t, { asal: [0.9, -1.4], arah: -0.4 });
      sena.ik("tanganR", sena.posisi("dada").add(new V(-0.02, 0.0, 0.32)), sena.posisi("dada").add(new V(-0.6, -0.4, 0)));
      pegangKapsul(sena); K.update(t, { retak: 0, lampu: 1.8 });
      sena.setEkspresiLangsung(A.EKS.tegang); garda.setEkspresiLangsung(A.EKS.dingin);
      const h = sena.posisi("kepala");
      cam = { p: h.clone().add(new V(0.25, 0.0, 1.2)), l: h.clone().add(new V(0.05, -0.12, 0)) };
      sena.lihat(cam.p);
    } else if (C.aksi) {
      nala.root.visible = false;
      poseStatis(sena, "lari", -0.5, 0.3, 0.5); poseStatis(garda, "kudaKuda", 0.55, -0.3, -0.6);
      sena.tangan("L", "kepal"); pegangKapsul(sena); K.update(t, { lampu: 0.8 }); garda.tangan("R", "kepal"); garda.tangan("L", "kepal");
      sena.setEkspresiLangsung(A.EKS.tekad); garda.setEkspresiLangsung(A.EKS.dingin);
      cam = { p: [0.2, 1.0, 4.6], l: [0.0, 0.85, 0] };
    } else {
      for (const k of SEMUA) Gerak.diam(k, t + X[k.afterglow.nama], { asal: [X[k.afterglow.nama], 0] });
      sena.setEkspresiLangsung(A.EKS.tegang); garda.setEkspresiLangsung(A.EKS.dingin); nala.setEkspresiLangsung(A.EKS.lega);
      cam = { p: C.p, l: C.l };
    }
    SEMUA.forEach((k) => { if (!C.wajah && !C.malam) k.lihat(null); k.update(t, 1 / 30); });

    const pp = Array.isArray(cam.p) ? new V().fromArray(cam.p) : cam.p, ll = Array.isArray(cam.l) ? new V().fromArray(cam.l) : cam.l;
    camera.position.copy(pp); camera.lookAt(ll); camera.fov = L(C.mm); camera.updateProjectionMatrix();
    key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0); Object.assign(key.shadow.camera, { left: -3, right: 3 }); key.shadow.camera.updateProjectionMatrix();
    S.set({ fokus: pp.distanceTo(ll), bukaan: 1.5, bloom: C.malam ? 0.9 : 0.35, ambang: C.malam ? 1.0 : 1.5 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + C.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabAfterglow = { update, render: update, DUR };
  update(0.5);
})();
