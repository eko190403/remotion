// ==========================================================================
// SET KLINIK AFTERGLOW 3D — kamar adik di Klinik Harapan (shot #5, #56, #61). Pasang setelah set-kota-afterglow3d.js.
//   const KL = SetKlinik.buat(scene, KT)
//   KL.update(t, { kamera, daya: 0..1 (1 normal, 0 hampir mati/meredup), teks: "9%" | "TERSAMBUNG", detak: bpm, sinkron: 0..1, dalam: true })
//   KL.titik.{ ranjang (titik tengah kasur, permukaan atas), bantal, tanganSelimut (tempat tangan kecil di atas selimut), monitor, jendela }
//   KL.tidurkan(k)  baringkan tokoh (Nala) di ranjang: kepala di bantal, selimut sampai dada
// Kamar ada DI DALAM gedung klinik set kota; jendelanya = jendela klinik yang terlihat dari luar (38, 14, -90.95).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const X0 = 35.4, X1 = 41.6, Z0 = -95.8, Z1 = -91.0, Y0 = 12.6, Y1 = 15.5;

  function buat(scene, KT) {
    const G = new T3.Group(); G.name = "klinik afterglow"; scene.add(G);
    const W = X1 - X0, D = Z1 - Z0, H = Y1 - Y0, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;
    const mDinding = new T3.MeshStandardMaterial({ color: lin("#b9c7c2"), roughness: 0.85 });
    const mLantai = new T3.MeshStandardMaterial({ color: lin("#8a9590"), roughness: 0.35 });
    const mPlafon = new T3.MeshStandardMaterial({ color: lin("#c8cfcc"), roughness: 0.9 });
    const bidang = (w, h, m, pos, rx, ry) => { const p = new T3.Mesh(new T3.PlaneGeometry(w, h), m); p.position.copy(pos); p.rotation.set(rx || 0, ry || 0, 0); p.receiveShadow = true; G.add(p); return p; };
    const kotak = (w, h, d, m, x, y, z, par) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };
    const tabung = (r, h, m, x, y, z, seg) => { const o = new T3.Mesh(new T3.CylinderGeometry(r, r, h, seg || 12), m); o.position.set(x, y + h / 2, z); o.castShadow = true; G.add(o); return o; };
    bidang(W, D, mLantai, new V(CX, Y0, CZ), -PI / 2); bidang(W, D, mPlafon, new V(CX, Y1, CZ), PI / 2);
    bidang(W, H, mDinding, new V(CX, Y0 + H / 2, Z0), 0); bidang(D, H, mDinding, new V(X0, Y0 + H / 2, CZ), 0, PI / 2); bidang(D, H, mDinding, new V(X1, Y0 + H / 2, CZ), 0, -PI / 2);
    // dinding jendela (z = Z1) dengan lubang jendela 2.4 x 1.8 berpusat (38, 14)
    const JX = 38, JY = 14, JW = 2.4, JH = 1.8;
    const sisi = (x0, x1, y0, y1) => bidang(x1 - x0, y1 - y0, mDinding, new V((x0 + x1) / 2, (y0 + y1) / 2, Z1 - 0.01), 0, PI);
    sisi(X0, JX - JW / 2, Y0, Y1); sisi(JX + JW / 2, X1, Y0, Y1); sisi(JX - JW / 2, JX + JW / 2, Y0, JY - JH / 2); sisi(JX - JW / 2, JX + JW / 2, JY + JH / 2, Y1);
    const mBingkai = new T3.MeshStandardMaterial({ color: lin("#e4e8e6"), roughness: 0.5 });
    kotak(JW + 0.12, 0.08, 0.2, mBingkai, JX, JY - JH / 2 - 0.08, Z1 - 0.06); kotak(JW + 0.12, 0.06, 0.12, mBingkai, JX, JY + JH / 2, Z1 - 0.04);
    kotak(0.06, JH, 0.12, mBingkai, JX, JY - JH / 2, Z1 - 0.04);
    const kaca = new T3.Mesh(new T3.PlaneGeometry(JW, JH), new T3.MeshStandardMaterial({ color: lin("#9fc4dd"), roughness: 0.03, metalness: 0.3, transparent: true, opacity: 0.12, depthWrite: false })); kaca.position.set(JX, JY, Z1 + 0.01); G.add(kaca);
    // tetes hujan di kaca: bintik kecil
    const ct = document.createElement("canvas"); ct.width = ct.height = 512; const cx = ct.getContext("2d");
    for (let i = 0; i < 260; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 1 + Math.random() * 3.5; cx.fillStyle = `rgba(220,235,255,${0.25 + Math.random() * 0.35})`; cx.beginPath(); cx.ellipse(x, y, r * 0.8, r, 0, 0, PI * 2); cx.fill(); if (Math.random() < 0.15) { cx.fillRect(x - 0.6, y, 1.2, 10 + Math.random() * 40); } }
    const tetes = new T3.Mesh(new T3.PlaneGeometry(JW, JH), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(ct), transparent: true, depthWrite: false, opacity: 0.6 })); tetes.position.set(JX, JY, Z1 + 0.005); tetes.rotation.y = PI; G.add(tetes);
    // tirai setengah terbuka
    const mTirai = new T3.MeshStandardMaterial({ color: lin("#7fa6a0"), roughness: 0.95, side: T3.DoubleSide });
    const geoT = new T3.PlaneGeometry(0.9, JH + 0.5, 18, 1); const pt = geoT.attributes.position; for (let i = 0; i < pt.count; i++) pt.setZ(i, Math.sin(pt.getX(i) * 18) * 0.04); geoT.computeVertexNormals();
    for (const x of [JX - JW / 2 - 0.15, JX + JW / 2 + 0.15]) { const t = new T3.Mesh(geoT, mTirai); t.position.set(x, JY + 0.05, Z1 - 0.12); t.castShadow = true; G.add(t); }

    // ---------- ranjang ----------
    const mRangka = new T3.MeshStandardMaterial({ color: lin("#d9dcdc"), roughness: 0.35, metalness: 0.6 });
    const mKasur = new T3.MeshStandardMaterial({ color: lin("#e9ece8"), roughness: 0.9 });
    const RX = 37.2, RZ = -93.6, RL = 1.95, RW = 0.95, RH = 0.62;   // ranjang memanjang di Z, kepala ke dinding belakang
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tabung(0.025, RH - 0.1, mRangka, RX + dx * (RW / 2 - 0.05), Y0, RZ + dz * (RL / 2 - 0.05), 8);
    kotak(RW, 0.06, RL, mRangka, RX, Y0 + RH - 0.16, RZ);
    kotak(RW - 0.04, 0.14, RL - 0.04, mKasur, RX, Y0 + RH - 0.1, RZ);
    kotak(RW + 0.04, 0.5, 0.04, mRangka, RX, Y0 + RH - 0.15, RZ - RL / 2);   // sandaran kepala
    for (const sx of [1]) { const p = kotak(0.025, 0.025, RL * 0.55, mRangka, RX + sx * (RW / 2 + 0.03), Y0 + RH + 0.12, RZ - 0.15); }   // pagar sisi
    const bantal = new T3.Mesh(new T3.SphereGeometry(0.3, 20, 12), mKasur); bantal.scale.set(1.2, 0.32, 0.65); bantal.position.set(RX, Y0 + RH + 0.08, RZ - RL / 2 + 0.28); bantal.castShadow = bantal.receiveShadow = true; G.add(bantal);
    // ---------- selimut: dibentuk mengikuti tubuh (lihat selimutkan) ----------
    const KASUR = Y0 + RH + 0.04;   // permukaan atas kasur
    const mSelimut = new T3.MeshStandardMaterial({ color: lin("#6f8fb8"), roughness: 0.95, side: T3.DoubleSide });
    const mSeprai = new T3.MeshStandardMaterial({ color: lin("#eef0ec"), roughness: 0.9, side: T3.DoubleSide });
    const BW = RW + 0.34, ZKAKI = RZ + RL / 2 + 0.03, NX = 44, NZ = 64;
    const selimut = new T3.Mesh(new T3.BufferGeometry(), mSelimut); selimut.castShadow = selimut.receiveShadow = true; G.add(selimut);
    const seprai = new T3.Mesh(new T3.BufferGeometry(), mSeprai); seprai.castShadow = seprai.receiveShadow = true; G.add(seprai);
    const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let SEG = [], TEKAN = [], TEPI = RZ - 0.3;
    function tinggiDasar(x, z) {   // permukaan selimut menurut ruas tubuh di bawahnya
      let h = KASUR + 0.012;
      for (const g of SEG) {
        const ax = g.a.x, az = g.a.z, bx = g.b.x, bz = g.b.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-6;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), px = ax + dx * t, pz = az + dz * t, py = g.a.y + (g.b.y - g.a.y) * t;
        const d = Math.hypot(x - px, z - pz), puncak = py + g.r + 0.022;
        const S = 1 - ss(0.5 * g.w, g.w + 0.17, d);                       // kain jatuh melandai dari tubuh ke kasur
        h = Math.max(h, KASUR + 0.012 + (puncak - KASUR - 0.012) * S);
      }
      // lengan yang rebah menekan selimut: cekungan di bawah lengan
      for (const g of TEKAN) {
        const dx = g.b.x - g.a.x, dz = g.b.z - g.a.z, L2 = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((x - g.a.x) * dx + (z - g.a.z) * dz) / L2));
        const d = Math.hypot(x - (g.a.x + dx * t), z - (g.a.z + dz * t)), ay = g.a.y + (g.b.y - g.a.y) * t;
        if (d < g.r + 0.08) h = Math.min(h, Math.max(KASUR + 0.012, ay - g.r + 0.004 + Math.max(0, d - g.r * 0.6) * 1.3));
      }
      const sx = Math.abs(x - RX) - (RW / 2 - 0.03); if (sx > 0) h = Math.max(Y0 + RH - 0.3, Math.min(h, KASUR + 0.012) - sx * 2.4);   // jatuh di sisi kasur
      const sz = z - (RZ + RL / 2 - 0.03); if (sz > 0) h = Math.max(Y0 + RH - 0.3, h - sz * 2.4);
      return h + Math.sin(z * 31 + x * 7) * 0.003 + Math.sin(x * 23 - z * 11) * 0.002;
    }
    function bangunLembar(mesh, z0, z1, nz, angkat) {
      const pos = [], idx = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= NX; i++) { const x = RX - BW / 2 + (BW * i) / NX, z = z0 + ((z1 - z0) * j) / nz; pos.push(x, tinggiDasar(x, z) + angkat, z); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      mesh.geometry.dispose(); mesh.geometry = g;
    }
    // selimutkan(k, tepiZ): selimut menutup tubuh dari tepiZ (z dunia, dada) sampai ujung kaki, mengikuti pinggul-dada-paha-lutut-kaki
    function selimutkan(k, tepiZ) {
      const P = (n) => k.posisi(n), sk = (k.afterglow && k.afterglow.skala) || 0.66;
      SEG = [{ a: P("pinggul"), b: P("dada"), r: 0.085, w: 0.12 },
        { a: P("pahaL"), b: P("lututL"), r: 0.055, w: 0.065 }, { a: P("lututL"), b: P("kakiL"), r: 0.045, w: 0.055 },
        { a: P("pahaR"), b: P("lututR"), r: 0.055, w: 0.065 }, { a: P("lututR"), b: P("kakiR"), r: 0.045, w: 0.055 },
        { a: P("kakiL"), b: P("kakiL").add(new V(0, 0.1, 0.05)), r: 0.075, w: 0.075 }, { a: P("kakiR"), b: P("kakiR").add(new V(0, 0.1, 0.05)), r: 0.075, w: 0.075 }];
      TEPI = tepiZ; TEKAN = [];
      bangunLembar(selimut, tepiZ, ZKAKI, NZ, 0);
      bangunLembar(seprai, tepiZ - 0.005, tepiZ + 0.09, 6, 0.006);   // seprai putih dilipat turun di tepi atas
    }
    // ---------- monitor detak + tiang infus + meja kecil ----------
    const cm = document.createElement("canvas"); cm.width = 512; cm.height = 384; const gm = cm.getContext("2d"); const tm = new T3.CanvasTexture(cm); tm.encoding = T3.sRGBEncoding;
    const mLayar = new T3.MeshBasicMaterial({ map: tm, toneMapped: false });
    const mon = new T3.Group(); mon.position.set(RX + RW / 2 + 0.45, Y0, RZ - 0.55); mon.rotation.y = -0.7; G.add(mon);
    const mGelap = new T3.MeshStandardMaterial({ color: lin("#2b2f33"), roughness: 0.45, metalness: 0.4 });
    { const k = new T3.Mesh(new T3.CylinderGeometry(0.02, 0.02, 1.25, 8), mRangka); k.position.y = 0.62; mon.add(k);
      const alas = new T3.Mesh(new T3.CylinderGeometry(0.22, 0.24, 0.04, 16), mGelap); alas.position.y = 0.02; mon.add(alas);
      const bodi = new T3.Mesh(new T3.BoxGeometry(0.42, 0.34, 0.12), mGelap); bodi.position.y = 1.4; bodi.castShadow = true; mon.add(bodi);
      const layar = new T3.Mesh(new T3.PlaneGeometry(0.36, 0.27), mLayar); layar.position.set(0, 1.4, 0.061); mon.add(layar); }
    const lampuMonitor = new T3.PointLight(new T3.Color(0.35, 1, 0.6), 0.8, 3.2, 2); lampuMonitor.position.set(0, 1.4, 0.35); mon.add(lampuMonitor);
    // tiang infus
    tabung(0.015, 1.9, mRangka, RX - RW / 2 - 0.35, Y0, RZ - 0.6, 8);
    const kantong = new T3.Mesh(new T3.BoxGeometry(0.14, 0.22, 0.04), new T3.MeshStandardMaterial({ color: lin("#dff1ff"), roughness: 0.2, transparent: true, opacity: 0.6 })); kantong.position.set(RX - RW / 2 - 0.35, Y0 + 1.75, RZ - 0.6); G.add(kantong);
    // meja kecil: gelas & mainan bintang dari kertas
    kotak(0.45, 0.6, 0.4, new T3.MeshStandardMaterial({ color: lin("#c9b79a"), roughness: 0.7 }), RX - RW / 2 - 0.4, Y0, RZ - RL / 2 + 0.35);
    tabung(0.035, 0.11, new T3.MeshStandardMaterial({ color: lin("#cfe6f0"), roughness: 0.05, transparent: true, opacity: 0.5 }), RX - RW / 2 - 0.48, Y0 + 0.6, RZ - RL / 2 + 0.3, 14);
    const bintang = new T3.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 2, r = i % 2 ? 0.035 : 0.08; i ? bintang.lineTo(Math.cos(a) * r, Math.sin(a) * r) : bintang.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const bm = new T3.Mesh(new T3.ExtrudeGeometry(bintang, { depth: 0.02, bevelEnabled: false }), new T3.MeshStandardMaterial({ color: lin("#ffcf4a"), roughness: 0.6 })); bm.position.set(RX - RW / 2 - 0.3, Y0 + 0.61, RZ - RL / 2 + 0.42); bm.rotation.x = -PI / 2; bm.castShadow = true; G.add(bm);
    // lampu baca redup di atas ranjang
    const lampuBaca = new T3.PointLight(new T3.Color(1, 0.82, 0.6), 0.9, 4, 2); lampuBaca.position.set(RX, Y0 + 2.2, RZ - RL / 2 + 0.2); lampuBaca.castShadow = true; lampuBaca.shadow.mapSize.set(1024, 1024); lampuBaca.shadow.bias = -0.002; G.add(lampuBaca);
    const lampuJendela = new T3.PointLight(new T3.Color(0.45, 0.55, 0.9), 0.5, 5, 2); lampuJendela.position.set(JX, JY, Z1 + 0.6); G.add(lampuJendela);

    G.updateMatrixWorld(true);
    // lubang jendela di fasad gedung klinik + sembunyikan panel jendela datar set kota (kamar asli terlihat dari luar)
    if (KT) {
      const M = KT.IM.material, U = M.uniforms;
      if (!U.uLubang2A) {
        U.uLubang2A = { value: new V(JX - JW / 2, JY - JH / 2, Z1 - 0.3) }; U.uLubang2B = { value: new V(JX + JW / 2, JY + JH / 2, Z1 + 0.3) };
        M.fragmentShader = M.fragmentShader.replace("void main(){", "uniform vec3 uLubang2A; uniform vec3 uLubang2B;\n    void main(){\n      if(all(greaterThan(vW,uLubang2A))&&all(lessThan(vW,uLubang2B))) discard;");
        M.needsUpdate = true;
      }
      const jk = KT.grup.getObjectByName("jendela klinik"); if (jk) jk.visible = false;
    }
    const titik = {
      ranjang: new V(RX, Y0 + RH + 0.04, RZ), bantal: bantal.position.clone(),
      monitor: mon.localToWorld(new V(0, 1.4, 0.06)), jendela: new V(JX, JY, Z1)
    };
    function tinggiSelimut(x, z) { if (z < TEPI || z > ZKAKI) return null; return tinggiDasar(x, z); }
    // tekan(k): setelah lengan diletakkan, selimut dibentuk ulang agar tertekan di bawah lengan (tidak ada lengan yang tembus)
    function tekan(k, sisi) {
      TEKAN = []; for (const s of sisi || ["L", "R"]) { TEKAN.push({ a: k.posisi("lengan" + s), b: k.posisi("siku" + s), r: 0.042 }, { a: k.posisi("siku" + s), b: k.posisi("tangan" + s), r: 0.038 }); }
      bangunLembar(selimut, TEPI, ZKAKI, NZ, 0); bangunLembar(seprai, TEPI - 0.005, TEPI + 0.09, 6, 0.006);
    }
    // baringkan(k): telentang, kepala di bantal, punggung menempel kasur (diukur dari mesh, tanpa kepala & lengan); bantal menyesuaikan kepala
    function baringkan(k, sudutKepala) {
      k.root.rotation.set(-PI / 2, 0, 0); k.root.position.set(RX, KASUR, bantal.position.z); k.root.updateMatrixWorld(true);
      const kp = k.posisi("kepala"); k.root.position.z += bantal.position.z + 0.03 - kp.z; k.root.position.x += RX - kp.x; k.root.updateMatrixWorld(true);
      const kecuali = [k.J.kepala, k.J.lenganL, k.J.lenganR], kotakB = new T3.Box3(), kotakK = new T3.Box3(), tmp = new T3.Box3();
      k.root.traverse((o) => { if (!o.isMesh || !o.visible) return; let p = o, keluar = null; while (p) { if (kecuali.includes(p)) { keluar = p; break; } p = p.parent; }
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        if (!keluar) kotakB.union(tmp); else if (keluar === k.J.kepala) kotakK.union(tmp); });
      k.root.position.y += KASUR - 0.012 - kotakB.min.y; k.root.updateMatrixWorld(true);
      // bantal: kepala tenggelam 4 cm
      const bawahKepala = kotakK.min.y + (KASUR - 0.012 - kotakB.min.y), tinggiB = 0.3 * bantal.scale.y;
      bantal.position.y = bawahKepala + 0.04 - tinggiB;
    }
    // lengan(k, s, tangan[x,z], siku[x,z]): letakkan lengan rebah di atas permukaan (selimut bila ada, kalau tidak kasur), telapak menghadap bawah
    const _q1 = new T3.Quaternion(), _m1 = new T3.Matrix4();
    function permukaan(x, z) { if (z < TEPI && TEPI - z < 0.2) return Math.max(KASUR, tinggiDasar(x, TEPI)); const h = tinggiSelimut(x, z); return h == null ? KASUR : h; }   // dekat tepi: bertumpu di lipatan selimut
    function lengan(k, s, tg, sk, opt) {
      opt = opt || {};
      const siku = new V(sk[0], permukaan(sk[0], sk[1]) + (opt.rSiku || 0.04), sk[1]), tangan = new V(tg[0], permukaan(tg[0], tg[1]) + (opt.rTangan || 0.032), tg[1]);
      k.ik("tangan" + s, tangan, siku.clone().add(new V(0, -0.05, 0)));
      k.root.updateMatrixWorld(true);
      const pe = k.posisi("siku" + s), pt = k.posisi("tangan" + s), arah = pt.clone().sub(pe); arah.y = Math.min(0, arah.y) * 0.3; arah.normalize();
      const Y = arah.clone().negate(), Zv = new V(0, -1, 0); Zv.sub(Y.clone().multiplyScalar(Zv.dot(Y))).normalize(); const X = new V().crossVectors(Y, Zv);
      _m1.makeBasis(X, Y, Zv); const qw = new T3.Quaternion().setFromRotationMatrix(_m1);
      const J = k.J["tangan" + s]; J.parent.getWorldQuaternion(_q1); J.quaternion.copy(_q1.invert().multiply(qw));
      if (opt.tekukPergelangan) J.quaternion.multiply(new T3.Quaternion().setFromEuler(new T3.Euler(opt.tekukPergelangan, 0, 0)));
      k.root.updateMatrixWorld(true);
    }
    let terakhir = "";
    function gambarMonitor(t, teks, bpm, daya) {
      const W2 = 512, H2 = 384, b = Math.max(0.15, daya);
      gm.fillStyle = "#020806"; gm.fillRect(0, 0, W2, H2);
      gm.strokeStyle = `rgba(40,120,70,${0.35 * b})`; gm.lineWidth = 1; for (let x = 0; x < W2; x += 32) { gm.beginPath(); gm.moveTo(x, 0); gm.lineTo(x, H2); gm.stroke(); } for (let y = 0; y < H2; y += 32) { gm.beginPath(); gm.moveTo(0, y); gm.lineTo(W2, y); gm.stroke(); }
      // jejak EKG bergulir
      const per = 60 / bpm, laju = 160; gm.strokeStyle = `rgba(110,255,160,${b})`; gm.lineWidth = 4; gm.shadowColor = "#6effa0"; gm.shadowBlur = 12 * b; gm.beginPath();
      for (let x = 0; x < W2; x += 2) { const tt = t - (W2 - x) / laju, f = ((tt % per) + per) % per / per; let y = 0;
        if (f > 0.1 && f < 0.14) y = -10; else if (f > 0.18 && f < 0.2) y = 12; else if (f >= 0.2 && f < 0.23) y = -90 * (daya > 0.05 ? 1 : 0.2); else if (f >= 0.23 && f < 0.26) y = 26; else if (f > 0.4 && f < 0.5) y = -14 * Math.sin((f - 0.4) / 0.1 * PI);
        const yy = 150 + y; x ? gm.lineTo(x, yy) : gm.moveTo(x, yy); }
      gm.stroke(); gm.shadowBlur = 0;
      gm.fillStyle = `rgba(110,255,160,${b})`; gm.font = "900 92px Arial Black, Arial"; gm.textAlign = "left"; gm.textBaseline = "alphabetic";
      const kedip = teks.indexOf("%") > 0 && daya < 0.6 ? (Math.sin(t * 7) > 0 ? 1 : 0.25) : 1; gm.globalAlpha = kedip;
      gm.font = teks.length > 4 ? "900 44px Arial Black, Arial" : "900 92px Arial Black, Arial"; gm.fillText(teks, 24, 330); gm.globalAlpha = 1;
      gm.font = "700 30px Arial"; gm.fillText("♥ " + Math.round(bpm), W2 - 150, 52);
      tm.needsUpdate = true;
    }

    const SIMPAN = { hemi: KT ? KT.hemi.intensity : 0, bulan: KT ? KT.bulan.intensity : 0 };
    function update(t, o) {
      o = o || {}; const daya = o.daya != null ? o.daya : 1;
      gambarMonitor(t, o.teks || "9%", o.detak || 96, daya);
      lampuMonitor.intensity = 0.8 * (0.3 + 0.7 * daya); lampuBaca.intensity = 0.9 * daya; lampuJendela.intensity = 0.5;
      mLayar.color.setScalar(0.35 + 0.65 * daya);
      if (KT && o.dalam) { KT.hemi.intensity = SIMPAN.hemi * 0.1; KT.bulan.intensity = SIMPAN.bulan * 0.05; }
    }
    update(0, {});
    return { grup: G, update, titik, baringkan, selimutkan, lengan, tekan, tinggiSelimut, selimut, KASUR, ruang: { X0, X1, Z0, Z1, Y0, Y1 } };
  }
  window.SetKlinik = { buat };
})();
