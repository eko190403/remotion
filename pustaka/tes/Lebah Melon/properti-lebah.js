/* PROPERTI "LEBAH MELON" (22 Des 2026) -> window.PropLebah. Pasang setelah properti3d.js.
   Lebah & kotak (asal di tanah, depan kotak +Z):
     kotakLebah(o) kotak kayu klanceng berkaki 0,5 m, atap seng miring, pintu tabung resin di depan.
       userData.kaleng(on) kaleng berisi air di bawah 4 kaki · userData.buka(q 0..1) tutup terangkat · userData.pintu (V lokal mulut pintu) · userData.atas (y lokal tutup)
     kawanan(n, o) kawanan lebah klanceng (o.s skala lebah, 1 = badan 3 cm agar terbaca; makro pakai 0,3–0,5 dari dekat)
       userData.update(t, q): q.mode "kerubung" (q.pusat V, q.r, q.h) · "jalur" (q.dari V, q.ke [V..], kecepatan q.v) · "ngumpet" (semua masuk q.dari) · q.n jumlah tampil
     semut(n) barisan semut merah. userData.update(t, q): q.jalur [V..] polyline, q.maju 0..1 kepala barisan, q.balik indeks titik tempat semut berbalik (bibir air)
   Melon & kebun:
     melon(o) o.jenis "mulus"|"bengkok"|"busuk", o.s skala (1 = ±18 cm). userData.r (jari-jari)
     melonBelah() setengah melon, daging hijau muda-oranye menghadap +Y · tumpukMelon(o) o.n, o.jenis
     tanamanMelon(o) gundukan daun merambat di bedengan. userData.set({ daun 0..1, bunga 0..1, buah 0..1, jenis }) · userData.buahObj
     bedengan(o) o.p panjang (X), o.l lebar: tanah + mulsa perak
     kenikir(o) rumpun kenikir bunga kuning-oranye. userData.tumbuh(q 0..1)
     bungaMelon(o) bunga makro (diameter ±0,5 m, untuk dunia penjelas). o.betina -> ada bakal buah di pangkal
       userData.serbuk(q 0..1) butir serbuk di kepala putik · userData.mekar(q) · userData.bakal (Object3D bakal buah, skala bisa dibesarkan)
   Hama & semprot:
     tangkiSemprot() tangki punggung + selang + tongkat. userData.ujung (Object3D di mulut tongkat) · userData.tongkat
     kabut(n) kabut semprot. userData.update(t, q): q.asal V, q.arah V, q.kuat 0..1, q.angin V (geser), q.jauh (m)
   Penemuan & jual:
     cupPuding(o) cup puding melon hijau + tutup bening berstiker lebah "DIJAGAIN TAWON" (o.stiker false = tanpa) · deretPuding(o) o.n kolom × o.m baris
     toplesMadu() · kalengTabungan() · tampahKue() · pisau() · mangkukHancur() mangkuk + melon hancur
     kartuID(o) kartu bertali (o.teks "KARYAWAN"|"PEMASOK", o.warna) asal di simpul tali (leher)
     tumpukKotak(o) 20 kotak lebah bertumpuk (lapak penjual) */
