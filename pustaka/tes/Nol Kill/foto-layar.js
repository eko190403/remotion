// Memotret arena mendatar untuk isi layar HP -> layar-hp.js (window.LAYAR_HP = {main, menara, markas, kosong}); jalankan: node foto-layar.js
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
(async () => {
  const b = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1024, height: 476 } });
  p.on("pageerror", (e) => console.log(e.message)); await p.goto("file://" + path.join(__dirname, "Lab.html")); await p.waitForFunction(() => window.LabNol, null, { timeout: 40000 });
  const O = {}; for (const [k, n, pos, l, mm] of [["main", "H1 EVOSS", [-9, 5.2, 8.5], [-9, 0.4, 1], 34], ["menara", "A5 menara utuh", [12, 6, 10], [12, 1.4, 0], 34], ["markas", "A2 markas merah", [23, 6.2, 12], [25, 1.7, 0], 34], ["meledak", "A4 markas meledak", [24, 5, 12], [26, 2, -1], 34]]) {
    await p.evaluate(([n, pos, l, mm]) => { const A = LabNol, s = A.SHOT.find((q) => q.n === n); s.c = () => ({ p: new THREE.Vector3(...pos), l: new THREE.Vector3(...l), mm, gg: 0 }); (A.render || A.update)(s.t0 + 1.5); document.querySelectorAll("body > *:not(canvas)").forEach((e) => (e.style.display = "none")); document.querySelectorAll("#c").forEach((e) => (e.style.display = "block")); }, [n, pos, l, mm]);
    const j = await p.screenshot({ type: "jpeg", quality: 82 }); fs.writeFileSync("_cuplik/layar_" + k + ".jpg", j); O[k] = "data:image/jpeg;base64," + j.toString("base64");
  }
  fs.writeFileSync("layar-hp.js", "window.LAYAR_HP = " + JSON.stringify(O) + ";\n"); await b.close();
})();
