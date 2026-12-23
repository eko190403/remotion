/* CHAT "LEMPAR KOIN" — layar obrolan (hambar di awal, ramai di penutup). Dipakai di layar HP 3D (tekstur) dan lapisan layar penuh.
   ChatKoin.gambar(ctx, W, H, pesan, n, o)  pesan: [{d: 1 = dia (Sinta, kiri) | 0 = aku (Joni, kanan), t: teks | s: stiker emoji | m: meme}]
   n = jumlah pesan tampil (pecahan = pesan terakhir sedang "pop"). o.nama = nama kontak. Satuan gambar = lebar 600, diskalakan ke W. */
(() => {
  "use strict";
  const EMO = "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji'", F = (px, b) => `${b || 500} ${px}px system-ui, Arial, ${EMO}, sans-serif`;
  const kotak = (x, X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const pecah = (x, teks, maks) => { const out = []; teks.split("\n").forEach((par) => { let b = ""; par.split(" ").forEach((w) => { const c = b ? b + " " + w : w; if (x.measureText(c).width > maks && b) { out.push(b); b = w; } else b = c; }); out.push(b); }); return out; };
  const back = (f) => { const c = 1.9; f = Math.min(1, Math.max(0, f)) - 1; return 1 + (c + 1) * f * f * f + c * f * f; };
  function gambar(x, W, H, pesan, n, o) {
    o = o || {}; const k = W / 600, h = H / k; x.save(); x.setTransform(k, 0, 0, k, 0, 0);
    x.fillStyle = "#efe6da"; x.fillRect(0, 0, 600, h); x.fillStyle = "rgba(150,120,90,.07)"; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc((i * 137) % 600, (i * 211) % h, 6 + (i % 4) * 3, 0, 6.3); x.fill(); }
    // kepala obrolan
    x.fillStyle = "#3b6ea8"; x.fillRect(0, 0, 600, 132); x.fillStyle = "#f4a6c0"; x.beginPath(); x.arc(78, 72, 38, 0, 6.3); x.fill();
    x.fillStyle = "#fff"; x.font = F(40, 800); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("S", 78, 74); x.textAlign = "left"; x.fillText(o.nama || "Sinta", 134, 58); x.font = F(26, 500); x.fillStyle = "#dbe7ff"; x.fillText(o.status || "online", 134, 98);
    x.font = F(44, 700); x.fillStyle = "#fff"; x.fillText("‹", 18, 70);
    // kolom ketik
    x.fillStyle = "#f7f3ee"; x.fillRect(0, h - 104, 600, 104); x.fillStyle = "#fff"; kotak(x, 20, h - 86, 480, 68, 34); x.fill(); x.fillStyle = "#9a9a9a"; x.font = F(28, 500); x.fillText("Ketik pesan", 50, h - 52);
    x.fillStyle = "#3b6ea8"; x.beginPath(); x.arc(548, h - 52, 34, 0, 6.3); x.fill();
    // pesan: disusun dari bawah (terbaru di bawah, lama terdorong ke atas)
    const tampil = Math.min(pesan.length, Math.ceil(n - 1e-6)), frac = n - Math.floor(n), L = [];
    for (let i = 0; i < tampil; i++) { const p = pesan[i]; let w, hh, baris;
      if (p.s) { w = 170; hh = 170; } else if (p.m) { w = 380; hh = 300; } else { x.font = F(36, 500); baris = pecah(x, p.t, 380); w = Math.max(...baris.map((b) => x.measureText(b).width)) + 48; hh = baris.length * 46 + 30; }
      L.push({ p, w, hh, baris }); }
    let y = h - 104 - 22;
    for (let i = L.length - 1; i >= 0; i--) { const it = L[i]; y -= it.hh; it.y = y; y -= 16; }
    x.save(); x.beginPath(); x.rect(0, 132, 600, h - 236); x.clip();
    L.forEach((it, i) => { const p = it.p, X = p.d ? 24 : 600 - 24 - it.w, Y = it.y, akhir = i === L.length - 1 && frac > 0, sk = akhir ? back(frac) : 1, al = akhir ? Math.min(1, frac * 3) : 1;
      x.save(); x.globalAlpha = al; const ox = p.d ? X : X + it.w, oy = Y + it.hh; x.translate(ox, oy); x.scale(sk, sk); x.translate(-ox, -oy);
      if (p.s) { x.font = `140px ${EMO}`; x.textBaseline = "middle"; x.textAlign = "center"; x.fillText(p.s, X + 85, Y + 90); }
      else if (p.m) { x.fillStyle = p.d ? "#fff" : "#cfe6ff"; kotak(x, X, Y, it.w, it.hh, 24); x.fill(); x.fillStyle = "#ffd84a"; kotak(x, X + 14, Y + 14, it.w - 28, 200, 16); x.fill();
        x.font = `120px ${EMO}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("😹", X + it.w / 2, Y + 114); x.fillStyle = "#111"; x.font = F(30, 800); p.m.split("\n").forEach((b, j) => x.fillText(b, X + it.w / 2, Y + 236 + j * 34)); }
      else { x.fillStyle = p.d ? "#ffffff" : "#cfe6ff"; kotak(x, X, Y, it.w, it.hh, 26); x.fill(); x.fillStyle = "#1a1a1a"; x.font = F(36, 500); x.textAlign = "left"; x.textBaseline = "middle"; it.baris.forEach((b, j) => x.fillText(b, X + 24, Y + 38 + j * 46)); }
      x.restore(); });
    x.restore(); x.restore();
  }
  // tekstur layar HP 3D (Properti.hp): ganti kanvas bawaan 300x600 dengan 600x1200 agar tajam saat insert dekat
  function pasangHP(hp) {
    const m = hp.children.find((o) => o.material && o.material.map); const c = document.createElement("canvas"); c.width = 600; c.height = 1200; const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
    m.material.map = tx; m.material.needsUpdate = true; let kunci = "";
    return (pesan, n, o) => { const kk = pesan.length + ":" + n.toFixed(2) + ":" + ((o && o.nama) || ""); if (kk === kunci) return; kunci = kk; gambar(c.getContext("2d"), 600, 1200, pesan, n, o); tx.needsUpdate = true; };
  }
  // lapisan layar penuh (penutup: chat ramai)
  function lapisan() {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:16;pointer-events:none;display:none"; document.body.appendChild(c); let kunci = "";
    return (tampil, pesan, n, o) => { c.style.display = tampil ? "block" : "none"; if (!tampil) return; const kk = n.toFixed(2); if (kk === kunci) return; kunci = kk; gambar(c.getContext("2d"), 1080, 1920, pesan, n, o); };
  }
  window.ChatKoin = { gambar, pasangHP, lapisan };
})();
