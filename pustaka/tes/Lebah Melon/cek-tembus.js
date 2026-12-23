// CEK TEMBUS — titik badan (ujung jari, telapak, siku, lutut, kaki, pinggul, dada) yang berada DI DALAM kotak/tabung padat set & properti.
//   node cek-tembus.js [html] [Anim] [sampel per shot=5] [ambang meter=0.012]
// jalankan dgn NODE_PATH=../node_modules
const { chromium } = require("playwright"), path = require("path"), [html = "Jangan_Rush.html", anim = "JanganRush", N = 5, AMB = 0.012, BAG = "0/1"] = process.argv.slice(2);   // BAG i/n: bagian ke-i dari n (jalankan bersamaan)
(async () => {
  const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((n) => window[n], anim);
  const r = await pg.evaluate(({ anim, N, AMB, BAG }) => {
    const A = window[anim], T3 = THREE, V = T3.Vector3, H = {}, tokoh = Object.entries(A.N), badan = new Set(); tokoh.forEach(([, k]) => k.root.traverse((o) => badan.add(o)));
    const tampak = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, inv = new T3.Matrix4(), q = new V(), sk = new V();
    const [bi, bn] = BAG.split("/").map(Number); A.SHOT.forEach((sh, si) => { if (bn > 0 ? si % bn !== bi : si !== bi) return; for (let i = 0; i < N; i++) {
      const t = sh.t + sh.d * (i + 0.5) / N; A.update(t); A.scene.updateMatrixWorld(true); const padat = [];
      A.scene.traverse((o) => { if (!o.isMesh || badan.has(o) || o.userData.garisTepi || o.name.includes("garis")) return; const g = o.geometry, m = Array.isArray(o.material) ? o.material[0] : o.material; if (!/Box|Cylinder/.test(g.type) || !g.parameters || g.parameters.openEnded || (m && m.transparent) || !tampak(o)) return; padat.push(o); });
      for (const [nm, k] of tokoh) { if (!k.root.visible) continue; const pt = [];
        for (const s of ["L", "R"]) { const tl = k.J["tangan" + s].getObjectByName("telapak" + s); pt.push(["telapak" + s, tl.localToWorld(new V(0, -0.035, 0))]); (tl.userData.jari || []).forEach((j, n) => pt.push(["jari" + s + n, j.g2.localToWorld(new V(0, -0.024, 0))])); for (const j of ["siku", "lutut", "kaki", "paha"]) if (k.J[j + s]) pt.push([j + s, k.J[j + s].getWorldPosition(new V())]); }
        for (const j of ["perut", "dada"]) if (k.J[j]) pt.push([j, k.J[j].getWorldPosition(new V())]);
        for (const o of padat) { inv.copy(o.matrixWorld).invert(); o.getWorldScale(sk); const p = o.geometry.parameters; for (const [n, w] of pt) { q.copy(w).applyMatrix4(inv); let d;
          if (o.geometry.type[0] === "B") d = Math.min(p.width / 2 - Math.abs(q.x), p.height / 2 - Math.abs(q.y), p.depth / 2 - Math.abs(q.z)) * sk.x; else { const f = q.y / p.height + 0.5, R = p.radiusBottom + (p.radiusTop - p.radiusBottom) * f; d = Math.min(R - Math.hypot(q.x, q.z), p.height / 2 - Math.abs(q.y)) * sk.x; }
          // benda tipis (< 2x ambang) tak terdeteksi di dalamnya: turunkan ambang sesuai tebal
          const tb = o.geometry.type[0] === "B" ? Math.min(p.width, p.height, p.depth) * sk.x : 1; if (d > Math.min(AMB, tb * 0.3)) { const ind = []; for (let z = o; z && ind.length < 4; z = z.parent) if (z.name) ind.push(z.name); const c = o.getWorldPosition(new V()), key = `${sh.n.split(" ")[0]} ${nm}`, isi = `${n} ${(d * 100).toFixed(1)}cm @${t.toFixed(2)} ${o.geometry.type.slice(0, 3)}(${ind[0] || c.toArray().map((x) => x.toFixed(2))})`; (H[key] = H[key] || []).push(isi); } } } } } });
    return H; }, { anim, N: +N, AMB: +AMB, BAG });
  const k = Object.keys(r); k.forEach((x) => console.log("✗", x, "—", r[x].length, "titik:", r[x].slice(0, 5).join(" | "))); console.log(k.length ? k.length + " kasus" : "✓ tak ada bagian badan di dalam benda padat"); await br.close();
})();
