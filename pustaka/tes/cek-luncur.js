// CEK TRANSISI LUNCUR — node cek-luncur.js "<Folder>/<file>.html" <NamaAnimasi> [LUNCUR default 0.55]
// Saat kamera MELUNCUR dari shot sebelumnya (bukan potong keras), dunia harus tetap utuh: tokoh/benda tak boleh lenyap,
// muncul mendadak, atau teleport di tengah gerakan kamera. Skrip ini membandingkan isi adegan tepat sebelum & sesudah batas shot.
// Juga melaporkan "muncul/lenyap mendadak" di DALAM shot (tiap 0,1 dtk) untuk benda/tokoh yang terlihat kamera.
const { chromium } = require("playwright"); const path = require("path");
const [html, anim, Lun] = process.argv.slice(2), LUN = +(Lun || 0.55);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 360, height: 640 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((a) => window[a] && window[a].cek, anim, { timeout: 60000 });
  const hasil = await pg.evaluate(({ a, LUN }) => {
    const A = window[a], sc = A.scene, out = [];
    const tampak = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
    // potret per objek top-level yang tampak: posisi dunia + jumlah mesh tampak di dalamnya (deteksi isi muncul/lenyap)
    const potret = () => { const m = new Map(); sc.updateMatrixWorld(true);
      sc.children.forEach((o) => { if (o.isLight || o.isCamera || !o.visible) return; let n = 0; o.traverse((x) => { if (x.isMesh && tampak(x)) n++; });
        if (!n) return; const p = new o.position.constructor().setFromMatrixPosition(o.matrixWorld);
        const b = new o.position.constructor(); let c = 0; o.traverse((x) => { if (x.isMesh && tampak(x) && x.name === "pinggul") { b.setFromMatrixPosition(x.matrixWorld); c = 1; } });
        m.set(o.id, { n: o.name || o.type + "#" + o.id, p: c ? b : p, isi: n }); });
      return m; };
    const banding = (A1, B1, ambang) => { const r = [];
      for (const [k, v] of A1) { const w = B1.get(k); if (!w) r.push(`${v.n} LENYAP`); else { const d = w.p.distanceTo(v.p); if (d > ambang) r.push(`${v.n} teleport ${d.toFixed(2)} m`); if (w.isi !== v.isi && Math.abs(w.isi - v.isi) > 0) r.push(`${v.n} isi berubah ${v.isi}→${w.isi} mesh`); } }
      for (const [k, v] of B1) if (!A1.has(k)) r.push(`${v.n} MUNCUL`);
      return r; };
    A.SHOT.forEach((sh, i) => { if (!i) return; const pv = A.SHOT[i - 1], L = sh.luncur != null ? sh.luncur : LUN;
      if (!(L > 0) || pv.luncurKeluar === false || sh.belah || pv.belah || pv.hitam || pv.w !== sh.w) return;
      A.update(sh.t0 + 0.01); if (!sh._lunBebas) return;
      const c0 = pv.c(pv.d - 0.001, 1).p, c1 = sh.c(0.01, 0).p; if (c0.distanceTo(c1) >= 30) return;
      A.update(sh.t0 - 0.003); const P0 = potret(); A.update(sh.t0 + 0.003); const P1 = potret();
      const r = banding(P0, P1, 0.25); if (r.length) out.push({ t: sh.t0, n: sh.n, r }); });
    // DI DALAM SHOT: tiap 0,05 dtk, lompatan > 0,2 m atau isi muncul/lenyap (bisa disengaja: tinjau manual)
    const dalam = [];
    A.SHOT.forEach((sh) => { let P0 = null; const seen = new Set();
      for (let s = 0.02; s < sh.d - 0.02; s += 0.05) { A.update(sh.t0 + s); const P1 = potret();
        if (P0) banding(P0, P1, 0.2).forEach((x) => { const k = x.replace(/[0-9.]+(→[0-9]+)? ?(m|mesh)?$/, ""); if (!seen.has(k)) { seen.add(k); dalam.push({ t: sh.t0 + s, n: sh.n, x }); } });
        P0 = P1; } });
    return { out, dalam };
  }, { a: anim, LUN });
  const dalam = hasil.dalam;
  const H = hasil.out;
  if (!H.length) console.log("✓ Semua transisi luncur utuh (tak ada tokoh/benda lenyap atau teleport).");
  for (const h of H) { console.log(`✗ [${h.t.toFixed(2)}] luncur ke ${h.n}`); h.r.slice(0, 12).forEach((m) => console.log("    - " + m)); if (h.r.length > 12) console.log(`    … +${h.r.length - 12} lagi`); }
  if (dalam.length) { console.log("\n· Perubahan mendadak DI DALAM shot (cek apakah disengaja):"); dalam.forEach((d) => console.log(`    [${d.t.toFixed(2)}] ${d.n}: ${d.x}`)); }
  await br.close(); process.exit(H.length ? 1 : 0);
})();
