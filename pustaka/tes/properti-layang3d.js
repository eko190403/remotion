// ==========================================================================
// PROPERTI-LAYANG3D.JS — properti "Layangan Sawah" (pustaka bersama, 14 Des 2026). Pasang setelah properti3d.js.
//   Properti.layangan({ warna:[a,b], motif:"belah"|"bintang"|"mata"|"polos", tinggi, plastik, ekor, teks }) -> layangan menghadap +Z,
//        tulang tegak sumbu Y, pusat = titik kama (tali). userData: { tinggi, lebar, kama (V lokal), ekor[] }
//   Properti.posisiLayang(lay, t, o) -> atur pose layangan di udara: o = { pos V, angin V (arah angin BERTIUP ke), goyang 0..1, miring rad, seed }
//        layangan menghadap ke arah datang angin, condong ke belakang (±35°), bergoyang. Ekor ikut berayun.
//   Properti.benang({ warna, n }) -> Line. userData.set(A V, B V, kendur m, opsi { putus 0..1 }) — kurva melendut dari A (tangan) ke B (layangan).
//   Properti.galah({ tinggi }) -> bambu tegak ±10 m, pucuk bercabang ranting. userData: { tinggi, titikSangkut(i) -> V lokal, pucuk V }
//   Properti.benderaAngin({ tinggi, warna }) -> tiang bambu + kain. userData.update(t, arahYaw, kuat 0..1) — kain menjulur ke arah angin bertiup.
//   Properti.rakLayang({ isi }) -> rak bambu tempat layangan digantung (lebar 1,1 m). userData: { setIsi(n), kait (V lokal gantungan atas) }
//   Properti.mejaBambu() · Properti.pikulan() (bambu 1,8 m) · Properti.pisauRaut() · Properti.bilahBambu({ panjang })
//   Properti.kalengBenang({ besar }) · Properti.lampuTeplok({ cahaya }) · Properti.kertasMinyak({ warna })
//   Properti.kerbau() -> kerbau menghadap +Z. userData.update(t, { toleh rad, kunyah 0..1 })
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, PR = window.Properti || (window.Properti = {});
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), M = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, p, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
  const silinder = (r1, r2, h, m, p, x, y, z, seg) => mk(new T3.CylinderGeometry(r1, r2, h, seg || 10), m, p, x, y, z);
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const BAMBU = () => M("#d8b46a", 0.75), BAMBU_TUA = () => M("#b8904a", 0.8);
  // batang antara dua titik (silinder), untuk rangka & ranting
  function batang(A, B, r, m, par) { const d = B.clone().sub(A), L = d.length(), o = silinder(r, r, L, m, par); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); return o; }
  const acak = (s) => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------- LAYANGAN ----------------
  function lukisKertas(c, W, H, o) {
    const [a, b] = o.warna || ["#e83a2a", "#ffd21a"]; c.fillStyle = a; c.fillRect(0, 0, W, H);
    if (o.motif === "belah") { c.fillStyle = b; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W, H * 0.33); c.lineTo(W / 2, H); c.closePath(); c.fill(); }
    else if (o.motif === "bintang") { c.fillStyle = b; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? W * 0.12 : W * 0.28, u = -P / 2 + i * P / 5; c.lineTo(W / 2 + Math.cos(u) * r, H * 0.42 + Math.sin(u) * r); } c.closePath(); c.fill(); }
    else if (o.motif === "mata") { c.fillStyle = b; c.beginPath(); c.ellipse(W / 2, H * 0.4, W * 0.3, H * 0.12, 0, 0, P * 2); c.fill(); c.fillStyle = "#141414"; c.beginPath(); c.arc(W / 2, H * 0.4, W * 0.09, 0, P * 2); c.fill(); }
    else if (o.motif === "garis") { c.fillStyle = b; for (let i = 0; i < 5; i++) c.fillRect(0, H * (0.1 + i * 0.2), W, H * 0.07); }
    if (o.plastik) {   // plastik pabrikan: gambar tokoh kartun + kilap
      c.fillStyle = "#fff"; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.2, 0, P * 2); c.fill(); c.fillStyle = "#141414";
      for (const sx of [-1, 1]) { c.beginPath(); c.arc(W / 2 + sx * W * 0.07, H * 0.39, W * 0.03, 0, P * 2); c.fill(); }
      c.lineWidth = W * 0.02; c.strokeStyle = "#141414"; c.beginPath(); c.arc(W / 2, H * 0.44, W * 0.09, 0.2, P - 0.2); c.stroke();
    }
    if (o.teks) { c.fillStyle = "#fff"; c.strokeStyle = "#141414"; c.lineWidth = W * 0.025; c.font = `900 ${Math.round(W * 0.15)}px Arial Black, Arial`; c.textAlign = "center"; c.textBaseline = "middle";
      o.teks.split("\n").forEach((s, i, arr) => { const y = H * (0.42 + (i - (arr.length - 1) / 2) * 0.14); c.strokeText(s, W / 2, y); c.fillText(s, W / 2, y); }); }
    c.strokeStyle = "rgba(20,20,20,.55)"; c.lineWidth = W * 0.015; c.strokeRect(0, 0, W, H);
  }
  function layangan(o) {
    o = o || {}; const g = new T3.Group(), H = o.tinggi || 0.62, Wd = H * 0.92, hA = H * 0.3, hB = H - hA;   // palang di 30% dari pucuk
    const tx = kanvas(256, 256, (c, w, h) => lukisKertas(c, w, h, o));
    const pos = [0, hA, 0, Wd / 2, 0, 0, 0, -hB, 0, -Wd / 2, 0, 0, 0, 0, 0.01], uv = [0.5, 1, 1, hB / H, 0.5, 0, 0, hB / H, 0.5, hB / H];
    const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2));
    geo.setIndex([4, 0, 3, 4, 1, 0, 4, 2, 1, 4, 3, 2]); geo.computeVertexNormals();
    const kertas = mk(geo, M("#ffffff", o.plastik ? 0.35 : 0.85, { map: tx, side: T3.DoubleSide, transparent: !o.plastik, opacity: o.plastik ? 1 : 0.94 }), g); kertas.name = "kertas";
    const bm = o.plastik ? M("#2a2a2e", 0.5) : BAMBU();
    batang(new V(0, hA + 0.01, -0.012), new V(0, -hB - 0.01, -0.012), 0.0045, bm, g);   // tulang tegak di belakang kertas
    const busur = new T3.QuadraticBezierCurve3(new V(-Wd / 2 - 0.01, 0, -0.012), new V(0, 0.02, -0.05), new V(Wd / 2 + 0.01, 0, -0.012));   // palang melengkung (busur)
    mk(new T3.TubeGeometry(busur, 12, 0.004, 6), bm, g);
    const ekor = [];
    if (o.ekor) { const em = M(o.ekorWarna || o.warna?.[1] || "#ffd21a", 0.6, { side: T3.DoubleSide });
      for (let i = 0; i < (o.plastik ? 2 : 1); i++) { const L = H * (o.ekorPanjang || 1.6), e = mk(new T3.PlaneGeometry(0.035, L, 1, 10), em, g, (i - (o.plastik ? 0.5 : 0)) * 0.05, -hB - L / 2, 0); e.userData.L = L; e.userData.dasar = e.geometry.attributes.position.array.slice(); ekor.push(e); } }
    g.userData = { tinggi: H, lebar: Wd, kama: new V(0, -0.02, 0.0), ekor, hB, hA };
    return g;
  }
  // menghadap datang angin (layangan +Z ke arah berlawanan angin), condong ke belakang, goyang ke kiri-kanan
  function posisiLayang(lay, t, o) {
    o = o || {}; const an = (o.angin || new V(1, 0, 0)).clone().setY(0).normalize(), gy = o.goyang == null ? 1 : o.goyang, sd = o.seed || 0;
    lay.position.copy(o.pos || new V());
    const yaw = Math.atan2(-an.x, -an.z), roll = gy * (0.35 * Math.sin(t * 1.7 + sd) + 0.15 * Math.sin(t * 4.3 + sd * 2)) + (o.miring || 0);
    const pitch = -(o.condong == null ? 0.6 : o.condong) + gy * 0.08 * Math.sin(t * 2.3 + sd);
    lay.rotation.set(0, 0, 0); lay.rotateY(yaw); lay.rotateX(pitch); lay.rotateZ(roll);
    lay.position.x += gy * 0.25 * Math.sin(t * 0.9 + sd); lay.position.y += gy * 0.15 * Math.sin(t * 1.3 + sd * 3);
    (lay.userData.ekor || []).forEach((e, j) => { const p = e.geometry.attributes.position, d = e.userData.dasar, L = e.userData.L;
      for (let i = 0; i < p.count; i++) { const y = d[i * 3 + 1], f = (L / 2 - y) / L; p.setX(i, d[i * 3] + Math.sin(t * 6 - f * 7 + j) * 0.08 * f * f); p.setZ(i, d[i * 3 + 2] + f * f * 0.25 + Math.cos(t * 5 - f * 6) * 0.04 * f); }
      p.needsUpdate = true; e.geometry.computeVertexNormals(); });
    lay.updateMatrixWorld(true); return lay;
  }

  // ---------------- BENANG ----------------
  function benang(o) {   // tabung tipis (garis 1 px tak terbaca di 1080p); geometri dibangun ulang tiap set()
    o = o || {}; const n = o.n || 40, r = o.r || 0.0028, m = new T3.Mesh(new T3.BufferGeometry(), M(o.warna || "#f4f0e0", 0.6)); m.frustumCulled = false; m.castShadow = false;
    m.userData.set = (A, B, kendur, op) => {   // putus 0..1: potongan atas terlepas & melayang, bawah jatuh melendut
      op = op || {}; const pu = op.putus || 0, pts = []; kendur = kendur == null ? 0.08 : kendur; const Lp = A.distanceTo(B);
      for (let i = 0; i < n; i++) { const f = i / (n - 1), q = A.clone().lerp(B, f); q.y -= Math.sin(f * P) * Lp * kendur;
        if (pu > 0) { const potong = 0.55; if (f > potong) { q.copy(B).lerp(A, (1 - f) * 0.5); q.y -= (1 - f) * 2 * pu; } else { q.y -= Math.pow(f / potong, 1.5) * pu * Lp * 0.35; } }
        pts.push(q); }
      const lama = m.geometry; m.geometry = new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), n, r * (op.tebal || 1), 5); lama.dispose(); };
    return m;
  }

  // ---------------- GALAH ----------------
  function galah(o) {
    o = o || {}; const g = new T3.Group(), H = o.tinggi || 10, m = BAMBU(), ruas = M("#a8843e", 0.8), rg = M("#7a5a32", 0.85);
    const ns = 6; for (let i = 0; i < ns; i++) { const y0 = (H * i) / ns, y1 = (H * (i + 1)) / ns, r0 = 0.04 - 0.022 * (i / ns), r1 = 0.04 - 0.022 * ((i + 1) / ns);
      const s = silinder(r1, r0, y1 - y0, m, g, 0, (y0 + y1) / 2, 0, 12); s.castShadow = true; }
    for (let y = 0.45; y < H; y += 0.45) { const r = 0.041 - 0.022 * (y / H); const c = mk(new T3.TorusGeometry(r, 0.004, 5, 14), ruas, g, 0, y, 0); c.rotation.x = P / 2; }
    const ujung = [];   // ranting bercabang di pucuk (kering, tanpa daun) — tempat layangan menyangkut
    for (let i = 0; i < 6; i++) { const u = i * 2.1 + 0.4, naik = 0.5 + 0.35 * acak(i), A = new V(0, H - 0.35 - i * 0.12, 0), B = A.clone().add(new V(Math.cos(u) * 0.55, naik, Math.sin(u) * 0.55));
      batang(A, B, 0.012, rg, g); const C = B.clone().add(new V(Math.cos(u + 0.7) * 0.25, 0.25, Math.sin(u + 0.7) * 0.25)); batang(B, C, 0.007, rg, g); ujung.push(B, C); }
    batang(new V(0, H - 0.05, 0), new V(0.05, H + 0.45, 0.02), 0.012, rg, g);
    g.userData = { tinggi: H, pucuk: new V(0, H, 0), titikSangkut: (i) => ujung[i % ujung.length].clone() };
    return g;
  }

  // ---------------- BENDERA ANGIN (kain merah) ----------------
  function benderaAngin(o) {
    o = o || {}; const g = new T3.Group(), H = o.tinggi || 3.0, Lk = o.panjang || 0.9, Tk = o.lebar || 0.22;
    silinder(0.022, 0.03, H, BAMBU(), g, 0, H / 2, 0, 10);
    const kain = new T3.Group(); kain.position.y = H - 0.06; g.add(kain);
    const geo = new T3.PlaneGeometry(Lk, Tk, 16, 2); geo.translate(Lk / 2, -Tk / 2, 0); const dasar = geo.attributes.position.array.slice();
    const km = mk(geo, M(o.warna || "#d81e1e", 0.85, { side: T3.DoubleSide }), kain); km.castShadow = true;
    silinder(0.028, 0.028, 0.05, M("#5a3a22", 0.8), g, 0, H - 0.04, 0, 10);   // ikatan
    g.userData = { kain, update(t, arah, kuat) {   // arah = yaw tujuan angin (rad, 0 = +X), kuat 0..1
      kuat = kuat == null ? 0.8 : kuat; kain.rotation.set(0, -(arah || 0), 0); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = dasar[i * 3], y = dasar[i * 3 + 1], f = x / Lk; const lunglai = (1 - kuat) * f * f * 0.75;
        p.setXYZ(i, x * (1 - 0.25 * (1 - kuat) * f), y - lunglai, Math.sin(t * (6 + 6 * kuat) - f * 7) * (0.03 + 0.07 * kuat) * f + Math.sin(t * 13 - f * 11 + y * 9) * 0.015 * f); }
      p.needsUpdate = true; geo.computeVertexNormals(); } };
    g.userData.update(0, 0, 0.8); return g;
  }

  // ---------------- LAPAK ----------------
  function rakLayang(o) {
    o = o || {}; const g = new T3.Group(), m = BAMBU(), W = 1.1, H = 1.45;
    for (const sx of [-1, 1]) silinder(0.02, 0.022, H, m, g, sx * W / 2, H / 2, 0);
    for (const y of [H - 0.05, H * 0.55]) { const b = silinder(0.016, 0.016, W + 0.08, m, g, 0, y, 0); b.rotation.z = P / 2; }
    const isi = [], W2 = [["#e83a2a", "#ffd21a", "belah"], ["#1f7ad8", "#f4f0e0", "bintang"], ["#2aa84a", "#ffd21a", "mata"], ["#f28a1a", "#141414", "garis"], ["#8a3ad8", "#f4f0e0", "belah"], ["#ffd21a", "#e83a2a", "bintang"]];
    for (let i = 0; i < 6; i++) { const r = i < 3 ? 0 : 1, c = i % 3, L = layangan({ warna: [W2[i][0], W2[i][1]], motif: W2[i][2], tinggi: 0.42 });
      L.position.set((c - 1) * 0.34, (r ? H * 0.55 : H - 0.05) - 0.16, 0.03); L.rotation.z = (acak(i) - 0.5) * 0.15; g.add(L); isi.push(L); }
    g.userData = { isi, kait: new V(0, H, 0), setIsi(n) { isi.forEach((L, i) => (L.visible = i < n)); } };
    if (o.isi != null) g.userData.setIsi(o.isi);
    return g;
  }
  function mejaBambu() { const g = new T3.Group(), m = BAMBU(), W = 0.8, D = 0.45, H = 0.62;
    for (let i = 0; i < 7; i++) { const b = silinder(0.03, 0.03, W, m, g, 0, H, -D / 2 + 0.03 + i * (D - 0.06) / 6); b.rotation.z = P / 2; }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) silinder(0.022, 0.022, H, BAMBU_TUA(), g, x * (W / 2 - 0.05), H / 2, z * (D / 2 - 0.04));
    g.userData = { atas: H + 0.03 }; return g; }
  function pikulan() { const g = new T3.Group(); const b = silinder(0.025, 0.025, 1.8, BAMBU(), g, 0, 0, 0); b.rotation.z = P / 2; g.userData = { ujungA: new V(-0.88, 0, 0), ujungB: new V(0.88, 0, 0) }; return g; }
  function pisauRaut() { const g = new T3.Group(); silinder(0.012, 0.014, 0.1, M("#6a3e1e", 0.7), g, 0, -0.05, 0);
    const bl = mk(new T3.BoxGeometry(0.022, 0.09, 0.003), M("#c8ccd2", 0.25, { metalness: 0.85 }), g, 0, 0.045, 0); bl.scale.x = 1; g.userData = { mata: new V(0, 0.09, 0) }; return g; }
  function bilahBambu(o) { o = o || {}; const L = o.panjang || 0.6, g = new T3.Group(); mk(new T3.BoxGeometry(0.014, L, 0.004), BAMBU(), g, 0, 0, 0); g.userData = { panjang: L }; return g; }
  function kalengBenang(o) { o = o || {}; const s = o.besar ? 1.6 : 1, g = new T3.Group();
    silinder(0.05 * s, 0.05 * s, 0.11 * s, M("#c8ccd2", 0.3, { metalness: 0.8 }), g, 0, 0, 0, 20);
    const gl = silinder(0.053 * s, 0.053 * s, 0.07 * s, M(o.warna || "#f4f0e0", 0.6), g, 0, 0, 0, 20); gl.name = "gulungan";
    for (const y of [-0.057, 0.057]) silinder(0.062 * s, 0.062 * s, 0.006, M("#a8acb2", 0.3, { metalness: 0.8 }), g, 0, y * s, 0, 20);
    g.userData = { ujung: new V(0.053 * s, 0, 0) }; return g; }
  function lampuTeplok(o) { o = o || {}; const g = new T3.Group();
    silinder(0.06, 0.07, 0.07, M("#3a6a5a", 0.4, { metalness: 0.5 }), g, 0, 0.035, 0, 20);
    silinder(0.03, 0.05, 0.03, M("#3a6a5a", 0.4, { metalness: 0.5 }), g, 0, 0.085, 0, 20);
    const kc = mk(new T3.SphereGeometry(0.05, 20, 14), new T3.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.05, transparent: true, opacity: 0.35 }), g, 0, 0.15, 0); kc.scale.set(1, 1.3, 1); kc.castShadow = false;
    silinder(0.025, 0.035, 0.06, new T3.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.05, transparent: true, opacity: 0.35 }), g, 0, 0.22, 0, 16).castShadow = false;
    const api = mk(new T3.SphereGeometry(0.012, 10, 8), new T3.MeshBasicMaterial({ color: 0xffc860 }), g, 0, 0.145, 0); api.scale.set(1, 2, 1); api.castShadow = false;
    let lampu = null; if (o.cahaya !== false) { lampu = new T3.PointLight(0xffb060, o.kuat || 1.4, 4, 2); lampu.position.set(0, 0.16, 0); g.add(lampu); }
    g.userData = { api, lampu, update(t) { const k = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29); api.scale.set(1, 2 * k, 1); if (lampu) lampu.intensity = (o.kuat || 1.4) * k; } };
    return g; }
  function kertasMinyak(o) { o = o || {}; const g = new T3.Group(); (o.warna || ["#e83a2a", "#ffd21a", "#1f7ad8", "#2aa84a"]).forEach((w, i) => { const k = mk(new T3.BoxGeometry(0.4, 0.002, 0.3), M(w, 0.7, { transparent: true, opacity: 0.92 }), g, i * 0.02, i * 0.003, i * 0.015); k.rotation.y = (acak(i) - 0.5) * 0.3; }); return g; }

  // ---------------- KERBAU ----------------
  function kerbau() {
    const root = new T3.Group(), B = M("#4a4448", 0.85), Bm = M("#3a3438", 0.9), Tn = M("#d8ccb0", 0.5), hitam = M("#141414", 0.3), pink = M("#8a6a6a", 0.7);
    const badan = mk(new T3.SphereGeometry(1, 28, 18), B, root, 0, 0.95, 0); badan.scale.set(0.5, 0.48, 0.95);
    mk(new T3.SphereGeometry(1, 20, 14), B, root, 0, 1.05, 0.45).scale.set(0.46, 0.42, 0.45);
    const leher = new T3.Group(); leher.position.set(0, 1.05, 0.85); root.add(leher);
    const kep = new T3.Group(); kep.position.set(0, -0.05, 0.3); leher.add(kep);
    mk(new T3.SphereGeometry(1, 20, 14), B, kep, 0, 0, 0).scale.set(0.22, 0.24, 0.34);
    const mon = mk(new T3.SphereGeometry(1, 16, 12), pink, kep, 0, -0.1, 0.27); mon.scale.set(0.16, 0.13, 0.11);
    for (const sx of [-1, 1]) { mk(new T3.SphereGeometry(0.02, 8, 6), hitam, kep, sx * 0.06, -0.1, 0.37);
      mk(new T3.SphereGeometry(0.035, 12, 8), M("#ffffff", 0.3), kep, sx * 0.17, 0.08, 0.15); mk(new T3.SphereGeometry(0.02, 8, 6), hitam, kep, sx * 0.18, 0.08, 0.18);
      const tg = mk(new T3.TorusGeometry(0.32, 0.045, 8, 20, P * 0.75), Tn, kep, sx * 0.18, 0.2, -0.05); tg.rotation.set(0.3, sx > 0 ? 0 : P, -0.3);   // tanduk melengkung ke belakang
      const tl = mk(new T3.SphereGeometry(1, 10, 8), Bm, kep, sx * 0.25, 0.06, -0.02); tl.scale.set(0.1, 0.035, 0.05); }
    for (const [x, z] of [[0.28, 0.55], [-0.28, 0.55], [0.28, -0.6], [-0.28, -0.6]]) { silinder(0.09, 0.07, 0.62, Bm, root, x, 0.31, z, 10); silinder(0.075, 0.08, 0.06, hitam, root, x, 0.03, z, 10); }
    const ekor = new T3.Group(); ekor.position.set(0, 1.1, -0.92); root.add(ekor); silinder(0.02, 0.015, 0.6, Bm, ekor, 0, -0.3, 0, 6);
    root.userData = { update(t, o) { o = o || {}; leher.rotation.y = o.toleh || 0; leher.rotation.x = (o.nunduk || 0); kep.rotation.z = 0.05 * Math.sin(t * 0.8); mon.position.y = -0.1 - 0.012 * (o.kunyah || 0) * Math.abs(Math.sin(t * 7)); ekor.rotation.z = 0.25 * Math.sin(t * 2.2); } };
    return root;
  }

  // ======================= SET: DUNIA LAYANGAN =======================
  // SetKampung.duniaLayang(scene, asal, o) — satu dunia, sumbu +X = TIMUR. Lapangan di asal, deretan rumah x 26–40, sawah habis panen x 46–170 (z −45..13),
  // jalan kampung + jalan sawah di z +18 (tiang listrik z +20,5), toko Juki di barat (x −45, menghadap jalan), rumah Mbah di selatan lapangan.
  //   titik: lapangan, toko (depan pintu), terasMbah, lapak, galah, bendera, tiangDekat, gawangB, gawangT, rumahAtap (atap yang dilewati layangan)
  //   benda: { kerbau, lapak: { rak, meja, galah, bendera }, layangToko[] }   update(t)
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  function duniaLayang(scene, asal, o) {
    o = o || {}; sd = 11; const G = new T3.Group(); G.position.copy(asal || new V()); scene.add(G); const SK = window.SetKampung, RC = window.Rincian;
    const tanahTx = (w, h, fn, rep) => { const t = kanvas(w, h, fn); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; };
    const bidang = (W, D, mat, x, z, y) => { const m = mk(new T3.PlaneGeometry(W, D), mat, G, x, y || 0, z); m.rotation.x = -P / 2; m.castShadow = false; return m; };
    // --- tanah dasar (rumput kampung)
    bidang(700, 500, M("#ffffff", 0.95, { map: tanahTx(256, 256, (c, w, h) => { c.fillStyle = "#7aa84a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#6a9840", "#8ab85a", "#5e8a38", "#9ab860"][i % 4]; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 4); } }, [90, 65]) }), 40, 0, -0.04);
    // --- lapangan: rumput gundul + tanah botak di tengah & depan gawang
    const lapTx = kanvas(1024, 640, (c, w, h) => { c.fillStyle = "#9aac5a"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { c.fillStyle = ["#8a9c4a", "#aabc6a", "#b8a070", "#7e9244"][i % 4]; c.globalAlpha = 0.6; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 3); }
      c.globalAlpha = 1; for (const [x, y, rx, ry] of [[0.5, 0.5, 0.2, 0.28], [0.06, 0.5, 0.07, 0.16], [0.94, 0.5, 0.07, 0.16], [0.3, 0.3, 0.08, 0.1], [0.7, 0.72, 0.09, 0.08]]) { const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, rx * w); g.addColorStop(0, "rgba(196,160,110,.95)"); g.addColorStop(1, "rgba(196,160,110,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, P * 2); c.fill(); }
      c.strokeStyle = "rgba(245,240,220,.55)"; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w / 2, h - 14); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 70, 0, P * 2); c.stroke(); });
    bidang(44, 28, M("#ffffff", 0.95, { map: lapTx }), 0, 0, 0.005);
    const bm = M("#e8dcc0", 0.7);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) silinder(0.06, 0.06, 2.3, bm, G, sx * 21, 1.15, sz * 3.2); const pl = silinder(0.06, 0.06, 6.5, bm, G, sx * 21, 2.3, 0); pl.rotation.x = P / 2; }
    // --- jalan kampung (barat → lapangan) lalu jalan tanah sawah (timur), z +18
    const jalanTx = (warna, bintik) => tanahTx(256, 64, (c, w, h) => { c.fillStyle = warna; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = bintik[i % bintik.length]; c.globalAlpha = 0.5; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2); } }, [30, 1]);
    bidang(130, 4.2, M("#ffffff", 0.9, { map: jalanTx("#6a6a70", ["#5a5a60", "#7a7a80"]) }), -21, 18, 0.008);
    bidang(130, 3.6, M("#ffffff", 0.95, { map: jalanTx("#b89a6a", ["#a88a5a", "#c8aa7a", "#98804e"]) }), 109, 18, 0.008);
    // --- tiang listrik + kabel sepanjang jalan
    const TL = []; for (let x = -75; x <= 165; x += 24) { if (RC) RC.tiang(G, x, 20.6, 7.5); TL.push(x); }
    if (RC) for (let i = 0; i < TL.length - 1; i++) for (const dx of [-0.55, 0.55]) RC.kabel(G, new V(TL[i] + dx, 7.1, 20.6), new V(TL[i + 1] + dx, 7.1, 20.6), 0.6);
    // --- deretan rumah di antara lapangan & sawah (atapnya dilewati layangan putus) + rumah sepanjang jalan
    const WR = [["#ff9a8a", "#c8402a"], ["#9ad0ff", "#2a6ab8"], ["#ffe07a", "#c88a1a"], ["#b8e09a", "#3a8a3a"], ["#f4c0e0", "#a84a8a"], ["#f2ead8", "#7a5a3a"]];
    const rumah = (x, z, ry, i, op) => SK && SK.rumahKampung(G, x, z, ry, WR[i % WR.length], Object.assign({ atap: ["#b8502a", "#3a6a9a", "#8a3a2a", "#4a7a3a"][i % 4], kanopi: ["#3a8ac8", "#2aa86a", "#d8503a"][i % 3] }, op || {}));
    [[31, -15], [32, -5], [31, 5.5], [37, -10], [38, 1]].forEach(([x, z], i) => rumah(x, z, -P / 2, i));
    [[-12, 25], [-24, 25.5], [-62, 25], [-75, 25.5], [12, 25], [24, 25.5]].forEach(([x, z], i) => rumah(x, z, P, i + 2));
    [[-30, 11], [-60, 11]].forEach(([x, z], i) => rumah(x, z, 0, i + 4));
    // --- rumah Mbah (selatan lapangan, menghadap utara/lapangan) + teras kerja
    const XM = -20, ZM = -26; rumah(XM, ZM, 0, 5, { atap: "#8a3a2a", kanopi: "#7a5a3a", tanpaPot: true });
    const teras = new T3.Group(); teras.position.set(XM, 0.36, ZM + 2.25 + 0.7); G.add(teras);
    const tk = mk(new T3.PlaneGeometry(1.6, 1.1), M("#c8a060", 0.95), teras, 0.5, 0.002, 0); tk.rotation.x = -P / 2;
    for (let i = 0; i < 9; i++) { const b = bilahBambu({ panjang: 0.7 }); b.position.set(-1.2 + i * 0.025, 0.01, -0.2 + (i % 3) * 0.02); b.rotation.set(P / 2, 0, 0.1 * (rnd() - 0.5)); teras.add(b); }
    const km = kertasMinyak(); km.position.set(1.15, 0.01, 0.25); teras.add(km);
    for (let i = 0; i < 3; i++) { const L = layangan({ warna: [["#e83a2a", "#ffd21a"], ["#2aa84a", "#ffd21a"], ["#1f7ad8", "#f4f0e0"]][i], motif: ["belah", "mata", "bintang"][i], tinggi: 0.5 }); L.position.set(-1.6 + i * 0.55, 1.6, -0.62); teras.add(L); }   // layangan jadi digantung di dinding
    // --- toko Juki (barat, menghadap jalan ke selatan)
    const XT = -45, ZT = 24.5, toko = new T3.Group(); toko.position.set(XT, 0, ZT); toko.rotation.y = P; G.add(toko);
    mk(new T3.BoxGeometry(7, 3.4, 5), M("#f2ead8", 0.85), toko, 0, 1.7, 0); mk(new T3.BoxGeometry(7.4, 0.35, 5.4), M("#c8402a", 0.7), toko, 0, 3.55, 0);
    mk(new T3.BoxGeometry(5.2, 2.2, 0.06), new T3.MeshStandardMaterial({ color: lin("#bfe0f0"), roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.55 }), toko, 0.4, 1.4, 2.53);   // etalase kaca
    mk(new T3.BoxGeometry(1.0, 2.3, 0.07), M("#6a4a2a", 0.6), toko, -2.8, 1.15, 2.53);
    const pTx = kanvas(1024, 200, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8402a"; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = "#c8402a"; c.font = "900 92px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TOKO JUKI", w / 2, h * 0.43); c.font = "700 40px Arial"; c.fillStyle = "#1a1a1a"; c.fillText("MAINAN · LAYANGAN · BENANG", w / 2, h * 0.8); });
    mk(new T3.BoxGeometry(6.4, 1.2, 0.1), [M("#ffd21a"), M("#ffd21a"), M("#ffd21a"), M("#ffd21a"), new T3.MeshStandardMaterial({ map: pTx, roughness: 0.6 }), M("#ffd21a")], toko, 0, 4.25, 2.6);
    const kn = mk(new T3.BoxGeometry(7.6, 0.07, 2.0), M("#e83a2a", 0.5), toko, 0, 2.75, 3.45); kn.rotation.x = 0.16;
    for (const sx of [-1, 1]) silinder(0.05, 0.05, 2.7, M("#e8e2d6", 0.5), toko, sx * 3.6, 1.35, 4.35);
    const layangToko = [];
    for (let i = 0; i < 7; i++) { const L = layangan({ warna: [["#ffd21a", "#e8701e"], ["#e83a8a", "#fff"], ["#2a8ad8", "#ffd21a"], ["#7ad83a", "#fff"]][i % 4], plastik: true, ekor: true, ekorPanjang: 0.8, tinggi: 0.55 });
      L.position.set(-3 + i * 1.0, 2.1 + (i % 2) * 0.15, 4.2); toko.add(L); layangToko.push(L); }
    // --- sawah habis panen (timur): petak + pematang + tunggul + jerami + dangau
    const XS0 = 46, XS1 = 172, ZS0 = -46, ZS1 = 14.5, XL = o.lapakX == null ? 100 : o.lapakX, ZL = o.lapakZ == null ? 7 : o.lapakZ;
    const sawahTx = tanahTx(512, 512, (c, w, h) => { c.fillStyle = "#c8a85a"; c.fillRect(0, 0, w, h);
      for (let y = 4; y < h; y += 10) for (let x = 4 + ((y / 10) % 2) * 5; x < w; x += 10) { c.fillStyle = ["#a88a3e", "#d8b86a", "#b89a4a"][(x + y) % 3]; c.fillRect(x + (rnd() - 0.5) * 2, y, 3, 4); }
      for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(110,90,50,.25)"; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 30, 6 + rnd() * 14, rnd() * 3, 0, P * 2); c.fill(); } }, [24, 12]);
    bidang(XS1 - XS0, ZS1 - ZS0, M("#ffffff", 0.95, { map: sawahTx }), (XS0 + XS1) / 2, (ZS0 + ZS1) / 2, 0.004);
    const pm = M("#8a9a4a", 0.95);
    for (let z = ZS0; z <= ZS1 + 0.1; z += (ZS1 - ZS0) / 4) mk(new T3.BoxGeometry(XS1 - XS0, 0.22, 0.55), pm, G, (XS0 + XS1) / 2, 0.11, z);
    for (let x = XS0; x <= XS1 + 0.1; x += 18) mk(new T3.BoxGeometry(0.55, 0.22, ZS1 - ZS0), pm, G, x, 0.11, (ZS0 + ZS1) / 2);
    { // tunggul jerami 3D di sekitar lapak (shot dekat)
      const N = 3800, geo = new T3.ConeGeometry(0.018, 0.16, 4), im = new T3.InstancedMesh(geo, M("#c8a050", 0.9), N), D = new T3.Object3D(); im.castShadow = false; im.receiveShadow = true;
      for (let i = 0; i < N; i++) { const r = Math.sqrt(rnd()) * 22, a = rnd() * P * 2; D.position.set(XL + Math.cos(a) * r, 0.07, ZL - 3 + Math.sin(a) * r * 0.8); if (D.position.z > ZS1 - 0.4) D.position.z = ZS1 - 0.4 - rnd(); D.rotation.set((rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4); D.scale.setScalar(0.7 + rnd() * 0.7); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
      G.add(im); }
    for (let i = 0; i < 14; i++) { const x = XS0 + 6 + rnd() * (XS1 - XS0 - 12), z = ZS0 + 4 + rnd() * (ZS1 - ZS0 - 8); if (Math.hypot(x - XL, z - ZL) < 9) continue; const j = mk(new T3.ConeGeometry(0.9 + rnd() * 0.4, 1.3, 9), M("#d8b868", 0.9), G, x, 0.62, z); j.rotation.y = rnd() * 3; }
    { const d = new T3.Group(); d.position.set(135, 0, -30); G.add(d); for (const [x, z] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]]) silinder(0.05, 0.05, 2.4, BAMBU_TUA(), d, x, 1.2, z); mk(new T3.BoxGeometry(2.2, 0.08, 2.0), BAMBU(), d, 0, 0.7, 0);
      const s = new T3.Shape(); s.moveTo(-1.5, 0); s.lineTo(0, 1.0); s.lineTo(1.5, 0); s.lineTo(-1.5, 0); mk(new T3.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }), M("#c8b07a", 0.95), d, 0, 2.4, -1.3); }   // dangau
    // --- pepohonan tepi: kelapa sepanjang tepi sawah, pohon rimbun di sekitar lapangan
    if (SK) { for (let x = 50; x < 172; x += 9 + rnd() * 6) SK.kelapa(G, x, ZS0 - 3 - rnd() * 4, 7 + rnd() * 3, 0.05 + rnd() * 0.1); for (let z = -40; z < 12; z += 10) SK.kelapa(G, 176 + rnd() * 3, z, 7 + rnd() * 2, 0.1);
      [[-26, -10], [-25, 8], [24, -13], [-8, -18], [10, -19]].forEach(([x, z]) => SK.kelapa(G, x, z, 6.5 + rnd() * 2, 0.12));
      for (let i = 0; i < 30; i++) SK.semak(G, -70 + rnd() * 110, -36 + rnd() * 6, 1.4 + rnd()); for (let i = 0; i < 18; i++) SK.pisang(G, -60 + rnd() * 80, 30 + rnd() * 6); }
    // --- latar: gunung 3 lapis di sekeliling (pusat x 50) + awan
    const LAPIS = [[230, "#4f8a52", 26, 0], [290, "#6f9eae", 38, 0.35], [340, "#9fc0d8", 50, 0.6]];
    LAPIS.forEach(([r, w, h, kabut], li) => { const m = new T3.MeshStandardMaterial({ color: lin(w), roughness: 1, flatShading: true, fog: false, emissive: lin("#bcd8f0"), emissiveIntensity: kabut * 0.5 });
      for (let i = 0; i < 18; i++) { const a = (i / 18) * P * 2 + li * 0.37 + rnd() * 0.2, rr = r * (0.9 + rnd() * 0.15), geo = new T3.IcosahedronGeometry(1, 2), pp = geo.attributes.position;
        for (let k = 0; k < pp.count; k++) { pp.setY(k, Math.max(-0.2, pp.getY(k)) * (1 + (rnd() - 0.5) * 0.25)); pp.setX(k, pp.getX(k) * (1 + (rnd() - 0.5) * 0.2)); } geo.computeVertexNormals();
        const gn = mk(geo, m, G, 50 + Math.cos(a) * rr, -h * 0.15, Math.sin(a) * rr); gn.scale.set(h * (1.4 + rnd()), h * (0.7 + rnd() * 0.6), h * (1.2 + rnd() * 0.6)); gn.castShadow = gn.receiveShadow = false; } });
    const awM = new T3.MeshBasicMaterial({ color: new T3.Color(1.15, 1.15, 1.15), fog: false }); (window.AWAN_MAT = window.AWAN_MAT || []).push(awM); const AW = [];
    for (let i = 0; i < 14; i++) { const a = rnd() * P * 2, r = 120 + rnd() * 90, g = new T3.Group(); g.position.set(50 + Math.cos(a) * r, 40 + rnd() * 25, Math.sin(a) * r); G.add(g); AW.push([g, g.position.x]);
      [[0, 0, 5], [4.5, -0.8, 3.8], [-4.5, -0.8, 4], [1.6, 2, 3.6]].forEach(([x, y, s]) => { const b = new T3.Mesh(new T3.SphereGeometry(s * (1.2 + rnd() * 0.8), 16, 12), awM); b.position.set(x * 1.6, y, 0); b.scale.y = 0.6; g.add(b); }); }
    // --- lapak Raka: meja + rak + kain merah + galah, kerbau di petak sebelah
    const rak = rakLayang({ isi: 6 }); rak.position.set(XL - 0.2, 0, ZL - 0.5); G.add(rak);
    const meja = mejaBambu(); meja.position.set(XL, 0, ZL + 0.25); G.add(meja);
    const bendera = benderaAngin({ tinggi: 3.2 }); bendera.position.set(XL - 1.7, 0, ZL - 0.2); G.add(bendera);
    const gl = galah({ tinggi: 10.5 }); gl.position.set(XL + 1.8, 0, ZL - 0.9); G.add(gl);
    const krb = kerbau(); krb.position.set(XL - 14, 0, ZL - 16); krb.rotation.y = 0.9; G.add(krb);
    G.updateMatrixWorld(true); const W0 = (x, y, z) => G.localToWorld(new V(x, y, z));
    return { grup: G, benda: { kerbau: krb, lapak: { rak, meja, galah: gl, bendera }, layangToko, teras },
      titik: { lapangan: W0(0, 0, 0), toko: W0(XT, 0, ZT - 3.6), terasMbah: W0(XM, 0.36, ZM + 2.95), lapak: W0(XL, 0, ZL + 1.0), galah: W0(XL + 1.8, 0, ZL - 0.9), bendera: W0(XL - 1.7, 0, ZL - 0.2),
        tiangDekat: W0(TL.reduce((a, b) => (Math.abs(b - XL) < Math.abs(a - XL) ? b : a)), 0, 20.6), gawangB: W0(-21, 0, 0), gawangT: W0(21, 0, 0), rumahAtap: W0(32, 5, -5) },
      update(t, op) { op = op || {}; AW.forEach(([a, x]) => (a.position.x = x + t * 0.4)); bendera.userData.update(t, op.arahAngin == null ? 0 : op.arahAngin, op.kuatAngin == null ? 0.8 : op.kuatAngin); krb.userData.update(t, op.kerbau || { kunyah: 1 }); } };
  }
  if (window.SetKampung) SetKampung.duniaLayang = duniaLayang;

  Object.assign(PR, { layangan, posisiLayang, benang, galah, benderaAngin, rakLayang, mejaBambu, pikulan, pisauRaut, bilahBambu, kalengBenang, lampuTeplok, kertasMinyak, kerbau });
})();
