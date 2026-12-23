// node _paha.js t tokoh x0 z0 x1 z1 -> y terendah verteks tubuh tokoh di atas tapak dudukan (x0..x1, z0..z1)
const { chromium } = require("playwright"), path = require("path"), [t, nm, x0, z0, x1, z1] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 90, height: 160 } });
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  console.log(await pg.evaluate(({ t, nm, B }) => { const A = window.PenaltiTarkam; A.update(+t); const k = A.N[nm]; k.root.updateMatrixWorld(true); let lo = 9, who = ""; const v = new THREE.Vector3();
    k.root.traverse((m) => { if (!m.isMesh || /garis/.test(m.name || "") || !/pinggul|perut|bajuLuar|celana/.test((m.name || "") + "<" + (m.parent && m.parent.name))) return; const g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); if (v.x > B[0] && v.x < B[2] && v.z > B[1] && v.z < B[3] && v.y < lo) { lo = v.y; who = (m.name || "?") + "<" + (m.parent && m.parent.name); } } });
    return nm + " @" + t + " y terendah di atas dudukan " + lo.toFixed(3) + " (" + who + ")"; }, { t, nm, B: [+x0, +z0, +x1, +z1] }));
  await br.close(); })();
