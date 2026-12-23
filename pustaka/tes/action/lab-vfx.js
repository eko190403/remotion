/* LAB VFX AFTERGLOW — tiap efek di panggung malam gelap (atap basah), kamera per kartu. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, GA = GerakAksi, X = VfxAfterglow, lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.05, 300); scene.add(camera);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } addEventListener("resize", ukur); ukur();
  scene.background = lin("#070912"); scene.fog = new T3.FogExp2(lin("#0b0e1c"), 0.045);
  const lantai = new T3.Mesh(new T3.PlaneGeometry(60, 60), new T3.MeshStandardMaterial({ color: lin("#1a1d24"), roughness: 0.35, metalness: 0.4 })); lantai.rotation.x = -P / 2; lantai.receiveShadow = true; scene.add(lantai);
  scene.add(new T3.HemisphereLight(lin("#5a6a9a"), lin("#1a1418"), 1.3));
  const bulan = new T3.DirectionalLight(lin("#9fb4ff"), 0.9); bulan.position.set(-3, 6, 4); bulan.castShadow = true; scene.add(bulan);
  const rim = new T3.DirectionalLight(lin("#ff9a50"), 0.6); rim.position.set(4, 3, -4); scene.add(rim);
  // gedung siluet jauh dgn jendela kecil (biar ada kedalaman)
  for (let i = 0; i < 14; i++) { const h = 6 + (i * 37 % 11), b = new T3.Mesh(new T3.BoxGeometry(3, h, 3), new T3.MeshStandardMaterial({ color: lin("#10131c"), emissive: lin("#1a2238"), emissiveIntensity: 0.25 })); b.position.set(-20 + i * 3.2, h / 2, -14 - (i % 3) * 3); scene.add(b); }
  const S = Sinematik(R, scene, camera, { bloom: 0.9, ambang: 1.0, ghost: 0, dof: 0, ao: 1, mblur: 0, vignette: 0.3, grain: 0.025, kontras: 1.05, saturasi: 1.08 });
  const L = Sinematik.lensa;
  const sena = A.buat("sena"), garda = A.buat("garda"); scene.add(sena.root, garda.root); A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0);
  // properti efek
  const pitaKapsul = X.pita(scene, { warna: X.EMAS, lebar: 0.075, durasi: 0.7, fungsi: (tt) => { GA.lari(sena, tt, {}); sena.root.updateMatrixWorld(true); return sena.posisi("tanganR"); } });
  const pitaL = X.pita(scene, { warna: X.EMAS, lebar: 0.05, durasi: 0.22, fungsi: (tt) => { GA.main(sena, "kombo", tt, {}); sena.root.updateMatrixWorld(true); return sena.posisi("tanganL"); } });
  const pitaR = X.pita(scene, { warna: X.EMAS, lebar: 0.05, durasi: 0.22, fungsi: (tt) => { GA.main(sena, "kombo", tt, {}); sena.root.updateMatrixWorld(true); return sena.posisi("tanganR"); } });
  const kejut = X.kejut(scene, { warna: X.UNGU, jari: 4, dur: 1.0 });
  const kaca = X.kaca(scene, { n: 200 });
  const bingkai = new T3.Mesh(new T3.BoxGeometry(2.4, 1.8, 0.08), new T3.MeshStandardMaterial({ color: lin("#2a2e36"), roughness: 0.5 })); scene.add(bingkai);
  const lubang = new T3.Mesh(new T3.PlaneGeometry(2.2, 1.6), new T3.MeshBasicMaterial({ color: lin("#05060a") })); scene.add(lubang);
  const uap = X.uap(scene, {}); const pipa = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.12, 3, 16), new T3.MeshStandardMaterial({ color: lin("#3a3f48"), metalness: 0.7, roughness: 0.4 })); pipa.rotation.z = P / 2; scene.add(pipa);
  const percik = X.percik(scene, { n: 160 });
  const lambang = X.lambang({ ukuran: 0.5 }); scene.add(lambang.grup);
  const tiang = new T3.Mesh(new T3.CylinderGeometry(0.16, 0.22, 1.0, 24), new T3.MeshStandardMaterial({ color: lin("#2a2c30"), metalness: 0.7, roughness: 0.35 })); tiang.position.set(0, 0.5, 0); scene.add(tiang);
  const intiG = new T3.Group(); intiG.position.set(0, 1.18, 0); scene.add(intiG); const inti = X.inti(intiG, { r: 0.13 });
  const teks = X.teks(camera); const layar = EfekAksi.layar();
  const SEMUA = [bingkai, lubang, pipa, tiang, intiG, lambang.grup];

  const K = [
    { n: "1 Pita jejak kapsul (lari)", dur: 2.4 }, { n: "2 Pita pukulan (kombo)", dur: 1.6 }, { n: "3 Cincin kejut ungu (hantaman EMP)", dur: 2.0 },
    { n: "4 Pecahan kaca jendela", dur: 2.2 }, { n: "5 Uap ungu pipa", dur: 2.0 }, { n: "6 Percikan dua warna", dur: 1.8 }, { n: "7 Jahitan emas jaket", dur: 2.0 },
    { n: "8 Lambang menyatu", dur: 3.0 }, { n: "9 Inti membengkak & kacau", dur: 3.0 }, { n: "10 Teks hantaman hook", dur: 1.8 }, { n: "11 Impact frame", dur: 0.6 }
  ];
  let t0 = 0; K.forEach((k) => { k.t0 = t0; t0 += k.dur; }); const DUR = t0;
  function kam(p, l, mm) { camera.position.set(...p); camera.lookAt(...l); camera.fov = L(mm); camera.updateProjectionMatrix(); }

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); let c = 0; K.forEach((k, i) => { if (t >= k.t0) c = i; }); const u = t - K[c].t0;
    SEMUA.forEach((o) => (o.visible = false)); sena.root.visible = garda.root.visible = false;
    for (const e of [pitaKapsul, pitaL, pitaR]) e.mesh.visible = false; kejut.update(-1); kaca.update(-1); uap.update(0, new V(), new V(1, 0, 0), 0); percik.update(-1, camera);
    teks.update(t, -9, ""); layar.impak(0); X.jahitanEmas(sena, 0); inti.update(t, {}); intiG.visible = false;
    if (c === 0) { sena.root.visible = true; GA.lari(sena, u, {}); sena.root.updateMatrixWorld(true); const h = sena.posisi("tanganR"); pitaKapsul.update(u, h, camera); GA.lari(sena, u, {}); sena.tangan("R", "genggam"); sena.tangan("L", "kepal");
      const r = sena.root.position; kam([r.x + 2.2, 1.1, r.z + 2.6], [r.x, 0.95, r.z + 0.3], 32); }
    if (c === 1) { sena.root.visible = true; GA.main(sena, "kombo", u, {}); sena.root.updateMatrixWorld(true); const a = sena.posisi("tanganL"), b = sena.posisi("tanganR");
      pitaL.update(u, a, camera); GA.main(sena, "kombo", u, {}); sena.root.updateMatrixWorld(true); pitaR.update(u, sena.posisi("tanganR"), camera); GA.main(sena, "kombo", u, {}); kam([2.0, 1.35, 1.6], [0, 1.15, 0.3], 30); }
    if (c === 2) { garda.root.visible = true; GA.main(garda, "hantamEMP", u, {}); A.dial(garda, 0, 1); kejut.update(u - 0.72, new V(0, 0.15, 0.25), 0); kam([3.2, 1.6, 4.6], [0, 0.6, 0], 26); }
    if (c === 3) { bingkai.visible = lubang.visible = true; bingkai.position.set(0, 1.4, -1); lubang.position.set(0, 1.4, -0.95); kaca.ledak(new V(0, 1.4, -0.95), new V(0.15, 0.1, 1), { lebar: 2.2, tinggi: 1.6, kuat: 1, lantai: 0 }); kaca.update(u - 0.2); kam([1.6, 1.1, 3.6], [0, 1.0, 0], 26); }
    if (c === 4) { pipa.visible = true; pipa.position.set(0, 1.8, 0); uap.update(u, new V(0.2, 1.8, 0.12), new V(0.3, -0.2, 1), Math.min(1, u * 2)); kam([1.8, 1.6, 3.2], [0.4, 1.6, 0.6], 30); }
    if (c === 5) { const kt = Math.floor(u / 0.6), dt = u - kt * 0.6; percik.ledak(new V(0, 1.2, 0), new V(kt % 2 ? 0.6 : -0.6, 0.6, 0.4), { kuat: 1, sebar: 1.1 }); percik.update(dt, camera); kam([0, 1.3, 3.0], [0, 1.15, 0], 30); }
    if (c === 6) { sena.root.visible = true; GA.main(sena, "bangkitKepal", 2.2, {}); X.jahitanEmas(sena, ss(u / 1.2)); kam([0.6, 1.3, 2.1], [0, 1.15, 0], 34); }
    if (c === 7) { lambang.grup.visible = true; lambang.grup.position.set(0, 1.3, 0); lambang.update(u, { gabung: ss(u / 1.6), nyala: 1, denyut: 1, tSatu: 1.6 }); kam([0, 1.3, 1.6], [0, 1.3, 0], 40); }
    if (c === 8) { tiang.visible = intiG.visible = true; const bs = ss(u / 1.5), ka = u > 1.0 ? ss((u - 1.0) / 0.6) : 0, un = u > 2.0 ? ss((u - 2.0) / 0.5) : 0; intiG.updateMatrixWorld(true); kam([0.9, 1.45, 1.6], [0, 1.15, 0], 36); camera.updateMatrixWorld(); inti.update(t, { besar: bs, kacau: ka, ungu: un, kamera: camera }); }
    if (c === 9) { sena.root.visible = true; GA.lari(sena, u + 3, {}); sena.tangan("R", "genggam"); const r = sena.root.position; kam([r.x + 0.4, 1.2, r.z + 3.4], [r.x, 1.0, r.z], 30); teks.update(u, 0.1, "Bisa meledak.", { dur: 1.6 }); }
    if (c === 10) { garda.root.visible = true; GA.main(garda, "hantamEMP", 0.74, {}); kam([2.6, 1.2, 3.4], [0, 0.6, 0], 30); layar.impak(u > 0.1 && u < 0.4 ? 1 : 0, 3); }
    for (const k of [sena, garda]) if (k.root.visible) { k.lihat(null); k.update(t, 1 / 30); }
    S.render(t); const el = document.getElementById("time"); if (el) el.textContent = t.toFixed(2) + " · " + K[c].n;
  }
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let main = false, tA = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; tA = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - tA) % DUR; seek.value = tm; update(tm); } })();
  window.LabVfx = { update, render: update, DUR, K };
  update(0.5);
})();
