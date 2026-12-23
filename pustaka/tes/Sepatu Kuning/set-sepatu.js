/* SET "SEPATU KUNING" (23 Des 2026) — SetSepatu.buat(K) -> { grup, T (titik dunia), emperan, jemuran, lemari, tangga, laundry, rongsok, sol, lapak, sekolah, pasar, penjelas, atapY(z), atur(q), update(t) }
   Kampung darat, kamera utama dari +Z.
   Rumah Dafa x 0 (rumahKampung z -6, dinding depan z -3,75, teras z -3,75..-2,35 lantai 0,36).
   EMPERAN GENTENG di kanan rumah: x 2,8..7,2, tepi depan z -3,0 (y 2,25) naik ke belakang z -7,2 (y 2,95). Kemiringan ±9,5°.
     Jemuran sepatu di atas genteng: SetSepatu.atapY(z) = tinggi permukaan genteng. Di bawahnya area kerja lantai semen: lemari UV (x 6,4 z -6,4), ember, rak.
     Tangga bambu bersandar di tepi depan (x 7,0 z -2,7).
   Jalan tanah z 2,6. LAUNDRY SEPATU JEFRI di seberang (x -1, z 10,4, menghadap -Z), etalase di terasnya.
   LAPAK RONGSOK di x -35 (gubuk terbuka, tumpukan sepatu, karung, gerobak). PASAR (SetKampung.pasar) di x -60, lapak tukang sol di T.sol.
   DEPAN SMA (SetKampung.depanSekolah) di x 80, z 6; lapak Dafa di T.lapak. DUNIA PENJELAS z 120.
   atur({ jemur: n pasang tampil di genteng, kuning, plastik, krim, kotor, gelombang, lemariPintu, lemariNyala, lemariIsi, tumpukRusak: 0..1, lapak: "kinclong"|"tabrakan"|null, lapakN, basah 0..1, hujanGenteng }) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PS = PropSepatu;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 9127; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  // genteng tanah liat: deret lengkung merah bata dengan bayangan tiap baris
  const gentengTx = (rx, ry) => kv(512, 512, (c, w, h) => { const bh = 64, bw = 64; for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) {
    const g = c.createLinearGradient(x, 0, x + bw, 0); const b = ["#b4502e", "#a84828", "#be5a34", "#b05030"][(x / bw + r) & 3]; g.addColorStop(0, "#7a2e18"); g.addColorStop(0.18, b); g.addColorStop(0.55, "#d27450"); g.addColorStop(0.85, b); g.addColorStop(1, "#7a2e18"); c.fillStyle = g; c.fillRect(x, y, bw, bh);
    c.fillStyle = "rgba(40,12,4,.45)"; c.fillRect(x, y + bh - 8, bw, 8); c.fillStyle = "rgba(255,220,190,.12)"; c.fillRect(x + 6, y + 4, bw - 12, 4); } c.fillStyle = "rgba(60,70,40,.18)"; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 20, 4 + rnd() * 8, 0, 0, P * 2); c.fill(); } }, rx, ry);
  const papanTx = (teks, bg, fg, sub) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = sub ? 100 : 120; do c.font = `900 ${uk}px Arial Black, Arial`; while (c.measureText(teks).width > w * 0.9 && (uk -= 4) > 10); c.fillText(teks, w / 2, sub ? h * 0.4 : h / 2); if (sub) { c.font = "700 46px Arial"; c.fillText(sub, w / 2, h * 0.8); } });

  // emperan: tepi depan z -3,0 tinggi 2,25 → belakang z -7,2 tinggi 2,95
  const EZ0 = -3.0, EZ1 = -7.2, EY0 = 2.25, EY1 = 2.95, EX0 = 2.8, EX1 = 7.2, SUDUT = Math.atan2(EY1 - EY0, EZ0 - EZ1);
  const lampu = [];
  function bohlam(par, x, y, z, warna, kuat, jarak) {
    const g = grup(par, x, y, z); mk(new T3.CylinderGeometry(0.004, 0.004, 0.3, 6), mat("#222"), g, 0, 0.15, 0, false);
    const bm = new T3.MeshStandardMaterial({ color: lin("#fff6dc"), emissive: lin(warna || "#ffd89a"), emissiveIntensity: 0 }); mk(new T3.SphereGeometry(0.045, 16, 12), bm, g, 0, -0.03, 0, false);
    const L = new T3.PointLight(new T3.Color(warna || "#ffcf8a"), 0, jarak || 7, 2); L.position.y = -0.1; g.add(L); lampu.push({ bm, L, kuat: kuat || 2.2 }); return g;
  }
  const atapY = (z) => EY0 + (EY1 - EY0) * (EZ0 - z) / (EZ0 - EZ1) + 0.06;   // + tebal genteng

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] });
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -16; c.right = c.top = 16; c.far = 60; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 60, rumah: [] });
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    const rumputM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#ffffff", ["#e6e6e6", "#f6f6f6", "#d8d8d8"], 2600, 6), 28, 22), color: lin("#86b052"), roughness: 0.96 });
    datar(130, 60, rumputM, 0, 0, 2); datar(420, 160, rumputM, 20, -0.04, -40);
    datar(130, 3.4, new T3.MeshStandardMaterial({ map: kv(1024, 256, bintik("#c8a874", ["#b8986a", "#d8b884", "#a8885a"], 2600, 5), 18, 1), roughness: 0.97 }), 0, 0.01, 2.6);
    const halaman = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#cdb07e", ["#bea070", "#dcc092", "#ae9060"], 1800, 5), 4, 2), roughness: 0.97 });
    datar(14, 4.0, halaman, 2.5, 0.012, -0.3); datar(6, 3.0, halaman, -1, 0.012, 6.9);

    // ---------- RUMAH DAFA ----------
    SetKampung.rumahKampung(G, 0, -6, 0, ["#e8f0e2", "#d2e0cc"], { atap: "#a8482a", kanopi: "#c8902a", rapi: true, tanpaPot: true });
    mk(new T3.BoxGeometry(4.96, 0.3, 1.36), mat("#9a9488", 0.9), G, 0, 0.15, -3.05);   // pondasi teras: tak ada celah
    // meja + kursi di teras (buku catatan malam)
    const meja = grup(G, -1.3, 0.36, -2.95); mk(new T3.BoxGeometry(0.9, 0.04, 0.55), mat("#8a5a34", 0.7), meja, 0, 0.55, 0); for (const sx of [1, -1]) for (const sz of [1, -1]) mk(new T3.BoxGeometry(0.04, 0.55, 0.04), mat("#6a4224", 0.7), meja, sx * 0.4, 0.275, sz * 0.23);
    const kursi = grup(G, -1.3, 0.36, -3.45); mk(new T3.BoxGeometry(0.42, 0.04, 0.4), mat("#6a4224", 0.7), kursi, 0, 0.31, 0); for (const sx of [1, -1]) for (const sz of [1, -1]) mk(new T3.BoxGeometry(0.035, 0.31, 0.035), mat("#5a361c", 0.7), kursi, sx * 0.18, 0.155, sz * 0.17); mk(new T3.BoxGeometry(0.42, 0.45, 0.03), mat("#6a4224", 0.7), kursi, 0, 0.55, -0.19);
    const buku = PropHujan.buku(), bukuT = PropHujan.bukuTutup(); buku.position.set(-1.3, 0.36 + 0.57, -2.92); G.add(buku); bukuT.position.copy(buku.position); G.add(bukuT); bukuT.visible = false;

    // ---------- EMPERAN GENTENG + AREA KERJA ----------
    const emp = grup(G, 0, 0, 0), kayu = mat("#6a4a2e", 0.8), lantaiK = mk(new T3.BoxGeometry(EX1 - EX0, 0.08, EZ0 - EZ1 + 0.4), mat("#a8a49a", 0.9), emp, (EX0 + EX1) / 2, 0.04, (EZ0 + EZ1) / 2 + 0.2);
    for (const x of [EX0 + 0.1, (EX0 + EX1) / 2, EX1 - 0.1]) { mk(new T3.BoxGeometry(0.12, EY0, 0.12), kayu, emp, x, EY0 / 2, EZ0 + 0.1); mk(new T3.BoxGeometry(0.12, EY1, 0.12), kayu, emp, x, EY1 / 2, EZ1 + 0.1); }
    const LP = Math.hypot(EZ0 - EZ1, EY1 - EY0) + 0.3, at = grup(emp, (EX0 + EX1) / 2, (EY0 + EY1) / 2, (EZ0 + EZ1) / 2); at.rotation.x = SUDUT;
    const mGenteng = new T3.MeshStandardMaterial({ map: gentengTx(4, 4), roughness: 0.7 }); mk(new T3.BoxGeometry(EX1 - EX0 + 0.4, 0.06, LP), mGenteng, at, 0, 0.0, 0);
    { const g2 = new T3.BoxGeometry(EX1 - EX0 + 0.4, 0.06, LP); const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.8, uv.getY(i) * 1.6); at.children[0].geometry = g2; }
    for (let i = 0; i < 6; i++) mk(new T3.BoxGeometry(0.08, 0.1, LP), kayu, at, -2.1 + i * 0.84, -0.08, 0);   // usuk
    mk(new T3.BoxGeometry(EX1 - EX0 + 0.42, 0.12, 0.05), mat("#e8e2d6", 0.6), at, 0, 0.0, LP / 2);   // lisplang depan
    mk(new T3.CylinderGeometry(0.07, 0.07, EX1 - EX0 + 0.4, 12, 1, false, 0, P), mat("#8a9298", 0.4, { metalness: 0.5 }), at, 0, -0.03, LP / 2 + 0.06).rotation.z = P / 2;   // talang
    bohlam(G, -1.3, 2.55, -2.9, "#ffcf8a", 2.4, 6); bohlam(emp, 5.0, 2.2, -4.8, "#ffd89a", 2.6, 6);
    // dinding belakang area kerja (bata setengah) & rak
    mk(new T3.BoxGeometry(EX1 - EX0, 1.0, 0.12), mat("#c8b8a0", 0.9), emp, (EX0 + EX1) / 2, 0.5, EZ1 + 0.05);
    const lemari = PS.lemariUV(); lemari.position.set(6.3, 0.08, -6.45); emp.add(lemari);
    const ember1 = PS.ember({}), ember2 = PS.ember({ warna: "#2a8a4a", busa: 0 }); ember1.position.set(3.6, 0.08, -4.0); ember2.position.set(4.05, 0.08, -4.35); emp.add(ember1, ember2);
    const krim = PS.krimSet(); const mejaK = grup(emp, 4.8, 0.08, -5.4); mk(new T3.BoxGeometry(1.1, 0.04, 0.6), mat("#8a6a42", 0.8), mejaK, 0, 0.72, 0); for (const sx of [1, -1]) for (const sz of [1, -1]) mk(new T3.BoxGeometry(0.05, 0.72, 0.05), mat("#6a4a2e", 0.8), mejaK, sx * 0.5, 0.36, sz * 0.25);
    krim.position.set(4.6, 0.08 + 0.74, -5.4); emp.add(krim); const roll = PS.plastikRoll(); roll.position.set(5.05, 0.82, -5.35); roll.rotation.y = 0.4; emp.add(roll);
    const tumpukRusak = PS.tumpukan({ n: 22, rusak: 1, kuning: 0, kotor: 0.1, r: 0.5 }); tumpukRusak.position.set(3.7, 0.08, -6.3); emp.add(tumpukRusak);
    const karungDepan = [0, 1, 2, 3].map((i) => { const k = PS.karung({ isi: 5 }); k.position.set(3.3 + i * 0.62, 0.08, -2.4 + (i % 2) * 0.15); k.rotation.y = rnd() * 2; G.add(k); return k; });
    const tangga = PS.tangga({ tinggi: 2.7 }); tangga.position.set(7.0, 0.0, -2.55); tangga.rotation.set(-0.22, -0.2, 0); G.add(tangga);
    // jemuran di genteng: 10 × 10 = 100 pasang: sepatu berdiri tegak lurus permukaan genteng
    const jem = PS.baris({ kolom: 10, baris: 10, jx: 0.42, jz: 0.41, kuning: 1, bola: 3 }); const jemG = grup(at, 0.0, 0.03, -0.05); jemG.add(jem);   // 100 pasang
    // ---------- LAUNDRY SEPATU JEFRI (seberang jalan) ----------
    const laundry = SetKampung.rumahKampung(G, -1, 10.4, P, ["#f4f6f8", "#dfe6ea"], { atap: "#2a5a8a", kanopi: "#1f5a8a", rapi: true, tanpaPot: true });
    { const alas = mk(new T3.BoxGeometry(5.0, 0.25, 1.4), mat("#9a9488", 0.92), G, -1, 0.125, 7.45); alas.receiveShadow = true; }
    { const pp = grup(G, -1, 3.08, 6.62, P); mk(new T3.BoxGeometry(3.2, 0.8, 0.05), mat("#1f5a8a", 0.6), pp, 0, 0.4, -0.03); const p = mk(new T3.PlaneGeometry(3.1, 0.72), new T3.MeshStandardMaterial({ map: papanTx("LAUNDRY SEPATU JEFRI", "#1f5a8a", "#ffffff", "cuci · putihkan · wangi"), roughness: 0.6 }), pp, 0, 0.4, 0.0); }
    const etalase = PS.etalaseLaundry(); etalase.position.set(-1.9, 0.36, 7.55); etalase.rotation.y = P; G.add(etalase);
    // pepohonan
    [[-6, -2, 5], [-8, -7, 6], [15.2, -7, 5.5], [12.2, 0.4, 4.6]].forEach(([x, z, h]) => SetKampung.pohonRapi && SetKampung.pohonRapi(G, x, z, h, 1));
    [[-6.5, 4.8], [-8, 7.5], [8.5, 12], [-10, 10]].forEach(([x, z]) => SetKampung.pisang && SetKampung.pisang(G, x, z, 2.6));
    [[-11, -4], [13, 9], [17, -3]].forEach(([x, z]) => SetKampung.kelapa(G, x, z, 7, 0.2));
    SetKampung.rumahKampung(G, 10.9, -6.4, 0, ["#f2e4c0", "#e2d0a6"], { atap: "#7a3a22", kanopi: "#3a7a5a", rapi: true, tanpaPot: true });   // tetangga kanan (murid lewat di depannya)

    // ---------- LAPAK RONGSOK (x -35) ----------
    const RX = -35, rong = grup(G, RX, 0, 0);
    mk(new T3.BoxGeometry(9, 0.02, 7), new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#9a8a6a", ["#8a7a5a", "#aa9a7a", "#7a6a4a"], 2200, 5), 3, 3), roughness: 0.97 }), rong, 0, 0.015, -1.5, false);
    for (const x of [-2.4, 0, 2.4]) for (const z of [-4.2, -1.2]) mk(new T3.CylinderGeometry(0.07, 0.08, 2.5, 8), mat("#7a5a3a", 0.85), rong, x, 1.25, z);
    { const s = mk(new T3.BoxGeometry(5.6, 0.04, 3.8), mat("#9aa4aa", 0.55, { metalness: 0.4 }), rong, 0, 2.55, -2.7); s.rotation.x = 0.08; }
    mk(new T3.BoxGeometry(5.0, 1.6, 0.06), mat("#8a7a62", 0.9), rong, 0, 0.8, -4.3);
    { const p = mk(new T3.PlaneGeometry(2.4, 0.55), new T3.MeshStandardMaterial({ map: papanTx("TERIMA RONGSOK", "#f2e8c8", "#7a2a1a", "beli · jual barang bekas"), roughness: 0.7 }), rong, 0, 2.2, -0.75); }
    const tumpukRong = PS.tumpukan({ n: 40, rusak: 0.4, kuning: 1, kotor: 0.7, r: 0.9 }); tumpukRong.position.set(-1.2, 0.02, -2.6); rong.add(tumpukRong);
    for (let i = 0; i < 6; i++) { const k = PS.karung({ isi: 4 }); k.position.set(0.7 + (i % 3) * 0.6, 0.02, -3.4 + Math.floor(i / 3) * 0.7); k.rotation.y = rnd() * 3; rong.add(k); }
    const gerobak = PS.gerobakRongsok(); gerobak.position.set(2.8, 0, -0.4); gerobak.rotation.y = 0.4; rong.add(gerobak);
    if (Properti.kardus) for (let i = 0; i < 6; i++) { const kd = Properti.kardus({ stiker: "" }); kd.position.set(-3.2 + (i % 3) * 0.45, (i > 2 ? 0.32 : 0), -3.6); rong.add(kd); }
    const timbangan = grup(rong, 1.9, 0, -1.6); mk(new T3.BoxGeometry(0.45, 0.08, 0.45), mat("#4a5a6a", 0.4, { metalness: 0.5 }), timbangan, 0, 0.12, 0); mk(new T3.BoxGeometry(0.08, 0.8, 0.08), mat("#4a5a6a", 0.4, { metalness: 0.5 }), timbangan, 0, 0.5, -0.18); mk(new T3.CylinderGeometry(0.12, 0.12, 0.04, 20), mat("#f2f0ea", 0.4), timbangan, 0, 0.9, -0.16).rotation.x = P / 2;
    // ---------- PASAR (x -60) + tukang sol ----------
    const pasar = SetKampung.pasar(scene, new V(-60, 0, 0), {});
    const sol = PS.kotakSol(); sol.position.set(-49.6, 0, 1.2); sol.rotation.y = -0.45; G.add(sol);
    const motorP = []; for (let i = 0; i < 4; i++) { const m = Properti.motorMatic({ warna: ["#c8202a", "#1a1a1e", "#2a5aa8", "#f2f0ea"][i] }); m.position.set(-46.8 + i * 1.0, 0, 4.4); m.rotation.y = P / 2 + 0.2; G.add(m); motorP.push(m); }
    // ---------- DEPAN SMA (x 80) ----------
    const sekolah = SetKampung.depanSekolah ? SetKampung.depanSekolah(scene, new V(80, 0, 6), { namaSekolah: "SMA NEGERI 2" }) : null;
    if (sekolah && sekolah.gerobak) { sekolah.gerobak.laras.visible = false; sekolah.gerobak.ucok.visible = false; }
    const lapak = PS.lapak({ mode: "kinclong", n: 8 }); lapak.position.set(80, 0, 3.6); G.add(lapak);   // penjual di sisi -Z (sisi sekolah), pembeli dari jalan +Z
    // ---------- DUNIA PENJELAS (z 120) ----------
    const PJ = grup(G, 0, 0, 120); mk(new T3.PlaneGeometry(12, 8), mat("#e4ecf2", 0.9), PJ, 0, 0.001, 0, false).rotation.x = -P / 2;
    const pS = PS.penjelasSol(), pJ = PS.penjelasSambung(); pS.grup.position.set(-1.5, 0, 0); pJ.grup.position.set(1.8, 0, 0.3); PJ.add(pS.grup); PJ.add(pJ.grup);
    G.updateMatrixWorld(true);
    const W = (o, x, y, z) => o.localToWorld(new V(x, y, z));
    const T = { teras: new V(0, 0.36, -3.0), meja: new V(-1.3, 0.93, -2.92), kursi: new V(-1.3, 0.67, -3.45), emperan: new V(5.0, 0.08, -4.6), lemari: new V(6.3, 0.08, -5.95), mejaKrim: new V(4.8, 0.82, -5.4), tangga: new V(7.0, 0, -2.55),
      genteng: new V(5.0, atapY(-4.6), -4.6), jalan: new V(0, 0, 2.6), laundry: new V(-1, 0.36, 7.4), depanLaundry: new V(-1, 0, 6.2),
      rongsok: new V(RX, 0, -1.2), tumpukRong: new V(RX - 1.2, 0, -2.6), gerobak: new V(RX + 2.8, 0, -0.4), pasar: new V(-60, 0, -4), sol: new V(-49.6, 0, 1.2), parkir: new V(-45.3, 0, 4.4), ojek: new V(-51.2, 0, 3.0),
      sekolah: new V(80, 0, 6), gerbang: sekolah ? sekolah.titik.gerbang : new V(81.6, 0, 2.3), lapak: new V(80, 0, 3.6), penjual: W(lapak, 0, 0, -0.75), pembeli: W(lapak, 0, 0, 0.8), penjelas: new V(0, 0, 120), pjSol: new V(-1.5, 0, 120), pjSambung: new V(1.8, 0, 120.3) };
    let Q = {};
    function atur(q) {
      q = Object.assign({ jemur: 100, kuning: 1, plastik: 0, krim: 0, kotor: 0, gelombang: null, lemariPintu: 0, lemariNyala: 0, lemariIsi: 9, tumpukRusak: 0, lapak: "kinclong", lapakN: 8, karungDepan: 0, basah: 0 }, q || {}); Q = q;
      jem.userData.set({ n: q.jemur, kuning: q.kuning, plastik: q.plastik, krim: q.krim, kotor: q.kotor, gelombang: q.gelombang }); jem.visible = q.jemur > 0;
      lemari.userData.pintu(q.lemariPintu); lemari.userData.nyala(q.lemariNyala); lemari.userData.isi(q.lemariIsi);
      tumpukRusak.visible = q.tumpukRusak > 0; tumpukRusak.scale.setScalar(Math.max(0.001, q.tumpukRusak));
      lapak.visible = !!q.lapak; if (q.lapak) { lapak.userData.mode(q.lapak); lapak.userData.n(q.lapakN); }
      karungDepan.forEach((k, i) => (k.visible = i < q.karungDepan));
      mGenteng.color.copy(lin("#ffffff")).multiplyScalar(1 - 0.35 * q.basah); mGenteng.roughness = 0.7 - 0.45 * q.basah;
      rumputM.color.copy(lin("#86b052")).multiplyScalar(1 - 0.2 * q.basah);
    }
    const lampuAtur = (k) => lampu.forEach((l) => { l.L.intensity = l.kuat * k; l.bm.emissiveIntensity = 3 * k; });
    lampuAtur(0); atur({});
    return { lampu: lampuAtur, grup: G, T, emperan: emp, atapGrup: at, jemuran: jem, lemari, tangga, krim, roll, ember: [ember1, ember2], tumpukRusak, karungDepan, laundry, etalase, rongsok: rong, tumpukRong, gerobak, timbangan, sol, pasar, sekolah, lapak, meja, kursi, buku, bukuT,
      penjelas: { sol: pS, sambung: pJ }, atapY, SUDUT, atur, update(t) { sekolah && sekolah.update && sekolah.update(t); } };
  }
  window.SetSepatu = { buat, atapY, SUDUT };
})();
