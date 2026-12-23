/* TAWAR DIAM v2 — adegan final 101,2 dtk (9:16), tempo santai. Waktu = vo-tawar-jeda.wav (vo/baris.json). Shot list: PRA-PRODUKSI-v2.md bagian 3.
   Set: P = pasar (x=100: lapak panci, lapak biru) · W = warung kopi (x=200). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 101.2;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.25)) * (1 - ss((t - b) / (r || 0.25)));
  const v3 = (x, y, z) => new V(x, y, z), lin = (h) => new T3.Color(h).convertSRGBToLinear();

  // ---------------- renderer & suasana ----------------
  const R = new T3.WebGLRenderer({ canvas: document.getElementById("c"), antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });
  const isi = new T3.PointLight(new T3.Color(1, 0.85, 0.65), 0, 8, 2); scene.add(isi);

  // ---------------- set ----------------
  const setP = SetKampung.pasar(scene, v3(100, 0, 0)), TP = setP.titik;
  const warung = new T3.Group(); warung.position.set(200, 0, 0); scene.add(warung);
  { const papan = SetKampung.papanTx("#9a6a3a", "#8a5c30", [3, 1.2], true), lantai = SetKampung.papanTx("#7a5230", "#6e4a2a", [3, 2], false);
    const m = (g, mt, x, y, z) => { const o = new T3.Mesh(g, mt); o.position.set(x, y, z); o.receiveShadow = o.castShadow = true; warung.add(o); return o; };
    m(new T3.BoxGeometry(6, 0.1, 5), new T3.MeshStandardMaterial({ map: lantai, roughness: 0.85 }), 0, -0.05, 0);
    m(new T3.BoxGeometry(6, 3, 0.12), new T3.MeshStandardMaterial({ map: papan, roughness: 0.9 }), 0, 1.5, -1.4);
    m(new T3.BoxGeometry(0.12, 3, 4), new T3.MeshStandardMaterial({ map: papan, roughness: 0.9 }), -2.2, 1.5, 0.6);
    const c = document.createElement("canvas"); c.width = 512; c.height = 400; const x = c.getContext("2d"); x.fillStyle = "#3a2214"; x.fillRect(0, 0, 512, 400); x.strokeStyle = "#c89a5a"; x.lineWidth = 14; x.strokeRect(14, 14, 484, 372); x.fillStyle = "#f2d8a8"; x.font = "900 92px Arial Black, Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("WARUNG", 256, 135); x.fillStyle = "#ffd21a"; x.font = "900 118px Arial Black, Arial"; x.fillText("KOPI", 256, 275);
    const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; m(new T3.PlaneGeometry(0.62, 0.48), new T3.MeshStandardMaterial({ map: tx, roughness: 0.7 }), -0.85, 2.38, -1.33);
    m(new T3.BoxGeometry(1.6, 0.04, 0.3), new T3.MeshStandardMaterial({ color: lin("#6a4224") }), -0.2, 1.35, -1.25);
    for (let i = 0; i < 6; i++) { const g = Properti.gelasKopi(); g.position.set(-0.85 + i * 0.26, 1.37, -1.25); g.scale.setScalar(0.8); warung.add(g); }
    const mj = Properti.meja({ lebar: 1.1, dalam: 0.6 }); mj.position.set(0.05, 0, -0.55); warung.add(mj);
    const sinar = new T3.PointLight(new T3.Color(1, 0.7, 0.4), 1.4, 6, 2); sinar.position.set(1.6, 2.0, 1.2); warung.add(sinar); }

  // ---------------- tokoh & properti ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), darto = tk("pak_darto"), jual = tk("warga_peci"), jual2 = tk("warga_pemuda"), TOKOH = [joni, darto, jual, jual2];
  const SEK = TOKOH.map((k) => Sekunder.buat(k)), BAHU0 = new Map(TOKOH.map((k) => [k, [k.J.bahuL.position.y, k.J.bahuR.position.y]]));
  const add = (o) => (scene.add(o), o);
  const panciJ = add(Properti.panci()), panciD = add(Properti.panci()), gelas = add(Properti.gelasKopi()), baskom = add(Properti.baskom({ warna: "#3a8ad8" }));
  const kursi = add(Properti.kursi({ tinggi: 0.45 })), uang = add(Properti.uang({ nominal: 50 })), jam = add(Properti.jamDinding({ jam: 10, menit: 0 }));
  jam.position.set(100.95, 1.7, -2.02); jam.scale.setScalar(1.3);
  const PROPS = [panciJ, panciD, gelas, baskom, kursi, uang];
  const kr = Properti.keringat(scene, { realis: true }); let krSet = null, krKepala = null;
  [panciJ, panciD, baskom, kursi].forEach((o) => Rig3D.pasangGarisTepi(o, 0.005));
  const ramai = Keramaian.buat(scene, {
    pejalan: [{ tipe: "warga_caping", z: 1.25, x0: 92, x1: 108, arah: 1 }, { tipe: "warga_ibu_biru", z: 1.75, x0: 92, x1: 108, arah: -1, fase: 3 }, { tipe: "warga_sarung", z: 0.95, x0: 92, x1: 108, arah: -1, fase: 7 },
      { tipe: "warga_ibu_ungu", z: 2.15, x0: 92, x1: 108, arah: 1, fase: 9 }, { tipe: "warga_topi", z: 1.55, x0: 92, x1: 108, arah: 1, fase: 13 }, { tipe: "warga_kakek", z: 2.45, x0: 92, x1: 108, arah: -1, fase: 16, gaya: "lesu" }],
    pembeli: [{ tipe: "warga_ibu_coklat", pos: [106.2, -0.6], arah: P }, { tipe: "mak_ijah", pos: [96.6, -0.55], arah: P }, { tipe: "warga_ibu_biru", pos: [97.2, -0.45], arah: P + 0.3 }, { tipe: "warga_peci", pos: [106.8, -0.75], arah: P - 0.3 }]
  });

  // ---------------- dialog & lip-sync (0 narator, 1 Joni, 2 Pak Darto, 3 Penjual, 4 Penjual 2) ----------------
  const BARIS = [
    [0, 4.44, "Panci yang sama. Joni bayar sembilan puluh lima ribu.", 0], [4.5, 6.6, "Pak Darto? Enam puluh ribu.", 0], [6.68, 10.1, "Bedanya cuma satu: Pak Darto nggak ngomong apa-apa.", 0],
    [10.95, 18.15, "Bang, kurangin dong… Saya langganan, lho. Saya ganteng. Nanti saya promosiin ke satu RT!", 1], [18.95, 22.07, "Sembilan puluh lima, Mas. Itu udah mentok.", 3], [22.67, 25.61, "Lima menit ngomong… turun lima ribu.", 0],
    [26.61, 29.3, "Pak, saya dapet diskon! Lima ribu!", 1], [29.7, 33.99, "Besok ikut saya ke pasar. Tapi janji… kamu diam aja.", 2], [34.59, 36.55, "Nawar… kok diam?", 1],
    [37.75, 39.02, "Panci ini berapa, Bang?", 2], [39.32, 40.55, "Seratus ribu.", 3], [43.55, 46.1, "…ya udah, delapan puluh lima.", 3], [48.1, 49.46, "…tujuh puluh lima, deh.", 3],
    [51.96, 55.1, "Aduh… enam puluh! Ambil, Pak, ambil!", 3], [55.5, 56.5, "Oke.", 2], [57.3, 59.57, "Dia… nggak ngomong apa-apa?!", 1],
    [61.07, 65.35, "Jon… kebanyakan orang itu nggak betah sama hening.", 2], [66.15, 73.0, "Kalau kamu diam, dia yang gelisah. Terus heningnya dia isi… pakai turunin harga.", 2],
    [73.8, 77.29, "Tapi diamnya sambil senyum, ya. Jangan sambil cemberut.", 2], [78.29, 82.96, "Yang paling banyak bicara… biasanya yang paling banyak memberi.", 0, "tanpaSub"],
    [84.76, 85.72, "Seratus.", 4], [87.72, 89.55, "Ya udah, saya bayar seratus!", 1], [89.6, 90.37, "…siap.", 4],
    [91.37, 96.43, "Kedengarannya gampang. Tapi ternyata… dua detik itu lama sekali.", 0], [97.03, 99.8, "Kamu kuat diam berapa detik? Tulis di komen.", 0]
  ].map(([t0, t1, teks, siapa, x]) => ({ t0, t1, teks, siapa, tanpaSub: !!x }));
  const ls = Lipsinkron.buat({ baris: BARIS.filter((b) => b.siapa), amplop: window.AMPLOP_TAWAR });
  const KODE = new Map([[joni, 1], [darto, 2], [jual, 3], [jual2, 4]]);
  const bicara = (k, t) => { const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; return v; };

  // ---------------- alat gerak ----------------
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const rot = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  function raih(k, s, target, w, pose, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, w), pole || lok(k, sx * 0.8, k.posisi("pinggul").y, -0.5)); k.tangan(s, "santai", pose || "buka", w); }
  const kepala = (k) => k.posisi("kepala");
  const tampil = (k) => (k.root.visible = true);
  const mulut = (k, maju) => kepala(k).add(rot(k, 0, -0.17, maju == null ? 0.38 : maju));
  // panci dipegang dua tangan di kupingnya; tinggi/maju lokal tokoh, putar = rotasi tambahan
  function pegangPanci(k, p, tinggi, maju, putar, w) {
    p.visible = true; p.position.copy(lok(k, 0, tinggi, maju)); p.rotation.set(0, k.root.rotation.y + (putar || 0), 0); p.updateMatrixWorld(true);
    const ku = p.userData.kuping.map((q) => p.localToWorld(q.clone())), kiri = lok(k, 1, 0, 0).sub(k.root.position);
    const [a, b] = ku[0].clone().sub(p.position).dot(kiri) > 0 ? ku : [ku[1], ku[0]];
    raih(k, "L", a, w == null ? 1 : w, "genggam"); raih(k, "R", b, w == null ? 1 : w, "genggam");
  }

  const H_J = [99.72, 0.55], H_D = [100.28, 0.55];
  const D_LAPAK = [TP.lapakPanci.x - 0.15, TP.lapakPanci.z + 0.1], J_LAPAK = [TP.penjualPanci.x, TP.penjualPanci.z + 0.25];
  const J_BIRU = [TP.lapakBiru.x - 0.1, TP.lapakBiru.z + 0.05], P2_BIRU = [TP.penjualBiru.x, TP.penjualBiru.z + 0.25];
  const J_IKUT = [99.3, 0.42], W_D = [200.42, 0.05], W_J = [199.58, 0.12];

  // ---------------- aksi per babak ----------------
  function aksiHook(t) {   // 0–10.95: Joni & Pak Darto berdampingan, masing-masing memegang panci yang sama
    tampil(joni); tampil(darto); Gerak.diam(joni, t, { asal: H_J, arah: 0.22 }); Gerak.diam(darto, t, { asal: H_D, arah: -0.22 });
    joni.J.dada.rotation.x -= 0.08 * ss((t - 2.0) / 0.4) * (1 - ss((t - 5.3) / 0.3)); pegangPanci(joni, panciJ, 0.82, 0.3, 0);
    const angkat = jendela(t, 5.2, 7.0, 0.35); pegangPanci(darto, panciD, 0.82 + 0.16 * angkat, 0.3 + 0.06 * angkat, 0);
    joni.setEkspresiLangsung(t < 5.3 ? "senang" : "kaget"); joni.st.mulutTambah = 0.3 * jendela(t, 6.6, 8.6, 0.2);
    if (t < 5.3) joni.lihat(t < 1.9 ? panciJ.position.clone() : camera.position.clone()); else joni.lihat(t < 8.4 ? panciD.position.clone() : kepala(darto));
    darto.setEkspresiLangsung(t < 8.4 ? "kalem" : "licik"); darto.lihat(t < 4.4 ? panciD.position.clone() : camera.position.clone());
    darto.J.kepala.rotation.x -= 0.06 * ss((t - 8.6) / 0.4); darto.st.kedipManual = jendela(t, 10.0, 10.3, 0.06) > 0.5 ? 1 : null;
  }
  function aksiTawarJoni(t) {   // 10.95–26.1
    tampil(joni); tampil(jual); Gerak.diam(joni, t, { asal: D_LAPAK, arah: P - 0.35 }); Gerak.diam(jual, t, { asal: J_LAPAK, arah: 0.15 }); bicara(joni, t);
    const mohon = jendela(t, 11.0, 12.7, 0.2), dada = jendela(t, 13.05, 14.25, 0.2), gtg = jendela(t, 14.5, 15.45, 0.2), jauh = jendela(t, 15.7, 18.0, 0.25);
    if (mohon > 0) for (const s of ["L", "R"]) raih(joni, s, lok(joni, (s === "L" ? 1 : -1) * 0.03, 0.98 + Math.sin(t * 9) * 0.02, 0.3), mohon, "buka");
    if (dada > 0) raih(joni, "R", lok(joni, 0.02, 0.92, 0.16), dada, "buka");
    if (gtg > 0) { raih(joni, "L", kepala(joni).add(rot(joni, 0.28, 0.22, 0.05 - 0.15 * ss((t - 14.6) / 0.6))), gtg, "santai"); joni.J.kepala.rotation.z += 0.12 * gtg; }
    if (jauh > 0) { raih(joni, "R", lok(joni, -0.5, 1.45, 0.25), jauh, "tunjuk", lok(joni, -1, 1, -0.3)); raih(joni, "L", lok(joni, 0.25, 0.95, 0.25), jauh * 0.6, "buka"); }
    joni.st.kedipManual = jendela(t, 15.0, 15.35, 0.05) > 0.5 ? 1 : null;
    const kecewa = ss((t - 24.4) / 0.4); joni.J.bahuL.position.y -= 0.03 * kecewa; joni.J.bahuR.position.y -= 0.03 * kecewa;
    joni.setEkspresiLangsung(kecewa > 0.5 ? "sedih" : mohon > 0.5 ? "sedih" : gtg > 0.5 ? "licik" : "senang"); joni.lihat(kepala(jual));
    // penjual: senyum sabar + mengangguk saat Joni bicara, menggeleng pelan saat "udah mentok"
    bicara(jual, t); jual.J.kepala.rotation.x += 0.1 * Math.max(0, Math.sin(t * 4)) * jendela(t, 11.3, 18.4, 0.3); jual.J.kepala.rotation.y += Math.sin(t * 5) * 0.2 * jendela(t, 20.6, 22.2, 0.25);
    jual.setEkspresiLangsung("senang"); jual.lihat(kepala(joni));
  }
  function dartoDuduk(t) { kursi.visible = true; kursi.position.set(W_D[0] + 0.07, 0, W_D[1] - 0.06); kursi.rotation.y = -0.6; Gerak.duduk(darto, 10, { kursi: W_D, arah: -0.6, dudukY: 0.45, tDuduk: -1 }); }
  // gelas: santai di pangkuan; seruput = diangkat ke mulut
  function gelasDarto(t, seruput) { gelas.visible = true; const p = lok(darto, -0.12, 0.62, 0.3).lerp(mulut(darto, 0.42), seruput); gelas.position.copy(p).add(v3(0, -0.06 * (1 - seruput) - 0.04 * seruput, 0)); gelas.rotation.set(0, 0, 0); if (seruput > 0) gelas.rotateOnWorldAxis(rot(darto, 1, 0, 0), -0.5 * seruput); raih(darto, "R", p, 1, "genggam", lok(darto, -0.6, 0.5, -0.3)); darto.J.kepala.rotation.x += 0.12 * seruput; }
  function aksiWarungAjak(t) {   // 26.4–37.4
    tampil(darto); tampil(joni); dartoDuduk(t); Gerak.diam(joni, t, { asal: W_J, arah: 0.6 });
    const tinggi = jendela(t, 26.6, 29.4, 0.3); pegangPanci(joni, panciJ, lerp(0.82, 1.1, tinggi), 0.3 + 0.12 * tinggi, 0); joni.J.dada.rotation.x -= 0.1 * tinggi;
    bicara(joni, t); joni.setEkspresiLangsung(t < 34.4 ? "senang" : "curiga");
    const miring = ss((t - 34.6) / 0.35); joni.J.kepala.rotation.z += 0.22 * miring; if (miring > 0) raih(joni, "R", kepala(joni).add(rot(joni, -0.28, 0.2, 0.02)), miring, "cubit", lok(joni, -0.9, 1.1, 0));
    joni.lihat(kepala(darto)); joni.st.mulutTambah = 0.15 * miring * (t > 36.5 ? 1 : 0);
    gelasDarto(t, jendela(t, 28.4, 29.5, 0.3)); bicara(darto, t);
    const condong = ss((t - 31.6) / 0.4); darto.J.dada.rotation.x += 0.1 * condong;
    const shh = jendela(t, 32.9, 34.5, 0.25); raih(darto, "L", mulut(darto, 0.5), shh, "tunjuk", lok(darto, 0.8, 0.6, -0.2));
    darto.setEkspresiLangsung(t < 31.6 ? "senang" : "licik"); darto.lihat(t < 28.4 ? panciJ.position.clone() : kepala(joni));
  }
  function aksiSiasat(t) {   // 37.7–60.4 (Joni ikut, berdiri diam di belakang Pak Darto)
    tampil(darto); tampil(jual); tampil(joni);
    Gerak.diam(darto, t, { asal: D_LAPAK, arah: P - 0.35 }); Gerak.diam(jual, t, { asal: J_LAPAK, arah: 0.15 });
    const bayar = t > 55.3, putar = ss((t - 46.3) / 1.6) * 0.9;
    // Pak Darto memegang panci satu tangan; tangan kiri elus dagu di hening ketiga
    panciD.visible = true; panciD.position.copy(lok(darto, -0.26, 0.85, 0.3)).add(v3(0, -0.07, 0)); panciD.rotation.y = darto.root.rotation.y + putar; panciD.updateMatrixWorld(true);
    raih(darto, "R", panciD.localToWorld(panciD.userData.kuping[0].clone()), 1, "genggam", lok(darto, -0.7, 0.6, -0.3));
    const elus = jendela(t, 49.6, 52.1, 0.4); raih(darto, "L", kepala(darto).add(rot(darto, 0.03, -0.24, 0.36)).add(v3(0, Math.sin(t * 3) * 0.015, 0)), elus, "cubit", lok(darto, 0.7, 0.6, 0));
    if (bayar) { const k = ss((t - 55.4) / 0.45); uang.visible = true; const pu = lok(darto, 0.12, 0.95, lerp(0.25, 0.55, k)); uang.position.copy(pu); uang.rotation.set(P / 2, 0, 0); raih(darto, "L", pu, 1, "genggam"); raih(jual, "R", pu.clone().add(rot(jual, 0, 0, 0.02)), ss((t - 55.8) / 0.3), "genggam"); }
    darto.J.kepala.rotation.x += 0.12 * jendela(t, 55.5, 55.95, 0.12);   // angguk "Oke."
    bicara(darto, t); darto.setEkspresiLangsung(t < 40.6 ? "kalem" : bayar ? "licik" : "senang"); darto.st.kedipManual = t > 40.6 && t < 55.3 ? 0.4 : null;
    if (t > 56.3) { darto.lihat(camera.position.clone()); darto.st.kedipManual = jendela(t, 56.5, 56.8, 0.06); } else darto.lihat(panciD.position.clone());
    // penjual: pede -> gelisah (garuk tengkuk, lap keringat) -> pasrah sambil tertawa
    const g = ss((t - 41.0) / 2.5) * 0.45 + ss((t - 46.3) / 2) * 0.3 + ss((t - 49.6) / 2) * 0.25;
    const garuk = jendela(t, 43.4, 45.6, 0.2), lap = jendela(t, 49.6, 51.3, 0.2), pasrah = ss((t - 52.1) / 0.25) * (1 - ss((t - 55.0) / 0.3));
    if (pasrah > 0) for (const s of ["L", "R"]) raih(jual, s, lok(jual, (s === "L" ? 1 : -1) * 0.38, 1.28, 0.1), pasrah, "buka");
    else { if (garuk > 0) raih(jual, "R", kepala(jual).add(rot(jual, -0.3, 0.2, 0.02)), Math.min(1, garuk), "cubit"); if (lap > 0) raih(jual, "L", kepala(jual).add(rot(jual, 0.22 + 0.07 * Math.sin(t * 16), -0.12, 0.42)), lap, "buka", lok(jual, 0.9, 0.6, 0.2)); }
    jual.J.kepala.rotation.y += Math.sin(t * 1.7) * 0.25 * g * (bayar ? 0 : 1); jual.J.bahuL.position.y += 0.02 * g; jual.J.bahuR.position.y += 0.02 * g;
    bicara(jual, t); jual.setEkspresiLangsung(t < 41 ? "senang" : t > 53.8 ? "senang" : pasrah > 0.5 ? "sedih" : g > 0.6 ? "kaget" : "curiga"); jual.lihat(kepala(darto));
    krKepala = jual; krSet = { kuat: (0.15 + 0.85 * g) * (1 - ss((t - 54.6) / 0.5)), dingin: ss((t - 49.0) / 0.5) };
    // Joni ikut, berdiri di belakang-kiri Pak Darto dan menepati janji diam: tangan menutup mulut, melirik, gigit jari, lalu ternganga & berbisik ke kamera
    Gerak.diam(joni, t, { asal: J_IKUT, arah: P - 0.15 });
    const tutup = jendela(t, 40.7, 43.4, 0.3), gigit = jendela(t, 50.7, 52.6, 0.2), bisik = jendela(t, 57.2, 59.8, 0.25), santai = Math.max(0, 1 - tutup - gigit - bisik);
    for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(joni, s, lok(joni, sx * 0.07, 0.66, 0.2), santai, "santai"); raih(joni, s, mulut(joni, 0.3).add(rot(joni, sx * 0.04, -0.03 * (sx > 0 ? 0 : 1), 0)), tutup, "buka", lok(joni, sx * 0.7, 0.5, 0.2)); }
    if (gigit > 0) raih(joni, "R", mulut(joni, 0.3).add(v3(0, -0.03, 0)), gigit, "kepal", lok(joni, -0.6, 0.4, 0.3));
    if (bisik > 0) raih(joni, "L", mulut(joni, 0.3).add(rot(joni, 0.1, 0, -0.02)), bisik, "buka", lok(joni, 0.8, 0.6, 0.1));
    if (t < 57.0) { const lirik = Math.sin(t * 1.6); joni.J.kepala.rotation.y += 0.22 * lirik; joni.setEkspresiLangsung(t < 44 ? "curiga" : "kaget"); joni.lihat(lirik > 0 ? kepala(jual) : kepala(darto)); joni.st.mulutTambah = 0.15 * ss((t - 44) / 0.3); }
    else { const ng = ss((t - 57.1) / 0.2); joni.J.kepala.rotation.x -= 0.08 * ng; bicara(joni, t); joni.st.mulutTambah = 0.3 * ng; joni.setEkspresiLangsung("kaget"); joni.lihat(camera.position.clone()); }
  }
  function aksiWarungJelas(t) {   // 60.7–84.6
    tampil(darto); tampil(joni); dartoDuduk(t); Gerak.diam(joni, t, { asal: W_J, arah: 0.6 });
    const seruput = jendela(t, 80.3, 81.9, 0.35); gelasDarto(t, seruput);
    const v = bicara(darto, t), e = v ? v.energi : 0, ngomong = jendela(t, 61.9, 77.3, 0.4);
    // tangan kiri: menjelaskan pelan; "heningnya dia isi" = telapak menengadah bergerak seperti menuang; "senyum" = jempol
    const isiT = jendela(t, 69.4, 72.7, 0.3), jempol = jendela(t, 74.6, 75.6, 0.2);
    const pL = isiT > 0.01 ? lok(darto, 0.22 + 0.12 * Math.sin((t - 69.4) * 1.6), 0.78 + 0.08 * Math.cos((t - 69.4) * 1.6), 0.34) : lok(darto, 0.2 + 0.05 * Math.sin(t * 2.0), 0.76 + e * 0.05, 0.3);
    raih(darto, "L", pL, ngomong, jempol > 0.5 ? "kepal" : "buka", lok(darto, 0.8, 0.5, -0.3));
    Gerak.menoleh(darto, t, [{ t0: 60.7, yaw: 0 }, { t0: 62.5, yaw: 0.2, pitch: 0.05 }, { t0: 66.2, yaw: -0.05 }, { t0: 69.5, yaw: 0.15, pitch: -0.05 }, { t0: 73.8, yaw: 0 }]);
    const cemberut = jendela(t, 75.7, 77.0, 0.15);
    const tawaD = jendela(t, 76.8, 78.3, 0.2); darto.J.bahuL.position.y += 0.014 * tawaD * Math.abs(Math.sin(t * 13)); darto.J.bahuR.position.y += 0.014 * tawaD * Math.abs(Math.sin(t * 13)); darto.J.kepala.rotation.x -= 0.08 * tawaD; darto.st.mulutTambah = 0.25 * tawaD;
    darto.setEkspresiLangsung(cemberut > 0.5 ? "marah" : t > 73.7 && t < 75.7 ? "senang" : t > 77.0 ? "senang" : "kalem"); darto.lihat(kepala(joni));
    // Joni: mendengarkan serius, mengangguk di "diam" & "gelisah", tertawa kecil saat Pak Darto pura-pura cemberut
    const angguk = jendela(t, 66.9, 67.4, 0.12) + jendela(t, 68.4, 68.9, 0.12) + jendela(t, 72.3, 72.9, 0.15); joni.J.kepala.rotation.x += 0.13 * angguk;
    const tawa = jendela(t, 76.6, 78.2, 0.2); joni.J.bahuL.position.y += 0.012 * tawa * Math.abs(Math.sin(t * 14)); joni.J.bahuR.position.y += 0.012 * tawa * Math.abs(Math.sin(t * 14));
    joni.setEkspresiLangsung(tawa > 0.3 || t > 78 ? "senang" : t < 65.5 ? "curiga" : "kalem"); joni.lihat(kepala(darto)); joni.st.mulutTambah = 0.2 * tawa;
  }
  function aksiTwist(t) {   // 84.6–91.3
    tampil(joni); tampil(jual2); tampil(darto); Gerak.diam(joni, t, { asal: J_BIRU, arah: P - 0.3 }); Gerak.diam(jual2, t, { asal: P2_BIRU, arah: 0.2 });
    Gerak.diam(darto, t, { asal: [J_BIRU[0] + 0.75, J_BIRU[1] + 0.5], arah: -2.2 }); const jidat = ss((t - 89.75) / 0.25); raih(darto, "R", kepala(darto).add(rot(darto, -0.03, 0.2, 0.32)), jidat, "buka", lok(darto, -0.9, 1.0, 0)); darto.setEkspresiLangsung(jidat > 0.5 ? "sedih" : "curiga"); darto.lihat(kepala(joni));
    baskom.visible = true; baskom.position.copy(lok(jual2, 0, 0.82, 0.36)); baskom.rotation.y = jual2.root.rotation.y; raih(jual2, "R", lok(jual2, -0.19, 0.9, 0.36), 1, "genggam"); raih(jual2, "L", lok(jual2, 0.19, 0.9, 0.36), 1, "genggam");
    bicara(jual2, t); jual2.setEkspresiLangsung(t < 89.5 ? "senang" : "kaget"); jual2.lihat(kepala(joni));
    const tahan = ss((t - 85.75) / 0.3) * (1 - ss((t - 87.7) / 0.12)), meledak = ss((t - 87.7) / 0.12) * (1 - ss((t - 89.6) / 0.3)), gtr = tahan * (0.3 + 0.7 * ss((t - 85.8) / 1.8));
    joni.J.kepala.rotation.z += Math.sin(t * 48) * 0.025 * gtr; joni.J.perut.rotation.z += Math.sin(t * 41) * 0.015 * gtr; joni.J.bahuL.position.y += 0.03 * tahan; joni.J.bahuR.position.y += 0.03 * tahan;
    for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; if (tahan > 0) raih(joni, s, lok(joni, sx * 0.17, 0.66, 0.08), tahan, "kepal"); if (meledak > 0) raih(joni, s, lok(joni, sx * (0.32 + 0.1 * Math.sin(t * 20 + sx)), 1.05 + 0.1 * Math.sin(t * 17 + sx), 0.2), meledak, "buka"); }
    bicara(joni, t); joni.st.kedipManual = tahan > 0.5 ? 0 : null; joni.setEkspresiLangsung(tahan > 0.5 ? (t < 86.8 ? "curiga" : "kaget") : meledak > 0.5 ? "sedih" : t > 89.6 ? "datar" : "kalem"); joni.lihat(kepala(jual2));
    krKepala = joni; krSet = { kuat: tahan * 0.9, dingin: tahan * ss((t - 86.6) / 0.4) };
  }
  let jarakDatang = null;
  function aksiDatang(t) {   // 83.65–84.9: "BESOKNYA…" Joni berjalan pede ke lapak biru, Pak Darto menyusul di belakang
    aksiTwist(t); const th = P - 0.3, tb = 0.95, o = { gaya: "semangat", arah: th, tBerhenti: tb };
    if (jarakDatang == null) { const S = Gerak.jalanBerhenti(joni, 6, Object.assign({ asal: [0, 0] }, o)); jarakDatang = S.z || 1.2; }
    Gerak.jalanBerhenti(joni, t - 83.65, Object.assign({ asal: [J_BIRU[0] - Math.sin(th) * jarakDatang, J_BIRU[1] - Math.cos(th) * jarakDatang] }, o));
    joni.setEkspresiLangsung("licik"); joni.lihat(kepala(jual2)); joni.J.dada.rotation.x -= 0.08;
  }
  function aksiPenutup(t) {   // 91.3–101.2
    tampil(joni); Gerak.diam(joni, t, { asal: J_BIRU, arah: P - 0.3 }); baskom.visible = true; const lemas = ss((t - 91.4) / 0.5) * (1 - ss((t - 95.4) / 0.6));
    joni.J.bahuL.position.y -= 0.035 * lemas; joni.J.bahuR.position.y -= 0.035 * lemas; joni.J.kepala.rotation.x += 0.15 * lemas;
    baskom.position.copy(lok(joni, 0, 0.64, 0.27)); baskom.rotation.y = joni.root.rotation.y; raih(joni, "L", lok(joni, 0.185, 0.72, 0.27), 1, "genggam");
    const garuk = jendela(t, 95.4, 97.2, 0.3), lambai = jendela(t, 98.6, 100.8, 0.3); if (garuk <= 0 && lambai <= 0) raih(joni, "R", lok(joni, -0.185, 0.72, 0.27), 1, "genggam");
    raih(joni, "R", kepala(joni).add(rot(joni, -0.3, 0.2, 0.02)), garuk, "cubit", lok(joni, -0.9, 1.1, 0)); if (garuk > 0) joni.J.kepala.rotation.z += 0.1 * garuk;
    raih(joni, "R", lok(joni, -0.32 + 0.07 * Math.sin(t * 9), 1.38, 0.18), lambai, "buka", lok(joni, -0.9, 1.2, -0.2));
    joni.setEkspresiLangsung(t < 95.4 ? "sedih" : "senang"); if (t > 96.9) joni.lihat(camera.position.clone());
  }

  // ---------------- DAFTAR SHOT ----------------
  const C = (p, l, mm, gg) => ({ p, l, mm, gg }), push = (p0, p1, l, mm, u, gg) => C(p0.clone().lerp(p1, ss(u)), l, mm, gg);
  const wajah = (k) => k.J.tengkorak.getWorldPosition(new V()).add(v3(0, 0.12, 0));
  const fr = (k, dz, dy, sx) => { const h = wajah(k); const f = rot(k, sx || 0, 0, 1); return h.clone().add(f.multiplyScalar(dz)).add(v3(0, dy, 0)); };
  const kepalaC = (k, dy) => wajah(k).add(v3(0, dy || 0, 0));
  const cu = (k, d0, d1, sx, u, mm, o) => { o = o || {}; const d = (x) => Math.max(1.0, x); const c0 = push(fr(k, d(d0), (o.dy == null ? -0.06 : o.dy), sx), fr(k, d(d1), (o.dy == null ? -0.06 : o.dy), sx), kepalaC(k, o.ly == null ? -0.06 : o.ly), mm, u, o.gg); c0.roll = o.roll || 0; return c0; };
  const getar = (c0, t, a) => { c0.p.x += Math.sin(t * 40) * a; return c0; };
  // shot 1: crane dari atas atap terpal, turun melengkung, berhenti rendah di dua panci (selesai di ±1,6 dtk, sisa ditahan)
  const bez = (a, b, c, k) => a.clone().multiplyScalar((1 - k) * (1 - k)).add(b.clone().multiplyScalar(2 * k * (1 - k))).add(c.clone().multiplyScalar(k * k));
  function crane(u) { const k = 1 - Math.pow(1 - cl(u / 0.85, 0, 1), 3);
    const p = bez(v3(101.2, 7.6, 7.8), v3(100.4, 3.4, 4.2), v3(100.0, 0.58, 2.25), k), l = bez(v3(100.0, 0.3, -1.2), v3(100.0, 0.8, -0.2), v3(100.0, 1.0, 0.7), k);
    const c0 = C(p, l, lerp(22, 30, k), 0.15 * k); c0.roll = 0.08 * (1 - k); return c0; }
  const SHOT = [
    // HOOK
    { t0: 0, set: "P", w: "pagi", m: "cerah", n: "1 CRANE atas pasar -> dua panci kembar", a: aksiHook, c: (u) => crane(u) },
    { t0: 1.9, set: "P", w: "pagi", m: "cerah", n: "2 Joni bangga: 95 ribu", a: aksiHook, c: (u) => cu(joni, 2.0, 1.7, -0.15, u, 34, { dy: -0.2, ly: -0.3 }) },
    { t0: 4.4, set: "P", w: "pagi", m: "cerah", n: "3 Pak Darto santai: 60 ribu", a: aksiHook, c: (u) => cu(darto, 2.0, 1.7, 0.15, u, 34, { dy: -0.2, ly: -0.3 }) },
    { t0: 6.6, set: "P", w: "pagi", m: "cerah", n: "4 two-shot: Joni melongo", a: aksiHook, c: (u) => push(v3(99.85, 1.15, 2.75), v3(99.88, 1.12, 2.4), v3(100.0, 0.98, 0.55), 32, u) },
    { t0: 8.4, set: "P", w: "pagi", m: "cerah", n: "5 CU Pak Darto: nggak ngomong", a: aksiHook, c: (u) => cu(darto, 1.5, 1.1, 0.1, u, 40) },
    // JONI MENAWAR
    { t0: 10.95, set: "P", w: "pagi", m: "cerah", n: "6 Joni menawar cerewet", a: aksiTawarJoni, c: (u) => cu(joni, 1.3, 1.1, -0.15, u, 30, { dy: 0.0, ly: -0.25 }) },
    { t0: 13.6, set: "P", w: "pagi", m: "cerah", n: "7 CU Joni: saya ganteng", a: aksiTawarJoni, c: (u) => cu(joni, 1.15, 1.0, -0.15, u, 36) },
    { t0: 15.5, set: "P", w: "pagi", m: "cerah", n: "8 OTS penjual: promosiin satu RT", a: aksiTawarJoni, c: (u) => cu(joni, 2.3, 2.15, -0.4, u, 30, { dy: 0.1, ly: -0.15 }) },
    { t0: 18.9, set: "P", w: "pagi", m: "cerah", n: "9 CU penjual: udah mentok", a: aksiTawarJoni, c: (u) => cu(jual, 1.15, 1.0, -0.55, u, 38, { dy: 0.08 }) },
    { t0: 22.6, set: "P", w: "pagi", m: "cerah", n: "10 insert harga: turun 5 ribu", a: aksiTawarJoni, c: (u) => push(v3(100.6, 1.25, -0.35), v3(100.6, 1.2, -0.6), v3(100.55, 0.88, -1.25), 34, u, 0.15) },
    // WARUNG
    { t0: 26.25, set: "W", w: "senja", m: "hangat", n: "11 Joni pamer diskon", a: aksiWarungAjak, c: (u) => cu(joni, 2.0, 1.75, -0.3, u, 32, { dy: 0.0, ly: -0.1 }) },
    { t0: 29.3, set: "W", w: "senja", m: "hangat", n: "12 CU Pak Darto ngopi: besok ikut", a: aksiWarungAjak, c: (u) => push(fr(darto, 1.7, 0.0, 0.35), fr(darto, 1.45, 0.0, 0.35), kepalaC(darto, -0.15), 38, u) },
    { t0: 32.0, set: "W", w: "senja", m: "hangat", n: "13 CU Pak Darto: kamu diam aja", a: aksiWarungAjak, c: (u) => push(fr(darto, 1.35, 0.0, 0.2), fr(darto, 1.1, 0.0, 0.2), kepalaC(darto, -0.08), 42, u) },
    { t0: 34.45, set: "W", w: "senja", m: "hangat", n: "14 CU Joni bingung", a: aksiWarungAjak, c: (u) => cu(joni, 1.45, 1.25, -0.3, u, 38) },
    // SIASAT
    { t0: 37.55, set: "P", w: "pagi", m: "tegang1", n: "15 low: Pak Darto angkat panci", a: aksiSiasat, c: (u) => cu(darto, 1.9, 1.6, -0.45, u, 30, { dy: -0.3, ly: -0.3 }) },
    { t0: 39.3, set: "P", w: "pagi", m: "tegang1", n: "16 CU penjual: seratus ribu", a: aksiSiasat, c: (u) => cu(jual, 1.35, 1.15, 0.3, u, 40, { dy: 0.12 }) },
    { t0: 40.8, set: "P", w: "pagi", m: "tegang", n: "17 CU Pak Darto senyum diam", a: aksiSiasat, c: (u) => cu(darto, 1.3, 1.1, -0.5, u, 40, { dy: -0.1, gg: 0.15 }) },
    { t0: 42.3, set: "P", w: "pagi", m: "tegang", n: "18 Joni menutup mulut menahan diri", a: aksiSiasat, c: (u) => cu(joni, 1.5, 1.3, 0.15, u, 36, { dy: -0.1, ly: -0.15 }) },
    { t0: 43.6, set: "P", w: "pagi", m: "tegang", n: "19 CU penjual gelisah: 85", a: aksiSiasat, c: (u) => cu(jual, 1.4, 1.1, 0.3, u, 40, { dy: 0.14, roll: 0.05 }) },
    { t0: 46.2, set: "P", w: "pagi", m: "tegang", n: "20 ECU Pak Darto memutar panci", a: aksiSiasat, c: (u) => push(v3(99.55, 1.05, -0.75), v3(99.6, 1.02, -0.62), panciD.position.clone().add(v3(0.0, 0.1, 0)), 40, u, 0.12) },
    { t0: 48.1, set: "P", w: "pagi", m: "tegang", n: "21 CU penjual berkeringat: 75", a: aksiSiasat, c: (u, t) => getar(cu(jual, 1.3, 1.0, 0.25, u, 42, { dy: 0.14, roll: 0.1 }), t, 0.004) },
    { t0: 49.6, set: "P", w: "pagi", m: "tegang", n: "22 penjual gelisah, tangan resah", a: aksiSiasat, c: (u) => cu(jual, 1.5, 1.3, 0.35, u, 38, { dy: 0.1, ly: -0.05, roll: 0.05, gg: 0.1 }) },
    { t0: 51.0, set: "P", w: "pagi", m: "tegang", n: "23 Joni gigit jari", a: aksiSiasat, c: (u) => cu(joni, 1.35, 1.2, 0.15, u, 40, { dy: -0.1, ly: -0.12 }) },
    { t0: 52.0, set: "P", w: "pagi", m: "tegang", n: "24 CU penjual pasrah: 60 ambil!", a: aksiSiasat, c: (u) => cu(jual, 1.6, 1.35, 0.3, u, 36, { dy: 0.16, ly: 0.0, roll: -0.07 }) },
    { t0: 55.3, set: "P", w: "pagi", m: "cerah", n: "25 Pak Darto: Oke + bayar", a: aksiSiasat, c: (u) => cu(darto, 1.9, 1.65, 0.55, u, 32, { dy: -0.1, ly: -0.3 }) },
    { t0: 57.0, set: "P", w: "pagi", m: "cerah", n: "26 Joni ternganga, berbisik ke kamera", a: aksiSiasat, c: (u) => cu(joni, 1.6, 1.35, 0.15, u, 36, { dy: -0.1, ly: -0.12 }) },
    // PENJELASAN
    { t0: 60.55, set: "W", w: "senja", m: "emas", n: "27 Pak Darto: nggak betah sama hening", a: aksiWarungJelas, c: (u) => push(fr(darto, 1.75, 0.05, 0.35), fr(darto, 1.5, 0.05, 0.35), kepalaC(darto, -0.22), 36, u, 0.15) },
    { t0: 65.8, set: "W", w: "senja", m: "emas", n: "28 CU Joni mendengarkan", a: aksiWarungJelas, c: (u) => cu(joni, 1.45, 1.25, -0.3, u, 38, { gg: 0.15 }) },
    { t0: 69.2, set: "W", w: "senja", m: "emas", n: "29 CU Pak Darto: heningnya dia isi", a: aksiWarungJelas, c: (u) => push(fr(darto, 1.5, 0.0, 0.3), fr(darto, 1.25, 0.0, 0.3), kepalaC(darto, -0.25), 36, u, 0.15) },
    { t0: 73.4, set: "W", w: "senja", m: "emas", n: "30 CU Pak Darto: sambil senyum", a: aksiWarungJelas, c: (u) => push(fr(darto, 1.3, 0.0, 0.15), fr(darto, 1.1, 0.0, 0.15), kepalaC(darto, -0.08), 42, u, 0.15) },
    { t0: 77.6, set: "W", w: "senja", m: "emas", n: "31 two-shot: pesan", a: aksiWarungJelas, c: (u) => push(v3(200.05, 1.05, 1.9), v3(200.05, 1.1, 2.7), v3(200.0, 1.3, 0.05), 32, u, 0.12) },
    // TWIST
    { t0: 83.65, set: "P", w: "pagi", m: "cerah", n: "31b BESOKNYA: Joni datang pede ke lapak biru", a: aksiDatang, c: (u) => push(v3(102.6, 1.25, -2.6), v3(102.65, 1.22, -2.4), v3(103.1, 1.0, 0.2), 28, u) },
    { t0: 84.9, set: "P", w: "pagi", m: "cerah", n: "32 penjual 2: seratus", a: aksiTwist, c: (u) => cu(jual2, 1.15, 1.0, -0.55, u, 38, { dy: 0.04 }) },
    { t0: 85.95, set: "P", w: "pagi", m: "tegang", n: "33 ECU Joni menahan diam", a: aksiTwist, c: (u, t) => { const c0 = cu(joni, 1.35, 1.05, 0.6, u, 40, { gg: 0.15, roll: 0.05 }); return getar(c0, t, 0.005 * u); } },
    { t0: 87.7, set: "P", w: "pagi", m: "cerah", n: "34 Joni meledak", a: aksiTwist, c: (u, t) => getar(cu(joni, 1.3, 1.15, 0.45, u, 32, { dy: -0.02, ly: -0.15 }), t, 0.006 * (1 - u)) },
    { t0: 89.5, set: "P", w: "pagi", m: "cerah", n: "35 wide: siap · tepuk jidat", a: aksiTwist, c: (u) => push(v3(102.45, 1.5, -2.7), v3(102.5, 1.48, -2.55), v3(103.3, 0.95, -0.15), 28, u) },
    // PENUTUP
    { t0: 91.3, set: "P", w: "pagi", m: "cerah", n: "36 Joni lemas lalu senyum malu", a: aksiPenutup, c: (u) => cu(joni, 1.5, 1.2, 0.15, u, 38, { dy: -0.25, ly: -0.1 }) },
    { t0: 96.9, set: "P", w: "pagi", m: "cerah", n: "37 CTA: Joni melambai", a: aksiPenutup, c: (u) => cu(joni, 1.7, 1.5, 0.05, u, 36, { dy: -0.12, ly: 0.05, gg: 0.15 }) }
  ];
  const GRADE = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, hangat: { sat: 1.12, kon: 1.04, suhu: 0.12, exp: 1.05, vig: 0.26 }, emas: { sat: 1.08, kon: 1.03, suhu: 0.2, exp: 1.06, vig: 0.32 },
    tegang1: { sat: 0.95, kon: 1.12, suhu: 0.0, exp: 0.96, vig: 0.34 }, tegang: { sat: 0.82, kon: 1.22, suhu: -0.03, exp: 0.9, vig: 0.44 } };

  // ---------------- overlay: caption, harga, hitungan hening, pesan, CTA ----------------
  const css = document.createElement("style");
  css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
    .sub{bottom:30%;padding:0 15% 0 7%;font-size:min(9vw,5vh)}.judul{top:13%;font-size:min(17vw,9.5vh);color:#ffd21a}
    .harga{top:15%;font-size:min(13vw,7.5vh)}.harga s{color:#ff3a2a;text-decoration-thickness:.12em}.harga b{color:#ffd21a;display:block}.harga i{font-style:normal;font-size:.55em;display:block;letter-spacing:.08em}
    .hit{top:9%;font-size:min(12vw,6.5vh);color:#fff;letter-spacing:.15em}
    .kutip{top:11%;font-size:min(7.5vw,4.2vh);line-height:1.25;color:#ffd21a;background:rgba(20,12,6,.72);border-radius:.4em;padding:.5em .65em;margin:0 9% 0 6%;-webkit-text-stroke:.05em #111}
    .cta{top:9%;font-size:min(10vw,5.6vh);line-height:1.15;color:#ffd21a}
    .tirai{top:0;bottom:0;z-index:30;-webkit-text-stroke:0;text-shadow:none;background:#000}`;
  document.head.appendChild(css);
  const el = (cls) => { const d = document.createElement("div"); d.className = "ov " + cls; document.body.appendChild(d); return d; };
  const sub = el("sub"), judul = el("judul"), harga = el("harga"), hit = el("hit"), kutip = el("kutip"), cta = el("cta"), tirai = el("tirai");
  const CAP = []; BARIS.filter((b) => !b.tanpaSub).forEach((b) => { const k = b.teks.split(/\s+/), chunk = []; for (let i = 0; i < k.length; ) { const a = k[i], c = k[i + 1]; const dua = c && (a + c).length <= 13 && !/[.,?!…:]$/.test(a); chunk.push(dua ? a + " " + c : a); i += dua ? 2 : 1; } const tot = chunk.reduce((s, c) => s + c.length + 2, 0); let t = b.t0; chunk.forEach((c) => { const d = (b.t1 - b.t0) * (c.length + 2) / tot; CAP.push([c, t, t + d]); t += d; }); });
  const HARGA = [[2.78, 4.4, "<i>JONI</i><b>Rp95.000</b>"], [5.24, 6.6, "<i>PAK DARTO</i><b>Rp60.000</b>"], [24.42, 26.1, "<s>Rp100.000</s><b>Rp95.000</b>"],
    [39.46, 45.2, "<b>Rp100.000</b>"], [45.2, 48.6, "<s>100.000</s><b>85.000</b>"], [48.6, 52.94, "<s>85.000</s><b>75.000</b>"], [52.94, 57.0, "<s>75.000</s><b>60.000</b>"], [85.08, 87.7, "<b>Rp100.000</b>"]];
  const HITUNG = [[40.6, 43.55], [46.1, 48.1], [49.46, 51.96], [85.72, 87.7]];
  const DIP = [26.25, 37.55, 60.55, 83.65];
  const pop = (e, t0, kuat) => { const u = ss((t0) / 0.15); e.style.opacity = u; e.style.transform = `scale(${(0.7 + 0.3 * u + Math.sin(u * P) * (kuat || 0.15)).toFixed(3)})`; };
  const tulis = (e, s, html) => { if (e.dataset.k !== s) { e.dataset.k = s; if (html) e.innerHTML = s; else e.textContent = s; } };
  function overlay(t) {
    const c = CAP.find((x) => t >= x[1] && t < x[2]); tulis(sub, c ? c[0].replace(/[.,:…]+$/, "").replace(/^…/, "").toUpperCase() : "");
    if (t >= 9.0 && t < 10.95) { tulis(judul, "DIAM."); pop(judul, t - 9.0, 0.25); } else judul.style.opacity = 0;
    const H = HARGA.find((h) => t >= h[0] && t < h[1]); if (H) { tulis(harga, H[2], true); pop(harga, t - H[0]); } else harga.style.opacity = 0;
    const N = HITUNG.find((h) => t >= h[0] && t < h[1]); if (N) { const n = Math.min(3, Math.floor(t - N[0]) + 1); tulis(hit, "1… 2… 3…".split(" ").slice(0, n).join(" ")); hit.style.opacity = 1; } else hit.style.opacity = 0;
    if (t >= 78.29 && t < 83.55) { tulis(kutip, "YANG PALING BANYAK BICARA, BIASANYA YANG PALING BANYAK MEMBERI."); kutip.style.opacity = ss((t - 78.29) / 0.4) * (1 - ss((t - 83.25) / 0.25)); } else kutip.style.opacity = 0;
    if (t >= 83.8 && t < 85.0) { tulis(judul, "BESOKNYA…"); pop(judul, t - 83.8, 0.1); judul.style.fontSize = "min(11vw,6vh)"; } else if (!(t >= 9.0 && t < 10.95)) judul.style.fontSize = "";
    if (t >= 97.03) { tulis(cta, "KOMEN:<br>KAMU KUAT DIAM<br>BERAPA DETIK?", true); pop(cta, (t - 97.03) * 0.6, 0.12); } else cta.style.opacity = 0;
    let hitam = 0; for (const b of DIP) hitam = Math.max(hitam, 1 - Math.abs(t - b) / 0.22); hitam = Math.max(hitam, ss((t - (DUR - 0.5)) / 0.5)); tirai.style.opacity = cl(hitam, 0, 1).toFixed(3);
  }

  // ---------------- UPDATE ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function pose(t) {
    const i = shotDi(t), sh = SHOT[i]; krSet = null; krKepala = null;
    for (const k of TOKOH) { const b0 = BAHU0.get(k); k.J.bahuL.position.y = b0[0]; k.J.bahuR.position.y = b0[1]; k.root.visible = false; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; }
    PROPS.forEach((o) => (o.visible = false));
    sh.a(t); return { i, sh };
  }
  function update(t) {
    t = cl(t, 0, DUR - 0.001);
    const { i, sh } = pose(t);
    TOKOH.forEach((k, j) => { if (k.root.visible) SEK[j].update(t, (tt) => { if (shotDi(tt) === i) pose(tt); }); });
    pose(t); TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    setP.grup.visible = sh.set === "P"; warung.visible = sh.set === "W"; jam.visible = sh.set === "P"; ramai.tampil(sh.set === "P"); if (sh.set === "P") ramai.update(t);
    const pusat = sh.set === "P" ? v3(100, 0, 0) : v3(200, 0, 0), wk = sh.w + sh.set;
    if (wk !== wSekarang) { wSekarang = wk; W.set(sh.w, pusat); S.envDariLangit(W.sky); }
    isi.intensity = sh.set === "W" ? 1.0 : 0; isi.position.copy(pusat).add(v3(0.8, 2.3, 1.6));
    setP.update(t); jam.userData.setWaktu(10, (t * 0.2) % 60);
    kr.update(t, krSet && krKepala ? krKepala.J.tengkorak : null, krSet || {});
    const G = GRADE[sh.m]; R.toneMappingExposure = G.exp;
    const t1 = i + 1 < SHOT.length ? SHOT[i + 1].t0 : DUR, u = cl((t - sh.t0) / (t1 - sh.t0), 0, 1);
    TOKOH.forEach((k) => k.root.updateMatrixWorld(true)); const c = sh.c(u, t);
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l); if (c.roll) camera.rotateZ(c.roll);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    if (sh.set === "P") ramai.semua.forEach((k) => { const h = k.root.position.clone().add(v3(0, 0.8, 0)); if (h.distanceTo(camera.position) < 2.2) k.root.visible = false; });
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); overlay(t);
    document.getElementById("time").textContent = t.toFixed(2) + " · shot " + sh.n;
  }
  const vo = document.getElementById("vo"); let main = false, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => { tm = +seek.value; vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.TawarDiam = { update, render: update, DUR, SHOT };
  update(0.8);
})();
