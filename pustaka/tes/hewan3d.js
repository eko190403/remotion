// ==========================================================================
// HEWAN3D.JS — hewan pendukung sederhana bergaya kartun (pustaka bersama). Pasang setelah three.min.js.
//   const kc = Hewan.kucing({ warna });  scene.add(kc.root);  kc.update(t, { mode: "tidur" | "kabur", tAwal, arah })
//   const kb = Hewan.kambing({ warna, belang }); kb.update(t, { mode: "diam" | "lompat" | "mbek", u })
//   const ay = Hewan.ayam({ warna });    scene.add(ay.root);  ay.update(t, { mode: "patuk" | "lari", tAwal, arah, kecepatan })
// Semua deterministik dari t. Hewan menghadap +Z; posisi dasar = root.position (diatur adegan; mode lari/kabur menambah perpindahan).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r) => new T3.MeshStandardMaterial({ color: lin(h), roughness: r == null ? 0.8 : r });
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };

  // ---------------- KUCING ----------------
  function kucing(o) {
    o = o || {}; const root = new T3.Group(), badanG = grup(root, 0, 0.1, 0), B = mat(o.warna || "#e8963a"), P = mat("#fff3e0"), hitam = mat("#141414", 0.3);
    const tekstur = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); x.fillStyle = o.warna || "#e8963a"; x.fillRect(0, 0, 256, 128); x.fillStyle = "rgba(150,70,10,.55)"; for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 128); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; })();
    const bm = new T3.MeshStandardMaterial({ map: tekstur, roughness: 0.85 });
    const badan = mesh(new T3.SphereGeometry(1, 24, 16), bm, badanG); badan.scale.set(0.09, 0.08, 0.17);
    const kepalaG = grup(badanG, 0, 0.06, 0.16), kep = mesh(new T3.SphereGeometry(0.075, 24, 16), B, kepalaG); kep.scale.set(1.1, 0.95, 1);
    mesh(new T3.SphereGeometry(0.03, 12, 8), P, kepalaG, 0, -0.025, 0.06).scale.set(1.2, 0.8, 0.8);
    for (const sx of [1, -1]) { const t = mesh(new T3.ConeGeometry(0.03, 0.06, 4), B, kepalaG, sx * 0.045, 0.07, -0.005); t.rotation.z = -sx * 0.3;
      const m = mesh(new T3.SphereGeometry(0.012, 10, 8), hitam, kepalaG, sx * 0.03, 0.012, 0.068); m.scale.y = 1.5; m.name = "mata"; }
    mesh(new T3.SphereGeometry(0.008, 8, 6), mat("#e86a7a"), kepalaG, 0, -0.008, 0.08);
    const ekor = []; let par = grup(badanG, 0, 0.03, -0.16); for (let i = 0; i < 6; i++) { mesh(new T3.SphereGeometry(0.018 - i * 0.0015, 10, 8), bm, par); const n = grup(par, 0, 0, -0.035); ekor.push(par); par = n; }
    const kaki = [[0.05, 0.1], [-0.05, 0.1], [0.05, -0.1], [-0.05, -0.1]].map(([x, z]) => { const g = grup(badanG, x, -0.03, z); const k = mesh(new T3.CylinderGeometry(0.018, 0.015, 0.09, 8), B, g, 0, -0.045, 0); mesh(new T3.SphereGeometry(0.02, 8, 6), P, g, 0, -0.09, 0.005); return g; });
    function update(t, p) {
      p = p || {}; const u = t - (p.tAwal || 0), mode = p.mode || "tidur";
      if (mode === "tidur" || u < 0) {   // meringkuk: badan rendah, kepala di kaki depan, ekor melingkar, napas
        const nap = Math.sin(t * 2.4) * 0.04; badanG.position.set(0, 0.075, 0); badanG.rotation.set(0, 0, 0.0); badan.scale.set(0.095 * (1 + nap * 0.5), 0.07 * (1 + nap), 0.16);
        kepalaG.position.set(0.04, 0.0, 0.15); kepalaG.rotation.set(0.35, -0.5, 0.2); kaki.forEach((g) => g.rotation.set(-1.35, 0, 0));
        ekor.forEach((e, i) => e.rotation.set(0.1, 0.55, 0)); kepalaG.children.filter((c) => c.name === "mata").forEach((m) => (m.scale.y = 0.25));
        root.userData.geser = new V(); return;
      }
      // kabur: kaget melompat (0-0.25) lalu berlari gallop menjauh
      const kaget = ss(u / 0.08) * (1 - ss((u - 0.25) / 0.1)), lari = ss((u - 0.2) / 0.1), ph = u * 14;
      const jarak = Math.max(0, u - 0.2) * (p.kecepatan || 3.2), lompat = Math.sin(PI * cl(u / 0.25, 0, 1)) * 0.25;
      badanG.position.set(0, 0.1 + lompat + lari * Math.abs(Math.sin(ph)) * 0.04, 0); badan.scale.set(0.09, 0.08 * (1 + kaget * 0.4), 0.17 * (1 + lari * 0.15 * Math.sin(ph)));
      badanG.rotation.set(lari * Math.sin(ph) * 0.15, 0, 0); kepalaG.position.set(0, 0.06, 0.16); kepalaG.rotation.set(-kaget * 0.3, 0, 0);
      kaki.forEach((g, i) => g.rotation.set(lari ? Math.sin(ph + (i < 2 ? 0 : PI)) * 0.9 : kaget * (i < 2 ? -0.8 : 0.8), 0, 0));
      ekor.forEach((e, i) => e.rotation.set(-0.3 * kaget + 0.15 + Math.sin(ph - i) * 0.15 * lari, 0, 0));
      kepalaG.children.filter((c) => c.name === "mata").forEach((m) => (m.scale.y = 1.5 + kaget));
      const a = p.arah || 0; root.userData.geser = new V(Math.sin(a) * jarak, 0, Math.cos(a) * jarak);
    }
    update(0, {}); return { root, update };
  }

  // ---------------- AYAM ----------------
  function ayam(o) {
    o = o || {}; const root = new T3.Group(), badanG = grup(root, 0, 0.16, 0), B = mat(o.warna || "#f6f2ea", 0.9), M = mat("#d8281e", 0.6), K = mat("#f2b21a", 0.5);
    const badan = mesh(new T3.SphereGeometry(1, 24, 16), B, badanG); badan.scale.set(0.085, 0.09, 0.12);
    for (let i = 0; i < 3; i++) { const e = mesh(new T3.ConeGeometry(0.03, 0.12, 6), mat(o.ekor || "#3a3a3a", 0.7), badanG, (i - 1) * 0.025, 0.06, -0.11); e.rotation.x = -0.9 + i * 0.05; }
    const sayap = [1, -1].map((sx) => { const g = grup(badanG, sx * 0.08, 0.02, 0); const s = mesh(new T3.SphereGeometry(1, 14, 10), B, g, sx * 0.01, -0.01, -0.01); s.scale.set(0.02, 0.06, 0.09); return g; });
    const leherG = grup(badanG, 0, 0.06, 0.08), kepG = grup(leherG, 0, 0.07, 0.02);
    mesh(new T3.CylinderGeometry(0.03, 0.045, 0.08, 10), B, leherG, 0, 0.03, 0);
    mesh(new T3.SphereGeometry(0.045, 16, 12), B, kepG);
    for (let i = 0; i < 3; i++) mesh(new T3.SphereGeometry(0.016, 8, 6), M, kepG, 0, 0.045 + (i === 1 ? 0.008 : 0), -0.015 + i * 0.018);
    const pt = mesh(new T3.ConeGeometry(0.014, 0.035, 6), K, kepG, 0, -0.005, 0.055); pt.rotation.x = PI / 2;
    mesh(new T3.SphereGeometry(0.012, 8, 6), M, kepG, 0, -0.03, 0.035).scale.y = 1.6;
    const mataL = []; if (o.lucu) { for (const sx of [1, -1]) { const e = mesh(new T3.SphereGeometry(0.019, 14, 10), mat("#ffffff", 0.3), kepG, sx * 0.026, 0.016, 0.026); mataL.push(e); mesh(new T3.SphereGeometry(0.009, 10, 8), mat("#141414", 0.3), e, sx * 0.004, 0, 0.0135); } const dd = mesh(new T3.SphereGeometry(1, 20, 14), B, badanG, 0, -0.005, 0.055); dd.scale.set(0.072, 0.075, 0.065); } else
    for (const sx of [1, -1]) mesh(new T3.SphereGeometry(0.007, 8, 6), mat("#141414", 0.3), kepG, sx * 0.03, 0.01, 0.03);
    const kaki = [1, -1].map((sx) => { const g = grup(root, sx * 0.035, 0.1, 0); mesh(new T3.CylinderGeometry(0.006, 0.006, 0.1, 6), K, g, 0, -0.05, 0); const jr = mesh(new T3.BoxGeometry(0.05, 0.005, 0.05), K, g, 0, -0.098, 0.015); return g; });
    function update(t, p) {
      p = p || {}; const u = t - (p.tAwal || 0), mode = p.mode || "patuk", f = (o.fase || 0);
      if (mode === "patuk" || u < 0) {   // mematuk tanah berkala, kepala tersentak-sentak
        const c = ((t + f) % 1.6) / 1.6, pt2 = c < 0.25 ? Math.sin(c / 0.25 * PI * 2) : 0;
        badanG.position.set(0, 0.16, 0); badanG.rotation.set(Math.max(0, pt2) * 0.5, 0, 0); leherG.rotation.set(Math.max(0, pt2) * 1.1, 0, 0);
        kepG.rotation.set(0, Math.sin(Math.floor((t + f) * 3) * 1.7) * 0.4, 0); sayap.forEach((s) => s.rotation.set(0, 0, 0)); kaki.forEach((k) => k.rotation.set(0, 0, 0));
        root.userData.geser = new V(); return;
      }
      if (mode === "bangga" || mode === "jalan" || mode === "tarik") {   // bangga: dada membusung, kepala tegak, goyang ekor · jalan: langkah goyang · tarik: badan condong ke belakang menarik dengan paruh
        const jl = mode === "jalan" ? Math.sin(t * 13) : 0, b = mode === "bangga" ? ss(u / 0.25) * (1 + 0.25 * Math.exp(-u * 5) * Math.cos(u * 18)) : 0, tr = mode === "tarik" ? 1 : 0, ge = tr * Math.sin(t * 30) * 0.06;
        badanG.position.set(0, 0.16 + 0.012 * Math.abs(jl) + 0.012 * b - 0.02 * tr, -0.03 * tr + ge * 0.3); badanG.rotation.set(-0.38 * b + 0.28 * tr, 0, 0.16 * jl + 0.05 * Math.sin(t * 12) * b); leherG.rotation.set(0.18 * b + 0.35 * tr, 0, -0.12 * jl); kepG.rotation.set(0.12 * b - 0.3 * tr + 0.12 * Math.abs(jl), b * 0.35 * Math.sin(t * 2.2 + f) + ge * 4, 0);
        sayap.forEach((s, i) => s.rotation.set(0, 0, (i ? -1 : 1) * (0.18 * b + tr * (0.5 + 0.4 * Math.sin(t * 34))))); kaki.forEach((k, i) => k.rotation.set(mode === "jalan" ? Math.sin(t * 13 + i * PI) * 0.6 : -0.3 * tr, 0, 0)); root.userData.geser = new V(); return;
      }
      // lari panik: lompatan kecil cepat, sayap mengepak, leher maju
      const ph = u * 22, j = Math.max(0, u) * (p.kecepatan || 1.6);
      badanG.position.set(0, 0.16 + Math.abs(Math.sin(ph)) * 0.05 + Math.sin(PI * cl(u / 0.2, 0, 1)) * 0.12, 0); badanG.rotation.set(0.35, 0, Math.sin(ph) * 0.1);
      leherG.rotation.set(0.5, 0, 0); kepG.rotation.set(-0.3, 0, 0);
      sayap.forEach((s, i) => s.rotation.set(0, 0, (i ? -1 : 1) * (0.4 + Math.sin(u * 40) * 0.7)));
      kaki.forEach((k, i) => k.rotation.set(Math.sin(ph + i * PI) * 0.9, 0, 0));
      const a = p.arah || 0; root.userData.geser = new V(Math.sin(a) * j, 0, Math.cos(a) * j);
    }
    update(0, {}); return { root, update, bahan: B, mata: mataL };
  }
  // ---------------- KAMBING ----------------
  // const kb = Hewan.kambing({ warna, belang });  kb.update(t, { mode: "diam" | "lompat" | "mbek", u })   menghadap +Z, tinggi ±0.75
  function kambing(o) {
    o = o || {}; const root = new T3.Group(), badanG = grup(root, 0, 0.36, 0), B = mat(o.warna || "#f2ede2", 0.95), Bg = mat(o.belang || "#6a4a32", 0.9), Tn = mat("#4a3c30", 0.55), hitam = mat("#141414", 0.3), krem = mat("#e8dccb", 0.9);
    const badan = mesh(new T3.SphereGeometry(1, 24, 16), B, badanG); badan.scale.set(0.15, 0.14, 0.25);
    mesh(new T3.SphereGeometry(1, 16, 12), Bg, badanG, 0.07, 0.05, -0.06).scale.set(0.095, 0.1, 0.13);
    const leherG = grup(badanG, 0, 0.05, 0.18), kepG = grup(leherG, 0, 0.17, 0.07);
    const lh = mesh(new T3.CylinderGeometry(0.05, 0.075, 0.2, 12), B, leherG, 0, 0.08, 0.03); lh.rotation.x = 0.45;
    mesh(new T3.SphereGeometry(0.085, 20, 14), B, kepG).scale.set(0.9, 0.95, 1.2);
    const moncong = mesh(new T3.SphereGeometry(0.058, 16, 12), krem, kepG, 0, -0.035, 0.085); moncong.scale.set(0.9, 0.8, 1);
    const mulut = mesh(new T3.SphereGeometry(0.03, 12, 8), mat("#5a1a1a", 0.6), kepG, 0, -0.065, 0.12); mulut.scale.set(1, 0.2, 0.6);
    for (const sx of [1, -1]) mesh(new T3.SphereGeometry(0.007, 8, 6), hitam, kepG, sx * 0.018, -0.02, 0.14);
    for (const sx of [1, -1]) { const t = mesh(new T3.ConeGeometry(0.02, 0.12, 10), Tn, kepG, sx * 0.038, 0.09, -0.03); t.rotation.set(-0.7, 0, -sx * 0.25); }
    const telinga = [1, -1].map((sx) => { const g = grup(kepG, sx * 0.075, 0.03, -0.01); mesh(new T3.SphereGeometry(1, 12, 8), B, g, sx * 0.04, 0, 0).scale.set(0.055, 0.016, 0.026); g.rotation.z = -sx * 0.45; return g; });
    const jg = mesh(new T3.ConeGeometry(0.018, 0.07, 8), Bg, kepG, 0, -0.1, 0.08); jg.rotation.x = PI;
    for (const sx of [1, -1]) { mesh(new T3.SphereGeometry(0.027, 14, 10), mat("#ffffff", 0.3), kepG, sx * 0.05, 0.025, 0.06); mesh(new T3.SphereGeometry(0.014, 10, 8), hitam, kepG, sx * 0.055, 0.025, 0.083); }
    const ekor = mesh(new T3.ConeGeometry(0.025, 0.08, 8), B, badanG, 0, 0.09, -0.24); ekor.rotation.x = -0.6;
    const kaki = [[0.08, 0.14], [-0.08, 0.14], [0.08, -0.15], [-0.08, -0.15]].map(([x, z]) => { const g = grup(root, x, 0.32, z); mesh(new T3.CylinderGeometry(0.024, 0.02, 0.3, 8), B, g, 0, -0.15, 0); mesh(new T3.CylinderGeometry(0.022, 0.024, 0.04, 8), hitam, g, 0, -0.3, 0); return g; });
    function update(t, p) {
      p = p || {}; const u = p.u || 0, mode = p.mode || "diam", kunyah = Math.sin(t * 11);
      badanG.position.set(0, 0.36, 0); badanG.rotation.set(0, 0, 0); leherG.rotation.set(0, 0, 0); kepG.rotation.set(0, Math.sin(t * 1.3) * 0.25, 0); mulut.visible = false; moncong.position.y = -0.035 + 0.004 * kunyah;
      telinga.forEach((g, i) => (g.rotation.x = 0.15 * Math.sin(t * 7 + i))); ekor.rotation.z = Math.sin(t * 16) * 0.5; kaki.forEach((k) => k.rotation.set(0, 0, 0));
      if (mode === "lompat") { const c = Math.min(1, Math.max(0, u)); kaki.forEach((k, i) => k.rotation.set((i < 2 ? -1 : 1) * Math.sin(PI * c) * 0.9, 0, 0)); badanG.rotation.x = -0.4 * Math.cos(PI * c); telinga.forEach((g) => (g.rotation.x = -0.6 * Math.sin(PI * c))); }
      if (mode === "mbek") { leherG.rotation.x = -0.5; kepG.rotation.set(-0.35, 0, Math.sin(t * 30) * 0.05); mulut.visible = true; mulut.scale.set(1, 0.6 + 0.3 * Math.abs(Math.sin(t * 22)), 0.6); }
    }
    update(0, {}); return { root, update };
  }
  // ---------------- ANJING KAMPUNG (galak) ----------------
  // const aj = Hewan.anjing({ warna, perut });  aj.update(t, { mode: "diam" | "gonggong" | "kejar", tAwal, kecepatan, arah })   menghadap +Z, tinggi bahu ±0.5
  //   kejar: lari gallop sambil menggonggong, root.userData.geser = perpindahan sejak tAwal. userData.mulut 0..1 terbuka.
  function anjing(o) {
    o = o || {}; const root = new T3.Group(), badanG = grup(root, 0, 0.48, 0), B = mat(o.warna || "#a8743a", 0.9), Pt = mat(o.perut || "#e8d2a8", 0.9), hitam = mat("#141414", 0.3), gusi = mat("#b8384a", 0.6), gigiM = mat("#fbf8ee", 0.4);
    const badan = mesh(new T3.SphereGeometry(1, 24, 16), B, badanG); badan.scale.set(0.15, 0.15, 0.3);
    const dada = mesh(new T3.SphereGeometry(1, 18, 12), Pt, badanG, 0, -0.03, 0.18); dada.scale.set(0.12, 0.13, 0.14);
    const leherG = grup(badanG, 0, 0.08, 0.24), kepG = grup(leherG, 0, 0.12, 0.06);
    const lh = mesh(new T3.CylinderGeometry(0.07, 0.1, 0.18, 12), B, leherG, 0, 0.05, 0.0); lh.rotation.x = 0.6;
    mesh(new T3.SphereGeometry(0.105, 20, 14), B, kepG).scale.set(1, 0.92, 1.05);
    const mc = mesh(new T3.SphereGeometry(1, 16, 12), B, kepG, 0, -0.02, 0.11); mc.scale.set(0.06, 0.05, 0.085);
    mesh(new T3.SphereGeometry(0.022, 12, 8), hitam, kepG, 0, 0.012, 0.195).scale.set(1.2, 0.85, 0.9);   // hidung
    const rahangG = grup(kepG, 0, -0.045, 0.05), rh = mesh(new T3.SphereGeometry(1, 14, 10), Pt, rahangG, 0, -0.012, 0.07); rh.scale.set(0.05, 0.022, 0.08);
    const dalam = mesh(new T3.SphereGeometry(1, 14, 10), gusi, kepG, 0, -0.045, 0.1); dalam.scale.set(0.045, 0.02, 0.07);
    for (const sx of [1, -1]) { const tr = mesh(new T3.ConeGeometry(0.008, 0.026, 6), gigiM, kepG, sx * 0.03, -0.045, 0.165); tr.rotation.x = PI; const tb = mesh(new T3.ConeGeometry(0.007, 0.022, 6), gigiM, rahangG, sx * 0.028, 0.0, 0.12); }
    for (const sx of [1, -1]) {
      const e = mesh(new T3.SphereGeometry(0.024, 14, 10), mat("#ffffff", 0.3), kepG, sx * 0.05, 0.035, 0.085); mesh(new T3.SphereGeometry(0.013, 10, 8), hitam, e, 0, 0, 0.016);
      const al = mesh(new T3.BoxGeometry(0.05, 0.012, 0.012), mat("#4a2e14", 0.8), kepG, sx * 0.05, 0.068, 0.095); al.rotation.z = sx * 0.45;   // alis galak
    }
    const telinga = [1, -1].map((sx) => { const g = grup(kepG, sx * 0.065, 0.085, -0.01); const t = mesh(new T3.ConeGeometry(0.04, 0.1, 4), B, g, 0, 0.04, 0); t.rotation.set(-0.15, 0.78, 0); g.rotation.z = -sx * 0.3; return g; });
    const ekor = []; let par = grup(badanG, 0, 0.09, -0.28); for (let i = 0; i < 5; i++) { mesh(new T3.SphereGeometry(0.03 - i * 0.004, 10, 8), i > 2 ? Pt : B, par); const n = grup(par, 0, 0.04, -0.02); ekor.push(par); par = n; }
    // kaki 2 ruas: [x, z, depan?]
    const kaki = [[0.085, 0.2, 1], [-0.085, 0.2, 1], [0.08, -0.2, 0], [-0.08, -0.2, 0]].map(([x, z, d]) => {
      const g = grup(badanG, x, -0.06, z), a = mesh(new T3.CylinderGeometry(0.04, 0.032, 0.22, 10), B, g, 0, -0.11, 0), lt = grup(g, 0, -0.22, 0);
      mesh(new T3.CylinderGeometry(0.028, 0.024, 0.2, 10), B, lt, 0, -0.1, 0); mesh(new T3.SphereGeometry(0.032, 10, 8), Pt, lt, 0, -0.2, 0.015).scale.set(1, 0.6, 1.3); return { g, lt, d }; });
    let mulut = 0;
    function update(t, p) {
      p = p || {}; const u = t - (p.tAwal || 0), mode = p.mode || "diam";
      badanG.position.set(0, 0.48, 0); badanG.rotation.set(0, 0, 0); leherG.rotation.set(0, 0, 0); kepG.rotation.set(0, 0, 0); kaki.forEach((k) => { k.g.rotation.set(0, 0, 0); k.lt.rotation.set(0, 0, 0); });
      telinga.forEach((g) => (g.rotation.x = 0)); root.userData.geser = new V(); mulut = 0;
      const gong = (w) => { const c = (t * w) % 1; return c < 0.35 ? Math.sin(c / 0.35 * PI) : 0; };   // satu gonggongan
      if (mode === "diam" || u < 0) { ekor.forEach((e, i) => e.rotation.set(-0.5 + 0.1 * Math.sin(t * 3), Math.sin(t * 4 - i) * 0.25, 0)); kepG.rotation.y = 0.3 * Math.sin(t * 0.8); mulut = 0.25 + 0.1 * Math.sin(t * 9); }
      else if (mode === "gonggong") {   // kaki depan menahan, badan maju-mundur tiap gonggongan, kepala menyentak
        const g = gong(2.6); badanG.position.y = 0.46; badanG.rotation.x = 0.12 - 0.08 * g; badanG.position.z = 0.03 * g; leherG.rotation.x = -0.25 - 0.2 * g; kepG.rotation.x = 0.1 + 0.15 * g; mulut = 0.15 + 0.85 * g;
        kaki.forEach((k) => { k.g.rotation.x = k.d ? -0.25 : 0.35; k.lt.rotation.x = k.d ? 0.15 : -0.5; }); ekor.forEach((e) => e.rotation.set(-0.9, 0, 0)); telinga.forEach((q) => (q.rotation.x = 0.3));
      } else {   // kejar: gallop
        const v = p.kecepatan || 3.0, ph = u * v * 3.4, sw = Math.sin(ph), b = Math.abs(Math.sin(ph));
        badanG.position.y = 0.45 + 0.06 * b; badanG.rotation.x = 0.18 * Math.sin(ph + 0.6); leherG.rotation.x = -0.15 + 0.1 * sw; kepG.rotation.x = 0.05;
        kaki.forEach((k, i) => { const f = ph + (k.d ? 0 : PI) + (i % 2) * 0.35; k.g.rotation.x = Math.sin(f) * 0.85; k.lt.rotation.x = k.d ? Math.max(0, -Math.cos(f)) * 0.9 : -Math.max(0, Math.cos(f)) * 0.9; });
        ekor.forEach((e, i) => e.rotation.set(-0.3 + 0.2 * Math.sin(ph * 0.5 - i), 0, 0)); telinga.forEach((q) => (q.rotation.x = 0.6)); mulut = 0.3 + 0.7 * gong(3.2);
        const a = p.arah || 0, j = Math.max(0, u) * v; root.userData.geser = new V(Math.sin(a) * j, 0, Math.cos(a) * j);
      }
      rahangG.rotation.x = 0.55 * mulut; dalam.visible = mulut > 0.15; root.userData.mulut = mulut;
    }
    update(0, {}); return { root, update };
  }

  // ---------------- BEBEK KAMPUNG (gendut, lucu) ----------------
  // const bb = Hewan.bebek({ warna, sayap, fase, gendut });  scene.add(bb.root);
  //   bb.update(t, { mode: "diam" | "jalan" | "patuk" | "tidur" | "renang" | "kwek", tAwal, arah, kecepatan, melek(0..1, tidur) })
  //   Menghadap +Z, tinggi ±0,42 m. root di tanah; mode renang: taruh root.y = muka air. jalan menambah root.userData.geser (perpindahan sejak tAwal).
  function bebek(o) {
    o = o || {}; const root = new T3.Group(), gd = o.gendut == null ? 1.12 : o.gendut, f = o.fase || 0;
    const B = mat(o.warna || "#f6f2e8", 0.75), S = mat(o.sayap || o.warna || "#e8e2d4", 0.75), J = mat("#f29a2a", 0.45), Jt = mat("#d8781a", 0.5), putih = mat("#ffffff", 0.25), hitam = mat("#141414", 0.25);
    const badanG = grup(root, 0, 0.2, 0);
    const badan = mesh(new T3.SphereGeometry(1, 28, 20), B, badanG); badan.scale.set(0.13 * gd, 0.115 * gd, 0.19);
    const dada = mesh(new T3.SphereGeometry(1, 22, 16), B, badanG, 0, 0.02, 0.1); dada.scale.set(0.11 * gd, 0.11 * gd, 0.1);
    const ekorG = grup(badanG, 0, 0.04, -0.17); const ek = mesh(new T3.SphereGeometry(1, 14, 10), B, ekorG, 0, 0.03, -0.03); ek.scale.set(0.06, 0.035, 0.07); ek.rotation.x = -0.6;
    const sayap = [1, -1].map((sx) => { const g = grup(badanG, sx * 0.115 * gd, 0.03, -0.02); const s = mesh(new T3.SphereGeometry(1, 16, 12), S, g, 0, 0, -0.02); s.scale.set(0.025, 0.075, 0.15); s.rotation.x = -0.2; return g; });
    const leherG = grup(badanG, 0, 0.06, 0.11), lh = mesh(new T3.CylinderGeometry(0.038, 0.055, 0.16, 14), B, leherG, 0, 0.07, 0.0); lh.rotation.x = 0.15;
    const kepG = grup(leherG, 0, 0.16, 0.02);
    mesh(new T3.SphereGeometry(1, 22, 16), B, kepG).scale.set(0.062, 0.06, 0.07);
    const paruhA = mesh(new T3.SphereGeometry(1, 16, 10), J, kepG, 0, -0.012, 0.085); paruhA.scale.set(0.04, 0.013, 0.055);
    mesh(new T3.SphereGeometry(0.004, 6, 4), Jt, kepG, 0.014, -0.004, 0.105); mesh(new T3.SphereGeometry(0.004, 6, 4), Jt, kepG, -0.014, -0.004, 0.105);   // lubang hidung
    const rahangG = grup(kepG, 0, -0.022, 0.045), paruhB = mesh(new T3.SphereGeometry(1, 14, 8), Jt, rahangG, 0, -0.002, 0.04); paruhB.scale.set(0.034, 0.008, 0.045);
    const mata = [], kelopak = [];
    for (const sx of [1, -1]) { const e = mesh(new T3.SphereGeometry(0.019, 14, 10), putih, kepG, sx * 0.04, 0.016, 0.035); mesh(new T3.SphereGeometry(0.0105, 10, 8), hitam, e, sx * 0.004, 0.001, 0.013); mesh(new T3.SphereGeometry(0.0035, 6, 4), putih, e, sx * 0.001, 0.006, 0.02); mata.push(e);
      const k = mesh(new T3.SphereGeometry(0.0205, 14, 10, 0, PI * 2, 0, PI / 2), B, kepG, sx * 0.04, 0.016, 0.035); k.rotation.x = -PI / 2 + 0.2; k.scale.y = 0.001; kelopak.push(k); }
    // kaki + selaput jingga
    const sel = new T3.Shape(); sel.moveTo(0, 0); sel.lineTo(-0.035, 0.05); sel.quadraticCurveTo(-0.012, 0.042, 0, 0.058); sel.quadraticCurveTo(0.012, 0.042, 0.035, 0.05); sel.lineTo(0, 0);
    const gSel = new T3.ShapeGeometry(sel, 4); gSel.rotateX(PI / 2); gSel.scale(1, 1, -1);
    const kaki = [1, -1].map((sx) => { const g = grup(root, sx * 0.05, 0.11, 0.0); mesh(new T3.CylinderGeometry(0.011, 0.009, 0.1, 8), J, g, 0, -0.05, 0); const s = mesh(gSel, new T3.MeshStandardMaterial({ color: lin("#f29a2a"), roughness: 0.5, side: T3.DoubleSide }), g, 0, -0.105, -0.008); return g; });
    function pose() { badanG.position.set(0, 0.2, 0); badanG.rotation.set(0, 0, 0); badanG.scale.setScalar(1); leherG.rotation.set(0, 0, 0); kepG.rotation.set(0, 0, 0); rahangG.rotation.set(0, 0, 0); ekorG.rotation.set(0, 0, 0);
      sayap.forEach((s) => s.rotation.set(0, 0, 0)); kaki.forEach((k) => { k.visible = true; k.rotation.set(0, 0, 0); k.position.y = 0.11; }); kelopak.forEach((k) => (k.scale.y = 0.001)); }
    function kedip(t) { const c = (t + f * 1.7) % 3.1; if (c < 0.12) kelopak.forEach((k) => (k.scale.y = 1)); }
    function update(t, p) {
      p = p || {}; const u = t - (p.tAwal || 0), mode = p.mode || "diam"; pose(); root.userData.geser = new V();
      if (mode === "jalan") {   // megal-megol: badan berguling kiri-kanan, kaki bergantian, leher maju-mundur
        const ph = (t + f) * 9;
        badanG.position.y = 0.2 + Math.abs(Math.sin(ph)) * 0.014; badanG.rotation.set(-0.08, Math.sin(ph) * 0.08, Math.sin(ph) * 0.2);
        leherG.rotation.x = 0.1 + Math.sin(ph * 2) * 0.12; kepG.rotation.x = -Math.sin(ph * 2) * 0.1; ekorG.rotation.y = Math.sin(ph) * 0.35;
        kaki.forEach((k, i) => { const s = Math.sin(ph + i * PI); k.rotation.x = s * 0.55; k.position.y = 0.11 + Math.max(0, s) * 0.025; });
        sayap.forEach((s, i) => (s.rotation.z = (i ? -1 : 1) * 0.06 * Math.abs(Math.sin(ph))));
        const a = p.arah || 0, j = Math.max(0, u) * (p.kecepatan || 0.35); root.userData.geser = new V(Math.sin(a) * j, 0, Math.cos(a) * j); kedip(t); return;
      }
      if (mode === "patuk") {   // mematuk/nyosor pelet di tanah
        const c = ((t + f) % 1.1) / 1.1, pk = c < 0.45 ? Math.sin((c / 0.45) * PI) : 0;
        badanG.rotation.x = 0.35 * pk; leherG.rotation.x = 1.0 * pk; kepG.rotation.x = 0.4 * pk; rahangG.rotation.x = 0.25 * Math.max(0, Math.sin(t * 30)) * pk; ekorG.rotation.y = Math.sin(t * 14) * 0.3 * pk; kedip(t); return;
      }
      if (mode === "tidur") {   // duduk meringkuk, kepala rebah ke punggung, napas pelan; melek 0..1 membuka satu mata
        badanG.position.y = 0.12; kaki.forEach((k) => (k.visible = false)); badanG.scale.set(1, 1 + 0.025 * Math.sin(t * 2.2 + f), 1);
        leherG.rotation.set(-1.25, 0.25, 0); kepG.rotation.set(0.9, 2.5, 0.3);
        const m = p.melek || 0; kelopak[0].scale.y = 1; kelopak[1].scale.y = 1 - m; return;
      }
      if (mode === "renang") {   // mengapung: badan setengah terendam, ayun pelan, ekor bergoyang
        badanG.position.y = 0.03 + Math.sin(t * 2 + f) * 0.006; badanG.rotation.set(Math.sin(t * 1.6 + f) * 0.04, 0, Math.sin(t * 1.3 + f) * 0.05); kaki.forEach((k) => (k.visible = false));
        ekorG.rotation.y = Math.sin(t * 5 + f) * 0.3; leherG.rotation.x = 0.05 + Math.sin(t * 1.2 + f) * 0.05;
        const a = p.arah || 0, j = Math.max(0, u) * (p.kecepatan || 0); root.userData.geser = new V(Math.sin(a) * j, 0, Math.cos(a) * j); kedip(t); return;
      }
      if (mode === "kwek") {   // kwek: kepala mendongak, paruh membuka-tutup
        leherG.rotation.x = -0.2; kepG.rotation.x = -0.35; rahangG.rotation.x = 0.45 * Math.abs(Math.sin(u * 14)); sayap.forEach((s, i) => (s.rotation.z = (i ? -1 : 1) * (0.15 + 0.2 * Math.abs(Math.sin(u * 14))))); kedip(t); return;
      }
      // diam: menoleh pelan, ekor sesekali goyang
      kepG.rotation.y = Math.sin(Math.floor((t + f) * 0.8) * 2.3) * 0.5; ekorG.rotation.y = Math.max(0, Math.sin(t * 3 + f)) * 0.3 * Math.sin(t * 20); kedip(t);
    }
    update(0, {}); return { root, update, mata };
  }
  window.Hewan = { kucing, ayam, kambing, anjing, bebek };
})();
