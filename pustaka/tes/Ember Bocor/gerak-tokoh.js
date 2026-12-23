/* EMBER BOCOR — LAB GERAK TOKOH, waktu = waktu VO asli (lip-sync + aksi jatuh di kata kunci).
   Bagian: RT meledek (+Darto menahan tawa) · Joni "kurang cepat" · Joni "ganti ember" · pegal & ngos-ngosan · Nenek "embermu bocor"
           Joni sadar · lembur & sampingan · menyeruput kopi · angkat bahu "sepele" · Nenek menyodorkan selotip · Joni menambal · dompet bocor */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 86;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.25)) * (1 - ss((t - b) / (r || 0.25)));
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const T = { joni: Rig3D.buat("joni"), rt: Rig3D.buat("pak_rt"), darto: Rig3D.buat("pak_darto"), nenek: Rig3D.buat("nenek") };
  const SEK = {}; for (const n in T) { scene.add(T[n].root); SEK[n] = Sekunder.buat(T[n]); }
  // properti
  const ember = Properti.ember({ tambalan: ["KOPI", "ONGKIR", "LANGGANAN"], lubang: 3 }); scene.add(ember);
  const jumbo = Properti.ember({ jumbo: true, label: "JUMBO", labelArah: -P / 2, lubang: 8 }); scene.add(jumbo);
  const selotip = Properti.selotip(); scene.add(selotip);
  const dompet = Properti.dompet(); scene.add(dompet);
  const koin = [0, 1, 2].map(() => { const k = Properti.koin(); scene.add(k); return k; });
  const kursi = Properti.kursi({ tinggi: 0.45 }); scene.add(kursi);
  const meja = Properti.meja({ lebar: 0.9, dalam: 0.5 }); scene.add(meja);
  const laptop = Properti.laptop({ buka: 0.3 }); scene.add(laptop);
  const kopi = Properti.gelasKopi(); scene.add(kopi);
  const hp = Properti.hp({ layar: { judul: "Pesanan baru!", isi: "1x Keripik pedas\nRp 15.000", warna: "#2aa86a" } }); scene.add(hp);

  // dialog (waktu dari vo/kata.json): 1 Pak RT, 2 Joni, 3 Nenek
  const BARIS = [
    { t0: 6.86, t1: 10.62, teks: "Jon, kamu ngisi gentong apa nyiram jalan?", siapa: 1 },
    { t0: 10.98, t1: 13.48, teks: "Saya kurang cepat, Pak. Harus lebih rajin.", siapa: 2 },
    { t0: 23.18, t1: 25.6, teks: "Ya sudah, saya ganti ember yang lebih besar.", siapa: 2 },
    { t0: 33.18, t1: 37.94, teks: "Jon, kamu bukan kurang air. Embermu yang bocor.", siapa: 3 },
    { t0: 67.9, t1: 69.64, teks: "Tambal dulu lubangnya, Jon.", siapa: 3 },
    { t0: 70.14, t1: 72.84, teks: "Baru ember sebesar apa pun ada gunanya.", siapa: 3 }
  ];
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_EMBER });
  const SIAPA = { rt: 1, joni: 2, nenek: 3 };

  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(new V(x, y, z)); };
  const tinggiPinggul = (k) => k.posisi("pinggul").y;
  // tangan di pinggang (s = "L"/"R" atau keduanya)
  function pinggang(k, sisi, w) { const hy = tinggiPinggul(k); for (const s of sisi) { const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(lok(k, sx * 0.2, hy + 0.07, 0.02), w), lok(k, sx * 0.7, hy + 0.35, -0.45)); k.tangan(s, "santai", "kepal", 0.6 * w); } }
  function raih(k, s, target, w, pose, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, w), pole || lok(k, sx * 0.8, tinggiPinggul(k), -0.5)); k.tangan(s, "santai", pose || "buka", w); }
  function bicara(k, t) { const v = ls.visem(t, SIAPA[k === T.joni ? "joni" : k === T.rt ? "rt" : k === T.nenek ? "nenek" : "x"]); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; return v; }
  const sembunyi = (k) => { k.root.position.set(0, -50, 0); };

  // ---------------- bagian ----------------
  const B = [
    { n: "Pak RT meledek · Pak Darto menahan tawa", t0: 6.3, t1: 10.8, aktor: ["rt", "darto"], cam: [[0.55, 1.25, 2.3], [0.2, 1.05, 0], 42],
      f(t) {
        const rt = T.rt, d = T.darto;
        Gerak.jalanBerhenti(rt, t - 6.3, { asal: [0.2, -0.9], tBerhenti: 0.45 });
        const tg = ss((t - 7.1) / 0.4), tunjuk = jendela(t, 9.6, 10.75, 0.2);
        pinggang(rt, tunjuk > 0.01 ? ["L"] : ["L", "R"], tg);
        if (tunjuk > 0.01) { raih(rt, "R", lok(rt, -0.55, 0.55, 0.45), tunjuk, "tunjuk"); }
        Gerak.menoleh(rt, t, [{ t0: 6.3, yaw: 0.3 }, { t0: 7.0, yaw: 0, pitch: 0.05 }, { t0: 9.7, yaw: -0.5, pitch: 0.25 }, { t0: 10.3, yaw: 0, pitch: 0 }]);
        rt.J.kepala.rotation.z += 0.08 * tg;  // kepala miring meledek
        bicara(rt, t); rt.setEkspresiLangsung(t < 7.0 ? "kalem" : t < 9.6 ? "licik" : "senang");
        // Pak Darto di belakang (kecil): menutup mulut, bahu terguncang
        Gerak.diam(d, t, { asal: [-0.9, -1.6], arah: 0.35 });
        const tawa = ss((t - 9.9) / 0.2), gun = Math.abs(Math.sin(t * 18)) * tawa;
        raih(d, "R", lok(d, -0.02, d.posisi("kepala").y - 0.12, 0.3), ss((t - 7.4) / 0.4), "buka");
        d.J.dada.rotation.x += 0.05 + gun * 0.06; d.J.bahuL.position.y += gun * 0.015; d.J.bahuR.position.y += gun * 0.015;
        d.setEkspresiLangsung("senang"); d.st.kedipManual = 0.75 * tawa;
      } },
    { n: "Joni: \"Saya kurang cepat, Pak. Harus lebih rajin.\"", t0: 10.8, t1: 13.9, aktor: ["joni", "rt"], cam: [[-0.35, 1.15, 2.1], [0.05, 1.0, 0], 42],
      f(t) {
        const j = T.joni; Gerak.diam(j, t, { asal: [0, 0], arah: 0.25 });
        const smg = ss((t - 12.85) / 0.18);   // kepal di "rajin"
        raih(j, "L", lok(j, 0.12, 0.95, 0.25), ss((t - 11.0) / 0.35) * (1 - smg), "buka");   // tangan menjelaskan
        for (const s of ["L", "R"]) { if (smg > 0) raih(j, s, lok(j, (s === "L" ? 1 : -1) * 0.2, 1.05 + 0.05 * Math.sin(t * 20) * smg, 0.2), smg, "kepal"); }
        j.J.dada.rotation.x -= 0.08 * smg; bicara(j, t); j.setEkspresiLangsung(t < 12.85 ? "curiga" : "marah");
        Gerak.menoleh(j, t, [{ t0: 10.8, yaw: -0.5 }, { t0: 12.7, yaw: 0, pitch: -0.05 }]);
        const rt = T.rt; Gerak.diam(rt, t, { asal: [-0.85, -0.35], arah: 0.9 }); pinggang(rt, ["L", "R"], 1); rt.setEkspresiLangsung("curiga");
      } },
    { n: "Joni: \"saya ganti ember yang lebih besar\" (menunjuk ember jumbo)", t0: 23.0, t1: 25.7, aktor: ["joni"], cam: [[0.1, 1.2, 2.3], [-0.25, 1.05, 0], 40],
      f(t) {
        const j = T.joni; Gerak.diam(j, t, { asal: [0, 0], arah: 0 });
        jumbo.userData.gantung(new V(-0.75, 1.45, -0.25), Math.sin(t * 2) * 0.03, P / 2, 0); jumbo.userData.setAir(0);
        const tj = ss((t - 24.2) / 0.3);
        raih(j, "R", lok(j, -0.6, 1.25, 0.15), tj, "tunjuk", lok(j, -0.8, 0.6, -0.4));
        raih(j, "L", lok(j, 0.15, 0.92, 0.22), ss((t - 23.2) / 0.3) * (1 - tj * 0.5), "buka");
        Gerak.menoleh(j, t, [{ t0: 23.0, yaw: 0 }, { t0: 24.3, yaw: -0.7, pitch: -0.15 }, { t0: 25.1, yaw: 0, pitch: 0 }]);
        bicara(j, t); j.setEkspresiLangsung(t < 24.3 ? "curiga" : "senang");
      } },
    { n: "Pegal (pijat bahu) → ngos-ngosan (tangan di lutut)", t0: 27.2, t1: 30.5, aktor: ["joni"], cam: [[1.7, 0.85, 0.9], [0, 0.7, 0], 38],
      f(t) {
        const j = T.joni; const bung = ss((t - 28.9) / 0.4), nps = Math.sin(t * 9) * bung;
        const Sd = Gerak.keadaanDiam(t, { lebarDiam: 0.13 });
        Sd.pose.perut = [Sd.pose.perut[0] + 0.55 * bung + nps * 0.04, Sd.pose.perut[1], Sd.pose.perut[2]]; Sd.pose.pinggulP = [0, Sd.pose.pinggulP[1] - 0.06 * bung, 0];
        Sd.pose.kepala = [Sd.pose.kepala[0] - 0.4 * bung, 0, 0];
        Gerak.terapkan(j, Sd, { asal: [0, 0], arah: 0.45 });
        const pijat = ss((t - 27.4) / 0.3) * (1 - bung);
        if (pijat > 0) { const b = j.posisi("bahuR"); raih(j, "L", b.add(new V(0, 0.04 + Math.sin(t * 14) * 0.015, 0.05)), pijat, "cubit", lok(j, 0.4, 0.6, 0.6)); j.J.kepala.rotation.z += 0.2 * pijat; j.J.bahuR.position.y += 0.02 * pijat; }
        if (bung > 0) for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(j, s, lok(j, sx * 0.12, 0.4, 0.2), bung, "buka", lok(j, sx * 0.8, 0.8, -0.2)); }
        j.J.dada.rotation.x += nps * 0.05; j.st.mulutTambah = 0.35 * bung * (0.6 + 0.4 * nps);
        j.setEkspresiLangsung(t < 28.9 ? "sakit" : "sedih");
      } },
    { n: "Nenek: \"Jon, kamu bukan kurang air. Embermu yang bocor.\"", t0: 32.6, t1: 38.2, aktor: ["nenek", "joni"], cam: [[0.25, 1.2, 2.9], [0, 0.85, 0], 40],
      f(t) {
        const n = T.nenek; Gerak.jalanBerhenti(n, t - 32.6, { gaya: "lesu", asal: [0.35, -0.8], arah: -0.25, tBerhenti: 0.6 });
        const tunjuk = jendela(t, 36.3, 38.1, 0.25);
        raih(n, "L", lok(n, 0.12, 0.85, 0.22), ss((t - 33.6) / 0.4) * (1 - tunjuk), "buka");
        raih(n, "R", ember.position.clone().add(new V(0.05, 0.18, 0)), tunjuk, "tunjuk", lok(n, -0.8, 0.5, -0.3));
        n.J.perut.rotation.x += 0.2 * tunjuk; n.J.kepala.rotation.x += 0.15 * tunjuk;
        Gerak.menoleh(n, t, [{ t0: 32.6, yaw: 0 }, { t0: 33.1, yaw: 0.55 }, { t0: 36.3, yaw: 0.3, pitch: 0.35 }, { t0: 37.6, yaw: 0.55, pitch: 0 }]);
        bicara(n, t); n.setEkspresiLangsung("kalem");
        const j = T.joni; Gerak.diam(j, t, { asal: [-0.5, 0.05], arah: 0.9 }); j.setEkspresiLangsung(t < 37.3 ? "curiga" : "kaget");
        Gerak.menoleh(j, t, [{ t0: 32.6, yaw: -0.4 }, { t0: 36.4, yaw: -0.2, pitch: 0.4 }]);
        ember.position.set(0.0, 0, 0.45); ember.rotation.set(0, 0.4, 0); ember.userData.setAir(0);
      } },
    { n: "Joni sadar (take kaget → tepuk jidat)", t0: 38.2, t1: 40.6, aktor: ["joni"], cam: [[0.3, 1.2, 1.6], [0, 1.1, 0], 45],
      f(t) {
        const j = T.joni; Gerak.kaget(j, t, 38.95, { gemetar: 0 }); const jidat = ss((t - 39.6) / 0.25);
        if (jidat > 0) { raih(j, "R", j.posisi("kepala").add(new V(-0.02, 0.2, 0.36)), jidat, "buka", lok(j, -0.9, 1.0, 0)); j.J.kepala.rotation.x -= 0.12 * jidat; }
        j.setEkspresiLangsung(t < 38.95 ? "curiga" : t < 39.6 ? "kaget" : "sedih");
      } },
    { n: "Lembur (mengetik) → sampingan (cek HP)", t0: 49.4, t1: 52.0, aktor: ["joni"], cam: [[0.55, 1.15, -1.55], [0, 0.85, 0.1], 38],
      f(t) {
        const j = T.joni; kursi.position.set(0, 0, 0.25); kursi.rotation.y = P; meja.position.set(0, 0, -0.42); laptop.position.set(0, meja.userData.atas, -0.38); laptop.updateMatrixWorld(true);
        Gerak.duduk(j, t, { kursi: [0, 0.25], arah: P, dudukY: 0.45, tDuduk: 40 });
        const hpW = ss((t - 50.6) / 0.3), ketik = 1 - hpW;
        for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; const ph = Math.max(0, Math.sin(t * 26 + (sx > 0 ? 0 : 1.7))); raih(j, s, laptop.localToWorld(new V(sx * 0.07, 0.03 + ph * 0.02, 0.0)), ketik, "santai", lok(j, sx * 0.6, 0.6, -0.3)); }
        if (hpW > 0) { const hpPos = lok(j, -0.05, 1.0, 0.3); hp.position.copy(hpPos); hp.lookAt(j.posisi("kepala")); raih(j, "R", hpPos.clone().add(new V(0, -0.06, 0)), hpW, "genggam", lok(j, -0.6, 0.6, -0.3)); hp.visible = true; } else hp.visible = false;
        j.lihat(hpW > 0.5 ? hp.position.clone() : laptop.localToWorld(new V(0, 0.1, -0.05)));
        j.setEkspresiLangsung(hpW > 0.5 ? "senang" : "datar"); j.st.kedipManual = hpW > 0.5 ? null : 0.35;
      } },
    { n: "Menyeruput kopi 25.000", t0: 56.5, t1: 59.0, aktor: ["joni"], cam: [[0.25, 1.05, 1.6], [0, 0.95, 0], 40],
      f(t) {
        const j = T.joni; kursi.position.set(0, 0, -0.27); kursi.rotation.y = 0; Gerak.duduk(j, t, { kursi: [0, -0.27], arah: 0, dudukY: 0.45, tDuduk: 40 });
        const angkat = ss((t - 56.8) / 0.4), seruput = jendela(t, 57.3, 58.6, 0.2);
        const mulut = j.posisi("kepala").add(new V(-0.02, 0.06, 0.26)), meja0 = lok(j, -0.18, 0.62, 0.35);
        const pg = meja0.clone().lerp(mulut.clone().add(new V(0, -0.2, 0.04)), angkat);
        kopi.position.copy(pg).add(new V(0, -0.06, 0)); kopi.rotation.set(-0.25 * seruput, 0, 0.1 * seruput);
        raih(j, "R", pg.clone().add(new V(-0.02, 0, -0.03)), Math.max(angkat, 0.001), "genggam", lok(j, -0.6, 0.6, -0.3));
        j.st.mulutTambah = 0; j.setEkspresiLangsung(seruput > 0.5 ? "senang" : "kalem"); j.st.kedipManual = seruput > 0.5 ? 0.85 : null;
      } },
    { n: "Angkat bahu \"kelihatannya sepele\"", t0: 62.0, t1: 63.7, aktor: ["joni"], cam: [[0.3, 1.15, 2.0], [0, 1.0, 0], 40],
      f(t) {
        const j = T.joni; Gerak.diam(j, t, { asal: [0, 0] }); const a = jendela(t, 62.55, 63.5, 0.18);
        j.J.bahuL.position.y += 0.05 * a; j.J.bahuR.position.y += 0.05 * a; j.J.kepala.rotation.z += 0.15 * a;
        for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(j, s, lok(j, sx * 0.34, 0.9, 0.18), a, "buka", lok(j, sx * 0.4, 0.4, -0.5)); }
        j.setEkspresiLangsung(a > 0.3 ? "senang" : "kalem");
      } },
    { n: "Nenek menyodorkan selotip: \"Tambal dulu lubangnya, Jon…\"", t0: 67.6, t1: 73.2, aktor: ["nenek", "joni"], cam: [[0.15, 1.15, 2.3], [0, 0.95, 0], 38],
      f(t) {
        const n = T.nenek, j = T.joni; Gerak.diam(n, t, { asal: [0.45, 0], arah: -0.6 }); Gerak.diam(j, t, { asal: [-0.45, 0.05], arah: 0.6 });
        const sodor = ss((t - 67.9) / 0.45), terima = ss((t - 69.5) / 0.35);
        const tengah = new V(0, 0.92, 0.18);
        const posSel = lok(n, -0.05, 0.9, 0.18).lerp(tengah, sodor).lerp(lok(j, 0.05, 0.85, 0.22), terima);
        selotip.position.copy(posSel).add(new V(0, -0.016, 0)); selotip.rotation.set(P / 2, 0, 0);
        raih(n, "R", posSel, sodor * (1 - terima), "genggam", lok(n, -0.7, 0.6, -0.3));
        raih(n, "L", lok(n, 0.1, 0.8, 0.2), ss((t - 70.2) / 0.4), "buka");   // gestur lembut saat kalimat kedua
        raih(j, "L", posSel.clone().add(new V(-0.04, 0, 0)), ss((t - 69.2) / 0.4), "genggam", lok(j, 0.7, 0.6, -0.3));
        Gerak.menoleh(n, t, [{ t0: 67.6, yaw: 0 }, { t0: 70.9, yaw: 0, pitch: 0.12 }, { t0: 71.4, yaw: 0, pitch: -0.05 }]);   // mengangguk
        bicara(n, t); n.setEkspresiLangsung(t < 70.1 ? "kalem" : "senang"); j.setEkspresiLangsung(t < 69.5 ? "sedih" : "kalem");
      } },
    { n: "Joni menambal ember (KOPI · ONGKIR · LANGGANAN) — pelan-pelan", t0: 73.1, t1: 77.0, aktor: ["joni"], cam: [[-0.95, 1.05, 1.55], [0.0, 0.8, 0.25], 40],
      f(t) {
        const j = T.joni; Gerak.diam(j, t, { asal: [0, -0.1] }); meja.position.set(0, 0, 0.45); ember.position.set(0.05, meja.userData.atas, 0.4); ember.rotation.set(0, -0.9, 0); ember.updateMatrixWorld(true); ember.userData.setAir(0);
        const TT = [73.8, 74.45, 75.55]; const i = TT.filter((x) => t >= x - 0.35).length - 1;
        const lub = ember.userData.lubang[Math.max(0, i)], nW = lub.n.clone().applyQuaternion(ember.quaternion), tgt = ember.localToWorld(lub.p.clone()).addScaledVector(nW, 0.02);
        const tekan = i >= 0 ? jendela(t, TT[i] - 0.3, TT[i] + (i === 2 ? 0.8 : 0.25), 0.12) : 0;
        raih(j, "R", tgt.clone().addScaledVector(nW, 0.04 * (1 - tekan)), ss((t - 73.3) / 0.35), "tunjuk", lok(j, -0.7, 0.5, -0.1));
        raih(j, "L", ember.localToWorld(new V(0, 0.22, -0.14)), ss((t - 73.2) / 0.35), "genggam", lok(j, 0.6, 0.6, -0.3));
        j.J.perut.rotation.x += 0.25; j.J.kepala.rotation.x += 0.2; j.lihat(tgt);
        TT.forEach((x, k) => ember.userData.tambal(k, ss((t - x) / (k === 2 ? 0.5 : 0.18))));
        j.setEkspresiLangsung(t < 75.4 ? "curiga" : "kalem");
      } },
    { n: "Penutup: \"cek dulu embermu… Bocornya di mana?\" (dompet, koin jatuh)", t0: 80.0, t1: 86.0, aktor: ["joni"], cam: [[0.15, 1.05, 1.6], [0, 0.95, 0], 42],
      f(t) {
        const j = T.joni; kursi.position.set(0, 0, -0.27); kursi.rotation.y = 0; Gerak.duduk(j, t, { kursi: [0, -0.27], arah: 0, dudukY: 0.45, tDuduk: 40 });
        const angkat = ss((t - 82.6) / 0.4), buka = ss((t - 83.7) / 0.3);
        const pos = lok(j, -0.12, 0.6, 0.3).lerp(lok(j, -0.05, 1.0, 0.38), angkat);
        dompet.position.copy(pos); dompet.rotation.set(0, 0, 0); dompet.userData.buka(buka); dompet.updateMatrixWorld(true);
        raih(j, "R", pos.clone().add(new V(0.02, 0.03, -0.01)), Math.max(0.001, ss((t - 80.3) / 0.3)), "genggam", lok(j, -0.6, 0.6, -0.3));
        if (buka > 0) raih(j, "L", dompet.localToWorld(new V(-0.1, 0.05, 0.02)), buka, "genggam", lok(j, 0.6, 0.6, -0.3));
        koin.forEach((k, i) => { const s = t - (84.75 + i * 0.22); k.visible = s >= 0; if (s >= 0) { const l = dompet.localToWorld(dompet.userData.lubang.clone()); k.position.set(l.x + i * 0.01, Math.max(0, l.y - 4.9 * s * s), l.z); k.rotation.set(s * 9, 0, s * 6); } });
        j.setEkspresiLangsung(t < 82.6 ? "senang" : t < 84.9 ? "licik" : "datar"); if (t > 82.6) j.lihat(camera.position.clone());
        j.st.kedipManual = null;
      } }
  ];

  // tombol lompat ke tiap bagian
  const lp = document.getElementById("lompat"); B.forEach((b, i) => { const x = document.createElement("button"); x.textContent = i + 1; x.title = b.n; x.onclick = () => lompat(b.t0); lp.appendChild(x); });
  const bagian = (t) => B.find((b) => t >= b.t0 && t < b.t1);
  function poseDi(t) {
    const b = bagian(t); for (const n in T) { const k = T[n]; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; if (!b || !b.aktor.includes(n)) sembunyi(k); }
    for (const o of [ember, jumbo, selotip, dompet, kursi, meja, laptop, kopi, hp, ...koin]) o.visible = false;
    if (!b) return;
    ({ 0: [ember], 1: [], 2: [jumbo], 3: [], 4: [ember], 5: [], 6: [kursi, meja, laptop], 7: [kursi, kopi], 8: [], 9: [selotip], 10: [meja, ember], 11: [kursi, dompet] })[B.indexOf(b)].forEach((o) => (o.visible = true));
    if (B.indexOf(b) === 0) { ember.position.set(-0.6, 0, 0.6); }
    b.f(t);
    for (const n of b.aktor) { const k = T[n]; if (k.root.position.y > -10) Gerak.jagaLantai && n !== "joni" ? 0 : 0; }
  }
  const vo = document.getElementById("vo");
  function update(t) {
    t = cl(t, 0, DUR - 0.001); poseDi(t);
    const b = bagian(t);
    for (const n in T) { if (b && b.aktor.includes(n)) { SEK[n].update(t, (tt) => { if (bagian(tt) === b) poseDi(tt); }); poseDi(t); } T[n].update(t, 1 / 30); }
    if (b) { const k = cl((t - b.t0) / (b.t1 - b.t0), 0, 1), c = b.cam; const cp = new V().fromArray(c[0]).lerp(new V().fromArray(c[1]), 0.12 * ss(k)); camera.position.copy(cp); camera.lookAt(new V().fromArray(c[1])); camera.fov = L(c[2]); }
    else { camera.position.set(0, 1.2, 3); camera.lookAt(0, 0.8, 0); camera.fov = L(40); }
    camera.updateProjectionMatrix(); key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0);
    S.set({ fokus: 2.2, bukaan: 0, dof: 0, mblur: 0 }); S.render(t);
    const br = BARIS.find((x) => t >= x.t0 && t < x.t1);
    document.getElementById("time").textContent = t.toFixed(1) + " · " + (b ? b.n : "(narator — tidak ada gerak tokoh)") + (br ? "  ▸ " + br.teks : "");
  }
  let main = false, tm = 7; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  function lompat(x) { tm = x; seek.value = x; vo.currentTime = x; update(x); }
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => lompat(+seek.value);
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.LabTokoh = { update, render: update, DUR, T, B };
  lompat(8.5);
})();
