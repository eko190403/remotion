// node cek-mulus-adegan.js [kartu awal] [akhir]  -> tiap shot adegan pada 60 fps: sendi yang meloncat (perubahan kecepatan mendadak) & badan yang menembus tanah
const { chromium } = require("playwright"), path = require("path");
(async () => { const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu"] }), pg = await br.newPage({ viewport: { width: 90, height: 160 } }); pg.on("pageerror", (e) => console.log("ERR", e.message));
  await pg.goto("file://" + path.join(__dirname, "Kiper_Diam.html")); await pg.waitForFunction(() => window.KiperDiam);
  const n = await pg.evaluate(() => { const A = window.KiperDiam; A.R.render = () => {}; return A.SHOT.length; }), [a0, a1] = [+(process.argv[2] || 1), +(process.argv[3] || n)];
  for (let g = a0 - 1; g < Math.min(a1, n); g++) { const r = await pg.evaluate((g) => { const A = window.KiperDiam, k = A.SHOT[g], J = ["kepala", "tanganL", "tanganR", "kakiL", "kakiR", "pinggul"], P = {}, out = {}, N = Math.floor(k.d * 60); let rendah = {};
      for (let i = 1; i < N - 1; i++) { A.update(k.t0 + i / 60); for (const nm in A.N) { const q = A.N[nm]; if (!q.root.visible) { delete P[nm]; continue; } const p = {}; J.forEach((j) => (p[j] = q.posisi(j))); p.b = A.S.bola.position.clone(); const a = P[nm] || []; a.push(p); P[nm] = a; if (a.length > 3) a.shift();
            if (a.length === 3) J.forEach((j) => { const v1 = a[1][j].clone().sub(a[0][j]), v2 = a[2][j].clone().sub(a[1][j]), d = v2.sub(v1).length(); const c = nm + "." + j; if (d > 0.07 && (!out[c] || d > out[c][0])) out[c] = [d, i / 60]; });
            if (i % 6 === 0) { const m = Gerak.titikTerendah(q); if (m < -0.03 && (!rendah[nm] || m < rendah[nm][0])) rendah[nm] = [m, i / 60]; } } }
      return { n: k.n, l: Object.entries(out).map(([c, v]) => `${c} ${(v[0] * 100).toFixed(0)}cm@${v[1].toFixed(2)}`), r: Object.entries(rendah).map(([c, v]) => `${c} ${(v[0] * 100).toFixed(1)}cm@${v[1].toFixed(2)}`) }; }, g);
    console.log(r.n.slice(0, 34).padEnd(34), "| loncat:", r.l.join(", ") || "-", "| tembus tanah:", r.r.join(", ") || "-"); }
  await br.close(); })();
