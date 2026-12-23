/* LAB GERAK "HUKUM JALAN RAYA" — 12 kartu, studio netral. node cuplik.js "Hukum Jalan Raya/Lab_Gerak.html" LabJalan <detik...> */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, GK = GerakKendara, GX = GerakX, PR = Properti, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, v3 = (x, y, z) => new V(x, y, z), lerp = (a, b, w) => a + (b - a) * w, seg = (u, a, b) => ss((u - a) / (b - a));
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03; camera.far = 400;
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 30 }); key.shadow.camera.updateProjectionMatrix();
  const isi = new T3.DirectionalLight(new T3.Color(1, 0.96, 0.9), 0.9); scene.add(isi, isi.target);
  const KARTU = [
    ["G1 SENIN: menyetir santai → spion kena (kreek) → kaget → \"Ni motor!\"", 4], ["G2 Motor jaket kuning menyelip, menyenggol spion", 3], ["G3 Ngelus spion, lalu mengumpat ke arah motor", 4.5],
    ["G4 SELASA: naik motor kepanasan → mobil ngerem → \"Ni mobil! Jalan punya nenek lu?!\"", 5], ["G5 RABU: bergelantungan → bus ngerem → nyusruk ke ketiak", 4.5], ["G6 Muka hijau: \"Motor! Mobil! Sopir bus juga!\"", 4],
    ["G7 KAMIS: kena cipratan genangan", 4], ["G8 Diklakson, terlonjak → teriak ke langit", 4.5], ["G9 Jalan sambil main HP", 4], ["G10 Buka helm: ternyata Joni", 4], ["G11 Sopir bus Joni: klakson + \"NI ORANG!!!\"", 3], ["G12 Joni diam, kedip dua kali", 3]];
  const MULAI = []; let DUR = 0; KARTU.forEach(([, d]) => { MULAI.push(DUR); DUR += d; });
  const add = (o) => (scene.add(o), o);
  const joni = Rig3D.buat("joni_jaket"), jb = Rig3D.buat("joni_jaket"), bapak = Rig3D.buat("bapak_ketiak"), SEMUA = [joni, jb, bapak]; SEMUA.forEach((k) => scene.add(k.root)); const hijau = GK.wajahHijau(joni), noda = PR.noda(joni);
  const mobil = add(PR.mobil({ warna: "#e4572e" })), mobilB = add(PR.mobil({ warna: "#3a7bd5", plat: "B 4 CK" })), bus = add(PR.bus()), motor = add(PR.motorMatic({ warna: "#d8281e", plat: "B 1 NI" })), helm = add(PR.helmKaca({ warna: "#e8322a" })), gen = add(PR.genangan({ r: 0.8 })), cip = add(PR.cipratan({ arah: v3(0.35, 0, 1) })), hp = add(PR.hp({})), bau = add(PR.bau());
  const BENDA = [mobil, mobilB, bus, motor, helm, gen, cip, hp, bau];
  const EX = { kalem: {}, santai: { senyum: 0.6, kelopak: 0.35 }, kaget: { alis: -0.25, alisT: 0.035, kelopak: 0, pupil: 0.55, lebar: 0.5, buka: 0.9, senyum: -0.1 }, ngamuk: { alis: 0.62, alisT: -0.004, kelopak: 0.06, pupil: 0.62, lebar: 1.15, senyum: -0.45, buka: 0.95, gigi: 1, pipi: 0 }, dongkol: { alis: 0.4, alisT: -0.01, kelopak: 0.4, pupil: 0.9, lebar: 0.5, senyum: -0.7, buka: 0 }, sayang: { alis: -0.4, alisT: 0.01, kelopak: 0.35, senyum: -0.6, lebar: 0.4 },
    gerah: { alis: -0.3, kelopak: 0.55, senyum: -0.4, buka: 0.4, lebar: 0.5, lidah: 0.9 }, mual: { alis: -0.35, alisT: 0.01, kelopak: 0.45, pupil: 0.6, senyum: -0.9, lebar: 0.7, buka: 0.05, pipi: 0 }, merem: { alis: 0.3, kelopak: 1, senyum: -0.8, lebar: 0.9, buka: 0.1, gigi: 1 }, polos: { alis: -0.1, alisT: 0.02, kelopak: 0.05, pupil: 0.8, senyum: -0.05, lebar: 0.3 }, datar: { alis: 0.05, kelopak: 0.5, senyum: -0.25, lebar: 0.4 }, ramah: { alis: -0.1, senyum: 0.8, kelopak: 0.35, lebar: 0.6, pipi: 0.5 } };
  for (const n in EX) EX[n] = Object.assign({}, Rig3D.EKSPRESI.kalem, EX[n]);
  const muka = (k, a, b, w) => { const A = EX[a], B = EX[b || a], q = b ? ss(w) : 0, o = {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach((c) => (o[c] = lerp(A[c] || 0, B[c] || 0, q))); k.setEkspresiLangsung(o); };
  const bicara = (k, u, a, b) => (k.st.bicara = u >= a && u < b ? 1.5 : 0);
  const RL = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); }, AK = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const tel = (k, s, ujung, jari, normal, bentuk, pole, w, pj) => { const j = jari.clone().normalize(); TanganX.telapak(k, s, ujung.clone().addScaledVector(j, -(pj == null ? 0.075 : pj)), normal, j, pole, w == null ? 1 : w); k.tangan(s, "santai", bentuk || "santai", w == null ? 1 : w); };
  const kepal = (k, s, p, atas, pole, w) => tel(k, s, p, atas, AK(k, s === "L" ? -1 : 1, 0, 0.2), "kepal", pole, w, 0.05);
  const taruh = (o, x, y, z, ry) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); o.updateMatrixWorld(true); };
  let cam, NEMPEL = []; const kamera = (...a) => (cam = a), getar = (t, g) => v3(Math.sin(t * 57), Math.sin(t * 71 + 1), 0).multiplyScalar(g);
  const pakaiHelm = (k, buka) => { helm.visible = true; helm.userData.kaca(buka || 0); k.topi(false); k.root.getObjectByName("rambutAtas").visible = false; NEMPEL.push(() => PR.tempelHelm(helm, k)); };
  const arahMotor = (x, z, miring) => { motor.visible = true; motor.position.set(x, 0, z); motor.rotation.set(0, -P / 2, 0); motor.rotateX(miring || 0); motor.updateMatrixWorld(true); };   // menghadap +Z

  function pose(t) {
    let i = 0; while (i < KARTU.length - 1 && t >= MULAI[i + 1]) i++; const u = t - MULAI[i]; NEMPEL = [];
    BENDA.forEach((o) => (o.visible = false)); for (const m of [mobil, mobilB]) { m.userData.spion.R.rotation.set(0, 0, 0); m.userData.setir.rotation.z = 0; m.userData.kabin.rotation.set(0, 0, 0); m.userData.rem(0); m.rotation.set(0, 0, 0); } bus.userData.kabin.rotation.set(0, 0, 0); bus.userData.ayun(0); for (const d in bus.userData.dinding) bus.userData.dinding[d].visible = true; cip.userData.update(-1); bau.visible = false;
    SEMUA.forEach((k) => { k.root.visible = false; k.root.quaternion.identity(); k.lihat(null); k.topi(true); k.tangan("L", "santai"); k.tangan("R", "santai"); Object.assign(k.st, { bicara: 0, mulutTambah: 0, kedipManual: null, simbolMata: null, simbolMulut: null, tembus: false, mulutMaks: 1.8 }); }); hijau(0); noda.set(0); joni.root.visible = true;

    if (i === 0 || i === 2) {   // G1 & G3 di mobil
      taruh(mobil, 0, 0, 0); const sp = mobil.userData.spion.R, kb = mobil.userData.kabin;
      if (i === 0) {
        const tK = 1.0, s = GK.sentak(u - tK, 4), am = seg(u, 1.7, 1.95); sp.rotation.y = u > tK ? 0.75 + 0.35 * s : 0; sp.rotation.z = 0.12 * s; kb.position.y = 0.006 * Math.sin(t * 31); kb.rotation.z = 0.012 * s; kb.updateMatrixWorld(true); mobil.userData.setir.rotation.z = 0.08 * Math.sin(u * 3) * (1 - seg(u, 0.8, 1));
        const kg = seg(u, tK, tK + 0.08) * (1 - am), hentak = am * (0.5 + 0.5 * Math.sin((u - 1.7) * 15)) * (u < 3.3 ? 1 : 0);
        GK.sopir(joni, mobil, { condong: 0.05 - 0.28 * kg + 0.3 * am + 0.06 * hentak, samping: 0.1 * am, kepala: [0.06 * hentak, -0.5 * seg(u, 1.15, 1.35) * (1 - am) - 0.1 * am, 0.05 * Math.sin(u * 30) * hentak], lepas: am > 0 ? "R" : "" });
        if (am > 0) kepal(joni, "R", RL(joni, -0.22, 1.16 + 0.06 * hentak, 0.34), AK(joni, 0, 1, 0.1), RL(joni, -0.7, 0.8, 0.1), am);
        joni.lihat(u < tK + 0.15 ? v3(-0.3, 1.2, 8) : u < 1.7 ? mobil.userData.spionTitik("R") : v3(-0.6, 1.2, 6)); if (u < tK) muka(joni, "santai"); else muka(joni, "kaget", "ngamuk", (u - 1.6) / 0.2); bicara(joni, u, 1.8, 3.3);
        const g = getar(t, 0.012 * Math.max(0, s) * (u > tK ? 1 : 0)); kamera(-0.55 + g.x, 1.28 + g.y, 2.95 - 0.12 * u, -0.46, 1.17, 0, 50);
      } else {
        const tk = seg(u, 2.2, 2.6); sp.rotation.y = -0.75; sp.rotation.z = -0.05; mobil.updateMatrixWorld(true); const usap = Math.sin(u * 5) * (1 - tk);
        GK.sopir(joni, mobil, { geser: [-0.17 * (1 - tk), 0.07 * (1 - tk), -0.02], condong: 0.3, samping: 0.3 - 0.1 * tk, putar: -0.15, kepala: [0.1 - 0.15 * tk, -0.45 + 0.45 * tk, 0.1 * usap], lepas: "R" });
        const r = sp.getObjectByName("rumah"), a = r.localToWorld(v3(-0.02 + 0.05 * usap, 0.12, 0.06)); tel(joni, "R", a.clone().lerp(RL(joni, -0.35, 1.15, 0.6), tk), v3(-0.9, -0.15, 0.3).lerp(v3(-0.4, 0.05, 0.9), tk), v3(0.1, -1, 0), tk > 0.5 ? "tunjuk" : "santai", RL(joni, -0.8, 0.6, 0.1), 1, 0.06);
        joni.lihat(tk < 0.5 ? a : v3(-1.2, 1.3, 8)); muka(joni, "sayang", "ngamuk", tk); bicara(joni, u, 0.5, 1.6); if (tk > 0.5) bicara(joni, u, 2.6, 4.1);
        kamera(-2.75, 1.62, 1.75 - 0.05 * u, -0.55, 1.14, 0.2, 48);
      }
    }
    else if (i === 1) {   // G2 motor menyenggol spion: setang di z spion (0,48) pada tK
      taruh(mobil, 0, 0, 0); const tK = 1.2, v = 6.5, z = 0.48 - 0.31 + (u - tK) * v, bl = Math.exp(-(((z + 0.4) / 1.6) ** 2)); arahMotor(-1.36 - 0.35 * (1 - bl), z, 0.16 * Math.sin(cl(z * 0.7, -P, P))); motor.userData.putarRoda(z);
      const s = GK.sentak(u - tK, 3); mobil.userData.spion.R.rotation.y = u > tK ? 0.75 + 0.4 * s : 0; mobil.userData.spion.R.rotation.z = 0.15 * s; mobil.userData.kabin.rotation.z = 0.01 * s;
      GerakMotor.duduk(joni, motor, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.25 }); pakaiHelm(joni, 0); GK.sopir(jb, mobil, {}); jb.root.visible = true; muka(jb, u < tK ? "santai" : "kaget");
      const g = getar(t, 0.015 * Math.max(0, s)); kamera(-2.7 + g.x, 1.25 + g.y, 3.3, -1.0, 1.0, 0.1, 35);
    }
    else if (i === 3) {   // G4 naik motor; helm terbuka; mobil biru di depan ngerem di 2,0
      const tR = 2.0, r = seg(u, tR, tR + 0.12), s = GK.sentak(u - tR, 4.5), am = seg(u, 2.7, 2.95), lap = seg(u, 0.5, 0.8) * (1 - seg(u, 1.6, 1.85)); arahMotor(0, 0, 0.03 * Math.sin(u * 2) * (1 - r)); motor.rotateZ(-0.06 * Math.max(0, s)); motor.userData.putarRoda(u < tR ? u * 5 : tR * 5); motor.updateMatrixWorld(true);
      taruh(mobilB, 0.35, 0, lerp(7.5, 3.55, seg(u, tR - 0.5, tR + 0.15))); mobilB.visible = u < 2.7; mobilB.userData.kabin.rotation.x = 0.03 * Math.max(0, s); mobilB.userData.rem(r);
      const hn = am * Math.max(0, Math.sin((u - 2.9) * 13)) * (u < 4.7 ? 1 : 0); const o = { x: -0.3, y: 0.82, tangan: "stang", condong: 0.1 + 0.4 * Math.max(0, s) + 0.14 * am + 0.06 * hn, angguk: 0.1 * lap + 0.05 * hn, toleh: 0.06 * Math.sin(u * 2) };
      if (lap > 0) { o.lepasL = true; } if (am > 0) o.lepasR = true; GerakMotor.duduk(joni, motor, o);
      if (lap > 0) { joni.st.tembus = true; const kp = joni.J.tengkorak; kp.updateWorldMatrix(true, false); const x = Math.sin(u * 9) * 0.09, d = kp.localToWorld(v3(0.04 + x, 0.04, 0.35)); tel(joni, "L", motor.localToWorld(v3(0.31, 1.0, -0.29)).lerp(d, lap), AK(joni, -1, 0.15, 0), AK(joni, 0, -0.1, -1), "santai", RL(joni, 0.8, 0.8, 0.4), 1, 0.04); }
      if (am > 0) kepal(joni, "R", motor.localToWorld(v3(0.31, 1.0, 0.29)).lerp(RL(joni, -0.3, 1.22 + 0.07 * hn, 0.35), am), AK(joni, 0, 1, 0.1), RL(joni, -0.8, 0.7, 0), 1);
      pakaiHelm(joni, 1); muka(joni, u < tR ? "gerah" : u < 2.7 ? "kaget" : "ngamuk"); bicara(joni, u, 2.9, 4.7); joni.lihat(u < tR ? v3(0.2, 1.2, 6) : v3(0.9, 1.1, 5));
      if (u < 2.7) kamera(-4.3, 1.4, 2.9, 0.1, 0.95, 1.0, 30); else kamera(-0.45, 1.22, 2.6 - 0.1 * (u - 2.7), -0.04, 1.2, 0, 45);
    }
    else if (i === 4 || i === 5) {   // G5 & G6 di bus (lantai bus = y 0)
      taruh(bus, 0, -bus.userData.lantai, 0); const ud = bus.userData; ud.dinding.kiri.visible = false; ud.dinding.kursiKiri.visible = false; ud.dinding.atap.visible = true; const tR = 1.7, cari = (s, z) => ud.gantungan.find((q) => q.s === s && Math.abs(q.z - z) < 0.05);
      const g = 0.5 * Math.sin(u * 2.4) * (i === 4 ? 1 - seg(u, 1.3, tR) : 0.3); let L = 0;
      if (i === 4) { L = u < tR ? 0 : seg(u, tR, tR + 0.16) * (1 - 0.0 * seg(u, 3.6, 4.2)); ud.ayun(0.12 * g + 0.5 * GK.sentak(u - tR, 1.2)); } else ud.ayun(0.1 * g);
      const kj = cari(-1, -0.6), kb2 = cari(-1, 0); ud.kabin.updateMatrixWorld(true);
      const bz = 0.5; bapak.root.visible = true; GK.gantung(bapak, t, { asal: [-0.05, bz], arah: P / 2, s: "L", ring: kb2.titik(), sumbu: v3(0, 0, 1), goyang: 0 }); bapak.J.perut.rotation.z += 0.05 * g; bapak.J.kepala.rotation.y += i === 4 ? 0.55 * seg(u, 2.4, 2.8) : 0.5; bapak.J.kepala.rotation.x += 0.25 * (i === 4 ? seg(u, 2.4, 2.8) : 0); bapak.lihat(i === 4 && u > 2.2 ? RL(joni, 0, 1.2, 0.5) : null); muka(bapak, i === 4 && u > 2.5 ? "ramah" : "datar");
      if (i === 4) {
        GK.gantung(joni, t, { asal: [-0.02, -0.52], arah: 0, s: "R", ring: L > 0.35 ? null : kj.titik(), sumbu: v3(0, 0, 1), goyang: g, lempar: L, kepalaTahan: 0.5 });
        if (L > 0) { const ge = 0.03 * Math.sin(u * 24) * seg(u, 2.6, 2.8); joni.J.kepala.rotation.z += ge; tel(joni, "L", RL(joni, 0.32, 1.2 + 0.05 * Math.sin(u * 20), 0.42), AK(joni, 0.3, 0.8, 0.5), AK(joni, 0, 0, 1), "buka", RL(joni, 0.9, 0.8, 0), L); if (L > 0.35) tel(joni, "R", RL(joni, -0.42, 1.28 + 0.05 * Math.sin(u * 22), -0.05), AK(joni, -0.5, 0.8, 0), AK(joni, 0, 0, 1), "buka", RL(joni, -0.9, 0.8, -0.2), 1); }
        muka(joni, u < tR ? "datar" : u < tR + 0.14 ? "kaget" : "merem"); bau.position.copy(bapak.posisi("bahuL")).add(v3(0.42, 0.16, -0.02)); bau.rotation.y = P / 2; NEMPEL.push(() => { bau.visible = true; bau.userData.update(t, seg(u, 2.1, 2.5)); }); hijau(0.75 * seg(u, 2.4, 4.0));
        const q = getar(t, 0.015 * Math.max(0, GK.sentak(u - tR, 4))); kamera(2.55 + q.x, 1.3 + q.y, 0.35, 0, 1.22, 0.1, 35);
      } else {
        bapak.root.visible = false; hijau(0.75); const n = [0.3, 1.3, 2.3].reduce((a, b) => a + Math.max(0, GK.sentak(u - b, 5)), 0); GK.gantung(joni, t, { asal: [0, -0.52], arah: 0, s: "R", ring: kj.titik(), sumbu: v3(0, 0, 1), goyang: g, lempar: 0.12 + 0.12 * n, kepalaTahan: 0.3 }); joni.J.kepala.rotation.y = [0.25, -0.25, 0][Math.min(2, Math.floor(Math.max(0, u - 0.2)))] * 1; joni.J.kepala.rotation.x += 0.1 * n;
        tel(joni, "L", RL(joni, 0.12, 0.98 + 0.02 * Math.sin(u * 6), 0.2), AK(joni, -1, 0.1, 0), AK(joni, 0, 0, -1), "santai", RL(joni, 0.7, 0.6, 0), 1, 0.05); muka(joni, "mual", "ngamuk", u < 3.4 ? n * 1.5 + 0.7 : 0.5); bicara(joni, u, 0.3, 1.0); if (u > 1.2) bicara(joni, u, 1.3, 2.0); if (u > 2.2) bicara(joni, u, 2.3, 3.4);
        kamera(0.12, 1.34, 1.35 - 0.05 * u, 0, 1.36, -0.5, 45);
      }
    }
    else if (i === 6) {   // G7 mobil lewat di belakang (arah +X) menerjang genangan
      const tC = 1.5, vx = 7; taruh(gen, 0, 0, -1.05); taruh(mobilB, (u - tC) * vx - 1.2, 0, -1.85, P / 2); mobilB.userData.putarRoda(u * vx); const kena = u - tC;
      if (kena < 0.12) Gerak.jalan(joni, u, { asal: [-1.05, 0.1], arah: P / 2, gaya: "santai" }); else { const x = joniX(tC + 0.12), m = seg(kena, 0.12, 0.25), rl = seg(kena, 1.2, 1.5); Gerak.diam(joni, t, { asal: [x, 0.1], arah: lerp(P / 2, 0.15, seg(kena, 1.2, 1.6)) }); joni.J.perut.rotation.x += 0.22 * m * (1 - rl); joni.J.kepala.rotation.x += 0.2 * m * (1 - rl); joni.root.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) tel(joni, s, RL(joni, sx * 0.42, 0.78, 0.12), AK(joni, sx * 0.8, -0.35, 0.3), AK(joni, 0, -0.4, 1), "buka", RL(joni, sx * 0.8, 0.9, -0.4), m * (1 - 0.35 * rl)); }
      cip.position.set(joni.root.position.x - 0.35, 0.02, -0.85); cip.userData.update(kena); noda.set(seg(kena, 0.22, 0.45)); muka(joni, kena < 0.1 ? "santai" : kena < 1.25 ? "merem" : "dongkol"); if (kena > 1.3) joni.lihat(v3(0.2, 1.3, 5));
      kamera(joni.root.position.x * 0.4 + 0.25, 1.15, 3.9, 0.1, 1.0, 0, 38);
    }
    else if (i === 7) {   // G8 terlonjak (klakson di 0,4) lalu teriak ke langit
      noda.set(1); const tl = u - 0.4, loncat = tl > 0 && tl < 0.5 ? Math.sin((tl / 0.5) * P) : 0, w = seg(u, 1.5, 1.8), h = w * (u < 4 ? 1 : 0); Gerak.diam(joni, t, { asal: [0, 0], arah: 0.1 }); if (tl > 0 && tl < 1.1) Gerak.kaget(joni, t, t - tl, { asal: [0, 0], arah: 0.1 });
      if (w > 0) { joni.J.perut.rotation.x -= 0.2 * w; joni.J.dada.rotation.x -= 0.12 * w; joni.J.kepala.rotation.x -= 0.42 * w; joni.J.kepala.rotation.z += 0.04 * Math.sin(u * 31) * h; joni.root.updateMatrixWorld(true); const g = 0.015 * Math.sin(u * 40) * h; for (const [s, sx] of [["L", 1], ["R", -1]]) kepal(joni, s, RL(joni, sx * 0.43, 1.4 + g, 0.16), AK(joni, sx * 0.15, 1, 0.1), RL(joni, sx * 0.9, 0.6, -0.1), w); }
      muka(joni, tl < 0 ? "dongkol" : u < 1.5 ? "kaget" : "ngamuk"); bicara(joni, u, 1.7, 4); if (u > 1.7 && u < 4) joni.st.mulutTambah = 0.6;
      kamera(0.25, lerp(1.3, 2.5, seg(u, 1.4, 2.4)), lerp(2.9, 2.2, seg(u, 1.4, 2.4)), 0, lerp(1.05, 1.15, w), 0, 40);
    }
    else if (i === 8 || i === 11) {   // G9 & G12 main HP
      if (i === 8) Gerak.jalan(joni, u, { asal: [0, -1.2], arah: 0, gaya: "santai" }); else Gerak.diam(joni, t, { asal: [0, 0], arah: 0 }); const an = i === 8 ? 1 : 1 - seg(u, 0.3, 0.6);
      joni.root.updateMatrixWorld(true); joni.J.kepala.rotation.x += 0.3 * an; const c = RL(joni, -0.05, 1.0, 0.33); hp.visible = true; hp.position.copy(c); hp.quaternion.copy(joni.root.quaternion); hp.rotateY(P); hp.rotateX(0.65); hp.updateMatrixWorld(true);
      tel(joni, "R", hp.localToWorld(v3(0.015, 0.02, -0.022)), AK(joni, 0.45, 0.75, 0.3), hp.localToWorld(v3(0, 0, 1)).sub(hp.position).normalize(), { jari: [0.35, 0.4, 0.45, 0.5], jempol: 0.35, sebar: 0 }, RL(joni, -0.7, 0.5, 0), 1, 0.06);
      const kt = 0.012 * Math.sin(u * 14) * an; tel(joni, "L", hp.localToWorld(v3(-0.015, 0.0 + kt, 0.03)), AK(joni, -0.7, 0.3, 0.4), hp.localToWorld(v3(0, 0, -1)).sub(hp.position).normalize(), "tunjuk", RL(joni, 0.7, 0.5, 0), i === 8 ? 1 : an, 0.09);
      if (i === 8) { joni.lihat(c); muka(joni, "santai"); const z = joni.root.position.z; kamera(0.55, 1.2, z + 3.0, 0, 0.98, z, 42); }
      else { joni.lihat(an > 0.5 ? c : v3(0, 1.4, 5)); muka(joni, "santai", "polos", (u - 0.3) / 0.25); const kd = (a) => (u > a && u < a + 0.16 ? Math.sin(((u - a) / 0.16) * P) : 0); joni.st.kedipManual = Math.max(kd(1.3), kd(1.75)); kamera(0.05, 1.42, 2.1 - 0.12 * u, 0, 1.36, 0, 55); }
    }
    else if (i === 9) {   // G10 di motor: dua tangan ke sisi helm, angkat, wajah terlihat
      arahMotor(0, 0, 0.0); const pg = seg(u, 0.3, 0.8), ak = seg(u, 1.0, 1.5), tr = seg(u, 1.6, 2.1), am = seg(u, 2.1, 2.3), hn = am * Math.max(0, Math.sin((u - 2.2) * 13)) * (u < 3.6 ? 1 : 0); GerakMotor.duduk(joni, motor, { x: -0.3, y: 0.82, tangan: "stang", condong: 0.05 + 0.16 * am + 0.05 * hn, lepasL: pg > 0, lepasR: pg > 0, angguk: 0.12 * pg * (1 - ak) - 0.02 });
      helm.visible = true; helm.userData.kaca(0); joni.topi(false); joni.root.getObjectByName("rambutAtas").visible = true; PR.tempelHelm(helm, joni); const p0 = helm.position.clone(), q0 = helm.quaternion.clone(), p1 = p0.clone().add(v3(0, 0.4, 0.2)), p2 = RL(joni, 0, 0.88, 0.36); helm.position.copy(p0).lerp(p1, ak).lerp(p2, tr); helm.quaternion.copy(q0); helm.updateMatrixWorld(true);
      for (const [s, sx] of [["L", 1], ["R", -1]]) { const st = motor.localToWorld(v3(0.31, 1.0, -sx * 0.29)), h = helm.localToWorld(v3(sx * 0.36, -0.06, 0.02)); if (pg > 0) { joni.st.tembus = true; tel(joni, s, st.lerp(h, pg), AK(joni, -sx * 0.1, 1, 0.2), AK(joni, -sx, 0, 0), "santai", RL(joni, sx * 1.0, 0.8, -0.1), 1, 0.02); } }
      if (ak < 0.35) joni.root.getObjectByName("rambutAtas").visible = false; muka(joni, "dongkol", "ngamuk", am); bicara(joni, u, 2.3, 3.6); joni.lihat(v3(0.1, 1.2, 6)); kamera(0.95, 1.6, 2.7 - 0.08 * u, 0, 1.2, 0, 42);
    }
    else if (i === 10) {   // G11 sopir bus di balik kaca depan
      taruh(bus, 0, -bus.userData.lantai, 0); const s = GK.sentak(u - 0.3, 4), am = seg(u, 0.8, 1.0), hn = am * Math.max(0, Math.sin((u - 0.9) * 13)) * (u < 2.5 ? 1 : 0); bus.userData.kabin.rotation.x = 0.012 * s; bus.userData.ayun(0.4 * s); bus.updateMatrixWorld(true);
      GK.sopir(joni, bus, { condong: 0.1 + 0.3 * Math.max(0, s) + 0.18 * am + 0.06 * hn, lepas: am > 0 ? "R" : "", kepala: [0.05 * hn, 0, 0.04 * Math.sin(u * 28) * am] }); if (am > 0) kepal(joni, "R", RL(joni, -0.24, 1.2 + 0.07 * hn, 0.36), AK(joni, 0, 1, 0.1), RL(joni, -0.8, 0.8, 0), am);
      muka(joni, u < 0.3 ? "dongkol" : u < 0.8 ? "kaget" : "ngamuk"); bicara(joni, u, 1.0, 2.5); joni.lihat(v3(-0.3, 0.6, 9)); kamera(-0.5, 1.2, 6.4 - 0.1 * u, -0.58, 1.18, 3, 50);
    }
    return i;
  }
  function joniX(u0) { Gerak.jalan(joni, u0, { asal: [-1.05, 0.1], arah: P / 2, gaya: "santai" }); return joni.root.position.x; }
  function update(t) {
    t = cl(t, 0, DUR - 0.001); const i = pose(t); SEMUA.forEach((k) => k.root.visible && k.update(t, 1 / 30)); NEMPEL.forEach((f) => f());
    camera.position.set(cam[0], cam[1], cam[2]); camera.lookAt(cam[3], cam[4], cam[5]); camera.fov = Sinematik.lensa(cam[6]); camera.updateProjectionMatrix(); key.target.position.set(cam[3], cam[4] - 0.3, cam[5]); key.position.copy(key.target.position).add(v3(4, 7, 6)); key.target.updateMatrixWorld();
    isi.position.copy(camera.position).add(v3(0, 0.5, 0)); isi.target.position.set(cam[3], cam[4], cam[5]); isi.target.updateMatrixWorld();
    S.set({ saturasi: 1.05, kontras: 1.04, suhu: 0.04, vignette: 0.2, dof: 0, mblur: 0, aberasi: 0 }); S.render(t); const e = document.getElementById("time"); if (e) e.textContent = t.toFixed(1) + " · " + KARTU[i][0];
  }
  let main = false, t0 = 0, tm = 0; const seek = document.getElementById("seek"), btn = document.getElementById("play"); seek.max = DUR; btn.onclick = () => { main = !main; btn.textContent = main ? "❚❚ Jeda" : "▶ Putar"; t0 = performance.now() / 1000 - tm; }; seek.oninput = () => { tm = +seek.value; t0 = performance.now() / 1000 - tm; update(tm); };
  (function loop() { requestAnimationFrame(loop); if (main) { tm = (performance.now() / 1000 - t0) % DUR; seek.value = tm; update(tm); } })();
  window.LabJalan = { update, render: update, DUR, MULAI, KARTU }; update(0.5);
})();
