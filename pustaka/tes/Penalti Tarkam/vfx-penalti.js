// VFX AKSI PENALTI TARKAM — efek dunia 3D (sprite) yang ditentukan waktu, tanpa acak liar: gambar sama tiap render.
// Pakai: const V = VfxPenalti.buat(scene, camera);  V.tambah(jenis, tAbs, p, o)  lalu V.update(t) tiap frame (setelahAksi).
//   jenis: "debu"   kepul tanah kering melebar di tanah        o: { besar, n, d, arah:V3 (dorongan), warna }
//          "kejut"  hentakan: kilat + cincin + kembang emas     o: { besar, d, emas:false }
//          "rumput" serpih rumput & tanah terlempar balistik    o: { n, arah:V3, kuat }
//          "jaring" percik putih di jaring saat bola masuk      o: { besar }
//          "kilau"  bintang berkelip di sekitar benda (ikut)    o: { d, r, n }
//   p: Vector3 atau fungsi -> Vector3 (dibaca sekali di frame pertama >= t; o.ikut = true dibaca tiap frame)
//   o.sampai: detik absolut efek dipotong (mis. awal shot berikut) supaya tak bocor ke shot lain.
//   V.jejak(obj, [[dari, sampai, umur]])  -> ekor bola (riwayat posisi; render berurutan) bila bola melaju
//   V.goyang(t, kuat, d) + V.guncang(c, t) -> guncangan kamera (sudut) pada hasil kamera {p, l}
(() => {
  "use strict";
  const T3 = THREE, V3 = T3.Vector3, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, keluar = (x) => 1 - Math.pow(1 - cl(x, 0, 1), 3);
  const DEF = { debu: 0.9, kejut: 0.4, rumput: 0.75, jaring: 0.5, kilau: 2 };
  function buat(scene, camera) {
    const TX = (n) => TeksturVfx.ambil(n), BINTANG = ["bintang1", "bintang3", "bintang5"].map(TX);
    const kolam = [], ev = [], gy = [], JEJ = [];
    let pakai = 0, pakaiE = 0; const emas = [];
    function sp(map, warna, op, tambahan) {
      let q = kolam[pakai++];
      if (!q) { q = new T3.Sprite(new T3.SpriteMaterial({ transparent: true, depthWrite: false })); q.userData.tanpaTinta = true; q.renderOrder = 5; q.frustumCulled = false; q.name = "vfx"; scene.add(q); kolam.push(q); }
      const m = q.material; if (m.map !== map) { m.map = map; m.needsUpdate = true; }
      const bl = tambahan ? T3.AdditiveBlending : T3.NormalBlending; if (m.blending !== bl) { m.blending = bl; m.needsUpdate = true; }
      m.color.set(warna); m.opacity = cl(op, 0, 1); m.rotation = 0; q.visible = op > 0.004; return q;
    }
    // tekstur komik buatan sendiri (isi putih + garis tinta; diwarnai lewat material.color)
    const TINTA = "#3b2f22", kanvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.needsUpdate = true; return t; };
    const PUFF = [0, 1, 2].map((v) => kanvas(128, 128, (g) => { const C = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + v, r = 26 + 8 * acak(v * 9 + i); return [64 + Math.cos(a) * 24, 66 + Math.sin(a) * 20, r]; }).concat([[64, 62, 34]]);
      g.fillStyle = TINTA; C.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); }); g.fillStyle = "#fff"; C.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(120,100,70,0.28)"; C.forEach(([x, y, r]) => { g.beginPath(); g.arc(x + 6, y + 9, r * 0.8, 0, 7); g.fill(); }); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(52, 48, 12, 0, 7); g.fill(); }));
    const CINCIN = kanvas(256, 256, (g) => { g.lineWidth = 30; g.strokeStyle = TINTA; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = 18; g.strokeStyle = "#fff"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); });
    const LEDAK = kanvas(256, 256, (g) => { const bin = (R, r, n) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, q = i % 2 ? r : R * (0.85 + 0.15 * acak(i)); g[i ? "lineTo" : "moveTo"](128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.closePath(); };
      g.lineJoin = "round"; bin(118, 58, 11); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 10; g.strokeStyle = TINTA; g.stroke(); bin(70, 36, 11); g.fillStyle = "#ffd23a"; g.fill(); });
    const GARIS = kanvas(128, 32, (g) => { g.beginPath(); g.moveTo(2, 16); g.lineTo(126, 3); g.lineTo(126, 29); g.closePath(); g.fillStyle = TINTA; g.fill(); g.beginPath(); g.moveTo(8, 16); g.lineTo(124, 6); g.lineTo(124, 26); g.closePath(); g.fillStyle = "#fff"; g.fill(); });
    const kamKe = (p) => camera.position.clone().sub(p).normalize(), sumbu = () => [new V3().setFromMatrixColumn(camera.matrixWorld, 0), new V3().setFromMatrixColumn(camera.matrixWorld, 1)];
    const sinar = (pd, B, i0, v, n, r0, r1, w, warna) => { const [kx, ky] = sumbu(); for (let i = 0; i < n; i++) { const k = i0 + i * 3.1, a = (i / n) * Math.PI * 2 + acak(k) * 0.5, r = B * (r0 + r1 * keluar(v)) * (0.8 + 0.4 * acak(k + 1)), q = sp(GARIS, warna || "#ffffff", v < 0.7 ? 1 : (1 - v) / 0.3);
      q.position.copy(pd).addScaledVector(kx, Math.cos(a) * r).addScaledVector(ky, Math.sin(a) * r); const L = B * w * (1 - 0.6 * v); q.scale.set(L, L * 0.25, 1); q.material.rotation = a + Math.PI; } };
    const G = {
      debu(e, p, u, s, i0) {
        const n = e.o.n || 9, B = e.o.besar || 1, ar = e.o.arah || new V3(), w = e.o.warna || "#fff4dc", hilang = 1 - 0.65 * cl((u - 0.55) / 0.45, 0, 1);
        for (let i = 0; i < n; i++) {
          const k = i0 + i * 7.3, a = (i / n) * Math.PI * 2 + acak(k) * 0.7, jr = (0.3 + 0.5 * acak(k + 1)) * B, uu = keluar(u * (0.9 + 0.3 * acak(k + 2)));
          const x = p.x + Math.cos(a) * jr * uu + ar.x * uu * 0.6, z = p.z + Math.sin(a) * jr * uu + ar.z * uu * 0.6, y = 0.05 + (0.06 + 0.2 * acak(k + 3)) * B * uu;
          const q = sp(PUFF[i % 3], w, Math.min(1, u / 0.05) * (u < 0.75 ? 1 : (1 - u) / 0.25));
          q.position.set(x, y, z); const sc = B * (0.16 + 0.42 * uu) * (0.7 + 0.5 * acak(k + 5)) * hilang; q.scale.set(sc, sc, 1); q.material.rotation = acak(k + 6) * 6;
        }
      },
      kejut(e, p, u, s, i0) {
        const B = e.o.besar || 1, pd = p.clone().addScaledVector(kamKe(p), 0.12 * B);
        const f = sp(TX("flare"), "#fff6d8", 0.8 * Math.pow(1 - cl(s / 0.1, 0, 1), 2), true); f.position.copy(pd); f.scale.setScalar(B * 0.7);
        const vb = cl(s / 0.16, 0, 1); if (vb < 1) { const q = sp(LEDAK, "#ffffff", vb < 0.6 ? 1 : (1 - vb) / 0.4); q.position.copy(pd); q.scale.setScalar(B * (0.3 + 0.45 * keluar(vb / 0.4))); q.material.rotation = acak(i0) * 3; }
        const vc = cl((s - 0.03) / (e.d * 0.85), 0, 1); if (vc > 0 && vc < 1) { const c = sp(CINCIN, "#ffffff", vc < 0.4 ? 1 : (1 - vc) / 0.6); c.position.copy(pd); c.scale.setScalar(B * (0.2 + 0.8 * keluar(vc))); }
        sinar(pd, B, i0, cl(s / 0.26, 0, 1), 9, 0.3, 0.55, 0.32);
      },
      rumput(e, p, u, s, i0) {
        const n = e.o.n || 12, ar = e.o.arah || new V3(), K = e.o.kuat || 1;
        for (let i = 0; i < n; i++) { const k = i0 + i * 5.7, a = acak(k) * Math.PI * 2, h = (0.4 + 0.5 * acak(k + 1)) * K, vx = Math.cos(a) * (0.5 + acak(k + 2)) * K + ar.x * 1.6, vz = Math.sin(a) * (0.5 + acak(k + 2)) * K + ar.z * 1.6, vy = (1.4 + 1.6 * acak(k + 3)) * K;
          const y = 0.03 + vy * s - 4.9 * s * s; if (y < 0.01 && s > 0.1) continue; const q = sp(null, acak(k + 4) < 0.6 ? (acak(k + 5) < 0.5 ? "#6fae3a" : "#8fc24a") : "#8a6a3e", Math.min(1, (1 - u) * 3));
          q.position.set(p.x + vx * s, Math.max(0.01, y), p.z + vz * s); const sc = 0.018 + 0.02 * acak(k + 6); q.scale.set(sc, sc * (0.6 + acak(k + 7)), 1); q.material.rotation = s * (6 + 10 * acak(k + 8)) + a; }
      },
      jaring(e, p, u, s, i0) {
        const B = e.o.besar || 1, pd = p.clone().addScaledVector(kamKe(p), 0.1);
        sinar(pd, B, i0, u, 10, 0.15, 0.45, 0.26); const c = sp(CINCIN, "#ffffff", u < 0.5 ? 1 : (1 - u) / 0.5); c.position.copy(pd); c.scale.setScalar(B * (0.15 + 0.7 * keluar(u)));
      },
      kilau(e, p, u, s, i0) {
        const n = e.o.n || 7, R = e.o.r || 0.35;
        for (let i = 0; i < n; i++) { const k = i0 + i * 9.1, T = 0.55 + 0.4 * acak(k), f = ((s + acak(k + 1) * T) / T) % 1, a = acak(k + 2) * Math.PI * 2 + Math.floor((s + acak(k + 1) * T) / T) * 2.4, r = R * (0.4 + 0.6 * acak(k + 3 + Math.floor((s + acak(k + 1) * T) / T)));
          const q = sp(BINTANG[i % 3], "#ffe14d", Math.sin(f * Math.PI) * Math.min(1, s / 0.15, (e.d - s) / 0.2)), kx = new V3().setFromMatrixColumn(camera.matrixWorld, 0), ky = new V3().setFromMatrixColumn(camera.matrixWorld, 1);
          q.position.copy(p).addScaledVector(kx, Math.cos(a) * r).addScaledVector(ky, Math.sin(a) * r * 1.2).addScaledVector(kamKe(p), 0.15); q.scale.setScalar(R * (0.12 + 0.22 * Math.sin(f * Math.PI))); q.material.rotation = f * 1.5; }
      },
    };
    function tambah(jenis, t, p, o) { o = o || {}; ev.push({ jenis, t, p, o, d: o.d || DEF[jenis], i0: ev.length * 37.7 }); }
    function jejak(obj, jendela) { JEJ.push({ obj, jendela, H: [] }); }
    function goyang(t, kuat, d) { gy.push([t, kuat, d || 0.45]); }
    function guncang(c, t) {   // sudut kecil (radian) berkedut cepat, meluruh; dipakai pada {p, l} kamera
      let ax = 0, ay = 0; for (const [a, k, d] of gy) { const s = t - a; if (s < 0 || s > d) continue; const m = k * 0.022 * Math.pow(1 - s / d, 2); ax += m * Math.sin(s * 71 + a * 13); ay += m * Math.sin(s * 53 + a * 7 + 1.3); }
      if (!ax && !ay) return c; const f = c.l.clone().sub(c.p), L = f.length(), kx = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(), ky = new V3().crossVectors(kx, f).normalize();
      return Object.assign({}, c, { l: c.l.clone().addScaledVector(kx, ax * L).addScaledVector(ky, ay * L), p: c.p.clone().addScaledVector(kx, ax * 0.04).addScaledVector(ky, ay * 0.04) });
    }
    function update(t) {
      pakai = 0; pakaiE = 0;
      for (const e of ev) {
        if (t < e.t) { e._p = null; continue; }
        if (t >= e.t + e.d || (e.o.sampai && t >= e.o.sampai)) continue;
        const p = e.o.ikut ? (typeof e.p === "function" ? e.p() : e.p) : e._p || (e._p = typeof e.p === "function" ? e.p().clone() : e.p.clone()); if (!p) continue;
        G[e.jenis](e, p, (t - e.t) / e.d, t - e.t, e.i0);
      }
      for (const J of JEJ) {   // ekor bola dari riwayat posisi
        const w = J.jendela.find(([a, b]) => t >= a && t < b), H = J.H, pos = J.obj.getWorldPosition(new V3());
        let tampak = J.obj.visible; for (let o = J.obj.parent; o && tampak; o = o.parent) tampak = o.visible;
        if (!w || !tampak) { H.length = 0; continue; }
        const lt = H.length ? H[H.length - 1] : null; if (lt && (t <= lt.t || t - lt.t > 0.12 || lt.p.distanceTo(pos) > 1.4)) H.length = 0;
        H.push({ t, p: pos }); while (H.length > 2 && t - H[1].t > w[2]) H.shift();
        if (H.length < 2 || H[0].p.distanceTo(pos) < 0.12) continue;
        const N = 16, R = 0.125;
        for (let i = 1; i <= N; i++) { const tq = t - (w[2] * i) / N; let j = H.length - 1; while (j > 0 && H[j - 1].t > tq) j--; if (j === 0) break; const A = H[j - 1], B = H[j], k = cl((tq - A.t) / (B.t - A.t || 1), 0, 1), q = sp(TX("cahaya1"), "#ffffff", 0.7 * (1 - i / N));
          q.position.copy(A.p).lerp(B.p, k); q.scale.setScalar(R * 2.2 * (1 - (0.75 * i) / N)); }
      }
      for (let i = pakai; i < kolam.length; i++) kolam[i].visible = false; for (let i = pakaiE; i < emas.length; i++) emas[i].visible = false;
    }
    return { tambah, jejak, goyang, guncang, update };
  }
  window.VfxPenalti = { buat };
})();
