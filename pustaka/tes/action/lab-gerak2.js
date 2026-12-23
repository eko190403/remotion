/* LAB GERAK AFTERGLOW 2 — 15 gerak baru dengan properti uji (tepi atap, kabel, soket+inti, kapsul, atap tujuan). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, GA = GerakAksi;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa, lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const sena = A.buat("sena"), garda = A.buat("garda"); scene.add(sena.root, garda.root);
  A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0);
  const beton = new T3.MeshStandardMaterial({ color: lin("#8a8580"), roughness: 0.9 }), besi = new T3.MeshStandardMaterial({ color: lin("#2a2c30"), roughness: 0.5, metalness: 0.6 });
  const kotak = (w, h, d, x, y, z, m) => { const b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m || beton); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  // properti
  const ATAP_Y = 1.0, atap = kotak(3.2, ATAP_Y, 2, 0, ATAP_Y / 2, -0.7);            // tepi depan di z = 0.3 (duduk)
  const atapTuju = kotak(2.4, 1.4, 2.2, 0, 0.7, 2.85);                              // tabrakNaik mendarat (y 1.4, mulai z 1.75)
  const kabel = new T3.Mesh(new T3.CylinderGeometry(0.018, 0.018, 4, 10), besi); kabel.rotation.z = P / 2; kabel.position.set(0, 2.45, 0); scene.add(kabel);
  const tiang = new T3.Mesh(new T3.CylinderGeometry(0.1, 0.14, 0.98, 20), besi); tiang.position.set(0, 0.49, 0.42); tiang.castShadow = true; scene.add(tiang);
  const inti = new T3.Mesh(new T3.SphereGeometry(0.1, 32, 16), new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 2.0, 1.6), toneMapped: false })); inti.position.set(0, 1.12, 0.42); scene.add(inti);
  const K = A.kapsul(); scene.add(K.grup);
  const atur = (o) => { atap.visible = o === "atap"; atapTuju.visible = o === "tuju"; kabel.visible = o === "kabel"; tiang.visible = inti.visible = o === "inti"; };

  const SEG = [
    { n: "Garda — menoleh", g: "menoleh", k: garda, sudut: 0.9, d: 3.0, lh: 0.9 },
    { n: "Sena — balik lari", g: "balikLari", k: sena },
    { n: "Sena — mendarat berguling", g: "mendaratGuling", k: sena, sudut: 1.45 },
    { n: "Rebut kapsul (dua tokoh)", g: "rebutKapsul", dua: true, sudut: 1.57, d: 2.6, lh: 1.0 },
    { n: "Garda — gantung kabel", g: "gantungKabel", k: garda, prop: "kabel", sudut: 0.6, d: 3.6, lh: 1.6 },
    { n: "Sena — seret & raih", g: "seretRaih", k: sena, sudut: 1.0, d: 2.6, lh: 0.3 },
    { n: "Sena — selip saku", g: "selipSaku", k: sena, sudut: 0.8, d: 2.2, lh: 0.65 },
    { n: "Sena — pakai sarung tangan", g: "pakaiSarung", k: sena, sudut: 0.35, d: 1.6, lh: 1.25 },
    { n: "Sena — tabrak naik", g: "tabrakNaik", k: sena, prop: "tuju", sudut: 1.4, d: 4.2, lh: 1.2 },
    { n: "Sena — tancap kapsul", g: "tancapKapsul", k: sena, prop: "inti", sudut: 0.9, d: 2.0, lh: 1.0 },
    { n: "Sena — tangkup inti", g: "tangkupInti", k: sena, prop: "inti", sudut: 0.45, d: 1.5, lh: 1.15 },
    { n: "Garda — angkat tangan", g: "angkatTangan", k: garda, prop: "inti", sudut: 0.9, d: 2.4, lh: 1.3, low: true },
    { n: "Lepas tangan (dua tokoh)", g: "lepasTangan", dua: true, prop: "inti", sudut: 1.57, d: 2.4, lh: 1.1 },
    { n: "Duduk di tepi atap (dua tokoh)", g: "duduk", duduk: true, prop: "atap", sudut: 0.5, d: 3.4, lh: 1.0 },
    { n: "Tos kepal (dua tokoh, duduk)", g: "tosKepal", tos: true, prop: "atap", sudut: 0.15, d: 2.4, lh: 1.25 },
    { n: "Rangkai: balik lari -> lari", rangkai: [{ g: "balikLari" }, { g: "lari", dur: 1.4 }], sudut: 1.3, d: 4.2 },
    { n: "Rangkai: mendarat guling -> lari", rangkai: [{ g: "mendaratGuling" }, { g: "lari", dur: 1.2 }], sudut: 1.3, d: 4.6 }
  ];
  let t0 = 0; SEG.forEach((s) => { s.dur = s.rangkai ? s.rangkai.reduce((a, x) => a + (x.dur || GA.DEF[x.g].dur), 0) : (s.dur || GA.DEF[s.g].dur) + (s.duduk ? 0.8 : 0); s.t0 = t0; t0 += s.dur + 0.3; }); const DUR = t0;

  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t));
    let s = SEG[0]; for (const x of SEG) if (t >= x.t0) s = x;
    const u = Math.min(t - s.t0, s.dur); atur(s.prop); K.grup.visible = false;
    sena.root.visible = !!(s.dua || s.duduk || s.tos || s.k === sena || s.rangkai); garda.root.visible = !!(s.dua || s.duduk || s.tos || s.k === garda);
    A.sarungTangan(sena, "R", s.g === "tangkupInti" || s.g === "lepasTangan" || s.g === "tosKepal", 0);
    let fokus = new V(0, 1, 0);
    if (s.rangkai) { GA.rangkai(sena, s.rangkai, u, { asal: [0, -1.5], arah: 0 }); fokus = sena.root.position.clone(); fokus.y = 0.9; }
    else if (s.g === "rebutKapsul") {
      const c = new V(0.04 * Math.sin(u * 4), 1.02, 0.03 * Math.sin(u * 3.1));
      GA.main(sena, "rebutKapsul", u, { asal: [0, -0.42], arah: 0, benda: c }); GA.main(garda, "rebutKapsul", u + 0.4, { asal: [0, 0.46], arah: P, benda: c });
      K.grup.visible = true; K.grup.position.copy(c); K.grup.rotation.set(0, 0, 0); fokus = c;
    } else if (s.g === "lepasTangan") {
      GA.main(sena, "lepasTangan", u, { asal: [0, 0.0], arah: 0, target: inti.position }); GA.main(garda, "lepasTangan", u, { asal: [0, 0.86], arah: P, target: inti.position }); fokus = inti.position.clone();
    } else if (s.duduk || s.tos) {
      const o = { asal: [0.36, 0.05], arah: 0, dasarY: ATAP_Y }, og = { asal: [-0.36, 0.05], arah: 0, dasarY: ATAP_Y };
      if (s.duduk) { GA.main(sena, "duduk", t - s.t0, o); GA.main(garda, "duduk", t - s.t0 + 0.0, og); }
      else { const tos = new V(0, ATAP_Y + 0.42, 0.62); GA.main(sena, "tosKepal", u, Object.assign({ tos, tosArah: new V(-1, 0, 0) }, o)); GA.main(garda, "tosBalas", u, Object.assign({ tos, tosArah: new V(1, 0, 0) }, og)); }
      fokus = new V(0, ATAP_Y + 0.5, 0.3);
    } else {
      const k = s.k, o = { asal: [0, s.prop === "inti" ? 0 : 0], arah: 0 };
      if (s.g === "gantungKabel") Object.assign(o, { kabel: new V(0, 2.45, 0), arahKabel: new V(1, 0, 0) });
      if (s.g === "seretRaih") { o.benda = new V(-0.12, 0.04, 1.85); K.grup.visible = true; K.grup.position.copy(o.benda); K.grup.rotation.set(0, 0, P / 2); }
      if (s.prop === "inti") o.target = s.g === "tancapKapsul" ? inti.position.clone().add(new V(0, -0.03, -0.17)) : inti.position.clone();
      if (s.g === "tancapKapsul") o.tumpu = new V(0.085, 0.99, 0.37);
      if (s.g === "angkatTangan") o.target = inti.position.clone().add(new V(0, 0.3, 0.4));
      GA.main(k, s.g, u, o);
      const ud = k.root.userData;
      if (s.g === "selipSaku" && ud.kapsulTitik) { K.grup.visible = ud.saku < 0.98; K.grup.position.copy(ud.kapsulTitik); }
      if (s.g === "tancapKapsul" && ud.kapsulTitik) { K.grup.visible = true; K.grup.position.copy(ud.kapsulTitik); K.grup.quaternion.setFromUnitVectors(new V(0, 1, 0), ud.kapsulArah); }
      if (s.g === "pakaiSarung") A.sarungTangan(sena, "R", ud.sarung > 0.5, 0);
      fokus = k.root.position.clone(); fokus.y = s.lh; if (s.g === "seretRaih") fokus.z += 0.95;
    }
    K.update(t, { lampu: 0.6 });
    for (const k of [sena, garda]) if (k.root.visible) { k.lihat(null); k.update(t, 1 / 30); }
    if (s.g === "angkatTangan") { garda.lihat(inti.position.clone().add(new V(0, 0.3, 0.4))); garda.update(t, 1 / 30); }
    const sd = s.sudut == null ? 1.25 : s.sudut, d = s.d || 3.6, c = new V(fokus.x, s.lh || 0.9, fokus.z);
    camera.position.set(c.x + Math.sin(sd) * d, s.low ? 0.55 : c.y + 0.25, c.z + Math.cos(sd) * d); camera.lookAt(c); camera.fov = L(s.d && s.d < 2.2 ? 40 : 32); camera.updateProjectionMatrix();
    key.position.set(c.x + 2.5, 4.2, c.z + 3.2); key.target.position.set(c.x, 0, c.z); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.5 }); key.shadow.camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(c), bukaan: 1.2 }); S.render(t);
    const el = document.getElementById("time"); if (el) el.textContent = t.toFixed(2) + " · " + s.n + " " + u.toFixed(2);
  }
  let main = false, tA = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  seek.max = DUR;
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; tA = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - tA) % DUR; seek.value = tm; update(tm); } })();
  window.LabGerak2 = { update, render: update, DUR, SEG, sena, garda, inti };
  update(0.3);
})();
