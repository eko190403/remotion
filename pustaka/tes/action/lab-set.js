/* LAB SET KOTA AFTERGLOW — kartu still: kota menyala, gelombang padam, rute atap, reklame, jembatan, soket, kabel, kota menyala lagi. Tokoh dipasang untuk skala. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, L = Sinematik.lensa;
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.1, 2000);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();
  const KT = SetKota.buat(scene, { seed: 11 });
  const KN = SetKantor.buat(scene, KT);
  const KL = SetKlinik.buat(scene, KT);
  const nala = A.buat("nala"); scene.add(nala.root);
  const S = Sinematik(R, scene, camera, { bloom: 0.85, ambang: 0.9, ghost: 0, dof: 0, ao: 0, mblur: 0, vignette: 0.3, grain: 0.025, aberasi: 0, kontras: 1.06, saturasi: 1.15 });

  const sena = A.buat("sena"), garda = A.buat("garda"); scene.add(sena.root, garda.root);
  const K = A.kapsul(); scene.add(K.grup); K.grup.position.set(0, -50, 0);
  const T = KT.titik;
  function tapak(k, p, yaw, pose) {   // letakkan kaki tepat di permukaan y = p.y
    if (pose) k.pose(A.POSE[pose]); else Gerak.diam(k, 0.3, { asal: [0, 0] });
    k.root.position.set(p.x, 0, p.z); k.root.rotation.set(0, yaw || 0, 0); k.root.updateMatrixWorld(true);
    k.root.position.y = p.y - Gerak.titikTerendah(k); k.root.updateMatrixWorld(true);
  }

  const PUSAT_EMP = [-27, -8];   // ledakan EMP dari reklame Garda
  const KARTU = [
    { n: "Kota menyala — establishing", p: [70, 95, 90], l: [0, 30, -60], mm: 24 },
    { n: "Gelombang padam merambat (0:00–0:08)", p: [70, 95, 90], l: [0, 30, -60], mm: 24, padam: (u) => 30 + u * 260 },
    { n: "Atap hook → arah menara", p: [3.5, 32.2, 14], l: [0, 30.8, -30], mm: 28, sena: [0.5, 6, P], hujan: 1 },
    { n: "Atap pipa (meluncur di bawah pipa)", p: [6.5, 32.2, -21], l: [-1, 30.8, -32], mm: 28, sena: [1.5, -25.5, P], hujan: 1 },
    { n: "Jurang + jembatan kaca utuh", p: [16, 31, -72], l: [0, 28.2, -80], mm: 26, sena: [-1.5, -70.5, P] },
    { n: "Jembatan patah", p: [16, 31, -72], l: [0, 26.5, -80], mm: 26, patah: (u) => 0.25 + 0.75 * u },
    { n: "Reklame: Garda di jalan servis", p: [-14, 42.5, 4], l: [-26, 41, -7], mm: 32, garda: true, hujan: 1 },
    { n: "POV Garda → kota padam", p: [-24.3, 42.4, -5.4], l: [10, 31, -60], mm: 28, padam: () => 140 },
    { n: "Soket menara, kubah terbuka", p: [0.2, 35, -101.6], l: [-2, 33.9, -104], mm: 35, soket: (u) => u, sena: [-3.6, -102.6, 1.6] },
    { n: "Kabel emas merambat ke klinik", p: [8, 40, -62], l: [28, 24, -100], mm: 24, kabel: (u) => 0.1 + 0.85 * u, padam: () => 400 },
    { n: "Kota menyala lagi (1:17)", p: [70, 95, 90], l: [0, 30, -60], mm: 24, padam: () => 400, nyala: (u) => u * 300 },
    { n: "Kantor gelap: kapsul retak, jaring emas (0:42)", p: [-7, 31.4, -102], l: [1, 30, -92], mm: 22, padam: () => 400, kn: { dalam: 1, retak: 1, getar: 1, kapsul: 1 } },
    { n: "Jaring retakan di plafon", p: [3.6, 29.35, -94.2], l: [0.5, 32.4, -97.5], mm: 20, padam: () => 400, kn: { dalam: 1, retak: 1, getar: 1, kapsul: 1 } },
    { n: "Jendela pecah + pendar ungu merayap (0:45)", p: [1.8, 30.3, -96], l: [0, 30.5, -87], mm: 24, padam: () => 400, kn: { dalam: 1, retak: 0.6, kapsul: 1, ungu: (u) => 0.3 + 0.7 * u } },
    { n: "Dari luar: lubang fasad, kantor berpendar emas", p: [6, 29.8, -76], l: [0, 30.4, -88], mm: 28, padam: () => 400, kn: { retak: 1, kapsul: 1 } },
    { n: "Transformasi: pecahan & kertas melayang (0:49)", p: [-3.6, 30.0, -94.8], l: [0, 30.0, -90.5], mm: 24, padam: () => 400, senaDalam: true, kn: { dalam: 1, retak: 0.3, angkat: (u) => 0.55 + 0.45 * u, dada: 1 } },
    { n: "Gelombang emas mendorong pecahan keluar", p: [3.4, 30.4, -97], l: [0, 30.3, -87.5], mm: 22, padam: () => 400, senaDalam: true, kn: { dalam: 1, retak: 0.3, angkat: () => 1, dorong: (u) => u, ungu: () => 0.9, dada: 1 } },
    { n: "Klinik: kamar adik (lebar)", p: [40.9, 14.6, -91.5], l: [37.3, 13.2, -93.9], mm: 22, padam: () => 400, kl: { daya: 1, teks: "9%" } },
    { n: "Klinik #5: tangan berbenang merah di selimut, monitor 9%", cu: "tangan", mm: 58, padam: () => 400, kl: { daya: 0.8, teks: "9%" } },
    { n: "Klinik #56: kamar meredup, tangan meremas selimut", cu: "tangan", mm: 58, padam: () => 400, kl: { daya: 0.12, teks: "1%", detak: 60 } },
    { n: "Klinik #61: monitor tersambung", cu: "monitor", mm: 45, padam: () => 400, nyala: () => 400, kl: { daya: 1, teks: "TERSAMBUNG", detak: 84 } },
    { n: "Klinik dari luar: jendela adik", p: [35.5, 15.2, -86.5], l: [38, 14, -91], mm: 32, padam: () => 400, kl: { daya: 1, teks: "9%", luar: 1 } }
  ];
  const DUR = KARTU.length;

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = Math.floor(t), u = t - i; let C = KARTU[i];
    sena.root.visible = !!(C.sena || C.senaDalam); garda.root.visible = !!C.garda;
    const kn = C.kn || {}, f = (v, d) => (typeof v === "function" ? v(u) : v != null ? v : d);
    K.grup.position.set(0, -50, 0);
    if (C.senaDalam) {
      tapak(sena, KN.titik.masuk.clone().add(new V(0, 0, -1.6)), 0, "kudaKuda"); sena.tangan("R", "kepal"); sena.tangan("L", "kepal");
      A.sarungTangan(sena, "R", true, 0.9); A.tas(sena, false); sena.setEkspresiLangsung(A.EKS.tekad); sena.update(t, 1 / 30);
    }
    nala.root.visible = !!C.kl;
    if (C.kl) {
      nala.pose(Object.assign({ pinggulP: [0, 0, 0], perut: [0, 0, 0], dada: [0, 0, 0], leher: [0, 0, 0], kepala: [0.05, 0, -0.45], pahaL: [0, 0, 0.04], pahaR: [0, 0, -0.04], lututL: [0.08, 0, 0], lututR: [0.05, 0, 0], kakiL: [0.6, 0, 0.1], kakiR: [0.6, 0, -0.1] }, window.LabSet && LabSet.poseNala));
      KL.baringkan(nala); KL.selimutkan(nala, nala.posisi("dada").z + 0.035);
      { const X = KL.titik.ranjang.x; KL.lengan(nala, "L", [X + 0.15, -93.85], [X + 0.165, -93.99], { rTangan: 0.03 }); KL.lengan(nala, "R", [X - 0.15, -93.85], [X - 0.165, -93.99], { rTangan: 0.03 }); KL.tekan(nala); } nala.tangan("R", { jari: [0.15, 0.2, 0.26, 0.32], jempol: 0.2, sebar: 0.2 }); nala.tangan("L", C.kl.daya < 0.3 ? { jari: [0.72, 0.78, 0.82, 0.86], jempol: 0.55, sebar: 0 } : { jari: [0.12, 0.18, 0.24, 0.3], jempol: 0.15, sebar: 0.25 }); nala.setEkspresiLangsung(A.EKS.tidur); nala.update(t, 1 / 30);
      const tg = nala.posisi("tanganL");
      if (C.cu === "tangan") { const kp = nala.posisi("kepala"); C.p = tg.clone().add(new V(0.42, 0.4, 0.36)).toArray(); C.l = tg.clone().add(new V(0.02, -0.02, -0.03)).toArray(); }
      if (C.cu === "monitor") { const m = KL.titik.monitor; C.p = m.clone().add(new V(-0.42, 0.04, 0.5)).toArray(); C.l = m.toArray(); }
    }
    let kapP = null;
    if (kn.kapsul) { kapP = KN.titik.kapsulLantai.clone(); K.grup.position.copy(kapP); K.grup.rotation.set(0, 0.6, P / 2); K.update(t, { retak: 0.7, nyala: 0.8, kacau: 0.6, lampu: 1 }); }
    if (kn.dada) kapP = sena.posisi("dada").add(new V(0.06, 0.05, 0.12));
    if (C.kl) KN.update(t, { dalam: false, kapsul: new V(0, -40, 0), cahaya: 0 }); else KN.update(t, { kamera: camera, kapsul: kapP || new V(0, -40, 0), cahaya: kapP ? (kn.dada ? 1.6 : 1) : 0, retak: f(kn.retak, 0), getar: f(kn.getar, 0) * (Math.sin(t * 7) > 0.6 ? 1 : 0), ungu: f(kn.ungu, 0), angkat: f(kn.angkat, 0), dorong: f(kn.dorong, 0), dalam: !!kn.dalam });
    if (C.sena) { tapak(sena, new V(C.sena[0], 0, C.sena[1]).setY(KT.atap.find((a) => C.sena[1] <= a.z1 && C.sena[1] >= a.z0).y + 0.12), C.sena[2]); sena.setEkspresiLangsung(A.EKS.tegang); A.tas(sena, true); sena.update(t, 1 / 30); }
    if (C.garda) { const p = KT.reklame.localToWorld(new V(0.8, 4.55, 0.1)); tapak(garda, p, KT.reklame.rotation.y, "kudaKuda"); A.topeng(garda, false); A.sarungTangan(garda, "R", true, 0.6); garda.setEkspresiLangsung(A.EKS.dingin); garda.update(t, 1 / 30); }
    if (C.kl) KL.update(t, Object.assign({ dalam: !C.kl.luar }, C.kl));
    KT.jembatan.patah(C.patah ? C.patah(u) : 0);
    if (window.LabSet && LabSet.cam) { C = Object.assign({}, C, LabSet.cam); }
    const pp = new V().fromArray(C.p), ll = new V().fromArray(C.l);
    camera.position.copy(pp); camera.lookAt(ll); camera.fov = L(C.mm); camera.updateProjectionMatrix();
    KT.update(t, {
      kamera: camera,
      padam: { pusat: PUSAT_EMP, r: C.padam ? C.padam(u) : -10 },
      nyala: { pusat: [-2, -104], r: C.nyala ? C.nyala(u) : -10 },
      kabel: C.kabel ? C.kabel(u) : 0, soket: C.soket ? C.soket(u) : 0,
      cahayaKota: C.padam && !C.nyala ? 0.25 : 1,
      hujan: { tau: t, laju: 1, opasitas: kn.dalam || (C.kl && !C.kl.luar) ? 0 : C.hujan ? 0.45 : 0.3 }
    });
    S.render(t);
    document.getElementById("time").textContent = t.toFixed(2) + " · " + C.n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabSet = { update, render: update, DUR, _nala: nala, _KL: KL };
  update(0.5);
})();
