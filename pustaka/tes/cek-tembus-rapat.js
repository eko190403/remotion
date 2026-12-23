// CEK TEMBUS RAPAT — permukaan tubuh tokoh (verteks mesh, bukan cuma titik sendi) yang masuk ke dalam benda padat (Box/Cylinder) set & properti.
//   Menangkap meja yang memotong pinggang, kaki terbenam lantai, badan masuk kotak/mobil, dll.
//   NODE_PATH=../node_modules node ../cek-tembus-rapat.js <file.html> <NamaAnim> [sampel per shot=4] [ambang cm=2] [bagian i/n=0/1] [regex nama shot]
//   Keluaran: per shot & tokoh, bagian tubuh -> benda, kedalaman maks. Tangan yang memegang benda (cup, gagang) wajar: nilai manual.
const { chromium } = require("playwright"), path = require("path");
const [html, anim, N = 4, AMB = 2, BAG = "0/1", SARING = ""] = process.argv.slice(2);   // SARING: regex nama shot (opsional), mis. "^(39|65) "
(async () => {
  const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 180, height: 320 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); if (process.env.INJEK) await pg.addInitScript(process.env.INJEK);   // INJEK: kode JS dijalankan sebelum halaman (uji varian)
  await pg.goto("file://" + path.resolve(html), { waitUntil: "domcontentloaded", timeout: 180000 }); await pg.waitForFunction((n) => window[n] && window[n].SHOT, anim, { timeout: 180000 });
  const r = await pg.evaluate(({ anim, N, AMB, BAG, SARING }) => {
    const A = window[anim], T3 = THREE, V = T3.Vector3, H = {}, tokoh = Object.entries(A.N), badan = new Set(); tokoh.forEach(([, k]) => k.root.traverse((o) => badan.add(o)));
    const tampak = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    const namaB = (o) => { const n = []; for (let z = o; z && n.length < 3; z = z.parent) if (z.name) n.push(z.name); const c = o.getWorldPosition(new V()); return (n.join("<") || "") + "@" + c.toArray().map((x) => x.toFixed(2)).join(","); };
    const namaT = (o, root) => { for (let z = o; z && z !== root; z = z.parent) if (z.name) return z.name; return "badan"; };
    // verteks tokoh (sampel, ruang lokal mesh) disiapkan sekali
    const vt = new Map(); tokoh.forEach(([, k]) => k.root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) return; const a = m.geometry.attributes.position, langkah = Math.max(1, Math.floor(a.count / 160)), L = []; for (let i = 0; i < a.count; i += langkah) L.push(new V(a.getX(i), a.getY(i), a.getZ(i))); vt.set(m, L); }));
    const [bi, bn] = BAG.split("/").map(Number), inv = new T3.Matrix4(), q = new V(), w = new V(), sk = new V();
    A.SHOT.forEach((sh, si) => { if (si % bn !== bi || (SARING && !new RegExp(SARING).test(sh.n))) return; for (let i = 0; i < N; i++) {
      const t = sh.t + sh.d * (i + 0.5) / N; A.update(t); A.scene.updateMatrixWorld(true); const padat = [];
      A.scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || badan.has(o) || o.userData.garisTepi || /garis/.test(o.name)) return; const g = o.geometry, m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!g || !/^(Box|Cylinder)/.test(g.type) || !g.parameters || g.parameters.openEnded || (m && m.transparent && m.opacity < 0.6) || (m && m.side === T3.BackSide) || !tampak(o)) return;
        const bx = new T3.Box3().setFromObject(o); padat.push({ o, bx, inv: o.matrixWorld.clone().invert(), sk: o.getWorldScale(new V()).x }); });
      for (const [nm, k] of tokoh) { if (!tampak(k.root)) continue; const kb = new T3.Box3().setFromObject(k.root); const dekat = padat.filter((p) => p.bx.intersectsBox(kb)); if (!dekat.length) continue;
        k.root.traverse((m) => { const L = vt.get(m); if (!L || !tampak(m)) return; const mb = new T3.Box3().setFromObject(m);
          for (const p of dekat) { if (!p.bx.intersectsBox(mb)) continue; const g = p.o.geometry, P = g.parameters, kotak = g.type[0] === "B"; let dMax = 0;
            for (const v of L) { w.copy(v).applyMatrix4(m.matrixWorld); q.copy(w).applyMatrix4(p.inv); let d;
              if (kotak) d = Math.min(P.width / 2 - Math.abs(q.x), P.height / 2 - Math.abs(q.y), P.depth / 2 - Math.abs(q.z)) * p.sk;
              else { const f = q.y / P.height + 0.5, R = P.radiusBottom + (P.radiusTop - P.radiusBottom) * f; d = Math.min(R - Math.hypot(q.x, q.z), P.height / 2 - Math.abs(q.y)) * p.sk; }
              if (d > dMax) dMax = d; }
            const tebal = kotak ? Math.min(P.width, P.height, P.depth) * p.sk : 2 * Math.min(P.radiusTop, P.radiusBottom) * p.sk;
            if (dMax * 100 > Math.min(AMB, tebal * 100 * 0.3)) { const key = `${sh.n.slice(0, 34)} | ${nm}`, isi = `${namaT(m, k.root)}→${namaB(p.o)} ${(dMax * 100).toFixed(1)}cm`; H[key] = H[key] || {}; H[key][isi.replace(/ [\d.]+cm$/, "")] = Math.max(H[key][isi.replace(/ [\d.]+cm$/, "")] || 0, dMax * 100); } } }); } } });
    return H; }, { anim, N: +N, AMB: +AMB, BAG, SARING });
  const k = Object.keys(r); k.forEach((x) => console.log("✗", x, "—", Object.entries(r[x]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, d]) => n + " " + d.toFixed(1) + "cm").join(" | ")));
  console.log(k.length ? k.length + " kasus" : "✓ tak ada permukaan tubuh di dalam benda padat"); await br.close();
})();
