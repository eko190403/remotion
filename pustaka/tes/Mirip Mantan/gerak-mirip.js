/* GERAK "MIRIP MANTAN" — pustaka gerak bersama Lab Gerak & adegan final (window.GerakMirip). Pasang setelah gerak3d.js, tangan3d.js, set-kantor3d.js.
   Semua fungsi pose dipanggil SETELAH pose dasar (Gerak.diam / duduk) di frame yang sama. u = detik sejak gerak dimulai, w = bobot 0..1.
   Aturan tangan (pose-tangan-benar): benda bergagang/silinder -> k.genggamBatang, benda ikut tangan; telapak rata -> TanganX.telapak. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w;
  const seg = (u, a, b) => ss((u - a) / (b - a));
  // ---------------- EKSPRESI ----------------
  const EX = {
    kalem: {}, santai: { senyum: 0.6, kelopak: 0.35 }, cengir: { alis: -0.2, alisT: 0.012, kelopak: 0.25, senyum: 1, lebar: 1.05, buka: 0.4, gigi: 1, pipi: 0.9 },
    bahagia: { alis: -0.25, alisT: 0.01, kelopak: 0.45, senyum: 0.95, lebar: 0.75, buka: 0.15, pipi: 0.7 },
    dingin: { alis: 0.32, alisT: -0.008, kelopak: 0.5, pupil: 0.8, senyum: -0.35, lebar: 0.32, pipi: 0 },          // Bu Rina datar-jutek
    sinis: { alis: 0.55, alisT: -0.014, miring: 0.5, kelopak: 0.62, pupil: 0.72, senyum: -0.45, lebar: 0.3, pipi: 0 }, // lirikan tajam
    ketus: { alis: 0.45, alisT: -0.01, kelopak: 0.55, pupil: 0.8, senyum: -0.5, lebar: 0.36, pipi: 0 },
    kesal: { alis: 0.55, alisT: -0.012, kelopak: 0.3, pupil: 0.8, senyum: -0.6, lebar: 0.7, buka: 0.3, gigi: 1, pipi: 0 },
    tajam: { alis: 0.7, alisT: -0.02, kelopak: 0.45, pupil: 0.55, senyum: -0.55, lebar: 0.32, pipi: 0 },               // tatapan membunuh (hening)
    getir: { alis: -0.2, alisT: 0.015, kelopak: 0.5, pupil: 0.85, senyum: -0.2, lebar: 0.3, pipi: 0 },                  // "Kamu mirip mantan saya" — datar, sedikit luka
    ramah: { alis: -0.1, senyum: 0.8, kelopak: 0.35, lebar: 0.6, pipi: 0.5 }, semangat: { alis: -0.3, alisT: 0.02, kelopak: 0.1, senyum: 1, lebar: 0.95, buka: 0.3, gigi: 1, pipi: 0.8 },
    ngakak: { alis: -0.4, alisT: 0.025, kelopak: 0.85, senyum: 1, lebar: 1.15, buka: 1, gigi: 1, pipi: 1 },
    kaku: { alis: -0.15, alisT: 0.03, kelopak: 0, pupil: 0.55, senyum: 0.75, lebar: 1.0, buka: 0.12, gigi: 1, pipi: 0.4 },  // senyum membeku saat sadar salah
    bingung: { alis: -0.1, miring: 0.7, kelopak: 0.2, senyum: -0.1, lebar: 0.45, pupil: 0.9 },
    lemas: { alis: -0.42, alisT: 0.012, kelopak: 0.6, pupil: 0.95, senyum: -0.5, lebar: 0.4, pipi: 0 },
    kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.5, lebar: 0.5, buka: 0.55, senyum: -0.15 },
    beku: { alis: -0.3, alisT: 0.04, kelopak: 0, pupil: 0.42, lebar: 0.42, buka: 0.08, senyum: -0.05, pipi: 0 },          // membeku, mata melotot kecil
    kunyah: { kelopak: 0.45, senyum: 0.4, lebar: 0.5, buka: 0.2, pipi: 0.6 }, polos: { alis: -0.1, alisT: 0.02, kelopak: 0.05, pupil: 0.8, senyum: -0.05, lebar: 0.3 },
    bos: { alis: -0.15, kelopak: 0.35, senyum: 0.9, lebar: 0.8, buka: 0.15, pipi: 0.7 }
  };
  for (const n in EX) EX[n] = Object.assign({}, Rig3D.EKSPRESI.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a], B = EX[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };
  // ---------------- PEMBANTU ----------------
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), GS = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);   // AK = ARAH (panjang 1) · GS = GESER (meter, tidak dinormalkan)
  const tel = (k, s, ujung, jari, normal, bentuk, pole, w, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.075 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const taruh = (o, p, ry) => { o.visible = true; o.position.copy(p); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); return o; };
  const duduk = (k, kursi, t, o) => { k.root.visible = true; return Gerak.duduk(k, t, Object.assign({ kursi: [kursi.x, kursi.z], arah: 0, dudukY: 0.5, tDuduk: -10 }, o || {})); };
  const diri = (k, x, z, arah, t) => { k.root.visible = true; return Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); };
  const jalan = (k, u, x, z, arah, gaya) => { k.root.visible = true; Gerak.jalan(k, u, { asal: [x, z], arah, gaya: gaya || "santai" }); return k.root.position; };
  const condong = (k, a, samping) => { k.J.perut.rotation.x += a; if (samping) k.J.perut.rotation.z += samping; k.root.updateMatrixWorld(true); };
  // mulut: dari jari-jari kepala yang DIUKUR (kepalaR rig bukan satuan dunia -> dulu titik mulut meleset ±1,2 m ke depan-bawah)
  const RKP = new WeakMap(), mulut = (k) => { const t = k.J.tengkorak; t.updateWorldMatrix(true, true); let R = RKP.get(k); if (!R) { const b = new T3.Box3().setFromObject(t); R = Math.min(b.max.x - b.min.x, b.max.y - b.min.y) / 2; RKP.set(k, R); } return t.localToWorld(v3(0, -0.32 * R, 0.95 * R)); };
  const kedip2 = (u, a, b) => { const kd = (x) => (u > x && u < x + 0.16 ? Math.sin(((u - x) / 0.16) * P) : 0); return Math.max(kd(a), kd(b)); };

  // genggamCangkir: tangan s melingkari badan cangkir (pusat = lokal y 0.06; jari-jari ±4 cm -> telapak mundur 2,5 cm, jari setengah kepal),
  //   lalu cangkir DIGESER ikut tangan nyata — bila lengan tak sampai, cangkir tetap di genggaman (tak melayang).
  function genggamCangkir(k, s, kopi, ax, hadap, pole, kuat) {
    kopi.updateMatrixWorld(true); const X = ax.clone().normalize(), pusat = kopi.localToWorld(v3(0, 0.06, 0)), RC = 0.025;
    const Z = hadap.clone().sub(X.clone().multiplyScalar(hadap.dot(X))).normalize();
    k.genggamBatang(s, pusat.clone().addScaledVector(Z, -RC), X, hadap, pole, kuat == null ? 0.55 : kuat);
    const sx = s === "L" ? 1 : -1, Yt = new V().crossVectors(Z, X.clone().multiplyScalar(sx)).normalize();
    const nyata = k.posisi("tangan" + s).addScaledVector(Yt, -0.058).addScaledVector(Z, 0.034 + RC);
    const geser = nyata.sub(pusat); kopi.position.add(geser); kopi.updateMatrixWorld(true); return geser.length();   // meleset (m): 0 = tangan sampai
  }
  // ---------------- GERAK ----------------
  // sodorKopi: berdiri, cangkir di tangan kanan disodorkan ke depan setinggi dada, tangan kiri menyangga dasar (pose hook = pose foto)
  function sodorKopi(k, kopi, w, maju, titik) {
    maju = maju == null ? 0 : maju; condong(k, 0.14 * w + 0.2 * maju);
    const c0 = RL(k, -0.04, 1.02 + 0.05 * maju, lerp(0.24, 0.42, w) + 0.12 * maju), c = titik ? c0.lerp(titik, maju) : c0;
    taruh(kopi, c.clone().add(v3(0, -0.06, 0))); kopi.quaternion.copy(k.root.quaternion); kopi.updateMatrixWorld(true);
    genggamCangkir(k, "R", kopi, v3(0, 1, 0), AK(k, 1, 0, -0.15), RL(k, -0.8, 0.6, -0.1));
    tel(k, "L", kopi.localToWorld(v3(0.0, -0.005, 0.01)).add(v3(0, -0.01, 0)), AK(k, -0.55, 0, 0.8), v3(0, 1, 0), "buka", RL(k, 0.8, 0.6, -0.1), w, 0.06);
    return c;
  }
  // terimaKopi: duduk, tangan kiri meraih cangkir di titik p (dunia)
  function pegangKopi(k, s, kopi, p, w, pole) { const c = p.clone(); taruh(kopi, c.clone().add(v3(0, -0.06, 0))); genggamCangkir(k, s, kopi, v3(0, 1, 0), AK(k, s === "L" ? -1 : 1, 0, -0.2), pole || RL(k, s === "L" ? 0.8 : -0.8, 0.6, -0.2), 0.55 * w); return kopi.localToWorld(v3(0, 0.06, 0)); }
  // tuangKopi: cangkir di tangan s (default kanan), di atas pot (dunia), dimiringkan m 0..1; mengembalikan titik bibir cangkir (untuk aliran kopi)
  //   s = tangan ("R": pot di sisi −X tokoh yang menghadap +Z), cangkir sedikit ke arah tokoh lalu bibirnya miring ke pot; badan condong 0.25 & cangkir 15 cm ke arah tokoh, 32 cm di atas pot (pot skala 0.38 -> cangkir di atas pucuk daun) -> lengan sampai (diukur: meleset < 1 cm)
  function tuangKopi(k, kopi, pot, m, s) {
    s = s || "R"; condong(k, 0.25 * m); const sg = s === "R" ? 1 : -1, atas = pot.clone().add(v3(sg * 0.15, 0.32, -0.08)); kopi.visible = true; kopi.position.copy(atas).add(v3(0, -0.06, 0)); kopi.rotation.set(0, 0, sg * 1.9 * m); kopi.updateMatrixWorld(true);
    const ax = v3(0, 1, 0).applyAxisAngle(v3(0, 0, 1), sg * 1.9 * m);
    genggamCangkir(k, s, kopi, ax, AK(k, 0.15 * sg, 0, 1), RL(k, -sg * 1.0, 0.4, -0.3), 0.7);
    return kopi.localToWorld(v3(-sg * 0.04, 0.12, 0));
  }
  // aliran kopi: silinder coklat dari bibir cangkir ke pot
  function aliran(scene) { const m = new T3.Mesh(new T3.CylinderGeometry(0.008, 0.012, 1, 8), new T3.MeshStandardMaterial({ color: new T3.Color("#4a2a14").convertSRGBToLinear(), roughness: 0.2 })); m.visible = false; scene.add(m);
    return (a, b, on) => { m.visible = on; if (!on) return; const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }; }
  // tolak: telapak kanan tegak "stop" di depan dada (Saya diet.)
  function tolak(k, w) { tel(k, "R", RL(k, -0.12, 1.08, 0.36), AK(k, 0.05, 1, 0), AK(k, 0, 0, 1), "buka", RL(k, -0.7, 0.5, -0.2), w, 0.08); k.J.kepala.rotation.y += 0.25 * w; k.J.kepala.rotation.x -= 0.06 * w; }
  // sodorKotak: dua tangan menyangga kotak gorengan dari bawah, sedikit membungkuk
  function sodorKotak(k, kotak, w) { condong(k, 0.22 * w); const c = RL(k, 0, 1.0, lerp(0.25, 0.45, w)); taruh(kotak, c, 0); kotak.quaternion.copy(k.root.quaternion); kotak.updateMatrixWorld(true);
    for (const [s, sx] of [["L", 1], ["R", -1]]) tel(k, s, kotak.localToWorld(v3(sx * 0.11, -0.005, 0.02)), AK(k, -sx * 0.4, 0, 0.9), v3(0, 1, 0), "buka", RL(k, sx * 0.8, 0.5, -0.2), 1, 0.07); return c; }
  // pegangKotak (satu tangan kiri di bawah dada, berdiri) — Mas Dodi menawarkan / membawa kotak
  function pegangKotak(k, kotak, maju) { const c = RL(k, 0.12, 0.98, 0.3 + 0.1 * (maju || 0)); taruh(kotak, c, 0); kotak.quaternion.copy(k.root.quaternion); kotak.updateMatrixWorld(true);
    tel(k, "L", kotak.localToWorld(v3(0.02, -0.005, 0.02)), AK(k, -0.2, 0, 1), v3(0, 1, 0), "buka", RL(k, 0.8, 0.5, -0.2), 1, 0.08); return c; }
  // comot: tangan kanan mengambil gorengan dari titik ambil (dunia) lalu ke mulut; mengembalikan posisi gorengan. f 0..1 fase: 0-0.35 raih, 0.35-0.45 jumput, 0.45-0.8 ke mulut, >0.8 kunyah
  function comot(k, ambil, f, gor) {
    const m = mulut(k), r = seg(f, 0, 0.35), b = seg(f, 0.45, 0.8), dekat = ambil.clone().lerp(m.clone().add(GS(k, 0, -0.03, 0.06)), b), pos = f < 0.35 ? RL(k, -0.2, 0.95, 0.25).lerp(ambil, r) : dekat;
    tel(k, "R", pos, f < 0.45 ? v3(0, -1, 0).lerp(AK(k, 0, 0, 1), 0.3) : AK(k, 0.2, 0.6, 0.6), f < 0.45 ? AK(k, 0, 0, 1).lerp(v3(0, -1, 0), 0.6) : AK(k, 0.6, -0.2, 0.6), f < 0.35 ? "buka" : "cubit", RL(k, -0.8, 0.4, -0.3), 1, 0.06);
    if (gor) { gor.visible = f >= 0.35; if (gor.visible) { k.J.tanganR.updateWorldMatrix(true, false); gor.position.copy(pos).add(v3(0, -0.01, 0)); gor.updateMatrixWorld(true); } }
    if (f > 0.8) k.J.kepala.rotation.x += 0.03 * Math.sin(f * 60);
    return pos;
  }
  // jempol: tangan kanan jempol ke atas di depan dada, badan agak condong ke lawan bicara
  function jempol(k, w, u) { condong(k, 0.08 * w); tel(k, "R", RL(k, -0.2, 1.06 + 0.02 * Math.sin((u || 0) * 9), 0.42), AK(k, 0, 1, 0.15), AK(k, 1, 0, 0.2), "jempol", RL(k, -0.8, 0.5, -0.1), w, 0.05); }
  // curhat: duduk menoleh ke samping (arahPutar rad), dua tangan bergantian mengibas kesal; u waktu bicara
  function curhat(k, u, w) {
    k.J.perut.rotation.y += -0.35 * w; k.J.kepala.rotation.y += -0.45 * w; const a = Math.sin(u * 5.5), b = Math.sin(u * 5.5 + 2), gb = Math.max(0, Math.sin(u * 2.6)) ** 6;
    tel(k, "R", RL(k, -0.3 - 0.05 * a, 1.0 + 0.06 * a, 0.25), AK(k, -0.4, 0.7, 0.4), AK(k, -0.4, 0.3, 0.6), "buka", RL(k, -0.8, 0.4, -0.2), w, 0.08);
    tel(k, "L", RL(k, 0.05 + 0.05 * b, 0.86 + 0.1 * gb, 0.34), AK(k, -0.3, 0.2, 0.9), v3(0, -1, 0), "buka", RL(k, 0.8, 0.4, -0.2), w, 0.08);   // menepuk meja
    k.J.kepala.rotation.x += 0.05 * a * w;
  }
  // ngakak: duduk, badan ke belakang, kepala mendongak, tangan memegang perut; k = 1 tertawa, beku 0..1 (tawa berhenti kaku di posisi setengah)
  function ngakak(k, u, w, beku) {
    const g = (1 - beku) * Math.sin(u * 22) * 0.05, b = 1 - 0.5 * beku; k.J.perut.rotation.x -= (0.22 + g) * w * b; k.J.kepala.rotation.x -= (0.3 + g * 1.5) * w * b; k.root.updateMatrixWorld(true);
    tel(k, "R", RL(k, -0.12, 0.88 + g * 0.4, 0.2), AK(k, 0.7, -0.4, 0.2), AK(k, 0, 0, -1), "buka", RL(k, -0.8, 0.5, 0), w * (1 - beku), 0.08);
    tel(k, "L", RL(k, 0.24 + 0.08 * beku, 0.95 + 0.12 * beku, 0.24), AK(k, -0.3, 0.4, 0.5), AK(k, -0.4, 0, -0.7).lerp(AK(k, 0, 0, 1), beku), beku > 0.5 ? "santai" : "buka", RL(k, 0.8, 0.5, 0), w, 0.08);
    muka(k, "ngakak", "kaku", beku); if (beku < 0.5) k.st.kedipManual = 1;
  }
  // tolehPelan: kepala & badan atas menoleh ke target dalam waktu d detik (gerak lambat menyeramkan)
  function tolehPelan(k, target, q) { const kp = k.posisi("kepala"), d = target.clone().sub(kp); const hadap = Math.atan2(d.x, d.z), dasar = Math.atan2(...(() => { const f = AK(k, 0, 0, 1); return [f.x, f.z]; })()); let a = hadap - dasar; a = Math.atan2(Math.sin(a), Math.cos(a));
    k.J.perut.rotation.y += 0.3 * a * q; k.J.kepala.rotation.y += 0.7 * a * q; k.lihat(q > 0.4 ? target : null); }
  // lemas: berdiri, bahu turun, kepala menunduk, tangan menggantung
  function lemas(k, w) { condong(k, 0.12 * w); k.J.kepala.rotation.x += 0.22 * w; for (const s of ["L", "R"]) { k.J["bahu" + s].position.y -= 0.025 * w; } k.tangan("L", "santai", "buka", 0.3 * w); k.tangan("R", "santai", "buka", 0.3 * w); }
  // angkatBingkai: duduk, tangan kanan menjumput tepi atas bingkai yang telungkup, mengangkat & menghadapkannya ke depan (+Z). q 0..1
  function angkatBingkai(k, bingkai, q, w) { bingkai.userData.set(q, 0); const m = bingkai.userData.muka; m.updateMatrixWorld(true); const p = m.localToWorld(v3(0, 0.19, -0.012)), o = m.localToWorld(v3(0, 0, 0)), atas = m.localToWorld(v3(0, 1, 0)).sub(o).normalize(), dpn = m.localToWorld(v3(0, 0, 1)).sub(o).normalize();
    tel(k, "R", p, atas.clone().negate().lerp(AK(k, 0, 0, 1), 0.3), dpn.clone().negate(), "cubit", RL(k, -0.8, 0.5, -0.3), w, 0.05); }
  // ngemil: duduk santai, tangan kanan siklus gorengan dari meja ke mulut; mengembalikan posisi gorengan
  function ngemil(k, u, gor, mejaP) { const f = (u % 2.4) / 2.4, naik = seg(f, 0.05, 0.3) * (1 - seg(f, 0.65, 0.9)), m = mulut(k), p = mejaP.clone().lerp(m.clone().add(GS(k, 0, -0.02, 0.05)), naik);
    tel(k, "R", p, AK(k, 0.2, 0.5 + 0.5 * naik, 0.6), AK(k, 0.6, -0.3, 0.6).lerp(AK(k, 0.3, 0, 1), naik), "cubit", RL(k, -0.8, 0.3, -0.3), 1, 0.06);
    if (gor) { gor.visible = true; gor.position.copy(p).add(v3(0, -0.012, 0)); gor.updateMatrixWorld(true); } if (naik > 0.9) k.J.kepala.rotation.x -= 0.04; muka(k, naik > 0.8 ? "kunyah" : "santai"); return p; }
  // tepukBahu: berdiri di belakang-samping tokoh duduk 'kena', telapak kanan menepuk bahu kiri 'kena' (2 tepukan)
  function tepukBahu(k, kena, u, w, bahu) { const tp = Math.max(0, Math.sin(u * 9)) * (u < 1.2 ? 1 : 0), b = kena.posisi(bahu || "bahuL").add(v3(0, 0.06 + 0.04 * tp, 0));
    tel(k, "R", b, AK(k, -0.3, -0.2, 1), v3(0, -1, 0), "buka", RL(k, -0.8, 0.6, -0.1), w, 0.08); kena.J.dada.rotation.x += 0.03 * tp; }
  window.GerakMirip = { EX, muka, RL, AK, tel, taruh, duduk, diri, jalan, condong, mulut, kedip2, seg, ss, lerp, cl, sodorKopi, pegangKopi, tuangKopi, aliran, tolak, sodorKotak, pegangKotak, comot, jempol, curhat, ngakak, tolehPelan, lemas, angkatBingkai, ngemil, tepukBahu };
})();
