/* SABUT KELAPA — 58 adegan (DAFTAR_ADEGAN.md v1), VO vo/vo_final.mp3. Cek: node lembar.js Sabut_Kelapa.html SabutKelapa out.jpg 1 58 1 270 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI;
  const GP = GerakPohon.buat(K), KATA = window.KATA_SABUT, DUR = +(KATA[KATA.length - 1][2] + 0.45).toFixed(3);
  const TS = [0.0, 2.0, 3.9, 5.7, 7.7, 10.0, 11.9, 14.7, 16.8, 17.8, 19.2, 21.6, 23.6, 25.9, 27.7, 29.5, 31.5, 33.7, 35.9, 37.4, 39.0, 41.2, 42.1, 44.2, 45.5, 48.0, 49.2, 51.0, 52.4, 55.2, 56.2, 58.5, 59.8, 63.4, 65.0, 66.1, 68.7, 71.9, 74.5, 77.1, 79.5, 80.3, 81.9, 83.2, 85.2, 87.7, 88.9, 90.5, 93.4, 96.1, 98.2, 100.9, 102.9, 106.5, 109.4, 111.5, 112.8, 114.6];
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const w = tk("w", "wulan", "Wulan"), g = tk("g", "pak_gimin", "Pak Gimin"), e = ["nia", "bu_yayuk", "tegar", "bu_retno", "mbah_giman"].map((n, i) => tk("e" + i, n, "Warga"));
  // ---------- bahan ----------
  const MT = {}, mat = (h, r) => MT[h + r] || (MT[h + r] = new T3.MeshStandardMaterial({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }));
  const m = (geo, h, par, x, y, z) => { const o = new T3.Mesh(geo, mat(h)); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const box = (p, h, a, b, c, x, y, z) => m(new T3.BoxGeometry(a, b, c), h, p, x, y, z), cyl = (p, h, r0, r1, t, x, y, z, n) => m(new T3.CylinderGeometry(r0, r1, t, n || 14), h, p, x, y, z), bola = (p, h, r, x, y, z) => m(new T3.SphereGeometry(r, 12, 9), h, p, x, y, z);
  const grup = (par, x, y, z) => { const o = new T3.Group(); o.position.set(x || 0, y || 0, z || 0); (par || scene).add(o); return o; };
  let R = 7; const rnd = () => ((R = (R * 16807) % 2147483647) / 2147483647);
  const BENDA = [], bd = (n, o) => { o.name = n; BENDA.push(o); return o; };
  // gunungan butiran (InstancedMesh): jenis sabut / serat / serbuk
  const tumpuk = (par, n, jari, tinggi, geo, h, x, z) => { const im = new T3.InstancedMesh(geo, mat(h, 0.95), n), d = new T3.Object3D(); for (let i = 0; i < n; i++) { const r = Math.sqrt(rnd()) * jari, a = rnd() * P * 2, y = tinggi * (1 - r / jari) * Math.pow(rnd(), 0.35); d.position.set(Math.cos(a) * r, y + 0.03, Math.sin(a) * r); d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); d.scale.setScalar(0.75 + rnd() * 0.5); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.castShadow = im.receiveShadow = true; im.userData.tanpaTinta = geo.type !== "SphereGeometry"; const o = grup(par, x, 0, z); o.add(im); return o; };
  const gSabut = () => new T3.SphereGeometry(0.11, 8, 6).scale(1.35, 0.75, 0.9), gSerat = () => new T3.CylinderGeometry(0.004, 0.004, 0.24, 4), gSerbuk = () => new T3.DodecahedronGeometry(0.028);
  const WS = "#8a5a2c", WR = "#c99a55", WB = "#5a3418";
  // ---------- tanah & set (rumah x=0, pasar x=30, warung x=60) ----------
  SetKampung.rapi = true;
  { const L = SetKampung.latarJauh(scene, {}).grup; L.position.x = 30; [...L.children].forEach((o) => { if ((o.position.x || o.position.z) && o.position.y < 5 && o.position.z > -15) L.remove(o); }); }   // tak ada pohon di depan kamera
  const tanah = m(new T3.PlaneGeometry(96, 13).rotateX(-P / 2), "#b08a5c", scene, 30, 0, 2.6); tanah.castShadow = false;   // halaman tanah; selebihnya rumput
  for (let i = 0; i < 90; i++) { const o = bola(scene, i % 2 ? "#9a7a50" : "#a89478", 0.03 + rnd() * 0.03, -10 + rnd() * 80, 0.005, -3.6 + rnd() * 2); o.scale.y = 0.4; o.castShadow = false; }
  const rumah = (x, z, w1, atap, kanopi, ry) => SetKampung.rumahKampung(scene, x, z, ry || 0, w1, { atap, kanopi, lebar: 4.6, dalam: 3.6 });
  rumah(-3.4, -8.2, ["#ffe0a0", "#f0cc88"], "#b8502a", "#3a8ac8"); rumah(4.6, -9, ["#a8dcc0", "#94c8ac"], "#8a3a2a", "#d8503a"); rumah(-11, -10, ["#ffb8a0", "#eca48c"], "#3a6a9a", "#2aa86a");
  rumah(27, -8.4, ["#ffc89a", "#f0b88a"], "#8a3a2a", "#2aa86a"); rumah(34.4, -8.8, ["#9ad0ff", "#8ac0f0"], "#b8502a", "#e8b030"); rumah(41, -10, ["#f4c0e0", "#e4b0d0"], "#4a7a3a", "#3a8ac8"); rumah(60, -7, ["#fff0c8", "#ecdcb0"], "#3f7a56", "#d8503a");
  [[0.7, -11.5, 4.2, 0.9], [9.5, -12, 4.8, 1.1], [30.6, -12.5, 4.6, 1], [38, -13, 4, 0.9], [55, -11, 4.6, 1], [65, -11, 4.4, 1]].forEach((q) => SetKampung.pohonRapi(scene, ...q));
  [[-7.4, -6.5, 6, 0.1], [11.5, -8, 6.4, 0.08], [23, -7, 6.2, 0.1], [38.6, -7, 5.8, 0.08], [55.4, -5.5, 6, 0.1]].forEach((q) => SetKampung.kelapa(scene, ...q)); [[1.2, -7.6], [30.8, -7.6], [64, -6]].forEach((q) => SetKampung.pisang(scene, ...q));
  [[0.4, -5.2, 0.8], [7.8, -5.4, 0.9], [-6.6, -5, 0.9], [30.3, -5.4, 0.8], [31.4, -5.7, 0.7], [37.6, -5.6, 0.9], [23.8, -5.4, 0.9], [57, -4.6, 0.8], [63.4, -4.6, 0.9]].forEach((q) => SetKampung.semakRapi(scene, ...q));
  [[-2.6, -4.9, 0], [2.0, -4.9, 1], [7.0, -5.0, 2], [24.9, -4.6, 1], [29.4, -4.6, 0], [32.0, -5.0, 1], [36.8, -5.0, 0], [57.9, -3.6, 1], [62.2, -3.6, 2]].forEach(([x, z, k]) => SetKampung.tanamanPot(scene, x, 0, z, k));
  const meja = (par, x, z, lebar, h) => { const o = grup(par, x, 0, z); box(o, h || "#9a6a3c", lebar, 0.06, 0.7, 0, 0.78, 0); for (const a of [-1, 1]) for (const c of [-1, 1]) box(o, "#7a5030", 0.06, 0.78, 0.06, a * (lebar / 2 - 0.08), 0.39, c * 0.28); return o; };
  // ---------- props ----------
  const gunung = bd("gunungan", tumpuk(scene, 700, 1.7, 1.25, gSabut(), WS, -3, -1.6)), sisa = bd("sabutSedikit", tumpuk(scene, 40, 0.6, 0.25, gSabut(), WS, -1.5, 0.3));
  const serbuk = bd("tumpukSerbuk", tumpuk(scene, 1400, 1.1, 0.5, gSerbuk(), WB, 3.2, -1.8)), seratT = bd("tumpukSerat", tumpuk(scene, 700, 0.65, 0.45, gSerat(), WR, 1.4, -0.4));
  const gerobak = bd("gerobak", grup()); box(gerobak, "#5a7a9a", 1.3, 0.35, 0.8, 0, 0.6, 0); for (const z of [-0.45, 0.45]) { m(new T3.TorusGeometry(0.25, 0.035, 8, 26), "#2a2a2e", gerobak, 0.2, 0.28, z); for (let i = 0; i < 4; i++) box(gerobak, "#b8a078", 0.48, 0.03, 0.02, 0.2, 0.28, z).rotation.z = i * P / 4; cyl(gerobak, "#8a6440", 0.05, 0.05, 0.07, 0.2, 0.28, z, 10).rotation.x = P / 2; } tumpuk(gerobak, 60, 0.55, 0.3, gSabut(), WS, 0, 0).position.y = 0.75;
  const sepeda = (nama, gonceng) => { const s = bd(nama, grup()), roda = []; for (const x of [-0.55, 0.55]) { const r = grup(s, x, 0.34, 0); m(new T3.TorusGeometry(0.31, 0.03, 8, 30), "#1a1a1e", r); for (let i = 0; i < 4; i++) box(r, "#b8bec4", 0.6, 0.012, 0.012).rotation.z = i * P / 4; roda.push(r); }
    const pipa = (a, b) => { const d = v3(...b).sub(v3(...a)), o = cyl(s, "#d8382a", 0.022, 0.022, d.length(), 0, 0, 0, 8); o.position.copy(v3(...a).addScaledVector(d, 0.5)); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
    [[[-0.55, 0.34, 0], [-0.05, 0.34, 0]], [[-0.05, 0.34, 0], [-0.22, 0.8, 0]], [[-0.55, 0.34, 0], [-0.22, 0.8, 0]], [[-0.22, 0.75, 0], [0.36, 0.78, 0]], [[-0.05, 0.34, 0], [0.36, 0.78, 0]], [[0.55, 0.34, 0], [0.33, 0.98, 0]]].forEach((q) => pipa(...q));
    box(s, "#2a2a2e", 0.24, 0.05, 0.12, -0.23, 0.85, 0); box(s, "#2a2a2e", 0.05, 0.04, 0.42, 0.33, 1.0, 0); if (gonceng) box(s, "#8a8f96", 0.42, 0.04, 0.26, -0.62, 0.72, 0); const engkol = grup(s, -0.05, 0.34, 0); for (const q of [-1, 1]) { box(engkol, "#2a2a2e", 0.03, 0.15, 0.02, 0, q * 0.07, q * 0.07); box(engkol, "#2a2a2e", 0.1, 0.025, 0.09, 0, q * 0.14, q * 0.12); }
    s.userData.roda = roda; s.userData.engkol = engkol; return s; };
  const spLama = sepeda("sepeda"), spBaru = sepeda("sepedaBaru", 1);
  const uang = bd("uang", Properti.uang({ nominal: 50 })), receh = bd("receh", Properti.uang({ nominal: 5 })); scene.add(uang, receh);
  const kipas = bd("kipasUang", grup()); for (let i = 0; i < 9; i++) { const o = Properti.uang({ nominal: 100 }), b = grup(kipas, 0, 0, i * 0.004), a = (i - 4) * -0.2; b.rotation.z = a; o.rotation.set(P / 2, 0, 0); o.scale.setScalar(1.5); const u = grup(b, 0, 0.13, 0); u.rotation.z = P / 2; u.add(o); }
  const buku = PropHujan.buku(); scene.add(buku); bd("buku", buku);
  const drumAir = bd("drumAir", grup(null, 0, 0, 0.5)); cyl(drumAir, "#2f5f9a", 0.45, 0.42, 0.7, 0, 0.35, 0, 24); const air = cyl(drumAir, "#8a6a42", 0.43, 0.43, 0.02, 0, 0.71, 0, 24); tumpuk(drumAir, 12, 0.3, 0.05, gSabut(), WS, 0, 0).position.y = 0.66;
  const pakuD = [], drumP = bd("drumPaku", grup()), putar = grup(drumP, 0, 0.75, 0); cyl(putar, "#a8432c", 0.33, 0.33, 0.8, 0, 0, 0, 24).rotation.z = P / 2; for (let i = 0; i < 60; i++) { const a = i % 12 / 12 * P * 2, x = -0.32 + Math.floor(i / 12) * 0.16, p = cyl(putar, "#d8dde2", 0.002, 0.014, 0.1, x, Math.cos(a) * 0.37, Math.sin(a) * 0.37, 6); p.rotation.x = a; pakuD.push(p); }
  for (const x of [-0.46, 0.46]) box(drumP, "#6a4526", 0.08, 0.8, 0.5, x, 0.4, 0); box(drumP, "#2a2a2e", 0.3, 0.05, 0.14, 0.2, 0.16, 0.5); const rantai = m(new T3.TorusGeometry(0.2, 0.015, 6, 20), "#2a2a2e", drumP, 0.52, 0.45, 0.15); rantai.rotation.y = P / 2; rantai.scale.y = 1.7;
  const pemukul = bd("pemukul", grup()); cyl(pemukul, "#c8a060", 0.05, 0.03, 0.55, 0, 0.2, 0);
  const keset = (par, x, y, z, miring) => { const o = grup(par, x, y, z); box(o, WR, 0.5, 0.05, 0.32); box(o, WB, 0.42, 0.052, 0.24); box(o, WR, 0.3, 0.054, 0.13); if (miring) { o.rotation.y = (rnd() - 0.5) * 1.4; o.scale.set(1, 1, 1 + rnd() * 0.5); o.rotation.z = (rnd() - 0.5) * 0.2; } return o; };
  const ksT = bd("kesetTangan", keset(scene, 0, 0, 0));
  const lapak = bd("lapak", meja(scene, 30, 0, 2.2)); const rapi = [0, 1, 2, 3].map((i) => keset(lapak, -0.62, 0.84 + i * 0.055, 0)), mir = Array.from({ length: 10 }, (_, i) => keset(lapak, 0.55 + rnd() * 0.1, 0.84 + i * 0.055, 0, 1));
  const kantong = (par, x, y, z) => { const o = grup(par, x, y, z); box(o, "#e8e4da", 0.17, 0.22, 0.1, 0, 0.11, 0); box(o, "#3f7a3a", 0.171, 0.06, 0.101, 0, 0.12, 0); bola(o, WB, 0.055, 0, 0.23, 0).scale.y = 0.45; return o; };
  const jajar = bd("barisKantong", grup(lapak, 0, 0.81, 0)), ktg = Array.from({ length: 21 }, (_, i) => kantong(jajar, -0.95 + (i % 7) * 0.2, 0, -0.2 + Math.floor(i / 7) * 0.17)); scene.add(jajar);
  const kT = bd("kantongTangan", kantong(scene, 0, 0, 0));
  const tanaman = (par, x, y, z, s, layu) => { const o = grup(par, x, y, z); o.scale.setScalar(s || 1); cyl(o, layu ? "#8a7a3a" : "#4a8a32", 0.008, 0.012, 0.28, 0, 0.14, 0, 6); for (let i = 0; i < 9; i++) { const a = i * 2.3, d = bola(o, layu ? "#b09a4a" : "#3fae3a", 0.05, Math.cos(a) * 0.06, 0.12 + i * 0.022, Math.sin(a) * 0.06); d.scale.set(1.2, 0.25, 0.7); d.rotation.set(0, -a, layu ? -0.9 : 0.25); } if (!layu) for (let i = 0; i < 3; i++) cyl(o, "#d8281e", 0.012, 0.002, 0.07, Math.cos(i * 2) * 0.05, 0.17 + i * 0.03, Math.sin(i * 2) * 0.05, 6); return o; };
  const cabai = bd("cabai", tanaman(scene, 3.2, 0.45, -1.55, 1.7)), cabaiL = bd("cabaiLapak", tanaman(scene, 31, 0.81, 0.15, 1.1));
  const lg = bd("lapakGimin", meja(scene, 34, 0.2, 1.8, "#8a7a4a")), bibit = []; for (let i = 0; i < 12; i++) { const x = -0.7 + (i % 6) * 0.28, z = -0.14 + Math.floor(i / 6) * 0.28; cyl(lg, "#b8582c", 0.08, 0.06, 0.12, x, 0.87, z); bibit.push([tanaman(lg, x, 0.92, z, 0.75), tanaman(lg, x, 0.92, z, 0.75, 1)]); }
  const layu = (v) => bibit.forEach(([a, b]) => { a.visible = !v; b.visible = v; });
  const jemur = bd("jemuran", grup(null, 1.2, 0, 1.2)); for (const x of [-0.8, 0.8]) box(jemur, "#7a5030", 0.05, 1.0, 0.05, x, 0.5, 0); box(jemur, "#7a5030", 1.7, 0.03, 0.03, 0, 0.98, 0); for (let i = 0; i < 90; i++) cyl(jemur, WR, 0.004, 0.004, 0.3 + rnd() * 0.15, -0.75 + i / 60, 0.8, rnd() * 0.04, 4);
  const terpal = bd("terpal", grup(null, 1.0, 0, 0.8)); box(terpal, "#2f7ac0", 2.2, 0.02, 1.5, 0, 0.012, 0); tumpuk(terpal, 700, 0.8, 0.06, gSerbuk(), WB, 0, 0);
  const sumur = bd("ember", grup(null, 0.3, 0, 0.9)); cyl(sumur, "#c0392b", 0.34, 0.27, 0.4, 0, 0.2, 0, 24); const airE = m(new T3.CircleGeometry(0.32, 24).rotateX(-P / 2), "#7a5230", sumur, 0, 0.405, 0); airE.material = airE.material.clone();
  const dudukan = bd("dudukan", grup()); box(dudukan, "#8a6440", 0.62, 0.3, 0.56);
  const cuci = bd("cuci", meja(scene, 60, 0.45, 1.6)); for (let i = 0; i < 9; i++) cyl(cuci, "#f4f4f0", 0.15, 0.11, 0.025, -0.55, 0.83 + i * 0.027, 0); cyl(cuci, "#8ac0d8", 0.3, 0.24, 0.16, 0.2, 0.9, 0);
  const piring = bd("piring", grup()); cyl(piring, "#f4f4f0", 0.14, 0.1, 0.02, 0, 0, 0);
  const mj = bd("mejaAnyam", meja(scene, 0, 0.5, 1.2)); const anyam = keset(mj, 0, 0.84, 0);
  const sekop = bd("sekop", grup()); cyl(sekop, "#8a6440", 0.02, 0.02, 1.0, 0, 0.5, 0, 8); box(sekop, "#9aa0a6", 0.22, 0.26, 0.03, 0, 0, 0);
  const hujan = bd("rintik", grup()); for (let i = 0; i < 260; i++) box(hujan, "#cfe4f4", 0.008, 0.3, 0.008, 3 + (rnd() - 0.5) * 6, rnd() * 4, -1.5 + (rnd() - 0.5) * 6).castShadow = false; hujan.children.forEach((o) => (o.userData.tanpaTinta = true));
  // ---------- bantu ----------
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const D = (k, x, z, a, t, ex) => { k.root.visible = true; k.setEkspresiLangsung(ex || "senang"); Gerak.diam(k, t + x, { asal: [x, z], arah: a || 0 }); k.tangan("L", "santai"); k.tangan("R", "santai"); return k; };
  const jalan = (k, t, x, z, a, ex) => { k.root.visible = true; k.setEkspresiLangsung(ex || "senang"); Gerak.jalan(k, t % 2, { asal: [x, z], arah: a, gaya: "santai" }); k.root.position.x = x; k.root.position.z = z; };
  const maju = (k) => v3(0, 0, 1).applyQuaternion(k.root.quaternion);
  const tg = (k, s, x, y, z) => { k.root.updateMatrixWorld(true); const p = k.root.localToWorld(v3(x, y, z)); GP.tg(k, s, p, v3(0, -1, 0), maju(k)); return p; };   // tangan ke titik lokal tokoh
  const ayun = (t, f) => Math.sin(t * (f || 5));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; if (!b.parent) scene.add(b); b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  // ---------- genggaman (jari sungguhan memegang, bukan telapak terbuka) ----------
  const aL = (k, x, y, z) => v3(x, y, z).applyQuaternion(k.root.quaternion), dun = (k, x, y, z) => { k.root.updateMatrixWorld(true); return k.root.localToWorld(v3(x, y, z)); };
  const batang = (k, s, o, x, y, z, arah) => { const p = dun(k, x, y, z), d = aL(k, ...arah).normalize(); taruh(o, p.x, p.y, p.z); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d); GP.genggam(k, s, p, d, aL(k, s === "R" ? 1 : -1, -0.2, 0.1)); return p; };
  const apit = (k, x, y, z, half, a) => { for (const [s, q] of [["L", 1], ["R", -1]]) { GP.cekam(k, s, dun(k, x + q * half, y, z), aL(k, -q, 0, 0), aL(k, 0, 0.25, 1), 0, 0.05); GP.jari(k, s, a || 0.25, a || 0.3, 0.2); } return dun(k, x, y, z); };   // dua tangan mengapit benda
  const jepit = (k, s, x, y, z) => { const q = s === "R" ? 1 : -1, p = dun(k, x, y, z); GP.cekam(k, s, p, aL(k, q, 0, 0.1), aL(k, 0, 0.5, 1), 0, 0.075); GP.jari(k, s, 0.75, 0.7, 0.7); return p; };   // menjepit uang/kertas
  const muncul = (...a) => a.forEach((b) => (b.visible = true));
  // kamera: titik, tinggi bingkai awal->akhir, arah, naik
  const C = (p, h0, h1, yaw, naik, geser) => (s, u) => K.frontal(v3(p[0] + (geser ? lerp(-geser, geser, ss(u)) : 0), p[1], p[2]), { tinggi: h0, tinggi1: h1 == null ? h0 * 0.92 : h1, yaw: yaw || 0, naik: naik == null ? 0.1 : naik, mm: 45, gg: 0.04 })(s, u);
  const LB = (h) => [0, 9, h, "lbl"], SIM = [0, 9, "Simulasi, hasil bisa beda", "catatan"], J = [0, 2.6, "SABUT JADI CUAN?!", "judul"];
  const SHOT = [], X = (n, c, a, o) => { const i = SHOT.length; SHOT.push(Object.assign({ t: i ? TS[i] : 0, n: (i + 1) + " " + n, w: "siang", m: "cerah", c, a }, o || {})); };
  const rmh = () => muncul(gunung, serbuk);
  // ===== DEMO 1 =====
  X("serah sepeda", C([0.1, 1.0, 0], 4.5, 4.1, 0.25, 0.04), (s, t) => { D(w, -0.85, 0, 0.9, t, "kalem"); D(e[4], 1.0, 0, -0.9, t); taruh(spLama, 0.05 + 0.2 * ss(s), 0, 0.25); tg(w, "L", 0.15, 1.0, 0.45); const q = jepit(e[4], "R", -0.16, 1.12, 0.42); taruh(uang, q.x - 0.05, q.y + 0.03, q.z, 0, P / 2); }, { teks: [J] });
  X("gunungan", (s, u) => C([-1.4, 1.0, -0.6], 3.6, 6.6, 0.1, 0.2)(s, u), (s, t) => { muncul(gunung); taruh(gerobak, -0.9, 0, 0.3); D(w, -0.1, 0.9, -0.3, t, "senang"); }, { teks: [LB("2.000 SABUT")] });
  const tulisBuku = (ling) => { taruh(mj, 0, 0, 0.5); anyam.visible = false; taruh(buku, 0, 0.82, 0.55, P); };
  X("target", C([0, 1.2, 0.3], 2.7, 2.3, 0.0, 0.5), (s, t) => { rmh(); D(w, 0, -0.1, 0, t, "senang"); tulisBuku(); tg(w, "R", -0.1 + 0.04 * ayun(t, 9), 0.9, 0.5); }, { teks: [LB("TARGET<br>5 JUTA")] });
  X("Gimin menunjuk", C([0, 1.1, 0], 4.6, 4.2, -0.2), (s, t) => { muncul(gunung, lg); taruh(lg, 3, 0, -0.4); D(w, -0.9, 0.5, 1.2, t, "kalem"); D(g, 0.9, 0.2, -1.1, t, "kalem"); tg(g, "R", -0.3, 1.15, 0.6); });
  X("Gimin tertawa", C([0.9, 1.15, 0.2], 2.6, 2.2, -0.15), (s, t) => { muncul(gunung); D(g, 0.9, 0.2, -0.35 + 0.06 * ayun(t, 9), t, "senang"); g.root.position.y = 0.04 * Math.abs(ayun(t, 11)); tg(g, "R", -0.15, 0.62 + 0.08 * ayun(t, 11), 0.25); });
  X("ejek naik sabut", C([-0.1, 1.0, 0.2], 4.4, 4.0, 0.15), (s, t) => { muncul(gunung); D(g, 0.6, 0.3, -0.7, t, "senang"); g.root.position.y = 0.07 * Math.abs(ayun(t, 7)); tg(g, "L", 0.22, 0.95, 0.4 + 0.1 * ayun(t, 7)); tg(g, "R", -0.22, 0.95, 0.4 - 0.1 * ayun(t, 7)); D(w, -0.9, 0.3, 0.8, t, "marah"); });
  X("Wulan yakin", C([0, 1.25, 0], 2.4, 1.7, 0.1, -0.05), (s, t) => { rmh(); D(w, 0, 0, 0.1, t, "senang"); tg(w, "R", -0.05, 1.05, 0.3); });
  X("rendam", C([0, 0.8, 0.5], 1.9, 1.6, 0.3, 0.6), (s, t) => { rmh(); muncul(drumAir); D(w, 0, -0.2, 0, t, "kalem"); const d = 0.05 * ayun(t, 6); tg(w, "R", -0.15, 0.78 + d, 0.6); tg(w, "L", 0.15, 0.78 - d, 0.6); });
  const pukul = (s, t) => { const f = Math.abs(ayun(t, 7)); taruh(mj, 0, 0, 0.5); anyam.visible = false; D(w, 0, -0.1, 0, t, "kalem"); batang(w, "R", pemukul, -0.24, 0.98 + 0.24 * f, 0.34, [0.12, 1.1 * f - 0.12, 1]); tg(w, "L", 0.3, 0.88, 0.42); for (let i = 0; i < 4; i++) { const o = sabutMeja[i]; o.visible = true; o.position.set(-0.2 + i * 0.13, 0.88, 0.6); } };
  const sabutMeja = [0, 1, 2, 3].map((i) => bd("sabutMeja" + i, (() => { const o = grup(); bola(o, WS, 0.11).scale.set(1.3, 0.7, 0.9); return o; })()));
  X("pukul", C([0, 1.0, 0.45], 2.0, 1.7, 1.0, 0.25), (s, t) => { rmh(); pukul(s, t); });
  X("serat serbuk", C([0, 0.75, 0.6], 1.5, 1.2, 0.0, 0.85), (s, t) => { taruh(mj, 0, 0, 0.5); anyam.visible = false; muncul(seratT, serbuk); taruh(seratT, -0.28, 0.82, 0.6); seratT.scale.setScalar(0.42); taruh(serbuk, 0.3, 0.81, 0.6); serbuk.scale.setScalar(0.25); }, { sisip: true, teks: [LB("SERAT · SERBUK")] });
  X("tarik serat", C([0, 1.15, 0.3], 1.8, 1.5, 0.0), (s, t) => { rmh(); D(w, 0, 0, 0, t, "senang"); const d = 0.16 + 0.2 * ss(s / 1.6) + 0.012 * ayun(t, 14); for (const [q, x] of [["L", d], ["R", -d]]) GP.genggam(w, q, dun(w, x, 0.96, 0.4), aL(w, 1, 0, 0), aL(w, 0, 0, 1), 1); serabut.forEach((o, i) => { o.visible = true; const a = i * 2.4, h = 0.004 * Math.sqrt(i); o.position.set(0, 0.96 + Math.cos(a) * h, 0.4 + Math.sin(a) * h); o.scale.set(1, (2 * d + 0.12 + (i % 5) * 0.02) / 0.5, 1); o.rotation.set(0, 0, P / 2 + ((i % 7) - 3) * 0.012); }); });
  const serabut = Array.from({ length: 26 }, (_, i) => i).map((i) => bd("serabut" + i, (() => { const o = grup(); cyl(o, i % 4 ? WR : "#a87a3c", 0.003, 0.003, 0.5, 0, 0, 0, 5).userData.tanpaTinta = true; return o; })()));
  X("buang serbuk", C([2.6, 0.8, -1.0], 3.2, 2.7, -0.4, 0.3), (s, t) => { muncul(serbuk, gunung); D(w, 1.95, -0.6, had(1.95, -0.6, 3.2, -1.8), t, "kalem"); const f = 0.9 * ss(s / 0.8), p = apit(w, 0, 0.92, 0.5, 0.33); taruh(sumur, p.x, p.y, p.z, w.root.rotation.y); sumur.rotateX(f); sumur.translateY(-0.24); });
  X("jadi keset", C([0, 0.85, 0.6], 1.7, 1.3, 0.35, 0.65), (s, t) => { taruh(mj, 0, 0, 0.5); anyam.visible = false; muncul(seratT); if (s < 0.6) { taruh(seratT, 0, 0.82, 0.6); seratT.scale.setScalar(0.5); } else { seratT.visible = false; taruh(ksT, 0, 0.86, 0.6, s * 0.5); ksT.scale.setScalar(1.3); } }, { sisip: true, teks: [LB("KESET")] });
  X("dekortikasi", (s, u) => C([0, 0.8, 0.6], 2.2, 1.8, lerp(-0.6, 0.6, ss(u)), 0.8)(s, u), (s, t) => { taruh(mj, 0, 0, 0.5); anyam.visible = false; muncul(seratT, serbuk); const d = 0.15 + 0.14 * ss(s / 1.4); taruh(seratT, -d, 0.82, 0.6); seratT.scale.setScalar(0.42); taruh(serbuk, d, 0.81, 0.6); serbuk.scale.setScalar(0.24); }, { sisip: true, teks: [LB("DEKORTIKASI")] });
  // ===== DEMO 2 =====
  X("sisa menggunung", (s, u) => C([-1.0, 0.9, -0.3], 4.6, 6.6, lerp(0.3, -0.1, ss(u)), 0.22)(s, u), (s, t) => { muncul(gunung); D(w, 0.1, 0.4, -1.1, t, "kaget"); });
  X("pukul satu-satu", C([0, 1.0, 0.3], 3.0, 2.6, 0.6, 0.25), (s, t) => { muncul(gunung, sisa); pukul(s, t); w.setEkspresiLangsung("sedih"); });
  X("bahu kaku", C([0, 1.3, 0], 2.1, 1.5, 0.2), (s, t) => { muncul(gunung); D(w, 0, 0, 0.15, t, "sedih"); tg(w, "L", -0.18, 1.12 + 0.02 * ayun(t, 8), 0.16); });
  const gelinding = (x, a, n = 60) => { pakuD.forEach((o, i) => (o.visible = i < n)); taruh(drumP, x, 0, 0.2); putar.rotation.x = a; };
  X("drum dari bengkel", C([0, 0.8, 0], 3.2, 2.9, 0.5, 0.0), (s, t) => { rmh(); const x = lerp(1.3, 0.35, ss(s / 1.8)); gelinding(x, -s * 3, 0); D(w, x - 1.0, 0.1, P / 2, t, "senang"); tg(w, "R", -0.15, 0.85, 0.6); tg(w, "L", 0.15, 0.85, 0.6); });
  X("tancap paku", C([0.05, 0.95, 0.1], 2.9, 2.5, -0.25, 0.3), (s, t) => { gelinding(0, 0.3, 6 + Math.floor(ss(s / 1.4) * 54)); D(w, 0.1, -0.5, 0, t, "kalem"); const f = Math.abs(ayun(t, 9)); batang(w, "R", pemukul, -0.2, 1.2 + 0.2 * f, 0.3, [0.05, 1.1 * f - 0.05, 1]); tg(w, "L", 0.36, 0.95, 0.4); });
  const kayuh = (t) => { gelinding(0, t * 9); D(w, 0, 0.98, P, t, "senang"); w.root.position.y = 0.05 + 0.04 * ayun(t, 9); };
  X("kayuh", C([0.1, 0.85, 0.6], 3.2, 2.9, 1.1, 0.15), (s, t) => { rmh(); kayuh(t); for (const q of [-1, 1]) { GP.tg(w, q < 0 ? "L" : "R", v3(q * 0.46, 0.86, 0.5), v3(0, -1, 0), v3(0, 0, -1)); GP.jari(w, q < 0 ? "L" : "R", 0.4, 0.5, 0.3); } });
  const rontok = (t) => serpih.forEach((o, i) => { const f = (t * 1.6 + i / 24) % 1; o.visible = true; o.position.set(-0.3 + (i % 8) * 0.085, 0.95 + f * 0.5 - f * f * 1.4, -0.1 - f * 0.9); o.rotation.set(f * 5 + i, i, f * 4); });
  const serpih = Array.from({ length: 24 }, (_, i) => bd("serpih" + i, (() => { const o = grup(); cyl(o, i % 3 ? WR : WB, 0.008, 0.008, 0.16, 0, 0, 0, 4); return o; })()));
  X("serat rontok", C([0.1, 0.95, 0.1], 2.3, 2.1, -0.7, 0.35), (s, t) => { kayuh(t); const p = apit(w, 0, 1.16 + 0.015 * ayun(t, 16), 0.52, 0.15); taruh(sabutMeja[0], p.x, p.y, p.z); rontok(t); });
  X("girang", (s, u) => C([0.15, 1.0, 0.1], 3.6, 4.8, 0.15, lerp(0, 0.45, ss(u)))(s, u), (s, t) => { muncul(gunung, seratT); taruh(seratT, 1.0, 0, 0.1); seratT.scale.setScalar(0.5 + 0.9 * ss(s / 1.5)); D(w, -0.2, 0.5, 0, t, "senang"); w.root.position.y = 0.16 * Math.abs(ayun(t, 6)); tg(w, "L", 0.55, 1.65, 0.1); tg(w, "R", -0.55, 1.65, 0.1); });
  // ===== DEMO 3 =====
  X("cuci piring", C([60, 1.05, 0.2], 2.8, 2.6, 0.35), (s, t) => { muncul(cuci); D(w, 60.15, -0.15, 0, t, "kalem"); const a = 0.05 * ayun(t, 10), p = dun(w, 0.05, 1.0, 0.54); taruh(piring, p.x, p.y, p.z, 0, P / 2 - 0.35); GP.cekam(w, "L", dun(w, 0.18, 0.99, 0.53), aL(w, -1, 0, 0), aL(w, 0, 0.3, 1), 0, 0.05); GP.jari(w, "L", 0.5, 0.6, 0.4); tg(w, "R", -0.02 + a, 1.05 + a, 0.46); });
  X("upah", C([59.3, 1.15, 0.4], 2.8, 2.5, -0.15, 0.15), (s, t) => { muncul(cuci); D(w, 59.0, 0.95, 0.1, t, "senang"); const p = jepit(w, "R", -0.12, 1.05, 0.4); taruh(receh, p.x + 0.04, p.y + 0.03, p.z + 0.03, 0.2, P / 2); tg(w, "L", 0.1, 0.95, 0.36); });
  const anyamAksi = (s, t, lbr) => { taruh(mj, 0, 0, 0.5); anyam.visible = true; anyam.scale.set(lbr, 1.2, 1); D(w, 0, -0.1, 0, t, "kalem"); tg(w, "L", 0.14 + 0.05 * ayun(t, 7), 0.92, 0.52); tg(w, "R", -0.14 + 0.05 * ayun(t, 7), 0.92, 0.52); };
  X("anyam", C([0, 0.95, 0.5], 1.6, 1.35, 0.0, 0.8), (s, t) => { muncul(seratT); taruh(seratT, -0.45, 0.82, 0.5); seratT.scale.setScalar(0.3); anyamAksi(s, t, 0.6 + 0.2 * ss(s / 2)); }, { w: "malam", m: "malam", isi: 0.75 });
  X("3 minggu", C([0, 1.0, 0.3], 2.6, 2.4, 0.5, 0.3), (s, t) => { rmh(); anyamAksi(s, t, 0.7 + 0.6 * ss(s / 1.5)); }, { teks: [LB("3 MINGGU")] });
  X("keset pertama", C([0, 1.3, 0], 3.2, 2.8, 0.0, -0.08), (s, t) => { rmh(); D(w, 0, 0, 0, t, "senang"); const h = 0.18 * Math.abs(ayun(t, 5)); w.root.position.y = h; taruh(ksT, 0, 0.84 + h, 0.42, 0, P / 2); ksT.scale.setScalar(1.05); apit(w, 0, 0.84, 0.42, 0.27); });
  const pasar = (n, nm) => { taruh(lapak, 30, 0, 0); rapi.forEach((o, i) => (o.visible = i < n)); mir.forEach((o, i) => (o.visible = i < nm)); };
  X("lapak pasar", (s, u) => C([30, 1.0, 0], lerp(7, 4.2, ss(u)), lerp(7, 4.2, ss(u)), 0.3, 0.18)(s, u), (s, t) => { pasar(4, 6); D(w, 30, -0.7, 0, t, "senang"); tg(w, "R", -0.4, 1.1, 0.4); jalan(e[0], t, 27.6, 1.5, P / 2); jalan(e[2], t + 1, 33, 2.2, -P / 2); });
  X("rapi laku", C([30.45, 1.05, 0.2], 4.1, 3.8, 0.12, 0.2), (s, t) => { pasar(s < 1 ? 4 : 3, 6); D(w, 29.75, -0.7, 0.5, t, "senang"); D(e[1], 31.35, 0.35, -1.75, t, "senang"); const p = jepit(e[1], "R", -0.1, 1.08, 0.42); taruh(uang, p.x - 0.05, p.y + 0.03, p.z + 0.02, 0.2, P / 2); });
  X("miring numpuk", C([30.85, 1.15, -0.2], 2.9, 2.5, 0.1, 0.25), (s, t) => { pasar(2, 3 + Math.floor(7 * cl(s / 1.6, 0, 1))); D(w, 31.3, -0.65, -0.5, t, "sedih"); tg(w, "R", -0.02, 1.42, 0.2); }, { sisip: true });
  const hitung = (s, t, ex) => { taruh(mj, 0, 0, 0.5); anyam.visible = false; D(w, 0, -0.1, 0, t, ex); taruh(buku, -0.12, 0.82, 0.55, P); tg(w, "R", -0.12 + 0.03 * ayun(t, 9), 0.9, 0.5); taruh(uang, 0.3, 0.83, 0.55, 0.3); };
  X("hitung 40", C([0.05, 1.0, 0.4], 2.2, 1.9, 0.6, 0.55), (s, t) => { hitung(s, t, "kalem"); }, { w: "malam", m: "malam", isi: 0.75, teks: [LB("40 × 15.000")] });
  X("600 ribu", C([-0.05, 1.1, 0.45], 2.5, 2.3, -0.2, 0.7), (s, t) => { hitung(s, t, "kalem"); }, { w: "malam", m: "malam", isi: 0.75, sisip: true, teks: [LB("= 600.000"), SIM] });
  X("modal", C([0, 0.95, 0.4], 2.4, 2.0, 0.2, 0.55), (s, t) => { hitung(s, t, "kalem"); taruh(pemukul, 0.45, 0.85, 0.4, 0, 0, P / 2); muncul(sabutMeja[0]); sabutMeja[0].position.set(-0.48, 0.9, 0.45); }, { w: "malam", m: "malam", isi: 0.75, teks: [LB("MODAL<br>1.200.000")] });
  X("rugi", C([0, 1.25, 0], 2.0, 1.55, 0.1), (s, t) => { hitung(s, t, "sedih"); }, { w: "malam", m: "malam", isi: 0.75, teks: [LB('<span style="color:#ff5a4a">RUGI 600.000</span>')] });
  // ===== DEMO 4 =====
  const basah = (s, t) => { muncul(serbuk, gunung, hujan); hujan.children.forEach((o, i) => (o.position.y = ((i * 0.37 - t * 5) % 4 + 4) % 4)); };
  X("hujan", (s, u) => C([2.6, 0.8, -1.5], 6.5, 4.5, -0.3, lerp(0.6, 0.3, ss(u)))(s, u), (s, t) => { basah(s, t); }, { w: "mendung", m: "redup", sisip: true, teks: [LB("2 MINGGU")] });
  X("bawa sekop", C([2.3, 1.0, -0.6], 3.6, 3.2, -0.7, 0.2), (s, t) => { muncul(serbuk, cabai); const z = lerp(1.2, -0.2, ss(s / 1.6)); jalan(w, t, lerp(1.4, 2.2, ss(s / 1.6)), z, had(1.4, 1.2, 3.2, -1.8), "sedih"); batang(w, "R", sekop, -0.3, 0.86, 0.26, [0, 1, 0.12]); sekop.translateY(-0.68); }, { w: "pagi" });
  X("cabai tumbuh", (s, u) => C([2.7, 0.95, -1.4], lerp(2.6, 3.4, ss(u)), lerp(2.6, 3.4, ss(u)), 0.0, 0.2)(s, u), (s, t) => { muncul(serbuk, cabai); D(w, 2.25, -1.2, 0.5, t, "kaget"); }, { w: "pagi", sisip: true });
  X("bibit layu", C([34, 1.1, 0], 2.9, 2.6, 0.0, 0.2, 0.25), (s, t) => { taruh(lg, 34, 0, 0.2); layu(1); D(g, 34.2, -0.55, 0, t, "kaget"); tg(g, "R", -0.28, 1.05 + 0.02 * ayun(t, 12), 0.42); });
  X("spons", C([3.2, 0.45, -1.6], 1.5, 1.0, 0.2, 0.5), (s, t) => { muncul(serbuk, cabai); tetes.forEach((o, i) => { const f = (t * 0.9 + i * 0.618) % 1; o.visible = true; o.position.set(2.85 + (i * 0.37 % 1) * 0.7, 1.2 - f * f * 0.85, -1.35 + (i * 0.53 % 1) * 0.35); }); }, { w: "pagi", sisip: true, teks: [LB("SIMPAN AIR")] });
  const tetes = Array.from({ length: 24 }, (_, i) => bd("tetes" + i, (() => { const o = grup(); bola(o, "#7cc4f4", 0.0085).scale.y = 1.7; return o; })()));
  X("cuci serbuk", C([0.3, 0.8, 0.6], 2.6, 2.4, 0.2, 0.5), (s, t) => { muncul(sumur); taruh(sumur, 0.3, 0.3, 0.86); taruh(dudukan, 0.3, 0.15, 0.86); airE.material.color.set("#7a5230").lerp(new T3.Color("#7fd0f0"), ss(s / 2)).convertSRGBToLinear(); D(w, 0.3, 0.3, 0, t, "kalem"); tg(w, "R", -0.1 + 0.06 * ayun(t, 6), 0.75, 0.5); tg(w, "L", 0.12, 0.75, 0.48); });
  X("jemur serbuk", (s, u) => C([0.45, 0.7, 0.7], 5.0, 5.2, lerp(-0.08, 0.2, ss(u)), 0.45)(s, u), (s, t) => { muncul(terpal, serbuk); D(w, -0.6, 0.6, 1.4, t, "senang"); tg(w, "R", -0.1, 0.8, 0.55 + 0.1 * ayun(t, 4)); });
  const baris = (n) => ktg.forEach((o, i) => (o.visible = i < n));
  X("kantongi", C([30, 1.05, 0], 2.3, 2.0, -0.5, 0.45, 0.2), (s, t) => { pasar(0, 0); taruh(jajar, 30, 0.81, 0); baris(3 + Math.floor(s * 9)); D(w, 30.3, -0.65, -0.1, t, "senang"); const p = apit(w, 0, 1.02, 0.4, 0.09); taruh(kT, p.x, p.y - 0.11, p.z); }, { sisip: true });
  X("jual serbuk", C([30.2, 1.05, 0], 3.6, 3.0, 0.25, 0.2), (s, t) => { pasar(0, 0); taruh(jajar, 30, 0.81, 0); baris(14); muncul(cabaiL); D(w, 29.7, -0.7, 0, t, "senang"); tg(w, "R", -0.3, 1.15, 0.45); });
  const antre = (t, gim) => { const L = [e[0], e[1], e[2], e[3], e[4]]; L.forEach((k, i) => D(k, 30.75 + i * 0.72, 0.85 + i * 0.12, -1.45, t + i, i % 2 ? "senang" : "kaget")); if (gim) D(g, 28.6, 1.0, 1.3, t, "kaget"); };
  X("antrean", (s, u) => C([lerp(30.4, 31.1, ss(u)), 1.0, 0.4], lerp(4.0, 7.6, ss(u)), lerp(4.0, 7.6, ss(u)), 0.1, 0.25)(s, u), (s, t) => { pasar(0, 0); taruh(jajar, 30, 0.81, 0); baris(12); D(w, 29.9, -0.7, 0.5, t, "senang"); antre(t, 1); g.setEkspresiLangsung("kaget"); });
  // ===== DEMO 5 =====
  X("anyam ulang", C([0, 1.1, 0.3], 2.4, 2.1, 0.4, 0.5), (s, t) => { anyamAksi(s, t, 1 + 0.15 * ayun(t, 3)); }, { sisip: true });
  X("habis", (s, u) => C([30, 1.0, 0], 3.6, 3.2, lerp(-0.6, 0.6, ss(u)), 0.3)(s, u), (s, t) => { pasar(0, 0); D(w, 30, -0.7, 0, t, "senang"); const p = jepit(w, "R", -0.3, 1.25, 0.32); taruh(uang, p.x, p.y + 0.04, p.z + 0.02, 0, P / 2); tg(w, "L", 0.25, 1.2, 0.35); });
  X("Gimin antre", C([30.95, 1.05, 0.3], 4.3, 4.0, 0.1, 0.2), (s, t) => { pasar(0, 0); taruh(jajar, 30, 0.81, 0); baris(5); D(w, 29.9, -0.7, 0.6, t, "senang"); D(e[1], 30.85, 0.85, -1.6, t, "senang"); D(g, 31.65, 0.95, -0.75 + 0.25 * Math.sin(t * 2.5), t, "kaget"); });
  X("buka buku", C([0, 0.95, 0.5], 1.8, 1.45, 0.0, 0.75), (s, t) => { hitung(s, t, "senang"); uang.visible = false; });
  X("3 juta", C([0.05, 1.05, 0.35], 2.3, 1.9, -0.6, 0.55), (s, t) => { hitung(s, t, "senang"); }, { teks: [LB("200 KESET<br>= 3 JUTA"), SIM] });
  X("angkat serbuk", C([0, 1.2, 0], 2.6, 2.2, 0.2), (s, t) => { muncul(serbuk); D(w, 0, 0, 0.1, t, "kaget"); const p = apit(w, 0, 0.88, 0.42, 0.11); taruh(kT, p.x, p.y - 0.13, p.z, 0.1); kT.scale.setScalar(1.25); });
  X("1200 kantong", (s, u) => C([30, 0.95, 0], lerp(1.3, 3.2, ss(u)), lerp(1.3, 3.2, ss(u)), 0.1, 0.5)(s, u), (s, t) => { pasar(0, 0); taruh(jajar, 30, 0.81, 0); baris(21); }, { sisip: true, teks: [LB("1.200 × 5.000")] });
  X("+6 juta", C([0, 1.25, 0], 2.1, 1.7, 0.0), (s, t) => { muncul(serbuk); D(w, 0, 0, 0, t, "senang"); w.root.position.y = 0.06 * Math.abs(ayun(t, 7)); tg(w, "R", -0.3, 1.25 + 0.12 * ayun(t, 7), 0.3); tg(w, "L", 0.3, 1.25 - 0.12 * ayun(t, 7), 0.3); }, { teks: [LB("+ 6 JUTA")] });
  X("dipotong", C([0, 1.25, 0.3], 2.8, 2.5, 0.3, 0.5), (s, t) => { hitung(s, t, "kalem"); }, { sisip: true, teks: [LB("9 JT − 1 JT<br>− 600 RIBU")] });
  X("bersih", C([0, 1.2, 0], 2.4, 1.7, 0.0), (s, t) => { muncul(serbuk); D(w, 0, 0, 0, t, "senang"); w.root.rotation.z = 0.05 * ayun(t, 3); jepit(w, "L", 0.035, 0.88, 0.37); jepit(w, "R", -0.035, 0.88, 0.37); kipas.updateMatrixWorld(); taruh(kipas, 0, 0.84, 0.38); }, { teks: [LB("7.400.000<br>BERSIH")] });
  X("sepeda baru", C([0, 0.95, 0], 4.2, 3.8, 0.2, 0.0), (s, t) => { rmh(); taruh(spBaru, 0.2, 0, 0.3); D(w, -0.7, 0.05, 0.6, t, "senang"); tg(w, "L", 0.3, 0.86 + 0.04 * Math.abs(ayun(t, 7)), 0.45); });
  const kirim = (s, t, x) => { taruh(spBaru, x, 0, 0.6); const a = -x * 3; spBaru.userData.roda.forEach((r) => (r.rotation.z = a)); spBaru.userData.engkol.rotation.z = a * 0.6; w.root.visible = true; w.setEkspresiLangsung("senang");
    spBaru.updateMatrixWorld(true); const ML = (a, b, c) => spBaru.localToWorld(v3(a, b, c)); GerakMotor.duduk(w, spBaru, { x: -0.23, y: 0.92, condong: 0.34, tL: [ML(0.24, 1.02, -0.17), ML(0, 0.8, -0.6)], tR: [ML(0.24, 1.02, 0.17), ML(0, 0.8, 0.6)] });
    const e6 = a * 0.6; for (const [n, q] of [["kakiR", 1], ["kakiL", -1]]) { w.ik(n, ML(-0.09 - Math.sin(e6) * 0.14 * q, 0.42 + Math.cos(e6) * 0.14 * q, 0.12 * q), ML(1.2, 0.9, 0.2 * q)); w.ratakan(n, 0, 0, 0); } w.tangan("L", "santai", "genggam", 1); w.tangan("R", "santai", "genggam", 1);
    taruh(kT, x - 0.62, 0.74, 0.6); };
  X("kayuh antar", (s, u) => { const x = 28 + s * 0.9; return C([x - 0.1, 1.0, 0.3], 3.8, 3.6, 0.2, 0.15)(s, u); }, (s, t) => { kirim(s, t, 28 + s * 0.9); });
  X("sampai", C([32.7, 1.0, 0.3], 5.3, 4.9, -0.2, 0.18), (s, t) => { taruh(lg, 34, 0, 0.2); layu(0); kirim(s, t, lerp(31.0, 32.0, ss(s / 1.5))); D(g, 34.1, -0.55, -0.6, t, "kaget"); });
  X("Gimin jempol", (s, u) => C([33.4, 1.1, 0.2], lerp(2.8, 4.6, ss(u)), lerp(2.8, 4.6, ss(u)), 0.1, lerp(0.05, 0.4, ss(u)))(s, u), (s, t) => { taruh(lg, 34, 0, 0.2); layu(0); taruh(spBaru, 31.8, 0, 0.6); D(w, 32.8, 0.7, 1.0, t, "senang"); w.root.position.y = 0.04 * Math.abs(ayun(t, 8)); D(g, 34.0, 0.8, -1.0, t, "senang"); const p = dun(g, 0.1, 1.05, 0.42); taruh(kT, p.x, p.y - 0.11, p.z, g.root.rotation.y); GP.cekam(g, "L", dun(g, 0.19, 1.05, 0.42), aL(g, -1, 0, 0), aL(g, 0, 0.2, 1), 0, 0.05); GP.jari(g, "L", 0.4, 0.5, 0.3); tg(g, "R", -0.35, 1.35 + 0.03 * ayun(t, 6), 0.3); g.tangan("R", "santai", "kepal", 1); });
  const tetapAda = new Set(BENDA);
  BENDA.forEach((b) => { if (!b.parent) scene.add(b); });
  const asal = [...tetapAda].map((o) => [o, o.position.clone(), o.rotation.clone(), o.scale.clone()]);
  const css = document.createElement("style"); css.textContent = ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) Arial,sans-serif;-webkit-text-stroke:0;text-shadow:0 0 .4em #000}.ov.lbl{top:8%;font:800 min(8vw,4.5vh) Arial,sans-serif;line-height:1.15;-webkit-text-stroke:.14em #111;paint-order:stroke fill}"; document.head.appendChild(css);
  SHOT.forEach((sh, i) => { const d = (i + 1 < SHOT.length ? SHOT[i + 1].t : DUR) - sh.t; if (sh.teks) sh.teks = sh.teks.map((x) => [x[0], Math.min(x[1], d), x[2], x[3]]); });
  const E = { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.54, vig: 0.25 };
  K.mulai({ nama: "SabutKelapa", DUR, SHOT, KATA, EFEK: [], LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [45, 220], KUNING: new Set(["RUGI", "BERSIH", "JUTA", "RIBU", "CUAN", "DIANTRE", "GRATIS"]),
    GRADE: { cerah: E, redup: Object.assign({}, E, { sat: 0.85, exp: 0.66 }), malam: Object.assign({}, E, { exp: 1.15, vig: 0.2 }) },
    reset() { anyam.visible = false; asal.forEach(([o, p, r, s]) => { o.position.copy(p); o.rotation.copy(r); o.scale.copy(s); }); layu(0); } });
  Object.assign(window.SabutKelapa, { N, R: K.R, K }); SubtitleSabut.pasang(window.SabutKelapa, KATA);
})();
