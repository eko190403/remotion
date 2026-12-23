/* EMBER BOCOR — adegan final 86 dtk (9:16), waktu = waktu VO. Daftar shot mengikuti PRA-PRODUKSI.md bagian 4.
   Set: J = jalan kampung (x=0; sumur kiri, gentong kanan) · R = rumah dalam (x=100) · S = studio (x=200: close-up ember, warung kopi, kalender). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 88.5;   // 86.0 VO + 2.5 kartu ajakan (CTA)
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.25)) * (1 - ss((t - b) / (r || 0.25)));
  const v3 = (x, y, z) => new V(x, y, z);

  // ---------------- renderer, suasana ----------------
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700);
  const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.3, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.24, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });
  const isi = new T3.PointLight(new T3.Color(1, 0.88, 0.7), 0, 8, 2); scene.add(isi);              // isi cahaya interior / studio
  const cahayaLayar = new T3.PointLight(new T3.Color(0.55, 0.7, 1), 0, 2.5, 2); scene.add(cahayaLayar);

  // ---------------- set ----------------
  const setJ = SetKampung.jalan(scene, v3(0, 0, 0)), setR = SetKampung.rumahDalam(scene, v3(100, 0, 0));
  const studio = new T3.Group(); studio.position.set(200, 0, 0); scene.add(studio);
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const lantaiS = new T3.Mesh(new T3.PlaneGeometry(8, 8), new T3.MeshStandardMaterial({ color: lin("#d8c4a4"), roughness: 0.9 })); lantaiS.rotation.x = -P / 2; lantaiS.receiveShadow = true; studio.add(lantaiS);
  const dindingS = new T3.Mesh(new T3.PlaneGeometry(8, 5), new T3.MeshStandardMaterial({ color: lin("#f0dcc0"), roughness: 0.95 })); dindingS.position.set(0, 2.5, -1.6); dindingS.receiveShadow = true; studio.add(dindingS);
  const papanWarung = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 300; const x = c.getContext("2d"); x.fillStyle = "#3a2214"; x.fillRect(0, 0, 1024, 300); x.fillStyle = "#f2d8a8"; x.font = "900 150px Arial Black, Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("KOPI KEKINIAN", 512, 160); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return new T3.Mesh(new T3.PlaneGeometry(1.6, 0.47), new T3.MeshStandardMaterial({ map: t, roughness: 0.7 })); })();
  papanWarung.position.set(-2.0, 1.55, -1.58); studio.add(papanWarung);   // warung di sisi kiri studio (x=198)

  // ---------------- properti ----------------
  const add = (o) => (scene.add(o), o);
  const SUMUR = v3(-6.2, 0, -1.05), GENTONG = v3(4.0, 0, -0.75);
  const sumur = add(Properti.sumur()); sumur.position.copy(SUMUR);
  const gentong = add(Properti.gentong({ air: 0.05 })); gentong.position.copy(GENTONG);
  const lampu = add(Properti.lampuTiang()); lampu.position.set(1.4, 0, -1.85);
  const ember = add(Properti.ember({ tambalan: ["KOPI", "ONGKIR", "LANGGANAN"], lubang: 3 }));
  const emberLari = add(Properti.ember());   // ember bocor 6 lubang untuk adegan lari
  const jumbo = add(Properti.ember({ jumbo: true, label: "JUMBO", labelArah: -P / 2, lubang: 8 }));
  const gaji = add(Properti.ember({ label: "GAJI", lubang: 3 }));
  const selotip = add(Properti.selotip()), dompet = add(Properti.dompet());
  const koin = [0, 1, 2].map(() => add(Properti.koin()));
  const kursi = add(Properti.kursi({ tinggi: 0.45 })), meja = add(Properti.meja({ lebar: 0.9, dalam: 0.5 }));
  const laptop = add(Properti.laptop({ buka: 0.3 })), kopi = add(Properti.gelasKopi()), harga = add(Properti.labelHarga("25.000", { lebar: 0.18 }));
  const hp = add(Properti.hp({ layar: { judul: "Pesanan baru!", isi: "1x Keripik pedas\nRp 15.000", warna: "#2aa86a" } }));
  const kardus = add(Properti.kardus({ stiker: "ONGKIR" })), kardus2 = add(Properti.kardus({ stiker: "ONGKIR", harga: "Rp 12.000", lebar: 0.28, tinggi: 0.16 })), kardus3 = add(Properti.kardus({ stiker: "ONGKIR", harga: "Rp 18.000", lebar: 0.24, tinggi: 0.14 }));
  const jam = add(Properti.jamDinding({ jam: 23, menit: 0 })); jam.position.set(101.9, 1.75, -2.48);
  const pasak = add(new T3.Mesh(new T3.BoxGeometry(0.5, 0.06, 0.12), new T3.MeshStandardMaterial({ color: lin("#6a4a2a") }))); pasak.position.set(100.85, 1.75, -2.44);
  const kalender = add(Properti.kalender({ lebar: 1.6 })); kalender.position.set(200.0, 0.55, -1.55);
  const ikon = Properti.ikonKopi(), IKON = []; for (let i = 0; i < 30; i++) { const g = ikon.clone(); const p = kalender.userData.kotak(i); g.position.set(p.x, p.y - 0.02, p.z + 0.003); kalender.add(g); IKON.push(g); }
  const UANG = Array.from({ length: 10 }, (_, i) => add(Properti.uang({ nominal: i % 3 ? 100 : 50 })));
  const sembur = Properti.semburan(scene, { perLubang: 16 });
  const taliM = new T3.MeshStandardMaterial({ color: lin("#c8a870"), roughness: 0.95 }), TALI = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.CylinderGeometry(0.008, 0.008, 1, 6), taliM); m.castShadow = true; m.visible = false; scene.add(m); return m; });
  const segTali = (m, a, b) => { m.visible = true; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); };
  const keringat = Properti.keringat(scene); let keringatSet = null;   // { kuat, dingin, vel } diisi aksi
  const tetes = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(0.011, 10, 8), sembur.mesh.material); scene.add(m); return m; });
  // jejak air basah di jalan (zig-zag dari sumur ke gentong)
  const basahM = new T3.MeshStandardMaterial({ color: lin("#3a2a1a"), roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false });
  const JEJAK = []; for (let i = 0; i < 46; i++) { const x = lerp(SUMUR.x + 0.6, GENTONG.x - 0.5, i / 45), z = -0.35 + Math.sin(i * 0.7) * 0.25; const m = new T3.Mesh(new T3.CircleGeometry(0.1 + (i % 3) * 0.04, 10), basahM); m.rotation.x = -P / 2; m.position.set(x, 0.004 + (i % 2) * 0.0005, z); m.scale.set(1.6, 1, 1); scene.add(m); JEJAK.push(m); }
  const genangan = new T3.Mesh(new T3.CircleGeometry(0.35, 20), basahM); genangan.rotation.x = -P / 2; genangan.position.set(-2.2, 0.005, 0.45); scene.add(genangan);
  const PROPS = [kardus2, kardus3, ember, emberLari, jumbo, gaji, selotip, dompet, ...koin, kursi, meja, laptop, kopi, harga, hp, kardus, ...UANG, ...tetes];

  // ---------------- tokoh ----------------
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), rt = tk("pak_rt"), darto = tk("pak_darto"), nenek = tk("nenek"), TOKOH = [joni, rt, darto, nenek];
  const SEK = TOKOH.map((k) => Sekunder.buat(k));
  const BAHU0 = new Map(TOKOH.map((k) => [k, [k.J.bahuL.position.y, k.J.bahuR.position.y]]));   // posisi bahu dasar (direset tiap frame)
  const ayam = [Hewan.ayam({}), Hewan.ayam({ warna: "#b8642a", ekor: "#2a1a10" })]; ayam.forEach((a) => scene.add(a.root));
  [sumur, gentong, ember, emberLari, jumbo, gaji, selotip, dompet, kursi, meja, laptop, kardus, ...ayam.map((a) => a.root)].forEach((o) => Rig3D.pasangGarisTepi(o, 0.005));
  const V_LARI = Gerak.GAYA_JALAN.lari.v * ((joni.U.kaki[0] + joni.U.kaki[1]) / 0.58);

  // ---------------- dialog & lip-sync ----------------
  const BARIS = [
    { t0: 6.86, t1: 10.62, teks: "Jon, kamu ngisi gentong apa nyiram jalan?", siapa: 1 },
    { t0: 10.98, t1: 13.48, teks: "Saya kurang cepat, Pak. Harus lebih rajin.", siapa: 2 },
    { t0: 23.18, t1: 25.6, teks: "Ya sudah, saya ganti ember yang lebih besar.", siapa: 2 },
    { t0: 33.18, t1: 37.94, teks: "Jon, kamu bukan kurang air. Embermu yang bocor.", siapa: 3 },
    { t0: 67.9, t1: 69.64, teks: "Tambal dulu lubangnya, Jon.", siapa: 3 },
    { t0: 70.14, t1: 72.84, teks: "Baru ember sebesar apa pun ada gunanya.", siapa: 3 }
  ];
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_EMBER });
  const KODE = new Map([[rt, 1], [joni, 2], [nenek, 3]]);
  function bicara(k, t) { const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; return v; }

  // ---------------- alat gerak ----------------
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  function raih(k, s, target, w, pose, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, w), pole || lok(k, sx * 0.8, k.posisi("pinggul").y, -0.5)); k.tangan(s, "santai", pose || "buka", w); }
  function pinggang(k, sisi, w) { const hy = k.posisi("pinggul").y; for (const s of sisi) { const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(lok(k, sx * 0.2, hy + 0.07, 0.02), w), lok(k, sx * 0.7, hy + 0.35, -0.45)); k.tangan(s, "santai", "kepal", 0.6 * w); } }
  function pegang(k, s, E, geser) {
    const pg = E.userData.pegangan; pg.updateWorldMatrix(true, false);
    const sumbu = v3(0, 1, 0).applyQuaternion(pg.getWorldQuaternion(new T3.Quaternion())).normalize(), titik = pg.getWorldPosition(new V()).addScaledVector(sumbu, geser || 0);
    const bahu = k.posisi("bahu" + s), sx = s === "L" ? 1 : -1; k.genggamBatang(s, titik, sumbu, titik.clone().sub(bahu), lok(k, sx * 0.7, 0.3, -0.4), 1);
  }
  const lenganPj = () => Math.abs(joni.J.sikuR.position.y) + Math.abs(joni.J.tanganR.position.y);
  const gantungKanan = () => { const b = joni.posisi("bahuR"); return b.add(v3(0, -lenganPj() * 0.82, 0)).add(v3(-0.21, 0, 0.05).applyQuaternion(joni.root.quaternion)); };
  function sumberLubang(E) { const q = E.userData.isi.getWorldQuaternion(new T3.Quaternion()); return E.userData.lubang.map((l) => ({ p: E.userData.isi.localToWorld(l.p.clone().divideScalar(E.userData.isi.scale.x)), n: l.n.clone().applyQuaternion(q) })); }
  let semburSumber = null;   // diisi aksi: { src, kuat, vel, v0 }
  // Joni lari membawa ember bocor (tangan kanan), arah = sudut hadap
  function lari(t, asal, arah, ekspr, kr) {
    Gerak.jalan(joni, t, { gaya: "lari", asal, arah });
    const ph = (2 * P * t) / Gerak.GAYA_JALAN.lari.siklus;
    joni.J.perut.rotation.z += 0.1; joni.J.dada.rotation.z += 0.06; joni.J.kepala.rotation.z -= 0.08; joni.J.lenganL.rotation.z += 0.55;
    joni.root.updateMatrixWorld(true);
    emberLari.visible = true; emberLari.userData.gantung(gantungKanan(), -0.22 + 0.16 * Math.sin(ph), arah, -0.12 + 0.05 * Math.sin(ph * 2));
    pegang(joni, "R", emberLari, 0); joni.setEkspresiLangsung(ekspr || "marah"); joni.lihat(lok(joni, 0, 0.9, 3));
    joni.st.mulutTambah = 0.28 + 0.22 * Math.abs(Math.sin(ph)); joni.J.kepala.rotation.x -= 0.06 * Math.abs(Math.sin(ph));
    keringatSet = { kuat: kr == null ? 0.55 : kr, vel: v3(Math.sin(arah), 0, Math.cos(arah)).multiplyScalar(V_LARI) };
    semburSumber = { src: sumberLubang(emberLari), kuat: 1, vel: v3(Math.sin(arah), 0, Math.cos(arah)).multiplyScalar(V_LARI), v0: 1.15 };
  }
  // Joni menuang ember E ke gentong (Joni berdiri di belakang gentong menghadap +z/kamera). u = waktu sejak mulai.
  function tuang(u, E, o) {
    o = o || {}; const asal = [GENTONG.x, GENTONG.z - 0.5 - (o.mundur || 0)];
    Gerak.diam(joni, u + 3, { asal }); E.visible = true;
    const pose = () => {
      const kA = ss(u / (o.angkat || 0.55)), kT = ss((u - (o.angkat || 0.55)) / 0.35), kR = o.intip ? ss((u - o.intip) / 0.4) : 0;
      const rx = E.userData.rAtas - 0.14, mulut = GENTONG.clone().add(v3(0, 0.8 + rx * 1.8, -0.02 - rx * 0.9)), tinggi = E.userData.tinggi;
      const gant = gantungKanan().sub(v3(0, E.userData.gagang.y, 0)), intip = joni.posisi("kepala").add(v3(-0.12, -0.17, 0.27));
      const phi = lerp(lerp(0, 0.35, kA) + 1.55 * kT, -1.05, kR);
      const bibir = gant.clone().add(v3(0, tinggi, 0)).lerp(mulut, kA).lerp(intip, kR);
      E.rotation.set(0, P / 2, phi, "YXZ"); E.updateMatrix(); const off = v3(0, tinggi, 0).applyEuler(E.rotation); E.position.copy(bibir).sub(off);
      E.userData.bail.rotation.z = -phi * 0.92; E.updateMatrixWorld(true); return { kA, kT, kR };
    };
    let k = pose(); const tdk = o.tunduk === false ? 0 : 1; joni.J.perut.rotation.x += 0.16 * tdk * k.kT * (1 - k.kR); joni.J.kepala.rotation.x += (0.2 * tdk - 0.12 * (1 - tdk)) * k.kT * (1 - k.kR); joni.root.updateMatrixWorld(true); k = pose();
    pegang(joni, "R", E, 0);
    const rb = E.userData.rBawah, dasar = E.localToWorld(v3(rb * 0.95, 0.02, rb * 0.2)).lerp(E.localToWorld(v3(0, 0.1, rb + 0.02)), k.kR);
    raih(joni, "L", dasar, ss((u - 0.3) / 0.35), "genggam", lok(joni, 0.8, 0.2, -0.3));
    return k;
  }
  // angkat ember jumbo (asal, ember di lantai depan), u = waktu sejak mulai
  function angkatJumbo(u, asal) {
    const kRaih = ss(u / 0.4), kAngkat = ss((u - 0.5) / 0.7), gm = ss((u - 0.9) / 0.4);
    const Sd = Gerak.keadaanDiam(u, { lebarDiam: 0.115 + 0.04 * kAngkat }), g = (Math.sin(u * 46) * 0.012 + Math.sin(u * 31) * 0.006) * gm;
    Sd.pose.pinggulP = [Sd.pose.pinggulP[0], Sd.pose.pinggulP[1] - (0.13 * kRaih * (1 - kAngkat) + 0.05 * kAngkat) + g, Sd.pose.pinggulP[2] - 0.03 * kAngkat];
    Sd.pose.perut = [Sd.pose.perut[0] + 0.38 * kRaih * (1 - kAngkat) - 0.14 * kAngkat, Sd.pose.perut[1], Sd.pose.perut[2] + g * 2];
    Sd.pose.kepala = [Sd.pose.kepala[0] + 0.2 * kRaih * (1 - kAngkat) - 0.18 * kAngkat, 0, 0];
    Gerak.terapkan(joni, Sd, { asal }); jumbo.visible = true;
    const lantai = lok(joni, 0, jumbo.userData.gagang.y, 0.36), ke = lok(joni, 0, 0, 0.3); ke.y = joni.posisi("bahuL").y - 0.18;
    const pv = lantai.lerp(ke, kAngkat); pv.y += g * 1.5;
    jumbo.userData.gantung(pv, 0.04 * Math.sin(u * 3) * kAngkat, joni.root.rotation.y + P / 2, g * 3); jumbo.userData.setAir(0.7);
    if (kRaih < 0.999) for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(joni, s, jumbo.userData.pegangan.getWorldPosition(new V()).add(lok(joni, sx * 0.04, 0.02, 0).sub(lok(joni, 0, 0, 0))), kRaih, "buka", lok(joni, sx * 0.7, 0.3, -0.4)); }
    else { pegang(joni, "L", jumbo, -0.045); pegang(joni, "R", jumbo, 0.045); }
    semburSumber = { src: sumberLubang(jumbo), kuat: kAngkat > 0.3 ? 0.9 : 0.3, v0: 1.0 }; keringatSet = { kuat: 0.25 + 0.6 * kAngkat }; joni.st.mulutTambah = u > 0.5 && u < 1.0 ? 0.08 : 0;
    if (u > 0.5 && u < 1.0) { joni.J.kepala.rotation.z += Math.sin(u * 40) * 0.02; }
    joni.setEkspresiLangsung(u < 0.5 ? "kalem" : u < 1.0 ? "marah" : "senang"); joni.lihat(u < 0.5 ? lantai : camera.position.clone());
  }
  const duduk = (k, kursiXZ, arah) => { kursi.visible = true; kursi.position.set(kursiXZ[0] - Math.sin(arah) * 0.09, 0, kursiXZ[1] - Math.cos(arah) * 0.09); kursi.rotation.y = arah; kursi.updateMatrixWorld(true); Gerak.duduk(k, 10, { kursi: kursiXZ, arah, dudukY: 0.45, tDuduk: -1 }); };
  const tampil = (k) => (k.root.visible = true);

  // ---------------- DAFTAR SHOT ----------------
  // tiap shot: t0, set (J/R/S), w (suasana), n, a(t,u) aksi, c(u,t) -> { p, l, mm, gg }
  const C = (p, l, mm, gg) => ({ p, l, mm, gg });
  const push = (p0, p1, l, mm, u, gg) => C(p0.clone().lerp(p1, ss(u)), l, mm, gg);
  const kepala = (k) => k.posisi("kepala");
  const JONI_BICARA = v3(-1.2, 0, -0.3), RT_BICARA = v3(-0.25, 0, -0.15);
  const SHOT = [
    { t0: 0.0, set: "J", w: "pagi", n: "1 HOOK ember keluar sumur", a(t) {
        const k = ss(t / 1.2), uj = sumur.localToWorld(sumur.userData.setTali(1.15 - k * 0.97)); emberLari.visible = true; emberLari.userData.gantung(uj, Math.sin(t * 6) * 0.1, 0.3, Math.sin(t * 4) * 0.06); emberLari.userData.setAir(0.85);
        semburSumber = { src: sumberLubang(emberLari), kuat: k > 0.25 ? 1 : 0, v0: 1.1 };
        tampil(joni); Gerak.diam(joni, t, { asal: [SUMUR.x + 0.12, SUMUR.z - 0.72], arah: 0.15 }); sumur.userData.tali2.visible = false;
        const K = sumur.localToWorld(v3(0, sumur.userData.katrol.y, -0.07)), Pj = lok(joni, 0, 0.72, 0.32), o = 0.07 * Math.sin(t * 10);
        const hHi = Pj.clone().lerp(K, 0.34 + o), hLo = Pj.clone().lerp(K, 0.14 - o * 0.6);
        joni.J.perut.rotation.x -= 0.12 + 0.05 * Math.sin(t * 10); joni.root.updateMatrixWorld(true);
        raih(joni, "R", hHi, 1, "genggam", lok(joni, -0.7, 0.6, -0.4)); raih(joni, "L", hLo, 1, "genggam", lok(joni, 0.7, 0.5, -0.4));
        segTali(TALI[0], K, hHi); segTali(TALI[1], hHi, hLo); segTali(TALI[2], hLo, hLo.clone().add(v3(0.08, -0.4, -0.12)));
        joni.setEkspresiLangsung("marah"); joni.st.mulutTambah = 0.15; keringatSet = { kuat: 0.4 };
      }, c: (u) => C(v3(-6.0 + u * 0.3, 0.72 + u * 0.15, 0.35 + u * 0.9), v3(-6.2, 0.85, -1.05), 26, 0.3) },
    { t0: 1.4, set: "J", w: "pagi", n: "2 lari bawa ember (tracking)", a(t) { tampil(joni); lari(t - 1.4, [-4.6, -0.3], P / 2); emberLari.userData.setAir(0.6); },
      c: (u) => { const r = joni.root.position; return C(r.clone().add(v3(0.4, 0.55, 2.5)), r.clone().add(v3(0.2, 0.6, 0)), 28, 0.35); } },
    { t0: 3.1, set: "J", w: "pagi", n: "3 menuang: cuma 3 tetes", a(t) { tampil(joni); const k = tuang(t - 3.1, emberLari, { angkat: 0.45 }); emberLari.userData.setAir(0); joni.setEkspresiLangsung(t < 4.2 ? "senang" : "curiga"); joni.lihat(GENTONG.clone().add(v3(0, 0.6, 0))); tetesDari(emberLari, t, 4.2); },
      c: (u) => push(v3(5.3, 1.15, 1.2), v3(4.9, 1.05, 0.7), v3(4.0, 0.8, -0.85), 36, u) },
    { t0: 4.8, set: "J", w: "pagi", n: "4 top-down gentong kosong", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [GENTONG.x, GENTONG.z - 0.5] }); joni.J.perut.rotation.x += 0.35; joni.J.kepala.rotation.x += 0.3; joni.setEkspresiLangsung("curiga"); joni.lihat(GENTONG.clone().add(v3(0, 0.1, 0))); },
      c: (u) => C(v3(4.0, 0.1 + u * 0.06, -0.7), v3(4.0, 1.3, -1.15), 22, 0.15) },
    { t0: 6.4, set: "J", w: "pagi", n: "5 Pak RT meledek", a(t) { aksiRT(t); }, c: (u) => push(v3(-1.45, 1.2, 1.55), v3(-1.25, 1.18, 1.25), v3(-0.3, 0.95, -0.15), 36, u) },
    { t0: 8.6, set: "J", w: "pagi", n: "6 wide: RT menunjuk jalan basah, ayam, Darto tertawa", a(t) { aksiRT(t); ayamPatuk(t); },
      c: (u) => C(v3(-0.4 + u * 0.4, 1.35, 4.3), v3(-0.9, 0.55, -1.0), 30, 0.3) },
    { t0: 10.6, set: "J", w: "pagi", n: "7 CU Joni: kurang cepat (sumur di belakang)", a(t) { aksiJoniRajin(t); }, c: (u) => push(v3(-0.05, 1.05, 0.55), v3(-0.25, 1.05, 0.35), v3(-1.2, 1.05, -0.3), 45, u) },
    { t0: 12.2, set: "J", w: "pagi", n: "8 kepal semangat → lari", a(t) { aksiJoniRajin(t); }, c: (u) => push(v3(0.1, 0.55, 1.3), v3(-0.2, 0.55, 1.0), v3(-1.3, 0.85, -0.3), 30, u) },
    { t0: 13.8, set: "J", w: "subuh", n: "9 subuh: ayam berkokok, Joni lari masuk", a(t) { tampil(joni); lari(t - 13.8, [-3.6, -0.3], P / 2, "sakit", 0.85); emberLari.userData.setAir(0.8); ayamKokok(t); },
      c: (u) => push(v3(2.6, 1.7, 3.6), v3(2.6, 0.6, 3.1), v3(0.2, 0.9, -1.2), 26, u) },
    { t0: 15.8, set: "J", w: "subuh", n: "10 lari lebih kencang (tracking)", a(t) { tampil(joni); lari((t - 15.8) * 1.2, [-3.6, -0.3], P / 2, "sakit", 1); emberLari.userData.setAir(0.6); },
      c: () => { const r = joni.root.position; return C(r.clone().add(v3(0.5, 0.45, 2.3)), r.clone().add(v3(0.3, 0.65, 0)), 24, 0.4); } },
    { t0: 17.9, set: "J", w: "subuh", n: "11 drone: jejak air, Joni ngos-ngosan", a(t) { aksiNgos(t, [2.6, -0.35], P / 2, 17.9); },
      c: (u) => C(v3(1.4, 5.5 + u * 1.5, 0.6), v3(1.4, 0, -0.35), 30, 0.25) },
    { t0: 19.6, set: "J", w: "pagi", n: "12 menuang lagi", a(t) { tampil(joni); tuang(t - 19.6, emberLari, { angkat: 0.45 }); emberLari.userData.setAir(0.2); joni.setEkspresiLangsung("kalem"); joni.lihat(GENTONG.clone().add(v3(0, 0.6, 0))); },
      c: (u) => push(v3(5.2, 1.0, 1.0), v3(4.8, 1.0, 0.6), v3(4.0, 0.8, -0.8), 36, u) },
    { t0: 21.2, set: "J", w: "pagi", n: "13 top-down: SETENGAH", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [GENTONG.x, GENTONG.z - 0.5] }); joni.J.perut.rotation.x += 0.08; joni.setEkspresiLangsung("sedih"); joni.lihat(GENTONG.clone().add(v3(0, 0.4, 0))); },
      c: (u) => C(v3(4.35, 2.0 - u * 0.15, 0.05), GENTONG.clone().add(v3(0, 0.35, 0)), 30, 0.2) },
    { t0: 23.0, set: "R", w: "pagi", n: "14 gudang: menunjuk ember jumbo", a(t) {
        tampil(joni); Gerak.diam(joni, t, { asal: [101.6, -1.55] }); jumbo.visible = true; jumbo.userData.gantung(v3(100.85, 1.72, -2.3), Math.sin(t * 2) * 0.03, P / 2, 0); jumbo.userData.setAir(0);
        const tj = ss((t - 24.25) / 0.3); raih(joni, "R", lok(joni, -0.6, 1.25, -0.2), tj, "tunjuk", lok(joni, -0.8, 0.6, -0.4)); raih(joni, "L", lok(joni, 0.15, 0.92, 0.22), ss((t - 23.2) / 0.3) * (1 - tj * 0.5), "buka");
        Gerak.menoleh(joni, t, [{ t0: 23.0, yaw: 0 }, { t0: 24.3, yaw: -0.8, pitch: -0.2 }, { t0: 25.1, yaw: 0, pitch: 0 }]); bicara(joni, t); joni.setEkspresiLangsung(t < 24.3 ? "curiga" : "senang");
      }, c: (u) => push(v3(101.7, 1.2, 0.9), v3(101.5, 1.15, 0.5), v3(101.25, 1.05, -1.6), 36, u) },
    { t0: 25.6, set: "J", w: "pagi", n: "15 low hero angkat JUMBO", a(t) { tampil(joni); angkatJumbo(t - 25.6, [-3.6, 0.2]); }, c: (u) => push(v3(-2.75, 0.3, 2.0), v3(-2.85, 0.28, 1.7), v3(-3.6, 0.85, 0.4), 26, u) },
    { t0: 27.3, set: "J", w: "pagi", n: "16 CU pegal", a(t) { aksiPegal(t, [-3.6, 0.2], 0.3); jumbo.visible = true; jumbo.position.set(-3.3, 0, 0.55); jumbo.rotation.set(0, 0.5, 0); jumbo.userData.bail.rotation.z = 1.2; },
      c: (u) => push(v3(-2.95, 1.3, 1.55), v3(-3.05, 1.28, 1.25), v3(-3.6, 1.12, 0.2), 38, u) },
    { t0: 28.8, set: "J", w: "pagi", n: "17 sumur: ngos-ngosan", a(t) { aksiNgos(t, [SUMUR.x + 0.95, SUMUR.z + 0.45], -0.5, 28.8); }, c: (u) => C(v3(-4.0 - u * 0.2, 0.9, 1.6), v3(-5.4, 0.7, -0.6), 30, 0.3) },
    { t0: 30.4, set: "J", w: "pagi", n: "18 tuang jumbo: SAMA AJA", a(t) { tampil(joni); const u = t - 30.4; tuang(u, jumbo, { angkat: 0.5, tunduk: false, mundur: 0.3 }); jumbo.userData.setAir(0.1); const lemas = ss((t - 31.9) / 0.4); joni.J.kepala.rotation.x += 0.3 * lemas; joni.J.bahuL.position.y -= 0.03 * lemas; joni.J.bahuR.position.y -= 0.03 * lemas; joni.setEkspresiLangsung(t < 31.9 ? "senang" : "sedih"); keringatSet = { kuat: 0.45 }; },
      c: (u) => push(v3(5.2, 0.95, 1.05), v3(4.95, 0.95, 0.75), v3(4.0, 1.0, -0.9), 34, u) },
    { t0: 32.9, set: "J", w: "pagi", n: "19 Nenek datang", a(t) { aksiNenekDatang(t); }, c: (u) => push(v3(3.4, 1.2, 2.0), v3(3.4, 1.15, 1.7), v3(3.25, 0.95, -1.0), 32, u) },
    { t0: 35.4, set: "S", w: "pagi", n: "20 ECU lubang ember + jari Nenek: BOCOR", a(t) {
        ember.visible = true; ember.position.set(200, 0, 0); ember.rotation.set(0, 0, 0); ember.userData.setAir(0.3); for (let i = 0; i < 3; i++) ember.userData.tambal(i, 0);
        tampil(nenek); Gerak.diam(nenek, t, { asal: [200.42, -0.48], arah: -0.7 }); const tj = ss((t - 35.6) / 0.4); nenek.J.perut.rotation.x += 0.45 * tj; nenek.J.dada.rotation.x += 0.15 * tj; raih(nenek, "R", ember.localToWorld(v3(0.02, 0.32, 0.06)), tj, "tunjuk", lok(nenek, -0.8, 0.5, -0.3)); bicara(nenek, t);
        semburSumber = { src: sumberLubang(ember), kuat: 0.25, v0: 0.5 };
      }, c: (u) => push(v3(200.05, 0.3, 1.15), v3(200.03, 0.24, 0.9), v3(200, 0.12, 0), 45, u, 0.15) },
    { t0: 38.2, set: "J", w: "pagi", n: "21 ECU Joni sadar", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [GENTONG.x + 0.45, GENTONG.z - 0.35], arah: -0.4 }); { const kg = ss((t - 38.95) / 0.3) * (1 - 0.6 * ss((t - 39.5) / 0.4)); joni.J.kepala.rotation.x -= 0.12 * kg; joni.J.dada.rotation.x -= 0.06 * kg; joni.J.bahuL.position.y += 0.025 * kg; joni.J.bahuR.position.y += 0.025 * kg; joni.J.kepala.rotation.x -= 0.1 * ss((t - 39.5) / 0.4); }
        const jd = ss((t - 39.5) / 0.4); if (jd > 0) raih(joni, "R", kepala(joni).add(v3(-0.04, 0.1, 0.36).applyQuaternion(joni.root.quaternion)), jd, "buka", lok(joni, -0.9, 1.0, 0)); joni.setEkspresiLangsung(t < 38.95 ? "curiga" : t < 39.6 ? "kaget" : "sedih"); keringatSet = { kuat: 0, dingin: ss((t - 39.0) / 0.35) }; },
      c: (u) => push(v3(3.86, 1.36, 0.38), v3(3.96, 1.32, 0.12), v3(4.42, 1.12, -1.1), 40, u, 0.25) },
    { t0: 40.5, set: "S", w: "pagi", n: "22 ember diangkat, air keluar tiap lubang (orbit)", a(t) { ember.visible = true; ember.userData.gantung(v3(200, 0.75, 0), Math.sin(t * 2) * 0.05, 0, 0); ember.userData.setAir(0.8); for (let i = 0; i < 3; i++) ember.userData.tambal(i, 0); semburSumber = { src: sumberLubang(ember), kuat: 1, v0: 0.9 }; },
      c: (u) => { const a = -0.5 + u * 0.9; return C(v3(200 + Math.sin(a) * 1.0, 0.55, Math.cos(a) * 1.0), v3(200, 0.4, 0), 40, 0.2); } },
    { t0: 42.6, set: "J", w: "pagi", n: "23 drone tinggi: air terbuang di jalan", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [GENTONG.x - 0.5, GENTONG.z + 0.1], arah: -P / 2 }); joni.setEkspresiLangsung("sedih"); ayamPatuk(t); },
      c: (u) => C(v3(-1.0, 4.5 + u * 4.5, 3.0 - u * 1.5), v3(-1.0, 0, -0.5), 30, 0.2) },
    { t0: 44.7, set: "R", w: "pagi", n: "24 ember GAJI di meja kerja (dolly lewat ember)", a(t) { mejaKerja(t, "pagi"); joni.setEkspresiLangsung("kalem"); },
      c: (u) => push(v3(101.05, 1.05, 0.15), v3(101.35, 1.1, -0.15), v3(101.2, 0.95, -1.4), 34, u) },
    { t0: 48.3, set: "R", w: "pagi", n: "25 uang dituang: GAJI NAIK", a(t) { mejaKerja(t, "pagi"); uangJatuh(t, 48.3); joni.setEkspresiLangsung("senang"); joni.lihat(gaji.position.clone().add(v3(0, 0.3, 0))); },
      c: (u) => push(v3(100.75, 1.25, -0.2), v3(100.8, 1.2, -0.35), gaji.position.clone().add(v3(0, 0.2, 0)), 38, u) },
    { t0: 49.5, set: "R", w: "malam", n: "26 lembur: mengetik", a(t) { lembur(t); }, c: (u) => push(v3(101.6, 1.1, 0.4), v3(101.5, 1.1, 0.15), v3(101.2, 0.95, -1.4), 34, u) },
    { t0: 50.5, set: "R", w: "malam", n: "27 sampingan: HP pesanan", a(t) { lembur(t); }, c: (u) => push(v3(101.45, 1.15, -0.45), v3(101.4, 1.15, -0.6), v3(101.15, 1.0, -1.15), 40, u) },
    { t0: 51.9, set: "R", w: "pagi", n: "28 top-down ember GAJI menyusut", a(t) { mejaKerja(t, "pagi"); uangDiEmber(t, 51.9); joni.setEkspresiLangsung("curiga"); joni.lihat(gaji.position.clone()); },
      c: (u) => C(v3(100.98, 1.9 - u * 0.25, -0.68), gaji.position.clone().add(v3(0, 0.05, 0)), 30, 0.15) },
    { t0: 53.6, set: "S", w: "pagi", n: "29 ECU lubang: uang tersedot keluar", a(t) { gaji.visible = true; gaji.position.set(200, 0, 0); gaji.rotation.set(0, 0, 0); gaji.updateMatrixWorld(true); uangLubang(t, 54.6); },
      c: (u) => push(v3(200.1, 0.18, 0.62), v3(200.07, 0.16, 0.45), v3(200, 0.08, 0.1), 60, u, 0.15) },
    { t0: 56.6, set: "S", w: "pagi", n: "30 warung: kopi 25.000", a(t) { aksiKopi(t); }, c: (u) => push(v3(198.3, 1.05, 1.35), v3(198.25, 1.05, 1.05), v3(198.05, 0.95, -0.4), 36, u) },
    { t0: 58.9, set: "R", w: "pagi", n: "31 paket ONGKIR datang", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [102.2, -0.6], arah: 0 }); [[kardus, 59.0, 0, 0.3], [kardus2, 59.35, 0.2, -0.4], [kardus3, 59.7, 0.36, 0.9]].forEach(([K, t0, dy, ry], i) => { K.visible = true; const s = t - t0, alas = i === 0 ? 0 : i === 1 ? 0.2 : 0.36, y = s < 0 ? 3 : Math.max(alas, 1.5 - 4.9 * s * s), lantai = s > 0 && y <= alas; K.position.set(102.05 + i * 0.03, y + (lantai ? Math.abs(Math.sin((s - 0.5) * 14)) * 0.04 * Math.exp(-(s - 0.5) * 6) : 0), -0.05 + 0.32 - i * 0.02); K.rotation.y = ry; });
        joni.setEkspresiLangsung(t > 59.4 ? "kaget" : "kalem"); joni.lihat(kardus.position.clone()); keringatSet = { dingin: ss((t - 59.8) / 0.3) }; },
      c: (u) => push(v3(102.85, 1.1, 1.55), v3(102.75, 1.08, 1.3), v3(102.15, 0.75, -0.3), 34, u) },
    { t0: 60.3, set: "R", w: "pagi", n: "32 HP: langganan terpotong", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [102.2, -0.6], arah: 0 }); hpDiTangan(t, { judul: "2 Langganan aktif", isi: "Streaming film  -Rp 54.000\nAplikasi musik  -Rp 35.000", warna: "#e8403a", saldo: "-Rp 89.000" }); joni.setEkspresiLangsung(t > 61.0 ? "kaget" : "kalem"); keringatSet = { dingin: ss((t - 61.05) / 0.3) }; },
      c: (u) => push(v3(102.5, 1.32, 0.75), v3(102.45, 1.3, 0.55), v3(102.15, 1.15, -0.45), 38, u) },
    { t0: 62.1, set: "R", w: "pagi", n: "33 angkat bahu: SEPELE?", a(t) { tampil(joni); Gerak.diam(joni, t, { asal: [101.0, -0.3] }); const a = jendela(t, 62.55, 63.5, 0.18); joni.J.bahuL.position.y += 0.05 * a; joni.J.bahuR.position.y += 0.05 * a; joni.J.kepala.rotation.z += 0.15 * a; for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(joni, s, lok(joni, sx * 0.34, 0.9, 0.18), a, "buka", lok(joni, sx * 0.4, 0.4, -0.5)); } joni.setEkspresiLangsung(a > 0.3 ? "senang" : "kalem"); },
      c: (u) => push(v3(101.25, 1.15, 1.6), v3(101.2, 1.12, 1.3), v3(101.0, 1.0, -0.3), 38, u) },
    { t0: 63.6, set: "S", w: "pagi", n: "34 kalender: 30 kopi", a(t) { const n = Math.floor(cl((t - 63.75) / 1.6, 0, 1) * 30); IKON.forEach((g, i) => { const k = i < n ? 1 : i === n ? ((t - 63.75) / 1.6 * 30) % 1 : 0; g.scale.setScalar(kalender.userData.cw * 0.8 * Math.max(0.001, k < 1 ? k * (1 + Math.sin(k * P) * 0.4) : 1)); }); },
      c: (u) => push(v3(200, 1.15, 1.3), v3(200, 1.2, 2.2), v3(200, 1.3, -1.55), 32, u, 0.2) },
    { t0: 65.6, set: "S", w: "pagi", n: "35 angka 750.000 BOOM", a(t) { IKON.forEach((g) => g.scale.setScalar(kalender.userData.cw * 0.8)); },
      c: (u, t) => { const b = Math.max(0, 1 - (t - 66.0) * 3) * (t > 66.0 ? 1 : 0); const C0 = push(v3(200, 1.2, 2.4), v3(200, 1.25, 1.7), v3(200, 1.3, -1.55), 32, u, 0.2); C0.p.x += Math.sin(t * 60) * 0.03 * b; C0.p.y += Math.cos(t * 53) * 0.03 * b; return C0; } },
    { t0: 67.8, set: "J", w: "pagi", n: "36 Nenek menyodorkan selotip", a(t) { aksiSelotip(t); }, c: (u) => push(v3(3.95, 1.2, 1.8), v3(3.95, 1.15, 1.5), v3(3.9, 0.95, -1.0), 32, u) },
    { t0: 70.1, set: "J", w: "pagi", n: "37 Nenek: baru ember sebesar apa pun…", a(t) { aksiSelotip(t); }, c: (u) => push(v3(4.35, 1.2, 0.55), v3(4.25, 1.18, 0.35), v3(3.95, 1.05, -1.1), 42, u) },
    { t0: 73.2, set: "S", w: "pagi", n: "38 menambal: KOPI · ONGKIR · LANGGANAN", a(t) { aksiTambal(t); }, c: (u) => push(v3(199.25, 1.2, 1.9), v3(199.3, 1.15, 1.6), v3(200.0, 0.8, 0.1), 36, u) },
    { t0: 75.4, set: "S", w: "pagi", n: "39 ECU tambalan terakhir (pelan-pelan)", a(t) { aksiTambal(t); }, c: (u) => push(v3(199.6, 0.85, 0.95), v3(199.65, 0.84, 0.82), ember.localToWorld(v3(0, 0.08, 0)), 55, u, 0.15) },
    { t0: 76.8, set: "J", w: "pagi", n: "40 sekali tuang: PENUH!", a(t) {
        tampil(joni); const u = t - 76.8; tuang(u, ember, { angkat: 0.6 }); ember.userData.setAir(lerp(0.9, 0, ss((u - 0.8) / 1.6))); for (let i = 0; i < 3; i++) ember.userData.tambal(i, 1);
        gentong.userData.setAir(lerp(0.5, 1.05, ss((u - 0.8) / 1.8))); if (u > 0.8 && u < 2.6) { const bibir = ember.localToWorld(v3(-ember.userData.rAtas, ember.userData.tinggi, 0)); semburSumber = { src: [{ p: bibir, n: v3(0, -0.6, 0.4).normalize() }, { p: bibir.clone().add(v3(0.03, 0, 0)), n: v3(0.1, -0.7, 0.3).normalize() }], kuat: 1, v0: 0.6 }; }
        joni.setEkspresiLangsung(u < 2.4 ? "kalem" : "senang"); joni.lihat(GENTONG.clone().add(v3(0, 0.6, 0)));
      }, c: (u) => { const k = ss(u); return C(v3(lerp(5.3, 4.7, k), lerp(0.5, 1.75, k), lerp(1.4, 0.6, k)), v3(4.0, lerp(0.8, 0.55, k), lerp(-0.8, -0.85, k)), lerp(30, 32, k), 0.2); } },
    { t0: 80.2, set: "J", w: "senja", n: "41 teras senja: cek dulu embermu", a(t) { aksiDompet(t); }, c: (u) => push(v3(5.55, 1.0, 0.6), v3(5.5, 1.02, 0.2), v3(5.4, 0.95, -1.55), 40, u) },
    { t0: 84.7, set: "J", w: "senja", n: "42 koin jatuh: BOCORNYA DI MANA?", a(t) { aksiDompet(t); }, c: (u) => push(v3(5.45, 1.02, 0.05), v3(5.43, 1.02, -0.05), v3(5.4, 0.98, -1.55), 42, u, 0.15) },
    { t0: 86.0, set: "J", w: "senja", n: "43 CTA: komen bocor terbesarmu", a(t) { tampil(joni); duduk(joni, [5.4, -1.45], 0); const k = ss((t - 86.1) / 0.35); raih(joni, "R", lok(joni, -0.18, 0.62, 0.42), k, "tunjuk", lok(joni, -0.7, 0.6, -0.2)); joni.J.kepala.rotation.x += 0.12 * k; joni.setEkspresiLangsung("senang"); joni.lihat(camera.position.clone()); },
      c: (u) => push(v3(5.42, 1.25, 0.7), v3(5.42, 1.22, 0.45), v3(5.4, 1.32, -1.5), 40, u, 0.15) }
  ];

  // ---------------- MOOD per shot (suasana mengikuti naskah) ----------------
  // indeks shot (0-based) -> mood. J-shot yang kecewa/muram memakai langit mendung.
  const MOOD = { 17: "kecewa", 18: "kecewa", 19: "muram", 20: "muram", 21: "muram", 22: "muram", 27: "tegang1", 28: "tegang1", 29: "tegang1", 30: "tegang1", 31: "tegang1", 32: "tegang1", 33: "tegang", 34: "tegang", 35: "hangat", 36: "hangat", 37: "hangat", 38: "hangat", 39: "hangat" };
  const GRADE = { cerah: { sat: 1.12, kon: 1.05, suhu: 0.05, exp: 1, vig: 0.24 }, kecewa: { sat: 0.78, kon: 1.0, suhu: -0.04, exp: 0.92, vig: 0.3 }, muram: { sat: 0.62, kon: 1.03, suhu: -0.09, exp: 0.85, vig: 0.36 },
    tegang1: { sat: 0.88, kon: 1.12, suhu: -0.02, exp: 0.93, vig: 0.32 }, tegang: { sat: 0.7, kon: 1.24, suhu: -0.06, exp: 0.82, vig: 0.42 }, hangat: { sat: 1.16, kon: 1.04, suhu: 0.13, exp: 1.05, vig: 0.22 } };
  SHOT.forEach((sh, i) => { sh.m = MOOD[i] || "cerah"; if (sh.set === "J" && (sh.m === "kecewa" || sh.m === "muram")) sh.w = "mendung"; });

  // ---------------- aksi bersama ----------------
  function tetesDari(E, t, t0) { tetes.forEach((m, j) => { const s = t - (t0 + j * 0.3); m.visible = s >= 0 && s < 0.5; if (m.visible) { m.position.copy(E.localToWorld(v3(-E.userData.rAtas, E.userData.tinggi, 0))); m.position.y -= 4.9 * s * s; m.scale.set(1, 1 + s * 3, 1); if (m.position.y < GENTONG.y + 0.1) m.visible = false; } }); }
  function aksiRT(t) {
    tampil(rt); tampil(darto); tampil(joni);
    Gerak.jalanBerhenti(rt, Math.max(0, t - 6.3), { asal: [RT_BICARA.x + 0.75, RT_BICARA.z - 0.45], arah: -P / 2 + 0.6, tBerhenti: 0.45 });
    const tg = ss((t - 7.1) / 0.4), tunjuk = jendela(t, 9.75, 10.6, 0.2);
    pinggang(rt, tunjuk > 0.01 ? ["L"] : ["L", "R"], tg); if (tunjuk > 0.01) raih(rt, "R", lok(rt, -0.5, 0.45, 0.6), tunjuk, "tunjuk");
    Gerak.menoleh(rt, t, [{ t0: 6.3, yaw: 0 }, { t0: 9.8, yaw: 0.35, pitch: 0.25 }, { t0: 10.3, yaw: 0.45, pitch: -0.05 }]); rt.J.kepala.rotation.z += 0.08 * tg;
    bicara(rt, t); rt.setEkspresiLangsung(t < 7.0 ? "kalem" : t < 9.75 ? "licik" : "senang");
    { const tw = ss((t - 10.0) / 0.15), gn = Math.abs(Math.sin(t * 16)) * tw; if (tw > 0) { rt.st.mulutTambah = 0.35 + 0.3 * gn; rt.st.kedipManual = 0.7 * tw; rt.J.kepala.rotation.x -= 0.15 * tw; rt.J.dada.rotation.x -= 0.05 * tw - gn * 0.04; rt.J.bahuL.position.y += gn * 0.015; rt.J.bahuR.position.y += gn * 0.015; } }
    // Pak Darto di balik pagar (kecil)
    Gerak.diam(darto, t, { asal: [-0.8, -2.7], arah: 0.2 }); const tawa = ss((t - 9.95) / 0.2), gun = Math.abs(Math.sin(t * 18)) * tawa;
    raih(darto, "R", kepala(darto).add(v3(-0.02, -0.12, 0.3)), ss((t - 7.4) / 0.4), "buka"); darto.J.dada.rotation.x += 0.05 + gun * 0.06; darto.J.bahuL.position.y += gun * 0.015; darto.J.bahuR.position.y += gun * 0.015; darto.setEkspresiLangsung("senang"); darto.st.kedipManual = 0.75 * tawa;
    // Joni mendengar sambil memegang ember kosong
    Gerak.diam(joni, t, { asal: [JONI_BICARA.x, JONI_BICARA.z], arah: P / 2 }); emberLari.visible = true; emberLari.userData.setAir(0); emberLari.userData.gantung(gantungKanan(), 0, P / 2, -0.1); pegang(joni, "R", emberLari, 0); joni.setEkspresiLangsung("curiga");
  }
  function aksiJoniRajin(t) {
    tampil(joni); tampil(rt); const lariMulai = 13.5, putar = ss((t - 13.22) / 0.28);
    Gerak.diam(rt, t, { asal: [RT_BICARA.x, RT_BICARA.z], arah: -P / 2 }); pinggang(rt, ["L", "R"], 1); rt.setEkspresiLangsung("curiga");
    if (t < lariMulai) {
      Gerak.diam(joni, t, { asal: [JONI_BICARA.x, JONI_BICARA.z], arah: lerp(P / 2 - 0.3, -P / 2, putar) }); const smg = ss((t - 12.9) / 0.2) * (1 - putar);
      emberLari.visible = true; emberLari.userData.setAir(0); emberLari.userData.gantung(gantungKanan(), 0, P / 2, -0.1); pegang(joni, "R", emberLari, 0);
      raih(joni, "L", lok(joni, 0.12, 0.95, 0.25), ss((t - 11.0) / 0.35) * (1 - smg), "buka"); if (smg > 0) raih(joni, "L", lok(joni, 0.2, 1.05 + 0.05 * Math.sin(t * 20) * smg, 0.2), smg, "kepal");
      joni.J.dada.rotation.x -= 0.08 * smg; bicara(joni, t); joni.setEkspresiLangsung(t < 12.9 ? "curiga" : "marah");
    } else { lari(t - lariMulai, [JONI_BICARA.x, JONI_BICARA.z], -P / 2); emberLari.userData.setAir(0); semburSumber = null; }
  }
  function ayamPatuk(t) { const a = ayam[0]; a.root.visible = true; a.root.position.set(-2.2, 0, 0.55); a.update(t, { mode: "patuk" }); }
  function ayamKokok(t) { const a = ayam[1]; a.root.visible = true; a.root.position.set(0.6, 0.92, -2.05); a.root.rotation.y = 0.5; a.update(t, { mode: "patuk" }); }
  function aksiNgos(t, asal, arah, t0) {
    tampil(joni); const bung = ss((t - t0) / 0.3), nps = Math.sin(t * 9) * bung, Sd = Gerak.keadaanDiam(t, { lebarDiam: 0.13 });
    Sd.pose.perut = [Sd.pose.perut[0] + 0.55 * bung + nps * 0.04, Sd.pose.perut[1], Sd.pose.perut[2]]; Sd.pose.pinggulP = [0, Sd.pose.pinggulP[1] - 0.06 * bung, 0]; Sd.pose.kepala = [Sd.pose.kepala[0] - 0.4 * bung, 0, 0];
    Gerak.terapkan(joni, Sd, { asal, arah }); for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(joni, s, lok(joni, sx * 0.12, 0.4, 0.2), bung, "buka", lok(joni, sx * 0.8, 0.8, -0.2)); }
    joni.J.dada.rotation.x += nps * 0.05; joni.st.mulutTambah = 0.45 * bung * (0.6 + 0.4 * nps); joni.setEkspresiLangsung("sakit"); keringatSet = { kuat: 1 };
  }
  function aksiPegal(t, asal, arah) {
    tampil(joni); Gerak.diam(joni, t, { asal, arah }); const pj = ss((t - 27.35) / 0.5); const b = joni.posisi("bahuR");
    raih(joni, "L", b.add(v3(0, 0.04 + Math.sin(t * 14) * 0.015, 0.05)), pj, "cubit", lok(joni, 0.4, 0.6, 0.6)); joni.J.kepala.rotation.z += 0.2 * pj; joni.J.bahuR.position.y += 0.02 * pj; joni.setEkspresiLangsung("sakit"); joni.st.mulutTambah = 0.15 + 0.1 * Math.abs(Math.sin(t * 7)); keringatSet = { kuat: 0.7 };
  }
  function aksiNenekDatang(t) {
    tampil(nenek); tampil(joni); const N = v3(3.3, 0, -1.0);
    Gerak.jalanBerhenti(nenek, Math.max(0, t - 32.9), { gaya: "lesu", asal: [N.x - 1.1, N.z - 0.3], arah: 1.3, tBerhenti: 0.9 });
    raih(nenek, "L", lok(nenek, 0.12, 0.85, 0.22), ss((t - 33.6) / 0.4), "buka"); Gerak.menoleh(nenek, t, [{ t0: 32.9, yaw: 0 }, { t0: 33.4, yaw: -0.7 }]);
    bicara(nenek, t); nenek.setEkspresiLangsung("kalem");
    Gerak.diam(joni, t, { asal: [GENTONG.x + 0.3, GENTONG.z - 0.5], arah: -1.0 }); emberLari.visible = true; emberLari.position.set(GENTONG.x + 0.55, 0, GENTONG.z + 0.15); emberLari.rotation.set(0, 0.3, 0); emberLari.userData.bail.rotation.z = 1.2; emberLari.userData.setAir(0);
    joni.setEkspresiLangsung("curiga"); joni.lihat(kepala(nenek));
  }
  const MEJA_K = v3(101.2, 0, -0.85);
  function mejaKerja(t, w) {
    tampil(joni); meja.visible = true; meja.position.copy(MEJA_K); meja.rotation.y = 0; duduk(joni, [101.2, -1.6], 0);
    gaji.visible = true; gaji.position.set(100.98, meja.userData.atas, -0.72); gaji.rotation.set(0, 0, 0); gaji.updateMatrixWorld(true); gaji.userData.setAir(0);
    laptop.visible = true; laptop.position.set(101.38, meja.userData.atas, -0.92); laptop.rotation.y = P; laptop.updateMatrixWorld(true);
    for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(joni, s, lok(joni, sx * 0.15, 0.7, 0.35), 1, "santai", lok(joni, sx * 0.6, 0.5, -0.3)); }
  }
  function uangJatuh(t, t0) { UANG.forEach((u, i) => { const s = t - (t0 + 0.1 + i * 0.1); u.visible = s > 0; if (s > 0) { const dasar = gaji.position.clone().add(v3(0, 0.05 + i * 0.012, 0)); const y = Math.max(dasar.y, gaji.position.y + 0.7 - 2.5 * s * s); u.position.set(dasar.x + Math.sin(s * 9 + i) * 0.04 * (y > dasar.y ? 1 : 0), y, dasar.z + Math.cos(s * 7 + i) * 0.03 * (y > dasar.y ? 1 : 0)); u.rotation.set(Math.sin(s * 8 + i) * 0.5 * (y > dasar.y ? 1 : 0), i * 0.7, 0); } }); }
  function uangDiEmber(t, t0) { const k = ss((t - t0) / 1.6); UANG.forEach((u, i) => { const ada = i < Math.round(10 * (1 - k)); u.visible = true; const p = gaji.position.clone().add(v3(0, 0.05 + i * 0.012, 0)); if (!ada) { const s = (t - t0) - (1 - i / 10) * 1.6; const l = gaji.localToWorld(gaji.userData.lubang[i % 3].p.clone()); p.copy(l).add(v3(Math.sin(i) * s * 0.5, -s * 0.4, 0.2 + s * 0.6)); if (s > 1.2) u.visible = false; } u.position.copy(p); u.rotation.set(ada ? 0 : t * 4 + i, i * 0.7, 0); }); }
  function uangLubang(t, t0) { const u = UANG[0]; u.visible = true; const l = gaji.localToWorld(gaji.userData.lubang[1].p.clone()), n = gaji.userData.lubang[1].n.clone(); const s = cl(t - t0, -1, 3); const k = ss(s / 0.5);
    const sl = Math.max(0, s - 0.5); u.position.copy(l).addScaledVector(n, -0.03 + k * 0.06 + Math.min(sl, 0.4) * 0.12); u.position.x += sl * 0.35; u.position.y -= 1.2 * sl * sl; u.rotation.set(P / 2 - 0.2, Math.atan2(n.x, n.z), s * 2); u.scale.set(0.35 + 0.65 * k, 1, 0.35 + 0.65 * k); }
  function lembur(t) {
    tampil(joni); meja.visible = true; meja.position.copy(MEJA_K); duduk(joni, [101.2, -1.6], 0); laptop.visible = true; laptop.position.set(101.2, meja.userData.atas, -0.95); laptop.rotation.y = P; laptop.updateMatrixWorld(true);
    const hpW = ss((t - 50.6) / 0.3), ketik = 1 - hpW;
    for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1, ph = Math.max(0, Math.sin(t * 26 + (sx > 0 ? 0 : 1.7))); raih(joni, s, laptop.localToWorld(v3(-sx * 0.07, 0.03 + ph * 0.02, 0.0)), ketik, "santai", lok(joni, sx * 0.6, 0.6, -0.3)); }
    if (hpW > 0) hpDiTangan(t, { judul: "Pesanan baru!", isi: "1x Keripik pedas\nRp 15.000", warna: "#2aa86a", jam: "23:47" }, hpW);
    else joni.lihat(laptop.localToWorld(v3(0, 0.1, -0.05)));
    joni.setEkspresiLangsung(hpW > 0.5 ? "senang" : "datar"); joni.st.kedipManual = hpW > 0.5 ? null : 0.35; keringatSet = { kuat: hpW > 0.5 ? 0 : 0.3, dingin: hpW > 0.5 ? 0 : 0.6 };
  }
  let layarHP = "";
  function hpDiTangan(t, layar, w) {
    w = w == null ? ss((t - (layar.saldo ? 60.4 : 50.6)) / 0.3) : w; hp.visible = true; const key = JSON.stringify(layar); if (layarHP !== key) { layarHP = key; hp.userData.setLayar(layar); }
    const pos = lok(joni, -0.05, joni.posisi("kepala").y - joni.root.position.y - 0.08, 0.3); hp.position.copy(pos); hp.lookAt(kepala(joni)); hp.rotateY(P);
    raih(joni, "R", pos.clone().add(v3(0, -0.06, 0)), w, "genggam", lok(joni, -0.6, 0.6, -0.3)); joni.lihat(hp.position.clone());
  }
  function aksiKopi(t) {
    tampil(joni); meja.visible = true; meja.position.set(198.05, 0, 0.15); duduk(joni, [198.05, -0.4], 0);
    const angkat = ss((t - 56.8) / 0.4), seruput = jendela(t, 57.3, 58.6, 0.2), mulut = kepala(joni).add(v3(-0.02, 0.06, 0.26)), mj = v3(197.9, meja.userData.atas, 0.05);
    const pg = mj.clone().add(v3(0, 0.07, 0)).lerp(mulut.clone().add(v3(0, -0.2, 0.04)), angkat); kopi.visible = true; kopi.position.copy(pg).add(v3(0, -0.06, 0)); kopi.rotation.set(-0.25 * seruput, 0, 0.1 * seruput);
    raih(joni, "R", pg.clone().add(v3(-0.02, 0, -0.03)), 1, "genggam", lok(joni, -0.6, 0.6, -0.3)); raih(joni, "L", lok(joni, 0.18, 0.66, 0.4), 1, "santai");
    harga.visible = t > 56.74; const hk = ss((t - 56.74) / 0.2); harga.position.set(198.3, meja.userData.atas + 0.09, 0.2); harga.rotation.set(0, -0.25, 0); harga.scale.setScalar(Math.max(0.001, hk * (1 + Math.sin(hk * P) * 0.3)));
    joni.setEkspresiLangsung(seruput > 0.5 ? "senang" : "kalem"); joni.st.kedipManual = seruput > 0.5 ? 0.85 : null;
  }
  const N_SEL = v3(3.45, 0, -1.05), J_SEL = v3(4.35, 0, -1.0);
  function aksiSelotip(t) {
    tampil(nenek); tampil(joni); Gerak.diam(nenek, t, { asal: [N_SEL.x, N_SEL.z], arah: 0.9 }); Gerak.diam(joni, t, { asal: [J_SEL.x, J_SEL.z], arah: -0.9 });
    const sodor = ss((t - 67.9) / 0.45), terima = ss((t - 69.5) / 0.35), tengah = N_SEL.clone().lerp(J_SEL, 0.5).add(v3(0, 0.9, 0.15));
    const posSel = lok(nenek, -0.05, 0.85, 0.2).lerp(tengah, sodor).lerp(lok(joni, 0.05, 0.85, 0.22), terima);
    selotip.visible = true; selotip.position.copy(posSel).add(v3(0, -0.016, 0)); selotip.rotation.set(P / 2, 0, 0);
    raih(nenek, "R", posSel, sodor * (1 - terima), "genggam", lok(nenek, -0.7, 0.6, -0.3)); raih(nenek, "L", lok(nenek, 0.1, 0.8, 0.2), ss((t - 70.2) / 0.4), "buka");
    raih(joni, "L", posSel.clone().add(v3(-0.04, 0, 0)), ss((t - 69.2) / 0.4), "genggam", lok(joni, 0.7, 0.6, -0.3));
    Gerak.menoleh(nenek, t, [{ t0: 67.6, yaw: 0 }, { t0: 70.9, yaw: 0, pitch: 0.12 }, { t0: 71.4, yaw: 0, pitch: -0.05 }]);
    bicara(nenek, t); nenek.setEkspresiLangsung(t < 70.1 ? "kalem" : "senang"); joni.setEkspresiLangsung(t < 69.5 ? "sedih" : "kalem"); joni.lihat(kepala(nenek));
    emberLari.visible = true; emberLari.position.set(GENTONG.x - 0.62, 0, GENTONG.z + 0.38); emberLari.rotation.set(0, 0.3, 0); emberLari.userData.bail.rotation.z = 1.2;
  }
  function aksiTambal(t) {
    tampil(joni); Gerak.diam(joni, t, { asal: [200.0, -0.45] }); meja.visible = true; meja.position.set(200.0, 0, 0.1); ember.visible = true; ember.position.set(200.05, meja.userData.atas, 0.05); ember.rotation.set(0, -0.9, 0); ember.updateMatrixWorld(true); ember.userData.setAir(0);
    const TT = [73.8, 74.45, 75.55], i = TT.filter((x) => t >= x - 0.35).length - 1, lub = ember.userData.lubang[Math.max(0, i)], nW = lub.n.clone().applyQuaternion(ember.quaternion), tgt = ember.localToWorld(lub.p.clone()).addScaledVector(nW, 0.02);
    const tekan = i >= 0 ? jendela(t, TT[i] - 0.3, TT[i] + (i === 2 ? 0.8 : 0.25), 0.12) : 0;
    raih(joni, "R", tgt.clone().addScaledVector(nW, 0.04 * (1 - tekan)), ss((t - 73.3) / 0.35), "tunjuk", lok(joni, -0.7, 0.5, -0.1)); raih(joni, "L", ember.localToWorld(v3(0, 0.22, -0.14)), ss((t - 73.2) / 0.35), "genggam", lok(joni, 0.6, 0.6, -0.3));
    joni.J.perut.rotation.x += 0.25; joni.J.kepala.rotation.x += 0.2; joni.lihat(tgt); TT.forEach((x, k) => ember.userData.tambal(k, ss((t - x) / (k === 2 ? 0.5 : 0.18)))); joni.setEkspresiLangsung(t < 75.4 ? "curiga" : "kalem");
  }
  function aksiDompet(t) {
    tampil(joni); duduk(joni, [5.4, -1.45], 0);
    const angkat = ss((t - 82.6) / 0.4), buka = ss((t - 83.7) / 0.3), pos = lok(joni, -0.12, 0.6, 0.3).lerp(lok(joni, -0.16, 0.88, 0.38), angkat);
    dompet.visible = true; dompet.position.copy(pos); dompet.rotation.set(0, 0, 0); dompet.userData.buka(buka); dompet.updateMatrixWorld(true);
    raih(joni, "R", pos.clone().add(v3(0.02, 0.03, -0.01)), 1, "genggam", lok(joni, -0.6, 0.6, -0.3)); if (buka > 0) raih(joni, "L", dompet.localToWorld(v3(-0.1, 0.05, 0.02)), buka, "genggam", lok(joni, 0.6, 0.6, -0.3));
    koin.forEach((k, i) => { const s = t - (84.75 + i * 0.22); k.visible = s >= 0; if (s >= 0) { const l = dompet.localToWorld(dompet.userData.lubang.clone()); k.position.set(l.x + i * 0.01, Math.max(0, l.y - 4.9 * s * s), l.z); k.rotation.set(s * 9, 0, s * 6); } });
    joni.setEkspresiLangsung(t < 82.6 ? "senang" : t < 84.9 ? "licik" : "datar"); keringatSet = { dingin: ss((t - 85.0) / 0.3) }; if (t > 82.6) joni.lihat(camera.position.clone());
  }

  // ---------------- overlay: caption per kata + teks hantaman + angka ----------------
  const css = document.createElement("style");
  css.textContent = `.ov{position:fixed;left:0;right:0;pointer-events:none;text-align:center;z-index:20;font-family:Impact,'Arial Black',sans-serif;color:#fff;-webkit-text-stroke:0.09em #111;paint-order:stroke fill;text-shadow:0 0.06em 0 #111}
    .sub{bottom:30%;padding:0 15% 0 7%;font-size:min(9vw,5vh);letter-spacing:.02em}.judul{top:14%;font-size:min(14vw,8vh);color:#ffd21a}.angka{top:22%;font-size:min(16vw,9vh);color:#ff3a2a}
    .rinci{top:12%;font-size:min(7.2vw,4vh);line-height:1.25;text-align:left;left:9%;right:16%}.rinci b{color:#ff3a2a}.rinci .tot{color:#ffd21a;font-size:1.25em}
    .cta{top:9%;font-size:min(10vw,5.6vh);line-height:1.15;color:#ffd21a}.cta small{display:block;font-size:.6em;color:#fff;margin-top:.5em}`;
  document.head.appendChild(css);
  const el = (cls) => { const d = document.createElement("div"); d.className = "ov " + cls; document.body.appendChild(d); return d; };
  const sub = el("sub"), judul = el("judul"), angka = el("angka"), rinci = el("rinci"), cta = el("cta");
  // kelompok caption 1-2 kata (gabungkan potongan "-balik")
  const KATA = []; for (const [w, a, b] of window.KATA_EMBER) { if (/^[-.,]d*/.test(w) && /^[-.]/.test(w) && KATA.length) { const k = KATA[KATA.length - 1]; k[0] += w; k[2] = b; } else KATA.push([w, a, b]); }
  const CAP = []; for (let i = 0; i < KATA.length; ) { const a = KATA[i], b = KATA[i + 1]; const dua = b && a[0].length + b[0].length <= 12 && !/[.,?!]$/.test(a[0]) && b[1] - a[2] < 0.2; CAP.push(dua ? [a[0] + " " + b[0], a[1], b[2]] : a); i += dua ? 2 : 1; }
  CAP.forEach((c, i) => { const n = CAP[i + 1]; c[2] = n ? Math.min(n[1], c[2] + 0.35) : c[2] + 0.4; });
  const JUDUL = [[0.0, 1.55, "GAJI NAIK,<br>KOK HABIS?"], [1.65, 2.8, "10×"], [6.06, 7.0, "KENAPA?"], [22.26, 23.0, "SETENGAH"], [31.92, 32.9, "SAMA AJA"], [37.4, 38.3, "BOCOR!"], [48.36, 49.5, "GAJI NAIK"], [49.84, 50.5, "LEMBUR"], [50.82, 51.9, "SAMPINGAN"], [62.7, 63.6, "SEPELE?"], [79.26, 80.2, "PENUH!"], [84.72, 86, "DI MANA?"]];
  const rp = (n) => n.toLocaleString("id-ID");
  function overlay(t) {
    const c = CAP.find((x) => t >= x[1] && t < x[2]), J = JUDUL.find((j) => t >= j[0] && t < j[1]);
    const ts = c && !J ? c[0].replace(/[.,]$/, "").toUpperCase() : ""; if (sub.dataset.k !== ts) { sub.dataset.k = ts; sub.textContent = ts; }
    if (J) { if (judul.dataset.k !== J[2]) { judul.dataset.k = J[2]; judul.innerHTML = J[2]; } const u = ss((t - J[0]) / 0.12), k = u * (1 - ss((t - (J[1] - 0.15)) / 0.15)); judul.style.opacity = k; judul.style.transform = `scale(${(0.6 + 0.4 * u + Math.sin(u * P) * 0.25).toFixed(3)})`; } else judul.style.opacity = 0;
    // rincian: semua bocor dapat porsi (kopi, ongkir, langganan) -> total sebulan
    if (t >= 66.75 && t < 69.2) { const baris = [[66.8, "KOPI", "Rp 750.000"], [67.05, "ONGKIR", "Rp 300.000"], [67.3, "LANGGANAN", "Rp 89.000"]].filter((b) => t >= b[0]).map((b) => b[1] + " <b>" + b[2] + "</b>"); if (t >= 67.55) baris.push('<span class="tot">TOTAL Rp 1.139.000/BULAN</span>'); const h = baris.join("<br>"); if (rinci.dataset.k !== h) { rinci.dataset.k = h; rinci.innerHTML = h; } rinci.style.opacity = 1 - ss((t - 68.9) / 0.3); } else rinci.style.opacity = 0;
    if (t >= 86.05) { if (!cta.dataset.k) { cta.dataset.k = 1; cta.innerHTML = 'KOMEN DI BAWAH:<br>BOCOR TERBESARMU APA?<small>SIMPAN BUAT CEK PAS GAJIAN</small>'; } const k = ss((t - 86.05) / 0.25); cta.style.opacity = k; cta.style.transform = 'scale(' + (0.7 + 0.3 * k + Math.sin(k * P) * 0.12).toFixed(3) + ')'; } else cta.style.opacity = 0;
    if (t >= 65.6 && t < 66.75) { const v = Math.round(lerp(25000, 750000, ss((t - 65.0) / 1.5)) / 1000) * 1000; angka.textContent = "Rp " + rp(v); const b = t > 66.5 ? 1 + Math.max(0, 0.35 - (t - 66.5)) : 1; angka.style.opacity = 1; angka.style.transform = `scale(${b.toFixed(3)})`; } else angka.style.opacity = 0;
  }

  // ---------------- UPDATE ----------------
  const shotDi = (t) => { let i = 0; SHOT.forEach((s, j) => { if (t >= s.t0) i = j; }); return i; };
  let wSekarang = "", shotAkhir = -1;
  function pose(t) {
    const i = shotDi(t), sh = SHOT[i], t1 = i + 1 < SHOT.length ? SHOT[i + 1].t0 : DUR, u = cl((t - sh.t0) / (t1 - sh.t0), 0, 1);
    for (const k of TOKOH) { const b0 = BAHU0.get(k); k.J.bahuL.position.y = b0[0]; k.J.bahuR.position.y = b0[1]; k.root.visible = false; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; }
    PROPS.forEach((o) => (o.visible = false)); ayam.forEach((a) => (a.root.visible = false)); semburSumber = null; keringatSet = null;
    emberLari.userData.setAir(0.7); ember.userData.setAir(0.7); gentong.userData.setAir(t < 19.6 ? 0.05 : t < 21.0 ? lerp(0.05, 0.5, ss((t - 20.2) / 0.8)) : t < 76.8 ? 0.5 : 0.5);
    for (let k = 0; k < 3; k++) ember.userData.tambal(k, t > 73.8 ? 1 : 0);
    sumur.userData.setTali(0.9); sumur.userData.tali2.visible = true; TALI.forEach((m) => (m.visible = false));
    sh.a(t, u);
    return { i, sh, u };
  }
  function update(t) {
    t = cl(t, 0, DUR - 0.001);
    const { i, sh, u } = pose(t);
    TOKOH.forEach((k, j) => { if (k.root.visible) { SEK[j].update(t, (tt) => { if (shotDi(tt) === i) pose(tt); }); } });
    pose(t); TOKOH.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    // set & suasana
    setJ.grup.visible = sh.set === "J"; setR.grup.visible = sh.set === "R"; studio.visible = sh.set === "S";
    [sumur, gentong, lampu, ...JEJAK, genangan].forEach((o) => (o.visible = sh.set === "J")); [jam, pasak].forEach((o) => (o.visible = sh.set === "R")); kalender.visible = sh.set === "S" && i >= 33 && i <= 34; papanWarung.visible = sh.set === "S" && i === 29;
    JEJAK.forEach((m, k) => (m.visible = sh.set === "J" && (t > 1.4 + k * 0.03 || t > 13.8)));
    const pusat = sh.set === "J" ? v3(0, 0, 0) : sh.set === "R" ? v3(100, 0, 0) : v3(200, 0, 0), wk = sh.w + sh.set;
    if (wk !== wSekarang) { wSekarang = wk; W.set(sh.w, pusat); S.envDariLangit(W.sky); }
    lampu.userData.nyala(sh.w === "subuh" ? 1 : sh.w === "senja" ? 0.5 : 0);
    isi.intensity = sh.set === "J" ? 0 : sh.w === "malam" ? 0.15 : 0.9 * (sh.m === "tegang" ? 0.6 : sh.m === "muram" ? 0.7 : 1); isi.position.copy(pusat).add(v3(1.5, 2.4, 1.5));
    cahayaLayar.intensity = sh.w === "malam" ? 1.6 : 0; cahayaLayar.position.set(101.2, 1.0, -0.75);
    const G = GRADE[sh.m]; R.toneMappingExposure = (sh.w === "malam" ? 1.5 : sh.w === "subuh" ? 1.15 : 1.0) * G.exp;
    setJ.update(t); setR.update(t);
    // semburan air
    if (semburSumber) sembur.update(t, semburSumber.src, semburSumber); else sembur.update(t, [], {});
    keringat.update(t, keringatSet && joni.root.visible ? joni.J.tengkorak : null, keringatSet || {});
    // kamera
    const c = sh.c(u, t);
    camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l);
    const g = Sinematik.genggam(t + i * 3.1, c.gg == null ? 0.3 : c.gg); camera.translateX(g.x * 0.5); camera.translateY(g.y * 0.5); camera.rotateX(g.rx); camera.rotateY(g.ry); camera.rotateZ(g.rz);
    camera.fov = Sinematik.lensa(c.mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera);
    S.P.potong = i !== shotAkhir; shotAkhir = i;
    S.set({ fokus: c.p.distanceTo(c.l), bukaan: 0, dof: 0, mblur: 0, saturasi: G.sat, kontras: G.kon, suhu: G.suhu, vignette: G.vig }); S.render(t); overlay(t);
    document.getElementById("time").textContent = t.toFixed(2) + " · shot " + sh.n;
  }

  // ---------------- pemutar (VO sinkron) ----------------
  const vo = document.getElementById("vo"); let main = false, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => { tm = +seek.value; vo.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.EmberBocor = { update, render: update, DUR, SHOT };
  update(0.8);
})();
