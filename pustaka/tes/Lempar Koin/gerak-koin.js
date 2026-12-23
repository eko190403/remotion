/* GERAK "LEMPAR KOIN" — gerak & properti khusus konten ini (dipakai sama persis di Lab Gerak dan adegan final).
   Pasang setelah rig3d, gerak3d, gerak-tambahan3d, tangan3d, gerak-lucu3d, properti3d, tokoh-seri3d.
   Aturan tangan (pose-tangan-benar): benda kecil di telapak -> diletakkan IKUT telapak nyata (setelah IK), bukan titik target.
   Pelajaran Mirip Mantan: AK = ARAH (dinormalkan), GS = GESER dalam meter (jangan pakai AK untuk offset). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w;
  const seg = (t, a, b) => ss((t - a) / (b - a)), lin = (h) => new T3.Color(h).convertSRGBToLinear();
  // ---------------- EKSPRESI ----------------
  const EX = {
    datar: { alis: 0.02, kelopak: 0.42, pupil: 0.95, senyum: -0.05, lebar: 0.32, pipi: 0 },                    // hambar, tanpa rasa
    kecewa: { alis: -0.22, alisT: 0.012, kelopak: 0.38, senyum: -0.25, lebar: 0.36, pipi: 0 },                 // wajah turun sedikit
    ngeles: { alis: -0.05, alisT: 0.02, kelopak: 0.1, pupil: 0.9, senyum: 0.25, lebar: 0.55, buka: 0.1, pipi: 0.2 },
    serius: { alis: 0.18, alisT: -0.004, kelopak: 0.2, pupil: 0.85, senyum: -0.1, lebar: 0.35, pipi: 0 },       // "Itu babak penyisihan."
    santai: { alis: 0, kelopak: 0.3, senyum: 0.35, lebar: 0.5, pipi: 0.2 },
    curiga: { alis: 0.25, alisT: -0.006, miring: 0.6, kelopak: 0.45, pupil: 0.85, senyum: -0.05, lebar: 0.35 },
    tenang: { alis: 0, kelopak: 0.35, senyum: 0.12, lebar: 0.4, pipi: 0.1 },
    girang: { alis: -0.2, alisT: 0.03, kelopak: 0.05, pupil: 0.95, senyum: 1.0, lebar: 0.95, buka: 0.75, gigi: 1, pipi: 0.85 },
    kaku: { alis: -0.12, alisT: 0.02, kelopak: 0.05, pupil: 0.6, senyum: 0.15, lebar: 0.55, buka: 0.08, pipi: 0.1 },  // senyum memudar, sadar
    tegang: { alis: -0.38, alisT: 0.03, kelopak: 0, pupil: 0.62, senyum: -0.3, lebar: 0.6, buka: 0, pipi: 0 },   // pakai bersama st.simbolMulut = "gigit"
    gugup: { alis: -0.28, alisT: 0.02, kelopak: 0.2, pupil: 0.8, senyum: 0.05, lebar: 0.4, pipi: 0.25 },
    ketawa: { alis: -0.15, alisT: 0.02, kelopak: 0.75, senyum: 1.0, lebar: 0.85, buka: 0.65, gigi: 1, pipi: 0.9 },
    hangat: { alis: -0.12, alisT: 0.01, kelopak: 0.3, senyum: 0.7, lebar: 0.55, pipi: 0.6 },
    haru: { alis: -0.3, alisT: 0.015, kelopak: 0.35, senyum: 0.45, lebar: 0.45, pipi: 0.4 },                     // senyum sedikit sedih
    heran: { alis: -0.2, alisT: 0.03, miring: 0.9, kelopak: 0.12, pupil: 0.85, senyum: 0.2, lebar: 0.4, pipi: 0.15 },
    ngantuk: { alis: 0.05, kelopak: 0.7, senyum: 0, lebar: 0.35, buka: 0.15 },
    kunyah: { kelopak: 0.42, senyum: 0, lebar: 0.4, buka: 0.12, pipi: 0.35 },
    kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.5, lebar: 0.5, buka: 0.55, senyum: -0.1 }
  };
  for (const n in EX) EX[n] = Object.assign({}, Rig3D.EKSPRESI.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a] || Rig3D.EKSPRESI[a], B = EX[b || a] || Rig3D.EKSPRESI[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };
  // ---------------- PEMBANTU ----------------
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), GS = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const tel = (k, s, ujung, jari, normal, bentuk, pole, w, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.075 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const duduk = (k, kursi, t, o) => { k.root.visible = true; return Gerak.duduk(k, t, Object.assign({ kursi: [kursi.x, kursi.z], arah: 0, dudukY: 0.31, tDuduk: -10 }, o || {})); };
  const diri = (k, x, z, arah, t) => { k.root.visible = true; return Gerak.diam(k, t, { asal: [x, z], arah: arah || 0 }); };
  const jalan = (k, u, x, z, arah, gaya) => { k.root.visible = true; Gerak.jalan(k, u, { asal: [x, z], arah, gaya: gaya || "santai" }); return k.root.position; };
  const condong = (k, a, samping) => { k.J.perut.rotation.x += a; if (samping) k.J.perut.rotation.z += samping; k.root.updateMatrixWorld(true); };
  const pos = (k, n) => k.posisi(n);
  // pusatTelapak: rata-rata garis telapak (_garis) = permukaan telapak; normal = +Z lokal telapak (tangan R; terukur)
  const pusatTelapak = (k, s) => { const t = k.J["tangan" + s].getObjectByName("telapak" + s); t.updateWorldMatrix(true, true); const c = v3(0, 0, 0); let n = 0; t.traverse((o) => { if (o.name === "_garis") { c.add(o.getWorldPosition(v3(0, 0, 0))); n++; } }); if (!n) t.getWorldPosition(c); else c.multiplyScalar(1 / n); const q = t.getWorldQuaternion(new THREE.Quaternion()); return { p: c, n: v3(0, 0, 1).applyQuaternion(q).normalize() }; };
  const telapakW = (k, s) => { const t = k.J["tangan" + s].getObjectByName("telapak" + s); t.updateWorldMatrix(true, false); return t.getWorldPosition(v3(0, 0, 0)); };
  // mulut dari jari-jari kepala yang diukur (lihat Mirip Mantan: kepalaR rig bukan satuan dunia)
  const RKP = new WeakMap(), mulut = (k) => { const t = k.J.tengkorak; t.updateWorldMatrix(true, true); let R = RKP.get(k); if (!R) { const b = new T3.Box3().setFromObject(t); R = Math.min(b.max.x - b.min.x, b.max.y - b.min.y) / 2; RKP.set(k, R); } return t.localToWorld(v3(0, -0.32 * R, 0.95 * R)); };
  // titik depan dada (dari bahu, berlaku duduk maupun berdiri)
  const dada = (k, x, y, z) => { const a = pos(k, "bahuL"), b = pos(k, "bahuR"), c = a.add(b).multiplyScalar(0.5); return c.add(GS(k, x || 0, y || 0, z || 0)); };
  const kedip2 = (u, a, b) => { const kd = (x) => (u > x && u < x + 0.16 ? Math.sin(((u - x) / 0.16) * P) : 0); return Math.max(kd(a), kd(b)); };

  // ---------------- PROPERTI ----------------
  // koin Rp1.000 versi kartun (lebih besar agar terbaca): sisi atas GAMBAR (garuda), sisi bawah ANGKA (1000)
  function koin() {
    const muka = (gambar) => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
      const g = x.createRadialGradient(110, 100, 20, 128, 128, 130); g.addColorStop(0, "#fff0a8"); g.addColorStop(0.6, "#e0b440"); g.addColorStop(1, "#a87a1a"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = "#8a6010"; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, P * 2); x.stroke(); x.fillStyle = "#7a5408"; x.strokeStyle = "#7a5408";
      if (gambar) { x.beginPath(); x.ellipse(128, 120, 26, 34, 0, 0, P * 2); x.fill(); x.beginPath(); x.arc(128, 74, 16, 0, P * 2); x.fill();   // garuda sederhana: badan, kepala, sayap, ekor
        for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128 + s * 20, 100); x.quadraticCurveTo(128 + s * 80, 70, 128 + s * 92, 120); x.quadraticCurveTo(128 + s * 60, 112, 128 + s * 24, 140); x.closePath(); x.fill(); }
        x.beginPath(); x.moveTo(108, 150); x.lineTo(128, 196); x.lineTo(148, 150); x.closePath(); x.fill(); }
      else { x.font = "900 74px Arial Black, Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("1000", 128, 120); x.font = "800 30px Arial"; x.fillText("RUPIAH", 128, 172); }
      const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return new T3.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.45, emissive: lin("#3a2a08"), emissiveMap: t, emissiveIntensity: 0.35 }); };   // tak menghitam saat melawan langit/malam
    const g = new T3.Group(), sisi = new T3.MeshStandardMaterial({ color: lin("#c89a2a"), roughness: 0.3, metalness: 0.85 });
    const m = new T3.Mesh(new T3.CylinderGeometry(0.022, 0.022, 0.004, 32), [sisi, muka(true), muka(false)]); m.castShadow = true; g.add(m); g.name = "koin"; return g;
  }
  // piring nasi putih polos (tanpa lauk: "hambar")
  function piringNasiPutih() {
    const g = new T3.Group(), mk = (geo, h, r, y) => { const o = new T3.Mesh(geo, new T3.MeshStandardMaterial({ color: lin(h), roughness: r })); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    mk(new T3.CylinderGeometry(0.13, 0.1, 0.022, 32), "#f6f6f2", 0.3, 0.011); mk(new T3.TorusGeometry(0.125, 0.006, 8, 40), "#9ab8d8", 0.4, 0.022).rotation.x = P / 2;
    const n = mk(new T3.SphereGeometry(0.085, 24, 12, 0, P * 2, 0, P / 2), "#fbfaf4", 0.95, 0.02); n.scale.y = 0.7; g.name = "piring nasi"; return g;
  }
  // tempel sendok ke telapak kanan (sekali)
  function pasangSendok(k) { const s = Properti.sendok(); k.J.tanganR.getObjectByName("telapakR").add(s); s.position.set(0, -0.055, 0.02); s.rotation.set(-0.5, 0, 0); s.name = "sendok"; return s; }

  // ---------------- GERAK ----------------
  // makan: duduk di meja, siklus sendok piring -> mulut -> kunyah datar. u = detik sejak mulai, piringP = titik nasi (dunia)
  function makan(k, u, piringP, o) {
    // ujung SENDOK (bukan pergelangan) diarahkan: permukaan nasi sisi dekat tokoh -> depan bibir. Posisi tangan dikoreksi 3x sampai ujung tepat.
    o = o || {}; const D = o.siklus || 2.8, f = (u % D) / D, naik = seg(f, 0.15, 0.4) * (1 - seg(f, 0.55, 0.8));
    const kePiring = RL(k, 0, 0, 0).sub(piringP).setY(0).normalize(), nasi = piringP.clone().addScaledVector(kePiring, 0.045).add(v3(0, 0.032, 0));   // piringP = dasar piring +0,03; permukaan nasi di r 0,045 = +0,04 → sendok sedikit masuk nasi
    const bibir = mulut(k).add(GS(k, 0, -0.005, 0.035)), T = nasi.clone().lerp(bibir, naik).add(v3(0, 0.1 * Math.sin(P * naik), 0));
    const jari = AK(k, 0.15, 0.55, 1).lerp(AK(k, 0.7, 0.25, 0.35), naik), nrm = AK(k, 0.1, -1, 0.35).lerp(AK(k, 0.65, -0.35, 0.6), naik);
    const sd = k.J.tanganR.getObjectByName("sendok"); let uj = T.clone().add(v3(0, 0.1, 0)).addScaledVector(kePiring, 0.05);
    for (let i = 0; i < 10; i++) {
      tel(k, "R", uj, jari, nrm, { jari: [0.7, 0.75, 0.8, 0.85], jempol: 0.5, sebar: 0 }, RL(k, -0.8, 0.3, -0.3), 1, 0.07);
      if (!sd) break; k.root.updateMatrixWorld(true); const tip = sd.localToWorld(v3(0, -0.105, 0.004)); uj.add(T.clone().sub(tip));
    }
    tel(k, "L", piringP.clone().add(GS(k, 0.22, 0.0, -0.05)), AK(k, -0.4, 0, 1), v3(0, -1, 0), "santai", RL(k, 0.8, 0.3, -0.3), 1, 0.08);   // tangan kiri rebah di meja
    if (naik > 0.9) k.J.kepala.rotation.x -= 0.04;
    const kun = f > 0.62 ? Math.max(0, Math.sin((f - 0.62) * 40)) : 0; k.st.mulutTambah = 0.12 * kun + 0.25 * seg(f, 0.36, 0.42) * (1 - seg(f, 0.5, 0.56)); return naik;
  }

  // putarKoin: koin bergulir di atas buku jari tangan kanan (gaya pesulap santai). u detik
  function putarKoin(k, u, kn, w) {
    w = w == null ? 1 : w; const p = dada(k, -0.15, 0.03, 0.3);
    tel(k, "R", p, AK(k, 0.15, -0.1, 1), AK(k, 0.1, -1, 0.1), { jari: [0.35, 0.45, 0.55, 0.6], jempol: 0.4, sebar: 0.05 }, RL(k, -0.8, 0.4, -0.2), w, 0.07);
    const tp = telapakW(k, "R"), jalanJari = (Math.sin(u * 5) * 0.5 + 0.5);   // koin berpindah dari jari telunjuk ke kelingking & kembali
    kn.visible = true; kn.position.copy(tp).add(v3(0, 0.035, 0)).add(GS(k, lerp(0.03, -0.03, jalanJari), 0, 0.06)); kn.rotation.set(0, 0, 0); kn.rotateZ(P / 2 + Math.sin(u * 10) * 0.6); kn.rotateY(u * 3); kn.updateMatrixWorld(true);
  }
  // lemparKoin: jentik ke udara -> berputar -> ditangkap telapak kanan -> telapak dibuka menghadap lawan. u detik sejak mulai.
  //   o.lama = waktu di udara, o.tinggi (m), o.hasil "gambar"|"angka", o.ke = titik dunia yang dihadapkan saat membuka telapak
  function lemparKoin(k, u, kn, o) {
    o = o || {}; const L = o.lama || 0.75, H = o.tinggi || 0.45, T1 = 0.14, T2 = T1 + L, tPresent = T2 + 0.25;
    const basis = dada(k, -0.15, 0.02, 0.3), tangkap = basis.clone().add(GS(k, 0.02, -0.02, 0.06)), keArah = o.ke ? o.ke.clone().sub(tangkap).setY(0).normalize() : AK(k, 0, 0, 1); let nrm = v3(0, 1, 0);
    const tanganUp = seg(u, T1 + 0.1, T1 + L * 0.7), buka = seg(u, tPresent, tPresent + 0.25), angkat = buka * 0.06;
    if (u < T1 + 0.12) {   // ancang & jentik: kepal, jempol di bawah koin, jempol menyentak
      const jentik = seg(u, T1 - 0.05, T1 + 0.02);
      tel(k, "R", basis.clone().add(v3(0, 0.02 * jentik, 0)), AK(k, 0.1, 0.2, 1), AK(k, 1, 0.1, 0), { jari: [0.9, 0.9, 0.95, 1], jempol: lerp(0.9, 0.05, jentik), sebar: 0 }, RL(k, -0.8, 0.4, -0.2), 1, 0.06);
    } else {   // telapak terbuka menghadap atas untuk menangkap, lalu disodorkan sedikit
      nrm = v3(0, 1, 0).lerp(keArah, buka * 0.45).normalize();   // telapak menghadap atas, lalu condong ke lawan bicara
      tel(k, "R", tangkap.clone().add(v3(0, angkat, 0)).addScaledVector(keArah, 0.08 * buka), keArah.clone().add(AK(k, -0.2, 0, 0.3)).normalize(), nrm, { jari: [0.12, 0.12, 0.15, 0.2], jempol: 0.15, sebar: 0.08 }, RL(k, -0.8, 0.3, -0.2), 1, 0.08);
    }
    kn.visible = true; const tp = telapakW(k, "R");
    if (u < T1) { kn.position.copy(tp).add(GS(k, 0.02, 0.05, 0.08)); kn.rotation.set(0, 0, 0); kn.rotateX(0.3); }
    else if (u < T2) { const a = (u - T1) / L, awal = basis.clone().add(GS(k, 0.02, 0.06, 0.08)); kn.position.copy(awal.lerp(tp.clone().add(v3(0, 0.03, 0)), a)).add(v3(0, 4 * H * a * (1 - a), 0)); kn.rotation.set(0, 0, 0); kn.rotateY(0.4); kn.rotateX((o.putar || 7) * P * 2 * a + 0.3); }
    else {   // di telapak: rebah mengikuti normal telapak, sisi atas = hasil
      const pt = pusatTelapak(k, "R");   // pusat & normal telapak SEBENARNYA dari rig, bukan target IK
      kn.quaternion.setFromUnitVectors(v3(0, 1, 0), pt.n); if (o.hasil === "angka") kn.rotateX(P);   // sisi atas silinder = GAMBAR
      kn.position.copy(pt.p).addScaledVector(pt.n, 0.012);
    }
    kn.updateMatrixWorld(true); return u < T2 ? "udara" : "telapak";
  }
  // koinKeKamera (HOOK): koin dijentik dari jempol ke titik di depan lensa, berputar, makin besar. u = 0..1 (kemajuan), cam = posisi kamera, o.ke = titik akhir (di depan lensa).
  function koinKeKamera(k, u, kn, cam, o) {
    o = o || {}; lemparKoin(k, 0.2, kn, { hasil: "gambar" });   // pose tangan sesudah jentik
    const awal = dada(k, -0.13, 0.12, 0.34), akhir = o.ke ? o.ke.clone() : awal.clone().lerp(cam, 0.8);   // o.ke = titik di sumbu pandang kamera, ±0,3 m dari lensa
    const e = 1 - Math.pow(1 - Math.min(1, u), 2);
    kn.visible = true; kn.position.copy(awal).lerp(akhir, e).add(v3(0, (o.lengkung || 0.25) * Math.sin(P * e), 0));
    kn.rotation.set(0, 0, 0); kn.lookAt(cam); kn.rotateX(P / 2); kn.rotateX((o.putar || 4) * P * 2 * e); kn.updateMatrixWorld(true);   // putaran melambat, berhenti menghadap lensa (GAMBAR)
  }
  // yesLompat: Joni lompat girang tinju ke atas (u detik). beku: 0..1 setelah mendarat, lengan setengah turun & senyum memudar
  function yesLompat(k, t, u, o, beku) {
    o = o || {}; const D = 0.62; k.root.visible = true;
    if (u < D) { GerakLucu.lompatSenang(k, t, u, Object.assign({ n: 1 }, o)); for (const s of ["L", "R"]) k.tangan(s, "santai", "genggam", 1); muka(k, "girang"); return; }
    GerakLucu.gepeng(k, 1); Gerak.diam(k, t, o); const b = ss(beku || 0);
    for (const [s, sx] of [["L", 1], ["R", -1]]) tel(k, s, dada(k, sx * 0.3, lerp(0.42, 0.18, b), 0.12), AK(k, sx * 0.15, 1, 0.2), AK(k, -sx * 0.3, 0, 1), "genggam", RL(k, sx * 0.9, 0.9, -0.1), 1 - 0.35 * b, 0.07);
    muka(k, "girang", "kaku", b); if (b > 0.3) k.st.kedipManual = 0;
  }
  // kepala turun sedikit (kecewa halus), q 0..1
  function tunduk(k, q) { k.J.kepala.rotation.x += 0.16 * q; k.J.perut.rotation.x += 0.04 * q; }
  // tangan di saku (berdiri/jalan), w 0..1
  function saku(k, w) { const pg = pos(k, "pinggul"); for (const [s, sx] of [["L", 1], ["R", -1]]) tel(k, s, pg.clone().add(GS(k, sx * 0.17, -0.08, 0.04)), AK(k, sx * 0.1, -1, 0.15), AK(k, -sx, 0, 0), { jari: [0.5, 0.5, 0.5, 0.5], jempol: 0.6, sebar: 0 }, RL(k, sx * 0.9, 0.7, -0.4), w, 0.05); }
  // ketawa duduk: badan terguncang, kepala sedikit mendongak. q bobot, u detik
  function ketawa(k, u, q) { const g = Math.sin(u * 19) * 0.04; k.J.perut.rotation.x += (-0.08 + g) * q; k.J.kepala.rotation.x += (-0.14 + g * 1.5) * q; k.st.mulutTambah = 0.15 * q * Math.max(0, Math.sin(u * 19)); }
  // tutup mulut (Sinta ketawa malu), tangan kiri
  function tutupMulut(k, q) { const m = mulut(k); tel(k, "L", m.clone().add(GS(k, 0.01, -0.02, 0.05)), AK(k, -0.3, 1, 0.1), AK(k, 0, 0, -1), "buka", RL(k, 0.8, 0.3, -0.2), q, 0.07); }
  // tepuk meja (tangan kanan), titik meja dunia
  function tepukMeja(k, u, mejaP, q) { const h = Math.abs(Math.sin(u * 7)) * 0.16; tel(k, "R", mejaP.clone().add(v3(0, 0.02 + h, 0)), AK(k, 0, 0, 1), v3(0, -1, 0), "buka", RL(k, -0.8, 0.4, -0.2), q, 0.08); }
  // menirukan gaya Joni ngeles: telunjuk naik bergoyang "best of three", kepala miring
  function niru(k, u, q) { tel(k, "R", dada(k, -0.12, 0.12 + 0.02 * Math.sin(u * 9), 0.28), AK(k, 0.1, 1, 0.2), AK(k, 0.2, 0, 1), "tunjuk", RL(k, -0.8, 0.3, -0.2), q, 0.06); k.J.kepala.rotation.z += 0.18 * q * Math.sin(u * 4.5); }
  // salaman: tangan kanan a & b bertemu di tengah, diguncang. u detik, w bobot
  function salaman(a, b, u, w) {
    const pa = pos(a, "bahuR"), pb = pos(b, "bahuR"), mid = pa.clone().add(pb).multiplyScalar(0.5).add(v3(0, -0.33 + 0.025 * Math.sin(u * 13) * (u < 1.3 ? 1 : 0), 0));
    for (const [k, sg] of [[a, 1], [b, -1]]) { const kiri = AK(k, 1, 0, 0), ke = (k === a ? pb : pa).clone().sub(pos(k, "bahuR")).setY(0).normalize(); tel(k, "R", mid.clone().addScaledVector(kiri, -0.012).addScaledVector(ke, 0.05), ke, kiri, { jari: [0.55, 0.55, 0.6, 0.6], jempol: 0.45, sebar: 0 }, RL(k, -0.8, 0.4, -0.2), w, 0.08); }
  }
  // main HP berdiri/jalan, an 1 = menunduk mengetik, ketawa q (kepala terguncang)
  function mainHP(k, hp, u, an, q) {
    // HP tegak di telapak kanan, layar (+Z) menghadap wajah; jari menopang dari belakang, pergelangan di bawah HP. an>0: jempol kiri mengetik.
    const c = dada(k, -0.02, -0.03, 0.34), wajah = mulut(k).add(v3(0, 0.1, 0)); hp.visible = true; hp.position.copy(c); hp.up.set(0, 1, 0); const keBadan = RL(k, 0, c.y, 0).sub(c).setY(0).normalize(), nHP = wajah.clone().sub(c).normalize().add(keBadan).normalize(); hp.lookAt(c.clone().add(nHP)); hp.updateMatrixWorld(true);   // miring ±45°: antara menghadap wajah & tegak
    const Z = v3(0, 0, 1).transformDirection(hp.matrixWorld), Y = v3(0, 1, 0).transformDirection(hp.matrixWorld);
    tel(k, "R", hp.localToWorld(v3(0.004, -0.012, -0.017)), Y, Z, { jari: [0.25, 0.3, 0.35, 0.4], jempol: 0.6, sebar: 0.02 }, RL(k, -0.7, 0.4, -0.1), 1, 0.075);
    if (an > 0) tel(k, "L", hp.localToWorld(v3(-0.008 + 0.012 * Math.sin(u * 9), 0.01 + 0.012 * Math.sin(u * 14), 0.012)), Z.clone().negate().add(Y.clone().multiplyScalar(0.6)).normalize(), Y.clone().negate(), "tunjuk", RL(k, 0.7, 0.4, 0.1), an, 0.09);
    k.J.kepala.rotation.x += 0.3; k.lihat(c); if (q) ketawa(k, u, q);
  }

  window.GerakKoin = { EX, muka, RL, AK, GS, tel, seg, ss, lerp, cl, duduk, diri, jalan, condong, mulut, dada, kedip2, telapakW, koin, piringNasiPutih, pasangSendok, makan, putarKoin, lemparKoin, koinKeKamera, yesLompat, tunduk, saku, ketawa, tutupMulut, tepukMeja, niru, salaman, mainHP };
})();
