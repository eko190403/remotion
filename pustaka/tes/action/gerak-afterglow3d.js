// ==========================================================================
// GERAK AFTERGLOW 3D — gerak aksi khusus konten AFTERGLOW. Pasang setelah rig3d.js, gerak3d.js, tokoh-afterglow3d.js.
// Mesin keyframe aksi: tiap kunci = pose penuh (sendi yang tak disebut mewarisi kunci sebelumnya) + lintasan akar.
//   kunci: { t, e, pose:{sendi:[x,y,z]}, akar:[x,y,z], tanah, busur, kaki:{L:[x,z,pitch,yaw],R:[...]}, tangan:{L,R}, eks }
//     e      = easing menuju kunci ini: halus | masuk | keluar | linear | pegas
//     tanah  = akar.y dihitung agar titik terendah tubuh menyentuh lantai (pose tanpa IK kaki)
//     busur  = tinggi lompatan (m) sepanjang segmen menuju kunci ini (parabola; akar xz linear)
//     kaki   = tapak dikunci di lantai via IK (koordinat lintasan: x kiri tokoh, z maju)
//   GerakAksi.main(k, "lompatJauh", t, { asal:[x,z], arah }) -> { u, dur, selesai }
//   GerakAksi.DAFTAR -> nama gerak; GerakAksi.DEF[nama].dur
// Semua deterministik dari t (aman seek/render).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (x) => x * x * (3 - 2 * x);
  const EASE = {
    halus: ss, linear: (x) => x, masuk: (x) => x * x * x, keluar: (x) => 1 - Math.pow(1 - x, 3),
    pegas: (x) => 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x) - 0 * x,   // lewat sedikit lalu mantap
    tajam: (x) => 1 - Math.pow(1 - x, 5)                                       // pukulan: sangat cepat di awal
  };
  const sim = (n, x, y, z) => ({ [n + "L"]: [x, y, z], [n + "R"]: [x, -y, -z] });   // simetris kiri-kanan
  const NOL = Object.assign({}, Rig3D.POSE_DASAR, { pinggulP: [0, 0, 0] });

  // ---------- pose dasar aksi ----------
  const P_LARI_A = { pinggulP: [0, -0.05, 0], pinggul: [0.12, 0.14, 0], perut: [0.14, -0.06, 0], dada: [0.1, -0.12, 0], leher: [-0.08, 0, 0], kepala: [-0.2, 0.06, 0],
    pahaL: [-1.1, 0, 0.04], lututL: [0.9, 0, 0], kakiL: [0.1, 0, 0], pahaR: [0.55, 0, -0.04], lututR: [1.5, 0, 0], kakiR: [0.5, 0, 0],
    lenganL: [0.8, 0, 0.15], sikuL: [-1.3, 0, 0], lenganR: [-0.9, 0, -0.18], sikuR: [-1.2, 0, 0] };
  const P_JAGA = { pinggulP: [0, -0.07, 0], pinggul: [0, -0.45, 0], perut: [0.08, 0.1, 0], dada: [0.06, 0.12, 0], leher: [0, 0.1, 0], kepala: [0.08, 0.15, 0],
    lenganL: [-0.95, 0, 0.32], sikuL: [-2.05, 0, 0], tanganL: [0, 0, 0], lenganR: [-0.75, 0, -0.32], sikuR: [-2.25, 0, 0], tanganR: [0, 0, 0] };
  const KAKI_JAGA = { L: [0.13, 0.2, 0, 0.35], R: [-0.13, -0.22, 0, 0.75] };

  const DEF = {
    // ================= SENA =================
    // LOMPAT JAUH antar gedung: langkah tolak -> melayang split (lengan berputar) -> mendarat jongkok -> lari lagi
    lompatJauh: { dur: 1.9, kunci: [
      { t: 0, pose: P_LARI_A, akar: [0, 0, 0], tanah: true, tangan: { L: "kepal", R: "genggam" }, eks: "tekad" },
      { t: 0.2, e: "halus", pose: { pinggulP: [0, -0.04, 0], pinggul: [0.2, 0, 0], perut: [0.3, 0, 0], dada: [0.1, 0, 0], kepala: [-0.3, 0, 0],
        pahaL: [0.55, 0, 0.04], lututL: [0.15, 0, 0], kakiL: [0.55, 0, 0], pahaR: [-1.5, 0, -0.05], lututR: [1.5, 0, 0], kakiR: [0.3, 0, 0],
        lenganL: [-1.4, 0, 0.2], sikuL: [-0.5, 0, 0], lenganR: [1.0, 0, -0.2], sikuR: [-0.6, 0, 0] }, akar: [0, 0, 0.55], tanah: true },
      { t: 0.62, e: "linear", busur: 0.55, pose: { pinggulP: [0, 0, 0], pinggul: [0.1, 0, 0], perut: [0.2, 0, 0], dada: [0.15, 0, 0], kepala: [-0.25, 0, 0],
        pahaL: [0.95, 0, 0.06], lututL: [1.55, 0, 0], kakiL: [0.7, 0, 0], pahaR: [-1.45, 0, -0.05], lututR: [0.35, 0, 0], kakiR: [0.1, 0, 0],
        lenganL: [-2.6, 0, 0.5], sikuL: [-0.3, 0, 0], lenganR: [0.4, 0, -0.9], sikuR: [-0.4, 0, 0] }, akar: [0, 0.95, 2.1] },
      { t: 1.0, e: "linear", busur: 0.3, pose: { pinggul: [0.05, 0, 0], perut: [0.3, 0, 0], dada: [0.1, 0, 0], kepala: [-0.1, 0, 0],
        pahaL: [-0.9, 0, 0.12], lututL: [0.9, 0, 0], kakiL: [-0.2, 0, 0], pahaR: [-1.2, 0, -0.12], lututR: [0.8, 0, 0], kakiR: [-0.2, 0, 0],
        lenganL: [-1.6, 0, 0.6], sikuL: [-0.4, 0, 0], lenganR: [-1.4, 0, -0.6], sikuR: [-0.4, 0, 0] }, akar: [0, 0.3, 3.5] },
      { t: 1.18, e: "keluar", pose: { pinggulP: [0, -0.3, 0], pinggul: [0.15, 0, 0], perut: [0.65, 0, 0], dada: [0.25, 0, 0], kepala: [-0.55, 0, 0],
        pahaL: [-1.6, 0, 0.2], lututL: [2.2, 0, 0], kakiL: [-0.5, 0, 0], pahaR: [-1.4, 0, -0.2], lututR: [2.1, 0, 0], kakiR: [-0.4, 0, 0],
        lenganL: [-0.7, 0, 0.5], sikuL: [-0.5, 0, 0], lenganR: [0.2, 0, -0.6], sikuR: [-0.3, 0, 0] }, akar: [0, 0, 3.75], tanah: true, eks: "terengah" },
      { t: 1.55, e: "halus", pose: { pinggulP: [0, -0.12, 0], pinggul: [0.15, 0, 0], perut: [0.35, 0, 0], dada: [0.15, 0, 0], kepala: [-0.3, 0, 0],
        pahaL: [-0.5, 0, 0.1], lututL: [1.2, 0, 0], kakiL: [-0.2, 0, 0], pahaR: [0.2, 0, -0.1], lututR: [1.3, 0, 0], kakiR: [0.3, 0, 0],
        lenganL: [0.3, 0, 0.2], sikuL: [-1.2, 0, 0], lenganR: [-0.7, 0, -0.2], sikuR: [-1.2, 0, 0] }, akar: [0, 0, 4.15], tanah: true, eks: "tekad" },
      { t: 1.9, e: "halus", pose: P_LARI_A, akar: [0, 0, 4.9], tanah: true }
    ] },

    // MELUNCUR di bawah pipa: lari -> jatuhkan pinggul, kaki depan lurus, badan rebah ke belakang, tangan menyapu lantai -> bangkit
    meluncur: { dur: 1.7, kunci: [
      { t: 0, pose: P_LARI_A, akar: [0, 0, 0], tanah: true, tangan: { L: "buka", R: "genggam" }, eks: "tekad" },
      { t: 0.22, e: "masuk", pose: { pinggulP: [0, -0.3, 0], pinggul: [-0.3, 0.2, 0], perut: [-0.2, 0, 0], dada: [-0.1, 0, 0], kepala: [0.25, 0, 0],
        pahaL: [-1.3, 0, 0.1], lututL: [0.3, 0, 0], kakiL: [-0.3, 0, 0], pahaR: [-0.2, 0, -0.15], lututR: [1.9, 0, 0], kakiR: [0.4, 0, 0],
        lenganL: [0.6, 0, 0.7], sikuL: [-0.2, 0, 0], lenganR: [-0.9, 0, -0.3], sikuR: [-1.0, 0, 0] }, akar: [0, 0, 0.7], tanah: true },
      { t: 0.38, e: "keluar", pose: { pinggulP: [0, -0.62, 0], pinggul: [-1.05, 0.15, 0], perut: [0.15, 0, 0], dada: [0.1, 0, 0], kepala: [0.55, 0, 0],
        pahaL: [-0.55, 0, 0.12], lututL: [0.05, 0, 0], kakiL: [-0.5, 0, 0], pahaR: [0.75, 0, -0.25], lututR: [2.3, 0, 0], kakiR: [0.6, 0, 0],
        lenganL: [0.5, 0, 1.0], sikuL: [-0.1, 0, 0], lenganR: [-0.6, 0, -0.5], sikuR: [-1.4, 0, 0] }, akar: [0, 0, 1.35], tanah: true },
      { t: 1.0, e: "keluar", pose: { pinggulP: [0, -0.64, 0], pinggul: [-1.1, 0.12, 0], perut: [0.18, 0, 0], dada: [0.12, 0, 0], kepala: [0.6, 0, 0],
        pahaL: [-0.5, 0, 0.12], lututL: [0.05, 0, 0], kakiL: [-0.5, 0, 0], pahaR: [0.8, 0, -0.25], lututR: [2.3, 0, 0], kakiR: [0.6, 0, 0],
        lenganL: [0.55, 0, 1.05], sikuL: [-0.1, 0, 0], lenganR: [-0.6, 0, -0.5], sikuR: [-1.4, 0, 0] }, akar: [0, 0, 3.0], tanah: true },
      { t: 1.3, e: "halus", pose: { pinggulP: [0, -0.25, 0], pinggul: [0.1, 0, 0], perut: [0.5, 0, 0], dada: [0.2, 0, 0], kepala: [-0.35, 0, 0],
        pahaL: [-0.4, 0, 0.1], lututL: [1.6, 0, 0], kakiL: [0, 0, 0], pahaR: [-1.2, 0, -0.1], lututR: [1.8, 0, 0], kakiR: [-0.2, 0, 0],
        lenganL: [0.3, 0, 0.4], sikuL: [-0.8, 0, 0], lenganR: [-1.0, 0, -0.2], sikuR: [-1.1, 0, 0] }, akar: [0, 0, 3.6], tanah: true },
      { t: 1.7, e: "halus", pose: P_LARI_A, akar: [0, 0, 4.4], tanah: true }
    ] },

    // KOMBO 3 PUKULAN ke dial: jab kiri -> straight kanan -> pukulan atas kanan ke lengan bawah lawan, kaki terkunci kuda-kuda
    kombo: { dur: 1.6, hidup: 2.2, kunci: [
      { t: 0, pose: P_JAGA, akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "kepal" }, eks: "tekad" },
      { t: 0.1, e: "tajam", pose: { pinggul: [0, -0.7, 0], dada: [0.05, -0.2, 0], kepala: [0.05, 0.5, 0], lenganL: [-1.55, 0.1, 0.05], sikuL: [-0.08, 0, 0] }, akar: [0, 0, 0.04], kaki: KAKI_JAGA },
      { t: 0.3, e: "halus", pose: P_JAGA, akar: [0, 0, 0], kaki: KAKI_JAGA },
      { t: 0.42, e: "tajam", pose: { pinggulP: [0, -0.1, 0.05], pinggul: [0, 0.35, 0], perut: [0.15, 0.15, 0], dada: [0.1, 0.35, 0], kepala: [0.05, -0.4, 0],
        lenganL: [-0.8, 0, 0.45], sikuL: [-2.2, 0, 0], lenganR: [-1.6, -0.1, -0.02], sikuR: [-0.05, 0, 0] }, akar: [0, 0, 0.12], kaki: { L: [0.13, 0.2, 0, 0.35], R: [-0.13, -0.22, 0.45, 0.4] } },
      { t: 0.62, e: "halus", pose: P_JAGA, akar: [0, 0, 0.05], kaki: KAKI_JAGA },
      { t: 0.74, e: "masuk", pose: { pinggulP: [0, -0.16, 0], pinggul: [0, -0.6, 0], perut: [0.2, -0.3, 0.1], dada: [0.15, -0.3, 0], lenganR: [-0.2, 0, -0.5], sikuR: [-1.9, 0, 0] }, akar: [0, 0, 0.05], kaki: KAKI_JAGA },
      { t: 0.86, e: "tajam", pose: { pinggulP: [0, -0.02, 0.06], pinggul: [0.05, 0.5, 0], perut: [0.05, 0.35, -0.08], dada: [0.08, 0.4, 0], kepala: [0.05, -0.3, 0],
        lenganR: [-1.0, -0.25, -0.15], sikuR: [-1.6, 0, 0], lenganL: [-0.6, 0, 0.5], sikuL: [-2.1, 0, 0] }, akar: [0, 0, 0.15], kaki: { L: [0.13, 0.2, 0, 0.35], R: [-0.13, -0.22, 0.5, 0.4] }, eks: "tekad" },
      { t: 1.15, e: "keluar", pose: { pinggulP: [0, -0.04, 0.05], pinggul: [0.04, 0.42, 0], perut: [0.04, 0.3, 0], dada: [0.06, 0.35, 0], lenganR: [-0.95, -0.25, -0.15], sikuR: [-1.65, 0, 0] }, akar: [0, 0, 0.15], kaki: { L: [0.13, 0.2, 0, 0.35], R: [-0.13, -0.22, 0.45, 0.4] } },
      { t: 1.6, e: "halus", pose: P_JAGA, akar: [0, 0, 0.05], kaki: KAKI_JAGA }
    ] },

    // TERLEMPAR ke belakang oleh shockwave: tersentak, badan melengkung, tungkai terhempas ke depan, terbang mundur, menghantam lantai, terguling
    terlempar: { dur: 1.6, kunci: [
      { t: 0, pose: P_JAGA, akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "genggam" }, eks: "tegang" },
      { t: 0.06, e: "tajam", pose: { pinggulP: [0, 0.02, -0.05], pinggul: [-0.4, 0, 0], perut: [-0.5, 0, 0], dada: [-0.4, 0, 0], kepala: [0.5, 0, 0],
        pahaL: [-0.5, 0, 0.15], lututL: [0.4, 0, 0], pahaR: [-0.3, 0, -0.15], lututR: [0.5, 0, 0],
        lenganL: [-1.8, 0, 0.9], sikuL: [-0.3, 0, 0], lenganR: [-1.6, 0, -0.9], sikuR: [-0.3, 0, 0] }, akar: [0, 0.05, -0.15], tanah: true, tangan: { L: "buka", R: "genggam" }, eks: "terengah" },
      { t: 0.55, e: "linear", busur: 0.55, pose: { pinggul: [-0.7, 0, 0.15], perut: [-0.3, 0, 0], dada: [-0.2, 0, 0], kepala: [0.65, 0, 0],
        pahaL: [-1.3, 0, 0.3], lututL: [0.6, 0, 0], pahaR: [-1.0, 0, -0.25], lututR: [1.0, 0, 0],
        lenganL: [-2.4, 0, 1.3], sikuL: [-0.4, 0, 0], lenganR: [-2.0, 0, -1.2], sikuR: [-0.6, 0, 0] }, akar: [0, 0.75, -2.0] },
      { t: 0.85, e: "masuk", busur: 0.15, pose: { pinggul: [-1.35, 0, 0.2], perut: [0.1, 0, 0], dada: [0.1, 0, 0], kepala: [0.4, 0, 0],
        pahaL: [-1.1, 0, 0.3], lututL: [0.8, 0, 0], pahaR: [-0.7, 0, -0.3], lututR: [1.2, 0, 0],
        lenganL: [-1.0, 0, 1.4], sikuL: [-0.3, 0, 0], lenganR: [-0.6, 0, -1.3], sikuR: [-0.4, 0, 0] }, akar: [0, 0, -2.9], tanah: true },
      { t: 1.15, e: "keluar", pose: { pinggul: [-1.55, 0, 0.35], perut: [0.15, 0, 0], kepala: [0.25, 0.3, 0.2],
        pahaL: [-0.6, 0, 0.35], lututL: [1.3, 0, 0], pahaR: [-0.2, 0, -0.2], lututR: [0.5, 0, 0],
        lenganL: [-0.3, 0, 1.3], sikuL: [-0.3, 0, 0], lenganR: [-0.2, 0, -1.4], sikuR: [-0.6, 0, 0] }, akar: [0, 0, -3.5], tanah: true },
      { t: 1.6, e: "halus", pose: { pinggul: [-1.55, 0.1, 0.4], perut: [0.1, 0, 0], kepala: [0.2, 0.35, 0.25],
        pahaL: [-0.7, 0, 0.35], lututL: [1.4, 0, 0], pahaR: [-0.25, 0, -0.2], lututR: [0.55, 0, 0],
        lenganL: [-0.25, 0, 1.25], sikuL: [-0.4, 0, 0], lenganR: [-0.15, 0, -1.35], sikuR: [-0.7, 0, 0] }, akar: [0, 0, -3.6], tanah: true }
    ] },

    // BANGKIT & MENGEPAL (transformasi 0:49): berlutut -> berdiri bertahap -> kepalan diangkat ke depan wajah -> tinju ditarik ke pinggang, kuda-kuda
    bangkitKepal: { dur: 2.2, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.5, 0], perut: [0.5, 0, 0], dada: [0.3, 0, 0], kepala: [0.4, 0, 0], pahaL: [-1.5, 0, 0.1], lututL: [1.55, 0, 0], kakiL: [0.0, 0, 0],
        pahaR: [0.1, 0, -0.1], lututR: [1.6, 0, 0], kakiR: [1.0, 0, 0], lenganL: [-0.3, 0, 0.2], sikuL: [-0.6, 0, 0], lenganR: [-0.5, 0, -0.1], sikuR: [-1.1, 0, 0] }, akar: [0, 0, 0], tanah: true, tangan: { L: "santai", R: "santai" }, eks: "getir" },
      { t: 0.6, e: "halus", pose: { kepala: [0.1, 0, 0], lenganR: [-1.0, 0, -0.1], sikuR: [-1.9, 0, 0], tanganR: [0, 0.3, 0] }, akar: [0, 0, 0], tanah: true, tangan: { L: "santai", R: "buka" }, eks: "tegang" },
      { t: 1.0, e: "keluar", pose: { kepala: [0.0, 0, 0], lenganR: [-1.15, 0.2, -0.05], sikuR: [-2.0, 0, 0] }, akar: [0, 0, 0], tanah: true, tangan: { L: "santai", R: "kepal" }, eks: "tekad" },
      { t: 1.55, e: "halus", pose: { pinggulP: [0, -0.1, 0], perut: [0.05, 0, 0], dada: [-0.05, 0, 0], kepala: [-0.05, 0, 0], pahaL: [-0.3, 0, 0.12], lututL: [0.45, 0, 0], kakiL: [0, 0, 0],
        pahaR: [0.25, 0, -0.12], lututR: [0.4, 0, 0], kakiR: [0.1, 0, 0], lenganL: [-0.3, 0, 0.4], sikuL: [-1.6, 0, 0], lenganR: [-1.2, 0.2, -0.05], sikuR: [-2.0, 0, 0] }, akar: [0, 0, 0.05], tanah: true, tangan: { L: "kepal", R: "kepal" } },
      { t: 1.8, e: "tajam", pose: { pinggulP: [0, -0.16, 0], pinggul: [0, 0.3, 0], perut: [0.1, 0.15, 0], dada: [0.08, 0.2, 0], kepala: [0.1, -0.3, 0],
        pahaL: [-0.55, 0, 0.2], lututL: [0.7, 0, 0], kakiL: [-0.1, 0, 0], pahaR: [0.35, 0, -0.2], lututR: [0.35, 0, 0], kakiR: [0.1, 0, 0],
        lenganR: [-1.45, 0.1, -0.05], sikuR: [-0.35, 0, 0], lenganL: [0.35, 0, 0.35], sikuL: [-1.7, 0, 0] }, akar: [0, 0, 0.1], tanah: true },
      { t: 2.2, e: "halus", pose: { pinggulP: [0, -0.15, 0], lenganR: [-1.4, 0.1, -0.05], sikuR: [-0.45, 0, 0] }, akar: [0, 0, 0.1], tanah: true }
    ] },

    // ================= GARDA =================
    // HANTAMAN EMP: berdiri -> kepalan kanan diangkat tinggi (antisipasi) -> menghantam ke bawah sambil berlutut satu kaki -> tahan -> bangkit pelan
    hantamEMP: { dur: 2.0, kaku: 0.85, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.02, 0], kepala: [0.05, 0, 0], lenganR: [0.05, 0, -0.15], sikuR: [-0.3, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] }, tangan: { L: "kepal", R: "kepal" }, eks: "dingin" },
      { t: 0.5, e: "halus", pose: { pinggulP: [0, 0.0, 0], pinggul: [-0.1, 0.25, 0], perut: [-0.12, 0.1, 0], dada: [-0.15, 0.15, 0], kepala: [-0.15, -0.1, 0],
        lenganR: [-2.9, 0.2, -0.25], sikuR: [-0.5, 0, 0], lenganL: [-0.3, 0, 0.5], sikuL: [-0.6, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.13, 0.05, 0.2, 0.1], R: [-0.13, -0.05, 0.2, -0.1] } },
      { t: 0.72, e: "masuk", pose: { pinggulP: [0, -0.56, 0.08], pinggul: [0.3, -0.15, 0], perut: [0.75, 0, 0], dada: [0.5, -0.15, 0], kepala: [-1.0, 0.15, 0],
        pahaL: [-1.75, 0, 0.3], lututL: [2.05, 0, 0], kakiL: [-0.3, 0, 0], pahaR: [-0.25, 0, -0.12], lututR: [1.62, 0, 0], kakiR: [0.75, 0, 0],
        lenganR: [-0.3, 0, -0.1], sikuR: [-0.1, 0, 0], lenganL: [0.55, 0, 0.95], sikuL: [-0.3, 0, 0] }, akar: [0, 0, 0.2], tanah: true },
      { t: 0.84, e: "keluar", pose: { pinggulP: [0, -0.5, 0.08], perut: [0.68, 0, 0], dada: [0.42, -0.12, 0], kepala: [-0.85, 0.12, 0], lenganL: [0.7, 0, 1.05] }, akar: [0, 0, 0.2], tanah: true },
      { t: 1.35, e: "halus", pose: { pinggulP: [0, -0.57, 0.08], perut: [0.77, 0, 0], dada: [0.52, -0.15, 0], kepala: [-1.05, 0.15, 0], lenganL: [0.55, 0, 0.95] }, akar: [0, 0, 0.2], tanah: true },
      { t: 2.0, e: "halus", pose: { pinggulP: [0, -0.3, 0.05], pinggul: [0.05, 0, 0], perut: [0.3, 0, 0], dada: [0.15, 0, 0], kepala: [-0.45, 0.2, 0], pahaL: [-1.0, 0, 0.15], lututL: [1.1, 0, 0], kakiL: [-0.1, 0, 0], pahaR: [-0.1, 0, -0.12], lututR: [1.35, 0, 0], kakiR: [0.5, 0, 0],
        lenganR: [-0.3, 0, -0.2], sikuR: [-0.4, 0, 0], lenganL: [0.1, 0, 0.3], sikuL: [-0.4, 0, 0] }, akar: [0, 0, 0.2], tanah: true }
    ],
      // tinju kanan dikunci ke lantai saat menghantam (0.66-1.4 dtk), buku jari menghadap bawah
      pasca(k, u) { const w = ss(cl((u - 0.6) / 0.12, 0, 1)) * (1 - ss(cl((u - 1.4) / 0.45, 0, 1))); if (w <= 0) return;
        // titik hantam tepat di depan-bawah bahu agar terjangkau; kekurangan jangkauan ditutup dengan menurunkan akar sedikit (maks 5 cm)
        const maju = new V(0, 0, 1).applyQuaternion(k.root.quaternion), jang = (k.U.lengan[0] + k.U.lengan[1]) * 0.985;
        let b = k.posisi("bahuR"), tg = new V(b.x, 0.11, b.z).addScaledVector(maju, 0.07); const kurang = Math.min(0.05, Math.max(0, b.distanceTo(tg) - jang));
        if (kurang > 0) { k.root.position.y -= kurang * w; k.root.updateMatrixWorld(true); b = k.posisi("bahuR"); tg = new V(b.x, 0.11, b.z).addScaledVector(maju, 0.07); }
        const h = k.posisi("tanganR").lerp(tg, w);
        k.ik("tanganR", h, k.root.localToWorld(new V(-0.7, 0.9, -0.1))); k.ratakan("tanganR", 0, 0, 0); k.root.userData.tinjuLantai = w; }
    },

    // PUTAR DIAL: tangan kiri meraih dial di lengan bawah kanan (lengan kanan diangkat menyilang dada), memutar 2 kali, lalu mengepal
    putarDial: { dur: 1.6, kaku: 0.9, kunci: [
      { t: 0, pose: { pinggulP: [0, -0.02, 0] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] }, tangan: { L: "santai", R: "kepal" }, eks: "dingin" },
      { t: 0.35, e: "halus", pose: { dada: [0.05, 0.15, 0], kepala: [0.45, -0.2, 0], lenganR: [-0.75, 0.0, 0.25], sikuR: [-1.75, 0, 0], tanganR: [0, 0, 0],
        lenganL: [-0.6, 0.3, 0.1], sikuL: [-1.2, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] }, tangan: { L: "cubit", R: "kepal" } },
      { t: 0.65, e: "halus", pose: { tanganL: [0, 0, -0.8] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] } },
      { t: 0.8, e: "halus", pose: { tanganL: [0, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] } },
      { t: 1.05, e: "halus", pose: { tanganL: [0, 0, -0.9] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] } },
      { t: 1.35, e: "pegas", pose: { kepala: [0.05, 0, 0], lenganR: [-0.6, 0, -0.3], sikuR: [-1.5, 0, 0], lenganL: [0.05, 0, 0.15], sikuL: [-0.3, 0, 0], tanganL: [0, 0, 0] }, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] }, tangan: { L: "kepal", R: "kepal" } },
      { t: 1.6, e: "halus", pose: {}, akar: [0, 0, 0], kaki: { L: [0.11, 0.02, 0, 0.1], R: [-0.11, -0.02, 0, -0.1] } }
    ],
      // tangan kiri MENGGENGGAM kenop dial (genggamBatang sepanjang normal dial) lalu memutarnya 2x; k.root.userData.putaranDial = 0..1
      pasca(k, u) { const dl = k.root.getObjectByName("dial"); if (!dl) return; const w = ss(cl((u - 0.15) / 0.22, 0, 1)) * (1 - ss(cl((u - 1.2) / 0.18, 0, 1))); k.root.userData.putaranDial = ss(cl((u - 0.4) / 0.35, 0, 1)) * 0.5 + ss(cl((u - 0.85) / 0.3, 0, 1)) * 0.5; if (w <= 0) return;
        dl.updateWorldMatrix(true, false); const pusat = new V(0, 0.012, 0).applyMatrix4(dl.matrixWorld), nrm = new V(0, 1, 0).transformDirection(dl.matrixWorld);
        const putar = -1.3 * (ss(cl((u - 0.4) / 0.35, 0, 1)) - ss(cl((u - 0.75) / 0.1, 0, 1)) + ss(cl((u - 0.85) / 0.3, 0, 1)));   // putar - lepas - putar
        const hadap0 = new V(0, 1, 0).sub(nrm.clone().multiplyScalar(nrm.y)).normalize(), hadap = hadap0.applyAxisAngle(nrm, putar);
        const pole = k.posisi("dada").add(new V(0.45, -0.35, -0.25).applyQuaternion(k.root.quaternion));
        if (w >= 0.999) k.genggamBatang("L", pusat.clone().addScaledVector(nrm, 0.012), nrm, hadap, pole, 1);
        else { const h = k.posisi("tanganL"); k.ik("tanganL", h.lerp(pusat.clone().addScaledVector(nrm, 0.07), w), pole); }
      }
    },

    // TERKAM: kuda-kuda rendah -> melesat maju (lengan kanan menjulur meraih) -> tangan mencengkeram -> tarik ke belakang
    terkam: { dur: 1.4, hidup: 1.8, kaku: 0.9, kunci: [
      { t: 0, pose: Object.assign({}, P_JAGA, { pinggulP: [0, -0.12, 0] }), akar: [0, 0, 0], kaki: KAKI_JAGA, tangan: { L: "kepal", R: "buka" }, eks: "dingin" },
      { t: 0.18, e: "halus", pose: { pinggulP: [0, -0.2, -0.05], perut: [0.2, 0.2, 0], dada: [0.1, 0.25, 0], lenganR: [-0.3, 0, -0.4], sikuR: [-1.6, 0, 0] }, akar: [0, 0, -0.05], kaki: KAKI_JAGA },
      { t: 0.42, e: "tajam", pose: { pinggulP: [0, -0.18, 0.1], pinggul: [0.2, 0.3, 0], perut: [0.35, 0.2, 0], dada: [0.2, 0.3, 0], kepala: [-0.25, -0.3, 0],
        lenganR: [-1.65, -0.15, -0.05], sikuR: [-0.05, 0, 0], lenganL: [0.5, 0, 0.3], sikuL: [-0.8, 0, 0] }, akar: [0, 0, 0.75], kaki: { L: [0.14, 1.05, 0, 0.3], R: [-0.13, 0.25, 0.55, 0.4] }, tangan: { L: "kepal", R: "buka" } },
      { t: 0.6, e: "keluar", pose: { lenganR: [-1.6, -0.1, -0.05], sikuR: [-0.25, 0, 0] }, akar: [0, 0, 0.8], kaki: { L: [0.14, 1.05, 0, 0.3], R: [-0.13, 0.25, 0.45, 0.4] }, tangan: { L: "kepal", R: "genggam" } },
      { t: 1.0, e: "halus", pose: { pinggulP: [0, -0.15, 0], pinggul: [0, -0.3, 0], perut: [0.0, -0.2, 0], dada: [-0.05, -0.3, 0], kepala: [0, 0.2, 0], lenganR: [-0.9, 0, -0.4], sikuR: [-1.9, 0, 0] }, akar: [0, 0, 0.6], kaki: { L: [0.14, 1.05, 0, 0.3], R: [-0.13, 0.4, 0, 0.6] } },
      { t: 1.4, e: "halus", pose: Object.assign({}, P_JAGA, { pinggulP: [0, -0.12, 0] }), akar: [0, 0, 0.75], kaki: { L: [0.13, 1.0, 0, 0.35], R: [-0.13, 0.55, 0, 0.75] }, tangan: { L: "kepal", R: "genggam" } }
    ] }
  };

  // ---------- siapkan: warisi sendi dari kunci sebelumnya ----------
  let siapkan = function (D) {
    let prev = Object.assign({}, NOL), prevT = { L: "santai", R: "santai" }, prevE = null, prevR = [0, 0, 0];
    D.kunci.forEach((K) => { K.P = Object.assign({}, prev, K.pose || {}); prev = K.P; K.T = Object.assign({}, prevT, K.tangan || {}); prevT = K.T; K.E = K.eks || prevE; prevE = K.E; K.R = K.rot || prevR; prevR = K.R; });
  };
  // AKAR MULUS (opt-in D.akarMulus): lintasan x/z akar = kubik Hermite monoton (Fritsch-Carlson) -> kecepatan kontinu antar kunci.
  // D.vAwal / D.vAkhir = [vx, vz] m/dtk (koordinat lintasan) agar bisa disambung mulus ke gerak lain (mis. lari 3.1 m/dtk).
  function tangenAkar(D) {
    const K = D.kunci, n = K.length;
    for (const ax of [0, 2]) {
      const d = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1].akar[ax] - K[i].akar[ax]) / Math.max(1e-6, K[i + 1].t - K[i].t));
      const m = new Array(n).fill(0);
      for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
      m[0] = D.vAwal ? D.vAwal[ax ? 1 : 0] : d[0]; m[n - 1] = D.vAkhir ? D.vAkhir[ax ? 1 : 0] : d[n - 2];
      for (let i = 0; i < n - 1; i++) { if (Math.abs(d[i]) < 1e-9) { if (i > 0) m[i] = 0; if (i + 1 < n - 1) m[i + 1] = 0; continue; }
        const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const tt = 3 / Math.sqrt(h); if (i > 0 || !D.vAwal) m[i] = tt * a * d[i]; if (i + 1 < n - 1 || !D.vAkhir) m[i + 1] = tt * b * d[i]; } }
      K.forEach((Ki, i) => { (Ki.tg = Ki.tg || [0, 0, 0])[ax] = m[i]; });
    }
  }
  const _siapkan0 = siapkan; siapkan = function (D) { _siapkan0(D); if (D.akarMulus) tangenAkar(D); };
  for (const n in DEF) siapkan(DEF[n]);
  // tambah gerak dari file lain: GerakAksi.tambah({ nama: def })
  function tambah(defs) { for (const n in defs) { DEF[n] = defs[n]; siapkan(defs[n]); } window.GerakAksi.DAFTAR = Object.keys(DEF); }

  // tapak kunci -> IK; koordinat lintasan -> dunia
  function pasangKaki(k, kaki, keDunia, yaw) {
    const mk = k.U.mata_kaki, daftar = [], c = Math.cos(yaw || 0), sn = Math.sin(yaw || 0);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { const f = kaki[s], pv = Gerak.poros(f[2] || 0, mk), ox = sx * 0.08, oz = 1.2;
      daftar.push({ s, sx, f, tgt: keDunia(f[0], mk + pv.dy + (f[4] || 0), f[1] + pv.dz), pole: keDunia(f[0] + ox * c + oz * sn, 0.6, f[1] - ox * sn + oz * c) }); }
    Gerak.turunkanBilaPerlu(k, daftar);
    for (const q of daftar) { k.ik("kaki" + q.s, q.tgt, q.pole); k.ratakan("kaki" + q.s, q.f[2] || 0, q.f[3] || 0, 0); }
  }
  function terapkanPose(k, P, akar, kaki, o, rot) {
    const asal = o.asal || [0, 0], arah = o.arah || 0, ca = Math.cos(arah), sa = Math.sin(arah), r = rot || [0, 0, 0];
    const keDunia = (x, y, z) => new V(asal[0] + x * ca + z * sa, y + (o.dasarY || 0), asal[1] - x * sa + z * ca);
    Gerak.resetBahu(k); k.pose(P); k.root.position.copy(keDunia(akar[0], akar[1], akar[2])); k.root.rotation.order = "YXZ"; k.root.rotation.set(r[0], arah + r[1], r[2]); k.root.updateMatrixWorld(true);
    if (kaki) pasangKaki(k, kaki, (x, y, z) => keDunia(x + akar[0] * 0, y, z), r[1]);
    return keDunia;
  }
  // offset tanah per kunci (dihitung sekali per tokoh): akar.y agar titik terendah = lantai
  const _tanah = new WeakMap();
  function tanahKunci(k, n, i) {
    let m = _tanah.get(k); if (!m) _tanah.set(k, (m = {}));
    const key = n + i; if (m[key] != null) return m[key];
    const K = DEF[n].kunci[i]; terapkanPose(k, K.P, [0, 0, 0], null, {}, K.R);
    if (K.duduk != null) return (m[key] = K.duduk - titikDuduk(k));
    return (m[key] = -Gerak.titikTerendah(k));
  }
  // titik pantat: dasar mesh panggul & paha atas (tanpa lutut ke bawah)
  const _bx = new T3.Box3();
  function titikDuduk(k) { let mn = Infinity; for (const j of ["pinggul", "pahaL", "pahaR"]) for (const c of k.J[j].children) if (c.isMesh) { _bx.setFromObject(c); mn = Math.min(mn, _bx.min.y); } return mn === Infinity ? k.posisi("pinggul").y - 0.1 : mn; }
  const lerpPose = (A, B, w) => { const o = {}; for (const j in A) { const a = A[j], b = B[j] || a; o[j] = [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)]; } return o; };
  const lerpKaki = (A, B, w) => { const o = {}; for (const s of ["L", "R"]) { const a = A[s], b = B[s], n = Math.max(a.length, b.length, 5); o[s] = []; for (let i = 0; i < n; i++) { const va = a[i] == null ? 0 : a[i], vb = b[i] == null ? (i === 4 ? 0 : va) : b[i]; o[s].push(lerp(va, vb, w)); } } return o; };

  // ---------- LAPIS HIDUP: pegas per sendi (overlap, drag, follow-through) ----------
  // Pose target disaring dengan respons impuls pegas teredam orde-2 (deterministik dari t: jumlah sampel masa lalu).
  // Pangkal (pinggul) kaku & cepat, ujung (tangan, kepala) lentur & menyusul -> successive breaking otomatis.
  // [omega rad/dtk, redaman zeta, tunda dtk]
  const PEGAS = { pinggul: [34, 0.85, 0], pinggulP: [30, 0.8, 0], perut: [26, 0.62, 0.012], dada: [22, 0.52, 0.025], leher: [19, 0.48, 0.035], kepala: [16, 0.42, 0.045],
    bahu: [24, 0.5, 0.02], lengan: [22, 0.48, 0.028], siku: [19, 0.42, 0.045], tangan: [15, 0.4, 0.065], paha: [30, 0.72, 0], lutut: [30, 0.72, 0], kaki: [26, 0.65, 0.01] };
  const DT = 1 / 60, NS = 26, _bobot = {};
  function bobot(nama, kaku) {
    const g = nama.replace(/[LR]$/, ""), key = g + (kaku || 1); if (_bobot[key]) return _bobot[key];
    const [w0, z, d] = PEGAS[g] || [28, 0.7, 0], w = w0 * (kaku || 1), wd = w * Math.sqrt(1 - z * z), h = []; let sum = 0;
    for (let i = 0; i < NS; i++) { const tt = i * DT - d, v = tt < 0 ? 0 : Math.exp(-z * w * tt) * Math.sin(wd * tt + 0.35); h.push(v); sum += v; }
    return (_bobot[key] = h.map((v) => v / sum));
  }
  function poseMentah(D, u) {
    const K = D.kunci; u = cl(u, 0, D.dur); let i = 0; while (i < K.length - 2 && u >= K[i + 1].t) i++;
    const A = K[i], B = K[i + 1], s = cl((u - A.t) / Math.max(1e-6, B.t - A.t), 0, 1), w = (EASE[B.e] || ss)(s);
    return { P: lerpPose(A.P, B.P, w), i, s, w, A, B };
  }
  function poseHidup(D, u, kaku) {
    const sampel = []; for (let i = 0; i < NS; i++) sampel.push(poseMentah(D, u - i * DT).P);
    const out = {};
    for (const j in sampel[0]) { const h = bobot(j, kaku), r = [0, 0, 0]; for (let i = 0; i < NS; i++) { const v = sampel[i][j]; r[0] += v[0] * h[i]; r[1] += v[1] * h[i]; r[2] += v[2] * h[i]; } out[j] = r; }
    return out;
  }

  function main(k, n, t, o) {
    o = o || {}; const D = DEF[n], K = D.kunci, u = cl(t, 0, D.dur);
    const M = poseMentah(D, u), { i, s, w, A, B } = M, wr = B.busur != null ? s : w;
    const P = o.kaku === 0 ? M.P : poseHidup(D, u, D.kaku || o.kaku);
    const ak = [0, 1, 2].map((j) => lerp(A.akar[j], B.akar[j], wr));
    // tinggi akar: tanah (offset per kunci, diinterpolasi) + busur parabola
    const gA = A.tanah || A.duduk != null ? tanahKunci(k, n, i) : 0, gB = B.tanah || B.duduk != null ? tanahKunci(k, n, i + 1) : 0;
    const rot = [0, 1, 2].map((j) => lerp(A.R[j], B.R[j], wr));
    ak[1] += lerp(gA, gB, wr) + (B.busur ? 4 * B.busur * s * (1 - s) : 0);
    if (D.akarMulus && !B.busur && A.tg) { const h = B.t - A.t, s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
      for (const j of [0, 2]) ak[j] = h00 * A.akar[j] + h10 * h * A.tg[j] + h01 * B.akar[j] + h11 * h * B.tg[j]; }
    const kaki = A.kaki && B.kaki ? lerpKaki(A.kaki, B.kaki, w) : null;
    // KUDA-KUDA HIDUP: pantulan lembut dari kedua kaki + berat pindah tipis kiri-kanan + napas (hanya saat kaki terkunci)
    if (kaki && D.hidup) { const f = D.hidup, b = 0.5 + 0.5 * Math.sin(u * PI * 2 * f);
      P.pinggulP = [P.pinggulP[0] + 0.012 * Math.sin(u * PI * f), P.pinggulP[1] - 0.016 * b, P.pinggulP[2]];
      P.dada = [P.dada[0] + 0.02 * b, P.dada[1], P.dada[2]]; P.kepala = [P.kepala[0] - 0.015 * b, P.kepala[1], P.kepala[2]];
      P.lenganL = [P.lenganL[0] - 0.03 * b, P.lenganL[1], P.lenganL[2]]; P.lenganR = [P.lenganR[0] - 0.03 * b, P.lenganR[1], P.lenganR[2]]; }
    terapkanPose(k, P, ak, kaki, o, rot);
    if (D.tanahTepat && A.tanah && B.tanah && !kaki) { const lo = Math.min(Gerak.titikTerendah(k), _bx.setFromObject(k.J.kepala).min.y + 0.01) - (o.dasarY || 0); k.root.position.y -= lo; k.root.updateMatrixWorld(true); }
    if (D.pasca) { k.root.updateMatrixWorld(true); D.pasca(k, u, o, t); }
    // tangan & ekspresi
    for (const sd of ["L", "R"]) { const a = A.T[sd], b = B.T[sd]; if (a === b) k.tangan(sd, a); else k.tangan(sd, a, b, cl(s * 2.5 - 0.5, 0, 1)); }
    if (D.tanganAkhir) D.tanganAkhir(k, u, o, t);
    const e = s < 0.5 ? A.E : B.E || A.E; if (e && window.Afterglow) k.setEkspresiLangsung(Afterglow.EKS[e] || e);
    return { u, dur: D.dur, selesai: t >= D.dur };
  }
  // ---------- LARI HIDUP: gait lari pustaka + lapis pegas per sendi atas + gerak sekunder ----------
  // Kaki tetap dari gait (IK, tak meluncur); badan/lengan/kepala disaring pegas -> lengan mengayun dengan drag, kepala menyusul.
  // o.berat (Garda ~1.15): langkah lebih berat, condong lebih, pegas lebih lambat.
  const SENDI_ATAS = ["pinggul", "pinggulP", "perut", "dada", "leher", "kepala", "bahuL", "bahuR", "lenganL", "lenganR", "sikuL", "sikuR", "tanganL", "tanganR"];
  function lari(k, t, o) {
    o = Object.assign({ gaya: "lari" }, o || {}); const berat = o.berat || 1;
    const G = Gerak.gayaJalan(Gerak.ukuranK(k, Object.assign({}, o, { condong: 0.42 * berat, ayunLengan: 1.0, bob: 0.06 * berat })));
    const sekarang = Gerak.keadaanJalan(t, G), sampel = []; for (let i = 0; i < NS; i++) sampel.push(Gerak.keadaanJalan(t - i * DT, G).pose);
    const P = Object.assign({}, sekarang.pose);
    for (const j of SENDI_ATAS) { if (!sampel[0][j]) continue; const h = bobot(j, 1.15 / berat), r = [0, 0, 0]; for (let i = 0; i < NS; i++) { const v = sampel[i][j]; r[0] += v[0] * h[i]; r[1] += v[1] * h[i]; r[2] += v[2] * h[i]; } P[j] = r; }
    P.pinggul = [P.pinggul[0] + 0.14 * berat, P.pinggul[1], P.pinggul[2]];   // panggul ikut condong: lari menyerbu ke depan
    // tangan sedikit memutar mengikuti ayunan lengan (pergelangan lepas)
    P.tanganL = [P.tanganL[0] + 0.15 * Math.sin(t / G.siklus * PI * 2 - 0.9), P.tanganL[1], P.tanganL[2]];
    P.tanganR = [P.tanganR[0] - 0.15 * Math.sin(t / G.siklus * PI * 2 - 0.9), P.tanganR[1], P.tanganR[2]];
    Gerak.resetBahu(k); Gerak.terapkan(k, Object.assign({}, sekarang, { pose: P }), o);
    // sekunder: tas memantul tertinggal dari naik-turun badan; topeng/kepala tak ikut (sudah via pegas leher/kepala)
    const tas = k.root.getObjectByName("tas");
    if (tas) { const y = (tt) => Gerak.keadaanJalan(tt, G).pose.pinggulP[1]; const v = (y(t - 0.05) - y(t - 0.11)) / 0.06; tas.rotation.x = Math.max(-0.35, Math.min(0.35, v * 0.9)); tas.position.y = 0.12 - Math.max(-0.02, Math.min(0.02, v * 0.03)); }
    return sekarang;
  }
  window.GerakAksi = { main, lari, tambah, DEF, DAFTAR: Object.keys(DEF), EASE, NOL, P_LARI_A, P_JAGA, KAKI_JAGA };
})();
