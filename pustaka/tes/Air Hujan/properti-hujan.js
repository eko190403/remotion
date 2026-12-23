/* PROPERTI "AIR HUJAN" (22 Des 2026) -> window.PropHujan. Pasang setelah properti3d.js (+ properti-rush.js untuk buku/hp lama bila perlu).
   Alat first flush (asal = dasar paralon pembuang di tanah, sumbu +Y naik; cabang ke drum menuju +X):
     firstFlush(o)  -> Group. o.tinggi (talang, default 2,45) o.cabang (panjang cabang ke drum, 0,8)
       userData.air(k)     air cokelat di paralon 0..1 (bola pingpong ikut naik; k = 1 bola menyumbat lubang atas)
       userData.potong(b)  paralon jadi tembus pandang (penjelas)
       userData.semburan(k, t) keran bawah menyemburkan air cokelat (0 = tertutup)
       userData.alir(k, t)    air bening mengalir di cabang ke drum
       userData.titik: { keran, lubangAtas, ujungCabang } (lokal)
   Drum 200 L tutup lebar (asal di dasar, tinggi 0,9, jari 0,29):
     drum(o) o.warna "biru"|"hitam" -> userData: tutup(k 0..1 diangkat ke samping) · isi(k) · air("bening"|"hijau"|"cokelat") · lumut(k) · karung(k) · cat(k biru→hitam)
   Pendingin & es:
     freezer(o) chest freezer (asal di dasar, depan +Z): userData.tutup(k) · isi(k 0..1 kantong es di dalam)
     kantongEs({keruh}) · esBatu({keruh, s}) · esPecah() (pecahan + gelembung, makro) · serutan({s}) · esKepal() · coolBox({}) .userData.tutup(k) .isi(mode "kosong"|"bening"|"keruh"|"campur"|"kepal", k)
     gerobakCool() kereta dorong + cool box (asal di dasar roda, pegangan ke -X) .userData.cool
   Lain-lain:
     jaketGantung() jaket almamater kuning tergantung di paku (asal di paku) · amplopUKT({uang}) · pikap({warna}) bak terbuka (asal di tanah, depan +X)
     buku() buku catatan sampul hijau terbuka: userData.tulis(baris[], n, q, ling, merah) · bukuTutup() · kuasRoll() · emberCat() · sikat() · ulekan()
     kalender10() kalender dinding, tanggal 10 dilingkari · hpStory() HP layar story teman berjaket kuning
   Penjelas (bidang potong menghadap +Z):
     penjelasDrum() -> { grup, set({ cahaya, lumut, hitam }) } tinggi ±1,8 m
     penjelasEs()   -> { grup, set({ beku, gelembung }) } kantong es raksasa membeku dari luar ke dalam, gelembung terdorong ke tengah
     penjelasAtap() -> { grup, set({ hujan, kotor }) } potongan atap seng + talang, air hujan pertama menyapu kotoran */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 2212; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } t.userData = { c }; return t; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const AIR = { bening: ["#bfe6f0", 0.42], hijau: ["#4f8a2a", 0.92], cokelat: ["#8a5a2a", 0.9] };
  const airMat = (jenis) => new T3.MeshStandardMaterial({ color: lin(AIR[jenis][0]), roughness: 0.08, metalness: 0.05, transparent: true, opacity: AIR[jenis][1], depthWrite: false });
  const PVC = () => mat("#e6e8e4", 0.45);
  const pipa = (par, a, b, r, m) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), 20), m, par); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()); return o; };

  // ---------- ALAT FIRST FLUSH ----------
  function firstFlush(o) {
    o = o || {}; const g = new T3.Group(), H = o.tinggi || 2.45, CB = o.cabang || 0.8, R = 0.055, pvc = PVC(), abu = mat("#9aa0a4", 0.5, { metalness: 0.3 });
    const yT = 1.25;                        // tinggi percabangan T
    // talang setengah pipa di atas (sepanjang X, dari -1,2 ke 0,1), corong turun ke T
    { const tg = new T3.CylinderGeometry(0.08, 0.08, 1.4, 20, 1, true, 0, P); const t = mk(tg, mat("#b8bec2", 0.45, { metalness: 0.5, side: T3.DoubleSide }), g, -0.55, H, 0); t.rotation.z = P / 2; t.rotation.y = 0; t.rotation.x = P;
      mk(new T3.CylinderGeometry(0.08, 0.08, 0.01, 20), mat("#b8bec2", 0.45, { metalness: 0.5 }), g, -1.25, H, 0).rotation.z = P / 2;
      for (const x of [-1.0, -0.2]) mk(new T3.BoxGeometry(0.02, 0.14, 0.03), abu, g, x, H + 0.02, -0.08); }
    pipa(g, new V(0, H - 0.05, 0), new V(0, yT + 0.08, 0), R, pvc);                      // pipa turun dari talang
    // T: badan pembuang (bawah) + cabang ke drum (+X)
    const bodi = mk(new T3.CylinderGeometry(R, R, yT - 0.25, 24, 1, true), pvc, g, 0, 0.25 + (yT - 0.25) / 2, 0); bodi.material = pvc.clone(); bodi.material.side = T3.DoubleSide;
    mk(new T3.CylinderGeometry(R * 1.25, R * 1.25, 0.16, 24), pvc, g, 0, yT, 0);           // sambungan T
    mk(new T3.CylinderGeometry(R * 1.3, R * 1.3, 0.06, 24), pvc, g, 0, 0.25, 0);           // tutup bawah (dop)
    const cab = pipa(g, new V(0.04, yT, 0), new V(CB, yT, 0), R * 0.9, pvc); cab.material = pvc.clone(); cab.material.side = T3.DoubleSide;
    const sik = pipa(g, new V(CB, yT + 0.03, 0), new V(CB, yT - 0.18, 0), R * 0.9, pvc);   // siku turun ke tutup drum
    // lubang atas pembuang (tempat bola menyumbat) = cincin di bawah T
    mk(new T3.TorusGeometry(R * 0.62, 0.012, 8, 20), mat("#c8ccc8", 0.5), g, 0, yT - 0.1, 0).rotation.x = P / 2;
    // keran kecil di bawah + klem dinding
    const keran = grup(g, 0, 0.32, R + 0.01); mk(new T3.CylinderGeometry(0.014, 0.014, 0.08, 10), mat("#c9a23a", 0.35, { metalness: 0.7 }), keran, 0, 0, 0.03).rotation.x = P / 2; const tuas = mk(new T3.BoxGeometry(0.07, 0.012, 0.012), mat("#d8322a", 0.5), keran, 0, 0.025, 0.05);
    for (const y of [0.55, 1.0, 1.8]) mk(new T3.BoxGeometry(0.14, 0.03, 0.03), abu, g, 0, y, -R - 0.01);
    // isi: air cokelat + bola pingpong
    const airC = mk(new T3.CylinderGeometry(R * 0.9, R * 0.9, 1, 20), airMat("cokelat"), g, 0, 0, 0, false); airC.renderOrder = 2;
    const bola = mk(new T3.SphereGeometry(R * 0.72, 20, 14), mat("#ff8a1a", 0.35), g, 0, 0.32, 0);
    const y0 = 0.29, y1 = yT - 0.1 - R * 0.55;
    // semburan keran (aliran melengkung + tetes) & aliran bening di cabang
    const smM = airMat("cokelat"); smM.opacity = 0.85; const smG = new T3.Group(); keran.add(smG); const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new V(0, -0.5 * u * u * 0.6, 0.07 + 0.28 * u)); }
    const sm = mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 24, 0.012, 8), smM, smG, 0, 0, 0, false); const tetes = []; for (let i = 0; i < 8; i++) tetes.push(mk(new T3.SphereGeometry(0.012, 8, 6), smM, smG, 0, 0, 0, false));
    const alM = airMat("bening"); alM.opacity = 0.7; const al = mk(new T3.CylinderGeometry(R * 0.55, R * 0.55, CB - 0.08, 12), alM, g, (CB + 0.04) / 2, yT - 0.015, 0, false); al.rotation.z = P / 2; al.scale.y = 0.001;
    const ud = g.userData;
    ud.air = (k) => { k = cl(k, 0, 1); const yb = y0 + (y1 - y0) * k; airC.visible = k > 0.01; airC.scale.y = Math.max(0.001, yb - 0.27); airC.position.y = 0.27 + (yb - 0.27) / 2; bola.position.y = Math.max(0.32, yb + R * 0.2); };
    ud.potong = (b) => { for (const m of [bodi.material, cab.material]) { m.transparent = !!b; m.opacity = b ? 0.22 : 1; m.depthWrite = !b; } };
    ud.semburan = (k, t, tebal) => { smG.visible = k > 0.01; smG.scale.setScalar(tebal || 1); sm.scale.set(1, k, 1); tetes.forEach((d, i) => { const u = ((t || 0) * 2.2 + i / 8) % 1; d.position.set((rnd() - 0.5) * 0.01, -0.3 * k * u * u, 0.07 + 0.3 * u * k); d.visible = k > 0.2; }); tuas.rotation.y = k * P / 2; };
    ud.cabang = (b) => { cab.visible = !!b; sik.visible = !!b; };   // false = cabang belum dipasang (adegan merakit)
    ud.alir = (k) => { al.scale.y = Math.max(0.001, k); al.position.x = 0.04 + (CB - 0.08) * k / 2; al.visible = k > 0.01; };
    ud.titik = { keran: new V(0, 0.32, R + 0.06), lubangAtas: new V(0, yT - 0.1, 0), ujungCabang: new V(CB, yT - 0.2, 0), talang: new V(-0.55, H, 0) };
    ud.air(0); ud.semburan(0); ud.alir(0); return g;
  }

  // ---------- DRUM 200 L TUTUP LEBAR ----------
  const goniTx = () => kv(256, 256, (c, w, h) => { c.fillStyle = "#b08a52"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,62,30,.55)"; c.lineWidth = 2; for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.strokeStyle = "rgba(220,190,130,.4)"; for (let y = 0; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, 3, 2);
  function drum(o) {
    o = o || {}; const g = new T3.Group(), R = 0.29, H = 0.9, BIRU = lin("#1f5fbf"), HITAM = lin("#1c1d20");
    const dm = mat("#1f5fbf", 0.45); const dg = new T3.LatheGeometry([[R * 0.96, 0], [R, 0.03], [R, 0.18], [R * 1.02, 0.2], [R, 0.22], [R, 0.66], [R * 1.02, 0.68], [R, 0.7], [R, H - 0.02], [R * 0.97, H]].map(([x, y]) => new T3.Vector2(x, y)), 40);
    const badan = mk(dg, dm, g); const dalam = mk(new T3.CylinderGeometry(R * 0.96, R * 0.96, H - 0.02, 32, 1, true), mat("#174a9a", 0.6, { side: T3.BackSide }), g, 0, H / 2 + 0.01, 0, false);
    mk(new T3.CircleGeometry(R * 0.96, 32), mat("#174a9a", 0.6), g, 0, 0.02, 0, false).rotation.x = -P / 2;
    const tutup = grup(g, 0, H, 0); tutup.name = "tutupDrum"; mk(new T3.CylinderGeometry(R * 1.04, R * 1.04, 0.04, 40), dm, tutup, 0, 0.02, 0); mk(new T3.TorusGeometry(R * 1.04, 0.012, 8, 40), mat("#c8ccd0", 0.35, { metalness: 0.7 }), tutup, 0, 0.01, 0).rotation.x = P / 2; mk(new T3.BoxGeometry(0.05, 0.03, 0.06), mat("#c8ccd0", 0.35, { metalness: 0.7 }), tutup, R * 1.05, 0.01, 0);
    const air = { bening: airMat("bening"), hijau: airMat("hijau"), cokelat: airMat("cokelat") }; const muka = mk(new T3.CylinderGeometry(R * 0.95, R * 0.95, 1, 32), air.bening, g, 0, 0, 0, false); muka.renderOrder = 2;
    const lumutM = mat("#3f7a22", 0.9, { transparent: true, opacity: 0, side: T3.BackSide, depthWrite: false }); const lumut = mk(new T3.CylinderGeometry(R * 0.94, R * 0.94, H * 0.85, 32, 1, true), lumutM, g, 0, H * 0.45, 0, false);
    const bercak = []; for (let i = 0; i < 26; i++) { const a = rnd() * P * 2, y = 0.06 + rnd() * 0.75; const b = mk(new T3.SphereGeometry(0.03 + rnd() * 0.03, 8, 6), mat("#4c8a28", 0.9), g, Math.cos(a) * R * 0.93, y, Math.sin(a) * R * 0.93, false); b.scale.set(1, 0.6, 0.25); b.lookAt(0, y, 0); bercak.push(b); }
    const krM = mat("#ffffff", 0.95, { map: goniTx() }); const krg = mk(new T3.CylinderGeometry(R * 1.04, R * 1.04, 1, 36, 1, true), krM, g); const ikat = []; for (const y of [0.25, 0.62]) ikat.push(mk(new T3.TorusGeometry(R * 1.05, 0.008, 6, 36), mat("#6a4a22"), g, 0, y, 0)); ikat.forEach((t) => (t.rotation.x = P / 2));
    const ud = g.userData; let kIsi = 0;
    ud.isi = (k) => { kIsi = cl(k, 0, 1); muka.visible = kIsi > 0.01; const h = Math.max(0.001, (H - 0.06) * kIsi); muka.scale.y = h; muka.position.y = 0.02 + h / 2; };
    ud.air = (j) => (muka.material = air[j] || air.bening);
    ud.tutup = (k) => { k = cl(k, 0, 1); tutup.position.set(R * 1.4 * ss(0.3, 1, k), H + 0.25 * Math.sin(P * cl(k * 1.2, 0, 1)) * (1 - ss(0.8, 1, k)) - (H - 0.04) * ss(0.75, 1, k) * 0, 0.0); tutup.rotation.z = -1.25 * ss(0.2, 0.9, k); tutup.position.y = H + 0.18 * ss(0, 0.4, k) - 0.18 * ss(0.6, 1, k) * 0; };
    ud.lumut = (k) => { lumutM.opacity = 0.85 * cl(k, 0, 1); bercak.forEach((b, i) => (b.visible = k > (i / bercak.length) * 0.9 + 0.05)); };
    ud.karung = (k) => { k = cl(k, 0, 1); krg.visible = k > 0.01; krg.scale.y = Math.max(0.001, (H - 0.05) * k); krg.position.y = 0.02 + (H - 0.05) * k / 2; ikat.forEach((t) => (t.visible = k > 0.95)); };
    const PUTIH = new T3.Color(1, 1, 1), KRH = new T3.Color(0.035, 0.035, 0.04); ud.cat = (k) => { k = cl(k, 0, 1); dm.color.copy(BIRU).lerp(HITAM, k); krM.color.copy(PUTIH).lerp(KRH, k); krM.roughness = 0.95 - 0.35 * k; };
    ud.R = R; ud.H = H;
    ud.isi(o.isi || 0); ud.air(o.air || "bening"); ud.lumut(0); ud.karung(o.karung || 0); ud.cat(o.warna === "hitam" ? 1 : 0); ud.tutup(0);
    return g;
  }

  // ---------- FREEZER & ES ----------
  const esM = (keruh) => keruh ? new T3.MeshStandardMaterial({ color: lin("#eef4f6"), roughness: 0.35, transparent: true, opacity: 0.95 }) : new T3.MeshStandardMaterial({ color: lin("#d6f0fa"), roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
  function esBatu(o) {
    o = o || {}; const g = new T3.Group(), s = o.s || 1, geo = new T3.BoxGeometry(0.1 * s, 0.13 * s, 0.07 * s, 3, 3, 3), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new V().fromBufferAttribute(p, i), k = 0.9 + 0.1 * Math.cos(v.x * 30) * Math.cos(v.y * 25); p.setXYZ(i, v.x * k, v.y, v.z * k); } geo.computeVertexNormals();
    const b = mk(geo, esM(false), g); b.renderOrder = 3;
    if (o.keruh) { const inti = mk(new T3.SphereGeometry(0.035 * s, 16, 12), mat("#ffffff", 0.6, { transparent: true, opacity: 0.85 }), g, 0, 0, 0, false); inti.scale.set(1, 1.5, 0.8); }
    return g;
  }
  function kantongEs(o) {
    o = o || {}; const g = new T3.Group(), es = esBatu({ keruh: o.keruh }); g.add(es); es.position.y = 0.075;
    const pl = mk(new T3.SphereGeometry(0.07, 18, 14), new T3.MeshStandardMaterial({ color: lin("#ffffff"), roughness: 0.15, transparent: true, opacity: 0.22, depthWrite: false }), g, 0, 0.08, 0, false); pl.scale.set(0.88, 1.25, 0.7);
    const ik = mk(new T3.ConeGeometry(0.016, 0.05, 10), mat("#ffffff", 0.3, { transparent: true, opacity: 0.5 }), g, 0, 0.18, 0, false); ik.rotation.x = P;
    return g;
  }
  function freezer(o) {
    o = o || {}; const g = new T3.Group(), W = 1.0, D = 0.62, H = 0.84, pt = mat("#f4f5f2", 0.35), dl = mat("#dfe6ea", 0.5);
    // 23 Des: badan berongga (dulu balok padat + panel atas -> isi kantong tak pernah terlihat saat tutup dibuka)
    { const yL = H - 0.3, t = 0.04, hw = H - 0.01 - yL; mk(new T3.BoxGeometry(W, yL - 0.05, D), pt, g, 0, (yL - 0.05) / 2 + 0.05, 0); mk(new T3.BoxGeometry(W - 2 * t, 0.006, D - 2 * t), dl, g, 0, yL + 0.003, 0);
      for (const sz of [-1, 1]) mk(new T3.BoxGeometry(W, hw, t), pt, g, 0, yL + hw / 2, sz * (D / 2 - t / 2)); for (const sx of [-1, 1]) mk(new T3.BoxGeometry(t, hw, D - 2 * t), pt, g, sx * (W / 2 - t / 2), yL + hw / 2, 0); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.CylinderGeometry(0.025, 0.025, 0.05, 10), mat("#2a2a2a"), g, sx * (W / 2 - 0.06), 0.025, sz * (D / 2 - 0.06));
    mk(new T3.PlaneGeometry(0.22, 0.06), mat("#ffffff", 0.6, { map: kv(256, 64, (c, w, h) => { c.fillStyle = "#1f5fbf"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("FREEZER", w / 2, h / 2); }) }), g, -W / 2 + 0.18, H - 0.12, D / 2 + 0.002, false);
    mk(new T3.BoxGeometry(0.05, 0.08, 0.01), mat("#7a8288"), g, W / 2 - 0.1, 0.25, D / 2 + 0.005);   // pengatur suhu
    const tp = grup(g, 0, H - 0.01, -D / 2); mk(new T3.BoxGeometry(W + 0.01, 0.07, D + 0.01), pt, tp, 0, 0.035, D / 2); mk(new T3.BoxGeometry(0.3, 0.025, 0.03), mat("#c8ccd0", 0.4, { metalness: 0.5 }), tp, 0, 0.03, D + 0.015);
    const isi = grup(g, 0, H - 0.25, 0); const K = []; for (let i = 0; i < 24; i++) { const k = kantongEs({ keruh: rnd() < 0.35 }); k.position.set(-0.4 + (i % 8) * 0.115, Math.floor(i / 16) * 0.12, -0.18 + (Math.floor(i / 8) % 2) * 0.2 + (rnd() - 0.5) * 0.03); k.rotation.set((rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.4); isi.add(k); K.push(k); }
    g.userData.tutup = (k) => (tp.rotation.x = -1.6 * cl(k, 0, 1)); g.userData.isi = (k) => K.forEach((x, i) => (x.visible = i < k * K.length)); g.userData.tutup(0); g.userData.isi(o.isi == null ? 0.7 : o.isi); g.userData.W = W; g.userData.H = H; return g;
  }
  function esPecah() {
    const g = new T3.Group(); for (let i = 0; i < 5; i++) { const s = mk(new T3.DodecahedronGeometry(0.03 + rnd() * 0.02, 0), esM(false), g, (rnd() - 0.5) * 0.14, 0.02, (rnd() - 0.5) * 0.1); s.scale.set(1, 0.6 + rnd() * 0.5, 0.8); s.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); s.renderOrder = 3; }
    const inti = mk(new T3.DodecahedronGeometry(0.05, 1), esM(false), g, 0, 0.04, 0); inti.scale.set(1.2, 0.8, 1); inti.renderOrder = 3;
    for (let i = 0; i < 40; i++) { const r = Math.pow(rnd(), 1.6) * 0.035; const a = rnd() * P * 2, b = rnd() * P; mk(new T3.SphereGeometry(0.0025 + rnd() * 0.004, 8, 6), mat("#ffffff", 0.3, { transparent: true, opacity: 0.9 }), g, Math.cos(a) * Math.sin(b) * r * 1.2, 0.04 + Math.cos(b) * r * 0.8, Math.sin(a) * Math.sin(b) * r, false); }
    return g;
  }
  function serutan(o) {
    o = o || {}; const s = o.s || 1, g = new T3.Group(), L = []; for (let i = 0; i < 70; i++) { const r = rnd() * 0.07 * s, a = rnd() * P * 2, h = (1 - r / (0.075 * s)) * 0.07 * s; L.push([Math.cos(a) * r, h * rnd() + 0.005, Math.sin(a) * r]); }
    const m = mat("#f6fbfd", 0.4); L.forEach(([x, y, z]) => mk(new T3.IcosahedronGeometry(0.009 * s + rnd() * 0.006 * s, 0), m, g, x, y, z, false)); return g;
  }
  function esKepal() {
    const g = new T3.Group(), cup = mk(new T3.CylinderGeometry(0.045, 0.035, 0.08, 24, 1, true), new T3.MeshStandardMaterial({ color: lin("#ffffff"), roughness: 0.2, transparent: true, opacity: 0.5, side: T3.DoubleSide, depthWrite: false }), g, 0, 0.04, 0, false);
    mk(new T3.CircleGeometry(0.035, 20), mat("#f0f4f6", 0.4), g, 0, 0.002, 0, false).rotation.x = -P / 2;
    const kp = mk(new T3.SphereGeometry(0.046, 24, 16, 0, P * 2, 0, P / 2), mat("#f4f8fa", 0.55), g, 0, 0.078, 0); kp.scale.set(1, 0.75, 1);
    const cok = new T3.MeshStandardMaterial({ color: lin("#5a2e14"), roughness: 0.25 });
    for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = j * 2.1 + u * P * 2.2, r = 0.042 * (0.25 + 0.7 * Math.abs(Math.sin(u * P * 3 + j))); const y = 0.078 + 0.75 * Math.sqrt(Math.max(0, 0.046 * 0.046 - r * r)) + 0.003; pts.push(new V(Math.cos(a) * r, y, Math.sin(a) * r)); } mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 60, 0.0035, 6), cok, g, 0, 0, 0, false); }
    mk(new T3.SphereGeometry(0.012, 10, 8), cok, g, 0, 0.112, 0, false).scale.set(1.4, 0.5, 1.4);
    mk(new T3.PlaneGeometry(0.05, 0.025), mat("#ffffff", 0.6, { map: kv(128, 64, (c, w, h) => { c.fillStyle = "#2fa39a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 26px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ES KEPAL", w / 2, h / 2); }) }), g, 0, 0.04, 0.042, false);
    return g;
  }
  function coolBox(o) {
    o = o || {}; const g = new T3.Group(), W = 0.62, D = 0.4, H = 0.4, bw = mat("#2a7ad8", 0.45), pt = mat("#f4f5f2", 0.4);
    mk(new T3.BoxGeometry(W, 0.05, D), bw, g, 0, 0.025, 0); for (const [x, z, w, d] of [[0, D / 2 - 0.02, W, 0.04], [0, -D / 2 + 0.02, W, 0.04], [W / 2 - 0.02, 0, 0.04, D], [-W / 2 + 0.02, 0, 0.04, D]]) mk(new T3.BoxGeometry(w, H, d), bw, g, x, H / 2, z);
    mk(new T3.BoxGeometry(W - 0.08, 0.01, D - 0.08), pt, g, 0, 0.055, 0, false); for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.1, 0.03, 0.05), mat("#f4f5f2", 0.4), g, s * (W / 2 + 0.015), H - 0.06, 0);
    const tp = grup(g, 0, H, -D / 2); mk(new T3.BoxGeometry(W + 0.02, 0.06, D + 0.02), pt, tp, 0, 0.03, D / 2);
    const isi = grup(g, 0, 0.06, 0), B = [], Kr = [], Kp = [];
    for (let i = 0; i < 18; i++) { const x = -0.22 + (i % 6) * 0.088, z = -0.1 + (Math.floor(i / 6) % 3) * 0.1; const b = kantongEs({ keruh: false }); b.position.set(x, 0, z); b.rotation.set(0.3, rnd(), 0.1); b.scale.setScalar(0.8); isi.add(b); B.push(b); const k = kantongEs({ keruh: true }); k.position.set(x, 0, z); k.rotation.set(0.3, rnd(), 0.1); k.scale.setScalar(0.8); isi.add(k); Kr.push(k); const p = esKepal(); p.position.set(x, 0, z); isi.add(p); Kp.push(p); }
    const ud = g.userData; ud.tutup = (k) => (tp.rotation.x = -1.9 * cl(k, 0, 1));
    ud.isi = (mode, k) => { k = k == null ? 1 : k; const n = Math.round(18 * k); B.forEach((x, i) => (x.visible = (mode === "bening" || (mode === "campur" && i % 3)) && i < n)); Kr.forEach((x, i) => (x.visible = (mode === "keruh" || (mode === "campur" && !(i % 3))) && i < n)); Kp.forEach((x, i) => (x.visible = mode === "kepal" && i < n)); };
    ud.tutup(o.tutup || 0); ud.isi(o.isi || "campur", o.k == null ? 1 : o.k); ud.W = W; ud.H = H; return g;
  }
  function gerobakCool() {
    const g = new T3.Group(), bs = mat("#3a3d42", 0.4, { metalness: 0.5 }), kayu = mat("#9a6a3c", 0.75);
    mk(new T3.BoxGeometry(0.8, 0.04, 0.55), kayu, g, 0, 0.42, 0); for (const s of [-1, 1]) { const r = mk(new T3.TorusGeometry(0.17, 0.035, 10, 24), mat("#1a1a1a", 0.8), g, 0.15, 0.2, s * 0.3); mk(new T3.CylinderGeometry(0.03, 0.03, 0.04, 10), bs, g, 0.15, 0.2, s * 0.31).rotation.x = P / 2; }
    mk(new T3.CylinderGeometry(0.015, 0.015, 0.66, 8), bs, g, 0.15, 0.2, 0).rotation.x = P / 2; mk(new T3.CylinderGeometry(0.02, 0.02, 0.38, 8), bs, g, -0.4, 0.21, 0.22); mk(new T3.CylinderGeometry(0.02, 0.02, 0.38, 8), bs, g, -0.4, 0.21, -0.22);
    for (const s of [-1, 1]) pipa(g, new V(-0.38, 0.44, s * 0.24), new V(-0.85, 0.85, s * 0.24), 0.015, bs); pipa(g, new V(-0.85, 0.85, -0.26), new V(-0.85, 0.85, 0.26), 0.02, mat("#1a1a1a", 0.8));
    const cb = coolBox({ isi: "campur" }); cb.position.y = 0.44; g.add(cb); g.userData.cool = cb; g.userData.pegangan = [new V(-0.85, 0.85, -0.2), new V(-0.85, 0.85, 0.2)]; return g;
  }

  // ---------- LAIN-LAIN ----------
  function jaketGantung() {
    const g = new T3.Group(), k = mat("#f2c62e", 0.75), gl = mat("#d8aa18", 0.75);
    mk(new T3.CylinderGeometry(0.006, 0.004, 0.06, 8), mat("#8a8e92", 0.4, { metalness: 0.6 }), g, 0, 0, 0.03).rotation.x = P / 2;
    const bd = grup(g, 0, -0.03, 0.05); bd.name = "badanJaket"; const geo = new T3.BoxGeometry(0.42, 0.55, 0.05, 6, 8, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new V().fromBufferAttribute(p, i), u = (v.y + 0.275) / 0.55; p.setXYZ(i, v.x * (0.92 + 0.08 * u) * (u > 0.85 ? 1 - (u - 0.85) * 1.6 : 1), v.y, v.z + 0.01 * Math.sin(v.x * 18) * (1 - u)); } geo.computeVertexNormals();
    mk(geo, k, bd, 0, -0.29, 0); for (const s of [-1, 1]) { const l = mk(new T3.CylinderGeometry(0.042, 0.05, 0.5, 12), k, bd, s * 0.245, -0.3, 0.012); l.rotation.z = s * 0.1; mk(new T3.CylinderGeometry(0.052, 0.052, 0.035, 12), gl, bd, s * 0.27, -0.555, 0.012).rotation.z = s * 0.1; const bh = mk(new T3.SphereGeometry(0.06, 12, 10), k, bd, s * 0.2, -0.06, 0.0); bh.scale.set(1, 0.7, 0.6); }
    for (const s of [-1, 1]) { const kr = mk(new T3.BoxGeometry(0.1, 0.16, 0.012), gl, bd, s * 0.06, -0.08, 0.03); kr.rotation.z = s * 0.45; }
    mk(new T3.BoxGeometry(0.22, 0.06, 0.06), gl, bd, 0, -0.02, 0.0); mk(new T3.BoxGeometry(0.006, 0.5, 0.004), mat("#3a3a46"), bd, 0, -0.3, 0.028);
    mk(new T3.PlaneGeometry(0.06, 0.07), mat("#ffffff", 0.6, { map: kv(64, 80, (c, w, h) => { c.fillStyle = "#1f3f8a"; c.beginPath(); c.moveTo(4, 4); c.lineTo(60, 4); c.lineTo(60, 50); c.lineTo(32, 76); c.lineTo(4, 50); c.closePath(); c.fill(); c.fillStyle = "#f2c62e"; c.beginPath(); c.arc(32, 34, 14, 0, P * 2); c.fill(); }) }), bd, -0.1, -0.15, 0.028, false);
    g.userData.ada = (b) => (bd.visible = !!b); return g;
  }
  function amplopUKT(o) {
    o = o || {}; const g = new T3.Group(); mk(new T3.BoxGeometry(0.22, 0.004, 0.11), mat("#ffffff", 0.7, { map: kv(256, 128, (c, w, h) => { c.fillStyle = "#e9dcb8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b8a478"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke(); c.fillStyle = "#c83a2a"; c.font = "900 44px Arial"; c.textAlign = "center"; c.fillText("UKT", w / 2, h * 0.88); }) }), g, 0, 0.002, 0);
    if (o.uang !== false && Properti.uang) for (let i = 0; i < 6; i++) { const u = Properti.uang({ nominal: 100000 }); u.position.set(0.05 + (rnd() - 0.5) * 0.03, 0.006 + i * 0.002, 0.04 + (rnd() - 0.5) * 0.02); u.rotation.y = (rnd() - 0.5) * 0.4; g.add(u); }
    return g;
  }
  function pikap(o) {
    o = o || {}; const g = new T3.Group(), bd = mat(o.warna || "#e8ecef", 0.35, { metalness: 0.3 }), kc = mat("#2a3a48", 0.08, { metalness: 0.6 }), hitam = mat("#1a1a1a", 0.8);
    mk(new T3.BoxGeometry(3.9, 0.35, 1.6), bd, g, 0.1, 0.62, 0); mk(new T3.BoxGeometry(1.3, 0.75, 1.55), bd, g, 1.25, 1.15, 0); mk(new T3.BoxGeometry(0.8, 0.3, 1.6), bd, g, 1.75, 0.92, 0);
    mk(new T3.BoxGeometry(0.02, 0.45, 1.35), kc, g, 1.91, 1.22, 0).rotation.z = -0.35; for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.75, 0.42, 0.02), kc, g, 1.2, 1.2, s * 0.78);
    for (const [x, w] of [[-0.95, 2.1]]) { for (const s of [-1, 1]) mk(new T3.BoxGeometry(w, 0.35, 0.05), bd, g, x, 0.97, s * 0.78); mk(new T3.BoxGeometry(0.05, 0.35, 1.6), bd, g, x - w / 2, 0.97, 0); }
    for (const x of [-1.15, 1.25]) for (const s of [-1, 1]) { const r = mk(new T3.CylinderGeometry(0.33, 0.33, 0.24, 24), hitam, g, x, 0.33, s * 0.72); r.rotation.x = P / 2; mk(new T3.CylinderGeometry(0.16, 0.16, 0.25, 16), mat("#b8bec2", 0.3, { metalness: 0.7 }), g, x, 0.33, s * 0.72).rotation.x = P / 2; }
    for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.03, 0.12, 0.22), mat("#fff6d8", 0.3, { emissive: lin("#fff2c0"), emissiveIntensity: 0.3 }), g, 2.16, 0.82, s * 0.55);
    g.userData.bak = new V(-0.95, 0.8, 0); return g;
  }
  const BARIS0 = [];
  function buku(o) {
    o = o || {}; const g = new T3.Group(), W = 0.36, D = 0.25; mk(new T3.BoxGeometry(W + 0.02, 0.012, D + 0.01), mat(o.sampul || "#2f8a4a", 0.7), g, 0, 0.006, 0);
    const tx = kv(1024, 712, () => {}), c = tx.userData.c.getContext("2d"); const hal = mk(new T3.PlaneGeometry(W, D), new T3.MeshStandardMaterial({ map: tx, roughness: 0.9 }), g, 0, 0.0135, 0, false); hal.rotation.x = -P / 2;
    mk(new T3.BoxGeometry(0.006, 0.004, D), mat("#2a5a3a"), g, 0, 0.015, 0);
    let ujungPx = [80, 72]; g.userData.ujung = () => new T3.Vector3((ujungPx[0] / 1024 - 0.5) * W, 0.014, (ujungPx[1] / 712 - 0.5) * D);   // titik ujung tulisan terakhir (ruang lokal buku) -> ujung pena
    const gambar = (baris, n, q, ling, merah) => { const w = 1024, h = 712; ujungPx = [80, 72]; c.fillStyle = "#fbf7ec"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,140,200,.35)"; c.lineWidth = 2; for (let y = 90; y < h; y += 62) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = "rgba(220,80,80,.4)"; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, h); c.moveTo(582, 0); c.lineTo(582, h); c.stroke(); c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(505, 0, 14, h);
      c.font = "700 46px 'Comic Sans MS', 'Segoe Print', Arial"; c.textBaseline = "alphabetic";
      (baris || []).forEach((b, i) => { if (i > n) return; const sisi = b.kanan ? 590 : 80, y = 80 + 62 * (b.y == null ? i : b.y); const F = "'Comic Sans MS', 'Segoe Print', Arial", maxW = (b.kanan ? 1000 - 590 : 492 - 80); c.font = "700 46px " + F; const lebar = c.measureText(b.t).width; c.font = "700 " + (lebar > maxW ? Math.floor(46 * maxW / lebar) : 46) + "px " + F;   // baris panjang dikecilkan, tak lewat lipatan buku
        const t = i === n ? b.t.slice(0, Math.floor(b.t.length * cl(q, 0, 1))) : b.t; if (i === n || i === Math.min(n, baris.length - 1)) ujungPx = [sisi + c.measureText(t).width + 4, y - 8]; c.fillStyle = b.merah || (merah && i === baris.length - 1) ? "#c8282a" : "#1f2f5a"; c.fillText(t, sisi, y); if (ling && i === baris.length - 1 && i <= n) { c.strokeStyle = b.merah ? "#c8282a" : "#c8282a"; c.lineWidth = 6; c.beginPath(); c.ellipse(sisi + c.measureText(b.t).width / 2, y - 14, c.measureText(b.t).width / 2 + 26, 40, -0.03, 0, P * 2 * cl(ling, 0, 1)); c.stroke(); } });
      tx.needsUpdate = true; };
    let kunci = ""; g.userData.tulis = (baris, n, q, ling, merah) => { const k = JSON.stringify([baris, n, Math.round((q || 0) * 30), Math.round((ling || 0) * 20), merah]); if (k === kunci) return; kunci = k; gambar(baris, n == null ? 99 : n, q == null ? 1 : q, ling || 0, merah); };
    g.userData.tulis(o.baris || BARIS0, 99, 1, 0); return g;
  }
  function bukuTutup() { const g = new T3.Group(); mk(new T3.BoxGeometry(0.19, 0.025, 0.26), mat("#2f8a4a", 0.7), g, 0, 0.0125, 0); mk(new T3.BoxGeometry(0.18, 0.02, 0.25), mat("#f4efe0", 0.9), g, 0.006, 0.0125, 0); return g; }
  function kuasRoll() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.035, 0.035, 0.18, 16), mat("#8a8c90", 0.95), g, 0, 0, 0).rotation.z = P / 2; pipa(g, new V(0.1, 0, 0), new V(0.1, 0.06, 0), 0.005, mat("#b8bec2", 0.3, { metalness: 0.7 })); pipa(g, new V(0.1, 0.06, 0), new V(0, 0.1, 0), 0.005, mat("#b8bec2", 0.3, { metalness: 0.7 })); mk(new T3.CylinderGeometry(0.014, 0.014, 0.14, 10), mat("#d8322a", 0.6), g, 0, 0.17, 0); g.userData.pegang = new V(0, 0.17, 0); return g; }
  function emberCat() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.13, 0.11, 0.2, 24, 1, true), mat("#e8e8e4", 0.5, { side: T3.DoubleSide }), g, 0, 0.1, 0); mk(new T3.CircleGeometry(0.125, 24), mat("#141416", 0.3), g, 0, 0.17, 0).rotation.x = -P / 2; mk(new T3.PlaneGeometry(0.14, 0.08), mat("#ffffff", 0.6, { map: kv(128, 72, (c, w, h) => { c.fillStyle = "#1c1d20"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2c62e"; c.font = "900 30px Arial"; c.textAlign = "center"; c.fillText("CAT", w / 2, 32); c.fillText("HITAM", w / 2, 62); }) }), g, 0, 0.1, 0.122, false); return g; }
  function sikat() { const g = new T3.Group(); mk(new T3.BoxGeometry(0.16, 0.04, 0.07), mat("#2a7ad8", 0.5), g, 0, 0.02, 0); for (let i = 0; i < 14; i++) mk(new T3.BoxGeometry(0.008, 0.03, 0.05), mat("#e8e2c8", 0.8), g, -0.07 + i * 0.011, -0.01, 0, false); mk(new T3.CylinderGeometry(0.012, 0.012, 0.3, 8), mat("#9a6a3c"), g, 0.04, 0.16, 0).rotation.z = -0.5; g.userData.pegang = new V(0.1, 0.26, 0); return g; }
  function ulekan() { const g = new T3.Group(), b = mat("#5a524a", 0.9); const u = mk(new T3.CylinderGeometry(0.022, 0.03, 0.16, 12), b, g, 0, 0.08, 0); return g; }
  function kalender10() {
    const g = new T3.Group(); mk(new T3.PlaneGeometry(0.34, 0.46), mat("#ffffff", 0.8, { map: kv(340, 460, (c, w, h) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8282a"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.font = "900 44px Arial"; c.textAlign = "center"; c.fillText("JANUARI", w / 2, 62); c.fillStyle = "#333"; c.font = "700 26px Arial";
      for (let d = 1; d <= 31; d++) { const i = d - 1, x = 30 + (i % 7) * 46, y = 140 + Math.floor(i / 7) * 62; c.fillStyle = i % 7 === 6 ? "#c8282a" : "#333"; c.fillText(String(d), x + 8, y); if (d === 10) { c.strokeStyle = "#d8282e"; c.lineWidth = 5; c.beginPath(); c.arc(x + 8, y - 9, 22, 0, P * 2); c.stroke(); } } }) }), g, 0, 0, 0.003, false);
    mk(new T3.CylinderGeometry(0.004, 0.004, 0.03, 6), mat("#888"), g, 0, 0.24, 0.01).rotation.x = P / 2; return g;
  }
  function hpStory() {
    const g = new T3.Group(); mk(new T3.BoxGeometry(0.075, 0.155, 0.009), mat("#1c1d22", 0.35, { metalness: 0.3 }), g, 0, 0, 0);
    mk(new T3.PlaneGeometry(0.068, 0.146), new T3.MeshBasicMaterial({ map: kv(272, 584, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9fd4f2"); gr.addColorStop(0.6, "#e8f2f8"); gr.addColorStop(0.61, "#9a9a92"); gr.addColorStop(1, "#7a7a72"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "#f4f0e6"; c.fillRect(30, 150, 212, 190); c.fillStyle = "#c83a2a"; c.fillRect(20, 130, 232, 28); c.fillStyle = "#2a3a5a"; for (let i = 0; i < 4; i++) c.fillRect(48 + i * 50, 200, 28, 40);
      for (const [x, s] of [[90, 1], [170, 0.92]]) { c.fillStyle = "#c48e64"; c.beginPath(); c.arc(x, 380, 26 * s, 0, P * 2); c.fill(); c.fillStyle = "#1a120d"; c.beginPath(); c.arc(x, 372, 27 * s, P, 0); c.fill(); c.fillStyle = "#f2c62e"; c.fillRect(x - 34 * s, 406, 68 * s, 120); }
      for (let i = 0; i < 4; i++) { c.fillStyle = i === 0 ? "#fff" : "rgba(255,255,255,.45)"; c.fillRect(10 + i * 64, 14, 58, 6); } c.fillStyle = "#fff"; c.font = "700 22px Arial"; c.fillText("kampus.day1 ✨", 20, 60); }) }), g, 0, 0, 0.0047);
    return g;
  }

  // ---------- PENJELAS ----------
  function penjelasDrum() {
    // drum dibelah (setengah depan dibuang) + matahari + berkas cahaya menembus dinding biru + lumut menjalar di dinding dalam
    const g = new T3.Group(), R = 0.75, H = 1.6, dm = mat("#1f5fbf", 0.45, { side: T3.DoubleSide, transparent: true, opacity: 0.55 });
    mk(new T3.CylinderGeometry(R, R, H, 48, 1, true, P / 2, P), dm, g, 0, H / 2, 0); const dasar = mk(new T3.CircleGeometry(R, 48, P / 2, P), mat("#174a9a", 0.6, { side: T3.DoubleSide }), g, 0, 0.01, 0); dasar.rotation.x = -P / 2;
    const rusukM = mat("#1a4fa6", 0.4); for (const y of [0.02, 0.55, 1.05, H - 0.02]) { const r = mk(new T3.TorusGeometry(R * 1.01, y < 0.1 || y > H - 0.1 ? 0.035 : 0.022, 10, 48, P), rusukM, g, 0, y, 0); r.rotation.set(P / 2, 0, P); }
    const air = mk(new T3.CylinderGeometry(R * 0.97, R * 0.97, H * 0.8, 48, 1, false, P / 2, P), airMat("bening"), g, 0, H * 0.4 + 0.02, 0, false);
    const muka = mk(new T3.CircleGeometry(R * 0.97, 48, P / 2, P), new T3.MeshBasicMaterial({ color: lin("#bfe8ff"), transparent: true, opacity: 0.35, depthWrite: false, side: T3.DoubleSide }), g, 0, H * 0.8 + 0.025, 0, false); muka.rotation.x = -P / 2;
    const kr = mk(new T3.CylinderGeometry(R * 1.04, R * 1.04, H, 48, 1, true, P / 2, P), mat("#ffffff", 0.95, { map: goniTx(), side: T3.DoubleSide, transparent: true, opacity: 0 }), g, 0, H / 2, 0);
    // lapisan lumut di dinding dalam (bercak hijau)
    const lmTx = kv(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 220; i++) { const x = rnd() * w, y = h * (0.15 + 0.85 * rnd()), r = 6 + rnd() * 22, gr = c.createRadialGradient(x, y, 0, x, y, r); const hijau = ["#3f7a1e", "#5a9a2a", "#2f5f18", "#6fae34"][i % 4]; gr.addColorStop(0, hijau); gr.addColorStop(1, "rgba(60,120,30,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 2 * P); c.fill(); } }, 1, 1);
    const film = mk(new T3.CylinderGeometry(R * 0.955, R * 0.955, H * 0.8, 48, 1, true, P / 2, P), new T3.MeshStandardMaterial({ map: lmTx, transparent: true, opacity: 0, depthWrite: false, side: T3.DoubleSide, roughness: 0.9 }), g, 0, H * 0.4 + 0.02, 0, false);
    const lm = []; for (let i = 0; i < 28; i++) { const y = 0.1 + rnd() * 1.1, th = P / 2 + 0.15 + rnd() * (P - 0.3); const b = mk(new T3.SphereGeometry(0.04 + rnd() * 0.04, 10, 8), mat("#4c8a28", 0.9), g, Math.sin(th) * R * 0.93, y, Math.cos(th) * R * 0.93, false); b.lookAt(0, y, 0); b.scale.set(1, 0.6, 0.35); lm.push(b); }
    const bintik = []; for (let i = 0; i < 26; i++) { const b = mk(new T3.SphereGeometry(0.012 + rnd() * 0.012, 8, 6), mat("#5fa832", 0.8), g, 0, 0, 0, false); b.userData.p = new V((rnd() - 0.5) * R * 1.3, 0.1 + rnd() * 1.1, -rnd() * R * 0.75); bintik.push(b); }
    // matahari + halo
    const halo = kv(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,240,170,1)"); gr.addColorStop(0.25, "rgba(255,220,120,0.6)"); gr.addColorStop(1, "rgba(255,210,100,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, 1, 1);
    const SUN = new V(-1.75, 2.55, -0.35), sun = mk(new T3.SphereGeometry(0.22, 24, 16), new T3.MeshBasicMaterial({ color: lin("#ffd23a") }), g, SUN.x, SUN.y, SUN.z, false);
    const hl = mk(new T3.PlaneGeometry(1.5, 1.5), new T3.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T3.AdditiveBlending }), g, SUN.x, SUN.y, SUN.z + 0.05, false);
    // berkas cahaya: bidang bergradien (terang di pangkal, pudar di ujung) dari matahari menembus dinding ke dalam air
    const bk = kv(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,244,190,0.95)"); gr.addColorStop(0.7, "rgba(255,240,170,0.45)"); gr.addColorStop(1, "rgba(255,240,170,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = gx; c.fillRect(0, 0, w, h); }, 1, 1);
    const sinar = []; for (let i = 0; i < 5; i++) { const tgt = new V(-0.35 + i * 0.18, 0.35 + i * 0.16, -0.25), d = tgt.clone().sub(SUN), L = d.length(); const s = mk(new T3.PlaneGeometry(0.22, L).translate(0, -L / 2, 0), new T3.MeshBasicMaterial({ map: bk, transparent: true, opacity: 0.8, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }), g, SUN.x, SUN.y, SUN.z, false);
      s.quaternion.setFromUnitVectors(new V(0, -1, 0), d.clone().normalize()); s.userData.L = L; sinar.push(s); }
    const set = (q) => { q = q || {}; const c = q.cahaya == null ? 1 : q.cahaya, l = q.lumut || 0, h = q.hitam || 0, t = q.t || 0;
      sun.visible = hl.visible = c > 0.01; sinar.forEach((s, i) => { s.visible = c > 0.01; s.material.opacity = (0.55 + 0.25 * Math.sin(t * 3 + i)) * c; s.scale.y = h > 0.5 ? 0.62 : 1; });   // dinding hitam: cahaya berhenti di luar
      film.material.opacity = 0.9 * ss(0.05, 0.9, l); lm.forEach((b, i) => { const k = cl(l * 1.4 - i / lm.length * 0.4, 0, 1); b.visible = k > 0.02; b.scale.set(k, 0.6 * k, 0.35 * k); });
      bintik.forEach((b, i) => { const p = b.userData.p; b.visible = l > 0.15; b.position.set(p.x + 0.03 * Math.sin(t * 1.3 + i), 0.1 + ((p.y + t * 0.08) % 1.15), p.z); b.scale.setScalar(cl(l * 1.5, 0, 1)); });
      air.material = airMat(l > 0.5 ? "hijau" : "bening"); air.material.opacity = l > 0.5 ? 0.6 : 0.42; dm.color.copy(lin("#1f5fbf")).lerp(lin("#1c1d20"), h); dm.opacity = 0.55 + 0.45 * h; rusukM.color.copy(lin("#1a4fa6")).lerp(lin("#111214"), h); kr.material.opacity = h; };
    set({}); return { grup: g, set };
  }
  function penjelasEs() {
    const g = new T3.Group(), W = 1.0, H = 1.4, kantong = mk(new T3.SphereGeometry(0.75, 36, 28), new T3.MeshStandardMaterial({ color: lin("#ffffff"), roughness: 0.15, transparent: true, opacity: 0.3, depthWrite: false, side: T3.DoubleSide }), g, 0, 0.8, 0, false); kantong.scale.set(0.85, 1.15, 0.5);
    const air = mk(new T3.BoxGeometry(W, H * 0.9, 0.5), airMat("bening"), g, 0, 0.72, 0, false); air.material.opacity = 0.5;
    const lapis = []; for (let i = 0; i < 5; i++) { const s = 1 - i * 0.17; const l = mk(new T3.BoxGeometry(W * s, H * 0.9 * s, 0.52 - i * 0.04), new T3.MeshStandardMaterial({ color: lin("#d6f0fa"), roughness: 0.1, transparent: true, opacity: 0.0, depthWrite: false }), g, 0, 0.72, 0, false); lapis.push(l); }
    const gel = []; for (let i = 0; i < 50; i++) { const p0 = new V((rnd() - 0.5) * W * 0.9, 0.72 + (rnd() - 0.5) * H * 0.8, (rnd() - 0.5) * 0.3); const b = mk(new T3.SphereGeometry(0.018 + rnd() * 0.02, 10, 8), mat("#ffffff", 0.3, { transparent: true, opacity: 0.9 }), g, p0.x, p0.y, p0.z, false); b.userData.p0 = p0; gel.push(b); }
    const set = (q) => { q = q || {}; const k = cl(q.beku || 0, 0, 1); lapis.forEach((l, i) => { l.material.opacity = 0.32 * ss(i / 5, (i + 1) / 5, k); l.material.color.set(lin(i < 3 ? "#e8f8ff" : "#cfeefa")); }); gel.forEach((b) => { const p0 = b.userData.p0, t = ss(0, 1, k), c = new V(0, 0.72, 0); b.position.copy(p0).lerp(c, t * 0.85); b.position.x += Math.sin(p0.y * 20) * 0.03 * t; }); };
    set({}); return { grup: g, set };
  }
  function penjelasAtap() {
    const g = new T3.Group(), seng = mk(new T3.BoxGeometry(2.4, 0.04, 1.6, 24, 1, 1), mat("#ffffff", 0.5, { metalness: 0.5, map: kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "#8f9aa2"); gr.addColorStop(0.5, "#d8dee2"); gr.addColorStop(1, "#8f9aa2"); c.fillStyle = gr; c.fillRect(x, 0, 16, h); } }, 6, 1) }), g, 0, 1.2, 0); seng.rotation.x = 0.35;
    const tl = mk(new T3.CylinderGeometry(0.12, 0.12, 2.5, 20, 1, true, 0, P), mat("#b8bec2", 0.45, { metalness: 0.5, side: T3.DoubleSide }), g, 0, 0.88, 0.78); tl.rotation.z = P / 2; tl.rotation.x = P;
    const kotoran = []; const KW = ["#5a4a32", "#7a6a4a", "#f4f2ea", "#3a5a22", "#8a6a3a"]; for (let i = 0; i < 40; i++) { const k = mk(new T3.SphereGeometry(0.02 + rnd() * 0.03, 8, 6), mat(KW[i % KW.length], 0.9), g, 0, 0, 0, false); k.scale.set(1, 0.4, 1); k.userData.p = new V((rnd() - 0.5) * 2.2, 0, (rnd() - 0.5) * 1.3); kotoran.push(k); }
    const aliran = mk(new T3.BoxGeometry(2.3, 0.01, 1.5), airMat("cokelat"), g, 0, 1.23, 0, false); aliran.rotation.x = 0.35; aliran.material.opacity = 0;
    const set = (q) => { q = q || {}; const k = cl(q.hujan || 0, 0, 1); kotoran.forEach((c, i) => { const p = c.userData.p, z = p.z + (0.78 - p.z) * ss(0.1 + (i % 5) * 0.08, 0.9, k); const y = 1.2 + 0.03 - Math.sin(0.35) * z * 1.0; c.position.set(p.x, z > 0.74 ? 0.88 : y, z > 0.74 ? 0.78 : z * Math.cos(0.35)); c.visible = (q.kotor == null ? 1 : q.kotor) > 0.5 || k < 0.95; }); aliran.material.opacity = 0.55 * ss(0, 0.4, k); };
    set({}); return { grup: g, set };
  }

  window.PropHujan = { firstFlush, drum, freezer, kantongEs, esBatu, esPecah, serutan, esKepal, coolBox, gerobakCool, jaketGantung, amplopUKT, pikap, buku, bukuTutup, kuasRoll, emberCat, sikat, ulekan, kalender10, hpStory, penjelasDrum, penjelasEs, penjelasAtap };
})();
