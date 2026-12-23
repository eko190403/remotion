// KOSTUM KARAKTER PULAU RUN (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const badan = (w, h, o, warna, isi, panjang) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 4} ${h + (panjang || 6)} L ${-o.waistWidth/2 - 4} ${h + (panjang || 6)} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const kancing = (ys, x, warna) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="3" fill="${warna}" stroke="${S}" stroke-width="1.4"/>`).join("");
  const ruff = (w) => `<path d="M ${-w/2 + 4} 2 Q 0 18 ${w/2 - 4} 2 Q 0 -8 ${-w/2 + 4} 2 Z" fill="#FAFAF5" stroke="${S}" stroke-width="2.5"/>${[-18, -9, 0, 9, 18].map((x) => `<path d="M ${x} 1 Q ${x + 2} 8 ${x} 12" stroke="#8a8a80" stroke-width="1.5" fill="none"/>`).join("")}`;
  // motif baju cele (kotak-kotak merah-putih khas Maluku)
  const cele = (w, h, o, warna) => { let s = ""; for (let y = 4; y < h; y += 10) s += `<path d="M ${-w/2 + 4} ${y} H ${w/2 - 4}" stroke="${warna}" stroke-width="4" opacity=".85"/>`; for (let x = -w/2 + 8; x < w/2; x += 10) s += `<path d="M ${x} 2 V ${h + 4}" stroke="${warna}" stroke-width="4" opacity=".85"/>`; return s; };
  const lenso = (warna) => `<path d="M -46 -8 C -46 -46, 46 -46, 46 -8 C 34 -22, -34 -22, -46 -8 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M 40 -16 L 56 -10 L 46 2 Z" fill="${warna}" stroke="${S}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const sarung = (w, h, o, warna, garisW) => `<path d="M ${-o.waistWidth/2 - 2} ${h - 8} L ${o.waistWidth/2 + 2} ${h - 8} L ${o.waistWidth/2 + 8} ${h + 40} L ${-o.waistWidth/2 - 8} ${h + 40} Z" fill="${warna}" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>${[h + 6, h + 18, h + 30].map((y) => `<path d="M ${-o.waistWidth/2 - 4} ${y} H ${o.waistWidth/2 + 4}" stroke="${garisW}" stroke-width="3"/>`).join("")}`;

  // NATHANIEL COURTHOPE: kerah ruff, topi lebar, doublet hijau tua, janggut pendek
  E.OUTFITS.courthope = {
    label: "Nathaniel Courthope", bodyWidth: 60, waistWidth: 52, bodyHeight: 70, legLength: 90, neck: 6, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -62 -14 Q 0 -36 62 -14 Q 40 -6 0 -8 Q -40 -6 -62 -14 Z" fill="#2a2420" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -32 -16 C -34 -58, 34 -58, 32 -16 Z" fill="#2a2420" stroke="${S}" stroke-width="3.5"/>
      <rect x="-32" y="-24" width="64" height="6" fill="#8a6a2a"/>
      <path d="M -8 26 Q 0 40 8 26 Q 0 32 -8 26 Z" fill="#6b4a2a" stroke="${S}" stroke-width="2"/>
      <path d="M -2 12 Q -12 8 -18 14 M 2 12 Q 12 8 18 14" stroke="#6b4a2a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, "#2e4a32", `
      ${kancing([16, 28, 40, 52], 0, "#c9a227")}
      <path d="M ${-w/2 + 4} 14 L ${w/2 - 4} 14" stroke="#1e3022" stroke-width="2"/>
      <rect x="${-o.waistWidth/2 - 2}" y="${h - 6}" width="${o.waistWidth + 4}" height="8" rx="2" fill="#5a3a22" stroke="${S}" stroke-width="2.5"/>
      ${ruff(w)}`, 8),
  };
  // WARGA PULAU RUN abad ke-17 (baju cele, lenso, sarung)
  const warga = (baju, motif, lensoW, sarungW, garisS, kulit, janggut) => ({
    label: "Warga Pulau Run", bodyWidth: 56, waistWidth: 48, bodyHeight: 64, legLength: 88, neck: 8, knee: [2, -2],
    shoe: "#5a3a22", headFill: kulit, armOffset: { x: 4, y: 1 },
    renderHeadGear: () => lenso(lensoW) + (janggut ? `<path d="M -26 18 Q 0 52 26 18 Q 12 30 0 28 Q -12 30 -26 18 Z" fill="#e8e4da" stroke="${S}" stroke-width="2.5"/>` : `<path d="M -2 13 Q -12 10 -18 15 M 2 13 Q 12 10 18 15" stroke="#2a1e16" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
    renderBody: (w, h, o) => badan(w, h, o, baju, (motif ? cele(w, h, o, motif) : "") + `<path d="M -8 0 L 0 12 L 8 0" fill="none" stroke="${S}" stroke-width="2.5"/>` + sarung(w, h, o, sarungW, garisS)),
  });
  E.OUTFITS.warga_run_a = warga("#f2ece0", "#c0161a", "#c0161a", "#3a2a2a", "#c9a227", "#E8C8A6");
  E.OUTFITS.warga_run_b = warga("#f2ece0", null, "#6b4a2a", "#7a2a1a", "#f2ece0", "#D9B48C");
  E.OUTFITS.warga_run_d = warga("#e8e0cc", null, "#f2ece0", "#2a3a4a", "#c9a227", "#D9B48C", true);
  // perempuan: kebaya putih + kain cele merah, sanggul
  E.OUTFITS.warga_run_c = {
    label: "Warga perempuan Pulau Run", bodyWidth: 50, waistWidth: 42, bodyHeight: 62, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#5a3a22", headFill: "#E8C8A6", armOffset: { x: 4, y: 1 },
    renderHairBack: () => `<path d="M -46 -4 C -50 -40, -24 -54, 0 -54 C 24 -54, 50 -40, 46 -4 L 44 16 L -44 16 Z" fill="#1a1210" stroke="${S}" stroke-width="4"/>`,
    renderHeadGear: () => `<path d="M -45 -2 C -46 -38, -20 -50, 0 -50 C 22 -50, 46 -38, 45 -2 C 38 -22, 22 -30, 0 -30 C -20 -30, -38 -22, -45 -2 Z" fill="#1a1210" stroke="${S}" stroke-width="4"/><ellipse cx="0" cy="-56" rx="20" ry="13" fill="#1a1210" stroke="${S}" stroke-width="3.5"/><circle cx="16" cy="-60" r="5" fill="#f2c040" stroke="${S}" stroke-width="2"/>`,
    renderBody: (w, h, o) => badan(w, h, o, "#f6f2e8", `<path d="M -10 0 L 0 26 L 10 0" fill="none" stroke="${S}" stroke-width="2.5"/>${kancing([30, 42], 0, "#c9a227")}` + sarung(w, h, o, "#b81c1c", "#f2ece0")),
  };
  // PELAUT INGGRIS
  E.OUTFITS.pelaut_inggris = {
    label: "Pelaut Inggris", bodyWidth: 56, waistWidth: 50, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -42 -16 Q -12 -54 38 -30 Q 46 -18 36 -14 Q 0 -22 -42 -14 Z" fill="#2a3a5a" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, "#d8cdb0", `<path d="M ${-w/2 + 6} 2 L -9 3 L -12 ${h + 5} L ${-o.waistWidth/2 + 2} ${h + 5} Z M ${w/2 - 6} 2 L 9 3 L 12 ${h + 5} L ${o.waistWidth/2 - 2} ${h + 5} Z" fill="#5a3a22" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>`),
  };
  // DIPLOMAT INGGRIS & BELANDA (Breda 1667)
  const wig = (warna) => `<path d="M -46 -2 C -50 -50, 50 -50, 46 -2 C 40 -24, -40 -24, -46 -2 Z" fill="${warna}" stroke="${S}" stroke-width="4"/>${[-1, 1].map((s) => [0, 1, 2].map((k) => `<ellipse cx="${s * (48 + k * 2)}" cy="${-2 + k * 16}" rx="12" ry="9" fill="${warna}" stroke="${S}" stroke-width="3"/>`).join("")).join("")}`;
  E.OUTFITS.diplomat_inggris = {
    label: "Diplomat Inggris", bodyWidth: 64, waistWidth: 58, bodyHeight: 72, legLength: 86, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => wig("#6a4a2e"),
    renderBody: (w, h, o) => badan(w, h, o, "#9a1e22", `<path d="M -8 0 Q 0 10 8 0 L 4 22 L -4 22 Z" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/>${kancing([28, 40, 52], -10, "#d4a52a")}${kancing([28, 40, 52], 10, "#d4a52a")}`, 22),
  };
  E.OUTFITS.diplomat_belanda = {
    label: "Diplomat Belanda", bodyWidth: 64, waistWidth: 58, bodyHeight: 72, legLength: 86, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => `<path d="M -46 -2 C -48 -40, 48 -40, 46 -2 L 48 22 L 30 22 C 30 0, -30 0, -30 22 L -48 22 Z" fill="#3a2a1e" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M -58 -16 Q 0 -30 58 -16 Q 40 -8 0 -10 Q -40 -8 -58 -16 Z" fill="#141414" stroke="${S}" stroke-width="3"/><path d="M -30 -16 C -32 -60, 32 -60, 30 -16 Z" fill="#141414" stroke="${S}" stroke-width="3.5"/>`,
    renderBody: (w, h, o) => badan(w, h, o, "#1e1e22", `<path d="M ${-w/2 + 4} 0 L ${w/2 - 4} 0 L ${w/2 - 10} 16 Q 0 24 ${-w/2 + 10} 16 Z" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/>${kancing([30, 42, 54], 0, "#8a8a8a")}`, 22),
  };
  if (E.PROPS) E.PROPS.gulungan_peta = E.PROPS.gulungan_peta || (() => `<rect x="-16" y="-10" width="32" height="20" rx="3" fill="#e9dcbc" stroke="${S}" stroke-width="2.5"/><rect x="-20" y="-12" width="6" height="24" rx="3" fill="#8a5a2a" stroke="${S}" stroke-width="2"/>`);
})();
