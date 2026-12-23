// CEK KAMERA OTOMATIS — node cek-kamera.js "<Folder>/<file>.html" <NamaAnimasi> [titik per shot, default 3]
// Halaman harus memakai kerangka-adegan.js (window[Nama].cek(t)). Memeriksa tiap shot: kamera di dalam benda, wajah subjek/penutur tertutup,
// penutur membelakangi kamera, tokoh di luar bingkai / terlalu dekat / terlalu kecil. Keluaran: daftar shot bermasalah (exit 1 bila ada).
const { chromium } = require("playwright"); const path = require("path");
const [html, anim, nTitik] = process.argv.slice(2), N = +(nTitik || 3);
(async () => {
  const br = await chromium.launch({ headless: false, args: ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pg = await br.newPage({ viewport: { width: 360, height: 640 } });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));
  await pg.goto("file://" + path.resolve(html), { waitUntil: "domcontentloaded", timeout: 120000 }); await pg.waitForFunction((a) => window[a] && window[a].cek, anim, { timeout: 180000 });
  const hasil = await pg.evaluate(({ a, N }) => {
    const A = window[a], out = [];
    A.SHOT.forEach((sh) => { const T = []; for (let j = 0; j < N; j++) T.push(sh.t0 + Math.min(sh.d - 0.05, Math.max(0.05, sh.d * (j + 0.5) / N)));
      const m = new Map(); T.forEach((t) => A.cek(t).forEach((x) => { if (!m.has(x)) m.set(x, []); m.get(x).push(t.toFixed(2)); }));
      if (m.size) out.push({ n: sh.n, t0: sh.t0, masalah: [...m].map(([x, ts]) => `${x} @ ${ts.join(", ")}`) }); });
    return out;
  }, { a: anim, N });
  if (!hasil.length) console.log("✓ Semua shot lolos cek kamera.");
  for (const h of hasil) { console.log(`✗ [${h.t0.toFixed(2)}] ${h.n}`); h.masalah.forEach((m) => console.log("    - " + m)); }
  await br.close(); process.exit(hasil.length ? 1 : 0);
})();
