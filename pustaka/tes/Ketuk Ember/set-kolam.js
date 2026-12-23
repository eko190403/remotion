/* SET KOLAM "KETUK EMBER" — pekarangan dua kolam + kali + banjir (dipakai Lab_Aset & adegan final). Pasang setelah set-kampung3d.js & rincian3d.js.
   SetKolam.buat(K) -> { T: titik, kolamS, kolamD, air(o), dia(mode), sampah(mode), update(t) }
   Denah (dunia, meter; kamera biasanya dari jalan di +Z menatap -Z):
   - JALAN tanah sepanjang X di z 0 (lebar 3,2). Pagar bambu batas pekarangan di z -2,05 (celah jalan setapak di x ±0,5).
   - KOLAM PAK SARMIN (kiri)  x -4,35..-0,35 · z -7,5..-4,5 · dalam 1,0 · muka air normal -0,28
   - KOLAM DIA (kanan)        x  0,35.. 4,35 · z -7,5..-4,5 · dalam 1,0 (digali: 1,6)
   - PEMATANG x -0,35..0,35 (tanah asli, y 0) + pagar bambu rendah 0,5 m di x 0.
   - KALI sepanjang Z di x 7,0..10,0 (dalam 1,3, muka air normal -0,75), gorong-gorong di bawah jalan.
   - RUMAH Pak Sarmin x -3,8 & rumah Dia x 1,8 (z -12,5). Garis bekas banjir setinggi ±0,6 m di dinding depan.
   air({ kali, banjir, sarmin, dia }): y muka air (null = biarkan). banjir >= 0 -> satu bidang air menutupi seluruh pekarangan (kolam ikut, disembunyikan).
   dia("keruh" | "kering" | "galian"): wujud kolam Dia. sampah("mati" | "banjir" | "kolamSarmin"). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, SK = SetKampung, R = Rincian;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; par.add(o); return o; };
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kanvas = (w, h, fn, srgb, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); if (srgb !== false) t.encoding = T3.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T3.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); return t; };

  // ---------- peta normal riak (bisa diulang mulus): jumlah gelombang sinus berfrekuensi bulat ----------
  function petaRiak(N, gel) {
    const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N), H = new Float32Array(N * N);
    const W = []; for (let k = 0; k < gel; k++) W.push([Math.round((rnd() - 0.5) * 2 * (2 + k)), Math.round((rnd() - 0.5) * 2 * (2 + k)) || 1, rnd() * P * 2, 1 / (1 + k * 0.55)]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0; for (const [fx, fy, f, a] of W) h += a * Math.sin(2 * P * (fx * x + fy * y) / N + f); H[y * N + x] = h; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = H[y * N + ((x + 1) % N)] - H[y * N + ((x - 1 + N) % N)], dy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x], n = new V(-dx * 2.2, -dy * 2.2, 1).normalize(), i = (y * N + x) * 4;
      im.data[i] = (n.x * 0.5 + 0.5) * 255; im.data[i + 1] = (n.y * 0.5 + 0.5) * 255; im.data[i + 2] = (n.z * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; return t;
  }
  const RIAK = petaRiak(256, 9);
  // air: warna keruh, sedikit tembus (lele di bawah permukaan tampak samar), mengkilap (memantulkan langit lewat env)
  const hs2 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function airMat(warna, op, rep, o) {
    o = o || {}; const n = RIAK.clone(); n.needsUpdate = true; n.repeat.set(rep, rep); const ns = o.ns || 0.5;
    const m = new T3.MeshPhysicalMaterial({ color: lin(warna), roughness: o.kasar == null ? 0.3 : o.kasar, metalness: 0, clearcoat: o.kilap == null ? 0.6 : o.kilap, clearcoatRoughness: o.ckasar == null ? 0.34 : o.ckasar, envMapIntensity: o.env == null ? 0.75 : o.env, normalMap: n, normalScale: new T3.Vector2(ns, ns), transparent: true, opacity: op });
    m.userData.riak = n; return m;
  }
  // tanah dinding kolam: cokelat basah, garis lapisan tanah, makin gelap ke bawah
  const txDinding = (rep) => kanvas(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7a5a3a"); gr.addColorStop(0.25, "#5e4228"); gr.addColorStop(1, "#3a2818"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = ["#4a3220", "#6a4a2e", "#2e2014", "#8a6a48"][i % 4]; c.globalAlpha = 0.45; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 1 + rnd() * 2); }
    c.globalAlpha = 0.5; for (let i = 0; i < 14; i++) { c.fillStyle = "#2a1c10"; c.fillRect(rnd() * w, 0, 1 + rnd() * 2, h * (0.3 + rnd() * 0.7)); } c.globalAlpha = 1; }, true, rep);
  const txLumpur = (rep) => kanvas(256, 256, (c, w, h) => { c.fillStyle = "#4a3624"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = ["#3a2a1a", "#5a422c", "#2e2216", "#6a5034"][i % 4]; c.globalAlpha = 0.5; const r = 1 + rnd() * 4; c.beginPath(); c.arc(rnd() * w, rnd() * h, r, 0, P * 2); c.fill(); } c.globalAlpha = 1; }, true, rep);
  // garis bekas banjir: pita lumpur pudar dengan tepi atas tegas
  const txGaris = () => kanvas(2048, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(70,50,30,0)"); gr.addColorStop(0.16, "rgba(58,40,22,0.95)"); gr.addColorStop(0.26, "rgba(96,70,42,0.72)"); gr.addColorStop(1, "rgba(96,70,42,0.55)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(48,32,16,1)"; for (let x = 0; x < w; x += 2) { const y = h * 0.15 + Math.sin(x * 0.012) * 3 + Math.sin(x * 0.05) * 1.5 + rnd() * 2.5; c.fillRect(x, y, 2, 9); } for (let i = 0; i < 160; i++) { c.fillStyle = "rgba(60,42,24,0.3)"; c.fillRect(rnd() * w, h * 0.2, 3, h * (0.15 + rnd() * 0.55)); } }, true);

  // ---------- satu kolam: dinding 4 sisi + dasar + air ----------
  function kolam(par, x0, x1, z0, z1, o) {
    const g = new T3.Group(); par.add(g); const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const dinding = [];
    const sisi = (len, x, z, ry) => { const m = new T3.MeshStandardMaterial({ map: txDinding([len / 1.6, 1]), roughness: 0.7 }), p = mk(new T3.PlaneGeometry(len, 1), m, g, x, -0.5, z, false); p.rotation.y = ry; dinding.push(p); };
    sisi(w, cx, z0, 0); sisi(w, cx, z1, P); sisi(d, x0, cz, P / 2); sisi(d, x1, cz, -P / 2);
    const dasarM = new T3.MeshStandardMaterial({ map: txLumpur([w / 1.2, d / 1.2]), roughness: 0.32 }), dasar = mk(new T3.PlaneGeometry(w, d), dasarM, g, cx, -1, cz, false); dasar.rotation.x = -P / 2;
    // bibir kolam: tanah gundul tipis di tepi (lebih gelap dari rumput)
    const bibirM = mat("#6e5236", 0.9);
    for (const [bw, bd, bx, bz] of [[w + 0.3, 0.15, cx, z0 - 0.075], [w + 0.3, 0.15, cx, z1 + 0.075], [0.15, d, x0 - 0.075, cz], [0.15, d, x1 + 0.075, cz]]) { const b = mk(new T3.PlaneGeometry(bw, bd), bibirM, g, bx, 0.002, bz, false); b.rotation.x = -P / 2; }
    const airM = airMat(o.warna || "#45482a", o.op || 0.84, Math.max(w, d) / 2.2, o.air), air = mk(new T3.PlaneGeometry(w, d), airM, g, cx, -0.28, cz, false); air.rotation.x = -P / 2; air.receiveShadow = false;   // bayangan topi/tokoh di air terbaca sebagai lubang hitam air.renderOrder = 2;
    let dalam = 1;
    const K = { g, air, airM, x0, x1, z0, z1, cx, cz, w, d,
      setDalam(h) { dalam = h; dinding.forEach((p) => { p.scale.y = h; p.position.y = -h / 2; }); dasar.position.y = -h; },
      setAir(y) { air.visible = y != null && y > -dalam + 0.02; if (air.visible) air.position.y = y; },
      setDasar(basah) { dasarM.roughness = basah ? 0.22 : 0.6; dasarM.color.setScalar(basah ? 0.85 : 1); },
      get dalam() { return dalam; }, get airY() { return air.visible ? air.position.y : null; } };
    return K;
  }


  // ---------- GUBUK DIA: bilik anyaman bambu di atas tiang, atap rumbia, teras bale-bale ----------
  const txBilik = () => kanvas(512, 512, (c, w, h) => {   // anyaman bambu diagonal (kepang)
    c.fillStyle = "#c8a868"; c.fillRect(0, 0, w, h); const s = 32;
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const ganjil = ((x + y) / s) % 2;
      const gr = ganjil ? c.createLinearGradient(x, y, x + s, y) : c.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, "#a8864a"); gr.addColorStop(0.5, ganjil ? "#e0c488" : "#d4b676"); gr.addColorStop(1, "#9a7a40");
      c.fillStyle = gr; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.strokeStyle = "rgba(80,56,24,.25)"; c.lineWidth = 1; for (let k = 6; k < s; k += 8) { c.beginPath(); if (ganjil) { c.moveTo(x + 2, y + k); c.lineTo(x + s - 2, y + k); } else { c.moveTo(x + k, y + 2); c.lineTo(x + k, y + s - 2); } c.stroke(); } }
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(70,50,25,${0.04 + rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 40, 4 + rnd() * 30); }
  }, true, [1, 1]);
  const txRumbia = () => kanvas(512, 512, (c, w, h) => {   // atap rumbia: helai daun kering berlapis (baris sejajar bubungan)
    c.fillStyle = "#8a6a3a"; c.fillRect(0, 0, w, h); const baris = 8, bh = h / baris;
    for (let b = 0; b < baris; b++) { for (let i = 0; i < 260; i++) { const x = rnd() * w, y0 = b * bh + rnd() * 6, L = bh * (0.9 + rnd() * 0.5); c.strokeStyle = ["#c8a862", "#b8944e", "#a88442", "#d4b874", "#9a783a"][i % 5]; c.lineWidth = 2 + rnd() * 3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (rnd() - 0.5) * 8, y0 + L); c.stroke(); }
      c.fillStyle = "rgba(50,34,14,.45)"; c.fillRect(0, b * bh, w, 5); }
  }, true, [1, 1]);
  const txJumbai = () => kanvas(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = rnd() * w, L = h * (0.4 + rnd() * 0.6); c.strokeStyle = ["#c8a862", "#b8944e", "#a88442", "#d4b874"][i % 4]; c.lineWidth = 1.5 + rnd() * 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (rnd() - 0.5) * 10, L); c.stroke(); } }, true, [1, 1]);
  const txKain = () => kanvas(256, 512, (c, w, h) => { c.fillStyle = "#2a5a8a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.fillStyle = "#e8c45a"; c.beginPath(); c.arc(x + 32, y + 32, 14, 0, P * 2); c.fill(); c.strokeStyle = "#f4efe2"; c.lineWidth = 3; c.beginPath(); c.arc(x + 32, y + 32, 22, 0, P * 2); c.stroke(); } }, true, [1, 1]);
  function bambu(par, x0, y0, z0, x1, y1, z1, r, m) {   // batang bambu dengan ruas
    const a = new V(x0, y0, z0), b = new V(x1, y1, z1), L = a.distanceTo(b), g = new T3.Group(); par.add(g); g.position.copy(a).add(b).multiplyScalar(0.5);
    g.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
    mk(new T3.CylinderGeometry(r, r * 1.05, L, 10), m, g); const nr = Math.max(1, Math.floor(L / 0.42)); for (let i = 1; i < nr; i++) mk(new T3.TorusGeometry(r * 1.02, r * 0.16, 5, 14), m, g, 0, -L / 2 + (i * L) / nr, 0).rotation.x = P / 2;
    return g;
  }
  function gubuk(par, cx, cz) {
    const g = new T3.Group(); g.position.set(cx, 0, cz); par.add(g);
    const W = 3.2, D = 2.6, yL = 0.42, Hd = 1.95, yT = yL + Hd, mB = mat("#b89a5a", 0.6), mBt = mat("#8a6a3a", 0.7), tb = 0.05;
    const bil = txBilik(), bilM = (rx, ry) => { const t = bil.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); return mat("#ffffff", 0.9, { map: t }); };
    // tiang & lantai panggung
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) bambu(g, sx * (W / 2 - 0.05), 0, sz * (D / 2 - 0.05), sx * (W / 2 - 0.05), sx === 0 ? yL : yT + 0.05, sz * (D / 2 - 0.05), 0.065, mB);
    const lantai = mk(new T3.BoxGeometry(W + 0.1, 0.07, D + 0.1), bilM(3, 2.5), g, 0, yL, 0);
    // teras bale-bale di depan + tangga satu anak
    mk(new T3.BoxGeometry(W + 0.1, 0.07, 0.85), mat("#a8884a", 0.8), g, 0, yL - 0.02, D / 2 + 0.47); for (let i = 0; i < 9; i++) bambu(g, -W / 2 + 0.05 + i * (W / 8), yL + 0.02, D / 2 + 0.06, -W / 2 + 0.05 + i * (W / 8), yL + 0.02, D / 2 + 0.88, 0.028, mB).rotation.z = 0;
    for (const sx of [-1, 1]) bambu(g, sx * (W / 2 + 0.02), 0, D / 2 + 0.86, sx * (W / 2 + 0.02), yL, D / 2 + 0.86, 0.05, mB);
    mk(new T3.BoxGeometry(0.9, 0.06, 0.32), mat("#9a7a44", 0.8), g, -0.75, 0.2, D / 2 + 1.06);
    for (const sx of [-1, 1]) mk(new T3.BoxGeometry(0.06, 0.2, 0.3), mat("#7a5a32", 0.8), g, -0.75 + sx * 0.38, 0.1, D / 2 + 1.06);
    // ruang dalam gelap (terlihat lewat pintu & jendela)
    mk(new T3.BoxGeometry(W - 0.2, Hd - 0.05, D - 0.2), mat("#1e1812", 1, { side: T3.BackSide }), g, 0, yL + Hd / 2, 0, false);
    // dinding bilik: belakang & samping utuh, depan dengan lubang pintu (kiri) & jendela (kanan)
    mk(new T3.BoxGeometry(W, Hd, tb), bilM(3.2, 2), g, 0, yL + Hd / 2, -D / 2);
    for (const sx of [-1, 1]) mk(new T3.BoxGeometry(tb, Hd, D), bilM(2.6, 2), g, sx * W / 2, yL + Hd / 2, 0);
    const zF = D / 2, pX = -0.7, pW = 0.8, pH = 1.68, jX = 0.85, jW = 0.75, jY = 1.5 + yL - 0.42, jH = 0.55;
    const potong = [ // [x0,x1,y0,y1] bagian dinding depan
      [-W / 2, pX - pW / 2, 0, Hd], [pX - pW / 2, pX + pW / 2, pH, Hd], [pX + pW / 2, jX - jW / 2, 0, Hd], [jX + jW / 2, W / 2, 0, Hd],
      [jX - jW / 2, jX + jW / 2, 0, jY - yL - jH / 2], [jX - jW / 2, jX + jW / 2, jY - yL + jH / 2, Hd]];
    for (const [x0, x1, y0, y1] of potong) { const w = x1 - x0, h = y1 - y0; if (w < 0.01 || h < 0.01) continue; mk(new T3.BoxGeometry(w, h, tb), bilM(w, h), g, (x0 + x1) / 2, yL + (y0 + y1) / 2, zF); }
    // rangka bambu di muka depan: ambang atas/bawah, kusen pintu & jendela, jeruji jendela
    bambu(g, -W / 2, yL + 0.04, zF + 0.05, W / 2, yL + 0.04, zF + 0.05, 0.04, mB); bambu(g, -W / 2 - 0.1, yT - 0.03, zF + 0.05, W / 2 + 0.1, yT - 0.03, zF + 0.05, 0.045, mB);
    for (const x of [pX - pW / 2 - 0.03, pX + pW / 2 + 0.03]) bambu(g, x, yL, zF + 0.05, x, yL + pH + 0.05, zF + 0.05, 0.035, mB);
    bambu(g, pX - pW / 2 - 0.08, yL + pH + 0.03, zF + 0.05, pX + pW / 2 + 0.08, yL + pH + 0.03, zF + 0.05, 0.035, mB);
    for (const y of [jY - jH / 2, jY + jH / 2]) bambu(g, jX - jW / 2 - 0.08, y, zF + 0.05, jX + jW / 2 + 0.08, y, zF + 0.05, 0.03, mB);
    for (let i = 0; i < 5; i++) { const x = jX - jW / 2 + (i + 0.5) * (jW / 5); bambu(g, x, jY - jH / 2, zF + 0.02, x, jY + jH / 2, zF + 0.02, 0.016, mBt); }
    // daun jendela anyaman diganjal terbuka ke atas
    const dj = new T3.Group(); dj.position.set(jX, jY + jH / 2 + 0.02, zF + 0.04); dj.rotation.x = -0.75; g.add(dj); mk(new T3.BoxGeometry(jW + 0.1, jH + 0.08, 0.03), bilM(0.85, 0.6), dj, 0, -(jH + 0.08) / 2, 0);
    bambu(g, jX + 0.3, jY - jH / 2, zF + 0.04, jX + 0.3, jY - jH / 2 + 0.55, zF + 0.42, 0.012, mBt);
    // tirai kain di pintu (tersibak ke kiri) + batang
    bambu(g, pX - pW / 2, yL + pH - 0.04, zF + 0.09, pX + pW / 2, yL + pH - 0.04, zF + 0.09, 0.012, mBt);
    const kg = new T3.PlaneGeometry(0.5, pH - 0.1, 8, 8), kp = kg.attributes.position; for (let v = 0; v < kp.count; v++) { const x = kp.getX(v), y = kp.getY(v); kp.setZ(v, Math.sin(x * 22) * 0.025); kp.setX(v, x * (0.55 + 0.45 * (y / (pH - 0.1) + 0.5))); } kg.computeVertexNormals();
    mk(kg, mat("#ffffff", 0.85, { map: txKain(), side: T3.DoubleSide }), g, pX - pW / 2 + 0.24, yL + (pH - 0.1) / 2 - 0.04, zF + 0.1);
    // atap rumbia pelana: dua bidang tebal + jumbai di tepi + bubungan bambu; gunungan bilik
    const k = 0.62, a = W / 2 + 0.5, R = yT + 0.04 + (W / 2) * k, L = a * Math.sqrt(1 + k * k), DD = D + 1.15, ang = Math.atan(k), tR = 0.16;
    const rt = txRumbia(); rt.wrapS = rt.wrapT = T3.RepeatWrapping; rt.repeat.set(L / 1.6, DD / 1.6); rt.rotation = P / 2; rt.center.set(0.5, 0.5);
    const mR = mat("#ffffff", 0.95, { map: rt }), mRb = mat("#6a5028", 0.95), jm = mat("#ffffff", 0.95, { map: txJumbai(), transparent: true, alphaTest: 0.4, side: T3.DoubleSide });
    for (const sx of [-1, 1]) {
      const s = mk(new T3.BoxGeometry(L, tR, DD), [mRb, mRb, mR, mRb, mRb, mRb], g, sx * a / 2, R - k * a / 2 + tR / 2 * Math.cos(ang), 0); s.rotation.z = -sx * ang;
      const j = mk(new T3.PlaneGeometry(DD, 0.2), jm, g, sx * (a + 0.02), R - k * a - 0.04, 0, false); j.rotation.y = sx * P / 2;   // jumbai tepi teritis
      for (const sz of [-1, 1]) { const je = mk(new T3.PlaneGeometry(L, 0.14), jm, g, sx * a / 2, R - k * a / 2 - 0.06, sz * (DD / 2 + 0.005), false); je.rotation.z = -sx * ang; }
    }
    bambu(g, 0, R + tR * 0.9, -DD / 2 - 0.08, 0, R + tR * 0.9, DD / 2 + 0.08, 0.06, mBt);
    const nok = mk(new T3.CylinderGeometry(0.13, 0.13, DD, 10, 1, false, 0, P), mR, g, 0, R + tR * 0.55, 0); nok.rotation.set(P / 2, P / 2, 0);
    const sh = new T3.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, R - yT + 0.02); sh.lineTo(-W / 2, 0);
    const tg = bil.clone(); tg.needsUpdate = true; tg.wrapS = tg.wrapT = T3.RepeatWrapping; tg.repeat.set(1, 1);
    mk(new T3.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }), [mat("#ffffff", 0.9, { map: tg }), mat("#b8985a", 0.9)], g, 0, yT, -D / 2);
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) bambu(g, 0, R, sz * (D / 2 + 0.06), sx * a, R - k * a, sz * (D / 2 + 0.06), 0.035, mB);   // kasau ujung
    // perabot: gentong air, kayu bakar di kolong, sandal jepit di tangga, caping cadangan tergantung
    const gt = Properti.gentong(); gt.position.set(W / 2 + 0.55, 0, D / 2 + 0.3); g.add(gt);
    for (let i = 0; i < 9; i++) { const kb = mk(new T3.CylinderGeometry(0.035, 0.04, 0.9, 7), mat(["#6a4a2a", "#7a5634", "#5a3e22"][i % 3], 0.9), g, 0.3 + (i % 5) * 0.08 - 0.15, 0.06 + Math.floor(i / 5) * 0.07, 0.2 + (i % 2) * 0.05); kb.rotation.z = P / 2; kb.rotation.y = 0.1 * (i % 3); }
    for (const [sx, rz] of [[-0.85, 0.2], [-0.62, -0.15]]) { const sd2 = Properti.sandal({ sisi: sx < -0.7 ? "kiri" : "kanan" }); sd2.position.set(sx, 0.01, D / 2 + 1.35); sd2.rotation.y = rz; g.add(sd2); }
    const cp = new T3.Mesh(new T3.ConeGeometry(0.28, 0.12, 24, 1, true), mat("#d8b870", 0.8, { side: T3.DoubleSide })); cp.position.set(jX + 0.62, jY + 0.05, zF + 0.06); cp.rotation.x = P / 2 - 0.15; cp.castShadow = true; g.add(cp);
    return { grup: g, depan: zF, pintu: new V(cx + pX, yL, cz + zF + 0.5), teras: new V(cx, yL, cz + D / 2 + 0.45) };
  }
  function buat(K) {
    const { scene, v3 } = K, T = {};
    // ---------- kampung dasar: rumah 2 & 3 mundur ke z -12,5 (halaman = dua kolam), rumah 4 jauh ke belakang (kali), pekarangan bersih ----------
    SK.rapi = true;   // mode rapi: rumah, awan, gunung, pohon, semak & pot versi halus
    const J = SK.jalan(scene, v3(0, 0, 0), { bersih: [[-9, 14]], celah: [[-0.55, 0.55], [6.4, 10.6]], rumahZ: [-6.2, -6.2, -12.5, -12.5, -44, -6.2, -6.2], rapi: true, lewati: [3] }), G = J.grup;
    // ganti bidang rumput rata bawaan dengan tanah BERLUBANG (kolam & kali)
    const tanahLama = G.children[0]; tanahLama.visible = false;
    // rumah ke-4 (x 7,4, z −44) persis di sumbu kali -> geser ke tepi kanan kali, menghadap kali; kali kini menerus ke cakrawala
    G.children.forEach((c) => { if (c.isGroup && c.children.length > 20 && Math.abs(c.position.x - 7.4) < 0.6 && Math.abs(c.position.z + 44) < 0.6) { c.position.x = 15.5; c.position.z = -40; c.rotation.y = -P / 2; } });
    G.traverse((o) => { if (o.isMesh && o.geometry.type === "CircleGeometry" && o.geometry.parameters.radius > 200) o.visible = false; });   // lingkaran rumput latarJauh (r 260) juga menutup lubang
    const tx = tanahLama.material.map.clone(); tx.needsUpdate = true; tx.repeat.set(0.2, 0.2);
    const HOLE = { sarmin: [-4.35, -0.35, -7.5, -4.5], dia: [0.35, 4.35, -7.5, -4.5], kali: [7.0, 10.0, -170, -1.62], kali2: [7.0, 10.0, 1.62, 18] };
    const sh = new T3.Shape(); sh.moveTo(-250, -250); sh.lineTo(250, -250); sh.lineTo(250, 250); sh.lineTo(-250, 250); sh.lineTo(-250, -250);
    for (const [x0, x1, z0, z1] of Object.values(HOLE)) { const h = new T3.Path(); h.moveTo(x0, -z1); h.lineTo(x1, -z1); h.lineTo(x1, -z0); h.lineTo(x0, -z0); h.lineTo(x0, -z1); sh.holes.push(h); }
    const tanah = mk(new T3.ShapeGeometry(sh), new T3.MeshStandardMaterial({ map: tx, roughness: 0.95 }), G, 0, -0.01, 0, false); tanah.rotation.x = -P / 2;

    // ---------- dua kolam ----------
    const kolamS = kolam(G, ...HOLE.sarmin, { warna: "#40442a" }), kolamD = kolam(G, ...HOLE.dia, { warna: "#43462b" });
    T.kolamS = v3(kolamS.cx, 0, kolamS.cz); T.kolamD = v3(kolamD.cx, 0, kolamD.cz);
    T.pojokS = v3(-1.15, 0, -5.2);           // pojok kolam Pak Sarmin paling dekat pematang = tempat lele ngumpul; Dia jongkok di pematang x≈-0,2
    T.pematang = v3(0, 0, -6.0); T.airNormal = -0.28;

    // pagar bambu rendah di pematang (ujungnya menyembul saat banjir)
    const bm = mat("#c8a65a", 0.7); for (let z = -7.4; z <= -4.55; z += 0.24) mk(new T3.CylinderGeometry(0.022, 0.025, 0.52 + (rnd() - 0.5) * 0.06, 6), bm, G, 0, 0.26, z);
    for (const y of [0.16, 0.4]) mk(new T3.CylinderGeometry(0.018, 0.018, 2.9, 6), bm, G, 0.03, y, -5.98).rotation.x = P / 2;

    // ---------- kali + gorong-gorong ----------
    const kali = kolam(G, 7.0, 10.0, -170, 18, { warna: "#3e3422", air: { kasar: 0.04, kilap: 1, env: 1.25, ns: 0.9, ckasar: 0.1 } }); kali.setDalam(1.3); kali.setAir(-0.75); kali.airM.userData.riak.repeat.set(1.5, 24 * 188 / 56);
    const beton = mat("#9a968c", 0.85); mk(new T3.BoxGeometry(3.4, 1.35, 3.24), beton, G, 8.5, -0.68, 0); for (const z of [-1.7, 1.7]) mk(new T3.BoxGeometry(3.6, 0.32, 0.16), beton, G, 8.5, 0.16, z);
    for (const z of [-1.63, 1.63]) mk(new T3.PlaneGeometry(2.2, 0.75), mat("#141210", 1), G, 8.5, -0.85, z * 1.0 + Math.sign(z) * 0.001, false).rotation.y = z < 0 ? P : 0;   // mulut gorong-gorong gelap

    const lampuKali = SuasanaWaktu.lampu(scene, v3(10.6, 2.6, -2.2), { warna: "#ffd08a", kuat: 2.4, jarak: 14 }); const tiangKali = Properti.lampuTiang(); tiangKali.position.set(10.6, 0, -2.4); G.add(tiangKali);
    // ---------- rumput: tepi kolam, tepi kali, sebaran pekarangan ----------
    const tit = [];
    const tepi = (x0, x1, z0, z1, jarak) => { for (let x = x0; x <= x1; x += 0.22) { tit.push([x + (rnd() - 0.5) * 0.1, z0 - jarak - rnd() * 0.25, 0.8 + rnd() * 0.6]); tit.push([x + (rnd() - 0.5) * 0.1, z1 + jarak + rnd() * 0.25, 0.8 + rnd() * 0.6]); } for (let z = z0; z <= z1; z += 0.22) { tit.push([x0 - jarak - rnd() * 0.25, z, 0.8 + rnd() * 0.6]); tit.push([x1 + jarak + rnd() * 0.25, z, 0.8 + rnd() * 0.6]); } };
    tepi(-4.35, -0.75, -7.5, -4.5, 0.22); tepi(0.75, 4.35, -7.5, -4.5, 0.22);
    for (let z = -30; z <= 14; z += 0.3) { if (Math.abs(z) < 2) continue; tit.push([7.0 - 0.25 - rnd() * 0.5, z, 1 + rnd() * 0.7]); tit.push([10.0 + 0.25 + rnd() * 0.5, z, 1 + rnd() * 0.7]); }
    for (let i = 0; i < 900; i++) { const x = -9 + rnd() * 22, z = -11 + rnd() * 8.6; const diKolam = (z > -7.9 && z < -4.1 && x > -4.7 && x < 4.7), diKali = x > 6.6 && x < 10.4, diJalan = z > -2.3; if (!diKolam && !diKali && !diJalan && Math.abs(x) > 0.4) tit.push([x, z, 0.7 + rnd() * 0.7]); }
    // tempat Dia biasa jongkok memberi makan (pojok depan kolam Pak Sarmin): tanah gundul bekas diinjak, tanpa rumput
    T.tempatDia = v3(-0.62, 0, -3.85);
    T.tempatDia2 = v3(1.55, 0, -3.85); T.tempatDia3 = v3(1.6, 0, -7.85);   // tempat Dia jongkok/berdiri di kolamnya sendiri (setelah banjir) & bibir seberang
    const TANAH = [T.tempatDia, T.tempatDia2, T.tempatDia3];
    for (let i = tit.length - 1; i >= 0; i--) if (TANAH.some((q) => Math.hypot(tit[i][0] - q.x, tit[i][1] - q.z) < 0.62)) tit.splice(i, 1);
    { const tx = kanvas(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(118,90,58,0.85)"); g.addColorStop(0.55, "rgba(118,90,58,0.6)"); g.addColorStop(1, "rgba(118,90,58,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 700; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w * 0.42; c.fillStyle = Math.random() < 0.5 ? "rgba(90,66,40,0.35)" : "rgba(150,120,80,0.3)"; c.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 3, 3); } });
      const mt = new T3.MeshStandardMaterial({ map: tx, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 });
      TANAH.forEach((q, j) => { const tg = mk(new T3.PlaneGeometry(0.95, 0.8), mt, G, q.x, 0.004, q.z + (j === 2 ? 0.1 : -0.1), false); tg.rotation.x = -P / 2; tg.rotation.z = j * 1.3; tg.userData.tanpaTinta = true; }); }
    const RUMPUT = R.rumput(G, tit, { n: 6, tinggi: 0.3, sebar: 0.14 });

    // ---------- gubuk Dia (menggantikan rumah ke-3) + karung pelet di teras Pak Sarmin ----------
    const GB = gubuk(G, 1.8, -11.6); T.gubuk = GB.teras; T.pintuGubuk = GB.pintu;
    const karungS = PropLele.karung(), karungB = PropLele.karung({ buka: true });
    karungS.position.set(-1.95, 0.36, -9.75); karungS.rotation.y = -0.25; G.add(karungS); karungB.position.set(-2.45, 0.36, -9.95); karungB.rotation.y = 0.2; G.add(karungB);
    const ciduk = PropLele.emberPelet({ isi: 0.6 }); ciduk.scale.setScalar(0.7); ciduk.position.set(-2.05, 0.36, -9.3); G.add(ciduk);
    T.karung = v3(-2.2, 0.36, -9.5);
    // ---------- garis bekas banjir di dinding depan rumah 2 & 3 (petunjuk diam) ----------
    const gm = new T3.MeshStandardMaterial({ map: txGaris(), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 });
    mk(new T3.PlaneGeometry(4.58, 0.6), gm, G, -3.8, 0.66, -12.5 + 2.25 + 0.012, false);   // dinding depan rumah Pak Sarmin di atas lantai teras (y 0,36)
    mk(new T3.PlaneGeometry(3.1, 0.5), gm, G, 1.8, 0.7, -11.6 + 1.3 + 0.04, false);   // bilik depan gubuk Dia
    for (const x of [-5.6, -2.0, 4.0]) mk(new T3.PlaneGeometry(0.4, 0.55), gm, G, x, 0.42, -2.03, false);   // juga di beberapa tiang/pagar depan

    // ---------- tumpukan tanah galian + cangkul (tampil di wujud "galian") ----------
    const galian = new T3.Group(); G.add(galian); const tg = mat("#6a4a2c", 0.95, { flatShading: true });
    [[4.95, -6.6, 0.55], [5.05, -5.7, 0.45], [4.85, -5.0, 0.35]].forEach(([x, z, r]) => { const b = mk(new T3.IcosahedronGeometry(r, 1), tg, galian, x, 0, z); b.scale.set(1.2, 0.55, 1.0); });
    const cg = Properti.cangkul(); cg.position.set(5.25, 0.32, -6.1); cg.rotation.set(0.25, 0.4, -0.35); galian.add(cg); galian.visible = false;
    // genangan kecil di dasar kolam kering
    const gen = new T3.Group(); G.add(gen); gen.visible = false; const gm2 = airMat("#4e4a30", 0.92, 1.5);
    [[1.4, -6.6, 0.5], [3.2, -5.2, 0.38], [2.4, -5.9, 0.3]].forEach(([x, z, r]) => { const c = mk(new T3.CircleGeometry(r, 20), gm2, gen, x, -0.985, z, false); c.rotation.x = -P / 2; c.scale.y = 0.65; });

    // ---------- BANJIR: satu bidang air cokelat menutupi pekarangan ----------
    const banjirM = airMat("#6e5232", 0.93, 26, { kasar: 0.04, kilap: 1, env: 1.7, ns: 1.0, ckasar: 0.06 }), banjir = mk(new T3.PlaneGeometry(80, 60), banjirM, G, 0, 0.1, -10, false); banjir.rotation.x = -P / 2; banjir.renderOrder = 3; banjir.visible = false;

    // ---------- sampah mengambang: botol, sandal, kresek, daun pisang, ranting ----------
    const SAMPAH = []; const tambah = (o) => { G.add(o); SAMPAH.push({ o, ph: rnd() * 6, sp: 0.6 + rnd() * 0.6, x0: -6 + rnd() * 16, z0: -9 + rnd() * 6, r: rnd() * 6 }); };
    for (let i = 0; i < 6; i++) { const b = new T3.Group(); mk(new T3.CylinderGeometry(0.035, 0.035, 0.2, 10), new T3.MeshPhysicalMaterial({ color: lin(["#d8eef0", "#9ad0a0", "#e8e0c8"][i % 3]), roughness: 0.15, transparent: true, opacity: 0.8 }), b, 0, 0, 0).rotation.z = P / 2; tambah(b); }
    for (let i = 0; i < 3; i++) { const s = new T3.Group(); mk(new T3.BoxGeometry(0.1, 0.02, 0.24), mat(["#2a6ad8", "#e83a3a", "#1a1a1e"][i]), s); tambah(s); }
    for (let i = 0; i < 4; i++) { const k = new T3.Group(); const m = mk(new T3.SphereGeometry(0.09, 10, 8), mat(["#f2f2ee", "#e83a3a", "#2a2a2e", "#f2f2ee"][i], 0.6), k); m.scale.y = 0.35; tambah(k); }
    for (let i = 0; i < 5; i++) { const d = new T3.Group(); const m = mk(new T3.PlaneGeometry(0.16, 0.55), mat(["#4a8a34", "#8a9a3a", "#6a5a2a"][i % 3], 0.8, { side: T3.DoubleSide }), d); m.rotation.x = -P / 2; tambah(d); }
    for (let i = 0; i < 5; i++) { const r = new T3.Group(); mk(new T3.CylinderGeometry(0.012, 0.016, 0.5 + rnd() * 0.4, 5), mat("#5a4028"), r).rotation.z = P / 2; tambah(r); }
    let modeSampah = "mati";

    // ---------- buih: garis busa putih tipis mengalir (kali ke +Z, banjir ke -X) — penanda "ini air yang mengalir" ----------
    const txBuih = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d");
      for (let k = 0; k < 18; k++) { const yy = 20 + k * 12, r = 6 + 10 * Math.sin((k / 17) * Math.PI), gr = x.createRadialGradient(32, yy, 0, 32, yy, r);
        gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 256); }
      const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding; return tx; })();
    const NB = 140, buihM = new T3.MeshBasicMaterial({ color: 0xece6d4, map: txBuih, transparent: true, opacity: 0.38, depthWrite: false });
    const gB = new T3.PlaneGeometry(1, 1); gB.rotateX(-P / 2);
    const BUIH = new T3.InstancedMesh(gB, buihM, NB); BUIH.frustumCulled = false; BUIH.renderOrder = 5; BUIH.userData.tanpaTinta = true; G.add(BUIH);
    const DB = new T3.Object3D();
    function buih(t) {
      for (let i = 0; i < NB; i++) {
        const a = hs2(i * 3.1), b = hs2(i * 5.7 + 1), c = hs2(i * 2.3 + 4); let ok = true;
        if (banjirY != null) {   // banjir: hanyut ke -X di seluruh pekarangan
          const x = 9 - ((t * (0.35 + 0.3 * a) + b * 26) % 26), z = -13 + c * 13 + Math.sin(t * 0.4 + i) * 0.3;
          DB.position.set(x, banjirY + 0.006, z); DB.rotation.set(0, P / 2 + (a - 0.5) * 0.5, 0); DB.scale.set(0.12 + 0.18 * a, 1, 0.7 + 1.6 * b);
        } else if (i < 80 && kali.airY != null) {   // kali: mengalir ke +Z
          const z = -30 + ((t * (0.9 + 0.6 * a) + b * 46) % 46), x = 7.25 + c * 2.5 + Math.sin(t * 0.7 + i) * 0.08;
          DB.position.set(x, kali.airY + 0.006, z); DB.rotation.set(0, (a - 0.5) * 0.3, 0); DB.scale.set(0.1 + 0.14 * a, 1, 0.9 + 2.0 * b);
        } else ok = false;
        if (!ok) { DB.position.set(0, -50, 0); DB.scale.setScalar(0.0001); }
        DB.updateMatrix(); BUIH.setMatrixAt(i, DB.matrix);
      }
      BUIH.instanceMatrix.needsUpdate = true;
    }

    let tNow = 0, kaliY = -0.75, banjirY = null;
    // bersihKali(): sembunyikan pohon/semak/tiang yang berdiri DI DALAM alur kali (kali menerus ke cakrawala, z −20 … −172). Panggil setelah semua set dipasang.
    const bersihKali = () => { scene.updateMatrixWorld(true); const bb = new T3.Box3(), c = new T3.Vector3(), m = new T3.Matrix4(), q = new T3.Vector3(), nol = new T3.Matrix4().makeScale(0, 0, 0); let n = 0;
      const dalam = (x, z) => x > 6.75 && x < 10.25 && z < -12 && z > -175;
      scene.traverse((o) => { if (!o.isMesh || !o.visible) return;
        if (o.isInstancedMesh) { let ub = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); q.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (dalam(q.x, q.z) && q.y > -0.5) { o.setMatrixAt(i, nol); ub = true; n++; } } if (ub) o.instanceMatrix.needsUpdate = true; return; }
        bb.setFromObject(o); bb.getCenter(c); const sz = bb.getSize(q); if (sz.x > 14 || sz.z > 14) return;
        if (dalam(c.x, c.z) && bb.max.y > 0.35 && bb.min.y > -0.6) { o.visible = false; n++; } });
      return n; };
    const S = {
      bersihKali,
      grup: G, T, kolamS, kolamD, kali, banjir, galian,
      // muka air (null = tidak diubah). banjir: angka >= 0 -> banjir menutupi semuanya; null/negatif -> tidak ada banjir
      air(o) {
        if ("kali" in o && o.kali != null) { kaliY = o.kali; kali.setAir(Math.min(kaliY, -0.01)); }
        if ("banjir" in o) banjirY = o.banjir != null && o.banjir > 0.004 ? o.banjir : null;
        banjir.visible = banjirY != null; if (banjirY != null) banjir.position.y = banjirY; RUMPUT.visible = banjirY == null || banjirY < 0.12;   // rumput tenggelam: air terbaca sebagai air, bukan lapangan
        if (o.sarmin !== undefined) kolamS.setAir(o.sarmin); if (o.dia !== undefined) kolamD.setAir(o.dia);
        if (banjirY != null) { kolamS.air.visible = kolamD.air.visible = kali.air.visible = false; }
      },
      // wujud kolam Dia
      dia(mode) {
        galian.visible = mode === "galian"; gen.visible = mode === "kering" || mode === "galian";
        kolamD.setDalam(mode === "galian" ? 1.6 : 1.0); gen.position.y = mode === "galian" ? -0.6 : 0; kolamD.setDasar(mode !== "keruh");
        if (mode === "keruh") kolamD.setAir(T.airNormal); else kolamD.setAir(null);
      },
      sampah(mode) { modeSampah = mode; },
      get banjirY() { return banjirY; },
      update(t) {
        tNow = t; J.update(t);
        // riak bergerak: kolam pelan, kali mengalir (sumbu Z), banjir hanyut ke -X (dari kali)
        for (const k of [kolamS, kolamD]) { const n = k.airM.userData.riak; n.offset.set(t * 0.012, t * 0.008); }
        kali.airM.userData.riak.offset.set(0, -t * 0.35); banjirM.userData.riak.offset.set(t * 0.06, t * 0.01);
        gm2.userData.riak.offset.set(t * 0.01, 0); buih(t);
        // sampah
        SAMPAH.forEach((s, i) => {
          const o = s.o; o.visible = modeSampah !== "mati"; if (!o.visible) return;
          if (modeSampah === "banjir" && banjirY != null) { const x = s.x0 - ((t * 0.18 * s.sp + s.r) % 16), z = s.z0 + Math.sin(t * 0.3 + s.ph) * 0.4; o.position.set(x < -9 ? x + 16 : x, banjirY + 0.012 + Math.sin(t * 2 + s.ph) * 0.006, z); o.rotation.y = s.ph + t * 0.15 * s.sp; }
          else if (modeSampah === "kolamSarmin" && i % 3 === 0) { const y = kolamS.airY; if (y == null) { o.visible = false; return; } o.position.set(kolamS.x0 + 0.3 + ((s.x0 + 6) / 16) * (kolamS.w - 0.6), y + 0.01 + Math.sin(t * 1.4 + s.ph) * 0.004, kolamS.z0 + 0.3 + ((s.z0 + 9) / 6) * (kolamS.d - 0.6)); o.rotation.y = s.ph + Math.sin(t * 0.2) * 0.2; }
          else o.visible = false;
        });
      }
    };
    S.dia("keruh"); S.air({ kali: -0.75, banjir: null, sarmin: T.airNormal });
    return S;
  }
  window.SetKolam = { buat, airMat, petaRiak };
})();
