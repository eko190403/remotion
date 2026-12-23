/* LAB GERAK "GORENGAN GRATIS" — 10 kartu × 4 dtk, studio netral bergaya komik. Lapak di asal menghadap +Z (pembeli di +Z, Mak Ijah di belakang meja). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, G = GerakLucu, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const { R, scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const NAMA = ["1 Menggoreng (uap)", "2 Menyisihkan dua gorengan", "3 Tahun 1: terima kasih + membungkuk", "4 Tahun 2: cuma mengangguk", "5 Tahun 3: ambil sambil main HP, terus jalan", "6 Teh tawar, tangan di perut", "7 Darto: Pelit amat!", "8 Pak RT bagi nasi kotak, difoto", "9 Mak Ijah limbung, terduduk", "10 Memandangi dua gorengan, akhirnya makan"], D = 4, DUR = NAMA.length * D;
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; }, ijah = tk("mak_ijah"), darto = tk("pak_darto"), rt = tk("pak_rt"), W1 = tk("warga_peci"), W2 = tk("warga_ibu_biru"), SEMUA = [ijah, darto, rt, W1, W2], add = (o) => (scene.add(o), o);
  const lapak = add(PR.lapakGorengan()), T = lapak.userData.titik, AT = T.piring.y, sutil = add(PR.sutil()), piring = add(PR.piringKecil()), g1 = add(PR.gorengan({ jenis: "bakwan", seed: 11 })), g2 = add(PR.gorengan({ jenis: "tempe", seed: 12 })), gelas = add(PR.gelasTeh()), hp = add(PR.hp()), kotak = add(PR.nasiKotak()), UAP = PR.uap(scene);
  const BENDA = [lapak, sutil, piring, g1, g2, gelas, hp, kotak]; let cam;
  const CAM = () => camera.position.clone(), kepala = (k) => k.posisi("kepala").add(v3(0, 0.2, 0)), RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const PIRING = v3(0.02, AT, 0.24), isiPiring = (i) => PIRING.clone().add(v3(i ? 0.035 : -0.035, 0.006, 0));
  const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const tangan = (k, s, target, pole, bentuk, w) => { k.ik("tangan" + s, target, pole); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const dekat = (k, s, target, w, bentuk, pole) => { const sx = s === "L" ? 1 : -1, ist = RL(k, sx * 0.2, k.U.pinggul - 0.02, 0.05); tangan(k, s, ist.lerp(target, ss(w)), pole || RL(k, sx * 0.7, k.U.pinggul, -0.25), bentuk); };
  function aduk(t, u, kuat) {   // Mak Ijah di depan kompor mengaduk wajan
    const w = T.wajan, a = t * 5 * kuat, hand = w.clone().add(v3(Math.cos(a) * 0.07 * kuat + 0.02, 0.3, Math.sin(a) * 0.05 * kuat + 0.06));
    tangan(ijah, "R", hand, RL(ijah, -0.7, ijah.U.pinggul, -0.1)); sutil.visible = true; sutil.position.copy(ijah.posisi("tanganR")); sutil.rotation.set(0.25 + 0.15 * Math.sin(a), 0, 0.2 * Math.cos(a));
  }

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); lapak.visible = true; UAP.update(t, T.wajan, 0.8);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); G.gepeng(k, 1); k.lihat(null); k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const tampil = (...ks) => ks.forEach((k) => (k.root.visible = true)), diam = (k, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a }); };
    const piringDiMeja = (n) => { piring.visible = true; piring.position.copy(PIRING); [g1, g2].forEach((g, j) => { g.visible = j < n; g.position.copy(isiPiring(j)); g.rotation.set(0, j * 1.3, 0); }); };

    if (i === 0) { diam(ijah, -0.38, -0.56, 0); aduk(t, u, 1); dekat(ijah, "L", RL(ijah, 0.17, ijah.U.pinggul + 0.05, -0.02), 1, "santai"); ijah.setEkspresiLangsung("senang"); ijah.lihat(T.wajan); kamera(0.9, 1.35, 1.55, -0.25, 1.0, -0.2, 30); }
    else if (i === 1) {   // dua kali bolak-balik tampah -> piring dengan tangan kiri
      diam(ijah, 0.0, -0.56, 0.15); ijah.setEkspresiLangsung("senang"); piring.visible = true; piring.position.copy(PIRING).add(v3(0, 0, 0.06 * ss((u - 2.5) / 0.6)));
      const trip = (u0, g, j) => { const a = ss((u - u0) / 0.4), b = ss((u - u0 - 0.45) / 0.5), ambil = T.tampah.clone().add(v3(-0.05 + j * 0.08, 0.02, 0.04)), taruh = isiPiring(j).add(v3(0, 0, piring.position.z - PIRING.z)); return { a, b, ambil, taruh, pos: ambil.clone().lerp(taruh, b) }; };
      const A = trip(0.3, g1, 0), B = trip(1.4, g2, 1), aktif = u < 1.3 ? A : B, kembali = u < 1.3 ? 1 : ss((2.5 - u) / 0.3), ist = RL(ijah, 0.2, ijah.U.pinggul, 0.05);
      const tgt = u < 0.3 ? ist : u < 0.7 ? ist.lerp(A.ambil, A.a) : u < 1.3 ? A.pos : u < 1.4 ? A.taruh.clone().lerp(B.ambil, ss((u - 1.3) / 0.1)) : u < 1.8 ? A.taruh.clone().lerp(B.ambil, B.a) : u < 2.4 ? B.pos : B.taruh.clone().lerp(ist, ss((u - 2.4) / 0.4));
      tangan(ijah, "L", tgt.clone().add(v3(0, 0.05, 0)), RL(ijah, 0.7, ijah.U.pinggul, -0.25), u > 0.6 && u < 2.3 ? "cubit" : "santai");
      g1.visible = true; g1.position.copy(u < 0.7 ? A.ambil : u < 1.3 ? A.pos : A.taruh); g2.visible = true; g2.position.copy(u < 1.8 ? B.ambil : u < 2.4 ? B.pos : B.taruh); ijah.lihat(u < 2.5 ? tgt : CAM());
      if (u > 2.5) dekat(ijah, "R", piring.position.clone().add(v3(-0.07, 0.04, -0.02)), ss((u - 2.5) / 0.3) * (1 - ss((u - 3.3) / 0.3)), "buka");
      kamera(0.55, 1.45, 1.35, 0.1, 0.85, 0.05, 30);
    }
    else if (i >= 2 && i <= 4) {   // tiga tahun, tiga sikap
      diam(ijah, 0.0, -0.56, 0); ijah.lihat(kepala(darto)); const ambil = ss((u - 0.35) / 0.5), lepas = u > 0.95;
      if (i < 4) {
        diam(darto, 0.06, 0.78, P); const bungkuk = i === 2 ? G.pegas(u - 1.2, 9, 5) * (1 - ss((u - 2.4) / 0.4)) : 0.35 * G.pegas(u - 1.2, 14, 8) * (1 - ss((u - 1.7) / 0.3));
        darto.J.perut.rotation.x += 0.35 * bungkuk * (i === 2 ? 1 : 0.2); darto.J.kepala.rotation.x += 0.3 * bungkuk; darto.setEkspresiLangsung(i === 2 ? "senang" : "datar"); darto.st.mulutTambah = i === 2 && u > 1.2 && u < 2.2 ? 0.2 * Math.abs(Math.sin(u * 10)) : 0;
        const tg = isiPiring(0).add(v3(0.035, 0.03, 0)), dada = RL(darto, -0.12, darto.U.pinggul + 0.22, 0.25); tangan(darto, "R", tg.clone().lerp(dada, ss((u - 0.95) / 0.4)).lerp(RL(darto, -0.2, darto.U.pinggul, 0.05), ss((u - 3) / 0.5)), RL(darto, -0.7, darto.U.pinggul, -0.2), "cubit", ambil);
        darto.lihat(i === 2 ? kepala(ijah) : u < 1.0 ? PIRING : u < 1.8 ? kepala(ijah) : null); ijah.setEkspresiLangsung(i === 2 ? "senang" : u > 1.6 ? "kalem" : "senang");
        kamera(i === 2 ? 0.95 : -0.95, 1.42, -0.12, 0.03, 1.12, 0.5, 28);
      } else {   // tahun 3: lewat sambil main HP, tangan kanan mengambil tanpa menoleh
        darto.root.visible = true; Gerak.jalan(darto, u, { asal: [1.55, 0.8], arah: -P / 2, gaya: "santai" }); const dx = darto.posisi("pinggul").x, w = Math.exp(-(((dx - 0.12) / 0.32) ** 2));
        tangan(darto, "L", RL(darto, 0.08, darto.U.pinggul + 0.42, 0.3), RL(darto, 0.6, darto.U.pinggul, -0.1), "genggam"); hp.visible = true; hp.position.copy(darto.posisi("tanganL")).add(v3(0, 0.05, 0)); hp.quaternion.copy(darto.root.quaternion); hp.rotateY(P); hp.rotateX(-0.4);
        darto.lihat(hp.position); darto.setEkspresiLangsung("datar"); if (w > 0.03) { const tg = isiPiring(0).add(v3(0.035, 0.03, 0)); tangan(darto, "R", RL(darto, 0.03, darto.U.pinggul, 0.1).lerp(tg, w), RL(darto, -0.1, darto.U.pinggul, 0.6), "cubit"); }
        ijah.setEkspresiLangsung(u < 1.8 ? "senang" : u < 2.6 ? "kalem" : "sedih"); if (u > 1.9) dekat(ijah, "R", RL(ijah, -0.15, ijah.U.pinggul + 0.4, 0.35), ss((u - 1.9) / 0.3) * (1 - ss((u - 2.8) / 0.4)), "buka"); ijah.lihat(u < 2.8 ? kepala(darto) : PIRING);
        kamera(-0.35, 1.45, 3.1, 0.1, 0.95, 0.2, 24);
      }
      piring.visible = true; piring.position.copy(PIRING); const dt = darto.posisi("tanganR");
      [g1, g2].forEach((g, j) => { g.visible = true; const ikut = i < 4 ? lepas : darto.posisi("pinggul").x < 0.12; g.position.copy(ikut ? dt.clone().add(v3(0, -0.03, j * 0.04)) : isiPiring(j)); });
    }
    else if (i === 5) {   // teh tawar; tangan kiri ke perut
      diam(ijah, 0.0, -0.56, 0.1); piringDiMeja(0); const mn = ss((u - 0.3) / 0.4) * (1 - ss((u - 1.6) / 0.4)), mulut = ijah.posisi("kepala").add(v3(0.02, -0.05, 0.22)), meja = v3(-0.12, AT + 0.02, -0.15);
      tangan(ijah, "R", meja.clone().add(v3(0, 0.12, 0)).lerp(mulut, mn), RL(ijah, -0.7, ijah.U.pinggul, -0.2), "genggam"); gelas.visible = true; gelas.position.copy(ijah.posisi("tanganR")).add(v3(0, -0.06, 0.02)); gelas.rotation.set(-0.7 * mn, 0, 0);
      dekat(ijah, "L", RL(ijah, 0.05, ijah.U.pinggul + 0.08, 0.17), ss((u - 1.9) / 0.4), "buka"); ijah.setEkspresiLangsung(u > 2 ? "sedih" : "kalem"); ijah.lihat(u > 2.2 ? v3(0, 0, 0.6) : null); if (u > 2.2) ijah.J.kepala.rotation.x += 0.18 * ss((u - 2.2) / 0.5);
      kamera(0.7, 1.35, 1.25, 0.0, 1.15, -0.4, 32);
    }
    else if (i === 6) {   // Darto: "Pelit amat sekarang!"
      darto.root.visible = true; G.tunjuk(darto, t, u - 0.4, { asal: [0.06, 0.8], arah: P, s: "L" }); darto.setEkspresiLangsung("marah"); darto.st.mulutTambah = u > 0.6 && u < 2.4 ? 0.3 * Math.abs(Math.sin(u * 11)) : 0; darto.lihat(kepala(ijah)); piringDiMeja(0);
      const mund = G.pegas(u - 0.7, 12, 6) * 0.1; diam(ijah, 0.0, -0.56 - mund, 0); ijah.setEkspresiLangsung(u > 0.7 ? "kaget" : "kalem"); ijah.lihat(kepala(darto)); if (u > 0.7) { dekat(ijah, "L", RL(ijah, 0.05, ijah.U.pinggul + 0.32, 0.18), ss((u - 0.75) / 0.25), "buka"); dekat(ijah, "R", RL(ijah, -0.05, ijah.U.pinggul + 0.3, 0.2), ss((u - 0.8) / 0.25), "buka"); }
      kamera(-0.85, 1.42, -0.15, 0.03, 1.12, 0.5, 28);
    }
    else if (i === 7) {   // Pak RT membagi nasi kotak sambil difoto
      lapak.visible = false; rt.root.visible = true; G.sodor(rt, t, u - 0.3, { asal: [-0.3, 0], arah: 0.9, benda: kotak }); rt.setEkspresiLangsung("senang"); rt.lihat(u > 1.2 ? kepala(W1) : kepala(W2)); diam(W2, 0.6, 0.6, -2.3); W2.setEkspresiLangsung("senang"); W2.lihat(kepala(W1));
      diam(W1, 0.9, 1.5, -2.6); W1.setEkspresiLangsung("senang"); const y = W1.U.pinggul + W1.U.bahuY; tangan(W1, "R", RL(W1, -0.06, y + 0.12, 0.35), RL(W1, -0.6, y - 0.2, 0)); tangan(W1, "L", RL(W1, 0.06, y + 0.12, 0.35), RL(W1, 0.6, y - 0.2, 0));
      hp.visible = true; hp.position.copy(W1.posisi("tanganR").add(W1.posisi("tanganL")).multiplyScalar(0.5)).add(v3(0, 0.06, 0)); hp.quaternion.copy(W1.root.quaternion); hp.rotateX(-1.4); hp.rotateZ(P / 2);
      kamera(-1.2, 1.35, 2.3, 0.05, 1.0, 0.3, 27);
    }
    else if (i === 8) {   // limbung di depan wajan lalu terduduk di bangku
      ijah.root.visible = true; Gerak.duduk(ijah, u, { kursi: [T.bangku.x, T.bangku.z], arah: 0, dudukY: T.bangku.y, tDuduk: 2.0 }); const goyang = ss((u - 0.8) / 0.6);
      ijah.J.perut.rotation.z += 0.12 * Math.sin(u * 3.5) * goyang * (u < 2.2 ? 1 : 0.3); ijah.J.kepala.rotation.z -= 0.15 * Math.sin(u * 3.5 + 0.6) * goyang; if (u > 2.8) { ijah.J.kepala.rotation.x += 0.35 * ss((u - 2.8) / 0.6); ijah.J.perut.rotation.x += 0.2 * ss((u - 2.8) / 0.6); }
      if (u < 1.3) aduk(t, u, 1 - ss((u - 0.6) / 0.6)); else if (u < 2.0) { sutil.visible = true; sutil.position.set(T.wajan.x + 0.05, AT + 0.02, T.wajan.z + 0.22); sutil.rotation.set(P / 2, 0, 0.3); }
      if (u > 1.1 && u < 2.6) dekat(ijah, "L", v3(-0.02, AT + 0.04, -0.28), ss((u - 1.1) / 0.3) * (1 - ss((u - 2.3) / 0.3)), "buka");
      if (u >= 2.0) { sutil.visible = true; sutil.position.set(T.wajan.x + 0.05, AT + 0.02, T.wajan.z + 0.22); sutil.rotation.set(P / 2, 0, 0.3); }
      ijah.setEkspresiLangsung(u > 0.9 ? "sakit" : "kalem"); ijah.st.kedipManual = u > 1 && u < 2.6 ? 0.5 + 0.5 * Math.sin(u * 6) : null; UAP.update(t, T.wajan, 1);
      kamera(0.95, 1.2, 1.2, -0.3, 0.85, -0.6, 28);
    }
    else {   // memandangi dua gorengan di piring, akhirnya makan satu
      ijah.root.visible = true; Gerak.duduk(ijah, t, { kursi: [T.bangku.x, T.bangku.z], arah: 0, dudukY: T.bangku.y, tDuduk: -5 }); piring.visible = true; piring.position.set(-0.08, AT, -0.22);
      const angkat = ss((u - 2.0) / 0.6), mulut = ijah.posisi("kepala").add(v3(0.03, -0.06, 0.22)), ambil = piring.position.clone().add(v3(-0.035, 0.03, 0));
      if (u > 1.3) tangan(ijah, "R", ambil.clone().lerp(mulut, angkat), RL(ijah, -0.7, ijah.U.pinggul, -0.2), "cubit", ss((u - 1.3) / 0.5));
      g1.visible = true; g1.position.copy(u > 1.8 ? ijah.posisi("tanganR").add(v3(0, -0.02, 0.02)) : piring.position.clone().add(v3(-0.035, 0.006, 0))); g2.visible = true; g2.position.copy(piring.position).add(v3(0.035, 0.006, 0));
      ijah.lihat(u < 2.6 ? piring.position : CAM()); ijah.setEkspresiLangsung(u < 2.8 ? "sedih" : G.EK.KUNYAH); if (u > 2.8) ijah.st.mulutTambah = 0.08 * Math.abs(Math.sin(u * 8));
      kamera(0.55, 1.05, 0.15, -0.3, 0.9, -0.85, 31);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.03, vignette: 0.22 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabGorengan = { update, render: update, DUR }; update(0.5);
})();
