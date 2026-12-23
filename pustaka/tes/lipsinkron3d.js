// ==========================================================================
// LIPSINKRON3D.JS — lip-sync bahasa Indonesia untuk Rig3D (pustaka bersama).
//   const ls = Lipsinkron.buat({ baris: [{ t0, t1, teks, siapa }], amplop: window.AMPLOP_X });
//   tiap frame: k.st.visem = ls.visem(t, siapa)   (null bila tokoh tidak bicara)
// Cara kerja: teks -> deret fonem (huruf Indonesia hampir 1:1 dengan bunyi) -> bentuk mulut (visem).
// Waktu fonem diselaraskan ke energi VO (time-warp: vokal jatuh di bagian keras, jeda di bagian sunyi),
// lalu bukaan mulut dikalikan energi sesaat. Koartikulasi: tiap visem bercampur ke berikutnya (±45 ms).
// ==========================================================================
(() => {
  "use strict";
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  // bentuk mulut: buka 0..1, lebar 0..1, bulat 0..1 (O/U), gigi 0..1, w = bobot durasi relatif
  const VISEM = {
    a: { buka: 0.85, lebar: 0.6, bulat: 0, gigi: 0.3, w: 1 },
    e: { buka: 0.55, lebar: 0.75, bulat: 0, gigi: 0.6, w: 0.9 },
    i: { buka: 0.32, lebar: 0.9, bulat: 0, gigi: 0.9, w: 0.85 },
    o: { buka: 0.62, lebar: 0.32, bulat: 0.85, gigi: 0.1, w: 1 },
    u: { buka: 0.32, lebar: 0.2, bulat: 1, gigi: 0, w: 0.85 },
    mbp: { buka: 0, lebar: 0.5, bulat: 0, gigi: 0, w: 0.55 },      // bibir terkatup (wajib terlihat)
    fv: { buka: 0.12, lebar: 0.6, bulat: 0, gigi: 1, w: 0.5 },
    w: { buka: 0.25, lebar: 0.25, bulat: 0.9, gigi: 0, w: 0.45 },
    kons: { buka: 0.24, lebar: 0.62, bulat: 0, gigi: 0.55, w: 0.35 }, // t d n l r s k g h y j c z
    diam: { buka: 0, lebar: 0.45, bulat: 0, gigi: 0, w: 0.5 }
  };
  function fonem(teks) {
    const t = teks.toLowerCase().replace(/<[^>]+>/g, "").replace(/[“”"]/g, "").replace(/…/g, "...");
    const out = []; let i = 0;
    while (i < t.length) {
      const c = t[i], d = t[i + 1];
      if (/[aiueo]/.test(c)) {
        if ((c === "a" && (d === "i" || d === "u")) || (c === "o" && d === "i")) { out.push(c, d === "u" ? "u" : "i"); i += 2; continue; }   // diftong
        out.push(c);
      } else if (c === "n" && d === "g") { out.push("kons"); i++; }
      else if (c === "n" && d === "y") { out.push("kons"); i++; }
      else if ("mbp".includes(c)) out.push("mbp");
      else if ("fv".includes(c)) out.push("fv");
      else if (c === "w") out.push("w");
      else if (/[a-z]/.test(c)) out.push("kons");
      else if (c === " " || c === "-") out.push("_spasi");
      else if (/[.,!?;:]/.test(c)) out.push("_jeda");
      i++;
    }
    // rapikan: spasi = jeda mikro, jeda beruntun digabung
    const r = []; for (const f of out) { if (f === "_spasi") { r.push({ v: "diam", w: 0.18 }); continue; } if (f === "_jeda") { if (r.length && r[r.length - 1].jeda) { r[r.length - 1].w += 0.4; continue; } r.push({ v: "diam", w: 0.6, jeda: true }); continue; } r.push({ v: f, w: VISEM[f].w }); }
    while (r.length && r[r.length - 1].v === "diam") r.pop(); while (r.length && r[0].v === "diam") r.shift();
    return r;
  }
  function buat(o) {
    const A = o.amplop, hz = A ? A.hz : 100, D = A ? A.data : null;
    const amp = (t) => { if (!D) return 0.7; const x = t * hz, i = Math.floor(x), f = x - i; return lerp(D[cl(i, 0, D.length - 1)] || 0, D[cl(i + 1, 0, D.length - 1)] || 0, f); };
    const ampHalus = (t) => (amp(t - 0.02) + amp(t) * 2 + amp(t + 0.02)) / 4;
    const baris = o.baris.map((b) => {
      const F = fonem(b.teks), tot = F.reduce((s, f) => s + f.w, 0) || 1;
      // kumulatif energi untuk time-warp
      const N = Math.max(2, Math.round((b.t1 - b.t0) * hz)), cum = [0];
      for (let j = 1; j <= N; j++) cum.push(cum[j - 1] + Math.pow(amp(b.t0 + (j / N) * (b.t1 - b.t0)), 0.8) + 0.04);
      const total = cum[N];
      const waktuDari = (w) => {   // bobot 0..1 -> waktu: 55% energi + 45% linear
        const target = w * total; let j = 1; while (j < N && cum[j] < target) j++;
        const te = b.t0 + ((j - 1 + (target - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])) / N) * (b.t1 - b.t0);
        return lerp(b.t0 + w * (b.t1 - b.t0), te, 0.55);
      };
      let acc = 0; const seg = F.map((f) => { const a = acc / tot; acc += f.w; return { v: f.v, ta: waktuDari(a), tb: waktuDari(acc / tot) }; });
      return Object.assign({}, b, { seg });
    });
    function visem(t, siapa) {
      const b = baris.find((x) => (siapa == null || x.siapa === siapa) && t >= x.t0 - 0.06 && t < x.t1 + 0.12); if (!b) return null;
      let i = b.seg.findIndex((s) => t < s.tb); if (i < 0) i = b.seg.length - 1;
      const s = b.seg[Math.max(0, i)], n = b.seg[i + 1], p = b.seg[i - 1];
      const V = (x) => VISEM[x ? x.v : "diam"];
      // koartikulasi: campur ke visem berikut di 45 ms terakhir & dari sebelumnya di 30 ms pertama
      let cur = Object.assign({}, V(s));
      const kn = n ? ss((t - (s.tb - 0.045)) / 0.045) : 0, kp = p ? 1 - ss((t - s.ta) / 0.03) : 0;
      for (const k of ["buka", "lebar", "bulat", "gigi"]) { cur[k] = lerp(cur[k], V(n)[k], kn * 0.5); cur[k] = lerp(cur[k], V(p)[k], kp * 0.5); }
      // energi: suara keras = mulut lebih terbuka; sunyi panjang = menutup (kecuali katup bibir yang memang 0)
      const e = ampHalus(t), fade = ss((t - (b.t0 - 0.06)) / 0.06) * (1 - ss((t - b.t1) / 0.12));
      cur.buka = cur.buka * cl(0.35 + e * 0.9, 0, 1.15) * fade;
      cur.energi = e * fade; cur.bicara = fade;
      return cur;
    }
    return { visem, baris, amp: ampHalus };
  }
  window.Lipsinkron = { buat, fonem, VISEM };
})();
