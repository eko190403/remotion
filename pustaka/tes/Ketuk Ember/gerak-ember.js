/* GERAK "KETUK EMBER" — gerak & ekspresi khusus konten ini (dipakai SAMA PERSIS di Lab Gerak dan adegan final).
   Pasang setelah rig3d, gerak3d, gerak-tambahan3d, tangan3d, gerak-lucu3d, gerak-motor3d, properti3d, hewan3d, properti-lele.js.
   Aturan tangan (pose-tangan-benar): gagang ember/cangkul/stang -> k.genggamBatang; tepuk/ketuk/raup -> TanganX.telapak
   (pergelangan = ujung jari − arahJari×0,07). Benda ikut tangan, bukan tangan mengejar benda. Semua deterministik dari t/u.
   API:
     GE.muka(k, a, b, w)                       ekspresi (campur a→b bobot w)
     GE.jongkokEmber(k, t, u, o)               Dia jongkok di bibir kolam: tangan kiri pegang gagang ember di tanah, kanan raup pelet → tabur → ketuk ember ×3
     GE.berdiriEmber(k, t, ember, o)           berdiri, ember tergantung di tangan kanan (o.angkat 0..1 = ember diangkat ke dada, dipeluk dua tangan)
     GE.cangkul(k, t, u, cangkul, o)           mencangkul (ayunan 1,35 dtk)
     GE.tunjukUrung(k, t, u, o)                tunjuk → urung (tangan turun ragu) → garuk kepala
     GE.taburMenantang(k, t, u, ember, o)      tabur pelet segenggam besar dua kali dengan ayunan lebar, dagu terangkat
     GE.tepukKarung(k, t, u, karung, o)        menepuk karung pelet di sampingnya, puas
     GE.intip(k, t, u, o)                      kepala & tangan bersila di ambang jendela (tubuh di bawah ambang dipotong bidang klip); o.kantuk 0..1, o.antuk (detik terantuk)
     GE.nyerahSombong(k, t, u, o)              mata spiral + bahu turun (0..1,6) → bersedekap, dagu naik, sombong (1,8..)
     GE.ketukPanik(k, t, u, ember, o)          ember diangkat setinggi dada, ketuk cepat panik; o.tToleh: menoleh kaget ke o.ke
     GE.naikMotor(k, motor, u, o)              motor melambat lalu berhenti (o.x0 → o.x1), menoleh kamera, nahan ketawa, menunjuk langit
     GE.Pelet(scene, n) -> { tabur(t, daftar), sembunyi() }   butir pelet terbang parabola dari tangan ke kolam, mengapung lalu hilang
     GE.bebekBaris(BB, t, u, jalur, o)         bebek berbaris menyusuri jalur (titik V), lalu turun ke air & berenang */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w;
  const seg = (t, a, b) => ss((t - a) / (b - a)), pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));
  const acak = (i, n) => { const x = Math.sin((i + (n || 0) * 17.3) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------- EKSPRESI ----------------
  const E = Rig3D.EKSPRESI;
  const EX = {
    senyumTipis: { alis: 0.02, kelopak: 0.36, pupil: 0.95, senyum: 0.42, lebar: 0.42, pipi: 0.3 },                      // Dia: tenang, tahu sesuatu
    fokus: { alis: 0.1, kelopak: 0.3, pupil: 0.95, senyum: 0.15, lebar: 0.38, pipi: 0.1 },
    heran: { alis: -0.24, alisT: 0.028, miring: 0.95, kelopak: 0.42, pupil: 0.85, senyum: -0.1, lebar: 0.36, pipi: 0 },    // menyipit sebelah, alis tak simetris
    ngotot: { alis: 0.32, alisT: -0.008, kelopak: 0.2, pupil: 0.88, senyum: -0.3, lebar: 0.6, buka: 0.35, gigi: 1 },
    ragu: { alis: -0.3, alisT: 0.02, kelopak: 0.25, pupil: 0.9, senyum: -0.15, lebar: 0.4, buka: 0.05 },                 // pakai simbolMulut "gelombang"
    bingung: { alis: -0.22, alisT: 0.015, miring: 0.9, kelopak: 0.12, pupil: 0.85, senyum: -0.25, buka: 0.2, lebar: 0.4 },
    menantang: { alis: 0.2, alisT: -0.004, miring: 0.3, kelopak: 0.42, pupil: 0.9, senyum: 0.55, lebar: 0.6, buka: 0.05, pipi: 0.3 },
    puas: { alis: -0.05, kelopak: 0.55, pupil: 0.95, senyum: 0.85, lebar: 0.7, buka: 0.08, pipi: 0.7 },
    ngantuk: { alis: 0.05, kelopak: 0.72, pupil: 0.95, senyum: -0.05, lebar: 0.35, buka: 0.12 },
    tidur: { alis: 0.0, kelopak: 1, senyum: -0.05, lebar: 0.35, buka: 0.22 },
    kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.5, lebar: 0.5, buka: 0.6, senyum: -0.1 },
    pasrah: { alis: -0.35, alisT: 0.02, kelopak: 0.4, pupil: 1, senyum: -0.35, lebar: 0.4, buka: 0.15 },
    sombong: { alis: 0.18, alisT: -0.006, miring: 0.25, kelopak: 0.52, pupil: 0.9, senyum: 0.6, lebar: 0.55, buka: 0.04, pipi: 0.35 },
    cemas: { alis: -0.38, alisT: 0.03, kelopak: 0.05, pupil: 0.65, senyum: -0.35, lebar: 0.55, buka: 0.2 },
    melongo: { alis: -0.3, alisT: 0.035, kelopak: 0, pupil: 0.55, lebar: 0.42, buka: 1, senyum: -0.05 },
    nahanKetawa: { alis: -0.12, alisT: 0.01, kelopak: 0.62, pupil: 0.95, senyum: 0.75, lebar: 0.32, buka: 0, pipi: 1 },    // bibir terkatup, pipi menggembung, mata menyipit
    ketawa: { alis: -0.15, alisT: 0.02, kelopak: 0.75, senyum: 1.0, lebar: 0.85, buka: 0.6, gigi: 1, pipi: 0.9 },
    santai: { alis: 0, kelopak: 0.3, senyum: 0.35, lebar: 0.5, pipi: 0.2 }
  };
  for (const n in EX) EX[n] = Object.assign({}, E.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a] || E[a], B = EX[b || a] || E[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };

  // ---------------- PEMBANTU ----------------
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), GS = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const kutub = (k, s) => RL(k, s === "R" ? -0.75 : 0.75, 1.0, -0.15), kutubBawah = (k, s) => RL(k, s === "R" ? -0.5 : 0.35, 0.35, -0.1);
  const genggam = (k, s, titik, arah, hadap, pole, kuat) => k.genggamBatang(s, titik, arah, hadap, pole || kutub(k, s), kuat == null ? 1 : kuat);
  const tel = (k, s, ujung, jari, normal, pole, w, bentuk, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.07 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  // berdiri bernapas + naik ke lantai o.lantai (teras 0,36) SEBELUM IK tangan ke benda dunia
  const diam = (k, t, o) => { k.root.visible = true; const S = Gerak.diam(k, t, { asal: o.asal, arah: o.arah || 0 }); if (o.lantai) { k.root.position.y += o.lantai; k.root.updateMatrixWorld(true); } return S; };
  const naik = (k, y) => { if (y) { k.root.position.y += y; k.root.updateMatrixWorld(true); } };
  const diri = (k, x, z, arah, t) => { k.root.visible = true; return Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); };
  const bicara = (k, u, a, b, kuat) => { if (u >= a && u < b) k.st.bicara = kuat || 1.4; };
  // sumbu gagang ember (dunia) & titik pegangan
  const gagangW = (e) => { e.updateMatrixWorld(true); return e.localToWorld(e.userData.gagang.clone()); };
  const sumbuGagang = (e) => v3(0, 0, 1).transformDirection(e.matrixWorld);
  // ember bergoyang kecil saat diketuk (dipanggil setelah ember diletakkan): getar 0..1
  const getarEmber = (e, g, u) => { e.rotation.z += 0.05 * g * Math.sin(u * 60); e.rotation.x += 0.03 * g * Math.sin(u * 47 + 1); e.updateMatrixWorld(true); };

  // ---------------- PELET TERBANG ----------------
  // tabur(t, [{ t0, dari: V, ke: V, r, n, y (muka air), tAkhir }]) : tiap butir parabola 0,5–0,8 dtk, mengapung, tenggelam/hilang setelah ±2,5 dtk
  function Pelet(scene, N) {
    N = N || 260; const im = new T3.InstancedMesh(PropLele.butirGeo, PropLele.butirMat, N), D = new T3.Object3D(); im.frustumCulled = false; im.castShadow = true; scene.add(im);
    const W = ["#7a5430", "#8a6236", "#6a4828", "#94703e"].map((h) => new T3.Color(h).convertSRGBToLinear()); for (let i = 0; i < N; i++) im.setColorAt(i, W[i % 4]);
    const sembunyi = (i) => { D.position.set(0, -60, 0); D.scale.setScalar(0.0001); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };
    return {
      mesh: im,
      sembunyi() { for (let i = 0; i < N; i++) sembunyi(i); im.instanceMatrix.needsUpdate = true; },
      tabur(t, daftar) {
        let i = 0;
        for (const d of daftar || []) {
          const n = d.n || 40, sk = d.skala || 1.8;
          for (let j = 0; j < n && i < N; j++, i++) {
            const tt = t - d.t0 - acak(j, 3) * 0.12; if (tt < 0) { sembunyi(i); continue; }
            const dur = 0.5 + acak(j, 5) * 0.3, a = acak(j, 7) * P * 2, rr = (d.r || 0.5) * Math.sqrt(acak(j, 9)), tujuan = d.ke.clone().add(v3(Math.cos(a) * rr, 0, Math.sin(a) * rr)); tujuan.y = d.y;
            if (tt < dur) { const w = tt / dur, p = d.dari.clone().lerp(tujuan, w); p.y = lerp(d.dari.y, tujuan.y, w) + (0.35 + 0.25 * acak(j, 11)) * 4 * w * (1 - w); D.position.copy(p); D.rotation.set(tt * 9 + j, tt * 7, 0); D.scale.setScalar(sk); }
            else { const f = tt - dur, hilang = d.tAkhir != null ? d.tAkhir : 2.6; if (f > hilang) { sembunyi(i); continue; } D.position.copy(tujuan); D.position.y = d.y + 0.004 - 0.02 * seg(f, hilang - 0.5, hilang); D.position.x += Math.sin(f * 1.3 + j) * 0.01; D.rotation.set(P / 2, j, 0); D.scale.setScalar(sk * (1 - seg(f, hilang - 0.3, hilang))); }
            D.updateMatrix(); im.setMatrixAt(i, D.matrix);
          }
        }
        for (; i < N; i++) sembunyi(i); im.instanceMatrix.needsUpdate = true;
      }
    };
  }

  // ---------------- DIA: JONGKOK, RAUP, TABUR, KETUK ×3 ----------------
  // o: { asal:[x,z], arah, ember, kolam: V (titik pelet jatuh), airY, ketuk:[t1,t2,t3] (u), tabur: u lepas (null = tanpa tabur), pelet: daftar keluaran }
  // keluaran: { lepas: V tangan saat melepas, tLepas, ketukKe: indeks ketukan aktif (−1) }
  function jongkokEmber(k, t, u, o) {
    k.root.visible = true; const asal = o.asal, arah = o.arah || 0;
    GerakX.jongkokRaih(k, t, { asal, arah, turun: 1, s: "R" });
    const e = o.ember; e.visible = true;
    // ember di tanah, depan-kiri tokoh (kiri = +x lokal), gagang tegak menghadap depan
    const ep = RL(k, 0.17, 0, 0.36); ep.y = o.lantai || 0; e.position.copy(ep); e.rotation.set(0, arah + 0.25, 0); e.updateMatrixWorld(true);
    const ket = o.ketuk || [1.55, 1.9, 2.25];
    let g = 0; ket.forEach((tk) => (g = Math.max(g, pulsa(u, tk + 0.02, 0.09)))); getarEmber(e, g, u);
    // tangan kiri: genggam gagang dari atas
    const gp = gagangW(e); genggam(k, "L", gp, sumbuGagang(e), v3(0, -1, 0), RL(k, 0.7, 0.45, -0.05));
    // tangan kanan
    const pusatE = e.localToWorld(v3(0, 0.17, 0)), keKolam = o.kolam.clone(), sasaranLempar = RL(k, -0.22, 0.62, 0.72), jariKe = (a, b) => b.clone().sub(a).normalize();
    const tl = o.tabur, out = { tLepas: tl, ketukKe: -1 };
    const rumah = RL(k, -0.2, 0.42, 0.22);   // istirahat tangan kanan di atas lutut
    let w = 1;
    if (tl != null && u > tl - 1.1 && u < tl + 0.45) {
      // raup (masuk ember) → angkat → ayun lempar (lepas di tl) → ikut-lanjut
      const raup = seg(u, tl - 1.05, tl - 0.75) * (1 - seg(u, tl - 0.5, tl - 0.3)), angkat = seg(u, tl - 0.5, tl - 0.15), lempar = seg(u, tl - 0.15, tl + 0.12), balik = seg(u, tl + 0.15, tl + 0.45);
      let p = rumah.clone().lerp(pusatE.clone().add(v3(0, 0.02, 0)), raup);
      const ancang = RL(k, -0.28, 0.62, 0.15); p = p.lerp(ancang, angkat); p = p.lerp(sasaranLempar, lempar); p = p.lerp(rumah, balik);
      const jari = raup > 0.5 ? v3(0, -1, 0.15).normalize() : jariKe(RL(k, -0.2, 0.5, 0), keKolam).lerp(v3(0, -1, 0), 0.3 * (1 - lempar)).normalize();
      const nrm = raup > 0.5 ? AK(k, 0.4, 0, -1) : v3(0, -1, 0).lerp(AK(k, 0, 0.3, 1), lempar).normalize();
      tel(k, "R", p, jari, nrm, kutubBawah(k, "R"), 1, u < tl + 0.02 ? (raup > 0.3 ? "cubit" : "genggam") : "buka");
      out.lepas = sasaranLempar; k.lihat(raup > 0.4 ? pusatE : keKolam);
    } else {
      // ketuk: kepal, buku jari mengetuk dinding ember sisi dekat tokoh, ancang-ancang naik 6 cm
      const ke = AK(k, -1, 0, 0.25).setY(0).normalize(), titik = e.localToWorld(v3(0, 0.13, 0)).add(ke.clone().multiplyScalar(0.13));
      let tarik = 1; ket.forEach((tk, i) => { const d = u - tk; if (d > -0.16 && d < 0.14) { tarik = Math.min(tarik, d < 0 ? 1 - ss((d + 0.16) / 0.16) : ss(d / 0.14)); out.ketukKe = i; } });
      const siap = seg(u, ket[0] - 0.55, ket[0] - 0.25) * (1 - seg(u, ket[2] + 0.35, ket[2] + 0.7));
      const jari = ke.clone().negate().add(v3(0, -0.35, 0)).normalize(), pTangan = titik.clone().add(ke.clone().multiplyScalar(0.03 + 0.1 * tarik)).add(v3(0, 0.06 * tarik, 0));
      const p = rumah.clone().lerp(pTangan, siap); w = 1;
      tel(k, "R", p, jari, v3(0, -1, 0).add(ke.clone().multiplyScalar(0.3)).normalize(), kutubBawah(k, "R"), w, siap > 0.5 ? "kepal" : "santai", 0.05);
      k.lihat(siap > 0.3 ? keKolam : keKolam);
    }
    return out;
  }

  // ---------------- BERDIRI MEMEGANG EMBER ----------------
  function berdiriEmber(k, t, ember, o) {
    o = o || {}; const asal = o.asal, arah = o.arah || 0; k.root.visible = true; diam(k, t, o); ember.visible = true;
    const ay = 0.04 * Math.sin(t * 1.7), pv = RL(k, -(k.U.bahuX + 0.17), k.U.pinggul - 0.06, 0.06);   // ember tergantung di luar paha (tak menembus kaki)
    ember.userData.gantung(pv, ay, arah + P / 2, -0.06);
    genggam(k, "R", gagangW(ember), sumbuGagang(ember), v3(0, -1, 0), RL(k, -0.6, 0.9, -0.3));
    return pv;
  }

  // ---------------- MENCANGKUL ----------------
  function bungkuk(k, t, o, w) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), St = Gerak.keadaanDiam(t, oo), Q = St.pose; w = cl(w, -0.4, 1.2);
    Q.perut[0] += 0.62 * w; Q.dada[0] += 0.34 * w; Q.leher[0] += 0.05 * w; Q.kepala[0] -= 0.28 * w; Q.pinggulP[2] -= 0.03 * w; Q.pinggulP[1] -= 0.04 * Math.max(0, w);
    const LD = oo.lebarDiam; St.kaki.L.x = LD + 0.06; St.kaki.R.x = -LD - 0.06; St.kaki.L.z = 0.1; St.kaki.R.z = -0.1;
    Gerak.terapkan(k, St, oo); Gerak.jagaLantai(k); return St;
  }
  function cangkul(k, t, u, c, o) {
    k.root.visible = true; c.visible = true; const T = 1.35, f = (u % T) / T;
    const th = f < 0.55 ? 2.0 + (0.85 - 2.0) * ss(f / 0.55) : f < 0.68 ? 0.85 + 1.15 * ((f - 0.55) / 0.13) ** 2 : 2.0, g = (th - 0.85) / 1.15;
    bungkuk(k, t, { asal: o.asal, arah: o.arah || 0 }, -0.15 + 0.75 * g); naik(k, o.lantai);
    const pangkal = RL(k, 0, 0.95, 0.12).lerp(RL(k, 0, 0.6, 0.3), g);
    c.position.copy(pangkal); c.quaternion.copy(k.root.quaternion); c.rotateX(th); c.updateMatrixWorld(true);
    const ar = v3(0, 1, 0).transformDirection(c.matrixWorld), hd = v3(0, 0, 1).transformDirection(c.matrixWorld).negate();
    genggam(k, "L", c.localToWorld(v3(0, 0.1, 0)), ar, hd, kutubBawah(k, "L")); genggam(k, "R", c.localToWorld(v3(0, 0.42, 0)), ar, hd, kutubBawah(k, "R"));
    return { hantam: f > 0.66 && f < 0.72, mata: c.localToWorld(v3(0, 1.1, 0.12)) };
  }

  // ---------------- PAK SARMIN: TUNJUK → URUNG → GARUK ----------------
  function tunjukUrung(k, t, u, o) {
    k.root.visible = true; const asal = o.asal, arah = o.arah || 0, y = k.U.pinggul + 0.3;
    if (u < 1.6) {
      diam(k, t, o);
      const an = seg(u, 0, 0.18) * (1 - seg(u, 0.18, 0.26)), ak = GerakLucu.pegas(u - 0.24, 20, 9), turun = seg(u, 1.0, 1.55);
      k.J.perut.rotation.x += -0.12 * an + 0.1 * ak * (1 - turun) - 0.04 * turun; k.J.dada.rotation.y += -0.25 * an + 0.18 * ak * (1 - turun); k.J.kepala.rotation.x += 0.1 * ak * (1 - turun) + 0.08 * turun; k.root.updateMatrixWorld(true);
      const bl = RL(k, -(k.U.bahuX + 0.14), y - 0.15, -0.1), ujung = o.ke.clone(), bahu = k.posisi("bahuR"), dirT = ujung.sub(bahu).normalize(), dp = bahu.clone().addScaledVector(dirT, 0.42);
      const rest = RL(k, -(k.U.bahuX + 0.06), k.U.pinggul - 0.02, 0.05), angkat = cl(ak, 0, 1.15) * (1 - turun);
      let p = bl.clone().lerp(dp, angkat); if (u > 1.0) p = p.lerp(rest.clone().add(GS(k, 0, 0.12, 0.12)), turun);
      const w = seg(u, 0, 0.14) * (1 - seg(u, 1.35, 1.6));
      TanganX.telapak(k, "R", p, AK(k, 0, -1, 0.1), dirT.clone().lerp(v3(0, -1, 0), turun * 0.8).normalize(), RL(k, -(k.U.bahuX + 0.6), y - 0.5, 0), w);
      k.tangan("R", "santai", turun > 0.35 ? "santai" : "tunjuk", w);
    } else { GerakX.gestur(k, t, "garuk", seg(u, 1.6, 1.9), { asal, arah, u, s: o.garuk || "R" }); naik(k, o.lantai); }
    if (u < 1.0) { muka(k, "ngotot"); k.st.simbolMulut = null; } else if (u < 1.6) { muka(k, "ngotot", "ragu", seg(u, 1.0, 1.3)); k.st.simbolMulut = u > 1.15 ? "gelombang" : null; } else { muka(k, "ragu", "bingung", seg(u, 1.6, 2.0)); k.st.simbolMulut = u < 1.9 ? "gelombang" : null; }
    k.lihat(u < 1.6 ? o.ke : o.ke.clone().add(v3(0, 0.6, 0)));
  }

  // ---------------- PAK SARMIN: TABUR MENANTANG (2 ayunan besar) ----------------
  function taburMenantang(k, t, u, ember, o) {
    k.root.visible = true; const arah = o.arah || 0; diam(k, t, o);
    // ember dikepit di tangan kiri setinggi pinggang (mulut ember menghadap atas, condong ke kanan)
    const pe = RL(k, 0.12, k.U.pinggul - 0.08, 0.36); ember.visible = true; ember.position.copy(pe); ember.quaternion.copy(k.root.quaternion); ember.rotateZ(-0.25); ember.updateMatrixWorld(true);
    tel(k, "L", ember.localToWorld(v3(0.13, 0.12, 0)), AK(k, -0.3, 0.2, 1), AK(k, -1, 0, 0), RL(k, 0.7, 0.6, -0.2), 1, "genggam", 0.05);
    const D = 1.4, n = Math.min(1, Math.floor(u / D)), f = u - n * D, raup = seg(f, 0.0, 0.25) * (1 - seg(f, 0.4, 0.55)), angkat = seg(f, 0.4, 0.75), lempar = seg(f, 0.75, 0.95), balik = seg(f, 1.0, 1.35);
    k.J.dada.rotation.y += 0.35 * angkat * (1 - lempar) - 0.3 * lempar * (1 - balik); k.J.perut.rotation.x += -0.1 * angkat * (1 - lempar) + 0.15 * lempar * (1 - balik); k.J.kepala.rotation.x -= 0.12; k.root.updateMatrixWorld(true);
    const isi = ember.localToWorld(v3(0, 0.2, 0)), ancang = RL(k, -0.42, k.U.pinggul + 0.45, -0.15), lepas = RL(k, -0.05, k.U.pinggul + 0.55, 0.62), rest = RL(k, -(k.U.bahuX + 0.08), k.U.pinggul - 0.02, 0.05);
    let p = rest.clone().lerp(isi, raup).add(GS(k, 0, 0.04, 0.16 * Math.sin(P * cl(raup, 0, 1)))); p = p.lerp(ancang, angkat); p = p.lerp(lepas, lempar); p = p.lerp(rest, balik);
    const jari = raup > 0.5 ? v3(0, -1, 0) : AK(k, 0, -0.3, 1).lerp(AK(k, -0.2, 0.4, 1), lempar).normalize(), nrm = raup > 0.5 ? AK(k, 1, 0, 0) : v3(0, -1, 0).lerp(AK(k, 0, 0.3, 1), lempar).normalize();
    tel(k, "R", p, jari, nrm, RL(k, -0.85, 0.8, 0.45), 1, f < 0.9 ? (raup > 0.3 ? "cubit" : "genggam") : "buka");
    muka(k, "menantang"); k.lihat(o.ke);
    return { lepasT: [0.92, D + 0.92], lepasP: lepas };
  }

  // ---------------- PAK SARMIN: TEPUK KARUNG ----------------
  function tepukKarung(k, t, u, karung, o) {
    k.root.visible = true; diam(k, t, o); karung.updateMatrixWorld(true);
    const atas = karung.localToWorld(v3(0.02, (karung.userData.tinggi || 0.7) * 0.92, 0.03)), tp = Math.max(0, Math.sin((u - 0.4) * 9)) * seg(u, 0.4, 0.6) * (1 - seg(u, 2.2, 2.5));
    k.J.dada.rotation.y += -0.15; k.J.kepala.rotation.z += 0.08; k.root.updateMatrixWorld(true);
    tel(k, "R", atas.clone().add(v3(0, 0.035 + 0.07 * tp, 0)).add(GS(k, 0, 0, 0.04)), AK(k, -0.4, -0.15, 1), v3(0, -1, 0), RL(k, -0.8, 0.6, -0.2), seg(u, 0.05, 0.4), "buka");
    // tangan kiri di pinggang (kepalan di sisi pinggul searah lengan bawah)
    tel(k, "L", RL(k, k.U.bahuX + 0.1, k.U.pinggul + 0.02, 0.02), AK(k, -0.25, -0.3, 0.6), AK(k, 1, 0.1, 0), RL(k, 0.9, 0.8, -0.3), 1, "kepal", 0.04);
    muka(k, "puas"); k.karungGetar = tp;
    return tp;
  }

  // ---------------- PAK SARMIN: MENGINTIP DI JENDELA (+ ketiduran, terantuk) ----------------
  // o: { jendela: { x, y (ambang bawah), z (muka dinding), lebar }, kantuk 0..1, antuk: u terantuk (null), ke: V }
  const KLIP = new WeakMap();
  function klip(k, aktif, jd) {
    let L = KLIP.get(k);
    if (!L) { L = [new T3.Plane(v3(0, 1, 0), 1e4), new T3.Plane(v3(1, 0, 0), 1e4), new T3.Plane(v3(-1, 0, 0), 1e4)];
      k.root.traverse((m) => { if (!m.isMesh && !m.isLine) return; const ms = Array.isArray(m.material) ? m.material : [m.material]; const c = ms.map((x) => { const y = x.clone(); y.clippingPlanes = L; return y; }); m.material = Array.isArray(m.material) ? c : c[0]; });
      KLIP.set(k, L); }
    if (aktif) { L[0].constant = -jd.y; L[1].constant = -(jd.x - jd.lebar / 2); L[2].constant = jd.x + jd.lebar / 2; } else L.forEach((p) => (p.constant = 1e4));
  }
  function intip(k, t, u, o) {
    const jd = o.jendela; k.root.visible = true; klip(k, true, jd);
    // berdiri tepat di depan dinding, tinggi dinaikkan agar dada setinggi ambang (tubuh di bawah ambang terpotong bidang klip)
    Gerak.diam(k, t, { asal: [jd.x, jd.z + 0.12], arah: 0 });
    const dadaY = k.posisi("bahuL").y - 0.12; k.root.position.y += jd.y + 0.12 - dadaY; k.root.updateMatrixWorld(true);
    const ka = o.kantuk || 0, at = o.antuk != null ? u - o.antuk : -9, jatuh = at > -0.35 && at < 0 ? ss((at + 0.35) / 0.35) : 0, pantul = at >= 0 && at < 0.9 ? GerakLucu.pegas(at, 18, 7) : 0;
    const angguk = 0.18 * ka + 0.12 * ka * Math.sin(u * 1.4) * (1 - seg(at, 0, 0.1)) + 0.45 * jatuh * (at < 0 ? 1 : 0) - 0.4 * pantul * (1 - seg(at, 0.6, 0.9));
    k.J.perut.rotation.x += 0.12; k.J.kepala.rotation.x += angguk; k.J.kepala.rotation.z += 0.1 * ka * Math.sin(u * 0.9); k.root.updateMatrixWorld(true);
    // lengan bersila di ambang jendela
    const yA = jd.y + 0.03;
    tel(k, "L", v3(jd.x - 0.02, yA, jd.z + 0.2), v3(-1, 0, 0.15), v3(0, -1, 0), v3(jd.x + 0.8, yA - 0.1, jd.z + 0.4), 1, "santai");
    tel(k, "R", v3(jd.x + 0.02, yA + 0.03, jd.z + 0.24), v3(1, 0, 0.15), v3(0, -1, 0), v3(jd.x - 0.8, yA - 0.1, jd.z + 0.4), 1, "santai");
    const kaget = at >= 0 && at < 1.2;
    if (kaget) { muka(k, "kaget", "ngantuk", seg(at, 0.6, 1.2)); } else muka(k, "fokus", ka > 0.9 ? "tidur" : "ngantuk", ka);
    if (o.ke) k.lihat(ka > 0.8 && !kaget ? null : o.ke);
    return { benturan: at >= 0 && at < 0.05 };
  }
  const lepasKlip = (k) => { if (KLIP.has(k)) klip(k, false); };

  // ---------------- PAK SARMIN: NYERAH → SOMBONG ----------------
  function nyerahSombong(k, t, u, o) {
    k.root.visible = true; const sb = seg(u, 1.6, 2.0), lemas = seg(u, 0, 0.35) * (1 - sb);
    diam(k, t, o);
    k.J.perut.rotation.x += 0.18 * lemas - 0.08 * sb; k.J.kepala.rotation.x += 0.22 * lemas - 0.2 * sb; k.J.bahuL.position.y -= 0.03 * lemas; k.J.bahuR.position.y -= 0.03 * lemas; k.J.kepala.rotation.z += 0.12 * lemas * Math.sin(u * 3); k.root.updateMatrixWorld(true);
    if (sb > 0) TanganX.bersedekap(k, sb);
    k.st.simbolMata = u < 1.7 ? "pusing" : null;
    if (u < 1.7) muka(k, "pasrah"); else muka(k, "pasrah", "sombong", seg(u, 1.7, 2.1));
    if (o.ke) k.lihat(u < 1.7 ? null : o.ke);
  }

  // ---------------- PAK SARMIN: KETUK PANIK DI AIR ----------------
  function ketukPanik(k, t, u, ember, o) {
    k.root.visible = true; diam(k, t, o); const tol = o.tToleh != null ? seg(u, o.tToleh, o.tToleh + 0.25) : 0;
    k.J.perut.rotation.x += 0.08; k.root.updateMatrixWorld(true);
    // ember diangkat setinggi dada dengan tangan kiri (gagang), mulut ember menghadap tokoh
    const pv = RL(k, 0.04, k.U.pinggul + 0.24, 0.3); ember.visible = true; ember.userData.gantung(pv, -0.15 + 0.03 * Math.sin(u * 40) * (1 - tol), (o.arah || 0) + P / 2, 0.1);
    genggam(k, "L", gagangW(ember), sumbuGagang(ember), v3(0, -1, 0), RL(k, 0.75, 0.35, -0.35));
    const fr = 6.5, d = (u * fr) % 1, tarik = 1 - Math.abs(Math.sin(d * P)), aktif = 1 - tol;
    const sisi = ember.localToWorld(v3(0, 0.14, 0)).add(GS(k, -0.13, 0, -0.04)), jari = AK(k, 1, -0.3, 0.3);
    tel(k, "R", sisi.clone().add(GS(k, -0.08 * tarik, 0.04 * tarik, -0.02)), jari, v3(0, -1, 0), RL(k, -0.8, 0.7, -0.2), aktif, "kepal", 0.05);
    if (tol > 0) GerakLucu.toleh(k, u - o.tToleh, o.ke, { maks: 1.1 });
    if (tol > 0.3) { muka(k, "cemas", "kaget", seg(u, o.tToleh, o.tToleh + 0.2)); k.st.simbolMulut = null; } else { muka(k, "cemas"); k.st.simbolMulut = "gelombang"; }
    getarEmber(ember, aktif * (1 - tarik), u);
    return { ketuk: tarik < 0.15 && aktif > 0.5 };
  }

  // ---------------- DIA: BERDIRI MENENTENG EMBER, MENGETUK 3× (tenang) ----------------
  // o: { asal, arah, ketuk:[u1,u2,u3], ke: V (pandangan), lantai }
  function ketukBerdiri(k, t, u, ember, o) {
    diam(k, t, o); const ket = o.ketuk || [0.6, 0.95, 1.3];
    const pv = RL(k, 0.04, k.U.pinggul + 0.24, 0.3); ember.visible = true; ember.userData.gantung(pv, -0.15, (o.arah || 0) + P / 2, 0.1);
    genggam(k, "L", gagangW(ember), sumbuGagang(ember), v3(0, -1, 0), RL(k, 0.75, 0.35, -0.35));
    let tarik = 1, g = 0; ket.forEach((tk) => { const d = u - tk; if (d > -0.16 && d < 0.14) tarik = Math.min(tarik, d < 0 ? 1 - ss((d + 0.16) / 0.16) : ss(d / 0.14)); g = Math.max(g, pulsa(u, tk + 0.02, 0.09)); });
    const siap = seg(u, ket[0] - 0.5, ket[0] - 0.2) * (1 - seg(u, ket[ket.length - 1] + 0.35, ket[ket.length - 1] + 0.7));
    const sisi = ember.localToWorld(v3(0, 0.14, 0)).add(GS(k, -0.13, 0, -0.04)), rest = RL(k, -(k.U.bahuX + 0.06), k.U.pinggul - 0.02, 0.05);
    const p = rest.clone().lerp(sisi.clone().add(GS(k, -0.1 * tarik, 0.05 * tarik, -0.02)), siap);
    tel(k, "R", p, AK(k, 1, -0.3, 0.3), v3(0, -1, 0), RL(k, -0.8, 0.7, -0.2), 1, siap > 0.5 ? "kepal" : "santai", 0.05);
    getarEmber(ember, g, u); muka(k, o.muka || "senyumTipis"); if (o.ke) k.lihat(o.ke);
    return { ketuk: g > 0.6 };
  }

  // ---------------- TUKANG GALON: MOTOR MELAMBAT → BERHENTI → TOLEH → NAHAN KETAWA → TUNJUK LANGIT ----------------
  // o: { x0, x1, z, tBerhenti, cam: V, langit: V, tBicara:[a,b] }
  function naikMotor(k, motor, u, o) {
    const tb = o.tBerhenti || 1.6, v0 = (o.x1 - o.x0) * 2 / tb, x = u < tb ? o.x0 + v0 * u - (v0 / (2 * tb)) * u * u : o.x1;   // perlambatan seragam, berhenti tepat di x1
    motor.visible = true; motor.position.set(x, 0, o.z); motor.rotation.set(0, 0, 0); motor.updateMatrixWorld(true); if (motor.userData.putarRoda) motor.userData.putarRoda(x);
    const tT = o.tToleh != null ? o.tToleh : tb + 0.2, toleh = seg(u, tT, tT + 0.35), tunjuk = seg(u, o.tTunjuk || tb + 2.4, (o.tTunjuk || tb + 2.4) + 0.3), ketawa = seg(u, tb + 0.6, tb + 0.9);
    const getar = ketawa * Math.sin(u * 32) * 0.02 * (1 - tunjuk * 0.5);
    k.root.visible = true; k.root.position.set(0, 0, 0); k.root.quaternion.identity();
    GerakMotor.duduk(k, motor, { x: -0.2, y: 0.82, kakiMaju: o.kakiMaju == null ? 0.34 : o.kakiMaju, kakiY: 0.43, kakiZ: 0.21, lututZ: 0.7, tangan: "stang", condong: 0.12 - 0.08 * ketawa, toleh: 0, putar: -0.25 * toleh, lepasR: tunjuk > 0, angguk: getar });
    k.J.bahuL.position.y += getar * 0.6; k.J.bahuR.position.y += getar * 0.6;
    if (toleh > 0) { const h = k.posisi("kepala"), d = o.cam.clone().sub(h); k.J.kepala.rotation.y += toleh * cl(Math.atan2(d.z, d.x) * -1 + 0, -1.2, 1.2) * 0.75; }
    if (tunjuk > 0) { k.root.updateMatrixWorld(true); const b = k.posisi("lenganR"), dir = o.langit.clone().sub(b).normalize(); TanganX.telapak(k, "R", b.clone().addScaledVector(dir, 0.56), v3(0, 0, 1).cross(dir).normalize().lerp(dir.clone().cross(v3(1, 0, 0)), 0.3).normalize(), dir, b.clone().add(v3(0, -0.3, 0.4)), tunjuk); k.tangan("R", "santai", "tunjuk", tunjuk); }
    const [ba, bb] = o.tBicara || [tb + 1.0, tb + 2.6];
    if (u < tb + 0.6) muka(k, "santai"); else muka(k, "santai", "nahanKetawa", ketawa);
    if (u >= ba && u < bb) { k.st.bicara = 1.2; muka(k, "nahanKetawa", "ketawa", 0.35); }
    k.lihat(toleh > 0.5 ? o.cam : o.lirik && u > tb - 0.5 ? o.lirik : v3(x + 5, 1.2, o.z));
    return x;
  }

  // ---------------- BEBEK BARIS ----------------
  // jalur: [V...] di tanah; o: { jarak 0.55 (antar bebek), v 0.32 m/dtk, air: { y, masuk: indeks titik jalur tempat turun ke air (=akhir), ke: V tujuan renang } }
  function bebekBaris(BB, t, u, jalur, o) {
    o = o || {}; const L = [0]; for (let i = 1; i < jalur.length; i++) L.push(L[i - 1] + jalur[i].distanceTo(jalur[i - 1])); const Lt = L[L.length - 1], v = o.v || 0.32, gap = o.jarak || 0.55;
    const titik = (s) => { s = cl(s, 0, Lt); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const w = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return { p: jalur[i - 1].clone().lerp(jalur[i], w), d: jalur[i].clone().sub(jalur[i - 1]).normalize() }; };
    BB.forEach((b, i) => {
      if (o.n != null && i >= o.n) { b.root.visible = false; return; } b.root.visible = true;
      const s = u * v - i * gap;
      if (s < 0) { const { p, d } = titik(0); b.update(t, { mode: "diam", tAwal: 0 }); b.root.position.copy(p).addScaledVector(d, s); b.root.rotation.y = Math.atan2(d.x, d.z); return; }
      if (s <= Lt || !o.air) { const { p, d } = titik(s); b.update(t, { mode: "jalan", tAwal: 0 }); b.root.position.copy(p); b.root.rotation.y = Math.atan2(d.x, d.z); return; }
      // lompat turun ke air (0,45 dtk), lalu berenang menjauh pelan
      const ex = (s - Lt) / v, { p, d } = titik(Lt), j = cl(ex / 0.45, 0, 1), tujuan = p.clone().addScaledVector(d, 0.45); tujuan.y = o.air.y;
      if (j < 1) { b.update(t, { mode: "jalan", tAwal: 0 }); b.root.position.copy(p.clone().lerp(tujuan, j)); b.root.position.y = lerp(p.y, o.air.y, j) + 0.22 * Math.sin(P * j); b.root.rotation.set(0.5 * Math.sin(P * j), Math.atan2(d.x, d.z), 0, "YXZ"); return; }
      const r = ex - 0.45, ke = (o.air.ke || tujuan.clone().addScaledVector(d, 2)).clone().add(v3((acak(i, 2) - 0.5) * 1.2, 0, (acak(i, 4) - 0.5) * 1.2)), arahR = ke.clone().sub(tujuan).setY(0), jr = Math.min(arahR.length(), r * 0.22); arahR.normalize();
      b.update(t, { mode: "renang", tAwal: 0 }); b.root.position.copy(tujuan).addScaledVector(arahR, jr); b.root.position.y = o.air.y; b.root.rotation.set(0, Math.atan2(arahR.x, arahR.z), 0);
    });
  }

  window.GerakEmber = { EX, muka, RL, AK, GS, seg, ss, lerp, v3, pulsa, acak, diri, bicara, genggam, tel, kutub, kutubBawah, gagangW, sumbuGagang,
    diam, naik, Pelet, jongkokEmber, ketukBerdiri, berdiriEmber, bungkuk, cangkul, tunjukUrung, taburMenantang, tepukKarung, intip, lepasKlip, nyerahSombong, ketukPanik, naikMotor, bebekBaris };
})();
