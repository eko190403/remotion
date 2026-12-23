/* SET "LEBAH MELON" — SetLebah.buat(K) -> { grup, T (titik dunia), kotak[20], gubuk, pikap, gerobak, motor, lapak, pabrik, penjelas, atur(q), update(t), bedengZ[], tanamanDi(x,z) }
   Kamera utama dari +Z. Satuan meter.
   KEBUN WULAN: 8 bedengan bermulsa perak memanjang X (x -7..7), z BZ = -2,4 .. -12,9 (jarak 1,5; lebar 0,9; celah 0,6 tempat kotak "tengah").
     Tanaman instanced tiap 0,75 m (19 per bedengan). Sisi TIMUR (x > 3,5) = sisi mepet kebun Pak Harjo (buah bengkok bila atur.bengkok).
     Kenikir di pinggir depan kebun z -1,25 (x -6,6..6,6). 20 kotak lebah: "pinggir" (2 baris di z -0,35 / 0,25 depan kenikir) · "tengah" (di celah bedengan) · "gerobak" (disembunyikan, dibawa adegan).
   PAGAR bambu rendah x 7,9 (z -1..-13,6). KEBUN PAK HARJO x 8,6..19 (bedengan tanah tanpa mulsa, tanaman instanced, buah jarang bila atur.harjoBuah kecil).
   GUBUK terbuka x -10,6, z -4,2 (lantai 3,6 × 2,8; dinding anyaman di belakang z -5,6 dan kiri x -12,4; depan & kanan terbuka). Bale bambu di kiri-belakang, meja kerja kanan-depan (T.meja).
     Seragam biru tergantung di dinding belakang (T.seragam). Tumpukan melon bengkok di pojok kanan-belakang (T.tumpuk), keranjang sampah (T.sampah).
   JALAN tanah z 3,4 (lebar 3,4) memanjang X -40..110. Jalan masuk kebun dari jalan ke gubuk (x -8). Pikap parkir T.pikap.
   PABRIK x 60: pagar tembok z -2 (x 44..82), gerbang lebar 7 di x 60, papan nama di atas gerbang, pos satpam x 65,4 z -0,6 (loket menghadap -X ke lorong gerbang, T.loket).
     Gedung pabrik z -16. Kantin di dalam x 53,5 z -8 (atap, etalase, meja panjang; T.kantin = depan etalase).
   LAPAK PENJUAL LEBAH x 46 z 6,4 (seberang jalan, menghadap -Z): meja + 20 kotak bertumpuk + papan.
   Rumah warga di sepanjang jalan (z 9,5) untuk adegan jualan kue subuh.
   DUNIA PENJELAS z 120: lantai krem lembut + dinding lengkung; bunga jantan (x -0,55) & betina (x 0,55), kamera menghadap -Z dari z ±121,5.
   atur({ daun 0..1, bunga 0..1, buah 0..1, bengkok bool, panen 0..1 (buah mulus diangkut), kenikir 0..1, kotak "pinggir"|"tengah"|"gerobak"|"lapak", kaleng bool,
          harjoBuah 0..1, harjoDaun 0..1, basah 0..1, tumpuk 0..1 (tumpukan bengkok di gubuk), busuk 0..1, seragam bool, luas bool (lahan tambahan musim 2), meja bool }) */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear(), PL = PropLebah;
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (g, m, par, x, y, z, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; if (par) par.add(o); return o; };
  const grup = (par, x, y, z, ry) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (par) par.add(g); return g; };
  let sd = 4417; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const kv = (w, h, fn, rx, ry) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 16; if (rx) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  const bintik = (dasar, W, n, r) => (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = W[i % W.length]; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, r * (0.4 + rnd()), r * 0.6 * (0.4 + rnd()), rnd() * 3, 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const papan = (teks, bg, fg, sub) => kv(1024, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let uk = sub ? 100 : 120; do c.font = `900 ${uk--}px Arial Black, Arial`; while (c.measureText(teks).width > w - 70); c.fillText(teks, w / 2, sub ? h * 0.4 : h / 2); if (sub) { c.font = "700 46px Arial"; c.fillText(sub, w / 2, h * 0.78); } });
  const sengTx = (rx) => kv(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#8f9aa2"); g.addColorStop(0.5, "#d8dee2"); g.addColorStop(1, "#8f9aa2"); c.fillStyle = g; c.fillRect(x, 0, 16, h); } }, rx || 4, 1);
  const anyamTx = (rx, ry) => kv(256, 256, (c, w, h) => { c.fillStyle = "#c8a468"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { const a = ((x + y) / 16) % 2; c.fillStyle = a ? "#b8925a" : "#d8b478"; c.fillRect(x + 1, y + 1, 14, 14); c.strokeStyle = "rgba(90,60,30,.35)"; c.strokeRect(x + 0.5, y + 0.5, 15, 15); } }, rx, ry);
  const plesterTx = (hue) => kv(512, 512, bintik(hue || "#e4e0d6", ["#d8d4ca", "#eeeae0", "#cfcabc"], 1600, 7), 3, 2);
  const batang = (par, a, b, r, m, seg) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), seg || 8), m, par); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()); return o; };

  // ---------- daun & bunga instanced untuk ladang ----------
  const txDaun = kv(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); c.fillStyle = "#4e8a2a"; c.beginPath(); for (let i = 0; i <= 200; i++) { const a = (i / 200) * P * 2, r = w * 0.42 * (0.78 + 0.22 * Math.cos(a * 5)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.strokeStyle = "#8ac05a"; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = (i / 5) * P * 2 - P / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * w * 0.36, Math.sin(a) * w * 0.36); c.stroke(); } });
  const gDaun = (() => { const g = new T3.PlaneGeometry(0.42, 0.42, 3, 3), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, -(x * x + y * y) * 1.4); } g.computeVertexNormals(); g.rotateX(-P / 2); return g; })();
  const _sv = new V();
  function sulur(x, z, y, F, sg, u, tm) {   // titik di sulur utama: dari pangkal (u 0) ke ujung (u 1) sepanjang X, berkelok sedikit di Z
    return new V(x + sg * 0.4 * u * (0.45 + 0.55 * tm), y + 0.018 + 0.01 * Math.sin(u * 9 + F[2]), z + 0.09 * Math.sin(u * 4.2 + F[2] + (sg > 0 ? 0 : 2)) * u);
  }
  function ladang(par, titik, o) {   // titik: [[x,z],...] -> InstancedMesh daun/bunga/buah; userData.set(q)
    const nD = 16, nS = 6, n = titik.length, dM = new T3.MeshStandardMaterial({ map: txDaun, alphaTest: 0.5, side: T3.DoubleSide, roughness: 0.72, color: lin(o.warnaDaun || "#ffffff") });
    const D = new T3.InstancedMesh(gDaun, dM, n * nD); D.castShadow = true; D.receiveShadow = true; D.userData.tanpaTinta = true; par.add(D);
    const gBt = (r0, r1) => { const g = new T3.CylinderGeometry(r1, r0, 1, 6, 1); g.translate(0, 0.5, 0); return g; };
    const sulM = mat(o.warnaSulur || "#5e8c2c", 0.7), SL = new T3.InstancedMesh(gBt(0.014, 0.012), sulM, n * nS), TK = new T3.InstancedMesh(gBt(0.008, 0.006), mat(o.warnaSulur || "#6e9c34", 0.7), n * nD);
    [SL, TK].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.userData.tanpaTinta = true; par.add(m); });
    const bG = new T3.SphereGeometry(0.03, 8, 6); bG.scale(1, 0.4, 1); const B = new T3.InstancedMesh(bG, mat("#f6d22a", 0.55, { emissive: lin("#3a2a00") }), n * 3); B.userData.tanpaTinta = true; par.add(B);
    const iM = PL.melon({ jenis: "mulus", s: 1.35 }).userData.inti, iB = PL.melon({ jenis: "bengkok", s: 1.35 }).userData.inti, RM = 0.09 * 1.35;
    const mul = new T3.InstancedMesh(iM.geometry, iM.material, n), bk = new T3.InstancedMesh(iB.geometry, iB.material, n);
    [mul, bk].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.userData.tanpaTinta = true; par.add(m); });
    const acak = titik.map(() => Array.from({ length: nD }, () => [rnd() * P * 2, 0.04 + rnd() * 0.3, 0.05 + rnd() * 0.24, rnd(), rnd()]));
    const fase = titik.map(() => [rnd(), rnd(), rnd() * 6, rnd()]), Y1 = new V(0, 1, 0), Ad = new V(), Dd = new V(), Sd = new V(), M = new T3.Matrix4(), Q = new T3.Quaternion(), E = new T3.Euler(), S = new V(), Pp = new V(), nol = new T3.Matrix4().makeScale(0, 0, 0);
    let kunci = "";
    function set(q) {
      const k = JSON.stringify(q); if (k === kunci) return; kunci = k;
      titik.forEach(([x, z, y0], i) => { const y = y0 || 0, A = acak[i], F = fase[i];
        A.forEach(([a, r, hy, s1, s2], j) => { const tm = cl(q.daun * 1.25 - s1 * 0.25, 0, 1), sc = (0.25 + 0.75 * tm) * (0.75 + 0.5 * s2) * (q.daunSkala || 1);
          if (tm < 0.02) { D.setMatrixAt(i * nD + j, nol); TK.setMatrixAt(i * nD + j, nol); return; }
          // daun menempel di sulur utama yang merambat sepanjang bedengan (kiri/kanan pangkal), tangkai pendek naik dari sulur
          const sg = j % 2 ? 1 : -1, u = cl(r / 0.34, 0.05, 1), ax = sulur(x, z, y, F, sg, u, tm);
          Pp.set(ax.x + Math.cos(a) * 0.07, ax.y + (0.05 + hy * 0.55) * (0.5 + 0.5 * tm), ax.z + Math.sin(a) * 0.12); E.set(-0.25 - s2 * 0.4, a + P / 2, (s1 - 0.5) * 0.4); Q.setFromEuler(E); S.setScalar(sc); M.compose(Pp, Q, S); D.setMatrixAt(i * nD + j, M);
          Dd.copy(Pp).sub(ax); const L = Dd.length() * 0.95; Q.setFromUnitVectors(Y1, Dd.normalize()); S.set(1, Math.max(0.01, L), 1); M.compose(ax, Q, S); TK.setMatrixAt(i * nD + j, M); });
        // sulur utama: 2 cabang × 3 ruas, berkelok di atas mulsa
        const tmS = cl(q.daun * 1.25, 0, 1);
        for (let c = 0; c < 2; c++) for (let g = 0; g < 3; g++) { const id = i * nS + c * 3 + g; if (tmS < 0.02) { SL.setMatrixAt(id, nol); continue; }
          const sg = c ? 1 : -1, p0 = sulur(x, z, y, F, sg, g / 3, tmS), p1 = sulur(x, z, y, F, sg, (g + 1) / 3, tmS); Ad.copy(p0); Dd.copy(p1).sub(p0); const L = Dd.length();
          Q.setFromUnitVectors(Y1, Dd.normalize()); S.set(1, Math.max(0.01, L), 1); M.compose(Ad, Q, S); SL.setMatrixAt(id, M); }
        for (let b = 0; b < 3; b++) { const kb = cl(q.bunga * 3 - b - F[3] * 0.5, 0, 1); if (kb < 0.05) { B.setMatrixAt(i * 3 + b, nol); continue; } const a = F[2] + b * 2.1; Pp.set(x + Math.cos(a) * 0.16, y + 0.36 + b * 0.02, z + Math.sin(a) * 0.12); S.setScalar(kb); Q.identity(); M.compose(Pp, Q, S); B.setMatrixAt(i * 3 + b, M); }
        const timur = (q.bengkokDari != null && x > q.bengkokDari), jadi = (q.jadi == null ? 1 : q.jadi) > F[1], diangkut = !timur && q.panen > F[0], bs = q.buah * (q.buahSkala || 1);
        const ada = bs > 0.02 && jadi && !diangkut;
        Pp.set(x + 0.12, y + RM * 0.85 * bs, z + 0.16);
        if (ada && !timur) { E.set(0, F[2], 0); Q.setFromEuler(E); S.setScalar(bs); M.compose(Pp, Q, S); mul.setMatrixAt(i, M); } else mul.setMatrixAt(i, nol);
        if (ada && timur) { E.set(0, F[2], 0); Q.setFromEuler(E); S.setScalar(bs); M.compose(Pp, Q, S); bk.setMatrixAt(i, M); } else bk.setMatrixAt(i, nol); });
      [D, B, mul, bk, SL, TK].forEach((m) => (m.instanceMatrix.needsUpdate = true));
    }
    return { set, daun: D, bunga: B, mulus: mul, bengkok: bk };
  }

  function buat(K) {
    const { scene } = K, G = new T3.Group(); scene.add(G); SetKampung.rapi = true;
    K.R.shadowMap.enabled = true; K.R.shadowMap.type = T3.PCFSoftShadowMap;
    Object.assign(Suasana.PRESET.siang, { arah: [-0.42, 0.62, 0.66] }); Object.assign(Suasana.PRESET.senja, { arah: [-0.55, 0.24, 0.62] }); Object.assign(Suasana.PRESET.pagi, { arah: [-0.62, 0.5, 0.6] });
    { const c = K.W.sun.shadow.camera; c.left = c.bottom = -18; c.right = c.top = 18; c.far = 70; c.updateProjectionMatrix(); K.W.sun.shadow.mapSize.set(4096, 4096); }
    SetKampung.latarJauh(G, { kecuali: 70, rumah: [] });
    const datar = (w, d, m, x, y, z) => { const o = mk(new T3.PlaneGeometry(w, d), m, G, x, y, z); o.rotation.x = -P / 2; o.castShadow = false; return o; };
    const rumputM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#ffffff", ["#e6e6e6", "#f6f6f6", "#d8d8d8"], 2600, 6), 40, 22), color: lin("#86b052"), roughness: 0.96 });
    datar(180, 70, rumputM, 35, 0, -2); datar(520, 200, rumputM, 35, -0.04, -60);
    const jalanM = new T3.MeshStandardMaterial({ map: kv(1024, 256, bintik("#c8a874", ["#b8986a", "#d8b884", "#a8885a"], 2600, 5), 30, 1), roughness: 0.97 });
    datar(160, 3.4, jalanM, 35, 0.01, 3.4);
    const tanahM = new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#9a7a52", ["#8a6a44", "#aa8a5e", "#7a5a3a"], 2200, 5), 10, 8), roughness: 0.98 });
    datar(15.4, 12.6, tanahM, 0, 0.008, -7.6);     // lahan kebun Wulan
    datar(11.4, 12.6, tanahM, 13.8, 0.008, -7.6);  // lahan Pak Harjo
    datar(1.4, 4.2, jalanM, -8.2, 0.011, 0.4);       // jalan masuk ke gubuk
    datar(7, 2.3, new T3.MeshStandardMaterial({ map: kv(512, 512, bintik("#b89c6e", ["#a88c60", "#c8ac7e"], 1400, 5), 4, 2), roughness: 0.97 }), -10.4, 0.012, -1.55);   // berhenti di tepi lantai gubuk (z -2,7)   // halaman gubuk

    // ---------- KEBUN WULAN ----------
    const BZ = Array.from({ length: 8 }, (_, i) => -2.4 - i * 1.5), XS = Array.from({ length: 19 }, (_, i) => -6.75 + i * 0.75);
    const bedengW = BZ.map((z) => { const b = PL.bedengan({ p: 14.4, l: 0.9 }); b.position.set(0, 0, z); G.add(b); return b; });
    const titikW = []; BZ.forEach((z) => XS.forEach((x) => titikW.push([x + (rnd() - 0.5) * 0.08, z + (rnd() - 0.5) * 0.06, 0.2])));
    const LW = ladang(G, titikW, {});
    // lahan tambahan musim 2 (barat gubuk tak dipakai: tambah di belakang, z -14,4 .. -18,9)
    const luasG = grup(G); const BZ2 = [-14.4, -15.9, -17.4, -18.9]; BZ2.forEach((z) => { const b = PL.bedengan({ p: 14.4, l: 0.9 }); b.position.set(0, 0, z); luasG.add(b); });
    luasG.add(datar(15.4, 6.4, tanahM, 0, 0.007, -16.6));
    const titikW2 = []; BZ2.forEach((z) => XS.forEach((x) => titikW2.push([x + (rnd() - 0.5) * 0.08, z, 0.2]))); const LW2 = ladang(luasG, titikW2, {});
    // kenikir
    const kenikir = []; for (let i = 0; i < 17; i++) { const k = PL.kenikir({ n: 7 }); k.position.set(-6.4 + i * 0.8, 0, -1.25 + (rnd() - 0.5) * 0.15); k.rotation.y = rnd() * 6; G.add(k); kenikir.push(k); }
    // 20 kotak lebah
    const kotak = []; for (let i = 0; i < 20; i++) { const k = PL.kotakLebah(); G.add(k); kotak.push(k); }
    const POS_PINGGIR = kotak.map((_, i) => [-5.7 + (i % 10) * 1.27, i < 10 ? -0.45 : 0.2, 0]);
    const POS_TENGAH = kotak.map((_, i) => { const g = i % 4, c = Math.floor(i / 4); return [-5.6 + c * 2.8 + (g % 2) * 0.9, BZ[g * 2] - 0.75, P / 2 * 0]; });
    // ---------- PAGAR BAMBU + KEBUN PAK HARJO ----------
    const bambuM = mat("#c8a65a", 0.7), bambuT = mat("#a8884a", 0.75);
    for (let z = -1.0; z >= -13.6; z -= 0.9) mk(new T3.CylinderGeometry(0.03, 0.035, 1.0, 7), bambuT, G, 7.9, 0.5, z);
    for (const y of [0.35, 0.8]) { const r = mk(new T3.CylinderGeometry(0.022, 0.022, 12.8, 7), bambuM, G, 7.9, y, -7.3); r.rotation.x = P / 2; }
    const BZH = Array.from({ length: 8 }, (_, i) => -2.4 - i * 1.5), XH = Array.from({ length: 14 }, (_, i) => 9.0 + i * 0.75);
    BZH.forEach((z) => mk(new T3.BoxGeometry(10.8, 0.18, 1.0), mat("#7a5a38", 0.98), G, 13.9, 0.07, z));
    const titikH = []; BZH.forEach((z) => XH.forEach((x) => titikH.push([x + (rnd() - 0.5) * 0.1, z + (rnd() - 0.5) * 0.08, 0.16])));
    const LH = ladang(G, titikH, { warnaDaun: "#e8f0c8" });
    // gubuk kecil Pak Harjo (tempat tangki) di ujung kebunnya
    { const g = grup(G, 17.6, 0, -0.6); for (const x of [-0.9, 0.9]) for (const z of [-0.7, 0.7]) mk(new T3.BoxGeometry(0.08, 2.1, 0.08), mat("#7a5a34"), g, x, 1.05, z); const a = mk(new T3.BoxGeometry(2.2, 0.04, 1.8), mat("#ffffff", 0.5, { metalness: 0.4, map: sengTx(3) }), g, 0, 2.15, 0); a.rotation.x = 0.1; }
    const drumH = mk(new T3.CylinderGeometry(0.28, 0.28, 0.85, 18), mat("#2a6ab8", 0.5), G, 17.0, 0.425, -0.3);

    // ---------- GUBUK WULAN ----------
    const GY = -0.115, GB = grup(G, -10.6, GY, -4.2),   /* lantai semen 12 cm: gubuk diturunkan 11,5 cm -> atas lantai y 0,005 (tokoh berdiri di y 0 tak terbenam) */ kayuG = mat("#7a5232", 0.8), anyam = new T3.MeshStandardMaterial({ map: anyamTx(4, 2), roughness: 0.9 });
    mk(new T3.BoxGeometry(3.8, 0.12, 3.0), mat("#a89a84", 0.95), GB, 0, 0.06, 0);   // lantai semen kasar
    for (const x of [-1.8, 1.8]) for (const z of [-1.4, 1.4]) mk(new T3.BoxGeometry(0.1, 2.5, 0.1), kayuG, GB, x, 1.25, z);
    mk(new T3.BoxGeometry(3.7, 2.2, 0.05), anyam, GB, 0, 1.2, -1.4);                     // dinding belakang
    mk(new T3.BoxGeometry(0.05, 2.2, 2.9), anyam, GB, -1.8, 1.2, 0);                     // dinding kiri
    mk(new T3.BoxGeometry(0.05, 0.9, 1.4), anyam, GB, 1.8, 0.55, -0.7);                  // dinding kanan separuh (pagar rendah)
    for (const z of [-1.4, 1.4]) mk(new T3.BoxGeometry(3.9, 0.1, 0.1), kayuG, GB, 0, 2.48, z);
    { const at = sengTx(4), mA = mat("#ffffff", 0.55, { metalness: 0.35, map: at }); const a1 = mk(new T3.BoxGeometry(4.4, 0.04, 1.9), mA, GB, 0, 2.78, -0.78); a1.rotation.x = 0.36; const a2 = mk(new T3.BoxGeometry(4.4, 0.04, 1.9), mA, GB, 0, 2.78, 0.78); a2.rotation.x = -0.36; mk(new T3.BoxGeometry(4.4, 0.08, 0.08), kayuG, GB, 0, 3.1, 0); for (const x of [-1.8, 1.8]) mk(new T3.BoxGeometry(0.08, 0.7, 0.08), kayuG, GB, x, 2.8, 0); }
    // bale bambu kiri-belakang
    const bale = grup(GB, -0.85, 0.12, -0.75); mk(new T3.BoxGeometry(1.8, 0.06, 1.1), new T3.MeshStandardMaterial({ map: anyamTx(3, 2), roughness: 0.85 }), bale, 0, 0.42, 0); for (const x of [-0.85, 0.85]) for (const z of [-0.5, 0.5]) mk(new T3.CylinderGeometry(0.035, 0.035, 0.42, 7), bambuT, bale, x, 0.21, z);
    // meja kerja kanan-depan
    const meja = grup(GB, 0.85, 0.12, 0.55); mk(new T3.BoxGeometry(1.4, 0.05, 0.7), mat("#8a5a32", 0.75), meja, 0, 0.68, 0); for (const x of [-0.64, 0.64]) for (const z of [-0.3, 0.3]) mk(new T3.BoxGeometry(0.05, 0.68, 0.05), mat("#7a4e2c"), meja, x, 0.34, z);   /* meja 6 cm lebih tinggi: lutut duduk muat */
    const bangku = grup(GB, 0.85, 0.12, -0.05); mk(new T3.BoxGeometry(0.9, 0.04, 0.3), mat("#8a5a32"), bangku, 0, 0.41, 0); for (const x of [-0.4, 0.4]) mk(new T3.BoxGeometry(0.04, 0.41, 0.26), mat("#7a4e2c"), bangku, x, 0.205, 0);   /* bangku 41 cm: lutut muat di bawah meja */
    // rak + kaleng tabungan di dinding belakang
    mk(new T3.BoxGeometry(0.9, 0.03, 0.22), kayuG, GB, 0.7, 1.35, -1.27); const kaleng = PL.kalengTabungan(); kaleng.position.set(0.55, 1.365, -1.27); GB.add(kaleng); const toples = PL.toplesMadu(); toples.position.set(0.85, 1.365, -1.27); GB.add(toples);
    // seragam pabrik tergantung
    const seragam = grup(GB, -0.2, 1.62, -1.33); { const m = mat("#22305a", 0.8); mk(new T3.BoxGeometry(0.42, 0.55, 0.05), m, seragam, 0, -0.3, 0); for (const s of [-1, 1]) { const l = mk(new T3.BoxGeometry(0.13, 0.36, 0.045), m, seragam, s * 0.27, -0.2, 0); l.rotation.z = s * 0.35; } mk(new T3.BoxGeometry(0.16, 0.06, 0.055), mat("#e8e8ea", 0.6), seragam, 0, -0.04, 0.005); mk(new T3.BoxGeometry(0.08, 0.05, 0.056), mat("#e8c02a", 0.5), seragam, 0.1, -0.16, 0.01); mk(new T3.TorusGeometry(0.05, 0.006, 6, 16, P), mat("#5a5a5a", 0.4, { metalness: 0.6 }), seragam, 0, 0.02, 0); mk(new T3.CylinderGeometry(0.008, 0.008, 0.05, 6), mat("#5a5a5a"), seragam, 0, 0.07, 0.02).rotation.x = P / 2; }
    // tumpukan melon bengkok di pojok kanan-belakang + keranjang sampah
    const tumpuk = grup(GB, 0.98, 0.12, -1.36), tumpukB = PL.gunungMelon({ p: 1.5, l: 0.95, h: 0.85, jenis: "bengkok" }), tumpukS = PL.gunungMelon({ p: 1.5, l: 0.95, h: 0.85, jenis: "campur" }); tumpuk.add(tumpukB); tumpuk.add(tumpukS);   // ±300 melon bengkok: gunung sepanjang dinding belakang (x 0,23..1,73), tumbuh dari dinding
    const sampah = grup(GB, 1.55, 0.12, 1.2); mk(new T3.CylinderGeometry(0.2, 0.16, 0.45, 16, 1, true), mat("#3a7a4a", 0.6, { side: T3.DoubleSide }), sampah, 0, 0.225, 0); mk(new T3.CircleGeometry(0.16, 16), mat("#2a4a2a"), sampah, 0, 0.01, 0).rotation.x = -P / 2;
    // ---------- PIKAP, GEROBAK, MOTOR ----------
    const pikap = PropHujan.pikap({}); pikap.position.set(-6.4, 0, 1.15); pikap.rotation.y = P; G.add(pikap);
    const gerobak = PropHujan.gerobakCool(); G.add(gerobak); gerobak.visible = false;
    const motor = Properti.motorMatic({ warna: "#2a6ad8" }); motor.position.set(-12.9, 0.0, -2.2); motor.rotation.y = P / 2; G.add(motor);

    // ---------- PABRIK ----------
    const PX = 60, tembok = new T3.MeshStandardMaterial({ map: plesterTx("#e6e2d8"), roughness: 0.9 }), biru = mat("#2a4a8a", 0.6), abu = mat("#8a9098", 0.7);
    for (const [x0, x1] of [[44, PX - 3.5], [PX + 3.5, 82]]) { const w = x1 - x0; mk(new T3.BoxGeometry(w, 2.2, 0.3), tembok, G, (x0 + x1) / 2, 1.1, -2); mk(new T3.BoxGeometry(w, 0.18, 0.4), biru, G, (x0 + x1) / 2, 2.25, -2); }
    for (const s of [-1, 1]) { mk(new T3.BoxGeometry(0.7, 3.4, 0.7), tembok, G, PX + s * 3.85, 1.7, -2); mk(new T3.BoxGeometry(0.8, 0.2, 0.8), biru, G, PX + s * 3.85, 3.5, -2); }
    { const p = mk(new T3.PlaneGeometry(6.6, 0.95), new T3.MeshStandardMaterial({ map: papan("PABRIK GARMEN SENTOSA", "#1f3a78", "#ffffff", "karyawan wajib pakai kartu"), roughness: 0.6 }), G, PX, 4.05, -1.98); mk(new T3.BoxGeometry(7.0, 1.1, 0.12), abu, G, PX, 4.05, -2.06); }
    // pagar geser terbuka (rel di kanan)
    const gesr = grup(G, PX + 6.6, 0, -1.65); for (let i = 0; i < 18; i++) mk(new T3.BoxGeometry(0.04, 1.7, 0.04), abu, gesr, -3 + i * 0.36, 0.95, 0); for (const y of [0.15, 1.8]) mk(new T3.BoxGeometry(6.4, 0.07, 0.06), abu, gesr, 0, y, 0);
    datar(7, 18, new T3.MeshStandardMaterial({ map: plesterTx("#a8a49c"), roughness: 0.92 }), PX, 0.013, -10.5);   // jalan beton dalam
    datar(36, 18, new T3.MeshStandardMaterial({ map: plesterTx("#b8b4aa"), roughness: 0.93 }), PX, 0.011, -11.2);
    // pos satpam
    const pos = grup(G, PX + 5.6, 0, -0.9); mk(new T3.BoxGeometry(2.0, 2.4, 1.8), tembok, pos, 0, 1.2, 0); mk(new T3.BoxGeometry(2.3, 0.12, 2.1), biru, pos, 0, 2.46, 0);
    mk(new T3.BoxGeometry(0.06, 0.8, 1.2), mat("#9ad0e8", 0.1, { transparent: true, opacity: 0.45 }), pos, -1.0, 1.45, 0);   // kaca loket (menghadap -X)
    mk(new T3.BoxGeometry(0.4, 0.05, 1.3), mat("#8a5a32", 0.7), pos, -1.18, 0.98, 0);                                      // meja loket di luar kaca
    { const p = mk(new T3.PlaneGeometry(1.4, 0.32), new T3.MeshStandardMaterial({ map: papan("POS SATPAM", "#ffffff", "#1f3a78"), roughness: 0.6 }), pos, -1.01, 2.1, 0); p.rotation.y = -P / 2; }
    // gedung pabrik
    { const g = grup(G, PX, 0, -18); mk(new T3.BoxGeometry(34, 8, 10), mat("#d8dce2", 0.85), g, 0, 4, 0); mk(new T3.BoxGeometry(34.4, 0.6, 10.4), biru, g, 0, 8.3, 0); for (let i = 0; i < 10; i++) mk(new T3.BoxGeometry(2.0, 1.3, 0.06), mat("#7aa8c8", 0.15, { metalness: 0.3 }), g, -14.4 + i * 3.2, 5.2, 5.02); mk(new T3.BoxGeometry(4.0, 3.4, 0.08), mat("#5a6a7a", 0.5), g, 0, 1.7, 5.03);
      for (const x of [-12, 12]) mk(new T3.CylinderGeometry(0.5, 0.6, 6, 14), mat("#c8ccd2", 0.6), g, x, 11, -2); }
    // kantin
    const kantin = grup(G, PX - 6.5, 0, -8.4); for (const x of [-2.4, 2.4]) for (const z of [-1.4, 1.4]) mk(new T3.BoxGeometry(0.12, 2.7, 0.12), mat("#c8ccd0", 0.4, { metalness: 0.5 }), kantin, x, 1.35, z);
    { const a = mk(new T3.BoxGeometry(5.4, 0.05, 3.4), mat("#e8761a", 0.55, { map: sengTx(5) }), kantin, 0, 2.75, 0); a.rotation.x = -0.06; }
    mk(new T3.BoxGeometry(3.4, 1.0, 0.6), mat("#f2f0ea", 0.5), kantin, 0, 0.5, -1.0);                            // etalase
    mk(new T3.BoxGeometry(3.4, 0.25, 0.62), mat("#bfe4f2", 0.1, { transparent: true, opacity: 0.4 }), kantin, 0, 1.12, -1.0);
    { const p = mk(new T3.PlaneGeometry(2.6, 0.5), new T3.MeshStandardMaterial({ map: papan("KANTIN", "#e8761a", "#ffffff"), roughness: 0.6 }), kantin, 0, 2.35, -1.38); }
    for (const z of [0.5, 1.3]) { mk(new T3.BoxGeometry(3.2, 0.05, 0.6), mat("#d8d4c8", 0.6), kantin, 0, 0.75, z); mk(new T3.BoxGeometry(3.2, 0.04, 0.25), mat("#8a8a8a"), kantin, 0, 0.44, z + 0.45); }
    // lapak penjual lebah (seberang jalan, menghadap -Z)
    const lapak = grup(G, 46, 0, 6.4, P); mk(new T3.BoxGeometry(1.8, 0.05, 0.8), mat("#b88a50", 0.8), lapak, 0, 0.75, 0); for (const x of [-0.82, 0.82]) for (const z of [-0.34, 0.34]) mk(new T3.BoxGeometry(0.05, 0.75, 0.05), mat("#7a5230"), lapak, x, 0.375, z);
    const tumpukK = PL.tumpukKotak({}); tumpukK.position.set(0, 0, -1.2); lapak.add(tumpukK);
    for (const x of [-1.1, 1.1]) mk(new T3.CylinderGeometry(0.035, 0.035, 2.3, 7), bambuT, lapak, x, 1.15, 0.4); { const a = mk(new T3.BoxGeometry(2.6, 0.04, 1.6), mat("#2a8a5a", 0.6), lapak, 0, 2.3, -0.1); a.rotation.x = 0.15; }
    { const p = mk(new T3.PlaneGeometry(1.9, 0.45), new T3.MeshStandardMaterial({ map: papan("JUAL LEBAH KLANCENG", "#ffd21a", "#3a2a0a", "lebah tanpa sengat"), roughness: 0.6 }), lapak, 0, 1.9, 0.42); }
    // rumah warga sepanjang jalan + pohon
    [[-22, 10.5], [-8, 10.8], [14, 10.6], [26, 10.5], [38, 10.8]].forEach(([x, z], i) => SetKampung.rumahKampung(G, x, z, P, [["#f2e4c0", "#e2d0a6"], ["#e8f0f2", "#d4e0e4"], ["#f4d8c8", "#e4c4b0"]][i % 3], { atap: ["#a8482a", "#4a6a3a", "#8a3a2a"][i % 3], kanopi: "#3a7a5a", rapi: true, tanpaPot: true }));
    [[-15, -3, 5.5], [-16, -11, 6], [22, -6, 5.5], [24, -13, 6.5], [33, 0, 5], [-4, 14, 5]].forEach(([x, z, h]) => SetKampung.pohonRapi(G, x, z, h, 1));
    [[-13.5, 1.6], [20.5, 1.4], [-30, 6.5], [42, -0.5]].forEach(([x, z]) => SetKampung.pisang(G, x, z, 2.6));
    [[-18, -8], [28, -9], [40, 7.5], [-26, -4]].forEach(([x, z]) => SetKampung.kelapa(G, x, z, 7, 0.2));

    // ---------- DUNIA PENJELAS ----------
    const PJ = grup(G, 0, 0, 120); { const m = new T3.MeshStandardMaterial({ map: kv(512, 512, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, "#fbf3dc"); g.addColorStop(1, "#e8dcc0"); c.fillStyle = g; c.fillRect(0, 0, w, h); }), roughness: 0.95 });
      mk(new T3.PlaneGeometry(14, 10), m, PJ, 0, 0.001, 0, false).rotation.x = -P / 2; const din = mk(new T3.CylinderGeometry(6, 6, 6, 40, 1, true, 0.7, P * 2 - 1.4), mat("#f6eed8", 0.95, { side: T3.BackSide }), PJ, 0, 3, 0, false); din.rotation.y = 0; }
    const bJ = PL.bungaMelon({}), bB = PL.bungaMelon({ betina: true }); bJ.position.set(-0.55, 0.35, 0); bB.position.set(0.55, 0.35, 0); PJ.add(bJ); PJ.add(bB);
    for (const b of [bJ, bB]) { const t = mk(new T3.CylinderGeometry(0.02, 0.025, 0.4, 8), mat("#5a8a2a"), PJ, b.position.x, 0.18, 0); }
    const PJmelon = grup(PJ, 0, 0.0, 0.2); const mBagus = PL.melon({ jenis: "mulus", s: 2.2 }), mBengkok = PL.melon({ jenis: "bengkok", s: 2.2 }); PJmelon.add(mBagus); PJmelon.add(mBengkok); mBagus.position.set(-0.45, 0.4, 0); mBengkok.position.set(0.45, 0.4, 0); PJmelon.visible = false;

    const T = { gubuk: new V(-10.6, 0.12, -4.2), meja: GB.localToWorld(new V(0.85, 0.12 + 0.755, 0.55)), bale: GB.localToWorld(new V(-0.85, 0.12 + 0.45, -0.75)), seragam: GB.localToWorld(new V(-0.2, 1.32, -1.33)),
      tumpuk: GB.localToWorld(new V(1.05, 0.12, -0.85)), sampah: GB.localToWorld(new V(1.55, 0.12, 1.2)), kaleng: GB.localToWorld(new V(0.55, 1.365, -1.27)),
      kebunDepan: new V(0, 0, -0.9), kebunTengah: new V(0, 0.2, -6.9), timur: new V(6.2, 0.2, -6.9), pagar: new V(7.9, 0, -6), harjo: new V(10.2, 0, -4.0), jalan: new V(0, 0, 3.4), pikap: new V(-6.4, 0, 1.15),
      gerbang: new V(PX, 0, -1.2), loket: new V(PX + 4.35, 0, -0.9), kantin: new V(PX - 6.5, 0, -7.4), lapak: new V(46, 0, 6.4), penjual: new V(46, 0, 7.1), pembeli: new V(46, 0, 5.6), penjelas: new V(0, 0, 120) };
    T.meja = new V(-10.6 + 0.85, 0.12 + 0.705, -4.2 + 0.55); T.bale = new V(-10.6 - 0.85, 0.12 + 0.45, -4.2 - 0.75); T.seragam = new V(-10.6 - 0.2, 1.32, -4.2 - 1.33); T.tumpuk = new V(-10.6 + 0.98, 0.12, -4.2 - 0.95); T.sampah = new V(-10.6 + 1.55, 0.12, -4.2 + 1.2); T.kaleng = new V(-10.6 + 0.55, 1.365, -4.2 - 1.27);
    for (const n of ["gubuk", "meja", "bale", "seragam", "tumpuk", "sampah", "kaleng"]) T[n].y += GY;
    let Q = {};
    function atur(q) {
      q = Object.assign({ daun: 1, bunga: 0, buah: 0, bengkok: false, panen: 0, kenikir: 1, kotak: "pinggir", kaleng: false, harjoBuah: 0.35, harjoDaun: 1, basah: 0, tumpuk: 0, busuk: 0, seragam: true, luas: false, meja: true, buahSkala: 1, motor: false }, q || {}); Q = q;
      const lq = { daun: q.daun, bunga: q.bunga, buah: q.buah, panen: q.panen, bengkokDari: q.bengkok ? 3.5 : null, buahSkala: q.buahSkala };
      LW.set(lq); luasG.visible = !!q.luas; if (q.luas) LW2.set(Object.assign({}, lq, { panen: 0 }));
      LH.set({ daun: q.harjoDaun, bunga: q.bunga * 0.5, buah: q.buah, jadi: q.harjoBuah, panen: 0, buahSkala: q.buahSkala * 0.85 });
      kenikir.forEach((k, i) => { k.visible = q.kenikir > 0.01; k.userData.tumbuh(cl(q.kenikir * 1.6 - (i / 17) * 0.6, 0, 1)); });
      kotak.forEach((k, i) => { const ps = q.kotak === "tengah" ? POS_TENGAH[i] : POS_PINGGIR[i]; k.visible = q.kotak === "pinggir" || q.kotak === "tengah"; k.position.set(ps[0], 0, ps[1]); k.rotation.set(0, ps[2], 0); k.userData.kaleng(!!q.kaleng); k.userData.buka(0); });
      tumpuk.visible = q.tumpuk > 0.01; tumpukB.visible = q.busuk < 0.5; tumpukS.visible = q.busuk >= 0.5; tumpuk.scale.setScalar(Math.max(0.05, q.tumpuk));
      seragam.visible = !!q.seragam; meja.visible = !!q.meja; motor.visible = !!q.motor;
      rumputM.color.copy(lin("#86b052")).multiplyScalar(1 - 0.25 * q.basah); tanahM.color.setScalar(1 - 0.35 * q.basah);
    }
    atur({});
    return { grup: G, T, BZ, XS, kotak, POS_PINGGIR, POS_TENGAH, kenikir, gubuk: GB, meja, bale, seragam, kaleng, toples, tumpuk, sampah, pikap, gerobak, motor, lapak, tumpukK, pos, kantin, gesr,
      penjelas: { jantan: bJ, betina: bB, melon: PJmelon, mBagus, mBengkok }, drumH, atur, Q: () => Q, ladang: { wulan: LW, harjo: LH },
      update(t) {} };
  }
  window.SetLebah = { buat };
})();
