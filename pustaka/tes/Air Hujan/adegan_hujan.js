/* AIR HUJAN — adegan 9:16 (naskah v8b, VO narator 117,9 dtk). Waktu potongan dari DAFTAR_ADEGAN.md v1 (kunci ke kata VO, kata-hujan.js).
   Set: set-hujan.js · properti: properti-hujan.js · gerak: gerak-hujan.js (GH) + GA + GerakJalan.
   Cek: node lembar.js Air_Hujan.html AirHujan _cek/s1.jpg 1 16 1 270 · (dari tes) node cek-kamera.js "Air Hujan/Air_Hujan.html" AirHujan 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, PH = PropHujan, S = SetHujan.buat(K), GH = GerakHujan.buat(K), J = GerakJalan;
  const KATA = window.KATA_HUJAN, DUR = 119.878;
  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const nl = tk("nala", "nala", "Nala"), na = tk("nalaJ", "nala_almamater", "Nala"), dr = tk("darsih", "bu_darsih", "Bu Darsih"), uj = tk("ujo", "mang_ujo", "Sopir pikap"), yy = tk("yayuk", "bu_yayuk", "Penjual es teh"),
    wa = tk("wati", "wati", "Ibu Nala"), bs = tk("basuki", "pak_basuki", "Warga"), mb = tk("mbah", "mbah_giman", "Warga"), jk = tk("jaka", "jaka", "Pembeli"), rt = tk("retno", "bu_retno", "Pemilik toko"), pt = tk("petugas", "petugas_loket", "Petugas loket"),
    sd = ["sd_a", "sd_b", "sd_c", "sd_d"].map((n, i) => tk("sd" + i, n, "Anak SD")), ds = tk("dion", "dion", "Pembeli"), rz = tk("rizal", "rizal", "Pembeli");
  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; }, B = {};
  B.hp = bd("hp", PH.hpStory()); B.es = bd("esBening", PH.esBatu({ keruh: false, s: 1.4 })); B.esK = bd("esKeruh", PH.esBatu({ keruh: true, s: 1.4 })); B.esK2 = bd("esKeruh2", PH.esBatu({ keruh: true, s: 1.4 }));
  B.kantong = bd("kantong", PH.kantongEs({})); B.pecah = bd("esPecah", PH.esPecah()); B.ser1 = bd("serutan1", PH.serutan({ s: 1.2 })); B.ser2 = bd("serutan2", PH.serutan({ s: 1.2 })); B.kpl = bd("kepalan", PH.serutan({ s: 0.7 }));
  B.kepal = bd("esKepal", PH.esKepal()); B.kepal3 = [0, 1, 2].map((i) => bd("esKepalB" + i, PH.esKepal()));
  B.ul = bd("ulekan", PH.ulekan()); B.kuas = bd("kuas", PH.kuasRoll()); B.sikat = bd("sikat", PH.sikat()); B.amplop = bd("amplop", PH.amplopUKT({ uang: true })); B.uang = bd("uang", Properti.uang({ nominal: 50 })); B.uang2 = bd("uang2", Properti.uang({ nominal: 50 }));
  B.cool = bd("coolBawa", PH.coolBox({ isi: "keruh" })); B.coolW = bd("coolWarung", PH.coolBox({ isi: "keruh" })); B.coolSD = bd("coolSD", PH.coolBox({ isi: "kepal" })); B.jer = bd("jeriken", PropTelur.jeriken({})); B.drumBawa = bd("drumBawa", PH.drum()); { const g = new K.T3.Group(), m = new K.T3.Mesh(new K.T3.CylinderGeometry(0.05, 0.05, 0.76, 18), new K.T3.MeshStandardMaterial({ color: "#e6e8e4", roughness: 0.45 })); m.rotation.z = P / 2; m.castShadow = true; g.add(m); B.pipa = bd("pipaLepas", g); }
  B.fzPikap = bd("freezerPikap", PH.freezer({ isi: 0 })); B.ffP = bd("ffPenjelas", PH.firstFlush({ tinggi: 1.9, cabang: 0.8 })); B.drumP = bd("drumPenjelas", PH.drum());
  B.pulpen = bd("pulpen", new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(P / 2), new T3.MeshStandardMaterial({ color: 0x1f3f8a, roughness: 0.4 })));
  B.gelas = bd("gelasEsTeh", Properti.gelasEs ? Properti.gelasEs("kecil", {}) : new T3.Mesh(new T3.CylinderGeometry(0.035, 0.028, 0.11, 16), new T3.MeshStandardMaterial({ color: 0xc8742a, transparent: true, opacity: 0.8 })));
  B.susu = bd("susuCokelat", new T3.Mesh(new T3.CylinderGeometry(0.006, 0.01, 0.16, 8), new T3.MeshStandardMaterial({ color: new T3.Color("#5a3218").convertSRGBToLinear(), roughness: 0.3 })));
  B.flag = bd("redFlag", PropRush.labelGame("RED FLAG", { lebar: 0.9, warna: "#ff3a3a" }));
  B.motor = [0, 1, 2, 3].map((i) => bd("motor" + i, Properti.motorMatic({ warna: ["#d8322a", "#2a7ad8", "#2fa85a", "#e8a020"][i] })));
  B.coolMotor = [0, 1, 2, 3].map((i) => bd("coolMotor" + i, PH.coolBox({ isi: "bening" })));
  B.cups = bd("deretKepal", (() => { const g = new T3.Group(), p = PH.esKepal(); for (let i = 0; i < 48; i++) { const c = p.clone(); c.position.set((i % 8) * 0.1 - 0.35, 0, Math.floor(i / 8) * 0.1 - 0.25); g.add(c); } return g; })());
  B.kantongTumpuk = bd("kantongTumpuk", (() => { const g = new T3.Group(); for (let i = 0; i < 30; i++) { const k = PH.kantongEs({}); k.position.set((i % 6) * 0.1 - 0.25, Math.floor(i / 18) * 0.1, (Math.floor(i / 6) % 3) * 0.1); k.rotation.y = i; k.scale.setScalar(0.9); g.add(k); } return g; })());
  // ---------- bantu ----------
  const { ada, tg, cekam, jari, pas, genggam } = GH, EX = GA.E;
  const e = (k, x) => { k.setEkspresiLangsung(EX[x] || x); return k; };
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const diri = (k, x, z, a, t, ex, y) => GH.diri(k, x, z, a, t, ex, y);
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), maju = (k) => aL(k, 0, 0, 1);
  const kp = (k) => k.posisi("kepala").add(v3(0, 0.08, 0));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  const tunjuk = (k, s, ke, w) => { k.root.updateMatrixWorld(true); const b = k.posisi("bahu" + s), d = ke.clone().sub(b).normalize(); tg(k, s, b.clone().addScaledVector(d, J.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  const lambai = (k, s, u) => { const y = J.tBahu(k), T = J.pjL(k), g = Math.sin(u * 9); J.tel(k, s, [(s === "L" ? 1 : -1) * (k.U.bahuX + 0.1 + 0.06 * g), y + T * 0.75, 0.1], [0, 0.05, 1], [0.3 * g, 1, 0], [(s === "L" ? 1 : -1) * 0.7, y, -0.1], 1); k.tangan(s, "santai", "buka", 1); };
  const keMulut = (k, s, b, w) => { k.root.updateMatrixWorld(true); const m = kp(k).add(v3(0, -0.07, 0)).addScaledVector(maju(k), 0.2); cekam(k, s, m.clone().add(aL(k, s === "L" ? 0.04 : -0.04, -0.05, 0)), aL(k, s === "L" ? -1 : 1, 0, 0), v3(0, 1, 0), 0.03, 0.06, w); jari(k, s, 0.55, 0.7, 0.4); if (b) { b.rotation.set(-0.5 * (w == null ? 1 : w), 0, 0); GH.tempelGagang(k, s, b, v3(0, 0.03, 0)); } };   // gelas selalu di genggaman, bukan melayang di depan mulut
  // baju belepotan lumut (adegan 22): warnai bagian badan, bukan kepala & tangan
  const ijo = (() => { const asli = new Map(); return (k, w) => { k.root.traverse((m) => { if (!m.isMesh || !m.material || !m.material.color) return; let p = m, skip = false; for (; p && p !== k.root; p = p.parent) if (/kepala|tangan|telapak|leher/i.test(p.name)) skip = true; if (skip) return; if (!asli.has(m)) asli.set(m, [m.material, m.material.clone()]); const [a, c] = asli.get(m); if (w <= 0) { m.material = a; return; } c.color.copy(a.color).lerp(new T3.Color(0.16, 0.42, 0.1), 0.55 * w); m.material = c; }); }; })();
  // ---------- titik set ----------
  const T = S.T, D = S.drum, PK = T.paku, MJ = T.meja, ff = S.ff;
  const NALA_PAKU = [PK.x - 0.3, PK.z - 0.34], KERAN = T.keran, AP = Math.atan2(0.3, 0.34) - 0.55, TY = 0.18;   // Nala serong 3/4 dari paku agar wajah terlihat dari halaman   // Nala menghadap +X ke paku, berdiri di teras
  const DARSIH = [-1.5, 7.75], DY = 0.36;
  const FZ = [-5.6, -4.5, -3.4].map((x) => v3(x, 0, -4.6));
  const ES_T = (x, z) => S.meja.localToWorld(v3(x, 0.55, z));
  // ---------- kamera ----------
  const cam = K.cam;
  const keWajah = (k, d0, d1, mm, off, dy) => (s, u) => { const h = kp(k).add(v3(0, dy || 0, 0)), a = K.hadap(k) + (off || 0), d = lerp(d0, d1, ss(u)); return { p: h.clone().add(v3(Math.sin(a) * d, 0.02, Math.cos(a) * d)), l: h, mm: mm || 45, gg: 0.08 }; };
  const orbit = (pusat, r, a0, a1, y0, y1, mm) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat; return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.clone(), mm, gg: 0.05 }; };
  const CD = cam([1.75, 1.05, 2.7], [1.75, 1.05, 2.7], [4.05, 0.72, -0.35], [4.05, 0.72, -0.35], 30, 30);   // SUDUT TETAP drum (15, 18, 28)
  // ---------- teks ----------
  const SIM = (d) => [0, d || 9, "Simulasi, hasil bisa beda", "catatan"], HIT = (a, b, h) => [a, b, h, "hitung"], GM = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], LB = (a, b, h) => [a, b, h, "lbl"], JUDUL = (b) => [0, b, "AIR HUJAN DIBUANG?!", "judul"];
  // ---------- buku: isi tiap tahap ----------
  const BK = {
    sketsa: [{ t: "RENCANA:" }, { t: "awan → atap → drum" }, { t: "→ freezer → ES BATU!" }],
    rugi: [{ t: "Modal  Rp4 juta" }, { t: "1.000 × Rp2.000" }, { t: "= Rp2 juta" }, { t: "Rugi  −Rp2 juta", merah: true }],
    untung: [{ t: "Es batu 3.000 × 2rb" }, { t: "= Rp6 juta" }, { t: "Kepal 1.000 × 5rb" }, { t: "= Rp5 juta" }, { t: "6 + 5 − 5 − 2 = 4" }, { t: "BERSIH Rp4 juta", merah: true }] };
  const tulisBuku = (bk, n, q, ling, merah) => S.buku.userData.tulis(bk, n, q, ling, merah);
  // ---------- shot ----------
  const SHOT = [], X = (t, n, opt, a, c) => SHOT.push(Object.assign({ t, n, w: "siang", m: "cerah", isi: 1.2, a, c }, opt));
  const Tm = [0, 1.73, 3.16, 6, 7.35, 9.06, 10.67, 11.94, 13.65, 14.82, 17.31, 19.61, 21.36, 22.95, 24.08, 25, 27.32, 29.66, 31.43, 32.68, 35.38, 37.18, 39.38, 40.92, 43.58, 44.5, 47.13, 49.57, 50.81, 52.96, 54.74, 57.12, 58.76, 60.71, 62.09, 64.31, 66.26, 67.83, 69.39, 70.59, 72.87, 74.39, 76.67, 77.57, 79.21, 80.4, 83.06, 85.4, 87.01, 89.1, 91.92, 92.83, 93.72, 95.11, 97.06, 98.2, 100.06, 102.29, 105.14, 106.91, 108.75, 110.64, 112.46, 114, 115.75, 117.32];
  let iT = 0; const t_ = () => Tm[iT++];

  // ===== DEMO 1: hook, ejekan, siasat =====
  // 1 jaket digantung, keran menyembur cokelat di belakang
  X(t_(), "01 Nala gantung jaket, keran menyembur", { m: "hook", w: "pagi", isi: 1.35, set: { isi: 0.3, ff: 0.9 }, teks: [JUDUL(1.73)] }, (s, t) => { ff.userData.semburan(1, t); GH.ada(nl, "kalem"); GH.gantungJaket(nl, t, s + 0.25, o(...NALA_PAKU, AP, TY), { s: "L", jaket: S.jaket, paku: S.paku }); },
    (s, u) => { const c = K.potret(nl, "sedang", { sudut: -0.35, mm: 35, gg: 0.05, skala: 1.1 })(s, u); c.p.y += 0.22; c.l.y += 0.22; return c; });
  // 2 jongkok buka keran lebar, kamera naik dari keran ke talang lalu wajah
  X(t_(), "02 Buka keran, air cokelat dibuang", { m: "hook", w: "pagi", set: { isi: 0.3, ff: 0.8 }, teks: [JUDUL(1.43)] }, (s, t) => { ff.userData.semburan(0.7 + 0.3 * ss(s / 0.6), t); GH.ada(nl, "serius"); GH.jongkokKeran(nl, t, s + 0.4, Object.assign(o(KERAN.x + 0.3, KERAN.z + 0.25, 0.15), { lihat: v3(KERAN.x - 0.1, 0.1, KERAN.z + 0.9) }), { keran: KERAN }); },
    K.potret(nl, "penuh", { sudut: 0.2, naik: 0.3, mm: 32, gg: 0.05 }));
  // 3 balik bahu Nala: Bu Darsih tertawa di seberang
  X(t_(), "03 Bu Darsih ketawa (balik bahu Nala)", {}, (s, t) => { diri(nl, 0.9, 1.5, had(0.9, 1.5, ...DARSIH), t, "datar"); nl.lihat(kp(dr)); GH.ada(dr, "girang"); GH.ngakakTunjuk(dr, t, s, o(...DARSIH, P + 0.15, DY), { ke: kp(nl) }); diri(mb, -0.45, 7.95, P - 0.3, t, "senang", DY); mb.lihat(kp(dr)); },
    cam([1.75, 1.45, 0.45], [1.7, 1.45, 0.6], [-1.3, 1.15, 7.75], [-1.3, 1.15, 7.75], 46, 50));
  // 4a Bu Darsih bicara, menunjuk jaket di paku
  X(t_(), "04a Darsih: Kuliah aja berhenti", { subjek: () => dr, bicara: () => dr }, (s, t) => { diri(dr, ...DARSIH, P + 0.2, t, "licik", DY); tunjuk(dr, "R", PK, ss(s / 0.35)); dr.lihat(PK); diri(mb, -0.45, 7.95, P - 0.3, t, "senang", DY); },
    (s, u) => { const h = kp(dr); return { p: h.clone().add(v3(0.35, -0.2, -2.6 + 0.4 * ss(u))), l: h.clone().add(v3(0, -0.3, 0)), mm: 38, gg: 0.06 }; });
  // 4b pura-pura menuang jeriken
  X(t_(), "04b Darsih: air gratis malah dibuang", { subjek: () => dr, bicara: () => dr }, (s, t) => { GH.ada(dr, "licik"); GH.tuangJeriken(dr, t, s, o(...DARSIH, P, DY), { jer: B.jer, lihat: v3(0.5, 1, 0.5) }); diri(mb, -0.45, 7.95, P - 0.3, t, "senang", DY); mb.lihat(B.jer.position); },
    cam([-2.9, 1.25, 5.6], [-0.5, 1.25, 5.6], [-1.6, 1.0, 7.75], [-1.2, 1.0, 7.75], 34, 34));
  // 5 Nala senyum tipis, tepuk paralon
  X(t_(), "05 Nala punya rencana", { m: "hangat" }, (s, t) => { GH.ada(nl, "senang"); GH.tepukParalon(nl, t, s, o(3.36, 0.42, 0.1), { titik: v3(3.07, 1.12, 0.2) }); nl.lihat(v3(3.75, 1.15, 1.9)); },
    K.potret(nl, "dekat", { sudut: 0.25, mm: 40, gg: 0.05 }));
  // 6a drone: laut ke kampung
  X(t_(), "06a Kampung di pinggir laut", { sisip: true }, (s, t) => { S.atur({}); diri(nl, 1.2, 1.3, 0, t, "kalem"); }, cam([3, 24, -42], [2, 15, -14], [0, 0, -2], [0, 0, 0], 32, 32));
  // 6b kemarau, sumur asin
  X(t_(), "06b Kemarau, sumur asin", { set: { kemarau: 1 }, w: "siang", m: "panas" }, (s, t) => { diri(bs, -8.55, 0.85, had(-8.55, 0.85, -8, 1.4) + 0.5, t, s > 0.5 ? "sakit" : "kalem"); keMulut(bs, "R", null, ss((s - 0.2) / 0.4)); bs.lihat(v3(-8, 0.6, 1.4)); diri(mb, -7.25, 0.75, had(-7.25, 0.75, -8, 1.4), t, "sedih"); },
    cam([-5.8, 1.9, 4.6], [-6.9, 1.35, 3.2], [-7.7, 0.9, 1.7], [-7.95, 0.7, 1.45], 30, 34));
  // 7a gerobak jeriken: warga menyerahkan uang, Bu Darsih menghitung
  const GA_ = S.gerobakAir.position;
  X(t_(), "07a Air jeriken mahal", {}, (s, t) => { const xd = GA_.x - 0.6, zd = GA_.z - 0.35; GH.ada(dr, "licik"); const p = GH.sodorUang(dr, t, 0.6, o(xd, zd, had(xd, zd, GA_.x + 0.6, GA_.z - 1.4)), { uang: B.uang }); const hit = Math.sin(s * 10) * 0.02; B.uang.position.y += hit;
    GH.ada(bs, "sedih"); GH.sodorUang(bs, t, ss(s / 0.5), o(GA_.x + 0.6, GA_.z - 1.5, had(GA_.x + 0.6, GA_.z - 1.5, xd, zd)), { uang: B.uang2 }); },
    cam([GA_.x + 0.2, 0.5, GA_.z - 2.9], [GA_.x + 0.1, 0.55, GA_.z - 2.6], [GA_.x - 0.1, 0.95, GA_.z - 0.6], [GA_.x - 0.1, 0.95, GA_.z - 0.6], 30, 32));
  // 7b warung: es teh asin, pembeli melet
  const GE = v3(24.5, 0, -6);
  X(t_(), "07b Es warung ikut asin", {}, (s, t) => { diri(yy, GE.x, GE.z - 0.75, 0, t, "kalem"); yy.lihat(kp(jk)); const w = ss((s - 0.5) / 0.5); diri(jk, GE.x + 0.75, GE.z + 0.95, P, t, s > 1.3 ? "sakit" : "kalem"); keMulut(jk, "R", B.gelas, w); if (s > 1.3) jk.J.kepala.rotation.y += 0.15 * Math.sin(s * 12); },
    (s, u) => { const h = kp(jk); return { p: h.clone().add(v3(lerp(0.15, 0.3, ss(u)), 0.1, lerp(-1.7, -1.4, ss(u)))), l: h.clone().add(v3(0, -0.12, 0)), mm: 46, gg: 0.06 }; });
  // 8 menggambar rencana di buku
  X(t_(), "08 Rencana: es dari air hujan", { m: "hangat" }, (s, t) => { tulisBuku(BK.sketsa, Math.min(2, Math.floor(s / 0.7)), (s % 0.7) / 0.7, 0); GH.ada(nl, "serius"); GH.tulis(nl, t, s, { meja: S.meja, pulpen: B.pulpen, buku: S.buku }); if (s > 1.7) e(nl, "senang"); },
    (s, u) => { const b = MJ.clone(), h = kp(nl); return { p: b.clone().add(v3(0.05, lerp(0.5, 0.85, ss(u)), lerp(0.45, 0.95, ss(u)))), l: b.clone().lerp(h, ss((u - 0.3) / 0.7) * 0.8).add(v3(0, 0.02, 0)), mm: 34, gg: 0.06 }; });
  // 9 amplop UKT 4 juta
  X(t_(), "09 Uang semester empat juta", { teks: [HIT(0.25, 9, "Uang semester <b>Rp4 juta</b>"), SIM()] }, (s, t) => { GH.ada(nl, "serius"); GH.tulis(nl, t, 0.2, { meja: S.meja }); S.buku.visible = false; S.bukuT.visible = false; const a = ES_T(0.0, 0.05); taruh(B.amplop, a.x, a.y, a.z, 0.1); B.pulpen.visible = false;
    const u2 = ES_T(-0.08, 0.06 + 0.02 * Math.sin(s * 6)); cekam(nl, "R", u2.clone().add(v3(0, 0.012, 0)), v3(0, -1, 0), v3(0, 0, 1), 0, 0.07); jari(nl, "R", 0.1, 0.2, 0.3); taruh(B.uang, u2.x, u2.y + 0.004, u2.z + 0.05, 0.3 * Math.sin(s * 3)); },
    cam([-1.3, 1.75, -0.6], [-1.3, 1.6, -0.75], [-1.3, 0.73, -1.0], [-1.3, 0.73, -1.0], 34, 38));
  // 10 pikap loak: menurunkan drum & freezer
  X(t_(), "10a Beli drum, paralon, freezer", { set: { pikap: true, nDrum: 0 } }, (s, t) => { taruh(B.fzPikap, 7.7, 0.62, 4.2, P / 2); GH.ada(nl, "senang"); GH.ada(uj, "serius"); GH.angkatDrum(nl, uj, t, s, o(9.4, 3.62, 0), o(9.4, 4.88, P), { drum: B.drumBawa }); },
    cam([14.5, 1.6, 7.2], [12.2, 1.4, 6.6], [8.4, 0.8, 4.2], [9.0, 0.8, 4.2], 30, 32));
  // 10b JEMBATAN: Nala merakit — paralon cabang dipasang ke first flush, dua drum pertama sudah berdiri
  X(t_(), "10b Merakit paralon ke drum", { set: { nDrum: 2, isi: 0, cabang: false } }, (s, t) => { const k = ss((s - 0.1) / 0.6), FF = S.ff.position, c = v3(FF.x + 0.42, lerp(0.98, 1.25, k), FF.z + lerp(0.3, 0, k));
    if (k > 0.985) S.ff.userData.cabang(true); else taruh(B.pipa, c.x, c.y, c.z, 0);
    GH.ada(nl, k > 0.9 ? "senang" : "serius"); GA.diri(nl, t, o(FF.x + 0.42, FF.z + 0.42, P), (Q) => { Q.kepala[0] -= 0.25 * k; }); nl.root.updateMatrixWorld(true);
    for (const [sd, dx] of [["L", -0.2], ["R", 0.2]]) { cekam(nl, sd, c.clone().add(v3(dx, -0.045, 0)), v3(0, 1, 0), v3(0, 0, -1), 0, 0.07); jari(nl, sd, 0.5, 0.6, 0.4); }
    nl.lihat(c); },
    (s, u) => ({ p: v3(2.95, lerp(0.95, 1.05, ss(u)), -1.1), l: v3(3.45, 1.12, 0.4), mm: 30, gg: 0.05 }));
  // 11 gerimis: tetes pertama di dahi
  X(t_(), "11a Tiap hujan turun", { w: "mendung", m: "mendung", hujan: 0.25 }, (s, t) => { GH.ada(nl, "curiga"); GA.diri(nl, t, o(2.45, 0.8, 0.15), (Q) => { Q.kepala[0] -= 0.42; Q.perut[0] -= 0.06; }); nl.lihat(v3(2.45, 4, 0.45)); },
    cam([2.75, 1.05, 2.15], [2.7, 0.95, 2.0], [2.6, 1.05, 0.7], [2.6, 1.25, 0.65], 30, 32));   // first flush & drum yang baru dirakit tampak di belakang Nala
  // 11b "air pertamanya malah dia buang. Kenapa?" — hujan turun, Nala jongkok membuka keran first flush, air cokelat dibuang ke tanah (sudut samping, beda dari 02)
  X(t_(), "11b Air pertamanya malah dibuang", { w: "mendung", m: "mendung", hujan: 0.25, set: { isi: 0.15, ff: 0.95 } }, (s, t) => { ff.userData.semburan(0.6 + 0.4 * ss(s / 0.5), t, 1.9); GH.ada(nl, s > 1.6 ? "jahil" : "serius");
      GH.jongkokKeran(nl, t, s + 0.5, Object.assign(o(KERAN.x + 0.3, KERAN.z + 0.25, 0.15), s > 1.6 ? {} : { lihat: v3(KERAN.x - 0.1, 0.1, KERAN.z + 0.9) }), { keran: KERAN }); if (s > 1.6) nl.lihat(K.camera.position.clone()); },
    (s, u) => K.potret(nl, "penuh", { sudut: -1.0, naik: 0.0, mm: 26, gg: 0.05, skala: lerp(1.2, 1.0, ss((s - 1.5) / 0.6)) })(s, u));
  // 12 penjelas atap: hujan menyapu kotoran
  const PJA = S.penjelas.pusat.atap;
  X(t_(), "12 Air pertama nyapu kotoran", { sisip: true, m: "penjelas" }, (s, t) => { S.penjelas.atap.set({ hujan: ss(s / 2.2), kotor: 1 }); },
    cam([PJA.x - 1.3, PJA.y + 1.2, PJA.z + 1.6], [PJA.x - 0.2, PJA.y + 0.6, PJA.z + 1.7], [PJA.x - 0.5, PJA.y + 0.3, PJA.z], [PJA.x + 0.3, PJA.y - 0.1, PJA.z + 0.5], 32, 34));
  // 13a-15 paralon tembus pandang (penjelas, z 120, x 3)
  const FFP = v3(3, 0, 121.5), ffp = () => { taruh(B.ffP, FFP.x, 0, FFP.z, 0); B.ffP.userData.potong(true); taruh(B.drumP, FFP.x + 0.8 + 0.05, 0, FFP.z, 0); B.drumP.userData.tutup(0); B.ffP.children.slice(0, 4).forEach((c) => (c.visible = false)); };
  X(t_(), "13a Air kotor masuk paralon buntu", { sisip: true, m: "penjelas", teks: [LB(0.3, 9, "air kotor")] }, (s, t) => { ffp(); B.ffP.userData.air(0.12 + 0.3 * ss(s / 1.7)); B.drumP.userData.isi(0); },
    cam([FFP.x, 1.75, FFP.z + 1.5], [FFP.x, 1.0, FFP.z + 1.1], [FFP.x, 1.3, FFP.z], [FFP.x, 0.55, FFP.z], 34, 40));
  X(t_(), "13b Isinya bola pingpong", { sisip: true, m: "penjelas" }, (s, t) => { ffp(); B.ffP.userData.air(0.42 + 0.06 * ss(s / 1.2)); B.drumP.userData.isi(0); },
    (s, u) => { const y = 0.32 + (1.15 - 0.32) * 0.46; return { p: v3(FFP.x + 0.42, y + 0.02, FFP.z + 0.55), l: v3(FFP.x, y, FFP.z), mm: 50, gg: 0.04 }; });
  X(t_(), "14 Bola naik menyumbat lubang", { sisip: true, m: "penjelas" }, (s, t) => { ffp(); const k = ss(s / 2.0); B.ffP.userData.air(0.48 + 0.52 * k); B.drumP.userData.isi(0); },
    (s, u) => { const y = lerp(0.75, 1.3, ss(u)); return { p: v3(FFP.x + 0.5, y + 0.05, FFP.z + 0.7), l: v3(FFP.x, y, FFP.z), mm: 46, gg: 0.04 }; });
  X(t_(), "15 Air bersih ngalir ke drum", { set: { isi: 0.15, ff: 1 } }, (s, t) => { ff.userData.alir(1); D[0].userData.isi(0.15 + 0.3 * ss(s / 1.8)); diri(nl, 5.25, 1.15, had(5.25, 1.15, 3.85, 0.15), t, "senang"); nl.lihat(D[0].position.clone().add(v3(0, 0.8, 0))); }, cam([1.75, 1.05, 2.7], [2.55, 0.95, 1.85], [4.05, 0.72, -0.35], [3.95, 0.7, -0.1], 30, 34));
  // 16 Nala menunjuk paralon (kotor) & drum (bersih)
  X(t_(), "16 Kotor dibuang, bersih disimpan", { set: { isi: 0.6, ff: 1 } }, (s, t) => { diri(nl, 3.48, 0.62, 0, t, "senang"); tunjuk(nl, "R", v3(3.05, 0.75, 0.25), ss(s / 0.4)); if (s > 0.9) tunjuk(nl, "L", v3(3.95, 0.75, 0.45), ss((s - 0.9) / 0.4)); nl.lihat(s > 0.9 ? D[0].position.clone().add(v3(0, 0.9, 0)) : v3(3.05, 1, 0.15)); },
    cam([3.45, 1.15, 3.0], [3.45, 1.35, 4.4], [3.45, 0.95, 0.6], [3.45, 1.0, 0.4], 30, 30));
  // 17 FIRST FLUSH, Nala bersandar ke drum
  X(t_(), "17 Ini namanya first flush", { set: { isi: 0.7 }, teks: [GM(0.2, 9, "FIRST FLUSH", "#7ad8ff")] }, (s, t) => { GH.ada(nl); GA.diri(nl, t, o(3.85 - 0.12, 0.62, 0.25), (Q) => { Q.perut[2] -= 0.08; }); e(nl, "senang"); cekam(nl, "L", D[0].position.clone().add(v3(-0.05, 0.92, 0.2)), v3(0, -1, 0), v3(0.3, 0, -1), 0, 0.07); jari(nl, "L", 0.1, 0.2, 0.2); },
    orbit(v3(3.45, 1.0, 0.4), 3.4, -0.6, 0.6, 1.3, 1.5, 28));

  // ===== DEMO 2: rintangan + akal =====
  X(t_(), "18 Sepuluh hari, airnya hijau", { set: { isi: 0.8, airDrum: "hijau", lumut: 1 } }, (s, t) => { GH.ada(nl, s > 0.9 ? "kaget" : "kalem"); GH.bukaTutup(nl, t, s, o(D[1].position.x + 0.62, D[1].position.z, -P / 2), { drum: D[1] }); },
    (s, u) => ({ p: v3(4.2, lerp(0.35, 1.15, ss(u)), 2.3), l: v3(4.85, lerp(0.6, 0.95, ss(u)), 0.15), mm: 32, gg: 0.05 }));
  X(t_(), "19 Red flag!", { set: { isi: 0.8, airDrum: "hijau", lumut: 1 } }, (s, t) => { GH.ada(nl, "kaget"); GH.bukaTutup(nl, t, 1.4, o(D[1].position.x + 0.62, D[1].position.z, -P / 2), { drum: D[1] }); const h = kp(nl); taruh(B.flag, h.x - 0.05, h.y + 0.5, h.z + 0.1, 0.4); B.flag.scale.setScalar(0.5 + 0.5 * ss(s / 0.2)); },
    K.potret(nl, "dekat", { sudut: 0.35, naik: -0.2, mm: 40, gg: 0.05 }));
  const PJD = S.penjelas.pusat.drum;
  X(t_(), "20 Drum biru tembus cahaya", { sisip: true, m: "penjelas", teks: [LB(0.3, 9, "cahaya → lumut")] }, (s, t) => { S.penjelas.drum.set({ cahaya: 1, lumut: ss(s / 2.2), hitam: 0, t: s }); },
    cam([PJD.x + 0.2, 1.55, PJD.z + 3.9], [PJD.x - 0.05, 1.2, PJD.z + 2.9], [PJD.x - 0.45, 1.3, PJD.z], [PJD.x - 0.3, 1.0, PJD.z], 28, 30));
  X(t_(), "21 Masuk drum satu-satu, nyikat", { set: { isi: 0, lumut: 0.7, karung: 0, jaket: false } }, (s, t) => { D[2].userData.tutup(1); D[4].userData.tutup(1); GH.ada(nl, "ngotot"); GH.dalamDrum(nl, t, s, { drum: D[2], sikat: B.sikat, arah: -0.5 }); },
    (s, u) => K.potret(nl, "sedang", { sudut: -0.15, naik: 0.6, mm: 32, gg: 0.05, skala: lerp(1.15, 1.0, ss(u)) })(s, u));
  X(t_(), "22 Bajunya ijo semua", { set: { isi: 0, jaket: false } }, (s, t) => { diri(nl, 3.2, -1.2, 0.6, t, "lelah"); ijo(nl, 1); nl.J.kepala.rotation.x -= 0.1 * ss(s / 0.6); if (s > 0.5) e(nl, "girang"); },
    (s, u) => { const h = kp(nl); return { p: v3(2.4, lerp(0.35, h.y - 0.05, ss(u)), 0.2), l: v3(3.2, lerp(0.4, h.y - 0.1, ss(u)), -1.2), mm: 32, gg: 0.06 }; });
  X(t_(), "23 Dibungkus karung, dicat hitam", { w: "mendung", m: "cerah" }, (s, t) => { const D9 = D[9]; if (s < 1.05) { GH.ada(nl, "serius"); GH.bungkus(nl, t, s, o(D9.position.x, D9.position.z - 0.62, 0), { drum: D9, k: 0.2 + s / 1.2 }); } else { D9.userData.karung(1); GH.ada(nl, "serius"); GH.roll(nl, t, s, o(D9.position.x, D9.position.z - 0.5, 0), { drum: D9, kuas: B.kuas, k: (s - 1.05) / 1.0 }); } },
    K.potret(nl, "sedang", { yawAbs: 1.05, naik: 0.15, mm: 32, gg: 0.05 }));
  X(t_(), "24 Tanpa cahaya, lumut mati", { sisip: true, m: "penjelas" }, (s, t) => { S.penjelas.drum.set({ cahaya: 1, lumut: 1 - ss(s / 1.6), hitam: 1, t: s }); },
    cam([PJD.x - 0.5, 1.1, PJD.z + 2.2], [PJD.x - 0.1, 0.95, PJD.z + 1.5], [PJD.x, 0.85, PJD.z], [PJD.x, 0.85, PJD.z], 34, 36));
  X(t_(), "25 Hujan lagi, airnya tetap bening", { w: "hujan", m: "hujan", hujan: 0.7, set: { karung: 1, cat: 1, isi: 0.9 }, isi: 1.0 }, (s, t) => { if (s < 1.0) { GH.ada(nl, "senang"); GH.bukaTutup(nl, t, s + 0.3, o(D[1].position.x + 0.62, D[1].position.z, -P / 2), { drum: D[1] }); } else { D[1].userData.tutup(1); GH.ada(nl, "girang"); GH.rentang(nl, t, s - 1.0, o(D[1].position.x + 0.7, D[1].position.z + 0.1, -P / 2 + 0.6)); } },
    (s, u) => ({ p: v3(lerp(6.2, 7.4, ss(u)), lerp(1.1, 6.0, ss(u)), lerp(1.6, 2.6, ss(u))), l: v3(4.3, lerp(0.9, 0.4, ss(u)), -1.0), mm: lerp(30, 26, ss(u)), gg: 0.05 }));

  // ===== DEMO 3: lompat waktu + gagal pertama =====
  X(t_(), "26 Teman seangkatan lanjut kuliah", { m: "sedih", w: "senja", set: { jaket: true } }, (s, t) => { GH.ada(nl, "sedih"); GH.pegangHP(nl, t, o(1.55, 0.6, had(1.55, 0.6, PK.x, PK.z) - 0.55), { hp: B.hp }); if (s > 0.9) nl.lihat(PK); },
    K.potret(nl, "dekat", { sudut: 0.45, mm: 40, gg: 0.05 }));
  const TB = S.timbangan.getWorldPosition(v3(0, 0, 0));
  X(t_(), "27a Tiap pagi bantu jualan ikan", { w: "pagi", m: "cerah" }, (s, t) => { const JK = v3(TB.x + 0.66, 0, TB.z + 0.3); GH.ada(nl, s > 1.1 ? "girang" : "senang"); const ik = GH.timbang(nl, t, s, o(TB.x, TB.z + 0.6, P), { timbangan: S.timbangan, ikan: B.kantong, ke: JK });
    diri(wa, TB.x - 0.7, TB.z + 0.55, P + 0.4, t, s > 0.8 ? "senang" : "kalem"); wa.lihat(s > 1.1 ? JK.clone().setY(1.1) : TB); if (s > 0.8) wa.J.kepala.rotation.x += 0.16 * Math.abs(Math.sin((s - 0.8) * 6));   // ibu mengangguk
    diri(jk, JK.x, JK.z, had(JK.x, JK.z, TB.x, TB.z + 0.45), t, s > 1.3 ? "senang" : "curiga"); jk.lihat(B.kantong.position); if (s > 1.1) GH.tg(jk, "R", ik.clone().add(v3(0.03, -0.05, 0)), v3(0, 1, 0), v3(-1, 0, 0.3), ss((s - 1.1) / 0.45)); },   // pembeli di ujung meja menyambut kantong
    (s, u) => ({ p: v3(TB.x + lerp(0.28, 0.2, ss(u)), lerp(1.45, 1.38, ss(u)), TB.z - lerp(2.45, 2.05, ss(u))), l: v3(TB.x - 0.05, 0.98, TB.z + 0.35), mm: 30, gg: 0.05 }));   // 23 Des: dulu kamera & tangan diam (statis 1,8 dtk)
  const TK = v3(20, 0, -6.6);
  X(t_(), "27b Uangnya buat beli kantong es", {}, (s, t) => { GH.ada(nl, "kalem"); GH.sodorUang(nl, t, s, o(TK.x - 0.5, TK.z + 1.6, had(TK.x - 0.5, TK.z + 1.6, TK.x + 0.3, TK.z + 0.85)), { uang: B.uang }); diri(rt, TK.x + 0.3, TK.z + 0.85, had(TK.x + 0.3, TK.z + 0.85, TK.x - 0.5, TK.z + 1.6), t, "senang"); taruh(B.kantongTumpuk, TK.x - 0.3, 0.88, TK.z + 0.75, 0); },
    K.potret(nl, "sedang", { yawAbs: 1.5, dengan: rt, mm: 35, gg: 0.05 }));
  X(t_(), "28 Tiga bulan kemudian, kemarau", { w: "siang", w2: "senja", wk: (s, u) => (u < 0.5 ? 0 : 1) * 0, m: "panas" }, (s, t) => { S.atur({ karung: 1, cat: 1, isi: 0.9, kemarau: ss(s / 1.8) }); }, CD);
  X(t_(), "29 Direbus, terus dibekukan", { set: { nFreezer: 1 } }, (s, t) => { S.freezer[0].userData.tutup(1); const fz = FZ[0]; GH.ada(nl, "serius"); GA.diri(nl, t, o(fz.x, fz.z + 0.75, P), (Q) => { Q.perut[0] += 0.35; Q.kepala[0] += 0.2; }); const p = fz.clone().add(v3(0.05, 0.84 - 0.16 * ss(s / 1.4), 0.12));
    cekam(nl, "R", p.clone().add(v3(0, 0.09, 0)), v3(0, -1, 0), v3(0, 0, -1), 0.0, 0.06); jari(nl, "R", 0.75, 0.9, 0.6); taruh(B.kantong, p.x, p.y - 0.02, p.z, 0); /* kantong dijimpit di ikatan atasnya */ cekam(nl, "L", fz.clone().add(v3(0.35, 0.86, 0.32)), v3(0, -1, 0), v3(0, 0, -1), 0, 0.07); jari(nl, "L", 0.1, 0.2, 0.2); },
    (s, u) => ({ p: v3(lerp(-4.2, -4.35, ss(u)), lerp(1.7, 1.6, ss(u)), -4.95), l: v3(-5.5, 0.88, -4.2), mm: 28, gg: 0.04 }));   // 23 Des: dulu dari balik freezer -> tutup menutupi kantong
  X(t_(), "30 Es batu nggak asin!", { m: "sorot", set: { nFreezer: 1 } }, (s, t) => { GH.ada(nl, s > 0.8 ? "girang" : "senang"); GH.angkatEs(nl, t, s + 0.3, o(-4.5, -3.4, P - 0.2), { es: B.es, x: 0 }); if (s > 1.0) J.naik(nl, 0.06 * Math.abs(Math.sin((s - 1.0) * 7))); },
    K.potret(nl, "sedang", { sudut: 0.3, mm: 35, gg: 0.05 }));   // 23 Des: dulu "dekat" -> es keluar frame
  X(t_(), "31 Dijual ke penjual es teh", {}, (s, t) => { GH.ada(nl, "senang"); GH.dorongGerobak(nl, s, o(17.5, -3.4, P / 2), { gerobak: S.gerobak }); S.gerobak.userData.cool.userData.isi("campur", 1); },
    cam([23.5, 1.5, 0.6], [24.2, 1.5, 0.2], [19.5, 0.9, -3.4], [21.0, 0.9, -3.6], 32, 32));
  X(t_(), "32 Yang bening cepat laku", {}, (s, t) => { diri(yy, GE.x, GE.z - 0.75, 0, t, "senang"); taruh(B.coolW, GE.x + 0.75, 0, GE.z + 0.55, -0.3); B.coolW.userData.tutup(1); B.coolW.userData.isi("campur", 1 - 0.5 * ss(s / 1.1)); const ul = GH.sodorUang(yy, t, ss(s / 0.5), o(GE.x, GE.z - 0.75, 0.3), { uang: B.uang });
    GH.ada(nl, "senang"); GH.angkatEs(nl, t, 0.3 + s, o(GE.x + 0.45, GE.z + 1.1, P - 0.4), { es: B.es }); },
    K.potret(nl, "sedang", { yawAbs: 1.9, dengan: yy, mm: 35, gg: 0.05 }));
  X(t_(), "33 Yang keruh ditolak", { m: "redup" }, (s, t) => { GH.ada(yy, "curiga"); GH.angkatEs(yy, t, 0.2 + 0.7 * ss(s / 0.8), o(GE.x, GE.z - 0.75, 0.2), { es: B.esK }); if (s > 0.8) GH.geleng(yy, s - 0.8, 1.3); taruh(B.coolW, GE.x + 0.75, 0, GE.z + 0.55, -0.3); B.coolW.userData.tutup(1); B.coolW.userData.isi("keruh", 1);
    diri(nl, GE.x + 0.45, GE.z + 1.15, P - 0.4, t, s > 0.8 ? "sedih" : "kalem"); nl.lihat(B.esK.position); },
    (s, u) => K.potret(nl, "sedang", { yawAbs: 1.2, dengan: yy, skala: lerp(1.2, 0.92, ss(u)), mm: 35, gg: 0.05 })(s, u));
  X(t_(), "34 Akhir bulan, dia hitung", { w: "malam", m: "malam", isi: 0.45 }, (s, t) => { tulisBuku(BK.rugi, -1, 0, 0); GH.ada(nl, "serius"); GH.tulis(nl, t, s, { meja: S.meja, pulpen: B.pulpen, buku: S.buku }); const u = ES_T(0.32, 0.1); taruh(B.uang, u.x, u.y + 0.005, u.z, 0.5); },
    K.potret(nl, "sedang", { sudut: 0.45, naik: 0.15, mm: 35, gg: 0.05 }));
  const bukuDekat = (dx, dz, h0, h1, mm) => (s, u) => { const b = S.buku.localToWorld(v3(dx, 0, dz)); return { p: b.clone().add(v3(0.04, lerp(h0, h1, ss(u)) + 0.07, -0.06)), l: b.clone().add(v3(-0.01, 0, 0.045)), mm: mm || 38, gg: 0.03 }; };   // 23 Des: dari sisi Nala (dulu dari seberang -> tulisan terbalik bagi penulis)
  const diBuku = (t, s) => { GH.ada(nl, "serius"); GH.tulis(nl, t, s, { meja: S.meja, pulpen: B.pulpen, buku: S.buku }); nl.J.kepala.visible = false; };   // close-up POV dari mata Nala: kepala disembunyikan agar kamera tak masuk kepala (reset mengembalikan)
  X(t_(), "35a Laku seribu kantong, dua ribu", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.2, 9, "1.000 × Rp2.000"), SIM()] }, (s, t) => { tulisBuku(BK.rugi, 1, ss(s / 1.6)); diBuku(t, s); }, bukuDekat(-0.06, -0.02, 0.42, 0.34));
  X(t_(), "35b Dapat dua juta", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.1, 9, "= <b>Rp2 juta</b>"), SIM()] }, (s, t) => { tulisBuku(BK.rugi, 2, ss(s / 0.6)); diBuku(t, s); }, bukuDekat(-0.04, 0.01, 0.34, 0.3));
  X(t_(), "36a Padahal modalnya empat juta", { w: "malam", m: "malam", isi: 0.45, sisip: true, teks: [HIT(0.1, 9, "Modal <b>Rp4 juta</b>"), SIM()] }, (s, t) => { tulisBuku([BK.rugi[1], BK.rugi[2], BK.rugi[0]], 2, 1, ss(s / 1.0)); diBuku(t, s); }, bukuDekat(-0.06, -0.06, 0.36, 0.26));
  X(t_(), "36b Masih rugi dua juta", { w: "malam", m: "sedih", isi: 0.4, teks: [GM(0.1, 9, "−Rp2 juta", "#ff4a4a")], set: { jaket: true } }, (s, t) => { tulisBuku(BK.rugi, 3, 1, 0, true); GH.ada(nl, "sedih"); GH.tulis(nl, t, 0.3, { meja: S.meja }); B.pulpen.visible = false; const w = ss((s - 0.4) / 0.6); S.buku.visible = w < 0.5; S.bukuT.visible = w >= 0.5; if (s > 0.8) nl.lihat(PK); },
    keWajah(nl, 1.1, 0.9, 42, 0.35));

  // ===== DEMO 4: penemuan =====
  X(t_(), "37 Es keruh dipecahin", { m: "cerah" }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; const m = ES_T(0.1, -0.16); taruh(B.esK, m.x, m.y, m.z, 0); GH.ada(nl, s < 1.1 ? "cemas" : "ngotot"); GH.ulek(nl, t, Math.max(0, s - 0.8), o(-1.3, -1.48, 0, 0.18), { es: B.esK, ulekan: B.ul }); if (s > 1.45) { B.esK.visible = false; taruh(B.pecah, m.x, m.y, m.z, 0); } },
    cam([-2.6, 0.95, -0.95], [-2.45, 0.95, -0.95], [-1.2, 0.85, -0.95], [-1.2, 0.85, -0.95], 32, 34));
  X(t_(), "38 Plot twist: gelembung udara", { sisip: true, m: "sorot", teks: [LB(0.3, 9, "gelembung udara")] }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; const m = ES_T(0.1, -0.16); taruh(B.pecah, m.x, m.y, m.z, 0); diri(nl, -1.3, -1.48, 0, t, "kaget", 0.18); nl.lihat(m); },
    (s, u) => { const m = ES_T(0.1, -0.16); return { p: m.clone().add(v3(0.05, lerp(0.16, 0.22, ss(u)), lerp(0.22, 0.32, ss(u)))), l: m.clone().add(v3(0, 0.03, 0)), mm: 50, gg: 0.03 }; });
  const PJE = S.penjelas.pusat.es;
  X(t_(), "39 Bekunya kecepetan", { sisip: true, m: "penjelas" }, (s, t) => { S.penjelas.es.set({ beku: ss(s / 1.4) }); }, cam([PJE.x, 1.2, PJE.z + 2.6], [PJE.x, 1.0, PJE.z + 1.7], [PJE.x, 0.8, PJE.z], [PJE.x, 0.75, PJE.z], 34, 36));
  X(t_(), "40 Kalau diserut, semua putih", { sisip: true }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; const a = ES_T(-0.12, 0.1), b = ES_T(0.14, 0.1), k = ss(s / 1.4); taruh(B.ser1, a.x, a.y, a.z).scale.setScalar(0.4 + 0.6 * k); taruh(B.ser2, b.x, b.y, b.z).scale.setScalar(0.4 + 0.6 * k);
    if (k < 1) { taruh(B.es, a.x, a.y + 0.07 * (1 - k), a.z - 0.12).scale.setScalar(1 - 0.6 * k); taruh(B.esK2, b.x, b.y + 0.07 * (1 - k), b.z - 0.12).scale.setScalar(1 - 0.6 * k); } diri(nl, -1.3, -1.48, 0, t, "senang", 0.18); },
    (s, u) => { const m = ES_T(0.01, 0.1); return { p: m.clone().add(v3(0, lerp(0.85, 0.65, ss(u)), 0.18)), l: m, mm: 36, gg: 0.03 }; });
  X(t_(), "41 Diserut, dikepal, disiram susu", { sisip: true }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; GH.ada(nl, "senang"); const ph = s < 1.6; GH.kepal(nl, t, s, o(-1.3, -1.48, 0, 0.18), { kepal: ph ? B.kpl : null });
    if (!ph) { const c = ES_T(0.0, 0.18); taruh(B.kepal, c.x, c.y, c.z, 0); B.kpl.visible = false; taruh(B.susu, c.x + 0.01, c.y + 0.16, c.z, 0, 0, 0.2).scale.set(1, ss((s - 1.6) / 0.4), 1); } },
    (s, u) => { const c = s < 1.6 ? kp(nl).add(v3(0, -0.42, 0.25)) : ES_T(0.0, 0.18).add(v3(0, 0.06, 0)); return { p: c.clone().add(v3(0.12, 0.12, 0.42)), l: c, mm: 44, gg: 0.03 }; });
  X(t_(), "42 Jadi es kepal!", { m: "sorot", teks: [GM(0.05, 9, "ES KEPAL", "#ffd21a")] }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; GH.ada(nl, "girang"); GH.angkatEs(nl, t, 0.6, o(-1.3, -1.48, 0, 0.18), { es: B.kepal }); B.es.visible = false; B.kepal.rotation.set(0, s, 0); },
    orbit(() => kp(nl).add(v3(0, -0.2, 0)), 1.25, -0.5, 0.4, 1.35, 1.35, 34));
  const SDG = S.sekolah ? S.sekolah.titik.gerbang.clone() : v3(80, 0, 6);
  X(t_(), "43a Dibawa ke SD", {}, (s, t) => { GH.ada(nl, "senang"); GH.jinjingCool(nl, s, o(SDG.x - 0.3, SDG.z + 4.2, P), { cool: B.coolSD }); B.coolSD.userData.isi("kepal", 1); }, K.potret(nl, "penuh", { sudut: 0.4, mm: 32, gg: 0.05 }));
  X(t_(), "43b Auto ludes!", {}, (s, t) => { const c = v3(SDG.x - 0.2, 0, SDG.z + 2.0); taruh(B.coolSD, c.x, 0, c.z, 0); B.coolSD.userData.tutup(1); B.coolSD.userData.isi("kepal", 1 - ss(s / 0.9)); diri(nl, c.x - 0.6, c.z - 0.1, P / 2 + 0.3, t, "girang");
    sd.forEach((k, i) => { const a = -0.9 + i * 0.6, x = c.x - Math.sin(a) * 0.95, z = c.z + 0.68 + 0.35 * (1 - Math.cos(a)); diri(k, x, z, had(x, z, c.x, c.z), t + i, "girang"); if (i % 2 === 0) tunjuk(k, "R", c.clone().add(v3(0, 0.3, 0)), 0.8); });
    if (s < 0.8) Gerak.jalan(GH.ada(dr, "kaget"), s, { asal: [SDG.x - 4.6, SDG.z + 3.4], arah: P / 2, gaya: "santai" }); else diri(dr, SDG.x - 4.6 + 0.8 * 0.95, SDG.z + 3.4, P / 2 + 0.6, t, "kaget"); GA.jinjing(dr, B.jer); dr.lihat(c); },
    cam([SDG.x - 0.8, 1.6, SDG.z + 6.0], [SDG.x - 1.2, 2.2, SDG.z + 7.4], [SDG.x - 1.4, 0.7, SDG.z + 2.4], [SDG.x - 1.6, 0.7, SDG.z + 2.6], 28, 26));

  // ===== DEMO 5: naik + rekap + penutup =====
  X(t_(), "44a Gaskeun!", { m: "sorot", set: { nFreezer: 1 } }, (s, t) => { GH.ada(nl, "girang"); GH.semangat(nl, t, s, o(-4.75, -3.8, -0.3)); }, (s, u) => { const h = kp(nl); return { p: h.clone().add(v3(-0.35, lerp(-0.6, -0.35, ss(u)), 1.1)), l: h.clone().add(v3(0, -0.05, 0)), mm: 34, gg: 0.06 }; });
  X(t_(), "44b Freezernya ditambah dua", { set: { nFreezer: 3 } }, (s, t) => { const k = ss(s / 0.8); S.freezer[1].position.z = -1.2 + 1.2 * (1 - k); S.freezer[2].position.z = -1.2 + 1.6 * (1 - k); diri(nl, -2.6, -3.95, had(-2.6, -3.95, -5.5, -3.2), t, "senang"); },
    cam([-4.55, 1.3, -1.8], [-4.55, 1.55, -0.7], [-4.55, 0.65, -4.4], [-4.55, 0.65, -4.4], 30, 30));
  X(t_(), "45 Pembeli dari kampung sebelah", { set: { karung: 1, cat: 1, isi: 0.8, kemarau: 0.6 } }, (s, t) => { B.motor.forEach((m, i) => { const x = -6 - i * 2.3 + s * 1.6; taruh(m, x, 0, 4.4, P / 2); taruh(B.coolMotor[i], x - 0.55, 0.62, 4.4, 0).scale.setScalar(0.8); }); [bs, jk, ds, rz].forEach((k, i) => diri(k, -6 - i * 2.3 + s * 1.6, 6.1, P / 2, t, "kalem")); },
    cam([-3, 20, 16], [-1.5, 18, 13], [0, 0, 1], [1, 0, 0.5], 32, 32));
  X(t_(), "46 Kemarau selesai, buka buku", { w: "mendung", m: "cerah" }, (s, t) => { tulisBuku(BK.untung, -1, 0); const w = ss((s - 0.4) / 0.5); S.buku.visible = w >= 0.5; S.bukuT.visible = w < 0.5; GH.ada(nl, "kalem"); GH.tulis(nl, t, 0.3, { meja: S.meja }); B.pulpen.visible = false; },
    K.potret(nl, "sedang", { sudut: 0.45, naik: 0.15, mm: 35, gg: 0.05 }));
  X(t_(), "47 Es batu enam juta", { w: "mendung", sisip: true, teks: [HIT(0.2, 9, "3.000 × Rp2.000 = <b>Rp6 juta</b>"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 1, ss(s / 1.6)); diBuku(t, s); }, bukuDekat(-0.06, -0.05, 0.42, 0.32));
  X(t_(), "48a Es keruh yang dulu ditolak?", { sisip: true }, (s, t) => { S.buku.visible = false; S.bukuT.visible = false; const c = ES_T(0.0, 0.05); taruh(B.coolW, c.x - 0.38, 0.18, c.z - 0.05, 0.2).scale.setScalar(0.8); B.coolW.userData.tutup(1); B.coolW.userData.isi("keruh", 1); taruh(B.cups, c.x + 0.12, c.y, c.z, 0); B.cups.children.forEach((q, i) => (q.visible = i < 48 * ss(s / 1.4))); },
    (s, u) => { const c = ES_T(0.0, 0.05); return { p: c.clone().add(v3(0.1, lerp(0.35, 0.7, ss(u)), lerp(0.45, 0.95, ss(u)))), l: c, mm: 34, gg: 0.03 }; });
  X(t_(), "48b Seribu es kepal, lima ribu", { sisip: true, teks: [HIT(0.2, 9, "1.000 × Rp5.000"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 3, ss(s / 1.4)); diBuku(t, s); }, bukuDekat(-0.06, 0.01, 0.4, 0.32));
  X(t_(), "49 Nambah lima juta, worth it", { m: "sorot", teks: [GM(0.1, 9, "+ Rp5 juta", "#4aff7a")] }, (s, t) => { tulisBuku(BK.untung, 3, 1, ss(s / 0.6)); GH.ada(nl, "girang"); GH.lemparPulpen(nl, t, s, o(-1.3, -1.48, 0, 0.18), { pulpen: B.pulpen }); },
    (s, u) => { const h = kp(nl); return { p: h.clone().add(v3(0.25, lerp(-0.25, -0.05, ss(u)), 1.5)), l: h.clone().add(v3(0, 0.05, 0)), mm: 34, gg: 0.06 }; });
  X(t_(), "50a Dikurangi biaya dan rugi", { sisip: true, teks: [HIT(0.2, 9, "6 + 5 − biaya 5 − rugi 2"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 4, ss(s / 1.5)); diBuku(t, s); }, (s, u) => { const b = S.buku.localToWorld(v3(lerp(-0.12, 0.02, ss(u)), 0, 0.05)); return { p: b.clone().add(v3(0.04, 0.37, -0.06)), l: b.clone().add(v3(0, 0, 0.045)), mm: 38, gg: 0.03 }; });
  X(t_(), "50b Tinggal empat juta. Bersih!", { m: "sorot", sisip: true, teks: [GM(0.25, 9, "BERSIH Rp4 juta", "#4aff7a"), SIM()] }, (s, t) => { tulisBuku(BK.untung, 5, ss(s / 0.6), ss((s - 0.5) / 0.6), true); diBuku(t, s); }, bukuDekat(-0.04, 0.07, 0.36, 0.26));
  X(t_(), "51a Besoknya, balik kuliah", { m: "hangat", w: "pagi", set: { jaket: true } }, (s, t) => { if (s < 1.0) { GH.ada(nl, "haru"); GH.gantungJaket(nl, t, s * 2.3, o(...NALA_PAKU, AP, TY), { s: "L", jaket: S.jaket, paku: S.paku, lepas: true }); } else { S.jaket.userData.ada(false); GH.ada(na, "girang"); diri(na, NALA_PAKU[0], NALA_PAKU[1] + 0.1, AP - 1.4 * ss((s - 1.0) / 0.6), t, "girang", TY); } },
    (s, u) => (s < 1.0 ? K.potret(nl, "sedang", { sudut: -0.35, mm: 35, gg: 0.05 }) : K.potret(na, "sedang", { sudut: -0.7, mm: 35, gg: 0.05 }))(s, u));
  const LK = S.loket.position;
  X(t_(), "51b Bayar semester pakai uang es", { teks: [GM(0.9, 9, "LUNAS", "#4aff7a")] }, (s, t) => { GH.ada(na, "lega"); GH.sodorUang(na, t, s, o(LK.x, LK.z + 0.1, P, 0.15), { uang: B.amplop }); diri(pt, LK.x, LK.z - 1.55, 0, t, "senang", 0.15); if (s > 0.6) tunjuk(pt, "R", v3(LK.x, 1.25, LK.z - 0.85), ss((s - 0.6) / 0.3)); },
    (s, u) => { const h = kp(na); return { p: v3(LK.x + 0.8, 1.45, LK.z - 3.4 + 0.2 * ss(u)), l: h.clone().add(v3(0, -0.15, 0)), mm: 34, gg: 0.05 }; });
  X(t_(), "52 Yang paling rajin pesan: Bu Darsih", { m: "hangat", set: { karung: 1, cat: 1, isi: 0.8 } }, (s, t) => { diri(dr, 0.4, 3.0, 0.4, t, "malu"); GA.dua(dr, B.kepal3[1], { turun: 0.32, maju: 0.6, lebar: 0.11 }); const c = B.kepal3[1].position; taruh(B.kepal3[0], c.x - 0.08, c.y, c.z); taruh(B.kepal3[2], c.x + 0.08, c.y, c.z);
    taruh(B.motor[1], 2.4, 0, 3.6, -0.3); diri(na, 2.0, 3.9, -0.7, t, "girang"); lambai(na, "R", s); na.lihat(kp(dr)); dr.lihat(kp(na)); },
    cam([0.6, 1.3, 7.0], [0.8, 1.3, 6.1], [1.0, 0.95, 3.2], [1.0, 0.95, 3.2], 32, 34));

  SHOT.forEach((sh, i) => { const d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t; (sh.teks || []).forEach((x) => (x[1] = Math.min(x[1], d))); });
  // ---------- lipsinkron Bu Darsih (4a–4b) ----------
  const iK = KATA.findIndex((k) => /^"?Kuliah/.test(k[0])), iB = KATA.findIndex((k, i) => i > iK && /dibuang!/.test(k[0])), BARIS = [];
  KATA.forEach((k, i) => { const siapa = i >= iK && i <= iB ? "darsih" : "narator", q = BARIS[BARIS.length - 1]; if (q && q.siapa === siapa && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_HUJAN });
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t); const v = LS.visem(t, "darsih"); if (dr.root.visible) { dr.st.visem = v; if (v) dr.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}"
    + ".ov.gm{top:20%;font:italic 900 min(11vw,6.2vh) 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.lbl{top:16%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}";
  document.head.appendChild(css);
  const EFEK = [{ t: Tm[19] + 1.9, d: 0.6, jenis: "ledak", teks: "PLOK!", di: () => v3(FFP.x, 1.22, FFP.z), geser: [0.0, -0.1], besar: 0.16 }, { t: Tm[45] + 1.45, d: 0.6, jenis: "ledak", teks: "KRAK!", di: () => ES_T(0.1, -0.16), geser: [0, -0.1], besar: 0.16 }];
  K.mulai({ nama: "AirHujan", DUR, SHOT, KATA, EFEK, LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [30, 170],
    GRADE: { hook: { sat: 1.14, kon: 1.08, suhu: 0.05, exp: 0.6, vig: 0.26 }, cerah: { sat: 1.08, kon: 1.07, suhu: 0.04, exp: 0.5, vig: 0.26 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.52, vig: 0.28 }, panas: { sat: 1.05, kon: 1.08, suhu: 0.16, exp: 0.5, vig: 0.3 }, mendung: { sat: 0.88, kon: 1.04, suhu: -0.04, exp: 0.62, vig: 0.32 }, hujan: { sat: 0.86, kon: 1.05, suhu: -0.05, exp: 0.66, vig: 0.34 }, redup: { sat: 0.82, kon: 1.08, suhu: -0.03, exp: 0.52, vig: 0.4 }, malam: { sat: 0.9, kon: 1.06, suhu: -0.1, exp: 0.93, vig: 0.48 }, sedih: { sat: 0.75, kon: 1.06, suhu: -0.05, exp: 0.85, vig: 0.46 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 0.5, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.55, vig: 0.22 } },
    KUNING: new Set(["CUTI", "BU", "DARSIH", "KULIAH", "GRATIS", "ASIN", "JERIKEN", "EMPAT", "JUTA", "PERTAMA", "BOLA", "PINGPONG", "FIRST", "FLUSH", "HIJAU", "RED", "FLAG", "LUMUT", "IJO", "HITAM", "BENING!", "IKAN", "KEMARAU", "ASIN!", "KERUH", "RUGI", "TWIST,", "GELEMBUNG", "PUTIH!", "KEPAL!", "AUTO", "LUDES!", "GASKEUN,", "ENAM", "LIMA", "WORTH", "BERSIH!"]),
    reset(t, sh) { nl.J.kepala.visible = true; const mlm = sh && sh.w === "malam"; S.lampu(mlm ? 0.85 : 0); S.atur(Object.assign({}, sh && sh.set)); ijo(nl, 0); S.buku.visible = true; S.bukuT.visible = true; S.jaket.getObjectByName("badanJaket").position.set(0, -0.03, 0.05); S.freezer.forEach((f, i) => (f.position.z = -1.2)); D.forEach((d) => d.userData.tutup(0)); B.flag.scale.setScalar(1);
      [B.es, B.esK, B.esK2, B.ser1, B.ser2, B.kpl, B.kepal, B.coolW].forEach((b) => b.scale.setScalar(1)); Object.values(N).forEach((k) => { k.st.kedipManual = null; }); },
    setelahAksi() {}, awal: 0 });
  const AH = window.AirHujan; AH.SHOT = AH.SHOT || SHOT; AH.N = N; AH.R = K.R; AH.S = S; AH.DUR = DUR;
})();
