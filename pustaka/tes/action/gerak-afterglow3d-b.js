// ==========================================================================
// GERAK AFTERGLOW 3D (B) — 15 gerak baru dari shot list. Pasang SETELAH gerak-afterglow3d.js.
//   menoleh, balikLari, mendaratGuling, rebutKapsul, gantungKabel, seretRaih, selipSaku, pakaiSarung,
//   tabrakNaik, tancapKapsul, tangkupInti, angkatTangan, lepasTangan, duduk, tosKepal (+ tosBalas)
// Gerak yang menyentuh benda menerima titik world lewat opsi:
//   rebutKapsul {benda}, gantungKabel {kabel, arahKabel}, seretRaih {benda}, tancapKapsul {target, arahTancap},
//   tangkupInti/lepasTangan {target, r, getar}, angkatTangan {target}, tosKepal/tosBalas {tos, tosArah}
// Hasil untuk properti: k.root.userData.{saku, sarung, tancap, kapsulTitik, kapsulArah}
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI, GA = GerakAksi;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const { P_LARI_A } = GA;
  const KB = { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] };   // berdiri biasa
  const putarKaki = (K, yaw, dx, dz) => { const c = Math.cos(yaw), s = Math.sin(yaw), o = {}; for (const n of ["L", "R"]) { const f = K[n]; o[n] = [f[0] * c + f[1] * s + (dx || 0), -f[0] * s + f[1] * c + (dz || 0), f[2], f[3]]; } return o; };
  // kaki saat badan berputar: tiap kaki diputar ke sudutnya sendiri (thL/thR), yaw relatif terhadap putaran akar (rootTh) -> kaki yang menapak diam di lantai
  const langkah = (thL, thR, rootTh, angL, angR) => { const o = {}; for (const [n, th, an] of [["L", thL, angL], ["R", thR, angR]]) { const f = KB[n], c = Math.cos(th), s = Math.sin(th); o[n] = [f[0] * c + f[1] * s, -f[0] * s + f[1] * c, an ? 0.25 : 0, f[3] + th - rootTh, an || 0]; } return o; };
  // cermin kiri-kanan sebuah pose (lari fase lawan)
  function cermin(P) { const o = {}; for (const j in P) { const v = P[j]; let n = j; if (/L$/.test(j)) n = j.slice(0, -1) + "R"; else if (/R$/.test(j)) n = j.slice(0, -1) + "L"; o[n] = [v[0], -v[1], -v[2]]; } return o; }

  // ---------- bantu: arah tokoh (yaw saja) ----------
  const yawK = (k) => k.root.rotation.y;
  const majuK = (k) => new V(Math.sin(yawK(k)), 0, Math.cos(yawK(k)));
  const kiriK = (k) => new V(Math.cos(yawK(k)), 0, -Math.sin(yawK(k)));
  const ATAS = new V(0, 1, 0);
  // ORIENTASI TANGAN world: jari menunjuk 'jari', telapak menghadap 'telapak' (w: campur dari orientasi pose)
  const _m = new T3.Matrix4(), _q = new T3.Quaternion(), _qp = new T3.Quaternion(), _qa = new T3.Quaternion();
  function hadapkanTangan(k, s, jari, telapak, w) {
    const Y = jari.clone().normalize().negate(), Z = telapak.clone(); Z.sub(Y.clone().multiplyScalar(Z.dot(Y))).normalize(); const X = new V().crossVectors(Y, Z);
    _m.makeBasis(X, Y, Z); _q.setFromRotationMatrix(_m);
    // basis di atas = bingkai TELAPAK (+Z telapak); sendi tangan = telapak x invers(rotasi lokal telapak)
    const tel = k.J["tangan" + s].getObjectByName("telapak" + s); if (tel) _q.multiply(tel.quaternion.clone().invert());
    const J = k.J["tangan" + s]; J.parent.updateWorldMatrix(true, false); J.parent.getWorldQuaternion(_qp);
    _qa.copy(_qp).invert().multiply(_q); if (w == null || w >= 1) J.quaternion.copy(_qa); else J.quaternion.slerp(_qa, cl(w, 0, 1));
  }
  // PEGANG: titik sentuh telapak -> pergelangan (mundur 7 cm sepanjang jari, 3 cm dari telapak), IK + orientasi. w campur dari pose.
  function pegang(k, s, titik, jari, telapak, pole, w) {
    w = w == null ? 1 : w; if (w <= 0) return;
    const jn = jari.clone().normalize(), tn = telapak.clone().normalize();
    const tgt = titik.clone().addScaledVector(jn, -0.07).addScaledVector(tn, -0.03);
    const sk = k.posisi("tangan" + s); k.ik("tangan" + s, w >= 1 ? tgt : sk.lerp(tgt, w), pole || poleSiku(k, s)); k.root.updateMatrixWorld(true);
    hadapkanTangan(k, s, jn, tn, w); k.root.updateMatrixWorld(true);
  }
  // siku menunjuk ke luar-bawah-belakang
  const poleSiku = (k, s) => k.posisi("bahu" + s).addScaledVector(kiriK(k), s === "L" ? 0.55 : -0.55).add(new V(0, -0.6, 0)).addScaledVector(majuK(k), -0.25);
  const RATA = { jari: [0.03, 0.03, 0.04, 0.05], jempol: 0.05, sebar: 0.35 };
  const CUP = { jari: [0.22, 0.26, 0.3, 0.34], jempol: 0.15, sebar: 0.18 };
  const lerpV = (a, b, w) => a.clone().lerp(b, cl(w, 0, 1));

  // ---------- pose bersama ----------
  const P_BERDIRI = { pinggulP: [0, -0.02, 0], kepala: [0.05, 0, 0] };
  const P_JONGKOK = { pinggulP: [0, -0.35, 0], pinggul: [0.2, 0, 0], perut: [0.7, 0, 0], dada: [0.25, 0, 0], leher: [0, 0, 0], kepala: [-0.5, 0, 0],
    pahaL: [-1.7, 0, 0.15], lututL: [2.2, 0, 0], kakiL: [-0.5, 0, 0], pahaR: [-1.5, 0, -0.15], lututR: [2.2, 0, 0], kakiR: [-0.5, 0, 0],
    lenganL: [-1.2, 0, 0.4], sikuL: [-0.3, 0, 0], lenganR: [-1.0, 0, -0.4], sikuR: [-0.3, 0, 0] };
  const P_DORONG = { pinggulP: [0, -0.12, 0], pinggul: [0.15, 0, 0], perut: [0.35, 0, 0], dada: [0.1, 0, 0], leher: [0, 0, 0], kepala: [-0.2, 0, 0],
    pahaL: [-0.9, 0, 0.05], lututL: [1.0, 0, 0], kakiL: [0, 0, 0], pahaR: [0.3, 0, -0.05], lututR: [0.7, 0, 0], kakiR: [0.3, 0, 0],
    lenganL: [0.6, 0, 0.2], sikuL: [-1.2, 0, 0], lenganR: [-1.0, 0, -0.2], sikuR: [-1.3, 0, 0] };
  const P_TUCK = { pinggulP: [0, -0.3, 0], pinggul: [0.3, 0, 0], perut: [1.0, 0, 0], dada: [0.4, 0, 0], leher: [0.3, 0, 0], kepala: [0.6, 0, 0],
    pahaL: [-2.3, 0, 0.15], lututL: [2.5, 0, 0], kakiL: [0.3, 0, 0], pahaR: [-2.2, 0, -0.15], lututR: [2.5, 0, 0], kakiR: [0.3, 0, 0],
    lenganL: [-1.3, 0, -0.1], sikuL: [-1.6, 0, 0], lenganR: [-1.3, 0, 0.1], sikuR: [-1.6, 0, 0] };
  // guling bahu: kepala ditekuk & menoleh ke samping agar yang menyentuh lantai bahu-punggung, bukan kepala
  const P_GULING = Object.assign({}, P_TUCK, { leher: [0.45, 0.35, 0], kepala: [0.8, 0.45, 0], lenganL: [-2.7, 0, 0.4], sikuL: [-0.45, 0, 0], lenganR: [-2.7, 0, -0.4], sikuR: [-0.45, 0, 0] });
  const P_DUDUK = { pinggulP: [0, 0, 0], pinggul: [0, 0, 0], perut: [0.18, 0, 0], dada: [0.05, 0, 0], leher: [0, 0, 0], kepala: [-0.08, 0, 0],
    pahaL: [-1.45, 0, 0.1], lututL: [1.4, 0, 0], kakiL: [0.3, 0, 0], pahaR: [-1.45, 0, -0.1], lututR: [1.55, 0, 0], kakiR: [0.3, 0, 0],
    lenganL: [0.4, 0, 0.3], sikuL: [-0.15, 0, 0], lenganR: [0.4, 0, -0.3], sikuR: [-0.15, 0, 0] };
  const P_BERLUTUT = { pinggulP: [0, -0.48, 0], pinggul: [0, 0, 0], perut: [0.15, 0, 0], dada: [0.05, 0, 0], leher: [0, 0, 0], kepala: [0.25, 0, 0],
    pahaL: [-1.45, 0, 0.12], lututL: [1.5, 0, 0], kakiL: [0, 0, 0], pahaR: [0.15, 0, -0.1], lututR: [1.6, 0, 0], kakiR: [1.0, 0, 0],
    lenganL: [-0.2, 0, 0.2], sikuL: [-0.5, 0, 0], lenganR: [-0.6, 0, -0.2], sikuR: [-0.8, 0, 0] };
  const P_TENGKURAP = { pinggulP: [0, 0, 0], pinggul: [0, 0, 0], perut: [-0.1, 0, 0], dada: [-0.15, 0, 0], leher: [-0.3, 0, 0], kepala: [-0.5, 0, 0],
    pahaL: [0.05, 0, 0.08], lututL: [0.3, 0, 0], kakiL: [0.9, 0, 0], pahaR: [0.05, 0, -0.08], lututR: [0.5, 0, 0], kakiR: [0.9, 0, 0] };

  // titik tangkup: dua telapak memeluk bola (pusat c, jari-jari r) dari sisi tokoh
  function titikTangkup(k, c, r) {
    const m = c.clone().sub(k.root.position); m.y = 0; m.normalize(); const ki = new V(m.z, 0, -m.x);
    const jari = m.clone().multiplyScalar(0.75).add(new V(0, 0.66, 0)).normalize();
    return { m, ki, jari, L: c.clone().addScaledVector(ki, r).addScaledVector(m, -r * 0.15).add(new V(0, -r * 0.05, 0)), R: c.clone().addScaledVector(ki, -r).addScaledVector(m, -r * 0.15).add(new V(0, -r * 0.05, 0)) };
  }
  const getar = (t, a) => new V(Math.sin(t * 37) * a, Math.sin(t * 43 + 1) * a * 0.7, Math.sin(t * 29 + 2) * a);
  const bawaanDepan = (k, maju, naik) => { const r = k.root.position; return new V(r.x, 0, r.z).addScaledVector(majuK(k), maju).add(new V(0, naik, 0)); };

  const DEF = {
    // MENOLEH & MENGUNCI (Garda, #11): kepala menyentak dulu, dada menyusul, lalu pinggul & kaki berputar; tangan kanan siaga
    menoleh: { dur: 1.0, kaku: 0.95, kunci: [
      { t: 0, pose: P_BERDIRI, akar: [0, 0, 0], kaki: KB, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.14, e: "tajam", pose: { kepala: [0.02, 0.85, 0], leher: [0, 0.25, 0] }, akar: [0, 0, 0], kaki: KB },
      { t: 0.36, e: "halus", pose: { kepala: [0.02, 0.5, 0], leher: [0, 0.15, 0], dada: [0, 0.3, 0], perut: [0, 0.15, 0], pinggul: [0, 0.1, 0], pinggulP: [0, -0.03, 0] }, akar: [0, 0, 0], kaki: langkah(0, 0, 0) },
      // langkah 1: kaki kiri (searah putaran) diangkat & diputar, kanan jadi poros
      { t: 0.48, e: "linear", rot: [0, 0.3, 0], pose: { kepala: [0.02, 0.32, 0], dada: [0, 0.2, 0], perut: [0, 0.1, 0], pinggul: [0, 0.05, 0], pinggulP: [0, -0.01, 0] }, akar: [0, 0, 0], kaki: langkah(0.4, 0, 0.3, 0.07, 0) },
      { t: 0.6, e: "keluar", rot: [0, 0.5, 0], pose: { kepala: [0.0, 0.22, 0], dada: [0, 0.15, 0], pinggulP: [0, -0.04, 0] }, akar: [0, 0, 0], kaki: langkah(0.8, 0, 0.5) },
      // langkah 2: kaki kanan menyusul
      { t: 0.72, e: "linear", rot: [0, 0.7, 0], pose: { kepala: [-0.02, 0.1, 0], dada: [0, 0.06, 0], perut: [0, 0, 0], pinggul: [0, 0, 0], pinggulP: [0, -0.01, 0] }, akar: [0, 0, 0], kaki: langkah(0.8, 0.45, 0.7, 0, 0.06) },
      { t: 0.84, e: "keluar", rot: [0, 0.8, 0], pose: { kepala: [-0.03, 0.05, 0], leher: [0, 0, 0], dada: [0, 0.05, 0], pinggulP: [0, -0.05, 0] }, akar: [0, 0, 0], kaki: langkah(0.8, 0.8, 0.8) },
      { t: 1.0, e: "halus", pose: { lenganR: [-0.35, 0, -0.25], sikuR: [-0.9, 0, 0], pinggulP: [0, -0.04, 0] }, akar: [0, 0, 0], kaki: langkah(0.8, 0.8, 0.8) }
    ] },

    // BERBALIK LARI (Sena, #18): menghadap ancaman -> kepala menoleh ke arah kabur -> poros 180° sambil merendah -> fase lari (sambung GA.lari)
    balikLari: { dur: 1.05, akarMulus: true, vAkhir: [0, 3.1], kunci: [
      { t: 0, rot: [0, PI, 0], pose: { pinggulP: [0, -0.05, 0], perut: [0.1, 0, 0], lenganL: [-0.3, 0, 0.25], sikuL: [-0.8, 0, 0], lenganR: [-0.3, 0, -0.25], sikuR: [-0.8, 0, 0] }, akar: [0, 0, 0], tanah: true, tangan: { L: "kepal", R: "genggam" }, eks: "tegang" },
      { t: 0.15, e: "tajam", pose: { kepala: [0, 0.9, 0], dada: [0, 0.3, 0] }, akar: [0, 0, 0], tanah: true, eks: "tekad" },
      { t: 0.42, e: "halus", rot: [0, PI * 0.4, 0], pose: Object.assign({}, P_DORONG, { kepala: [-0.2, 0.3, 0] }), akar: [0, 0, 0.1], tanah: true },
      { t: 0.7, e: "keluar", rot: [0, 0, 0], pose: P_LARI_A, akar: [0, 0, 0.5], tanah: true },
      { t: 1.05, e: "halus", pose: cermin(P_LARI_A), akar: [0, 0, 1.25], tanah: true }
    ] },

    // MENDARAT BERGULING (Sena, #25): jatuh -> sentuh lantai jongkok -> guling bahu 360° -> bangkit -> lari
    mendaratGuling: { dur: 1.55, akarMulus: true, tanahTepat: true, vAwal: [0, 2.8], vAkhir: [0, 3.1], kunci: [
      { t: 0, pose: { pinggul: [0.1, 0, 0], perut: [0.3, 0, 0], dada: [0.1, 0, 0], kepala: [-0.3, 0, 0], pahaL: [-1.0, 0, 0.1], lututL: [1.1, 0, 0], kakiL: [0.2, 0, 0], pahaR: [-0.6, 0, -0.1], lututR: [1.3, 0, 0], kakiR: [0.3, 0, 0],
        lenganL: [-1.8, 0, 0.6], sikuL: [-0.4, 0, 0], lenganR: [-1.6, 0, -0.6], sikuR: [-0.4, 0, 0] }, akar: [0, 1.1, 0], tangan: { L: "buka", R: "genggam" }, eks: "tekad" },
      { t: 0.22, e: "masuk", pose: P_JONGKOK, akar: [0, 0, 0.7], tanah: true, eks: "tegang" },
      { t: 0.36, e: "linear", rot: [PI * 0.3, 0, 0.45], pose: P_GULING, akar: [0, 0, 1.0], tanah: true },
      { t: 0.5, e: "linear", rot: [PI * 0.82, 0, 0.4], pose: P_GULING, akar: [0, 0, 1.3], tanah: true },
      { t: 0.64, e: "linear", rot: [PI * 1.36, 0, 0.2], pose: P_TUCK, akar: [0, 0, 1.6], tanah: true },
      { t: 0.8, e: "linear", rot: [PI * 1.86, 0, 0.05], pose: Object.assign({}, P_JONGKOK, { lenganL: [-0.6, 0, 0.5], lenganR: [0.3, 0, -0.5] }), akar: [0, 0, 1.9], tanah: true, eks: "tekad" },
      { t: 1.15, e: "halus", rot: [PI * 2, 0, 0], pose: P_DORONG, akar: [0, 0, 2.3], tanah: true },
      { t: 1.55, e: "halus", pose: P_LARI_A, akar: [0, 0, 3.0], tanah: true }
    ] },

    // REBUT KAPSUL (dua tokoh, #27): kuda-kuda saling tarik; kedua tangan di kapsul (o.benda). o.fase membalik irama untuk lawan.
    rebutKapsul: { dur: 1.6, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.12, 0], pinggul: [-0.08, 0, 0], perut: [0.05, 0, 0], dada: [0.1, 0, 0], kepala: [0.15, 0, 0], lenganL: [-1.0, 0, 0.15], sikuL: [-0.9, 0, 0], lenganR: [-1.0, 0, -0.15], sikuR: [-0.9, 0, 0] },
        akar: [0, 0, 0], kaki: { L: [0.15, 0.1, 0, 0.3], R: [-0.14, -0.25, 0, 0.6] }, tangan: { L: "genggam", R: "genggam" }, eks: "tegang" },
      { t: 0.4, e: "halus", pose: { pinggul: [-0.2, 0.2, 0], perut: [-0.08, 0.15, 0], kepala: [0.25, -0.1, 0] }, akar: [0, 0, -0.05], kaki: { L: [0.15, 0.1, 0, 0.3], R: [-0.14, -0.25, 0, 0.6] }, eks: "tekad" },
      { t: 0.8, e: "halus", pose: { pinggul: [0.05, -0.15, 0], perut: [0.15, -0.1, 0], kepala: [0.1, 0.1, 0] }, akar: [0, 0, 0.03], kaki: { L: [0.15, 0.1, 0, 0.3], R: [-0.14, -0.25, 0, 0.6] }, eks: "tegang" },
      { t: 1.2, e: "halus", pose: { pinggul: [-0.22, 0.25, 0], perut: [-0.1, 0.18, 0], kepala: [0.28, -0.12, 0] }, akar: [0, 0, -0.06], kaki: { L: [0.15, 0.1, 0, 0.3], R: [-0.14, -0.25, 0, 0.6] }, eks: "tekad" },
      { t: 1.6, e: "halus", pose: { pinggul: [-0.08, 0, 0], perut: [0.05, 0, 0], kepala: [0.15, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.15, 0.1, 0, 0.3], R: [-0.14, -0.25, 0, 0.6] } }
    ],
      pasca(k, u, o, t) {
        const m = majuK(k), ki = kiriK(k); let c = o.benda ? o.benda.clone() : k.posisi("dada").addScaledVector(m, 0.36).add(new V(0, -0.2, 0));
        c.add(getar(t, 0.006 * (o.getar == null ? 1 : o.getar)));
        // kapsul tegak di antara dua tokoh: tangan kanan di atas, kiri di bawah, telapak memeluk dari sisi tokoh
        const tL = c.clone().addScaledVector(ki, 0.035).addScaledVector(m, -0.03).add(new V(0, -0.045, 0)), tR = c.clone().addScaledVector(ki, -0.035).addScaledVector(m, -0.03).add(new V(0, 0.045, 0));
        pegang(k, "L", tL, m.clone().addScaledVector(ki, -0.3), ki.clone().negate().addScaledVector(m, 0.4));
        pegang(k, "R", tR, m.clone().addScaledVector(ki, 0.3), ki.clone().addScaledVector(m, 0.4));
      } },

    // GANTUNG KABEL (Garda, #33): jatuh meraih -> tangkap kabel -> tubuh berayun teredam. Tangan dikunci ke o.kabel.
    gantungKabel: { dur: 1.8, kaku: 0.85, kunci: [
      { t: 0, pose: { perut: [-0.05, 0, 0], dada: [-0.1, 0, 0], kepala: [-0.4, 0, 0], lenganL: [-2.8, 0, 0.3], sikuL: [-0.45, 0, 0], lenganR: [-2.8, 0, -0.3], sikuR: [-0.45, 0, 0],
        pahaL: [-0.6, 0, 0.1], lututL: [0.9, 0, 0], kakiL: [0.4, 0, 0], pahaR: [-0.2, 0, -0.1], lututR: [0.7, 0, 0], kakiR: [0.4, 0, 0] }, akar: [0, 0, 0], tangan: { L: "buka", R: "buka" }, eks: "tegang" },
      { t: 0.25, e: "tajam", pose: { kepala: [-0.25, 0, 0], lenganL: [-2.95, 0, 0.18], sikuL: [-0.15, 0, 0], lenganR: [-2.95, 0, -0.18], sikuR: [-0.15, 0, 0], pahaL: [-0.25, 0, 0.05], lututL: [0.4, 0, 0], pahaR: [-0.1, 0, -0.05], lututR: [0.6, 0, 0] }, akar: [0, 0, 0], tangan: { L: "genggam", R: "genggam" } },
      { t: 0.5, e: "keluar", rot: [-0.5, 0, 0], pose: { pahaL: [-0.75, 0, 0.08], lututL: [0.9, 0, 0], pahaR: [-0.55, 0, -0.08], lututR: [1.0, 0, 0], kepala: [-0.1, 0, 0] }, akar: [0, 0, 0], eks: "tekad" },
      { t: 0.85, e: "halus", rot: [0.32, 0, 0], pose: { pahaL: [0.05, 0, 0.05], lututL: [0.3, 0, 0], pahaR: [0.15, 0, -0.05], lututR: [0.4, 0, 0], kepala: [-0.3, 0, 0] }, akar: [0, 0, 0] },
      { t: 1.2, e: "halus", rot: [-0.18, 0, 0], pose: { pahaL: [-0.35, 0, 0.05], lututL: [0.6, 0, 0], pahaR: [-0.2, 0, -0.05], lututR: [0.7, 0, 0] }, akar: [0, 0, 0] },
      { t: 1.5, e: "halus", rot: [0.08, 0, 0], pose: { pahaL: [-0.15, 0, 0.05], lututL: [0.4, 0, 0], pahaR: [-0.05, 0, -0.05], lututR: [0.55, 0, 0] }, akar: [0, 0, 0] },
      { t: 1.8, e: "halus", rot: [0, 0, 0], pose: { pahaL: [-0.22, 0, 0.05], lututL: [0.45, 0, 0], pahaR: [-0.1, 0, -0.05], lututR: [0.6, 0, 0] }, akar: [0, 0, 0] }
    ],
      pasca(k, u, o) {
        const asal = o.asal || [0, 0], kabel = o.kabel ? o.kabel.clone() : new V(asal[0], (o.dasarY || 0) + 2.45, asal[1]);
        const ak = (o.arahKabel || kiriK(k)).clone().normalize(), m = majuK(k);
        // akar digeser agar titik genggam (8 cm lewat pergelangan) tepat di kabel; sebelum tangkap: masih di atas (jatuh)
        const naik = 0.7 * (1 - ss(u / 0.25));
        const gL = k.posisi("tanganL"), gR = k.posisi("tanganR"), mid = gL.add(gR).multiplyScalar(0.5).add(new V(0, 0.08, 0));
        k.root.position.add(kabel.clone().add(new V(0, naik, 0)).sub(mid)); k.root.updateMatrixWorld(true);
        if (u > 0.22) { const w = ss((u - 0.22) / 0.06);
          for (const [s, sx] of [["L", 1], ["R", -1]]) { const p = kabel.clone().addScaledVector(ak, 0.085 * sx * (ak.dot(kiriK(k)) >= 0 ? 1 : -1)); const pole = k.posisi("bahu" + s).addScaledVector(kiriK(k), sx * 0.5).addScaledVector(m, -0.2);
            if (w >= 1) k.genggamBatang(s, p, ak, m, pole, 1); else { const h = k.posisi("tangan" + s); k.ik("tangan" + s, h.lerp(p.clone().add(new V(0, -0.06, 0)), w), pole); } }
        }
      } },

    // SERET & RAIH (Sena, #37): tengkurap, menyeret diri dengan siku bergantian, lalu lengan kanan menjulur meraih kapsul (o.benda)
    seretRaih: { dur: 1.9, kunci: [
      { t: 0, rot: [PI / 2, 0, 0], pose: Object.assign({}, P_TENGKURAP, { lenganL: [-2.3, 0, 0.4], sikuL: [-1.4, 0, 0], lenganR: [-1.2, 0, -0.5], sikuR: [-1.6, 0, 0] }), akar: [0, 0, 0], tanah: true, tangan: { L: "buka", R: "buka" }, eks: "terengah" },
      { t: 0.45, e: "halus", pose: { lenganL: [-1.3, 0, 0.6], sikuL: [-1.9, 0, 0], lenganR: [-2.4, 0, -0.4], sikuR: [-1.2, 0, 0], pahaL: [0.05, 0, 0.15], lututL: [0.9, 0, 0], pinggul: [0, 0.08, 0] }, akar: [0, 0, 0.16], tanah: true },
      { t: 0.9, e: "halus", pose: { lenganL: [-2.4, 0, 0.4], sikuL: [-1.2, 0, 0], lenganR: [-1.3, 0, -0.6], sikuR: [-1.9, 0, 0], pahaL: [0.05, 0, 0.08], lututL: [0.3, 0, 0], pahaR: [0.05, 0, -0.15], lututR: [0.9, 0, 0], pinggul: [0, -0.08, 0] }, akar: [0, 0, 0.32], tanah: true },
      { t: 1.35, e: "keluar", pose: { lenganR: [-3.0, 0, -0.15], sikuR: [-0.08, 0, 0], lenganL: [-1.6, 0, 0.6], sikuL: [-1.7, 0, 0], kepala: [-0.7, 0, 0], leher: [-0.35, 0, 0], pahaR: [0.05, 0, -0.08], lututR: [0.4, 0, 0], pinggul: [0, 0, 0] }, akar: [0, 0, 0.4], tanah: true, eks: "tekad" },
      { t: 1.9, e: "halus", pose: {}, akar: [0, 0, 0.4], tanah: true, tangan: { L: "buka", R: "genggam" } }
    ],
      pasca(k, u, o) { if (!o.benda) return; const w = ss((u - 1.1) / 0.3); pegang(k, "R", o.benda, majuK(k), new V(0, -1, 0), k.posisi("bahuR").add(new V(0, 0.5, 0)).addScaledVector(kiriK(k), -0.4), w); } },

    // SELIP SAKU (Sena, #37): berlutut satu kaki, kapsul dibawa ke saku dada kiri, didorong masuk, lalu saku ditepuk 2x
    selipSaku: { dur: 1.5, kunci: [
      { t: 0, pose: P_BERLUTUT, akar: [0, 0, 0], tanah: true, tangan: { L: "santai", R: "genggam" }, eks: "terengah" },
      { t: 0.5, e: "halus", pose: { kepala: [0.45, 0.15, 0], leher: [0.15, 0, 0] }, akar: [0, 0, 0], tanah: true },
      { t: 0.85, e: "halus", pose: {}, akar: [0, 0, 0], tanah: true, tangan: { R: "buka" } },
      { t: 1.5, e: "halus", pose: { kepala: [0.05, 0, 0], leher: [0, 0, 0], perut: [0.08, 0, 0] }, akar: [0, 0, 0], tanah: true, eks: "tekad" }
    ],
      pasca(k, u) {
        const D = k.J.dada; D.updateWorldMatrix(true, false);
        const saku = D.localToWorld(new V(0.075, 0.05, 0.13)), p0 = D.localToWorld(new V(-0.1, -0.32, 0.32)), p1 = saku.clone().add(new V(0, 0.08, 0)).addScaledVector(majuK(k), 0.03);
        const tepuk = Math.max(0, Math.sin(cl((u - 0.95) / 0.45, 0, 1) * PI * 2)) * 0.025;
        let p, jari, tel;
        const dalam = D.localToWorld(new V(0, 0, 1)).sub(D.localToWorld(new V(0, 0, 0))).normalize().negate(), bawah = D.localToWorld(new V(0, -1, 0)).sub(D.localToWorld(new V(0, 0, 0))).normalize();
        if (u < 0.75) { p = u < 0.45 ? lerpV(p0, p1, ss(u / 0.45)) : lerpV(p1, saku, ss((u - 0.45) / 0.3)); jari = bawah.clone().addScaledVector(dalam, 0.3); tel = dalam.clone(); }
        else { const w = ss((u - 0.75) / 0.2); p = saku.clone().addScaledVector(dalam, -0.01 - tepuk + 0.01 * w).add(new V(0, 0.02 * w, 0)); jari = lerpV(bawah, bawah.clone().negate().addScaledVector(kiriK(k), 0.5), w).normalize(); tel = dalam.clone(); }
        pegang(k, "R", p, jari, tel, k.posisi("bahuR").add(new V(0, -0.6, 0)).addScaledVector(kiriK(k), -0.35));
        k.root.userData.saku = ss((u - 0.5) / 0.25); k.root.userData.kapsulTitik = p.clone().addScaledVector(jari, 0.03);
      } },

    // PAKAI SARUNG TANGAN (Sena, #40): lengan kanan diangkat di depan dada, tangan kiri menarik manset dari ujung jari ke pergelangan (2 tarikan), lalu mengepal
    pakaiSarung: { dur: 1.6, kunci: [
      { t: 0, pose: Object.assign({}, P_BERDIRI, { lenganR: [-0.3, 0, -0.2], sikuR: [-0.8, 0, 0] }), akar: [0, 0, 0], kaki: KB, tangan: { L: "santai", R: "buka" }, eks: "tekad" },
      { t: 0.3, e: "halus", pose: { kepala: [0.45, -0.25, 0], lenganR: [-0.55, 0.55, -0.12], sikuR: [-1.6, 0, 0], dada: [0.05, 0.08, 0] }, akar: [0, 0, 0], kaki: KB },
      { t: 1.2, e: "halus", pose: {}, akar: [0, 0, 0], kaki: KB, tangan: { R: "buka" } },
      { t: 1.4, e: "pegas", pose: { lenganR: [-0.65, 0.5, -0.12], sikuR: [-1.75, 0, 0], kepala: [0.3, -0.15, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { R: "kepal", L: "santai" } },
      { t: 1.6, e: "halus", pose: {}, akar: [0, 0, 0], kaki: KB }
    ],
      pasca(k, u) {
        const w = ss((u - 0.15) / 0.2) * (1 - ss((u - 1.2) / 0.2)); k.root.userData.sarung = ss((u - 0.35) / 0.75); if (w <= 0) return;
        const pg = k.posisi("tanganR"), sk = k.posisi("sikuR"), ar = pg.clone().sub(sk).normalize();
        // titik tarik: ujung jari -> pergelangan (tarikan 1) -> lepas sedikit -> lewat pergelangan (tarikan 2)
        const a1 = ss((u - 0.35) / 0.3), a2 = ss((u - 0.85) / 0.2), mundur = Math.sin(cl((u - 0.65) / 0.2, 0, 1) * PI) * 0.04;
        const s = 0.16 * (1 - a1) - 0.03 * a2 + mundur;
        const p = pg.clone().addScaledVector(ar, s).add(new V(0, 0.035, 0));
        const pole = k.posisi("bahuL").addScaledVector(kiriK(k), 0.45).add(new V(0, -0.5, 0));
        if (w >= 1) k.genggamBatang("L", p, ar, new V(0, -1, 0), pole, 0.8); else { const h = k.posisi("tanganL"); k.ik("tanganL", h.lerp(p.clone().add(new V(0, 0.04, 0)).addScaledVector(ar, -0.05), w), pole); }
      } },

    // TABRAK NAIK (#43): merendah -> melompat naik menembus kaca, lengan bawah menyilang melindungi wajah -> mendarat di atap 1,4 m lebih tinggi
    tabrakNaik: { dur: 1.5, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.15, 0], pinggul: [0.2, 0, 0], perut: [0.4, 0, 0], dada: [0.15, 0, 0], kepala: [-0.4, 0, 0], pahaL: [-1.2, 0, 0.08], lututL: [1.4, 0, 0], kakiL: [-0.1, 0, 0], pahaR: [-0.4, 0, -0.08], lututR: [1.5, 0, 0], kakiR: [0.3, 0, 0],
        lenganL: [0.5, 0, 0.2], sikuL: [-1.0, 0, 0], lenganR: [0.6, 0, -0.2], sikuR: [-1.0, 0, 0] }, akar: [0, 0, 0], tanah: true, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.18, e: "masuk", pose: { pinggulP: [0, -0.32, 0], perut: [0.6, 0, 0], pahaL: [-1.6, 0, 0.1], lututL: [2.0, 0, 0], pahaR: [-1.4, 0, -0.1], lututR: [2.0, 0, 0], lenganL: [0.9, 0, 0.2], lenganR: [0.9, 0, -0.2] }, akar: [0, 0, 0.2], tanah: true },
      { t: 0.55, e: "linear", busur: 0.35, pose: { pinggulP: [0, 0, 0], pinggul: [0.1, 0, 0], perut: [0.25, 0, 0], dada: [0.1, 0, 0], kepala: [0.2, 0, 0], pahaL: [-1.3, 0, 0.1], lututL: [1.6, 0, 0], kakiL: [0.3, 0, 0], pahaR: [-0.5, 0, -0.1], lututR: [1.0, 0, 0], kakiR: [0.3, 0, 0],
        lenganL: [-1.55, 0, -0.45], sikuL: [-1.9, 0, 0], lenganR: [-1.65, 0, 0.45], sikuR: [-1.75, 0, 0] }, akar: [0, 1.3, 0.9], eks: "tegang" },
      { t: 0.95, e: "linear", busur: 0.15, pose: { pahaL: [-1.4, 0, 0.1], lututL: [1.3, 0, 0], pahaR: [-1.2, 0, -0.1], lututR: [1.2, 0, 0], kepala: [-0.2, 0, 0], lenganL: [-0.8, 0, 0.6], sikuL: [-0.5, 0, 0], lenganR: [-0.8, 0, -0.6], sikuR: [-0.5, 0, 0] }, akar: [0, 1.75, 1.6] },
      { t: 1.15, e: "keluar", pose: P_JONGKOK, akar: [0, 1.4, 1.9], tanah: true, eks: "tekad" },
      { t: 1.5, e: "halus", pose: Object.assign({}, GA.P_JAGA, { pinggulP: [0, -0.15, 0] }), akar: [0, 1.4, 2.0], tanah: true }
    ] },

    // TANCAP KAPSUL (Sena, #49): kapsul di kepalan kanan, ditusukkan ke soket (o.target, arah o.arahTancap), diputar, dilepas; tangan kiri bertumpu di bibir soket
    tancapKapsul: { dur: 1.4, kunci: [
      { t: 0, pose: Object.assign({}, P_BERDIRI, { lenganR: [-0.6, 0, -0.2], sikuR: [-1.4, 0, 0] }), akar: [0, 0, 0], kaki: KB, tangan: { L: "santai", R: "genggam" }, eks: "tekad" },
      { t: 0.45, e: "halus", pose: { perut: [0.25, 0, 0], dada: [0.1, 0, 0], kepala: [0.3, 0, 0], pinggulP: [0, -0.04, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { L: "buka" } },
      { t: 0.65, e: "tajam", pose: { perut: [0.35, 0, 0], pinggulP: [0, -0.07, 0.04] }, akar: [0, 0, 0], kaki: KB },
      { t: 1.05, e: "halus", pose: {}, akar: [0, 0, 0], kaki: KB, tangan: { R: "genggam" } },
      { t: 1.4, e: "halus", pose: { perut: [0.15, 0, 0], pinggulP: [0, -0.03, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { R: "buka" } }
    ],
      pasca(k, u, o) {
        const m = majuK(k), ki = kiriK(k), tgt = o.target ? o.target.clone() : bawaanDepan(k, 0.42, 1.0 + (o.dasarY || 0));
        const d = (o.arahTancap || m.clone().add(new V(0, -0.45, 0))).clone().normalize();
        const siap = k.posisi("dada").addScaledVector(m, 0.25).addScaledVector(ki, -0.12).add(new V(0, -0.1, 0)), mundur = tgt.clone().addScaledVector(d, -0.13);
        let p = u < 0.5 ? lerpV(siap, mundur, ss((u - 0.1) / 0.4)) : lerpV(mundur, tgt, ss((u - 0.5) / 0.14));
        if (u > 1.05) p = lerpV(tgt, tgt.clone().addScaledVector(d, -0.11).add(new V(0, 0.04, 0)), ss((u - 1.05) / 0.3));
        const putar = 0.9 * ss((u - 0.7) / 0.25);
        const hadap = ki.clone().applyAxisAngle(d, putar);
        k.genggamBatang("R", p, d, hadap, k.posisi("bahuR").addScaledVector(ki, -0.45).add(new V(0, -0.45, 0)), 1);
        k.root.userData.tancap = ss((u - 0.5) / 0.14); k.root.userData.kapsulTitik = u > 1.05 ? tgt.clone() : p.clone(); k.root.userData.kapsulArah = d.clone();
        pegang(k, "L", o.tumpu ? o.tumpu.clone() : tgt.clone().addScaledVector(ki, 0.17).add(new V(0, 0.03, 0)).addScaledVector(d, 0.08), m.clone().addScaledVector(ki, -0.3), new V(0, -1, 0), null, ss((u - 0.3) / 0.25));
      },
      tanganAkhir(k, u) { if (u > 0.3) k.tangan("L", "buka", RATA, ss((u - 0.3) / 0.25)); } },

    // TANGKUP INTI (Sena #50 / Garda #58): kedua telapak memeluk bola inti (o.target, jari-jari o.r), badan menahan; o.getar = inti kacau
    tangkupInti: { dur: 1.4, kunci: [
      { t: 0, pose: P_BERDIRI, akar: [0, 0, 0], kaki: KB, tangan: { L: "santai", R: "santai" }, eks: "tegang" },
      { t: 0.6, e: "halus", pose: { perut: [0.2, 0, 0], dada: [0.1, 0, 0], kepala: [0.25, 0, 0], pinggulP: [0, -0.06, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { L: CUP, R: CUP } },
      { t: 1.4, e: "halus", pose: { perut: [0.24, 0, 0], kepala: [0.3, 0, 0], pinggulP: [0, -0.09, 0] }, akar: [0, 0, 0], kaki: KB, eks: "tekad" }
    ],
      pasca(k, u, o, t) {
        const c = (o.target ? o.target.clone() : bawaanDepan(k, 0.4, 1.12 + (o.dasarY || 0))).add(getar(t, 0.008 * (o.getar || 0))), r = o.r || 0.11, T = titikTangkup(k, c, r), w = ss((u - 0.1) / 0.5);
        pegang(k, "L", T.L, T.jari, T.ki.clone().negate(), null, w); pegang(k, "R", T.R, T.jari, T.ki.clone(), null, w);
      } },

    // ANGKAT TANGAN (Garda, #52): sarung tangan kanan diangkat terbuka ke arah inti (o.target)
    angkatTangan: { dur: 1.5, kaku: 0.9, kunci: [
      { t: 0, pose: P_BERDIRI, akar: [0, 0, 0], kaki: KB, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.5, e: "halus", pose: { lenganR: [-0.9, 0, -0.2], sikuR: [-1.2, 0, 0] }, akar: [0, 0, 0], kaki: KB },
      { t: 1.1, e: "keluar", pose: { lenganR: [-1.45, 0, -0.05], sikuR: [-0.15, 0, 0], perut: [0.06, 0, 0], dada: [0.04, 0, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { R: "buka" }, eks: "tekad" },
      { t: 1.5, e: "halus", pose: { perut: [0.09, 0, 0] }, akar: [0, 0, 0], kaki: KB }
    ],
      pasca(k, u, o) { if (!o.target) return; const b = k.posisi("bahuR"), d = o.target.clone().sub(b).normalize(), jang = (k.U.lengan[0] + k.U.lengan[1]) * 0.93;
        const w = ss((u - 0.4) / 0.65), up = ATAS.clone().sub(d.clone().multiplyScalar(d.y)).normalize();
        pegang(k, "R", b.clone().addScaledVector(d, jang + 0.07), up.clone().addScaledVector(d, 0.3), d, null, w); } },

    // LEPAS TANGAN (#62): dari tangkup, telapak membuka & mundur perlahan, badan kembali tegak
    lepasTangan: { dur: 1.6, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.09, 0], perut: [0.24, 0, 0], dada: [0.1, 0, 0], kepala: [0.3, 0, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { L: CUP, R: CUP }, eks: "lega" },
      { t: 0.8, e: "halus", pose: { pinggulP: [0, -0.05, 0], perut: [0.15, 0, 0], kepala: [0.2, 0, 0] }, akar: [0, 0, 0], kaki: KB, tangan: { L: "buka", R: "buka" } },
      { t: 1.6, e: "halus", pose: P_BERDIRI, akar: [0, 0, 0], kaki: KB, tangan: { L: "santai", R: "santai" } }
    ],
      pasca(k, u, o) {
        const c = o.target ? o.target.clone() : bawaanDepan(k, 0.4, 1.12 + (o.dasarY || 0)), r = o.r || 0.11, T = titikTangkup(k, c, r), s = ss((u - 0.15) / 1.0), w = 1 - ss((u - 1.0) / 0.55);
        const geser = T.m.clone().multiplyScalar(-0.2 * s).add(new V(0, -0.1 * s, 0)), buka = 0.04 * s;
        pegang(k, "L", T.L.clone().add(geser).addScaledVector(T.ki, buka), T.jari, T.ki.clone().negate(), null, w);
        pegang(k, "R", T.R.clone().add(geser).addScaledVector(T.ki, -buka), T.jari, T.ki.clone(), null, w);
      } },

    // DUDUK DI TEPI ATAP (#63): berdiri di tepi -> jongkok, tangan ke bibir atap -> duduk, kaki menjuntai -> kaki berayun pelan (lanjut setelah dur)
    duduk: { dur: 2.2, kunci: [
      { t: 0, pose: P_BERDIRI, akar: [0, 0, 0], tanah: true, tangan: { L: "santai", R: "santai" }, eks: "lega" },
      { t: 0.55, e: "halus", pose: Object.assign({}, P_JONGKOK, { perut: [0.6, 0, 0], kepala: [-0.4, 0, 0], lenganL: [-0.4, 0, 0.4], lenganR: [-0.4, 0, -0.4] }), akar: [0, 0, 0.05], tanah: true },
      { t: 1.15, e: "halus", pose: Object.assign({}, P_DUDUK, { lututL: [0.7, 0, 0], lututR: [0.75, 0, 0], perut: [0.3, 0, 0] }), akar: [0, 0, 0.22], duduk: 0 },
      { t: 1.6, e: "halus", pose: P_DUDUK, akar: [0, 0, 0.22], duduk: 0 },
      { t: 2.2, e: "halus", pose: Object.assign({}, P_DUDUK, { lututL: [1.35, 0, 0], lututR: [1.6, 0, 0] }), akar: [0, 0, 0.22], duduk: 0 }
    ],
      pasca(k, u, o, t) { const w = ss((u - 1.7) / 0.5); if (w <= 0) return; k.J.lututL.rotation.x += 0.13 * Math.sin(t * 1.7) * w; k.J.lututR.rotation.x += 0.13 * Math.sin(t * 1.7 + 1.3) * w; k.root.updateMatrixWorld(true); } },

    // TOS KEPAL (#63): duduk, kepalan kanan disodorkan ke kawan di kanan, ditahan (jeda) -> tosBalas: kawan membalas dgn kepalan kiri
    tosKepal: { dur: 2.4, kunci: [
      { t: 0, pose: P_DUDUK, akar: [0, 0, 0], duduk: 0, tangan: { L: "santai", R: "santai" }, eks: "lega" },
      { t: 0.55, e: "halus", pose: { lenganR: [-0.95, 0, -0.6], sikuR: [-0.35, 0, 0], dada: [0.05, -0.15, 0], kepala: [-0.05, -0.55, 0] }, akar: [0, 0, 0], duduk: 0, tangan: { R: "kepal" } },
      { t: 2.4, e: "halus", pose: { kepala: [-0.05, -0.6, 0] }, akar: [0, 0, 0], duduk: 0 }
    ],
      pasca(k, u, o) { if (!o.tos) return; const a = (o.tosArah || kiriK(k).negate()).clone().normalize(); pegang(k, "R", o.tos.clone().addScaledVector(a, -0.045), a, new V(0, -1, 0), null, ss((u - 0.1) / 0.45)); } },
    tosBalas: { dur: 2.4, kunci: [
      { t: 0, pose: P_DUDUK, akar: [0, 0, 0], duduk: 0, tangan: { L: "santai", R: "santai" }, eks: "dingin" },
      { t: 0.9, e: "halus", pose: { kepala: [-0.05, 0.5, 0] }, akar: [0, 0, 0], duduk: 0 },
      { t: 1.15, e: "halus", pose: {}, akar: [0, 0, 0], duduk: 0, eks: "lega" },
      { t: 1.6, e: "keluar", pose: { lenganL: [-0.95, 0, 0.6], sikuL: [-0.35, 0, 0], dada: [0.05, 0.15, 0], kepala: [-0.05, 0.55, 0] }, akar: [0, 0, 0], duduk: 0, tangan: { L: "kepal" } },
      { t: 2.4, e: "halus", pose: {}, akar: [0, 0, 0], duduk: 0 }
    ],
      pasca(k, u, o) { if (!o.tos) return; const a = (o.tosArah || kiriK(k)).clone().normalize(); pegang(k, "L", o.tos.clone().addScaledVector(a, -0.045), a, new V(0, -1, 0), null, ss((u - 1.15) / 0.45)); } }
  };
  GA.tambah(DEF);

  // ---------- RANGKAI: sambung beberapa gerak jadi satu lintasan ----------
  // daftar: [{ g: "balikLari" | "lari" | nama gerak, dur?, o? }]; tiap gerak mulai di posisi & arah akhir gerak sebelumnya,
  // dan 'campur' detik pertama dicampur halus (slerp tiap sendi + akar) dari pose akhir gerak sebelumnya.
  function potret(k) { const o = { q: {}, pp: k.J.pinggul.position.clone(), rp: k.root.position.clone(), rq: k.root.quaternion.clone() }; for (const j in k.J) o.q[j] = k.J[j].quaternion.clone(); return o; }
  function jalankan(k, sg, u, asal, arah, oo) {
    const o = Object.assign({}, oo, sg.o || {}, { asal, arah });
    if (sg.g === "lari") { GA.lari(k, u, o); k.tangan("L", "kepal"); k.tangan("R", sg.genggam === false ? "kepal" : "genggam"); if (window.Afterglow) k.setEkspresiLangsung(Afterglow.EKS[sg.eks || "tekad"]); }
    else GA.main(k, sg.g, u, o);
    k.root.updateMatrixWorld(true);
  }
  const durSeg = (sg) => sg.dur || GA.DEF[sg.g].dur;
  function rangkai(k, daftar, t, oo) {
    oo = oo || {}; const C = oo.campur == null ? 0.2 : oo.campur;
    let asal = (oo.asal || [0, 0]).slice(), arah = oo.arah || 0, t0 = 0, i = 0;
    const awal = [];   // asal & arah tiap segmen
    for (; i < daftar.length; i++) { awal.push([asal.slice(), arah]); const d = durSeg(daftar[i]); if (t < t0 + d || i === daftar.length - 1) break;
      jalankan(k, daftar[i], d, asal, arah, oo); asal = [k.root.position.x, k.root.position.z]; arah = arah + (daftar[i].putar || 0); t0 += d; }
    const u = t - t0, sg = daftar[i];
    if (i > 0 && u < C) {
      const pv = daftar[i - 1], [pa, pr] = awal[i - 1]; jalankan(k, pv, durSeg(pv), pa, pr, oo); const A = potret(k);
      jalankan(k, sg, u, asal, arah, oo); const B = potret(k), w = ss(u / C);
      for (const j in k.J) k.J[j].quaternion.copy(A.q[j]).slerp(B.q[j], w);
      k.J.pinggul.position.copy(A.pp).lerp(B.pp, w); k.root.position.y = A.rp.y + (B.rp.y - A.rp.y) * w;   // x/z: gerak baru sudah mulai di titik akhir gerak lama k.root.quaternion.copy(A.rq).slerp(B.rq, w); k.root.updateMatrixWorld(true);
    } else jalankan(k, sg, u, asal, arah, oo);
    return { i, u, g: sg.g, dur: daftar.reduce((a, x) => a + durSeg(x), 0) };
  }
  GA.rangkai = rangkai;
  // ULANG: putar satu gerak berulang tanpa patahan — di awal tiap putaran, pose akhir putaran sebelumnya dilebur selama 'campur' detik
  function ulang(k, g, t, o, campur) { const L = GA.DEF[g].dur, C = campur || 0.25, n = Math.floor(Math.max(0, t) / L), p = Math.max(0, t) - n * L;
    if (n > 0 && p < C) { GA.main(k, g, L, o); k.root.updateMatrixWorld(true); const A = potret(k); GA.main(k, g, p, o); k.root.updateMatrixWorld(true); const B = potret(k), w = ss(p / C);
      for (const j in k.J) k.J[j].quaternion.copy(A.q[j]).slerp(B.q[j], w); k.J.pinggul.position.copy(A.pp).lerp(B.pp, w); k.root.position.copy(A.rp).lerp(B.rp, w); k.root.quaternion.copy(A.rq).slerp(B.rq, w); k.root.updateMatrixWorld(true); }
    else { GA.main(k, g, p, o); k.root.updateMatrixWorld(true); } }
  GA.ulang = ulang;
  GA.bantu = { pegang, hadapkanTangan, titikTangkup, CUP, P_DUDUK };
})();
