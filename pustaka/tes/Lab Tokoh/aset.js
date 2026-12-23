/* LAB ASET — kebutuhan "Pura-Pura Sakit": lari, warga figuran, bersila + makan, kucing & ayam, buku catatan RT. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 15;
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const joni = Rig3D.buat("joni"); scene.add(joni.root);
  const W = Rig3D.WARGA.map((n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; });
  const darto = Rig3D.buat("pak_darto"); scene.add(darto.root);
  const tikar = Properti.tikar({ lebar: 3.0, panjang: 1.6 }); tikar.position.set(10, 0, 0); scene.add(tikar);
  const makan = [W[0], W[1], darto, W[5]], posMakan = [[9.0, -0.35, 0], [9.75, -0.35, 0], [10.55, -0.35, 0], [11.3, -0.35, 0]];
  const piring = makan.map(() => { const p = Properti.piringNasi(); scene.add(p); return p; });
  const sendok = makan.map((k) => { const s = Properti.sendok(); const tg = k.J.tanganR.getObjectByName("telapakR"); tg.add(s); s.position.set(0, -0.055, 0.02); s.rotation.set(-0.5, 0, 0); return s; });
  const kucing = Hewan.kucing(); scene.add(kucing.root); const ayam = [Hewan.ayam({ fase: 0 }), Hewan.ayam({ warna: "#b8642a", ekor: "#2a1a10", fase: 0.7 })]; ayam.forEach((a) => scene.add(a.root));
  const buku = Properti.bukuCatatan(); buku.position.set(-10, 1.0, 0); buku.rotation.x = 0.9; scene.add(buku);
  const KARTU = [
    { n: "Lari (fase melayang, siku memompa)", t0: 0 }, { n: "Warga figuran (9 variasi)", t0: 3 }, { n: "Bersila + makan di tikar", t0: 6 },
    { n: "Kucing tidur → kabur · ayam mematuk → lari panik", t0: 10 }, { n: "Buku catatan Pak RT (petunjuk)", t0: 13 }
  ];
  function update(t) {
    t = Math.max(0, Math.min(DUR - 0.001, t)); let i = 0; KARTU.forEach((k, j) => { if (t >= k.t0) i = j; }); const u = t - KARTU[i].t0;
    joni.root.visible = i === 0; W.forEach((k) => (k.root.visible = i === 1 || makan.includes(k) && i === 2)); darto.root.visible = i === 2;
    let cp, lk, mm = 40;
    if (i === 0) { Gerak.jalan(joni, u, { gaya: "lari", asal: [0, -3] }); joni.tangan("L", "kepal"); joni.tangan("R", "kepal"); joni.setEkspresiLangsung("senang"); joni.update(t, 1 / 30);
      const rp = joni.root.position; cp = [rp.x + 3.2, 0.7, rp.z + 0.4]; lk = [rp.x, 0.8, rp.z + 0.4]; mm = 32; }
    else if (i === 1) { W.forEach((k, j) => { Gerak.diam(k, t + j, { asal: [-3.2 + j * 0.8, 0] }); k.tangan("L", "santai"); k.tangan("R", "santai"); k.setEkspresiLangsung(["senang", "kalem", "curiga"][j % 3]); k.update(t, 1 / 30); });
      cp = [1.8, 1.3, 5.6]; lk = [0, 0.9, 0]; mm = 30; }
    else if (i === 2) { makan.forEach((k, j) => { const inf = Gerak.bersila(k, t, { asal: [posMakan[j][0], posMakan[j][1]], arah: posMakan[j][2], lantaiY: 0.008, fase: j * 0.8, lahap: k === darto ? 1.6 : 1 }); piring[j].position.copy(inf.piring).setY(inf.piring.y - 0.012); piring[j].rotation.y = posMakan[j][2]; k.setEkspresiLangsung(k === darto ? "senang" : "kalem"); k.update(t, 1 / 30); });
      cp = [10.9, 1.25, 2.3]; lk = [10.2, 0.55, 0]; mm = 40; }
    else if (i === 3) { kucing.update(t, { mode: "kabur", tAwal: 11.0, arah: 1.2 }); kucing.root.position.set(-0.3, 0, 0).add(kucing.root.userData.geser);
      ayam.forEach((a, j) => { a.update(t, { mode: "lari", tAwal: 11.5 + j * 0.2, arah: -1.0 - j * 0.6 }); a.root.position.set(0.3 + j * 0.35, 0, 0.3 - j * 0.2).add(a.root.userData.geser); a.root.rotation.y = -1.0 - j * 0.6; });
      kucing.root.rotation.y = t >= 11 ? 1.2 : 0; cp = [0.4, 0.8, 2.2]; lk = [0.1, 0.12, 0]; mm = 30; }
    else { buku.userData.buka(ss((u - 0.3) / 0.5)); cp = [-10, 1.36, 0.32]; lk = [-10, 1.0, 0]; mm = 70; }
    [kucing.root, ...ayam.map((a) => a.root)].forEach((r) => (r.visible = i === 3)); piring.forEach((p) => (p.visible = i === 2)); tikar.visible = i === 2; buku.visible = i === 4;
    camera.position.fromArray(cp); const l = new V().fromArray(lk); camera.lookAt(l); camera.fov = L(mm); camera.updateProjectionMatrix();
    key.position.set(l.x + 2.5, 4.2, l.z + 3.2); key.target.position.copy(l); Object.assign(key.shadow.camera, { left: -4, right: 4 }); key.shadow.camera.updateProjectionMatrix();
    S.set({ fokus: camera.position.distanceTo(l), bukaan: mm > 60 ? 5 : 2 }); S.render(t);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + KARTU[i].n;
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; };
  seek.oninput = () => { tm = +seek.value; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabAset = { update, render: update, DUR };
  update(0.5);
})();
