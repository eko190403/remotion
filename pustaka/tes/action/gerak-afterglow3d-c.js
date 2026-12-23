// ==========================================================================
// GERAK AFTERGLOW 3D (C) — gerak DUEL ATAP (koreografi berpasangan aksi ↔ reaksi). Pasang SETELAH gerak-afterglow3d-b.js.
//   Garda : tinjuLunge (hit 0.30), tendang (hit 0.40), sikut (hit 0.32), terhuyung (reaksi badan), dibanting (dilempar lewat bahu, mendarat telentang)
//   Sena  : merunduk (hindar tinju), tinjuAtas (uppercut, hit 0.28), tangkisSeret (tangkis + terseret mundur), terpukulKepala, tangkapBanting
//   Berdua: aduTinju (maju & tinju lurus bertemu, hit 0.36), bangkitCepat (dari telentang/jongkok ke kuda-kuda)
// Koordinat lintasan: z = maju tokoh, x = kiri tokoh. Jarak duel standar 1.5 m (saling berhadapan).
// ==========================================================================
(() => {
  "use strict";
  const GA = GerakAksi, PI = Math.PI, { P_JAGA, KAKI_JAGA } = GA;
  const J = (o) => Object.assign({}, P_JAGA, o || {});
  const KK = (dz, lebar) => ({ L: [0.13 + (lebar || 0), 0.2 + dz, 0, 0.35], R: [-0.13 - (lebar || 0), -0.22 + dz, 0, 0.75] });   // kaki kuda-kuda digeser dz

  GA.tambah({
    // ---------------- GARDA ----------------
    // TINJU LUNGE: melangkah 0.45 m, straight kanan setinggi kepala, tarik kembali
    tinjuLunge: { dur: 0.8, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.14, e: "halus", pose: J({ pinggul: [0, -0.6, 0], dada: [0, -0.25, 0], lenganR: [-0.6, 0, -0.45], sikuR: [-2.3, 0, 0] }), akar: [0, 0, -0.05], kaki: KAKI_JAGA },
      { t: 0.3, e: "tajam", pose: J({ pinggulP: [0, -0.1, 0.06], pinggul: [0.05, 0.45, 0], perut: [0.15, 0.2, 0], dada: [0.1, 0.4, 0], kepala: [0.05, -0.45, 0],
        lenganR: [-1.62, -0.1, -0.02], sikuR: [-0.04, 0, 0], lenganL: [-0.8, 0, 0.45], sikuL: [-2.2, 0, 0] }), akar: [0, 0, 0.45], kaki: { L: [0.14, 0.75, 0, 0.3], R: [-0.13, -0.05, 0.45, 0.4] } },
      { t: 0.5, e: "keluar", pose: J({ pinggul: [0, 0.2, 0], dada: [0.05, 0.2, 0], lenganR: [-1.4, 0, -0.1], sikuR: [-0.6, 0, 0] }), akar: [0, 0, 0.42], kaki: { L: [0.14, 0.75, 0, 0.3], R: [-0.13, -0.05, 0.3, 0.4] } },
      { t: 0.8, e: "halus", pose: J(), akar: [0, 0, 0.35], kaki: KK(0.35) }
    ] },
    // TENDANG: tendangan depan kanan setinggi dada, badan condong ke belakang, kaki kiri menapak
    tendang: { dur: 1.0, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.22, e: "halus", pose: J({ pinggulP: [0, -0.04, 0], perut: [-0.05, 0, 0], pahaR: [-1.2, 0, -0.05], lututR: [1.9, 0, 0], kakiR: [0.3, 0, 0] }), akar: [0, 0, 0.1], kaki: { L: [0.1, 0.25, 0, 0.2], R: [-0.12, 0.45, 0.4, 0, 0.55] } },
      { t: 0.4, e: "tajam", pose: J({ pinggulP: [0, 0.02, 0], pinggul: [-0.25, 0.1, 0], perut: [-0.25, 0, 0], dada: [-0.15, 0, 0], kepala: [0.3, 0, 0],
        pahaR: [-1.55, 0, -0.05], lututR: [0.12, 0, 0], kakiR: [-0.35, 0, 0], lenganL: [-0.7, 0, 0.6], sikuL: [-1.9, 0, 0], lenganR: [0.3, 0, -0.5], sikuR: [-1.2, 0, 0] }), akar: [0, 0, 0.3], kaki: { L: [0.1, 0.3, 0, 0.2], R: [-0.08, 1.05, -0.5, 0, 1.0] } },
      { t: 0.6, e: "keluar", pose: J({ pahaR: [-1.3, 0, -0.05], lututR: [1.6, 0, 0], kakiR: [0.3, 0, 0] }), akar: [0, 0, 0.32], kaki: { L: [0.1, 0.3, 0, 0.2], R: [-0.12, 0.5, 0.4, 0, 0.5] } },
      { t: 1.0, e: "halus", pose: J(), akar: [0, 0, 0.3], kaki: KK(0.3) }
    ] },
    // SIKUT: sikut kanan menyapu mendatar dari samping (badan memutar), kepala lawan sasaran
    sikut: { dur: 0.8, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.15, e: "halus", pose: J({ pinggul: [0, -0.5, 0], dada: [0, -0.45, 0], lenganR: [-1.3, 0, -1.25], sikuR: [-2.45, 0, 0] }), akar: [0, 0, 0.1], kaki: KAKI_JAGA },
      { t: 0.32, e: "tajam", pose: J({ pinggulP: [0, -0.06, 0.04], pinggul: [0, 0.55, 0], perut: [0.1, 0.3, 0], dada: [0.1, 0.55, 0], kepala: [0, -0.5, 0],
        lenganR: [-1.45, 0.2, -1.05], sikuR: [-2.5, 0, 0], lenganL: [-0.5, 0, 0.5], sikuL: [-2.0, 0, 0] }), akar: [0, 0, 0.4], kaki: { L: [0.14, 0.65, 0, 0.3], R: [-0.13, -0.05, 0.3, 0.6] } },
      { t: 0.8, e: "halus", pose: J(), akar: [0, 0, 0.35], kaki: KK(0.35) }
    ] },
    // TERHUYUNG: kena pukulan badan/dagu: kepala tersentak ke belakang, badan melengkung, mundur 2 langkah, pulih
    terhuyung: { dur: 0.9, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tegang" },
      { t: 0.08, e: "tajam", pose: J({ pinggulP: [0, 0.02, -0.06], pinggul: [-0.15, 0, 0], perut: [-0.35, 0, 0], dada: [-0.3, 0.1, 0], kepala: [-0.6, 0.15, 0.1],
        lenganL: [-0.3, 0, 0.9], sikuL: [-0.8, 0, 0], lenganR: [-0.2, 0, -0.9], sikuR: [-0.9, 0, 0] }), akar: [0, 0.03, -0.2], kaki: KAKI_JAGA, tangan: { L: "buka", R: "buka" } },
      { t: 0.4, e: "keluar", pose: J({ pinggulP: [0, -0.12, 0], perut: [0.25, 0, 0], dada: [0.1, 0, 0], kepala: [0.1, 0, 0] }), akar: [0, 0, -0.65], kaki: KK(-0.6, 0.04) },
      { t: 0.9, e: "halus", pose: J(), akar: [0, 0, -0.7], kaki: KK(-0.7), tangan: { L: "kepal", R: "kepal" } }
    ] },
    // DIBANTING: tinju ditangkap -> ditarik maju -> terangkat lewat bahu lawan (jungkir) -> menghantam lantai telentang (z +2.8)
    dibanting: { dur: 1.3, kunci: [
      { t: 0, pose: J({ pinggul: [0.05, 0.45, 0], dada: [0.1, 0.4, 0], lenganR: [-1.62, -0.1, -0.02], sikuR: [-0.04, 0, 0] }), akar: [0, 0, 0], kaki: { L: [0.14, 0.3, 0, 0.3], R: [-0.13, -0.4, 0.45, 0.4] }, tangan: { L: "kepal", R: "buka" }, eks: "tegang" },
      { t: 0.35, e: "halus", pose: { pinggulP: [0, -0.05, 0.1], perut: [0.45, 0, 0], dada: [0.2, 0, 0], kepala: [-0.4, 0, 0], lenganR: [-1.7, 0, 0.1], sikuR: [0, 0, 0], lenganL: [-0.6, 0, 0.9], sikuL: [-0.5, 0, 0] }, akar: [0, 0, 0.55], kaki: { L: [0.14, 0.75, 0.4, 0.3], R: [-0.13, 0.35, 0.6, 0.4] } },
      { t: 0.62, e: "masuk", busur: 0.4, rot: [1.5, 0, 0], pose: { pinggul: [-0.5, 0, 0], perut: [-0.2, 0, 0], pahaL: [-0.6, 0, 0.3], lututL: [0.5, 0, 0], pahaR: [-0.3, 0, -0.3], lututR: [0.8, 0, 0], lenganL: [-2.2, 0, 1.1], sikuL: [-0.3, 0, 0] }, akar: [0, 1.3, 1.3] },
      { t: 0.86, e: "linear", rot: [3.1, 0, 0.1], pose: { pinggul: [-0.3, 0, 0], pahaL: [-0.4, 0, 0.4], lututL: [0.3, 0, 0], pahaR: [-0.2, 0, -0.4], lututR: [0.4, 0, 0], lenganL: [-2.6, 0, 1.4], lenganR: [-2.6, 0, -1.4] }, akar: [0, 2.05, 2.2] },
      { t: 1.02, e: "masuk", rot: [4.55, 0, 0.1], pose: { pinggul: [0.1, 0, 0], perut: [0.1, 0, 0], kepala: [0.3, 0, 0], pahaL: [-0.3, 0, 0.3], lututL: [0.4, 0, 0], pahaR: [-0.5, 0, -0.3], lututR: [0.9, 0, 0], lenganL: [-1.6, 0, 1.5], sikuL: [-0.2, 0, 0], lenganR: [-1.5, 0, -1.5], sikuR: [-0.3, 0, 0] }, akar: [0, 0, 2.8], tanah: true, tangan: { L: "buka", R: "buka" } },
      { t: 1.3, e: "keluar", rot: [4.6, 0, 0.1], pose: { perut: [0.25, 0, 0], kepala: [0.5, 0.2, 0], pahaL: [-0.9, 0, 0.3], lututL: [1.3, 0, 0], lenganL: [-0.4, 0, 0.9], lenganR: [-0.5, 0, -1.0] }, akar: [0, 0, 2.85], tanah: true }
    ] },

    // ---------------- SENA ----------------
    // MERUNDUK: tinju lawan lewat di atas kepala -> bangkit kembali ke kuda-kuda (siap serangan balik)
    merunduk: { dur: 0.8, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.24, e: "tajam", pose: J({ pinggulP: [0, -0.4, 0.04], pinggul: [0.25, -0.2, 0.1], perut: [0.55, 0.25, 0.15], dada: [0.3, 0.2, 0.1], kepala: [-0.55, -0.1, 0],
        lenganL: [-1.0, 0, 0.4], sikuL: [-2.2, 0, 0], lenganR: [-0.7, 0, -0.35], sikuR: [-2.3, 0, 0] }), akar: [-0.12, 0, 0.05], kaki: KK(0, 0.08) },
      { t: 0.5, e: "halus", pose: J({ pinggulP: [0, -0.38, 0.04], pinggul: [0.25, 0.2, -0.05], perut: [0.5, -0.15, -0.1], dada: [0.3, -0.2, 0], kepala: [-0.5, 0.15, 0] }), akar: [0.1, 0, 0.08], kaki: KK(0, 0.08) },
      { t: 0.8, e: "halus", pose: J({ pinggulP: [0, -0.18, 0] }), akar: [0, 0, 0.1], kaki: KK(0.1, 0.04) }
    ] },
    // TINJU ATAS (uppercut kanan): dari jongkok mendorong naik, tinju emas ke dagu, tumit terangkat
    tinjuAtas: { dur: 0.8, kunci: [
      { t: 0, pose: J({ pinggulP: [0, -0.3, 0], perut: [0.4, 0, 0], kepala: [-0.4, 0, 0], lenganR: [-0.25, 0, -0.25], sikuR: [-1.9, 0, 0] }), akar: [0, 0, 0], kaki: KK(0, 0.06), tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.28, e: "tajam", pose: J({ pinggulP: [0, 0.03, 0.06], pinggul: [-0.1, 0.4, 0], perut: [-0.15, 0.3, 0], dada: [-0.1, 0.4, 0], kepala: [0.1, -0.4, 0],
        lenganR: [-2.15, -0.05, -0.15], sikuR: [-1.55, 0, 0], lenganL: [-0.7, 0, 0.5], sikuL: [-2.2, 0, 0] }), akar: [0, 0.04, 0.4], kaki: { L: [0.15, 0.62, 0, 0.3], R: [-0.13, 0.0, 0.6, 0.5] } },
      { t: 0.5, e: "keluar", pose: J({ dada: [0, 0.2, 0], lenganR: [-1.9, 0, -0.2], sikuR: [-1.7, 0, 0] }), akar: [0, 0, 0.42], kaki: { L: [0.15, 0.62, 0, 0.3], R: [-0.13, 0.0, 0.3, 0.5] } },
      { t: 0.8, e: "halus", pose: J(), akar: [0, 0, 0.38], kaki: KK(0.38) }
    ] },
    // TANGKIS SERET: dua lengan disilangkan di depan wajah menahan tendangan -> terseret mundur 1 m (tapak menggesek lantai) -> menahan
    tangkisSeret: { dur: 1.0, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.25, e: "tajam", pose: J({ pinggulP: [0, -0.15, 0], perut: [0.2, 0, 0], dada: [0.15, 0, 0], kepala: [0.15, 0, 0],
        lenganL: [-1.45, 0.25, 0.05], sikuL: [-1.95, 0, 0], lenganR: [-1.45, -0.25, -0.05], sikuR: [-1.95, 0, 0] }), akar: [0, 0, 0], kaki: KK(0, 0.05) },
      { t: 0.32, e: "tajam", pose: { pinggulP: [0, -0.22, -0.06], perut: [0.05, 0, 0], kepala: [0.3, 0, 0] }, akar: [0, 0, -0.15], kaki: KK(-0.15, 0.06), eks: "tegang" },
      { t: 0.75, e: "keluar", pose: { pinggulP: [0, -0.3, 0.02], perut: [0.35, 0, 0], dada: [0.2, 0, 0], kepala: [-0.1, 0, 0] }, akar: [0, 0, -1.05], kaki: KK(-1.05, 0.1) },
      { t: 1.0, e: "halus", pose: J({ pinggulP: [0, -0.2, 0] }), akar: [0, 0, -1.08], kaki: KK(-1.08, 0.08), eks: "tekad" }
    ] },
    // TERPUKUL KEPALA: kepala terlempar ke samping, badan berputar, selangkah ke samping, mengusap & kembali siaga
    terpukulKepala: { dur: 0.8, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.07, e: "tajam", pose: J({ pinggul: [0, -0.3, 0], perut: [0.05, -0.35, -0.15], dada: [-0.05, -0.45, -0.15], kepala: [0.1, -0.7, -0.35],
        lenganL: [-0.2, 0, 1.0], sikuL: [-0.7, 0, 0], lenganR: [-0.4, 0, -0.6], sikuR: [-1.2, 0, 0] }), akar: [-0.12, 0, -0.1], kaki: KAKI_JAGA, eks: "tegang" },
      { t: 0.4, e: "keluar", pose: J({ perut: [0.2, -0.15, -0.05], kepala: [0.25, -0.2, 0] }), akar: [-0.3, 0, -0.3], kaki: { L: [-0.1, 0.0, 0, 0.35], R: [-0.4, -0.45, 0, 0.75] } },
      { t: 0.8, e: "halus", pose: J(), akar: [-0.3, 0, -0.32], kaki: { L: [-0.17, 0.0, 0, 0.35], R: [-0.43, -0.42, 0, 0.75] }, eks: "tekad" }
    ] },
    // TANGKAP BANTING: tangkap pergelangan tinju lawan -> berputar 180° masuk ke bawah -> lempar lewat bahu kanan -> tegak menghadap arah baru
    tangkapBanting: { dur: 1.3, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.14, e: "tajam", pose: J({ dada: [0, 0.2, 0], lenganL: [-1.55, 0, 0.05], sikuL: [-0.3, 0, 0], lenganR: [-1.2, 0, -0.3], sikuR: [-1.0, 0, 0] }), akar: [0, 0, 0.15], kaki: KK(0.15), tangan: { L: "genggam", R: "buka" } },
      { t: 0.4, e: "halus", rot: [0, 1.6, 0], pose: { pinggulP: [0, -0.2, 0], perut: [0.3, 0, 0], dada: [0.1, 0, 0], kepala: [-0.2, 0, 0], lenganL: [-1.1, 0, 0.3], sikuL: [-0.6, 0, 0], lenganR: [-2.0, 0, -0.5], sikuR: [-1.7, 0, 0] },
        akar: [0, 0, 0.55], kaki: { L: [0.2, 0.55, 0, 1.6], R: [-0.05, 0.75, 0, 1.6] }, tangan: { L: "genggam", R: "genggam" } },
      { t: 0.62, e: "halus", rot: [0, PI, 0], pose: { pinggulP: [0, -0.32, 0], pinggul: [0.3, 0, 0], perut: [0.85, 0, 0], dada: [0.3, 0, 0], kepala: [-0.7, 0, 0],
        lenganL: [-1.2, 0, 0.2], sikuL: [-0.9, 0, 0], lenganR: [-1.8, 0, -0.3], sikuR: [-1.8, 0, 0] }, akar: [0, 0, 0.7], kaki: { L: [-0.15, 0.6, 0, PI], R: [0.18, 0.8, 0, PI] } },
      { t: 0.95, e: "tajam", rot: [0, PI, 0], pose: { pinggulP: [0, -0.28, 0], pinggul: [0.45, 0, 0], perut: [1.15, 0, 0], dada: [0.35, 0, 0], kepala: [-0.6, 0, 0],
        lenganL: [-0.4, 0, 0.3], sikuL: [-0.4, 0, 0], lenganR: [-0.6, 0, -0.2], sikuR: [-0.6, 0, 0] }, akar: [0, 0, 0.72], kaki: { L: [-0.15, 0.6, 0, PI], R: [0.18, 0.8, 0, PI] } },
      { t: 1.3, e: "halus", rot: [0, PI, 0], pose: J({ pinggulP: [0, -0.12, 0] }), akar: [0, 0, 0.72], kaki: { L: [-0.13, 0.5, 0, PI + 0.35], R: [0.13, 0.92, 0, PI + 0.75] }, tangan: { L: "kepal", R: "kepal" } }
    ] },

    // ---------------- BERDUA ----------------
    // ADU TINJU: maju selangkah & tinju lurus kanan bertemu di tengah (dipakai keduanya saling berhadapan; kepalan bertemu di z ≈ +0.75)
    aduTinju: { dur: 1.0, kunci: [
      { t: 0, pose: J(), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.2, e: "halus", pose: J({ pinggulP: [0, -0.15, 0], pinggul: [0, -0.6, 0], dada: [0.1, -0.35, 0], lenganR: [-0.5, 0, -0.5], sikuR: [-2.2, 0, 0] }), akar: [0, 0, 0.1], kaki: KK(0.1) },
      { t: 0.36, e: "tajam", pose: J({ pinggulP: [0, -0.12, 0.08], pinggul: [0.1, 0.5, 0], perut: [0.2, 0.25, 0], dada: [0.15, 0.45, 0], kepala: [0, -0.45, 0],
        lenganR: [-1.58, -0.12, 0.0], sikuR: [-0.02, 0, 0], lenganL: [-0.6, 0, 0.6], sikuL: [-2.2, 0, 0] }), akar: [0, 0, 0.2], kaki: { L: [0.15, 0.7, 0, 0.3], R: [-0.13, -0.15, 0.5, 0.4] } },
      { t: 0.6, e: "keluar", pose: J({ pinggulP: [0, -0.14, -0.04], perut: [0, 0, 0], kepala: [0.15, 0, 0], lenganR: [-1.4, 0, -0.2], sikuR: [-0.7, 0, 0] }), akar: [0, 0, -0.15], kaki: KK(-0.05) },
      { t: 1.0, e: "halus", pose: J(), akar: [0, 0, -0.25], kaki: KK(-0.25) }
    ] },
    // BANGKIT CEPAT: dari telentang -> duduk -> tumpu satu tangan -> berdiri kuda-kuda (untuk setelah jatuh di atap)
    bangkitCepat: { dur: 1.0, kunci: [
      { t: 0, rot: [-1.45, 0, 0], pose: { perut: [0.2, 0, 0], kepala: [0.4, 0, 0], pahaL: [-0.9, 0, 0.2], lututL: [1.3, 0, 0], pahaR: [-0.5, 0, -0.2], lututR: [0.8, 0, 0], lenganL: [-0.3, 0, 0.8], lenganR: [-0.3, 0, -0.8] }, akar: [0, 0, 0], tanah: true, tangan: { L: "buka", R: "buka" }, eks: "tegang" },
      { t: 0.35, e: "halus", rot: [-0.3, 0, 0], pose: { pinggulP: [0, -0.5, 0], perut: [0.8, 0, 0], dada: [0.3, 0, 0], kepala: [-0.4, 0, 0], pahaL: [-1.6, 0, 0.25], lututL: [2.2, 0, 0], pahaR: [-1.3, 0, -0.3], lututR: [2.0, 0, 0], lenganL: [0.4, 0, 0.4], sikuL: [-0.2, 0, 0], lenganR: [-0.6, 0, -0.3] }, akar: [0, 0, 0.2], tanah: true },
      { t: 0.7, e: "keluar", rot: [0, 0, 0], pose: J({ pinggulP: [0, -0.35, 0], perut: [0.45, 0, 0], kepala: [-0.3, 0, 0] }), akar: [0, 0, 0.3], kaki: KK(0.3, 0.06), tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 1.0, e: "halus", pose: J(), akar: [0, 0, 0.3], kaki: KK(0.3) }
    ] }
  });
})();
