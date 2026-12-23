/* SET "TELUR NGAMBANG" (17 Des 2026) — SetTelur.buat(K) -> { T (titik), akuarium, terpal, update(t), ... }
   Lokasi (semua di satu scene, berjauhan):
     PASAR   x 0..16  : SetKampung.pasar (asal 0) + lapak telur Bagas (x 9.8) + lapak Kusno menggunung (x 12.6) + bilik terpal di belakang lapak Bagas
                        + meja ujian di lorong (x 11.2, z 1.7) dengan akuarium bersekat
     GUDANG  x 40     : gudang Kusno gelap-panas, peti telur sampai atap, berkas cahaya dari celah seng
     RUMAH   x -40    : SetKampung.rumahDalam + kasur ibu (sore redup)
     PENJELAS x 80    : dunia penjelas biru-putih: penampang telur raksasa + akuarium besar tiga tingkat telur */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  let sd = 113; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  function buat(K) {
    const { scene } = K, PT = window.PropTelur, Pr = window.Properti;
    SetKampung.rapi = true;
    // ================= PASAR =================
    const pasar = SetKampung.pasar(scene, new V(0, 0, 0));
    const G = grup(scene, 0, 0, 0);
    const kayu = mat("#8a5a32", 0.75), kayuG = mat("#6a4224", 0.8);
    const lapakTelur = (x, z, warna, W) => {
      const L = grup(G, x, 0, z), D = 1.3;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new T3.CylinderGeometry(0.045, 0.05, sz < 0 ? 2.5 : 2.15, 8), kayuG, L, sx * W / 2, (sz < 0 ? 2.5 : 2.15) / 2, sz * D / 2);
      const tp = mk(new T3.PlaneGeometry(W + 0.5, D + 0.7, 8, 6), mat(warna, 0.7, { side: T3.DoubleSide }), L, 0, 2.33, 0.05); tp.rotation.x = -P / 2 + 0.28;
      const p = tp.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / (W + 0.5) + 0.5) * P * 3) * 0.04); p.needsUpdate = true; tp.geometry.computeVertexNormals();
      mk(new T3.BoxGeometry(W, 0.06, D * 0.65), kayu, L, 0, 0.78, 0.15); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.06, 0.78, 0.06), kayuG, L, sx * (W / 2 - 0.08), 0.39, 0.15 + sz * (D * 0.3));
      mk(new T3.BoxGeometry(W, 0.4, 0.04), mat(warna, 0.8), L, 0, 0.55, 0.15 + D * 0.33);
      return L;
    };
    // --- lapak Bagas (rapi): rak kiri/kanan di meja, tumpukan kecil, papan nama, tong di depan kiri ---
    const LB = lapakTelur(9.8, -1.6, "#2f9a62", 2.0);
    const rakB = PT.rak(); rakB.position.set(-0.25, 0.81, 0.12); LB.add(rakB);
    const trayLapak = [[0.62, 0.12, 3], [0.82, 0.32, 2]].map(([x, z, n]) => { const t = PT.tumpukTray(n, { isi: 30 }); t.position.set(x, 0.81, z); t.scale.setScalar(1.05); LB.add(t); return t; });
    const namaB = PT.papan("TELUR SEGAR\nBU NARTI", { w: 0.7, h: 0.26, warna: "#1d5236", dasar: "#fff6d8" }); namaB.position.set(0, 1.9, 0.62); LB.add(namaB);
    const tongB = PT.tong(); tongB.position.set(9.1, 0, -0.55); G.add(tongB);
    // --- bilik terpal biru di belakang lapak Bagas ---
    const terpal = PT.terpal({ w: 1.3, d: 1.0, h: 1.75 }); terpal.position.set(9.8, 0, -2.55); G.add(terpal);
    const mejaKecil = grup(G, 9.8, 0, -3.05); mk(new T3.BoxGeometry(0.6, 0.04, 0.4), kayu, mejaKecil, 0, 0.62, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.04, 0.62, 0.04), kayuG, mejaKecil, sx * 0.26, 0.31, sz * 0.16);
    const baskom = Pr.baskom({ warna: "#3a8ad8" }); baskom.position.set(0.05, 0.64, 0); mejaKecil.add(baskom);
    // --- lapak Kusno (menggunung): tumpukan tinggi, spanduk TELUR MURAH ---
    const LK = lapakTelur(12.6, -1.6, "#d8503a", 2.4);
    for (let i = 0; i < 9; i++) { const n = 5 + (i % 3) * 2, t = PT.tumpukTray(n, { isi: 30 }); t.position.set(-0.95 + (i % 3) * 0.32 + Math.floor(i / 3) * 0.32, 0.81, -0.08 + Math.floor(i / 3) * 0.16); t.scale.setScalar(1.05); LK.add(t); }
    const spanduk = kanvas(1024, 256, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8281e"; c.font = "900 120px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TELUR MURAH", w / 2, h * 0.42); c.font = "900 54px Arial Black, Arial"; c.fillStyle = "#1a1a1a"; c.fillText("GROSIR · ECER · KUSNO", w / 2, h * 0.82); });
    const sp = mk(new T3.PlaneGeometry(2.2, 0.55), mat("#ffffff", 0.8, { map: spanduk, side: T3.FrontSide }), LK, 0, 1.78, 0.68, false);
    const spB = mk(new T3.PlaneGeometry(2.2, 0.55), mat("#e6c41c", 0.85), LK, 0, 1.78, 0.678, false); spB.rotation.y = P;   // punggung spanduk polos (tak terbaca terbalik)
    const krats = []; for (let i = 0; i < 4; i++) { const k = PT.krat(); k.position.set(13.9 + (i % 2) * 0.38, Math.floor(i / 2) * 0.31, -0.95); G.add(k); krats.push(k); }
    // --- meja ujian di lorong ---
    const MU = grup(G, 11.2, 0, 1.7); mk(new T3.BoxGeometry(1.5, 0.05, 0.8), kayu, MU, 0, 0.76, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.05, 0.76, 0.05), kayuG, MU, sx * 0.68, 0.38, sz * 0.34);
    const AQ = PT.akuarium({ air: 0 }); AQ.grup.position.set(0, 0.785, 0); MU.add(AQ.grup);
    const jer = PT.jeriken(); jer.position.set(-0.62, 0.785, 0.18); MU.add(jer);
    const bukuU = PT.buku("kosong"); bukuU.position.set(0.55, 0.79, 0.22); bukuU.rotation.y = -0.3; MU.add(bukuU);

    // --- lantai pasar: lorong paving block abu, lantai semen lapak (+ tepi beton), pinggiran tanah berumput, noda & sampah kecil ---
    const texConblock = (lebar, dalam) => { const t = kanvas(1024, 1024, (c, w, h) => { c.fillStyle = "#3e3a35"; c.fillRect(0, 0, w, h); const n = 8, bw = w / n, bh = bw / 2;
        for (let j = 0; j < h / bh; j++) for (let i = -1; i <= n; i++) { const x = i * bw + (j % 2) * bw / 2, y = j * bh, v = 128 + Math.floor((rnd() - 0.5) * 30), tint = rnd() < 0.08 ? -20 : 0;
          c.fillStyle = `rgb(${v + 8 + tint},${v + 2 + tint},${v - 10 + tint})`; const a = x + 3, b = y + 3, ww = bw - 6, hh = bh - 6, r = 6;
          c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + ww, b, a + ww, b + hh, r); c.arcTo(a + ww, b + hh, a, b + hh, r); c.arcTo(a, b + hh, a, b, r); c.arcTo(a, b, a + ww, b, r); c.fill();
          for (let k = 0; k < 6; k++) { c.fillStyle = `rgba(60,55,50,${0.05 + rnd() * 0.08})`; c.fillRect(a + rnd() * ww, b + rnd() * hh, 2 + rnd() * 4, 2 + rnd() * 3); } } });
      t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(lebar / 1.6, dalam / 1.6); return t; };
    const texSemen = (lebar, dalam) => { const t = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#a9a59c"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600; i++) { const g = 120 + rnd() * 70; c.fillStyle = `rgba(${g},${g - 3},${g - 10},${0.18 + rnd() * 0.2})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); }
        for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 70, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(80,74,64,${0.08 + rnd() * 0.1})`); gr.addColorStop(1, "rgba(80,74,64,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
        c.strokeStyle = "rgba(70,66,60,0.35)"; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); let x = rnd() * w, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 60; y += 10 + rnd() * 30; c.lineTo(x, y); } c.stroke(); } });
      t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(lebar / 2.4, dalam / 2.4); return t; };
    const bidang = (x0, x1, z0, z1, y, m) => { const o = mk(new T3.PlaneGeometry(x1 - x0, z1 - z0), m, G, (x0 + x1) / 2, y, (z0 + z1) / 2, false); o.rotation.x = -P / 2; return o; };
    const LANTAI = grup(G, 0, 0, 0);
    // lorong tengah (paving): dari depan lapak belakang (z -0,8) sampai depan lapak seberang (z 3,85)
    bidang(-10.5, 16.2, -0.8, 3.85, 0.004, new T3.MeshStandardMaterial({ map: texConblock(26.7, 4.65), roughness: 0.92 }));
    // lantai semen lapak belakang & seberang (tebal 2,5 cm) + tepi beton di sisi lorong
    const mSemen = new T3.MeshStandardMaterial({ map: texSemen(23, 3), roughness: 0.96 }), mTepi = mat("#8f8b84", 0.95);
    const slab = (x0, x1, z0, z1, zTepi) => { const o = mk(new T3.BoxGeometry(x1 - x0, 0.025, z1 - z0), [mTepi, mTepi, mSemen, mTepi, mTepi, mTepi], G, (x0 + x1) / 2, 0.0125, (z0 + z1) / 2, false);
      mk(new T3.BoxGeometry(x1 - x0 + 0.02, 0.055, 0.1), mTepi, G, (x0 + x1) / 2, 0.0275, zTepi, false); return o; };
    slab(-8.4, 14.6, -3.8, -0.8, -0.85); slab(-10.0, 10.0, 3.85, 5.7, 3.9);
    // noda basah/kotor (bercak gelap tipis) & sampah kecil: dekat tong, depan lapak Kusno, lorong
    const mNoda = new T3.MeshStandardMaterial({ color: lin("#2a2622"), transparent: true, opacity: 0.32, roughness: 0.4, depthWrite: false });
    [[9.25, -0.35, 0.35], [12.9, -0.55, 0.45], [11.9, 0.6, 0.3], [7.4, 1.9, 0.5], [13.9, -0.62, 0.3], [10.2, 3.2, 0.4]].forEach(([x, z, r], i) => { const o = mk(new T3.CircleGeometry(r, 20), mNoda, G, x, 0.007 + i * 0.0003, z, false); o.rotation.x = -P / 2; o.scale.set(1, 0.55 + rnd() * 0.5, 1); o.rotation.z = rnd() * P; o.renderOrder = 1; });
    const sampah = [["#c9b28a", 0.07, 0.05], ["#e8e2d4", 0.06, 0.045], ["#6a8a3a", 0.06, 0.03], ["#8a6a3a", 0.05, 0.03], ["#d8503a", 0.05, 0.035]];
    [[8.6, 0.2], [9.6, 0.5], [10.9, -0.35], [13.4, 0.3], [12.2, 3.1], [8.9, 2.7], [14.6, 1.2], [6.9, 0.1], [11.6, 3.5], [13.1, 2.2], [10.4, 2.9], [15.2, -0.3]].forEach(([x, z], i) => { const [w, a, b] = sampah[i % sampah.length];
      const o = mk(new T3.PlaneGeometry(a, b), mat(w, 0.9, { side: T3.DoubleSide }), G, x, 0.009, z, false); o.rotation.set(-P / 2 + (rnd() - 0.5) * 0.3, 0, rnd() * P); });
    // pinggiran tanah berumput: ujung lorong (x > 16,2), belakang lantai semen, sela tiang
    if (window.Rincian) { const R = [];
      for (let z = -3.6; z < 4.2; z += 0.55) R.push([16.35 + rnd() * 0.5, z + rnd() * 0.3]);
      for (let x = -8; x < 14.6; x += 0.7) R.push([x + rnd() * 0.3, -3.95 - rnd() * 0.35]);
      [[14.75, -1.0], [14.8, -2.3], [8.45, -2.4], [14.7, 0.0]].forEach((q) => R.push(q));
      Rincian.rumput(G, R, { n: 6, tinggi: 0.26 }); }
    // ================= GUDANG KUSNO (x 40) =================
    const GD = grup(scene, 400, 0, 0);
    const seng = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#8a8e90"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { const g2 = c.createLinearGradient(x, 0, x + 32, 0); g2.addColorStop(0, "#6a6e70"); g2.addColorStop(0.5, "#a8acae"); g2.addColorStop(1, "#6a6e70"); c.fillStyle = g2; c.fillRect(x, 0, 32, h); }
      for (let i = 0; i < 46; i++) { const x = rnd() * w, y0 = rnd() < 0.6 ? 0 : rnd() * h * 0.5, L = 30 + rnd() * 140, gr = c.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, `rgba(130,70,35,${0.12 + rnd() * 0.12})`); gr.addColorStop(1, "rgba(130,70,35,0)"); c.fillStyle = gr; c.fillRect(x, y0, 2 + rnd() * 4, L); }
      const gb = c.createLinearGradient(0, h * 0.8, 0, h); gb.addColorStop(0, "rgba(90,60,40,0)"); gb.addColorStop(1, "rgba(90,60,40,.25)"); c.fillStyle = gb; c.fillRect(0, h * 0.8, w, h * 0.2); });
    seng.wrapS = seng.wrapT = T3.RepeatWrapping; seng.repeat.set(3, 1);
    const mSeng = new T3.MeshStandardMaterial({ map: seng, roughness: 0.6, metalness: 0.35, side: T3.DoubleSide });
    mk(new T3.BoxGeometry(8, 0.1, 6), mat("#5a4a3a", 0.95), GD, 0, -0.05, 0, false);
    mk(new T3.PlaneGeometry(8, 3.2), mSeng, GD, 0, 1.6, -3); const kr = mk(new T3.PlaneGeometry(6, 3.2), mSeng, GD, -4, 1.6, 0); kr.rotation.y = P / 2; const kn = mk(new T3.PlaneGeometry(6, 3.2), mSeng, GD, 4, 1.6, 0); kn.rotation.y = -P / 2;
    const atap = mk(new T3.PlaneGeometry(8.4, 6.4), mSeng, GD, 0, 3.2, 0); atap.rotation.x = P / 2;
    for (let i = 0; i < 4; i++) mk(new T3.BoxGeometry(0.12, 0.12, 6.2), kayuG, GD, -3 + i * 2, 3.1, 0);
    const kratG = []; for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 3; iz++) { const tinggi = 7 + ((ix * 3 + iz) % 3); for (let iy = 0; iy < tinggi; iy++) { if (iy > 3 && rnd() < 0.08) continue; const k = PT.krat(); k.position.set(-3.4 + ix * 0.4 + (rnd() - 0.5) * 0.02, iy * 0.31, -2.6 + iz * 0.36); k.rotation.y = (rnd() - 0.5) * 0.06; GD.add(k); kratG.push(k); } }
    for (let ix = 0; ix < 4; ix++) for (let iy = 0; iy < 5; iy++) { const k = PT.krat(); k.position.set(2.2 + ix * 0.4, iy * 0.31, -1.6 + (ix % 2) * 0.05); GD.add(k); }
    const sinarG = Sinematik.berkas(GD, new V(-1.2, 3.15, -0.6), new V(-0.4, 0, 0.6), 0.12, 0.5, 0xffd8a0, 0.32);
    const debuG = Sinematik.debu(GD, new V(-0.6, 1.2, 0.2), [2.2, 2.4, 1.6], 180, 0xffd8a0);
    const lampuG = new T3.PointLight(0xffb070, 2.2, 6, 2); lampuG.position.set(0.5, 2.6, 0.8); GD.add(lampuG);
    const telurCium = PT.telur({ warna: "#b98a5e" }); GD.add(telurCium); telurCium.visible = false;

    // ================= RUMAH IBU (x -40) =================
    const RM = SetKampung.rumahDalam(scene, new V(-400, 0, 0));
    const kasur = Pr.kasur({ lebar: 0.95, panjang: 1.9 }); kasur.position.set(-400.9, 0, -1.2); kasur.rotation.y = P / 2; scene.add(kasur);
    const bantal = Pr.bantal(); bantal.position.set(-401.42, 0.13, -1.12); bantal.rotation.y = P / 2; scene.add(bantal);
    const selimut = Pr.selimut({ lebar: 1.0, panjang: 0.98, tinggi: 0.26 }); selimut.position.set(-400.44, 0.14, -1.15); selimut.rotation.y = P / 2; selimut.visible = false; scene.add(selimut);

    // ================= DUNIA PENJELAS (x 80) =================
    const DP = grup(scene, 600, 0, 0);
    const langitP = new T3.Mesh(new T3.SphereGeometry(30, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*0.5+0.5,0.0,1.0); vec3 a = vec3(0.22,0.58,1.0); vec3 b = vec3(1.0,0.88,0.68); gl_FragColor = vec4(mix(b,a,smoothstep(0.42,0.85,h)),1.0); }" }));
    DP.add(langitP);
    const lantaiP = mk(new T3.CircleGeometry(28, 64), new T3.MeshStandardMaterial({ color: lin("#fbf1e0"), roughness: 0.5, metalness: 0 }), DP, 0, 0, 0, false); lantaiP.rotation.x = -P / 2;
    const podium = mk(new T3.CylinderGeometry(0.62, 0.68, 0.12, 64), mat("#7fb6ea", 0.45), DP, 0, 0.06, 0);   // alas penampang
    const podiumB = mk(new T3.CylinderGeometry(1.15, 1.2, 0.08, 64), mat("#7fb6ea", 0.45), DP, 3.6, 0.04, -0.6);   // alas akuarium besar
    const PN = PT.penampang({ s: 1 }); PN.grup.position.set(0, 0.95, 0); DP.add(PN.grup);
    const AQB = PT.akuarium({ air: 0.8, w: 0.36, d: 0.26, h: 0.46 }); AQB.grup.scale.setScalar(4); AQB.grup.position.set(3.6, 0.08, -0.6); DP.add(AQB.grup);
    AQB.grup.children.filter((c) => c.geometry && c.geometry.type === "PlaneGeometry" && c.material && c.material.map && c.position.y > 0.3).forEach((c) => (c.visible = false));   // label & stiker tidak dipakai di penjelas
    AQB.sekat.visible = false; AQB.garis.forEach((m) => (m.visible = true));   // garis permukaan tetap tampil
    const tigaTelur = ["rebah", "berdiri", "ngambang"].map((m, i) => { const e = PT.telur({ warna: "#c98f5a", s: 2.2 }); AQB.dalam.add(e); e.position.x = [-0.075, 0.085, 0.0][i]; e.position.z = [0.02, 0.0, -0.02][i]; PT.pose(e, m, m === "ngambang" ? AQB.tinggiAir() : AQB.tebal, { yaw: 0.2 }); return e; });
    const lampuP = new T3.PointLight(0xffffff, 1.2, 14, 2); lampuP.position.set(1.5, 3, 3); DP.add(lampuP);

    // ---------- titik ----------
    const T = {
      lapakB: new V(9.8, 0, -1.6), penjualB: new V(9.8, 0, -2.0), depanLapakB: new V(9.8, 0, -0.35), tong: new V(9.1, 0, -0.55),
      lapakK: new V(12.6, 0, -1.6), penjualK: new V(12.6, 0, -2.05), depanLapakK: new V(12.6, 0, -0.3),
      terpal: new V(9.8, 0, -2.55), dalamTerpal: new V(9.8, 0, -3.15), baskom: new V(9.85, 0.66, -3.05),
      meja: new V(11.2, 0.785, 1.7), depanMeja: new V(11.2, 0, 2.35), belakangMeja: new V(11.2, 0, 1.15),
      gudang: new V(400, 0, 0), rumah: new V(-400, 0, 0), kasur: new V(-400.9, 0.13, -1.2), penjelas: new V(600, 0, 0)
    };
    // akuarium: titik dunia tiap ruang
    const slotDunia = (sisi) => { AQ.grup.updateMatrixWorld(true); return AQ.grup.localToWorld(AQ.slot[sisi].clone()); };
    return { T, selimut, jer, trayLapak, pasar, AQ, AQB, PN, terpal, LB, LK, MU, bukuU, rakB, tongB, baskom, kratG, telurCium, tigaTelur, RM, slotDunia,
      gantiBuku(mode) { const i = MU.children.indexOf(this.bukuU); const nb = PT.buku(mode); nb.position.copy(this.bukuU.position); nb.rotation.copy(this.bukuU.rotation); MU.remove(this.bukuU); MU.add(nb); this.bukuU = nb; },
      update(t) { pasar.update(t); AQ.update(t); AQB.update(t); RM.update(t); debuG.material.uniforms.t.value = t; sinarG.material.uniforms.t.value = t; } };
  }
  window.SetTelur = { buat };
})();
