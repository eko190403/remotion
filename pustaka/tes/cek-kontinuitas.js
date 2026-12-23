// CEK KONTINUITAS ANTAR-SHOT — node cek-kontinuitas.js "<Folder>/<file>.html" <NamaAnimasi>
// Pelengkap cek-luncur.js (yang hanya memeriksa transisi luncur). Di setiap POTONG KERAS dalam dunia yang sama,
// benda yang terlihat di akhir shot lama tapi hilang di awal shot baru (atau sebaliknya) — padahal tempatnya
// masuk bingkai kedua kamera — terbaca penonton sebagai "tiba-tiba muncul/hilang". Benda yang pindah > 0,3 m juga dilaporkan.
// Laporan dikelompokkan per induk (anak langsung scene / cucu bernama), jadi isi tray / isi akuarium ikut terdeteksi.
const { chromium } = require("playwright"); const path = require("path");
const [html, anim] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 360, height: 640 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve(html)); await pg.waitForFunction((a) => window[a] && window[a].cek, anim, { timeout: 60000 });
  const out = await pg.evaluate((a) => {
    const A = window[a], sc = A.scene, cam = A.camera, hasil = [];
    const tampak = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
    const label = (m) => { // induk bernama terdekat di bawah scene (maks 3 tingkat)
      const rantai = []; let o = m; while (o && o.parent && o.parent !== sc) { rantai.push(o); o = o.parent; }
      const top = o; let nm = top.name || top.type + "#" + top.id;
      for (let i = rantai.length - 1; i >= Math.max(0, rantai.length - 3); i--) if (rantai[i].name && rantai[i] !== m) { nm += " › " + rantai[i].name; break; }
      return nm; };
    const potret = () => { sc.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      const M = new Map(), V = new cam.position.constructor();
      sc.traverse((x) => { if (!x.isMesh) return; if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere();
        const bs = x.geometry.boundingSphere; V.copy(bs.center).applyMatrix4(x.matrixWorld);
        M.set(x.id, { m: x, vis: tampak(x), p: V.clone() }); });
      return { M, cam: cam.clone() }; };
    const diLayar = (c, p) => { const q = p.clone().project(c); return q.z > -1 && q.z < 1 && Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95; };
    A.SHOT.forEach((sh, i) => { if (!i) return; const pv = A.SHOT[i - 1];
      A.update(sh.t0 - 0.004); const P0 = potret(); A.update(sh.t0 + 0.004); const P1 = potret();
      if (P0.cam.position.distanceTo(P1.cam.position) > 30) return;   // pindah dunia: bukan soal kontinuitas
      const grup = new Map(), tambah = (k, jenis) => { const g = grup.get(k) || { muncul: 0, hilang: 0, pindah: 0, maks: 0 }; g[jenis]++; grup.set(k, g); return g; };
      for (const [id, a] of P0.M) { const b = P1.M.get(id); if (!b) continue;
        const layar0 = diLayar(P0.cam, a.p), layar1 = diLayar(P1.cam, b.p);
        if (a.vis && !b.vis && layar0 && diLayar(P1.cam, a.p)) tambah(label(a.m), "hilang");
        else if (!a.vis && b.vis && layar1 && diLayar(P0.cam, b.p)) tambah(label(b.m), "muncul");
        else if (a.vis && b.vis && layar0 && layar1) { const d = a.p.distanceTo(b.p); if (d > 0.3) { const g = tambah(label(a.m), "pindah"); g.maks = Math.max(g.maks, d); } } }
      const r = []; for (const [k, g] of grup) { const s = [];
        if (g.hilang) s.push(`HILANG ${g.hilang}`); if (g.muncul) s.push(`MUNCUL ${g.muncul}`); if (g.pindah >= 3 || (g.pindah && g.maks > 0.6)) s.push(`pindah ${g.pindah} (maks ${g.maks.toFixed(2)} m)`);
        if (s.length) r.push(`${k}: ${s.join(", ")} mesh`); }
      if (r.length) hasil.push({ t: sh.t0, dari: pv.n, ke: sh.n, r }); });
    return hasil; }, anim);
  if (!out.length) console.log("✓ Tak ada benda muncul/hilang di potongan antar-shot."); else {
    console.log(`Potongan dengan perubahan isi dunia (${out.length}). Tinjau: yang terlihat kedua kamera = penonton melihatnya muncul/hilang.\n`);
    out.forEach((o) => { console.log(`[${o.t.toFixed(2)}] ${o.dari}  →  ${o.ke}`); o.r.forEach((x) => console.log("    " + x)); }); }
  await br.close();
})();
