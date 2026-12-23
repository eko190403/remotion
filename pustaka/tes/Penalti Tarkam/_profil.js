// node _profil.js t tokoh x0 x1 sumbu(z|x) a0 a1 -> y terendah tubuh per irisan 2 cm sepanjang sumbu
const { chromium } = require("playwright"), path = require("path"), [t, nm, x0, x1, ax, a0, a1] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11"] }), pg = await br.newPage({ viewport: { width: 90, height: 160 } });
  await pg.goto("file://" + path.join(__dirname, "Penalti_Tarkam.html"), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction(() => window.PenaltiTarkam, null, { timeout: 120000 });
  console.log(await pg.evaluate(({ t, nm, x0, x1, ax, a0, a1 }) => { const A = window.PenaltiTarkam; A.update(t); const k = A.N[nm]; k.root.updateMatrixWorld(true); const v = new THREE.Vector3(), bin = {};
    k.root.traverse((m) => { if (!m.isMesh || /garis/.test(m.name || "") || !m.visible) return; const g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); const o = ax == "z" ? v.x : v.z, a = ax == "z" ? v.z : v.x; if (o < x0 || o > x1 || a < a0 || a > a1 || v.y > 1.2) continue; const b = Math.floor(a / 0.02); bin[b] = Math.min(bin[b] ?? 9, v.y); } });
    return Object.keys(bin).map(Number).sort((a, b) => a - b).map((b) => (b * 0.02).toFixed(2) + ":" + bin[b].toFixed(3)).join("  "); }, { t: +t, nm, x0: +x0, x1: +x1, ax, a0: +a0, a1: +a1 }));
  await br.close(); })();
