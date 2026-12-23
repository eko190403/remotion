/* LAB GAYA TOKOH — lihat semua pemeran baru: pilih tokoh, putar, uji berdiri/jalan/duduk. window.LabGaya.lihat({tokoh:[...], putar, gerak, t, wajah}) untuk potret otomatis. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, R = new T3.WebGLRenderer({ canvas: document.getElementById("c"), antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 0.6; const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, 0.05, 3000);
  Suasana.PRESET.lab = Object.assign({}, Suasana.PRESET.pagi, { arah: [-0.45, 0.55, 0.85] });
  const W = Suasana.buat(scene, { preset: "lab" }), S = Sinematik(R, scene, cam, { bloom: 0.1, ghost: 0, ambang: 1.6, dof: 0, ao: 0, mblur: 0, vignette: 0.15, grain: 0 });
  const ln = new T3.Mesh(new T3.CircleGeometry(30, 48), new T3.MeshStandardMaterial({ color: new T3.Color("#c9b48a").convertSRGBToLinear(), roughness: 0.95 })); ln.rotation.x = -P / 2; ln.receiveShadow = true; scene.add(ln);
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.95, 0.88), 0.5); scene.add(isi);
  const ada = {}, batang = []; const ambil = (n) => ada[n] || (ada[n] = (() => { const k = Rig3D.buat(n); scene.add(k.root); return k; })());
  function ukur() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (S.ukur) S.ukur(); } addEventListener("resize", ukur); ukur();
  function lihat(o) {
    for (const n in o.uji || {}) if (!Rig3D.TOKOH[n]) GayaTokoh.buat(n, o.uji[n]);
    const T = o.tokoh, n = T.length, jr = o.jarak || 0.95; for (const k in ada) ada[k].root.visible = false;
    T.forEach((nm, i) => { const k = ambil(nm), x = (i - (n - 1) / 2) * jr, a = (o.putar || 0) * P / 180; k.root.visible = true; if (o.gerak === "jalan") Gerak.jalan(k, (o.t || 0.3) + i * 0.17, { asal: [x, 0], arah: a, diTempat: true }); else if (o.gerak === "duduk") Gerak.duduk(k, o.t || 1, { kursi: [x, 0], arah: a, dudukY: 0.45, tDuduk: -5 });      else if (o.gerak === "bersila") Gerak.bersila(k, o.t || 1, { asal: [x, 0], arah: a, makan: false });
      else if (o.gerak === "jongkok") GerakX.jongkokRaih(k, o.t || 1, { asal: [x, 0], arah: a, turun: 1, target: new V(x + Math.sin(a) * 0.45, 0.12, Math.cos(a) * 0.45), raih: 1, s: "R", bentuk: "genggam" });
      else if (o.gerak === "lompat") Gerak.lompat(k, o.t || 0.55, { asal: [x, 0], arah: a });
      else Gerak.diam(k, (o.t || 0) + i, { asal: [x, 0], arah: a }); if (o.gerak !== "jongkok") { k.tangan("L", "santai"); k.tangan("R", "santai"); } 
      const W2 = (px, py, pz) => k.root.localToWorld(new V(px, py, pz)); k.root.updateMatrixWorld(true); const b = k.J.perut.localToWorld(new V(0, k.U.bahuY, 0)), hd = new V(Math.sin(a), 0, Math.cos(a)), sp = new V(Math.cos(a), 0, -Math.sin(a)), dr = (kn, at, dp) => b.clone().addScaledVector(sp, kn).addScaledVector(hd, dp).add(new V(0, at, 0)); batang[i] && (batang[i].visible = false);
      if (o.aksi === "sorak") for (const s of ["L", "R"]) { const q = s === "L" ? 1 : -1; k.ik("tangan" + s, dr(q * 0.42, 0.36, 0.12), dr(q * 0.9, -0.1, 0)); k.tangan(s, "santai", "buka", 1); }
      if (o.aksi === "pegang") { const m = batang[i] || (batang[i] = new T3.Mesh(new T3.CylinderGeometry(0.02, 0.02, 1.2, 14), new T3.MeshStandardMaterial({ color: 0x6b4020 }))); if (!m.parent) scene.add(m); m.castShadow = true; m.visible = true; const p = dr(0, -0.16, 0.34), ar = sp.clone().addScaledVector(new V(0, 1, 0), 0.35).normalize(); m.position.copy(p); m.quaternion.setFromUnitVectors(new V(0, 1, 0), ar); for (const s of ["L", "R"]) { const q = s === "L" ? 1 : -1; k.genggamBatang(s, p.clone().addScaledVector(ar, q * 0.15), ar, hd.clone().multiplyScalar(0.6).add(new V(0, 0.8, 0)), dr(q * 0.8, -0.6, 0), 1); } }
      if (o.toleh) { k.J.kepala.rotation.y += o.toleh; }
      if (o.angguk) k.J.kepala.rotation.x += o.angguk;
      k.setEkspresiLangsung(o.ekspresi || "kalem"); k.lihat(new V(0, 1.2, 9)); k.update(o.t || 0, 1 / 30); });
    const tg = o.wajah ? 1.28 : 0.86, lb = Math.max((n * jr + 0.1) / cam.aspect, o.wajah ? 1.05 : 2.05), d = lb / 2 / Math.tan(cam.fov * P / 360); cam.position.set(0, tg + 0.12, d); cam.lookAt(0, tg, 0); isi.position.set(0, 2, d); W.sun.target.position.set(0, 0.8, 0); W.sun.target.updateMatrixWorld(); if (W.update) W.update(0, 0, cam); if (W.sky) W.sky.position.copy(cam.position); S.set({ fokus: d, paparan: 0.6 }); S.render(o.t || 0);
  }
  const pl = document.getElementById("pilih"), pt = document.getElementById("putar"), gr = document.getElementById("gerak"); pl.innerHTML = '<option value="*">Semua</option>' + WARGA_BARU.map((n) => `<option value="${n}">${Rig3D.TOKOH[n].label}</option>`).join("");
  const maju = (d) => { pl.selectedIndex = (pl.selectedIndex + d + pl.options.length) % pl.options.length; }; document.getElementById("sblm").onclick = () => maju(-1); document.getElementById("ssdh").onclick = () => maju(1);
  let otomatis = false; window.LabGaya = { lihat(o) { otomatis = true; ukur(); lihat(o); }, ambil };
  (function putar(ms) { requestAnimationFrame(putar); if (!otomatis) lihat({ tokoh: pl.value === "*" ? WARGA_BARU : [pl.value], putar: +pt.value, gerak: gr.value, t: (ms || 0) / 1000 }); })();
})();
