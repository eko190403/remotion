// KOSTUM TAMBAHAN SERI JONI (#8 "Pura-Pura Sakit"): PAK RT, nenek, ekspresi pura-pura sakit / berbinar / lirik, prop kentongan.
// Dipakai ulang di cerita berikutnya. Butuh joni-kostum.js dimuat lebih dulu (Mak Ijah sebagai dasar nenek).
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const kemeja = (w, h, o, warna, isi) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 3} ${h + 6} L ${-o.waistWidth/2 - 3} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi || ""}`;
  // PAK RT (50-an): peci hitam, kumis tebal, kemeja batik cokelat, papan nama "RT 05", celana hitam
  E.OUTFITS.pak_rt = {
    label: "Pak RT", bodyWidth: 58, waistWidth: 56, bodyHeight: 66, legLength: 84, neck: 4, knee: [2, -2], shoe: "#2a1a10", headFill: "#B07848", armOffset: { x: 5, y: 2 },
    renderHeadGear: () => `<path d="M -37 -20 L -35 -50 Q 0 -57 35 -50 L 37 -20 Q 0 -27 -37 -20 Z" fill="#141414" stroke="${S}" stroke-width="3.5"/><path d="M -36 -26 Q 0 -33 36 -26" stroke="#3a3a3a" stroke-width="2.4" fill="none"/>` +
      `<path d="M -19 11 Q -10 4 0 9 Q 10 4 19 11 Q 12 15 0 12 Q -12 15 -19 11 Z" fill="#1a1210" stroke="${S}" stroke-width="1.5"/>` +
      `<path d="M -26 -10 Q -16 -15 -6 -11 M 26 -10 Q 16 -15 6 -11" stroke="#1a1210" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => {
      let motif = ""; for (let y = 10; y < h; y += 14) for (let x = -w / 2 + 8; x < w / 2 - 4; x += 14) { const dx = ((y / 14) % 2) * 7; motif += `<path d="M ${x + dx - 4} ${y} Q ${x + dx} ${y - 5} ${x + dx + 4} ${y} Q ${x + dx} ${y + 5} ${x + dx - 4} ${y} Z" fill="#e8b84a" opacity=".85"/><circle cx="${x + dx}" cy="${y}" r="1.4" fill="#5a2a10"/>`; }
      return kemeja(w, h, o, "#8a4a22", `${motif}<path d="M -12 0 L 0 14 L 12 0" fill="#B07848" stroke="${S}" stroke-width="2.5"/><path d="M -12 0 L -4 12 L 0 4 Z M 12 0 L 4 12 L 0 4 Z" fill="#7a3a18" stroke="${S}" stroke-width="2"/>` +
        `<rect x="8" y="16" width="16" height="9" rx="1.5" fill="#fff" stroke="${S}" stroke-width="1.6"/><text x="16" y="23.2" font-size="6.5" font-family="Arial Black" font-weight="900" fill="#1a4a9a" text-anchor="middle">RT 05</text>`) +
        `<rect x="${-o.waistWidth/2 - 3}" y="${h - 6}" width="${o.waistWidth + 6}" height="20" rx="3" fill="#2a2a32" stroke="${S}" stroke-width="3"/>`;
    },
  };
  // NENEK: jilbab putih, daster abu-abu, kacamata bulat
  if (E.OUTFITS.mak_ijah) {
    const M = E.OUTFITS.mak_ijah;
    E.OUTFITS.nenek = Object.assign({}, M, { label: "Nenek", bodyWidth: 56, waistWidth: 60, bodyHeight: 64, legLength: 70, headFill: "#C8987A",
      renderHairBack: () => M.renderHairBack().split("#e85a8a").join("#f4f0e8"),
      renderHeadGear: () => M.renderHeadGear().split("#e85a8a").join("#f4f0e8").split("#ffb0c8").join("#d8d0c0") + `<circle cx="-15" cy="-3" r="10" fill="none" stroke="#6a4a2a" stroke-width="2.6"/><circle cx="15" cy="-3" r="10" fill="none" stroke="#6a4a2a" stroke-width="2.6"/><path d="M -5 -3 H 5" stroke="#6a4a2a" stroke-width="2.4"/>`,
      renderBody: (w, h, o) => M.renderBody(w, h, o).split("#7a5ad8").join("#8a9aa8") });
  }
  if (E.EXPRESSIONS) {
    const mulutKecil = `<path d="M -7 15 Q 0 18 7 15" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    // pura-pura sakit lebay: mata kiri terpejam lemas, mata kanan MENGINTIP (pupil melirik ke samping), lidah menjulur
    const lidah = `<path d="M -12 14 Q 0 20 12 14" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M -6 16 Q -7 32 0 33 Q 7 32 6 16 Z" fill="#ff7a8a" stroke="${S}" stroke-width="3"/><path d="M 0 19 V 28" stroke="#d84a5a" stroke-width="2"/>`;
    E.EXPRESSIONS.sakit_intip = { label: "Pura-pura sakit (mengintip)", kepala: { sx: 1.0, sy: 1.02 }, renderFace: (b) => `<path d="M -26 -2 Q -16 3 -6 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M -26 -14 L -8 -10" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M 5 -2 A 11 9 0 0 1 27 -2 Z" fill="#fff" stroke="${S}" stroke-width="3.2"/><circle cx="${b ? 16 : 9}" cy="-5" r="${b ? 0 : 3.4}" fill="${S}"/><path d="M 4 -2 H 28" stroke="${S}" stroke-width="3.6" stroke-linecap="round"/><path d="M 8 -16 L 26 -12" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` + lidah +
      `<path d="M -36 -20 Q -38 -12 -34 -8 Q -30 -12 -36 -20 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>` };
    E.EXPRESSIONS.sakit_lebay = { label: "Pura-pura sakit (sekarat)", renderFace: () => `<path d="M -26 -2 Q -16 3 -6 -2 M 6 -2 Q 16 3 26 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M -26 -14 L -8 -10 M 26 -14 L 8 -10" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` + lidah };
    // batuk lebay: mata terpejam rapat (> <), mulut bulat terbuka lebar
    E.EXPRESSIONS.batuk = { label: "Batuk lebay", renderFace: () => `<path d="M -26 -10 L -10 -3 L -26 4 M 26 -10 L 10 -3 L 26 4" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="0" cy="22" rx="10" ry="12" fill="#5a1a1a" stroke="${S}" stroke-width="3.5"/><path d="M -12 36 Q -16 42 -10 44 M 12 36 Q 16 42 10 44" stroke="#bfeeff" stroke-width="3" fill="none"/>` };
    // licik berbisik: alis miring, mata setengah tertutup melirik
    const mataLicik = (b) => `<path d="M -26 -4 Q -16 -9 -6 -4 Q -16 2 -26 -4 Z" fill="#fff" stroke="${S}" stroke-width="3"/><path d="M 6 -4 Q 16 -9 26 -4 Q 16 2 6 -4 Z" fill="#fff" stroke="${S}" stroke-width="3"/>${b ? "" : `<circle cx="-11" cy="-4" r="3" fill="${S}"/><circle cx="21" cy="-4" r="3" fill="${S}"/>`}<path d="M -28 -9 H -4 M 4 -9 H 28" stroke="${S}" stroke-width="3.6" stroke-linecap="round"/><path d="M -26 -18 L -8 -13 M 26 -20 L 8 -15" stroke="${S}" stroke-width="3.6" stroke-linecap="round"/>`;
    E.EXPRESSIONS.licik_bicara = { label: "Licik (bicara)", renderFace: (b) => mataLicik(b) + mulutKecil };
    E.EXPRESSIONS.licik = { label: "Licik", renderFace: (b) => mataLicik(b) + `<path d="M -10 16 Q 2 22 14 12" stroke="${S}" stroke-width="3.6" fill="none" stroke-linecap="round"/>` };
    // berbinar (mata besar berkilau, ngiler) — "makan gratis!"
    const bintang = (x, y, r) => `<path d="M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z" fill="#fff"/>`;
    const mataBinar = `<ellipse cx="-16" cy="-4" rx="13" ry="14" fill="#2a1a10" stroke="${S}" stroke-width="3"/><ellipse cx="16" cy="-4" rx="13" ry="14" fill="#2a1a10" stroke="${S}" stroke-width="3"/>${bintang(-12, -9, 6)}${bintang(20, -9, 6)}<circle cx="-20" cy="2" r="2.6" fill="#fff"/><circle cx="12" cy="2" r="2.6" fill="#fff"/><path d="M -28 -24 Q -16 -32 -6 -24 M 6 -24 Q 16 -32 28 -24" stroke="${S}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    E.EXPRESSIONS.berbinar = { label: "Berbinar (ngiler)", kepala: { sx: 1.03, sy: 1.06 }, renderFace: () => mataBinar + `<path d="M -14 14 Q 0 30 14 14 Z" fill="#7a1a1a" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/><path d="M 9 20 Q 12 30 9 34 Q 6 30 9 20 Z" fill="#9ae2ff" stroke="${S}" stroke-width="1.5"/>` };
    E.EXPRESSIONS.berbinar_bicara = { label: "Berbinar (bicara)", kepala: { sx: 1.03, sy: 1.06 }, renderFace: () => mataBinar + mulutKecil };
    // sedih lebay pura-pura (Mak Ijah berakting): alis naik ke tengah, mata terpejam berair
    const mataSedih = `<path d="M -26 -14 Q -18 -20 -8 -24 M 26 -14 Q 18 -20 8 -24" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M -25 -2 Q -16 4 -7 -2 M 7 -2 Q 16 4 25 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M -18 4 Q -21 12 -18 18 Q -15 12 -18 4 Z M 18 4 Q 15 12 18 18 Q 21 12 18 4 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>`;
    E.EXPRESSIONS.sedih_bicara = { label: "Sedih lebay (bicara)", renderFace: () => mataSedih + mulutKecil };
    // lirik ke kamera (tahu semuanya): satu alis naik, senyum miring
    E.EXPRESSIONS.lirik = { label: "Melirik tahu", renderFace: (b) => `<circle cx="-15" cy="-3" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="15" cy="-3" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="-14" cy="-1" r="${b ? 0 : 3.2}" fill="${S}"/><circle cx="16" cy="-1" r="${b ? 0 : 3.2}" fill="${S}"/>` +
      `<path d="M -26 -14 L -6 -12 M 6 -18 Q 16 -26 26 -18" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M -6 19 Q 6 21 14 13" stroke="${S}" stroke-width="3.6" fill="none" stroke-linecap="round"/>` };
    E.EXPRESSIONS.lirik_bicara = { label: "Melirik tahu (bicara)", renderFace: (b) => `<circle cx="-15" cy="-3" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="15" cy="-3" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="-14" cy="-1" r="${b ? 0 : 3.2}" fill="${S}"/><circle cx="16" cy="-1" r="${b ? 0 : 3.2}" fill="${S}"/><path d="M -26 -14 L -6 -12 M 6 -18 Q 16 -26 26 -18" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/>` + mulutKecil };
    // bengong: mata titik kecil, mulut "o" kecil
    E.EXPRESSIONS.bengong = { label: "Bengong", renderFace: (b) => `<circle cx="-15" cy="-2" r="${b ? 0.5 : 3.6}" fill="${S}"/><circle cx="15" cy="-2" r="${b ? 0.5 : 3.6}" fill="${S}"/><path d="M -24 -12 H -8 M 8 -12 H 24" stroke="${S}" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="20" rx="4" ry="5" fill="#5a1a1a" stroke="${S}" stroke-width="2.6"/>` };
    E.EXPRESSIONS.girang_bicara = { label: "Girang (bicara)", kepala: { sx: 1.02, sy: 1.05 }, renderFace: () => `<path d="M -26 0 Q -16 -14 -6 0" stroke="${S}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M 6 0 Q 16 -14 26 0" stroke="${S}" stroke-width="4.2" fill="none" stroke-linecap="round"/><ellipse cx="-27" cy="9" rx="7" ry="4" fill="#ff8aa0" opacity=".75"/><ellipse cx="27" cy="9" rx="7" ry="4" fill="#ff8aa0" opacity=".75"/>` + mulutKecil };
  }
  // POSE MEMEGANG CANGKUL (lesu): dua tangan di kanan badan, gagang miring ke bawah (cangkul 3D dipasang adegan lewat c.tangan())
  const lengan2 = (w, A, B) => { const f = (x) => x.toFixed(1); return `<path d="M ${f(-w / 2 + 4)} 18 Q ${f(A[0] - 18)} ${f((18 + A[1]) / 2 + 12)} ${f(A[0])} ${f(A[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
    `<path d="M ${f(w / 2 - 4)} 18 Q ${f(w / 2 + 14)} ${f((18 + B[1]) / 2)} ${f(B[0])} ${f(B[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
    `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="6.5" fill="#141414"/><circle cx="${f(B[0])}" cy="${f(B[1])}" r="6.5" fill="#141414"/>`; };
  if (E.ARM_POSES) {
    // TANGAN DI PERUT (berbaring santai / pura-pura sakit)
    E.ARM_POSES.tangan_perut = { label: "Tangan di perut", render: (w, t) => { const g = Math.sin(t * 1.6) * 1.2; return lengan2(w, [-w / 2 + 2, 40 + g], [w / 2 - 2, 40 + g]); } };
    E.ARM_POSES.pegang_cangkul = { label: "Memegang cangkul (lesu)", render: (w, t) => { const g = Math.sin(t * 2) * 1.2; return lengan2(w, [w / 2 + 4, 30 + g], [w / 2 + 12, 58 + g]); } };
    // MENCANGKUL: angkat ke atas kepala lalu hantam ke bawah (siklus 0.67 dtk)
    E.ARM_POSES.nyangkul = { label: "Mencangkul", render: (w, t) => { const u = (t * 1.5) % 1, k = u < 0.6 ? (u / 0.6) * (u / 0.6) * (3 - 2 * u / 0.6) : 1 - Math.min(1, (u - 0.6) / 0.12); const A = [w / 2 + 6 - 2 * k, 28 - 22 * k], B = [w / 2 + 14 - 6 * k, 58 - 92 * k]; return lengan2(w, A, B); } };
  }

  // ===== tambahan #9 CCTV Maling Mangga: Pak Darto berkumis noda mangga, Pak Darto piyama uang, ekspresi bicara marah/sombong/bingung, pose ngigau =====
  if (E.OUTFITS.pak_darto) {
    const PD = E.OUTFITS.pak_darto;
    const kumis = `<path d="M -18 12 Q -9 5 0 10 Q 9 5 18 12 Q 10 17 0 13 Q -10 17 -18 12 Z" fill="#1a1210" stroke="#141414" stroke-width="1.5"/><circle cx="-11" cy="12" r="2.6" fill="#ffc21a"/><circle cx="7" cy="13" r="2.2" fill="#ffc21a"/><circle cx="14" cy="11" r="1.6" fill="#ffc21a"/>`;
    const rambut = `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/>`;
    const kacaDahi = `<g transform="translate(2,-30) rotate(-8) scale(0.9)"><rect x="-36" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><rect x="6" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><path d="M -8 6 h14" stroke="${S}" stroke-width="3"/></g>`;
    E.OUTFITS.pak_darto_noda = Object.assign({}, PD, { label: "Pak Darto (noda mangga)", renderHeadGear: () => rambut + kacaDahi + kumis });
    E.OUTFITS.pak_darto_piyama = Object.assign({}, PD, { label: "Pak Darto (piyama uang)",
      renderHeadGear: () => rambut + kumis + `<path d="M -40 -26 Q -10 -70 34 -40 Q 50 -30 58 -6" fill="none" stroke="#3a8a5a" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="-2" r="7" fill="#fff" stroke="${S}" stroke-width="2"/>`,
      renderBody: (w, h, o) => { let uang = ""; for (let y = 8; y < h + 30; y += 18) for (let x = -w / 2 + 6; x < w / 2 - 6; x += 22) { const dx = ((y / 18) % 2) * 11; uang += `<rect x="${x + dx - 8}" y="${y - 5}" width="16" height="10" rx="1.5" fill="#7ad08a" stroke="#2a6a3a" stroke-width="1.2"/><text x="${x + dx}" y="${y + 3}" font-size="6" font-family="Arial Black" font-weight="900" fill="#1a4a2a" text-anchor="middle">Rp</text>`; }
        return `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 3} ${h + 30} L ${-o.waistWidth/2 - 3} ${h + 30} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#e8f6ea" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${uang}<path d="M -12 0 L 0 14 L 12 0" fill="none" stroke="${S}" stroke-width="2.5"/>`; } });
  }
  // ===== #10 Joni Nggak Bisa Berenang: Pak Darto bertelanjang dada (celana renang), versi basah tanpa kacamata =====
  if (E.OUTFITS.pak_darto) {
    const PD = E.OUTFITS.pak_darto;
    const badanRenang = (w, h, o) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2 + 4} 10 ${w/2 + 6} 26 Q ${w/2 + 10} ${h * 0.7} ${o.waistWidth/2 + 2} ${h + 2} L ${-o.waistWidth/2 - 2} ${h + 2} Q ${-w/2 - 10} ${h * 0.7} ${-w/2 - 6} 26 Q ${-w/2 - 4} 10 ${-w/2 + 5} 0 Z" fill="#B87850" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M -16 14 Q -8 20 -2 14 M 2 14 Q 8 20 16 14" stroke="#7a4a2a" stroke-width="2.5" fill="none"/><circle cx="0" cy="${h * 0.62}" r="2.6" fill="#7a4a2a"/><path d="M -8 26 l 2 4 M 0 28 l 1 4 M 8 26 l -1 4" stroke="#3a2a1a" stroke-width="1.6"/>` +
      `<rect x="${-o.waistWidth/2 - 3}" y="${h - 10}" width="${o.waistWidth + 6}" height="22" rx="4" fill="#e8201a" stroke="${S}" stroke-width="3"/><path d="M ${-o.waistWidth/2} ${h - 4} H ${o.waistWidth/2}" stroke="#fff" stroke-width="3"/>`;
    const rambut = `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/>`;
    const kumis = `<path d="M -18 12 Q -9 5 0 10 Q 9 5 18 12 Q 10 17 0 13 Q -10 17 -18 12 Z" fill="#1a1210" stroke="${S}" stroke-width="1.5"/>`;
    const kaca = `<g transform="translate(2,-30) rotate(-8) scale(0.9)"><rect x="-36" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><rect x="6" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><path d="M -8 6 h14" stroke="${S}" stroke-width="3"/></g>`;
    const tetes = `<path d="M -36 -18 Q -40 -8 -36 -4 Q -32 -8 -36 -18 Z M 38 -20 Q 34 -10 38 -6 Q 42 -10 38 -20 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>`;
    E.OUTFITS.pak_darto_renang = Object.assign({}, PD, { label: "Pak Darto (renang)", renderHeadGear: () => rambut + kaca + kumis, renderBody: badanRenang });
    E.OUTFITS.pak_darto_basah = Object.assign({}, PD, { label: "Pak Darto (basah)", renderHeadGear: () => `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/><path d="M -30 -12 Q -32 -2 -28 4 M 26 -14 Q 30 -4 26 2" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>` + kumis + tetes, renderBody: badanRenang });
  }
  // ===== #12 Mall: SATPAM (seragam biru tua, topi, HT di dada) =====
  E.OUTFITS.pak_satpam = { label: "Satpam", bodyWidth: 54, waistWidth: 50, bodyHeight: 66, legLength: 88, neck: 4, knee: [2, -2], shoe: "#141414", headFill: "#B88058", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -40 -20 Q 0 -60 40 -20 Z" fill="#1a2a5a" stroke="${S}" stroke-width="3.5"/><path d="M -46 -18 Q 0 -10 52 -18 L 54 -12 Q 0 -4 -46 -12 Z" fill="#141a33" stroke="${S}" stroke-width="3"/><circle cx="0" cy="-34" r="7" fill="#f2c230" stroke="${S}" stroke-width="2"/><path d="M -16 12 Q -8 8 0 11 Q 8 8 16 12" stroke="#1a1210" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 3} ${h + 6} L ${-o.waistWidth/2 - 3} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#24366e" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M -12 0 L 0 12 L 12 0" fill="#B88058" stroke="${S}" stroke-width="2.5"/><rect x="-22" y="18" width="14" height="8" rx="1" fill="#f2c230" stroke="${S}" stroke-width="1.5"/><text x="-15" y="24.5" font-size="5" font-family="Arial Black" font-weight="900" fill="#1a2a5a" text-anchor="middle">SATPAM</text>` +
      `<rect x="8" y="12" width="9" height="20" rx="2" fill="#2a2a2a" stroke="${S}" stroke-width="1.6"/><path d="M 14 12 V 4" stroke="#2a2a2a" stroke-width="2.5"/><rect x="${-o.waistWidth/2 - 3}" y="${h - 6}" width="${o.waistWidth + 6}" height="12" rx="2" fill="#141414" stroke="${S}" stroke-width="2.5"/><rect x="-6" y="${h - 5}" width="12" height="10" rx="1" fill="#c8c8d0" stroke="${S}" stroke-width="1.5"/>` };
  if (E.EXPRESSIONS) {
    const mk2 = `<path d="M -7 15 Q 0 18 7 15" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const pipiMerah = `<ellipse cx="-26" cy="9" rx="8" ry="4.5" fill="#ff6a7a" opacity=".8"/><ellipse cx="26" cy="9" rx="8" ry="4.5" fill="#ff6a7a" opacity=".8"/><path d="M -30 6 l 4 4 M -24 6 l 4 4 M 22 6 l 4 4 M 28 6 l 4 4" stroke="#d84a5a" stroke-width="1.6"/>`;
    const mataMalu = (b) => `<path d="M -24 -12 Q -16 -16 -8 -12 M 8 -12 Q 16 -16 24 -12" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-2" r="${b ? 0.5 : 4}" fill="${S}"/><circle cx="18" cy="-2" r="${b ? 0.5 : 4}" fill="${S}"/>`;
    E.EXPRESSIONS.malu = { label: "Malu (nyengir canggung)", renderFace: (b) => mataMalu(b) + pipiMerah + `<path d="M -14 17 Q -7 13 0 17 Q 7 21 14 15 L 12 20 Q 6 24 0 21 Q -7 18 -12 21 Z" fill="#fff" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/><path d="M -38 -22 Q -42 -12 -38 -8 Q -34 -12 -38 -22 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>` };
    E.EXPRESSIONS.malu_bicara = { label: "Malu (bicara)", renderFace: (b) => mataMalu(b) + pipiMerah + mk2 };
    E.EXPRESSIONS.senang = { label: "Senyum manis", renderFace: () => `<path d="M -24 -2 Q -16 -12 -8 -2 M 8 -2 Q 16 -12 24 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-26" cy="8" rx="7" ry="4" fill="#ff8aa0" opacity=".7"/><ellipse cx="26" cy="8" rx="7" ry="4" fill="#ff8aa0" opacity=".7"/><path d="M -10 15 Q 0 23 10 15" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` };
    E.EXPRESSIONS.marah_bicara = { label: "Marah (bicara)", kepala: { sx: 1.03, sy: 1.04 }, renderFace: (b) => `<path d="M -28 -20 L -8 -10 M 28 -20 L 8 -10" stroke="${S}" stroke-width="5" stroke-linecap="round"/><circle cx="-15" cy="-2" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="15" cy="-2" r="${b ? 1 : 7}" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="-14" cy="-1" r="${b ? 0 : 3}" fill="${S}"/><circle cx="14" cy="-1" r="${b ? 0 : 3}" fill="${S}"/><path d="M 22 -30 l 6 -6 M 26 -26 l 7 -3 M 24 -34 l 2 -7" stroke="#e8201a" stroke-width="3" stroke-linecap="round"/>` + mk2 };
    E.EXPRESSIONS.pede_bicara = { label: "Sombong (bicara)", renderFace: (b) => `<path d="M -26 -10 Q -16 -18 -6 -12 M 6 -12 Q 16 -18 26 -10" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M -25 -2 Q -16 -6 -7 -2 M 7 -2 Q 16 -6 25 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/>` + mk2 };
    E.EXPRESSIONS.bingung_bicara = { label: "Bingung (bicara)", renderFace: (b) => `<path d="M -26 -14 L -8 -12 M 8 -18 Q 16 -24 26 -16" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><circle cx="-15" cy="-2" r="${b ? 1 : 5}" fill="${S}"/><circle cx="15" cy="-2" r="${b ? 1 : 5}" fill="${S}"/>` + mk2 };
    E.EXPRESSIONS.ngigau = { label: "Ngigau (tidur sambil makan)", renderFace: () => `<path d="M -25 -2 Q -16 4 -7 -2 M 7 -2 Q 16 4 25 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="20" rx="9" ry="7" fill="#5a1a1a" stroke="${S}" stroke-width="3"/><circle cx="3" cy="19" r="4" fill="#ffc21a"/><path d="M 9 22 Q 13 30 10 34" stroke="#9ae2ff" stroke-width="3" fill="none"/>` };
    E.EXPRESSIONS.melongo = { label: "Melongo", kepala: { sx: 0.97, sy: 1.08 }, renderFace: (b) => `<circle cx="-15" cy="-4" r="${b ? 2 : 10}" fill="#fff" stroke="${S}" stroke-width="3.5"/><circle cx="15" cy="-4" r="${b ? 2 : 10}" fill="#fff" stroke="${S}" stroke-width="3.5"/><circle cx="-15" cy="-3" r="${b ? 0 : 2.4}" fill="${S}"/><circle cx="15" cy="-3" r="${b ? 0 : 2.4}" fill="${S}"/><ellipse cx="0" cy="26" rx="10" ry="15" fill="#5a1a1a" stroke="${S}" stroke-width="3.5"/>` };
  }
  if (E.ARM_POSES) {
    // NGIGAU: dua tangan lurus ke depan (setinggi bahu), sedikit melayang
    // POSE OTOT (double biceps): kedua lengan menekuk ke atas, kepalan di samping kepala
    // MINUM: tangan kanan mengangkat cangkir ke mulut (minum1 = setengah jalan)
    // k = window.MINUM_K (0 = cangkir di bawah, 1 = di mulut), diatur per tokoh sebelum update -> gerak halus
    const minumR = (w, t) => { const k0 = Math.max(0, Math.min(1, window.MINUM_K || 0)), k = k0 * k0 * (3 - 2 * k0), g = Math.sin(t * 3) * 2 * (1 - k); return lengan2(w, [-w / 2 - 8, 74], [w / 2 + 22 + (4 - w / 2 - 22) * k, 26 + g + (-6 - 26) * k]); };
    E.ARM_POSES.minum1 = { label: "Minum (angkat)", render: minumR };
    E.ARM_POSES.minum = { label: "Minum", render: minumR };
    E.ARM_POSES.pose_otot = { label: "Pose otot", render: (w, t) => { const g = Math.sin(t * 6) * 3; return lengan2(w, [-w / 2 - 20, -18 + g], [w / 2 + 20, -18 - g]); } };
    E.ARM_POSES.ngigau = { label: "Ngigau tangan lurus", render: (w, t) => { const g = Math.sin(t * 2) * 2; return lengan2(w, [-w / 2 - 10, 6 + g], [w / 2 + 10, 6 - g]); } };
  }
  if (E.PROPS) {
    E.PROPS.kentongan = () => `<rect x="-9" y="-34" width="18" height="44" rx="7" fill="#c8a058" stroke="${S}" stroke-width="2.8"/><rect x="-3" y="-24" width="6" height="22" rx="3" fill="#5a3a1a"/><path d="M -9 -20 H 9 M -9 0 H 9" stroke="#8a6a32" stroke-width="2"/>`;
  }
})();
