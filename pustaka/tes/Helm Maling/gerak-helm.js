/* LAB GERAK "HELM MALING" — 11 kartu × 4 dtk di studio netral bergaya komik. Motor menghadap +X, jalan di z = 0. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, G = GerakLucu, PR = Properti, GM = GerakMotor, L = Sinematik.lensa, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const { R, scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const NAMA = ["1 Lari memakaikan helm", "2 Darto ngakak", "3 Warga melambai", "4 Ibu naik (polisi tidur 1)", "5 Dua anak naik", "6 Mbah + kambing naik", "7 Maling mau marah, urung", "8 Tulisan belakang helm", "9 Mogok, penumpang terdorong", "10 Helm diangkat, warga melongo", "11 Joni ngopi, Darto berasap"], D = 4, DUR = NAMA.length * D;
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), maling = tk("maling"), darto = tk("pak_darto"), ibu = tk("warga_ibu_ungu"), a1 = tk("anak_sd1"), a2 = tk("anak_sd2"), mbah = tk("mbah_sumi"), W1 = tk("warga_peci"), W2 = tk("warga_ibu_biru"), W3 = tk("warga_topi");
  const SEMUA = [joni, maling, darto, ibu, a1, a2, mbah, W1, W2, W3], add = (o) => (scene.add(o), o);
  const motor = add(PR.motorRongsok()); motor.add(PR.jokPapan({ panjang: 1.62 }));
  const helm = add(PR.helm({ r: maling.U.kepalaR * 1.12, teks: "OJEK GRATIS", sub: "– JONI –" })), pt = add(PR.polisiTidur()), kursi = add(PR.kursi({ tinggi: 0.45 })), gelas = add(PR.gelasKopi());
  const kb = Hewan.kambing(); scene.add(kb.root);
  const BENDA = [motor, helm, pt, kursi, gelas, kb.root], KR = EfekCerita.keringat(scene), AS = EfekCerita.asapKepala(scene), ASAP = PR.asap(scene, { n: 16 }), tmp = new T3.Object3D();
  const RIDER = [[maling, -0.02, "stang", null], [ibu, -0.54, "pinggang", maling], [a1, -0.93, "pangku", ibu], [a2, -1.37, "pangku", a1], [mbah, -1.8, "pinggang", a2]], yJok = (x) => (x < -0.64 ? 0.82 : 0.84);
  let cam;
  const CAM = () => camera.position.clone(), kepala = (k) => k.posisi("kepala").add(new V(0, 0.2 * (k.D.skala || 1), 0));

  // ---------- pembantu ----------
  function motorDi(x, t, o) { o = o || {}; motor.visible = true; const g = GM.gundukan(x, o.xh == null ? 99 : o.xh), n = o.n || 1; motor.position.set(x, g.y - 0.006 * n, o.z || 0); motor.rotation.set(0, 0, g.angguk + (o.angguk || 0)); motor.scale.set(1, 1 - 0.008 * n, 1); motor.userData.hidup(t, o.mesin == null ? 0.55 : o.mesin); motor.userData.putarRoda(x); return g; }
  function tunggang(n, opt) { for (let i = 0; i < n; i++) { const [k, x, tg, dp] = RIDER[i], e = (opt && opt[i]) || {}; if (e.lewat) continue; k.root.visible = true; GM.duduk(k, motor, Object.assign({ x, y: yJok(x), tangan: tg, depan: dp }, e)); } }
  function kambingDiPapan(t, mode, u) { kb.root.visible = true; motor.updateMatrixWorld(true); kb.root.position.copy(motor.localToWorld(new V(-2.17, 0.82, 0))); kb.root.quaternion.copy(motor.quaternion); kb.update(t, { mode, u }); }
  function lambai(k, t, w, s) {
    if (w <= 0.02) return; s = s || "R"; const sx = s === "R" ? -1 : 1, U = k.U, y = U.pinggul + U.bahuY; k.root.updateMatrixWorld(true);
    const a = new V(sx * 0.2, U.pinggul - 0.02, 0.05), b = new V(sx * (0.3 + 0.1 * Math.sin(t * 10)), y + 0.34, 0.12);
    k.ik(s === "R" ? "tanganR" : "tanganL", k.root.localToWorld(a.lerp(b, ss(w))), k.root.localToWorld(new V(sx * 0.7, y - 0.25, -0.1))); k.tangan(s, "santai", "buka", 1);
  }
  // penumpang menunggu -> melambai -> melompat naik
  function penumpang(k, t, u, i, o) {
    const tH = o.tH, dur = o.dur || 0.5, w = (u - tH) / dur;
    if (w < 0) { k.root.visible = true; Gerak.diam(k, t + i, { asal: o.di, arah: o.arah || 0 }); lambai(k, t + i * 0.3, ss((u - (o.tL || 0)) / 0.3), "R"); k.lihat(kepala(maling)); k.setEkspresiLangsung("senang"); return; }
    const [kk, x, tg, dp] = RIDER[i]; k.root.visible = true;
    GM.duduk(k, motor, Object.assign({ x, y: yJok(x), tangan: tg, depan: dp, hop: w < 1 ? { w, dari: new V(o.di[0], 0, o.di[1]), rotY: o.arah || 0, tinggi: o.tinggi } : null }, o.ekstra || {}));
    const lw = u - tH - dur; if (lw > 0) G.gepeng(k, 1 - 0.1 * Math.exp(-lw * 10) * Math.cos(lw * 22));
    k.setEkspresiLangsung(w < 1 ? "kaget" : "senang");
  }
  const kamera = (px, py, pz, tx, ty, tz, mm) => (cam = [px, py, pz, tx, ty, tz, mm]);
  const PELAN = [[0, 2.4], [0.6, 2.4], [1.2, 0.45], [2.3, 0.45], [3.0, 1.5], [4, 1.8]];

  function pose(t) {
    const i = Math.min(NAMA.length - 1, Math.floor(t / D)), u = t - i * D;
    BENDA.forEach((o) => (o.visible = false)); KR.sembunyi(); AS.sembunyi(); ASAP.sembunyi();
    SEMUA.forEach((k) => { k.root.visible = false; k.root.position.set(0, 0, 0); k.root.quaternion.identity(); G.gepeng(k, 1); k.lihat(null); k.st.mulutTambah = 0; k.setEkspresiLangsung("kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); });
    let helmDiKepala = i >= 1 && i !== 1 && i !== 2 + 100;   // diatur per kartu

    if (i === 0) {   // Joni lari di samping motor, memakaikan helm
      const mx = -2.4 + GM.jarak(u, [[0, 2.15], [2.6, 2.15], [3.2, 3.6], [4, 4.2]]); motorDi(mx, t);
      const jatuh = u - 1.95; if (jatuh > 0) G.gepeng(maling, 1 - 0.12 * Math.exp(-jatuh * 9) * Math.cos(jatuh * 20));
      tunggang(1, [{ toleh: u > 0.7 && u < 2.4 ? -0.75 : 0, condong: 0.2 }]);
      maling.setEkspresiLangsung(jatuh > 0 && jatuh < 0.9 ? "kaget" : "licik"); maling.lihat(u > 0.7 && u < 2.4 ? kepala(joni) : null);
      joni.root.visible = true; Gerak.jalanBerhenti(joni, u, { tBerhenti: 2.55, gaya: "lari", asal: [-2.55, 0.62], arah: P / 2 }); joni.setEkspresiLangsung("senang"); joni.lihat(kepala(maling));
      PR.tempelHelm(tmp, maling); helm.visible = true; joni.root.updateMatrixWorld(true);
      const bawa = joni.root.localToWorld(new V(0.2, joni.U.pinggul + joni.U.bahuY + 0.15, 0.32)), atas = tmp.position.clone().add(new V(0, 0.38, 0));
      const pp = u < 0.9 ? bawa : u < 1.7 ? bawa.lerp(atas, ss((u - 0.9) / 0.8)) : atas.lerp(tmp.position, Math.min(1, ((u - 1.7) / 0.25) ** 2));
      helm.position.copy(pp); helm.quaternion.copy(tmp.quaternion); helm.scale.copy(tmp.scale); helmDiKepala = u >= 1.95;
      if (u < 2.05) { const r = helm.userData.r; for (const [s, dx] of [["L", -1], ["R", 1]]) { joni.ik("tangan" + s, pp.clone().add(new V(dx * r * 0.75, -0.02, r * 0.55)), joni.root.localToWorld(new V(dx === -1 ? 0.6 : -0.6, joni.U.pinggul, -0.2))); joni.tangan(s, "santai", "buka", 1); } }
      else if (u > 2.7) { const y = joni.U.pinggul + joni.U.bahuY; joni.ik("tanganR", joni.root.localToWorld(new V(-0.2, y + 0.12, 0.3)), joni.root.localToWorld(new V(-0.6, y - 0.2, 0))); joni.tangan("R", "jempol"); joni.st.mulutTambah = 0.25 * Math.abs(Math.sin(u * 9)); }
      const mk = maling.posisi("kepala"); kamera(mk.x + 2.3, 1.25, 2.1, mk.x - 0.1, 1.05, 0.2, 30);
    }
    else if (i === 1) {   // Darto ngakak
      darto.root.visible = true; G.terbungkuk(darto, t, u - 0.2, { asal: [0, 0], arah: 0.15 }); kamera(0.35, 1.0, 2.6, 0, 0.8, 0, 30); helmDiKepala = false;
    }
    else if (i === 2) {   // warga melambai ke maling yang lewat
      const mx = -3.6 + 1.9 * u; motorDi(mx, t); tunggang(1, [{ toleh: 0.5 * Math.sin(u * 2), condong: 0.15 }]); maling.setEkspresiLangsung("curiga"); helmDiKepala = true;
      [[W1, -1.0, -0.85], [W2, 0.0, -0.95], [W3, 1.0, -0.8]].forEach(([k, x, z], j) => { k.root.visible = true; Gerak.diam(k, t + j, { asal: [x, z], arah: 0 }); const dekat = 1 - Math.min(1, Math.abs(mx - x) / 2.2); lambai(k, t + j, ss(dekat * 1.6), "R"); k.setEkspresiLangsung(dekat > 0.2 ? "senang" : "kalem"); k.lihat(kepala(maling)); G.toleh(k, 2, kepala(maling), {}); });
      kamera(0, 1.2, 4.3, 0, 0.9, -0.4, 28);
    }
    else if (i >= 3 && i <= 5) {   // polisi tidur: penumpang naik satu per satu
      const mx = -3.0 + GM.jarak(u, PELAN), n0 = i === 3 ? 1 : i === 4 ? 2 : 4; pt.visible = true; pt.position.set(0, 0, 0);
      const naik = i === 3 ? [[1, { di: [-0.88, -0.75], tH: 1.5, tL: 0.4 }]] : i === 4 ? [[2, { di: [-1.28, -0.72], tH: 1.45, tL: 0.3 }], [3, { di: [-1.67, -0.82], tH: 1.62, tL: 0.4 }]] : [[4, { di: [-2.1, -0.78], tH: 1.5, tL: 0.3, dur: 0.6, tinggi: 0.25 }]];
      const nNaik = naik.filter(([, o]) => u > o.tH + (o.dur || 0.5)).length; motorDi(mx, t, { xh: 0, n: n0 + nNaik + (i === 5 && u > 2.6 ? 1 : 0) });
      tunggang(n0, [{ condong: 0.18, toleh: u > 1.2 && u < 2.4 ? -0.35 : 0 }]); maling.setEkspresiLangsung(u > 2.1 ? "sedih" : "curiga");
      naik.forEach(([idx, o]) => penumpang(RIDER[idx][0], t, u, idx, o));
      KR.update(t, maling, [0.15, 0.35, 0.6][i - 3] + (u > 2.2 ? 0.15 : 0));
      if (i === 5) { const w = (u - 2.05) / 0.55, dari = new V(-2.6, 0, -0.6); if (w < 0) { kb.root.visible = true; kb.root.position.copy(dari); kb.root.rotation.set(0, 0.6, 0); kb.update(t, { mode: "diam" }); } else if (w < 1) { motor.updateMatrixWorld(true); const ke = motor.localToWorld(new V(-2.17, 0.82, 0)); kb.root.visible = true; kb.root.position.lerpVectors(dari, ke, ss(w)); kb.root.position.y += 0.45 * Math.sin(P * w); kb.root.rotation.set(0, 0.6 * (1 - w), 0); kb.update(t, { mode: "lompat", u: w }); } else kambingDiPapan(t, u > 2.8 && u < 3.5 ? "mbek" : "diam"); }
      kamera(mx - 0.5, 1.35, 4.1, mx - 0.85, 0.85, 0, 24);
    }
    else if (i === 6) {   // maling mau marah, lihat sekeliling, urung, senyum terpaksa
      const mx = -1.2 + 0.7 * u; motorDi(mx, t, { n: 6 }); kambingDiPapan(t, "diam");
      const angkat = ss((u - 0.25) / 0.35) * (1 - ss((u - 1.9) / 0.4)), y = maling.U.pinggul + maling.U.bahuY;
      tunggang(5, [{ condong: 0.08, toleh: u < 0.9 ? 1.1 * ss((u - 0.2) / 0.3) : u < 1.8 ? -0.7 : 0, putar: u < 0.9 ? 0.25 * angkat : 0, lepasR: angkat > 0.02 }]);
      if (angkat > 0.02) { maling.root.updateMatrixWorld(true); motor.updateMatrixWorld(true); const st = motor.localToWorld(new V(0.31, 1.0, 0.29)), ki = maling.root.localToWorld(new V(-0.2, y + 0.42, 0.05)); maling.ik("tanganR", st.lerp(ki, angkat), maling.root.localToWorld(new V(-0.7, y - 0.1, -0.2))); maling.tangan("R", "kepal"); }
      maling.setEkspresiLangsung(u < 0.9 ? "marah" : u < 1.8 ? "kaget" : "senang"); maling.st.mulutTambah = u > 2.1 ? 0.15 : 0;
      [ibu, a1, a2, mbah].forEach((k) => { k.setEkspresiLangsung("senang"); k.lihat(CAM()); });
      [[W1, mx + 0.5, -0.95], [W2, mx + 1.2, -0.8]].forEach(([k, x, z], j) => { k.root.visible = true; Gerak.diam(k, t + j, { asal: [x, z], arah: -0.3 }); k.lihat(kepala(maling)); });
      KR.update(t, maling, u < 1.8 ? 0.7 : 1);
      const mk = maling.posisi("kepala"); kamera(mk.x + 1.35, 1.45, 1.05, mk.x - 0.05, 1.2, 0, 32);
    }
    else if (i === 7) {   // tulisan di belakang helm (kamera atas-belakang, push-in)
      const mx = 0.6 * u; motorDi(mx, t, { n: 6 }); kambingDiPapan(t, "diam"); tunggang(5, [{ condong: 0.12 }, { condong: 0.05, pose: { perut: [0.05, 0, -0.5], kepala: [0, 0, -0.25] } }]); ibu.setEkspresiLangsung("senang"); maling.setEkspresiLangsung("sedih");
      const hp = maling.posisi("kepala").add(new V(0, 0.22, 0)), k = ss(u / 3.2); kamera(hp.x - 0.85 + 0.17 * k, hp.y + 0.72 - 0.14 * k, hp.z + 0.1 - 0.04 * k, hp.x, hp.y - 0.02, hp.z, 28);
    }
    else if (i === 8) {   // mogok, penumpang terdorong ke depan beruntun
      const mx = -1.6 + GM.jarak(u, [[0, 1.3], [0.6, 1.3], [0.8, 0.5], [1.0, 1.2], [1.2, 0.4], [1.4, 1.0], [1.6, 0.3], [1.75, 0.8], [1.95, 0.05], [2.0, 0], [4, 0]]), us = u - 2.0;
      motorDi(mx, t, { n: 6, mesin: u < 2 ? 0.9 : 0, angguk: us > 0 ? -0.07 * Math.exp(-us * 5) * Math.sin(us * 14) : 0 }); if (us > 0) motor.scale.y = 0.95;
      const dorong = (j) => { const v = us - j * 0.07; return v > 0 ? 0.55 * Math.exp(-v * 4.5) * Math.sin(v * 11) : 0.04 * Math.sin(u * 20) * (u > 0.6 ? 1 : 0); };
      tunggang(5, [0, 1, 2, 3, 4].map((j) => ({ condong: 0.12 + dorong(j) }))); maling.setEkspresiLangsung(us > 0 ? "sakit" : "kaget"); [ibu, a1, a2, mbah].forEach((k) => k.setEkspresiLangsung(us > 0 ? "kaget" : "senang"));
      kambingDiPapan(t, us > 0.2 && us < 1.4 ? "mbek" : "diam"); if (us > 0) kb.root.position.y += Math.max(0, Math.sin(P * cl(us / 0.4, 0, 1))) * 0.18;
      motor.updateMatrixWorld(true); ASAP.update(t, motor.localToWorld(new V(-0.85, 0.345, 0.17)), us > 0 ? Math.exp(-us * 1.5) : u > 0.6 ? 0.35 : 0);
      KR.update(t, maling, 1); kamera(mx - 0.7, 1.2, 4.3, mx - 0.85, 0.85, 0, 23);
    }
    else if (i === 9) {   // helm diangkat warga, wajah maling terlihat, warga melongo
      motorDi(0, t, { n: 6, mesin: 0 }); motor.scale.y = 0.95; kambingDiPapan(t, "diam"); tunggang(5, [{ condong: 0.05 }]);
      W1.root.visible = true; Gerak.diam(W1, t, { asal: [0.05, -0.62], arah: 0.1 }); PR.tempelHelm(tmp, maling); helm.visible = true;
      const ang = ss((u - 0.5) / 0.7); helm.position.copy(tmp.position).add(new V(0.05 * ang, 0.42 * ang, -0.25 * ang)); helm.quaternion.copy(tmp.quaternion); helm.scale.copy(tmp.scale); helmDiKepala = false;
      if (u > 0.25) { const r = helm.userData.r, w = ss((u - 0.25) / 0.25); for (const [s, dx] of [["L", 1], ["R", -1]]) { W1.root.updateMatrixWorld(true); const istirahat = W1.root.localToWorld(new V(dx * 0.2, W1.U.pinggul, 0.05)); W1.ik("tangan" + s, istirahat.lerp(helm.position.clone().add(new V(dx * r * 0.85, -0.05, 0)), w), W1.root.localToWorld(new V(dx * 0.7, W1.U.pinggul, -0.2))); W1.tangan(s, "santai", "buka", 1); } }
      W1.setEkspresiLangsung(u > 1.3 ? G.EK.NGERI : "curiga"); W1.lihat(kepala(maling));
      [[W2, -0.75, 0.85, 2.6], [W3, 0.85, 0.8, -2.7]].forEach(([k, x, z, a], j) => { k.root.visible = true; GerakX.gestur(k, t + j, "melongo", ss((u - 1.3 - j * 0.12) / 0.3), { asal: [x, z], arah: a, u }); k.setEkspresiLangsung(u > 1.3 ? "kaget" : "kalem"); k.lihat(kepala(maling)); });
      maling.setEkspresiLangsung(u > 1.2 ? "senang" : "kaget"); maling.st.mulutTambah = u > 1.2 ? 0.12 : 0; maling.lihat(CAM()); [ibu, a1, a2, mbah].forEach((k) => { k.setEkspresiLangsung(u > 1.3 ? "kaget" : "kalem"); k.lihat(kepala(maling)); });
      KR.update(t, maling, 1); kamera(0.75, 1.4, 2.0, -0.15, 1.15, 0, 30);
    }
    else {   // penutup: Joni ngopi santai, Darto melongo berasap, maling lewat narik ojek
      kursi.visible = true; kursi.position.set(-0.35, 0, 0); kursi.rotation.y = 0.25; joni.root.visible = true; Gerak.duduk(joni, t, { kursi: [-0.35, 0], arah: 0.25, dudukY: 0.45, tDuduk: -5 });
      const mx = -3.4 + 1.0 * u; motorDi(mx, t, { z: -2.6, n: 6, mesin: 0.4 }); kambingDiPapan(t, "diam"); tunggang(5, [{ condong: 0.1, toleh: 0.5, lepasL: u > 1.6 && u < 3.2 }]); maling.setEkspresiLangsung("sedih"); lambai(maling, t, ss((u - 1.6) / 0.3) * (1 - ss((u - 2.9) / 0.3)) * 0.6, "L");
      const sr = ss((u - 0.5) / 0.3) * (1 - ss((u - 1.5) / 0.3)), sal = ss((u - 2.3) / 0.3) * (1 - ss((u - 3.4) / 0.3)); joni.root.updateMatrixWorld(true);
      const y = joni.U.pinggul + joni.U.bahuY, pangku = joni.posisi("pinggul").add(new V(0.05, 0.12, 0.28)), mulut = joni.posisi("kepala").add(new V(-0.02, 0.05, 0.22)), angkat = joni.root.localToWorld(new V(-0.3, y + 0.2, 0.2));
      const th = pangku.clone().lerp(mulut, sr).lerp(angkat, sal); joni.ik("tanganR", th, joni.root.localToWorld(new V(-0.6, joni.U.pinggul, -0.2))); joni.tangan("R", "santai", "genggam", 1);
      gelas.visible = true; gelas.position.copy(joni.posisi("tanganR")).add(new V(0, -0.07, 0.02)); gelas.rotation.set(0, 0, -0.5 * sr);
      joni.setEkspresiLangsung(sr > 0.5 ? G.EK.KUNYAH : "senang"); joni.lihat(sal > 0.2 ? kepala(maling) : CAM());
      darto.root.visible = true; GerakX.gestur(darto, t, "melongo", ss((u - 0.3) / 0.4), { asal: [0.5, 0.1], arah: -0.4, u }); darto.setEkspresiLangsung(G.EK.BEKU); darto.lihat(kepala(maling)); AS.update(t, darto, ss((u - 0.8) / 0.6));
      kamera(0.15, 1.05, 2.9, 0, 0.85, -0.4, 28);
    }
    if (helmDiKepala && motor.visible) { PR.tempelHelm(helm, maling); helm.visible = true; }
    return i;
  }

  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30));
    if (i !== 0 && i !== 9 && helm.visible && motor.visible) PR.tempelHelm(helm, maling);
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = L(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4], cam[5]); key.target.updateMatrixWorld(); key.position.set(cam[3] + 2.5, 4.2, cam[5] + 3.2);
    S.set({ saturasi: 1.1, kontras: 1.04, suhu: 0, vignette: 0.2 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + NAMA[i];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; update(tm); t0 = performance.now() / 1000 - tm; };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabHelm = { update, render: update, DUR }; update(0.5);
})();
