// CEK TEMBUS — node cek-tembus.js "<Folder>/<file>.html" <NamaAnimasi> "<nama_tokoh,...>" <detik...>
// Tiap detik: bagian tubuh tokoh (pusat tiap mesh tubuh) yang masuk ke dalam kotak benda lain (properti, pot, pagar, dinding kecil, tokoh lain, bebek).
// Benda besar (> 2,5 m), instanced (rumput/lele/pelet) & transparan diabaikan. Keluaran daftar mentah: dinilai manual (tangan memegang gagang memang wajar).
const { chromium } = require("playwright"); const path = require("path");
const [html, anim, daftarTokoh, ...ts] = process.argv.slice(2), TK = daftarTokoh.split(",");
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((a) => window[a], anim, { timeout: 60000 }); await pg.waitForTimeout(1000);
  for (const t of ts.map(Number)) {
    const r = await pg.evaluate(({ a, t, TK }) => {
      const A = window[a]; A.update(t); const sc = A.scene, T3 = THREE; sc.updateMatrixWorld(true);
      const vis = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
      const akar = (o) => { while (o.parent && o.parent !== sc) o = o.parent; return o; };
      const nama = (o) => { const n = []; let x = o; while (x && x !== sc) { if (x.name) n.push(x.name); x = x.parent; } return n.slice(0, 2).join("<") || "?"; };
      const benda = [], tubuh = [];
      sc.traverse((m) => {
        if (!m.isMesh || m.isInstancedMesh || !m.geometry || !vis(m)) return;
        if (m.material && !Array.isArray(m.material) && m.material.transparent && m.material.opacity < 0.6) return;
        const top = akar(m), b = new T3.Box3().setFromObject(m), s = b.getSize(new T3.Vector3());
        if (TK.includes(top.name)) { tubuh.push({ tk: top.name, p: b.getCenter(new T3.Vector3()), n: m.name || nama(m) }); }
        if (Math.max(s.x, s.y, s.z) < 2.5 && Math.min(s.x, s.z) > 0.03) benda.push({ top, b: b.expandByScalar(-0.015), n: nama(m) });
      });
      const hasil = new Set();
      tubuh.forEach((q) => benda.forEach((o) => { if (o.top.name === q.tk) return; if (o.b.containsPoint(q.p)) hasil.add(`${q.tk}:${q.n} ⊂ ${o.n}`); }));
      return [...hasil];
    }, { a: anim, t, TK });
    if (r.length) console.log(t.toFixed(2), r.join(" | "));
  }
  await br.close();
})();
