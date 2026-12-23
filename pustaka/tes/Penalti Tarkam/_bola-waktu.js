// node _bola-waktu.js -> _cek/bola_waktu.json : posisi semua bola tiap 1/30 dtk (untuk waktu SFX tendang/kena)
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
(async () => { const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), pg = await br.newPage({ viewport: { width: 90, height: 160 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message)); await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  const out = await pg.evaluate(() => { const A = window.PenaltiTarkam, R = [], DUR = A.DUR; let B = null;
    for (let f = 0; f / 30 < DUR; f++) { const t = f / 30; (A.render || A.update)(t);
      if (!B) { B = []; A.S.bola.parent && A.S.bola.parent.traverse ? 0 : 0; let root = A.S.bola; while (root.parent) root = root.parent; root.traverse((o) => { if (/^bola/i.test(o.name || "") || o === A.S.bola) B.push(o); }); }
      R.push(B.map((o) => { let v = o.visible, p = o; while (p) { if (!p.visible) { v = false; break; } p = p.parent; } const w = o.getWorldPosition(new o.position.constructor()); return v ? [+w.x.toFixed(3), +w.y.toFixed(3), +w.z.toFixed(3)] : null; })); }
    return { nama: B.map((o) => o.name || "S.bola"), R }; });
  fs.writeFileSync(path.join(__dirname, "_cek/bola_waktu.json"), JSON.stringify(out)); console.log(out.nama.join(","), out.R.length); await br.close(); })();
