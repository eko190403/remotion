/* LAB GERAK #11 — KONTAK (Joni): berbaring pura-pura sakit, bangun meloncat dari kasur (kompres ikan asin terlempar),
   duduk & berdiri dari kursi, menerima & menggenggam cangkul dua tangan. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 19;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const sek = Sekunder.buat(joni), L = Sinematik.lensa;
  // ---- properti ----
  const KASUR_T = 0.13, kasur = Properti.kasur({ tebal: KASUR_T }); kasur.position.set(0.18, 0, -0.15); scene.add(kasur);
  const selimut = Properti.selimut({ lebar: 1.0, panjang: 0.95, tinggi: 0.14 }); selimut.position.set(0.18, KASUR_T + 0.01, 0.42); scene.add(selimut);
  const bantal = Properti.bantal(); bantal.scale.set(1.15, 1.7, 1.1); scene.add(bantal);
  const kursi = Properti.kursi({ tinggi: 0.45 }); kursi.position.set(2.6, 0, -0.3); scene.add(kursi);
  const cangkul = Properti.cangkul(); scene.add(cangkul);
  const ikan = Properti.ikanAsin(); ikan.scale.setScalar(1.25); scene.add(ikan);
  const BARING = { pos: [0, 0.2], arah: 0, kasurY: KASUR_T, batuk: [4.0, 4.55] };
  // bantal diletakkan di bawah kepala pada pose berbaring (sekali, tetap)
  Gerak.berbaring(joni, 0, BARING); joni.root.updateMatrixWorld(true);
  { const h = joni.J.tengkorak.getWorldPosition(new V()); bantal.position.set(h.x, KASUR_T - 0.02, h.z + 0.02); }
  // kompres ikan asin: menempel di dahi; saat meloncat terlempar parabola lalu jatuh di kasur
  const T_LONCAT = 6.6, LEPAS = T_LONCAT + 0.12;
  const dahi = (t) => { const q = joni.J.tengkorak; const p = q.localToWorld(new V(0.0, 0.15, 0.245)); const r = q.getWorldQuaternion(new T3.Quaternion()); return { p, r }; };
  let ikanAwal = null;
  function hitungIkanAwal() { poseDi(LEPAS); joni.root.updateMatrixWorld(true); const d = dahi(); ikanAwal = { p: d.p.clone(), r: d.r.clone() }; }
  function letakIkan(t) {
    if (t < LEPAS || !ikanAwal) { const d = dahi(); ikan.position.copy(d.p); ikan.quaternion.copy(d.r); ikan.rotateX(-0.35); ikan.rotateZ(0.15); ikan.visible = t < 14; return; }
    const s = t - LEPAS, T = 0.75, sj = Math.min(s, T), v = new V(0.35, 2.6, -0.5), g = 9.8;
    const p = ikanAwal.p.clone().add(v.clone().multiplyScalar(sj)); p.y -= 0.5 * g * sj * sj; p.y = Math.max(p.y, KASUR_T + 0.008);
    ikan.position.copy(p); ikan.quaternion.copy(ikanAwal.r); ikan.rotateX(-1.1 + sj * 14); ikan.rotateZ(sj * 6); if (s >= T) ikan.rotation.set(-P / 2, 0, 2.2);
  }
  // ---- kartu ----
  const KARTU = [
    { n: "Berbaring pura-pura sakit (intip pintu, batuk lebay)", t0: 0 },
    { n: "Bangun meloncat dari kasur — kompres ikan asin terlempar", t0: 6 },
    { n: "Duduk & berdiri dari kursi", t0: 9 },
    { n: "Menerima & menggenggam cangkul (dua tangan)", t0: 14 }
  ];
  const kartu = (t) => { let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); return i; };
  function cangkulDi(t) {   // diserahkan dari depan (luar layar) lalu dipegang tegak
    const u = t - 14, k1 = ss((u - 0.2) / 0.9), k2 = ss((u - 1.4) / 0.5);
    cangkul.position.set(lerp(2.95, 2.6, k1), lerp(0.75, 0.04, k1), lerp(1.9, 0.74, k1) - 0.02 * k2);
    cangkul.rotation.set(lerp(-1.1, 0.26, k1), lerp(0.6, 0.25, k1), lerp(0.5, -0.14, k1));
    cangkul.updateMatrixWorld(true);
  }
  function poseDi(t) {
    const i = kartu(t); joni.topi(i >= 2); joni.lihat(null); joni.st.kedipManual = null; joni.st.visem = null;
    if (i <= 1) {
      const intip = ss((t - 2.0) / 0.3) * (1 - ss((t - 3.4) / 0.3));
      const o = Object.assign({}, BARING, { tolehKepala: 0.55 * intip, ke: [0.95, 0.35] });
      if (i === 0) { Gerak.berbaring(joni, t, o); joni.setEkspresiLangsung(intip > 0.5 ? "intip" : "sakit"); if (intip > 0.5) joni.lihat(new V(3, 1.0, -0.6)); }
      else { const r = Gerak.bangunMeloncat(joni, t, T_LONCAT, o); joni.setEkspresiLangsung(t < T_LONCAT ? "sakit" : t < T_LONCAT + 0.12 ? "kaget" : "senang"); }
    } else if (i === 2) {
      Gerak.duduk(joni, t, { kursi: [2.6, -0.3], arah: 0, dudukY: 0.45, tDuduk: 9.5, tBerdiri: 12.3 }); joni.setEkspresiLangsung(t < 12.3 ? "kalem" : "senang");
    } else {
      Gerak.diam(joni, t, { asal: [2.6, 0.6] }); cangkulDi(t); const u = t - 14, raih = ss((u - 0.5) / 0.6), lemas = ss((u - 2.6) / 0.6);
      const gp = cangkul.userData.gagang, a = cangkul.localToWorld(gp.atas.clone()), b = cangkul.localToWorld(gp.bawah.clone()), sumbu = a.clone().sub(b).normalize();
      for (const [s, sx, titik] of [["L", 1, a], ["R", -1, b]]) {
        const bahu = joni.posisi("bahu" + s), hadap = titik.clone().sub(bahu).normalize();
        const pole = bahu.clone().add(new V(sx * 0.6, -0.5, -0.3));
        if (raih >= 0.999) joni.genggamBatang(s, titik, sumbu, hadap, pole, 1);
        else { const rest = joni.posisi("tangan" + s); joni.ik("tangan" + s, rest.lerp(titik, raih), pole); joni.tangan(s, "santai", "buka", raih); }
      }
      joni.J.bahuL.rotation.z -= 0.08 * lemas; joni.J.bahuR.rotation.z += 0.08 * lemas; joni.J.kepala.rotation.x += 0.12 * lemas; joni.J.kepala.rotation.y += 0.25 * lemas;
      joni.setEkspresiLangsung(u < 0.4 ? "kaget" : u < 2.6 ? "curiga" : "datar");
      if (lemas > 0.5) joni.lihat(camera.position.clone());
    }
  }
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); const i = kartu(t);
    if (!ikanAwal) hitungIkanAwal();
    cangkul.visible = i === 3; if (i !== 3) cangkul.position.set(0, -5, 0);
    poseDi(t); sek.update(t, poseDi); joni.update(t, 1 / 30); joni.root.updateMatrixWorld(true); letakIkan(t);
    const C = [[[1.45, 1.35, 1.25], [0.0, 0.3, -0.35], 32], [[2.6, 1.4, 2.4], [0.45, 0.55, -0.05], 32], [[4.4, 1.15, 1.2], [2.6, 0.75, -0.1], 38], [[3.35, 1.35, 2.75], [2.6, 1.0, 0.6], 45]][i];
    camera.position.fromArray(C[0]); const l = new V().fromArray(C[1]); camera.lookAt(l); camera.fov = L(C[2]); camera.updateProjectionMatrix();
    key.position.set(l.x + 2.5, 4.2, l.z + 3.2); key.target.position.copy(l);
    S.set({ fokus: camera.position.distanceTo(l), bukaan: 3 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabKontak = { update, render: update, DUR, joni, poseDi };
  update(1.0);
})();
