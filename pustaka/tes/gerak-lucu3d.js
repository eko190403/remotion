// ==========================================================================
// GERAK-LUCU3D.JS — gerak komedi untuk Rig3D dengan prinsip animasi (pustaka bersama). Pasang setelah gerak-tambahan3d.js + tangan3d.js.
// Prinsip: ancang-ancang -> aksi cepat -> kelewatan (overshoot) -> tahan -> gerak susulan. u = detik sejak mulai. Deterministik.
//   GerakLucu.tunjuk(k, t, u, { asal, arah, ke:V, s })      tarik tangan ke belakang, hentak menunjuk, bergetar
//   GerakLucu.terbungkuk(k, t, u, { asal, arah })           tertawa: badan terlempar ke belakang lalu terlipat, menepuk paha
//   GerakLucu.nangis(k, t, u, { asal, arah, gaya:"kucek"|"langit", kuat })
//   GerakLucu.lompatSenang(k, t, u, { asal, arah, n })      jongkok gepeng -> melar di udara -> mendarat gepeng (n kali)
//   GerakLucu.kunyah(k, t, u, { asal, arah, tBeku, tLanjut, tusuk })  mengunyah; membeku di tBeku; tLanjut = mengunyah lagi
//   GerakLucu.cat(k, t, u, { asal, arah, target:V, kuas })  jongkok mengecat, sapuan kuas bolak-balik
//   GerakLucu.sodor(k, t, u, { asal, arah, benda, tarik })  menyodorkan piring dengan dua tahap
//   GerakLucu.toleh(k, u, ke:V, { maks })                   LAPIS: kepala menoleh dengan kelewatan
//   GerakLucu.AirMata(scene) -> { update(t, [[k, kuat]...]), sembunyi() }
//   GerakLucu.gepeng(k, s)  s<1 gepeng, >1 melar (volume tetap). Panggil gepeng(k,1) tiap awal frame.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const pegas = (x, f, d) => (x <= 0 ? 0 : 1 - Math.exp(-(d || 7) * x) * Math.cos((f || 14) * x));                   // 0 -> 1 dengan kelewatan
  const lok = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(new V(x, y, z)); }, arahL = (k, x, y, z) => new V(x, y, z).applyQuaternion(k.root.quaternion);
  const tel = (k, s, p, n, j, pole, w) => TanganX.telapak(k, s, lok(k, ...p), arahL(k, ...n), arahL(k, ...j), lok(k, ...pole), w);
  const EK = {
    TAWA: { alis: -0.2, alisT: 0.02, miring: 0, kelopak: 0.3, pupil: 1, lebar: 1.25, senyum: 1, buka: 1.35, gigi: 1, pipi: 0.8 }, RAUNG: { alis: -0.6, alisT: 0.02, miring: 0, kelopak: 0.92, pupil: 1, lebar: 1.1, senyum: -0.9, buka: 1.75, gigi: 1, pipi: 0.5 },
    BEKU: { alis: 0, alisT: 0.015, miring: 0, kelopak: 0, pupil: 0.45, lebar: 0.3, senyum: -0.1, buka: 0.05, gigi: 0, pipi: 0 }, NGERI: { alis: -0.3, alisT: 0.035, miring: 0, kelopak: 0, pupil: 0.4, lebar: 0.9, senyum: -0.5, buka: 0.9, gigi: 1, pipi: 0 },
    POLOS: { alis: -0.05, alisT: 0.03, miring: 0.5, kelopak: 0.1, pupil: 1.1, lebar: 0.35, senyum: 0.1, buka: 0.05, gigi: 0, pipi: 0.2 }, KUNYAH: { alis: -0.1, alisT: 0.01, miring: 0, kelopak: 0.45, pupil: 1, lebar: 0.5, senyum: 0.5, buka: 0.1, gigi: 0, pipi: 0.7 }
  };
  const gepeng = (k, s) => { const g = 1 / Math.sqrt(s), d = k.D.skala || 1; k.root.scale.set(d * g, d * s, d * g); };
  const tinggiBahu = (k) => k.U.pinggul + 0.03 + k.U.bahuY, panjang = (k) => k.U.lengan[0] + k.U.lengan[1];

  function tunjuk(k, t, u, o) {
    o = o || {}; const s = o.s || "R", sx = s === "L" ? 1 : -1, y = tinggiBahu(k), T = panjang(k), bX = k.U.bahuX;
    Gerak.diam(k, t, o); const an = ss(u / 0.22) * (1 - ss((u - 0.22) / 0.06)), ak = pegas(u - 0.24, 22, 9), gm = u > 0.3 ? Math.sin(u * 46) * 0.008 * Math.exp(-(u - 0.3) * 3) : 0;
    k.J.perut.rotation.x += -0.16 * an + 0.14 * ak; k.J.dada.rotation.y += sx * (-0.3 * an + 0.22 * ak); k.J.kepala.rotation.x += -0.14 * an + 0.12 * ak; gepeng(k, 1 - 0.05 * an + 0.04 * Math.exp(-Math.max(0, u - 0.26) * 14) * (u > 0.26 ? 1 : 0)); k.root.updateMatrixWorld(true);
    const bl = lok(k, sx * (bX + 0.16), y - 0.12, -0.12), dp = lok(k, sx * (bX - 0.05) + gm, y - 0.04, T * 0.96), w = ss(u / 0.14); TanganX.telapak(k, s, bl.lerp(dp, ak), arahL(k, 0, -1, 0.1), arahL(k, 0, 0.05, 1), lok(k, sx * (bX + 0.6), y - 0.5, 0), w); k.tangan(s, "santai", "tunjuk", w);
  }
  function terbungkuk(k, t, u, o) {
    Gerak.diam(k, t, o); const an = ss(u / 0.25) * (1 - ss((u - 0.3) / 0.2)), lp = pegas(u - 0.4, 9, 5), d = Math.abs(Math.sin(u * 10.5)), y = tinggiBahu(k);
    k.J.perut.rotation.x += -0.3 * an + (0.72 + 0.1 * d) * lp; k.J.dada.rotation.x += -0.12 * an + (0.2 + 0.06 * d) * lp; k.J.kepala.rotation.x += -0.35 * an - (0.5 + 0.12 * d) * lp; k.J.kepala.rotation.z += 0.12 * Math.sin(u * 5) * lp; k.J.bahuL.position.y += 0.02 * d * lp; k.J.bahuR.position.y += 0.02 * d * lp; gepeng(k, 1 + 0.05 * an - 0.035 * d * lp); k.root.updateMatrixWorld(true);
    const D = k.J.perut, tp = Math.max(0, Math.sin(u * 10.5)); TanganX.telapak(k, "L", D.localToWorld(new V(0.14, 0.1, 0.2)), arahL(k, -0.2, 0, -1), arahL(k, -1, -0.25, 0.1), lok(k, 0.8, 0.6, -0.2), lp);
    tel(k, "R", [-0.16, k.U.pinggul - 0.12 + 0.16 * tp, 0.17], [0, -0.3, -1], [0.2, -1, 0.1], [-0.8, y - 0.3, 0], lp); k.tangan("L", "santai", "buka", 0.7); k.tangan("R", "santai", "buka", 0.8); k.setEkspresiLangsung(EK.TAWA); k.st.mulutMaks = 2; k.st.mulutTambah = 0.3 * d;
  }
  function nangis(k, t, u, o) {
    o = o || {}; const m = o.kuat == null ? 1 : o.kuat, w = ss(u / 0.3) * m, r = Math.sin(u * 16), g = Math.sin(u * 3.4), y = tinggiBahu(k), T = panjang(k), bX = k.U.bahuX, R = k.U.kepalaR; Gerak.diam(k, t, o); k.setEkspresiLangsung(EK.RAUNG); k.st.mulutMaks = 2; k.st.mulutTambah = 0.12 * Math.abs(r) * w;
    k.J.perut.rotation.x += -0.1 * w + 0.05 * g * w; k.J.kepala.rotation.x += (o.gaya === "langit" ? -0.42 : -0.12) * w; k.J.kepala.rotation.z += 0.09 * g * w; k.J.bahuL.position.y += 0.018 * Math.abs(r) * w; k.J.bahuR.position.y += 0.018 * Math.abs(r) * w; gepeng(k, 1 - 0.02 * Math.abs(r) * w); k.root.updateMatrixWorld(true);
    if (o.gaya === "langit") for (const [s, sx] of [["L", 1], ["R", -1]]) { tel(k, s, [sx * (bX + 0.2 + 0.05 * g), y + T * 0.62 + 0.03 * r, 0.16], [0, 0, 1], [sx * 0.25, 1, 0], [sx * (bX + 0.7), y - 0.2, -0.1], w); k.tangan(s, "santai", "buka", w); }
    else { const h = k.posisi("kepala"); for (const [s, sx] of [["L", 1], ["R", -1]]) { const q = h.clone().add(arahL(k, sx * (R * 0.5 + 0.012 * Math.sin(u * 13 + sx)), R * 0.72 + 0.01 * Math.cos(u * 13), R * 1.04)); TanganX.telapak(k, s, q.add(arahL(k, sx * 0.03, -0.07, 0.02)), arahL(k, 0, 0.1, -1), arahL(k, -sx * 0.4, 1, -0.1), lok(k, sx * (bX + 0.6), y - 0.4, 0.2), w); k.tangan(s, "santai", "genggam", 0.8 * w); } }
  }
  function lompatSenang(k, t, u, o) {
    o = o || {}; const n = o.n || 2, D = 0.62, i = Math.floor(u / D), q = u < 0 || i >= n ? null : (u - i * D) / D, y = tinggiBahu(k), T = panjang(k), bX = k.U.bahuX; let g = 1, h = 0, jk = 0;
    if (q != null) { if (q < 0.28) { jk = ss(q / 0.28); g = 1 - 0.16 * jk; } else if (q < 0.86) { const a = (q - 0.28) / 0.58; h = 0.34 * 4 * a * (1 - a); g = lerp(0.84, 1 + 0.14 * Math.cos(P * a) ** 2 * (a < 0.5 ? 1 : 0.5), ss(a / 0.22)); } else { const a = (q - 0.86) / 0.14; g = 1 - 0.17 * Math.sin(P * a); } } else if (u >= n * D) g = 1 + 0.07 * Math.exp(-(u - n * D) * 8) * Math.sin((u - n * D) * 24);
    Gerak.diam(k, t, o); const w = ss((u + 0.05) / 0.2), up = cl(h / 0.34, 0, 1); k.root.position.y = h; gepeng(k, g); k.J.kepala.rotation.x -= 0.18 * up; k.setEkspresiLangsung("senang"); k.st.mulutTambah = 0.2 * up;
    if (h > 0.01) for (const s of ["L", "R"]) { const sx = s === "L" ? 1 : -1; k.ik("kaki" + s, lok(k, sx * 0.13, 0.08 + 0.17 * up, -0.1 - 0.06 * up), lok(k, sx * 0.3, 0.6, 1)); }
    for (const [s, sx] of [["L", 1], ["R", -1]]) { tel(k, s, [sx * (bX + lerp(0.14, 0.22, up)), lerp(y - 0.1 - 0.2 * jk, y + T * 0.66, up), 0.14], [0, 0, 1], [sx * 0.3, lerp(0.3, 1, up), 0.3], [sx * (bX + 0.7), y - 0.4, -0.1], w); k.tangan(s, "santai", "genggam", w); }
  }
  function kunyah(k, t, u, o) {
    o = o || {}; const tb = o.tBeku == null ? 99 : o.tBeku, tl = o.tLanjut == null ? 99 : o.tLanjut, beku = u >= tb && u < tl, uu = beku ? tb : u, f = uu * 11, y = tinggiBahu(k), R = k.U.kepalaR, lm = ss((u - tl) / 0.3);
    Gerak.diam(k, beku ? t - (u - tb) : t, o); k.J.kepala.rotation.x += 0.05 * Math.sin(f) * (u >= tl ? 0.5 * lm : 1) + (beku ? 0.05 : 0); k.J.kepala.rotation.z += 0.05 * Math.sin(f * 0.5); k.root.updateMatrixWorld(true);
    const gg = cl(ss((uu + 0.75) / 0.4) * (1 - ss((uu - 0.35) / 0.3)), 0, 1), h = k.posisi("kepala"), mul = h.clone().add(arahL(k, -0.03, R * 0.33, R * 1.06)), dk = lok(k, -0.17, y - 0.2, 0.34), tg = dk.clone().lerp(mul.clone().add(arahL(k, -0.16, -0.06, 0.07)), gg); TanganX.telapak(k, "R", tg, arahL(k, 0.9, 0.1, 0.2), arahL(k, 0.4, 0.5, 0.3), lok(k, -0.75, y - 0.45, 0.1), 1); k.tangan("R", "santai", "cubit", 1);
    kacamata(k, beku ? ss((u - tb - 0.25) / 0.18) : u >= tl ? 1 - 0 * lm : 0); if (beku) { k.setEkspresiLangsung(u - tb < 0.12 ? EK.KUNYAH : EK.BEKU); k.st.mulutTambah = 0; k.st.kedipManual = 0; gepeng(k, 1 + 0.03 * Math.exp(-(u - tb) * 9) * Math.cos((u - tb) * 30)); }
    else { k.setEkspresiLangsung(u >= tl ? EK.POLOS : EK.KUNYAH); k.st.mulutTambah = 0.16 * Math.max(0, Math.sin(f)) * (u >= tl ? lm : 1); gepeng(k, 1); }
    if (o.tusuk) { k.root.updateMatrixWorld(true); const a = k.posisi("tanganR").add(arahL(k, 0.05, 0.055, 0.05)), d = arahL(k, lerp(0.35, 0.85, gg), lerp(0.9, 0.35, gg), lerp(0.25, -0.35, gg)).normalize(); o.tusuk.visible = true; o.tusuk.position.copy(a); o.tusuk.quaternion.setFromUnitVectors(new V(0, 1, 0), d); }
  }
  // kacamata merosot 0..1 (mata terlihat) · warnaTangan(k, "#hex" | null, "L"|"R")
  function kacamata(k, v) { const g = k.root.getObjectByName("kacamata"); if (g) g.rotation.x = 0.28 * v; }
  function warnaTangan(k, h, s) { for (const q of s ? [s] : ["L", "R"]) { const g = k.root.getObjectByName("telapak" + q); if (!g) continue; g.traverse((m) => { if (!m.isMesh || m.userData.garisTepi) return; if (!m.userData.asli) { m.userData.asli = m.material; } if (!h) { m.material = m.userData.asli; return; } if (!m.userData.cat || m.userData.catW !== h) { m.userData.cat = m.userData.asli.clone(); m.userData.cat.color = new T3.Color(h).convertSRGBToLinear(); m.userData.catW = h; } m.material = m.userData.cat; }); } }
  function cat(k, t, u, o) {
    const sw = Math.sin(u * 5.2), an = Math.cos(u * 5.2), tg = o.target.clone().add(arahL(k, 0.09 * sw, 0.03 * Math.abs(an), 0)); GerakX.jongkokRaih(k, t, { asal: o.asal, arah: o.arah, turun: 1, raih: 1, target: tg.clone().add(arahL(k, -0.06, 0.12, -0.12)), s: "R", bentuk: "cubit", lihat: o.target });
    k.J.kepala.rotation.z += 0.1 * sw; k.root.updateMatrixWorld(true); const a = k.posisi("tanganR"); if (o.kuas) { o.kuas.visible = true; const d = tg.clone().sub(a).normalize(); o.kuas.position.copy(a).addScaledVector(d, 0.04); o.kuas.quaternion.setFromUnitVectors(new V(0, 1, 0), d); o.kuas.rotateY(0.4 * sw); } k.setEkspresiLangsung("kalem");
  }
  function sodor(k, t, u, o) {
    o = o || {}; Gerak.diam(k, t, o); const an = ss(u / 0.2) * (1 - ss((u - 0.22) / 0.12)), ak = pegas(u - 0.25, 13, 6), y = tinggiBahu(k), T = panjang(k); k.J.perut.rotation.x += -0.1 * an + 0.18 * ak; k.J.kepala.rotation.x -= 0.1 * ak; k.root.updateMatrixWorld(true);
    tel(k, "R", [-0.1, y - 0.22 - 0.03 * an, lerp(0.2, T * 0.88, ak)], [0, 1, 0.1], [0.6, 0, 1], [-0.75, y - 0.5, -0.1], 1); k.tangan("R", "santai", "buka", 0.6); if (o.benda) { o.benda.visible = true; o.benda.position.copy(k.posisi("tanganR")).add(arahL(k, 0.05, 0.035, 0.1)); o.benda.rotation.set(0.04 * Math.sin(u * 20) * Math.exp(-u * 2), (o.arah || 0), 0); } k.setEkspresiLangsung("senang");
  }
  function toleh(k, u, ke, o) { o = o || {}; const h = k.posisi("kepala"), d = ke.clone().sub(h); let a = Math.atan2(d.x, d.z) - k.root.rotation.y; a = cl(Math.atan2(Math.sin(a), Math.cos(a)), -(o.maks || 0.95), o.maks || 0.95); const w = pegas(u, 15, 8), an = ss(u / -0.12 + 0) * 0; k.J.kepala.rotation.y += a * w + an; k.J.dada.rotation.y += a * 0.15 * w; k.J.kepala.rotation.x += 0.06 * Math.sin(P * cl(u / 0.22, 0, 1)); k.lihat(u > -0.12 ? ke : null); }
  function AirMata(scene) {
    const N = 120, im = new T3.InstancedMesh(new T3.SphereGeometry(0.02, 8, 6), new T3.MeshStandardMaterial({ color: new T3.Color("#6fd0ff").convertSRGBToLinear(), roughness: 0.1, emissive: new T3.Color("#1a6aa8").convertSRGBToLinear(), emissiveIntensity: 0.35 }), N), D = new T3.Object3D(); im.frustumCulled = false; im.userData.tanpaTinta = true; scene.add(im);
    return { mesh: im, sembunyi() { im.count = 0; }, update(t, L) { let n = 0; for (const [k, kuat] of L) for (const sx of [1, -1]) { const h = k.posisi("kepala"), R = k.U.kepalaR; for (let i = 0; i < 9 && n < N; i++) { const L0 = 0.62, q = ((t / L0 + i / 9 + (sx > 0 ? 0.05 : 0)) % 1), v = kuat; if (v <= 0.02) continue; const x = sx * (R * 0.42 + q * (0.16 + 0.04 * (i % 3)) * v), y = R * 0.95 + (0.5 * q - 1.5 * q * q) * 0.36 * v, z = R * 0.95 + q * 0.12; D.position.copy(h).add(arahL(k, x, y, z)); D.scale.setScalar((0.55 + 0.6 * (1 - q)) * (0.7 + 0.3 * v)); D.scale.y *= 1.35; D.updateMatrix(); im.setMatrixAt(n++, D.matrix); } } im.count = n; im.instanceMatrix.needsUpdate = true; } };
  }
  window.GerakLucu = { tunjuk, terbungkuk, nangis, lompatSenang, kunyah, cat, sodor, toleh, AirMata, kacamata, warnaTangan, gepeng, pegas, EK };
})();
