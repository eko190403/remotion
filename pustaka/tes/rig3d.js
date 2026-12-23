// ==========================================================================
// RIG3D.JS — rig karakter 3D penuh (pustaka bersama, Three r128). Pasang setelah three.min.js.
//   const k = Rig3D.buat("joni", { tungkai: "kulit" | "garis" });  scene.add(k.root);
//   k.pose({ ... })            rotasi sendi (Euler radian), lihat POSE_DASAR untuk nama sendi
//   k.ik("tanganL", targetWorld, poleWorld)   / "tanganR" / "kakiL" / "kakiR"  (two-bone IK)
//   k.ekspresi("senang")        transisi halus antar ekspresi (parameter wajah di-lerp)
//   k.lihat(worldPoint|null)    arah bola mata
//   k.st.simbolMata = "tawa"|"pusing"|"lengkung"|"garis"|"x" (mata simbol komik 2D, null = mata biasa) · k.st.simbolMulut = "gelombang" (mulut cemas)
//   k.update(t, dt)             kedip, transisi ekspresi, gambar ulang mulut
// Sumbu: karakter menghadap +Z, kiri karakter = +X, satuan meter, telapak sepatu di y=0.
// Setiap tungkai = kapsul (ujung bulat) sehingga sendi menekuk tanpa celah.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const warna = (h) => new T3.Color(h).convertSRGBToLinear();
  // tekstur detail bersama: serat kain (anyaman halus) & pori kulit (belang lembut) — dikalikan dengan warna dasar
  let _txKain = null, _txKulit = null;
  function txKain() { if (_txKain) return _txKain; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 4) { x.fillStyle = "rgba(0,0,0,.05)"; x.fillRect(i, 0, 1, 256); x.fillRect(0, i, 256, 1); }
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${(Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 0.06})`; x.fillRect((i * 37) % 256, (i * 101) % 256, 2, 2); }
    _txKain = new T3.CanvasTexture(c); _txKain.wrapS = _txKain.wrapT = T3.RepeatWrapping; _txKain.repeat.set(6, 6); _txKain.anisotropy = 8; return _txKain; }
  function txKulit() { if (_txKulit) return _txKulit; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { const px = (i * 53) % 256, py = (i * 97) % 256, r = 10 + (i * 7) % 26; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, i % 3 ? "rgba(200,120,110,.07)" : "rgba(120,80,60,.06)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    _txKulit = new T3.CanvasTexture(c); _txKulit.wrapS = _txKulit.wrapT = T3.RepeatWrapping; _txKulit.repeat.set(2, 2); return _txKulit; }
  const kain = (h, r) => new T3.MeshStandardMaterial({ color: warna(h), roughness: r == null ? 0.85 : r, metalness: 0, map: txKain() });
  // ---------- garis tepi kartun (inverted hull): salinan mesh sisi-belakang hitam yang digelembungkan sepanjang normal ----------
  const _matGaris = new Map();
  function matGaris(tebal) {
    const k = tebal.toFixed(4); if (_matGaris.has(k)) return _matGaris.get(k);
    const m = new T3.MeshBasicMaterial({ color: new T3.Color(0x141414).convertSRGBToLinear(), side: T3.BackSide });
    m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = vec3(position) + normalize(normal) * ${(+k).toFixed(5)};`); };
    m.customProgramCacheKey = () => "garis" + k; _matGaris.set(k, m); return m;
  }
  function pasangGarisTepi(root, tebal) {
    root.updateMatrixWorld(true); const daftar = [], sc = new V();
    root.traverse((o) => { if (!o.isMesh || o.userData.tanpaGaris || o.userData.garisTepi || !o.material || o.material.transparent || o.material.isMeshBasicMaterial || o.material.side === T3.BackSide) return;
      const c = o.material.color; if (c && c.r + c.g + c.b < 0.06) return;   // benda hitam tak perlu garis
      daftar.push(o); });
    for (const o of daftar) { o.getWorldScale(sc); const s = Math.max(1e-4, (Math.abs(sc.x) + Math.abs(sc.y) + Math.abs(sc.z)) / 3);
      const g = new T3.Mesh(o.geometry, matGaris(Math.min(0.02, tebal / s))); g.userData.garisTepi = true; g.castShadow = false; g.receiveShadow = false; g.name = (o.name || "") + "_garis"; o.add(g); }
  }

  // ---------- geometri dasar ----------
  // kapsul menggantung dari titik asal ke bawah (-Y) sepanjang len, jari-jari atas/bawah boleh beda
  function kapsul(rA, rB, len, seg) {
    const p = [], n = 10;
    for (let i = 0; i <= n; i++) { const a = -PI / 2 + (i / n) * (PI / 2); p.push(new T3.Vector2(Math.max(1e-4, Math.cos(a) * rB), -len + Math.sin(a) * rB)); }
    for (let i = 1; i <= n; i++) { const a = (i / n) * (PI / 2); p.push(new T3.Vector2(Math.max(1e-4, Math.cos(a) * rA), Math.sin(a) * rA)); }
    return new T3.LatheGeometry(p, seg || 18);
  }
  // tungkai organik: ujung bulat + badan meruncing dengan tonjolan otot. r = [pangkal, otot, ujung], posM = letak otot (0..1 dari pangkal)
  function tungkai(rA, rM, rB, len, posM, seg) {
    const p = [], n = 7, m = 14;
    for (let i = 0; i <= n; i++) { const a = -PI / 2 + (i / n) * (PI / 2); p.push(new T3.Vector2(Math.max(1e-4, Math.cos(a) * rB), -len + Math.sin(a) * rB)); }
    for (let i = 1; i < m; i++) { const k = i / m, y = -len + k * len, d = 1 - k;   // d = jarak dari pangkal (0..1)
      const r = d > posM ? rM + (rB - rM) * Math.pow(Math.sin(((d - posM) / (1 - posM)) * PI / 2), 1.4) : rA + (rM - rA) * Math.sin((d / posM) * PI / 2);
      p.push(new T3.Vector2(r, y)); }
    for (let i = 0; i <= n; i++) { const a = (i / n) * (PI / 2); p.push(new T3.Vector2(Math.max(1e-4, Math.cos(a) * rA), Math.sin(a) * rA)); }
    return new T3.LatheGeometry(p, seg || 20);
  }
  // lathe dari daftar [y, r] yang dihaluskan (Catmull-Rom), y naik; kembalikan juga peta y->v untuk tekstur
  function lathe(ctrl, n, seg) {
    const c = new T3.SplineCurve(ctrl.map(([y, r]) => new T3.Vector2(r, y))), pts = c.getSpacedPoints(n).map((q) => new T3.Vector2(Math.max(1e-4, q.x), q.y));
    const g = new T3.LatheGeometry(pts, seg || 40), ys = pts.map((q) => q.y);
    const vDari = (y) => { for (let i = 1; i < ys.length; i++) if (y <= ys[i]) return (i - 1 + (y - ys[i - 1]) / Math.max(1e-6, ys[i] - ys[i - 1])) / (ys.length - 1); return 1; };
    return { g, vDari };
  }
  const kanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const tex = (c) => { const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  function mesh(g, m, par, x, y, z) { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
  function grup(par, x, y, z, nama) { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); if (nama) g.name = nama; par.add(g); return g; }
  // orientasikan grup agar sumbu +Z lokalnya = normal permukaan kepala
  const diPermukaan = (par, dir, r, nama) => { const d = new V().fromArray(dir).normalize(), g = grup(par, d.x * r, d.y * r, d.z * r, nama); g.quaternion.setFromUnitVectors(new V(0, 0, 1), d); return g; };

  // ---------- ekspresi (parameter kontinu -> bisa di-lerp & dipakai lip-sync) ----------
  // alis: sudut (+ = ujung dalam turun/marah, - = sedih), tinggi (m); kelopak 0 buka .. 1 tutup; pupil skala;
  // mulut: lebar 0..1, senyum -1..1, buka 0..1, gigi 0..1; pipi (rona) 0..1; miring: alis asimetris
  const EKSPRESI = {
    kalem:  { alis: 0.05, alisT: 0, miring: 0, kelopak: 0.18, pupil: 1, lebar: 0.45, senyum: 0.3, buka: 0, gigi: 0, pipi: 0.15 },
    senang: { alis: -0.12, alisT: 0.006, miring: 0, kelopak: 0.32, pupil: 1, lebar: 0.85, senyum: 0.95, buka: 0.5, gigi: 1, pipi: 0.7 },
    kaget:  { alis: -0.18, alisT: 0.03, miring: 0, kelopak: 0, pupil: 0.62, lebar: 0.38, senyum: 0, buka: 0.95, gigi: 0, pipi: 0 },
    marah:  { alis: 0.42, alisT: -0.012, miring: 0, kelopak: 0.38, pupil: 0.9, lebar: 0.7, senyum: -0.55, buka: 0.3, gigi: 1, pipi: 0 },
    sedih:  { alis: -0.42, alisT: 0.004, miring: 0, kelopak: 0.45, pupil: 1.05, lebar: 0.45, senyum: -0.7, buka: 0, gigi: 0, pipi: 0 },
    curiga: { alis: 0.15, alisT: 0, miring: 1, kelopak: 0.55, pupil: 0.9, lebar: 0.4, senyum: -0.15, buka: 0, gigi: 0, pipi: 0 },
    licik:  { alis: 0.25, alisT: 0, miring: 0.6, kelopak: 0.5, pupil: 0.9, lebar: 0.7, senyum: 0.8, buka: 0.12, gigi: 1, pipi: 0.2 },
    // sakit lebay: alis memelas, mata sayu, mulut menganga, lidah menjulur
    sakit:  { alis: -0.38, alisT: 0.006, miring: 0, kelopak: 0.62, pupil: 0.95, lebar: 0.42, senyum: -0.35, buka: 0.32, gigi: 0, pipi: 0, lidah: 0.9 },
    // sakit tapi mengintip: mata kiri terbuka mengintip, mata kanan terpejam
    intip:  { alis: -0.2, alisT: 0.004, miring: 0.4, kelopak: 0.55, pupil: 0.85, lebar: 0.42, senyum: -0.3, buka: 0.3, gigi: 0, pipi: 0, lidah: 0.9, sebelah: 0.45 },
    datar:  { alis: 0, alisT: -0.004, miring: 0, kelopak: 0.5, pupil: 0.9, lebar: 0.36, senyum: 0, buka: 0, gigi: 0, pipi: 0 }
  };
  // semua ekspresi punya kanal lengkap (kanal hilang = 0) agar transisi bisa di-lerp
  const KUNCI = ["alis", "alisT", "miring", "kelopak", "pupil", "lebar", "senyum", "buka", "gigi", "pipi", "lidah", "sebelah"];
  for (const n in EKSPRESI) for (const c of KUNCI) if (EKSPRESI[n][c] == null) EKSPRESI[n][c] = c === "pupil" ? 1 : 0;

  // ---------- definisi tokoh ----------
  const TOKOH = {};
  // POSE DASAR (berdiri santai). Semua sendi: [rx, ry, rz]; pinggul juga punya posisi p (offset dari tinggi normal)
  const POSE_DASAR = {
    pinggul: [0, 0, 0], pinggulP: [0, 0, 0], perut: [0, 0, 0], dada: [0, 0, 0], leher: [0, 0, 0], kepala: [0, 0, 0],
    bahuL: [0, 0, 0], bahuR: [0, 0, 0], lenganL: [0.05, 0, 0.1], lenganR: [0.05, 0, -0.1], sikuL: [-0.18, 0, 0], sikuR: [-0.18, 0, 0],
    tanganL: [0, 0, 0], tanganR: [0, 0, 0], pahaL: [0, 0, 0.02], pahaR: [0, 0, -0.02], lututL: [0.02, 0, 0], lututR: [0.02, 0, 0], kakiL: [-0.02, 0, -0.02], kakiR: [-0.02, 0, 0.02]
  };

  const POSE_TANGAN = {
    santai:  { jari: [0.25, 0.32, 0.38, 0.42], jempol: 0.25, sebar: 0.1 },
    buka:    { jari: [0, 0, 0, 0], jempol: 0, sebar: 0.6 },
    kepal:   { jari: [1, 1, 1, 1], jempol: 1, sebar: 0 },
    tunjuk:  { jari: [0, 1, 1, 1], jempol: 0.85, sebar: 0 },
    jempol:  { jari: [1, 1, 1, 1], jempol: 0, jempolAngkat: 1, sebar: 0 },
    genggam: { jari: [0.62, 0.66, 0.7, 0.74], jempol: 0.6, sebar: 0 },
    dua:     { jari: [0, 0, 1, 1], jempol: 0.9, sebar: 0.9 },
    cubit:   { jari: [0.55, 0.85, 0.9, 0.95], jempol: 0.55, sebar: 0 }
  };
  function buat(nama, opt) {
    opt = opt || {}; const D = TOKOH[nama]; if (!D) throw new Error("Rig3D: tokoh tidak ada: " + nama);
    const U = D.ukuran, Wr = D.warna, garis = (opt.tungkai || D.tungkai || "kulit") === "garis";
    const M = {
      kulit: new T3.MeshStandardMaterial({ color: warna(Wr.kulit), roughness: 0.55, metalness: 0, map: txKulit() }),
      garis: new T3.MeshStandardMaterial({ color: warna("#141414"), roughness: 0.45 }),
      hitam: new T3.MeshStandardMaterial({ color: warna("#0c0c0c"), roughness: 0.25 }),
      putihMata: new T3.MeshStandardMaterial({ color: warna("#fbfbf8"), roughness: 0.18 }),
      kilau: new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 2.2, 2.2) })
    };
    const tung = garis ? M.garis : M.kulit, LS = U.lapis || {};
    M.seg = { lenganAtas: LS.lenganAtas ? kain(LS.lenganAtas, 0.8) : M.kulit, lenganBawah: LS.lenganBawah ? kain(LS.lenganBawah, 0.8) : M.kulit, paha: LS.paha ? kain(LS.paha, 0.8) : M.kulit, betis: LS.betis ? kain(LS.betis, 0.8) : M.kulit };
    M.baju = kain(Wr.baju || "#ffffff", 0.82);
    const root = new T3.Group(); root.name = nama; if (D.skala) root.scale.setScalar(D.skala);   // D.skala: tokoh anak (seluruh tubuh diperkecil)
    const J = {};   // sendi

    // ===== kerangka =====
    J.pinggul = grup(root, 0, U.pinggul, 0, "pinggul");
    J.perut = grup(J.pinggul, 0, 0.03, 0, "perut");
    J.dada = grup(J.perut, 0, 0.2, 0, "dada");
    J.leher = grup(J.dada, 0, U.bahuY - 0.2 + 0.095, 0, "leher");
    J.kepala = grup(J.leher, 0, 0.06, 0, "kepala");
    for (const s of ["L", "R"]) {
      const sx = s === "L" ? 1 : -1;
      J["bahu" + s] = grup(J.dada, sx * U.bahuX, U.bahuY - 0.2, 0, "bahu" + s);
      J["lengan" + s] = grup(J["bahu" + s], 0, 0, 0, "lengan" + s);
      J["siku" + s] = grup(J["lengan" + s], 0, -U.lengan[0], 0, "siku" + s);
      J["tangan" + s] = grup(J["siku" + s], 0, -U.lengan[1], 0, "tangan" + s);
      J["paha" + s] = grup(J.pinggul, sx * U.pahaX, -0.05, 0, "paha" + s);
      J["lutut" + s] = grup(J["paha" + s], 0, -U.kaki[0], 0, "lutut" + s);
      J["kaki" + s] = grup(J["lutut" + s], 0, -U.kaki[1], 0, "kaki" + s);
    }

    // ===== badan (lathe elips) + tekstur pakaian =====
    const bd = lathe(U.badan, 40, 48); bd.g.scale(1, 1, U.dalam);
    const bc = kanvas(1024, 1024); D.lukisBadan(bc.getContext("2d"), 1024, 1024, bd.vDari, Wr);
    mesh(bd.g, new T3.MeshStandardMaterial({ map: tex(bc), roughness: 0.82 }), J.perut);
    // celana/panggul
    const pg = lathe(U.panggul, 24, 40); pg.g.scale(1, 1, U.dalam * 1.12);
    mesh(pg.g, kain(Wr.celana, 0.8), J.pinggul);
    if (U.sabuk) {
    const sabuk = new T3.Mesh(new T3.TorusGeometry(U.sabuk[1], 0.011, 8, 48), kain(Wr.celanaGelap, 0.7));
    sabuk.rotation.x = PI / 2; sabuk.scale.set(1, U.dalam * 1.12, 1); sabuk.position.y = U.sabuk[0]; J.pinggul.add(sabuk);
    }
    // rok / daster (lathe dari pinggul ke bawah; mengikuti rata-rata ayunan paha di update())
    let rok = null;
    if (U.rok) {
      const RK = U.rok, rk = lathe([[-RK.panjang - 0.01, RK.rBawah * 1.02], [-RK.panjang, RK.rBawah], [-RK.panjang * 0.55, (RK.rBawah + RK.rAtas) / 2 * 1.02], [-0.05, RK.rAtas], [0.05, RK.rAtas * 0.95]], 20, 48);
      rk.g.scale(1, 1, RK.dalam || 0.85);
      let mR = M.baju; if (D.lukisRok) { const rc = kanvas(1024, 1024); D.lukisRok(rc.getContext("2d"), 1024, 1024, Wr); mR = new T3.MeshStandardMaterial({ map: tex(rc), roughness: 0.85, side: T3.DoubleSide }); }
      rok = new T3.Mesh(rk.g, mR); rok.name = "rok"; rok.material.side = T3.DoubleSide; rok.castShadow = rok.receiveShadow = true; J.pinggul.add(rok);
    }
    // leher
    mesh(kapsul(U.leherR * 0.94, U.leherR * 1.14, 0.1, 18), M.kulit, J.leher, 0, 0.075, 0);

    // ===== tungkai =====
    const rL = garis ? [0.02, 0.02, 0.02, 0.019] : U.rLengan, rK = garis ? [0.022, 0.022, 0.022, 0.021] : U.rKaki;
    for (const s of ["L", "R"]) {
      const sx = s === "L" ? 1 : -1;
      if (garis) { mesh(kapsul(0.03, 0.03, 0.001, 16), M.kulit, J["bahu" + s]); mesh(kapsul(rL[0], rL[1], U.lengan[0]), tung, J["lengan" + s]); mesh(kapsul(rL[2], rL[3], U.lengan[1]), tung, J["siku" + s]); }
      else {
        const T = U.ototLengan, LB = U.lenganBaju;   // [pangkal, bisep, siku, otot lengan bawah, pergelangan]
        mesh(tungkai(T[0], T[1], T[2], U.lengan[0], 0.4), M.seg.lenganAtas, J["lengan" + s]);
        mesh(tungkai(T[2], T[3], T[4], U.lengan[1], 0.3), M.seg.lenganBawah, J["siku" + s]);
        // otot bahu (deltoid): ikut berputar bersama lengan, menutup sambungan ke badan (warna lengan baju bila ada)
        const dl = mesh(new T3.SphereGeometry(1, 28, 20), LB ? M.baju : M.seg.lenganAtas, J["lengan" + s], sx * 0.002, LB ? -0.034 : -0.05, 0); dl.scale.set(T[0] * 1.2 * (LB ? 1.14 : 1), T[0] * (LB ? 1.8 : 1.65), T[0] * 1.18 * (LB ? 1.14 : 1));   // LB: puncak bahu baju di atas ujung lengan (kulit tidak menyembul)
        if (LB) {   // lengan baju pendek (ikut lengan atas)
          const lb = lathe([[-LB.panjang - 0.008, LB.r * 1.04], [-LB.panjang, LB.r], [-LB.panjang * 0.5, LB.r * 0.98], [-0.02, LB.r * 1.02], [0.035, LB.r * 0.75]], 12, 28);
          const lm = new T3.Mesh(lb.g, M.baju); lm.name = "lenganBaju" + s; lm.castShadow = lm.receiveShadow = true; J["lengan" + s].add(lm);
          const lp = new T3.Mesh(new T3.TorusGeometry(LB.r * 1.03, 0.007, 6, 32), kain(LB.gelap || Wr.bajuGelap || "#333", 0.7)); lp.rotation.x = PI / 2; lp.position.y = -LB.panjang; lm.add(lp);
        }
      }
      // telapak + 4 jari (2 ruas) + jempol (2 ruas). Grup 'telapak' diputar agar telapak (+Z lokal) menghadap paha;
      // jari memanjang ke -Y lokal, jempol di sisi sx*X lokal. Menekuk jari = rotasi X negatif (ke arah telapak).
      const tg = grup(J["tangan" + s], 0, 0, 0, "telapak" + s); tg.rotation.y = -sx * PI / 2;
      if (garis) mesh(new T3.SphereGeometry(0.04, 20, 14), M.garis, tg, 0, -0.03, 0);
      else {
        const H = U.tangan || { lebar: 0.064, panjang: 0.064, tebal: 0.03, jari: [0.037, 0.03], rJari: 0.0086 };   // 16 Des: jari lebih panjang & ramping (terbaca jari, bukan gumpalan)
        const pal = mesh(new T3.SphereGeometry(1, 28, 18), M.kulit, tg, 0, -H.panjang * 0.55, 0); pal.scale.set(H.lebar / 2, H.panjang * 0.6, H.tebal / 2);
        const jari = [];
        for (let i = 0; i < 4; i++) {   // i=0 telunjuk (dekat jempol) .. 3 kelingking
          const fx = sx * (H.lebar * (0.33 - i * 0.22)), pj = [1, 1.08, 1, 0.82][i];
          const g1 = grup(tg, fx, -H.panjang * 0.98 + Math.abs(i - 1.3) * 0.003, 0.002);
          mesh(kapsul(H.rJari, H.rJari * 0.95, H.jari[0] * pj, 20), M.kulit, g1);
          const g2 = grup(g1, 0, -H.jari[0] * pj, 0); mesh(kapsul(H.rJari * 0.95, H.rJari * 0.88, H.jari[1] * pj, 20), M.kulit, g2);
          jari.push({ g1, g2, sebar: sx * (0.12 - i * 0.08) });
        }
        // jempol: pangkal di sisi bawah-samping telapak, mengarah ke depan-bawah
        const j0 = grup(tg, sx * H.lebar * 0.42, -H.panjang * 0.36, H.tebal * 0.38); j0.rotation.set(0.0, 0, sx * 0.75);
        mesh(kapsul(H.rJari * 1.15, H.rJari, H.jari[0] * 0.8, 20), M.kulit, j0);
        const j1 = grup(j0, 0, -H.jari[0] * 0.8, 0); mesh(kapsul(H.rJari, H.rJari * 0.92, H.jari[1] * 0.85, 20), M.kulit, j1);
        tg.userData = { jari, j0, j1, sx };
      }
      // paha + lutut + betis
      if (garis) { mesh(kapsul(rK[0], rK[1], U.kaki[0]), tung, J["paha" + s]); mesh(kapsul(rK[2], rK[3], U.kaki[1]), tung, J["lutut" + s]); }
      else { const T0 = U.ototKaki, T = U.kakiAlami === false ? T0 : [T0[0], T0[1], Math.min(T0[2], T0[1] * 0.78), 0, 0];   // [pangkal paha, paha, lutut, betis, pergelangan]
        if (U.kakiAlami !== false) { T[3] = Math.max(T0[3], T[2] * 1.24); T[4] = Math.min(T0[4], T[3] * 0.66); }   // 16 Des: lutut menyempit, betis menggembung, pergelangan ramping
        if (U.kakiAlami !== false && M.seg.betis === M.kulit) { const tl = mesh(new T3.SphereGeometry(1, 18, 12), M.kulit, J["lutut" + s], 0, -0.012, T[2] * 0.62); tl.scale.set(T[2] * 0.62, T[2] * 0.72, T[2] * 0.5); }   // tempurung lutut
        mesh(tungkai(T[0], T[1], T[2], U.kaki[0], 0.35), M.seg.paha, J["paha" + s]);
        mesh(tungkai(T[2], T[3], T[4], U.kaki[1], 0.28), M.seg.betis, J["lutut" + s]);
        if (U.celanaPenuh) { const mt = new T3.Mesh(new T3.TorusGeometry(T[4] * 1.35, 0.008, 6, 28), kain(Wr.celanaGelap, 0.7)); mt.rotation.x = PI / 2; mt.position.y = -U.kaki[1] + 0.035; J["lutut" + s].add(mt); } }
      // pipa celana di paha (ikut gerak paha) — tidak ada bila tokoh memakai rok/daster
      if (U.rCelana) {
      const pc = lathe([[-U.celanaPanjang - 0.01, U.rCelana * 1.03], [-U.celanaPanjang, U.rCelana], [-0.07, U.rCelana * 0.96], [-0.02, U.rCelana * 0.86], [0.02, U.rCelana * 0.7]], 12, 28);
      const pm = new T3.Mesh(pc.g, kain(Wr.celana, 0.8)); pm.name = "celana" + s; pm.material.side = T3.DoubleSide; pm.castShadow = true; pm.receiveShadow = true; J["paha" + s].add(pm);
      const lipat = new T3.Mesh(new T3.TorusGeometry(U.rCelana * 1.02, 0.008, 6, 32), kain(Wr.celanaGelap, 0.7)); lipat.rotation.x = PI / 2; lipat.position.y = -U.celanaPanjang; pm.add(lipat);
      }
      // sepatu
      const sp = grup(J["kaki" + s], 0, 0, 0, "sepatu" + s);
      const atas = mesh(new T3.SphereGeometry(1, 28, 18), kain(Wr.sepatu, 0.5), sp, 0, -U.mata_kaki + 0.05, 0.045); atas.scale.set(0.056, 0.045, 0.108);
      const sol = mesh(new T3.SphereGeometry(1, 28, 12), kain("#f2f2ee", 0.7), sp, 0, -U.mata_kaki + 0.017, 0.045); sol.scale.set(0.06, 0.016, 0.114);
      const tali = mesh(new T3.SphereGeometry(1, 16, 10), kain("#ffffff", 0.6), sp, 0, -U.mata_kaki + 0.07, 0.07); tali.scale.set(0.03, 0.01, 0.035);
    }

    // ===== kepala =====
    const KP = grup(J.kepala, 0, U.kepalaR * 0.86, 0, "tengkorak"); J.tengkorak = KP; const R = U.kepalaR;
    mesh(new T3.SphereGeometry(R, 56, 40), M.kulit, KP);
    for (const sx of [1, -1]) { const t = mesh(new T3.SphereGeometry(1, 20, 14), M.kulit, KP, sx * R * 0.97, -0.01, -0.01); t.scale.set(0.022, 0.055, 0.042); }
    const hidung = mesh(new T3.SphereGeometry(1, 20, 14), M.kulit, KP, 0, -0.025, R * 0.985); hidung.scale.set(0.034, 0.03, 0.03);
    // mata 3D: bola putih tenggelam + pupil + kilau + kelopak atas & bawah
    const mata = [];
    for (const sx of [1, -1]) {
      const g = diPermukaan(KP, [sx * 0.34, 0.13, 0.93], R, "mata");
      const bola = mesh(new T3.SphereGeometry(U.mataR, 32, 24), M.putihMata, g, 0, 0, -U.mataR * 0.42); bola.castShadow = false;
      const pp = grup(bola, 0, 0, 0); const pup = mesh(new T3.SphereGeometry(U.mataR * 0.48, 20, 16), M.hitam, pp, 0, 0, U.mataR * 0.9); pup.scale.z = 0.3; pup.castShadow = false;
      const kl = new T3.Mesh(new T3.SphereGeometry(U.mataR * 0.13, 10, 8), M.kilau); kl.position.set(U.mataR * 0.15, U.mataR * 0.18, U.mataR * 1.04); pp.add(kl);
      const kel = new T3.Mesh(new T3.SphereGeometry(U.mataR * 1.07, 32, 16, 0, PI * 2, 0, PI / 2), M.kulit); kel.castShadow = false; kel.userData.tanpaGaris = true; bola.add(kel);
      const kelB = new T3.Mesh(new T3.SphereGeometry(U.mataR * 1.06, 32, 16, 0, PI * 2, 0, PI / 2), M.kulit); kelB.castShadow = false; kelB.userData.tanpaGaris = true; bola.add(kelB);
      // garis bulu mata (tepi kelopak atas) agar terbaca seperti gaya 2D
      const tepi = new T3.Mesh(new T3.TorusGeometry(U.mataR * 1.07, U.mataR * 0.07, 6, 40, PI), M.garis); tepi.rotation.x = PI / 2; kel.add(tepi);
      // mata simbol gaya komik 2D (st.simbolMata): "tawa" > <, "pusing" spiral, "lengkung" ^ ^, "garis" — —, "x" X X
      const sim = new T3.Mesh(new T3.PlaneGeometry(U.mataR * 3.0, U.mataR * 3.0), new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); sim.position.z = 0.004; sim.visible = false; sim.renderOrder = 3; sim.userData.tanpaGaris = true; g.add(sim);
      if (U.ayu) {   // wajah ayu (U.ayu = { iris, bibir, alis }): iris berwarna, kilau ganda, bulu mata lentik di tepi kelopak
        const mr = U.mataR, tudung = (r, sd) => new T3.SphereGeometry(mr * r, 36, 12, 0, PI * 2, 0, sd).rotateX(PI / 2);   // iris & pupil = tudung tipis di permukaan bola mata, selalu di bawah kelopak
        pup.geometry = tudung(1.04, 0.36).scale(1, 1, 1 / 0.3); pup.position.z = 0;
        const c1 = mesh(tudung(1.014, 0.68), new T3.MeshStandardMaterial({ color: warna("#1d0f09"), roughness: 0.3 }), pp); c1.castShadow = false; c1.userData.tanpaGaris = true;
        const ir = mesh(tudung(1.027, 0.58), new T3.MeshStandardMaterial({ color: warna(U.ayu.iris || "#7a4522"), roughness: 0.25 }), pp); ir.castShadow = false; ir.userData.tanpaGaris = true;
        kl.geometry = new T3.SphereGeometry(mr * 0.17, 12, 10).scale(1, 1, 0.3); kl.position.set(mr * 0.2, mr * 0.24, mr * 1.0); const k2 = new T3.Mesh(new T3.SphereGeometry(mr * 0.08, 8, 6).scale(1, 1, 0.3), M.kilau); k2.position.set(-mr * 0.22, -mr * 0.22, mr * 1.0); kl.userData.k2 = k2; pp.add(k2);
        kelB.geometry = new T3.SphereGeometry(mr * 1.05, 32, 16, 0, PI * 2, 0, PI / 2); hidung.userData.tanpaGaris = true;
        tepi.geometry = new T3.TorusGeometry(mr * 1.07, mr * 0.105, 8, 44, PI);
        [[6, 0.46], [24, 0.42], [42, 0.32]].forEach(([dr, pj]) => { const a = (sx > 0 ? dr : 180 - dr) * PI / 180, ar = new V(Math.cos(a), 0.62, Math.sin(a) * 0.8).normalize(), b = new T3.Mesh(new T3.ConeGeometry(mr * 0.075, mr * pj, 8), M.garis); b.position.set(Math.cos(a) * mr * 1.09, 0, Math.sin(a) * mr * 1.09).addScaledVector(ar, mr * pj * 0.42); b.quaternion.setFromUnitVectors(new V(0, 1, 0), ar); b.userData.tanpaGaris = true; kel.add(b); });
      }
      mata.push({ sx, g, bola, pp, pup, kel, kelB, sim, kl });
    }
    const TX_SIM = {};
    const texSimbol = (jenis, sx) => { const kunci = jenis + sx; if (TX_SIM[kunci]) return TX_SIM[kunci]; const c = kanvas(128, 128), x = c.getContext("2d"); x.strokeStyle = "#141414"; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = 15;
      x.beginPath(); const d = -sx;   // d: arah ke tengah wajah (tampak depan)
      if (jenis === "tawa") { x.moveTo(64 - d * 30, 30); x.lineTo(64 + d * 26, 64); x.lineTo(64 - d * 30, 98); }
      else if (jenis === "lengkung") { x.moveTo(26, 82); x.quadraticCurveTo(64, 22, 102, 82); }
      else if (jenis === "garis") { x.lineWidth = 17; x.moveTo(22, 70); x.lineTo(106, 66); }
      else if (jenis === "x") { x.moveTo(34, 34); x.lineTo(94, 94); x.moveTo(94, 34); x.lineTo(34, 94); }
      else if (jenis === "pusing") { x.lineWidth = 9; for (let a = 0; a < Math.PI * 6; a += 0.1) { const r = 4 + a * 2.6, px = 64 + Math.cos(a * sx) * r, py = 64 + Math.sin(a * sx) * r; a ? x.lineTo(px, py) : x.moveTo(px, py); } }
      x.stroke(); return (TX_SIM[kunci] = tex(c)); };
    // alis kapsul hitam di permukaan
    const alis = [];
    for (const sx of [1, -1]) {
      const g = diPermukaan(KP, [sx * 0.34, 0.4, 0.85], R + 0.004, "alis"), a = grup(g, 0, 0, 0);
      const m = mesh(kapsul(U.alisR, U.alisR * 0.8, U.alisL, 10), M.garis, a, -sx * U.alisL / 2, 0, 0); m.rotation.z = sx * PI / 2; m.castShadow = false;
      if (U.ayu) {   // alis melengkung: tebal di dalam, runcing di luar
        const n = 22, pj = U.alisL * 1.12, p = [], ix = [], Rk = R; for (let i = 0; i <= n; i++) { const q = i / n, x = sx * (q - 0.48) * pj, y = 0.0135 * Math.sin(Math.PI * Math.min(1, q * 0.86)) - 0.006 * q, w = U.alisR * 0.95 * Math.min(1, 0.55 + q * 3) * Math.pow(1 - q, 0.55) + 0.0006, z = 0.003 - x * x / (2 * Rk); p.push(x, y + w, z, x, y, z + 0.004, x, y - w, z); if (i < n) { const b = i * 3; for (const [c, d] of [[0, 1], [1, 2]]) ix.push(b + c, b + d, b + c + 3, b + d, b + d + 3, b + c + 3); } }
        const ga = new T3.BufferGeometry(); ga.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); ga.setIndex(ix); ga.computeVertexNormals(); m.geometry = ga; m.material = new T3.MeshStandardMaterial({ color: warna(U.ayu.alis || "#24140d"), roughness: 0.8, side: T3.DoubleSide }); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.userData.tanpaGaris = true;
      }
      alis.push({ sx, g, a });
    }
    // mulut + rona pipi: tempelan melengkung (potongan bola) bertekstur kanvas — digambar ulang saat parameter berubah
    const MF = { phi: 1.5, t0: 1.6, t1: 2.45 }, mc = kanvas(768, 460), mx = mc.getContext("2d"), mt = tex(mc);
    const mm = new T3.MeshStandardMaterial({ map: mt, transparent: true, alphaTest: 0.03, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mulutM = new T3.Mesh(new T3.SphereGeometry(R + 0.0015, 48, 24, PI / 2 - MF.phi / 2, MF.phi, MF.t0, MF.t1 - MF.t0), mm); mulutM.renderOrder = 2; KP.add(mulutM);
    let kunciMulut = "";
    function gambarMulut(e) {
      const bl = e.bulat || 0, ld = e.lidah || 0, sm = st.simbolMulut || "", key = [e.lebar, e.senyum, e.buka, e.gigi, e.pipi, bl, ld].map((v) => v.toFixed(3)).join() + sm; if (key === kunciMulut) return; kunciMulut = key;
      const W = mc.width, H = mc.height, cx = W / 2, cy = H * 0.4; mx.clearRect(0, 0, W, H);
      const AY = U.ayu; if (AY) e = Object.assign({}, e, { pipi: Math.max(e.pipi, 0.5), lebar: e.lebar * 0.82 });
      if (e.pipi > 0.01) for (const sx of [-1, 1]) { const gr = mx.createRadialGradient(cx + sx * W * 0.31, H * 0.15, 0, cx + sx * W * 0.31, H * 0.15, 70); gr.addColorStop(0, `rgba(255,120,130,${0.55 * e.pipi})`); gr.addColorStop(1, "rgba(255,120,130,0)"); mx.fillStyle = gr; mx.fillRect(0, 0, W, H); }
      // bulat (O/U): sudut mulut menyempit & naik ke tengah, bibir atas membusur -> bentuk bundar
      const hw = (38 + 104 * e.lebar) * (1 - 0.42 * bl), s = e.senyum * (1 - bl), o = e.buka, uy = cy - s * 34 + bl * o * 34;
      const Lx = cx - hw, Rx = cx + hw, atasC = cy + s * 18 - o * 32 - bl * o * 80, bawahC = cy + s * 46 + o * 158 - bl * o * 24;
      mx.lineCap = "round"; mx.lineJoin = "round"; mx.strokeStyle = "#141414";
      if (sm === "gelombang") { mx.lineCap = "round"; mx.strokeStyle = "#141414"; mx.lineWidth = 12; mx.beginPath(); for (let i = 0; i <= 40; i++) { const px = cx - 70 + i * 3.5, py = cy + 14 + Math.sin(i / 40 * PI * 4) * 11; i ? mx.lineTo(px, py) : mx.moveTo(px, py); } mx.stroke(); return mt.needsUpdate = true; }
      if (sm === "teriak") {   // menganga lebar ala komik: sudut bibir turun, gigi atas & bawah, lidah (st.simbolMulut = "teriak"; buka 0..1 = tinggi)
        const at = cy - 34, bw = cy + 20 + H * 0.46 * o, w1 = hw * 0.78, w2 = hw * 1.02, j = () => { mx.beginPath(); mx.moveTo(cx - w1, at + 14); mx.quadraticCurveTo(cx, at - 22, cx + w1, at + 14); mx.quadraticCurveTo(cx + w2 * 1.12, bw - 18, cx + w2 * 0.8, bw); mx.quadraticCurveTo(cx, bw + 14, cx - w2 * 0.8, bw); mx.quadraticCurveTo(cx - w2 * 1.12, bw - 18, cx - w1, at + 14); mx.closePath(); };
        j(); mx.fillStyle = "#4a0e12"; mx.fill(); mx.save(); j(); mx.clip(); mx.fillStyle = "#e8606c"; mx.beginPath(); mx.ellipse(cx, bw - 4, w2 * 0.6, (bw - at) * 0.36, 0, 0, PI * 2); mx.fill();
        mx.fillStyle = "#fbfbf6"; mx.beginPath(); mx.moveTo(cx - w2 * 1.2, at - 40); mx.lineTo(cx + w2 * 1.2, at - 40); mx.lineTo(cx + w2 * 1.2, at + 40); mx.quadraticCurveTo(cx, at + 18, cx - w2 * 1.2, at + 40); mx.fill(); mx.fillRect(cx - w2 * 0.7, bw - 15, w2 * 1.4, 40); mx.restore();
        mx.lineWidth = 12; j(); mx.stroke(); return mt.needsUpdate = true;
      }
      if (sm === "gigit") {   // menggigit bibir bawah (tegang/gugup): garis mulut ∩ dengan sudut turun, dua gigi atas menindih bibir bawah tipis (st.simbolMulut = "gigit")
        const w = hw * 0.85, y0 = cy + 6, sud = 58; mx.lineCap = "round"; mx.lineJoin = "round"; mx.strokeStyle = "#141414";
        mx.fillStyle = "#d9606c"; mx.beginPath(); mx.moveTo(cx - w * 0.55, y0 + 18); mx.quadraticCurveTo(cx, y0 + 74, cx + w * 0.55, y0 + 18); mx.quadraticCurveTo(cx, y0 + 40, cx - w * 0.55, y0 + 18); mx.closePath(); mx.fill(); mx.lineWidth = 10; mx.stroke();
        for (const i of [-1, 1]) { const gx = cx + i * 22 - 20; mx.fillStyle = "#fbfbf6"; mx.beginPath(); mx.moveTo(gx, y0 - 4); mx.lineTo(gx + 40, y0 - 4); mx.lineTo(gx + 40, y0 + 42); mx.quadraticCurveTo(gx + 20, y0 + 52, gx, y0 + 42); mx.closePath(); mx.fill(); mx.lineWidth = 8; mx.stroke(); }
        mx.lineWidth = 16; mx.beginPath(); mx.moveTo(cx - w, y0 + sud); mx.quadraticCurveTo(cx - w * 0.55, y0 - 6, cx, y0 - 6); mx.quadraticCurveTo(cx + w * 0.55, y0 - 6, cx + w, y0 + sud); mx.stroke(); return mt.needsUpdate = true;
      }
      if (AY && o < 0.04) {   // bibir tertutup: bibir atas berlekuk, bibir bawah lebih penuh
        const my = cy + s * 20, w = hw * 0.92, g0 = (x0, y0, x1, y1, x2, y2) => mx.bezierCurveTo(x0, y0, x1, y1, x2, y2); mx.beginPath(); mx.moveTo(cx - w, uy); g0(cx - w * 0.6, my - 20, cx - w * 0.3, my - 30, cx - w * 0.14, my - 25); mx.quadraticCurveTo(cx, my - 15, cx + w * 0.14, my - 25); g0(cx + w * 0.3, my - 30, cx + w * 0.6, my - 20, cx + w, uy); g0(cx + w * 0.55, my + 46, cx - w * 0.55, my + 46, cx - w, uy); mx.closePath();
        mx.fillStyle = AY.bibir || "#c9505a"; mx.fill(); mx.fillStyle = "rgba(255,225,220,.35)"; mx.beginPath(); mx.ellipse(cx, my + 21, w * 0.3, 5, 0, 0, PI * 2); mx.fill(); mx.strokeStyle = "#5c1a1e"; mx.lineWidth = 7; mx.beginPath(); mx.moveTo(cx - w * 1.04, uy); mx.quadraticCurveTo(cx, cy + s * 40, cx + w * 1.04, uy); mx.stroke(); return mt.needsUpdate = true; }
      if (o < 0.04) { mx.lineWidth = 13; mx.beginPath(); mx.moveTo(Lx, uy); mx.quadraticCurveTo(cx, cy + s * 40, Rx, uy); mx.stroke(); return mt.needsUpdate = true; }
      const jalur = () => { mx.beginPath(); mx.moveTo(Lx, uy); mx.quadraticCurveTo(cx, atasC, Rx, uy); mx.quadraticCurveTo(cx, bawahC, Lx, uy); mx.closePath(); };
      if (AY) { jalur(); mx.strokeStyle = AY.bibir || "#c9505a"; mx.lineWidth = 30; mx.stroke(); mx.strokeStyle = "#5c1a1e"; } jalur(); mx.fillStyle = "#5a1416"; mx.fill(); mx.save(); jalur(); mx.clip();
      mx.fillStyle = "#e8707a"; mx.beginPath(); mx.ellipse(cx, (atasC + bawahC) / 2 + (bawahC - atasC) * 0.36, hw * 0.55, (bawahC - atasC) * 0.3 + 6, 0, 0, PI * 2); mx.fill();
      if (e.gigi > 0.02) { mx.globalAlpha = e.gigi; mx.fillStyle = "#fbfbf6"; mx.beginPath(); mx.moveTo(Lx, uy - 30); mx.quadraticCurveTo(cx, atasC - 30, Rx, uy - 30); mx.lineTo(Rx, uy + 6); mx.quadraticCurveTo(cx, atasC + 30, Lx, uy + 6); mx.closePath(); mx.fill(); mx.globalAlpha = 1; }
      mx.restore(); mx.lineWidth = AY ? 5 : 11; jalur(); mx.stroke();
      if (ld > 0.02) {   // lidah menjulur melewati bibir bawah, sedikit miring
        const bawahY = (uy + bawahC) / 2 + (bawahC - uy) * 0.25, lx = cx + hw * 0.18;
        mx.save(); mx.translate(lx, bawahY); mx.rotate(0.18); mx.fillStyle = "#e8586a"; mx.strokeStyle = "#141414"; mx.lineWidth = 9;
        mx.beginPath(); mx.moveTo(-hw * 0.36, -10); mx.lineTo(-hw * 0.36, 40 * ld); mx.quadraticCurveTo(0, 110 * ld, hw * 0.36, 40 * ld); mx.lineTo(hw * 0.36, -10); mx.fill(); mx.stroke();
        mx.strokeStyle = "rgba(120,20,30,.7)"; mx.lineWidth = 5; mx.beginPath(); mx.moveTo(0, 4); mx.lineTo(0, 55 * ld); mx.stroke(); mx.restore();
      }
      mt.needsUpdate = true;
    }
    if (D.aksesori) D.aksesori({ KP, R, J, M, mesh, grup, kain, kapsul, lathe, warna });

    // ===== API =====
    const st = { e: Object.assign({}, EKSPRESI.kalem), dari: Object.assign({}, EKSPRESI.kalem), ke: EKSPRESI.kalem, tE: 1, lama: 0.22, lihat: null, kedip: 0, bicara: 0, mulutTambah: 0 };
    function pose(p) {
      const q = Object.assign({}, POSE_DASAR, p || {});
      for (const k in J) { if (q[k]) J[k].rotation.set(q[k][0], q[k][1], q[k][2]); }
      if (U.bukaLengan) { J.lenganL.rotation.z += U.bukaLengan; J.lenganR.rotation.z -= U.bukaLengan; }
      J.pinggul.position.set(q.pinggulP[0], U.pinggul + q.pinggulP[1], q.pinggulP[2]);
    }
    // two-bone IK: atas = lengan/paha, bawah = siku/lutut. pole = titik world ke arah mana siku/lutut menunjuk
    const _a = new V(), _b = new V(), _c = new V(), _m = new T3.Matrix4(), _q = new T3.Quaternion();
    // KULIT TAK TERLIHAT: sasaran tangan didorong keluar dari badan, kepala, dan kain jilbab (k.st.tembus = true untuk mematikan)
    const _pk = new V(), _pr = (P, y) => { if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const [y0, r0] = P[i - 1], [y1, r1] = P[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return P[P.length - 1][1]; };
    function dorongLathe(p, obj, P, zs, tepi) {   // P = [[y, r]...] di ruang lokal obj, sumbu Z diskala zs
      obj.updateWorldMatrix(true, false); const q = _pk.copy(p).applyMatrix4(new T3.Matrix4().copy(obj.matrixWorld).invert());
      if (q.y < P[0][0] - tepi || q.y > P[P.length - 1][0] + tepi) return false; const r = _pr(P, q.y) + tepi, x = q.x, z = q.z / zs, d = Math.hypot(x, z);
      if (d >= r) return false; const k = d < 1e-5 ? 0 : r / d; q.x = d < 1e-5 ? 0 : x * k; q.z = (d < 1e-5 ? r : z * k) * zs; p.copy(q.applyMatrix4(obj.matrixWorld)); return true;
    }
    function dorongKeluar(target) {
      if (st.tembus) return target; const p = target.clone(), tepi = 0.035, R = U.kepalaR;
      const jb = J.tengkorak && J.tengkorak.getObjectByName("jilbab");
      if (jb) { const r = R + 0.014; dorongLathe(p, J.tengkorak, [[-R * 1.85, 0.37], [-R * 1.6, 0.35], [-R * 1.1, 0.27], [-R * 0.8, r * 0.82], [-R * 0.62, r * 0.7]], 0.9, tepi); }
      dorongLathe(p, J.perut, U.badan, U.dalam, tepi);
      if (J.tengkorak) { J.tengkorak.updateWorldMatrix(true, false); const c = new V().setFromMatrixPosition(J.tengkorak.matrixWorld), rr = (jb ? R + 0.014 : R) + tepi, d = p.distanceTo(c); if (d < rr) p.sub(c).multiplyScalar(rr / Math.max(d, 1e-5)).add(c); }
      return p;
    }
    function ik(nama, target, pole) {
      const s = nama.slice(-1), tangan = nama.startsWith("tangan"); if (tangan) target = dorongKeluar(target);
      const atas = J[(tangan ? "lengan" : "paha") + s], bawah = J[(tangan ? "siku" : "lutut") + s], ujung = J[(tangan ? "tangan" : "kaki") + s];
      const la = Math.abs(bawah.position.y), lb = Math.abs(ujung.position.y);
      atas.parent.updateWorldMatrix(true, false);
      const inv = new T3.Matrix4().copy(atas.parent.matrixWorld).invert();
      const t = _a.copy(target).applyMatrix4(inv).sub(atas.position), pl = _b.copy(pole).applyMatrix4(inv).sub(atas.position);
      const d = cl(t.length(), 1e-4, (la + lb) * 0.9995), dir = t.clone().normalize();
      const pp = pl.clone().sub(dir.clone().multiplyScalar(pl.dot(dir))); if (pp.lengthSq() < 1e-8) pp.set(0, 0, 1); pp.normalize();
      const al = Math.acos(cl((la * la + d * d - lb * lb) / (2 * la * d), -1, 1));
      const ud = dir.clone().multiplyScalar(Math.cos(al)).add(pp.clone().multiplyScalar(Math.sin(al))).normalize();
      const Y = ud.clone().negate(), Zp = pp.clone().sub(ud.clone().multiplyScalar(pp.dot(ud))).normalize(), X = new V().crossVectors(Y, Zp);
      _m.makeBasis(X, Y, Zp); atas.quaternion.setFromRotationMatrix(_m);
      const ld = dir.clone().multiplyScalar(d).sub(ud.clone().multiplyScalar(la)).normalize().applyQuaternion(_q.copy(atas.quaternion).invert());
      bawah.quaternion.setFromUnitVectors(new V(0, -1, 0), ld);
    }
    // samakan orientasi world sendi dengan root (telapak kaki rata lantai, dsb.) + putaran tambahan opsional
    function ratakan(k, rx, ry, rz) { J[k].parent.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false);
      const pw = new T3.Quaternion(); J[k].parent.getWorldQuaternion(pw); const rw = new T3.Quaternion(); root.getWorldQuaternion(rw);
      rw.multiply(new T3.Quaternion().setFromEuler(new T3.Euler(rx || 0, ry || 0, rz || 0))); J[k].quaternion.copy(pw.invert().multiply(rw)); }
    // ---- pose tangan: jari [telunjuk, tengah, manis, kelingking] 0 lurus .. 1 mengepal; jempol 0 terbuka .. 1 menekuk ke telapak;
    //      sebar 0..1 jari merenggang. Bisa nama (POSE_TANGAN) atau objek; campur dua pose dengan w.
    function tangan(s, a, b, w) {
      const tg = J["tangan" + s].getObjectByName("telapak" + s); if (!tg || !tg.userData.jari) return;
      const A = typeof a === "string" ? POSE_TANGAN[a] : a, B = b ? (typeof b === "string" ? POSE_TANGAN[b] : b) : A, k = b ? cl(w, 0, 1) : 0;
      const ud = tg.userData, sx = ud.sx;
      ud.jari.forEach((j, i) => { const c = lerp(A.jari[i], B.jari[i], k), sb = lerp(A.sebar || 0, B.sebar || 0, k);
        j.g1.rotation.set(-c * 1.45, 0, j.sebar * (0.4 + sb)); j.g2.rotation.set(-c * 1.7, 0, 0); });
      const jc = lerp(A.jempol, B.jempol, k), ja = lerp(A.jempolAngkat || 0, B.jempolAngkat || 0, k);
      const jk = jc * (1 - ja); ud.j0.rotation.set(-jk * 0.75, 0, sx * (0.75 - jk * 1.9 + ja * 0.85)); ud.j1.rotation.set(-jk * 0.5, 0, sx * jk * -0.3);
    }
    // GENGGAM BATANG: tangan s menggenggam batang (gagang cangkul, tongkat) di titik world 'titik', sepanjang 'arah' (world),
    // telapak menghadap 'hadap' (world, akan diproyeksikan tegak lurus batang). pole = arah siku.
    const _tq = new T3.Quaternion();
    function genggamBatang(s, titik, arah, hadap, pole, kuat) {
      const sx = s === "L" ? 1 : -1, X = arah.clone().normalize(); let Z = hadap.clone().sub(X.clone().multiplyScalar(hadap.dot(X))).normalize();
      const Y = new V().crossVectors(Z, X).normalize(); Z = new V().crossVectors(X, Y).normalize();
      // telapak: +Z lokal = arah ke batang, X lokal (sebar jari) = sepanjang batang (dicerminkan untuk tangan kanan)
      const Xt = X.clone().multiplyScalar(sx), Zt = Z.clone(), Yt = new V().crossVectors(Zt, Xt);
      const mTel = new T3.Matrix4().makeBasis(Xt, Yt, Zt), qTel = new T3.Quaternion().setFromRotationMatrix(mTel);
      const tel = J["tangan" + s].getObjectByName("telapak" + s), qLokalTel = tel.quaternion.clone();
      const qTangan = qTel.clone().multiply(qLokalTel.invert());
      const pergelangan = titik.clone().add(Yt.clone().multiplyScalar(0.058)).add(Zt.clone().multiplyScalar(-0.034));
      ik("tangan" + s, pergelangan, pole);
      J["tangan" + s].parent.updateWorldMatrix(true, false); J["tangan" + s].parent.getWorldQuaternion(_tq);
      J["tangan" + s].quaternion.copy(_tq.invert().multiply(qTangan));
      tangan(s, "santai", "genggam", kuat == null ? 1 : kuat);
    }
    // lepas/pakai topi (bila tokoh punya objek 'topi'; 'rambutAtas' tampil saat topi dilepas)
    function topi(pakai) { const tp = root.getObjectByName("topi"), ra = root.getObjectByName("rambutAtas"); if (tp) tp.visible = !!pakai; if (ra) ra.visible = !pakai; }
    // posisi world sendi (untuk mengunci kaki / tangan memegang benda)
    const posisi = (k) => { J[k].updateWorldMatrix(true, false); return new V().setFromMatrixPosition(J[k].matrixWorld); };
    function ekspresi(n, lama) { const e = EKSPRESI[n] || n; st.dari = Object.assign({}, st.e); st.ke = e; st.tE = 0; st.lama = lama == null ? 0.22 : lama; }
    // setEkspresiLangsung(nama, t): bila t diberikan & diputar berurutan, pergantian ekspresi ditransisikan 0.2 dtk (bukan meloncat).
    // Saat seek/loncat waktu -> langsung (deterministik untuk render berurutan).
    function setEkspresiLangsung(n, t) {
      const e = EKSPRESI[n] || n, urut = t != null && st.tNama != null && t > st.tNama && t - st.tNama < 0.12;
      if (!urut) { st.e = Object.assign({}, e); st.dari = Object.assign({}, e); st.ke = e; st.tE = 1; st.tMulai = null; }
      else if (n !== st.nama) { st.dari = Object.assign({}, st.e); st.ke = e; st.tMulai = t; st.tE = 1; }
      st.nama = n; st.tNama = t;
    }
    function lihat(p) { st.lihat = p ? p.clone() : null; }
    // kedip deterministik dari t (aman untuk seek/render)
    const kedipDari = (t) => { const per = 3.7, f = ((t + 1.3) % per + per) % per; return f < 0.14 ? Math.sin((f / 0.14) * PI) : 0; };
    // rok/sarung saat duduk di kursi (U.rok.pangku = true): kain membungkus kedua paha lalu jatuh di depan tulang kering. [sudut paha, sudut betis, x lutut, x mata kaki, bobot (0 = bersila -> kubah lama)]
    function sudutPangku(dL, dR) {
      const b = (s) => new V(0, -1, 0).applyQuaternion(J["paha" + s].quaternion.clone().multiply(J["lutut" + s].quaternion)), bL = b("L"), bR = b("R"), p = U.kaki[0];
      const t1 = Math.atan2(dL.z + dR.z, -(dL.y + dR.y)), t2 = Math.atan2(bL.z + bR.z, -(bL.y + bR.y)), xl = Math.max(Math.abs(J.pahaL.position.x + dL.x * p), Math.abs(J.pahaR.position.x + dR.x * p)), xk = Math.max(Math.abs(J.pahaL.position.x + dL.x * p + bL.x * U.kaki[1]), Math.abs(J.pahaR.position.x + dR.x * p + bR.x * U.kaki[1]));
      const sb = Math.max(Math.abs(dL.x), Math.abs(dR.x)), xs = Math.min(J.pahaL.position.x + dL.x * p + bL.x * U.kaki[1], -(J.pahaR.position.x + dR.x * p + bR.x * U.kaki[1])), w = cl((0.62 - sb) / 0.2, 0, 1) * cl((xs / xl - 0.15) / 0.3, 0, 1); return [t1, t2, xl, xk, w * w * (3 - 2 * w), Math.abs(Math.atan2(dL.z, -dL.y) - Math.atan2(dR.z, -dR.y))];
    }
    function titikPangku(q, RK, x, y, z, dz) {
      const r0 = Math.hypot(x, z / dz) || 1e-6, cx = x / r0, cz = z / dz / r0, s = Math.max(0, 0.05 - y), L1 = U.kaki[0] + 0.05, halus = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
      let py = 0.05, pz = 0, a = 0; const N = 24, ds = s / N; for (let i = 0; i < N; i++) { const u = (i + 0.5) * ds; a = u < L1 ? lerp(0, q[0], halus(0.0, 0.1, u)) : 0; a = lerp(lerp(0, q[0], halus(0.0, 0.1, u)), q[1], halus(L1 - 0.05, L1 + 0.05, u)); py -= Math.cos(a) * ds; pz += Math.sin(a) * ds; }
      a = lerp(lerp(0, q[0], halus(0.0, 0.1, s)), q[1], halus(L1 - 0.05, L1 + 0.05, s));
      const tr = U.ototKaki ? U.ototKaki[0] : 0.06, kL = halus(0.03, 0.2, s), xt = lerp(lerp(Math.abs(J.pahaL.position.x), q[2], cl(s / L1, 0, 1)), Math.max(q[3], q[2] * 0.8), halus(L1, L1 + 0.2, s)), W = lerp(RK.rAtas * 0.98, xt + tr + 0.028, kL), H = lerp(RK.rAtas * dz, tr + 0.03 + q[5] * 0.12 + 0.015 * halus(L1, L1 + 0.2, s), kL);
      const pk = (v, e) => Math.sign(v) * Math.abs(v) ** e, ex = lerp(1, 0.72, kL), X = pk(cx, ex) * W, Z = pk(cz, ex) * H;   // penampang agak kotak supaya kedua paha tertutup
      return [X, py + Math.sin(a) * Z, pz + Math.cos(a) * Z];
    }
    function update(t, dt) {
      if (st.tE < 1) { st.tE = Math.min(1, st.tE + (dt || 0) / st.lama); const k = window.Sinematik ? Sinematik.ease.sinema(st.tE) : st.tE; for (const c of KUNCI) st.e[c] = lerp(st.dari[c], st.ke[c], k); }
      if (st.tMulai != null) { const w = cl((t - st.tMulai) / 0.2, 0, 1), k2 = w * w * (3 - 2 * w); for (const c of KUNCI) st.e[c] = lerp(st.dari[c], st.ke[c], k2); if (w >= 1) st.tMulai = null; }
      const e = st.e, kd = st.kedipManual != null ? st.kedipManual : kedipDari(t);
      // alis
      for (const a of alis) { const mir = e.miring * (a.sx > 0 ? 1 : -0.6); a.a.rotation.z = a.sx * e.alis + mir * 0.12 * a.sx; a.a.position.y = e.alisT + (st.alisTambah || 0) + mir * 0.012 - kd * 0.006; }
      // mata
      for (const m of mata) {
        const kl = cl(e.kelopak * (U.ayu ? 0.55 : 1) + (U.kelopakDasar || 0) + (m.sx < 0 ? 1 : -1) * (e.sebelah || 0), 0, 1), tutup = cl(kl + kd * (1 - kl), 0, 1); m.kl.visible = tutup < 0.36; if (m.kl.userData.k2) m.kl.userData.k2.visible = tutup < 0.6;   // kilau disembunyikan saat kelopak menutupinya (dulu titik putih menembus kelopak) · sebelah>0: mata kanan lebih terpejam
        m.kel.rotation.x = lerp(-1.45, PI / 2 - 0.02, tutup);       // kelopak atas turun
        m.kelB.rotation.x = PI + 1.0 - (e.senyum > 0 ? e.senyum * 0.38 : 0); if (U.ayu) { m.kelB.rotation.x = PI + 1.42 - Math.max(0, e.senyum) * 0.5; m.kel.rotation.z = m.sx * cl(e.alis, -0.5, 0.5) * 0.5; }   // kelopak bawah naik saat tersenyum
        m.pup.scale.set(e.pupil, e.pupil, 0.3);
        if (st.simbolMata) { m.sim.visible = true; m.sim.material.map = texSimbol(st.simbolMata, m.sx); m.sim.material.needsUpdate = m.sim.material.map !== m.sim.userData.map; m.sim.userData.map = m.sim.material.map; m.bola.visible = false; } else { m.sim.visible = false; m.bola.visible = true; }
        { // arah lirik dihitung & dibatasi di RUANG KEPALA dari titik tengah kedua mata
          const tg = st.lihat || KP.localToWorld(new V(0, 0.04, 3)); KP.updateWorldMatrix(true, false); m.bola.updateWorldMatrix(true, false);
          const pusatK = KP.worldToLocal(mata[0].bola.getWorldPosition(new V()).add((mata[1] || mata[0]).bola.getWorldPosition(new V())).multiplyScalar(0.5));
          const hd = KP.worldToLocal(tg.clone()).sub(pusatK).normalize();
          const hy = cl(Math.atan2(hd.x, hd.z), -0.6, 0.6), hp = cl(Math.asin(cl(hd.y, -1, 1)), -0.45, 0.45);
          m.pp.rotation.set(-hp, U.ayu ? cl(hy - m.sx * 0.2, -0.62, 0.62) : hy, 0); }   // sudut sama untuk kedua mata -> pupil di posisi sama dalam putih mata (gaya kartun, tak juling)
      }
      // mulut (+ bicara sederhana: buka-tutup)
      const k_rootY = () => root.position.y;
      if (rok) {
        // arah paha dalam ruang pinggul: berdiri = ke bawah, duduk/bersila = ke depan
        const dirP = (jn) => new V(0, -1, 0).applyQuaternion(jn.quaternion), dL = dirP(J.pahaL), dR = dirP(J.pahaR);
        const maju = Math.max(0, (dL.z + dR.z) / 2), duduk = cl((maju - 0.35) / 0.45, 0, 1);
        const ax = (J.pahaL.rotation.x + J.pahaR.rotation.x) / 2, sp = Math.abs(J.pahaL.rotation.x - J.pahaR.rotation.x);
        rok.rotation.x = cl(ax * 0.6, -0.6, 0.6) * (1 - duduk); rok.scale.set(1 + sp * 0.12 * (1 - duduk), 1, 1 + sp * 0.25 * (1 - duduk));
        // deformasi kain saat duduk: pinggang tetap, kain melengkung (kubah) menutup pangkuan lalu jatuh ke lantai
        const sdt = U.rok.pangku && duduk > 0 ? sudutPangku(dL, dR) : null, kunci = (sdt ? sdt.map((q) => Math.round(q * 100)).join() + ":" : "") + Math.round(duduk * 50) + ":" + Math.round(J.pinggul.position.y * 200) + ":" + Math.round(k_rootY() * 200);
        if (kunci !== rok.userData.kunci) {
          rok.userData.kunci = kunci; const g = rok.geometry, P = g.attributes.position;
          if (!rok.userData.asli) rok.userData.asli = P.array.slice();
          const A = rok.userData.asli, RK = U.rok, dz = RK.dalam || 0.85;
          J.pinggul.updateWorldMatrix(true, false); const hH = Math.max(0.05, new V().setFromMatrixPosition(J.pinggul.matrixWorld).y - (st.lantai || 0) - 0.004);   // tinggi pinggul di atas lantai (world)
          for (let k2 = 0; k2 < P.count; k2++) {
            const x = A[k2 * 3], y = A[k2 * 3 + 1], z = A[k2 * 3 + 2];
            if (duduk <= 0) { P.setXYZ(k2, x, y, z); continue; }
            const d = cl((0.05 - y) / (RK.panjang + 0.06), 0, 1), r0 = Math.hypot(x, z / dz) || 1e-6, cx = x / r0, cz = z / dz / r0;
            const r0a = RK.rAtas * 0.86, Rf = RK.rAtas + 0.25, rD = r0a + (Rf - r0a) * Math.sin(d * PI / 2), yD = 0.05 - (hH + 0.05) * (1 - Math.cos(d * PI / 2));
            const depan = cz > 0 ? 1 + 0.35 * d * cz : 1 + 0.1 * d * cz;
            const angkat = Math.sin(d * PI) * (RK.pangku ? 0.068 + 0.06 * Math.abs(cx) : 0.035), xD = cx * rD, zD = cz * rD * depan;
            if (sdt && sdt[4] > 0) { const q = titikPangku(sdt, RK, x, y, z, dz), w = sdt[4], yk = yD + angkat; P.setXYZ(k2, lerp(x, lerp(xD, q[0], w), duduk), lerp(y, lerp(yk, q[1], w), duduk), lerp(z, lerp(zD, q[2], w), duduk)); continue; }
            P.setXYZ(k2, lerp(x, xD, duduk), lerp(y, yD + angkat, duduk), lerp(z, zD, duduk));
          }
          P.needsUpdate = true; g.computeVertexNormals();
        }
      }
      if (J.perut.userData.saatDuduk) { const z = (j) => new V(0, -1, 0).applyQuaternion(j.quaternion).z, m = cl(((z(J.pahaL) + z(J.pahaR)) / 2 - 0.35) / 0.45, 0, 1); J.perut.userData.saatDuduk(m); }   // baju luar (gaya-tokoh3d.js) menyingkap saat duduk
      const v = st.visem;
      if (v && v.bicara > 0) {   // lip-sync (lipsinkron3d.js): visem menimpa mulut ekspresi, senyum ekspresi tetap terasa
        const b = v.bicara;
        gambarMulut({ lebar: lerp(e.lebar, v.lebar, 0.85 * b), senyum: e.senyum * (1 - 0.45 * b), buka: cl(v.buka + e.buka * (1 - b) * 0.5, 0, 1), gigi: v.buka > 0.08 ? Math.max(e.gigi * (1 - b), v.gigi * b) : 0, pipi: e.pipi, bulat: v.bulat * b });
      } else {
        const bk = st.bicara ? Math.abs(Math.sin(t * 11)) * 0.45 * st.bicara : 0;
        gambarMulut({ lebar: e.lebar, senyum: e.senyum, buka: cl(e.buka + bk + st.mulutTambah, 0, st.mulutMaks || 1), gigi: e.gigi, pipi: e.pipi, lidah: e.lidah });
      }
    }
    pose({}); tangan("L", "santai"); tangan("R", "santai"); setEkspresiLangsung("kalem"); update(0, 0);
    if (opt.garisTepi !== false && !garis) pasangGarisTepi(root, opt.tebalGaris || 0.0065);
    return { root, J, U, D, pasangGarisTepi: (o, tb) => pasangGarisTepi(o || root, tb || 0.0065), pose, tangan, genggamBatang, topi, ik, ratakan, posisi, ekspresi, setEkspresiLangsung, lihat, update, st, garis, POSE_DASAR };
  }

  window.Rig3D = { pasangGarisTepi, txKain, buat, TOKOH, EKSPRESI, POSE_DASAR, POSE_TANGAN, kapsul, tungkai, lathe };
})();
