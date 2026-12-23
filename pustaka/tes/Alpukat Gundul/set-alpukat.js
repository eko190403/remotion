/* SET "ALPUKAT GUNDUL" — SetAlpukat.buat(K) -> { pohon: [10], utama (pohon ke-3, x 0 z 0), atur(q | (i)=>q), T (titik), bibit: [...], jemur, jus, update }
   Kebun: 2 baris × 5 pohon (jarak 3,6 m; z 0 dan -4,2). Rumah di belakang kanan, persemaian di kiri (x -13), jalan tanah di depan (z 6), gerobak jus di seberang (x 14, z 8,6). Kamera utama dari +Z. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PA = PropAlpukat;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  let sd = 4711; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true; Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });   // matahari lebih dari depan: wajah tak terbelah bayangan K.R.shadowMap.enabled = true;
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -11; c.right = c.top = 11; c.far = 45; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 99, rumah: [] }); G.children[0].children.slice().forEach((o) => { if (o.isGroup && o.position.lengthSq() < 1) return; if (o.position.z > 12 && Math.abs(o.position.x) < 22) G.children[0].remove(o); });   // ruang di belakang penampang harus kosong
    const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    datar(110, 90, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#78ac4e", ["#6a9e42", "#8abc5c", "#5c9038", "#98c86a"], 2600, 6), 26, 21), roughness: 0.96 }), 0, 0, -8).name = "tanah";
    // tanah kebun (cokelat) memanjang di tiap baris, jalan tanah, alas persemaian
    const txT = kv(512, 512, bintik("#a87a4c", ["#976a3e", "#ba8c5c", "#86592f", "#c79c6c"], 2400, 6), 6, 1), mT = new T3.MeshStandardMaterial({ map: txT, roughness: 0.97 });
    const petak = (w, d, x, z, y) => { const s = new T3.Shape(), n = 60; for (let i = 0; i < n; i++) { const a = i / n * P * 2, c = Math.cos(a), q = Math.sin(a), e = 0.28, k = 1 + 0.035 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17); s[i ? "lineTo" : "moveTo"](Math.sign(c) * Math.abs(c) ** e * w / 2 * k, Math.sign(q) * Math.abs(q) ** e * d / 2 * k); } const g = new T3.ShapeGeometry(s), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 12, u.getY(i) / 2); const o = mk(g, mT, G, x, y || 0.012, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    petak(18.4, 2.5, 0, 0); petak(18.4, 2.5, 0, -4.2); petak(7, 6.4, -14, -0.6, 0.014);
    { const j = datar(110, 3.6, new T3.MeshStandardMaterial({ map: kv(1024, 256, (c, w, h) => { bintik("#c49c68", ["#b48a56", "#d4ae7c", "#a47a48", "#dcc096"], 2600, 5)(c, w, h); c.globalAlpha = 0.35; c.fillStyle = "#8f683c"; for (const y of [0.3, 0.7]) c.fillRect(0, h * (y - 0.06), w, h * 0.12); c.globalAlpha = 1; }, 14, 1), roughness: 0.96 }), 0, 0.016, 6.4); j.name = "jalan"; }

    const pohon = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const p = PA.pohon({ seed: 13 + i * 17 + r * 131, putar: i === 2 && !r ? 0.5 : undefined }); p.position.set(-7.2 + i * 3.6, 0, -4.2 * r); const s = i === 2 && !r ? 1 : 0.93 + rnd() * 0.16; p.scale.setScalar(s); G.add(p); pohon.push(p); }
    const atur = (q) => pohon.forEach((p, i) => p.userData.set(typeof q === "function" ? q(i) : q));

    // rumah + jemuran + sumur cuci
    const rumah = SetKampung.rumahKampung(G, 6.8, -12.6, -0.12, ["#f2cf8e", "#e6bd74"], { atap: "#b24a2a", kanopi: "#2f8a6a", rapi: true });
    SetKampung.rumahKampung(G, -7.5, -17.5, 0.15, ["#a8d4e8", "#94c2d8"], { atap: "#8a3a2a", kanopi: "#d8803a", rapi: true }); SetKampung.rumahKampung(G, 22, -13, -0.3, ["#c8e0a0", "#b4d088"], { atap: "#a8502c", kanopi: "#3a8ac8", rapi: true });
    Rincian.jemuran(G, 14.4, -6.4, -0.25);
    SetKampung.tanamanPot && [[4.2, -9.4], [9.6, -9.6], [5.0, -9.3]].forEach(([x, z], i) => Rincian.pot(G, x, z, 0.9 + 0.2 * (i % 2)));

    // persemaian: rangka bambu + jaring peneduh + 2 bedeng polybag
    const PS = new T3.Group(); PS.position.set(-14, 0, -0.6); G.add(PS); const bb = mat("#c8a65a", 0.7);
    for (const x of [-3, 0, 3]) for (const z of [-2.7, 2.7]) mk(new T3.CylinderGeometry(0.04, 0.048, 2.5, 10), bb, PS, x, 1.25, z); for (const z of [-2.7, 2.7]) mk(new T3.CylinderGeometry(0.032, 0.032, 6.4, 8), bb, PS, 0, 2.48, z).rotation.z = P / 2; for (const x of [-3, 0, 3]) mk(new T3.CylinderGeometry(0.032, 0.032, 5.8, 8), bb, PS, x, 2.5, 0).rotation.x = P / 2;
    { const t = kv(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = "rgba(24,70,44,.8)"; for (let i = 0; i < 16; i++) { c.fillRect(i * 16, 0, 8, w); c.fillRect(0, i * 16, w, 8); } }, 14, 12), g = new T3.PlaneGeometry(6.6, 6, 24, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 3, y = p.getY(i) / 2.8; p.setZ(i, -0.14 * (1 - Math.min(1, Math.abs(Math.abs(x) - 0.5) * 2) ** 2) * (1 - y * y)); } g.computeVertexNormals(); const j = mk(g, new T3.MeshStandardMaterial({ map: t, transparent: true, side: T3.DoubleSide, roughness: 0.9, alphaTest: 0.05 }), PS, 0, 2.56, 0); j.rotation.x = -P / 2; j.castShadow = false; j.name = "jaring"; }
    const bibit = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const b = PA.polybag({ seed: 5 + r * 31 + i * 7 }); b.position.set(-2.6 + i * 0.5, 0, [-1.75, -1.2, 0.95, 1.5][r] + (rnd() - 0.5) * 0.04); b.rotation.y = rnd() * 6; b.visible = false; PS.add(b); bibit.push(b); }
    const bibitAtur = (n, q) => bibit.forEach((b, i) => { b.visible = i < n; if (b.visible) b.userData.set(typeof q === "function" ? q(i) : q); });

    // gerobak jus di seberang jalan
    const jus = Properti.gerobakEs({ warna: "#6fae3a", warnaTeks: "#2f6a22", teks: "JUS ALPUKAT", payung: ["#f7c93a", "#ffffff"], menu: false }); jus.position.set(14, 0, 9.6); jus.rotation.y = P; G.add(jus); { const u = jus.userData; u.dispenser.visible = false; u.rak.visible = false; const bl = PA.blender(); bl.position.set(-0.45, 0.785, -0.02); jus.add(bl); const R = [[0.02, 0, 0.1], [0.12, 0, 0.12], [0.22, 0, 0.09], [0.07, 0.075, 0.1], [0.17, 0.075, 0.1]]; R.forEach(([x, y, z], i) => { const b = PA.buah({}); b.children[0].position.y = 0.09; b.children[1].position.y = 0.1; b.position.set(x, 0.785 + 0.052 + y, z); b.rotation.set(P / 2, 0, i * 1.3); jus.add(b); }); }

    // sekeliling: pagar bambu depan, pohon & semak, rumput, batu
    { const pg = new T3.Group(); G.add(pg); for (let i = 0; i < 46; i++) { const x = -19.5 + i * 0.62; if (Math.abs(x - 1) < 1.5 || x > 9.5) continue; const b = mk(new T3.CylinderGeometry(0.024, 0.03, 0.72, 8), bb, pg, x, 0.36, 3.75); b.rotation.z = (rnd() - 0.5) * 0.08; } for (const [a, b] of [[-19.6, -0.6], [2.6, 9.5]]) for (const y of [0.28, 0.55]) mk(new T3.CylinderGeometry(0.02, 0.02, b - a, 8), bb, pg, (a + b) / 2, y, 3.78).rotation.z = P / 2; pg.name = "pagar"; }
    const bebas = (x, z, r) => !(z > 8.6 && Math.abs(x) < 12) && !(z > 14 && Math.abs(x) < 17) && !(x > -11 && x < 11.5 && z > -8 && z < 4.6) && !(x > -19 && x < -9.5 && z > -5 && z < 4.6) && !(z > 4 - r && z < 8.6 + r) && !(x > 2 && x < 18 && z > -17 && z < 4.6) && !(x > -12 && x < -3 && z > -21 && z < -13) && !(x > 17.5 && x < 27 && z > -17 && z < -9) && !(x > 8 && x < 20 && z > 7 && z < 20) && !(z > 8 && Math.abs(x) < 9);
    let n = 0; for (let i = 0; i < 900 && n < 84; i++) { const x = -48 + rnd() * 96, z = -44 + rnd() * 84; if (!bebas(x, z, 1.6)) continue; n++; SetKampung.pohonRapi(G, x, z, 3.2 + rnd() * 2.6, 0.95 + rnd() * 0.5); }
    n = 0; for (let i = 0; i < 900 && n < 70; i++) { const x = -36 + rnd() * 72, z = -30 + rnd() * 50; if (!bebas(x, z, 0.5)) continue; n++; SetKampung.semakRapi(G, x, z, 0.8 + rnd() * 0.9); }
    { const A = []; for (let i = 0; i < 2600; i++) { const x = -22 + rnd() * 46, z = -11 + rnd() * 26; if ((z > 4.3 && z < 8.5) || (Math.abs(z) < 1.35 && Math.abs(x) < 9.4) || (Math.abs(z + 4.2) < 1.35 && Math.abs(x) < 9.4) || (x < -10.2 && x > -17.8 && z > -4 && z < 2.8) || (x > 12 && x < 16 && z > 8.4 && z < 11) || (x > 4 && x < 10 && z < -10)) continue; A.push([x, z]); } Rincian.rumput(G, A, { n: 6, tinggi: 0.17, sebar: 0.2 }); }
    Rincian.batu(G, [[-9.8, 3.1, 1], [10.6, 2.2, 1.3], [-1.9, 8.9, 1.1], [9.9, -6.4, 1.2]]);
    const penampang = PA.penampang(); penampang.position.set(0, 4.4, 62); G.add(penampang);
    const tajuk = pohon.map((p) => p.getObjectByName("tajuk")); // rebah(i, k, sudut): tajuk roboh ke arah dunia 'sudut' (0 = +Z), k 0..1
    const rebah = (i, k, a) => { const A = tajuk[i], r = a - pohon[i].userData.batang.rotation.y; A.quaternion.setFromAxisAngle(new V(Math.cos(r), 0, -Math.sin(r)), k * 1.38); A.position.set(Math.sin(r) * 0.35 * k, 0.75 * k, Math.cos(r) * 0.35 * k); };
    G.updateMatrixWorld(true);
    return { penampang, tajuk, rebah, grup: G, pohon, utama: pohon[2], atur, bibit, bibitAtur, persemaian: PS, jus, rumah, T: { rumah: new V(6.8, 0, -9.4), jemur: new V(14.4, 0, -5.4), jus: new V(14, 0, 8.9), semai: new V(-14, 0, -0.4) }, update() {} };
  }
  window.SetAlpukat = { buat };
})();
