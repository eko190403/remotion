// ==========================================================================
// GERAK3D.JS — pustaka gerak untuk Rig3D (pustaka bersama). Pasang setelah rig3d.js.
// Semua gerak deterministik dari t (aman untuk seek/render). Kaki dikunci di lantai via IK
// (posisi tapak dihitung analitik -> tidak meluncur, tidak tembus).
//
// Setiap gerak menghasilkan KEADAAN { pose, z, kaki:{L,R} } dalam koordinat lintasan
// (z = maju, x = samping kiri tokoh), lalu Gerak.terapkan(k, keadaan, {asal, arah}) memasangnya.
// Keadaan bisa dicampur (Gerak.campur) -> transisi antar gerak mulus.
//
//   Gerak.jalan(k, t, { asal:[x,z], arah, gaya })                    jalan terus
//   Gerak.jalanBerhenti(k, t, { tBerhenti, gaya, asal, arah })       jalan lalu berhenti natural (langkah penutup + follow-through) lalu diam
//   Gerak.diam(k, t, { asal, arah, z })                               berdiri bernapas, berat badan berpindah halus
//   Gerak.menoleh(k, t, [{ t0, yaw, pitch }])                         LAPIS: mata dulu, kepala menyusul (pegas), dada ikut sedikit
// gaya jalan: santai | semangat | lesu
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, TAU = PI * 2;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // respon pegas terhadap langkah 0->1 (sedikit lewat lalu mantap); s = detik sejak mulai
  const pegas = (s, w, z) => { if (s <= 0) return 0; w = w || 12; z = z == null ? 0.55 : z; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s)); };
  // denyut redam (follow-through): mulai 0, ayun, lalu hilang
  const redam = (s, w, d) => (s <= 0 ? 0 : Math.exp(-d * s) * Math.sin(w * s));
  // versi halus: mulai dengan kecepatan nol (tanpa sentakan)
  const redamH = (s, w, d, r) => redam(s, w, d) * ss(s / (r || 0.2));

  const GAYA_JALAN = {
    santai:   { v: 0.62, siklus: 1.0, ayunLengan: 0.42, bob: 0.032, goyang: 0.018, condong: 0.05, angkat: 0.075, lebar: 0.085, kepalaAngguk: 0.03 },
    semangat: { v: 0.84, siklus: 0.76, ayunLengan: 0.7, bob: 0.036, goyang: 0.022, condong: 0.1, angkat: 0.1, lebar: 0.085, kepalaAngguk: 0.045 },
    // lari: fase melayang (tumpuan 36%), badan condong, siku 90° memompa, lutut tinggi, tumit tidak mendarat dulu (lari di ujung kaki)
    lari:     { v: 2.2, siklus: 0.56, stance: 0.36, tumit: 0.05, ayunLengan: 0.85, bob: 0.05, geserBob: 0.18, goyang: 0.01, condong: 0.26, angkat: 0.2, lebar: 0.07, kepalaAngguk: 0.02, sikuDasar: 1.35 },
    lesu:     { v: 0.45, siklus: 1.25, ayunLengan: 0.16, bob: 0.02, turun: 0.03, goyang: 0.026, condong: 0.2, angkat: 0.045, lebar: 0.09, kepalaAngguk: 0.02, kepalaTunduk: 0.3, bahuTurun: 0.08 }
  };
  const STANCE = 0.6;          // porsi siklus kaki menapak
  const LEBAR_DIAM = 0.095;    // jarak kaki dari tengah saat berdiri

  // ---------------- tapak & poros sepatu ----------------
  // posisi tapak satu kaki pada fase global p (i=0 kiri, 1 kanan)
  function tapak(p, i, G) {
    const ST = G.stance || STANCE, sk = ST / STANCE, L = G.v * G.siklus, q = p + i * 0.5, c = Math.floor(q), f = q - c, Z0 = L * (c + ST / 2 - i * 0.5);
    if (f < ST) {   // menapak: tumit mendarat lalu telapak rata, akhir stance tumit naik (toe-off)
      const toe = ss((f - (ST - 0.16 * sk)) / (0.16 * sk)), rata = ss(f / (0.1 * sk));
      return { z: Z0, y: 0, pitch: toe * 0.42 - (1 - rata) * (G.tumit == null ? 0.28 : G.tumit), menapak: true };
    }
    const s = (f - ST) / (1 - ST), k = ss(s);   // ayun: lengkung ke depan (lari: tumit menendang ke belakang-atas lebih awal)
    const y = G.stance ? Math.sin(PI * Math.pow(s, 0.65)) * G.angkat : Math.sin(PI * s) * G.angkat;
    return { z: Z0 + L * k, y, pitch: (1 - s) * (1 - s) * 0.42 - ss((s - 0.7) / 0.3) * (G.tumit == null ? 0.28 : G.tumit), menapak: false };
  }
  // pergeseran pergelangan saat sepatu diputar pitch di sekitar poros (pitch>0: pangkal jari z+0.14, pitch<0: tumit z-0.055)
  function poros(th, mk) {
    const zp = th >= 0 ? 0.14 : -0.055, ry = mk, rz = -zp;
    const y2 = ry * Math.cos(th) - rz * Math.sin(th), z2 = ry * Math.sin(th) + rz * Math.cos(th);
    return { dy: y2 - ry, dz: z2 - rz };
  }
  // jangkauan aman: bila tapak lebih jauh dari panjang kaki, turunkan pinggul secukupnya
  function turunkanBilaPerlu(k, kaki) {
    const pj = (Math.abs(k.J.lututL.position.y) + Math.abs(k.J.kakiL.position.y)) * 0.997;
    for (let it = 0; it < 3; it++) {
      k.root.updateMatrixWorld(true); let turun = 0;
      for (const q of kaki) { const h = k.posisi("paha" + q.s), d = h.distanceTo(q.tgt); if (d > pj) { const dx2 = (h.x - q.tgt.x) ** 2 + (h.z - q.tgt.z) ** 2; turun = Math.max(turun, (h.y - q.tgt.y) - Math.sqrt(Math.max(0, pj * pj - dx2))); } }
      if (turun <= 1e-5) return; k.J.pinggul.position.y -= turun + 1e-4;
    }
  }

  // ---------------- keadaan & penerapan ----------------
  function campur(A, B, w) {
    if (w <= 0) return A; if (w >= 1) return B;
    const pose = {}; for (const n in A.pose) { const a = A.pose[n], b = B.pose[n] || a; pose[n] = [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)]; }
    const kaki = {}; for (const s of ["L", "R"]) { const a = A.kaki[s], b = B.kaki[s]; kaki[s] = { x: lerp(a.x, b.x, w), z: lerp(a.z, b.z, w), y: lerp(a.y, b.y, w), pitch: lerp(a.pitch, b.pitch, w), yaw: lerp(a.yaw || 0, b.yaw || 0, w) }; }
    return { pose, z: lerp(A.z, B.z, w), kaki, bahuNaik: lerp(A.bahuNaik || 0, B.bahuNaik || 0, w) };
  }
  function terapkan(k, S, o) {
    o = o || {}; const asal = o.asal || [0, 0], arah = o.arah || 0, ca = Math.cos(arah), sa = Math.sin(arah), mk = k.U.mata_kaki;
    const keDunia = (x, y, z) => new V(asal[0] + x * ca + z * sa, y, asal[1] - x * sa + z * ca);
    k.pose(S.pose);
    if (S.bahuNaik) { k.J.bahuL.position.y += S.bahuNaik; k.J.bahuR.position.y += S.bahuNaik; }
    k.root.position.copy(keDunia(0, S.y || 0, S.z)); k.root.rotation.set(0, arah, 0); k.root.updateMatrixWorld(true);
    if (S.fk) return;   // tungkai bebas (jatuh/berguling): sudut paha/lutut dari pose, tanpa IK
    const kaki = [];
    for (const [s, sx] of [["L", 1], ["R", -1]]) {
      const f = S.kaki[s], pv = poros(f.pitch, mk);
      const pk = S.poleKaki && S.poleKaki[s]; kaki.push({ s, sx, f, tgt: keDunia(f.x, mk + f.y + pv.dy, f.z + pv.dz), pole: pk ? keDunia(f.x + pk[0], pk[1], f.z + pk[2]) : keDunia(f.x + sx * 0.05, 0.6, f.z + 1.2) });
    }
    turunkanBilaPerlu(k, kaki);
    for (const q of kaki) { k.ik("kaki" + q.s, q.tgt, q.pole); k.ratakan("kaki" + q.s, q.f.pitch, q.sx * 0.06 + (q.f.yaw || 0), q.f.roll || 0); }
  }
  const bahuDasar = new WeakMap();
  function resetBahu(k) { if (!bahuDasar.has(k)) bahuDasar.set(k, [k.J.bahuL.position.y, k.J.bahuR.position.y]); const b = bahuDasar.get(k); k.J.bahuL.position.y = b[0]; k.J.bahuR.position.y = b[1]; }

  // ---------------- JALAN ----------------
  function keadaanJalan(t, G) {
    const p = t / G.siklus, ph = TAU * p;
    const bob = -G.bob * (0.5 + 0.5 * Math.cos(2 * (ph - TAU * (G.geserBob || 0)))) - (G.turun || 0);   // jalan: terendah saat tumit kontak; lari: terendah di tengah tumpuan
    const sway = G.goyang * Math.cos(ph - TAU * (G.stance || STANCE) / 2);  // pinggul ke kaki tumpu
    const ayun = Math.cos(ph);                                              // +1 saat kaki kiri di depan
    const bt = G.bahuTurun || 0;
    const pose = {
      pinggulP: [0, bob, 0], pinggul: [0, ayun * 0.12, -sway * 2.2],
      perut: [G.condong * 0.6, -ayun * 0.07, sway * 1.2], dada: [G.condong * 0.4 + bt, -ayun * 0.08, sway * 0.8],
      leher: [0, ayun * 0.04, 0], kepala: [-G.condong + (G.kepalaTunduk || 0) + Math.cos(2 * ph) * G.kepalaAngguk, ayun * 0.04, -sway * 0.6],
      lenganL: [G.ayunLengan * ayun, 0, 0.1 + bt], lenganR: [-G.ayunLengan * ayun, 0, -0.1 - bt],
      sikuL: [-(G.sikuDasar || 0.22) - Math.max(0, -ayun) * G.ayunLengan * 0.8, 0, 0], sikuR: [-(G.sikuDasar || 0.22) - Math.max(0, ayun) * G.ayunLengan * 0.8, 0, 0],
      tanganL: [0, 0.2, 0], tanganR: [0, -0.2, 0], bahuL: [0, 0, -bt], bahuR: [0, 0, bt]
    };
    const kaki = {}; [["L", 0, 1], ["R", 1, -1]].forEach(([s, i, sx]) => { const f = tapak(p, i, G); kaki[s] = { x: sx * G.lebar, z: f.z, y: f.y, pitch: f.pitch, yaw: 0, menapak: f.menapak }; });
    return { pose, z: G.v * t, kaki };
  }
  const gayaJalan = (o) => { const G = Object.assign({}, GAYA_JALAN[(o && o.gaya) || "santai"], o || {}); const s = G.skalaKaki || 1; if (s !== 1 && !G._skala) { G.v *= s; G.angkat *= s; G.bob *= s; G._skala = 1; } if (G.lebarMin) G.lebar = Math.max(G.lebar, G.lebarMin); return G; };
  // ukuran tubuh tokoh -> opsi gerak (kaki pendek = langkah pendek, pinggul lebar = kaki lebih renggang)
  const ukuranK = (k, o) => Object.assign({ skalaKaki: (k.U.kaki[0] + k.U.kaki[1]) / 0.58, lebarMin: k.U.pahaX + 0.012, lebarDiam: Math.max(LEBAR_DIAM, k.U.pahaX + 0.02) }, o || {});
  function jalan(k, t, o) { resetBahu(k); o = ukuranK(k, o); const S = keadaanJalan(t, gayaJalan(o)); terapkan(k, S, o); return S; }

  // ---------------- DIAM (bernapas) ----------------
  // z = posisi badan di lintasan; kaki default berdiri sejajar di z
  function keadaanDiam(t, o) {
    o = o || {}; const z = o.z || 0, nap = Math.sin(TAU * t / 3.6), gs = Math.sin(TAU * t / 7.3 + 0.6), mik = Math.sin(t * 0.71) * 0.6 + Math.sin(t * 1.37) * 0.4;
    const pose = {
      pinggulP: [gs * 0.013, -0.012 + nap * 0.002, 0], pinggul: [0, gs * 0.025, -gs * 0.03],
      perut: [0.015 + nap * 0.006, 0, gs * 0.03], dada: [-nap * 0.018, -gs * 0.015, gs * 0.012],
      leher: [0, 0, 0], kepala: [nap * 0.012 + mik * 0.012, mik * 0.035, -gs * 0.025],
      lenganL: [0.05 + nap * 0.012, 0, 0.1 + nap * 0.008], lenganR: [0.05 + nap * 0.012, 0, -0.1 - nap * 0.008],
      sikuL: [-0.18 - nap * 0.02, 0, 0], sikuR: [-0.18 - nap * 0.02, 0, 0], tanganL: [0, 0.15, 0], tanganR: [0, -0.15, 0],
      bahuL: [0, 0, 0], bahuR: [0, 0, 0], pahaL: [0, 0, 0], pahaR: [0, 0, 0], lututL: [0, 0, 0], lututR: [0, 0, 0], kakiL: [0, 0, 0], kakiR: [0, 0, 0]
    };
    const LD = o.lebarDiam || LEBAR_DIAM, alami = o.alami !== false && !o.kakiL && !o.kakiR;
    // ALAMI (default sejak 16 Des 2026): contrapposto — berat di kaki kiri, pinggul geser & miring, dada mengimbangi, lutut tak terkunci,
    // kaki kanan santai sedikit maju & serong, siku menekuk tak simetris. o.alami = false -> pose lama (tegak simetris).
    let kL = o.kakiL || [LD, z], kR = o.kakiR || [-LD, z], yawL = 0.1, yawR = -0.1;
    if (alami) {
      const w = o.tumpu === "R" ? -1 : 1;   // sisi kaki tumpu (+1 = kiri)
      pose.pinggulP[0] += 0.022 * w; pose.pinggulP[1] -= 0.012; pose.pinggul[2] += 0.06 * w; pose.perut[2] -= 0.035 * w; pose.dada[2] -= 0.03 * w; pose.kepala[2] += 0.025 * w;
      pose.lenganL[0] += 0.06; pose.lenganR[0] += 0.09; pose.sikuL[0] -= 0.12; pose.sikuR[0] -= 0.2; pose.tanganL = [0.1, 0.3, 0]; pose.tanganR = [0.1, -0.3, 0];
      if (w > 0) { kR = [-LD - 0.02, z + 0.07]; yawR = -0.32; } else { kL = [LD + 0.02, z + 0.07]; yawL = 0.32; }
    }
    return { pose, z, alami, bahuNaik: (nap * 0.5 + 0.5) * 0.004, kaki: { L: { x: kL[0], z: kL[1], y: 0, pitch: 0, yaw: yawL }, R: { x: kR[0], z: kR[1], y: 0, pitch: 0, yaw: yawR } } };
  }
  function diam(k, t, o) { resetBahu(k); o = ukuranK(k, o); const S = keadaanDiam(t, o); terapkan(k, S, o); if (S.alami) { k.tangan("L", "santai", "buka", 0.35); k.tangan("R", "santai", "buka", 0.35); } return S; }

  // ---------------- JALAN LALU BERHENTI ----------------
  // Berhenti tepat saat tumit kiri kontak berikutnya setelah tBerhenti; kaki kanan melangkah penutup ke samping kaki kiri,
  // badan melambat (Hermite, tanpa sentakan), condong ke depan lalu balik (follow-through), lengan berayun meredam, lalu diam.
  function keadaanBerhenti(t, o) {
    const G = gayaJalan(o), Ls = G.v * G.siklus, n = Math.max(1, Math.ceil((o.tBerhenti || 0) / G.siklus)), tc = n * G.siklus;
    if (t < tc) return keadaanJalan(t, G);
    const u = t - tc, A = keadaanJalan(tc, G);           // keadaan saat tumit kiri kontak
    const ZL = Ls * (n + STANCE / 2), ZR0 = A.kaki.R.z, p0 = A.kaki.R.pitch;
    // kaki kanan: langkah penutup ke samping kaki kiri
    const DL = 0.5, sL = cl(u / DL, 0, 1), kL = ss(sL);
    const kR = { x: lerp(-G.lebar, -LEBAR_DIAM, kL), z: lerp(ZR0, ZL, kL), y: Math.sin(PI * sL) * G.angkat * 0.55, pitch: p0 * (1 - ss(sL * 1.6)) - 0.14 * Math.sin(PI * cl((sL - 0.45) / 0.55, 0, 1)), yaw: -0.1 * kL };
    // kaki kiri sedang menapak: posisi terkunci, hanya telapak merata setelah tumit mendarat
    const kLk = { x: G.lebar, z: ZL, y: 0, pitch: -0.28 * (1 - ss(u / (0.1 * G.siklus))), yaw: 0 };
    // badan: Hermite dari (z0, v) ke (ZL, 0) dalam D detik
    const D = 0.8, s = cl(u / D, 0, 1), z0 = A.z, z1 = ZL + 0.005;
    const z = u >= D ? z1 : z0 + G.v * D * (s - 2 * s * s + s * s * s) + (z1 - z0) * (3 * s * s - 2 * s * s * s);
    const ft = redamH(u, 6, 3.4, 0.3) * 0.12;                   // condong maju karena momentum, lalu balik
    const Dm = keadaanDiam(t, { z: z1, kakiL: [G.lebar, ZL], kakiR: [-LEBAR_DIAM, ZL] });
    const B = Dm;
    const w = ss(u / 0.7);                                // badan beralih dari pose jalan ke pose diam
    const P = campur(A, B, w).pose;
    P.perut[0] += ft; P.dada[0] += ft * 0.6; P.kepala[0] += redamH(u - 0.08, 7, 3.6) * -0.12;   // kepala tertinggal sedikit
    // lengan: lanjutkan fase ayunan jalan, amplitudo meredam, lalu menyatu ke pose diam
    const fa = Math.cos(TAU * t / G.siklus) * Math.exp(-2.6 * u), ay = G.ayunLengan * fa;
    P.lenganL[0] = lerp(ay, B.pose.lenganL[0], w); P.lenganR[0] = lerp(-ay, B.pose.lenganR[0], w);
    P.sikuL[0] = lerp(-0.22 - Math.max(0, -fa) * G.ayunLengan * 0.8, B.pose.sikuL[0], w); P.sikuR[0] = lerp(-0.22 - Math.max(0, fa) * G.ayunLengan * 0.8, B.pose.sikuR[0], w);
    P.pinggulP[1] = lerp(A.pose.pinggulP[1], B.pose.pinggulP[1], ss(u / 0.55)) - 0.012 * Math.sin(PI * cl((u - 0.3) / 0.6, 0, 1));   // turun sedikit saat menahan
    return { pose: P, z, kaki: { L: kLk, R: kR }, bahuNaik: B.bahuNaik * w, berhenti: { tc, ZL, selesai: u > 1.6 } };
  }
  function jalanBerhenti(k, t, o) { resetBahu(k); o = ukuranK(k, o); const S = keadaanBerhenti(t, o); terapkan(k, S, o); return S; }

  // ---------------- LAPIS: MENOLEH ----------------
  // daftar: [{ t0, yaw (rad, + = ke kiri tokoh), pitch (rad, + = menunduk) }] — tiap entri target baru (dari target sebelumnya).
  // Urutan profesional: mata langsung melirik (0.06 dtk), kedip di awal putaran, kepala menyusul dengan pegas, dada ikut 30% terlambat.
  function menoleh(k, t, daftar) {
    let yaw = 0, pit = 0, yawM = 0, pitM = 0, kedip = null, py = 0, pp = 0;
    for (const d of daftar) {
      const s = t - d.t0; if (s < 0) break;
      const ky = pegas(s - 0.08, 10, 0.6), km = ss(s / 0.06);
      yaw = lerp(py, d.yaw, ky); pit = lerp(pp, d.pitch || 0, ky);
      yawM = lerp(py, d.yaw, km); pitM = lerp(pp, d.pitch || 0, km);
      if (Math.abs(d.yaw - py) > 0.4 && s < 0.22) kedip = Math.sin(PI * cl((s - 0.02) / 0.18, 0, 1));
      const kd = pegas(s - 0.2, 7, 0.7); d._dada = lerp(py, d.yaw, kd);
      py = d.yaw; pp = d.pitch || 0;
    }
    const last = daftar.filter((d) => t >= d.t0).pop(), yawDada = last ? last._dada : 0;
    k.J.leher.rotation.y += yaw * 0.35; k.J.kepala.rotation.y += yaw * 0.45; k.J.dada.rotation.y += yawDada * 0.2;
    k.J.kepala.rotation.x += pit * 0.7; k.J.leher.rotation.x += pit * 0.3;
    k.J.kepala.rotation.z += -yaw * 0.04;   // sedikit miring = lebih hidup
    // mata menuju target akhir (di depan kepala bila tanpa tolehan)
    k.root.updateMatrixWorld(true);
    const h = k.posisi("kepala").add(new V(0, 0.25, 0)), arah = k.root.rotation.y + yawM;
    k.lihat(new V(h.x + Math.sin(arah) * 3, h.y - Math.tan(pitM) * 3, h.z + Math.cos(arah) * 3));
    k.st.kedipManual = kedip;
    return { yaw, yawMata: yawM };
  }

  // ================= PENJAGA LANTAI =================
  // ukur titik terendah seluruh tubuh (sampel verteks per mesh, di-cache) -> angkat root bila menembus lantai.
  const sampelCache = new WeakMap();
  function titikTerendah(k) {
    k.root.updateMatrixWorld(true); let min = Infinity; const v = new V();
    k.root.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position || (o.material && o.material.transparent) || (o.name || "").startsWith("rok")) return;   // kain (rok/sarung) menyesuaikan sendiri, tidak dihitung
      let idx = sampelCache.get(o.geometry); const P = o.geometry.attributes.position;
      if (!idx) { const st = Math.max(1, Math.floor(P.count / 160)); idx = []; for (let i = 0; i < P.count; i += st) idx.push(i); sampelCache.set(o.geometry, idx); }
      for (const i of idx) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (v.y < min) min = v.y; }
    });
    return min;
  }
  function jagaLantai(k, lantai) { const m = titikTerendah(k) - (lantai || 0); if (m < 0) { k.root.position.y -= m; k.root.updateMatrixWorld(true); } return m; }

  // ================= KEYFRAME =================
  // kunci: [{ t, e, d:{ sendi:[x,y,z] (delta) }, n:{ skalar } }] -> interpolasi per kanal (kanal hilang = 0)
  const EASE = {
    linear: (x) => x, halus: ss, sinema: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    keluar: (x) => 1 - Math.pow(1 - x, 3), masuk: (x) => x * x * x, kuadrat: (x) => x * x,   // kuadrat = percepatan konstan (gravitasi/tolakan)
    lewat: (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }   // overshoot lalu mantap
  };
  function kunci(K, t) {
    let i = 0; while (i < K.length - 1 && t >= K[i + 1].t) i++;
    const A = K[i], B = K[Math.min(i + 1, K.length - 1)], u = B === A ? 1 : (EASE[B.e || "sinema"])(cl((t - A.t) / (B.t - A.t), 0, 1));
    const d = {}, n = {}, nama = new Set([...Object.keys(A.d || {}), ...Object.keys(B.d || {})]), nn = new Set([...Object.keys(A.n || {}), ...Object.keys(B.n || {})]);
    for (const j of nama) { const a = (A.d && A.d[j]) || [0, 0, 0], b = (B.d && B.d[j]) || [0, 0, 0]; d[j] = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
    for (const j of nn) n[j] = lerp((A.n && A.n[j]) || 0, (B.n && B.n[j]) || 0, u);
    return { d, n, i };
  }
  function tambahDelta(pose, d) { for (const j in d) { const b = pose[j] || [0, 0, 0]; pose[j] = [b[0] + d[j][0], b[1] + d[j][1], b[2] + d[j][2]]; } return pose; }
  const simetris = (nama, x, y, z) => ({ [nama + "L"]: [x, y, z], [nama + "R"]: [x, -y, -z] });

  // ================= KAGET (take kartun) =================
  // antisipasi mengkerut (0.07) -> meledak: badan melengkung ke belakang, lengan terlempar, tumit naik (0.2) -> tahan + gemetar -> siaga bertahan
  const KUNCI_KAGET = [
    { t: 0 },
    { t: 0.07, e: "keluar", d: { pinggulP: [0, -0.03, 0], perut: [0.12, 0, 0], dada: [0.08, 0, 0], kepala: [0.12, 0, 0], ...simetris("lengan", 0.1, 0, -0.06), ...simetris("siku", -0.3, 0, 0) } },
    { t: 0.2, e: "keluar", d: { pinggulP: [0, 0.03, -0.01], perut: [-0.16, 0, 0], dada: [-0.12, 0, 0], leher: [-0.06, 0, 0], kepala: [-0.2, 0, 0], ...simetris("lengan", -1.05, 0, 0.85), ...simetris("siku", -0.95, 0, 0) }, n: { jinjit: 0.3, tangan: 1 } },
    { t: 0.6, e: "halus", d: { pinggulP: [0, 0.022, -0.01], perut: [-0.12, 0, 0], dada: [-0.1, 0, 0], kepala: [-0.16, 0, 0], ...simetris("lengan", -0.95, 0, 0.78), ...simetris("siku", -1.0, 0, 0) }, n: { jinjit: 0.24, tangan: 1, gemetar: 1 } },
    { t: 1.05, e: "lewat", d: { pinggulP: [0, -0.045, -0.025], perut: [0.12, 0, 0], dada: [0.06, 0, 0], kepala: [0.06, 0, 0], ...simetris("lengan", -0.75, 0, 0.22), ...simetris("siku", -1.65, 0, 0) }, n: { tangan: 0.4 } },
    { t: 1.8, e: "halus", d: { pinggulP: [0, -0.04, -0.02], perut: [0.1, 0, 0], dada: [0.05, 0, 0], kepala: [0.05, 0, 0], ...simetris("lengan", -0.72, 0, 0.22), ...simetris("siku", -1.65, 0, 0) }, n: { tangan: 0.4 } }
  ];
  function kaget(k, t, tAwal, o) {
    resetBahu(k); o = o || {}; const S = keadaanDiam(t, o), u = t - (tAwal || 0);
    if (u >= 0) {
      const { d, n } = kunci(KUNCI_KAGET, u); tambahDelta(S.pose, d);
      const g = (n.gemetar || 0) * Math.sin(u * 47) * 0.012; S.pose.perut[2] += g; S.pose.kepala[2] -= g * 1.5;
      for (const s of ["L", "R"]) S.kaki[s].pitch = n.jinjit || 0;
      terapkan(k, S, o); k.tangan("L", "santai", "buka", n.tangan || 0); k.tangan("R", "santai", "buka", n.tangan || 0);
      if (o.ekspresi !== false) k.setEkspresiLangsung(u < 0.06 ? "kalem" : "kaget");
    } else { terapkan(k, S, o); k.tangan("L", "santai"); k.tangan("R", "santai"); }
    jagaLantai(k); return S;
  }

  // ================= LOMPAT (di tempat / maju) =================
  // jongkok antisipasi -> tolakan (lengan diayun ke atas) -> melayang (parabola g=9.8) dengan kaki ditekuk -> mendarat meredam -> pulih dengan overshoot
  function lompat(k, t, tAwal, o) {
    resetBahu(k); o = o || {}; const h = o.tinggi || 0.32, jarak = o.jarak || 0, g = 9.8, vy = Math.sqrt(2 * g * h), T = 2 * vy / g;
    const t1 = 0.34, t2 = 0.5, tL = t2 + T, u = t - (tAwal || 0);
    const K = [
      { t: 0 },
      { t: t1, e: "sinema", d: { pinggulP: [0, -0.17, -0.05], perut: [0.45, 0, 0], dada: [0.15, 0, 0], kepala: [-0.32, 0, 0], ...simetris("lengan", 0.85, 0, 0.12), ...simetris("siku", -0.3, 0, 0) } },
      { t: t2, e: "kuadrat", d: { pinggulP: [0, 0.03, 0.03], perut: [-0.06, 0, 0], dada: [-0.06, 0, 0], kepala: [-0.06, 0, 0], ...simetris("lengan", -2.0, 0, 0.3), ...simetris("siku", -0.3, 0, 0) }, n: { jinjit: 0.42 } },
      { t: t2 + T * 0.5, e: "keluar", d: { perut: [0.12, 0, 0], ...simetris("lengan", -1.7, 0, 0.45), ...simetris("siku", -0.5, 0, 0) }, n: { tekuk: 1 } },
      { t: tL - 0.04, e: "halus", d: { perut: [0.08, 0, 0], ...simetris("lengan", -0.9, 0, 0.35), ...simetris("siku", -0.5, 0, 0) }, n: { tekuk: 0.15, jinjit: 0.2 } },
      { t: tL + 0.18, e: "keluar", d: { pinggulP: [0, -0.16, -0.04], perut: [0.38, 0, 0], dada: [0.1, 0, 0], kepala: [-0.12, 0, 0], ...simetris("lengan", -0.55, 0, 0.3), ...simetris("siku", -0.6, 0, 0) } },
      { t: tL + 0.7, e: "lewat", d: {} }
    ];
    const S = keadaanDiam(t, o); let fase = "tanah";
    if (u >= 0) {
      const { d, n } = kunci(K, u); tambahDelta(S.pose, d);
      const z0 = S.z, air = u > t2 && u < tL, sa = air ? u - t2 : 0, majuK = u <= t2 ? 0 : u >= tL ? 1 : (u - t2) / T;
      S.z = z0 + jarak * majuK; S.y = air ? vy * sa - 0.5 * g * sa * sa : 0;
      for (const s of ["L", "R"]) {
        const kk = S.kaki[s]; kk.z = z0 + (u >= tL ? jarak : 0);
        if (air) { kk.y = S.y + (n.tekuk || 0) * 0.2; kk.pitch = 0.25 * (n.tekuk || 0) + (n.jinjit || 0); kk.z = S.z - 0.01; }
        else kk.pitch = n.jinjit || 0;
      }
      fase = air ? "udara" : u < t2 ? "tolak" : "mendarat";
      k.setEkspresiLangsung(u < t1 ? "curiga" : u < tL + 0.3 ? "kaget" : "senang");
    }
    terapkan(k, S, o);
    const buka = u > t2 - 0.1 && u < tL + 0.2 ? 1 : 0; k.tangan("L", "santai", "buka", buka); k.tangan("R", "santai", "buka", buka);
    jagaLantai(k); return Object.assign(S, { fase, tL });
  }

  // ================= TERPELESET (jatuh ke belakang) =================
  // kaki kanan tergelincir ke depan, lengan melambai panik, badan terlempar horizontal sesaat, mendarat telentang, memantul, lalu terkapar.
  const KUNCI_PELESET = [
    { t: 0 },
    { t: 0.12, e: "masuk", d: { pahaR: [-0.95, 0, -0.05], lututR: [0.05, 0, 0], pahaL: [-0.12, 0, 0], lututL: [0.25, 0, 0], pinggul: [-0.35, 0, 0], pinggulP: [0, 0.02, 0.06], perut: [-0.15, 0, 0], kepala: [0.25, 0, 0], ...simetris("lengan", -1.6, 0, 1.0), ...simetris("siku", -0.6, 0, 0) } },
    { t: 0.36, e: "linear", d: { pahaR: [-1.25, 0, -0.1], lututR: [0.3, 0, 0], pahaL: [-0.95, 0, 0.1], lututL: [0.5, 0, 0], pinggul: [-1.15, 0, 0], pinggulP: [0, -0.18, 0.18], perut: [0.05, 0, 0], kepala: [0.38, 0, 0], ...simetris("lengan", -2.5, 0, 1.15), ...simetris("siku", -0.4, 0, 0) } },
    { t: 0.55, e: "kuadrat", d: { pahaR: [-1.05, 0, -0.15], lututR: [0.45, 0, 0], pahaL: [-0.85, 0, 0.15], lututL: [0.55, 0, 0], pinggul: [-1.48, 0, 0], pinggulP: [0, -0.58, 0.1], perut: [0.12, 0, 0], kepala: [0.28, 0, 0], ...simetris("lengan", -0.6, 0, 1.3), ...simetris("siku", -0.3, 0, 0) } },
    { t: 0.66, e: "keluar", d: { pahaR: [-1.35, 0, -0.15], lututR: [0.35, 0, 0], pahaL: [-1.15, 0, 0.15], lututL: [0.45, 0, 0], pinggul: [-1.38, 0, 0], pinggulP: [0, -0.52, 0.1], perut: [0.1, 0, 0], kepala: [0.45, 0, 0], ...simetris("lengan", -0.4, 0, 1.4), ...simetris("siku", -0.3, 0, 0) } },
    { t: 0.92, e: "halus", d: { pahaR: [-0.55, 0, -0.2], lututR: [0.7, 0, 0], pahaL: [-0.35, 0, 0.18], lututL: [0.6, 0, 0], pinggul: [-1.52, 0, 0], pinggulP: [0, -0.62, 0.1], perut: [0.06, 0, 0], kepala: [0.12, 0, 0.1], ...simetris("lengan", -0.15, 0, 1.25), ...simetris("siku", -0.25, 0, 0) } },
    { t: 1.8, e: "halus", d: { pahaR: [-0.5, 0, -0.2], lututR: [0.72, 0, 0], pahaL: [-0.3, 0, 0.18], lututL: [0.62, 0, 0], pinggul: [-1.53, 0, 0], pinggulP: [0, -0.62, 0.1], perut: [0.05, 0, 0], kepala: [0.1, 0.15, 0.15], ...simetris("lengan", -0.12, 0, 1.25), ...simetris("siku", -0.25, 0, 0) } }
  ];
  function terpeleset(k, t, tAwal, o) {
    resetBahu(k); o = o || {}; const u = t - (tAwal || 0), S = keadaanDiam(u < 0 ? t : (tAwal || 0), o);
    if (u >= 0) {
      const { d } = kunci(KUNCI_PELESET, u);
      for (const j of ["pahaL", "pahaR", "lututL", "lututR", "kakiL", "kakiR"]) S.pose[j] = [0, 0, 0];
      S.pose.pinggulP = [0, 0, 0]; tambahDelta(S.pose, d); S.fk = true;
      terapkan(k, S, o);
      k.J.kakiL.rotation.set(-0.3 * ss(u / 0.5), 0, 0.05); k.J.kakiR.rotation.set(-0.35 * ss(u / 0.2), 0, -0.05);
      const bk = ss(u / 0.12) * (1 - ss((u - 0.9) / 0.4) * 0.6); k.tangan("L", "santai", "buka", bk); k.tangan("R", "santai", "buka", bk);
      k.setEkspresiLangsung(u < 0.04 ? "kalem" : u < 0.95 ? "kaget" : "sedih");
      // penjaga lantai: angkat bila menembus; setelah mendarat, tempelkan (turunkan bila melayang)
      const m = jagaLantai(k); if (m > 0) { k.root.position.y -= m * ss((u - 0.5) / 0.12); k.root.updateMatrixWorld(true); }
    } else { terapkan(k, S, o); jagaLantai(k); }
    return S;
  }

  // ================= BERBARING (telentang di kasur, kepala & punggung atas di bantal) =================
  // o: { pos:[x,z] (posisi pinggul di lintasan), arah, kasurY (permukaan kasur), batuk:[t...], lemas: true (tangan kanan menjuntai ke lantai) }
  // Kepala Joni besar -> punggung atas & kepala ditopang bantal tebal (badan miring ~20°) agar kepala tidak tenggelam.
  const MIRING_BARING = -1.22;
  function poseBaring(t, o) {
    const nap = Math.sin(TAU * t / 2.6), y0 = (o.kasurY || 0.13) + 0.11;
    let batuk = 0; for (const tb of o.batuk || []) { const s = t - tb; if (s >= 0 && s < 0.5) batuk = Math.max(batuk, Math.sin(PI * s / 0.5) ** 2 * (1 - s)); }
    const pose = {
      pinggul: [MIRING_BARING, 0, 0], pinggulP: [0, y0 - 0.7, 0], perut: [0.04 + batuk * 0.22, 0, 0], dada: [-nap * 0.03, 0, 0],
      leher: [0.22 + batuk * 0.1, 0, 0], kepala: [0.25 + batuk * 0.2, (o.tolehKepala || 0), (o.miringKepala == null ? 0.12 : o.miringKepala)],
      lenganL: [0.28, 0, 0.18], sikuL: [-0.25, 0, 0], tanganL: [0, 0.3, 0],
      lenganR: o.lemas === false ? [0.28, 0, -0.18] : [1.15, 0, -1.3], sikuR: [-0.12, 0, 0], tanganR: [0.35, 0, 0],
      pahaL: [-0.35, 0, 0.05], pahaR: [-0.35, 0, -0.05], lututL: [0.12, 0, 0], lututR: [0.08, 0, 0], kakiL: [-0.15, 0, 0.15], kakiR: [-0.15, 0, -0.15],
      bahuL: [0, 0, 0], bahuR: [0, 0, 0]
    };
    return { pose, z: 0, y: 0, fk: true, kaki: { L: { x: 0, z: 0, y: 0, pitch: 0 }, R: { x: 0, z: 0, y: 0, pitch: 0 } }, bahuNaik: (nap * 0.5 + 0.5) * 0.006, batuk };
  }
  function berbaring(k, t, o) {
    resetBahu(k); o = o || {}; const S = poseBaring(t, o), p = o.pos || [0, 0];
    terapkan(k, S, { asal: p, arah: o.arah || 0 });
    k.tangan("L", "santai"); k.tangan("R", "santai", "buka", 0.3);
    return S;
  }

  // ================= BANGUN MELONCAT dari kasur (gaya kartun) =================
  // antisipasi: badan amblas ke kasur (0.12) -> badan "papan" berputar tegak sambil melayang ke samping kasur -> mendarat squash -> pulih.
  // o: semua opsi berbaring + ke:[x,z] titik mendarat, tinggi lengkung
  function bangunMeloncat(k, t, tAwal, o) {
    resetBahu(k); o = o || {}; const u = t - (tAwal || 0), p = o.pos || [0, 0], ke = o.ke || [p[0] + 0.7, p[1]], arah = o.arah || 0;
    if (u < 0) return berbaring(k, t, o);
    const tA = 0.12, tB = 0.56, B = poseBaring(tAwal || 0, o), y0 = B.pose.pinggulP[1] + 0.7;
    if (u < tB) {   // fase FK: amblas lalu terbang berputar
      const S = poseBaring(tAwal || 0, o), P = S.pose;
      if (u < tA) { const a = Math.sin(PI * 0.5 * ss(u / tA)); P.pinggulP[1] -= 0.035 * a; P.perut[0] += 0.12 * a; P.kepala[0] -= 0.1 * a; P.lenganL = [0.1, 0, 0.35]; P.lenganR = [lerp(0.75, 0.1, a), 0, lerp(-1.25, -0.35, a)]; terapkan(k, S, { asal: p, arah }); }
      else {
        const s = (u - tA) / (tB - tA), kr = Sinematik_ease(s), kx = ss(s);
        const hipY = lerp(y0 - 0.035, 0.7, kr) + Math.sin(PI * s) * (o.tinggi || 0.42);
        const pos = [lerp(p[0], ke[0], kx), lerp(p[1], ke[1], kx)];
        P.pinggul = [lerp(MIRING_BARING, 0, kr), 0, Math.sin(PI * s) * 0.15]; P.pinggulP = [0, hipY - 0.7, 0];
        P.perut = [lerp(0.16, 0, kr), 0, 0]; P.leher = [lerp(0.22, 0, kr), 0, 0]; P.kepala = [lerp(0.15, -0.1, kr), lerp(o.tolehKepala || 0, 0, kr), 0];
        for (const [s2, sx] of [["L", 1], ["R", -1]]) { P["paha" + s2] = [lerp(-0.35, 0, kr), 0, sx * 0.04]; P["lutut" + s2] = [lerp(0.1, 0.02, kr) + Math.sin(PI * s) * 0.5, 0, 0]; P["paha" + s2][0] -= Math.sin(PI * s) * 0.35; P["kaki" + s2] = [Math.sin(PI * s) * 0.3, 0, 0];
          P["lengan" + s2] = [-2.3 * Math.sin(PI * Math.min(1, s * 1.3)), 0, sx * (0.35 + 0.4 * Math.sin(PI * s))]; P["siku" + s2] = [-0.4, 0, 0]; }
        terapkan(k, S, { asal: pos, arah });
      }
      k.tangan("L", "santai", "buka", ss(u / tA)); k.tangan("R", "santai", "buka", ss(u / tA));
      jagaLantai(k); return { fase: u < tA ? "amblas" : "terbang", u };
    }
    // fase mendarat (IK berdiri) + squash -> pulih overshoot
    const w = u - tB, S = keadaanDiam(t, {}), K = [
      { t: 0, d: {} },
      { t: 0.11, e: "keluar", d: { pinggulP: [0, -0.15, -0.03], perut: [0.35, 0, 0], dada: [0.08, 0, 0], kepala: [-0.15, 0, 0], ...simetris("lengan", -0.7, 0, 0.45), ...simetris("siku", -0.5, 0, 0) } },
      { t: 0.65, e: "lewat", d: { ...simetris("lengan", -0.2, 0, 0.1) } }
    ];
    const { d } = kunci(K, w); tambahDelta(S.pose, d);
    terapkan(k, S, { asal: ke, arah }); k.tangan("L", "santai", "buka", 1 - ss(w / 0.6)); k.tangan("R", "santai", "buka", 1 - ss(w / 0.6));
    jagaLantai(k); return { fase: "mendarat", u };
  }
  const Sinematik_ease = (x) => { x = cl(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  // ================= DUDUK & BERDIRI (kursi) =================
  // o: { kursi:[x,z] pusat dudukan, arah (arah hadap kursi & tokoh), dudukY, tDuduk, tBerdiri }
  // Tokoh berdiri 0.27 m di depan pusat dudukan. Turun: condong + pinggul mundur (kontra-beban) -> duduk -> mantap. Berdiri: condong maju -> dorong -> tegak.
  function dudukDelta(dy) {
    return {
      condong: { pinggulP: [0, -0.12, -0.13], perut: [0.5, 0, 0], dada: [0.12, 0, 0], kepala: [-0.32, 0, 0], ...simetris("lengan", -0.45, 0, 0.12), ...simetris("siku", -0.4, 0, 0) },
      duduk: { pinggulP: [0, dy, -0.27], perut: [0.1, 0, 0], dada: [0.02, 0, 0], kepala: [-0.06, 0, 0], ...simetris("lengan", -0.5, 0, 0.1), ...simetris("siku", -0.85, 0, 0) },
      mantap: { pinggulP: [0, dy, -0.27], perut: [0.04, 0, 0], dada: [0, 0, 0], kepala: [0, 0, 0], ...simetris("lengan", -0.45, 0, 0.1), ...simetris("siku", -0.95, 0, 0) },
      dorong: { pinggulP: [0, dy + 0.06, -0.2], perut: [0.6, 0, 0], dada: [0.15, 0, 0], kepala: [-0.38, 0, 0], ...simetris("lengan", -0.3, 0, 0.15), ...simetris("siku", -0.5, 0, 0) }
    };
  }
  function duduk(k, t, o) {
    resetBahu(k); o = o || {}; const arah = o.arah || 0, ca = Math.cos(arah), sa = Math.sin(arah), c = o.kursi || [0, 0];
    const asal = [c[0] + sa * 0.27, c[1] + ca * 0.27], dy = (o.dudukY || 0.45) + 0.125 - 0.7, D = dudukDelta(dy);
    const S = keadaanDiam(t, {}); let K, u;
    if (o.tBerdiri != null && t >= o.tBerdiri) { u = t - o.tBerdiri; K = [{ t: 0, d: D.mantap }, { t: 0.32, e: "sinema", d: D.dorong }, { t: 0.75, e: "lewat", d: {} }]; }
    else { u = t - (o.tDuduk || 0); K = [{ t: 0, d: {} }, { t: 0.35, e: "sinema", d: D.condong }, { t: 0.7, e: "keluar", d: D.duduk }, { t: 1.05, e: "lewat", d: D.mantap }]; if (u < 0) u = 0; }
    const { d } = kunci(K, u); tambahDelta(S.pose, d);
    // napas tetap terasa saat duduk, tapi pinggul tidak bergoyang di dudukan
    const dudukW = cl((S.pose.pinggulP[1] - 0) / dy, 0, 1); S.pose.pinggulP[0] *= 1 - dudukW; S.pose.pinggul[2] *= 1 - dudukW;
    terapkan(k, S, { asal, arah }); k.tangan("L", "santai"); k.tangan("R", "santai");
    jagaLantai(k); return S;
  }

  // ================= DUDUK BERSILA + MAKAN (di tikar) =================
  // o: { asal:[x,z], arah, lantaiY (tebal tikar), fase (detik geser siklus agar tiap warga berbeda), lahap (1 normal, >1 cepat), makan:true }
  // Pinggul di lantai, kaki bersilang via IK (lutut terbuka ke samping), tangan kanan menyendok piring -> mulut -> kunyah.
  // Mengembalikan { piring: posisi world piring, sendokDiMulut: 0..1, kunyah } agar adegan bisa menaruh properti.
  function bersila(k, t, o) {
    resetBahu(k); k.st.mulutTambah = 0; o = o || {}; const asal = o.asal || [0, 0], arah = o.arah || 0, ly = o.lantaiY || 0, U = k.U;
    const ca = Math.cos(arah), sa = Math.sin(arah), keDunia = (x, y, z) => new V(asal[0] + x * ca + z * sa, y, asal[1] - x * sa + z * ca);
    const S = keadaanDiam(t, {}), hipY = ly + 0.15;
    const P = S.pose; P.pinggulP = [0, hipY - U.pinggul, -0.02]; P.pinggul = [0.05, 0, 0]; P.perut = [0.16, 0, 0]; P.dada = [0.05, 0, 0];
    // kaki bersilang: telapak kiri di bawah lutut kanan & sebaliknya, sisi luar telapak di lantai
    const lx = Math.max(0.1, U.pahaX + 0.03);
    S.kaki = { L: { x: -lx * 0.55, z: 0.2, y: ly - 0.02, pitch: 0.2, yaw: -0.9, roll: 1.1 }, R: { x: lx * 0.55, z: 0.15, y: ly - 0.01, pitch: 0.2, yaw: 0.9, roll: -1.1 } };
    S.poleKaki = { L: [1.4, 0.35, 0.6], R: [-1.4, 0.35, 0.6] };
    let info = { sendokDiMulut: 0, kunyah: 0 };
    terapkan(k, S, { asal, arah });
    // piring dipegang tangan kiri di atas pangkuan (tidak menembus kain sarung/daster), telapak menghadap atas
    const piring = keDunia(0.06, ly + 0.36, 0.33);
    k.ik("tanganL", piring.clone().add(new V(0, -0.035, 0)).add(keDunia(0.05, 0, -0.02).sub(keDunia(0, 0, 0))), keDunia(0.9, -0.2, -0.4)); k.ratakan("tanganL", 0, 0.5, -PI / 2); k.tangan("L", "santai", "buka", 0.7);
    k.st.lantai = ly;
    if (o.makan !== false) {
      const per = 2.4 / (o.lahap || 1), u = ((t + (o.fase || 0)) % per + per) % per / per;
      // fase: 0-.25 sendok di piring (menyendok) · .25-.45 naik ke mulut · .45-.55 di mulut · .55-.75 turun · .75-1 kunyah sambil menyendok lagi
      const mulut = k.J.tengkorak.localToWorld(new V(0, -0.12, k.U.kepalaR + 0.05)), sendok = piring.clone().add(new V(0, 0.04, 0));
      const naik = ss((u - 0.25) / 0.2) * (1 - ss((u - 0.55) / 0.2));
      const gerus = u < 0.25 ? Math.sin(u / 0.25 * PI * 2) * 0.03 : 0;
      const tg = sendok.clone().add(keDunia(gerus, 0, 0).sub(keDunia(0, 0, 0))).lerp(mulut, naik);
      k.ik("tanganR", tg, keDunia(-0.9, 0.2, -0.3)); k.tangan("R", "santai", "cubit", 1);
      // kepala menunduk ke piring saat menyendok, maju sedikit menyambut sendok
      k.J.kepala.rotation.x += 0.18 * (1 - naik) - 0.05 * naik; k.J.leher.rotation.x += 0.06 * (1 - naik);
      info.sendokDiMulut = ss((u - 0.4) / 0.06) * (1 - ss((u - 0.55) / 0.06));
      info.kunyah = u > 0.55 || u < 0.25 ? Math.abs(Math.sin((t + (o.fase || 0)) * 10)) : 0;
      k.st.mulutTambah = info.sendokDiMulut * 0.55 + info.kunyah * 0.22;
    }
    jagaLantai(k, 0); info.piring = piring; return info;
  }

  window.Gerak = { bersila, berbaring, bangunMeloncat, duduk, poseBaring, kaget, lompat, terpeleset, kunci, EASE, jagaLantai, titikTerendah, jalan, jalanBerhenti, diam, menoleh, keadaanJalan, keadaanDiam, keadaanBerhenti, campur, terapkan, tapak, poros, turunkanBilaPerlu, pegas, redam, GAYA_JALAN, LEBAR_DIAM, resetBahu, ukuranK, gayaJalan };
})();
