/* SET "POHON DIKULITI" (23 Des 2026) — SetPohon.buat(K) -> { grup, pohon[30], utama, mati[4], atur(q | (i)=>q), gubuk, jemuran, tumpuk, ember, lapak, lapakKering, pikap, rumah, pohonRumah, pasar, motor[], lampuGubuk(k), lampuPasar(k), penjelas, T, update }
   Kamera utama dari +Z. Satuan meter.
   KEBUN GALIH: 3 baris × 10 pohon kelengkeng (jarak 5 m), x −20..25, baris z 0 / −6 / −12. Pohon utama = baris depan i 4 (x 0, z 0).
     MATI[] = 4 pohon pertama yang dikerat pakai pisau (baris depan i 2, 3 dan baris 2 i 2, 3; x −10, −5) — dekat gubuk. atur() mengatur semua; matikan dengan atur((i) => S.mati.includes(i) ? {...} : {...}).
   GUBUK KEBUN x −26, z 1, menghadap +Z (lantai bambu panggung 3 × 2,4, y 0,45; dinding anyaman belakang z −0,2 & kiri x −27,5; depan & kanan terbuka). Bale = lantai. Bohlam di bawah atap (lampuGubuk).
     TUMPUKAN buangan di belakang gubuk: alas semen x −26,4, z −2,4 (T.tumpuk). JEMURAN terpal di kanan gubuk x −22,4, z 4,2 (T.jemur). Ember lumpur dekat pohon utama (x 1,0, z 1,2).
   JALAN tanah z 7,4 (lebar 2,6, sumbu X). Pikap Bang Togar x 9, z 8,4. Papan "KEBUN KELENGKENG" x −2,4, z 6,0.
   RUMAH PAK HARSO x 12, z 18, seberang jalan kebun (teras menghadap −Z ke jalan) + pohon kelengkeng belakang rumah x 8,4, z 22 (rumah membentang x 12..18 karena ry P) (T.pohonRumah).
   PASAR (SetKampung.pasar) asal x −60, z 0. LAPAK GALIH x −42, z 0,6 menghadap +Z (ujung timur pasar, lorong lapang; penjual z −0,1, pembeli z 1,7). PARKIR motor x −38..−34, z 3,6; tiang lampu (lampuPasar) — Galih jaga parkir T.parkir.
   DUNIA PENJELAS z 120: lantai krem + latar lengkung; x-ray batang di (0, 0, 120). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PP = PropPohon;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 6173; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const tulisan = (teks, bg, fg, w, h, sub) => kv(w || 1024, h || 256, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = H * (sub ? 0.42 : 0.56); do c.font = `900 ${uk}px Arial`; while (c.measureText(teks).width > W * 0.9 && (uk -= 4) > 10); c.fillText(teks, W / 2, H * (sub ? 0.38 : 0.5)); if (sub) { c.font = `700 ${H * 0.24}px Arial`; c.fillText(sub, W / 2, H * 0.78); } });
  const MATI = [2, 3, 12, 13];

  function gubukKebun(par, x, z) {
    const g = grup(par, x, 0, z), bb = mat("#c8a65a", 0.7), bbG = mat("#9a7a3a", 0.8), any = new T3.MeshStandardMaterial({ map: kv(256, 256, (c, w, h) => { c.fillStyle = "#c8a868"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let xx = 0; xx < w; xx += 32) { c.fillStyle = ((xx + y) / 16) % 4 < 2 ? "#dcc080" : "#a88a4a"; c.fillRect(xx + ((y / 16) % 2) * 16, y, 28, 13); } }, 3, 2), roughness: 0.9, side: T3.DoubleSide });
    const W = 3, D = 2.4, Y = 0.45;
    for (const [tx, tz] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) mk(new T3.CylinderGeometry(0.06, 0.07, 2.6, 8), bbG, g, tx, 1.3, tz);
    for (let i = 0; i < 22; i++) mk(new T3.CylinderGeometry(0.06, 0.06, W, 8), bb, g, 0, Y, -D / 2 + 0.06 + i * (D - 0.12) / 21).rotation.z = P / 2;   // lantai bilah bambu
    mk(new T3.BoxGeometry(W, 2.0, 0.03), any, g, 0, Y + 1.0, -D / 2 - 0.02); mk(new T3.BoxGeometry(0.03, 2.0, D), any, g, -W / 2 - 0.02, Y + 1.0, 0);
    const mA = new T3.MeshStandardMaterial({ map: kv(256, 256, (c, w, h) => { c.fillStyle = "#7a6034"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(40,28,10,.5)"; for (let i = 0; i < 260; i++) { const xx = rnd() * w; c.lineWidth = 1 + rnd() * 2; c.beginPath(); c.moveTo(xx, rnd() * h); c.lineTo(xx + (rnd() - 0.5) * 6, rnd() * h); c.stroke(); } }, 2, 2), roughness: 1, side: T3.DoubleSide });
    for (const s of [-1, 1]) { const a = mk(new T3.PlaneGeometry(W + 0.8, D / 2 + 0.7), mA, g, 0, 2.75, s * (D / 4 + 0.15)); a.rotation.x = -P / 2 + s * 0.5; }   // atap rumbia pelana
    mk(new T3.CylinderGeometry(0.05, 0.05, W + 0.8, 8), bbG, g, 0, 3.0, 0).rotation.z = P / 2;
    // isi: tikar, kendi, cangkul, gantungan baju
    mk(new T3.BoxGeometry(1.6, 0.01, 1.0), mat("#d8b878", 0.95), g, -0.5, Y + 0.07, -0.4);
    if (Properti.cangkul) { const c = Properti.cangkul(); c.position.set(W / 2 + 0.25, 0.02, -0.4); c.rotation.set(0, 0.3, P / 2 - 0.25); g.add(c); }
    const bohlam = mk(new T3.SphereGeometry(0.06, 12, 10), new T3.MeshStandardMaterial({ color: lin("#fff4d0"), emissive: lin("#ffd890"), emissiveIntensity: 0 }), g, 0.3, 2.45, 0.2, false); bohlam.userData.tanpaTinta = true;
    const L = new T3.PointLight(new T3.Color("#ffcf8a"), 0, 9, 1.8); L.position.set(0.3, 2.35, 0.4); g.add(L);
    return { grup: g, lampu: (k) => { L.intensity = 2.2 * k; bohlam.material.emissiveIntensity = 2.5 * k; }, lantaiY: Y + 0.06 };
  }

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; c.far = 50; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 99, rumah: [] }); G.children[0].children.slice().forEach((o) => { if (o.isGroup && o.position.lengthSq() < 1) return; if (o.position.z > 9 && Math.abs(o.position.x) < 30) G.children[0].remove(o); });
    const datar = (w, d, m, x, y, z, par) => { const o = mk(new T3.PlaneGeometry(w, d), m, par || G, x, y, z, false); o.rotation.x = -P / 2; return o; };
    datar(200, 120, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#78ac4e", ["#6a9e42", "#8abc5c", "#5c9038", "#98c86a"], 2600, 6), 46, 28), roughness: 0.96 }), -20, 0, -10).name = "tanah";
    // ---------- KEBUN ----------
    const mT = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#a87a4c", ["#976a3e", "#ba8c5c", "#86592f", "#c79c6c"], 2400, 6), 3, 3), roughness: 0.97 });
    const piring = (x, z, r) => { const o = mk(new T3.CircleGeometry(r, 36), mT, G, x, 0.012, z, false); o.rotation.x = -P / 2; };
    const pohon = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const x = -20 + i * 5 + (r % 2) * 0.6 + (rnd() - 0.5) * 0.4, z = -6 * r + (rnd() - 0.5) * 0.4, utama = !r && i === 4;
      const p = PP.pohon(r === 0 ? { seed: 31 + i * 13 } : { seed: 31 + i * 13 + r * 97, nDompol: 18, daun: 3000 }); p.position.set(utama ? 0 : x, 0, utama ? 0 : z); p.scale.setScalar(utama ? 1 : 0.92 + rnd() * 0.16); p.rotation.y = utama ? 0 : rnd() * 6; G.add(p); pohon.push(p); piring(p.position.x, p.position.z, 1.6); }
    const atur = (q) => pohon.forEach((p, i) => p.userData.set(typeof q === "function" ? q(i) : q));
    datar(200, 2.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, (c, w, h) => { bintik("#c49c68", ["#b48a56", "#d4ae7c", "#a47a48", "#dcc096"], 2600, 5)(c, w, h); c.globalAlpha = 0.35; c.fillStyle = "#8f683c"; for (const y of [0.3, 0.7]) c.fillRect(0, h * (y - 0.06), w, h * 0.12); c.globalAlpha = 1; }, 24, 1), roughness: 0.95 }), -20, 0.015, 7.4);
    { const pp = grup(G, -2.4, 0, 6.0); mk(new T3.CylinderGeometry(0.04, 0.04, 1.5, 8), mat("#7a5a3a"), pp, 0, 0.75, 0); mk(new T3.PlaneGeometry(1.2, 0.5), new T3.MeshStandardMaterial({ map: tulisan("KEBUN KELENGKENG", "#f6eed8", "#7a3a14", 1024, 440, "warisan Mbah Karto"), roughness: 0.8 }), pp, 0, 1.4, 0.05); }
    const ember = PP.emberLumpur(); ember.position.set(1.0, 0, 1.2); G.add(ember);
    const pikap = PropHujan.pikap({ warna: "#d8d4c8" }); pikap.position.set(9, 0, 8.4); G.add(pikap);
    // ---------- GUBUK + TUMPUKAN + JEMURAN ----------
    const gubuk = gubukKebun(G, -26, 1);
    { const al = mk(new T3.BoxGeometry(1.6, 0.06, 1.2), mat("#a8a49a", 0.95), G, -26.4, 0.03, -2.4); al.receiveShadow = true; }
    const tumpuk = PP.tumpuk({ keriput: 1, n: 1500, jari: 0.42, tinggi: 0.17 }); tumpuk.position.set(-26.4, 0.06, -2.4); G.add(tumpuk);
    const jemuran = PP.jemuran({ kering: 0, w: 2.0, l: 1.4, n: 3000 }); jemuran.position.set(-22.4, 0, 4.2); jemuran.visible = false; G.add(jemuran);
    const jemuranKering = PP.jemuran({ kering: 1, w: 2.0, l: 1.4, n: 3400, seed: 29 }); jemuranKering.position.set(-22.4, 0, 4.2); jemuranKering.visible = false; G.add(jemuranKering);
    // ---------- RUMAH PAK HARSO ----------
    const rumah = SetKampung.rumahKampung(G, 12, 18, P, ["#f2e2b0", "#e6d09a"], { atap: "#a8442a", kanopi: "#3a7a5a", rapi: true });
    const pohonRumah = PP.pohon({ seed: 77 }); pohonRumah.position.set(8.4, 0, 22.0); G.add(pohonRumah); piring(8.4, 22.0, 1.6);
    SetKampung.rumahKampung(G, 42, 10, P + 0.1, ["#a8d4e8", "#94c2d8"], { atap: "#8a3a2a", kanopi: "#d8803a", rapi: true }); SetKampung.rumahKampung(G, 27, 19, P - 0.06, ["#f0c0b0", "#e0ac9c"], { atap: "#7a3a2a", kanopi: "#3a8ac8", rapi: true });
    Rincian.jemuran(G, 20.6, 15.0, P - 0.2);
    // ---------- PASAR + LAPAK + PARKIR ----------
    const pasar = SetKampung.pasar(scene, new V(-60, 0, 0), { latar: false });
    const lapak = PP.lapak({ kecil: true }); lapak.position.set(-42, 0, 0.6); G.add(lapak);
    const lapakKering = PP.lapak({ mode: "kering", teks: "KELENGKENG KERING", sub: "70rb / kg" }); lapakKering.position.set(-42, 0, 0.6); lapakKering.visible = false; G.add(lapakKering);
    const motor = []; for (let i = 0; i < 5; i++) { const m = Properti.motorMatic({ warna: ["#c8202a", "#1a1a1e", "#2a5aa8", "#f2f0ea", "#3a3a40"][i] }); m.position.set(-38 + i * 1.0, 0, 3.6); m.rotation.y = P / 2 + 0.2; G.add(m); motor.push(m); }
    const lampuP = []; for (const x of [-39.4, -32.6]) { const tg = grup(G, x, 0, 4.8); mk(new T3.CylinderGeometry(0.05, 0.06, 3.4, 8), mat("#5a5a60", 0.5, { metalness: 0.4 }), tg, 0, 1.7, 0); mk(new T3.BoxGeometry(0.6, 0.05, 0.05), mat("#5a5a60", 0.5), tg, 0.25, 3.35, 0);
      const b = mk(new T3.SphereGeometry(0.09, 12, 10), new T3.MeshStandardMaterial({ color: lin("#fff4d0"), emissive: lin("#ffe0a0"), emissiveIntensity: 0 }), tg, 0.5, 3.25, 0, false); b.userData.tanpaTinta = true; const L = new T3.PointLight(new T3.Color("#ffd8a0"), 0, 14, 1.6); L.position.set(0.5, 3.1, 0); tg.add(L); lampuP.push([L, b]); }
    // ---------- PELENGKAP ----------
    const bebas = (x, z) => !(x > -30 && x < 28 && z > -16 && z < 9.5) && !(x > 4 && x < 32 && z > 11 && z < 28) && !(x > 36 && x < 48 && z > 4 && z < 16) && !(z > 5.5 && z < 9.5) && !(x > -72 && x < -30 && z > -14 && z < 10);
    let n = 0; for (let i = 0; i < 900 && n < 60; i++) { const x = -70 + rnd() * 130, z = -46 + rnd() * 78; if (!bebas(x, z)) continue; n++; SetKampung.pohonRapi(G, x, z, 3.2 + rnd() * 2.6, 0.95 + rnd() * 0.5); }
    n = 0; for (let i = 0; i < 900 && n < 50; i++) { const x = -45 + rnd() * 90, z = -30 + rnd() * 50; if (!bebas(x, z)) continue; n++; SetKampung.semakRapi(G, x, z, 0.8 + rnd() * 0.9); }
    Rincian.batu(G, [[-12.6, 5.8, 1], [9.4, 5.2, 1.2], [18.6, 5.9, 1.1], [-17, 5.0, 1.0]]);
    // ---------- DUNIA PENJELAS (z 120) ----------
    const pjG = grup(G, 0, 0, 120), penjelas = PP.penjelas(); pjG.add(penjelas.grup);
    datar(40, 30, new T3.MeshStandardMaterial({ color: lin("#f2e6c4"), roughness: 0.95 }), 0, 0.01, 0, pjG);
    { const lt = mk(new T3.CylinderGeometry(14, 14, 14, 48, 1, true, P * 0.5, P), new T3.MeshBasicMaterial({ map: kv(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#9ad0f0"); g.addColorStop(0.7, "#f8eac8"); g.addColorStop(1, "#f2e2b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); }), side: T3.BackSide }), pjG, 0, 7, 0, false); lt.userData.tanpaTinta = true; }
    G.updateMatrixWorld(true);
    return { grup: G, pohon, utama: pohon[4], mati: MATI.map((i) => pohon[i]), MATI, atur, gubuk, jemuran, jemuranKering, tumpuk, ember, lapak, lapakKering, pikap, rumah, pohonRumah, pasar, motor, penjelas,
      lampuGubuk: gubuk.lampu, lampuPasar: (k) => lampuP.forEach(([L, b]) => { L.intensity = 2.4 * k; b.material.emissiveIntensity = 2.6 * k; }),
      T: { utama: new V(0, 0, 0), ember: new V(1.0, 0, 1.2), gubuk: new V(-26, 0, 1), lantaiGubuk: new V(-26, gubuk.lantaiY, 1), tumpuk: new V(-26.4, 0.06, -2.4), jemur: new V(-22.4, 0, 4.2), jalan: new V(0, 0, 7.4), pikap: new V(9, 0, 8.4),
        rumah: new V(12, 0, 15.8), pohonRumah: new V(8.4, 0, 22.0), pasar: new V(-60, 0, -4), lapak: new V(-42, 0, 0.6), penjual: new V(-42, 0, -0.1), pembeli: new V(-42, 0, 1.7), parkir: new V(-36, 0, 4.8), penjelas: new V(0, 0, 120) }, update() {} };
  }
  window.SetPohon = { buat };
})();
