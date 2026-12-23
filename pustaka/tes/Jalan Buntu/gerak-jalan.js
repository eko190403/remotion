/* GERAK "JALAN BUNTU" — GerakJalan. Semua deterministik. Lokal tokoh: +z maju, +x = KIRI tokoh. Dihitung di tanah datar lalu dinaikkan (naik) ke lereng kerikil.
   pincang(k, t, o)          jalan/lari pincang kaki KANAN (langkah kanan singkat, badan oleng ke kiri, telapak menyerong). o = opsi Gerak.jalan + { kuat }
   cangkuli(k, t, u, o, cangkul, { naik, dalam })  mencangkul; return { mata:V, g, hantam } ; CANGKUL.T periode, CANGKUL.H fase hantam
   adang · halau · kibas · sandar · tarik · pegangMap · sodorSurat · geleng · tunduk · lutut gemetar · setir · palu */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, v3 = (x, y, z) => new V(x, y, z);
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(new V(x, y, z)); }, arahL = (k, x, y, z) => new V(x, y, z).applyQuaternion(k.root.quaternion).normalize();
  const tBahu = (k) => k.U.pinggul + 0.03 + k.U.bahuY, pjL = (k) => k.U.lengan[0] + k.U.lengan[1];
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);
  const naik = (k, y) => { k.root.position.y += y; k.root.updateMatrixWorld(true); };

  function pincang(k, t, o) {
    Gerak.resetBahu(k); o = Gerak.ukuranK(k, o); const G = Gerak.gayaJalan(o), a = 0.42 * (o.kuat == null ? 1 : o.kuat), lari = o.gaya === "lari", pR = lari ? 0.62 : 0.8;
    const p = t / G.siklus, f = (x) => x + a / (2 * P) * (Math.sin(2 * P * (x - pR)) + Math.sin(2 * P * pR)), tw = f(p) * G.siklus, S = Gerak.keadaanJalan(tw, G), q = S.pose, ph = f(p) % 1, jR = Math.max(0, Math.cos(2 * P * (ph - pR))), jL = Math.max(0, Math.cos(2 * P * (ph - pR + 0.5))), m = o.kuat == null ? 1 : o.kuat;   // jR: berat di kaki kanan (sakit)
    q.pinggulP[1] -= (0.055 * jR ** 1.4 - 0.012 * jL) * m; q.pinggulP[0] += (0.035 * jL - 0.03 * jR) * m; q.pinggul[2] += (0.13 * jR - 0.03 * jL) * m; q.perut[2] += (-0.2 * jR + 0.05 * jL) * m; q.dada[2] += -0.06 * jR * m; q.kepala[2] += 0.14 * jR * m; q.perut[0] += 0.07 * m + 0.06 * jR * m; q.lenganL[2] += 0.28 * jR * m; q.lenganR[2] -= 0.1 * m;
    const R = S.kaki.R; R.yaw = -0.42 * m; R.y *= 1 - 0.55 * m; R.pitch *= 1 - 0.5 * m; R.x -= 0.02 * m; Gerak.terapkan(k, S, o); return Object.assign(S, { jR });
  }

  const CANGKUL = { T: 1.35, H: 0.68 };
  function bungkuk(k, t, o, w) {
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, oo)), Q = S.pose; w = cl(w, -0.4, 1.25); Q.perut[0] += 0.6 * w; Q.dada[0] += 0.3 * w; Q.kepala[0] -= 0.22 * w; Q.pinggulP[2] -= 0.04 * w; Q.pinggulP[1] -= 0.025 * Math.max(0, w);
    const LD = oo.lebarDiam; S.kaki.L.x = LD + 0.05; S.kaki.R.x = -LD - 0.06; S.kaki.L.z = 0.12; S.kaki.R.z = -0.12; S.kaki.R.yaw = -0.4; Gerak.terapkan(k, S, oo); Gerak.jagaLantai(k); return S;
  }
  function pegangCangkul(k, C, th, pos, yaw) { C.visible = true; C.position.copy(pos); C.rotation.set(th, yaw, 0, "YXZ"); C.updateMatrixWorld(true); const d = (y, z) => v3(Math.sin(yaw) * z, y, Math.cos(yaw) * z), ar = d(Math.cos(th), Math.sin(th)), hd = d(-Math.sin(th), Math.cos(th));
    k.genggamBatang("L", C.localToWorld(v3(0, 0.1, 0)), ar, hd, lok(k, 0.6, 0.35, 0.0), 1); k.genggamBatang("R", C.localToWorld(v3(0, 0.46, 0)), ar, hd, lok(k, -0.6, 0.35, 0.0), 1); }
  function cangkuli(k, t, u, o, C, q) {
    q = q || {}; const c = ((u % CANGKUL.T) + CANGKUL.T) % CANGKUL.T / CANGKUL.T, dl = q.dalam == null ? 0.16 : q.dalam, A = 0.72, B = 2.06 + dl * 0.75, H = CANGKUL.H, th = c < 0.5 ? lerp(B, A, ss(c / 0.5)) : c < 0.56 ? A : c < H ? lerp(A, B, ((c - 0.56) / (H - 0.56)) ** 2) : B, g = (th - A) / (B - A), yaw = o.arah || 0;
    bungkuk(k, t, o, -0.12 + 0.82 * g); const a = lok(k, 0.02, 1.02, 0.16), b = lok(k, 0.02, 0.62 - dl * 0.35, 0.36); pegangCangkul(k, C, th, a.lerp(b, g), yaw); if (q.naik) { naik(k, q.naik); C.position.y += q.naik; C.updateMatrixWorld(true); }
    const mata = C.localToWorld(v3(0, 1.1, 0.16)); k.lihat(mata); return { mata, g, c };
  }
  // meratakan kerikil: cangkul ditarik-dorong rendah
  function ratain(k, t, u, o, C, q) { q = q || {}; const s = Math.sin(u * 5.2), g = 0.5 + 0.5 * s; bungkuk(k, t, o, 0.62 + 0.16 * g); pegangCangkul(k, C, 2.12 + 0.06 * g, lok(k, 0.02, 0.68, 0.18 + 0.2 * g), o.arah || 0); if (q.naik) { naik(k, q.naik); C.position.y += q.naik; C.updateMatrixWorld(true); } const m = C.localToWorld(v3(0, 1.1, 0.16)); k.lihat(m); return { mata: m, s }; }
  // cangkul dipanggul di bahu kanan sambil jalan pincang
  function panggul(k, C) { k.root.updateMatrixWorld(true); C.visible = true; const sh = k.J.perut.localToWorld(v3(-k.U.bahuX - 0.015, k.U.bahuY + 0.075, 0)), d = v3(-0.42, 0.5, -0.76).applyQuaternion(k.root.quaternion).normalize(), q = new T3.Quaternion().setFromUnitVectors(v3(0, 1, 0), d); C.quaternion.copy(q); C.rotateY(P); C.position.copy(sh).addScaledVector(d, -0.5); C.updateMatrixWorld(true); const f = d.clone().negate(); k.genggamBatang("R", C.localToWorld(v3(0, 0.12, 0)), d, arahL(k, 0, 0.5, 0.86).negate(), lok(k, -0.7, tBahu(k) - 0.5, 0.1), 1); return f; }
  // berdiri bertumpu pada gagang cangkul (mata di bawah)
  function sandar(k, t, o, C, w) { Gerak.diam(k, t, o); w = w == null ? 1 : w; k.J.perut.rotation.x += 0.1 * w; k.root.updateMatrixWorld(true); const a = lok(k, -0.02, 0, 0.36), yaw = o.arah || 0; C.visible = true; C.position.set(a.x, 1.02, a.z); C.rotation.set(P - 0.05, yaw, 0, "YXZ"); C.updateMatrixWorld(true); const p = C.localToWorld(v3(0, 0.02, 0)); for (const [s, sx, y] of [["R", -1, 0.04], ["L", 1, 0.085]]) TanganX.telapak(k, s, p.clone().add(v3(0, y, 0)).add(arahL(k, sx, 0, -0.55).multiplyScalar(0.075)), v3(0, -1, 0), arahL(k, -sx, 0, 0.35), lok(k, sx * 0.75, 0.75, -0.05), w); k.tangan("L", "santai", "genggam", 0.45); k.tangan("R", "santai", "genggam", 0.45); }

  function adang(k, t, u, o) {   // mengadang: dua lengan dibentang, kuda-kuda, telapak ke depan
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), w = ss(u / 0.28), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, oo)), q = S.pose, y = tBahu(k), T = pjL(k), g = Math.sin(u * 7) * 0.03; S.kaki.L.x = oo.lebarDiam + 0.12 * w; S.kaki.R.x = -oo.lebarDiam - 0.12 * w; S.kaki.L.yaw = 0.3; S.kaki.R.yaw = -0.4; q.pinggulP[1] -= 0.05 * w; q.perut[0] += 0.06 * w; Gerak.terapkan(k, S, oo);
    for (const [s, sx] of [["L", 1], ["R", -1]]) { tel(k, s, [sx * (k.U.bahuX + T * 0.8), y + 0.04 + sx * g, T * 0.34], [0, 0.05, 1], [sx * 0.45, 1, 0], [sx * 1.1, y - 0.6, -0.1], w); k.tangan(s, "santai", "buka", w); } Gerak.jagaLantai(k);
  }
  function halau(k, t, u, o) {   // mengusir: tangan kiri & kanan mengibas "hus, balik sana"
    Gerak.diam(k, t, o); const w = ss(u / 0.25), y = tBahu(k), T = pjL(k), f = Math.sin(u * 11); k.J.perut.rotation.x += 0.1 * w + 0.03 * f; k.root.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) { const g = Math.sin(u * 11 + (sx > 0 ? 0.6 : 0)); tel(k, s, [sx * (k.U.bahuX + 0.1), y - 0.12 + 0.07 * g, T * (0.7 + 0.16 * g)], [0, -0.75 + 0.5 * g, 0.65], [0, 0.4 + 0.5 * g, 1], [sx * 0.9, y - 0.7, -0.1], w); k.tangan(s, "santai", "buka", w); }
  }
  function kibas(k, u, KB, o) {   // LAPIS di atas gerak lain: sarung dikibaskan di atas kepala dengan tangan kanan; kain menyapu kiri-kanan
    o = o || {}; const f = u * (o.laju || 6.2), s = Math.sin(f), y = tBahu(k), T = pjL(k), w = ss(u / 0.3); k.root.updateMatrixWorld(true); const h = lok(k, -k.U.bahuX - 0.2 + 0.15 * s, y + T * 0.8 - 0.05 * Math.cos(f * 2), 0.16); TanganX.telapak(k, "R", h, arahL(k, 0, 0.1, 1), arahL(k, 0.35 * s, 1, 0.1), lok(k, -k.U.bahuX - 0.75, y - 0.15, -0.15), w); k.tangan("R", "santai", "genggam", 1);
    const pg = k.posisi("tanganR").add(arahL(k, 0, 1, 0.1).multiplyScalar(0.07)), lag = Math.cos(f - 0.5); KB.atur(pg, arahL(k, 0.95 * -lag, 0.42 - 0.35 * Math.abs(lag) + 0.35 * (1 - lag * lag), -0.35), u, { L: 0.95, W: 0.66, sisi: v3(0, 1, 0.2), amp: 0.09 }); return pg;
  }
  function panggil(k, u) {   // LAPIS: tangan kiri menunjuk-ajak masuk (ayun dari depan ke samping belakang)
    const g = 0.5 + 0.5 * Math.sin(u * 7.4), y = tBahu(k), T = pjL(k); tel(k, "L", [k.U.bahuX + lerp(0.2, 0.42, g), y + 0.06, T * lerp(0.75, 0.1, g)], [-0.6, 0, -0.8 + g], [0.8, 0.15, lerp(0.8, -0.2, g)], [1.0, y - 0.6, -0.2], ss(u / 0.25)); k.tangan("L", "santai", "buka", 1);
  }
  function tarik(k, t, u, o) {   // menarik tambang ke belakang: kuda-kuda, badan rebah menjauh, hentakan berirama. return titik genggam [R, L]
    Gerak.resetBahu(k); const oo = Gerak.ukuranK(k, o), f = u * 4.2, h = 0.5 + 0.5 * Math.sin(f), S = Gerak.keadaanDiam(t, Object.assign({ alami: false }, oo)), q = S.pose, y = tBahu(k), T = pjL(k); S.kaki.L.x = oo.lebarDiam + 0.04; S.kaki.R.x = -oo.lebarDiam - 0.05; S.kaki.L.z = 0.3; S.kaki.R.z = -0.16; S.kaki.R.yaw = -0.5; q.pinggulP[1] -= 0.12 + 0.03 * h; q.pinggulP[2] -= 0.14 + 0.07 * h; q.perut[0] += -0.16 - 0.12 * h; q.kepala[0] += 0.16 + 0.06 * h; Gerak.terapkan(k, S, oo); k.root.updateMatrixWorld(true);
    const A = lok(k, -0.03, y - 0.22 - 0.02 * h, T * 0.86 - 0.1 * h), B = lok(k, 0.05, y - 0.25 - 0.02 * h, T * 0.55 - 0.1 * h), ar = arahL(k, 0, 0.05, 1); k.genggamBatang("R", A, ar, arahL(k, 1, 0, 0), lok(k, -0.7, y - 0.6, -0.1), 1); k.genggamBatang("L", B, ar, arahL(k, -1, 0, 0), lok(k, 0.8, y - 0.6, -0.1), 1); k.tangan("L", "genggam"); k.tangan("R", "genggam"); Gerak.jagaLantai(k); return [k.posisi("tanganR").clone().add(arahL(k, 0.03, 0, 0.07)), k.posisi("tanganL").clone().add(arahL(k, -0.03, 0, 0.07))];
  }
  function pegangMap(k, M, w) {   // LAPIS: tumpukan map didekap lengan kiri di sisi dada
    k.root.updateMatrixWorld(true); M.visible = true; const D = k.J.perut, r = k.U.badan[2][1], dl = k.U.dalam || 0.8, c = new V(0.085, k.U.bahuY - 0.27, r * dl + 0.075); M.position.copy(D.localToWorld(c.clone())); D.getWorldQuaternion(M.quaternion); M.quaternion.multiply(new T3.Quaternion().setFromEuler(new T3.Euler(-0.08, 0.16, 0.14))); M.updateMatrixWorld(true);
    const p = M.localToWorld(v3(0.045, -0.12, 0.062)), n = v3(0, 0, -1).applyQuaternion(M.quaternion), j = v3(-1, 0.28, 0).applyQuaternion(M.quaternion); TanganX.telapak(k, "L", p.addScaledVector(j, -0.06), n, j, lok(k, 0.62, tBahu(k) - 0.62, 0.02), w == null ? 1 : w); k.tangan("L", "santai", "buka", 0.35);
  }
  const geleng = (k, u, w) => { k.J.kepala.rotation.y += 0.34 * Math.sin(u * 8.5) * (w == null ? 1 : w); };
  function tanganKe(k, s, tgt, n, j, w, bentuk) { const sx = s === "L" ? 1 : -1; TanganX.telapak(k, s, tgt, n, j, lok(k, sx * 0.8, tBahu(k) - 0.55, -0.05), w == null ? 1 : w); k.tangan(s, "santai", bentuk || "cubit", w == null ? 1 : w); }
  function pegangSetir(k, tr, o) { o = o || {}; const g = tr.userData.kabin, T = (x, y, z) => g.localToWorld(v3(x, y, z)), st = o.putar || 0; tr.updateMatrixWorld(true); for (const [s, sx] of [["L", 1], ["R", -1]]) { if (o.lepas === s) continue; const a = (sx > 0 ? 0.35 : P - 0.35) + st, r = 0.2, lx = Math.cos(a) * r, ly = Math.sin(a) * r, p = T(-0.45 + lx, 2.0 + ly * 0.54, 2.46 - ly * 0.84); k.genggamBatang(s, p, v3(-Math.sin(a), Math.cos(a) * 0.54, -Math.cos(a) * 0.84).applyQuaternion(tr.quaternion), v3(0, -0.8, 0.5).applyQuaternion(tr.quaternion), lok(k, sx * 0.7, 0.75, 0.1), 1); k.tangan(s, "genggam"); } }
  window.GerakJalan = { cl, ss, lerp, lok, arahL, tBahu, pjL, tel, naik, pincang, CANGKUL, cangkuli, ratain, panggul, sandar, adang, halau, kibas, panggil, tarik, pegangMap, geleng, tanganKe, pegangSetir, bungkuk };
})();
