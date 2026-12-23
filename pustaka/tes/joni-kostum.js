// KOSTUM TOKOH TETAP SERI FIKSI TWIST LUCU: JONI & PAK DARTO (+ MC, peserta lomba). Dipakai ulang di cerita berikutnya.
// Rig 3D seri Kapal Bajak Laut. Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const kaos = (w, h, o, warna, isi) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 2} ${h + 4} L ${-o.waistWidth/2 - 2} ${h + 4} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi || ""}`;
  const celana = (h, o, warna) => `<rect x="${-o.waistWidth/2 - 2}" y="${h - 8}" width="${o.waistWidth + 4}" height="20" rx="3" fill="${warna}" stroke="${S}" stroke-width="3"/>`;
  const topi = (warna, logo) => `<path d="M -44 -14 C -42 -48, 42 -48, 44 -14 Z" fill="${warna}" stroke="${S}" stroke-width="4"/><path d="M 30 -16 Q 62 -18 70 -8 Q 50 -4 30 -10 Z" fill="${warna}" stroke="${S}" stroke-width="3.5"/>${logo ? `<circle cx="0" cy="-30" r="7" fill="#fff" stroke="${S}" stroke-width="2"/>` : ""}`;

  // JONI (30-an): kurus, sawo matang, singlet putih, celana pendek biru, topi pancing miring
  E.OUTFITS.joni = {
    label: "Joni", bodyWidth: 46, waistWidth: 40, bodyHeight: 60, legLength: 92, neck: 9, knee: [2, -2], shoe: "#2a8ad8", headFill: "#C89068", armOffset: { x: 3, y: 1 },
    renderHeadGear: () => `<g transform="rotate(-12)"><path d="M -60 -12 Q 0 -2 60 -12 L 50 -22 Q 0 -14 -50 -22 Z" fill="#8aa04a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M -38 -20 C -38 -58, 38 -58, 38 -20 Z" fill="#9ab45a" stroke="${S}" stroke-width="4"/><path d="M -37 -26 Q 0 -32 37 -26" stroke="#5a6a2a" stroke-width="5" fill="none"/><path d="M 22 -34 l 10 -6 l -2 10 z" fill="#f5c518" stroke="${S}" stroke-width="2"/></g>`,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 4} 2 Q ${-w/2} 6 ${-w/2} 14 L ${-o.waistWidth/2 - 2} ${h + 4} L ${o.waistWidth/2 + 2} ${h + 4} L ${w/2} 14 Q ${w/2} 6 ${w/2 - 4} 2 Z" fill="#C89068" stroke="${S}" stroke-width="4"/>` +
      `<path d="M -14 0 L -12 10 Q 0 18 12 10 L 14 0 L ${w/2 - 6} 6 Q ${w/2 - 10} 26 ${o.waistWidth/2} ${h + 4} L ${-o.waistWidth/2} ${h + 4} Q ${-w/2 + 10} 26 ${-w/2 + 6} 6 Z" fill="#f4f4ee" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` + celana(h, o, "#2a6ab8"),
  };
  // PAK DARTO (50-an): gendut, kacamata hitam, kemeja bunga merah, kalung emas, tusuk gigi
  E.OUTFITS.pak_darto = {
    label: "Pak Darto", bodyWidth: 72, waistWidth: 76, bodyHeight: 70, legLength: 78, neck: 2, knee: [2, -2], shoe: "#3a2a1a", headFill: "#B87850", armOffset: { x: 6, y: 2 },
    renderHeadGear: () => `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/><path d="M -36 -38 Q 0 -54 36 -38" stroke="#4a4a4a" stroke-width="3" fill="none"/>` +
      `<rect x="-38" y="-8" width="32" height="20" rx="7" fill="#101010" stroke="${S}" stroke-width="3"/><rect x="6" y="-8" width="32" height="20" rx="7" fill="#101010" stroke="${S}" stroke-width="3"/><path d="M -6 0 h12 M -38 -2 L -46 -6 M 38 -2 L 46 -6" stroke="${S}" stroke-width="3"/><path d="M -32 -4 l 8 0" stroke="#fff" stroke-width="2.5" opacity=".7"/><path d="M 12 -4 l 8 0" stroke="#fff" stroke-width="2.5" opacity=".7"/>` +
      `<path d="M 14 24 L 36 18" stroke="#e8d8a8" stroke-width="3" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => { let bunga = ""; [[-22, 14], [18, 22], [-6, 38], [24, 50], [-26, 52], [6, 62]].forEach(([x, y]) => { bunga += `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5" rx="3.6" ry="5.5" fill="#ffe14a" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#ff8a1a"/></g>`; });
      return kaos(w, h, o, "#d83a2a", `<path d="M -14 0 L 0 18 L 14 0" fill="#B87850" stroke="${S}" stroke-width="2.5"/>${bunga}<path d="M -15 2 Q 0 30 15 2" stroke="#f2c230" stroke-width="5" fill="none"/><circle cx="0" cy="18" r="5" fill="#f2c230" stroke="${S}" stroke-width="1.5"/>`) + celana(h, o, "#f2ead8"); },
  };
  // MC LOMBA: topi merah, kaos kuning panitia
  E.OUTFITS.mc_lomba = {
    label: "MC", bodyWidth: 52, waistWidth: 46, bodyHeight: 64, legLength: 88, neck: 7, knee: [2, -2], shoe: "#1a1a1a", headFill: "#B88058", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => topi("#e83a3a", true),
    renderBody: (w, h, o) => kaos(w, h, o, "#ffd21a", `<text x="0" y="34" font-size="12" font-family="Arial Black" font-weight="900" fill="#c01818" text-anchor="middle">PANITIA</text>`) + celana(h, o, "#3a3a4a"),
  };
  const peserta = (topiW, kaosW, celanaW, kulit) => ({
    label: "Peserta", bodyWidth: 50, waistWidth: 44, bodyHeight: 62, legLength: 88, neck: 7, knee: [2, -2], shoe: "#5a3a2a", headFill: kulit, armOffset: { x: 4, y: 1 },
    renderHeadGear: () => topi(topiW, false), renderBody: (w, h, o) => kaos(w, h, o, kaosW, "") + celana(h, o, celanaW),
  });
  E.OUTFITS.peserta_a = peserta("#2a8ad8", "#3ac06a", "#2a2a3a", "#C89068");
  E.OUTFITS.peserta_b = peserta("#f28c38", "#7a5ad8", "#4a3a2a", "#B88058");
  E.OUTFITS.peserta_c = peserta("#3ac0b0", "#ff6a8a", "#2a3a5a", "#D8A078");
  // POSE MENDAYUNG: dua tangan memegang dayung, mengayuh maju-mundur (kecepatan dari window.__kecepatanDayung)
  if (E.ARM_POSES) E.ARM_POSES.mendayung = { label: "Mendayung", halus: true, propTinggi: 290, render: (w, t) => {
    const f = (x) => x.toFixed(1), a = t * (window.__kecepatanDayung || 8), th = (24 + 9 * Math.sin(a)) * Math.PI / 180;
    const dx = Math.sin(th), dy = Math.cos(th), B = [w / 2 + 2 + 7 * Math.cos(a), -4 + 12 * Math.sin(a)];
    const at = (k) => [B[0] + dx * k, B[1] + dy * k], U = at(10), L = at(50), ujung = at(196), daun = at(178);
    const sL = [-w / 2 + 4, 18], sR = [w / 2 - 4, 18];
    const tongkat = `<line x1="${f(B[0])}" y1="${f(B[1])}" x2="${f(ujung[0])}" y2="${f(ujung[1])}" stroke="#141414" stroke-width="8" stroke-linecap="round"/><line x1="${f(B[0])}" y1="${f(B[1])}" x2="${f(ujung[0])}" y2="${f(ujung[1])}" stroke="#a8784a" stroke-width="4.5" stroke-linecap="round"/>` +
      `<ellipse cx="${f(daun[0])}" cy="${f(daun[1])}" rx="8" ry="20" fill="#a8784a" stroke="#141414" stroke-width="3" transform="rotate(${f(-th * 180 / Math.PI)} ${f(daun[0])} ${f(daun[1])})"/>`;
    const lengan = (s, h, k) => `<path d="M ${f(s[0])} ${f(s[1])} Q ${f((s[0] + h[0]) / 2 + k)} ${f((s[1] + h[1]) / 2 + 10)} ${f(h[0])} ${f(h[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
    const tangan = (h) => `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="6.5" fill="#141414"/>`;
    return tongkat + lengan(sL, U, -6) + lengan(sR, L, 8) + tangan(U) + tangan(L);
  } };
  // PAK DARTO PANIK: kacamata melorot miring ke hidung (mata kelihatan), rambut basah menetes
  E.OUTFITS.pak_darto_panik = Object.assign({}, E.OUTFITS.pak_darto, { label: "Pak Darto (panik)",
    renderHeadGear: () => `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/><path d="M -30 -12 Q -32 -2 -28 4 M 26 -14 Q 30 -4 26 2" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<g transform="translate(2,-26) rotate(-12) scale(0.9)"><rect x="-36" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><rect x="6" y="0" width="28" height="15" rx="6" fill="#101010" stroke="${S}" stroke-width="3"/><path d="M -8 6 h14 M 34 4 L 44 0" stroke="${S}" stroke-width="3"/></g>` +
      `<path d="M -36 -18 Q -40 -8 -36 -4 Q -32 -8 -36 -18 Z M 38 -20 Q 34 -10 38 -6 Q 42 -10 38 -20 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>` });
  // PAK DARTO BANGKRUT: kacamata hitam tetap dipakai tapi miring & satu lensa retak, keringat menetes
  E.OUTFITS.pak_darto_bangkrut = Object.assign({}, E.OUTFITS.pak_darto, { label: "Pak Darto (bangkrut)",
    renderHeadGear: () => `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 C 30 -30, -30 -30, -44 -10 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/><path d="M -30 -12 Q -32 -2 -28 4 M 26 -14 Q 30 -4 26 2" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<g transform="translate(0,-1) rotate(-6)"><rect x="-38" y="-8" width="32" height="20" rx="7" fill="#101010" stroke="${S}" stroke-width="3"/><rect x="6" y="-8" width="32" height="20" rx="7" fill="#101010" stroke="${S}" stroke-width="3"/><path d="M -6 0 h12 M -38 -2 L -46 -6 M 38 -2 L 46 -6" stroke="${S}" stroke-width="3"/>` +
      `<path d="M -32 -5 L -26 1 L -29 5 M -26 1 L -16 -2" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M 10 -4 L 16 -6" stroke="#ffffff" stroke-width="2.5" opacity=".6"/></g>` +
      `<path d="M -36 -18 Q -40 -8 -36 -4 Q -32 -8 -36 -18 Z M 38 -20 Q 34 -10 38 -6 Q 42 -10 38 -20 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>` });
  // PAK DARTO BOTAK: wig klimisnya copot -> kepala botak mengkilap, tinggal sejumput rambut di samping
  E.OUTFITS.pak_darto_botak = Object.assign({}, E.OUTFITS.pak_darto, { label: "Pak Darto (botak)",
    renderHeadGear: () => `<ellipse cx="-14" cy="-30" rx="16" ry="8" fill="#ffffff" opacity=".75" transform="rotate(-20 -14 -30)"/><ellipse cx="8" cy="-36" rx="5" ry="3" fill="#ffffff" opacity=".6"/>` +
      `<path d="M -44 -2 Q -48 -14 -40 -20 M -42 4 Q -50 -6 -44 -12 M 44 -2 Q 48 -14 40 -20 M 42 4 Q 50 -6 44 -12" stroke="#1a1a1a" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<path d="M 30 -30 Q 26 -20 30 -16 Q 34 -20 30 -30 Z" fill="#6ac8f0" stroke="${S}" stroke-width="1.5"/>` });
  // MAK IJAH (istri Joni): gendut, ceria, jilbab instan, daster bunga-bunga
  E.OUTFITS.mak_ijah = {
    label: "Mak Ijah", bodyWidth: 74, waistWidth: 80, bodyHeight: 72, legLength: 74, neck: 2, knee: [2, -2], shoe: "#c84a6a", headFill: "#C89068", armOffset: { x: 6, y: 2 },
    renderHairBack: () => `<path d="M -50 -6 C -54 -58, 54 -58, 50 -6 L 54 40 Q 0 62 -54 40 Z" fill="#e85a8a" stroke="${S}" stroke-width="4"/>`,
    renderHeadGear: () => `<path fill-rule="evenodd" d="M -54 2 C -56 -64, 56 -64, 54 2 L 58 46 Q 0 70 -58 46 Z M -33 6 A 33 34 0 1 0 33 6 A 33 34 0 1 0 -33 6 Z" fill="#e85a8a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M -30 -32 Q 0 -48 30 -32" stroke="#ffb0c8" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-40" cy="30" r="4" fill="#ffd21a" stroke="${S}" stroke-width="1.5"/>`,
    renderBody: (w, h, o) => { let bunga = ""; [[-24, 16], [16, 10], [-6, 36], [26, 44], [-28, 62], [8, 70], [-14, 92], [22, 96]].forEach(([x, y]) => { bunga += `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-4.5" rx="3.2" ry="5" fill="#fff4a0" transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#ff8a3a"/></g>`; });
      return `<path d="M ${-w/2 + 6} 0 L ${w/2 - 6} 0 Q ${w/2} 4 ${w/2} 14 L ${o.waistWidth/2 + 12} ${h + 34} Q 0 ${h + 40} ${-o.waistWidth/2 - 12} ${h + 34} L ${-w/2} 14 Q ${-w/2} 4 ${-w/2 + 6} 0 Z" fill="#7a5ad8" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${bunga}`; },
  };
  // warga ibu berjilbab (varian warna dari Mak Ijah) + anak kecil
  const ibuJilbab = (jilbab, daster) => Object.assign({}, E.OUTFITS.mak_ijah, { label: "Ibu", bodyWidth: 60, waistWidth: 62, renderHairBack: () => E.OUTFITS.mak_ijah.renderHairBack().split("#e85a8a").join(jilbab), renderHeadGear: () => E.OUTFITS.mak_ijah.renderHeadGear().split("#e85a8a").join(jilbab), renderBody: (w, h, o) => E.OUTFITS.mak_ijah.renderBody(w, h, o).split("#7a5ad8").join(daster) });
  E.OUTFITS.ibu_jilbab_a = ibuJilbab("#3ab0a0", "#e8a03a"); E.OUTFITS.ibu_jilbab_b = ibuJilbab("#5a7ae8", "#3aa86a");
  // ekspresi seri Joni: mata "Rp", tidur mendengkur, mengendus
  if (E.EXPRESSIONS) {
    const rp = (x) => `<text x="${x}" y="4" font-family="Arial Black, Arial" font-weight="900" font-size="15" fill="#1aa04a" stroke="#ffffff" stroke-width="0.8" text-anchor="middle">Rp</text>`;
    E.EXPRESSIONS.mata_rp = { kepala: { sx: 1.02, sy: 1.08 }, label: "Mata Rp", renderFace: () => `<ellipse cx="-16" cy="-3" rx="13" ry="12" fill="#fff" stroke="${S}" stroke-width="3"/><ellipse cx="16" cy="-3" rx="13" ry="12" fill="#fff" stroke="${S}" stroke-width="3"/>${rp(-16)}${rp(16)}<path d="M -11 15 Q 0 26 11 15 Z" fill="#7a1a1a" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` };
    E.EXPRESSIONS.mata_x = { label: "Mata X", renderFace: () => `<path d="M -24 -10 L -8 6 M -8 -10 L -24 6 M 8 -10 L 24 6 M 24 -10 L 8 6" stroke="${S}" stroke-width="4.5" stroke-linecap="round"/><path d="M -10 22 Q 0 14 10 22" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M 6 24 Q 9 34 4 36" stroke="#e86a7a" stroke-width="4" fill="none" stroke-linecap="round"/>` };
    E.EXPRESSIONS.nangis = { label: "Menangis lebay", renderFace: () => `<path d="M -26 -2 Q -16 -12 -6 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M 6 -2 Q 16 -12 26 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M -22 -16 L -8 -10 M 22 -16 L 8 -10" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M -14 12 Q 0 6 14 12 Q 12 32 0 34 Q -12 32 -14 12 Z" fill="#7a1a1a" stroke="${S}" stroke-width="3.5"/><path d="M -20 0 Q -24 20 -20 40 M 20 0 Q 24 20 20 40" stroke="#6ac8f0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>` };
    // ekspresi KHUSUS BICARA (lip-sync): mulut bawaan kecil di y~15 supaya tertutup penuh oleh mulut bicara (tidak dobel)
    const mulutKecil = `<path d="M -7 15 Q 0 18 7 15" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const alisPanik = `<path d="M -28 -16 Q -20 -28 -8 -22 M 28 -16 Q 20 -28 8 -22" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const mataPanik = (b) => `<circle cx="-15" cy="-4" r="${b ? 2 : 10.5}" fill="#fff" stroke="${S}" stroke-width="3.5"/><circle cx="15" cy="-4" r="${b ? 2 : 10.5}" fill="#fff" stroke="${S}" stroke-width="3.5"/><circle cx="-14" cy="-3" r="${b ? 0 : 2.4}" fill="${S}"/><circle cx="14" cy="-3" r="${b ? 0 : 2.4}" fill="${S}"/>`;
    E.EXPRESSIONS.panik = { label: "Panik", kepala: { sx: 0.96, sy: 1.1 }, renderFace: (b) => alisPanik + mataPanik(b) + `<path d="M -16 20 Q -12 14 -8 20 Q -4 26 0 20 Q 4 14 8 20 Q 12 26 16 20" stroke="${S}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` };
    E.EXPRESSIONS.panik_bicara = { label: "Panik (bicara)", kepala: { sx: 0.96, sy: 1.1 }, renderFace: (b) => alisPanik + mataPanik(b) + `<path d="M -9 15 Q -6 12 -3 15 Q 0 18 3 15 Q 6 12 9 15" stroke="${S}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` };
    E.EXPRESSIONS.senang_bicara = { label: "Senang (bicara)", renderFace: () => `<path d="M -24 -2 Q -16 -12 -8 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M 8 -2 Q 16 -12 24 -2" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-26" cy="8" rx="7" ry="4" fill="#ff8aa0" opacity=".7"/><ellipse cx="26" cy="8" rx="7" ry="4" fill="#ff8aa0" opacity=".7"/>` + mulutKecil };
    E.EXPRESSIONS.datar_bicara = { label: "Datar (bicara)", renderFace: (b) => `<path d="M -25 -4 H -7 M 7 -4 H 25" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle cx="-16" cy="0" r="${b ? 0 : 4}" fill="${S}"/><circle cx="16" cy="0" r="${b ? 0 : 4}" fill="${S}"/>` + mulutKecil };
    E.EXPRESSIONS.tidur = { label: "Tidur", renderFace: () => `<path d="M -24 -2 Q -16 4 -8 -2" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M 8 -2 Q 16 4 24 -2" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><ellipse cx="2" cy="20" rx="6" ry="7" fill="#5a1a1a" stroke="${S}" stroke-width="3"/>` };
    E.EXPRESSIONS.endus = { label: "Mengendus", renderFace: () => `<path d="M -24 -2 Q -16 -6 -8 -2" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M 8 -2 Q 16 -6 24 -2" stroke="${S}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M -6 10 Q 0 4 6 10" stroke="${S}" stroke-width="3" fill="none"/><path d="M -10 22 Q 0 18 10 22" stroke="${S}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` };
  }
  // POSE MENARIK TALI DI BAHU: kedua tangan menggenggam tali di atas bahu kanan, badan condong
  if (E.ARM_POSES) E.ARM_POSES.tarik_tali = { label: "Menarik tali di bahu", render: (w, t) => {
    const f = (x) => x.toFixed(1), g = Math.sin(t * 7) * 2, A = [w / 2 - 2, -4 + g], B = [w / 2 + 8, 6 + g];
    return `<path d="M ${f(-w / 2 + 4)} 18 Q ${f(0)} ${f(14)} ${f(A[0])} ${f(A[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
      `<path d="M ${f(w / 2 - 4)} 18 Q ${f(w / 2 + 12)} ${f(20)} ${f(B[0])} ${f(B[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
      `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="6.5" fill="#141414"/><circle cx="${f(B[0])}" cy="${f(B[1])}" r="6.5" fill="#141414"/>`;
  } };
  // POSE MEMANCING: dua tangan menggenggam gagang joran di depan perut-dada (joran 3D digambar adegan), menyentak-nyentak
  if (E.ARM_POSES) E.ARM_POSES.mancing = { label: "Memancing (menarik joran)", render: (w, t) => {
    const f = (x) => x.toFixed(1), g = Math.max(0, Math.sin(t * 9)) * 5, A = [w / 2 + 6, 34 - g], B = [w / 2 + 16, 16 - g];
    return `<path d="M ${f(-w / 2 + 4)} 18 Q ${f(4)} ${f(40)} ${f(A[0])} ${f(A[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
      `<path d="M ${f(w / 2 - 4)} 18 Q ${f(w / 2 + 16)} ${f(30)} ${f(B[0])} ${f(B[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
      `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="6.5" fill="#141414"/><circle cx="${f(B[0])}" cy="${f(B[1])}" r="6.5" fill="#141414"/>`;
  } };
  // POSE DUA JARI: tangan kanan terangkat menunjukkan dua jari (lima puluh juta)
  if (E.ARM_POSES) E.ARM_POSES.dua_jari = { label: "Dua jari", render: (w, t) => {
    const f = (x) => x.toFixed(1), g = Math.sin(t * 3) * 1.5, H = [w / 2 + 10, -14 + g];
    return `<path d="M ${f(-w / 2 + 4)} 18 Q ${f(-w / 2 - 6)} 34 ${f(-w / 2 - 2)} 50" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="${f(-w / 2 - 2)}" cy="50" r="6.5" fill="#141414"/>` +
      `<path d="M ${f(w / 2 - 4)} 18 Q ${f(w / 2 + 14)} ${f(8)} ${f(H[0])} ${f(H[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="${f(H[0])}" cy="${f(H[1])}" r="6.5" fill="#141414"/>` +
      `<path d="M ${f(H[0] - 3)} ${f(H[1] - 4)} L ${f(H[0] - 7)} ${f(H[1] - 20)} M ${f(H[0] + 3)} ${f(H[1] - 4)} L ${f(H[0] + 8)} ${f(H[1] - 19)}" stroke="#141414" stroke-width="4.2" stroke-linecap="round"/>`;
  } };
  // POSE TELEPON: tangan kanan menempelkan HP ke telinga, tangan kiri bebas
  if (E.ARM_POSES) E.ARM_POSES.telpon = { label: "Telepon di telinga", render: (w, t, swing) => {
    const f = (x) => x.toFixed(1), H = [w / 2 + 17, -22], L = [-w / 2 - 4 + (swing || 0), 48];
    return `<path d="M ${f(-w / 2 + 4)} 18 Q ${f(-w / 2 - 6)} 34 ${f(L[0])} ${f(L[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="${f(L[0])}" cy="${f(L[1])}" r="6.5" fill="#141414"/>` +
      `<path d="M ${f(w / 2 - 4)} 18 Q ${f(w / 2 + 30)} 8 ${f(H[0])} ${f(H[1])}" stroke="#141414" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
      `<rect x="${f(H[0] - 8)}" y="${f(H[1] - 22)}" width="14" height="26" rx="3" fill="#1a1a1a" stroke="#141414" stroke-width="2"/><rect x="${f(H[0] - 6)}" y="${f(H[1] - 19)}" width="10" height="18" rx="1" fill="#6ec6f0"/><circle cx="${f(H[0])}" cy="${f(H[1])}" r="6.5" fill="#141414"/>`;
  } };
  if (E.PROPS) {
    E.PROPS.hp = () => `<rect x="-9" y="-30" width="18" height="32" rx="4" fill="#1a1a1a" stroke="${S}" stroke-width="2.5"/><rect x="-6" y="-26" width="12" height="22" rx="1.5" fill="#6ec6f0"/>`;
    E.PROPS.mikrofon = () => `<rect x="-3.5" y="-14" width="7" height="22" rx="3" fill="#2a2a2a" stroke="${S}" stroke-width="2"/><circle cx="0" cy="-20" r="8" fill="#9a9aa0" stroke="${S}" stroke-width="2.5"/>`;
    E.PROPS.dompet_kosong = () => `<g transform="rotate(180)"><rect x="-16" y="-14" width="32" height="22" rx="4" fill="#7a4a2a" stroke="${S}" stroke-width="2.6"/><path d="M -16 -4 H 16" stroke="${S}" stroke-width="2"/></g>`;
    E.PROPS.ikan_kecil = () => `<path d="M -10 -6 Q 0 -14 10 -6 Q 0 2 -10 -6 Z" fill="#9ab8c8" stroke="${S}" stroke-width="2"/><path d="M -10 -6 L -16 -11 L -16 -1 Z" fill="#9ab8c8" stroke="${S}" stroke-width="2"/><circle cx="5" cy="-7" r="1.6" fill="${S}"/>`;
    E.PROPS.sumbat = () => `<path d="M -6 -16 L 6 -16 L 4 -2 L -4 -2 Z" fill="#a8783e" stroke="${S}" stroke-width="2.2"/>`;
    E.PROPS.spidol = () => `<rect x="-3" y="-26" width="6" height="24" rx="2" fill="#1a1a1a" stroke="${S}" stroke-width="1.6"/><rect x="-3" y="-30" width="6" height="5" fill="#c01818"/>`;
    E.PROPS.sendok_sayur = () => `<rect x="-3" y="-44" width="6" height="40" rx="3" fill="#c8c8d0" stroke="${S}" stroke-width="2.2"/><ellipse cx="0" cy="-48" rx="13" ry="9" fill="#d8d8e0" stroke="${S}" stroke-width="2.6"/>`;
    E.PROPS.piring_kosong = () => `<ellipse cx="0" cy="-8" rx="24" ry="8" fill="#f6f6f2" stroke="${S}" stroke-width="2.6"/><ellipse cx="0" cy="-9" rx="15" ry="4.5" fill="none" stroke="#c8c8c8" stroke-width="2"/>`;
    E.PROPS.sendok_makan = () => `<rect x="-2" y="-26" width="4" height="24" rx="2" fill="#c8c8d0" stroke="${S}" stroke-width="1.6"/><ellipse cx="0" cy="-29" rx="6" ry="4.5" fill="#d8d8e0" stroke="${S}" stroke-width="1.8"/>`;
    E.PROPS.dayung = E.PROPS.dayung || (() => `<rect x="-2.5" y="-60" width="5" height="72" rx="2" fill="#8a6a42" stroke="${S}" stroke-width="2"/><path d="M -9 12 Q 0 34 9 12 Z" fill="#8a6a42" stroke="${S}" stroke-width="2.2"/>`);
  }
})();
