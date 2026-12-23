/* LAB GERAK "WARUNG GAIB" — 10 kartu × 4 dtk, studio netral. Truk (kabin di lantai studio) di asal menghadap +Z, sopir di x<0.
   Warung (meja) di x=3.5. Tokoh: Bang Udin (sopir), Mbah Sumi (pemilik warung gaib), Ujang & Pak Wiryo (warga gaib), Joni. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, G = GerakLucu, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const { R, scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const NAMA = ["1 Nyetir terkantuk, kepala terangguk", "2 Tersentak bangun, kucek mata", "3 Warga menoleh serempak, tak berkedip", "4 Mbah Sumi menyodorkan kopi", "5 Udin minum kopi, melirik gugup",
    "6 Pagi: Udin panik menunjuk semak", "7 Joni tertawa", "8 Joni mengetuk pelipis, lalu menunjuk", "9 Udin lega, membuka pintu truk", "10 Udin membeku melihat gelas di dasbor"], D = 4, DUR = NAMA.length * D;
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; }, udin = tk("bang_udin"), sumi = tk("mbah_sumi"), W1 = tk("ujang"), W2 = tk("pak_wiryo"), joni = tk("joni"), SEMUA = [udin, sumi, W1, W2, joni], add = (o) => (scene.add(o), o);
  const truk = add(PR.trukSawit({ lantai: 0 })), TT = truk.userData.titik, WX = 3.5, meja = add(PR.meja({ lebar: 1.2, tinggi: 0.75 })), MY = 0.75; meja.position.set(WX, 0, 0);
  const gelas = add(PR.gelasKopi({ merek: "KOPI" })), UAP = PR.uap(scene, { n: 8 });
  const semak = add(new T3.Group()); { let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, mm = ["#3f8a34", "#4a9a3a", "#357a2e"].map((h) => new T3.MeshStandardMaterial({ color: new T3.Color(h).convertSRGBToLinear(), roughness: 0.85, flatShading: true }));
    for (let i = 0; i < 14; i++) { const m = new T3.Mesh(new T3.IcosahedronGeometry(0.3 + rnd() * 0.25, 1), mm[i % 3]); m.position.set((rnd() - 0.5) * 2.4, 0.25 + rnd() * 0.5, (rnd() - 0.5) * 0.8); m.castShadow = true; semak.add(m); } }
  semak.position.set(WX, 0, -0.6); let cam;
  const CAM = () => camera.position.clone(), kepala = (k) => k.posisi("kepala").add(v3(0, 0.2, 0)), RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const tangan = (k, s, target, pole, bentuk, w) => { k.ik("tangan" + s, target, pole); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const mata = (k, s) => k.posisi("kepala").add(v3((s === "L" ? 1 : -1) * 0.09, 0.1, 0.24).applyQuaternion(k.root.quaternion));
  const duduk = (k, t) => Gerak.duduk(k, t, { kursi: TT.kursi, arah: 0, dudukY: 0.45, tDuduk: -5 });
  const setir = (k, s) => tangan(k, s, truk.userData.setirTangan(s), RL(k, s === "L" ? 0.7 : -0.7, k.U.pinggul, -0.2), "genggam");
  const bicara = (k, u, a, b, kuat) => { k.st.mulutTambah = u > a && u < b ? (kuat || 0.25) * Math.abs(Math.sin(u * 11)) : 0; };
  const gelasDi = (p, ry) => { gelas.visible = true; gelas.position.copy(p); gelas.rotation.set(0, ry || 0, 0); };

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    gelas.visible = false; meja.visible = semak.visible = false; truk.visible = true; TT.pintu.rotation.y = 0; UAP.update(t, v3(0, -9, 0), 0);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); G.gepeng(k, 1); k.lihat(null); k.st.mulutTambah = 0; k.st.kedipManual = null; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const diam = (k, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a }); };

    if (i === 0) {   // terkantuk: kepala turun pelan, tersentak sedikit, turun lagi; mata ikut menutup
      udin.root.visible = true; duduk(udin, t); setir(udin, "L"); setir(udin, "R"); const f = u % 2, turun = ss(f / 1.6) * (1 - ss((f - 1.65) / 0.12));
      udin.J.kepala.rotation.x += 0.5 * turun; udin.J.perut.rotation.x += 0.08 * turun; udin.st.kedipManual = cl(0.15 + turun * 1.1, 0, 1); udin.setEkspresiLangsung("datar"); udin.lihat(TT.dasbor.clone().add(v3(-0.4, 0, 1)));
      kamera(0.35, 1.4, 1.35, -0.4, 1.2, 0.05, 30);
    }
    else if (i === 1) {   // tersentak (u=0.5) lalu tangan kiri mengucek mata kiri, tangan kanan tetap di setir
      udin.root.visible = true; duduk(udin, t); setir(udin, "R"); const sentak = u < 0.5 ? 0 : G.pegas(u - 0.5, 16, 7);
      udin.J.kepala.rotation.x += (u < 0.5 ? 0.5 * ss(u / 0.4) : 0.5 * (1 - ss((u - 0.5) / 0.08))) - 0.22 * sentak; udin.J.perut.rotation.x -= 0.06 * sentak;
      udin.setEkspresiLangsung(u < 0.5 ? "datar" : u < 1.4 ? "kaget" : "datar"); udin.st.kedipManual = u < 0.5 ? 0.95 : u < 1.2 ? 0 : u > 1.4 && u < 3.0 ? 1 : null;
      const kucek = ss((u - 1.2) / 0.3) * (1 - ss((u - 3.0) / 0.35)), ist = truk.userData.setirTangan("L"), m = mata(udin, "L").add(v3(0.01 * Math.cos(u * 14), 0.012 * Math.sin(u * 14), 0.05));
      tangan(udin, "L", ist.lerp(m, kucek), RL(udin, 0.6, udin.U.pinggul - 0.1, 0.1), kucek > 0.5 ? "genggam" : "genggam");
      udin.lihat(u < 1.2 || u > 3.2 ? TT.dasbor.clone().add(v3(-0.4, 0, 1)) : null);
      kamera(0.35, 1.4, 1.35, -0.4, 1.22, 0.05, 28);
    }
    else if (i === 2) {   // tiga sosok di warung saling bicara pelan, lalu (u=1.2) menoleh SERENTAK ke kamera (= Udin), tak berkedip
      truk.visible = false; meja.visible = true; diam(sumi, WX, -0.5, 0); diam(W1, WX - 0.9, 0.15, 0.9); diam(W2, WX + 0.9, 0.1, -0.9);
      const noleh = ss((u - 1.2) / 0.35), C = CAM();
      [sumi, W1, W2].forEach((k, j) => { k.st.kedipManual = u > 1.2 ? 0 : null; k.setEkspresiLangsung(u > 1.3 ? G.EK.BEKU : "kalem"); if (u > 1.2) G.toleh(k, u - 1.2, C, { maks: 1.2 }); k.lihat(u > 1.2 ? C : kepala(j === 0 ? W1 : sumi)); if (u < 1.1) bicara(k, u + j * 0.3, 0.1, 1.0, 0.12); });
      gelasDi(v3(WX - 0.3, MY, -0.1)); kamera(WX + 0.15, 1.55, 2.6, WX, 1.3, 0, 30);
    }
    else if (i === 3) {   // Mbah Sumi menyodorkan kopi; senyum tak berkedip, kepala miring pelan
      truk.visible = false; meja.visible = true; sumi.root.visible = true; G.sodor(sumi, t, u - 0.4, { asal: [WX, -0.5], arah: 0, benda: gelas }); if (u < 0.4) gelasDi(v3(WX + 0.1, MY, -0.25));
      sumi.setEkspresiLangsung("senang"); sumi.st.kedipManual = 0; sumi.J.kepala.rotation.z += 0.18 * ss((u - 1.6) / 1.6); sumi.lihat(CAM()); bicara(sumi, u, 2.0, 3.3, 0.14);
      kamera(WX + 0.35, 1.2, 1.5, WX, 1.32, -0.3, 30);
    }
    else if (i === 4) {   // Udin mengambil gelas dari meja, minum, mata melirik kiri-kanan
      truk.visible = false; meja.visible = true; diam(udin, WX, 0.62, P); const meja0 = v3(WX + 0.08, MY, 0.15), mulut = udin.posisi("kepala").add(v3(-0.02, -0.06, -0.22));
      const ambil = ss((u - 0.3) / 0.5), angkat = ss((u - 1.0) / 0.5) * (1 - ss((u - 3.2) / 0.5));
      tangan(udin, "R", RL(udin, -0.2, udin.U.pinggul, 0.05).lerp(meja0.clone().add(v3(0, 0.08, 0)), ambil).lerp(mulut, angkat), RL(udin, -0.7, udin.U.pinggul, -0.2), "genggam");
      if (u < 0.75) gelasDi(meja0); else { gelasDi(udin.posisi("tanganR").add(v3(0, -0.07, 0))); gelas.rotation.x = 0.8 * angkat; }
      const lirik = u < 1.4 ? null : Math.sin(u * 3) > 0 ? v3(WX - 1.5, 1.4, 0) : v3(WX + 1.5, 1.4, 0); udin.lihat(lirik); udin.setEkspresiLangsung(u > 1.3 ? "curiga" : "kalem");
      kamera(WX - 0.4, 1.5, -0.7, WX, 1.42, 0.6, 30);
    }
    else if (i === 5) {   // pagi: menunjuk semak (bekas warung), panik, berteriak
      truk.visible = false; semak.visible = true; udin.root.visible = true; G.tunjuk(udin, t, u - 0.3, { asal: [WX + 1.3, 0.2], arah: -1.2, s: "R" });
      udin.setEkspresiLangsung(u > 0.35 ? "kaget" : "kalem"); bicara(udin, u, 0.6, 3.0, 0.32); udin.lihat(u < 0.4 ? semak.position : u < 1.6 ? semak.position : CAM());
      kamera(WX + 0.2, 1.45, 2.6, WX + 0.9, 1.3, 0.1, 30);
    }
    else if (i === 6) {   // Joni tertawa terbungkuk
      truk.visible = false; joni.root.visible = true; G.terbungkuk(joni, t, u - 0.2, { asal: [0, 0], arah: 0 }); joni.lihat(u < 2.6 ? null : CAM());
      kamera(0.5, 0.95, 1.8, 0, 1.0, 0, 32);
    }
    else if (i === 7) {   // ketuk pelipis (u 0–2.2), lalu menunjuk ke kamera sambil bicara
      truk.visible = false; joni.root.visible = true; const w = ss(u / 0.4) * (1 - ss((u - 2.1) / 0.3));
      if (u < 2.4) GX.gestur(joni, t, "pelipis", w, { asal: [0, 0], arah: 0, u, s: "R" }); else G.tunjuk(joni, t, u - 2.4, { asal: [0, 0], arah: 0, s: "R" });
      joni.setEkspresiLangsung(u < 2.4 ? "licik" : "senang"); bicara(joni, u, 0.3, 3.8, 0.22); joni.lihat(CAM());
      kamera(0.35, 1.05, 1.6, 0, 1.35, 0, 30);
    }
    else if (i === 8) {   // lega (bahu turun, kepala mendongak), lalu membuka pintu sopir
      udin.root.visible = true; const [lx, lz] = TT.luarPintu; Gerak.diam(udin, t, { asal: [lx, lz], arah: P / 2 }); const lega = ss(u / 0.5) * (1 - ss((u - 1.3) / 0.4));
      udin.J.kepala.rotation.x -= 0.25 * lega; udin.J.perut.rotation.x -= 0.06 * lega; udin.setEkspresiLangsung(u < 1.6 ? "senang" : "kalem"); bicara(udin, u, 0.2, 1.2, 0.12); udin.st.kedipManual = lega > 0.5 ? 1 : null;
      const buka = 1.25 * ss((u - 2.1) / 1.0); TT.pintu.rotation.y = buka; truk.updateMatrixWorld(true); const g = TT.pintu.localToWorld(TT.gagang.clone()), raih = ss((u - 1.5) / 0.5);
      tangan(udin, "R", RL(udin, -0.2, udin.U.pinggul, 0.05).lerp(g, raih), RL(udin, -0.7, udin.U.pinggul, -0.2), "genggam"); udin.lihat(u < 1.5 ? null : g);
      kamera(-0.7, 1.5, -1.7, -1.4, 1.3, 0.1, 30);
    }
    else {   // pintu terbuka; melihat gelas berasap di dasbor -> kaget kecil -> membeku, ngeri, tak berkedip
      udin.root.visible = true; TT.pintu.rotation.y = 1.25; const [lx, lz] = TT.luarPintu; Gerak.kaget(udin, t, i * D + 1.0, { asal: [lx, lz], arah: P / 2 }); gelasDi(TT.gelasDasbor, 0.4); UAP.update(t, TT.gelasDasbor.clone().add(v3(0, 0.12, 0)), 0.6);
      if (u > 1.7) { udin.setEkspresiLangsung(G.EK.NGERI); udin.st.kedipManual = 0; } else if (u < 1.0) udin.setEkspresiLangsung("senang"); udin.lihat(TT.gelasDasbor);
      kamera(0.45, 1.15, 0.5, -1.4, 1.4, -0.15, 34);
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
  window.LabWarung = { update, render: update, DUR }; update(0.5);
})();
