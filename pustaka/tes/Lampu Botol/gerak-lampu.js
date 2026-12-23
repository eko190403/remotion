/* LAB GERAK "LAMPU BOTOL" — 8 kartu × 4 dtk, studio netral bergaya komik. Tokoh menghadap +Z kecuali disebut lain.
   Kartu baru saja (gerak lama Darto/warga sudah ada di pustaka). Tokoh: Joni, Mak Ijah (ibu Joni), Pak Darto. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GL = GerakLucu, GX = GerakX, PR = Properti, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z);
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03; const KEY0 = key.intensity;
  const NAMA = ["1 Joni menggergaji atap seng", "2 Isi botol dari gayung + tetes pemutih", "3 Tekan botol ke lubang + ratakan dempul", "4 Cabut sekring, lampu padam", "5 Mak Ijah menjahit (mesin kaki), lampu padam, menoleh", "6 Gagal masukkan benang → minta tolong → Joni bantu, tepuk bahu", "7 Benang masuk sekali coba, tersenyum", "8 Darto ngorek tong sampah, tertangkap, peluk botol"], D = 4, DUR = NAMA.length * D;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const add = (o) => (scene.add(o), o), acak = (i, n) => { const x = Math.sin((i + n) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));

  // ---------------- TOKOH ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), ibu = tk("mak_ijah"), darto = tk("pak_darto"), SEMUA = [joni, ibu, darto];
  const E0 = Rig3D.EKSPRESI.kalem, EX = {
    tekad: Object.assign({}, E0, { alis: 0.3, kelopak: 0.3, lebar: 0.5, senyum: -0.2 }),
    picing: Object.assign({}, E0, { alis: 0.22, kelopak: 0.72, lebar: 0.35, senyum: -0.25, miring: 0.3 }),
    haru: Object.assign({}, Rig3D.EKSPRESI.senang, { alis: -0.3, kelopak: 0.42, buka: 0.15, gigi: 0.4 }),
    malu: Object.assign({}, Rig3D.EKSPRESI.senang, { alis: -0.35, alisT: 0.01, kelopak: 0.35, buka: 0.2, senyum: 0.7 })
  };

  // ---------------- PROPERTI (calon properti-botol3d.js) ----------------
  // atap seng bergelombang
  const txSeng = kv(256, 256, (c, w, h) => { for (let x = 0; x < w; x++) { const g = 150 + 60 * Math.sin((x / w) * P * 16); c.fillStyle = `rgb(${g},${g + 4},${g + 8})`; c.fillRect(x, 0, 1, h); } c.fillStyle = "rgba(120,70,30,.18)"; for (let i = 0; i < 40; i++) c.fillRect(acak(i, 1) * w, acak(i, 2) * h, 6 + acak(i, 3) * 20, 3); });
  const seng = add(new T3.Mesh(new T3.BoxGeometry(2.4, 0.02, 2.0), M("#ffffff", 0.45, { metalness: 0.5, map: txSeng }))); seng.position.set(0, 0.01, 0.2); seng.receiveShadow = true;
  // botol 1,5 L: kaca bening + isi air
  function botol() {
    const g = new T3.Group(), kaca = new T3.MeshPhysicalMaterial({ color: lin("#e8f6ff"), roughness: 0.05, transparent: true, opacity: 0.38, side: T3.DoubleSide });
    mk(new T3.CylinderGeometry(0.045, 0.045, 0.24, 20, 1, true), kaca, g, 0, 0.12, 0); mk(new T3.CylinderGeometry(0.016, 0.045, 0.06, 20, 1, true), kaca, g, 0, 0.27, 0); mk(new T3.CylinderGeometry(0.016, 0.016, 0.03, 12, 1, true), kaca, g, 0, 0.315, 0);
    mk(new T3.CircleGeometry(0.045, 20), kaca, g, 0, 0.001, 0).rotation.x = -P / 2; mk(new T3.CylinderGeometry(0.0458, 0.0458, 0.06, 20, 1, true), M("#2a7fd4", 0.6), g, 0, 0.16, 0);
    const air = mk(new T3.CylinderGeometry(0.041, 0.041, 1, 20), new T3.MeshStandardMaterial({ color: lin("#9fd8ff"), roughness: 0.1, transparent: true, opacity: 0.55, emissive: lin("#fff2c0"), emissiveIntensity: 0 }), g, 0, 0, 0);
    g.userData.isi = (a) => { air.visible = a > 0.01; air.scale.y = Math.max(0.001, a * 0.28); air.position.y = 0.004 + a * 0.14; };
    g.userData.nyala = (a) => { air.material.emissiveIntensity = a * 2.2; };
    g.traverse((o) => { if (o.isMesh) o.userData.tanpaGaris = true; }); g.userData.isi(0); return g;
  }
  const btl = add(botol()), btlB = []; for (let i = 0; i < 3; i++) { const b = add(botol()); b.userData.isi(0); btlB.push(b); }
  // gergaji
  const gergaji = add(new T3.Group()); { mk(new T3.BoxGeometry(0.004, 0.07, 0.34), M("#c8ccd2", 0.3, { metalness: 0.85 }), gergaji, 0, -0.02, 0.2); mk(new T3.BoxGeometry(0.03, 0.09, 0.08), M("#c0392b", 0.6), gergaji, 0, 0.0, 0); }
  // gayung + botol pemutih
  const gayung = add(new T3.Group()); { mk(new T3.CylinderGeometry(0.07, 0.06, 0.09, 18, 1, true), M("#2a8ad8", 0.5, { side: T3.DoubleSide }), gayung, 0, 0, 0); mk(new T3.CircleGeometry(0.06, 18), M("#2a8ad8", 0.5), gayung, 0, -0.045, 0).rotation.x = -P / 2; mk(new T3.BoxGeometry(0.02, 0.02, 0.16), M("#2a8ad8", 0.5), gayung, 0, 0.02, -0.13); }
  const pemutih = add(new T3.Group()); { mk(new T3.BoxGeometry(0.09, 0.16, 0.06), M("#ffffff", 0.6, { map: kv(128, 220, (c, w, h) => { c.fillStyle = "#f4f7fa"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f6fd0"; c.fillRect(0, 70, w, 70); c.fillStyle = "#fff"; c.font = "bold 22px Arial"; c.textAlign = "center"; c.fillText("PEMUTIH", w / 2, 113); }) }), pemutih, 0, 0, 0); mk(new T3.CylinderGeometry(0.014, 0.014, 0.03, 10), M("#1f6fd0", 0.5), pemutih, 0, 0.095, 0.015); }
  const aliran = add(new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 8), new T3.MeshStandardMaterial({ color: lin("#a8dcff"), transparent: true, opacity: 0.7, roughness: 0.1 })));
  const tetes = [0, 1].map(() => add(new T3.Mesh(new T3.SphereGeometry(0.009, 8, 6), M("#eaf4ff", 0.1))));
  // dempul melingkar (24 ruas muncul satu per satu)
  const dempul = add(new T3.Group()), ruas = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * P * 2, r = mk(new T3.SphereGeometry(0.014, 8, 6), M("#8a8478", 0.9), dempul, Math.cos(a) * 0.058, 0.018, Math.sin(a) * 0.058); r.scale.y = 0.6; ruas.push(r); }
  // serpihan seng
  const serpih = add(new T3.Group()), keping = []; for (let i = 0; i < 16; i++) keping.push(mk(new T3.BoxGeometry(0.012, 0.004, 0.02), M("#d8dce2", 0.3, { metalness: 0.8 }), serpih));
  // dinding + kotak sekring
  const dinding = add(new T3.Group()), tuas = new T3.Group();
  mk(new T3.BoxGeometry(2.4, 2.6, 0.08), M("#d9c7a4", 0.9), dinding, 0, 1.3, 0); mk(new T3.BoxGeometry(0.2, 0.26, 0.06), M("#e8e8e4", 0.6), dinding, 0, 1.45, -0.07);
  tuas.position.set(0, 1.45, -0.1); dinding.add(tuas); mk(new T3.BoxGeometry(0.035, 0.08, 0.03), M("#222", 0.5), tuas, 0, 0.035, -0.01);
  // bohlam gantung kecil redup (±5 W)
  const lampu = add(new T3.Group()); mk(new T3.CylinderGeometry(0.003, 0.003, 0.5, 6), M("#222", 0.6), lampu, 0, 0.25, 0); const kacaLampu = mk(new T3.SphereGeometry(0.035, 14, 10), new T3.MeshStandardMaterial({ color: lin("#fff3c4"), emissive: lin("#ffc860"), emissiveIntensity: 1.2 }), lampu, 0, -0.01, 0);
  const sinarLampu = add(new T3.PointLight(0xffc070, 0, 3.2, 2)); const nyalakan = (a, p) => { kacaLampu.material.emissiveIntensity = 0.1 + 1.3 * a; sinarLampu.intensity = 1.1 * a; sinarLampu.position.copy(p); };
  // bangku + mesin jahit kaki (meja, kepala mesin, pedal goyang)
  const bangku = add(new T3.Group()); mk(new T3.BoxGeometry(0.34, 0.04, 0.3), M("#8a5a32", 0.8), bangku, 0, 0.43, 0); for (const [x, z] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) mk(new T3.BoxGeometry(0.03, 0.43, 0.03), M("#6a4224", 0.8), bangku, x, 0.215, z);
  const mesin = add(new T3.Group()), pedal = new T3.Group(), kain = new T3.Group(), roda = new T3.Group();
  { const kayu = M("#7a4a26", 0.75), besi = M("#1c1c1e", 0.5, { metalness: 0.4 }), emas = M("#c8a23a", 0.35, { metalness: 0.8 });
    mk(new T3.BoxGeometry(0.85, 0.04, 0.42), kayu, mesin, 0, 0.74, 0);
    for (const x of [-0.36, 0.36]) { mk(new T3.BoxGeometry(0.04, 0.72, 0.36), besi, mesin, x, 0.36, 0).scale.z = 0.25; mk(new T3.BoxGeometry(0.04, 0.04, 0.38), besi, mesin, x, 0.05, 0); }
    mk(new T3.BoxGeometry(0.46, 0.09, 0.15), besi, mesin, 0.05, 0.805, 0.0); mk(new T3.BoxGeometry(0.09, 0.2, 0.13), besi, mesin, 0.24, 0.9, 0); mk(new T3.BoxGeometry(0.4, 0.07, 0.11), besi, mesin, 0.08, 1.0, 0); mk(new T3.BoxGeometry(0.06, 0.12, 0.08), besi, mesin, -0.13, 0.93, 0);
    mk(new T3.BoxGeometry(0.3, 0.012, 0.02), emas, mesin, 0.08, 1.0, 0.057);
    roda.position.set(0.31, 0.95, 0); mesin.add(roda); mk(new T3.CylinderGeometry(0.06, 0.06, 0.025, 18), besi, roda).rotation.z = P / 2; mk(new T3.BoxGeometry(0.03, 0.11, 0.01), emas, roda, 0.014, 0, 0);
    pedal.position.set(0, 0.07, 0.02); mesin.add(pedal); mk(new T3.BoxGeometry(0.42, 0.02, 0.24), besi, pedal, 0, 0, 0);
    kain.position.set(-0.13, 0.765, 0.05); mesin.add(kain); mk(new T3.BoxGeometry(0.34, 0.006, 0.36), M("#3a6fb0", 0.9), kain, 0, 0, 0); }
  // jarum + benang
  const jarum = add(new T3.Group()); { mk(new T3.CylinderGeometry(0.0016, 0.0009, 0.05, 6), M("#d8dce2", 0.2, { metalness: 0.9 }), jarum, 0, 0, 0); const lb = mk(new T3.TorusGeometry(0.0035, 0.001, 4, 10), M("#d8dce2", 0.2, { metalness: 0.9 }), jarum, 0, 0.021, 0); lb.rotation.y = P / 2; jarum.scale.setScalar(3); jarum.traverse((o) => (o.userData.tanpaGaris = true)); }
  const benang = add(new T3.Mesh(new T3.CylinderGeometry(0.0022, 0.0022, 1, 5), M("#e03a3a", 0.8))); benang.userData.tanpaGaris = true;
  // tong sampah + senter HP
  const tong = add(new T3.Group()); { const hj = M("#2f6b3a", 0.7, { side: T3.DoubleSide }); mk(new T3.CylinderGeometry(0.25, 0.22, 0.72, 22, 1, true), hj, tong, 0, 0.36, 0); mk(new T3.CircleGeometry(0.22, 22), hj, tong, 0, 0.02, 0).rotation.x = -P / 2; const bibir = mk(new T3.TorusGeometry(0.25, 0.015, 6, 24), M("#244f2c", 0.6), tong, 0, 0.72, 0); bibir.rotation.x = P / 2;
    for (let i = 0; i < 6; i++) mk(new T3.BoxGeometry(0.12, 0.08, 0.1), M(["#e8e2d0", "#b8a58a", "#5a7a4a"][i % 3], 0.9), tong, (acak(i, 5) - 0.5) * 0.25, 0.55 + acak(i, 6) * 0.1, (acak(i, 7) - 0.5) * 0.25).rotation.set(acak(i, 8), acak(i, 9) * 3, 0); }
  const hp = add(PR.hp({ layar: { jam: "21:40", judul: "SENTER", isi: "", warna: "#222" } }));
  const geoSorot = new T3.CylinderGeometry(1, 0.05, 1, 20, 1, true); geoSorot.rotateX(P / 2); geoSorot.translate(0, 0, 0.5);
  const sorot = add(new T3.Mesh(geoSorot, new T3.MeshBasicMaterial({ color: new T3.Color(1.4, 1.35, 1.1), transparent: true, opacity: 0.22, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide })));
  const meja = add(PR.meja({ lebar: 1.0, dalam: 0.5, tinggi: 0.78 }));
  const BENDA = [meja, seng, btl, ...btlB, gergaji, gayung, pemutih, aliran, ...tetes, dempul, serpih, dinding, lampu, bangku, mesin, jarum, benang, tong, hp, sorot];

  // ---------------- PEMBANTU ----------------
  let cam; const CAM = () => camera.position.clone(), kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, kepala = (k) => k.posisi("kepala").add(v3(0, 0.1, 0));
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();   // arah dalam ruang tokoh → world
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.5, 0.35, 0.05);
  const tangan = (k, s, target, bentuk, w) => { k.ik("tangan" + s, target, kutub(k, s)); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const jangkau = (k, s, tg, w, bentuk) => { const b = k.posisi("tangan" + s); tangan(k, s, b.lerp(tg, ss(w)), bentuk); };
  // telapak terarah: 'ujung' = titik yang dicapai ujung jari (jumput/sentuh), jari = arah jari, normal = arah hadap telapak
  const telapak = (k, s, ujung, jari, normal, bentuk, pole, w, panjang) => { w = w == null ? 1 : w; const pos = ujung.clone().addScaledVector(jari.clone().normalize(), -(panjang == null ? 0.075 : panjang)); TanganX.telapak(k, s, pos, normal, jari, pole || kutub(k, s), w); k.tangan(s, "santai", bentuk || "santai", w); };
  // genggam batang: titik = pusat batang di tempat genggaman, arah = sumbu batang, hadap = arah dari telapak menuju batang
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const bicara = (k, u, a, b, kuat) => { k.st.bicara = u >= a && u < b ? (kuat || 1) : 0; };
  const garis = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  const faseJahit = (u, tPadam) => u < tPadam ? 7 * u : u < tPadam + 1 ? 7 * tPadam + 7 * (u - tPadam) - 3.5 * (u - tPadam) ** 2 : 7 * tPadam + 3.5;
  // Mak Ijah duduk: ujung rok depan (kubah duduk rig3d: (rAtas+0,25)×1,35 dari pinggul) → mesin diletakkan di sana agar ujung sepatu tampak di bibir rok, di atas pedal
  const dudukIbu = (t) => { ibu.root.visible = true; bangku.visible = true; bangku.position.set(0, 0, 0); Gerak.duduk(ibu, t, { kursi: [0, 0], arah: 0, dudukY: 0.45, tDuduk: -10 }); ibu.root.updateMatrixWorld(true); return ibu.posisi("pinggul").z + (ibu.U.rok.rAtas + 0.25) * 1.35; };
  function kakiPedal(k, zUjung, ph) {
    pedal.rotation.x = 0.14 * Math.sin(ph); mesin.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { const tg = v3(sx * 0.09, 0.075 + 0.03 * Math.sin(ph), zUjung - 0.05); k.ik("kaki" + s, tg, RL(k, sx * 0.1, 0.5, 1.3)); k.ratakan("kaki" + s, -pedal.rotation.x, 0, 0); }
  }
  // jarum dijepit telunjuk-jempol kiri (tegak), benang dijumput tangan kanan dari kanan-bawah
  const jepitJarum = (k, s, pJ, w) => telapak(k, s, pJ.clone().add(v3(0, -0.012, 0)), AK(k, s === "L" ? -0.35 : 0.35, 0.75, 0.55), AK(k, s === "L" ? -1 : 1, 0.1, 0.25), "cubit", kutubBawah(k, s), w, 0.07);
  const jumputBenang = (k, s, pB, w) => telapak(k, s, pB, AK(k, s === "L" ? -0.7 : 0.7, 0.35, 0.5), AK(k, s === "L" ? -0.3 : 0.3, -0.2, -0.9), "cubit", kutubBawah(k, s), w, 0.07);

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); key.intensity = KEY0; nyalakan(0, v3(0, 3, 0)); btl.userData.isi(0); btl.userData.nyala(0);
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); GL.gepeng(k, 1); k.lihat(null); k.st.bicara = 0; k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    const diam = (k, x, z, a) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a || 0 }); };

    if (i === 0) {   // jongkok di atap, tangan kanan MENGGENGGAM gagang gergaji (maju-mundur), telapak kiri rata menahan seng
      seng.visible = gergaji.visible = serpih.visible = true; joni.root.visible = true;
      const maju = Math.sin(u * 11) * ss(u / 0.3), titik = v3(-0.05, 0.02, 0.62), gagang = v3(-0.07, 0.17, 0.36 + 0.07 * maju);
      GX.jongkokRaih(joni, t, { asal: [0, 0], arah: 0, turun: 0.9, lihat: titik });
      gergaji.position.copy(gagang); gergaji.rotation.set(0.55, 0, 0);
      genggam(joni, "R", gagang, v3(0, Math.cos(0.55), Math.sin(0.55)), v3(0.9, 0, -0.3).normalize());
      telapak(joni, "L", v3(0.17, 0.035, 0.46), v3(-0.25, 0, 1).normalize(), v3(0, -1, 0), "buka", kutubBawah(joni, "L"));
      keping.forEach((m, j) => { const tau = ((u * 2.3 + acak(j, 1)) % 1), a = acak(j, 2) * P * 2; m.position.set(titik.x + Math.cos(a) * 0.25 * tau, 0.03 + 0.5 * tau - 1.2 * tau * tau, titik.z + Math.sin(a) * 0.2 * tau + 0.1 * tau); m.rotation.set(tau * 9 * acak(j, 3), tau * 7, 0); m.visible = u > 0.3; });
      joni.setEkspresiLangsung(EX.tekad);
      kamera(0.55, 0.32, 1.45, -0.02, 0.45, 0.35, 28);
    }
    else if (i === 1) {   // tangan kiri menggenggam badan botol; kanan mengangkat gayung dari meja & menuang (0,3–1,8), menaruh, lalu mengangkat pemutih & meneteskan (2,1–3,6)
      meja.visible = true; meja.position.set(0, 0, 0.5); const AT = meja.userData.atas; diam(joni, 0, 0.0, 0);
      btl.visible = gayung.visible = pemutih.visible = true; btl.position.set(0.08, AT, 0.45); btl.rotation.set(0, 0, 0); const mulut = btl.localToWorld(v3(0, 0.34, 0));
      genggam(joni, "L", btl.localToWorld(v3(0.0, 0.12, 0)), v3(0, 1, 0), v3(-1, 0, -0.25).normalize());
      btl.userData.isi(ss((u - 0.5) / 1.4) * 0.9);
      const restG = v3(-0.34, AT + 0.045, 0.42), restP = v3(-0.22, AT + 0.08, 0.55), tuangG = mulut.clone().add(v3(-0.11, 0.1, 0)), tuangP = mulut.clone().add(v3(-0.12, 0.09, 0));
      const aG = ss(u / 0.35) * (1 - ss((u - 1.75) / 0.3)), mG = 1.35 * ss((u - 0.35) / 0.3) * (1 - ss((u - 1.6) / 0.2));
      gayung.position.copy(restG).lerp(tuangG, aG); gayung.rotation.set(0, 0, -mG); gayung.updateMatrixWorld(true);
      const aP = ss((u - 2.05) / 0.3), mP = 1.9 * ss((u - 2.35) / 0.3); pemutih.position.copy(restP).lerp(tuangP, aP); pemutih.rotation.set(0, 0, -mP); pemutih.updateMatrixWorld(true);
      const e = new T3.Euler(0, 0, 0); if (u < 2.0) { e.set(0, 0, -mG); genggam(joni, "R", gayung.localToWorld(v3(0, 0.02, -0.18)), v3(0, 0, 1), v3(0, -1, 0)); }
      else { e.set(0, 0, -mP); genggam(joni, "R", pemutih.position.clone(), v3(0, 1, 0).applyEuler(e), v3(1, 0, 0.2).normalize().applyEuler(e)); }
      aliran.visible = mG > 1.15; if (aliran.visible) garis(aliran, gayung.localToWorld(v3(0.065, 0.03, 0)), mulut);
      const cerat = pemutih.localToWorld(v3(0, 0.11, 0.015)); tetes.forEach((d, j) => { const tau = u - (2.75 + j * 0.45); d.visible = tau > 0 && tau < 0.25; d.position.copy(cerat).add(v3(0, -4.9 * tau * tau, 0)); });
      joni.setEkspresiLangsung("kalem"); joni.lihat(mulut);
      kamera(0.45, 1.35, 1.5, 0.05, 1.0, 0.35, 32);
    }
    else if (i === 2) {   // dua tangan menggenggam leher botol & menurunkannya ke lubang (0–1,3); lalu telunjuk kanan meratakan dempul melingkar (1,3–3,6), tangan kiri tetap memegang botol
      seng.visible = btl.visible = dempul.visible = true; joni.root.visible = true; btl.userData.isi(0.9);
      const turun = ss(u / 1.1), pos = v3(0, -0.16 + 0.22 * (1 - turun), 0.3); btl.position.copy(pos); btl.rotation.set(0, 0, 0);
      GX.jongkokRaih(joni, t, { asal: [0, 0], arah: 0, turun: 0.85, lihat: v3(0, 0.05, 0.3) });
      genggam(joni, "L", btl.localToWorld(v3(0, 0.24, 0)), v3(0, 1, 0), v3(-1, 0, -0.3).normalize());
      const putar = cl((u - 1.3) / 2.1, 0, 1), sudut = -P / 2 + putar * P * 2, jari = v3(Math.cos(sudut) * 0.065, 0.03, 0.3 + Math.sin(sudut) * 0.065);
      if (u < 1.3) genggam(joni, "R", btl.localToWorld(v3(0, 0.17, 0)), v3(0, 1, 0), v3(1, 0, -0.3).normalize());
      else telapak(joni, "R", jari, v3(0, -0.75, 0.66).normalize(), v3(0, -0.66, -0.75).normalize(), "tunjuk", kutubBawah(joni, "R"));
      ruas.forEach((r, j) => (r.visible = j / 24 < putar)); dempul.position.set(0, 0, 0.3);
      joni.setEkspresiLangsung(u < 1.3 ? EX.tekad : "kalem");
      kamera(0.6, 0.72, 1.6, 0.0, 0.42, 0.3, 30);
    }
    else if (i === 3) {   // menghadap dinding: jari menjepit tuas sekring & menariknya ke bawah (1,4), lampu padam
      dinding.visible = lampu.visible = true; dinding.position.set(0, 0, 0.62); dinding.rotation.y = 0; diam(joni, 0, 0.05, 0);
      lampu.position.set(-0.75, 2.15, 0.1); const padam = u >= 1.45; nyalakan(padam ? 0 : 1, lampu.position.clone().add(v3(0, -0.05, 0)));
      tuas.rotation.x = P * 0.85 * ss((u - 1.25) / 0.2); dinding.updateMatrixWorld(true);
      const w = ss((u - 0.4) / 0.7) * (1 - ss((u - 2.6) / 0.5)); if (w > 0) telapak(joni, "R", tuas.localToWorld(v3(0, 0.07, -0.02)), v3(0, 0.1, 1).normalize(), v3(0.2, -1, 0).normalize(), "cubit", kutubBawah(joni, "R"), w);
      key.intensity = padam ? KEY0 * 0.6 : KEY0; joni.setEkspresiLangsung(u < 1.45 ? EX.tekad : "datar"); joni.lihat(u < 2.0 ? tuas.localToWorld(v3()) : lampu.position);
      kamera(1.0, 1.3, 0.05, 0.0, 1.45, 0.4, 30);
    }
    else if (i === 4) {   // menjahit: ujung sepatu di pedal (bibir rok), telapak rata di kain; lampu padam 2,0 → mesin melambat, menoleh
      const zU = dudukIbu(t); mesin.visible = lampu.visible = true; mesin.position.set(0, 0, zU); lampu.position.set(0.1, 1.45, zU - 0.05);
      const tP = 2.0, ph = faseJahit(u, tP), padam = u >= tP; nyalakan(padam ? 0 : 1, lampu.position.clone().add(v3(0, -0.05, 0))); key.intensity = padam ? KEY0 * 0.55 : KEY0;
      roda.rotation.x = ph * 1.4; kain.position.z = 0.05 - 0.004 * ph; kakiPedal(ibu, zU, ph);
      const dorong = 0.006 * Math.sin(ph * 2);
      telapak(ibu, "L", mesin.localToWorld(v3(-0.02, 0.775, -0.04 + dorong)), v3(-0.25, 0, 1).normalize(), v3(0, -1, 0), "santai", kutubBawah(ibu, "L"));
      telapak(ibu, "R", mesin.localToWorld(v3(-0.25, 0.775, -0.06 + dorong)), v3(0.25, 0, 1).normalize(), v3(0, -1, 0), "santai", kutubBawah(ibu, "R"));
      if (u > 2.5) GL.toleh(ibu, u - 2.5, v3(-2.5, 1.1, 1.2));
      ibu.setEkspresiLangsung(u < tP ? EX.picing : u < 2.5 ? "kaget" : "sedih"); ibu.lihat(u < tP ? mesin.localToWorld(v3(-0.13, 0.77, 0.0)) : u < 2.5 ? lampu.position : v3(-2.5, 1.1, 1.2));
      kamera(0.85, 0.95, 2.0, 0.0, 0.7, 0.4, 30);
    }
    else if (i === 5) {   // gagal masukkan benang 2× → sodorkan jarum (1,6) → Joni menjepit jarum & memasukkan benang (2,15) → kembalikan (2,95), telapak menepuk bahu ibu & angguk
      dudukIbu(t); jarum.visible = benang.visible = true; joni.root.visible = true; Gerak.diam(joni, t, { asal: [-0.56, 0.48], arah: P / 2 + 0.25 });
      const dpn = ibu.posisi("kepala").add(v3(0.02, 0.02, 0.3)), tJ = RL(joni, 0.0, joni.U.pinggul + 0.38, 0.3);
      let pJ, pB;
      if (u < 1.6) {
        pJ = dpn.clone(); jepitJarum(ibu, "L", pJ);
        const meleset = 0.014 * (pulsa(u, 0.6, 0.15) - pulsa(u, 1.2, 0.15)), dekat = 0.5 + 0.5 * Math.cos((u / 0.6) * P * 2);
        pB = pJ.clone().add(v3(-0.012 - 0.06 * (1 - dekat), 0.034 + meleset, 0.004)); jumputBenang(ibu, "R", pB);
        ibu.setEkspresiLangsung(EX.picing); ibu.lihat(pJ); bicara(ibu, u, 1.25, 1.6, 0.6);
      } else if (u < 2.95) {
        const s = ss((u - 1.6) / 0.35); pJ = dpn.clone().lerp(tJ, s);
        jepitJarum(ibu, "L", pJ, 1 - ss((u - 2.0) / 0.25)); if (u > 2.0) telapak(ibu, "L", RL(ibu, 0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "L"), ss((u - 2.0) / 0.3));
        telapak(ibu, "R", RL(ibu, -0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "R"), ss((u - 1.6) / 0.3));
        if (u > 1.8) jepitJarum(joni, "L", pJ, ss((u - 1.8) / 0.2));
        const masuk = ss((u - 2.15) / 0.3); pB = pJ.clone().add(AK(joni, 0, 0, 1).multiplyScalar(0.05 * (1 - masuk))).add(v3(0, 0.034, 0)); if (u > 1.9) jumputBenang(joni, "R", pB, ss((u - 1.9) / 0.2));
        ibu.setEkspresiLangsung(u < 2.0 ? "kalem" : EX.haru); bicara(ibu, u, 1.6, 2.4, 0.6); ibu.lihat(u < 2.0 ? kepala(joni) : pJ);
        joni.setEkspresiLangsung("kalem"); joni.lihat(pJ);
      } else {
        const s = ss((u - 2.95) / 0.3); pJ = tJ.clone().lerp(dpn.clone().add(v3(0, -0.06, 0)), s); pB = pJ.clone().add(v3(0, 0.034, 0));
        jepitJarum(ibu, "L", pJ, s); telapak(ibu, "R", RL(ibu, -0.12, 0.6, 0.3), AK(ibu, 0, -0.2, 1), AK(ibu, 0, -1, 0), "santai", kutubBawah(ibu, "R"));
        const tepuk = 0.022 * Math.abs(Math.sin((u - 3.25) * 9)) * ss((u - 3.25) / 0.1), bahu = ibu.posisi("bahuR").add(v3(0.03, 0.13 + tepuk, 0.0)), keIbu = kepala(ibu).sub(kepala(joni)).setY(0).normalize();
        telapak(joni, "R", bahu.clone().addScaledVector(keIbu, 0.06), keIbu, v3(0, -1, 0), "santai", kutub(joni, "R"), ss((u - 3.05) / 0.3));
        joni.J.kepala.rotation.x += 0.18 * pulsa(u, 3.55, 0.18);
        ibu.setEkspresiLangsung(EX.haru); ibu.lihat(kepala(joni)); joni.setEkspresiLangsung(Rig3D.EKSPRESI.senang); joni.lihat(kepala(ibu));
      }
      jarum.position.copy(pJ); jarum.rotation.set(0, 0, 0); garis(benang, pB, pB.clone().add(v3(-0.08, -0.07, 0.03)));
      kamera(0.6, 1.2, 1.45, -0.25, 1.0, 0.3, 30);
    }
    else if (i === 6) {   // di bawah cahaya: benang masuk sekali coba (1,1), ditarik melewati lubang, tersenyum, menoleh ke Joni
      dudukIbu(t); jarum.visible = benang.visible = true; const pJ = ibu.posisi("kepala").add(v3(0.02, 0.02, 0.3)); jepitJarum(ibu, "L", pJ);
      const dekat = ss((u - 0.2) / 0.9), tarik = ss((u - 1.3) / 0.6), pB = pJ.clone().add(v3(-0.012 - 0.07 * (1 - dekat) + 0.1 * tarik, 0.034, 0.004));
      jumputBenang(ibu, "R", pB); jarum.position.copy(pJ); jarum.rotation.set(0, 0, 0);
      garis(benang, pB, u < 1.3 ? pB.clone().add(v3(-0.08, -0.07, 0.03)) : pJ.clone().add(v3(-0.05, 0.02, 0)));
      key.intensity = KEY0 * 1.15; ibu.setEkspresiLangsung(u < 1.1 ? EX.picing : u < 2.3 ? Rig3D.EKSPRESI.senang : EX.haru); ibu.lihat(u < 2.3 ? pJ : v3(-1.5, 1.4, 1.5));
      if (u > 2.3) GL.toleh(ibu, u - 2.3, v3(-1.5, 1.4, 1.5));
      kamera(0.4, 1.1, 1.3, 0.0, 0.95, 0.35, 32);
    }
    else {   // malam: mengorek tong dengan senter HP (0–1,9), tertangkap (2,0), berdiri MEMELUK 3 botol (telapak kanan menyangga bawah, lengan kiri merangkul depan), nyengir malu
      tong.visible = true; tong.position.set(0.05, 0, 0.42); key.intensity = KEY0 * 0.45; darto.root.visible = true;
      const ketahuan = u >= 2.0, berdiri = ss((u - 2.05) / 0.35), dalam = tong.position.clone().add(v3(0.05 * Math.sin(u * 6), 0.5 + 0.04 * Math.sin(u * 9), 0.04 * Math.cos(u * 5)));
      if (!ketahuan || berdiri < 1) {
        GX.jongkokRaih(darto, t, { asal: [0.05, -0.05 - 0.27 * berdiri], arah: 0, turun: 0.5 * (1 - berdiri), lihat: ketahuan ? CAM() : dalam });
        if (!ketahuan) { telapak(darto, "R", dalam, v3(0, -0.8, 0.6).normalize(), v3(0, -0.6, -0.8).normalize(), "cubit", kutub(darto, "R"), 1, 0.08);
          hp.visible = sorot.visible = true; genggam(darto, "L", RL(darto, 0.2, darto.U.pinggul + 0.3, 0.32), AK(darto, 0, 1, 0), AK(darto, -1, 0, 0)); GX.pegang(darto, "L", hp); hp.lookAt(kepala(darto)); sorot.position.copy(hp.position); sorot.lookAt(dalam); sorot.scale.set(0.12, 0.12, hp.position.distanceTo(dalam) + 0.2); }
      } else diam(darto, 0.05, -0.32, 0);
      if (ketahuan) {
        const c = RL(darto, 0, darto.U.pinggul + 0.32, 0.36), w = berdiri;
        btlB.forEach((b, j) => { b.visible = true; b.position.copy(c).add(v3((j - 1) * 0.095, -0.15 + (j === 1 ? 0.02 : 0), (j === 1 ? 0.03 : 0))); b.rotation.set(0.1, 0, (j - 1) * 0.12); });
        telapak(darto, "R", c.clone().add(v3(0.1, -0.165, 0.02)), AK(darto, 1, 0, 0.15), v3(0, 1, 0), "santai", kutubBawah(darto, "R"), w, 0.16);
        telapak(darto, "L", c.clone().add(v3(-0.08, -0.02, 0.06)), AK(darto, -1, 0.15, 0), AK(darto, 0, 0, -1), "santai", kutubBawah(darto, "L"), w, 0.12);
        darto.J.kepala.rotation.x += 0.08 * berdiri; GL.gepeng(darto, 1 - 0.04 * pulsa(u, 2.05, 0.15));
      }
      darto.setEkspresiLangsung(!ketahuan ? "curiga" : u < 2.5 ? "kaget" : EX.malu); bicara(darto, u, 2.6, 3.8, 0.4); if (ketahuan) darto.lihat(CAM());
      kamera(0.55, 2.0, 1.9, 0.05, 0.85, 0.3, 30);
    }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: i === 7 ? -0.18 : i === 6 ? 0.08 : 0, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabLampu = { update, render: update, DUR }; update(0.5);
})();
