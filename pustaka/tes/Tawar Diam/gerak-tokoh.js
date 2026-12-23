/* TAWAR DIAM — LAB GERAK TOKOH, waktu = vo-tawar-jeda.wav (lip-sync + aksi jatuh di kata kunci). Studio netral; kamera & latar final menyusul. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 58.6;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const jendela = (t, a, b, r) => ss((t - a) / (r || 0.25)) * (1 - ss((t - b) / (r || 0.25)));
  const v3 = (x, y, z) => new V(x, y, z);
  const { scene, camera, S, key } = StudioLab(); scene.add(key.target);
  const L = Sinematik.lensa;
  const T = { joni: Rig3D.buat("joni"), darto: Rig3D.buat("pak_darto"), jual: Rig3D.buat("warga_peci"), jual2: Rig3D.buat("warga_pemuda") };
  const SEK = {}, BAHU0 = new Map(); for (const n in T) { scene.add(T[n].root); SEK[n] = Sekunder.buat(T[n]); BAHU0.set(T[n], [T[n].J.bahuL.position.y, T[n].J.bahuR.position.y]); }
  const kacamata = Properti.kacamataHitam(T.joni);
  const wajan = Properti.wajan({ besar: true }), panci = Properti.panci(), gelas = Properti.gelasKopi(), baskom = Properti.baskom({ warna: "#3a8ad8" });
  const kardus = [0, 1, 2].map(() => Properti.kardus({ stiker: false, lebar: 0.5, tinggi: 0.32, dalam: 0.4 }));
  const meja = Properti.meja({ lebar: 1.4, dalam: 0.6, tinggi: 0.78 }), kursi = Properti.kursi({ tinggi: 0.45 });
  [wajan, panci, gelas, baskom, meja, kursi, ...kardus].forEach((o) => scene.add(o));
  const kr = Properti.keringat(scene); let krSet = null, krKepala = null;

  // dialog (waktu dari vo/kata.json): 1 Joni, 2 Pak Darto, 3 Penjual, 4 Penjual 2
  const BARIS = [
    { t0: 0.24, t1: 5.04, teks: "Pak! Enam puluh ribu?! Saya kemarin sembilan puluh lima ribu, itu udah nawar!", siapa: 1 },
    { t0: 5.32, t1: 11.12, teks: "Bang, kurangin dong. Saya langganan, saya ganteng. Nanti saya promosiin.", siapa: 1 },
    { t0: 14.34, t1: 16.12, teks: "Besok saya beli panci. Mau ikut?", siapa: 2 },
    { t0: 16.48, t1: 19.22, teks: "Nggak usah, Pak. Saya lewat aja.", siapa: 1 },
    { t0: 23.02, t1: 23.8, teks: "Berapa, Bang?", siapa: 2 },
    { t0: 24.22, t1: 24.98, teks: "Seratus.", siapa: 3 },
    { t0: 28.01, t1: 29.5, teks: "Ya udah, delapan puluh lima.", siapa: 3 },
    { t0: 31.5, t1: 32.5, teks: "Tujuh puluh lima deh.", siapa: 3 },
    { t0: 34.78, t1: 37.14, teks: "Ya Allah, enam puluh, ambil!", siapa: 3 },
    { t0: 37.74, t1: 39.62, teks: "Dia… nggak ngomong apa-apa?!", siapa: 1 },
    { t0: 40.16, t1: 46.76, teks: "Jon, orang itu nggak tahan sama hening. Kamu diam, dia yang ngisi. Biasanya dengan turunin harga.", siapa: 2 },
    { t0: 47.18, t1: 47.6, teks: "Seratus.", siapa: 4 },
    { t0: 50.1, t1: 51.72, teks: "Ya udah deh, saya bayar seratus!", siapa: 1 },
    { t0: 52.12, t1: 52.6, teks: "Siap.", siapa: 4 }
  ];
  const ls = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_TAWAR });
  const KODE = new Map([[T.joni, 1], [T.darto, 2], [T.jual, 3], [T.jual2, 4]]);
  const bicara = (k, t) => { const v = ls.visem(t, KODE.get(k)); k.st.visem = v; if (v) k.J.kepala.rotation.x += v.energi * 0.06; return v; };
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  function raih(k, s, target, w, pose, pole) { if (w <= 0) return; const sx = s === "L" ? 1 : -1; const rest = k.posisi("tangan" + s); k.ik("tangan" + s, rest.lerp(target, w), pole || lok(k, sx * 0.8, k.posisi("pinggul").y, -0.5)); k.tangan(s, "santai", pose || "buka", w); }
  const kepala = (k) => k.posisi("kepala");
  const tampil = (k) => (k.root.visible = true);
  // gestur bicara: tangan bergantian menjelaskan mengikuti energi suara
  function gestur(k, t, kuat, fase) { const v = k.st.visem, e = v ? v.energi : 0; for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1, ph = Math.sin(t * 3.1 + (fase || 0) + (sx > 0 ? 0 : 1.9)); raih(k, s, lok(k, sx * (0.2 + 0.1 * ph), 0.88 + 0.08 * ph + e * 0.05, 0.24), kuat * (0.55 + 0.45 * Math.abs(ph)), "buka", lok(k, sx * 0.8, 0.5, -0.4)); } }

  const B = [
    { n: "1 Hook: Pak Darto pamer wajan, Joni protes", t0: 0, t1: 5.2, aktor: ["joni", "darto"], cam: [[0.2, 1.15, 2.6], [0, 1.0, 0], 38],
      f(t) {
        const d = T.darto, j = T.joni; Gerak.diam(d, t, { asal: [0.45, 0], arah: -0.5 }); Gerak.diam(j, t, { asal: [-0.45, 0.05], arah: 0.5 });
        wajan.visible = true; const angkat = ss((t - 0.05) / 0.35); const pw = lok(d, -0.15, lerp(0.75, 1.3, angkat), 0.32); wajan.position.copy(pw).add(v3(-0.12, -0.05, 0)); wajan.rotation.set(0.5 * angkat, -0.6, 0.25);
        raih(d, "R", pw.clone().add(v3(0.06, 0, 0)), 1, "genggam", lok(d, -0.7, 0.8, -0.3)); raih(d, "L", lok(d, 0.2, 0.68, 0.05), 1, "kepal"); d.J.dada.rotation.x -= 0.08; d.setEkspresiLangsung("licik");
        const kg = ss((t - 0.2) / 0.15); j.J.kepala.rotation.x -= 0.1 * kg; bicara(j, t); j.setEkspresiLangsung(t < 2.0 ? "kaget" : "marah");
        raih(j, "R", lok(j, -0.15, 1.0, 0.45), jendela(t, 0.3, 1.9), "tunjuk"); gestur(j, t, ss((t - 2.0) / 0.3), 0); j.lihat(t < 1.9 ? wajan.position.clone() : kepala(d));
      } },
    { n: "2 Kilas balik: Joni menawar cerewet, penjual mengangguk", t0: 5.2, t1: 11.4, aktor: ["joni", "jual"], cam: [[0.3, 1.15, 2.5], [0, 1.0, -0.2], 38],
      f(t) {
        const j = T.joni, p = T.jual; Gerak.diam(j, t, { asal: [-0.4, 0.15], arah: 0.6 }); Gerak.diam(p, t, { asal: [0.45, -0.35], arah: -0.7 });
        bicara(j, t);
        // "kurangin dong" memohon (tangan menyatu) · "langganan" tangan di dada · "ganteng" merapikan rambut · "promosiin" tangan membentang
        const mohon = jendela(t, 5.3, 7.1, 0.2), dada = jendela(t, 7.5, 8.75, 0.2), gtg = jendela(t, 8.8, 9.75, 0.2), luas = jendela(t, 9.9, 11.3, 0.2);
        if (mohon > 0) for (const s of ["L", "R"]) raih(j, s, lok(j, (s === "L" ? 1 : -1) * 0.03, 0.98 + Math.sin(t * 9) * 0.02, 0.3), mohon, "buka");
        if (dada > 0) raih(j, "R", lok(j, 0.02, 0.92, 0.16), dada, "buka");
        if (gtg > 0) { raih(j, "L", kepala(j).add(v3(0.12, 0.22, 0.05)), gtg, "santai"); j.J.kepala.rotation.z += 0.12 * gtg; }
        if (luas > 0) for (const s of ["L", "R"]) raih(j, s, lok(j, (s === "L" ? 1 : -1) * 0.42, 1.1, 0.2), luas, "buka");
        j.setEkspresiLangsung(mohon > 0.5 ? "sedih" : gtg > 0.5 ? "licik" : "senang"); j.lihat(kepala(p));
        bicara(p, t); const ang = Math.max(0, Math.sin(t * 5)) * ss((t - 5.6) / 0.3); p.J.kepala.rotation.x += 0.12 * ang; p.setEkspresiLangsung("senang"); p.st.kedipManual = t > 11.0 ? 0.5 : null;
      } },
    { n: "3 Warung: Pak Darto mengajak, Joni gengsi \"lewat aja\"", t0: 14.2, t1: 19.4, aktor: ["joni", "darto"], cam: [[0.1, 1.15, 2.5], [0, 1.0, 0], 38],
      f(t) {
        const d = T.darto, j = T.joni; Gerak.diam(d, t, { asal: [0.42, 0], arah: -0.6 }); Gerak.diam(j, t, { asal: [-0.42, 0.05], arah: 0.6 });
        const tepuk = jendela(t, 14.35, 15.6, 0.2) * (1 + 0.15 * Math.max(0, Math.sin((t - 14.4) * 14)));
        raih(d, "L", j.posisi("bahuR").add(v3(0, 0.05, 0)), Math.min(1, tepuk), "buka", lok(d, 0.8, 0.6, -0.2)); bicara(d, t); d.setEkspresiLangsung("senang"); d.lihat(kepala(j));
        // Joni: bersedekap sok santai, membuang muka
        const sedekap = ss((t - 16.5) / 0.4); for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; raih(j, s, lok(j, -sx * 0.1, 0.86 + (sx > 0 ? 0.02 : 0), 0.2), sedekap, "santai", lok(j, sx * 0.6, 0.8, 0.2)); }
        Gerak.menoleh(j, t, [{ t0: 14.2, yaw: 0 }, { t0: 16.6, yaw: -0.6, pitch: -0.12 }, { t0: 18.9, yaw: -0.2, pitch: -0.05 }]); bicara(j, t); j.setEkspresiLangsung(t < 16.5 ? "curiga" : "licik");
      } },
    { n: "4 Joni berkacamata mengendap di balik kardus", t0: 19.4, t1: 22.9, aktor: ["joni"], cam: [[0.6, 0.85, 2.0], [0, 0.65, 0], 36],
      f(t) {
        const j = T.joni; kacamata.visible = true; const Sd = Gerak.keadaanDiam(t, { lebarDiam: 0.14 }), jg = 0.24; Sd.pose.pinggulP = [0, Sd.pose.pinggulP[1] - jg, 0]; Sd.pose.perut = [Sd.pose.perut[0] + 0.32, 0, 0]; Gerak.terapkan(j, Sd, { asal: [0, -0.35], arah: 0 });
        tampilKardus(v3(0, 0, 0.05)); const intip = Math.sin(t * 2.4); j.J.kepala.rotation.y += 0.35 * intip; j.J.leher.rotation.z += 0.1 * intip; j.root.position.x += 0.08 * intip; j.root.updateMatrixWorld(true);
        for (const s of ["L", "R"]) raih(j, s, lok(j, (s === "L" ? 1 : -1) * 0.14, 0.66, 0.42), 1, "buka", lok(j, (s === "L" ? 1 : -1) * 0.7, 0.4, 0));
        j.setEkspresiLangsung("curiga");
      } },
    { n: "5 Siasat: Pak Darto diam mengelus dagu, penjual makin gelisah", t0: 22.9, t1: 37.4, aktor: ["darto", "jual"], cam: [[0.15, 1.2, 2.6], [0.05, 1.0, -0.2], 36],
      f(t) {
        const d = T.darto, p = T.jual; Gerak.diam(d, t, { asal: [-0.4, 0.2], arah: 0.55 }); Gerak.diam(p, t, { asal: [0.72, -0.78], arah: -0.6 });
        meja.visible = true; meja.position.set(0.22, 0, -0.32); meja.rotation.y = -0.6;
        // Pak Darto: angkat panci, lalu diam: tatap panci, elus dagu pelan
        panci.visible = true; const pp = lok(d, -0.1, 0.95, 0.35); panci.position.copy(pp).add(v3(0, -0.07, 0)); panci.rotation.y = 0.3;
        raih(d, "R", panci.localToWorld(panci.userData.kuping[0].clone()), 1, "genggam", lok(d, -0.7, 0.6, -0.3));
        const elus = ss((t - 24.9) / 0.5) * (1 - ss((t - 37.0) / 0.3)); raih(d, "L", kepala(d).add(v3(0.03, -0.24, 0.36).applyQuaternion(d.root.quaternion)).add(v3(0, Math.sin(t * 3) * 0.015, 0)), elus, "cubit", lok(d, 0.7, 0.6, 0));
        bicara(d, t); d.setEkspresiLangsung(t < 24.8 ? "kalem" : "curiga"); d.lihat(panci.position.clone()); d.st.kedipManual = t > 25 && t < 37 ? 0.35 : null;
        // Penjual: pede -> makin gelisah (keringat, lirik, garuk) -> pasrah angkat tangan
        const g = ss((t - 25.2) / 2.5) * 0.5 + ss((t - 29.6) / 2) * 0.3 + ss((t - 32.6) / 2) * 0.2;   // tingkat gelisah 0..1
        const garuk = jendela(t, 26.0, 27.6, 0.2) + jendela(t, 32.8, 34.4, 0.2), lap = jendela(t, 29.8, 31.3, 0.2), pasrah = ss((t - 34.85) / 0.25);
        if (pasrah > 0) for (const s of ["L", "R"]) raih(p, s, lok(p, (s === "L" ? 1 : -1) * 0.38, 1.28, 0.1), pasrah, "buka");
        else { if (garuk > 0) raih(p, "R", kepala(p).add(v3(-0.3, 0.2, 0.02).applyQuaternion(p.root.quaternion)), Math.min(1, garuk), "cubit"); if (lap > 0) raih(p, "L", kepala(p).add(v3(0.06, 0.2, 0.36).applyQuaternion(p.root.quaternion)), lap, "buka"); }
        p.J.kepala.rotation.y += Math.sin(t * 1.7) * 0.25 * g; p.J.bahuL.position.y += 0.02 * g; p.J.bahuR.position.y += 0.02 * g;
        bicara(p, t); p.setEkspresiLangsung(t < 25.2 ? "senang" : pasrah > 0.5 ? "sedih" : g > 0.6 ? "kaget" : "curiga"); p.lihat(kepala(d));
        krKepala = p; krSet = { kuat: 0.15 + 0.85 * g, dingin: ss((t - 31.0) / 0.5) };
      } },
    { n: "6 Joni ternganga di balik kardus", t0: 37.4, t1: 39.9, aktor: ["joni"], cam: [[0.3, 0.95, 1.6], [0, 0.85, 0], 40],
      f(t) {
        const j = T.joni; kacamata.visible = true; const Sd = Gerak.keadaanDiam(t, { lebarDiam: 0.14 }); Sd.pose.pinggulP = [0, Sd.pose.pinggulP[1] - 0.2, 0]; Sd.pose.perut = [Sd.pose.perut[0] + 0.22, 0, 0]; Gerak.terapkan(j, Sd, { asal: [0, -0.35], arah: 0 });
        tampilKardus(v3(0, 0, 0.05)); const ng = ss((t - 37.5) / 0.2); j.J.kepala.rotation.x -= 0.1 * ng; kacamata.position.y = -0.03 * ng;   // kacamata melorot
        for (const s of ["L", "R"]) raih(j, s, lok(j, (s === "L" ? 1 : -1) * 0.14, 0.66, 0.42), 1, "buka");
        bicara(j, t); j.st.mulutTambah = 0.35 * ng; j.setEkspresiLangsung("kaget");
      } },
    { n: "7 Warung: Pak Darto menjelaskan sambil ngopi", t0: 39.9, t1: 46.9, aktor: ["darto", "joni"], cam: [[0.1, 1.05, 2.3], [0.05, 0.85, 0], 36],
      f(t) {
        const d = T.darto, j = T.joni; kursi.visible = true; kursi.position.set(0.42, 0, -0.09); kursi.rotation.y = -0.6; Gerak.duduk(d, 10, { kursi: [0.42, 0], arah: -0.6, dudukY: 0.45, tDuduk: -1 });
        Gerak.diam(j, t, { asal: [-0.45, 0.1], arah: 0.6 }); j.setEkspresiLangsung(t < 43 ? "curiga" : "kaget"); j.lihat(kepala(d)); kacamata.visible = false;
        gelas.visible = true; const sr = jendela(t, 40.0, 40.15, 0.1); const pg = lok(d, -0.12, 0.62, 0.3); gelas.position.copy(pg).add(v3(0, -0.06, 0)); raih(d, "R", pg, 1, "genggam", lok(d, -0.6, 0.5, -0.3));
        const v = bicara(d, t), e = v ? v.energi : 0; raih(d, "L", lok(d, 0.2 + 0.05 * Math.sin(t * 2.6), 0.78 + e * 0.06, 0.3), ss((t - 40.3) / 0.3), "buka");
        const tunjuk = jendela(t, 44.0, 46.6, 0.2); if (tunjuk > 0) raih(d, "L", kepala(d).add(v3(0.33, 0.1, 0.12).applyQuaternion(d.root.quaternion)), tunjuk, "tunjuk", lok(d, 0.9, 0.7, -0.2));   // "dia yang ngisi" — menunjuk pelipis
        Gerak.menoleh(d, t, [{ t0: 39.9, yaw: 0 }, { t0: 41.5, yaw: 0.25, pitch: 0.05 }, { t0: 43.0, yaw: -0.1 }, { t0: 45.0, yaw: 0.2, pitch: -0.05 }]); d.setEkspresiLangsung(t < 43 ? "kalem" : "licik");
      } },
    { n: "8 Twist: Joni menahan diam, gemetar, lalu meledak", t0: 46.9, t1: 52.8, aktor: ["joni", "jual2", "darto"], cam: [[0.25, 1.15, 2.6], [0.05, 1.0, -0.3], 36],
      f(t) {
        const j = T.joni, p = T.jual2, d = T.darto; Gerak.diam(j, t, { asal: [-0.35, 0.15], arah: 0.5 }); Gerak.diam(p, t, { asal: [0.45, -0.35], arah: -0.6 });
        Gerak.diam(d, t, { asal: [-0.1, -1.1], arah: 0.2 }); const jidat = ss((t - 51.75) / 0.25); raih(d, "R", kepala(d).add(v3(-0.03, 0.2, 0.3).applyQuaternion(d.root.quaternion)), jidat, "buka", lok(d, -0.9, 1.0, 0)); d.setEkspresiLangsung(jidat > 0.5 ? "sedih" : "curiga");
        baskom.visible = true; baskom.position.copy(lok(p, 0, 0.82, 0.36)); baskom.rotation.y = p.root.rotation.y; raih(p, "R", lok(p, -0.19, 0.9, 0.36), 1, "genggam"); raih(p, "L", lok(p, 0.19, 0.9, 0.36), 1, "genggam");
        bicara(p, t); p.setEkspresiLangsung(t < 52.0 ? "senang" : "kaget");
        // Joni: tahan (47.6-50.0): pipi menggembung, gemetar makin keras, keringat; lalu meledak bicara cepat dengan tangan melambai
        const tahan = ss((t - 47.65) / 0.3) * (1 - ss((t - 50.0) / 0.12)), meledak = ss((t - 50.0) / 0.12) * (1 - ss((t - 51.8) / 0.3)), gtr = tahan * (0.3 + 0.7 * ss((t - 47.7) / 2.2));
        j.J.kepala.rotation.z += Math.sin(t * 48) * 0.025 * gtr; j.J.perut.rotation.z += Math.sin(t * 41) * 0.015 * gtr; j.J.bahuL.position.y += 0.03 * tahan; j.J.bahuR.position.y += 0.03 * tahan;
        for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; if (tahan > 0) raih(j, s, lok(j, sx * 0.17, 0.66, 0.08), tahan, "kepal"); if (meledak > 0) raih(j, s, lok(j, sx * (0.32 + 0.1 * Math.sin(t * 20 + sx)), 1.05 + 0.1 * Math.sin(t * 17 + sx), 0.2), meledak, "buka"); }
        bicara(j, t); j.st.kedipManual = tahan > 0.5 ? 0 : null; j.setEkspresiLangsung(tahan > 0.5 ? (t < 49 ? "curiga" : "kaget") : meledak > 0.5 ? "sedih" : t > 51.8 ? "datar" : "kalem"); j.lihat(kepala(p));
        krKepala = j; krSet = { kuat: tahan * 0.9, dingin: tahan * ss((t - 48.6) / 0.4) };
      } },
    { n: "9 Joni lemas & malu ke kamera (penutup + CTA)", t0: 52.8, t1: 58.6, aktor: ["joni"], cam: [[0.05, 1.15, 1.7], [0, 1.05, 0], 40],
      f(t) {
        const j = T.joni; Gerak.diam(j, t, { asal: [0, 0] }); baskom.visible = true; const lemas = ss((t - 52.9) / 0.4); j.J.bahuL.position.y -= 0.035 * lemas; j.J.bahuR.position.y -= 0.035 * lemas; j.J.kepala.rotation.x += 0.15 * lemas * (1 - ss((t - 55.9) / 0.4));
        baskom.position.copy(lok(j, 0, 0.64, 0.27)); raih(j, "L", lok(j, 0.185, 0.72, 0.27), 1, "genggam"); if (t < 55.9) raih(j, "R", lok(j, -0.185, 0.72, 0.27), 1, "genggam");
        const garuk = ss((t - 55.9) / 0.3); raih(j, "R", kepala(j).add(v3(-0.2, 0.18, 0.02)), garuk, "cubit", lok(j, -0.9, 1.1, 0)); if (garuk > 0) j.J.kepala.rotation.z += 0.1 * garuk;
        j.setEkspresiLangsung(t < 55.9 ? "sedih" : "senang"); if (t > 55.9) j.lihat(camera.position.clone());
      } }
  ];
  function tampilKardus(p) { kardus.forEach((k, i) => { k.visible = true; k.position.set(p.x + [-0.26, 0.26, 0.02][i], p.y + (i === 2 ? 0.32 : 0), p.z + 0.3); k.rotation.y = [0.1, -0.08, 0.05][i]; }); }

  const lp = document.getElementById("lompat"); B.forEach((b, i) => { const x = document.createElement("button"); x.textContent = i + 1; x.title = b.n; x.onclick = () => lompat(b.t0 + 0.05); lp.appendChild(x); });
  const bagian = (t) => B.find((b) => t >= b.t0 && t < b.t1);
  function poseDi(t) {
    const b = bagian(t); krSet = null; krKepala = null;
    for (const n in T) { const k = T[n], b0 = BAHU0.get(k); k.J.bahuL.position.y = b0[0]; k.J.bahuR.position.y = b0[1]; k.lihat(null); k.st.kedipManual = null; k.st.visem = null; k.st.mulutTambah = 0; k.root.visible = !!(b && b.aktor.includes(n)); if (!k.root.visible) k.root.position.set(0, -50, 0); }
    [wajan, panci, gelas, baskom, meja, kursi, ...kardus].forEach((o) => (o.visible = false)); if (kacamata) { kacamata.visible = false; kacamata.position.y = 0; }
    if (b) b.f(t);
  }
  const vo = document.getElementById("vo");
  function update(t) {
    t = cl(t, 0, DUR - 0.001); poseDi(t); const b = bagian(t);
    for (const n in T) { if (T[n].root.visible) { SEK[n].update(t, (tt) => { if (bagian(tt) === b) poseDi(tt); }); } }
    poseDi(t); for (const n in T) if (T[n].root.visible) T[n].update(t, 1 / 30);
    kr.update(t, krSet && krKepala ? krKepala.J.tengkorak : null, krSet || {});
    if (b) { const k = cl((t - b.t0) / (b.t1 - b.t0), 0, 1), c = b.cam; camera.position.copy(v3(...c[0]).lerp(v3(...c[1]), 0.1 * ss(k))); camera.lookAt(v3(...c[1])); camera.fov = L(c[2]); }
    else { camera.position.set(0, 1.2, 3); camera.lookAt(0, 0.8, 0); camera.fov = L(40); }
    camera.updateProjectionMatrix(); key.position.set(2.5, 4.2, 3.2); key.target.position.set(0, 0, 0);
    S.set({ fokus: 2.2, bukaan: 0, dof: 0, mblur: 0 }); S.render(t);
    const br = BARIS.find((x) => t >= x.t0 && t < x.t1); document.getElementById("time").textContent = t.toFixed(1) + " · " + (b ? b.n : "(narator)") + (br ? "  ▸ " + br.teks : "");
  }
  let main = false, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play");
  function lompat(x) { tm = x; seek.value = x; vo.currentTime = x; update(x); }
  btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; if (main) { vo.currentTime = tm; vo.play(); } else vo.pause(); };
  seek.oninput = () => lompat(+seek.value);
  (function loop() { requestAnimationFrame(loop); if (main) { tm = vo.currentTime; if (vo.ended) { main = false; btn.textContent = "▶ Putar"; } seek.value = tm; update(tm); } })();
  window.LabTawar = { update, render: update, DUR, T, B };
  lompat(1.0);
})();
