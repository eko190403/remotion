/* PROPERTI "GOT IJO" (22 Des 2026) -> window.PropIjo. Pasang setelah properti3d.js, properti-kos3d.js (komporGas), ../Ketuk Ember/properti-lele.js.
   Kolam & azolla (asal di tanah, tengah kolam; panjang sepanjang X, lebar sepanjang Z):
     kolamTerpal(o) o.w 2,2 · o.d 1,5 · o.h 0,85 · o.terpal "#2f6fc0" -> Group
       userData.air(k 0..1)           tinggi air (default 0,8)
       userData.azolla(k, merah, t)   tutupan azolla di muka air 0..1, merah 0..1 (kepanasan → merah → mati), t = goyang pelan
       userData.mukaAir() -> y lokal muka air · userData.batas -> [x0,x1,z0,z1] lokal bagian dalam (untuk Lele.atur, tambahkan posisi kolam)
     tumpukAzolla(o) gundukan azolla basah (o.r 0,14, o.h 0,07) untuk di serok / ember / tangan
     serokAzolla(o) serok jala bergagang bambu (PropLele.serok) + userData.isi(k) gundukan azolla di jala
   Peneduh: peneduh(o) o.w 2,6 · o.d 1,9 · o.h 1,9 -> 4 tiang bambu + spanduk bekas; userData.bentang(k 0..1) spanduk terbentang dari tiang kiri
   Panen & pengepul: timbangan() dacin gantung di tripod bambu + keranjang; userData.isi(k) lele di keranjang · jarum(k 0..1)
     lele(o) satu lele utuh diam (o.s skala, 1 = ±30 cm; o.mati miring) · emberLele(o) ember isi air + o.n lele kecil (o.warna ember)
     basket(o) keranjang plastik pengepul (o.isi 0..1 lele besar)
   Goreng & jual: leleCrispy(o) lele kecil goreng kering melengkung · wajanGoreng() kompor + wajan minyak + 3 lele; userData.goreng(t, k) gelembung
     bungkusCrispy(o) plastik bening isi 3 lele crispy + stiker "LELE CRISPY 10RB" · lapakCrispy(o) meja + papan + tumpukan bungkus (o.n)
   Bongkar garasi: godam() palu godam (asal di ujung gagang, kepala ke +Y; userData.genggam) · puing(o) tumpukan bata pecah (o.n)
   Penjelas (bidang menghadap +Z):
     penjelasAzolla() -> { grup, set({ zoom 0..1, nitrogen 0..1, protein 0..1 }, t) } daun azolla raksasa terpotong: rongga berisi ganggang biru, N2 udara masuk jadi protein
     penjelasLipat()  -> { grup, set({ hari 0..6 }) } 3 nampan HARI 0 / 3 / 6, azolla 1 → 2 → 4 kali lipat */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 2290; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const batang = (par, a, b, r, m) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), 12), m, par); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()); return o; };
  const HIJAU = lin("#5e9c2c"), MERAH = lin("#a5452a"), KERING = lin("#6a4a2a");

  // ---------- AZOLLA: satu "frond" = gugus sisik kecil (dipakai sebagai InstancedMesh) ----------
  const gFrond = (() => { const L = []; for (let i = 0; i < 5; i++) { const g = new T3.SphereGeometry(1, 8, 5); g.scale(0.017, 0.006, 0.013); g.rotateY(i * 1.3); g.translate(Math.cos(i * 1.3) * 0.011, 0.002 * (i % 2), Math.sin(i * 1.3) * 0.011); L.push(g); }
    const p = [], n = [], ix = []; let o = 0; for (const g of L) { const a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); } for (const i of g.index.array) ix.push(i + o); o += a.count; }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; })();
  const mAzolla = () => new T3.MeshStandardMaterial({ color: HIJAU.clone(), roughness: 0.55 });
  // lapisan azolla di bidang (w x d) pada y; urutan acak supaya tutupan k menyebar dari tepi & bergerombol
  function lapisAzolla(par, w, d, y, padat) {
    const N = Math.floor(w * d * (padat || 900)), m = mAzolla(), im = new T3.InstancedMesh(gFrond, m, N), dum = new T3.Object3D(), D = [];
    im.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(N * 3), 3);
    for (let i = 0; i < N; i++) { const x = (rnd() - 0.5) * w, z = (rnd() - 0.5) * d, tepi = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z)), gumpal = 0.5 + 0.5 * Math.sin(x * 7.1) * Math.cos(z * 6.3);
      D.push({ x, z, r: rnd() * P * 2, s: 0.8 + rnd() * 0.7, u: cl(tepi * 1.2 + gumpal * 0.35 + rnd() * 0.25, 0, 1), f: rnd() }); const c = 0.8 + rnd() * 0.35; im.instanceColor.setXYZ(i, c, c * (0.95 + rnd() * 0.1), c * 0.9); }
    D.sort((a, b) => a.u - b.u); im.castShadow = false; im.receiveShadow = true; im.userData.tanpaTinta = true; par.add(im);
    const atur = (k, merah, t) => { const n = Math.floor(N * cl(k, 0, 1)); im.count = n; t = t || 0;
      for (let i = 0; i < n; i++) { const q = D[i]; dum.position.set(q.x + Math.sin(t * 0.3 + q.f * 9) * 0.004, y + 0.003, q.z + Math.cos(t * 0.27 + q.f * 7) * 0.004); dum.rotation.set(0, q.r + Math.sin(t * 0.2 + q.f * 5) * 0.08, 0); dum.scale.setScalar(q.s * (merah > 0.85 ? 1 - (merah - 0.85) * 2 : 1)); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); }
      im.instanceMatrix.needsUpdate = true; const mr = cl(merah || 0, 0, 1); m.color.copy(HIJAU).lerp(MERAH, ss(0, 0.7, mr)).lerp(KERING, ss(0.7, 1, mr)); };
    return { im, atur };
  }

  // ---------- KOLAM TERPAL ----------
  function kolamTerpal(o) {
    o = o || {}; const g = new T3.Group(), W = o.w || 2.2, D = o.d || 1.5, H = o.h || 0.85, kayu = mat("#8a6236", 0.8), terpal = mat(o.terpal || "#2f6fc0", 0.6, { side: T3.DoubleSide });
    // rangka: tiang sudut + tengah, balok atas
    const tiang = []; for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2]) tiang.push([x, z]); for (const z of [0]) for (const x of [-W / 2, W / 2]) tiang.push([x, z]);
    tiang.forEach(([x, z]) => mk(new T3.BoxGeometry(0.06, H + 0.05, 0.06), kayu, g, x + Math.sign(x) * 0.035, (H + 0.05) / 2, z + Math.sign(z) * 0.035));
    for (const z of [-D / 2 - 0.035, D / 2 + 0.035]) mk(new T3.BoxGeometry(W + 0.13, 0.05, 0.06), kayu, g, 0, H, z);
    for (const x of [-W / 2 - 0.035, W / 2 + 0.035]) mk(new T3.BoxGeometry(0.06, 0.05, D + 0.13), kayu, g, x, H, 0);
    // terpal: dinding dalam (kotak terbuka) + dasar + bibir terlipat ke luar menutup balok
    const dinding = mk(new T3.BoxGeometry(W, H, D), [terpal, terpal, new T3.MeshBasicMaterial({ visible: false }), terpal, terpal, terpal], g, 0, H / 2, 0); dinding.material[3] = terpal;
    const bibir = mat(o.terpal || "#2f6fc0", 0.55); for (const z of [-1, 1]) { mk(new T3.BoxGeometry(W + 0.17, 0.012, 0.11), bibir, g, 0, H + 0.03, z * (D / 2 + 0.035)); mk(new T3.BoxGeometry(W + 0.17, 0.12, 0.012), bibir, g, 0, H - 0.03, z * (D / 2 + 0.09)); }
    for (const x of [-1, 1]) { mk(new T3.BoxGeometry(0.11, 0.012, D + 0.17), bibir, g, x * (W / 2 + 0.035), H + 0.03, 0); mk(new T3.BoxGeometry(0.012, 0.12, D + 0.17), bibir, g, x * (W / 2 + 0.09), H - 0.03, 0); }
    // air: hijau-cokelat keruh khas kolam lele, sedikit tembus
    const mA = new T3.MeshStandardMaterial({ color: lin("#56703a"), roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.93, depthWrite: false });
    const air = mk(new T3.PlaneGeometry(W - 0.01, D - 0.01), mA, g, 0, H * 0.8, 0, false); air.rotation.x = -P / 2; air.renderOrder = 2;
    const az = lapisAzolla(g, W - 0.04, D - 0.04, H * 0.8); az.atur(0, 0, 0);
    let yA = H * 0.8, kA = 0, mrA = 0;
    g.userData = { air(k) { yA = Math.max(0.02, H * cl(k, 0, 1)); air.position.y = yA; air.visible = k > 0.02; az.im.position.y = yA - H * 0.8; },
      azolla(k, merah, t) { kA = k; mrA = merah || 0; az.atur(k, mrA, t); }, mukaAir: () => yA, batas: [-W / 2 + 0.1, W / 2 - 0.1, -D / 2 + 0.1, D / 2 - 0.1], W, D, H };
    return g;
  }

  function tumpukAzolla(o) {
    o = o || {}; const g = new T3.Group(), R = o.r || 0.14, Hh = o.h || 0.07, N = o.n || 160, im = new T3.InstancedMesh(gFrond, mAzolla(), N), dum = new T3.Object3D();
    for (let i = 0; i < N; i++) { const a = rnd() * P * 2, r = Math.sqrt(rnd()) * R, y = Hh * (1 - (r / R) ** 2) * (0.7 + rnd() * 0.3); dum.position.set(Math.cos(a) * r, y, Math.sin(a) * r); dum.rotation.set((rnd() - 0.5) * 0.9, rnd() * 6, (rnd() - 0.5) * 0.9); dum.scale.setScalar(0.9 + rnd() * 0.6); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); }
    im.userData.tanpaTinta = true; im.castShadow = true; g.add(im); const basah = mk(new T3.SphereGeometry(R * 0.92, 18, 10, 0, P * 2, 0, P / 2), mat("#3f6e22", 0.4), g, 0, -0.005, 0); basah.scale.y = Hh / R * 0.8;
    return g;
  }

  function serokAzolla(o) {
    o = o || {}; const s = PropLele.serok({ panjang: o.panjang || 1.5 }), m = s.userData.mulut, t = tumpukAzolla({ r: 0.17, h: 0.06, n: 150 }); t.position.copy(m).add(new V(0, 0, 0)); t.rotation.x = -P / 2; t.position.z += 0.05; s.add(t);
    s.userData.isi = (k) => { t.visible = k > 0.02; t.scale.setScalar(0.4 + 0.6 * cl(k, 0, 1)); }; s.userData.isi(1); return s;
  }

  // ---------- PENEDUH SPANDUK BEKAS ----------
  const txSpanduk = () => kv(1024, 384, (c, w, h) => {   // spanduk bekas acara kampung: biru kusam, tulisan pudar (tidak mencolok)
    c.fillStyle = "#5f7f9a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8e2cc"; c.fillRect(0, h * 0.72, w, h * 0.28);
    c.globalAlpha = 0.45; c.fillStyle = "#f2efe2"; c.font = "800 92px Arial"; c.textAlign = "center"; c.fillText("LOMBA 17-AN", w / 2, h * 0.44); c.fillStyle = "#4a5a6a"; c.font = "700 44px Arial"; c.fillText("RT 03 / RW 01", w / 2, h * 0.9); c.globalAlpha = 1;
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(235,230,215,${rnd() * 0.22})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 7, 1 + rnd() * 2); }   // pudar kena matahari
    c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); const y = rnd() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 20, w * 0.6, y - 20, w, y + 8); c.stroke(); }   // lipatan
  });
  function peneduh(o) {
    o = o || {}; const g = new T3.Group(), W = o.w || 2.6, D = o.d || 1.9, H = o.h || 1.9, bam = mat("#c8a65a", 0.65), tali = mat("#d8d2c0", 0.8);
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) { mk(new T3.CylinderGeometry(0.025, 0.03, H + 0.1, 10), bam, g, x, (H + 0.1) / 2, z); for (let i = 1; i < 4; i++) mk(new T3.TorusGeometry(0.03, 0.005, 5, 12), bam, g, x, (i * H) / 4, z).rotation.x = P / 2; }
    const mS = new T3.MeshStandardMaterial({ map: txSpanduk(), roughness: 0.75, side: T3.DoubleSide }); const sp = mk(new T3.PlaneGeometry(1, D, 16, 4), mS, g, 0, H, 0); sp.rotation.x = -P / 2;
    const pos = sp.geometry.attributes.position, asal = pos.array.slice(); const gulung = mk(new T3.CylinderGeometry(0.05, 0.05, D, 14), mS, g, -W / 2, H + 0.02, 0); gulung.rotation.x = P / 2;
    const tl = []; for (const z of [-D / 2, D / 2]) tl.push(batang(g, new V(-W / 2, H, z), new V(W / 2, H, z), 0.004, tali));
    g.userData.bentang = (k) => { k = cl(k, 0, 1); const L = Math.max(0.02, W * k); sp.visible = k > 0.01; sp.scale.x = L; sp.position.x = -W / 2 + L / 2;
      for (let i = 0; i < pos.count; i++) { const x = asal[i * 3]; pos.setZ(i, -0.06 * Math.sin((x + 0.5) * P) * k); } pos.needsUpdate = true; sp.geometry.computeVertexNormals(); gulung.visible = k < 0.97; gulung.position.x = -W / 2 + L; gulung.scale.setScalar(1); };
    g.userData.bentang(1); g.userData.W = W; g.userData.H = H; return g;
  }

  // ---------- LELE (statis) ----------
  // badan lele sepanjang +X (kepala di +X, panjang 0,3·s). lengkung: badan melengkung (crispy), y += lengkung·x²
  function geoLele(s, lengkung) {
    const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22, r = (u > 0.78 ? Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)) * 0.9 + 0.1 * (1 - (u - 0.78) / 0.22) : 0.28 + 0.72 * Math.pow(u / 0.78, 0.7)) * 0.042; pts.push(new T3.Vector2(Math.max(0.0015, r), u * 0.3)); }
    pts[22].x = 0.0008; const geo = new T3.LatheGeometry(pts, 18); geo.rotateZ(-P / 2); geo.translate(-0.15, 0, 0); geo.scale(-1, 1, 1);   // kepala di +X
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), kep = cl((x - 0.04) / 0.1, 0, 1); p.setY(i, p.getY(i) * (0.85 - 0.3 * kep) + (lengkung || 0) * x * x); p.setZ(i, p.getZ(i) * (1 + 0.3 * kep)); }
    geo.index && geo.index.array.reverse(); geo.computeVertexNormals();
    const nn = geo.attributes.normal, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = ss(-0.6, 0.5, nn.getY(i)); const c = 1.55 - 0.75 * k; col[i * 3] = c; col[i * 3 + 1] = c * 0.98; col[i * 3 + 2] = c * 0.9; } geo.setAttribute("color", new T3.BufferAttribute(col, 3));
    geo.scale(s, s, s); return geo;
  }
  function lele(o) {
    o = o || {}; const s = o.s || 1, g = new T3.Group(), wr = o.warna || "#4a4840", m = mat(wr, o.crispy ? 0.5 : 0.38, o.crispy ? { emissive: lin("#3a1a00"), emissiveIntensity: 0.15 } : null), lk = o.lengkung || 0, Y = (x) => lk * x * x * s;
    m.vertexColors = true; mk(geoLele(s, lk), m, g);
    const sir = mat(wr, 0.5, { side: T3.DoubleSide });
    // sirip punggung & dubur panjang rendah, ekor membulat
    const panjang = (y, h) => { const sh = new T3.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(0.05, 0); sh.quadraticCurveTo(0.03, h, -0.02, h); sh.lineTo(-0.13, h * 0.9); sh.lineTo(-0.13, 0); const geo = new T3.ShapeGeometry(sh); geo.scale(s, s, s); const q = geo.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) * Math.sign(y) + y * s + lk * (q.getX(i)) ** 2); return mk(geo, sir, g, 0, 0, 0, false); };
    panjang(0.03, 0.016); panjang(-0.024, -0.013 * -1);
    const ek = new T3.Shape(); ek.moveTo(0, 0); ek.absarc(-0.03, 0, 0.032, 0, P * 2, false); const ge = new T3.ShapeGeometry(ek, 16); ge.scale(s * 0.6, s * 0.85, s); mk(ge, sir, g, -0.133 * s, Y(-0.15), 0, false);
    // kumis 4 pasang (atas panjang), mata kecil, mulut lebar
    const km = mat(o.crispy ? "#5a3010" : "#262420", 0.6); const panjangK = o.crispy ? 0.4 : o.kumis || 1;
    [[0.012, 0.075, 0.05], [0.004, 0.05, 0.04], [-0.008, 0.035, 0.03], [-0.012, 0.03, 0.02]].forEach(([y, L, sp]) => { for (const z of [-1, 1]) { const a = new V(0.146 * s, (y + lk * 0.146 * 0.146) * s, z * 0.014 * s), b2 = a.clone().add(new V(L * 0.6 * s * panjangK, -L * 0.35 * s * panjangK, z * sp * s * panjangK)); batang(g, a, b2, 0.0014 * s, km).castShadow = false; } });
    for (const z of [-1, 1]) mk(new T3.SphereGeometry(0.0035 * s, 6, 5), mat("#e8e0c8", 0.3), g, 0.125 * s, 0.012 * s + Y(0.125), z * 0.025 * s, false);
    const mu = mk(new T3.TorusGeometry(0.014 * s, 0.0015 * s, 4, 14, P), mat("#1a1816", 0.6), g, 0.147 * s, -0.004 * s + Y(0.147), 0, false); mu.rotation.set(P / 2, 0, -P / 2);
    if (o.mati) g.rotation.x = P / 2 * 0.9; return g;
  }
  function emberLele(o) {
    o = o || {}; const e = Properti.ember({ warna: o.warna || "#e8762a", lubang: 0 }), n = o.n || 8, air = mk(new T3.CircleGeometry(0.135, 28), new T3.MeshStandardMaterial({ color: lin("#5a6a44"), roughness: 0.1, transparent: true, opacity: 0.8 }), e, 0, 0.2, 0, false); air.rotation.x = -P / 2;
    for (let i = 0; i < n; i++) { const l = lele({ s: 0.24 + rnd() * 0.04, kumis: 0.35 }), a = rnd() * P * 2, r = rnd() * 0.03; l.position.set(Math.cos(a) * r, 0.185 + rnd() * 0.012, Math.sin(a) * r); l.rotation.set((rnd() - 0.5) * 0.2, rnd() * 6, (rnd() - 0.5) * 0.15); e.add(l); }
    return e;
  }
  function basket(o) {
    o = o || {}; const g = new T3.Group(), m = mat(o.warna || "#2a8a4a", 0.55), W = 0.55, D = 0.38, H = 0.28;
    mk(new T3.BoxGeometry(W, 0.02, D), m, g, 0, 0.01, 0); for (const [x, z, w, d] of [[0, D / 2, W, 0.02], [0, -D / 2, W, 0.02], [W / 2, 0, 0.02, D], [-W / 2, 0, 0.02, D]]) { const p = mk(new T3.BoxGeometry(w, H, d), m, g, x, H / 2, z); }
    const isi = grup(g); for (let i = 0; i < 14; i++) { const l = lele({ s: 0.85 + rnd() * 0.15 }); l.position.set((rnd() - 0.5) * 0.2, 0.05 + Math.floor(i / 5) * 0.045, (rnd() - 0.5) * 0.18); l.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.3); isi.add(l); }
    g.userData.isi = (k) => isi.children.forEach((l, i) => (l.visible = i < Math.round(14 * cl(k, 0, 1)))); g.userData.isi(o.isi == null ? 1 : o.isi); return g;
  }
  function timbangan() {
    const g = new T3.Group(), bam = mat("#b8954e", 0.65), besi = mat("#9aa0a4", 0.35, { metalness: 0.6 }), puncak = new V(0, 2.25, 0);   /* tripod lebih tinggi & lebar + keranjang lebih rendah: kaki bambu tak lagi menembus keranjang (jarak kaki di bibir keranjang 0,41 > sudut keranjang 0,36) */
    for (let i = 0; i < 3; i++) { const a = i * P * 2 / 3 - 0.35; batang(g, new V(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95), puncak, 0.025, bam); }
    mk(new T3.CylinderGeometry(0.05, 0.05, 0.12, 12), mat("#6a4a2a", 0.8), g, 0, 2.2, 0);   /* ikatan tali di puncak */
    const dacin = grup(g, 0, 1.6, 0); batang(dacin, new V(0, 0.6, 0), new V(0, 0.08, 0), 0.006, besi);
    mk(new T3.CylinderGeometry(0.1, 0.1, 0.04, 24), mat("#e8e4da", 0.5), dacin, 0, 0, 0).rotation.x = P / 2; const muka = mk(new T3.CircleGeometry(0.088, 24), new T3.MeshBasicMaterial({ map: kv(256, 256, (c, w, h) => { c.fillStyle = "#fbf8ee"; c.fillRect(0, 0, w, h); c.strokeStyle = "#222"; c.lineWidth = 4; for (let i = 0; i <= 10; i++) { const a = -P * 0.75 + i * P * 1.5 / 10; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 100, h / 2 + Math.sin(a) * 100); c.lineTo(w / 2 + Math.cos(a) * 82, h / 2 + Math.sin(a) * 82); c.stroke(); } c.fillStyle = "#c22"; c.font = "700 30px Arial"; c.textAlign = "center"; c.fillText("kg", w / 2, h * 0.72); }) }), dacin, 0, 0, 0.021, false);
    const jarum = mk(new T3.BoxGeometry(0.006, 0.075, 0.003), mat("#c22", 0.4), dacin, 0, 0, 0.024, false); jarum.geometry.translate(0, 0.035, 0);
    batang(dacin, new V(0, -0.02, 0), new V(0, -0.3, 0), 0.004, besi); const b = basket({ isi: 1 }); b.position.set(0, -0.6, 0); dacin.add(b);
    for (const [x, z] of [[-0.25, -0.17], [0.25, -0.17], [-0.25, 0.17], [0.25, 0.17]]) batang(dacin, new V(0, -0.3, 0), new V(x, -0.32, z), 0.003, besi);
    g.userData = { isi: (k) => b.userData.isi(k), jarum: (k) => (jarum.rotation.z = P * 0.75 - cl(k, 0, 1) * P * 1.5), dacin, basket: b }; g.userData.jarum(0.6); return g;
  }

  // ---------- GORENG & JUAL ----------
  function leleCrispy(o) {
    o = o || {}; const s = o.s || 0.5, g = new T3.Group(), l = lele({ s, warna: "#8a4a16", crispy: true, lengkung: 1.1 }); g.add(l);
    const RM = [mat("#c8802a", 0.7), mat("#6a3410", 0.8)]; for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 0.26, a = rnd() * P * 2, r = 0.03 * (1 - Math.abs(x) * 2.5); mk(new T3.SphereGeometry(0.003 * s * 2 * (0.6 + rnd()), 5, 4), RM[i % 2], g, x * s, (Math.cos(a) * r * 0.8 + 1.1 * x * x) * s, Math.sin(a) * r * s, false); }   // remah tepung
    return g;
  }
  function wajanGoreng() {
    const g = new T3.Group(), k = Properti.komporGas({}); g.add(k); k.userData.setApi(1);
    const w = Properti.wajan({ besar: true }); w.position.copy(k.userData.titikPanci); g.add(w);
    w.children.forEach((c) => { const p = c.geometry && c.geometry.parameters; if (c.geometry && c.geometry.type === "CylinderGeometry" && p.radiusTop === 0.014) { c.position.x -= 0.04; c.position.y -= 0.01; } });   // gagang menancap ke bibir (dulu tampak melayang)
    { const R = 0.17 * 1.25, br = mk(new T3.CylinderGeometry(0.02, 0.02, 0.05, 10), mat("#2a2a2e", 0.3, { metalness: 0.8 }), w, R + 0.012, R * 0.42 + 0.004, 0); br.rotation.z = P / 2 - 0.25; }
    const minyak = mk(new T3.CircleGeometry(0.17, 32), mat("#d8a22a", 0.15, { transparent: true, opacity: 0.9 }), w, 0, 0.05, 0, false); minyak.rotation.x = -P / 2;
    const L = []; for (let i = 0; i < 3; i++) { const c = leleCrispy({ s: 0.5 }); c.position.set(-0.07 + i * 0.07, 0.05, (i - 1) * 0.03); c.rotation.y = i * 0.7; w.add(c); L.push(c); }
    const gl = []; const gm = new T3.MeshStandardMaterial({ color: lin("#fff2c8"), roughness: 0.1, transparent: true, opacity: 0.7 }); for (let i = 0; i < 26; i++) { const b = mk(new T3.SphereGeometry(0.006, 6, 5), gm, w, 0, 0.052, 0, false); gl.push([b, rnd() * P * 2, rnd() * 0.14, rnd()]); }
    g.userData = { goreng(t, kk) { gl.forEach(([b, a, r, f]) => { const u = (t * 1.6 + f) % 1; b.position.set(Math.cos(a) * r, 0.052, Math.sin(a) * r); b.scale.setScalar(kk * (0.4 + u)); b.visible = kk > 0.02; }); k.userData.update && k.userData.update(t); }, lele: L, kompor: k, wajan: w };
    g.userData.goreng(0, 1); return g;
  }
  const txStiker = () => kv(256, 128, (c, w, h) => { c.fillStyle = "#f6c21c"; c.fillRect(0, 0, w, h); c.fillStyle = "#c2261e"; c.font = "900 46px Arial Black, Arial"; c.textAlign = "center"; c.fillText("LELE", w / 2, 50); c.fillText("CRISPY", w / 2, 96); c.fillStyle = "#1a1a1a"; c.font = "800 22px Arial"; c.fillText("10RB", w / 2, 122); });
  let TXS = null;
  function bungkusCrispy(o) {
    o = o || {}; const g = new T3.Group(), W = 0.16, H = 0.2, D = 0.05;
    const pl = mk(new T3.BoxGeometry(W, H, D), new T3.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0, transparent: true, opacity: 0.28, depthWrite: false }), g, 0, H / 2, 0, false); pl.renderOrder = 3; pl.userData.tanpaTinta = true;
    mk(new T3.BoxGeometry(W + 0.004, 0.012, D + 0.004), mat("#e8e4dc", 0.4), g, 0, H, 0);   // segel atas
    for (let i = 0; i < 3; i++) { const c = leleCrispy({ s: 0.42 }); c.position.set(-0.02 + i * 0.015, 0.05 + i * 0.05, 0); c.rotation.set(P / 2, 0, 0.3 + i * 0.6); g.add(c); }
    const st = mk(new T3.PlaneGeometry(0.1, 0.05), new T3.MeshStandardMaterial({ map: TXS || (TXS = txStiker()), roughness: 0.6 }), g, 0, H * 0.72, D / 2 + 0.002, false); st.renderOrder = 4;
    return g;
  }
  function lapakCrispy(o) {
    o = o || {}; const g = new T3.Group(), kayu = mat("#9a6a3a", 0.75);
    mk(new T3.BoxGeometry(1.2, 0.05, 0.6), kayu, g, 0, 0.75, 0); for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) mk(new T3.BoxGeometry(0.05, 0.75, 0.05), kayu, g, x, 0.375, z);
    mk(new T3.BoxGeometry(1.2, 0.5, 0.02), mat("#f2efe6", 0.7), g, 0, 0.45, 0.29);   // rok meja
    const papan = mk(new T3.PlaneGeometry(1.0, 0.32), new T3.MeshStandardMaterial({ map: kv(1024, 320, (c, w, h) => { c.fillStyle = "#f6c21c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c2261e"; c.lineWidth = 16; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = "#c2261e"; c.font = "900 130px Arial Black, Arial"; c.textAlign = "center"; c.fillText("LELE CRISPY", w / 2, 160); c.fillStyle = "#1a1a1a"; c.font = "800 80px Arial"; c.fillText("Rp10.000 / bungkus", w / 2, 270); }), roughness: 0.6 }), g, 0, 0.47, 0.305, false);
    const bk = grup(g); const n = o.n == null ? 18 : o.n; for (let i = 0; i < 24; i++) { const b = bungkusCrispy(); b.position.set(-0.45 + (i % 8) * 0.12, 0.775 + Math.floor(i / 8) * 0.0, -0.15 + Math.floor(i / 8) * 0.13); b.rotation.y = (rnd() - 0.5) * 0.3; bk.add(b); }
    g.userData.n = (k) => bk.children.forEach((b, i) => (b.visible = i < k)); g.userData.n(n); g.userData.penjual = new V(0, 0, -0.7); return g;
  }

  // ---------- BONGKAR GARASI ----------
  function godam() {
    const g = new T3.Group(); mk(new T3.CylinderGeometry(0.018, 0.02, 0.85, 12), mat("#a87a42", 0.7), g, 0, 0.425, 0);
    const k = mk(new T3.BoxGeometry(0.2, 0.09, 0.09), mat("#3a3c40", 0.4, { metalness: 0.7 }), g, 0, 0.86, 0); g.userData.genggam = [new V(0, 0.08, 0), new V(0, 0.35, 0)]; g.userData.kepala = new V(0, 0.86, 0); return g;
  }
  function puing(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 40, B = [mat("#b4583a", 0.9), mat("#9c4a30", 0.9), mat("#c8c2b4", 0.95)];
    for (let i = 0; i < n; i++) { const r = Math.sqrt(rnd()) * 0.7, a = rnd() * P * 2, y = (1 - r / 0.7) * 0.35 * rnd(); const b = mk(new T3.BoxGeometry(0.2 * (0.4 + rnd() * 0.6), 0.06, 0.1 * (0.5 + rnd() * 0.5)), B[i % 3], g, Math.cos(a) * r, 0.03 + y, Math.sin(a) * r); b.rotation.set((rnd() - 0.5) * 1.2, rnd() * 6, (rnd() - 0.5) * 1.2); }
    for (let i = 0; i < 3; i++) { const s = mk(new T3.BoxGeometry(0.9, 0.012, 0.6), mat("#a8b0b6", 0.5, { metalness: 0.4 }), g, (rnd() - 0.5) * 0.6, 0.2 + i * 0.06, (rnd() - 0.5) * 0.4); s.rotation.set((rnd() - 0.5) * 0.5, rnd() * 3, (rnd() - 0.5) * 0.5); }   // seng atap lama
    return g;
  }

  // ---------- PENJELAS ----------
  function penjelasAzolla() {   // tata letak tegak (bingkai 9:16, lebar ±1,1 m): udara di atas -> kaca pembesar (ganggang) -> daun azolla di muka air -> tumpukan pelet pembanding
    const g = new T3.Group();
    const air = mk(new T3.CylinderGeometry(0.62, 0.62, 0.04, 40), mat("#3f7fa8", 0.15, { transparent: true, opacity: 0.85 }), g, 0, 0.84, 0, false);
    // daun azolla asli diperbesar: batang bercabang + sisik bulat bertumpuk (seperti pakis kecil)
    const daun = grup(g, 0, 0.88, 0), mD = mat("#4f9a2a", 0.5), mT = mat("#7cc44a", 0.5), bt = mat("#3a6a22", 0.6);
    const cabang = [[0, 0, 0.0], [0.22, 0.05, 0.7], [-0.22, 0.05, -0.7], [0.3, -0.12, 1.1], [-0.3, -0.12, -1.1]];
    cabang.forEach(([x, z, a], ci) => { const n = ci === 0 ? 7 : 4; for (let i = 0; i < n; i++) { const u = i / n, px = ci === 0 ? (u - 0.45) * 0.62 : x + Math.cos(a) * 0.0 + (u - 0.2) * 0.18 * Math.sign(x || 1), pz = ci === 0 ? 0 : z + (u - 0.3) * 0.12;
      for (const sz of [-1, 1]) { const sc = mk(new T3.SphereGeometry(0.06 * (1 - u * 0.35), 14, 10), i % 2 ? mT : mD, daun, px, 0.025 + 0.01 * (i % 2), pz + sz * 0.045 * (1 - u * 0.3)); sc.scale.set(1, 0.42, 0.85); } } });
    batang(daun, new V(-0.34, 0.01, 0), new V(0.3, 0.01, 0), 0.008, bt);
    // kaca pembesar menyorot satu sisik
    const lensa = grup(g, 0, 1.62, 0.05), mCin = mat("#2a2a30", 0.4, { metalness: 0.5 });
    mk(new T3.TorusGeometry(0.33, 0.025, 10, 40), mCin, lensa, 0, 0, 0); mk(new T3.CircleGeometry(0.33, 40), mat("#dff2cf", 0.8), lensa, 0, 0, -0.01, false);
    mk(new T3.CylinderGeometry(0.02, 0.02, 0.3, 10), mCin, lensa, 0.33, 0.33, 0).rotation.z = -0.785;
    const corong = mk(new T3.CylinderGeometry(0.33, 0.04, 0.5, 24, 1, true), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, side: T3.DoubleSide, depthWrite: false }), g, 0, 1.15, 0.03, false);
    const sisik = mk(new T3.SphereGeometry(0.24, 24, 14), mat("#6cb43a", 0.6), lensa, 0, -0.04, 0.0); sisik.scale.set(1, 0.5, 0.2);
    const rongga = mk(new T3.SphereGeometry(0.13, 20, 12), mat("#f2fae6", 0.7), lensa, 0, -0.03, 0.03); rongga.scale.set(1.25, 0.55, 0.2);
    const ganggang = grup(lensa, 0, -0.03, 0.07), mG = mat("#1f9c94", 0.4, { emissive: lin("#0a4a46"), emissiveIntensity: 0.35 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) mk(new T3.SphereGeometry(i % 3 === 2 ? 0.02 : 0.015, 10, 8), mG, ganggang, -0.12 + i * 0.04, Math.sin(i * 0.9 + r) * 0.012 + (r - 1) * 0.022, 0, false);
    // N2 udara: pasangan bola biru turun masuk kaca pembesar
    const mN = mat("#6aa8ff", 0.3, { emissive: lin("#1a3a8a"), emissiveIntensity: 0.4 }), N2 = [];
    for (let i = 0; i < 10; i++) { const p = grup(g); mk(new T3.SphereGeometry(0.03, 12, 9), mN, p, -0.026, 0, 0, false); mk(new T3.SphereGeometry(0.03, 12, 9), mN, p, 0.026, 0, 0, false); N2.push([p, (rnd() - 0.5) * 0.8, rnd(), rnd() * 6]); }
    // protein: kilau di ganggang & daun + tumpukan pelet pembanding di bawah
    const mPr = new T3.MeshStandardMaterial({ color: lin("#d8ff8a"), emissive: lin("#6ab82a"), emissiveIntensity: 1.0, transparent: true }), PR = [];
    for (let i = 0; i < 14; i++) PR.push([mk(new T3.OctahedronGeometry(0.018), mPr, daun, (rnd() - 0.5) * 0.7, 0.07 + rnd() * 0.05, (rnd() - 0.5) * 0.2, false), rnd()]);
    const piring = mk(new T3.CylinderGeometry(0.15, 0.12, 0.025, 28), mat("#f4f0e6", 0.5), g, 0.5, 0.85, 0.1); const pelet = grup(g, 0.5, 0.865, 0.1), mP = mat("#8a5a2a", 0.7); for (let i = 0; i < 40; i++) { const a = rnd() * P * 2, r = rnd() * 0.16; mk(new T3.CylinderGeometry(0.014, 0.014, 0.02, 8), mP, pelet, Math.cos(a) * r, 0.01 + (0.16 - r) * 0.5 * rnd(), Math.sin(a) * r * 0.6, false).rotation.set(rnd() * 3, rnd() * 3, 0); }
    const label = (t, y, w, z) => { const m = mk(new T3.PlaneGeometry(w || 1.0, 0.18), new T3.MeshBasicMaterial({ map: kv(512, 96, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; let uk = 64; do c.font = `900 ${uk}px Arial Black, Arial`; while (c.measureText(t).width > W - 30 && (uk -= 4) > 16); c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#1a1a1a"; c.strokeText(t, W / 2, H / 2); c.fillText(t, W / 2, H / 2); }), transparent: true, depthWrite: false }), g, 0, y, z || 0.3, false); m.renderOrder = 5; return m; };
    const lG = label("GANGGANG BIRU", 1.22, 0.8), lPel = label("≈ PELET", 1.1, 0.42, 0.3); lPel.position.x = 0.5;
    const set = (q, t) => { q = q || {}; t = t || 0; const z = q.zoom == null ? 1 : q.zoom, n = q.nitrogen || 0, pr = q.protein || 0;
      lensa.scale.setScalar(Math.max(0.01, z)); corong.visible = z > 0.3; corong.scale.set(z, 1, z); lG.visible = z > 0.6;
      N2.forEach(([p, x, f, r]) => { const u = (t * 0.4 + f) % 1; p.position.set(-0.15 + x * (1 - u), 2.35 - u * 0.7, 0.12); p.rotation.z = r + t; p.visible = n > 0.05 && u < 0.95; p.scale.setScalar(n); });
      ganggang.children.forEach((b, i) => (b.material.emissiveIntensity = 0.35 + 0.6 * n * (0.5 + 0.5 * Math.sin(t * 5 + i))));
      PR.forEach(([m, f]) => { m.visible = pr > 0.02; m.scale.setScalar(pr * (0.7 + 0.5 * Math.sin(t * 4 + f * 9))); m.rotation.y = t * 2 + f; }); mD.emissive = lin("#2a6a10"); mD.emissiveIntensity = 0.5 * pr;
      pelet.visible = pr > 0.3; pelet.scale.setScalar(0.72 * ss(0.3, 0.7, pr)); piring.visible = pr > 0.3; piring.scale.setScalar(ss(0.3, 0.5, pr)); lPel.visible = pr > 0.6; };
    [air, daun, lensa, corong, lG].forEach((o) => (o.position.x -= 0.15)); air.scale.set(0.82, 1, 0.82); corong.material.opacity = 0.07;
    set({}); return { grup: g, set };
  }
  function penjelasLipat() {
    const g = new T3.Group(), nampan = [], kayu = mat("#f2efe6", 0.6);
    const label = (t) => new T3.MeshBasicMaterial({ map: kv(512, 128, (c, W, H) => { c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "900 80px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, W / 2, H / 2); }) });
    ["HARI 0", "HARI 3", "HARI 6"].forEach((t, i) => { const n = grup(g, (i - 1) * 0.75, 0, 0); mk(new T3.BoxGeometry(0.62, 0.06, 0.62), kayu, n, 0, 0.03, 0); const a = mk(new T3.PlaneGeometry(0.56, 0.56), new T3.MeshStandardMaterial({ color: lin("#4a6a8a"), roughness: 0.1 }), n, 0, 0.062, 0, false); a.rotation.x = -P / 2;
      const az = lapisAzolla(n, 0.56, 0.56, 0.062, 1400); const lb = mk(new T3.PlaneGeometry(0.5, 0.125), label(t), n, 0, 0.12, 0.33, false); nampan.push(az); });
    const set = (q) => { const h = (q && q.hari) || 0; nampan[0].atur(0.12, 0, 0); nampan[1].atur(h >= 3 ? 0.24 : 0, 0, 0); nampan[2].atur(h >= 6 ? 0.48 : 0, 0, 0); };
    set({ hari: 6 }); return { grup: g, set };
  }

  window.PropIjo = { kolamTerpal, tumpukAzolla, serokAzolla, peneduh, lele, emberLele, basket, timbangan, leleCrispy, wajanGoreng, bungkusCrispy, lapakCrispy, godam, puing, penjelasAzolla, penjelasLipat, lapisAzolla };
})();
