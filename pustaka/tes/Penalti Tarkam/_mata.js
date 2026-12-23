const { chromium } = require("playwright"), path = require("path");
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle"] }), pg = await br.newPage({ viewport: { width: 270, height: 480 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve("Penalti Tarkam/Penalti_Tarkam.html"), { waitUntil: "domcontentloaded" }); await pg.waitForFunction(() => window.PenaltiTarkam && PenaltiTarkam.N, null, { timeout: 120000 });
  const r = await pg.evaluate(() => { const k = PenaltiTarkam.N.ronal, KP = k.J.tengkorak, R = k.U.kepalaR, o = []; KP.updateMatrixWorld(true); const inv = KP.matrixWorld.clone().invert(); KP.children.filter((c) => c.name === "mata").forEach((c) => { const b = new THREE.Box3().setFromObject(c); b.applyMatrix4(inv); o.push([b.min.x / R, b.max.x / R, b.min.y / R, b.max.y / R, b.min.z / R, b.max.z / R].map((v) => +v.toFixed(3))); }); return { R, o }; });
  console.log(JSON.stringify(r)); await br.close(); })();
