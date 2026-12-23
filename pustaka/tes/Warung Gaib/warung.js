/* WARUNG GAIB — adegan final (9:16). Shot mengikuti PRA-PRODUKSI.md, waktu dikunci ke vo/vo-warung.mp3 (68,7 dtk). s = detik sejak awal shot.
   Warung di asal menghadap +Z (sama dengan lab, meja di asal). Jalan Lintas sepanjang X, aspal z 1,8–8,8. Truk parkir di x=-5,5 z=2,9 menghadap +X.
   Adegan kabin malam: truk di x=XD (hutan). Hutan rapat di z<-2,2 dan z>10,5. */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, V, cl, ss, lerp, v3, scene, camera, add, tk, kepala, CAM, RL, cam, ikut, keKepala } = K;
  const P = Math.PI, G = GerakLucu, GX = GerakX, PR = Properti, EK = G.EK;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const box = (w, h, d, m, par, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  // ---------------- set: tanah, jalan lintas, hutan ----------------
  const ZA = 1.8, ZB = 8.8, ZL = 3.5;   // tepi aspal & jalur kiri (arah +X)
  const tanah = add(new T3.Mesh(new T3.PlaneGeometry(600, 300), mat("#3a4a2a", 0.95)), "tanah"); tanah.rotation.x = -P / 2; tanah.receiveShadow = true;
  { const c = document.createElement("canvas"); c.width = 64; c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#2c2c30"; x.fillRect(0, 0, 64, 512); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},255,.04)`; x.fillRect(rnd() * 64, rnd() * 512, 2, 2); }
    x.fillStyle = "#e8e2c8"; x.fillRect(29, 0, 6, 256); x.fillRect(2, 0, 3, 512); x.fillRect(59, 0, 3, 512);
    const tx = new T3.CanvasTexture(c); tx.wrapT = T3.RepeatWrapping; tx.repeat.set(1, 120); tx.anisotropy = 8; tx.encoding = T3.sRGBEncoding;
    const as = add(new T3.Mesh(new T3.PlaneGeometry(ZB - ZA, 600), mat("#ffffff", 0.75, { map: tx })), "aspal"); as.rotation.set(-P / 2, 0, P / 2); as.position.set(0, 0.012, (ZA + ZB) / 2); as.receiveShadow = true; }
  for (const z of [ZA - 0.6, ZB + 0.6]) { const b = add(new T3.Mesh(new T3.PlaneGeometry(600, 1.2), mat("#7a6248", 0.95)), "bahu"); b.rotation.x = -P / 2; b.position.set(0, 0.008, z); b.receiveShadow = true; }
  // hutan sawit (instanced): batang + tajuk pelepah
  { const N = 520, bt = new T3.InstancedMesh(new T3.CylinderGeometry(0.22, 0.3, 1, 7), mat("#4a3a2a", 0.9), N), tj = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 1), mat("#2a4a22", 0.85, { flatShading: true }), N * 2), m4 = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler();
    let i = 0, j = 0; while (i < N) { const x = -140 + rnd() * 280, sisi = rnd() < 0.55, z = sisi ? -2.4 - rnd() * 34 : 10.6 + rnd() * 34; if (Math.abs(x) < 2.3 && z < 0 && z > -3.2) continue;
      const h = 3.5 + rnd() * 4; m4.compose(v3(x, h / 2, z), q.identity(), v3(1, h, 1)); bt.setMatrixAt(i++, m4);
      for (let k = 0; k < 2; k++) { e.set(rnd() * 0.5, rnd() * P, rnd() * 0.5); q.setFromEuler(e); const r = 1.6 + rnd() * 0.8; m4.compose(v3(x + (rnd() - 0.5) * 0.6, h + 0.2 + k * 0.4, z + (rnd() - 0.5) * 0.6), q, v3(r * 1.3, r * 0.45, r)); tj.setMatrixAt(j++, m4); } }
    bt.castShadow = tj.castShadow = true; bt.receiveShadow = tj.receiveShadow = true; add(bt, "pohon"); add(tj, "pohon"); }

  // ---------------- warung kayu (malam) & semak (pagi) di asal ----------------
  const warung = add(new T3.Group(), "warung"), kayu = mat("#6a4a2e", 0.85), kayuG = mat("#4a3220", 0.9), seng = mat("#7a7f86", 0.5, { metalness: 0.4 });
  box(3.8, 0.12, 2.3, kayuG, warung, 0, 0.06, -0.55); for (const [x, z] of [[-1.8, 0.5], [1.8, 0.5], [-1.8, -1.6], [1.8, -1.6]]) box(0.12, 2.5, 0.12, kayu, warung, x, 1.25, z);
  { const a = box(4.2, 0.06, 2.9, seng, warung, 0, 2.55, -0.5); a.rotation.x = 0.12; }
  box(3.7, 2.4, 0.08, kayu, warung, 0, 1.2, -1.62); box(0.08, 2.4, 1.0, kayu, warung, -1.82, 1.2, -1.1); box(0.08, 2.4, 1.0, kayu, warung, 1.82, 1.2, -1.1);
  for (let k = 0; k < 2; k++) { box(2.6, 0.04, 0.3, kayu, warung, 0, 1.15 + k * 0.45, -1.42); for (let n = 0; n < 6; n++) { const s = new T3.Mesh(new T3.CylinderGeometry(0.07, 0.07, 0.22, 12), mat(["#c8742a", "#e8e2c0", "#a83a2a"][(n + k) % 3], 0.4, { transparent: true, opacity: 0.85 })); s.position.set(-1.05 + n * 0.42, 1.28 + k * 0.45, -1.42); warung.add(s); } }
  { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#e8d8a8"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#8a1a12"; x.font = "900 78px Impact, Arial Black"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("WARUNG KOPI", 256, 68);
    const pn = new T3.Mesh(new T3.PlaneGeometry(1.6, 0.4), new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(c), roughness: 0.8 })); pn.position.set(0, 2.32, 0.56); warung.add(pn); }
  const meja = PR.meja({ lebar: 1.4, tinggi: 0.75 }); warung.add(meja); const MY = 0.75;
  const petro = new T3.Group(); petro.position.set(0.45, 1.95, 0.15); warung.add(petro);
  box(0.004, 0.4, 0.004, mat("#222"), petro, 0, 0.35, 0); const kaca = new T3.Mesh(new T3.SphereGeometry(0.08, 16, 12), new T3.MeshStandardMaterial({ color: lin("#fff2c0"), emissive: lin("#ffc860"), emissiveIntensity: 3 })); petro.add(kaca);
  const LAMPU = new T3.PointLight(0xffb060, 0, 16, 1.6); LAMPU.position.set(0.45, 1.85, 0.3); LAMPU.castShadow = true; LAMPU.shadow.mapSize.set(1024, 1024); warung.add(LAMPU);
  const semak = add(new T3.Group(), "semak"); { const mm = ["#3f8a34", "#4a9a3a", "#357a2e", "#5aa040"].map((h) => mat(h, 0.85, { flatShading: true }));
    for (let i = 0; i < 26; i++) { const m = new T3.Mesh(new T3.IcosahedronGeometry(0.35 + rnd() * 0.35, 1), mm[i % 4]); m.position.set((rnd() - 0.5) * 3.4, 0.3 + rnd() * 0.5, -1.3 + rnd() * 1.6); m.scale.y = 0.8; m.castShadow = m.receiveShadow = true; semak.add(m); } }

  // ---------------- truk, gelas ----------------
  const truk = add(PR.trukSawit({ jam: "02:00" }), "truk"), TT = truk.userData.titik, LT = 1.05, XD = -30, TRUK_PARKIR = [-5.5, 2.9];
  const lampuDepan = [-0.72, 0.72].map((x) => { const L = new T3.SpotLight(0xfff0c8, 0, 40, 0.5, 0.5, 1.2); L.position.set(x, LT + 0.48, 0.8); L.target.position.set(x * 2, 0, 14); truk.add(L, L.target); return L; });
  const gelas = add(PR.gelasKopi({ merek: "KOPI" }), "gelas"); { const c = document.createElement("canvas"); c.width = 512; c.height = 200; const x = c.getContext("2d"); x.fillStyle = "#f4ead2"; x.fillRect(0, 0, 512, 200); x.fillStyle = "#a8140e"; x.font = "italic 900 64px 'Comic Sans MS', cursive"; x.textAlign = "center"; x.fillText("Kok buru-buru,", 256, 82); x.fillText("Bang?", 256, 160);
    const bd = new T3.Mesh(new T3.CylinderGeometry(0.0455, 0.04, 0.075, 32, 1, true, P - 1.25, 2.5), new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(c), roughness: 0.6 })); bd.position.y = 0.075; gelas.add(bd); }
  const UAP = PR.uap(scene, { n: 8 }), BENDA = [gelas];
  const TW = (x, y, z) => { truk.updateMatrixWorld(true); return truk.localToWorld(v3(x, y, z)); };
  const gelasDasbor = () => TW(TT.gelasDasbor.x, TT.gelasDasbor.y, TT.gelasDasbor.z);
  const parkir = () => { truk.position.set(TRUK_PARKIR[0], 0, TRUK_PARKIR[1]); truk.rotation.set(0, P / 2, 0); };
  const melaju = (x) => { truk.position.set(x, 0, ZL); truk.rotation.set(0, P / 2, 0); };

  // ---------------- tokoh ----------------
  const udin = tk("bang_udin"), sumi = tk("mbah_sumi"), W1 = tk("ujang"), W2 = tk("pak_wiryo"), joni = tk("joni");
  const tangan = (k, s, target, pole, bentuk, w) => { k.ik("tangan" + s, target, pole); k.tangan(s, "santai", bentuk || "genggam", w == null ? 1 : w); };
  const berdiri = (k, t, x, z, a, e, lihat) => { k.root.visible = true; Gerak.diam(k, t + x * 3, { asal: [x, z], arah: a }); if (e) k.setEkspresiLangsung(e); k.lihat(lihat || null); };
  const bicara = (k, s, a, b, kuat) => { k.st.mulutTambah = s > a && s < b ? (kuat || 0.25) * Math.abs(Math.sin(s * 11)) : 0; };
  const mata = (k, s) => k.posisi("kepala").add(v3((s === "L" ? 1 : -1) * 0.09, 0.1, 0.24).applyQuaternion(k.root.quaternion));
  const gelasDi = (p, ry, rx) => { gelas.visible = true; gelas.position.copy(p); gelas.rotation.set(rx || 0, ry || 0, 0); };

  // sopir di kabin truk (di mana pun truk berada)
  function sopir(t) {
    udin.root.visible = true; const kw = TW(TT.kursi[0], 0, TT.kursi[1]); Gerak.duduk(udin, t, { kursi: [kw.x, kw.z], arah: truk.rotation.y, dudukY: 0.45, tDuduk: -5 }); udin.root.position.y += LT; udin.root.updateMatrixWorld(true);
  }
  const setir = (s) => tangan(udin, s, truk.userData.setirTangan(s), RL(udin, s === "L" ? 0.7 : -0.7, udin.U.pinggul, -0.2), "genggam");
  const jalanDepan = () => TW(-0.4, LT + 1.0, 12);
  function kantuk(t, u) {   // kartu 1
    sopir(t); setir("L"); setir("R"); const f = u % 2, turun = ss(f / 1.6) * (1 - ss((f - 1.65) / 0.12));
    udin.J.kepala.rotation.x += 0.5 * turun; udin.J.perut.rotation.x += 0.08 * turun; udin.st.kedipManual = cl(0.15 + turun * 1.1, 0, 1); udin.setEkspresiLangsung("datar"); udin.lihat(jalanDepan());
  }
  function sentak(t, u) {   // kartu 2 (sentak di u=0.5)
    sopir(t); setir("R"); const sk = u < 0.5 ? 0 : G.pegas(u - 0.5, 16, 7);
    udin.J.kepala.rotation.x += (u < 0.5 ? 0.5 * ss(u / 0.4) : 0.5 * (1 - ss((u - 0.5) / 0.08))) - 0.22 * sk; udin.J.perut.rotation.x -= 0.06 * sk;
    udin.setEkspresiLangsung(u < 0.5 ? "datar" : u < 1.4 ? "kaget" : "datar"); udin.st.kedipManual = u < 0.5 ? 0.95 : u < 1.2 ? 0 : u > 1.4 && u < 3.0 ? 1 : null;
    const kc = ss((u - 1.2) / 0.3) * (1 - ss((u - 3.0) / 0.35)), ist = truk.userData.setirTangan("L"), m = mata(udin, "L").add(v3(0.01 * Math.cos(u * 14), 0.012 * Math.sin(u * 14), 0));
    tangan(udin, "L", ist.lerp(m, kc), RL(udin, 0.6, udin.U.pinggul - 0.1, 0.1), "genggam"); udin.lihat(u < 1.2 || u > 3.2 ? jalanDepan() : null);
  }
  function warga(t, u0, noleh) {   // kartu 3: tiga sosok; noleh = detik sejak menoleh (<0 = belum)
    berdiri(sumi, t, 0, -0.55, 0); berdiri(W1, t, -1.0, 0.2, 0.9); berdiri(W2, t, 1.0, 0.15, -0.9); const C = CAM();
    [sumi, W1, W2].forEach((k, j) => { k.st.kedipManual = noleh >= 0 ? 0 : null; k.setEkspresiLangsung(noleh > 0.1 ? EK.BEKU : "kalem"); if (noleh >= 0) G.toleh(k, noleh, C, { maks: 1.2 }); k.lihat(noleh >= 0 ? C : kepala(j === 0 ? W1 : sumi)); if (noleh < 0) bicara(k, u0 + j * 0.3, 0, 99, 0.1); });
  }
  function udinMinum(t, u) {   // kartu 5 (di depan meja warung)
    berdiri(udin, t, 0.1, 0.62, P); const meja0 = v3(0.18, MY, 0.15), minum = udin.posisi("kepala").add(v3(0.03, -0.08, -0.29));   // telapak di depan dagu: ujung sedotan tepat di mulut
    const ambil = ss((u - 0.3) / 0.5), angkat = ss((u - 1.0) / 0.5) * (1 - ss((u - 3.2) / 0.5));
    tangan(udin, "R", RL(udin, -0.2, udin.U.pinggul, 0.05).lerp(meja0.clone().add(v3(0, 0.075, 0)), ambil).lerp(minum, angkat), RL(udin, -0.7, udin.U.pinggul - 0.15, 0.1), "genggam");
    if (u < 0.75) gelasDi(meja0, P); else { gelas.visible = true; GX.pegang(udin, "R", gelas, { geser: [0, -0.075, 0.025] }); gelas.rotation.set(0.2 * angkat, P, 0); gelas.position.y -= 0.075; }
    udin.lihat(u < 1.4 ? null : Math.sin(u * 3) > 0 ? v3(-1.5, 1.4, 0) : v3(1.5, 1.4, 0)); udin.setEkspresiLangsung(u > 1.3 ? "curiga" : "kalem");
  }
  function sodor(t, u) {   // kartu 4
    sumi.root.visible = true; G.sodor(sumi, t, u - 0.4, { asal: [0, -0.55], arah: 0, benda: gelas }); if (u < 0.4) gelasDi(v3(0.1, MY, -0.25)); gelas.rotation.y = 0;
    sumi.setEkspresiLangsung("senang"); sumi.st.kedipManual = 0; sumi.J.kepala.rotation.z += 0.18 * ss((u - 1.6) / 1.6); sumi.lihat(CAM());
  }
  // pagi: Udin & Joni di depan semak
  const UP = [1.6, 1.4], JP = [2.4, 2.0], A_UJ = Math.atan2(JP[0] - UP[0], JP[1] - UP[1]), A_JU = A_UJ + P, A_US = Math.atan2(-UP[0], -0.4 - UP[1]);
  function panik(t, u) { udin.root.visible = true; G.tunjuk(udin, t, u - 0.3, { asal: UP, arah: A_US, s: "R" }); udin.setEkspresiLangsung(u > 0.35 ? "kaget" : "kalem"); bicara(udin, u, 0.5, 3.4, 0.32); udin.lihat(u < 2.6 ? v3(0, 0.8, -0.4) : kepala(joni)); }
  function tawa(t, u) { joni.root.visible = true; G.terbungkuk(joni, t, u - 0.2, { asal: JP, arah: A_JU }); }
  function jelas(t, u, mode) {   // mode: "pelipis" | "tunjuk"
    joni.root.visible = true; if (mode === "pelipis") GX.gestur(joni, t, "pelipis", ss(u / 0.4), { asal: JP, arah: A_JU, u, s: "R" }); else G.tunjuk(joni, t, u, { asal: JP, arah: A_JU, s: "R" });
    joni.setEkspresiLangsung(mode === "pelipis" ? "licik" : "senang"); joni.lihat(kepala(udin));
  }
  const LUAR = () => { const p = TW(TT.luarPintu[0], 0, TT.luarPintu[1]); return [p.x, p.z]; };
  function bukaPintu(t, u) {   // kartu 9
    udin.root.visible = true; const [lx, lz] = LUAR(); Gerak.diam(udin, t, { asal: [lx, lz], arah: P - 1.0 }); const lega = ss(u / 0.5) * (1 - ss((u - 1.3) / 0.4));
    udin.J.kepala.rotation.x -= 0.25 * lega; udin.J.perut.rotation.x -= 0.06 * lega; udin.setEkspresiLangsung(u < 1.6 ? "senang" : "kalem"); bicara(udin, u, 0.2, 1.0, 0.12); udin.st.kedipManual = lega > 0.5 ? 1 : null;
    TT.pintu.rotation.y = 1.25 * ss((u - 2.1) / 1.0); truk.updateMatrixWorld(true); const g = TT.pintu.localToWorld(TT.gagang.clone()), raih = ss((u - 1.5) / 0.5) * (1 - ss((u - 3.3) / 0.4));
    tangan(udin, "R", RL(udin, -0.2, udin.U.pinggul, 0.05).lerp(g, raih), RL(udin, -0.7, udin.U.pinggul, -0.2), "genggam"); udin.lihat(u < 1.5 ? null : g);
  }
  function beku(t, s, tKaget) {   // kartu 10
    udin.root.visible = true; TT.pintu.rotation.y = 1.25; const [lx, lz] = LUAR(); Gerak.kaget(udin, t, tKaget, { asal: [lx, lz], arah: P - 1.0 }); const gd = gelasDasbor();
    if (t > tKaget + 0.7) { udin.setEkspresiLangsung(EK.NGERI); udin.st.kedipManual = 0; } else if (t < tKaget) udin.setEkspresiLangsung("kalem"); udin.lihat(gd);
  }
  const putarKe = (p, cp) => Math.atan2(cp.x - p.x, cp.z - p.z);   // rotasi gelas agar sisi +Z (merek) menghadap titik cp

  // ---------------- kamera relatif truk ----------------
  const camT = (p0, p1, l0, l1, mm0, mm1, gg) => (s, u) => ({ p: TW(...p0).lerp(TW(...p1), ss(u)), l: TW(...l0).lerp(TW(...l1), ss(u)), mm: lerp(mm0, mm1 == null ? mm0 : mm1, ss(u)), gg: gg == null ? 0.15 : gg });
  const KEPALA_SOPIR = [-0.4, LT + 1.22, 0.05];

  // ---------------- daftar shot ----------------
  const SHOT = [
    { t: 0, n: "1 HOOK crane: warung terang di hutan", w: "malam", m: "malam", lebar: true, teks: [[0, 2.7, "NGOPI DI<br>WARUNG GAIB"]], a(s, t) { parkir(); warga(t, s, -1); udinMinum(t, 1.2 + s * 0.3); },
      c: ikut((s, u) => { const k = ss(cl(s / 2.6, 0, 1)), A = v3(7, 24, 18), B = v3(3, 4, 7), C = v3(1.0, 1.6, 3.4), q = (a, b, c) => a.clone().multiplyScalar((1 - k) ** 2).add(b.clone().multiplyScalar(2 * k * (1 - k))).add(c.clone().multiplyScalar(k * k));
        return { p: q(A, B, C), l: v3(-1.5, 0, 0).lerp(v3(0, 1.2, -0.3), ss(k * 1.3)), mm: lerp(22, 30, k), gg: 0.15 }; }) },
    { t: 2.7, n: "2 Udin menyeruput kopi", w: "malam", m: "malam", subjek: () => udin, a(s, t) { parkir(); warga(t, s + 3, -1); udinMinum(t, 0.6 + s * 0.85); },
      c: ikut((s, u) => { const h = kepala(udin); return { p: h.clone().add(v3(-0.9, -0.15, -1.25).lerp(v3(-0.72, -0.15, -1.0), ss(u))), l: h.clone().add(v3(0, -0.2, 0)), mm: 30, gg: 0.2 }; }) },
    { t: 5.4, n: "3 truk melaju di jalan gelap", w: "malam", m: "dingin", lebar: true, a(s, t) { melaju(XD - 12 + s * 8); sopir(t); setir("L"); setir("R"); },
      c: ikut((s, u) => { const x = truk.position.x; return { p: v3(x + 1.5, 0.9, ZL + 6.5), l: v3(x - 1.2, 1.4, ZL), mm: 26, gg: 0.25 }; }) },
    { t: 7.5, n: "4 insert jam dasbor 02:00", w: "malam", m: "dingin", a(s, t) { melaju(XD); kantuk(t, 0.2); },
      c: camT([-0.05, LT + 1.12, 0.12], [-0.08, LT + 1.08, 0.18], [-0.14, LT + 0.9, 0.33], [-0.14, LT + 0.9, 0.33], 30, 26, 0.1) },
    { t: 9.2, n: "5 terkantuk (lewat kaca depan)", w: "malam", m: "redup", subjek: () => udin, isi: 0.9, a(s, t) { melaju(XD); kantuk(t, s * 0.9); },
      c: camT([0.0, LT + 1.4, 1.5], [-0.12, LT + 1.36, 1.2], KEPALA_SOPIR, KEPALA_SOPIR, 30, 30) },
    { t: 12.4, n: "6 TERSENTAK (punch)", w: "malam", m: "tegang", subjek: () => udin, punch: 0.25, isi: 0.9, a(s, t) { melaju(XD); sentak(t, 0.3 + s); },
      c: camT([-0.25, LT + 1.3, 0.95], [-0.28, LT + 1.3, 0.92], KEPALA_SOPIR, KEPALA_SOPIR, 32, 32, 0.25) },
    { t: 13.9, n: "7 POV: warung terang di tepi jalan", w: "malam", m: "malam", lebar: true, a(s, t) { melaju(-17 + 6 * (1 - Math.exp(-s * 0.9))); warga(t, s, -1); },
      c: (s, u) => { const p = TW(-0.4, LT + 1.32, 0.05), l = p.clone().add(v3(8, -0.6, 0)).lerp(v3(0, 1.3, -0.2), 0.35); return { p, l, mm: 28, gg: 0.3 }; } },
    { t: 15.5, n: "8 OTS Udin: semua diam", w: "malam", m: "tegang", subjek: () => sumi, a(s, t) { parkir(); warga(t, 9, -1); [sumi, W1, W2].forEach((k) => { k.st.mulutTambah = 0; k.setEkspresiLangsung("datar"); }); berdiri(udin, t, -0.45, 1.25, P + 0.3, "curiga", kepala(sumi)); },
      c: cam([0.75, 1.75, 2.35], [0.7, 1.72, 2.15], [-0.05, 1.35, -0.3], [-0.05, 1.35, -0.3], 30, 31) },
    { t: 17.8, n: "9 MENOLEH SERENTAK (low)", w: "malam", m: "seram", subjek: () => sumi, a(s, t) { parkir(); warga(t, 9, s - 0.05); },
      c: cam([0.1, 1.05, 2.0], [0.08, 1.12, 1.55], [0, 1.45, -0.2], [0, 1.48, -0.3], 28, 30, 0.1) },
    { t: 20.1, n: "10 Mbah Sumi menyodorkan kopi -> insert gelas", w: "malam", m: "malam", subjek: () => sumi, a(s, t) { parkir(); berdiri(W1, t, -1.0, 0.2, 0.9, EK.BEKU, CAM()); berdiri(W2, t, 1.0, 0.15, -0.9, EK.BEKU, CAM()); W1.st.kedipManual = W2.st.kedipManual = 0; sodor(t, 0.3 + s * 0.9); },
      c: ikut((s, u) => { const k = ss((s - 1.4) / 0.9), g = gelas.position; return { p: v3(0.95, 1.4, 1.3).lerp(g.clone().add(v3(0.32, 0.06, 0.42)), k), l: v3(0, 1.2, -0.35).lerp(g.clone().add(v3(0, 0.07, 0)), k), mm: lerp(30, 34, k), gg: 0.15 }; }) },
    { t: 22.8, n: "11 CU Mbah Sumi: Jangan lama-lama (low)", w: "malam", m: "seram", bicara: () => sumi, a(s, t) { parkir(); sodor(t, 2.3 + s * 0.5); bicara(sumi, s, 0.1, 1.5, 0.14); sumi.setEkspresiLangsung(s > 1.4 ? EK.BEKU : "senang"); },
      c: keKepala(sumi, [0.15, -0.38, 1.05], [0.12, -0.34, 0.9], 32, [0, -0.15, 0], 0.15) },
    { t: 24.9, n: "12 pagi: Udin & Joni kembali", w: "pagi", m: "cerah", lebar: true, a(s, t) { parkir(); udin.root.visible = joni.root.visible = true; Gerak.jalan(udin, s, { asal: [-3.8, 1.2], arah: P / 2, gaya: "santai" }); Gerak.jalan(joni, s, { asal: [-3.4, 1.9], arah: P / 2, gaya: "santai" }); udin.setEkspresiLangsung("curiga"); joni.setEkspresiLangsung("senang"); joni.lihat(kepala(udin)); },
      c: ikut((s, u) => { const x = udin.posisi("pinggul").x; return { p: v3(x + 3.6, 1.45, 3.4), l: v3(x + 0.2, 1.2, 1.5), mm: 28, gg: 0.25 }; }) },
    { t: 27.7, n: "13 warung tak ada, cuma semak (cocok shot 1)", w: "pagi", m: "cerah", lebar: true, a(s, t) { parkir(); berdiri(udin, t, -1.4, 1.6, 2.6, "kaget", v3(0, 0.6, -0.4)); berdiri(joni, t, -2.0, 1.95, 2.4, "kalem", v3(0, 0.6, -0.4)); },
      c: cam([1.6, 3.4, 4.9], [1.0, 1.6, 3.4], [0, 0.7, -0.4], [0, 1.0, -0.3], 28, 30, 0.12) },
    { t: 30.3, n: "14 Udin panik: kampung gaib!", w: "pagi", m: "cerah", bicara: () => udin, a(s, t) { parkir(); panik(t, s); berdiri(joni, t, JP[0], JP[1], A_JU, "curiga", kepala(udin)); },
      c: ikut((s, u) => { const h = kepala(udin); return { p: v3(0.05, 1.45, 0.95).lerp(v3(0.25, 1.45, 1.05), ss(u)), l: h.clone().add(v3(0, -0.15, 0)), mm: 30, gg: 0.2 }; }) },
    { t: 33.6, n: "15 Joni tertawa (two-shot)", w: "pagi", m: "cerah", subjek: () => joni, a(s, t) { parkir(); tawa(t, s); berdiri(udin, t, UP[0], UP[1], A_UJ, "kaget", kepala(joni)); },
      c: cam([0.6, 0.8, 1.85], [0.75, 0.82, 1.85], [2.4, 1.1, 2.0], [2.4, 1.1, 2.0], 28, 30) },
    { t: 35.9, n: "16 Joni: Gaib apaan. Abang ngantuk! (low)", w: "pagi", m: "cerah", bicara: () => joni, a(s, t) { parkir(); jelas(t, s, "tunjuk"); bicara(joni, s, 0.1, 2.6, 0.24); berdiri(udin, t, UP[0], UP[1], A_UJ, "curiga", kepala(joni)); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: v3(2.1, 1.0, 0.45).lerp(v3(2.15, 1.02, 0.65), ss(u)), l: h.clone().add(v3(0, -0.1, 0)), mm: 30, gg: 0.2 }; }) },
    { t: 38.9, n: "17 jalan lurus tanpa ujung (autopilot)", w: "malam", m: "kilas", lebar: true, a(s, t) { melaju(XD - 20 + s * 9); },
      c: ikut((s, u) => { const x = truk.position.x; return { p: v3(x - 9, 4.2, ZL + 1.2), l: v3(x + 8, 1.0, ZL), mm: 26, gg: 0.15 }; }) },
    { t: 41.3, n: "18 HIGHWAY HYPNOSIS (Joni pelipis)", w: "pagi", m: "cerah", bicara: () => joni, label: [0.9, 99], labelTeks: "HIGHWAY HYPNOSIS<small>jalan lurus berjam-jam = otak autopilot</small>", a(s, t) { parkir(); jelas(t, s, "pelipis"); bicara(joni, s, 0, 0.6, 0.2); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(-1.15, -0.12, -0.75).lerp(v3(-1.0, -0.12, -0.65), ss(u))), l: h.clone().add(v3(0, -0.22, 0)), mm: 30, gg: 0.15 }; }) },
    { t: 43.7, n: "19 kilas kabin: mata tertutup", w: "malam", m: "kilas", subjek: () => udin, isi: 0.9, teks: [[0.3, 2.8, "1–30 DETIK", "tahun"]], a(s, t) { melaju(XD); kantuk(t, 1.2 + s * 0.25); udin.st.kedipManual = 1; },
      c: camT([-0.05, LT + 1.38, 1.3], [-0.15, LT + 1.34, 1.05], KEPALA_SOPIR, KEPALA_SOPIR, 30, 31) },
    { t: 46.5, n: "20 mata melek tapi kosong: MICROSLEEP", w: "malam", m: "kilas", subjek: () => udin, isi: 0.9, label: [2.0, 99], labelTeks: "MICROSLEEP<small>otak tidur 1–30 detik, mata tetap melek</small>", a(s, t) { melaju(XD); sopir(t); setir("L"); setir("R"); udin.setEkspresiLangsung(EK.BEKU); udin.st.kedipManual = 0.05; udin.lihat(jalanDepan()); },
      c: camT([-0.28, LT + 1.3, 0.75], [-0.3, LT + 1.29, 0.62], KEPALA_SOPIR, KEPALA_SOPIR, 32, 34, 0.1) },
    { t: 49.6, n: "21 semak berubah jadi warung (halusinasi)", w: "senja", m: "kilas", lebar: true, a(s, t) { parkir(); const k = ss((s - 0.4) / 1.6); warung.visible = true; warung.scale.set(1, Math.max(0.001, k), 1); semak.scale.set(1, Math.max(0.001, 1 - k), 1); if (k > 0.9) warga(t, s, -1); LAMPU.intensity = 6 * k; },
      c: cam([1.3, 1.7, 5.2], [1.2, 1.65, 4.9], [0, 1.0, -0.3], [0, 1.05, -0.3], 28, 28, 0.1) },
    { t: 52.2, n: "22 HALUSINASI HIPNAGOGIK (Joni)", w: "pagi", m: "cerah", bicara: () => joni, label: [0.5, 99], labelTeks: "HALUSINASI HIPNAGOGIK<small>setengah tidur, otak bikin gambar senyata film</small>", a(s, t) { parkir(); jelas(t, 1 + s, "tunjuk"); berdiri(udin, t, UP[0], UP[1], A_UJ, "kaget", kepala(joni)); },
      c: ikut((s, u) => { const h = kepala(joni); return { p: h.clone().add(v3(-0.35, -0.15, -1.25).lerp(v3(-0.3, -0.15, -1.1), ss(u))), l: h.clone().add(v3(0, -0.2, 0)), mm: 30, gg: 0.15 }; }) },
    { t: 54.4, n: "23 Joni menepuk bahu: cuma mimpi", w: "pagi", m: "lega", bicara: () => joni, a(s, t) { parkir(); berdiri(udin, t, UP[0], UP[1], 0.15, s > 1.6 ? "senang" : "kalem", kepala(joni)); berdiri(joni, t, UP[0] + 0.55, UP[1] + 0.15, -0.3, "senang", kepala(udin)); bicara(joni, s, 0.1, 2.3, 0.22);
        const y = udin.U.pinggul + udin.U.bahuY + 0.03, w = ss((s - 0.3) / 0.4); tangan(joni, "R", RL(joni, -0.2, joni.U.pinggul, 0.05).lerp(RL(udin, 0.17, y, 0), w).add(v3(0, 0.02 * Math.max(0, Math.sin(s * 9)) * w, 0)), RL(joni, -0.7, joni.U.pinggul, -0.2), "buka"); },
      c: cam([1.75, 1.45, 4.3], [1.85, 1.45, 4.0], [1.85, 1.3, 1.5], [1.85, 1.32, 1.5], 28, 30) },
    { t: 57.9, n: "24 Udin lega, membuka pintu truk", w: "pagi", m: "lega", subjek: () => udin, a(s, t) { parkir(); bukaPintu(t, 0.2 + s * 0.95); },
      c: ikut((s, u) => { const h = kepala(udin); const k = ss((s - 1.8) / 1.3); return { p: v3(-4.3, 2.5, 5.6).lerp(v3(-4.4, 2.45, 5.5), ss(u)).lerp(v3(-5.0, 3.6, 5.3), k), l: h.clone().add(v3(0.2, -0.25, -0.2)), mm: lerp(28, 30, k), gg: 0.2 }; }) },
    { t: 61.4, n: "25 OTS ke dasbor -> gelas (punch di 'gelas')", w: "pagi", m: "dingin", a(s, t) { parkir(); beku(t, s, 999); udin.setEkspresiLangsung("kalem"); const gd = gelasDasbor(); gelasDi(gd, putarKe(gd, CAM())); },
      c: ikut((s, u) => { const gd = gelasDasbor(), dk = TW(-0.55, LT + 0.98, 0.42), k = ss((s - 1.3) / 0.5), pk = ss((s - 1.5) / 1.0); return { p: v3(-6.5, 2.3, 5.1).lerp(gd.clone().add(v3(-0.55, 0.3, 0.75)), pk), l: dk.lerp(gd.clone().add(v3(0, 0.06, 0)), k), mm: 30, gg: 0.12 }; }) },
    { t: 64.0, n: "26 ECU gelas: masih berasap", w: "pagi", m: "dingin", a(s, t) { parkir(); TT.pintu.rotation.y = 1.25; const gd = gelasDasbor(); gelasDi(gd, putarKe(gd, CAM())); UAP.update(t, gd.clone().add(v3(0, 0.1, 0)), 0.7); },
      c: camT([-0.3, LT + 1.06, 0.12], [-0.22, LT + 1.04, 0.2], [0.08, LT + 1.02, 0.44], [0.08, LT + 1.03, 0.44], 30, 34, 0.08) },
    { t: 65.7, n: "27 gelas berputar: tulisan tangan", w: "pagi", m: "dingin", a(s, t) { parkir(); TT.pintu.rotation.y = 1.25; const gd = gelasDasbor(), a0 = putarKe(gd, CAM()); gelasDi(gd, a0 - P * ss((s - 0.1) / 1.3)); UAP.update(t, gd.clone().add(v3(0, 0.1, 0)), 0.6); },
      c: camT([-0.18, LT + 1.04, 0.2], [-0.15, LT + 1.035, 0.23], [0.08, LT + 1.025, 0.44], [0.08, LT + 1.025, 0.44], 34, 36, 0.06) },
    { t: 67.5, n: "28 Udin membeku (high-angle)", w: "pagi", m: "beku", subjek: () => udin, teks: [[0.0, 2.5, "“KOK BURU-BURU,<br>BANG?”"]], a(s, t) { parkir(); beku(t, s, 67.55); const gd = gelasDasbor(); gelasDi(gd, putarKe(gd, CAM()) - P); UAP.update(t, gd.clone().add(v3(0, 0.1, 0)), 0.6); },
      c: ikut((s, u) => { const h = kepala(udin); return { p: TW(-0.9, LT + 0.95, 0.1).lerp(TW(-0.92, LT + 0.92, 0.05), ss(u)), l: h.clone().add(v3(0, -0.18, 0)), mm: 30, gg: 0.1 }; }) },
  ];
  const DUR = 70.0;
  const KUNING = new Set(["WARUNG", "GAIB", "NGOPI", "LAMPUNG", "TERPEJAM", "TERANG", "BERKEDIP", "KOPI", "SEMAK", "NGANTUK", "AUTOPILOT", "HIGHWAY", "HYPNOSIS", "MICROSLEEP", "HALUSINASI", "HIPNAGOGIK", "MIMPI", "GELAS", "BERASAP", "BURU-BURU", "TIDAK", "PERNAH", "ADA"]);
  const GRADE = { malam: { sat: 1.0, kon: 1.08, suhu: 0.02, exp: 1.25, vig: 0.4 }, dingin: { sat: 0.82, kon: 1.08, suhu: -0.06, exp: 1.15, vig: 0.38 }, redup: { sat: 0.9, kon: 1.06, suhu: -0.02, exp: 1.2, vig: 0.38 },
    tegang: { sat: 0.9, kon: 1.12, suhu: -0.03, exp: 1.15, vig: 0.42 }, seram: { sat: 0.75, kon: 1.14, suhu: -0.08, exp: 1.1, vig: 0.48 }, cerah: { sat: 1.15, kon: 1.05, suhu: 0.05, exp: 1.02, vig: 0.22 },
    lega: { sat: 1.1, kon: 1.03, suhu: 0.12, exp: 1.03, vig: 0.24 }, kilas: { sat: 0.85, kon: 1.0, suhu: 0.22, exp: 1.15, vig: 0.45 }, beku: { sat: 0.55, kon: 1.12, suhu: -0.1, exp: 0.92, vig: 0.5 } };
  const H_ = "hijau", M_ = "merah", K_ = "kuning", P_ = "putih";
  const PIL = [[5.4, 9.15, "02.00 · 16 JAM NYETIR", K_], [9.2, 12.35, "BANG UDIN · SOPIR SAWIT", P_], [13.9, 17.75, "WARUNG DI TENGAH HUTAN", K_], [17.8, 20.05, "NGGAK BERKEDIP", M_],
    [24.9, 30.25, "PAGINYA · LOKASI SAMA", P_], [30.3, 33.55, "KATA UDIN: GAIB", M_], [33.6, 38.85, "KATA JONI: NGANTUK", H_], [54.4, 57.85, "CUMA MIMPI", H_]];
  K.mulai({ nama: "WarungGaib", DUR, SHOT, BENDA, KUNING, GRADE, PIL, KATA: window.KATA_WARUNG, label: "", env: ["malam", "pagi", "senja"],
    EFEK: [{ t: 17.82, d: 0.8, jenis: "garis", warna: EfekKomik.WARNA.merah }, { t: 67.5, d: 1.0, jenis: "garis", warna: EfekKomik.WARNA.ungu }],
    reset(t, sh) {
      const malam = sh.w === "malam"; warung.visible = malam; semak.visible = !malam; warung.scale.set(1, 1, 1); semak.scale.set(1, 1, 1); TT.pintu.rotation.y = 0; parkir(); UAP.update(t, v3(0, -9, 0), 0);
      LAMPU.intensity = malam ? 6 * (sh.t === 22.8 ? 0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 11) : 1) : 0; kaca.material.emissiveIntensity = malam ? 3 : 0.2; lampuDepan.forEach((L) => (L.intensity = malam ? 8 : 0));
    } });
})();
