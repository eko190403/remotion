/* PROPERTI "PENALTI TARKAM" (22 Des 2026) — window.PropPenalti
   matBambu(), tenda(), kursiLipat(), payung(), pialaPlastik(), ban(), hp(mode), papanKardus(), kalengKas(), papanBagan(), rompiPeluit(), nomorPunggung(k, nomor, warna)
   Pasang SEBELUM set-tarkam.js. Ukuran dalam meter, tanah y = 0. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.8 : r }, ex || {}));
  const mk = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; };
  const kanvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const pipa = (par, a, b, r, m) => { const d = b.clone().sub(a), o = mk(new T3.CylinderGeometry(r, r, d.length(), 12), m, par); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); return o; };

  // bambu: kuning kecokelatan dengan ruas gelap melingkar (tekstur diulang sepanjang tiang)
  let MB = null;
  function matBambu() { if (MB) return MB; const t = kanvas(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#b8923e"); g.addColorStop(0.5, "#e2c272"); g.addColorStop(1, "#a8843a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) { c.fillStyle = "#7a5a22"; c.fillRect(0, y, w, 5); c.fillStyle = "rgba(255,240,190,.5)"; c.fillRect(0, y + 5, w, 2); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(90,60,20,.18)"; c.fillRect(Math.random() * w, Math.random() * h, 1, 10 + Math.random() * 30); } });
    t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(1, 3); MB = new T3.MeshStandardMaterial({ map: t, roughness: 0.6 }); return MB; }

  // tenda panitia: 4 tiang besi, atap terpal biru-putih bergaris, spanduk kecil PANITIA di depan
  function tenda() { const g = new T3.Group(), b = mat("#c8c8c8", 0.5), W = 2.6, D = 2.0, H = 2.3;
    for (const a of [-1, 1]) for (const z of [-1, 1]) pipa(g, new V(a * W / 2, 0, z * D / 2), new V(a * W / 2, H, z * D / 2), 0.025, b);
    const tp = kanvas(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f4f0" : "#2a6ac8"; c.fillRect(i * w / 8, 0, w / 8, h); } });
    const atap = new T3.ConeGeometry(Math.hypot(W, D) / 2 * 1.02, 0.3, 4, 1, true); const a = mk(atap, new T3.MeshStandardMaterial({ map: tp, side: T3.DoubleSide, roughness: 0.9 }), g, 0, H + 0.15, 0); a.rotation.y = P / 4; a.scale.set(W / Math.hypot(W, D) * 1.41, 1, D / Math.hypot(W, D) * 1.41);
    const tepi = kanvas(512, 64, (c, w, h) => { c.fillStyle = "#2a6ac8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, h * 0.55); c.lineTo(x + 16, h); c.lineTo(x + 32, h * 0.55); c.fill(); } c.font = "900 30px Arial Black, Arial"; c.textAlign = "center"; c.fillText("PANITIA", w / 2, 32); });
    { const mt = new T3.MeshStandardMaterial({ map: tepi, roughness: 0.9, side: T3.DoubleSide }); mk(new T3.PlaneGeometry(W, 0.28), mt, g, 0, H - 0.1, D / 2 + 0.01); mk(new T3.PlaneGeometry(W, 0.28), mt, g, 0, H - 0.1, -D / 2 - 0.01); for (const sx of [-1, 1]) { const q = mk(new T3.PlaneGeometry(D, 0.28), mt, g, sx * (W / 2 + 0.01), H - 0.1, 0); q.rotation.y = P / 2; } }
    g.name = "tenda"; return g; }

  // kursi lipat kanvas hijau tua + payung pantai merah-putih
  function kursiLipat() { const g = new T3.Group(), b = mat("#2a2a2e", 0.4), kn = mat("#2e5a3a", 0.9);
    for (const s of [-1, 1]) { pipa(g, new V(s * 0.26, 0, -0.22), new V(s * 0.26, 0.48, 0.2), 0.014, b); pipa(g, new V(s * 0.26, 0, 0.22), new V(s * 0.26, 0.48, -0.2), 0.014, b); pipa(g, new V(s * 0.26, 0.46, -0.24), new V(s * 0.26, 0.95, -0.32), 0.014, b); pipa(g, new V(s * 0.26, 0.62, -0.26), new V(s * 0.26, 0.62, 0.2), 0.012, b); }
    const dd = mk(new T3.BoxGeometry(0.52, 0.02, 0.4), kn, g, 0, 0.465, -0.01); dd.rotation.x = 0.2; /* kanvas melendut */ const sd = mk(new T3.BoxGeometry(0.52, 0.42, 0.02), kn, g, 0, 0.72, -0.28); sd.rotation.x = -0.18; g.name = "kursi lipat"; g.userData.dudukY = 0.48; return g; }
  function payung() { const g = new T3.Group(); pipa(g, new V(0, 0, 0), new V(0, 2.15, 0), 0.02, mat("#e8e8e8", 0.4));
    const t = kanvas(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f2ea" : "#d0302a"; c.fillRect(i * w / 8, 0, w / 8, h); } });
    mk(new T3.ConeGeometry(1.15, 0.38, 16, 1, true), new T3.MeshStandardMaterial({ map: t, side: T3.DoubleSide, roughness: 0.85 }), g, 0, 2.05, 0); g.name = "payung"; return g; }

  // piala plastik kecil: perak kusam + stiker "JUARA 2"
  function pialaPlastik() { const g = new T3.Group(), pl = mat("#c8ccd4", 0.35, { metalness: 0.1 }), ds = mat("#1a1a1e", 0.6);
    mk(new T3.BoxGeometry(0.09, 0.04, 0.09), ds, g, 0, 0.02, 0);
    const p = [[0.001, 0.04], [0.03, 0.04], [0.008, 0.06], [0.008, 0.1], [0.03, 0.11], [0.045, 0.16], [0.05, 0.2], [0.044, 0.2], [0.038, 0.16], [0.001, 0.12]].map(([r, y]) => new T3.Vector2(r, y));
    mk(new T3.LatheGeometry(p, 24), pl, g); mk(new T3.PlaneGeometry(0.07, 0.022), new T3.MeshBasicMaterial({ map: kanvas(256, 80, (c, w, h) => { c.fillStyle = "#e8e4d8"; c.fillRect(0, 0, w, h); c.fillStyle = "#222"; c.font = "900 46px Arial"; c.textAlign = "center"; c.fillText("JUARA 2", w / 2, 58); }) }), g, 0, 0.02, 0.0455);
    g.name = "piala plastik"; return g; }

  // ban bekas bertali: torus hitam beralur + 2 tali ke mistar/tiang (atas & samping)
  function ban(o) { o = Object.assign({ r: 0.32, tebal: 0.085 }, o); const g = new T3.Group(), alur = kanvas(256, 32, (c, w, h) => { c.fillStyle = "#1c1c1e"; c.fillRect(0, 0, w, h); c.fillStyle = "#0c0c0e"; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 3, h); });
    alur.wrapS = T3.RepeatWrapping; alur.repeat.set(10, 1); const b = mk(new T3.TorusGeometry(o.r, o.tebal, 14, 40), new T3.MeshStandardMaterial({ map: alur, roughness: 0.85, bumpMap: alur, bumpScale: 0.01 }), g); b.name = "ban";
    const tl = mat("#d8c89a", 0.9); g.userData.tali = [pipa(g, new V(0, o.r + o.tebal * 0.6, 0), new V(0, o.r + 0.45, 0), 0.008, tl), pipa(g, new V(o.r + o.tebal * 0.6, 0, 0), new V(o.r + 0.4, 0.1, 0), 0.008, tl)];
    g.name = "ban bertali"; return g; }

  // HP: badan hitam + layar kanvas; mode "rec" (video Lio jalan pelan + REC), "fb" (tayangan naik), "komentar" (komentar emak-emak), "gol"
  function layarHP(mode, ang) { return kanvas(270, 540, (c, w, h) => { c.fillStyle = "#0e0e12"; c.fillRect(0, 0, w, h);
    const lap = () => { c.fillStyle = "#7aa24a"; c.fillRect(0, 90, w, 300); c.fillStyle = "#c9a45a"; c.fillRect(60, 120, 8, 120); c.fillRect(200, 120, 8, 120); c.fillRect(60, 120, 148, 8); c.fillStyle = "#f2a1c0"; c.fillRect(126, 270, 22, 34); c.fillStyle = "#d4a07a"; c.beginPath(); c.arc(137, 260, 11, 0, P * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(150, 330, 8, 0, P * 2); c.fill(); };
    if (mode === "rec" || mode === "gol") { lap(); c.fillStyle = "#e0221a"; c.beginPath(); c.arc(28, 40, 10, 0, P * 2); c.fill(); c.fillStyle = "#fff"; c.font = "700 22px Arial"; c.fillText("REC 0:0" + (ang || 7), 46, 48); if (mode === "gol") { c.fillStyle = "#ffd21a"; c.font = "900 48px Arial Black, Arial"; c.textAlign = "center"; c.fillText("GOL!", w / 2, 440); } }
    else if (mode === "fb") { c.fillStyle = "#1877f2"; c.fillRect(0, 0, w, 56); c.fillStyle = "#fff"; c.font = "900 30px Arial"; c.fillText("facebook", 14, 38); lap(); c.fillStyle = "#fff"; c.font = "700 24px Arial"; c.fillText("▶ " + (ang || "128 rb") + " tayangan", 14, 430); c.fillText("👍 ❤ 😆  4,2 rb", 14, 470); }
    else { c.fillStyle = "#1877f2"; c.fillRect(0, 0, w, 56); c.fillStyle = "#fff"; c.font = "900 30px Arial"; c.fillText("Komentar", 14, 38); const K = ["Mas, anak saya diajarin dong", "Les berapa sebulan?", "Anak saya mau ikut!", "Minggu sore bisa?", "Daftar 2 anak ya mas"];
      K.forEach((t, i) => { const y = 80 + i * 92; c.fillStyle = ["#e8a87c", "#c98a6a", "#f0c090", "#b87a5a", "#d89a7a"][i]; c.beginPath(); c.arc(34, y + 26, 22, 0, P * 2); c.fill(); c.fillStyle = "#2a2a30"; c.fillRect(64, y, w - 76, 60); c.fillStyle = "#fff"; c.font = "700 15px Arial"; c.fillText("Bu " + ["Sri", "Yati", "Endang", "Tini", "Wati"][i], 72, y + 22); c.font = "15px Arial"; c.fillText(t, 72, y + 46); }); } }); }
  function hp(mode, ang) { const g = new T3.Group(); mk(new T3.BoxGeometry(0.075, 0.155, 0.009), mat("#141418", 0.3), g); const l = mk(new T3.PlaneGeometry(0.068, 0.142), new T3.MeshBasicMaterial({ map: layarHP(mode || "rec", ang), toneMapped: false }), g, 0, 0, 0.0051); l.castShadow = false; l.userData.tanpaTinta = true; l.name = "layar";
    g.userData.ganti = (m, a) => { l.material.map.dispose(); l.material.map = layarHP(m, a); l.material.needsUpdate = true; }; g.name = "hp"; return g; }

  // papan kardus "KELAS PENALTI – MINGGU" di tiang bambu
  function papanKardus() { const g = new T3.Group(); pipa(g, new V(0, 0, 0), new V(0, 2.2, 0), 0.025, matBambu());
    mk(new T3.BoxGeometry(0.9, 0.55, 0.012), new T3.MeshStandardMaterial({ roughness: 0.95, map: kanvas(512, 320, (c, w, h) => { c.fillStyle = "#c49a62"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6a3a"; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#1a1a1e"; c.textAlign = "center"; c.font = "900 64px Arial Black, Arial"; c.fillText("KELAS", w / 2, 100); c.fillText("PENALTI", w / 2, 180); c.fillStyle = "#c8302a"; c.font = "900 46px Arial"; c.fillText("MINGGU SORE", w / 2, 260); }) }), g, 0, 1.95, 0.03);
    g.name = "papan kardus"; return g; }

  // kaleng kas biskuit: silinder biru dengan tutup berlubang
  function kalengKas() { const g = new T3.Group(); mk(new T3.CylinderGeometry(0.11, 0.11, 0.09, 28), new T3.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4, map: kanvas(256, 64, (c, w, h) => { c.fillStyle = "#1f4fa8"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2c81e"; c.font = "900 30px Arial"; c.fillText("KAS KELAS", 40, 42); }) }), g, 0, 0.045, 0);
    mk(new T3.CylinderGeometry(0.112, 0.112, 0.012, 28), mat("#c8ccd4", 0.3, { metalness: 0.6 }), g, 0, 0.096, 0); mk(new T3.BoxGeometry(0.06, 0.004, 0.008), mat("#111", 0.5), g, 0, 0.103, 0); g.name = "kaleng kas"; return g; }

  // papan bagan turnamen (triplek putih di kaki kayu): nama tim, bisa dicoret
  function papanBagan() { const g = new T3.Group(), kayu = mat("#7a4e28", 0.8); for (const s of [-1, 1]) mk(new T3.BoxGeometry(0.05, 1.6, 0.05), kayu, g, s * 0.62, 0.8, 0);
    const tim = ["INTER MIE AYAM", "AL NASI PADANG", "PERSIKU", "GARUDA RT 3", "KARANG TARUNA", "BINTANG TIMUR", "PUTRA DESA", "MACAN GANG"];
    const bg = (coret) => kanvas(512, 400, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8302a"; c.font = "900 34px Arial"; c.textAlign = "center"; c.fillText("BAGAN PIALA KADES", w / 2, 40); c.textAlign = "left"; c.font = "700 24px Arial";
      tim.forEach((n, i) => { const y = 80 + i * 40; c.fillStyle = i < 2 ? "#14204a" : "#444"; c.fillText(n, 30, y); if (i >= 2 && i - 2 < coret) { c.strokeStyle = "#c8302a"; c.lineWidth = 4; c.beginPath(); c.moveTo(24, y - 8); c.lineTo(260, y - 8); c.stroke(); } }); c.strokeStyle = "#14204a"; c.lineWidth = 3; c.strokeRect(300, 70, 180, 300); c.font = "900 30px Arial"; c.fillStyle = "#14204a"; c.fillText("FINAL", 340, 230); });
    const m = new T3.MeshStandardMaterial({ map: bg(0), roughness: 0.9 }); mk(new T3.BoxGeometry(1.3, 1.0, 0.02), m, g, 0, 1.25, 0.03); g.userData.coret = (n) => { m.map.dispose(); m.map = bg(n); m.needsUpdate = true; }; g.name = "papan bagan"; return g; }

  // nomor punggung: bidang tipis menempel di punggung kaus (ikut tulang perut/dada tokoh)
  function nomorPunggung(k, nomor, warna) { const t = kanvas(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = warna || "#1a1a1e"; c.font = "900 190px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(nomor), w / 2, h / 2 + 10); });
    const m = new T3.Mesh(new T3.PlaneGeometry(0.2, 0.2), new T3.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.userData.tanpaTinta = true; m.name = "nomor punggung"; const tl = k.J.dada || k.J.perut; tl.add(m);
    const by = k.U && k.U.bahuY ? k.U.bahuY : 0.45; m.position.set(0, by - 0.2 - 0.16, -0.135 * (k.U && k.U.lebarBadan ? k.U.lebarBadan : 1)); m.rotation.y = P; m.scale.setScalar(0.9); return m; }

  window.PropPenalti = { matBambu, tenda, kursiLipat, payung, pialaPlastik, ban, hp, papanKardus, kalengKas, papanBagan, nomorPunggung };
})();
