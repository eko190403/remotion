// ==========================================================================
// EFEK-KOMIK.JS — tempelan komik 2D di atas adegan 3D (pustaka bersama, deterministik dari t). HEMAT: 3-4 kali per video, hanya di momen puncak.
//   const E = EfekKomik.buat(camera, [ { t, d, jenis: "ledak", teks: "DUK!", di: () => V3, geser: [x, y], besar }, { t, d, jenis: "garis", warna }, { t, d, jenis: "kaget", di: () => [V3 kepala...] }, { t, d, jenis: "ikon", teks: "?"|"!"|"HEHE"|"keringat", di: () => [{p, r}], sisi }, { t, d, jenis: "getar" (garis tubuh gemetar, badan: false = kepala saja), di: () => [{p, r}] }, { t, d, jenis: "dingin" (keringat dingin mengalir; sisi 1/-1 = hanya satu pipi, untuk wajah menyamping), di } ]);
//   E.gambar(t) setelah kamera diatur.  Warna ciri channel "Komik Kampung": EfekKomik.WARNA
//   EfekKomik.kapur(lebar, tinggi) -> papan kapur { mesh, set(t, fn) } untuk penjelasan bergaya gambar kapur; fn(K) memakai K.garis / K.kotak / K.teks / K.lingkar
// ==========================================================================
(() => {
  "use strict";
  const WARNA = { kuning: "#ffd21a", merah: "#d8281e", hijau: "#1f9a4a", ungu: "#5a3fb0", tinta: "#0d0a14", putih: "#ffffff" };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function buat(camera, daftar) {
    const cv = document.createElement("canvas"); cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:18"; document.body.appendChild(cv); const g = cv.getContext("2d");
    const layar = (v) => { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * cv.width, (0.5 - p.y * 0.5) * cv.height]; };
    function ledak(e, u, W) {
      const [x0, y0] = layar(e.di()), x = cl(x0 + e.geser[0] * W, W * 0.22, W * 0.72), y = y0 + e.geser[1] * W, m = u < 0.18 ? 1.25 - 0.25 * (u / 0.18) : 1, al = 1 - cl((u - 0.8) / 0.2, 0, 1), r = W * (e.besar || 0.2) * m;
      g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(-0.12); g.lineJoin = "round";
      const N = 13, jalur = (k) => { g.beginPath(); for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * Math.PI * 2, q = r * k * (i % 2 ? 0.66 : 0.92 + 0.25 * acak(i + 3)); g[i ? "lineTo" : "moveTo"](Math.cos(a) * q * 1.12, Math.sin(a) * q * 0.82); } g.closePath(); };
      jalur(1); g.fillStyle = WARNA.merah; g.strokeStyle = WARNA.tinta; g.lineWidth = r * 0.07; g.fill(); g.stroke(); jalur(0.78); g.fillStyle = WARNA.kuning; g.fill();
      g.font = `900 ${r * 0.5}px Impact,'Arial Black',sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = r * 0.14; g.strokeText(e.teks, 0, r * 0.02); g.fillStyle = WARNA.putih; g.fillText(e.teks, 0, r * 0.02); g.restore();
    }
    function garis(e, u, W, H, t) {
      const f = Math.floor(t * 12), al = 1 - cl((u - 0.7) / 0.3, 0, 1), cx = W / 2, cy = H * 0.42, R = Math.hypot(W, H) * 0.62; g.save(); g.globalAlpha = 0.9 * al; g.fillStyle = e.warna || WARNA.putih;
      for (let i = 0; i < 46; i++) { const a = (i + acak(i + f * 7)) / 46 * Math.PI * 2, dalam = 0.62 + 0.3 * acak(i * 3.1 + f), w = 0.006 + 0.014 * acak(i * 1.7 + f * 3), ex = (k) => [cx + Math.cos(a + k) * R, cy + Math.sin(a + k) * R], tx = cx + Math.cos(a) * W * dalam * 0.92, ty = cy + Math.sin(a) * H * dalam * 0.62;
        g.beginPath(); g.moveTo(...ex(-w)); g.lineTo(...ex(w)); g.lineTo(tx, ty); g.closePath(); g.fill(); }
      g.restore();
    }
    function kaget(e, u, W) {
      const al = 1 - cl((u - 0.75) / 0.25, 0, 1), k = cl(u / 0.15, 0, 1); g.save(); g.globalAlpha = al; g.lineCap = "round";
      for (const { p, r } of e.di()) { const [x, y] = layar(p), [x2, y2] = layar(p.clone().add(new THREE.Vector3(0, r, 0))), R = Math.hypot(x2 - x, y2 - y); if (R < 2) continue;
        for (const [a, l] of [[-0.75, 0.42], [-0.38, 0.55], [0, 0.6], [0.38, 0.55], [0.75, 0.42]]) { const s = Math.sin(a), c = -Math.cos(a), r0 = R * 1.25, r1 = R * (1.25 + l * k); for (const [w, col] of [[0.17, WARNA.tinta], [0.09, WARNA.kuning]]) { g.strokeStyle = col; g.lineWidth = R * w; g.beginPath(); g.moveTo(x + s * r0, y + c * r0); g.lineTo(x + s * r1, y + c * r1); g.stroke(); } } }
      g.restore();
    }
    // ikon kecil di samping kepala ala @jadi_gini_ya: teks "?" "!" "HEHE" "TING!" atau "keringat" (tetes biru). e.di() -> [{p, r}] kepala; e.sisi 1 kanan / -1 kiri
    function ikon(e, u, W, t) {
      const al = 1 - cl((u - 0.85) / 0.15, 0, 1), m = u * e.d < 0.18 ? 0.6 + 0.4 * Math.sin(cl(u * e.d / 0.18, 0, 1) * Math.PI / 2) * 1.15 : 1;
      for (const { p, r } of e.di()) { const [x, y] = layar(p), [, y2] = layar(p.clone().add(new THREE.Vector3(0, r, 0))), R = Math.abs(y2 - y); if (R < 3) continue;
        const sx = e.sisi || 1, cx = x + sx * R * (e.teks === "keringat" ? 0.95 : 1.15), cy = y - R * (e.teks === "keringat" ? 0.55 : 1.05) + (e.teks === "keringat" ? R * 0.25 * cl(u * 1.4, 0, 1) : Math.sin(t * 6) * R * 0.03);
        g.save(); g.globalAlpha = al; g.translate(cx, cy); g.scale(m, m); g.rotate(sx * 0.12); g.lineJoin = "round";
        if (e.teks === "keringat") { const s = R * 0.22; g.beginPath(); g.moveTo(0, -s * 1.5); g.bezierCurveTo(s * 0.9, -s * 0.2, s, s * 0.9, 0, s); g.bezierCurveTo(-s, s * 0.9, -s * 0.9, -s * 0.2, 0, -s * 1.5); g.fillStyle = "#5ab4f0"; g.strokeStyle = WARNA.tinta; g.lineWidth = s * 0.25; g.stroke(); g.fill(); }
        else { const kecil = e.teks.length > 2, f = R * (kecil ? 0.42 : 0.85); g.font = `900 ${f}px 'Poppins','Arial Black',sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = WARNA.tinta; g.lineWidth = f * 0.22; g.strokeText(e.teks, 0, 0); g.fillStyle = e.warna || (kecil ? WARNA.putih : WARNA.kuning); g.fillText(e.teks, 0, 0); }
        g.restore(); }
    }
    // tubuh gemetar: garis gelombang di kiri-kanan kepala & badan, berkedut 14x/dtk. e.di() -> [{p, r}] kepala; e.badan false = kepala saja
    const pudar = (e, u) => Math.min(cl(u * e.d / 0.12, 0, 1), cl((1 - u) * e.d / 0.15, 0, 1));
    const ukur = ({ p, r }) => { const [x, y] = layar(p), [, y2] = layar(p.clone().add(new THREE.Vector3(0, r, 0))); return [x, y, Math.abs(y2 - y)]; };
    function getar(e, u, W, t) {
      g.save(); g.globalAlpha = pudar(e, u); g.lineCap = g.lineJoin = "round"; const f = Math.floor(t * 14);
      for (const o of e.di()) { const [x, y, R] = ukur(o); if (R < 3) continue;
        const L = [[1.28, -0.7, 0.3], [1.52, -0.48, 0.1]]; if (e.badan !== false) L.push([1.42, 0.85, 1.7], [1.66, 1.02, 1.52]);
        L.forEach(([dx, a, b], i) => { for (const sx of [-1, 1]) { const gs = (acak(f + i * 5 + sx) - 0.5) * R * 0.1, P = []; for (let k = 0; k <= 16; k++) { const q = k / 16; P.push([x + sx * R * dx + gs + Math.sin(q * Math.PI * 5 + f * Math.PI) * R * 0.065, y + R * (a + (b - a) * q)]); }
          for (const [w, col] of [[0.13, WARNA.tinta], [0.062, WARNA.putih]]) { g.strokeStyle = col; g.lineWidth = R * w; g.beginPath(); P.forEach((q, k) => g[k ? "lineTo" : "moveTo"](q[0], q[1])); g.stroke(); } } }); }
      g.restore();
    }
    // keringat dingin: butir mengalir di pelipis & pipi + tetes terpercik dari kepala, berulang selama efek hidup
    function dingin(e, u, W, t) {
      const al = pudar(e, u), tetes = (x, y, s, rot, a) => { g.save(); g.globalAlpha = al * a; g.translate(x, y); g.rotate(rot); g.lineJoin = "round"; g.beginPath(); g.moveTo(0, -s * 1.6); g.bezierCurveTo(s * 0.9, -s * 0.2, s, s * 0.9, 0, s); g.bezierCurveTo(-s, s * 0.9, -s * 0.9, -s * 0.2, 0, -s * 1.6); g.strokeStyle = WARNA.tinta; g.lineWidth = s * 0.42; g.stroke(); g.fillStyle = "#7fd0ff"; g.fill(); g.beginPath(); g.ellipse(-s * 0.3, s * 0.2, s * 0.2, s * 0.38, 0.3, 0, 7); g.fillStyle = WARNA.putih; g.fill(); g.restore(); };
      for (const o of e.di()) { const [x, y, R] = ukur(o); if (R < 3) continue; const q = t - e.t;
        for (const [dx, y0, y1, T, f0, s] of [[-0.88, -0.3, 0.5, 1.5, 0.1, 0.12], [0.88, -0.26, 0.45, 1.7, 0.6, 0.12], [-0.52, -0.78, -0.56, 1.9, 0.45, 0.085], [0.5, -0.8, -0.58, 1.6, 0.9, 0.085]]) { if ((e.sisi && dx * e.sisi < 0) || (e.dahi === false && y0 < -0.6)) continue; const k = (q / T + f0) % 1, a = Math.min(1, k / 0.12, (1 - k) / 0.12); tetes(x + R * dx * (1 + 0.1 * Math.sin(k * 3)), y + R * (y0 + (y1 - y0) * k * k), R * s, 0, a); }
        for (let i = 0; i < 4; i++) { const k = (q / 0.75 + i * 0.25) % 1, n = Math.floor(q / 0.75 + i * 0.25) * 4 + i, sx = i % 2 ? 1 : -1, v = 0.8 + 0.4 * acak(n); tetes(x + sx * R * (0.85 + 0.75 * k * v), y - R * (0.6 + 0.75 * k * v - 1.0 * k * k), R * 0.1, sx * (0.9 + k * 0.9), Math.min(1, k / 0.1, (1 - k) / 0.25)); } }
    }
    function gambar(t) {
      const dp = Math.min(devicePixelRatio || 1, 4), W = Math.round(innerWidth * dp), H = Math.round(innerHeight * dp); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.clearRect(0, 0, W, H);
      for (const e of daftar) { if (t < e.t || t >= e.t + e.d) continue; const u = (t - e.t) / e.d; if (e.jenis === "ledak") ledak(e, u, W); else if (e.jenis === "garis") garis(e, u, W, H, t); else if (e.jenis === "ikon") ikon(e, u, W, t); else if (e.jenis === "getar") getar(e, u, W, t); else if (e.jenis === "dingin") dingin(e, u, W, t); else kaget(e, u, W); }
    }
    return { gambar };
  }
  // ---------------- papan kapur ----------------
  function kapur(lebar, tinggi) {
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = Math.round((1024 * tinggi) / lebar); const g = cv.getContext("2d"), tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggi), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); mesh.userData.tanpaTinta = true;
    let sd = 1; const K = { g, W: cv.width, H: cv.height, gemetar: 3,
      // garis kapur sepanjang titik; p = 0..1 bagian yang sudah tergambar
      garis(P, p, w, warna) { if (p <= 0) return; g.strokeStyle = g.fillStyle = warna || "#f6f2e4"; g.lineCap = g.lineJoin = "round"; let L = 0; const S = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); S.push(l); L += l; } let sisa = L * cl(p, 0, 1); const q = () => (acak(sd++) - 0.5) * K.gemetar;
        for (let c = 0; c < 2; c++) { let s = sisa; g.globalAlpha = c ? 0.45 : 0.9; g.lineWidth = w * (c ? 0.6 : 1); g.beginPath(); g.moveTo(P[0][0] + q(), P[0][1] + q()); for (let i = 0; i < S.length && s > 0; i++) { const k = Math.min(1, s / S[i]), n = Math.max(1, Math.round((S[i] * k) / 40)); for (let j = 1; j <= n; j++) g.lineTo(P[i][0] + (P[i + 1][0] - P[i][0]) * k * (j / n) + q(), P[i][1] + (P[i + 1][1] - P[i][1]) * k * (j / n) + q()); s -= S[i]; } g.stroke(); }
        g.globalAlpha = 1; },
      kotak(x, y, w, h, p, t, warna) { K.garis([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], p, t, warna); if (p >= 1) for (let i = 1; i < 7; i++) K.garis([[x + (w * i) / 7, y + 6], [x + (w * (i - 0.8)) / 7, y + h - 6]], 1, t * 0.35, warna); },
      lingkar(x, y, rx, ry, p, t, warna) { const P = []; for (let i = 0; i <= 30; i++) { const a = -1.9 + (i / 30) * 6.6; P.push([x + Math.cos(a) * rx * (1 + i * 0.002), y + Math.sin(a) * ry]); } K.garis(P, p, t, warna); },
      teks(s, x, y, u, p, warna) { if (p <= 0) return; g.save(); g.globalAlpha = cl(p, 0, 1); g.fillStyle = warna || "#f6f2e4"; g.font = `900 ${u}px 'Comic Sans MS','Segoe Print',Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#12302c"; g.lineWidth = u * 0.22; g.strokeText(s, x, y); g.fillText(s, x, y); g.restore(); } };
    return { mesh, set(t, fn) { g.clearRect(0, 0, cv.width, cv.height); sd = 1 + Math.floor(t * 7) * 977; fn(K); tx.needsUpdate = true; } };
  }
  window.EfekKomik = { buat, kapur, WARNA };
})();
