/* GERAK "TELUR NGAMBANG" — gerak & ekspresi khusus konten ini (dipakai SAMA PERSIS di Lab Gerak dan adegan final).
   Pasang setelah rig3d, gerak3d, gerak-tambahan3d, tangan3d, gerak-lucu3d, akting3d, properti-telur.js.
   Aturan tangan (pose-tangan-benar): benda kecil (telur, pulpen) ditempel ke tangan lewat GT.tempel SETELAH pose;
   benda besar (akuarium, tray, jeriken) diletakkan dulu, lalu tangan TanganX.telapak ke sisinya. Semua deterministik dari t/u.
   API (u = detik sejak gerak dimulai):
     GT.muka(k, a, b, w)                          ekspresi (campur a→b bobot w)
     GT.tempel(k, s, e, o)                        telur/pulpen di ujung jari tangan s (o.geser, o.putar)
     GT.geleng(k, u, o)                           LAPIS kepala geleng (o.t0, o.n, o.amp)
     GT.lempar(k, t, u, e, o)                     Bagas melempar telur ke tong (ayun atas). o.ke = mulut tong, o.tLepas. -> { lepas, masuk }
     GT.nyamber(k, t, u, o)                       Kusno condong dari lapak, tangan menadah: "Kalau nggak mau, buat saya aja!"
     GT.timang(k, t, u, e, o)                     menimang telur di depan dada (dua tangan), diputar pelan, ditatap
     GT.susun(k, t, u, e, o)                      ambil telur (o.dari) → dibalik → ditaruh lancip di bawah (o.ke)
     GT.bisik(k, t, u, o)                         Kusno berbisik ke o.ke (tangan kiri menutup mulut), melirik o.lirik
     GT.jalanBawa(k, t, benda, o)                 berjalan membawa benda dua tangan di depan perut (tray / akuarium). o.lebar = lebar benda
     GT.letakkan(k, t, u, benda, o)               dari posisi bawa → membungkuk → benda turun ke o.ke → tangan lepas
     GT.tarikTerpal(k, t, u, terpal, o)           ibu menarik lembar terpal, kepala condong berbisik ke o.ke (si kecil)
     GT.tadah(k, t, e, o)                         si kecil menadah telur dua tangan, menengadah ke o.ke
     GT.cium(k, t, u, e, o)                       Kusno ambil telur dari peti, cium, mengernyit, taruh buru-buru, celingukan
     GT.buku(k, t, u, buku, pena, o)              Bu Ratmi memegang buku pesanan; o.mode "pegang" | "coret" | "tulis"
     GT.tutupHidung(k, s, w)                      LAPIS: jari menjepit hidung
     GT.mundur(k, t, u, o)                        kerumunan mundur serempak (langkah ke belakang, condong, tutup hidung)
     GT.tuang(k, t, u, jeriken, o)                menuang air dari jeriken ke o.mulut (dua tangan). -> { cucur: V, w }
     GT.cemplung(k, t, u, e, o)                   telur diturunkan ke air lalu dilepas; tenggelam pelan, rebah di dasar
     GT.celup(k, t, u, tray, o)                   Kusno ketawa, lalu menumpahkan setray telur ke ruang kanan
     GT.ketuk(k, t, u, e, o)                      ambil telur ngambang → ketuk 2× ke bibir kaca → retak (-> { retak })
     GT.protes(k, t, u, o)                        "Lho, kan tenggelam!": telunjuk ke akuarium, ngotot
     GT.lapKeringat(k, t, u, o)                   mengelap dahi dengan ujung handuk leher, senyum canggung
     GT.sodor(k, t, u, benda, o)                  Bagas mendorong akuarium ke depan di meja, tenang
     GT.telurBerdiri(e, u, o)                     telur rebah perlahan menegak (penutup) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w;
  const seg = (t, a, b) => ss((t - a) / (b - a)), pulsa = (u, c, w) => Math.max(0, 1 - Math.abs(u - c) / (w || 0.12));
  const pegas = (x, f, d) => (x <= 0 ? 0 : 1 - Math.exp(-(d || 7) * x) * Math.cos((f || 14) * x));
  const PT = window.PropTelur;

  // ---------------- EKSPRESI ----------------
  const E = Rig3D.EKSPRESI;
  const EX = {
    datar: { alis: 0.04, kelopak: 0.3, pupil: 0.95, senyum: 0.02, lebar: 0.36 },                                         // Bagas: tenang, tak banyak omong
    fokus: { alis: 0.12, kelopak: 0.34, pupil: 0.95, senyum: 0.05, lebar: 0.34 },
    serakah: { alis: -0.12, alisT: 0.02, kelopak: 0.15, pupil: 1.05, senyum: 0.7, lebar: 0.75, buka: 0.3, gigi: 1, pipi: 0.5 },
    licik: { alis: 0.22, alisT: -0.01, miring: 0.5, kelopak: 0.5, pupil: 0.85, senyum: 0.45, lebar: 0.5, buka: 0.02, pipi: 0.3 },
    sinis: { alis: 0.15, miring: 0.6, kelopak: 0.42, pupil: 0.9, senyum: -0.2, lebar: 0.42, buka: 0.08 },
    jijik: { alis: 0.3, alisT: -0.01, kelopak: 0.62, pupil: 0.85, senyum: -0.6, lebar: 0.55, buka: 0.15, gigi: 1 },
    cemas: { alis: -0.38, alisT: 0.03, kelopak: 0.05, pupil: 0.65, senyum: -0.35, lebar: 0.55, buka: 0.2 },
    kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.5, lebar: 0.5, buka: 0.6, senyum: -0.1 },
    ketawa: { alis: -0.15, alisT: 0.02, kelopak: 0.75, senyum: 1.0, lebar: 0.85, buka: 0.7, gigi: 1, pipi: 0.9 },
    remeh: { alis: 0.1, miring: 0.4, kelopak: 0.45, pupil: 0.9, senyum: 0.55, lebar: 0.55, buka: 0.05, pipi: 0.3 },
    ngotot: { alis: 0.32, alisT: -0.008, kelopak: 0.2, pupil: 0.88, senyum: -0.3, lebar: 0.6, buka: 0.35, gigi: 1 },
    pucat: { alis: -0.34, alisT: 0.03, kelopak: 0.1, pupil: 0.6, senyum: -0.25, lebar: 0.45, buka: 0.1 },
    canggung: { alis: -0.28, alisT: 0.025, kelopak: 0.3, pupil: 0.9, senyum: 0.35, lebar: 0.6, buka: 0.04, pipi: 0.2 },
    tegas: { alis: 0.26, alisT: -0.006, kelopak: 0.32, pupil: 0.9, senyum: -0.12, lebar: 0.4, buka: 0.02 },
    lemah: { alis: -0.22, alisT: 0.015, kelopak: 0.55, pupil: 1, senyum: 0.28, lebar: 0.42, pipi: 0.1 },                  // ibu sakit: senyum lemah
    hangat: { alis: -0.08, kelopak: 0.4, pupil: 1, senyum: 0.55, lebar: 0.5, pipi: 0.4 },
    kagum: { alis: -0.2, alisT: 0.03, kelopak: 0.05, pupil: 1.1, senyum: 0.3, lebar: 0.4, buka: 0.25 },
    sedih: { alis: -0.4, alisT: 0.03, kelopak: 0.45, pupil: 1, senyum: -0.3, lebar: 0.4 }
  };
  for (const n in EX) EX[n] = Object.assign({}, E.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a] || E[a], B = EX[b || a] || E[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };

  // ---------------- PEMBANTU ----------------
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize(), GS = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion);
  const tel = (k, s, ujung, jari, normal, pole, w, bentuk, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.07 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const diam = (k, t, o) => { k.root.visible = true; const S = Gerak.diam(k, t, { asal: o.asal, arah: o.arah || 0 }); if (o.lantai) { k.root.position.y += o.lantai; k.root.updateMatrixWorld(true); } return S; };
  const bicara = (k, u, a, b, kuat) => { if (u >= a && u < b) k.st.bicara = kuat || 1.4; };
  const pinggul = (k) => k.U.pinggul, bahuX = (k) => k.U.bahuX;
  const kutubR = (k) => RL(k, -0.7, 0.7, -0.3), kutubL = (k) => RL(k, 0.7, 0.7, -0.3);
  const hidung = (k) => { k.J.tengkorak.updateWorldMatrix(true, false); return k.J.tengkorak.localToWorld(v3(0, -0.025, k.U.kepalaR * 0.99)); };
  const mulut = (k) => { k.J.tengkorak.updateWorldMatrix(true, false); return k.J.tengkorak.localToWorld(v3(0, -k.U.kepalaR * 0.42, k.U.kepalaR * 0.92)); };
  // telur/pulpen di antara ujung jari (cubit). Telur: sumbu panjang searah jari kecuali o.putar.
  const tempel = (k, s, e, o) => { o = o || {}; e.visible = true; GerakX.pegang(k, s, e, { geser: o.geser || [0, -0.098, 0.022], putar: o.putar || [0, 0, 0] }); };
  const condong = (k, x, y, z) => { k.J.perut.rotation.x += x || 0; k.J.dada.rotation.y += y || 0; k.J.perut.rotation.z += z || 0; k.root.updateMatrixWorld(true); };

  // ---------------- GELENG (lapis) ----------------
  function geleng(k, u, o) { o = o || {}; const t0 = o.t0 || 0, n = o.n || 3, d = o.d || 0.34, x = u - t0; if (x < 0 || x > n * d + 0.25) return; const env = seg(x, 0, 0.1) * (1 - seg(x, n * d, n * d + 0.25)); k.J.kepala.rotation.y += (o.amp || 0.32) * Math.sin((x / d) * P * 2) * env; }

  // ---------------- BAGAS: LEMPAR TELUR KE TONG ----------------
  // ancang-ancang (tangan ke belakang atas) → ayun → lepas di tLepas → ikut-lanjut. Telur terbang parabola 0,42 dtk ke o.ke.
  function lempar(k, t, u, e, o) {
    diam(k, t, o); const tl = o.tLepas == null ? 0.7 : o.tLepas, y = pinggul(k);
    const an = seg(u, 0, tl - 0.22), ay = seg(u, tl - 0.22, tl), ik = seg(u, tl, tl + 0.3), bl = seg(u, tl + 0.55, tl + 1.0);
    condong(k, 0.08 * ay - 0.06 * an * (1 - ay), 0.42 * an * (1 - ay) - 0.3 * ay * (1 - bl), 0);
    k.J.kepala.rotation.y += -0.15 * an * (1 - ay); k.root.updateMatrixWorld(true);
    const dada = RL(k, -0.18, y + 0.38, 0.24), ancang = RL(k, -(bahuX(k) + 0.12), y + 0.62, -0.18), lepas = RL(k, -0.12, y + 0.5, 0.42), akhir = RL(k, -0.02, y + 0.18, 0.36), rest = RL(k, -(bahuX(k) + 0.05), y - 0.02, 0.04);
    let p = dada.clone().lerp(ancang, an); p = p.lerp(lepas, ay); p = p.lerp(akhir, ik); p = p.lerp(rest, bl);
    const jari = an > 0.5 && ay < 0.5 ? AK(k, -0.2, 0.9, -0.3) : AK(k, 0.05, 0.15, 1);
    tel(k, "R", p, jari, AK(k, 0.3, -0.2, -0.4).lerp(v3(0, -1, 0), ay), RL(k, -0.9, 0.4, -0.3), 1, u < tl ? "cubit" : "buka");
    const out = { lepas: null, masuk: false };
    if (u < tl) tempel(k, "R", e, { putar: [P / 2, 0, 0] });
    else {
      k.J.tanganR.updateWorldMatrix(true, false); const a = lepas.clone().addScaledVector(AK(k, 0.05, 0.15, 1), 0.04), dur = o.dur || 0.62, w = cl((u - tl) / dur, 0, 1);
      if (w < 1) { e.visible = true; e.position.copy(a).lerp(o.ke, w); e.position.y = lerp(a.y, o.ke.y, w) + (o.lengkung || 0.45) * 4 * w * (1 - w); e.rotation.set((u - tl) * 14, 0.3, (u - tl) * 9); }
      else { e.visible = !!o.tetapTampak; e.position.copy(o.ke); out.masuk = true; }
      out.lepas = a;
    }
    k.tangan("L", "santai"); muka(k, "datar"); k.lihat(o.ke);
    return out;
  }

  // ---------------- KUSNO: NYAMBER ----------------
  function nyamber(k, t, u, o) {
    diam(k, t, o); const y = pinggul(k), mj = pegas(u - 0.05, 12, 7), w = seg(u, 0, 0.2) * (1 - seg(u, o.tSelesai || 2.6, (o.tSelesai || 2.6) + 0.4));
    condong(k, 0.22 * mj * w, 0, 0); k.J.kepala.rotation.x -= 0.12 * mj * w; k.root.updateMatrixWorld(true);
    const bahu = k.posisi("bahuR"), dir = o.ke.clone().sub(bahu).setY(0).normalize().add(v3(0, -0.1, 0)).normalize(), ujung = bahu.clone().addScaledVector(dir, 0.6 * cl(mj, 0, 1.1));
    tel(k, "R", ujung, dir, v3(0, 1, 0), RL(k, -0.9, 0.5, 0), w, "buka");
    // tangan kiri bertumpu di tepi meja lapak (bila ada) atau di pinggang
    if (o.meja) tel(k, "L", o.meja, AK(k, 0, -0.2, 1), v3(0, -1, 0), kutubL(k), w, "buka", 0.04);
    else tel(k, "L", RL(k, bahuX(k) + 0.1, y + 0.02, 0.02), AK(k, -0.25, -0.3, 0.6), AK(k, 1, 0.1, 0), RL(k, 0.9, 0.8, -0.3), 1, "kepal", 0.04);
    bicara(k, u, o.tBicara ? o.tBicara[0] : 0.25, o.tBicara ? o.tBicara[1] : 1.7, 1.5);
    muka(k, "serakah"); k.lihat(o.lihat || o.ke);
  }

  // ---------------- BAGAS: MENIMANG TELUR ----------------
  function timang(k, t, u, e, o) {
    diam(k, t, o); const y = pinggul(k);
    k.J.kepala.rotation.x += 0.22; condong(k, 0.06, 0, 0);
    const pusat = RL(k, 0, y + 0.44 + 0.01 * Math.sin(u * 1.3), 0.3);
    // kanan: ujung jari memegang telur dari samping; kiri: telapak menadah di bawah
    tel(k, "R", pusat.clone().add(GS(k, -0.035, 0.005, 0)), AK(k, 1, 0.15, 0.25), AK(k, 0.1, 0, 1), kutubR(k), 1, "cubit", 0.06);
    tel(k, "L", pusat.clone().add(GS(k, 0.01, -0.045, -0.01)), AK(k, -0.85, 0, 0.55), v3(0, 1, 0), RL(k, 0.8, 0.3, -0.2), 1, "buka", 0.06);
    e.visible = true; e.position.copy(pusat); e.quaternion.copy(k.root.quaternion); e.rotateY(u * 1.1); e.rotateX(0.35 + 0.25 * Math.sin(u * 0.9)); e.rotateZ(0.2);
    muka(k, "fokus"); k.lihat(pusat);
  }

  // ---------------- BAGAS: MENYUSUN TELUR TERBALIK ----------------
  // 0–0,55 raih ke o.dari · 0,55–1,25 angkat sambil dibalik (lancip ke bawah) · 1,25–1,7 turun ke o.ke · lepas · balik
  function susun(k, t, u, e, o) {
    diam(k, t, o); const y = pinggul(k); condong(k, 0.16, -0.05, 0); k.J.kepala.rotation.x += 0.25; k.root.updateMatrixWorld(true);
    const ra = seg(u, 0.05, 0.55), an = seg(u, 0.6, 1.25), tu = seg(u, 1.25, 1.7), lp = seg(u, 1.75, 2.1);
    const rest = RL(k, -0.2, y + 0.25, 0.3), atas = o.dari.clone().lerp(o.ke, 0.5).add(v3(0, 0.16, 0)), pegangP = (q) => q.clone().add(v3(0, 0.045, 0));
    let p = rest.clone().lerp(pegangP(o.dari), ra); p = p.lerp(pegangP(atas), an); p = p.lerp(pegangP(o.ke), tu); p = p.lerp(rest.clone().add(v3(0, 0.05, 0)), lp);
    tel(k, "R", p, v3(0, -1, 0).add(AK(k, 0, 0, 0.25)).normalize(), AK(k, 0.2, 0, 1), kutubR(k), 1, lp > 0.05 ? "buka" : ra > 0.6 ? "cubit" : "buka", 0.02);
    // telur: rebah di o.dari → ikut tangan → tegak lancip di bawah di o.ke
    e.visible = true;
    if (u < 0.55) { e.position.copy(o.dari); e.rotation.set(0, 0.4, P / 2); }
    else if (u < 1.72) { k.J.tanganR.updateWorldMatrix(true, false); e.position.copy(p).add(v3(0, -0.045, 0)); const b = ss((u - 0.6) / 0.6); e.rotation.set(0, 0.4, lerp(P / 2, 0, b)); }
    else { e.position.copy(o.ke); e.rotation.set(0, 0.4, 0); }
    k.tangan("L", "santai"); muka(k, "fokus"); k.lihat(o.ke);
  }

  // ---------------- KUSNO: BISIK-BISIK ----------------
  function bisik(k, t, u, o) {
    diam(k, t, o); const ke = o.ke.clone(), sisi = AK(k, 0, 0, 0).set(ke.x - k.root.position.x, 0, ke.z - k.root.position.z).normalize();
    condong(k, 0.12, 0, 0); k.J.kepala.rotation.z += 0.12; k.root.updateMatrixWorld(true);
    // tangan kiri setengah menutup mulut, telapak menghadap o.ke
    const m = mulut(k).addScaledVector(sisi, 0.15).add(v3(0, -0.08, 0)), w = seg(u, 0, 0.3);   // 18 Des: di SISI mulut & lebih rendah (sebelumnya jari menutup hidung, terbaca ngupil)
    tel(k, "L", m, v3(0, 1, 0).addScaledVector(sisi, 0.35).normalize(), sisi.clone().negate(), RL(k, 0.75, 0.6, 0.1), w, "buka", 0.06);
    k.tangan("R", "santai"); bicara(k, u, 0.2, o.tAkhir || 2.4, 0.8);
    // lirikan ke terpal di tengah kalimat
    const li = o.lirik && seg(u, o.tLirik || 1.1, (o.tLirik || 1.1) + 0.15) * (1 - seg(u, (o.tLirik || 1.1) + 0.7, (o.tLirik || 1.1) + 0.85));
    muka(k, "licik"); k.lihat(li > 0.5 ? o.lirik : ke);
  }

  // ---------------- BERJALAN MEMBAWA BENDA (tray / akuarium) ----------------
  // o: { asal, arah, gaya, lebar (benda), tinggi (pusat benda di atas pinggul), maju (jarak di depan), y0 (alas benda relatif pusat), lambat }
  function jalanBawa(k, t, benda, o) {
    k.root.visible = true; Gerak.jalan(k, t, { asal: o.asal, arah: o.arah || 0, gaya: o.gaya || "santai" });
    const y = pinggul(k), bob = 0.01 * Math.sin(t * P * 2 * (1 / ((Gerak.GAYA_JALAN[o.gaya || "santai"] || {}).siklus || 1)));
    k.J.perut.rotation.x -= 0.05; k.root.updateMatrixWorld(true);
    const c = RL(k, 0, y + (o.tinggi == null ? 0.12 : o.tinggi) + bob, o.maju == null ? 0.3 : o.maju);
    benda.visible = true; benda.position.copy(c).add(v3(0, o.y0 || 0, 0)); benda.quaternion.copy(k.root.quaternion); if (o.putar) benda.rotateY(o.putar); benda.updateMatrixWorld(true);
    const L = (o.lebar || 0.32) / 2 + 0.012;
    tel(k, "L", c.clone().add(GS(k, L, 0, 0)), v3(0, -0.4, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, -1, 0, 0), RL(k, 0.8, 0.5, -0.3), 1, "buka", 0.05);
    tel(k, "R", c.clone().add(GS(k, -L, 0, 0)), v3(0, -0.4, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, 1, 0, 0), RL(k, -0.8, 0.5, -0.3), 1, "buka", 0.05);
    return c;
  }

  // ---------------- MELETAKKAN BENDA KE MEJA ----------------
  function letakkan(k, t, u, benda, o) {
    diam(k, t, o); const y = pinggul(k), tu = seg(u, 0.05, 0.8), lp = seg(u, 0.85, 1.25);
    condong(k, 0.28 * tu * (1 - lp * 0.7), 0, 0); k.J.kepala.rotation.x += 0.15 * tu;
    const awal = RL(k, 0, y + (o.tinggi == null ? 0.12 : o.tinggi), o.maju == null ? 0.3 : o.maju), c = awal.clone().lerp(o.ke.clone().add(v3(0, -(o.y0 || 0), 0)), tu);
    benda.visible = true; benda.position.copy(c).add(v3(0, o.y0 || 0, 0)); benda.quaternion.copy(k.root.quaternion); if (o.putar) benda.rotateY(o.putar); benda.updateMatrixWorld(true);
    const L = (o.lebar || 0.32) / 2 + 0.012, w = 1 - lp;
    tel(k, "L", c.clone().add(GS(k, L + 0.04 * lp, 0.03 * lp, -0.03 * lp)), v3(0, -0.4, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, -1, 0, 0), RL(k, 0.8, 0.5, -0.3), w, "buka", 0.05);
    tel(k, "R", c.clone().add(GS(k, -L - 0.04 * lp, 0.03 * lp, -0.03 * lp)), v3(0, -0.4, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, 1, 0, 0), RL(k, -0.8, 0.5, -0.3), w, "buka", 0.05);
    return c;
  }

  // ---------------- IBU: MENARIK TERPAL SAMBIL BERBISIK (kenangan) ----------------
  // o: { asal, arah, sisi (-1|1 lembar), ke: V kepala si kecil, buka(u)->0..1 }
  function tarikTerpal(k, t, u, terpal, o) {
    diam(k, t, o); const bk = seg(u, 0.2, 1.1) * (o.maksBuka == null ? 0.7 : o.maksBuka);
    let tp; if (o.titik) tp = o.titik.clone().add(GS(k, 0, 0, -0.04 * seg(u, 0.2, 1.1))); else { terpal.userData.buka(bk); terpal.updateMatrixWorld(true); tp = terpal.userData.tepi(o.sisi || 1, 1.05); }
    tel(k, "R", tp, v3(0, -1, 0).lerp(tp.clone().sub(k.posisi("bahuR")).normalize(), 0.5).normalize(), tp.clone().sub(k.posisi("bahuR")).setY(0).normalize().cross(v3(0, 1, 0)).normalize(), kutubR(k), seg(u, 0, 0.2), "genggam", 0.05);
    // condong ke si kecil + tangan kiri di dekat mulut (berbisik)
    condong(k, 0.14, 0, 0); k.J.kepala.rotation.x += 0.18; k.root.updateMatrixWorld(true);
    const sisi = o.ke.clone().sub(k.root.position).setY(0).normalize(), m = mulut(k).addScaledVector(sisi, 0.05);
    tel(k, "L", m, v3(0, 1, 0), sisi.clone().negate(), RL(k, 0.75, 0.6, 0.1), seg(u, 0.6, 0.9), "buka", 0.06);
    bicara(k, u, 0.8, 2.4, 0.7); muka(k, "hangat"); k.lihat(o.ke);
  }

  // ---------------- SI KECIL: MENADAH TELUR ----------------
  function tadah(k, t, e, o) {
    diam(k, t, o); const y = pinggul(k), c = RL(k, 0, y + 0.3, 0.2);
    tel(k, "L", c.clone().add(GS(k, 0.03, -0.02, 0)), AK(k, -0.6, 0, 0.8), v3(0, 1, 0).add(AK(k, -0.3, 0, 0)).normalize(), RL(k, 0.7, 0.3, -0.2), 1, "buka", 0.055);
    tel(k, "R", c.clone().add(GS(k, -0.03, -0.02, 0)), AK(k, 0.6, 0, 0.8), v3(0, 1, 0).add(AK(k, 0.3, 0, 0)).normalize(), RL(k, -0.7, 0.3, -0.2), 1, "buka", 0.055);
    e.visible = true; e.position.copy(c).add(v3(0, 0.005, 0)); e.rotation.set(0, 0, P / 2);
    k.J.kepala.rotation.x -= 0.15; muka(k, "kagum"); k.lihat(o.ke);
  }

  // ---------------- KUSNO: CIUM TELUR DI GUDANG ----------------
  function cium(k, t, u, e, o) {
    diam(k, t, o); const y = pinggul(k);
    const ra = seg(u, 0.05, 0.55), an = seg(u, 0.55, 1.3), ci = pulsa(u, 1.5, 0.3), tr = seg(u, 1.9, 2.25), bl = seg(u, 2.25, 2.55);
    condong(k, 0.25 * ra * (1 - an) + 0.15 * tr * (1 - bl), 0, 0); k.J.kepala.rotation.x += 0.12 * ci - 0.1 * pulsa(u, 1.6, 0.25);
    const hd = hidung(k), dekat = hd.clone().add(GS(k, -0.03, -0.08, 0.14))   /* 18 Des: telur di depan-bawah hidung agar terlihat (sebelumnya tangan menempel hidung = kesan ngupil) */, rest = RL(k, -(bahuX(k) + 0.05), y - 0.02, 0.04);
    let p = rest.clone().lerp(o.dari.clone().add(v3(0, 0.05, 0)), ra); p = p.lerp(dekat, an); p = p.lerp(o.dari.clone().add(v3(0, 0.05, 0)), tr); p = p.lerp(rest, bl);
    const jari = an > 0.5 && tr < 0.5 ? hd.clone().sub(k.posisi("bahuR")).normalize() : v3(0, -1, 0);
    tel(k, "R", p, jari, AK(k, 0.3, 0, 1), kutubR(k), 1, ra > 0.6 && bl < 0.4 ? "cubit" : "buka", 0.03);
    if (u > 0.5 && u < 2.25) tempel(k, "R", e, { putar: [0, 0, P / 2] }); else { e.visible = true; e.position.copy(o.dari); e.rotation.set(0, 0.5, P / 2); }
    // celingukan setelah menaruh
    const cel = seg(u, 2.3, 2.5); if (cel > 0) k.J.kepala.rotation.y += 0.7 * Math.sin((u - 2.3) * 4.2) * cel;
    if (u < 1.2) muka(k, "datar"); else if (u < 1.95) muka(k, "datar", "jijik", seg(u, 1.4, 1.6)); else muka(k, "jijik", "cemas", seg(u, 1.95, 2.3));
    if (u < 1.9) k.lihat(p); else k.lihat(null);
  }

  // ---------------- BU RATMI: BUKU PESANAN (+ pulpen) ----------------
  // buku di tangan kiri (terbuka, condong ke wajah); pulpen di kanan. o.mode: pegang | coret | tulis; o.t0 mulai menulis
  function buku(k, t, u, bk, pena, o) {
    diam(k, t, o); const y = pinggul(k); k.J.kepala.rotation.x += 0.28; condong(k, 0.05, 0, 0);
    const c = RL(k, 0.04, y + 0.4, 0.3); bk.visible = true; bk.position.copy(c); bk.quaternion.copy(k.root.quaternion); bk.rotateX(-0.55); bk.updateMatrixWorld(true);
    tel(k, "L", bk.localToWorld(v3(-0.16, -0.01, 0.0)), AK(k, 1, 0, 0.2), bk.localToWorld(v3(0, 1, 0)).sub(bk.localToWorld(v3(0, 0, 0))).normalize(), RL(k, 0.8, 0.3, -0.2), 1, "buka", 0.08);
    const halKanan = (x, z) => bk.localToWorld(v3(0.076 + x, 0.012, z));
    let ujung = halKanan(0.02, 0.06).add(v3(0, 0.05, 0)); const mode = o.mode || "pegang", t0 = o.t0 || 0.4;
    if (mode === "coret") {   // dua coretan tegas menyilang nama (−0,05..+0,05)
      const d = u - t0, a = seg(d, 0, 0.22), b = seg(d, 0.35, 0.57), turun = seg(d, -0.25, 0) * (1 - seg(d, 0.75, 1.0));
      ujung = halKanan(-0.055 + 0.11 * a, -0.06 + 0.01 * a); if (d > 0.3) ujung = halKanan(-0.055 + 0.11 * b, -0.045 - 0.02 * b);
      ujung.add(bk.localToWorld(v3(0, 1, 0)).sub(bk.localToWorld(v3(0, 0, 0))).normalize().multiplyScalar(0.04 * (1 - turun) + (d > 0.22 && d < 0.35 ? 0.02 : 0)));
    } else if (mode === "tulis") {
      const d = u - t0, turun = seg(d, -0.25, 0), gx = (d * 0.09) % 0.1;
      ujung = halKanan(-0.05 + gx, -0.01 + 0.04 * Math.floor(d / 1.1) * 0.5).add(v3(0, 0.004 * Math.abs(Math.sin(d * 22)), 0));
      ujung.add(bk.localToWorld(v3(0, 1, 0)).sub(bk.localToWorld(v3(0, 0, 0))).normalize().multiplyScalar(0.04 * (1 - turun)));
    }
    // pulpen dipegang di jari kanan, ujung tulis menempel di ujung
    tel(k, "R", ujung.clone().add(GS(k, -0.01, 0.06, -0.02)), v3(0, -1, 0).add(AK(k, 0.4, 0, 0.3)).normalize(), AK(k, 0.3, 0.2, 1), kutubR(k), 1, "cubit", 0.03);
    if (pena) { pena.visible = true; const dirP = v3(0, 1, 0).add(AK(k, -0.35, 0, -0.35)).normalize(); pena.position.copy(ujung).addScaledVector(dirP, 0.014); pena.quaternion.setFromUnitVectors(v3(0, 1, 0), dirP); }
    muka(k, mode === "pegang" ? "kalem" : "tegas"); k.lihat(halKanan(0, 0));
  }

  // ---------------- TUTUP HIDUNG (lapis) ----------------
  function tutupHidung(k, s, w) {
    if (!(w > 0.01)) return; const hd = hidung(k), sx = s === "L" ? 1 : -1;
    tel(k, s, hd.clone().add(GS(k, 0, -0.005, 0.02)), AK(k, -sx * 0.2, 0.75, 0.6), AK(k, sx * 1, 0, -0.15), RL(k, sx * 0.8, 0.6, 0.3), w, "cubit", 0.035);
  }

  // ---------------- KERUMUNAN: MUNDUR SEREMPAK ----------------
  // o: { asal, arah, t0, jauh (m), tangan "R"|"L"|null (tutup hidung), muka }
  function mundur(k, t, u, o) {
    const x = u - (o.t0 || 0), m = seg(x, 0, 0.35), lang = Math.sin(P * cl(x / 0.35, 0, 1)), jauh = o.jauh == null ? 0.4 : o.jauh, arah = o.arah || 0;
    const asal = [o.asal[0] - Math.sin(arah) * jauh * m, o.asal[1] - Math.cos(arah) * jauh * m];
    diam(k, t, { asal, arah }); k.root.position.y += 0.03 * lang; condong(k, -0.16 * m, 0, 0); k.J.kepala.rotation.x -= 0.15 * m;
    if (o.tangan) tutupHidung(k, o.tangan, seg(x, 0.1, 0.4));
    muka(k, "datar", o.muka || "jijik", seg(x, 0, 0.2)); if (o.lihat) k.lihat(o.lihat);
  }

  // ---------------- MENUANG AIR DARI JERIKEN ----------------
  // jeriken diangkat ke atas o.mulut lalu dimiringkan. -> { cucur: titik mulut jeriken, w: kuat aliran }
  function tuang(k, t, u, j, o) {
    diam(k, t, o); const y = pinggul(k), an = seg(u, 0, 0.6), mi = seg(u, 0.6, 1.0) * (1 - seg(u, o.tAkhir || 3.0, (o.tAkhir || 3.0) + 0.4));
    condong(k, 0.12 * an, 0, 0);
    j.visible = true; j.quaternion.copy(k.root.quaternion); j.rotateZ(-1.45 * mi); j.position.set(0, 0, 0); j.updateMatrixWorld(true);
    const cuc0 = j.localToWorld(v3(0.06, 0.34, 0)), awal = RL(k, -0.12, y + 0.12, 0.3), tuju = o.mulut.clone().add(v3(-0.16 * an, 0.05, 0.03)).sub(cuc0);
    j.position.copy(awal.lerp(tuju, an)); j.updateMatrixWorld(true);
    const gp = j.localToWorld(v3(-0.04, 0.33, 0)), bawah = j.localToWorld(v3(-0.1, 0.06, 0.0));
    tel(k, "R", gp, j.localToWorld(v3(0, 0, 1)).sub(j.localToWorld(v3(0, 0, 0))).normalize(), j.localToWorld(v3(0, 1, 0)).sub(j.localToWorld(v3(0, 0, 0))).normalize(), kutubR(k), 1, "genggam", 0.05);
    tel(k, "L", bawah, j.localToWorld(v3(0, -1, 0)).sub(j.localToWorld(v3(0, 0, 0))).normalize(), j.localToWorld(v3(1, 0, 0)).sub(j.localToWorld(v3(0, 0, 0))).normalize(), kutubL(k), 1, "buka", 0.05);
    muka(k, "fokus"); k.lihat(o.mulut);
    return { cucur: j.localToWorld(v3(0.06, 0.34, 0)), w: seg(u, 0.85, 1.05) * (1 - seg(u, o.tAkhir || 3.0, (o.tAkhir || 3.0) + 0.3)) };
  }

  // ---------------- CEMPLUNG TELUR PELAN ----------------
  // o: { asal, arah, atas: V titik di atas air (lepas), dasar: y dasar, airY, tLepas }
  function cemplung(k, t, u, e, o) {
    // tangan selalu DI ATAS bibir kaca (o.bibirY) saat berpindah, turun/naik tegak lurus di dalam akuarium -> tak menembus kaca/meja.
    // o.target { p, q } (opsional): pose akhir telur di dasar (dunia) agar serah-terima ke telur isi akuarium mulus.
    diam(k, t, o); const y = pinggul(k), tl = o.tLepas || 0.9, by = (o.bibirY || o.atas.y + 0.12) + 0.05;
    const geser = seg(u, 0, tl * 0.4), turun = seg(u, tl * 0.4, tl), naik = seg(u, tl + 0.08, tl + 0.38), balik = seg(u, tl + 0.38, tl + 0.62), rest = seg(u, tl + 0.62, tl + 1.0);
    const H1 = v3(o.atas.x, by, o.atas.z), H0 = o.pegang ? o.pegang.clone() : H1.clone().add(GS(k, -0.1, -0.01, -0.08)), R0 = RL(k, -(bahuX(k) + 0.05), y - 0.02, 0.04);
    let p = H0.clone().lerp(H1, geser).lerp(o.atas.clone().add(v3(0, 0.03, 0)), turun).lerp(H1, naik).lerp(H0, balik).lerp(R0, rest);
    const cd = 0.18 * Math.max(geser, 1 - balik) * (1 - rest);
    condong(k, cd, 0, 0); k.J.kepala.rotation.x += 0.2 * cd / 0.18;
    tel(k, "R", p, v3(0, -1, 0).add(AK(k, 0, 0, 0.3)).normalize(), AK(k, 0.2, 0, 1), kutubR(k), 1, u < tl ? "cubit" : "buka", 0.02);
    e.visible = true;
    if (u < tl) { e.position.copy(p).add(v3(0, -0.035, 0)); e.rotation.set(0, 0.3, 0.2); }
    else { const s = cl((u - tl) / (o.tTenggelam || 1.1), 0, 1), q = ss(s), a0 = o.atas.clone().add(v3(0, -0.005, 0));
      if (o.target) { e.position.copy(a0).lerp(o.target.p, q); e.position.y = lerp(a0.y, o.target.p.y, q); e.position.x += 0.004 * Math.sin(s * 9) * (1 - s);
        const q0 = new e.quaternion.constructor().setFromEuler(new e.rotation.constructor(0, 0.3, 0.2)); e.quaternion.copy(q0).slerp(o.target.q, ss(Math.min(1, s * 1.3))); }
      else { e.position.copy(o.atas); e.position.y = lerp(o.atas.y - 0.035, o.dasar + PT.JARI, q); e.position.x += 0.004 * Math.sin(s * 9); e.rotation.set(0, 0.3, lerp(0.2, P / 2 + 0.06, ss(s * 1.3))); } }
    k.tangan("L", "santai"); muka(k, "datar"); k.lihat(u < tl + 0.9 ? o.atas : o.lihatAkhir || o.atas);
    return { mendarat: u >= tl + (o.tTenggelam || 1.1) };
  }

  // ---------------- KUSNO: KETAWA → TUMPAH SETRAY ----------------
  // 0–1,2 ketawa remeh (badan terlempar sedikit) · 1,3–2,0 tray diangkat ke atas o.mulut · 2,0–2,5 dimiringkan (telur tumpah) · balik
  function celup(k, t, u, tray, o) {
    diam(k, t, o); const y = pinggul(k), kt = seg(u, 0, 0.2) * (1 - seg(u, 1.1, 1.4)), an = seg(u, 1.3, 2.0), mi = seg(u, 2.0, 2.4), bl = seg(u, 2.9, 3.3);
    condong(k, -0.12 * kt + 0.03 * Math.sin(u * 20) * kt + 0.15 * an, 0, 0); k.J.kepala.rotation.x -= 0.2 * kt;
    const rest = RL(k, 0, y + 0.1, 0.3), c = rest.clone().lerp(o.mulut.clone().add(v3(0, 0.12, 0)), an).lerp(rest, bl);
    tray.visible = true; tray.position.copy(c); tray.quaternion.copy(k.root.quaternion); tray.rotateX(1.1 * mi * (1 - bl)); tray.updateMatrixWorld(true);
    const L = 0.17;
    tel(k, "L", tray.localToWorld(v3(L, 0.0, 0)), AK(k, 0, -0.3, 1), AK(k, -1, 0, 0), RL(k, 0.8, 0.5, -0.3), seg(u, 1.1, 1.35), "genggam", 0.05);
    tel(k, "R", tray.localToWorld(v3(-L, 0.0, 0)), AK(k, 0, -0.3, 1), AK(k, 1, 0, 0), RL(k, -0.8, 0.5, -0.3), seg(u, 1.1, 1.35), "genggam", 0.05);
    bicara(k, u, o.tBicara ? o.tBicara[0] : 0.25, o.tBicara ? o.tBicara[1] : 1.2, 1.5);
    if (u < 1.2) muka(k, "ketawa"); else muka(k, "ketawa", "remeh", seg(u, 1.2, 1.5)); k.lihat(u < 1.2 ? o.lihat || o.mulut : o.mulut);
    return { tumpah: mi > 0.6 && bl < 0.2 };
  }

  // ---------------- KUSNO: AMBIL TELUR NGAMBANG → KETUK 2× DI BIBIR KACA ----------------
  // o: { asal, arah, ambil: V, bibir: V (titik di bibir kaca), ketuk: [u1,u2] } -> { retak: u>=u2, getar }
  function ketuk(k, t, u, e, o) {
    diam(k, t, o); const y = pinggul(k), kt = o.ketuk || [1.15, 1.55], ra = seg(u, 0, 0.45), an = seg(u, 0.5, 0.95);
    condong(k, 0.14, 0, 0); k.J.kepala.rotation.x += 0.18;
    let tarik = 1; kt.forEach((tk) => { const d = u - tk; if (d > -0.18 && d < 0.14) tarik = Math.min(tarik, d < 0 ? 1 - ss((d + 0.18) / 0.18) : ss(d / 0.14)); });
    const siap = seg(u, 0.95, 1.0), rest = RL(k, -0.15, y + 0.3, 0.28);
    const tujuan = o.bibir.clone().add(v3(0, 0.03 + 0.07 * tarik * siap + 0.07 * (1 - siap), 0)), cium = seg(u, 2.0, 2.3);
    let p = rest.clone().lerp(o.ambil.clone().add(v3(0, 0.035, 0)), ra); p = p.lerp(tujuan, an);
    tel(k, "R", p.clone().add(v3(0, 0.02, 0)), v3(0, -1, 0).add(AK(k, 0, 0, 0.3)).normalize(), AK(k, 0.2, 0, 1), kutubR(k), 1, ra > 0.6 ? "cubit" : "buka", 0.02);
    e.visible = true;
    if (u < 0.45) { e.position.copy(o.ambil); e.rotation.set(0.25, 0.4, 0.35); } else { e.position.copy(p).add(v3(0, -0.012, 0)); e.rotation.set(0.15, 0, 0.75); }
    condong(k, -0.2 * cium, 0, 0);
    if (u < kt[1]) muka(k, "remeh", "fokus", seg(u, 0.3, 0.8)); else if (u < 2.0) muka(k, "fokus", "kaget", seg(u, kt[1], kt[1] + 0.15)); else muka(k, "kaget", "jijik", cium);
    k.tangan("L", "santai"); k.lihat(e.position);
    let g = 0; kt.forEach((tk) => (g = Math.max(g, pulsa(u, tk + 0.02, 0.08))));
    return { retak: u >= kt[1], getar: g, telur: e.position.clone() };
  }

  // ---------------- KUSNO: PROTES "LHO, KAN TENGGELAM!" ----------------
  function protes(k, t, u, o) {
    k.root.visible = true; GerakLucu.tunjuk(k, t, u, { asal: o.asal, arah: o.arah || 0, ke: o.ke, s: "R" });
    k.tangan("L", "santai", "buka", 0.6); bicara(k, u, o.tBicara ? o.tBicara[0] : 0.15, o.tBicara ? o.tBicara[1] : 1.1, 1.6);
    muka(k, "ngotot"); k.lihat(o.lihat || o.ke);
  }

  // ---------------- KUSNO: LAP KERINGAT, CANGGUNG ----------------
  function lapKeringat(k, t, u, o) {
    diam(k, t, o); const w = seg(u, 0.1, 0.45) * (1 - seg(u, o.tAkhir || 2.2, (o.tAkhir || 2.2) + 0.35)), gs = Math.sin((u - 0.45) * 7) * seg(u, 0.45, 0.6);
    k.J.kepala.rotation.x += 0.05; k.J.kepala.rotation.z -= 0.08; k.root.updateMatrixWorld(true);
    k.J.tengkorak.updateWorldMatrix(true, false); const R0 = k.U.kepalaR, hp = k.posisi("kepala"), dagu = hp.y - R0 * 1.02;   // lengan pendek tak sampai dahi -> tarik-tarik kerah/handuk leher (canggung), tangan di bawah dagu
    const tarik = 0.025 * Math.max(0, Math.sin((u - 0.45) * 9)) * seg(u, 0.45, 0.6), kerah = v3(hp.x, hp.y - 0.04, hp.z).add(GS(k, -0.07, 0, R0 * 0.62 + tarik));
    tel(k, "R", kerah, AK(k, 0.35, 0.9, 0), AK(k, 0, 0, 1).negate(), RL(k, -0.7, 0.45, 0.35), w, "cubit", 0.03);
    k.tangan("L", "santai"); bicara(k, u, o.tBicara ? o.tBicara[0] : 0.6, o.tBicara ? o.tBicara[1] : 2.4, 1.0);
    muka(k, "canggung"); if (o.ke) k.lihat(o.ke);
  }

  // ---------------- BAGAS: MENYODORKAN AKUARIUM ----------------
  // o: { asal, arah, dari: V (pusat alas akuarium di meja), jarak, lebar, tinggiPegang }
  function sodor(k, t, u, aq, o) {
    diam(k, t, o); const d = seg(u, 0.2, 0.85), w = seg(u, 0, 0.2) * (1 - seg(u, 1.1, 1.4));
    condong(k, 0.2 * w + 0.08 * d * w, 0, 0); k.J.kepala.rotation.x += 0.12;
    const c = o.dari.clone().add(GS(k, 0, 0, (o.jarak || 0.22) * d)); aq.position.copy(c); aq.quaternion.copy(k.root.quaternion); aq.updateMatrixWorld(true);
    const L = (o.lebar || 0.62) / 2 + 0.012, h = o.tinggiPegang || 0.2;
    tel(k, "L", c.clone().add(GS(k, L, h, -0.04)), v3(0, -0.5, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, -1, 0, 0), RL(k, 0.8, 0.5, -0.3), w, "buka", 0.05);
    tel(k, "R", c.clone().add(GS(k, -L, h, -0.04)), v3(0, -0.5, 0).add(AK(k, 0, 0, 1)).normalize(), AK(k, 1, 0, 0), RL(k, -0.8, 0.5, -0.3), w, "buka", 0.05);
    muka(k, "datar"); if (o.ke) k.lihat(o.ke);
  }

  // ---------------- TELUR REBAH PELAN-PELAN BERDIRI ----------------
  function telurBerdiri(e, u, o) {
    o = o || {}; const s = e.scale.y, q = ss(cl((u - (o.t0 || 0)) / (o.dur || 2.2), 0, 1)), goy = 0.06 * Math.sin(u * 3) * (1 - q) * q * 4;
    e.rotation.set(goy, o.yaw || 0, lerp(P / 2 + 0.06, 0.08, q)); e.position.y = (o.dasar || 0) + lerp(PT.JARI, PT.TINGGI / 2, q) * s;
  }

  window.GerakTelur = { EX, muka, RL, AK, GS, seg, ss, lerp, v3, pulsa, pegas, bicara, tel, tempel, diam, hidung, mulut, condong,
    geleng, lempar, nyamber, timang, susun, bisik, jalanBawa, letakkan, tarikTerpal, tadah, cium, buku, tutupHidung, mundur, tuang, cemplung, celup, ketuk, protes, lapKeringat, sodor, telurBerdiri };
})();
