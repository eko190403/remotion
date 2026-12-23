/* PROPERTI "SEPATU KUNING" (23 Des 2026) -> window.PropSepatu. Pasang setelah properti3d.js.
   Sepatu (asal = tengah bawah sol, ujung ke +Z, panjang ±0,28 m):
     sepatu(o) o: { warna, aksen, sisi "kanan"|"kiri", kuning 0..1, kotor 0..1, krim 0..1, plastik 0..1, rusak null|"sol"|"atas", bola bool, sol (warna sol tetap, utk tabrakan), jahit bool }
       userData.set({ kuning, kotor, krim, plastik, mangap }) · userData.bagian { atas, sol, solDepan, ujung, bungkus, lapisKrim }
     pasang(o) -> sepasang (kiri+kanan berdampingan). userData.set(...) ke keduanya · userData.kiri/kanan
     baris(o) o: { kolom, baris, jx, jz, acak } -> barisan pasang (jemuran di genteng/lapak). userData.set({ kuning, plastik, krim, kotor, gelombang 0..1 (putih menyebar satu-satu), n (jumlah tampil) }) · userData.daftar
     tumpukan(o) o: { n, rusak 0..1 } gundukan sepatu campur · karung(o) karung putih berisi sepatu (o.buka)
   Alat & perabot:
     krimSet() jar krim + sikat gigi + mangkuk · plastikRoll() · ember({busa}) · sikat()
     lemariUV() lemari kayu bekas: userData.pintu(k 0..1) · userData.nyala(k 0..1) (tabung UV ungu + cahaya) · userData.isi(n)
     tangga({tinggi}) tangga bambu · payung({warna, buka 0..1}) payung genggam (asal di pegangan, batang ke +Y)
     papan(teks, o) papan tulisan · lapak({mode "kinclong"|"tabrakan", n}) meja lapak + sepatu + papan harga
     kotakSol() lapak tukang sol (kotak kayu, kaleng lem, bangku, payung besar) · jarumSol() jarum + benang · gerobakRongsok() · etalaseLaundry()
     sarungTangan(k, pakai, warna) mewarnai tangan tokoh jadi sarung tangan karet
   Penjelas (menghadap +Z, tinggi ±1,6 m):
     penjelasSol() -> { grup, set({ oksigen, kuning, krim, plastik, sinar }) } potongan sol raksasa: O₂ menempel → kuning; krim + plastik + sinar → putih
     penjelasSambung() -> { grup, set({ pisah, sambung }) } sepatu A (sol jebol, atas mulus) & B (atas sobek, sol bagus) → atas A dijahit ke sol B */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 5311; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const teksTx = (teks, o) => { o = Object.assign({ bg: "#f6c21c", fg: "#1a1a1a", w: 1024, h: 320, garis: true, sub: null }, o || {}); return kv(o.w, o.h, (c, w, h) => { c.fillStyle = o.bg; c.fillRect(0, 0, w, h); if (o.garis) { c.strokeStyle = o.fg; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); }
    c.fillStyle = o.fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = o.sub ? h * 0.42 : h * 0.56; do c.font = `900 ${uk}px Arial Black, Arial`; while (c.measureText(teks).width > w * 0.9 && (uk -= 4) > 10); c.fillText(teks, w / 2, o.sub ? h * 0.4 : h / 2);
    if (o.sub) { let u2 = h * 0.2; do c.font = `700 ${u2}px Arial`; while (c.measureText(o.sub).width > w * 0.9 && (u2 -= 2) > 8); c.fillText(o.sub, w / 2, h * 0.78); } }); };
  const PUTIH = lin("#f6f4ee"), KUNING = lin("#d6ac4c"), KOTOR = lin("#7a6a52");

  // ---------- jejak telapak (bentuk sol) ----------
  const L = 0.28;
  const lebar = (z) => { const u = (z + L / 2) / L; return 0.034 + 0.018 * Math.sin(P * Math.min(1, u * 1.15)) + 0.004 * ss(0.55, 0.75, u); };   // tumit sempit, depan lebar
  function bentukSol(z0, z1, sisi) {
    const s = new T3.Shape(), N = 26, lw = (z) => lebar(z) * (z > L / 2 - 0.035 ? Math.sqrt(Math.max(0, 1 - ((z - (L / 2 - 0.035)) / 0.035) ** 2)) : 1) * (z < -L / 2 + 0.03 ? Math.sqrt(Math.max(0.05, 1 - ((-L / 2 + 0.03 - z) / 0.03) ** 2)) : 1);
    const geser = (z) => (sisi === "kiri" ? -1 : 1) * 0.006 * ss(0, L / 2, z);   // ujung sedikit melengkung ke dalam
    const kanan = [], kiri = [];
    for (let i = 0; i <= N; i++) { const z = lerp(z0, z1, i / N); kanan.push([geser(z) + lw(z), z]); kiri.push([geser(z) - lw(z), z]); }
    s.moveTo(kanan[0][0], -kanan[0][1]); kanan.forEach(([x, z]) => s.lineTo(x, -z)); for (let i = kiri.length - 1; i >= 0; i--) s.lineTo(kiri[i][0], -kiri[i][1]); s.closePath(); return s;
  }
  const extrudeSol = (z0, z1, sisi, tebal, bevel) => { const g = new T3.ExtrudeGeometry(bentukSol(z0, z1, sisi), { depth: tebal, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-P / 2); g.translate(0, bevel, 0); return g; };
  // badan atas: bola dideformasi jadi sneaker (dinding tegak, ujung tumpul) + UV proyeksi samping (u = depan-belakang, v = tinggi)
  const hAtas = (u, bola) => lerp(bola ? 0.07 : 0.085, 0.036, ss(0.25, 0.95, u));
  const ujungF = (zn) => { const a = Math.abs(zn); return a > 0.7 ? Math.sqrt(Math.max(0, 1 - ((a - 0.7) / 0.3) ** 2)) : 1; };
  function geoAtas(o) {
    const g = new T3.SphereGeometry(1, 48, 28), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.sqrt(Math.max(1e-6, 1 - z * z)), xn = cl(x / r, -1, 1), yn = cl(y / r, -1, 1), u = (z + 1) / 2, e = ujungF(z);
      const xs = Math.sign(xn) * Math.abs(xn) ** 0.55, zm = z * 0.132, w = lebar(zm) * 0.97 * e ** 0.6, h = hAtas(u, o.bola) * e ** 0.35;
      p.setXYZ(i, xs * w + (o.sisi === "kiri" ? -1 : 1) * 0.006 * ss(0, 1, z) * 0.5, 0.024 + (yn > 0 ? yn * h : yn * 0.01), zm); uv.setXY(i, u, Math.max(0, yn)); }
    g.computeVertexNormals(); return g;
  }
  const tinggiAtas = (zm, bola) => { const zn = cl(zm / 0.132, -1, 1); return 0.024 + hAtas((zn + 1) / 2, bola) * ujungF(zn) ** 0.35; };
  const _txAtas = {};
  const txAtas = (warna, aksen) => _txAtas[warna + aksen] || (_txAtas[warna + aksen] = kv(512, 256, (c, w, h) => {
    const Y = (v) => h - v * h; c.fillStyle = warna; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, Y(0.07), w, 0.07 * h);   // garis jahitan bawah
    c.strokeStyle = "rgba(255,255,255,.5)"; c.setLineDash([6, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, Y(0.1)); c.lineTo(w, Y(0.1)); c.stroke(); c.setLineDash([]);
    c.fillStyle = aksen; c.fillRect(0, 0, 0.1 * w, h);   // tambalan tumit
    c.beginPath(); c.moveTo(0.1 * w, Y(0.2)); c.bezierCurveTo(0.3 * w, Y(0.2), 0.5 * w, Y(0.34), 0.66 * w, Y(0.62)); c.bezierCurveTo(0.5 * w, Y(0.48), 0.3 * w, Y(0.4), 0.1 * w, Y(0.42)); c.closePath(); c.fill();   // garis samping melengkung
    c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0.1 * w, Y(0.1)); c.lineTo(0.1 * w, h); c.stroke(); }));
  function sepatu(o) {
    o = Object.assign({ warna: "#e8403a", aksen: "#ffffff", sisi: "kanan", kuning: 0, kotor: 0, krim: 0, plastik: 0, rusak: null, bola: false, sol: null, jahit: false }, o || {});
    const g = new T3.Group(), B = {};
    const mSol = mat(o.sol || "#f6f4ee", 0.62), mAtas = new T3.MeshStandardMaterial({ map: txAtas(o.warna, o.aksen), roughness: 0.72 }), dasarSol = o.sol ? lin(o.sol) : null, terang = (() => { const c = new T3.Color(o.warna); return c.r * 0.3 + c.g * 0.59 + c.b * 0.11 > 0.7; })();
    // sol: belakang + depan (depan bisa "mangap" saat rusak sol)
    const ZJ = 0.035, tb = o.bola ? 0.016 : 0.026;
    B.sol = mk(extrudeSol(-L / 2, ZJ, o.sisi, tb, 0.003), mSol, g);
    const engsel = grup(g, 0, 0.0, ZJ); B.solDepan = mk(extrudeSol(ZJ, L / 2, o.sisi, tb, 0.003), mSol, engsel, 0, 0, -ZJ); B.engsel = engsel;
    if (o.bola) for (let i = 0; i < 6; i++) { const z = -0.1 + (i % 3) * 0.09 + (i > 2 ? 0.02 : 0), x = (i > 2 ? 1 : -1) * 0.022; mk(new T3.CylinderGeometry(0.008, 0.01, 0.014, 10), mat("#1a1a1e", 0.5), g, x, -0.006, z); }
    // badan atas
    B.atas = mk(geoAtas(o), mAtas, g);
    // ujung karet (toe cap) ikut warna sol
    B.ujung = mk(new T3.SphereGeometry(1, 24, 14, 0, P * 2, 0, P / 2), mSol, engsel, 0, 0.026, L / 2 - 0.05 - ZJ); B.ujung.scale.set(lebar(0.09) * 0.98, 0.022, 0.05);
    // kerah (lubang kaki) menempel di permukaan, bibir kerah empuk, lidah, tali
    const mDlm = mat("#2a2420", 0.9), zK = -0.072, yK = tinggiAtas(zK, o.bola), mir = Math.atan2(tinggiAtas(zK - 0.02, o.bola) - tinggiAtas(zK + 0.02, o.bola), 0.04);
    const kerah = mk(new T3.CircleGeometry(1, 28), mDlm, g, 0, yK + 0.0015, zK); kerah.scale.set(0.029, 0.042, 1); kerah.rotation.x = -P / 2 + mir;
    const bibir = mk(new T3.TorusGeometry(1, 0.16, 8, 28), mAtas, g, 0, yK + 0.002, zK); bibir.scale.set(0.03, 0.043, 0.03); bibir.rotation.x = -P / 2 + mir;
    const zL = -0.035, lidah = mk(new T3.BoxGeometry(0.034, 0.005, 0.055), mat(o.warna, 0.75), g, 0, tinggiAtas(zL, o.bola) + 0.006, zL); lidah.rotation.x = Math.atan2(tinggiAtas(zL - 0.02, o.bola) - tinggiAtas(zL + 0.02, o.bola), 0.04) + 0.1;
    const mTali = mat("#ffffff", 0.6); for (let i = 0; i < 5; i++) { const z = -0.02 + i * 0.016, t = mk(new T3.BoxGeometry(0.036, 0.004, 0.006), mTali, g, 0, tinggiAtas(z, o.bola) + 0.0015, z); t.rotation.x = Math.atan2(tinggiAtas(z - 0.01, o.bola) - tinggiAtas(z + 0.01, o.bola), 0.02); }
    // jahitan (sepatu tabrakan): titik-titik putih di sambungan atas-sol
    if (o.jahit) { const mJ = mat("#ffffff", 0.5); for (let i = 0; i < 34; i++) { const a = (i / 34) * P * 2, z = Math.cos(a) * 0.128, x = Math.sin(a) * lebar(z) * 1.02; const d = mk(new T3.BoxGeometry(0.008, 0.0025, 0.0025), mJ, g, x, tb + 0.006, z, false); d.rotation.y = a + P / 2; } }
    // rusak atas: robekan gelap + sobekan kain
    if (o.rusak === "atas") { const r = mk(new T3.CircleGeometry(1, 9), mat("#1a1410", 0.9), g, lebar(0.02) * 0.97 + 0.0015, 0.055, 0.02); r.scale.set(0.018, 0.013, 1); r.rotation.y = P / 2;
      const s = new T3.Shape(); s.moveTo(0, 0); s.lineTo(0.022, 0.004); s.lineTo(0.01, 0.018); s.closePath(); const fl = mk(new T3.ShapeGeometry(s), mat(o.warna, 0.75, { side: T3.DoubleSide }), g, lebar(0.02) * 0.97 + 0.004, 0.052, 0.012); fl.rotation.set(0.2, P / 2 - 0.5, 0.3); B.sobek = fl; }
    // celah gelap saat sol mangap
    B.celah = mk(new T3.BoxGeometry(0.07, 0.016, 0.09), mDlm, g, 0, 0.018, 0.085, false); B.celah.visible = false;
    // lapisan krim (putih kental di sisi sol) & bungkus plastik
    const mKrim = mat("#ffffff", 0.95, { transparent: true, opacity: 0 }); B.lapisKrim = mk(extrudeSol(-L / 2, L / 2, o.sisi, tb + 0.01, 0.004), mKrim, g, 0, -0.002, 0, false); B.lapisKrim.scale.set(1.07, 1, 1.03);
    const gb = new T3.SphereGeometry(1, 30, 20); gb.scale(0.066, 0.068, 0.162); gb.translate(0, 0.045, 0);
    { const p = gb.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.035 * Math.sin(p.getX(i) * 260 + p.getZ(i) * 90) * Math.sin(p.getY(i) * 200); p.setXYZ(i, p.getX(i) * k, Math.max(-0.004, p.getY(i)), p.getZ(i) * k); } gb.computeVertexNormals(); }
    const mBungkus = new T3.MeshPhysicalMaterial({ color: lin("#eef6fa"), roughness: 0.12, metalness: 0, transparent: true, opacity: 0, clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false });
    B.bungkus = mk(gb, mBungkus, g, 0, 0, 0, false); B.bungkus.renderOrder = 2;
    const st = {};
    g.userData.set = (q) => { Object.assign(st, q);
      const ku = cl(st.kuning || 0, 0, 1), ko = cl(st.kotor || 0, 0, 1);
      if (!dasarSol) mSol.color.copy(PUTIH).lerp(KUNING, ku).lerp(KOTOR, ko * 0.55); else mSol.color.copy(dasarSol).lerp(KUNING, ku * 0.5).lerp(KOTOR, ko * 0.5);
      mAtas.color.setRGB(1, 1, 1).lerp(KUNING, terang ? ku * 0.45 : ku * 0.12).lerp(KOTOR, ko * 0.6);
      mKrim.opacity = cl(st.krim || 0, 0, 1) * 0.92; B.lapisKrim.visible = mKrim.opacity > 0.01;
      mBungkus.opacity = cl(st.plastik || 0, 0, 1) * 0.34; B.bungkus.visible = mBungkus.opacity > 0.01;
      const mg = st.mangap == null ? (o.rusak === "sol" ? 1 : 0) : st.mangap; engsel.rotation.x = mg * 0.32; B.celah.visible = mg > 0.05; B.celah.scale.y = mg; };
    g.userData.set({ kuning: o.kuning, kotor: o.kotor, krim: o.krim, plastik: o.plastik });
    g.userData.bagian = B; g.userData.o = o; g.name = "sepatu";
    return g;
  }
  function pasang(o) {
    o = o || {}; const g = new T3.Group(), ka = sepatu(Object.assign({}, o, { sisi: "kanan" })), ki = sepatu(Object.assign({}, o, { sisi: "kiri" }));
    ka.position.set(0.06, 0, 0.01); ki.position.set(-0.06, 0, -0.01); ka.rotation.y = -0.06; ki.rotation.y = 0.06; g.add(ka, ki);
    g.userData.set = (q) => { ka.userData.set(q); ki.userData.set(q); }; g.userData.kanan = ka; g.userData.kiri = ki; g.name = "sepasang"; return g;
  }
  const WARNA = [["#f4f2ec", "#e8403a"], ["#e8403a", "#ffffff"], ["#f4f2ec", "#1a1a1e"], ["#2a5aa8", "#f2c230"], ["#1a1a1e", "#ffffff"], ["#f4f2ec", "#2a8a4a"], ["#2a8a4a", "#ffffff"], ["#8a4ad8", "#ffffff"], ["#f28a3a", "#1a1a1e"], ["#3a3a46", "#e8403a"], ["#e86aa0", "#ffffff"], ["#f2c230", "#1a1a1e"], ["#f4f2ec", "#2a5aa8"], ["#5a7a9a", "#ffffff"]];
  function baris(o) {
    o = Object.assign({ kolom: 10, baris: 4, jx: 0.32, jz: 0.36, acak: 0.04, kuning: 1, plastik: 0, krim: 0, kotor: 0, bola: 2 }, o || {}); const g = new T3.Group(), D = [];
    for (let j = 0; j < o.baris; j++) for (let i = 0; i < o.kolom; i++) { const w = WARNA[(i * 5 + j * 3) % WARNA.length], ps = pasang({ warna: w[0], aksen: w[1], bola: (i + j * 7) % 17 < o.bola });
      ps.position.set((i - (o.kolom - 1) / 2) * o.jx + (rnd() - 0.5) * o.acak, 0, (j - (o.baris - 1) / 2) * o.jz + (rnd() - 0.5) * o.acak); ps.rotation.y = (rnd() - 0.5) * 0.3; g.add(ps); D.push({ ps, tunda: rnd() }); }
    const st = { kuning: o.kuning, plastik: o.plastik, krim: o.krim, kotor: o.kotor, gelombang: null, n: D.length };
    g.userData.set = (q) => { Object.assign(st, q); D.forEach((d, i) => { d.ps.visible = i < st.n; const ku = st.gelombang == null ? st.kuning : cl(1 - (st.gelombang * 1.6 - d.tunda * 0.6), 0, 1) * st.kuning; d.ps.userData.set({ kuning: ku, plastik: st.plastik, krim: st.krim, kotor: st.kotor }); }); };
    g.userData.set({}); g.userData.daftar = D; g.name = "barisan sepatu"; return g;
  }
  function tumpukan(o) {
    o = Object.assign({ n: 26, rusak: 0.5, kuning: 0.9, kotor: 0.6, r: 0.55 }, o || {}); const g = new T3.Group(), D = [];
    for (let i = 0; i < o.n; i++) { const w = WARNA[(i * 7) % WARNA.length], rs = rnd() < o.rusak ? (rnd() < 0.5 ? "sol" : "atas") : null, s = sepatu({ warna: w[0], aksen: w[1], sisi: i % 2 ? "kiri" : "kanan", kuning: o.kuning, kotor: o.kotor * (0.5 + rnd() * 0.5), rusak: rs, bola: i % 9 === 0 });
      const a = rnd() * P * 2, r = Math.sqrt(rnd()) * o.r, lapis = Math.floor(i / Math.max(6, o.n / 3)); s.position.set(Math.cos(a) * r * (1 - lapis * 0.25), 0.01 + lapis * 0.075 + (1 - r / o.r) * 0.06, Math.sin(a) * r * (1 - lapis * 0.25)); s.rotation.set((rnd() - 0.5) * 1.2, rnd() * P * 2, (rnd() - 0.5) * 1.4); g.add(s); D.push(s); }
    g.userData.daftar = D; g.userData.set = (q) => D.forEach((s) => s.userData.set(q)); g.name = "tumpukan sepatu"; return g;
  }
  // karung goni putih (asal di dasar), berisi sepatu menyembul
  function karung(o) {
    o = Object.assign({ buka: true, isi: 6 }, o || {}); const g = new T3.Group();
    const tx = kv(256, 256, (c, w, h) => { c.fillStyle = "#e8e2d2"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(150,140,120,.35)"; c.lineWidth = 2; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } c.fillStyle = "#2a6ab0"; c.fillRect(0, h * 0.62, w, 10); }, 2, 2);
    const gk = new T3.CylinderGeometry(0.26, 0.3, 0.72, 24, 6, true), p = gk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.12 * Math.sin((y + 0.36) / 0.72 * P) + 0.03 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.85); } gk.computeVertexNormals();
    mk(gk, new T3.MeshStandardMaterial({ map: tx, roughness: 0.95, side: T3.DoubleSide }), g, 0, 0.36, 0);
    mk(new T3.CircleGeometry(0.3, 24), mat("#d8d0bc", 0.95), g, 0, 0.005, 0).rotation.x = -P / 2;
    if (o.buka) for (let i = 0; i < o.isi; i++) { const w = WARNA[(i * 3 + 1) % WARNA.length], s = sepatu({ warna: w[0], aksen: w[1], sisi: i % 2 ? "kiri" : "kanan", kuning: 1, kotor: 0.7, rusak: i % 3 === 2 ? "atas" : null }); s.position.set((rnd() - 0.5) * 0.25, 0.62 + rnd() * 0.06, (rnd() - 0.5) * 0.2); s.rotation.set(-0.8 + rnd() * 0.6, rnd() * P * 2, (rnd() - 0.5) * 0.8); g.add(s); }
    g.name = "karung sepatu"; return g;
  }
  function krimSet() {
    const g = new T3.Group();
    const jar = grup(g, 0, 0, 0); mk(new T3.CylinderGeometry(0.05, 0.05, 0.08, 28), mat("#f2f0ea", 0.4), jar, 0, 0.04, 0);
    mk(new T3.CylinderGeometry(0.046, 0.046, 0.004, 28), mat("#ffffff", 0.9), jar, 0, 0.082, 0);
    const lb = mk(new T3.CylinderGeometry(0.0505, 0.0505, 0.04, 28, 1, true), new T3.MeshStandardMaterial({ map: teksTx("KRIM PEROKSIDA", { bg: "#7a3ab0", fg: "#ffffff", garis: false, w: 1024, h: 200 }), roughness: 0.5 }), jar, 0, 0.042, 0);
    const tutup = mk(new T3.CylinderGeometry(0.053, 0.053, 0.02, 28), mat("#7a3ab0", 0.4), g, 0.09, 0.01, 0.03);
    const mk2 = mat("#ffffff", 0.95); mk(new T3.SphereGeometry(0.06, 20, 10, 0, P * 2, 0, P / 2), mat("#e8e8ec", 0.35), g, -0.13, 0, 0).scale.y = 0.6;   // mangkuk
    mk(new T3.SphereGeometry(0.05, 16, 8, 0, P * 2, 0, P / 2), mk2, g, -0.13, 0.008, 0).scale.y = 0.35;
    const sk = sikat({ gigi: true }); sk.position.set(-0.13, 0.04, 0.02); sk.rotation.set(0, 0.6, 0.3); g.add(sk);
    g.userData.jar = jar; g.userData.tutup = tutup; g.userData.sikat = sk; g.name = "krim set"; return g;
  }
  function sikat(o) {
    o = o || {}; const g = new T3.Group(), gagang = o.gigi ? [0.15, 0.012, 0.008] : [0.16, 0.03, 0.05];
    mk(new T3.BoxGeometry(...gagang), mat(o.gigi ? "#2a8ad8" : "#c8402a", 0.4), g, 0, 0, 0);
    const bl = mk(new T3.BoxGeometry(o.gigi ? 0.03 : 0.12, o.gigi ? 0.014 : 0.025, o.gigi ? 0.008 : 0.045), mat("#f4f2ea", 0.8), g, o.gigi ? 0.055 : 0, o.gigi ? -0.012 : -0.026, 0);
    g.name = "sikat"; return g;
  }
  function plastikRoll() {
    const g = new T3.Group(); mk(new T3.BoxGeometry(0.32, 0.05, 0.05), new T3.MeshStandardMaterial({ map: teksTx("PLASTIK WRAP", { bg: "#2a8ad8", fg: "#fff", garis: false, h: 160 }), roughness: 0.6 }), g, 0, 0.025, 0);
    const r = mk(new T3.CylinderGeometry(0.02, 0.02, 0.3, 20), new T3.MeshPhysicalMaterial({ color: lin("#e8f4fa"), roughness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 }), g, 0, 0.06, 0); r.rotation.z = P / 2;
    g.name = "plastik wrap"; return g;
  }
  function ember(o) {
    o = Object.assign({ warna: "#2a8ad8", busa: 1 }, o || {}); const g = new T3.Group();
    mk(new T3.CylinderGeometry(0.17, 0.13, 0.28, 28, 1, true), mat(o.warna, 0.45, { side: T3.DoubleSide }), g, 0, 0.14, 0); mk(new T3.CircleGeometry(0.13, 28), mat(o.warna, 0.45), g, 0, 0.002, 0).rotation.x = -P / 2;
    mk(new T3.TorusGeometry(0.17, 0.008, 6, 32), mat(o.warna, 0.45), g, 0, 0.28, 0).rotation.x = P / 2;
    const air = mk(new T3.CircleGeometry(0.16, 28), mat("#a8b8b0", 0.2, { transparent: true, opacity: 0.85 }), g, 0, 0.24, 0); air.rotation.x = -P / 2;
    const busa = grup(g, 0, 0.245, 0); for (let i = 0; i < 26; i++) { const a = rnd() * P * 2, r = Math.sqrt(rnd()) * 0.14; mk(new T3.SphereGeometry(0.018 + rnd() * 0.02, 10, 8), mat("#ffffff", 0.5), busa, Math.cos(a) * r, 0.005, Math.sin(a) * r, false).scale.y = 0.6; }
    busa.visible = o.busa > 0; g.userData.busa = busa; g.name = "ember"; return g;
  }
  // lemari kayu bekas (asal di dasar, depan +Z): tabung UV ungu + rak sepatu
  function lemariUV() {
    const g = new T3.Group(), W = 0.9, H = 1.7, D = 0.5, kayu = new T3.MeshStandardMaterial({ map: kv(256, 512, (c, w, h) => { c.fillStyle = "#8a5a34"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(50,28,12,.25)"; c.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd() * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.7, x + 3, h); c.stroke(); } c.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 12; i++) c.fillRect(rnd() * w, rnd() * h, 14, 3); }), roughness: 0.75 });
    const dlm = mat("#3a2a20", 0.9);
    mk(new T3.BoxGeometry(W, H, 0.03), kayu, g, 0, H / 2 + 0.06, -D / 2); for (const s of [1, -1]) mk(new T3.BoxGeometry(0.03, H, D), kayu, g, s * W / 2, H / 2 + 0.06, 0);
    mk(new T3.BoxGeometry(W, 0.03, D), kayu, g, 0, H + 0.06, 0); mk(new T3.BoxGeometry(W, 0.03, D), kayu, g, 0, 0.075, 0);
    for (const s of [1, -1]) for (const z of [1, -1]) mk(new T3.BoxGeometry(0.05, 0.06, 0.05), dlm, g, s * (W / 2 - 0.04), 0.03, z * (D / 2 - 0.04));
    mk(new T3.PlaneGeometry(W - 0.04, H - 0.04), dlm, g, 0, H / 2 + 0.06, -D / 2 + 0.017);
    const RAK = [0.42, 0.82, 1.22]; RAK.forEach((y) => mk(new T3.BoxGeometry(W - 0.04, 0.02, D - 0.04), kayu, g, 0, y, 0));
    // tabung UV di langit-langit tiap rak
    const mUV = new T3.MeshStandardMaterial({ color: lin("#8a5ad8"), emissive: lin("#b070ff"), emissiveIntensity: 0, roughness: 0.3 }), TB = [];
    [0.78, 1.18, 1.62].forEach((y) => { const t = mk(new T3.CylinderGeometry(0.012, 0.012, W - 0.12, 12), mUV, g, 0, y, -0.12, false); t.rotation.z = P / 2; TB.push(t); });
    const cahaya = new T3.PointLight(new T3.Color(0.75, 0.45, 1.0), 0, 2.4, 2); cahaya.position.set(0, 1.0, 0.1); g.add(cahaya);
    // isi sepatu
    const isi = []; RAK.forEach((y, j) => { for (let i = 0; i < 3; i++) { const w = WARNA[(i + j * 4) % WARNA.length], s = sepatu({ warna: w[0], aksen: w[1], sisi: i % 2 ? "kiri" : "kanan", kuning: 0.6 }); s.position.set(-0.27 + i * 0.27, y + 0.012, 0.02); s.rotation.y = 0.15; s.scale.setScalar(0.95); g.add(s); isi.push(s); } });
    // pintu ganda berengsel
    const pintu = []; for (const s of [1, -1]) { const e = grup(g, s * W / 2, 0.06, D / 2); const d = mk(new T3.BoxGeometry(W / 2 - 0.01, H - 0.02, 0.025), kayu, e, -s * (W / 4), H / 2, 0.012); e.userData.gg = mk(new T3.BoxGeometry(0.02, 0.12, 0.02), mat("#c8b070", 0.3, { metalness: 0.7 }), e, -s * (W / 2 - 0.05), H / 2, 0.035); e.userData.s = s; pintu.push(e); }
    g.userData.gagang = (i) => { g.updateMatrixWorld(true); return pintu[i].userData.gg.getWorldPosition(new V()); };   // 0 = pintu kiri-lemari (+X), 1 = kanan (-X)
    g.userData.pintu = (k) => pintu.forEach((e) => (e.rotation.y = e.userData.s * k * 1.9));
    g.userData.nyala = (k) => { mUV.emissiveIntensity = k * 3.2; cahaya.intensity = k * 3.5; };
    g.userData.isi = (n) => isi.forEach((s, i) => (s.visible = i < n));
    g.userData.sepatu = isi; g.userData.pintu(0); g.userData.nyala(0); g.name = "lemari UV"; return g;
  }
  function tangga(o) {
    o = Object.assign({ tinggi: 2.6 }, o || {}); const g = new T3.Group(), bb = mat("#c8a860", 0.7), H = o.tinggi;
    for (const s of [1, -1]) { const r = mk(new T3.CylinderGeometry(0.025, 0.028, H, 10), bb, g, s * 0.2, H / 2, 0); for (let i = 1; i < 8; i++) mk(new T3.TorusGeometry(0.028, 0.004, 4, 12), mat("#9a7a3a", 0.7), g, s * 0.2, i * H / 8, 0).rotation.x = P / 2; }
    for (let y = 0.3; y < H - 0.1; y += 0.32) { const r = mk(new T3.CylinderGeometry(0.016, 0.016, 0.44, 8), bb, g, 0, y, 0); r.rotation.z = P / 2; }
    g.name = "tangga bambu"; return g;
  }
  // payung genggam: asal di ujung pegangan, batang naik +Y
  function payung(o) {
    o = Object.assign({ warna: "#2a6ab0", warna2: "#f2c230", buka: 1 }, o || {}); const g = new T3.Group();
    mk(new T3.TorusGeometry(0.035, 0.008, 6, 14, P), mat("#2a2a2e", 0.4), g, 0.035, 0.0, 0).rotation.z = P;
    mk(new T3.CylinderGeometry(0.007, 0.007, 0.86, 8), mat("#c8ccd0", 0.3, { metalness: 0.6 }), g, 0, 0.43, 0);
    const tx = kv(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? o.warna2 : o.warna; c.fillRect(i * w / 8, 0, w / 8, h); } });
    const kn = mk(new T3.ConeGeometry(0.55, 0.26, 16, 1, true), new T3.MeshStandardMaterial({ map: tx, side: T3.DoubleSide, roughness: 0.8 }), g, 0, 0.78, 0);
    const kuncup = mk(new T3.ConeGeometry(0.05, 0.62, 12, 1, true), new T3.MeshStandardMaterial({ map: tx, side: T3.DoubleSide, roughness: 0.8 }), g, 0, 0.55, 0); kuncup.rotation.x = P;
    g.userData.buka = (k) => { kn.visible = k > 0.15; kn.scale.set(lerp(0.15, 1, k), lerp(2.2, 1, k), lerp(0.15, 1, k)); kn.position.y = lerp(0.62, 0.78, k); kuncup.visible = k <= 0.15; };
    g.userData.buka(o.buka); g.name = "payung"; return g;
  }
  function papan(teks, o) {
    o = Object.assign({ w: 1.2, h: 0.4, bg: "#f6c21c", fg: "#1a1a1a", sub: null, kaki: false }, o || {}); const g = new T3.Group();
    const tx = teksTx(teks, { bg: o.bg, fg: o.fg, sub: o.sub, h: Math.round(1024 * o.h / o.w) });
    mk(new T3.BoxGeometry(o.w, o.h, 0.02), [mat(o.bg), mat(o.bg), mat(o.bg), mat(o.bg), new T3.MeshStandardMaterial({ map: tx, roughness: 0.6 }), mat(o.bg)], g, 0, o.kaki ? o.kaki + o.h / 2 : 0, 0);
    if (o.kaki) for (const s of [1, -1]) mk(new T3.BoxGeometry(0.03, o.kaki + 0.05, 0.03), mat("#6a4a2a", 0.8), g, s * (o.w / 2 - 0.05), o.kaki / 2, -0.02);
    g.name = "papan " + teks; return g;
  }
  // lapak depan sekolah (asal di tanah, depan +Z): meja lipat beralas terpal + sepatu + papan harga
  function lapak(o) {
    o = Object.assign({ mode: "kinclong", n: 8 }, o || {}); const g = new T3.Group(), MW = 1.6, MD = 0.7, MH = 0.72;
    mk(new T3.BoxGeometry(MW, 0.03, MD), mat("#2a6ab0", 0.6), g, 0, MH, 0);
    for (const sx of [1, -1]) for (const sz of [1, -1]) mk(new T3.CylinderGeometry(0.015, 0.015, MH, 8), mat("#9aa0a8", 0.35, { metalness: 0.6 }), g, sx * (MW / 2 - 0.06), MH / 2, sz * (MD / 2 - 0.06));
    const tumpangan = mk(new T3.BoxGeometry(MW + 0.04, 0.2, 0.01), mat("#2a6ab0", 0.6), g, 0, MH - 0.1, MD / 2 + 0.01);   // terpal menjuntai depan
    const S1 = [], S2 = [];
    for (let i = 0; i < o.n; i++) { const w = WARNA[(i * 5) % WARNA.length], x = -MW / 2 + 0.15 + (i % 4) * 0.42, z = i < 4 ? -0.14 : 0.16;
      const a = pasang({ warna: w[0], aksen: w[1], kuning: 0, bola: i === 5 }); a.position.set(x, MH + 0.015, z); a.rotation.y = 0.25; a.scale.setScalar(0.85); g.add(a); S1.push(a);
      const w2 = WARNA[(i * 5 + 3) % WARNA.length], b = pasang({ warna: w[0], aksen: w[1], sol: w2[0] === w[0] ? "#2a5aa8" : w2[0], jahit: true, bola: i === 5 }); b.position.copy(a.position); b.rotation.y = 0.25; b.scale.setScalar(0.85); g.add(b); S2.push(b); }
    const p1 = papan("SEPATU KINCLONG 35RB", { w: 1.5, h: 0.32, bg: "#f6c21c", sub: "bekas, dijamin putih" }), p2 = papan("SEPATU TABRAKAN 100RB", { w: 1.5, h: 0.32, bg: "#e8403a", fg: "#ffffff", sub: "nggak ada yang kembar" });
    p1.position.set(0, MH - 0.19, MD / 2 + 0.035); p2.position.copy(p1.position); g.add(p1, p2);
    g.userData.mode = (m) => { S1.forEach((s) => (s.visible = m === "kinclong")); S2.forEach((s) => (s.visible = m === "tabrakan")); p1.visible = m === "kinclong"; p2.visible = m === "tabrakan"; };
    g.userData.n = (n) => { S1.forEach((s, i) => (s.scale.setScalar(i < n ? 0.85 : 0.0001))); S2.forEach((s, i) => (s.scale.setScalar(i < n ? 0.85 : 0.0001))); };
    g.userData.mode(o.mode); g.userData.titik = { penjual: new V(0, 0, -0.75), pembeli: new V(0, 0, 0.8), meja: new V(0, MH + 0.015, 0) }; g.name = "lapak sepatu"; return g;
  }
  // lapak tukang sol (asal di tanah, depan +Z): bangku pendek, kotak kayu perkakas, kaleng lem, sepatu digantung, payung besar
  function kotakSol() {
    const g = new T3.Group(), kayu = mat("#7a4e2c", 0.8);
    mk(new T3.BoxGeometry(0.6, 0.42, 0.36), kayu, g, 0.45, 0.21, -0.05); for (let i = 0; i < 2; i++) mk(new T3.BoxGeometry(0.55, 0.012, 0.02), mat("#4a2e18", 0.8), g, 0.45, 0.14 + i * 0.14, 0.135);
    mk(new T3.BoxGeometry(0.34, 0.2, 0.26), kayu, g, -0.35, 0.1, 0.05);   // bangku
    const kl = grup(g, 0.3, 0.42, -0.05); mk(new T3.CylinderGeometry(0.04, 0.04, 0.09, 18), mat("#c8c0b0", 0.35, { metalness: 0.6 }), kl, 0, 0.045, 0); mk(new T3.CylinderGeometry(0.0405, 0.0405, 0.04, 18, 1, true), new T3.MeshStandardMaterial({ map: teksTx("LEM", { bg: "#e8b02a", garis: false, h: 200 }), roughness: 0.5 }), kl, 0, 0.045, 0);
    const lb = mk(new T3.BoxGeometry(0.2, 0.25, 0.012), mat("#2a2a30", 0.6), g, 0.58, 0.55, -0.05);   // landasan besi kaki tiga diganti papan alas
    for (let i = 0; i < 4; i++) { const w = WARNA[(i * 3) % WARNA.length], s = sepatu({ warna: w[0], aksen: w[1], sisi: i % 2 ? "kiri" : "kanan", kuning: 0.3, kotor: 0.4 }); s.position.set(0.9, 0.02, -0.25 + i * 0.16); s.rotation.y = -1.2; g.add(s); }
    const py = payung({ warna: "#2a8a4a", warna2: "#f4f2ea" }); py.scale.setScalar(2.6); py.position.set(0.1, 0, -0.45); g.add(py);
    const pn = papan("SOL SEPATU", { w: 0.7, h: 0.22, bg: "#ffffff", fg: "#c8202a" }); pn.position.set(0.45, 0.6, -0.24); g.add(pn);
    g.userData.titik = { duduk: new V(-0.35, 0.2, 0.05), kerja: new V(0.1, 0.45, 0.25) }; g.name = "lapak sol"; return g;
  }
  function jarumSol() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.012, 0.014, 0.08, 10), mat("#7a4e2c", 0.7), g, 0, 0.04, 0); mk(new T3.CylinderGeometry(0.0018, 0.0012, 0.09, 6), mat("#d8dce0", 0.25, { metalness: 0.8 }), g, 0, 0.125, 0);
    const bn = new T3.CatmullRomCurve3([new V(0, 0.16, 0), new V(0.05, 0.12, 0.02), new V(0.08, 0.04, -0.02), new V(0.1, -0.05, 0)]); mk(new T3.TubeGeometry(bn, 20, 0.0016, 5), mat("#f4f2ea", 0.6), g, 0, 0, 0, false); g.name = "jarum sol"; return g; }
  // gerobak rongsok (asal di tanah, pegangan ke -X): bak kayu + 2 roda + barang bekas + karung sepatu
  function gerobakRongsok() {
    const g = new T3.Group(), kayu = mat("#8a6a42", 0.85);
    mk(new T3.BoxGeometry(1.4, 0.05, 0.85), kayu, g, 0, 0.55, 0); for (const z of [1, -1]) mk(new T3.BoxGeometry(1.4, 0.3, 0.04), kayu, g, 0, 0.72, z * 0.42); mk(new T3.BoxGeometry(0.04, 0.3, 0.85), kayu, g, 0.7, 0.72, 0);
    for (const z of [1, -1]) { const r = mk(new T3.TorusGeometry(0.28, 0.04, 8, 24), mat("#1a1a1e", 0.8), g, 0.2, 0.3, z * 0.5); mk(new T3.CylinderGeometry(0.03, 0.03, 0.05, 8), mat("#9aa0a8", 0.4), r, 0, 0, 0).rotation.x = P / 2; }
    for (const z of [1, -1]) { const h = mk(new T3.CylinderGeometry(0.02, 0.02, 0.9, 8), kayu, g, -1.05, 0.62, z * 0.32); h.rotation.z = P / 2 - 0.15; }
    mk(new T3.BoxGeometry(0.05, 0.5, 0.05), kayu, g, -0.6, 0.27, 0);
    const k = karung({ isi: 5 }); k.position.set(0.25, 0.57, 0.1); k.scale.setScalar(0.8); g.add(k);
    if (Properti.kardus) for (let i = 0; i < 2; i++) { const kd = Properti.kardus({ stiker: "" }); kd.position.set(-0.35, 0.58 + i * 0.3, -0.15); kd.rotation.y = 0.3 * i; g.add(kd); }
    for (let i = 0; i < 5; i++) mk(new T3.CylinderGeometry(0.035, 0.035, 0.22, 10), mat(["#7ac8e0", "#e8e2d2", "#5aa84a"][i % 3], 0.2, { transparent: true, opacity: 0.8 }), g, -0.1 + i * 0.07, 0.68, -0.3).rotation.z = 1.2;
    g.userData.karung = k; g.name = "gerobak rongsok"; return g;
  }
  // etalase laundry Om Jefri: rak kaca berisi sepatu putih bersih + mesin cuci
  function etalaseLaundry() {
    const g = new T3.Group(), putih = mat("#f4f6f8", 0.35), W = 1.4, H = 1.5, D = 0.42;
    mk(new T3.BoxGeometry(W, H, 0.03), putih, g, 0, H / 2, -D / 2 + 0.015); for (const sx of [1, -1]) mk(new T3.BoxGeometry(0.03, H, D), putih, g, sx * (W / 2 - 0.015), H / 2, 0); mk(new T3.BoxGeometry(W, 0.03, D), putih, g, 0, H - 0.015, 0);
    [0.05, 0.5, 0.95].forEach((y) => { mk(new T3.BoxGeometry(W - 0.06, 0.025, D - 0.02), mat("#dfe6ea", 0.3), g, 0, y, 0); for (let i = 0; i < 3; i++) { const s = pasang({ warna: "#ffffff", aksen: ["#2a5aa8", "#1a1a1e", "#e8403a"][i], kuning: 0 }); s.position.set(-0.42 + i * 0.42, y + 0.013, 0.02); s.rotation.y = 0.35; s.scale.setScalar(0.8); g.add(s); } });
    const mc = grup(g, 1.15, 0, 0); mk(new T3.BoxGeometry(0.62, 0.86, 0.6), putih, mc, 0, 0.43, 0); mk(new T3.TorusGeometry(0.17, 0.03, 10, 28), mat("#9aa4ac", 0.3, { metalness: 0.6 }), mc, 0, 0.42, 0.31); mk(new T3.CircleGeometry(0.16, 28), mat("#6a8ab0", 0.1, { metalness: 0.3 }), mc, 0, 0.42, 0.305);
    mk(new T3.BoxGeometry(0.5, 0.06, 0.02), mat("#2a2a30", 0.4), mc, 0, 0.78, 0.305);
    g.name = "etalase laundry"; return g;
  }
  // sarung tangan karet: warnai bagian tangan tokoh (bisa dicopot lagi)
  function sarungTangan(k, pakai, warna) {
    for (const s of ["L", "R"]) { const t = k.J["tangan" + s]; if (!t) continue; t.traverse((m) => { if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
      if (!m.userData._mAsli) m.userData._mAsli = m.material; if (pakai) { if (!m.userData._mST) { const c = m.userData._mAsli.clone(); c.color = lin(warna || "#2f8fd8"); c.roughness = 0.35; if (c.map) c.map = null; m.userData._mST = c; } m.material = m.userData._mST; } else m.material = m.userData._mAsli; }); }
  }

  // celengan tanah liat bentuk ayam (asal di dasar): userData.pecah(k 0..1) → badan pecah jadi kepingan, uang kertas & koin tumpah
  function celengan() {
    const g = new T3.Group(), tanah = mat("#c8743a", 0.75), cat = mat("#f2c230", 0.6), merah = mat("#d8382e", 0.6), utuh = grup(g, 0, 0, 0);
    const badan = mk(new T3.SphereGeometry(0.1, 24, 16), tanah, utuh, 0, 0.1, 0); badan.scale.set(1, 0.9, 1.15);
    mk(new T3.SphereGeometry(0.055, 18, 12), tanah, utuh, 0, 0.19, 0.085); mk(new T3.ConeGeometry(0.014, 0.03, 8), cat, utuh, 0, 0.19, 0.145).rotation.x = P / 2;
    mk(new T3.BoxGeometry(0.012, 0.035, 0.05), merah, utuh, 0, 0.25, 0.08); mk(new T3.BoxGeometry(0.01, 0.06, 0.07), tanah, utuh, 0, 0.17, -0.12).rotation.x = -0.5;
    for (const sx of [1, -1]) { mk(new T3.SphereGeometry(0.008, 8, 6), mat("#1a1a1a", 0.4), utuh, sx * 0.03, 0.2, 0.12); mk(new T3.TorusGeometry(0.04, 0.008, 6, 16, P), cat, utuh, sx * 0.095, 0.11, 0).rotation.set(0, P / 2, 0); }
    mk(new T3.BoxGeometry(0.04, 0.005, 0.008), mat("#2a1a10", 0.9), utuh, 0, 0.192, -0.02);
    const keping = [], isi = grup(g, 0, 0, 0);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * P * 2 + rnd() * 0.3, kp = mk(new T3.DodecahedronGeometry(0.028 + rnd() * 0.02, 0), i % 5 === 0 ? cat : tanah, g, 0, 0.1, 0); kp.scale.set(1, 0.45, 0.8); kp.userData.a = a; kp.userData.r = 0.09 + rnd() * 0.08; kp.visible = false; keping.push(kp); }
    const uang = []; for (let i = 0; i < 6; i++) { const u = mk(new T3.BoxGeometry(0.13, 0.002, 0.06), mat(["#e86a8a", "#5a9ad8", "#e86a8a"][i % 3], 0.8), isi, (rnd() - 0.5) * 0.14, 0.004 + i * 0.003, (rnd() - 0.5) * 0.1); u.rotation.y = rnd() * 3; u.userData.y = u.position.y; uang.push(u); }
    for (let i = 0; i < 10; i++) mk(new T3.CylinderGeometry(0.011, 0.011, 0.003, 12), mat("#c8b070", 0.3, { metalness: 0.7 }), isi, (rnd() - 0.5) * 0.2, 0.002, (rnd() - 0.5) * 0.16);
    g.userData.pecah = (k) => { utuh.visible = k < 0.05; isi.visible = k > 0.05; keping.forEach((kp, i) => { kp.visible = k >= 0.05; const r = 0.03 + kp.userData.r * k; kp.position.set(Math.sin(kp.userData.a) * r, 0.1 * (1 - k) + 0.012, Math.cos(kp.userData.a) * r); kp.rotation.set(k * (1 + i % 3), 0, k * 0.8 * (i % 2 ? 1 : -1)); });
      isi.scale.setScalar(0.4 + 0.6 * k); };
    g.userData.pecah(0); g.name = "celengan"; return g;
  }

  // ---------- PENJELAS ----------
  // potongan sol raksasa (asal di lantai): lapisan karet, molekul O₂ menempel → kuning; krim + plastik + sinar → putih
  function penjelasSol() {
    const G = new T3.Group(), W = 1.9; let H = 0.5;
    const alas = mk(new T3.BoxGeometry(2.4, 0.06, 1.0), mat("#3e5266", 0.7), G, 0, 0.03, 0);
    const mK = mat("#f6f4ee", 0.55), SK = 7, gS = extrudeSol(-L / 2, L / 2, "kanan", 0.026, 0.003); gS.scale(SK, SK * 1.6, SK); gS.rotateY(P / 2);
    const sl = mk(gS, mK, G, 0, 0.26, 0); H = 0.03 * SK * 1.6;
    const mFx = mat("#3a3a40", 0.6), gF = extrudeSol(-L / 2, L / 2, "kanan", 0.004, 0.001); gF.scale(SK * 1.01, SK, SK * 1.03); gF.rotateY(P / 2); mk(gF, mFx, G, 0, 0.26 + 0.008, 0);
    // pola alur karet di tepi sol (garis-garis horizontal)
    for (let i = 0; i < 3; i++) { const gA = extrudeSol(-L / 2, L / 2, "kanan", 0.0015, 0); gA.scale(SK * 1.012, SK, SK * 1.012); gA.rotateY(P / 2); mk(gA, mat("#d8d2c4", 0.6), G, 0, 0.26 + 0.07 + i * 0.07, 0, false); }
    // kaki penyangga sol (biar melayang di atas alas)
    for (const s of [1, -1]) mk(new T3.CylinderGeometry(0.05, 0.05, 0.2, 12), mat("#b8b2a6", 0.6), G, s * 0.7, 0.16, 0);
    const ATAS = 0.26 + H + 0.012;
    // molekul O₂ (dua bola merah) melayang lalu menempel di permukaan atas
    const O = []; for (let i = 0; i < 16; i++) { const m = grup(G, 0, 0, 0); const mm = mat("#e8403a", 0.4); mk(new T3.SphereGeometry(0.045, 14, 10), mm, m, -0.035, 0, 0); mk(new T3.SphereGeometry(0.045, 14, 10), mm, m, 0.035, 0, 0); const x = -0.85 + (i % 8) * 0.24 + (rnd() - 0.5) * 0.06, akhir = new V(x, ATAS + 0.045, (i < 8 ? -0.09 : 0.09) * (1 - Math.abs(x) * 0.6)), awal = akhir.clone().add(new V((rnd() - 0.5) * 0.8, 0.8 + rnd() * 0.6, (rnd() - 0.5) * 0.4)); m.userData = { awal, akhir, tunda: rnd() * 0.4 }; O.push(m); }
    const lbO = papan("O2 DARI UDARA", { w: 0.5, h: 0.16, bg: "#e8403a", fg: "#fff" }); lbO.position.set(-0.75, 1.5, 0); G.add(lbO);
    // krim (lapisan putih tebal) + plastik bening + sinar matahari
    const gKr = extrudeSol(-L / 2, L / 2, "kanan", 0.03, 0.004); gKr.scale(SK * 1.03, SK * 1.75, SK * 1.06); gKr.rotateY(P / 2);
    const krim = mk(gKr, mat("#ffffff", 0.95, { transparent: true, opacity: 0 }), G, 0, 0.245, 0, false);
    const gPl = new T3.SphereGeometry(1, 40, 20); gPl.scale(W * 0.55, H * 1.25, 0.42); { const p = gPl.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.03 * Math.sin(p.getX(i) * 30) * Math.sin(p.getY(i) * 40); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } gPl.computeVertexNormals(); }
    const plastik = mk(gPl, new T3.MeshPhysicalMaterial({ color: lin("#eaf6fb"), roughness: 0.06, transparent: true, opacity: 0, clearcoat: 1, depthWrite: false }), G, 0, 0.26 + H / 2, 0, false); plastik.renderOrder = 3;
    const matahari = mk(new T3.SphereGeometry(0.16, 24, 16), new T3.MeshBasicMaterial({ color: new T3.Color(3, 2.5, 0.9) }), G, 0.9, 1.75, -0.2, false);
    const SINAR = []; for (let i = 0; i < 7; i++) { const s = mk(new T3.CylinderGeometry(0.012, 0.012, 1, 6), new T3.MeshBasicMaterial({ color: new T3.Color(2.6, 2.1, 0.6), transparent: true, opacity: 0 }), G, 0, 0, 0, false); const tuju = new V(-0.8 + i * 0.27, ATAS, 0); s.userData = { tuju }; SINAR.push(s); }
    const lbK = papan("KRIM PEROKSIDA", { w: 0.7, h: 0.16, bg: "#7a3ab0", fg: "#fff" }); lbK.position.set(0, 1.05, 0.4); G.add(lbK);
    const st = {};
    function set(q) { Object.assign(st, q); const ok = cl(st.oksigen || 0, 0, 1), ku = cl(st.kuning || 0, 0, 1), kr = cl(st.krim || 0, 0, 1), pl = cl(st.plastik || 0, 0, 1), sn = cl(st.sinar || 0, 0, 1);
      O.forEach((m) => { const k = ss(m.userData.tunda, m.userData.tunda + 0.6, ok); m.position.lerpVectors(m.userData.awal, m.userData.akhir, k); m.visible = ok > 0.01 && sn < 0.98; m.scale.setScalar(1 - ss(0.3, 1, sn) * 0.8); });
      lbO.visible = ok > 0.05 && sn < 0.5; mK.color.copy(PUTIH).lerp(KUNING, ku * (1 - ss(0.2, 1, sn)));
      krim.material.opacity = kr * 0.9 * (1 - ss(0.7, 1, st.bilas || 0)); krim.visible = kr > 0.01; lbK.visible = kr > 0.3 && pl < 0.5; plastik.material.opacity = pl * 0.3; plastik.visible = pl > 0.01;
      matahari.visible = sn > 0.01; matahari.scale.setScalar(0.5 + 0.5 * sn);
      SINAR.forEach((s, i) => { const a = matahari.position, b = s.userData.tuju, d = a.distanceTo(b); s.position.lerpVectors(a, b, 0.5); s.scale.set(1, d, 1); s.lookAt(b); s.rotateX(P / 2); s.material.opacity = sn * (0.55 + 0.35 * Math.sin(i * 1.7 + sn * 20)); s.visible = sn > 0.01; }); }
    set({}); return { grup: G, set };
  }
  // sepatu A (sol jebol, atas mulus merah) & B (atas sobek biru, sol bagus putih) → atas A + sol B
  function penjelasSambung() {
    const G = new T3.Group(), S = 2.5, RY = -P / 2 + 0.35;
    mk(new T3.BoxGeometry(1.9, 0.06, 0.9), mat("#3e5266", 0.7), G, 0, 0.03, 0);
    const A = sepatu({ warna: "#d8382e", aksen: "#ffffff", rusak: "sol", kuning: 0 }), Bs = sepatu({ warna: "#2a5ab0", aksen: "#f2c230", rusak: "atas", kuning: 0 });
    [A, Bs].forEach((s) => { s.scale.setScalar(S); G.add(s); });
    // potongan terpisah: atas A (tanpa sol) & sol B (tanpa atas)
    const atasA = sepatu({ warna: "#d8382e", aksen: "#ffffff", kuning: 0 }), solB = sepatu({ warna: "#2a5ab0", aksen: "#f2c230", kuning: 0, sol: "#f6f4ee" });
    const sembunyi = (s, bag) => { const B = s.userData.bagian; bag.forEach((n) => B[n] && (B[n].visible = false)); };
    atasA.scale.setScalar(S); solB.scale.setScalar(S); G.add(atasA, solB);
    // atas A: sembunyikan sol; sol B: sembunyikan bagian atas (badan, lidah, tali, aksen)
    atasA.userData.bagian.sol.visible = false; atasA.userData.bagian.solDepan.visible = false;
    solB.traverse((m) => { if (m.isMesh && m !== solB.userData.bagian.sol && m !== solB.userData.bagian.solDepan && m.parent !== solB.userData.bagian.engsel) m.visible = false; }); solB.userData.bagian.ujung.visible = true;
    const jahit = sepatu({ warna: "#d8382e", aksen: "#ffffff", sol: "#f6f4ee", jahit: true, kuning: 0 }); jahit.scale.setScalar(S); G.add(jahit);
    const lbA = papan("SOL JEBOL", { w: 0.55, h: 0.15, bg: "#1a1a1e", fg: "#fff" }), lbB = papan("ATAS SOBEK", { w: 0.55, h: 0.15, bg: "#1a1a1e", fg: "#fff" }), lbJ = papan("DUA RUSAK JADI SATU", { w: 1.1, h: 0.18, bg: "#e8403a", fg: "#fff" });
    G.add(lbA, lbB, lbJ); lbA.position.set(-0.4, 0.58, 0); lbB.position.set(0.4, 0.58, 0); lbJ.position.set(0, 0.75, 0);
    const st = {};
    function set(q) { Object.assign(st, q); const pi = cl(st.pisah || 0, 0, 1), sb = cl(st.sambung || 0, 0, 1);
      A.position.set(-0.4, 0.06, 0); Bs.position.set(0.4, 0.06, 0); A.rotation.y = Bs.rotation.y = RY;
      A.visible = Bs.visible = pi < 0.02; lbA.visible = lbB.visible = sb < 0.3;
      atasA.visible = solB.visible = pi >= 0.02 && sb < 0.98;
      const kA = ss(0, 1, pi), kS = ss(0, 1, sb);
      atasA.position.set(lerp(-0.4, 0, kS), 0.06 + 0.25 * kA * (1 - kS), 0); solB.position.set(lerp(0.4, 0, kS), 0.06, 0); atasA.rotation.y = solB.rotation.y = RY;
      jahit.visible = sb >= 0.98; jahit.position.set(0, 0.06, 0); jahit.rotation.y = RY; lbJ.visible = sb > 0.9; }
    set({}); return { grup: G, set };
  }

  window.PropSepatu = { celengan, sepatu, pasang, baris, tumpukan, karung, krimSet, sikat, plastikRoll, ember, lemariUV, tangga, payung, papan, lapak, kotakSol, jarumSol, gerobakRongsok, etalaseLaundry, sarungTangan, penjelasSol, penjelasSambung, WARNA };
})();
