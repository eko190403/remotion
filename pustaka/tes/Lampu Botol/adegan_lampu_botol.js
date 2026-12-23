/* LAMPU BOTOL — adegan final (9:16, 80,0 dtk). Shot = PRA-PRODUKSI.md, waktu dikunci ke VO Senja (77,7 dtk). s = detik sejak awal shot.
   Jalan kampung sepanjang X di z 0. Rumah seng Joni di (0, -0.12, -4.4) menghadap +Z (lantai dalam = y 0, pintu x -1.05).
   Toko Darto di seberang (1.2, 0, 4.4) menghadap -Z. Mak Ijah menjahit di dalam (x -1.0, z -5.55) menghadap +Z. */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, add, tk, kepala, CAM, RL, cam, keKepala, W, frontal, potret } = K;
  const P = Math.PI, G = GerakLucu, GX = GerakX, PR = Properti, EK = G.EK;

  // ---------------- set ----------------
  const jl = SetKampung.jalan(scene, v3(0, 0, 0), { bersih: [[-3.4, 3.6]], celah: [[-3.2, 3.2]] });
  jl.grup.children.slice().forEach((c) => { if (c.isGroup && Math.abs(c.position.z + 6.2) < 0.05 && (Math.abs(c.position.x + 3.8) < 0.1 || Math.abs(c.position.x - 1.8) < 0.1)) jl.grup.remove(c); });
  SetKampung.rumahKampung(scene, -7.2, -5.6, 0, ["#9ad0ff", "#7ab0e0"], { atap: "#8a3a2a" }); SetKampung.rumahKampung(scene, 6.4, -5.8, 0, ["#ffe07a", "#e8c050"], { atap: "#3a6a9a" });
  SetKampung.rumahKampung(scene, -4.6, 7.4, P, ["#ff9a9a", "#e87a7a"], { atap: "#b8502a" }); SetKampung.rumahKampung(scene, 6.6, 7.2, P, ["#b8e8a8", "#98c888"], { atap: "#8a3a2a" });
  const RM = SetKampung.rumahSeng(scene, v3(0, -0.12, -4.4)), RT = RM.titik, DM = RM.dimensi, GY = -0.12, RZ = -4.4;
  const TOKO = SetKampung.tokoBangunan(scene, v3(1.2, 0, 4.4), { ry: P }), TT = TOKO.titik;
  RM.sekring.position.y = 1.28; RM.sekring.updateMatrixWorld(true); RT.sekring = RM.sekring.localToWorld(v3(0, 0, 0.03));
  // bolong di seng: piringan gelap + tepi potongan seng mengkilap (anak lubangGelap, sebidang dengan atap)
  { const tp = new T3.Mesh(new T3.RingGeometry(0.048, 0.06, 20), new T3.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.6, roughness: 0.35 })); tp.position.z = 0.0008; RM.lubangGelap.add(tp); }
  const atap = (xl, zl) => v3(xl, RM.atapY(zl) + GY, zl + RZ);   // titik di permukaan atap (lokal rumah → world)
  const LUBANG = atap(DM.LX, DM.LZ);
  // properti dalam
  const meja = add(PR.meja({ lebar: 1.0, dalam: 0.5, tinggi: 0.56 }), "meja"); meja.position.set(1.2, 0, -5.3); const AT = meja.userData.atas;
  const KURSI = [-1.0, -5.55], bangku = add(PR.bangku(), "bangku"); bangku.position.set(KURSI[0], 0, KURSI[1]);
  const mesin = add(PR.mesinJahitKaki(), "mesin jahit"), baju = add(PR.tumpukanBaju(8), "tumpukan seragam"); baju.position.set(-1.95, 0, -4.9);
  RM.bohlam.position.set(-1.0, DM.HR - 0.62, -0.75);
  const btl = add(PR.botolLampu(), "botol"), gergaji = add(PR.gergaji(), "gergaji"), gayung = add(PR.gayung(), "gayung"), pemutih = add(PR.pemutih(), "pemutih");
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 8), new T3.MeshStandardMaterial({ color: new T3.Color("#a8dcff").convertSRGBToLinear(), transparent: true, opacity: 0.7 })), "aliran");
  const tetes = [0, 1].map(() => add(new T3.Mesh(new T3.SphereGeometry(0.009, 8, 6), new T3.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.1 })), "tetes"));
  const jarum = add(PR.jarum(), "jarum"); jarum.scale.set(0.5, 1, 0.5); const _j = 0, benang = add(PR.benang(), "benang"), tong = add(PR.tongSampah(), "tong"); tong.position.set(2.15, 0, -1.2);
  // jarum terang (logam gelap hilang di ruang redup) + benang tipis lentur (tabung lengkung, dibangun ulang tiap frame)
  jarum.scale.setScalar(1.6); const cincin = jarum.children.find((o) => o.geometry && o.geometry.type === "TorusGeometry"); cincin.scale.setScalar(1.6); cincin.geometry = new T3.TorusGeometry(0.0035, 0.0009, 8, 28);   // jarum ±8 cm, lubang mata dibesarkan (gaya komik)
  jarum.traverse((o) => { if (o.isMesh) o.material = new T3.MeshStandardMaterial({ color: 0xeef2f8, metalness: 0.2, roughness: 0.25, emissive: new T3.Color("#6a7078") }); });
  benang.material = new T3.MeshStandardMaterial({ color: new T3.Color("#ff3a2a").convertSRGBToLinear(), roughness: 0.7, emissive: new T3.Color("#5a0c06") });
  const benangLewat = (titik) => { benang.position.set(0, 0, 0); benang.scale.set(1, 1, 1); benang.quaternion.identity(); benang.geometry.dispose(); benang.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(titik), 48, 0.0008, 5, false); };
  // jarum dijepit di pJ (2/3 batang di atas jari), lubang mata menghadap arah a (arah benang masuk) -> titik mata
  //   sumbu = arah lubang mata (default = a); titik mata dibaca langsung dari cincin (bukan ditebak)
  const pasangJarum = (pJ, a, sumbu) => { const b = sumbu || a; jarum.visible = benang.visible = true; jarum.position.copy(pJ).add(v3(0, 0.025, 0)); jarum.rotation.set(0, Math.atan2(-b.z, b.x), 0); jarum.updateMatrixWorld(true); return cincin.getWorldPosition(v3(0, 0, 0)); };
  // benang belum masuk: ujung 'jarak' sebelum mata (+ meleset vertikal), dijumput 2,5 cm di belakang ujung, ekor menjuntai -> titik jumputan
  const benangDepan = (mata, a, jarak, meleset, t) => { const u = mata.clone().addScaledVector(a, -jarak).add(v3(0, meleset || 0, 0)), j = u.clone().addScaledVector(a, -0.025), w = 0.01 * Math.sin((t || 0) * 2.3);
    benangLewat([u, j, j.clone().addScaledVector(a, -0.03).add(v3(w, -0.035, 0)), j.clone().addScaledVector(a, -0.045).add(v3(2 * w, -0.11, 0.01)), j.clone().addScaledVector(a, -0.035).add(v3(3 * w, -0.21, 0.02))]); return j; };
  // benang sudah tembus mata sejauh 'lewat'; ekor di belakang mata menjuntai -> titik jumputan di ujung depan
  const benangTembus = (mata, a, lewat, t) => { lewat = Math.max(0.008, lewat); const w = 0.01 * Math.sin((t || 0) * 2.3);
    benangLewat([mata.clone().addScaledVector(a, lewat), mata.clone().addScaledVector(a, lewat * 0.5), mata, mata.clone().addScaledVector(a, -0.02).add(v3(0, -0.02, 0)), mata.clone().addScaledVector(a, -0.035).add(v3(w, -0.09, 0.01)), mata.clone().addScaledVector(a, -0.03).add(v3(2 * w, -0.19, 0.02))]); return mata.clone().addScaledVector(a, Math.max(0.004, lewat - 0.012)); };
  const XA = v3(0.62, 0, -0.78).normalize(), SB = v3(1, 0, -0.12).normalize();   // benang bergerak MENYAMPING di layar kamera makro (yaw 0,9); lubang mata menyerong ke kamera -> benang terlihat menembus cincin   // dg kamera makro samping (yaw 0,9): lubang mata tampak elips, tangan di belakang-samping jarum (tak menutupi mata)
  // tangga bambu bersandar di lisplang depan (kanan): jembatan visual jalan <-> atap (naik di 6a, turun di 7a, terlihat di hook)
  const TB = v3(1.3, 0, -1.45), KM = -0.2535, posTangga = (y) => v3(TB.x, y, TB.z + KM * y);
  const TANGGA = add(new T3.Group(), "tangga bambu"); { const bm = new T3.MeshStandardMaterial({ color: new T3.Color("#c9a35a").convertSRGBToLinear(), roughness: 0.75 }), H2 = 2.55, L = H2 * Math.hypot(1, KM);
    for (const sx of [-1, 1]) { const r = new T3.Mesh(new T3.CylinderGeometry(0.022, 0.026, L, 8), bm); r.position.set(sx * 0.2, L / 2, 0); TANGGA.add(r); }
    for (let h = 0.3; h < 2.45; h += 0.3) { const g = new T3.Mesh(new T3.CylinderGeometry(0.016, 0.016, 0.44, 6), bm); g.rotation.z = P / 2; g.position.set(0, h * L / H2, 0); TANGGA.add(g); }
    TANGGA.position.copy(TB); TANGGA.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(0, 1, KM).normalize()); }
  const hp = add(PR.hp({ layar: { jam: "21:40", judul: "SENTER", isi: "", warna: "#222" } }), "hp"), btlB = [0, 1, 2].map(() => { const b = add(PR.botolLampu(), "botol bekas"); b.userData.isi(0); return b; });
  const geoSorot = new T3.CylinderGeometry(1, 0.05, 1, 20, 1, true); geoSorot.rotateX(P / 2); geoSorot.translate(0, 0, 0.5);
  const sorot = add(new T3.Mesh(geoSorot, new T3.MeshBasicMaterial({ color: new T3.Color(1.4, 1.35, 1.1), transparent: true, opacity: 0.09, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide })), "sorot"); sorot.userData.tanpaGaris = true;
  const serpih = add(new T3.Group(), "serpihan"), keping = []; for (let i = 0; i < 18; i++) { const m = new T3.Mesh(new T3.BoxGeometry(0.012, 0.004, 0.02), new T3.MeshStandardMaterial({ color: 0xd8dce2, metalness: 0.8, roughness: 0.3 })); serpih.add(m); keping.push(m); }
  const acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // penjelasan: sinar diagram (batang kuning emisif), botol hijau vs bening, bohlam 50 W, hujan
  const kuningM = new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 1.9, 0.6), transparent: true, opacity: 0.95 }), SINAR = add(new T3.Group(), "sinar diagram"), batang = [];
  for (let i = 0; i < 16; i++) { const m = new T3.Mesh(new T3.CylinderGeometry(0.006, 0.006, 1, 6), kuningM); m.userData.tanpaGaris = true; SINAR.add(m); batang.push(m); }
  const garis = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  const btlHijau = add(PR.botolLampu(), "botol berlumut"), btlBening = add(PR.botolLampu(), "botol bening"); btlHijau.userData.isi(0.9); btlBening.userData.isi(0.9);
  btlHijau.userData.air.material = btlHijau.userData.air.material.clone(); btlHijau.userData.air.material.color.set("#2f7a2a").convertSRGBToLinear(); btlHijau.userData.air.material.opacity = 0.95; btlHijau.userData.air.material.emissive = new T3.Color("#1a4a10"); btlHijau.userData.nyala = () => {}; btlHijau.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) { o.material = o.material.clone(); o.material.color = new T3.Color("#3c7a24").convertSRGBToLinear(); o.material.opacity = Math.max(o.material.opacity, 0.8); } }); btlHijau.userData.air.material.emissiveIntensity = 0.6;
  const bohlam50 = add(new T3.Group(), "bohlam 50 W"); { const kc = new T3.Mesh(new T3.SphereGeometry(0.09, 20, 14), new T3.MeshStandardMaterial({ color: 0xfff6dc, emissive: new T3.Color("#ffe6a0").convertSRGBToLinear(), emissiveIntensity: 2.6 })); kc.userData.tanpaGaris = true; bohlam50.add(kc); const ul = new T3.Mesh(new T3.CylinderGeometry(0.035, 0.035, 0.07, 12), new T3.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 0.7, roughness: 0.3 })); ul.position.y = 0.1; bohlam50.add(ul); }
  const HUJAN = add(new T3.InstancedMesh(new T3.CylinderGeometry(0.004, 0.004, 0.22, 4), new T3.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.55 }), 260), "hujan"); HUJAN.frustumCulled = false; const Dh = new T3.Object3D();
  const awan = add(new T3.Group(), "awan"); SetKampung.awan(awan, 0, 0, 0, 1.6);
  const haloTx = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(0.25, "rgba(255,236,170,.55)"); gr.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T3.CanvasTexture(c); })();
  const halo = add(new T3.Sprite(new T3.SpriteMaterial({ map: haloTx, blending: T3.AdditiveBlending, depthWrite: false, transparent: true, color: new T3.Color(1.6, 1.5, 1.2) })), "halo botol"); halo.position.copy(LUBANG).add(v3(0, -0.16, 0));
  let kerucut = null; RM.grup.traverse((o) => { if (o.material && o.material.uniforms && o.material.uniforms.kuat && !kerucut) kerucut = o; });
  const kerucutKu = add(new T3.Mesh(geoSorot, new T3.MeshBasicMaterial({ color: new T3.Color(1.3, 1.2, 0.9), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide })), "kerucut cahaya");
  kerucutKu.position.copy(LUBANG).add(v3(0, -0.14, 0)); kerucutKu.lookAt(LUBANG.x, 0, LUBANG.z + 0.1); kerucutKu.scale.set(1.25, 1.25, 2.4); kerucutKu.userData.tanpaGaris = true;
  const sinar = (a, kuat) => { kerucutKu.visible = a > 0.02; kerucutKu.material.opacity = 0.16 * a; RM.sinar(a, kuat); if (kerucut) kerucut.material.uniforms.kuat.value = 0.7 * a; halo.visible = a > 0.02; halo.material.opacity = Math.min(1, a); halo.scale.setScalar(0.4 + 1.1 * a); };
  const BENDA = [halo, kerucutKu, meja, bangku, mesin, baju, btl, gergaji, gayung, pemutih, aliran, ...tetes, jarum, benang, tong, hp, ...btlB, sorot, serpih, SINAR, btlHijau, btlBening, bohlam50, HUJAN, awan];

  // ---------------- tokoh ----------------
  const joni = tk("joni"), ibu = tk("mak_ijah"), darto = tk("pak_darto"), wB = tk("warga_mbak_kuncir"), wU = tk("warga_bu_sanggul"), wP = tk("warga_pemuda"), wT = tk("warga_topi");
  const E0 = Rig3D.EKSPRESI.kalem, EX = {
    tekad: Object.assign({}, E0, { alis: 0.3, kelopak: 0.3, lebar: 0.5, senyum: -0.2 }),
    picing: Object.assign({}, E0, { alis: 0.22, kelopak: 0.72, lebar: 0.35, senyum: -0.25, miring: 0.3 }),
    haru: Object.assign({}, Rig3D.EKSPRESI.senang, { alis: -0.3, kelopak: 0.42, buka: 0.15, gigi: 0.4 }),
    malu: Object.assign({}, Rig3D.EKSPRESI.senang, { alis: -0.35, alisT: 0.01, kelopak: 0.35, buka: 0.2, senyum: 0.7 }),
    sok: Object.assign({}, Rig3D.EKSPRESI.licik, { alis: 0.15, kelopak: 0.45 })
  };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; if (w <= 0) return; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, s, a, b, kuat) => { k.st.bicara = s >= a && s < b ? (kuat || 1) : 0; };
  const pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));
  const berdiri = (k, t, x, z, a, e, lihat) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };
  const jepitJarum = (k, s, pJ, w) => telapak(k, s, pJ.clone().add(v3(0, -0.012, 0)), AK(k, s === "L" ? -0.35 : 0.35, 0.75, 0.55), AK(k, s === "L" ? -1 : 1, 0.1, 0.25), "cubit", kutubBawah(k, s), w, 0.07);
  const jumputBenang = (k, s, pB, w) => telapak(k, s, pB, AK(k, s === "L" ? -0.7 : 0.7, 0.35, 0.5), AK(k, s === "L" ? -0.3 : 0.3, -0.2, -0.9), "cubit", kutubBawah(k, s), w, 0.07);
  const faseJahit = (s, tP) => s < tP ? 7 * s : s < tP + 1 ? 7 * tP + 7 * (s - tP) - 3.5 * (s - tP) ** 2 : 7 * tP + 3.5;
  // Mak Ijah duduk di bangku menghadap +Z; mesin diletakkan di bibir rok agar ujung sepatu menapak pedal
  function dudukIbu(t, ph) {
    ibu.root.visible = true; Gerak.duduk(ibu, t, { kursi: KURSI, arah: 0, dudukY: 0.45, tDuduk: -10 }); ibu.root.updateMatrixWorld(true);
    const zU = ibu.posisi("pinggul").z + (ibu.U.rok.rAtas + 0.25) * 1.35; mesin.visible = true; mesin.position.set(KURSI[0], 0, zU); mesin.userData.putar(ph || 0); mesin.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { ibu.ik("kaki" + s, v3(KURSI[0] + sx * 0.09, 0.075 + 0.03 * Math.sin(ph || 0), zU - 0.05), RL(ibu, sx * 0.1, 0.5, 1.3)); ibu.ratakan("kaki" + s, -mesin.userData.pedal.rotation.x, 0, 0); }
    return zU;
  }
  const tanganKain = (zU, dorong) => { telapak(ibu, "L", v3(KURSI[0] - 0.02, 0.775, zU - 0.04 + dorong), v3(-0.25, 0, 1).normalize(), v3(0, -1, 0), "santai", kutubBawah(ibu, "L")); telapak(ibu, "R", v3(KURSI[0] - 0.25, 0.775, zU - 0.06 + dorong), v3(0.25, 0, 1).normalize(), v3(0, -1, 0), "santai", kutubBawah(ibu, "R")); };
  const tanganPangku = (k, w) => { telapak(k, "L", RL(k, 0.12, 0.6, 0.3), AK(k, 0, -0.2, 1), AK(k, 0, -1, 0), "santai", kutubBawah(k, "L"), w); telapak(k, "R", RL(k, -0.12, 0.6, 0.3), AK(k, 0, -0.2, 1), AK(k, 0, -1, 0), "santai", kutubBawah(k, "R"), w); };
  const depanWajah = (k) => k.posisi("kepala").add(AK(k, 0, 0, 1).multiplyScalar(0.3)).add(v3(0, 0.02, 0));
  // Joni jongkok di atap (lokal rumah z 0.42), menghadap turun (+Z)
  const JATAP = [DM.LX + 0.02, 0.64];
  function joniDiAtap(t, turun, lihat, dx) { joni.root.visible = true; GX.jongkokRaih(joni, t, { asal: [JATAP[0] + (dx || 0), JATAP[1] + RZ], arah: 0, turun, lihat }); joni.root.position.y += RM.atapY(JATAP[1]) + GY; joni.root.updateMatrixWorld(true); }
  function gergajian(t, s) {
    const maju = Math.sin(s * 11) * ss(s / 0.25), gagang = LUBANG.clone().add(v3(-0.02, 0.2, -0.24 + 0.07 * maju));
    joniDiAtap(t, 0.9, LUBANG, 0.24); gergaji.visible = true; gergaji.position.copy(gagang); gergaji.rotation.set(0.62, 0, 0);
    genggam(joni, "R", gagang, v3(0, Math.cos(0.62), Math.sin(0.62)), v3(0.9, 0, -0.3).normalize(), RL(joni, -0.6, 0.6, -0.1));
    serpih.visible = true; keping.forEach((m, j) => { const tau = ((s * 2.3 + acak(j, 1)) % 1), a = acak(j, 2) * P * 2; m.position.set(LUBANG.x + Math.cos(a) * 0.3 * tau, LUBANG.y + 0.03 + 0.55 * tau - 1.3 * tau * tau, LUBANG.z + Math.sin(a) * 0.2 * tau + 0.15 * tau); m.rotation.set(tau * 9 * acak(j, 3), tau * 7, 0); m.visible = s > 0.15; });
    joni.setEkspresiLangsung(EX.tekad);
  }
  function wargaJalan(t, lihat, e) { berdiri(wB, t, -0.9, 0.9, P + 0.25, e || "curiga", lihat); berdiri(wU, t, -0.3, 1.25, P - 0.15, e || "curiga", lihat); berdiri(wP, t, 2.6, 1.6, P - 0.4, "senang", lihat); berdiri(wT, t, 3.2, 1.1, P - 0.6, "senang", lihat); }
  function darto0(t, x, z, a, e, lihat) { berdiri(darto, t, x, z, a, e || "licik", lihat); }

  // ---- aksi bersambung (shot ORANG & BARANG pada kalimat yang sama memakai aksi yang sama) ----
  function aksiGagalBenang(t, s) {   // s 0..2.7: Mak Ijah mencoba 2x, meleset
    dudukIbu(t, 0); const pJ = depanWajah(ibu); jepitJarum(ibu, "L", pJ); const mata = pasangJarum(pJ, XA, SB);
    const meleset = 0.02 * (pulsa(s, 0.7, 0.15) - pulsa(s, 1.4, 0.15) + pulsa(s, 2.1, 0.15)), dekat = 0.5 + 0.5 * Math.cos((s / 0.7) * P * 2);
    jumputBenang(ibu, "R", benangDepan(mata, XA, 0.004 + 0.06 * (1 - dekat), meleset, t));
    ibu.setEkspresiLangsung(Object.assign({}, EX.picing, { senyum: 0 })); ibu.lihat(mata);
  }
  function aksiJoniBenang(t, u) {   // u 1.6..3.65: Joni menerima jarum, memasukkan benang, mengembalikan, menepuk bahu, mengangguk
    dudukIbu(t, 0); joni.root.visible = true; Gerak.diam(joni, t, { asal: [KURSI[0] - 0.56, KURSI[1] + 0.48], arah: P / 2 + 0.25 });
    const dpn = depanWajah(ibu), tJ = RL(joni, 0, joni.U.pinggul + 0.38, 0.3), aJ = AK(joni, 0, 0, 1).setY(0).normalize(); let pJ, mata;
    if (u < 2.95) { const k = ss((u - 1.6) / 0.35); pJ = dpn.clone().lerp(tJ, k); jepitJarum(ibu, "L", pJ, 1 - ss((u - 2.0) / 0.25)); if (u > 2.0) telapak(ibu, "L", RL(ibu, 0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "L"), ss((u - 2.0) / 0.3));
      telapak(ibu, "R", RL(ibu, -0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "R"), ss((u - 1.6) / 0.3));
      if (u > 1.8) jepitJarum(joni, "L", pJ, ss((u - 1.8) / 0.2)); mata = pasangJarum(pJ, aJ); const masuk = ss((u - 2.15) / 0.3);
      const jp = masuk < 0.85 ? benangDepan(mata, aJ, 0.002 + 0.05 * (1 - masuk / 0.85), 0, t) : benangTembus(mata, aJ, 0.008 + 0.25 * (masuk - 0.85), t); if (u > 1.9) jumputBenang(joni, "R", jp, ss((u - 1.9) / 0.2));
      ibu.setEkspresiLangsung("kalem"); ibu.lihat(kepala(joni)); joni.setEkspresiLangsung("kalem"); joni.lihat(mata); }
    else { const k = ss((u - 2.95) / 0.3); pJ = tJ.clone().lerp(dpn.clone().add(v3(0, -0.06, 0)), k); mata = pasangJarum(pJ, aJ); benangTembus(mata, aJ, 0.05, t); jepitJarum(ibu, "L", pJ, k); telapak(ibu, "R", RL(ibu, -0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "R"));
      const tepuk = 0.022 * Math.abs(Math.sin((u - 3.25) * 9)) * ss((u - 3.25) / 0.1), bahu = ibu.posisi("bahuR").add(v3(0.03, 0.13 + tepuk, 0)), keIbu = kepala(ibu).sub(kepala(joni)).setY(0).normalize();
      telapak(joni, "R", bahu.clone().addScaledVector(keIbu, 0.06), keIbu, v3(0, -1, 0), "santai", kutub(joni, "R"), ss((u - 3.05) / 0.3)); joni.J.kepala.rotation.x += 0.18 * pulsa(u, 3.5, 0.18);
      ibu.setEkspresiLangsung(EX.haru); ibu.lihat(kepala(joni)); joni.setEkspresiLangsung(Rig3D.EKSPRESI.senang); joni.lihat(u > 3.5 ? v3(-0.6, 2.5, -4.9) : kepala(ibu)); }   // akhir: Joni menatap atap gelap (ide)
  }
  function aksiTuang(t, s) {
    meja.visible = btl.visible = gayung.visible = pemutih.visible = true; berdiri(joni, t, 1.12, -5.78, 0, "kalem"); btl.position.set(1.2, AT, -5.33); btl.rotation.set(0, 0, 0); const mulut = btl.localToWorld(v3(0, 0.34, 0));
    genggam(joni, "L", btl.localToWorld(v3(0, 0.12, 0)), v3(0, 1, 0), v3(-1, 0, -0.25).normalize()); btl.userData.isi(ss((s - 0.3) / 2.2) * 0.9);
    const aG = ss(s / 0.3), mG = 1.35 * ss((s - 0.3) / 0.3) * (1 - ss((s - 2.5) / 0.3)); gayung.position.copy(v3(0.82, AT + 0.045, -5.38)).lerp(mulut.clone().add(v3(-0.11, 0.1, 0)), aG); gayung.rotation.set(0, 0, -mG); gayung.updateMatrixWorld(true);
    genggam(joni, "R", gayung.localToWorld(v3(0, 0.02, -0.18)), v3(0, 0, 1), v3(0, -1, 0)); pemutih.position.set(0.94, AT + 0.08, -5.2); pemutih.rotation.set(0, 0, 0);
    aliran.visible = mG > 1.15; if (aliran.visible) garis(aliran, gayung.localToWorld(v3(0.065, 0.03, 0)), mulut); joni.lihat(mulut);
  }
  function aksiPemutih(t, s) {
    meja.visible = btl.visible = pemutih.visible = true; berdiri(joni, t, 1.12, -5.78, 0, "kalem"); btl.position.set(1.2, AT, -5.33); btl.userData.isi(0.9); const mulut = btl.localToWorld(v3(0, 0.34, 0));
    genggam(joni, "L", btl.localToWorld(v3(0, 0.12, 0)), v3(0, 1, 0), v3(-1, 0, -0.25).normalize());
    const mP = 1.9 * ss((s - 0.05) / 0.3); pemutih.position.copy(mulut).add(v3(-0.12, 0.09, 0)); pemutih.rotation.set(0, 0, -mP); pemutih.updateMatrixWorld(true); const e = new T3.Euler(0, 0, -mP);
    genggam(joni, "R", pemutih.position.clone(), v3(0, 1, 0).applyEuler(e), v3(1, 0, 0.2).normalize().applyEuler(e));
    const cerat = pemutih.localToWorld(v3(0, 0.11, 0.015)); tetes.forEach((d, j) => { const tau = s - (0.55 + j * 0.6); d.visible = tau > 0 && tau < 0.25; d.position.copy(cerat).add(v3(0, -4.9 * tau * tau, 0)); });
  }
  function dartoPintu(t, s) {
    const d = RT.pintu; berdiri(darto, t, d.x + 0.05, d.z - 0.22, P + 0.45, EX.sok, v3(1.2, 0.8, -5.3)); darto.J.dada.rotation.x += 0.1; telapak(darto, "R", v3(d.x + 0.4, 1.25, d.z - 0.12), AK(darto, 0, 0.3, -1), AK(darto, 1, 0, 0), "buka", kutub(darto, "R"));
    berdiri(wP, t, d.x - 0.55, d.z + 1.0, P + 0.4, "senang", kepala(darto)); berdiri(wT, t, d.x + 0.6, d.z + 1.05, P - 0.3, "curiga", v3(1.2, 1.0, -5.3));
  }
  function aksiTancap(t) {   // 21.1–23.8: bawa botol (atas lubang) -> turunkan masuk lubang
    joniDiAtap(t, 0.85, LUBANG); RM.botol.visible = true; const turun = dariT(t, 22.7, 1.0); RM.botol.position.y = RM.atapY(DM.LZ) - 0.12 + 0.2 * (1 - turun) + 0.08 * (1 - dariT(t, 21.3, 0.6)); RM.dempul.userData.set(0); RM.botol.updateMatrixWorld(true);
    genggam(joni, "L", RM.botol.localToWorld(v3(0, 0.3, 0)), v3(0, 1, 0), v3(-1, 0, -0.3).normalize()); genggam(joni, "R", RM.botol.localToWorld(v3(0, 0.23, 0)), v3(0, 1, 0), v3(1, 0, -0.3).normalize()); joni.setEkspresiLangsung(EX.tekad);
  }
  function naikTangga(t, s) {   // 21.1–22.4: dua anak tangga terakhir, kepala muncul di atas lisplang, botol di tangan kiri
    const p = cl(s / 1.3, 0, 1) * 2, i = Math.min(1, Math.floor(p)), f = p - i, ry = 1.2 + 0.3 * (i + ss(f)), mk = joni.U.mata_kaki || 0.06;
    joni.root.visible = true; Gerak.diam(joni, t, { asal: [TB.x, posTangga(ry).z + 0.26], arah: P }); joni.root.position.y = ry; joni.root.rotateX(0.16); joni.root.updateMatrixWorld(true);
    const hB = 1.2 + 0.3 * i, naik = ss(f), bawahL = i % 2 === 0;
    for (const [sd, h, ang] of [[bawahL ? "L" : "R", hB + 0.6 * naik, 0.07 * Math.sin(P * naik)], [bawahL ? "R" : "L", hB + 0.3, 0]]) {
      const sx = sd === "L" ? -1 : 1; joni.ik("kaki" + sd, posTangga(h).add(v3(sx * 0.1, mk + 0.02 + ang, 0.08)), RL(joni, -sx * 0.1, 0.5, 1.3)); joni.ratakan("kaki" + sd, 0, 0, 0); }
    genggam(joni, "R", posTangga(ry + 0.95).add(v3(0.2, 0, 0.02)), v3(0, 1, KM).normalize(), v3(0, 0, -1), kutub(joni, "R"));
    btl.visible = true; btl.userData.isi(0.9); btl.rotation.set(0, 0, 0); btl.position.copy(RL(joni, 0.24, joni.U.pinggul + 0.12, 0.14)); btl.updateMatrixWorld(true); genggam(joni, "L", btl.localToWorld(v3(0, 0.22, 0)), v3(0, 1, 0), v3(1, 0, 0));
    joni.setEkspresiLangsung(EX.tekad); joni.lihat(LUBANG);
  }
  function aksiDempul(t) {
    joniDiAtap(t, 0.85, LUBANG); RM.botol.visible = true; RM.botol.updateMatrixWorld(true); const f = dariT(t, 23.9, 1.9); RM.dempul.userData.set(f);
    genggam(joni, "L", RM.botol.localToWorld(v3(0, 0.3, 0)), v3(0, 1, 0), v3(-1, 0, -0.3).normalize());
    const sud = -P / 2 + f * P * 2, jr = LUBANG.clone().add(v3(Math.cos(sud) * 0.065, 0.025, Math.sin(sud) * 0.065)); telapak(joni, "R", jr, v3(0, -0.75, 0.66).normalize(), v3(0, -0.66, -0.75).normalize(), "tunjuk", kutubBawah(joni, "R"));
  }
  function aksiSekring(t) {   // 26.0–28.7: tangan naik ke tuas, tuas dicabut tepat "sekring" (27.86)
    const S1 = [RT.sekring.x + 0.05, RT.sekring.z + 0.55], S0 = [TB.x - 0.4, TB.z + 0.1], aJ = Math.atan2(S1[0] - S0[0], S1[1] - S0[1]), jl = t - 26.0;   // dari kaki tangga berjalan ke kotak sekring
    if (jl < 0.8) { const k = ss(jl / 0.8), x = lerp(S0[0], S1[0], k), z = lerp(S0[1], S1[1], k); Gerak.jalan(joni, t, { asal: [x, z], arah: aJ }); joni.root.position.set(x, 0, z); joni.root.visible = true; joni.root.updateMatrixWorld(true); joni.setEkspresiLangsung(EX.tekad); joni.lihat(RT.sekring); }
    else berdiri(joni, t, S1[0], S1[1], lerp(aJ, -P, ss((jl - 0.8) / 0.25)), EX.tekad, RT.sekring);
    const tuas = RM.sekring.userData.tuas; tuas.rotation.x = 2.7 * dariT(t, 27.85, 0.2); RM.sekring.updateMatrixWorld(true);
    telapak(joni, "R", tuas.localToWorld(v3(0, 0.07, 0.03)), v3(0, 0.1, -1).normalize(), v3(-0.2, -1, 0).normalize(), "cubit", kutubBawah(joni, "R"), dariT(t, 26.95, 0.6));
  }
  function aksiKorek(t, s) {
    RM.bohlam.userData.set(1, 0.7); const tp = tong.position, dalam = tp.clone().add(v3(0.05 * Math.sin(s * 6), 0.42 + 0.04 * Math.sin(s * 9), 0.04 * Math.cos(s * 5)));
    darto.root.visible = true; GX.jongkokRaih(darto, t, { asal: [tp.x, tp.z - 0.5], arah: 0, turun: 0.5, lihat: dalam });
    telapak(darto, "R", dalam, AK(darto, 0, -0.8, 0.6), AK(darto, 0, -0.6, -0.8), "cubit", kutub(darto, "R"), 1, 0.08);
    hp.visible = sorot.visible = true; genggam(darto, "L", RL(darto, 0.2, darto.U.pinggul + 0.3, 0.32), AK(darto, 0, 1, 0), AK(darto, -1, 0, 0)); GX.pegang(darto, "L", hp); hp.lookAt(kepala(darto)); sorot.position.copy(hp.position); sorot.lookAt(dalam); sorot.scale.set(0.28, 0.28, hp.position.distanceTo(dalam) + 0.2);
    darto.setEkspresiLangsung("curiga");
    btlB.forEach((b, j) => { b.visible = true; b.position.copy(tp).add(v3(-0.08 + j * 0.08, 0.32 + 0.03 * j, 0.03 * Math.sin(j * 2))); b.rotation.set(0.5 - j * 0.4, j, 0.6 * (j - 1)); });
  }
  // tumpukan seng dagangan Darto (barang pada "beli sengnya di toko gue")
  const sengM = new T3.MeshStandardMaterial({ color: new T3.Color("#9aa4b0").convertSRGBToLinear(), metalness: 0.6, roughness: 0.4 }), SENG = add(new T3.Group(), "tumpukan seng");
  for (let i = 0; i < 7; i++) { const m = new T3.Mesh(new T3.BoxGeometry(0.62, 0.018, 0.95), sengM); m.position.set(0.004 * Math.sin(i * 3), 0.1 + i * 0.022, 0.006 * Math.cos(i * 2)); m.rotation.y = 0.03 * Math.sin(i * 5); SENG.add(m); }
  { const kaki = new T3.Mesh(new T3.BoxGeometry(0.66, 0.09, 1.0), new T3.MeshStandardMaterial({ color: 0x6a4a2a })); kaki.position.y = 0.045; SENG.add(kaki); const lb = PR.labelHarga("SENG 45RB", { lebar: 0.34 }); lb.position.set(0, 0.36, -0.49); lb.rotation.y = P; SENG.add(lb); }
  SENG.position.set(TT.depan.x - 0.95, 0, TT.depan.z - 0.15); SENG.rotation.y = P; BENDA.push(SENG);
  const dariT = (t, a, d) => ss((t - a) / d);   // fase berbasis waktu global (aksi bersambung lintas shot)

  // ---------------- daftar shot: 2 KETUKAN per kalimat VO = [ORANG] lalu [BARANG yang disebut] ----------------
  const SHOT = [
    // K1 "Siang bolong, Joni melubangi atap rumahnya sendiri."
    { t: 0, n: "1a ORANG Joni menggergaji atap (low-angle)", w: "pagi", m: "cerah", punch: 0.3, subjek: () => joni, teks: [[0.05, 1.5, "ATAP<br>DIBOLONGIN?!", "judul"]],
      a(s, t) { gergajian(t, s); },
      c: cam([1.1, 2.88, -2.35], [1.02, 2.9, -2.52], [0.62, 3.42, -3.8], [0.62, 3.4, -3.8], 20, 23, 0.35) },
    { t: 2.1, n: "1b BARANG gergaji membolongi seng (makro)", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { gergajian(t, s + 2.1); },
      c: cam([0.05, 2.98, -3.1], [0.15, 2.94, -3.22], [0.42, 2.86, -3.62], [0.42, 2.85, -3.62], 34, 40, 0.2) },
    // K2 Darto: "Atap bagus kok dibolongin, Jon? Entar bocor, beli sengnya di toko gue ya!"
    { t: 4.2, n: "2a ORANG Darto menunjuk atap, mengejek", w: "pagi", m: "cerah", bicara: () => darto,
      a(s, t) { darto.root.visible = true; G.tunjuk(darto, t, s, { asal: [TT.depan.x, TT.depan.z], arah: P - 0.25, s: "R" }); darto.setEkspresiLangsung(EX.sok); darto.lihat(atap(0.5, 0.4).add(v3(0, 0.5, 0)));
        berdiri(wP, t, TT.depan.x + 0.9, TT.depan.z - 0.2, P + 0.3, "senang", atap(0.5, 0.4)); },
      c: cam([0.95, 0.85, -0.6], [1.0, 0.88, -0.3], [1.75, 1.85, 3.4], [1.75, 1.85, 3.4], 30, 32, 0.25) },
    { t: 7.6, n: "2b BARANG tumpukan seng dagangan Darto", w: "pagi", m: "cerah", bicara: () => darto,
      a(s, t) { SENG.visible = true; berdiri(darto, t, TT.depan.x, TT.depan.z, P + 0.35, EX.sok, CAM()); { const bh = darto.posisi("bahuL"), ar = SENG.position.clone().add(v3(0, 0.3, 0)).sub(bh).normalize(); telapak(darto, "L", bh.clone().addScaledVector(ar, 0.44).add(v3(0, 0.04, 0)), ar.clone().add(v3(0, 0.25, 0)).normalize(), v3(0, 1, 0), "buka", kutub(darto, "L"), ss(s / 0.3)); }   // seng di sisi KIRI Darto: telapak kiri terbuka menyodorkan dagangan (tangan kanan dulu menembus perut)
        berdiri(wP, t, TT.depan.x + 0.9, TT.depan.z - 0.2, P + 0.3, EK.TAWA, kepala(darto)); },
      c: (s, u) => { const g = SENG.position; return { p: g.clone().add(v3(-0.35, 1.2, -2.3)), l: g.clone().add(v3(0.5, 0.95, 0.1)), mm: 30, gg: 0.2 }; } },
    // K3 Mak Ijah: "Jon, masukin benangnya dong. Mata Mak udah lamur."
    { t: 9.3, n: "3a ORANG Mak Ijah memicing, minta tolong", w: "pagi", m: "redup", gelap: 0.38, isi: 0.4, bicara: () => ibu,
      a(s, t) { aksiGagalBenang(t, s); },
      c: cam([-0.15, 1.25, -4.75], [-0.25, 1.23, -4.85], [-1.0, 1.08, -5.3], [-1.0, 1.08, -5.3], 30, 34, 0.2) },
    { t: 10.9, n: "3b BARANG makro: benang meleset dari lubang jarum", w: "pagi", m: "redup", gelap: 0.4, isi: 0.5, sisip: true,
      a(s, t) { aksiGagalBenang(t, s + 1.6); },
      c: (s, u) => { const pJ = depanWajah(ibu); return { p: pJ.clone().add(v3(0.17, 0.1, 0.26)), l: pJ.clone().add(v3(-0.015, 0.03, 0)), mm: 40, gg: 0.06 }; } },
    { t: 12.0, n: "3c ORANG Joni memasukkan benang, menepuk bahu ibu", w: "pagi", m: "redup", gelap: 0.38, isi: 0.4, bicara: () => ibu,
      a(s, t) { aksiJoniBenang(t, 1.6 + s * 1.45); },
      c: cam([0.3, 1.2, -3.7], [0.2, 1.18, -3.85], [-1.25, 0.95, -5.3], [-1.25, 0.95, -5.3], 28, 30, 0.2) },
    // K4 "Lalu botol bekas diisi air... dan dituangi pemutih."
    { t: 13.4, n: "4a ORANG Joni membawa botol bekas, mengisi air", w: "pagi", m: "redup", gelap: 0.4, isi: 0.45, subjek: () => joni,
      a(s, t) { if (s >= 1.0) return aksiTuang(t, s - 1.0);   // "Lalu" = Joni datang membawa botol bekas kosong, menaruhnya, baru mengisi air (14,7)
        meja.visible = btl.visible = gayung.visible = pemutih.visible = true; gayung.position.set(0.82, AT + 0.045, -5.38); gayung.rotation.set(0, 0, 0); pemutih.position.set(0.94, AT + 0.08, -5.2); pemutih.rotation.set(0, 0, 0); btl.userData.isi(0);
        const x = lerp(0.25, 1.12, ss(s / 0.75)); if (s < 0.75) { Gerak.jalan(joni, t, { asal: [x, -5.78], arah: P / 2 }); joni.root.position.set(x, 0, -5.78); } else Gerak.diam(joni, t, { asal: [1.12, -5.78], arah: lerp(P / 2, 0, ss((s - 0.75) / 0.2)) });
        joni.root.visible = true; joni.root.updateMatrixWorld(true); const meja0 = v3(1.2, AT, -5.33); btl.position.copy(RL(joni, 0.22, joni.U.pinggul + 0.02, 0.12)).lerp(meja0, ss((s - 0.7) / 0.3)); btl.rotation.set(0, 0, 0); btl.updateMatrixWorld(true);
        genggam(joni, "L", btl.localToWorld(v3(0, 0.12, 0)), v3(0, 1, 0), v3(-1, 0, -0.25).normalize()); joni.setEkspresiLangsung("kalem"); joni.lihat(meja0); },
      c: cam([2.05, 1.0, -4.35], [1.95, 0.98, -4.5], [1.12, 0.85, -5.45], [1.12, 0.84, -5.45], 30, 32, 0.2) },
    { t: 16.3, n: "4b BARANG tetes pemutih", w: "pagi", m: "redup", gelap: 0.4, isi: 0.5, sisip: true, label: [0.05, 1.7], labelTeks: "PEMUTIH SECUKUPNYA<small>± 10 ml per botol 1,5 liter</small>",
      a(s, t) { aksiPemutih(t, s); },
      c: cam([1.45, 1.25, -4.95], [1.42, 1.2, -5.0], [1.18, 0.9, -5.33], [1.18, 0.9, -5.33], 36, 40, 0.15) },
    // K5 Darto: "Air dikasih pemutih? Mau nyuci botol?"
    { t: 18.0, n: "5a ORANG Darto di pintu meledek", w: "pagi", m: "cerah", gelap: 0.3, isi: 0.6, bicara: () => darto,
      a(s, t) { dartoPintu(t, s); },
      c: cam([-1.55, 1.2, -4.3], [-1.5, 1.2, -4.15], [-0.95, 1.35, -1.9], [-0.95, 1.35, -1.9], 30, 32, 0.2) },
    { t: 19.85, n: "5b BARANG botol di meja, Darto di pintu (latar)", w: "pagi", m: "cerah", gelap: 0.35, isi: 0.6, bicara: () => darto, lebar: true,
      a(s, t) { dartoPintu(t, s + 1.85); meja.visible = btl.visible = pemutih.visible = true; btl.position.set(1.2, AT, -5.33); btl.userData.isi(0.9); pemutih.position.set(0.94, AT + 0.08, -5.2); pemutih.rotation.set(0, 0, 0); },
      c: cam([1.78, 0.88, -5.8], [1.72, 0.88, -5.72], [0.25, 1.0, -4.15], [0.25, 1.02, -4.15], 26, 30, 0.12) },
    // K6 "Botol itu ditancapkan ke lubang atap, celahnya ditambal rapat. Terakhir, Joni mencabut sekring listrik. Lampu mati... padahal ibunya lagi ngejar jahitan pesanan."
    { t: 21.1, n: "6a ORANG Joni naik tangga membawa botol", w: "pagi", m: "cerah", subjek: () => joni,
      a(s, t) { naikTangga(t, s); },
      c: cam([1.0, 2.9, -2.65], [0.92, 2.92, -2.8], [0.5, 3.3, -3.75], [0.5, 3.28, -3.75], 26, 28, 0.25) },
    { t: 22.4, n: "6b BARANG botol masuk ke lubang", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiTancap(t); },
      c: cam([1.5, 2.95, -3.1], [1.42, 2.95, -3.18], [0.5, 2.82, -3.62], [0.5, 2.82, -3.62], 28, 30, 0.2) },
    { t: 23.8, n: "6c BARANG jari meratakan dempul", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { aksiDempul(t); },
      c: cam([0.9, 3.15, -3.05], [0.85, 3.12, -3.12], [0.5, 2.85, -3.55], [0.5, 2.85, -3.55], 36, 40, 0.12) },
    { t: 26.0, n: "7a ORANG Joni dari tangga ke kotak sekring", w: "pagi", m: "cerah", isi: 0.6, subjek: () => joni,
      a(s, t) { aksiSekring(t); },
      c: (s, u) => { const h = kepala(joni); return { p: v3(0.95, 1.0, -2.18), l: h.clone().add(v3(-0.1, -0.05, -0.2)), mm: 30, gg: 0.2 }; } },
    { t: 27.3, n: "7b BARANG tuas sekring dicabut", w: "pagi", m: "cerah", sisip: true, isi: 0.6,
      a(s, t) { aksiSekring(t); },
      c: cam([0.45, 1.2, -1.75], [0.4, 1.2, -1.82], [-0.22, 1.22, -2.3], [-0.22, 1.22, -2.3], 36, 42, 0.15) },
    { t: 28.7, n: "8a BARANG bohlam padam", w: "pagi", m: "redup", gelap: 0.32, isi: 0.3, sisip: true,
      a(s, t) { dudukIbu(t, 7 * (t - 25)); },
      c: cam([-0.2, 1.3, -4.0], [-0.25, 1.32, -4.1], [-1.0, 1.75, -5.3], [-1.0, 1.77, -5.3], 28, 30, 0.15) },
    { t: 30.6, n: "8b ORANG Mak Ijah dalam gelap, sedih", w: "pagi", m: "sedih", gelap: 0.26, isi: 0.32, subjek: () => ibu,
      a(s, t) { const ph = faseJahit(t - 29.56, 0) + 7 * 4.56, zU = dudukIbu(t, ph); tanganKain(zU, 0); if (s > 0.3) G.toleh(ibu, s - 0.3, RT.pintu.clone().add(v3(0, 1.3, 0)));
        ibu.setEkspresiLangsung("sedih"); ibu.lihat(s < 0.3 ? v3(-1.0, 2.4, -5.1) : RT.pintu.clone().add(v3(0, 1.3, 0))); baju.visible = true; },
      c: cam([-2.0, 1.2, -3.55], [-1.95, 1.18, -3.7], [-1.0, 0.9, -5.3], [-1.0, 0.9, -5.3], 28, 31, 0.2) },
    { t: 32.2, n: "8c BARANG tumpukan jahitan pesanan", w: "pagi", m: "sedih", gelap: 0.4, isi: 0.45, sisip: true,
      a(s, t) { const zU = dudukIbu(t, 7 * 5.06); tanganKain(zU, 0); baju.visible = true; ibu.setEkspresiLangsung("sedih"); },
      c: cam([-0.95, 1.1, -3.95], [-1.05, 1.05, -4.08], [-1.6, 0.5, -4.95], [-1.6, 0.5, -4.95], 28, 32, 0.15) },
    // K7 Warga: "Tega bener tuh anak!"
    { t: 33.3, n: "9 ORANG warga (pemuda) marah, mbak kuncir geleng-geleng", w: "pagi", m: "tegang", bicara: () => wP,   // VO suara laki-laki -> penutur pria
      a(s, t) { wP.root.visible = true; G.tunjuk(wP, t, s, { asal: [-0.6, 0.6], arah: P + 0.2, s: "R" }); wP.setEkspresiLangsung("marah"); wP.lihat(atap(0.5, 0.4));
        berdiri(wB, t, 0.05, 0.95, P - 0.2, "curiga", atap(0.5, 0.4)); wB.J.kepala.rotation.y += 0.12 * Math.sin(s * 9); },
      c: cam([-0.5, 1.3, -1.2], [-0.5, 1.3, -1.05], [-0.3, 1.35, 0.8], [-0.3, 1.35, 0.8], 30, 32, 0.2) },
    // K8 Darto: "Kalau dilihat dari botol air sama listrik dicabut, jelas dia lagi bikin air jampi-jampi."
    { t: 34.9, n: "10a ORANG Darto bersedekap sok tahu", w: "pagi", m: "cerah", bicara: () => darto,
      a(s, t) { darto0(t, 0.75, 0.35, P + 0.1, EX.sok, CAM()); TanganX.bersedekap(darto, ss(s / 0.4)); wargaJalan(t, kepala(darto)); },
      c: cam([0.35, 0.95, -1.75], [0.4, 0.95, -1.55], [0.75, 1.45, 0.35], [0.75, 1.45, 0.35], 30, 32, 0.2) },
    { t: 37.0, n: "10b BARANG botol di atap + kotak sekring", w: "pagi", m: "cerah", sisip: true,
      a(s, t) { RM.botol.visible = true; },
      c: cam([1.0, 2.6, -0.4], [0.9, 2.6, -0.75], [0.2, 2.1, -2.9], [0.2, 2.1, -2.9], 30, 34, 0.15) },
    { t: 38.15, n: "10c ORANG CU Darto: air jampi-jampi", w: "pagi", m: "cerah", bicara: () => darto, punch: 0.12,
      a(s, t) { darto0(t, 0.75, 0.35, P + 0.1, EX.sok, CAM()); TanganX.bersedekap(darto, 1); darto.J.kepala.rotation.z += 0.06 * Math.sin(s * 3); wargaJalan(t, kepala(darto)); wB.J.kepala.rotation.x += 0.12 * Math.abs(Math.sin(s * 5)); wU.J.kepala.rotation.x += 0.12 * Math.abs(Math.sin(s * 5 + 1)); },
      c: (s, u) => { const h = kepala(darto); return { p: h.clone().add(v3(-0.35, -0.15, -1.6 + 0.3 * ss(u))), l: h.clone().add(v3(0, -0.12, 0)), mm: 38, gg: 0.18 }; } },
    // K9 "Warga mengintip ke dalam. Masih remang... sampai awan bergeser."
    { t: 40.4, n: "11 ORANG warga mengintip (dari dalam gelap)", w: "pagi", m: "redup", gelap: 0.22, isi: 0.3, lebar: true, subjek: () => darto,
      a(s, t) { const d = RT.pintu; sinar(0.12, 2); const mis = v3(-0.2, 1.0, -5.0);
        darto.root.visible = true; GX.endap(darto, s * 0.4, { asal: [d.x + 0.05, d.z + 0.5], arah: P, tengok: 0.3 }); darto.setEkspresiLangsung("curiga"); darto.lihat(mis);
        GX.endap(wB, 0.5 + s * 0.3, { asal: [d.x - 0.3, d.z + 0.85], arah: P + 0.2, tengok: 0.2 }); wB.root.visible = true; wB.setEkspresiLangsung("curiga"); wB.lihat(mis); GX.endap(wP, 1.0 + s * 0.3, { asal: [d.x + 0.35, d.z + 0.95], arah: P - 0.25, tengok: 0.2 }); wP.root.visible = true; wP.lihat(mis); dudukIbu(t, 0); ibu.setEkspresiLangsung("sedih"); },
      c: cam([-0.3, 1.0, -5.0], [-0.35, 1.0, -4.8], [-1.0, 1.05, -2.2], [-1.0, 1.05, -2.2], 32, 34, 0.15) },
    { t: 42.7, n: "12a BARANG botol masih redup", w: "pagi", m: "redup", gelap: 0.24, isi: 0.25, sisip: true,
      a(s, t) { sinar(0.12 + 0.05 * Math.sin(s * 3), 2); dudukIbu(t, 0); },
      c: cam([0.2, 0.55, -4.3], [0.22, 0.6, -4.3], [0.5, 2.6, -3.6], [0.5, 2.62, -3.6], 26, 28, 0.1) },
    { t: 43.9, n: "12b BARANG awan bergeser, matahari keluar", w: "pagi", m: "cerah", sisip: true, lebar: true, tanpaZoom: true, matahari: (s) => 0.25 + 0.75 * ss((s - 0.5) / 0.8),
      a(s, t) { awan.visible = true; awan.position.set(-9 - 7 * ss(s / 1.6), 16, -30); },
      c: cam([5.5, 6.4, 5.5], [5.3, 6.3, 5.2], [0, 1.6, -3.5], [0, 1.7, -3.5], 26, 27, 0.15) },
    // K10 "Rumah tanpa listrik itu tiba-tiba terang benderang."
    { t: 45.6, n: "13a BARANG TWIST botol menyala, rumah terang", w: "pagi", m: "sorot", gelapF: (s) => 0.1 + 0.55 * ss((s - 0.1) / 0.35), isi: 0.5, sisip: true,
      a(s, t) { sinar(ss((s - 0.05) / 0.3), 10); dudukIbu(t, 0); ibu.setEkspresiLangsung("kaget"); ibu.lihat(LUBANG); },
      c: cam([0.05, 0.95, -4.35], [0.05, 0.97, -4.35], [0.45, 2.3, -3.6], [0.45, 2.3, -3.6], 30, 34, 0.08) },
    { t: 47.5, n: "13b ORANG Darto melongo diterangi", w: "pagi", m: "sorot", gelap: 0.65, isi: 0.5, subjek: () => darto,
      a(s, t) { sinar(1, 10); const d = RT.pintu; darto.root.visible = true; GX.gestur(darto, t, "melongo", ss(s / 0.25), { asal: [d.x + 0.05, d.z + 0.45], arah: P }); darto.setEkspresiLangsung("kaget"); darto.lihat(LUBANG); dudukIbu(t, 0); },
      c: (s, u) => { const h = kepala(darto); return { p: h.clone().add(v3(0.15, -0.12, -1.35)), l: h.clone().add(v3(0, -0.1, 0)), mm: 38, gg: 0.05 }; } },
    // K11 penjelasan (benda): pembiasan, 50 watt, pemutih, tambal rapat
    { t: 49.0, n: "14a BARANG sinar matahari masuk botol (luar)", w: "pagi", m: "cerah", sisip: true, label: [0.15, 5.0], labelTeks: "PEMBIASAN<small>air membelokkan cahaya</small>",
      a(s, t) { SINAR.visible = true; const top = LUBANG.clone().add(v3(0, 0.12, 0)), arah = v3(0.45, -1, 0.35).normalize();
        batang.forEach((m, j) => { const k = j % 4, mulai = top.clone().add(v3((k - 1.5) * 0.02, 0, 0)), dari = mulai.clone().addScaledVector(arah, -1.6), f = ss((s - j * 0.05) / 0.5); m.visible = j < 4 && f > 0; garis(m, dari, dari.clone().lerp(mulai, f)); }); },
      c: cam([1.05, 3.25, -2.8], [0.98, 3.2, -2.95], [0.5, 2.88, -3.55], [0.5, 2.88, -3.55], 34, 38, 0.12) },
    { t: 51.0, n: "14b BARANG sinar menyebar ke ruangan (dalam)", w: "pagi", m: "sorot", gelap: 0.6, isi: 0.45, sisip: true, label: [-1, 3.0], labelTeks: "PEMBIASAN<small>air membelokkan cahaya</small>",
      teks: [[0.3, 2.9, "Ditemukan Alfredo Moser · Brasil 2002<br>disebarkan Liter of Light ke 1 juta+ rumah<br>hanya bekerja siang hari", "kredit"]],
      a(s, t) { sinar(1, 10); SINAR.visible = true; const bawah = LUBANG.clone().add(v3(0, -0.22, 0));
        batang.forEach((m, j) => { const a = (j / 16) * P * 2, el = -0.35 - 0.5 * acak(j, 4), d = v3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), f = ss((s - 0.1 - (j % 5) * 0.06) / 0.7); m.visible = f > 0; garis(m, bawah, bawah.clone().addScaledVector(d, 0.05 + 1.6 * f)); }); dudukIbu(t, 0); },
      c: cam([1.3, 1.25, -2.9], [1.25, 1.22, -3.0], [0.5, 2.1, -3.6], [0.5, 2.12, -3.6], 26, 27, 0.1) },
    { t: 54.0, n: "15 BARANG seterang lampu 50 watt", w: "pagi", m: "sorot", gelap: 0.6, isi: 0.5, sisip: true, label: [0.1, 2.0], labelTeks: "≈ 50 WATT<small>hanya saat siang hari</small>",
      a(s, t) { sinar(1, 10); bohlam50.visible = true; bohlam50.position.copy(LUBANG).add(v3(0.55, -0.42 - 0.05 * Math.exp(-s * 6) * Math.cos(s * 30), 0)); bohlam50.scale.setScalar(ss(s / 0.25)); },
      c: cam([0.75, 1.85, -2.62], [0.75, 1.85, -2.68], [0.78, 2.3, -3.55], [0.78, 2.3, -3.55], 30, 32, 0.1) },
    { t: 56.0, n: "16 BARANG pemutih = tanpa lumut", w: "pagi", m: "cerah", gelap: 0.6, isi: 0.6, sisip: true, label: [0.1, 1.8], labelTeks: "PEMUTIH<small>air tetap bening, tak berlumut</small>",
      a(s, t) { meja.visible = btlHijau.visible = btlBening.visible = true; btlHijau.position.set(1.05, AT, -5.25); btlBening.position.set(1.35, AT, -5.25); btlBening.userData.nyala(0.35); },
      c: cam([1.22, 1.15, -4.55], [1.22, 1.15, -4.65], [1.2, 0.95, -5.25], [1.2, 0.95, -5.25], 36, 38, 0.12) },
    { t: 57.8, n: "17 BARANG hujan: celah ditambal rapat", w: "mendung", m: "dingin", sisip: true, label: [0.1, 3.4], labelTeks: "TAMBAL RAPAT<small>pakai dempul / lem, tak bakal bocor</small>",
      a(s, t) { RM.botol.visible = true; RM.dempul.userData.set(1); HUJAN.visible = true; for (let i = 0; i < 260; i++) { const f = ((t * 1.6 + acak(i, 1)) % 1); Dh.position.set(LUBANG.x + (acak(i, 2) - 0.5) * 2.2, LUBANG.y + 1.6 - f * 2.0, LUBANG.z + (acak(i, 3) - 0.5) * 2.0); Dh.updateMatrix(); HUJAN.setMatrixAt(i, Dh.matrix); } HUJAN.instanceMatrix.needsUpdate = true; },
      c: cam([0.95, 3.15, -2.85], [0.9, 3.1, -2.95], [0.5, 2.82, -3.55], [0.5, 2.82, -3.55], 34, 38, 0.15) },
    // K12 "Dan untuk pertama kalinya, Mak Ijah memasukkan benang ke jarum... tanpa minta tolong."
    { t: 61.4, n: "18a ORANG Mak Ijah di bawah cahaya", w: "pagi", m: "hangat", gelap: 0.6, isi: 0.55, subjek: () => ibu,
      a(s, t) { sinar(1, 10); dudukIbu(t, 0); const pJ = depanWajah(ibu).add(v3(0, -0.12 + 0.12 * ss(s / 0.8), 0)); jepitJarum(ibu, "L", pJ); const mata = pasangJarum(pJ, XA, SB); jumputBenang(ibu, "R", benangDepan(mata, XA, 0.07, 0, t));
        ibu.setEkspresiLangsung(Object.assign({}, EX.picing, { kelopak: 0.4, senyum: 0.1 })); ibu.lihat(mata); },
      c: cam([-0.3, 1.15, -4.2], [-0.38, 1.13, -4.35], [-1.0, 1.0, -5.35], [-1.0, 1.0, -5.35], 32, 36, 0.15) },
    { t: 63.5, n: "18b BARANG makro benang masuk sekali coba", w: "pagi", m: "hangat", gelap: 0.6, isi: 0.6, sisip: true,
      a(s, t) { sinar(1, 10); dudukIbu(t, 0); const pJ = depanWajah(ibu); jepitJarum(ibu, "L", pJ); const mata = pasangJarum(pJ, XA, SB), dekat = ss((s - 0.1) / 1.0); let jp;
        if (s < 1.1) jp = benangDepan(mata, XA, 0.004 + 0.07 * (1 - dekat), 0, t);   // mendekat lurus... masuk sekali coba
        else { const lw = s < 1.3 ? 0.008 + 0.012 * ss((s - 1.1) / 0.2) : 0.02 + 0.08 * ss((s - 1.3) / 0.6), dpn = benangTembus(mata, XA, lw, t); jp = s < 1.3 ? mata.clone().addScaledVector(XA, -0.025).lerp(dpn, ss((s - 1.1) / 0.2)) : dpn; }   // jari pindah ke depan lalu menarik
        jumputBenang(ibu, "R", jp); ibu.lihat(mata); },
      c: (s, u) => { const pJ = depanWajah(ibu); return { p: pJ.clone().add(v3(0.1, 0.03, 0.2 - 0.03 * ss(u))), l: pJ.clone().add(v3(-0.01, 0.03, 0)), mm: 50, gg: 0.06 }; } },
    { t: 65.8, n: "18c ORANG Mak Ijah tersenyum ke Joni", w: "pagi", m: "hangat", gelap: 0.6, isi: 0.6, subjek: () => ibu,
      a(s, t) { sinar(1, 10); dudukIbu(t, 0); const pJ = depanWajah(ibu).add(v3(0, -0.1, 0)); jepitJarum(ibu, "L", pJ); const mata = pasangJarum(pJ, XA, SB); jumputBenang(ibu, "R", benangTembus(mata, XA, 0.1, t));
        const pintu = v3(-0.38, 1.05, -5.15); if (s > 0.5) G.toleh(ibu, s - 0.5, pintu); ibu.setEkspresiLangsung(s < 0.5 ? Rig3D.EKSPRESI.senang : EX.haru); ibu.lihat(s < 0.5 ? pJ : pintu);
        berdiri(joni, t, -0.38, -5.15, -P / 2 + 0.5, EX.haru, kepala(ibu)); },
      c: cam([0.1, 1.2, -3.65], [0.05, 1.18, -3.75], [-1.0, 0.98, -5.4], [-1.0, 0.98, -5.4], 30, 32, 0.15) },
    // K13 "Malamnya, Darto ketahuan ngorek tong sampah Joni."
    { t: 67.7, n: "19a ORANG Darto mengendap di tong (high-angle)", w: "malam", m: "dingin", isi: 0.3, subjek: () => darto,
      a(s, t) { aksiKorek(t, s); },
      c: cam([2.55, 2.35, 0.15], [2.5, 2.3, 0.05], [2.15, 0.6, -1.4], [2.15, 0.6, -1.4], 30, 32, 0.2) },
    { t: 69.55, n: "19b BARANG tangan mengorek botol di tong", w: "malam", m: "dingin", isi: 0.45, sisip: true,
      a(s, t) { aksiKorek(t, s + 1.85); },
      c: cam([2.42, 1.3, -0.95], [2.36, 1.22, -1.02], [2.15, 0.5, -1.22], [2.15, 0.48, -1.22], 34, 38, 0.12) },
    // K14 Darto: "Sst... gue cuma nyari botol, Jon."  (wajah -> botol di pelukan, satu gerak kamera)
    { t: 71.0, n: "20 ORANG→BARANG Darto tertangkap memeluk botol", w: "malam", m: "dingin", isi: 0.45, bicara: () => darto,
      a(s, t) { RM.bohlam.userData.set(1, 0.7); const tp = tong.position, berdiri1 = ss((s - 0.05) / 0.35);
        if (berdiri1 < 1) GX.jongkokRaih(darto, t, { asal: [tp.x, tp.z - 0.5], arah: -0.7 * berdiri1, turun: 0.5 * (1 - berdiri1), lihat: CAM() }); else { darto.root.visible = true; Gerak.diam(darto, t, { asal: [tp.x, tp.z - 0.5], arah: -0.7 }); }
        darto.root.visible = true; const c = RL(darto, 0, darto.U.pinggul + 0.32, 0.36);
        btlB.forEach((b, j) => { b.visible = true; b.position.copy(c).add(AK(darto, 1, 0, 0).multiplyScalar((j - 1) * 0.095)).add(v3(0, -0.15 + (j === 1 ? 0.02 : 0), 0)); b.rotation.set(0.1, darto.root.rotation.y, (j - 1) * 0.12); });
        telapak(darto, "R", c.clone().add(AK(darto, 1, 0, 0).multiplyScalar(0.1)).add(v3(0, -0.165, 0)), AK(darto, 1, 0, 0.15), v3(0, 1, 0), "santai", kutubBawah(darto, "R"), berdiri1, 0.16);
        telapak(darto, "L", c.clone().add(AK(darto, -1, 0, 0).multiplyScalar(0.08)).add(AK(darto, 0, 0, 1).multiplyScalar(0.06)).add(v3(0, -0.02, 0)), AK(darto, -1, 0.15, 0), AK(darto, 0, 0, -1), "santai", kutubBawah(darto, "L"), berdiri1, 0.12);
        darto.setEkspresiLangsung(s < 0.5 ? "kaget" : EX.malu); darto.lihat(CAM());
        berdiri(joni, t, RT.luarPintu.x + 0.2, RT.luarPintu.z - 0.35, P / 2 + 0.6, "curiga", kepala(darto)); },
      c: (s, u) => { const h = kepala(darto), b = RL(darto, 0, darto.U.pinggul + 0.2, 0.36), k = ss((s - 1.3) / 0.6); return { p: v3(1.05, 1.2, -0.25).lerp(v3(1.25, 1.0, -0.4), k), l: h.clone().add(v3(0, -0.12, 0)).lerp(b, k), mm: lerp(32, 36, k), gg: 0.2 }; } },
    // K15 "Joni tidak menambah cahaya. Ia hanya memberinya jalan masuk."
    { t: 73.8, n: "21 BARANG pagi: botol di atap Joni lalu atap toko Darto", w: "pagi", m: "cerah", sisip: true, lebar: true, tanpaZoom: true,
      a(s, t) { RM.botol.visible = true; RM.dempul.userData.set(1); RM.botol.userData.nyala(0.5 + 0.5 * pulsa(s, 0.6, 0.3)); TOKO.botolAtap.visible = true; TOKO.botolAtap.userData.nyala(0.8 * ss((s - 2.2) / 0.4) + 0.6 * pulsa(s, 2.7, 0.3)); },
      c: (s, u) => { const bA = TOKO.botolAtap.getWorldPosition(v3(0, 0, 0)), k = ss(cl((s - 1.2) / 1.5, 0, 1)), busur = Math.sin(P * k); return { p: v3(1.2, 3.3, -2.9).lerp(bA.clone().add(v3(-0.9, 2.2, -1.9)), k).add(v3(0, 2.2 * busur, 0)), l: LUBANG.clone().lerp(bA.clone().add(v3(0, -0.15, 0)), k).add(v3(0, 1.2 * busur, 0)), mm: lerp(34, 28, k), gg: 0.12 }; } },
    { t: 77.9, n: "22 ORANG akhir (loop ke hook)", w: "pagi", m: "cerah", subjek: () => joni,
      a(s, t) { joniDiAtap(t, 0.8, LUBANG); RM.botol.visible = true; RM.dempul.userData.set(1); telapak(joni, "R", LUBANG.clone().add(v3(-0.05, 0.3, 0)), v3(0, 1, 0.2).normalize(), v3(1, 0, 0), "jempol", kutub(joni, "R")); joni.setEkspresiLangsung(Rig3D.EKSPRESI.senang); joni.lihat(CAM()); },
      c: cam([2.1, 1.3, 1.5], [1.98, 1.36, 1.25], [0.5, 3.0, -3.75], [0.5, 3.03, -3.75], 34, 36, 0.2) }
  ];
  const DUR = 80.0;
  // ---------------- KAMERA GAYA SIASAT (masukan 7 Des): frontal, sejajar mata, lensa 50 mm, framing sedang/penuh, push-in pelan ----------------
  const KAM = {
    "1a": frontal(v3(0.62, 2.95, -3.8), { tinggi: 3.4, tinggi1: 2.3, yaw: 0.1 }),
    "1b": frontal(() => LUBANG.clone().add(v3(-0.04, 0.1, 0)), { tinggi: 0.6, yaw: -0.55, naik: 0.45, mm: 55 }),
    "2a": potret(darto, "penuh"),
    "2b": potret(darto, "penuh", { dengan: () => SENG.position.clone().add(v3(0, 0.4, 0)) }),
    "3a": potret(ibu, "sedang", { sudut: 0.5, naik: 0.2 }),
    "3b": frontal(() => depanWajah(ibu).add(v3(-0.02, 0.0, 0)), { tinggi: 0.26, yaw: 0.9, naik: 0.1, mm: 55 }),
    "3c": potret(ibu, "sedang", { dengan: () => kepala(joni), yawAbs: 0.15 }),
    "4a": frontal(v3(0.8, 1.0, -5.6), { tinggi: 2.05, yaw: 0.15 }),   // statis dari depan meja: Joni masuk dari kiri membawa botol
    "4b": frontal(() => btl.localToWorld(v3(0, 0.3, 0)), { tinggi: 0.5, yaw: 0.25, naik: 0.35, mm: 55 }),
    "5a": potret(darto, "sedang"),
    "6a": frontal(() => posTangga(2.0).add(v3(0, 0.3, 0)), { tinggi: 2.0, yaw: P / 2 + 0.6, naik: 0.12 }),   // samping-depan: Joni memanjat, lisplang & atap terlihat
    "6b": frontal(() => LUBANG.clone().add(v3(0, 0.12, 0)), { tinggi: 0.62, yaw: 0.35, naik: 0.42, mm: 55 }),
    "6c": frontal(() => LUBANG.clone(), { tinggi: 0.42, yaw: 0.3, naik: 0.7, mm: 55 }),
    "7a": frontal(v3(0.45, 1.0, -1.7), { tinggi: 2.5, yaw: -0.6 }),   // statis: tangga (asal) -> kotak sekring (tujuan) dalam satu frame
    "7b": frontal(() => RT.sekring.clone(), { tinggi: 0.5, yaw: 0.8, mm: 55 }),
    "8a": potret(ibu, "sedang", { sudut: 0.55, naik: 0.25, skala: 1.25 }),
    "8b": potret(ibu, "sedang", { sudut: 0.55, naik: 0.2 }),
    "8c": frontal(() => baju.position.clone().add(v3(0, 0.3, 0)), { tinggi: 0.8, yaw: 0.2, naik: 0.25 }),
    "9": potret(wP, "sedang", { dengan: () => kepala(wB) }),
    "10a": potret(darto, "sedang", { sudut: 0.3 }),   // geser menjauhi tangga
    "10b": frontal(v3(0.15, 2.05, -2.9), { tinggi: 2.7, yaw: 0.15 }),
    "10c": potret(darto, "sedang", { skala: 1.0, sudut: 0.4 }),
    "11": frontal(v3(-1.0, 1.1, -2.3), { tinggi: 2.3, yaw: P - 0.4, mm: 45 }),
    "13b": potret(darto, "sedang", { skala: 1.0, sudut: 0.2 }),
    "14a": frontal(() => LUBANG.clone().add(v3(0, 0.3, 0)), { tinggi: 1.2, yaw: 0.35, naik: 0.25 }),
    "16": frontal(() => v3(1.2, AT + 0.17, -5.25), { tinggi: 0.55, yaw: 0, mm: 55 }),
    "17": frontal(() => LUBANG.clone().add(v3(0, 0.2, 0)), { tinggi: 1.3, yaw: 0.35, naik: 0.3 }),
    "18a": potret(ibu, "sedang", { sudut: 0.5, naik: 0.2 }),
    "18b": frontal(() => depanWajah(ibu).add(v3(-0.02, 0.0, 0)), { tinggi: 0.26, yaw: 0.9, naik: 0.1, mm: 55 }),
    "18c": potret(ibu, "sedang", { dengan: () => kepala(joni), yawAbs: -0.1 }),
    "19a": potret(darto, "penuh", { naik: 0.3 }),
    "19b": frontal(() => tong.position.clone().add(v3(0, 0.45, 0)), { tinggi: 0.55, yaw: 0, naik: 1.0, mm: 55 }),
    "20": potret(darto, "sedang"),
    "22": frontal(v3(0.62, 2.95, -3.8), { tinggi: 2.4, tinggi1: 2.2, yaw: 0.1 })
  };
  SHOT.forEach((sh) => { const id = sh.n.split(" ")[0]; if (KAM[id]) { sh.c = KAM[id]; sh.punch = 0; } });

  // ---------------- POSE THUMBNAIL (hanya bila halaman dibuka dengan #thumb; video tidak terpengaruh) ----------------
  if (location.hash === "#thumb") { const sh = SHOT.find((x) => x.n.startsWith("18c ")); sh.gelap = 0.26; sh.punch = 0; sh.tanpaZoom = true;
    sh.a = (s, t) => { sinar(2.4, 14); dudukIbu(t, 0); const pJ = depanWajah(ibu).add(v3(0, -0.1, 0)); jepitJarum(ibu, "L", pJ); const mata = pasangJarum(pJ, XA, SB); jumputBenang(ibu, "R", benangTembus(mata, XA, 0.1, t)); ibu.setEkspresiLangsung(EX.haru); ibu.lihat(mata);
      berdiri(joni, t, 0.12, -3.3, 0.35, Rig3D.EKSPRESI.senang, null); joni.root.updateMatrixWorld(true); joni.lihat(v3(0.35, 1.2, -1.0)); const bh = joni.posisi("bahuL"), ar = LUBANG.clone().sub(bh).normalize();
      telapak(joni, "L", bh.clone().addScaledVector(ar, 0.46), ar, AK(joni, 0, 0, 1), "tunjuk", kutub(joni, "L")); telapak(joni, "R", RL(joni, -0.2, joni.U.pinggul + 0.05, 0.08), AK(joni, 0, -1, 0.2), AK(joni, -1, 0, 0), "jempol", kutubBawah(joni, "R")); };
    sh.c = () => ({ p: v3(0.35, 0.72, -2.52), l: v3(0.15, 1.55, -3.55), mm: 17, gg: 0.05 }); }

  // ---------------- lapis bersama: lip-sync dari VO (hanya penutur) + zoom maju di tiap shot ----------------
  const LS = Lipsinkron.buat({ baris: window.BARIS_LAMPU, amplop: window.AMPLOP_LAMPU }), PENUTUR = [[darto, "Darto"], [ibu, "Mak Ijah"], [wP, "Warga"]];
  SHOT.forEach((sh) => {
    const a0 = sh.a, c0 = sh.c;
    sh.a = (s, t) => { a0(s, t); for (const [k, nm] of PENUTUR) { if (!k.root.visible) continue; const v = LS.visem(t, nm); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; } };
    if (!sh.tanpaZoom) sh.c = (s, u) => { const c = c0(s, u), z = 1 - 0.1 * ss(u); c.p = c.l.clone().add(c.p.clone().sub(c.l).multiplyScalar(z)); return c; };
  });

  // ---------------- gelap / matahari per shot (hemi & env diredam di dalam rumah) ----------------
  let shKini = SHOT[0], sKini = 0, envSimpan = null; const setAsli = W.set;
  function terapkanCahaya() {
    if (!W.P) return; const g = shKini.gelapF ? shKini.gelapF(sKini) : shKini.gelap == null ? 1 : shKini.gelap, m = shKini.matahari ? shKini.matahari(sKini) : 1;
    W.hemi.intensity = W.P.hemiI * g; W.sun.intensity = W.P.sunI * m * (g < 0.5 ? 0.6 : 1);
    if (scene.environment) envSimpan = scene.environment; if (g < 0.5) scene.environment = null; else if (!scene.environment && envSimpan) scene.environment = envSimpan;
  }
  W.set = (n, p) => { const r = setAsli(n, p); terapkanCahaya(); return r; };
  // Mak Ijah di ruang gelap: emissive = warna/tekstur aslinya (kuat ~ kegelapan) -> siluet & warna jilbab tetap konsisten, tak tenggelam
  const MAT_IBU = []; ibu.root.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.emissive && !o.userData.garisTepi && !MAT_IBU.includes(o.material)) MAT_IBU.push(o.material); });
  MAT_IBU.forEach((m) => { m.userData.em0 = m.emissive.clone(); m.userData.emi0 = m.emissiveIntensity; if (m.map && !m.emissiveMap) { m.emissiveMap = m.map; m.needsUpdate = true; } });
  function terangIbu() { const g = shKini.gelapF ? shKini.gelapF(sKini) : shKini.gelap == null ? 1 : shKini.gelap, k = cl((0.5 - g) / 0.25, 0, 1) * 0.32;
    MAT_IBU.forEach((m) => { if (k > 0) { m.emissive.copy(m.map ? new T3.Color(1, 1, 1) : m.color); m.emissiveIntensity = k; } else { m.emissive.copy(m.userData.em0); m.emissiveIntensity = m.userData.emi0; } }); }
  const css = document.createElement("style"); css.textContent = ".ov.kredit{top:25%;bottom:auto;left:6%;right:18%;font:800 min(3.4vw,1.9vh)/1.35 system-ui,Arial,sans-serif;-webkit-text-stroke:0;text-shadow:0 .2vh .4vh #000,0 0 .3vh #000;color:#fff7d0}"; document.head.appendChild(css);

  K.mulai({
    nama: "LampuBotol", DUR, SHOT, BENDA, env: ["pagi", "malam", "mendung"], KATA: window.KATA_LAMPU,
    KUNING: new Set(["SENG", "PEMUTIH", "SEKRING", "MATI", "JAMPI-JAMPI", "TERANG", "BENDERANG", "PEMBIASAN", "LIMA", "PULUH", "WATT", "BERLUMUT", "RAPAT", "SENDIRI", "BOTOL", "CAHAYA"]),
    PIL: [[13.4, 16.3, "BOTOL + AIR + PEMUTIH", "putih"], [21.1, 26.0, "PASANG DI ATAP", "putih"], [26.0, 28.7, "SEKRING DICABUT", "merah"], [33.3, 40.4, "WARGA: JONI GILA?", "merah"], [45.6, 49.0, "TANPA LISTRIK!", "hijau"], [67.7, 73.8, "MALAMNYA…", "kuning"]],
    EFEK: [{ t: 0.15, d: 0.7, jenis: "ledak", teks: "KRAK!", di: () => LUBANG.clone(), geser: [0.28, -0.36], besar: 0.16 }, { t: 27.88, d: 0.55, jenis: "ledak", teks: "KLAK!", di: () => RT.sekring.clone(), geser: [0.08, -0.12], besar: 0.2 }, { t: 47.5, d: 0.7, jenis: "kaget", di: () => [{ p: kepala(darto), r: 0.16 }] }],
    flash: [[45.75, 0.35]],
    reset(t, sh) {
      shKini = sh; sKini = t - sh.t0;
      RM.botol.visible = t >= 22.4; tong.visible = true; RM.lubangGelap.visible = t >= 21.1 && t < 25.8; RM.lubangGelap.scale.setScalar(1 - 0.35 * ss((t - 23.9) / 1.9)); RM.dempul.userData.set(t >= 26.0 ? 1 : 0); RM.botol.position.y = RM.atapY(DM.LZ) - 0.12; sinar(0); RM.bohlam.userData.set(t < 29.56 ? 1 : 0, 0.7); RM.sekring.userData.tuas.rotation.x = t >= 28.05 && t < 67.7 ? 2.7 : 0; for (const k of K.TOKOH) k.st.bicara = 0; TOKO.botolAtap.visible = false;
      // bolong atap: hook = gergaji seperti awal (tanpa bolong); bolong baru tampak saat Joni memasang botol (21,1), menyempit saat didempul, rapat 25,8
      btl.userData.isi(0); btl.userData.nyala(0); btlBening.userData.nyala(0);
    },
    setelahAksi(t, sh) { terapkanCahaya(); RM.bohlam.visible = true; terangIbu(); },
    awal: 2.0
  });
})();