(() => {
  "use strict";
  const T3 = THREE, P = Math.PI, V = T3.Vector3;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (par) par.add(g); return g; };
  let sd = 5173; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const batang = (par, a, b, r, m, seg) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), seg || 10), m, par); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()); return o; };
  const kayuTx = (dasar, urat) => kv(256, 256, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); c.strokeStyle = urat; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.25 + rnd() * 0.3; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const y = rnd() * h; c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); c.stroke(); } c.globalAlpha = 1; });
  const sengTx = () => kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#8f9aa2"); g.addColorStop(0.5, "#d8dee2"); g.addColorStop(1, "#8f9aa2"); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, 2, 1);

  // ================= KOTAK LEBAH =================
  const KAYU_K = () => new T3.MeshStandardMaterial({ map: kayuTx("#b07a46", "#6a4422"), roughness: 0.8 });
  function kotakLebah(o) {
    o = o || {}; const g = new T3.Group(), mK = KAYU_K(), mKaki = mat("#7a5230", 0.85), W = 0.44, D = 0.3, H = 0.22, KAKI = 0.5;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.035, KAKI, 0.035), mKaki, g, sx * (W / 2 - 0.04), KAKI / 2, sz * (D / 2 - 0.04));
    mk(new T3.BoxGeometry(W + 0.04, 0.025, D + 0.04), mKaki, g, 0, KAKI + 0.0125, 0);
    const badan = mk(new T3.BoxGeometry(W, H, D), mK, g, 0, KAKI + 0.025 + H / 2, 0);
    // garis papan
    for (let i = 1; i < 3; i++) mk(new T3.BoxGeometry(W + 0.002, 0.004, D + 0.002), mat("#6a4422", 0.9), g, 0, KAKI + 0.025 + (H * i) / 3, 0, false);
    // tutup + atap seng (engsel di belakang)
    const tutup = grup(g, 0, KAKI + 0.025 + H, -D / 2 - 0.02);
    mk(new T3.BoxGeometry(W + 0.04, 0.02, D + 0.06), mK, tutup, 0, 0.01, D / 2 + 0.02);
    { const s = mk(new T3.BoxGeometry(W + 0.12, 0.008, D + 0.14), mat("#ffffff", 0.5, { metalness: 0.45, map: sengTx() }), tutup, 0, 0.05, D / 2 + 0.03); s.rotation.x = -0.12; }
    // pintu resin (tabung cokelat-gelap seperti corong lilin klanceng)
    const pintuY = KAKI + 0.025 + H * 0.4, mR = mat("#4a2c16", 0.6), pintu = mk(new T3.CylinderGeometry(0.014, 0.026, 0.07, 12, 1, true), mR, g, 0, pintuY, D / 2 + 0.03); pintu.rotation.x = P / 2; pintu.material.side = T3.DoubleSide;
    mk(new T3.CircleGeometry(0.012, 12), mat("#120a04", 1), g, 0, pintuY, D / 2 + 0.066, false);
    // kaleng air di bawah kaki
    const kaleng = grup(g); const mKl = mat("#c8ccd0", 0.35, { metalness: 0.7 }), mAir = mat("#7ab4d8", 0.08, { transparent: true, opacity: 0.8 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (W / 2 - 0.04), z = sz * (D / 2 - 0.04); const k = mk(new T3.CylinderGeometry(0.06, 0.06, 0.11, 18, 1, true), mKl, kaleng, x, 0.055, z); k.material.side = T3.DoubleSide; mk(new T3.CircleGeometry(0.06, 18), mKl, kaleng, x, 0.002, z).rotation.x = -P / 2; mk(new T3.CircleGeometry(0.057, 18), mAir, kaleng, x, 0.09, z, false).rotation.x = -P / 2; }
    kaleng.visible = !!o.kaleng;
    g.traverse((m) => m.isMesh && (m.castShadow = true));
    g.userData = { pintu: new V(0, pintuY, D / 2 + 0.07), atas: KAKI + 0.025 + H, tinggi: KAKI + H + 0.1, kaleng: (on) => (kaleng.visible = !!on), buka: (q) => (tutup.rotation.x = -1.3 * cl(q, 0, 1)), W, D };
    return g;
  }
  function tumpukKotak(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 20, mK = KAYU_K();
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), c = i % 5, b = new T3.Group(); b.position.set((c - 2) * 0.47, r * 0.25 + 0.11, (r % 2) * 0.03); g.add(b);
      mk(new T3.BoxGeometry(0.44, 0.22, 0.3), mK, b); const p = mk(new T3.CylinderGeometry(0.012, 0.02, 0.05, 10), mat("#4a2c16", 0.6), b, 0, -0.02, 0.17); p.rotation.x = P / 2; }
    return g;
  }

  // ================= LEBAH (kawanan) =================
  const gLebah = (() => { const L = [], bd = new T3.SphereGeometry(1, 10, 8); bd.scale(0.006, 0.006, 0.012); L.push([bd, 0]); const ek = new T3.SphereGeometry(1, 10, 8); ek.scale(0.0055, 0.0055, 0.008); ek.translate(0, 0, -0.012); L.push([ek, 1]); const kp = new T3.SphereGeometry(1, 8, 6); kp.scale(0.005, 0.005, 0.005); kp.translate(0, 0, 0.012); L.push([kp, 0]);
    const p = [], n = [], c = [], ix = []; let off = 0; const W = [[0.08, 0.06, 0.05], [0.95, 0.62, 0.16]];
    for (const [g, w] of L) { const a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); c.push(...W[w]); } for (const i of g.index.array) ix.push(i + off); off += a.count; }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T3.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; })();
  const gSayap = (() => { const g = new T3.PlaneGeometry(0.014, 0.008); g.translate(0.007, 0, 0); g.rotateX(-P / 2); return g; })();
  function kawanan(n, o) {
    o = o || {}; const S = o.s || 1, g = new T3.Group(), im = new T3.InstancedMesh(gLebah, new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), n);
    const mS = new T3.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.55, side: T3.DoubleSide, depthWrite: false }), sL = new T3.InstancedMesh(gSayap, mS, n), sR = new T3.InstancedMesh(gSayap, mS, n);
    [im, sL, sR].forEach((m) => { m.frustumCulled = false; m.castShadow = false; m.userData.tanpaTinta = true; g.add(m); });
    const D = []; for (let i = 0; i < n; i++) D.push({ f: rnd(), a: rnd() * P * 2, b: rnd() * P * 2, r: 0.4 + rnd() * 0.6, v: 0.6 + rnd() * 0.8 });
    const dum = new T3.Object3D(), dS = new T3.Object3D(), p = new V(), q = new V(), tmp = new V();
    g.userData.update = (t, Q) => { Q = Q || {}; const N = Math.min(n, Q.n == null ? n : Q.n), mode = Q.mode || "kerubung"; im.count = sL.count = sR.count = N;
      for (let i = 0; i < N; i++) { const d = D[i];
        if (mode === "jalur" && Q.dari && Q.ke && Q.ke.length) { const u = ((t * (Q.v || 0.35) * d.v + d.f) % 1), tj = Q.ke[i % Q.ke.length], k = u < 0.5 ? u * 2 : (1 - u) * 2; p.copy(Q.dari).lerp(tj, ss(0, 1, k)); p.y += Math.sin(k * P) * (Q.lengkung || 0.3) + Math.sin(t * 7 + d.a) * 0.02; tmp.copy(Q.dari).lerp(tj, ss(0, 1, Math.min(1, k + 0.02))); tmp.y += Math.sin(Math.min(1, k + 0.02) * P) * (Q.lengkung || 0.3); if (u >= 0.5) { const x = tmp.clone(); tmp.copy(p).multiplyScalar(2).sub(x); } }
        else { const c = Q.pusat || new V(), R = (Q.r || 0.3) * d.r, H = Q.h || 0.15, ng = mode === "ngumpet"; const ka = t * d.v * 1.6 + d.a; p.set(c.x + Math.cos(ka) * R * (ng ? 0.12 : 1), c.y + Math.sin(t * 2.3 * d.v + d.b) * H * (ng ? 0.1 : 1), c.z + Math.sin(ka * 1.3) * R * (ng ? 0.12 : 1)); const k2 = ka + 0.05; tmp.set(c.x + Math.cos(k2) * R, p.y, c.z + Math.sin(k2 * 1.3) * R); }
        dum.position.copy(p); dum.lookAt(tmp.lengthSq() ? tmp : q.copy(p).add(new V(0, 0, 1))); dum.scale.setScalar(S); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix);
        const kp = Math.sin(t * 90 + d.a) * 0.7; for (const [m, s] of [[sL, 1], [sR, -1]]) { dS.position.copy(p); dS.quaternion.copy(dum.quaternion); dS.rotateY(s > 0 ? 0 : P); dS.rotateZ(s * (0.3 + kp)); dS.translateY(0.004 * S); dS.scale.setScalar(S); dS.updateMatrix(); m.setMatrixAt(i, dS.matrix); } }
      im.instanceMatrix.needsUpdate = sL.instanceMatrix.needsUpdate = sR.instanceMatrix.needsUpdate = true; };
    return g;
  }

  // ================= SEMUT =================
  function semut(n) {
    const g = new T3.Group(), gS = (() => { const L = []; for (const [z, r] of [[0.006, 0.0032], [0, 0.0026], [-0.007, 0.004]]) { const s = new T3.SphereGeometry(1, 8, 6); s.scale(r, r * 0.9, r * 1.2); s.translate(0, r, z); L.push(s); }
      const p = [], nn = [], ix = []; let off = 0; for (const s of L) { const a = s.attributes.position, b = s.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); nn.push(b.getX(i), b.getY(i), b.getZ(i)); } for (const i of s.index.array) ix.push(i + off); off += a.count; }
      const gg = new T3.BufferGeometry(); gg.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); gg.setAttribute("normal", new T3.Float32BufferAttribute(nn, 3)); gg.setIndex(ix); return gg; })();
    const im = new T3.InstancedMesh(gS, mat("#b0281a", 0.45), n); im.frustumCulled = false; im.userData.tanpaTinta = true; g.add(im); const dum = new T3.Object3D(), p = new V(), q = new V();
    g.userData.update = (t, Q) => { const J = Q.jalur, seg = [], L = []; let tot = 0; for (let i = 1; i < J.length; i++) { const l = J[i].distanceTo(J[i - 1]); seg.push(l); tot += l; L.push(tot); }
      const at = (d, out) => { d = cl(d, 0, tot); let i = 0; while (i < L.length - 1 && L[i] < d) i++; const a = i ? L[i - 1] : 0; return out.copy(J[i]).lerp(J[i + 1], (d - a) / seg[i]); };
      const kepala = tot * cl(Q.maju == null ? 1 : Q.maju, 0, 1), bal = Q.balik != null ? (Q.balik ? L[Q.balik - 1] : 0) : null; let c = 0;
      for (let i = 0; i < n; i++) { let d = kepala - i * 0.028 + ((t * 0.04) % 0.028); if (d < 0) continue; let arah = 1; if (bal != null && d > bal) { d = bal - (d - bal); arah = -1; if (d < 0) continue; }
        at(d, p); at(d + 0.01 * arah, q); dum.position.copy(p); dum.position.x += Math.sin(t * 9 + i) * 0.0015; dum.lookAt(q); dum.updateMatrix(); im.setMatrixAt(c++, dum.matrix); }
      im.count = c; im.instanceMatrix.needsUpdate = true; };
    return g;
  }

  // ================= MELON =================
  const netTx = (dasar, garis, busuk) => kv(512, 512, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); c.strokeStyle = garis; c.lineWidth = 3.5; c.globalAlpha = 0.85;
    for (let i = 0; i < 90; i++) { let x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1;
    if (busuk) for (let i = 0; i < 12; i++) { const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 34, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(70,44,20,.95)"); gr.addColorStop(0.7, "rgba(110,80,30,.7)"); gr.addColorStop(1, "rgba(110,80,30,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
  const TX = {}; const txMelon = (j) => TX[j] || (TX[j] = netTx(j === "busuk" ? "#8a9848" : "#94b25a", j === "busuk" ? "#cfc496" : "#e8e4be", j === "busuk"));
  function melon(o) {
    o = o || {}; const j = o.jenis || "mulus", s = o.s || 1, R = 0.09 * s, geo = new T3.SphereGeometry(R, 28, 20);
    if (j === "bengkok") { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); const k = x < 0 ? 0.62 + 0.38 * (1 + x / R) * 0.5 : 1.08; a.setXYZ(i, x * (x < 0 ? 0.78 : 1.12), y * k, z * k); } geo.computeVertexNormals(); }
    geo.scale(1, 0.92, 1); const g = new T3.Group(), m = mk(geo, new T3.MeshStandardMaterial({ map: txMelon(j), roughness: 0.75 }), g, 0, R * 0.9, 0);
    const tg = mk(new T3.CylinderGeometry(0.004 * s, 0.006 * s, 0.03 * s, 6), mat("#6a7a3a", 0.8), g, j === "bengkok" ? R * 0.2 : 0, R * 1.78, 0); tg.rotation.z = 0.3;
    g.userData = { r: R, jenis: j, inti: m }; return g;
  }
  function melonBelah(o) {
    o = o || {}; const s = o.s || 1, R = 0.09 * s, g = new T3.Group();
    const kulit = mk(new T3.SphereGeometry(R, 28, 14, 0, P * 2, P / 2, P / 2), new T3.MeshStandardMaterial({ map: txMelon("mulus"), roughness: 0.75, side: T3.DoubleSide }), g, 0, R, 0);
    const daging = kv(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "#e8a050"); gr.addColorStop(0.3, "#f2b468"); gr.addColorStop(0.55, "#d8e8a0"); gr.addColorStop(0.92, "#b8d888"); gr.addColorStop(1, "#6a8a3a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#f6e6b8"; for (let i = 0; i < 40; i++) { const a = rnd() * 7, r = w * (0.08 + rnd() * 0.12); c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 4, 2, a, 0, 7); c.fill(); } });
    const tm = mk(new T3.CircleGeometry(R * 0.99, 32), new T3.MeshStandardMaterial({ map: daging, roughness: 0.55 }), g, 0, R + 0.0005, 0, false); tm.rotation.x = -P / 2;
    return g;
  }
  function isiBak(o) {   // melon memenuhi bak mobil: 2 lapis rata + gundukan rendah di tengah (asal di lantai bak, p panjang X, l lebar Z)
    o = o || {}; const g = new T3.Group(), s = o.s || 1.3, R = 0.09 * s, d = R * 2.06, p = o.p || 2, l = o.l || 1.4;
    const lapis = (y, geser, saring) => { const nx = Math.floor((p - (geser ? d : 0)) / d), nz = Math.floor((l - (geser ? d : 0)) / d);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i - (nx - 1) / 2) * d + (rnd() - 0.5) * 0.02, z = (j - (nz - 1) / 2) * d + (rnd() - 0.5) * 0.02; if (saring && !saring(x, z)) continue;
        const m = melon({ jenis: "mulus", s: s * (0.94 + rnd() * 0.1) }); m.position.set(x, y + (rnd() - 0.5) * 0.015, z); m.rotation.set(rnd() * 0.6, rnd() * 6, rnd() * 0.6); g.add(m); } };
    const naik = Math.sqrt(d * d - d * d / 2);   // lapis atas duduk di cekungan 4 melon bawah
    lapis(R, false); lapis(R + naik, true); lapis(R + naik * 2, false, (x, z) => (x / (p * 0.36)) ** 2 + (z / (l * 0.3)) ** 2 < 1);
    return g;
  }
  function tumpukMelon(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 18; let i = 0;
    for (let lv = 0; i < n && lv < 4; lv++) { const k = Math.max(1, 6 - lv * 2); for (let a = 0; a < k * 2 && i < n; a++, i++) { const m = melon({ jenis: o.jenis === "campur" ? (rnd() < 0.5 ? "busuk" : "bengkok") : o.jenis, s: 0.9 + rnd() * 0.2 }); const ang = (a / (k * 2)) * P * 2 + lv; const r = 0.08 * k; m.position.set(Math.cos(ang) * r, lv * 0.14, Math.sin(ang) * r * 0.7); m.rotation.set(rnd() * 0.5, rnd() * 6, rnd() * 0.5); g.add(m); } }
    return g;
  }
  // daun melon: bidang bercuping (kanvas alpha) sedikit melengkung
  const txDaun = kv(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); c.fillStyle = "#4e8a2a"; c.beginPath(); for (let i = 0; i <= 200; i++) { const a = (i / 200) * P * 2, r = w * 0.42 * (0.78 + 0.22 * Math.cos(a * 5)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.strokeStyle = "#8ac05a"; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = (i / 5) * P * 2 - P / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w * 0.36, Math.sin(a) * w * 0.36); c.stroke(); } });
  const gDaun = (() => { const g = new T3.PlaneGeometry(0.36, 0.36, 4, 4), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, -(x * x + y * y) * 1.4); } g.computeVertexNormals(); g.rotateX(-P / 2); return g; })();
  const mDaun = () => new T3.MeshStandardMaterial({ map: txDaun, alphaTest: 0.5, side: T3.DoubleSide, roughness: 0.7 });
  function bungaKecil(par, x, y, z, s) { const b = grup(par, x, y, z), mb = mat("#f6d22a", 0.6); for (let i = 0; i < 5; i++) { const k = mk(new T3.SphereGeometry(0.018 * s, 8, 6), mb, b, Math.cos(i * 1.256) * 0.016 * s, 0, Math.sin(i * 1.256) * 0.016 * s, false); k.scale.set(1, 0.3, 0.7); k.rotation.y = -i * 1.256; } mk(new T3.SphereGeometry(0.007 * s, 8, 6), mat("#d88a1a", 0.6), b, 0, 0.004, 0, false); return b; }
  function tanamanMelon(o) {
    o = o || {}; const g = new T3.Group(), daun = [], bunga = [], md = mDaun();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * P * 2 + rnd() * 0.4, r = 0.06 + rnd() * 0.26, hy = 0.08 + rnd() * 0.26; batang(g, new V(Math.cos(a) * r * 0.5, 0.02, Math.sin(a) * r * 0.4), new V(Math.cos(a) * r, hy, Math.sin(a) * r * 0.8), 0.005, mat("#5a8a2a", 0.8), 5); const d = mk(gDaun, md, g, Math.cos(a) * r, hy, Math.sin(a) * r * 0.8); d.rotation.set(-0.35 - rnd() * 0.5, a + P / 2, (rnd() - 0.5) * 0.4); d.userData.s = 0.75 + rnd() * 0.5; daun.push(d); }
    const mBt = mat("#5a8a2a", 0.8); for (let i = 0; i < 4; i++) { const a = rnd() * 6; batang(g, new V(0, 0.02, 0), new V(Math.cos(a) * 0.32, 0.03, Math.sin(a) * 0.25), 0.006, mBt, 6); }
    for (let i = 0; i < 5; i++) { const a = rnd() * 6, r = 0.1 + rnd() * 0.18; bunga.push(bungaKecil(g, Math.cos(a) * r, 0.34 + rnd() * 0.08, Math.sin(a) * r * 0.8, 1.3)); }
    let buah = null; const pasang = (j) => { if (buah) g.remove(buah); buah = j ? melon({ jenis: j }) : null; if (buah) { buah.position.set(0.12, 0.0, 0.16); buah.rotation.y = rnd() * 6; g.add(buah); } g.userData.buahObj = buah; };
    g.userData.set = (q) => { q = Object.assign({ daun: 1, bunga: 0, buah: 0, jenis: "mulus" }, q); daun.forEach((d) => d.scale.setScalar(Math.max(0.001, d.userData.s * (0.25 + 0.75 * q.daun)))); bunga.forEach((b, i) => { const k = cl(q.bunga * 5 - i, 0, 1); b.visible = k > 0.02; b.scale.setScalar(Math.max(0.01, k)); });
      if (q.buah > 0.01) { if (!buah || buah.userData.jenis !== q.jenis) pasang(q.jenis); buah.visible = true; buah.scale.setScalar(Math.max(0.05, q.buah)); } else if (buah) buah.visible = false; };
    g.userData.set(o); return g;
  }
  const mulsaTx = () => kv(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#c8ccd0"); gr.addColorStop(0.5, "#eef0f2"); gr.addColorStop(1, "#b8bcc2"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(120,126,132,.35)"; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(rnd() * w, 0); c.lineTo(rnd() * w, h); c.stroke(); } }, 1, 6);
  function bedengan(o) {
    o = o || {}; const p = o.p || 10, l = o.l || 0.9, g = new T3.Group();
    mk(new T3.BoxGeometry(p, 0.2, l + 0.2), mat("#8a6a44", 0.97), g, 0, 0.08, 0);
    const ms = mk(new T3.BoxGeometry(p, 0.02, l), new T3.MeshStandardMaterial({ map: mulsaTx(), roughness: 0.38, metalness: 0.35 }), g, 0, 0.19, 0); ms.material.map.repeat.set(1, p / 1.5);
    g.userData = { atas: 0.2 }; return g;
  }
  // ================= KENIKIR =================
  function kenikir(o) {
    o = o || {}; const g = new T3.Group(), n = o.n || 9, mBt = mat("#4a7a2a", 0.8), mK = [mat("#f2a21a", 0.6), mat("#f6c82a", 0.6), mat("#e8781a", 0.6)], mI = mat("#a8601a", 0.7), item = [];
    for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 0.5, z = (rnd() - 0.5) * 0.3, h = 0.55 + rnd() * 0.35, b = grup(g, x, 0, z); batang(b, new V(0, 0, 0), new V((rnd() - 0.5) * 0.1, h, 0), 0.006, mBt, 6);
      for (let k = 0; k < 3; k++) { const d = mk(new T3.PlaneGeometry(0.05, 0.12), mat("#5a9a32", 0.75, { side: T3.DoubleSide }), b, 0, h * (0.3 + k * 0.18), 0, false); d.rotation.set(0.6, k * 2.1, 0.3); }
      const kp = grup(b, 0, h, 0), mm = mK[i % 3]; for (let k = 0; k < 8; k++) { const pt = mk(new T3.SphereGeometry(0.02, 8, 6), mm, kp, Math.cos(k * 0.785) * 0.024, 0, Math.sin(k * 0.785) * 0.024, false); pt.scale.set(1, 0.22, 0.55); pt.rotation.y = -k * 0.785; } mk(new T3.SphereGeometry(0.01, 8, 6), mI, kp, 0, 0.004, 0, false); kp.rotation.x = -0.4; item.push(b); }
    g.userData.tumbuh = (q) => item.forEach((b, i) => { const k = cl(q * 1.3 - (i / n) * 0.3, 0, 1); b.visible = k > 0.02; b.scale.setScalar(Math.max(0.02, k)); }); g.userData.tumbuh(o.tumbuh == null ? 1 : o.tumbuh); return g;
  }
  // ================= BUNGA MELON MAKRO (dunia penjelas) =================
  function bungaMelon(o) {
    o = o || {}; const g = new T3.Group(), mK = mat("#ffd52a", 0.55, { side: T3.DoubleSide }), kel = [], R = 0.25;
    const gK = (() => { const s = new T3.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-0.1, 0.06, -0.12, 0.2, 0, R); s.bezierCurveTo(0.12, 0.2, 0.1, 0.06, 0, 0); const k = new T3.ShapeGeometry(s, 12), a = k.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setZ(i, y * y * 1.2); } k.computeVertexNormals(); return k; })();
    const kp = grup(g, 0, 0.2, 0);
    for (let i = 0; i < 5; i++) { const p = grup(kp); p.rotation.y = i * 1.2566; const k = mk(gK, mK, p, 0, 0, 0.02); k.rotation.x = -P / 2 + 0.18; kel.push(k); }
    mk(new T3.CylinderGeometry(0.035, 0.05, 0.05, 14), mat("#9ab83a", 0.7), kp, 0, -0.02, 0);
    // benang sari (jantan) / kepala putik 3 cuping (betina)
    const tengah = grup(kp, 0, 0.02, 0);
    if (o.betina) for (let i = 0; i < 3; i++) { const c = mk(new T3.SphereGeometry(0.026, 12, 8), mat("#e8c02a", 0.5), tengah, Math.cos(i * 2.09) * 0.022, 0.035, Math.sin(i * 2.09) * 0.022); c.scale.set(1, 0.7, 1); }
    else for (let i = 0; i < 3; i++) { const c = mk(new T3.CylinderGeometry(0.012, 0.016, 0.06, 8), mat("#f2c018", 0.5), tengah, Math.cos(i * 2.09) * 0.02, 0.03, Math.sin(i * 2.09) * 0.02); c.rotation.z = Math.cos(i * 2.09) * 0.2; }
    // serbuk: butir kuning
    const serbuk = new T3.InstancedMesh(new T3.SphereGeometry(0.0055, 6, 4), mat("#ffb81a", 0.4, { emissive: lin("#6a4400") }), 60), dum = new T3.Object3D(); serbuk.userData.tanpaTinta = true; tengah.add(serbuk);
    for (let i = 0; i < 60; i++) { const a = rnd() * 7, r = rnd() * 0.04; dum.position.set(Math.cos(a) * r, 0.05 + rnd() * 0.03, Math.sin(a) * r); dum.updateMatrix(); serbuk.setMatrixAt(i, dum.matrix); } serbuk.count = o.betina ? 0 : 60;
    // tangkai + bakal buah (betina)
    batang(g, new V(0, -0.6, 0), new V(0, 0.15, 0), 0.018, mat("#5a8a2a", 0.8));
    const bakal = grup(g, 0, 0.12, 0); if (o.betina) { const b = mk(new T3.SphereGeometry(0.05, 18, 12), new T3.MeshStandardMaterial({ map: txMelon("mulus"), roughness: 0.7, color: lin("#cfe8a0") }), bakal); b.scale.set(1, 1.25, 1); bakal.position.y = 0.1; kp.position.y = 0.22; }
    g.userData = { serbuk: (q) => (serbuk.count = Math.round(60 * cl(q, 0, 1))), mekar: (q) => kel.forEach((k) => (k.rotation.x = -P / 2 + 0.18 + (1 - cl(q, 0, 1)) * 1.25)), bakal, kepala: kp };
    g.traverse((m) => m.isMesh && (m.castShadow = true)); return g;
  }
  // ================= SEMPROT =================
  function tangkiSemprot() {
    const g = new T3.Group(), mT = mat("#e8c21a", 0.5), mH = mat("#2a2a2e", 0.6);
    const tk = mk(new T3.BoxGeometry(0.34, 0.46, 0.17), mT, g, 0, 0, 0); mk(new T3.CylinderGeometry(0.05, 0.05, 0.04, 14), mat("#d83a2a", 0.5), g, 0.08, 0.25, 0);
    for (const sx of [-0.1, 0.1]) { const t = mk(new T3.TorusGeometry(0.16, 0.012, 6, 16, P), mH, g, sx, 0.02, 0.1); t.rotation.set(0, P / 2, P / 2); }
    const tongkat = grup(g, -0.18, -0.2, 0.05); const b = mk(new T3.CylinderGeometry(0.008, 0.008, 0.7, 8), mat("#9aa0a6", 0.3, { metalness: 0.7 }), tongkat, 0, 0.35, 0); const ujung = grup(tongkat, 0, 0.71, 0); mk(new T3.ConeGeometry(0.018, 0.04, 10), mH, ujung, 0, 0, 0);
    g.userData = { ujung, tongkat }; return g;
  }
  const txKabut = kv(128, 128, (c, w, h) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(235,245,235,.8)"); gr.addColorStop(0.75, "rgba(170,200,175,.35)"); gr.addColorStop(1, "rgba(170,200,175,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  function kabut(n) {
    n = n || 60; const g = new T3.Group(), L = [], geo = new T3.PlaneGeometry(1, 1);
    for (let i = 0; i < n; i++) { const s = new T3.Mesh(geo, new T3.MeshBasicMaterial({ map: txKabut, transparent: true, depthWrite: false, opacity: 0, color: 0xb4d0a4 })); s.userData.f = rnd(); s.userData.j = new V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5); s.userData.tanpaTinta = true; s.castShadow = false; s.renderOrder = 5; g.add(s); L.push(s); }
    g.userData.update = (t, Q) => { const kuat = cl(Q.kuat == null ? 1 : Q.kuat, 0, 1), jauh = Q.jauh || 1.6, ar = (Q.arah || new V(0, 0, 1)).clone().normalize(), an = Q.angin || new V();
      L.forEach((s) => { const u = (t * 0.55 + s.userData.f) % 1, d = u * jauh; s.position.copy(Q.asal).addScaledVector(ar, d).addScaledVector(an, u * u * 2).addScaledVector(s.userData.j, u * 0.5); s.position.y += u * 0.15; const sc = (0.05 + u * 0.5) * (Q.skala || 1); s.scale.set(sc, sc, sc); if (Q.cam) s.quaternion.copy(Q.cam.quaternion); s.material.opacity = kuat * 0.9 * Math.min(1, u * 6) * (1 - u * u); }); };
    return g;
  }
  // ================= PUDING & DAPUR =================
  const txStiker = kv(256, 256, (c, w, h) => { c.fillStyle = "#ffd21a"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = "#2a1a0a"; c.stroke();
    // lebah lucu
    c.fillStyle = "#2a1a0a"; c.beginPath(); c.ellipse(128, 96, 34, 26, 0, 0, 7); c.fill(); c.fillStyle = "#ffd21a"; c.fillRect(110, 76, 9, 40); c.fillRect(132, 76, 9, 40); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(104, 66, 18, 12, -0.5, 0, 7); c.ellipse(152, 66, 18, 12, 0.5, 0, 7); c.fill();
    c.fillStyle = "#2a1a0a"; c.textAlign = "center"; c.font = "900 30px Arial Black, Arial"; c.fillText("DIJAGAIN", 128, 166); c.font = "900 36px Arial Black, Arial"; c.fillText("TAWON", 128, 204); });
  function cupPuding(o) {
    o = o || {}; const g = new T3.Group(), mC = new T3.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.15, side: T3.DoubleSide, depthWrite: false });
    mk(new T3.CylinderGeometry(0.04, 0.032, 0.065, 20, 1, true), mC, g, 0, 0.0325, 0, false);
    mk(new T3.CylinderGeometry(0.037, 0.031, 0.05, 20), mat("#9ad86a", 0.3, { emissive: lin("#1a3a0a") }), g, 0, 0.027, 0);
    mk(new T3.CylinderGeometry(0.038, 0.037, 0.008, 20), mat("#f2c84a", 0.25), g, 0, 0.056, 0, false);   // lapisan madu
    const tt = mk(new T3.CylinderGeometry(0.043, 0.043, 0.006, 20), mC, g, 0, 0.068, 0, false);
    if (o.stiker !== false) { const s = mk(new T3.CircleGeometry(0.03, 24), new T3.MeshStandardMaterial({ map: txStiker, roughness: 0.5 }), g, 0, 0.0715, 0, false); s.rotation.x = -P / 2; g.userData.stiker = s; }
    return g;
  }
  function deretPuding(o) { o = o || {}; const g = new T3.Group(), n = o.n || 10, m = o.m || 4; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = cupPuding({ stiker: o.stiker }); c.position.set((i - (n - 1) / 2) * 0.095, 0, (j - (m - 1) / 2) * 0.095); g.add(c); } return g; }
  function toplesMadu() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.05, 0.05, 0.12, 18), mat("#d8901a", 0.15, { transparent: true, opacity: 0.85, emissive: lin("#3a2000") }), g, 0, 0.06, 0); mk(new T3.CylinderGeometry(0.052, 0.052, 0.025, 18), mat("#c83a2a", 0.5), g, 0, 0.13, 0); return g; }
  function kalengTabungan() { const g = new T3.Group(), m = mat("#d83a3a", 0.45, { metalness: 0.4 }); mk(new T3.CylinderGeometry(0.06, 0.06, 0.14, 20), m, g, 0, 0.07, 0); mk(new T3.BoxGeometry(0.04, 0.003, 0.008), mat("#111", 1), g, 0, 0.141, 0, false); return g; }
  function tampahKue() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.28, 0.26, 0.04, 24), mat("#c8a060", 0.9), g, 0, 0.02, 0); const W = ["#e8c06a", "#6aa84a", "#f0e8d8", "#b8603a"]; for (let i = 0; i < 18; i++) { const a = rnd() * 7, r = rnd() * 0.2; const k = mk(new T3.BoxGeometry(0.05, 0.03, 0.05), mat(W[i % 4], 0.7), g, Math.cos(a) * r, 0.055, Math.sin(a) * r); k.rotation.y = rnd() * 3; } return g; }
  function pisau() {   // pisau melon: gagang 11 cm, bilah 22 cm x 4 cm (sumbu x = lebar bilah, y = tebal, z = panjang)
    const g = new T3.Group(); mk(new T3.BoxGeometry(0.026, 0.018, 0.11), mat("#3a2a1e", 0.6), g, 0, 0, -0.055); mk(new T3.BoxGeometry(0.04, 0.003, 0.22), mat("#d8dce0", 0.2, { metalness: 0.85 }), g, 0, 0, 0.11); mk(new T3.BoxGeometry(0.006, 0.0035, 0.22), mat("#f4f6f8", 0.1, { metalness: 0.9 }), g, -0.017, 0, 0.11, false); return g; }
  function mangkukHancur() {   // mangkuk keramik TERBUKA ke atas (dulu terbalik jadi kubah) berisi melon hancur: permukaan bergelombang + potongan dadu
    const g = new T3.Group(), kr = mat("#f4f2ec", 0.35, { side: T3.DoubleSide });
    mk(new T3.SphereGeometry(0.12, 28, 12, 0, P * 2, P / 2, P / 2), kr, g, 0, 0.12, 0); mk(new T3.TorusGeometry(0.12, 0.007, 8, 32), kr, g, 0, 0.12, 0, false).rotation.x = P / 2;
    mk(new T3.CylinderGeometry(0.05, 0.055, 0.015, 20), kr, g, 0, 0.007, 0);   // kaki mangkuk
    const isi = new T3.CircleGeometry(0.112, 32, 0, P * 2); const a = isi.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), r = Math.hypot(x, y); a.setZ(i, r < 0.1 ? 0.008 * Math.sin(x * 90) * Math.cos(y * 80) + 0.006 : 0); } isi.computeVertexNormals();
    mk(isi, mat("#c8e48a", 0.45), g, 0, 0.088, 0, false).rotation.x = -P / 2;
    const W = ["#b8dc78", "#d6ec9a", "#f2b468", "#a8d06a"]; for (let i = 0; i < 16; i++) { const r = 0.02 + rnd() * 0.07, an = rnd() * P * 2, d = mk(new T3.BoxGeometry(0.022, 0.016, 0.02), mat(W[i % 4], 0.45), g, Math.cos(an) * r, 0.098 + rnd() * 0.008, Math.sin(an) * r, false); d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
    return g; }
  function talenan() { const g = new T3.Group(); mk(new T3.BoxGeometry(0.42, 0.02, 0.3), mat("#c89a62", 0.7), g, 0, 0.01, 0); mk(new T3.BoxGeometry(0.06, 0.021, 0.03), mat("#a87a48", 0.7), g, 0.24, 0.01, 0); return g; }
  function gunungMelon(o) {   // tumpukan besar melon menempel dinding: asal di kaki dinding (tengah), memanjang X sepanjang p, menjorok +Z sedalam l, tinggi h di dinding
    o = o || {}; const g = new T3.Group(), p = o.p || 1.5, l = o.l || 1, h = o.h || 0.8, s = o.s || 1.15, R = 0.09 * s, d = R * 2.02;
    const tinggi = (x, z) => { const ujung = Math.min(x + p / 2, p / 2 - x); return Math.max(0, h * (1 - z / l) - Math.max(0, (l * 0.7 - ujung)) * (h / l) * 1.1); };
    for (let j = 0; ; j++) { const y = R + j * d * 0.8; if (y > h + R) break; const gx = (j % 2) * d * 0.5, gz = (j % 2) * d * 0.5;
      for (let x = -p / 2 + R + gx; x <= p / 2 - R; x += d) for (let z = R + gz; z <= l; z += d) { const hz = tinggi(x, z); if (y > hz + R * 0.4 || hz - y > d * 2.2) continue;
        const jn = o.jenis === "campur" ? (rnd() < 0.55 ? "busuk" : "bengkok") : o.jenis || "bengkok", m = melon({ jenis: jn, s: s * (0.9 + rnd() * 0.18) });
        m.position.set(x + (rnd() - 0.5) * 0.04, y + (rnd() - 0.5) * 0.02, z + (rnd() - 0.5) * 0.04); m.rotation.set((rnd() - 0.5) * 1.2, rnd() * 6, (rnd() - 0.5) * 1.2); g.add(m); } }
    return g; }
  function kartuID(o) {
    o = o || {}; const g = new T3.Group(), teks = o.teks || "KARYAWAN", wr = o.warna || (teks === "PEMASOK" ? "#e8761a" : "#2a4a8a");
    const tx = kv(128, 192, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = wr; c.fillRect(0, 0, w, 52); c.fillStyle = "#fff"; c.font = "900 20px Arial"; c.textAlign = "center"; c.fillText(teks, w / 2, 34); c.fillStyle = "#c8ccd0"; c.fillRect(34, 66, 60, 70); c.fillStyle = "#222"; c.font = "700 18px Arial"; c.fillText("WULAN", w / 2, 164); });
    const tali = mat(wr, 0.7); batang(g, new V(-0.06, 0, 0), new V(0, -0.2, 0.01), 0.004, tali, 6); batang(g, new V(0.06, 0, 0), new V(0, -0.2, 0.01), 0.004, tali, 6);
    const k = mk(new T3.BoxGeometry(0.06, 0.09, 0.003), new T3.MeshStandardMaterial({ map: tx, roughness: 0.4 }), g, 0, -0.25, 0.012); g.userData = { kartu: k }; return g;
  }

  window.PropLebah = { kotakLebah, tumpukKotak, kawanan, semut, melon, melonBelah, tumpukMelon, isiBak, gunungMelon, talenan, tanamanMelon, bedengan, kenikir, bungaMelon, tangkiSemprot, kabut, cupPuding, deretPuding, toplesMadu, kalengTabungan, tampahKue, pisau, mangkukHancur, kartuID };
})();
