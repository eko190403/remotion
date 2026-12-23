/* ANIMATIC AFTERGLOW — 98 dtk (blok duel atap 52–67 disisipkan; shot lama >=59 tampil +8 dtk), 64+ shot (AFTERGLOW_shotlist.md). Kasar: set + gerak + kamera + VFX, tanpa audio.
   Status dunia (padam, nyala, kabel, soket, klinik, waktu hujan) dihitung dari waktu global -> kesinambungan antar shot. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, A = Afterglow, GA = GerakAksi, X = VfxAfterglow, KA = KilasAfterglow, L = Sinematik.lensa;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.05, 2000); scene.add(camera);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } addEventListener("resize", ukur); ukur();

  // ---------- set ----------
  const KT = SetKota.buat(scene, { seed: 11 }); KT.hemi.intensity = 1.25; KT.bulan.intensity = 1.35;   /* kota padam tetap terbaca (diset sebelum SetKantor menyimpan nilai) */
  const KN = SetKantor.buat(scene, KT), KL = SetKlinik.buat(scene, KT), KB = KA.buat(scene);
  const S = Sinematik(R, scene, camera, { bloom: 0.85, ambang: 0.9, ghost: 0, dof: 0, ao: 0, mblur: 0, vignette: 0.3, grain: 0.025, aberasi: 0, kontras: 1.06, saturasi: 1.15 });
  const PL = KA.pelukis(R);
  // kabel tempat Garda bergelantung (#33): di fasad bawah jembatan
  const kabelG = new T3.Mesh(new T3.CylinderGeometry(0.025, 0.025, 14, 8), new T3.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.5, metalness: 0.5 })); kabelG.rotation.z = P / 2; kabelG.position.set(0, 25.6, -79.5); scene.add(kabelG);
  const KABEL_GANTUNG = new V(0, 25.6, -79.5);

  // ---------- tokoh ----------
  const sena = A.buat("sena"), garda = A.buat("garda"), nala = A.buat("nala"); scene.add(sena.root, garda.root, nala.root);
  const gMuda = A.buat("garda"), anak = KA.anak(); scene.add(gMuda.root, anak.root); const jas = KA.pasangJas(gMuda);
  A.sarungTangan(garda, "R", true, 0); A.sarungTangan(garda, "L", true, 0);
  const SEMUA_TOKOH = [sena, garda, nala, gMuda, anak];
  const K = A.kapsul(); scene.add(K.grup);
  // sarung tangan tua (prop) dengan setengah lambang emas
  const tuaG = new T3.Group(); scene.add(tuaG);
  { const kulit = new T3.Mesh(new T3.BoxGeometry(0.11, 0.035, 0.2), new T3.MeshStandardMaterial({ color: 0x4a3018, roughness: 0.8 })); tuaG.add(kulit);
    const lb = X.lambang({ ukuran: 0.09 }); lb.grup.children[1].visible = false; lb.grup.rotation.x = -P / 2; lb.grup.position.set(0.02, 0.02, 0); lb.update(0, { gabung: 0, nyala: 0.7 }); lb.grup.children[0].position.x = 0; tuaG.add(lb.grup); }

  // ---------- VFX ----------
  const pitaKapsul = X.pita(scene, { warna: X.EMAS, lebar: 0.07, durasi: 0.6 }), pitaS = X.pita(scene, { warna: X.EMAS, lebar: 0.35, durasi: 1.4 }), pitaG = X.pita(scene, { warna: X.UNGU, lebar: 0.35, durasi: 1.4 });
  const pitaTL = X.pita(scene, { warna: X.EMAS, lebar: 0.05, durasi: 0.22 }), pitaTR = X.pita(scene, { warna: X.EMAS, lebar: 0.05, durasi: 0.22 }), pitaGR = X.pita(scene, { warna: X.UNGU, lebar: 0.05, durasi: 0.22 });
  const kejut = X.kejut(scene, { warna: X.UNGU, jari: 5, dur: 1.4 }), kejutE = X.kejut(scene, { warna: X.EMAS, jari: 4, dur: 1.2 });
  const kaca = X.kaca(scene, { n: 200 }), uap = X.uap(scene, {}), percik = X.percik(scene, { n: 160 });
  // efek bertekstur unduhan (CC0): ledakan flipbook & tebasan benturan
  const ledakU = X.ledak(scene, { jenis: "ledakUngu", ukuran: 0.75, dur: 0.8 }), ledakD = X.ledak(scene, { jenis: "datarUngu", ukuran: 1.8, dur: 0.7 });
  const ledakB = X.ledak(scene, { jenis: "kejutUngu", ukuran: 5, dur: 1.1 }), ledakE = X.ledak(scene, { jenis: "ledakEmas", ukuran: 0.9, dur: 0.6, terang: 1.3 }), hantam = X.hantam(scene, { ukuran: 1.2 });
  const lambang = X.lambang({ ukuran: 0.28 }); scene.add(lambang.grup);
  const intiG = new T3.Group(); scene.add(intiG); const inti = X.inti(intiG, { r: 0.13 });
  const teks = X.teks(camera), judul = X.teks(camera), layar = EfekAksi.layar();
  // HUD celah visor (POV Garda)
  const visor = (() => { const c = document.createElement("canvas"); c.width = 540; c.height = 960; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 540, 960); x.globalCompositeOperation = "destination-out";
    x.beginPath(); x.moveTo(30, 380); x.lineTo(250, 470); x.lineTo(270, 500); x.lineTo(290, 470); x.lineTo(510, 380); x.lineTo(500, 560); x.lineTo(290, 600); x.lineTo(270, 640); x.lineTo(250, 600); x.lineTo(40, 560); x.closePath(); x.filter = "blur(8px)"; x.fill();
    const m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 998; m.frustumCulled = false; camera.add(m); return m; })();

  const suar = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,240,190,1)"); g.addColorStop(0.25, "rgba(255,190,80,.7)"); g.addColorStop(1, "rgba(255,150,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(c), blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(sp); return sp; })();
  const sulamP = X.lambang({ ukuran: 0.075 }); sulamP.grup.children[0].visible = false; scene.add(sulamP.grup);   // setengah PUTIH (Garda)
  const sulamE = X.lambang({ ukuran: 0.075 }); sulamE.grup.children[1].visible = false; scene.add(sulamE.grup);   // setengah EMAS (Sena)
  function sulam(lb, k, s, t, besar) { const tl = k.J["tangan" + s].getObjectByName("telapak" + s); tl.updateWorldMatrix(true, false); const q = new T3.Quaternion(); tl.getWorldQuaternion(q);
    const n = new V(0, 0, -1).applyQuaternion(q), p = tl.localToWorld(new V(0, -0.045, -0.032)); lb.grup.visible = true; lb.grup.scale.setScalar(besar || 1); lb.grup.position.copy(p).addScaledVector(n, 0.01); lb.grup.lookAt(p.clone().add(n)); lb.update(t, { gabung: 0.9, nyala: 1.3 }); }
  // cahaya tepi ungu untuk Garda (baju hitam di kota padam)
  [[-0.55, 1.5, -0.6], [0.55, 1.1, -0.6]].forEach((a) => { const l = new T3.PointLight(0xa060ff, 2.2, 2.6, 2); l.position.set(a[0], a[1], a[2]); garda.root.add(l); });
  // sobekan lengan baju biru anak, hangus (lukisan 3: anak hilang)
  const sobek = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#0f3fe0"; x.beginPath(); x.moveTo(4, 10); for (let i = 0; i <= 12; i++) x.lineTo(10 * i + 4, 6 + (i % 2) * 7); x.lineTo(124, 54);
    for (let i = 12; i >= 0; i--) x.lineTo(10 * i + 4, 56 - (i % 3) * 6); x.closePath(); x.fill(); x.globalCompositeOperation = "source-atop"; const g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "rgba(20,10,5,.95)"); g.addColorStop(0.35, "rgba(20,10,5,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 64);
    const m = new T3.Mesh(new T3.PlaneGeometry(0.16, 0.08), new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(c), transparent: true, alphaTest: 0.3, roughness: 0.9, emissive: 0x0a2a90, emissiveIntensity: 0.6, side: T3.DoubleSide })); m.rotation.set(-P / 2, 0, 0.35); m.scale.setScalar(1.5); m.position.set(0.74, 0.012, 0.86); KB.grup.add(m); return m; })();
  const kunci = new T3.PointLight(0xffffff, 0, 3, 2); kunci.position.set(0.25, 0.15, 0.1); camera.add(kunci);
  // ---------- bantu ----------
  const ray = new T3.Raycaster(), _lt = {};
  function lantai(x, z, yAtas) { const key = x.toFixed(1) + "," + z.toFixed(1) + "," + (yAtas || 60); if (_lt[key] != null) return _lt[key];
    ray.set(new V(x, yAtas || 60, z), new V(0, -1, 0)); ray.far = 80; const vis = SEMUA_TOKOH.map((k) => k.root.visible); SEMUA_TOKOH.forEach((k) => (k.root.visible = false));
    const h = ray.intersectObjects([KT.grup, KN.grup], true).find((i) => i.object.visible && !(i.object.material && i.object.material.transparent)); SEMUA_TOKOH.forEach((k, i) => (k.root.visible = vis[i]));
    return (_lt[key] = h ? h.point.y : 0); }
  const naik = (k, y) => { k.root.position.y += y; k.root.updateMatrixWorld(true); };
  function gerak(k, g, u, o, dasar) { k.root.visible = true; if (Array.isArray(g)) GA.rangkai(k, g, u, o); else if (g === "lari") { GA.lari(k, u, o); k.tangan("L", "kepal"); k.tangan("R", k === sena ? "genggam" : "kepal"); k.setEkspresiLangsung(A.EKS.tekad); } else GA.main(k, g, u, o); naik(k, dasar || 0); }
  function diam(k, x, y, z, yaw, pose, eks) { k.root.visible = true; if (pose) k.pose(Object.assign({}, A.POSE[pose] || pose)); else Gerak.diam(k, 0.3, { asal: [0, 0] }); k.root.position.set(x, 0, z); k.root.rotation.set(0, yaw || 0, 0); k.root.updateMatrixWorld(true);
    k.root.position.y = y - Gerak.titikTerendah(k); k.root.updateMatrixWorld(true); if (eks) k.setEkspresiLangsung(A.EKS[eks]); }
  function kam(p, l, mm, roll) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(l); if (roll) camera.rotateZ(roll); camera.fov = L(mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  // kamera di depan wajah: d jarak, dy naik, sd geser samping (+ = kiri tokoh)
  function wajahKam(k, d, dy, sd, mm, lihatDy) { const h = k.posisi("kepala").add(new V(0, 0.06, 0)), q = new T3.Quaternion(); k.J.kepala.getWorldQuaternion(q); const f = new V(0, 0, 1).applyQuaternion(q).setY(0).normalize(), s = new V(f.z, 0, -f.x);
    kam(h.clone().addScaledVector(f, d).addScaledVector(s, sd || 0).add(new V(0, dy || 0, 0)), h.clone().add(new V(0, lihatDy || 0, 0)), mm); }
  const depanK = (k) => new V(Math.sin(k.root.rotation.y), 0, Math.cos(k.root.rotation.y));
  const v3 = (a) => new V(a[0], a[1], a[2]), mix3 = (a, b, w) => v3(a).lerp(v3(b), w);
  const kapsulDi = (p, rot) => { K.grup.visible = true; K.grup.position.copy(p); if (rot) K.grup.rotation.set(rot[0], rot[1], rot[2]); };
  const kapsulTangan = (k, s) => { const tl = k.J["tangan" + (s || "R")].getObjectByName("telapak" + (s || "R")); tl.updateWorldMatrix(true, false); K.grup.visible = true; K.grup.position.copy(tl.localToWorld(new V(0, -0.075, 0.045))); const q = new T3.Quaternion(); tl.getWorldQuaternion(q); K.grup.quaternion.copy(q).multiply(new T3.Quaternion().setFromEuler(new T3.Euler(0, 0, P / 2))); };
  const nalaSiap = (daya) => {
    nala.root.visible = true;
    nala.pose({ pinggulP: [0, 0, 0], perut: [0, 0, 0], dada: [0, 0, 0], leher: [0, 0, 0], kepala: [0.05, 0, -0.45], pahaL: [0, 0, 0.04], pahaR: [0, 0, -0.04], lututL: [0.08, 0, 0], lututR: [0.05, 0, 0], kakiL: [0.6, 0, 0.1], kakiR: [0.6, 0, -0.1] });
    KL.baringkan(nala); KL.selimutkan(nala, nala.posisi("dada").z + 0.035); const X0 = KL.titik.ranjang.x;
    KL.lengan(nala, "L", [X0 + 0.15, -93.85], [X0 + 0.165, -93.99], { rTangan: 0.03 }); KL.lengan(nala, "R", [X0 - 0.15, -93.85], [X0 - 0.165, -93.99], { rTangan: 0.03 }); KL.tekan(nala);
    nala.tangan("R", { jari: [0.15, 0.2, 0.26, 0.32], jempol: 0.2, sebar: 0.2 }); nala.tangan("L", daya < 0.3 ? { jari: [0.72, 0.78, 0.82, 0.86], jempol: 0.55, sebar: 0 } : { jari: [0.12, 0.18, 0.24, 0.3], jempol: 0.15, sebar: 0.25 });
    nala.setEkspresiLangsung(A.EKS.tidur); nala.update(0, 1 / 30); return nala.posisi("tanganL"); };
  // kilas balik (gardu di titik asal, di dalam gedung hook)
  const MEMBUNGKUK = { pinggulP: [0, 0, 0], pinggul: [0.12, 0, 0], perut: [0.3, 0, 0], dada: [0.22, 0, 0], leher: [0.02, 0, 0], kepala: [0.15, 0, 0], pahaL: [-0.45, 0, 0.12], lututL: [0.55, 0, 0], kakiL: [-0.1, 0, 0], pahaR: [0.3, 0, -0.1], lututR: [0.3, 0, 0], kakiR: [0.05, 0, 0] };
  const ANAK = { pinggulP: [0, 0, 0], perut: [0.06, 0, 0], dada: [0.04, 0, 0], kepala: [0.05, -0.35, 0], pahaL: [-0.12, 0, 0.05], lututL: [0.2, 0, 0], pahaR: [0.1, 0, -0.04], lututR: [0.08, 0, 0], lenganL: [0.25, 0, 0.35], sikuL: [-0.9, 0, 0] };
  function kilasSiap(t, panik) {
    diam(gMuda, 0.74, 0, 0.02, -P / 2, MEMBUNGKUK); A.lepasTopeng(gMuda); A.sarungTangan(gMuda, "R", true, 0); A.sarungTangan(gMuda, "L", true, 0); A.dial(gMuda, 1, 1);
    gMuda.ik("tanganR", new V(0.13, 0.99, -0.1), new V(0.55, 0.65, -0.6)); gMuda.ik("tanganL", new V(0.13, 0.99, 0.1), new V(0.55, 0.65, 0.6)); gMuda.tangan("R", "buka"); gMuda.tangan("L", "buka");
    gMuda.setEkspresiLangsung(panik ? A.EKS.tegang : A.EKS.tekad); gMuda.lihat(panik ? new V(-0.4, 0.95, -0.05) : KB.titik.inti); gMuda.update(t, 1 / 30); gMuda.root.updateMatrixWorld(true); jas.userData.tegakkan();
    diam(anak, 1.0, 0, 0.42, -P / 2 - 0.75, ANAK); anak.update(t, 1 / 30); anak.root.updateMatrixWorld(true);
    const bahuA = anak.posisi("bahuR"), raih = bahuA.clone().add(new V(-0.12, -0.24, 0)); let hem = null; for (let s = -1; s <= 0.001; s += 0.1) for (let n = 0; n <= 0.2; n += 0.04) { const q = jas.userData.ujung(s, n); if (!hem || q.distanceTo(raih) < hem.distanceTo(raih)) hem = q; }
    hem.add(new V(0.03, 0, 0.035)); anak.ik("tanganR", hem, hem.clone().add(new V(0.3, -0.3, 0.2))); anak.tangan("R", { jari: [0.85, 0.9, 0.92, 0.95], jempol: 0.7, sebar: 0 }); anak.setEkspresiLangsung(A.EKS.tegang); anak.lihat(KB.titik.inti); anak.update(t, 1 / 30);
  }

  // ---------- status dunia dari waktu global ----------
  const W = EfekAksi.waktu([[0, 1], [24.95, 1], [25.05, 0.2], [26.55, 0.2], [26.65, 1], [32.95, 1], [33.05, 0], [34.95, 0], [35.05, 1], [38.95, 1], [39.05, 0.25], [40.95, 0.25], [41.05, 1], [57.65, 1], [57.75, 0.4], [58.95, 0.4], [59.05, 1]]);
  function dunia(t) {
    const padamR = t < 4.3 ? 14 + t * 5.4 : Math.min(500, 37 + (t - 4.3) * 140);
    const nyalaR = t < 78.4 ? -10 : (t - 78.4) * 160;
    const klinik = t < 69.6 ? 1 : t < 71 ? lerp(1, 0.12, (t - 69.6) / 1.4) : t < 80 ? 0.12 : 1;
    const kabel = t < 77 ? 0 : cl((t - 77) / 1.4, 0, 1), soket = t < 62 ? 0 : t < 63.5 ? (t - 62) / 1.5 : t < 82 ? 1 : t < 84 ? 1 - (t - 82) / 2 : 0;
    return { padamR, nyalaR, klinik, kabel, soket, cahayaKota: t > 4.3 && t < 79 ? 0.25 : 1, tau: W.tau(t) };
  }

  // ---------- titik penting ----------
  const Y_HOOK = 30.12, Y_PIPA = 30.62, Y_JURANG = 29.12, Y_MENARA = 33.12, Y_KANTOR = 29.0;
  const SOKET = KT.titik.soket.clone(), REK = KT.reklame;   // pusat inti soket
  KT.grup.updateMatrixWorld(true); const pRek = REK.localToWorld(new V(0.8, 4.55, 0.1));
  const YAW_REK = REK.rotation ? REK.rotation.y : 0;

  // ======================= DAFTAR SHOT =======================
  // tiap shot: [t0, t1, nama, fungsi(u, w, t) -> { lukis, putih, kn, kl, hujanUngu, cahaya }]
  const SH = [];
  const shot = (t0, t1, n, f) => SH.push({ t0, t1, n, f });

  // ---- 1. HOOK ----
  shot(0, 2.2, "#1 Sena lari, padam mengejar", (u, w, t) => { const o = { asal: [0.5, 1.62], arah: P }; gerak(sena, "lari", t + 0.4, o, Y_HOOK); kapsulTangan(sena); pitaKapsul.update(t, K.grup.position, camera);
    const r = sena.root.position; kam(new V(r.x + 0.9, r.y + 1.25, r.z - 3.4 - u * 0.8), new V(r.x, r.y + 0.95, r.z), 28); teks.update(t, 0.25, "Bisa meledak.", { dur: 1.7 }); return {}; });
  shot(2.2, 3.0, "#2 CU kaki & genangan", (u, w, t) => { gerak(sena, "lari", t + 0.4, { asal: [0.5, 1.62], arah: P }, Y_HOOK); kapsulTangan(sena); const r = sena.root.position;
    kam(new V(r.x + 1.3, Y_HOOK + 0.22, r.z - 0.3), new V(r.x, Y_HOOK + 0.25, r.z - 0.2), 35); teks.update(t, 2.2, "Atau selamatkan" + String.fromCharCode(10) + "adikku.", { dur: 0.8, y: 0.22 }); return {}; });
  shot(3.0, 4.3, "#3 Meluncur berhenti, gelombang lewat", (u, w, t) => { gerak(sena, "meluncur", u + 0.1, { asal: [0.5, -8.8], arah: P }, Y_HOOK); kapsulTangan(sena); const r = sena.root.position;
    kam(new V(r.x + 5.2, Y_HOOK + 1.0, -11.2), new V(r.x, Y_HOOK + 0.6, -11.6), 32); return { hujanUngu: u > 0.4 && u < 0.8 }; });
  shot(4.3, 5.3, "#4 MCU wajah diterangi kapsul", (u, w, t) => { diam(sena, 0.5, Y_HOOK, -12.8, P, null, "terengah"); sena.ik("tanganR", sena.posisi("dada").add(new V(-0.05, -0.05, -0.28)), sena.posisi("dada").add(new V(-0.4, -0.5, 0.2))); sena.tangan("R", "genggam");
    sena.update(t, 1 / 30); kapsulTangan(sena); A.gelang(sena, "Adik|9%"); wajahKam(sena, 0.78 - u * 0.12, -0.12, 0.18, 50, -0.08); return {}; });
  shot(5.3, 6.4, "#5 KLINIK: tangan berbenang merah, monitor 9%", (u, w, t) => { const tg = nalaSiap(0.8); kam(tg.clone().add(new V(0.42, 0.4, 0.36)), tg.clone().add(new V(0.02, -0.02, -0.03)), 58); return { kl: { daya: 0.8, teks: "9%" } }; });
  shot(6.4, 7.2, "#6 ECU tas: setengah lambang emas menyembul", (u, w, t) => { diam(sena, 0.5, Y_HOOK, -12.8, P); A.tas(sena, true); sena.update(t, 1 / 30); const tas = sena.root.getObjectByName("tas"); tas.updateWorldMatrix(true, false); const p = tas.localToWorld(new V(0, 0.12, -0.06));
    tuaG.visible = true; tuaG.position.copy(p).add(new V(0, 0.03, 0)); tuaG.rotation.set(0.5, sena.root.rotation.y, 0); kam(p.clone().add(new V(0.18, 0.12, 0.34 - u * 0.08)), p, 60); return {}; });
  shot(7.2, 8.0, "#7 Over-shoulder ke menara", (u, w, t) => { diam(sena, 0.5, Y_HOOK, -12.8, P); A.tas(sena, true); sena.update(t, 1 / 30); const h = sena.posisi("kepala"); kam(h.clone().add(new V(0.16, 0.02, 0.95 - u * 0.2)), new V(-2, 35, -104), 35); return {}; });

  // ---- 2. PEMBURU ----
  shot(8.0, 9.0, "#8 Crane: riak ungu ke reklame", (u, w, t) => { kam(mix3([-14, 8, 10], [-16, 38, 6], ss(w)), mix3([-24, 4, -2], [-25, 41, -6], ss(w)), 24); return { hujanUngu: true }; });
  shot(9.0, 10.0, "#9 Garda low-angle, kepalan di papan", (u, w, t) => { gerak(garda, "hantamEMP", 1.0 + u * 0.3, { asal: [pRek.x, pRek.z], arah: YAW_REK }, pRek.y); A.dial(garda, 0, 1); A.topeng(garda, false); garda.update(t, 1 / 30); kejut.update(0.15 + u * 0.9, garda.posisi("tanganR"), pRek.y - 6, 0.25); ledakU.update(0.05 + u * 0.9, garda.posisi("tanganR"));
    const r = garda.root.position, h = garda.posisi("kepala"), f = depanK(garda); kam(r.clone().addScaledVector(f, 2.1 - u * 0.25).add(new V(f.z * 0.75, 0.12, -f.x * 0.75)), h.clone().add(new V(0, 0.1, 0)), 26); return { hujanUngu: u < 0.5 }; });
  shot(10.0, 11.0, "#10 POV visor: kota hitam, satu titik emas", (u, w, t) => { kapsulDi(new V(0.5, Y_HOOK + 1.0, -12.8)); K.update(t, { lampu: 1.5, nyala: 1 }); suar.visible = true; suar.position.set(0.5, Y_HOOK + 1.0, -12.8); suar.scale.setScalar(1.4 + 0.3 * Math.sin(t * 9)); kam(pRek.clone().add(new V(0, 1.55, 0)), new V(0.5, Y_HOOK + 1, -12.8), 85); visor.visible = true;
    const d = 0.5, h = 2 * d * Math.tan(camera.fov * P / 360); visor.position.set(0, 0, -d); visor.scale.set(h * camera.aspect, h, 1); return {}; });
  shot(11.0, 12.0, "#11 Garda menoleh & mengunci", (u, w, t) => { gerak(garda, "menoleh", u, { asal: [pRek.x, pRek.z], arah: YAW_REK + P - 0.8 }, pRek.y); A.dial(garda, 0, 0.8); wajahKam(garda, 1.0, -0.1, 0.25, 50); return {}; });
  const lukis = (C) => (u, w, t) => { kilasSiap(t, C.panik); KB.update(t, { intiBesar: C.besar ? C.besar(w) : 0, intiKacau: C.kacau ? C.kacau(w) : 0, jasHangus: !!C.kosong }); KB.inti.visible = !C.kosong; sobek.visible = !!C.kosong; if (C.kosong) gMuda.root.visible = anak.root.visible = false;
    let p, l; if (C.cam) [p, l] = C.cam(w); else { p = mix3(C.p, C.p1 || C.p, ss(w)); l = mix3(C.l, C.l1 || C.l, ss(w)); } kam(p, l, C.mm); return { lukis: true, putih: C.putih ? C.putih(w) : 0 }; };
  const camWajah = () => { const h = gMuda.posisi("kepala").add(new V(0, 0.07, 0)); return [h.clone().add(new V(-0.78, -0.24, 0.45)), h.clone().add(new V(-0.08, -0.06, 0))]; };
  const camAnak = () => { const h = anak.posisi("kepala").add(new V(0, 0.02, 0)); return [h.clone().add(new V(-0.75, 0.12, 0.55)), h.clone().add(new V(0, -0.12, 0))]; };
  const camTangan = () => { const h = anak.posisi("tanganR"); return [h.clone().add(new V(-0.16, 0.1, 0.52)), h.clone().add(new V(0, 0.02, 0))]; };
  shot(12.0, 13.2, "#12 Lukisan 1: menangkup inti putih", lukis({ p: [-1.45, 1.3, 2.15], p1: [-1.3, 1.28, 1.9], l: [0.45, 0.85, 0.08], mm: 30 }));
  shot(13.2, 14.0, "#13 Lukisan 2: tangan kecil di ujung jas", lukis({ cam: camTangan, mm: 55 }));
  shot(14.0, 16.0, "#14 Pan: soket emas kosong -> wajah -> anak", lukis({ panik: true, besar: (w) => 0.4 + w * 0.5, kacau: (w) => 0.5 + w * 0.5, mm: 50, cam: (w) => { const a = [v3([-0.85, 1.12, 0.62]), v3([-0.1, 0.95, 0])], b = camWajah(), c = camAnak();
    if (w < 0.5) { const k = ss(w / 0.5); return [a[0].clone().lerp(b[0], k), a[1].clone().lerp(b[1], k)]; } const k = ss((w - 0.5) / 0.5); return [b[0].clone().lerp(c[0], k), b[1].clone().lerp(c[1], k)]; } }));
  shot(16.0, 17.0, "#15 Layar memutih (wajah anak tertelan cahaya)", lukis({ panik: true, besar: () => 1, kacau: () => 1, cam: camAnak, mm: 50, putih: (w) => ss(w * 1.4) }));
  shot(17.0, 17.6, "#16 Lukisan 3: jas hangus", lukis({ kosong: true, p: [0.45, 0.55, 1.45], l: [0.92, 0.02, 0.72], mm: 40 }));
  shot(17.6, 18.0, "#17 ECU celah topeng (match cut)", (u, w, t) => { diam(garda, pRek.x, pRek.y, pRek.z, YAW_REK + P, "kudaKuda", "dingin"); A.dial(garda, 0, 0.8); garda.update(t, 1 / 30); wajahKam(garda, 0.55, 0.06, 0.16, 55, 0.08); return { kunci: [0xffd8c0, 4] }; });

  // ---- 3. KEJAR ----
  shot(18.0, 19.2, "#18 Sena berbalik lari", (u, w, t) => { gerak(sena, [{ g: "balikLari" }, { g: "lari", dur: 2 }], u, { asal: [0.5, -6], arah: P }, Y_HOOK); kapsulTangan(sena); pitaKapsul.update(t, K.grup.position, camera);
    const r = sena.root.position; kam(new V(r.x + 2.4, Y_HOOK + 1.3, r.z + 1.2), new V(r.x, Y_HOOK + 1.0, r.z - 0.3 * u), 32); return {}; });
  shot(19.2, 20.0, "#19 Garda mendarat di belakang", (u, w, t) => { gerak(garda, "lompatJauh", 0.95 + u, { asal: [0.6, 1.0], arah: P }, Y_HOOK); A.dial(garda, 0, 1); if (u > 0.24) { percik.ledak(new V(0.6, Y_HOOK + 0.05, -2.75), new V(0, 1, 0), { kuat: 0.5, sebar: 1.4, warna: [X.UNGU] }); percik.update(u - 0.24, camera); ledakD.update(u - 0.24, new V(0.6, Y_HOOK + 0.25, -2.75)); }
    kam(new V(3.2, Y_HOOK + 0.7, -6.5), new V(0.6, Y_HOOK + 0.8, -2.5), 28); return {}; });
  shot(20.0, 21.5, "#20 Top-down: pita emas & ungu berkejaran", (u, w, t) => { gerak(sena, "lari", 1 + u, { asal: [0.5, -4], arah: P }, Y_HOOK); kapsulTangan(sena); gerak(garda, "lari", 1.3 + u, { asal: [0.2, -0.6], arah: P, berat: 1.15 }, Y_HOOK);
    pitaS.update(t, sena.posisi("dada"), camera); pitaG.update(t, garda.posisi("dada"), camera); const m = sena.root.position.clone().lerp(garda.root.position, 0.5); kam(new V(m.x + 1.5, Y_HOOK + 11 - u * 2, m.z - 2.5), new V(m.x, Y_HOOK, m.z), 30); return {}; });
  shot(21.5, 23.0, "#21 Meluncur di bawah pipa", (u, w, t) => { gerak(sena, "meluncur", u * 1.1, { asal: [1.0, -27.6], arah: P }, Y_PIPA); kapsulTangan(sena); const r = sena.root.position; kam(new V(r.x + 3.4, Y_PIPA + 0.55, r.z + 0.4), new V(r.x, Y_PIPA + 0.6, r.z), 28); return {}; });
  shot(23.0, 24.0, "#22 Garda meninju pipa, uap ungu", (u, w, t) => { gerak(garda, "kombo", u * 0.9, { asal: [1.0, -29.45], arah: P }, Y_PIPA); A.dial(garda, 0, 1); const retak = new V(1.0, Y_PIPA + 1.2, -30.17);
    uap.update(t, retak, new V(0.9, 0.55, 0.35), u > 0.1 ? 1 : 0); hantam.update(u - 0.11, retak, { warna: X.UNGU, seed: 5 });
    const sh = u > 0.1 && u < 0.4 ? (0.4 - u) * 0.06 : 0; kam(new V(2.5 + Math.sin(t * 70) * sh, Y_PIPA + 1.95, -32.9), new V(1.0, Y_PIPA + 1.3, -29.9), 30); return {}; });
  const lompat = (u, asal, dasar) => { gerak(sena, "lompatJauh", u, { asal, arah: P }, dasar); const r = sena.root.position, dz = asal[1] - r.z; r.z = asal[1] - dz * 2.3; const s = cl((u - 0.2) / 0.98, 0, 1); r.y += 1.6 * 4 * s * (1 - s); sena.root.updateMatrixWorld(true); };
  shot(24.0, 25.0, "#23 Tolakan di tepi jurang", (u, w, t) => { lompat(u * 0.6, [0.5, -40.2], Y_PIPA); kapsulTangan(sena); const r = sena.root.position; kam(new V(r.x + 1.4, Y_PIPA + 0.3, r.z - 3.2), r.clone().add(new V(0, 1.1, 0)), 24); return {}; });
  shot(25.0, 26.6, "#24 Menukik ke jurang, slow-mo 0.2x", (u, w, t) => { lompat(0.6 + u * 0.2 * 0.6, [0.5, -40.2], Y_PIPA); kapsulTangan(sena); A.gelang(sena, "Adik|5%"); const r = sena.root.position;
    const a = [r.x + 3, r.y - 6, r.z - 2], b = [r.x + 1.6, r.y + 0.6, r.z + 1.4]; kam(mix3(a, b, ss(w)), r.clone().add(new V(0, 0.9 - (1 - ss(w)) * 3, -2 * (1 - ss(w)))), 20); return {}; });
  const Y_JEMB = lantai(0, -75, 40);
  shot(26.6, 28.2, "#25 Mendarat berguling di jembatan kaca", (u, w, t) => { gerak(sena, [{ g: "mendaratGuling" }, { g: "lari", dur: 2 }], u * 0.85, { asal: [0.3, -72.6], arah: P, campur: 0.35 }, Y_JEMB); kapsulTangan(sena);
    kaca.ledak(new V(0.3, Y_JEMB + 2.55, -72.9), new V(0, -1, -0.45), { lebar: 2.6, tinggi: 1.6, kuat: 0.45, lantai: Y_JEMB + 0.02 }); kaca.update(0.08 + u * 0.8);
    const r = sena.root.position; kam(new V(r.x + 1.6, Y_JEMB + 0.6, r.z - 3.0), r.clone().add(new V(0, 0.6, 0)), 28); return {}; });
  shot(28.2, 30.0, "#26 Garda menghadang di ujung B (high-angle)", (u, w, t) => { gerak(garda, "lompatJauh", 0.95 + u * 0.9, { asal: [0.2, -84.6], arah: 0 }, Y_JEMB); A.dial(garda, 0, 1); diam(sena, 0.3, Y_JEMB, -77.6, P, "kudaKuda", "tegang"); sena.update(t, 1 / 30); kapsulTangan(sena);
    kam(new V(2.0, Y_JEMB + 5.0, -73.6), new V(0.3, Y_JEMB + 0.5, -78.6), 28); return {}; });

  // ---- 4. DUEL PERTAMA ----
  const TENGAH = new V(0.3, 0, -78.2);
  const rebut = (u, beku) => { const c = new V(TENGAH.x + 0.04 * Math.sin(u * 4) * (beku ? 0 : 1), Y_JEMB + 1.02, TENGAH.z + 0.03 * Math.sin(u * 3.1) * (beku ? 0 : 1));
    gerak(sena, "rebutKapsul", u, { asal: [TENGAH.x, TENGAH.z + 0.44], arah: P, benda: c.clone().setY(c.y - Y_JEMB) }, Y_JEMB); gerak(garda, "rebutKapsul", u + 0.4, { asal: [TENGAH.x, TENGAH.z - 0.44], arah: 0, benda: c.clone().setY(c.y - Y_JEMB) }, Y_JEMB);
    kapsulDi(c, [0, 0, 0]); A.dial(garda, 0, 1); return c; };
  shot(30.0, 31.5, "#27 Saling mencengkeram kapsul", (u, w, t) => { const c = rebut(u); kam(c.clone().add(new V(2.3, 0.15, 0)), c.clone().add(new V(0, 0.05, 0)), 40); return {}; });
  shot(31.5, 33.0, "#28 CU tangan di kapsul", (u, w, t) => { const c = rebut(u + 1.5); K.update(t, { lampu: 1.6, nyala: 1, retak: 0.2 }); kam(c.clone().add(new V(0.55 - u * 0.08, 0.12, 0.2)), c, 65); return {}; });
  shot(33.0, 35.0, "#29 Waktu membeku: orbit 180, topeng retak", (u, w, t) => { const c = rebut(3.0, true); if (u > 0.8) A.topeng(garda, true); kejut.update(0.75 + u * 0.05, c.clone(), Y_JEMB);
    const a = P * 0.5 + ss(w) * P; kam(c.clone().add(new V(Math.sin(a) * 2.6, 0.35, Math.cos(a) * 2.6)), c, 28); return {}; });
  shot(35.0, 36.0, "#30 ECU tangan Garda: setengah lambang putih", (u, w, t) => { const c = rebut(3.0, true); A.topeng(garda, true); A.sarungTangan(garda, "R", true, 0.8); garda.update(t, 1 / 30); sulam(sulamP, garda, "R", t, 1.5); const h = sulamP.grup.position.clone(), n = new V(0, 0, 1).applyQuaternion(sulamP.grup.quaternion); kam(h.clone().addScaledVector(n, 0.42).add(new V(0, 0.05, 0)), h, 55); return {}; });
  shot(36.0, 36.2, "#31 Impact frame", (u, w, t) => { const c = rebut(3.0, true); A.topeng(garda, true); kam(c.clone().add(new V(2.3, 0.3, 0.4)), c, 30); return { impak: true }; });
  shot(36.2, 37.6, "#32 Jembatan patah, Sena terlempar", (u, w, t) => { gerak(sena, "terlempar", u * 0.9, { asal: [0.3, -79.5], arah: 0 }, Y_JEMB); A.topeng(garda, true); diam(garda, 0.3, Y_JEMB - 1.5 * ss(u / 1.2) - 4.9 * Math.max(0, u - 0.5) ** 2, -77.5, P, "kudaKuda", "tegang"); garda.update(t, 1 / 30);
    kaca.ledak(new V(0.3, Y_JEMB, -79.5), new V(0, -0.4, 0.2), { lebar: 3, tinggi: 0.5, kuat: 0.6, lantai: Y_JEMB - 12 }); kaca.update(u); ledakB.update(u * 0.9, new V(TENGAH.x, Y_JEMB + 1.0, TENGAH.z)); const sh = Math.max(0, 0.5 - u) * 0.1;
    kam(new V(4.8 + Math.sin(t * 60) * sh, Y_JEMB + 1.4, -75.5), new V(0.3, Y_JEMB - 0.2, -79.5), 26); return { patah: ss(u / 1.1) }; });
  shot(37.6, 39.0, "#33 Garda menyambar kabel (high-angle)", (u, w, t) => { gerak(garda, "gantungKabel", u * 1.1, { kabel: KABEL_GANTUNG, arahKabel: new V(1, 0, 0), asal: [0, -79.5], arah: P }); A.topeng(garda, true); A.dial(garda, 0, 0.5 - u * 0.3);
    kam(KABEL_GANTUNG.clone().add(new V(1.6, 3.2, 2.4)), KABEL_GANTUNG.clone().add(new V(0, -1.0, 0)), 35); return { patah: 1 }; });

  // ---- 5. KANTOR ----
  const MASUK = KN.titik.masuk;
  shot(39.0, 41.0, "#34 Menembus kaca kantor, slow-mo", (u, w, t) => { gerak(sena, "terlempar", 0.25 + u * 0.25 * 0.9, { asal: [0, -86.2], arah: 0 }, Y_KANTOR); A.tas(sena, true); kaca.ledak(new V(0, Y_KANTOR + 1.8, -87.05), new V(0, 0.05, -1), { lebar: 2.4, tinggi: 2, kuat: 0.5, lantai: Y_KANTOR });
    kaca.update(0.1 + u * 0.25); kapsulDi(sena.posisi("dada").add(new V(0.2, 0.2, -0.3)), [u * 2, 0, u]); K.update(t, { lampu: 2, nyala: 1 }); const r = sena.root.position;
    kam(new V(2.6, Y_KANTOR + 1.4, -90.5), new V(r.x, Y_KANTOR + 1.2, r.z - 0.4), 28); return { kn: { dalam: 1, kapsul: K.grup.position, cahaya: 1.2 } }; });
  shot(41.0, 42.0, "#35 Kapsul membentur lantai & meluncur", (u, w, t) => { const p = new V(lerp(0.6, KN.titik.kapsulLantai.x, ss(w)), Y_KANTOR + 0.06, lerp(-90, KN.titik.kapsulLantai.z, ss(w))); kapsulDi(p, [0, u * 6, P / 2]); K.update(t, { retak: 0.4 + u * 0.3, nyala: 0.9, lampu: 1 });
    kam(p.clone().add(new V(0.9, 0.18, 0.6)), p, 35); return { kn: { dalam: 1, kapsul: p, cahaya: 1 } }; });
  const senaBaring = () => { const p = KN.titik.kapsulLantai; gerak(sena, "seretRaih", 0.35, { asal: [p.x + 0.15, p.z + 2.25], arah: P, benda: p.clone().setY(0.04) }, Y_KANTOR); A.tas(sena, false); };
  shot(42.0, 43.6, "#36 WS kantor gelap, jaring retakan emas", (u, w, t) => { senaBaring(); A.gelang(sena, "Adik|3%"); const p = KN.titik.kapsulLantai; kapsulDi(p, [0, 0.6, P / 2]); K.update(t, { retak: 0.7, nyala: 0.8, kacau: 0.6, lampu: 1 });
    kam(new V(-7, 31.4, -102), new V(1, 30, -92), 22); return { kn: { dalam: 1, kapsul: p, cahaya: 1, retak: 1, getar: Math.sin(t * 7) > 0.6 ? 1 : 0 } }; });
  shot(43.6, 45.0, "#37 Menyeret diri, kapsul ke saku dada", (u, w, t) => { const p = KN.titik.kapsulLantai.clone(); const asal = [p.x + 0.15, p.z + 2.25];
    gerak(sena, "seretRaih", 0.35 + u * 1.15, { asal, arah: P, benda: p.clone().setY(0.04) }, Y_KANTOR); A.tas(sena, false);
    const ud = sena.root.userData, dlmSaku = ud.saku > 0.98; if (!dlmSaku) { if (ud.kapsulTitik && u > 0.7) kapsulDi(ud.kapsulTitik); else kapsulDi(p, [0, 0.6, P / 2]); } K.update(t, { retak: 0.7, nyala: 0.8, lampu: 1 });
    const r = sena.posisi("pinggul"); kam(new V(r.x + 2.2, Y_KANTOR + 0.9, r.z - 2.0), new V(r.x, Y_KANTOR + 0.6, r.z - 0.4), 30); return { kn: { dalam: 1, kapsul: dlmSaku ? sena.posisi("dada") : K.grup.position, cahaya: 1, retak: 0.8 } }; });
  const senaLutut = () => { const p = KN.titik.kapsulLantai; gerak(sena, "selipSaku", 1.5, { asal: [p.x + 0.15, p.z + 0.4], arah: P }, Y_KANTOR); A.tas(sena, false); };
  shot(45.0, 47.0, "#38 Menoleh ke jendela: pendar ungu merayap", (u, w, t) => { senaLutut(); sena.lihat(KN.titik.jendela); sena.update(t, 1 / 30); const h = sena.posisi("kepala");
    kam(h.clone().add(new V(-0.3, 0.1, -0.55 + u * 0.1)), h.clone().lerp(KN.titik.jendela, 0.05).add(new V(0, 0.15, 0)), 28); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.4, retak: 0.6, ungu: 0.3 + 0.35 * u } }; });
  shot(47.0, 48.0, "#39 ECU sarung tangan tua", (u, w, t) => { const p = KN.titik.sarungTangan; tuaG.visible = true; tuaG.position.copy(p).add(new V(0, 0.02, 0)); tuaG.rotation.set(0, 0.7, 0); senaLutut();
    kam(p.clone().add(new V(0.2, 0.22, 0.18)), p, 80); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.4, retak: 0.5, ungu: 0.7 } }; });
  shot(48.0, 49.0, "#40 Memakai sarung tangan", (u, w, t) => { const p = KN.titik.kapsulLantai; gerak(sena, "pakaiSarung", 0.2 + u * 1.3, { asal: [p.x + 0.15, p.z + 0.4], arah: P }, Y_KANTOR); A.tas(sena, false); A.sarungTangan(sena, "R", sena.root.userData.sarung > 0.5, 0.2);
    const h = sena.posisi("dada"); kam(h.clone().add(new V(0.35, 0.15, -1.1)), h.clone().add(new V(0, 0.1, 0)), 50); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.4, retak: 0.5, ungu: 0.75 } }; });
  shot(49.0, 50.6, "#41 Bangkit mengepal: transformasi emas", (u, w, t) => { const p = KN.titik.kapsulLantai; gerak(sena, "bangkitKepal", 0.2 + u * 1.0, { asal: [p.x + 0.15, p.z + 0.4], arah: P }, Y_KANTOR); A.tas(sena, false); A.sarungTangan(sena, "R", true, ss(w)); X.jahitanEmas(sena, ss(w * 1.3));
    const r = sena.root.position; kam(new V(r.x + 1.0, Y_KANTOR + 0.35, r.z - 2.4 + u * 0.3), new V(r.x, Y_KANTOR + 1.2, r.z), 24); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.6, retak: 0.3, angkat: 0.3 + 0.7 * ss(w), ungu: 0.8 } }; });
  shot(50.6, 52.0, "#42 Gelombang emas mendorong, siluet Garda", (u, w, t) => { const p = KN.titik.kapsulLantai; gerak(sena, "bangkitKepal", 1.6 + u * 0.4, { asal: [p.x + 0.15, p.z + 0.4], arah: 0 }, Y_KANTOR); A.tas(sena, false); A.sarungTangan(sena, "R", true, 1); X.jahitanEmas(sena, 1);
    diam(garda, 0, Y_KANTOR + 0.6, -86.6, P, "kudaKuda", "dingin"); garda.update(t, 1 / 30); A.dial(garda, 0, 1); kejutE.update(u * 0.8, sena.posisi("dada"), Y_KANTOR); const r = sena.root.position, sh = Math.max(0, 0.6 - u) * 0.05;
    kam(new V(r.x - 0.6 + Math.sin(t * 60) * sh, Y_KANTOR + 1.5, r.z - 2.2), new V(0, Y_KANTOR + 1.6, -87), 22); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.8, angkat: 1, dorong: ss(w), ungu: 1 } }; });

  // ---- 6. DUEL KEDUA (atap menara) ----
  const ARENA = new V(3, Y_MENARA, -95);
  shot(52.0, 53.5, "#43 Menghantam keluar ke atap", (u, w, t) => { gerak(sena, "tabrakNaik", u * 1.0, { asal: [0.6, -85.6], arah: P }, Y_MENARA - 1.4); gerak(garda, "tabrakNaik", u * 1.0 - 0.12, { asal: [-0.8, -85.4], arah: P }, Y_MENARA - 1.4); X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); A.dial(garda, 0, 1);
    kaca.ledak(new V(0, Y_KANTOR + 1.8, -87.0), new V(0, 0.8, 1), { lebar: 2.4, tinggi: 2, kuat: 0.8, lantai: 0 }); kaca.update(u); percik.ledak(new V(0, Y_KANTOR + 2.2, -86.9), new V(0, 1, 0.4), { kuat: 1, sebar: 1.2 }); percik.update(u, camera);
    kam(mix3([7, Y_KANTOR + 0.5, -78], [7, Y_MENARA + 2.5, -80], ss(w)), mix3([0, Y_KANTOR + 2, -87], [0, Y_MENARA + 0.5, -88], ss(w)), 24); return { kn: { kapsul: new V(0, -40, 0), cahaya: 0 } }; });
  const duel = (u, pot) => { sena.root.visible = garda.root.visible = true; GA.ulang(sena, "kombo", u, { asal: [ARENA.x, ARENA.z - 0.9], arah: P }); naik(sena, Y_MENARA); GA.ulang(garda, "terkam", u + 0.3, { asal: [ARENA.x, ARENA.z - 2.5], arah: 0 }); naik(garda, Y_MENARA); X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); A.dial(garda, 0, 1); };
  shot(53.5, 56.0, "#44 Saling serang: jejak emas & ungu", (u, w, t) => { duel(u); pitaTL.update(t, sena.posisi("tanganL"), camera); pitaTR.update(t, sena.posisi("tanganR"), camera); pitaGR.update(t, garda.posisi("tanganR"), camera);
    const ph = (u % 1.6), hit = [0.1, 0.42, 0.86].find((h) => ph >= h && ph < h + 0.35); if (hit != null) { percik.ledak(sena.posisi("tanganR").lerp(garda.posisi("dada"), 0.5), new V(0, 0.3, -1), { kuat: 0.7 }); percik.update(ph - hit, camera); const ke = Math.floor(u / 1.6) * 3 + [0.1, 0.42, 0.86].indexOf(hit);
      hantam.update(ph - hit, sena.posisi("tanganR").lerp(garda.posisi("dada"), 0.5), { warna: ke % 2 ? X.UNGU : X.EMAS, seed: ke + 1 }); }
    const a = 0.6 + ss(w) * 1.6, c = new V(ARENA.x, Y_MENARA + 1.1, ARENA.z - 1.7); kam(c.clone().add(new V(Math.sin(a) * 4.2, 0.3, Math.cos(a) * 4.2)), c, 28); return {}; });
  shot(56.0, 57.5, "#45 CU dial: pukulan mengincar dial", (u, w, t) => { duel(u * 0.9 + 0.6); const kd = Math.sin(t * 30) > 0.3 && u > 0.5 && u < 1.1; A.dial(garda, kd ? 0.6 : 0, 1); const dl = garda.root.getObjectByName("dial"); dl.updateWorldMatrix(true, false);
    const p = new V(0, 0.01, 0).applyMatrix4(dl.matrixWorld), f = depanK(garda); kam(p.clone().addScaledVector(f, 0.15).add(new V(0, 0.22, 0)).add(new V(-f.z * 0.8, 0, f.x * 0.8)), p, 45); return {}; });
  shot(57.5, 57.7, "#46 Impact frame", (u, w, t) => { duel(1.0); kam(new V(ARENA.x + 3, Y_MENARA + 1.2, ARENA.z), new V(ARENA.x, Y_MENARA + 1, ARENA.z - 1.7), 30); return { impak: true }; });
  shot(57.7, 59.0, "#47 Pukulan terakhir: Garda terhempas (low-angle)", (u, w, t) => { gerak(sena, "kombo", 0.86 + u * 0.15, { asal: [ARENA.x, ARENA.z - 0.9], arah: P }, Y_MENARA); X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false);
    gerak(garda, "terlempar", u * 0.4 * 1.3, { asal: [ARENA.x, ARENA.z - 2.3], arah: 0 }, Y_MENARA); A.dial(garda, 0, 0.6); kejutE.update(u * 0.5, sena.posisi("tanganR"), Y_MENARA); ledakE.update(u * 0.8, garda.posisi("dada"));
    const r = sena.root.position; kam(new V(r.x + 1.6, Y_MENARA + 0.3, r.z + 1.4), new V(r.x - 0.3, Y_MENARA + 1.4, r.z - 1.2), 24); return {}; });
  shot(59.0, 62.0, "#48 Dada Sena: emas bocor menembus jaket", (u, w, t) => { diam(sena, ARENA.x, Y_MENARA, ARENA.z - 0.9, 0, "kudaKuda", "terengah"); sena.update(t, 1 / 30); X.jahitanEmas(sena, 0.7 + 0.3 * Math.sin(t * 9)); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); A.gelang(sena, "Adik|1%");
    const h = sena.posisi("dada"); intiG.visible = false; kam(h.clone().add(new V(0.15, 0.1, 1.1 - u * 0.15)), h.clone().add(new V(0, 0.1, 0)), 50); return { lampuDada: h }; });


  // ======================= BLOK DUEL ATAP (waktu baru 52–67, 15 dtk) =======================
  // Naik ke atap sebagai rangkaian utuh (terjang -> terlontar emas menyusuri fasad -> menghantam atap -> bangkit) lalu duel 7 ketukan aksi↔reaksi,
  // kamera MENGIKUTI tokoh (posisi kamera dihitung dari tubuh tiap frame) + guncang tangan. Waktu shot = detik lokal blok (0–15).
  const SHB = [], shotB = (b0, b1, n, f) => SHB.push({ t0: b0, t1: b1, n, f });
  const ZG = ARENA.z - 2.2, ZS = ARENA.z - 0.7, AX = ARENA.x;           // posisi dasar duel: Garda (hadap +z), Sena (hadap -z)
  const gy = (t, a) => new V(Math.sin(t * 13.1) * a, Math.sin(t * 17.3 + 1) * a, Math.sin(t * 11.7 + 2) * a);   // kamera genggam
  const tengah = () => sena.posisi("dada").lerp(garda.posisi("dada"), 0.5);
  const senaEmas = () => { X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); };
  const gardaSiap = (dial) => { A.dial(garda, 0, dial == null ? 1 : dial); A.topeng(garda, true); };
  const gS = (g, u, z, x, arah) => { gerak(sena, g, u, { asal: [x == null ? AX : x, z], arah: arah == null ? P : arah }, Y_MENARA); senaEmas(); };
  const gG = (g, u, z, x, arah) => { gerak(garda, g, u, { asal: [x == null ? AX : x, z], arah: arah == null ? 0 : arah }, Y_MENARA); gardaSiap(); };
  // lintasan lontaran emas: dari bingkai jendela kantor, naik menyusuri fasad, melengkung melewati bibir atap, jatuh di tengah atap
  const L0 = new V(0.4, Y_KANTOR + 1.2, -86.7), L1 = new V(1.6, Y_MENARA + 6.0, -85.6), L2 = new V(AX, Y_MENARA + 0.25, ZG + 0.2);
  const lintas = (s) => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return new V(L0.x * a + L1.x * b + L2.x * c, L0.y * a + L1.y * b + L2.y * c, L0.z * a + L1.z * b + L2.z * c); };
  const terbang = (k, p, arahYaw, pitch, roll) => { k.root.position.copy(p); k.root.rotation.set(0, 0, 0); k.root.rotateY(arahYaw); k.root.rotateX(pitch || 0); k.root.rotateZ(roll || 0); k.root.updateMatrixWorld(true); };

  // ---- B1 Sena menerjang ke jendela (kamera ikut lari dari samping) ----
  shotB(0, 1.1, "#43a Sena menerjang Garda di jendela", (u, w, t) => { const p = KN.titik.kapsulLantai;
    if (u < 0.62) gerak(sena, "lari", 0.3 + u, { asal: [0.6, -91.6], arah: 0 }, Y_KANTOR); else gerak(sena, "terkam", 0.2 + (u - 0.62) * 1.0, { asal: [0.6, -88.75], arah: 0 }, Y_KANTOR);
    senaEmas(); diam(garda, 0, Y_KANTOR + 0.6, -86.6, P, "kudaKuda", "dingin"); garda.update(t, 1 / 30); gardaSiap();
    pitaS.update(t, sena.posisi("dada"), camera); const d = sena.posisi("dada");
    kam(new V(d.x - 2.3, Y_KANTOR + 1.05, d.z - 0.25).add(gy(t, 0.02)), d.clone().add(new V(0, 0.05, 0.45)), 24); return { kn: { dalam: 1, kapsul: sena.posisi("dada"), cahaya: 1.6, angkat: 1, ungu: 1 } }; });
  // ---- B2 lontaran emas: kaca meledak, berdua terlontar naik menyusuri fasad (kamera crane mengikuti) ----
  shotB(1.1, 2.4, "#43b Terlontar emas naik ke atap", (u, w, t) => { const s = ss(w * 0.92 + 0.04), pG = lintas(s), pS = lintas(Math.max(0, s - 0.07)).add(new V(0, -0.15, 0)), vel = lintas(Math.min(1, s + 0.02)).sub(pG);
    gerak(garda, "terlempar", 0.5, { asal: [0, 0], arah: 0 }); gardaSiap(); gerak(sena, "terkam", 0.45, { asal: [0, 0], arah: P }); senaEmas();
    const yawG = Math.atan2(-vel.x, -vel.z), pitch = Math.atan2(vel.y, Math.hypot(vel.x, vel.z));
    terbang(garda, pG.clone().add(new V(0, -0.9, 0)), yawG, -0.5 - pitch * 0.4, Math.sin(t * 9) * 0.15); terbang(sena, pS.clone().add(new V(0, -0.9, 0)), yawG + P, 0.55 + pitch * 0.3);
    kaca.ledak(new V(0, Y_KANTOR + 1.8, -87.05), new V(0.1, 0.7, 1), { lebar: 2.6, tinggi: 2.2, kuat: 0.9, lantai: 0 }); kaca.update(u);
    kejutE.update(u * 0.9, L0.clone(), Y_KANTOR, 0.3); pitaS.update(t, sena.posisi("dada"), camera); pitaG.update(t, garda.posisi("dada"), camera);
    const m = tengah(), off = new V(2.2, -0.7, 1.8).lerp(new V(2.0, 1.1, 2.3), ss(w)); kam(m.clone().add(off).add(gy(t, 0.03)), m, 24); return { kn: { kapsul: new V(0, -40, 0), cahaya: 0 } }; });
  // ---- B3 menghantam atap: Garda terbanting & berguling, Sena mendarat berguling (kamera rendah di lantai atap) ----
  shotB(2.4, 3.3, "#43c Menghantam atap, berguling", (u, w, t) => { gG("terlempar", 0.85 + u * 0.8, ZG + 2.9); gS("mendaratGuling", 0.18 + u * 0.55, ZS + 0.9);
    if (u < 0.35) { percik.ledak(new V(AX, Y_MENARA + 0.1, ZG + 0.2), new V(0, 1, -0.3), { kuat: 0.8, sebar: 1.3 }); percik.update(u, camera); ledakD.update(u, new V(AX, Y_MENARA + 0.25, ZG + 0.1)); }
    const sh = Math.max(0, 0.3 - u) * 0.12; kam(new V(AX + 2.6, Y_MENARA + 0.3, ZS + 1.4).add(gy(t * 3, sh)), new V(AX, Y_MENARA + 0.5, (ZS + ZG) / 2), 24); return {}; });
  // ---- B4 bangkit berhadapan (low-angle di antara keduanya, hujan) ----
  shotB(3.3, 4.0, "#43d Bangkit berhadapan", (u, w, t) => { gG("bangkitCepat", 0.25 + u * 1.05, ZG - 0.3); gS("merunduk", 0.5 + u * 0.4, ZS - 0.1);
    const c = tengah(); kam(new V(AX + 1.7, Y_MENARA + 0.35, c.z + 0.3 - u * 0.3), c.clone().add(new V(0, 0.15, 0)), 22); return {}; });
  // ---- D1 Garda tinju lunge, Sena merunduk (OTS rendah di belakang Sena, tinju lewat di atas kepala) ----
  shotB(4.0, 4.8, "#44a Tinju Garda, Sena merunduk", (u, w, t) => { gG("tinjuLunge", u, ZG); gS("merunduk", Math.max(0, u - 0.08), ZS); pitaGR.update(t, garda.posisi("tanganR"), camera);
    const d = sena.posisi("dada"); kam(d.clone().add(new V(0.55, 0.12, 1.35)).add(gy(t, 0.015)), garda.posisi("dada").add(new V(0, 0.1, 0)), 28); return {}; });
  // ---- D2 uppercut emas Sena, Garda terhuyung (low-angle samping, kamera naik mengikuti tinju) ----
  shotB(4.8, 5.6, "#44b Uppercut emas, Garda terhuyung", (u, w, t) => { gS("tinjuAtas", u, ZS - 0.1); gG("terhuyung", Math.max(0, u - 0.28), ZG + 0.65); pitaTR.update(t, sena.posisi("tanganR"), camera);
    if (u >= 0.28) { hantam.update(u - 0.28, garda.posisi("kepala"), { warna: X.EMAS, seed: 11 }); percik.ledak(garda.posisi("kepala"), new V(0, 0.6, -1), { kuat: 0.6, warna: [X.EMAS] }); percik.update(u - 0.28, camera); }
    const c = tengah(); kam(c.clone().add(new V(1.55, -0.55 + ss(u * 2) * 0.35, 0.25)).add(gy(t, u > 0.28 && u < 0.5 ? 0.03 : 0.01)), c.clone().add(new V(0, 0.3, 0)), 24); return {}; });
  // ---- D3 tendangan Garda ditangkis, Sena terseret mundur memercikkan api (kamera ikut terseret di samping Sena) ----
  shotB(5.6, 6.6, "#44c Tendangan ditangkis, Sena terseret", (u, w, t) => { gG("tendang", u, ZG + 0.05); gS("tangkisSeret", Math.max(0, u - 0.15), ZS - 0.48);
    if (u >= 0.4) { hantam.update(u - 0.4, sena.posisi("tanganL").lerp(sena.posisi("tanganR"), 0.5), { warna: X.UNGU, seed: 23 }); }
    if (u >= 0.45 && u < 0.95) { const kk = sena.posisi("kakiL"); percik.ledak(new V(kk.x, Y_MENARA + 0.05, kk.z), new V(0, 0.5, 1), { kuat: 0.45, sebar: 0.7, warna: [X.EMAS] }); percik.update((u - 0.45) % 0.18, camera); }
    const d = sena.posisi("dada"); kam(new V(d.x + 2.3, d.y + 0.05, d.z - 0.5).add(gy(t, u > 0.4 && u < 0.6 ? 0.035 : 0.012)), d.clone().lerp(garda.posisi("dada"), 0.45), 26); return {}; });
  // ---- D4 adu tinju slow-mo: kepalan bertemu, gelombang emas-ungu (kamera mengorbit titik temu) ----
  const warpAdu = (u) => (u < 0.3 ? u : u < 1.0 ? 0.3 + (u - 0.3) * 0.1 : 0.37 + (u - 1.0) * 2.0);
  shotB(6.6, 7.9, "#44d Adu tinju, slow-mo", (u, w, t) => { const g = warpAdu(u); gS("aduTinju", g, ZS + 0.4); gG("aduTinju", g, ZG + 0.2); pitaTR.update(t, sena.posisi("tanganR"), camera); pitaGR.update(t, garda.posisi("tanganR"), camera);
    const C = sena.posisi("tanganR").lerp(garda.posisi("tanganR"), 0.5), kena = g >= 0.36 ? (u - 0.9) : -1;
    if (kena >= 0) { kejutE.update(kena * 0.9, C, Y_MENARA, 0.3); ledakE.update(kena * 0.7, C); hantam.update(kena * 0.5, C, { warna: X.EMAS, seed: 31 }); }
    const a = P / 2 - 0.55 + ss(w) * 1.2, R = 2.1 - 0.35 * ss(w); kam(C.clone().add(new V(Math.sin(a) * R, -0.25, Math.cos(a) * R)), C, 24); return { impak: kena >= 0 && kena < 0.06, tau: true }; });
  // ---- D5 sikut Garda kena wajah Sena (CU wajah, whip ikut kepala tersentak) ----
  shotB(7.9, 8.6, "#44e Sikut Garda kena wajah Sena", (u, w, t) => { gG("sikut", u, ZG + 0.3); gS("terpukulKepala", Math.max(0, u - 0.32), ZS - 0.4); pitaGR.update(t, garda.posisi("tanganR"), camera);
    if (u >= 0.32) hantam.update(u - 0.32, sena.posisi("kepala"), { warna: X.UNGU, seed: 41 });
    const h = sena.posisi("kepala"), wh = u > 0.32 ? ss((u - 0.32) / 0.2) : 0; kam(h.clone().add(new V(0.95 + wh * 0.2, 0.04, -0.4 + wh * 0.1)).add(gy(t, 0.012 + wh * 0.02)), h.clone().add(new V(-wh * 0.1, 0, -0.25)), 38); return {}; });
  // ---- D6 Sena menangkap tinju & membanting Garda lewat bahu (kamera tinggi mengikuti busur Garda) ----
  shotB(8.6, 9.9, "#44f Sena membanting Garda", (u, w, t) => { gS("tangkapBanting", u, ZS - 0.1); gG("dibanting", u, ZG + 0.1); pitaS.update(t, sena.posisi("dada"), camera);
    if (u >= 1.02) { ledakD.update(u - 1.02, new V(AX, Y_MENARA + 0.25, ZG + 2.9)); percik.ledak(new V(AX, Y_MENARA + 0.1, ZG + 2.9), new V(0, 1, 0), { kuat: 0.6, sebar: 1.5, warna: [X.UNGU, X.EMAS] }); percik.update(u - 1.02, camera); }
    const gdd = garda.posisi("dada"); kam(new V(AX + 3.1, Y_MENARA + 2.6, lerp(ZS, ZG + 2.9, 0.5) + 0.4).add(gy(t, 0.015)), gdd.lerp(sena.posisi("dada"), 0.4), 26); return { impak: u >= 1.02 && u < 1.06 }; });
  // ---- D7 Garda bangkit memutar dial — CU dial, tinju emas Sena mengincar ----
  shotB(9.9, 11.0, "#45 CU dial: tinju emas mengincar dial", (u, w, t) => { gG("bangkitCepat", 0.3 + u * 0.65, ZG + 2.9, AX, P); const kd = Math.sin(t * 30) > 0.3 && u > 0.4; A.dial(garda, kd ? 0.6 : 0, 1);
    gS("tinjuLunge", u * 0.75, ZS - 0.25, AX, 0); pitaTR.update(t, sena.posisi("tanganR"), camera);
    const dl = garda.root.getObjectByName("dial"); dl.updateWorldMatrix(true, false); const p = new V(0, 0.01, 0).applyMatrix4(dl.matrixWorld), f = depanK(garda);
    kam(p.clone().addScaledVector(f, 0.2).add(new V(0, 0.25, 0)).add(new V(-f.z * 0.85, 0, f.x * 0.85)), p, 45); return {}; });
  shotB(11.0, 11.2, "#46 Impact frame", (u, w, t) => { gG("bangkitCepat", 0.95, ZG + 2.9, AX, P); gS("kombo", 0.86, ZS - 0.35, AX, 0); const c = tengah(); kam(c.clone().add(new V(2.6, 0.2, 0)), c, 30); return { impak: true }; });
  // ---- F pukulan terakhir: Garda terhempas jauh ke bibir atap (kamera mengejar dari samping) ----
  shotB(11.2, 12.8, "#47 Pukulan terakhir: Garda terhempas", (u, w, t) => { gS("kombo", 0.86 + u * 0.12, ZS - 0.35, AX, 0);
    gerak(garda, "terlempar", u * 1.05, { asal: [AX, ZG + 2.9 - 0.3], arah: P }, Y_MENARA); gardaSiap(0.6); const r = garda.root.position; r.z += 1.4 * ss(Math.min(1, u / 0.85)); garda.root.updateMatrixWorld(true);
    kejutE.update(u * 0.5, sena.posisi("tanganR"), Y_MENARA, 0.3); ledakE.update(u * 0.8, garda.posisi("dada")); pitaG.update(t, garda.posisi("dada"), camera);
    if (u > 0.6) { percik.ledak(new V(r.x, Y_MENARA + 0.05, r.z), new V(0, 0.4, 1), { kuat: 0.5, sebar: 0.8, warna: [X.UNGU] }); percik.update((u - 0.6) % 0.2, camera); }
    const g = garda.posisi("dada"), s = sena.posisi("dada"), lag = g.clone().lerp(s, 0.35 * (1 - ss(u))); kam(new V(lag.x + 3.0, Y_MENARA + 0.8, lag.z - 1.2 * (1 - u)).add(gy(t, 0.02)), lag, 26); return {}; });
  // ---- E jeda: Garda tergeletak di bibir atap, Sena berdiri terengah, menara di belakangnya (jembatan ke dada Sena) ----
  shotB(12.8, 15.0, "#47b Garda tergeletak, Sena terengah", (u, w, t) => { gerak(garda, "terlempar", 1.6, { asal: [AX, ZG + 2.9 - 0.3], arah: P }, Y_MENARA); gardaSiap(0.3); const r = garda.root.position; r.z += 1.4; garda.root.updateMatrixWorld(true);
    diam(sena, AX, Y_MENARA, ZS - 0.2, 0, "kudaKuda", "terengah"); sena.update(t, 1 / 30); senaEmas(); A.gelang(sena, "Adik|1%");
    const s = sena.posisi("dada"), g = garda.posisi("dada"), k = ss(w);
    kam(new V(AX + 0.75, Y_MENARA + 0.55, g.z + 1.1).lerp(new V(AX + 0.6, Y_MENARA + 0.75, g.z - 1.2), k).add(gy(t, 0.008)), s.clone().add(new V(0, 0.2 - 0.25 * (1 - k), 0)), 30); return {}; });

  // ---- 7. SAMBUNG ----
  const DEPAN = new V(SOKET.x, Y_MENARA, SOKET.z + 0.62);   // Sena berdiri di depan soket menghadap -z
  const SAMPING = new V(SOKET.x - 0.62, Y_MENARA, SOKET.z); // Garda di sisi kiri soket menghadap +x
  const intiOn = (t, o) => { intiG.visible = true; intiG.position.copy(SOKET); intiG.rotation.y = -P / 2; /* emas -> +z (Sena), sisi putih -> -z */ intiG.updateMatrixWorld(true); inti.update(t, Object.assign({ kamera: camera }, o)); };
  shot(62.0, 63.5, "#49 Menancapkan kapsul", (u, w, t) => { gerak(sena, "tancapKapsul", u * 0.95, { asal: [DEPAN.x, DEPAN.z], arah: P, target: SOKET.clone().setY(SOKET.y - Y_MENARA).add(new V(0, -0.02, 0.17)), tumpu: new V(SOKET.x + 0.12, SOKET.y - Y_MENARA - 0.2, SOKET.z + 0.2) }, Y_MENARA);
    X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); const ud = sena.root.userData; if (ud.kapsulTitik) { K.grup.visible = true; K.grup.position.copy(ud.kapsulTitik).add(new V(0, Y_MENARA, 0)); K.grup.quaternion.setFromUnitVectors(new V(0, 1, 0), ud.kapsulArah); }
    kam(new V(SOKET.x + 2.2, Y_MENARA + 1.5, SOKET.z + 2.0), SOKET.clone().add(new V(0, -0.2, 0.3)), 35); return {}; });
  const tangkupSena = (u) => { gerak(sena, "tangkupInti", u, { asal: [DEPAN.x, DEPAN.z], arah: P, target: SOKET.clone().setY(SOKET.y - Y_MENARA), r: 0.15, getar: 1 }, Y_MENARA); X.jahitanEmas(sena, 1); A.sarungTangan(sena, "R", true, 1); A.tas(sena, false); };
  shot(63.5, 65.0, "#50 CU inti: membengkak & kacau", (u, w, t) => { tangkupSena(0.6 + u * 0.6); intiOn(t, { besar: 0.15 + 0.35 * w, kacau: 0.6 + 0.4 * w, ungu: 0.3, putih: 0 });
    const sh = 0.01; kam(SOKET.clone().add(new V(0.95 + Math.sin(t * 50) * sh, 0.3, 0.75)), SOKET, 45); return {}; });
  shot(65.0, 66.5, "#51 Garda bangkit (lambat)", (u, w, t) => { gerak(garda, "bangkitKepal", u * 0.7, { asal: [SAMPING.x - 3.5, SAMPING.z], arah: P / 2 }, Y_MENARA); A.topeng(garda, true); A.dial(garda, 0, 0.7); tangkupSena(1.4); intiOn(t, { besar: 0.45, kacau: 1, ungu: 0.3 });
    kam(new V(SAMPING.x - 3.5 + 2.5, Y_MENARA + 1.0, SAMPING.z + 3.2), new V(SAMPING.x - 3.5, Y_MENARA + 0.9, SAMPING.z), 32); return {}; });
  shot(66.5, 68.0, "#52 Garda mengangkat sarung tangan (low-angle)", (u, w, t) => { gerak(garda, "angkatTangan", u, { asal: [SAMPING.x - 0.25, SAMPING.z], arah: P / 2, target: SOKET.clone().setY(SOKET.y - Y_MENARA) }, Y_MENARA); A.topeng(garda, true); A.dial(garda, 0, 1); garda.lihat(SOKET); garda.update(t, 1 / 30);
    tangkupSena(1.4); intiOn(t, { besar: 0.45, kacau: 1, ungu: 0.3 }); const r = garda.root.position; kam(new V(r.x + 1.2, Y_MENARA + 0.35, r.z + 1.8), new V(r.x + 0.2, Y_MENARA + 1.4, r.z), 40); return {}; });
  shot(68.0, 69.6, "#53 HENING: tangan satu ditarik, sisi putih terbuka", (u, w, t) => { tangkupSena(1.4); const h = sena.posisi("tanganL"); const tarik = ss(w); sena.ik("tanganL", h.clone().add(new V(0.06 * tarik, -0.15 * tarik, 0.22 * tarik)), sena.posisi("bahuL").add(new V(0.5, -0.5, 0.2))); sena.update(t, 1 / 30);
    intiOn(t, { besar: 0.4, kacau: 0.8, ungu: 0.2, putih: 0 }); sulam(sulamE, sena, "R", t, 1.4); kam(SOKET.clone().add(new V(1.15, 0.4, 0.35)), SOKET.clone().add(new V(-0.05, -0.02, 0.1)), 45); return { hening: true }; });
  shot(69.6, 71.0, "#54 Pan kabel menara -> jendela klinik meredup", (u, w, t) => { const jk = KT.titik.jendelaKlinik; kam(jk.clone().add(new V(-4, 3, 9)), jk.clone().add(new V(0, 9 * (1 - ss(w)), 0)), 30); return {}; });
  shot(71.0, 71.4, "#55 Kilatan lukisan 2", lukis({ cam: camTangan, mm: 55 }));
  shot(71.4, 73.0, "#56 KLINIK: tangan meremas selimut, kamar meredup", (u, w, t) => { const tg = nalaSiap(0.12); kam(tg.clone().add(new V(0.42, 0.4, 0.36)), tg.clone().add(new V(0.02, -0.02, -0.03)), 58); return { kl: { daya: 0.12, teks: "1%", detak: 60 } }; });
  shot(73.0, 74.6, "#57 ECU dial: Garda memutar ke putih", (u, w, t) => { gerak(garda, "putarDial", u, { asal: [SAMPING.x - 0.1, SAMPING.z], arah: P / 2 }, Y_MENARA); A.topeng(garda, true); A.dial(garda, garda.root.userData.putaranDial || 0, 1); const dl = garda.root.getObjectByName("dial"); dl.updateWorldMatrix(true, false);
    const p = new V(0, 0.01, 0).applyMatrix4(dl.matrixWorld), f = depanK(garda); kam(p.clone().addScaledVector(f, 0.6).add(new V(0, 0.3, 0)).add(new V(f.z * 0.25, 0, -f.x * 0.25)), p, 55); return {}; });
  const tangkupGarda = (u) => { gerak(garda, "tangkupInti", u, { asal: [SAMPING.x, SAMPING.z], arah: P / 2, target: SOKET.clone().setY(SOKET.y - Y_MENARA), r: 0.15 }, Y_MENARA); A.topeng(garda, true); A.dial(garda, 1, 1); A.sarungTangan(garda, "R", true, 1); A.sarungTangan(garda, "L", true, 1); };
  shot(74.6, 77.0, "#58 Lambang menyatu, DROP", (u, w, t) => { tangkupSena(1.4); tangkupGarda(0.4 + u * 0.5); intiOn(t, { besar: 0.6 - 0.4 * w, kacau: 0.6 * (1 - w), ungu: 0, putih: ss((u - 0.2) / 1.0) });
    lambang.grup.visible = true; lambang.grup.position.copy(SOKET).add(new V(0.25, 0.42, 0.3)); lambang.grup.lookAt(camera.position); lambang.update(t, { gabung: ss((u - 0.3) / 1.0), nyala: 1, denyut: 1, tSatu: 74.6 + 1.3 });
    kam(SOKET.clone().add(new V(0.9, 0.5, 2.6 - u * 0.3)), SOKET.clone().add(new V(0, 0.15, 0)), 35); return {}; });

  // ---- 8. KOTA MENYALA ----
  shot(77.0, 78.4, "#59 Track cahaya turun di kabel", (u, w, t) => { const kv = KT.kabel.geometry.parameters.path, f = kv.getPoint(cl(dunia(t).kabel, 0, 1)); KT.kabel.updateMatrixWorld(true); f.applyMatrix4(KT.kabel.matrixWorld); kam(f.clone().add(new V(-3.5, 2.5, 7)), f, 30); return {}; });
  shot(78.4, 80.0, "#60 Kota menyala bergelombang", (u, w, t) => { kam(mix3([60, 80, 70], [70, 95, 90], w), v3([0, 30, -60]), 24); return {}; });
  shot(80.0, 82.0, "#61 Monitor -> jari menggenggam selimut", (u, w, t) => { const tg = nalaSiap(1); const m = KL.titik.monitor; if (w < 0.45) kam(m.clone().add(new V(-0.42, 0.04, 0.5)), m, 45); else kam(tg.clone().add(new V(0.38, 0.36, 0.32)), tg.clone().add(new V(0.02, -0.02, -0.03)), 58); return { kl: { daya: 1, teks: "TERSAMBUNG", detak: 84 } }; });
  shot(82.0, 84.0, "#62 Tangan melepas perlahan, soket menutup", (u, w, t) => { gerak(sena, "lepasTangan", u * 0.8, { asal: [DEPAN.x, DEPAN.z], arah: P, target: SOKET.clone().setY(SOKET.y - Y_MENARA), r: 0.15 }, Y_MENARA); X.jahitanEmas(sena, 0.6); A.sarungTangan(sena, "R", true, 0.6); A.tas(sena, false);
    gerak(garda, "lepasTangan", u * 0.8, { asal: [SAMPING.x, SAMPING.z], arah: P / 2, target: SOKET.clone().setY(SOKET.y - Y_MENARA), r: 0.15 }, Y_MENARA); A.topeng(garda, true); A.dial(garda, 1, 0.6); intiOn(t, { besar: 0, kacau: 0 });
    kam(SOKET.clone().add(new V(0.7, 0.3, 0.9)), SOKET.clone().add(new V(-0.1, 0, 0.1)), 50); return {}; });
  const TEPI = new V(4, 33.9, -87.4);   // tepi atap menara menghadap kota (+z)
  shot(84.0, 88.0, "#63 Duduk di tepi atap, tos kepal", (u, w, t) => { const oS = { asal: [TEPI.x - 0.36, TEPI.z], arah: 0 }, oG = { asal: [TEPI.x + 0.36, TEPI.z], arah: 0 }, tos = new V(TEPI.x, 0.42, TEPI.z + 0.32);
    gerak(sena, "tosKepal", Math.max(0, u - 0.6), Object.assign({ tos: tos.clone(), tosArah: new V(1, 0, 0) }, oS), TEPI.y); gerak(garda, "tosBalas", Math.max(0, u - 0.6), Object.assign({ tos: tos.clone(), tosArah: new V(-1, 0, 0) }, oG), TEPI.y);
    X.jahitanEmas(sena, 0.4); A.sarungTangan(sena, "R", true, 0.5); A.tas(sena, false); A.topeng(garda, true); A.dial(garda, 1, 0.5);
    const kontak = ss((u - 2.2) / 0.3); lambang.grup.visible = kontak > 0; lambang.grup.position.copy(tos).add(new V(0, TEPI.y + 0.12, 0)); lambang.grup.scale.setScalar(0.35); lambang.grup.lookAt(camera.position); lambang.update(t, { gabung: 1, nyala: kontak * 0.8, denyut: 0.5 });
    if (w < 0.4) kam(new V(TEPI.x + 0.3, TEPI.y + 1.0, TEPI.z - 3.0), new V(TEPI.x, TEPI.y + 0.1, TEPI.z + 8), 30); else kam(new V(TEPI.x + 1.9, TEPI.y + 0.75, TEPI.z + 1.6 - (w - 0.4) * 0.4), new V(TEPI.x, TEPI.y + 0.45, TEPI.z + 0.1), 35);
    return {}; });
  shot(88.0, 90.0, "#64 Judul AFTERGLOW", (u, w, t) => { kam(new V(70, 95, 90), new V(0, 30, -60), 24); judul.update(t, 88.1, "AFTERGLOW", { dur: 1.9, y: 0 }); return { judul: true }; });

  function SULAM_G(t) { return (t >= 27 && t < 37.6) || t >= 65; }
  // waktu baru (98 dtk) -> waktu lama: 0–52 sama, 52–67 blok duel (SHB), 67–98 = 59–90 lama
  const B0 = 52, BL = 15, GESER = BL - 7, DUR = 90 + GESER;
  const tauBlok = (b) => W.tau(B0) + (b < 6.9 ? b : b < 7.6 ? 6.9 + (b - 6.9) * 0.15 : 6.9 + 0.105 + (b - 7.6));
  // ======================= UPDATE =======================
  let sebelum = -1;
  function update(tBaru) {
    tBaru = cl(tBaru, 0, DUR - 0.001); const blok = tBaru >= B0 && tBaru < B0 + BL, b = tBaru - B0;
    let t = tBaru < B0 ? tBaru : blok ? B0 + b * 7 / BL : tBaru - GESER;
    let s = SH[0]; if (blok) { s = SHB[0]; for (const x of SHB) if (b >= x.t0) s = x; } else for (const x of SH) if (t >= x.t0) s = x;
    const u = (blok ? b : t) - s.t0, w = u / (s.t1 - s.t0);
    // reset
    SEMUA_TOKOH.forEach((k) => { k.root.visible = false; }); K.grup.visible = false; K.grup.scale.setScalar(1); tuaG.visible = false; lambang.grup.visible = false; lambang.grup.scale.setScalar(1); intiG.visible = false; visor.visible = false; suar.visible = false; sulamP.grup.visible = sulamE.grup.visible = false; sobek.visible = false;
    [pitaKapsul, pitaS, pitaG, pitaTL, pitaTR, pitaGR].forEach((p) => (p.mesh.visible = false)); kejut.update(-1); kejutE.update(-1); kaca.update(-1); uap.update(0, new V(), new V(1, 0, 0), 0); percik.update(-1, camera); [ledakU, ledakD, ledakB, ledakE].forEach((b) => b.update(-1)); hantam.update(-1);
    teks.update(t, -9, ""); judul.update(t, -9, ""); A.topeng(garda, false); A.tas(sena, true); X.jahitanEmas(sena, 0); A.sarungTangan(sena, "R", false, 0); A.gelang(sena, "Adik|9%"); kabelG.visible = t >= 37 && t < 39.5;
    const D = dunia(t), o = s.f(u, w, blok ? tBaru : t) || {}; if (blok) D.tau = tauBlok(b); kunci.intensity = o.kunci ? o.kunci[1] : 0; if (o.kunci) kunci.color.set(o.kunci[0]);
    for (const k of SEMUA_TOKOH) if (k.root.visible && k !== nala && k !== gMuda && k !== anak) { k.update(t, 1 / 30); }
    // sulaman setengah lambang di sarung tangan (dipasang setelah pose final)
    if (garda.root.visible && t >= 27 && !sulamP.grup.visible && SULAM_G(t)) sulam(sulamP, garda, "R", t, 1);
    if (sena.root.visible && t >= 48.5 && !sulamE.grup.visible) sulam(sulamE, sena, "R", t, 1);
    if (K.grup.visible) K.update(t, { lampu: 1.2, nyala: 1, retak: t > 41 ? 0.6 : 0.1 });
    // set
    const lukisan = !!o.lukis; KB.grup.visible = lukisan; KT.grup.visible = KN.grup.visible = KL.grup.visible = !lukisan;
    KT.jembatan.patah(o.patah != null ? o.patah : t > 37.6 ? 1 : 0); KT.jembatan.atapPecah(t >= 26.6);
    const kn = o.kn || {};
    if (o.kl) KN.update(t, { dalam: false, kapsul: new V(0, -40, 0), cahaya: 0 });
    else KN.update(t, { kamera: camera, kapsul: kn.kapsul || new V(0, -40, 0), cahaya: kn.cahaya || 0, retak: kn.retak || (t > 41 && t < 52 ? 0.5 : 0), getar: kn.getar || 0, ungu: kn.ungu || 0, angkat: kn.angkat || 0, dorong: kn.dorong || 0, dalam: !!kn.dalam });
    if (o.kl) KL.update(t, Object.assign({ dalam: true }, o.kl)); else KL.update(t, { dalam: false, daya: D.klinik, teks: t > 80 ? "TERSAMBUNG" : "9%" });
    KT.update(t, { kamera: camera, padam: { pusat: [-27, -8], r: D.padamR }, nyala: { pusat: [-2, -104], r: D.nyalaR }, kabel: D.kabel, soket: D.soket, klinik: D.klinik, cahayaKota: D.cahayaKota,
      hujan: { tau: D.tau, laju: 1, warna: o.hujanUngu ? [1.2, 0.4, 2.6] : null, opasitas: kn.dalam || o.kl ? 0 : 0.4 } });
    layar.impak(o.impak ? 1 : 0, Math.floor(t * 10));
    if (lukisan) { S.set({ bloom: 0.55, ambang: 1.0, ao: 1 }); S.render(t, PL.target()); PL.render(t, { putih: o.putih || 0, kuas: 7 }); }
    else { S.set({ bloom: 0.85, ambang: 0.9, ao: 0 }); S.render(t); }
    const el = document.getElementById("time"); if (el) el.textContent = tBaru.toFixed(2) + " · " + s.n;
    sebelum = t;
  }
  let main = false, tA = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR;
  // audio (audio-afterglow.m4a) jadi jam utama saat diputar
  const aud = new Audio("audio-afterglow.m4a"); aud.preload = "auto"; let audOk = true; aud.onerror = () => (audOk = false);
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; tA = performance.now() / 1000 - tm; if (audOk) { if (main) { aud.currentTime = tm; aud.play().catch(() => (audOk = false)); } else aud.pause(); } };
  seek.oninput = () => { tm = +seek.value; if (audOk) aud.currentTime = tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { if (audOk && !aud.paused) { tm = aud.currentTime; if (aud.ended || tm >= DUR - 0.02) { aud.currentTime = 0; aud.play(); tm = 0; } } else tm = (performance.now() / 1000 - tA) % DUR; seek.value = tm; update(tm); } })();
  window.Animatic = { update, render: update, DUR, SH, _: { sena, garda, KT, KN, KL, camera } };
  update(0.5);
})();
