// node _cari.js t x y z  -> mesh yang bbox-nya memuat titik + bbox
const { chromium } = require("playwright"), path = require("path"), [t, x, y, z] = process.argv.slice(2).map(Number);
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 90, height: 160 } });
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  console.log(await pg.evaluate(({ t, x, y, z }) => { const A = window.PenaltiTarkam; A.update(t); let root = A.S.bola; while (root.parent) root = root.parent; root.updateMatrixWorld(true); const p = new THREE.Vector3(x, y, z), o = [];
    root.traverse((m) => { if (!m.isMesh) return; let v = true, q = m; while (q) { if (!q.visible) v = false; q = q.parent; } if (!v) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); b.expandByScalar(0.05); if (b.containsPoint(p) && b.getSize(new THREE.Vector3()).length() < 5) { const f = (v) => [v.x, v.y, v.z].map((a) => a.toFixed(3)).join(","); o.push(`${m.name || "?"} <${m.parent && m.parent.name}> ${m.geometry.type} [${f(b.min)}] - [${f(b.max)}]`); } });
    const k = A.N.lioF; o.push("lioF pinggul " + JSON.stringify(k.posisi("pinggul")) + " root " + JSON.stringify(k.root.position)); return o.join("\n"); }, { t, x, y, z }));
  await br.close(); })();
