// KOSTUM KARAKTER MARY CELESTE (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const mantel = (w, h, o, warna, isi, panjang) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 6} ${h + (panjang || 20)} Q 0 ${h + (panjang || 20) + 5} ${-o.waistWidth/2 - 6} ${h + (panjang || 20)} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const kancing = (ys, x, warna) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="3" fill="${warna}" stroke="${S}" stroke-width="1.4"/>`).join("");
  const rambutBelakang = (r) => () => `<path d="M -46 -4 C -50 -40, -24 -54, 0 -54 C 24 -54, 50 -40, 46 -4 L 46 24 Q 30 34 20 22 L -20 22 Q -30 34 -46 24 Z" fill="${r}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>`;

  // KAPTEN BENJAMIN BRIGGS: janggut rapi, topi kapten berpelindung, mantel biru tua kancing kuningan
  E.OUTFITS.briggs = {
    label: "Kapten Benjamin Briggs", bodyWidth: 62, waistWidth: 56, bodyHeight: 72, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#1d1d1d", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -14 C -44 -50, 44 -50, 44 -14 Z" fill="#1d2840" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -48 -14 Q 0 -6 50 -14 Q 40 -2 -46 -8 Z" fill="#111" stroke="${S}" stroke-width="3"/>
      <rect x="-44" y="-22" width="88" height="7" fill="#c9a227"/>
      <path d="M -40 8 Q -44 50 0 58 Q 44 50 40 8 Q 30 30 14 24 Q 0 32 -14 24 Q -30 30 -40 8 Z" fill="#5a4030" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -16 24 Q 0 20 16 24" stroke="#3a2a1e" stroke-width="3" fill="none"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#1d2840", `
      <path d="M -10 0 L 0 14 L 10 0" fill="#f2efe6" stroke="${S}" stroke-width="2.5"/>
      ${kancing([18, 32, 46, 60], -8, "#d4a52a")}${kancing([18, 32, 46, 60], 8, "#d4a52a")}`, 24),
  };
  // SARAH BRIGGS: gaun abad ke-19 (rok mengembang), selendang, topi bonnet
  E.OUTFITS.sarah = {
    label: "Sarah Briggs", bodyWidth: 50, waistWidth: 38, bodyHeight: 64, legLength: 92, neck: 8, knee: [2, -2],
    shoe: "#2a1a14", armOffset: { x: 4, y: 1 },
    renderHairBack: rambutBelakang("#5a3a26"),
    renderHeadGear: () => `
      <path d="M -50 0 C -54 -52, 54 -52, 50 0 C 40 -28, -40 -28, -50 0 Z" fill="#7a2a3a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -44 -6 C -36 -30, 36 -30, 44 -6" stroke="#5a3a26" stroke-width="7" fill="none"/>
      <path d="M -40 6 Q -30 40 -6 46 M 40 6 Q 30 40 6 46" stroke="#f2e6d8" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => `
      <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2} ${h - 10} L ${o.waistWidth/2 + 26} ${h + 64} Q 0 ${h + 74} ${-o.waistWidth/2 - 26} ${h + 64} L ${-o.waistWidth/2} ${h - 10} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#7a2a3a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M ${-w/2 + 2} 4 Q 0 34 ${w/2 - 2} 4 L ${w/2 - 4} 18 Q 0 44 ${-w/2 + 4} 18 Z" fill="#d9c8a8" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M ${-o.waistWidth/2 - 14} ${h + 30} Q 0 ${h + 38} ${o.waistWidth/2 + 14} ${h + 30}" stroke="#5a1a28" stroke-width="3" fill="none"/>`,
  };
  // SOPHIA (2 tahun): balita, rambut ikal, gaun merah muda
  E.OUTFITS.sophia = {
    label: "Sophia Briggs", bodyWidth: 44, waistWidth: 40, bodyHeight: 44, legLength: 46, neck: 6, knee: [2, -2],
    shoe: "#7a2a3a", armOffset: { x: 3, y: 1 },
    renderHeadGear: () => `
      <path d="M -46 -2 C -48 -44, 48 -44, 46 -2 C 38 -22, 20 -28, 0 -24 C -20 -28, -38 -22, -46 -2 Z" fill="#c9883a" stroke="${S}" stroke-width="4"/>
      ${[-38, -22, 22, 38].map((x) => `<circle cx="${x}" cy="${-18 - Math.abs(x) * 0.2}" r="9" fill="#c9883a" stroke="${S}" stroke-width="3"/>`).join("")}
      <path d="M 18 -40 L 34 -46 L 30 -32 Z M 18 -40 L 4 -48 L 8 -34 Z" fill="#e86a8a" stroke="${S}" stroke-width="2.5"/>`,
    renderBody: (w, h, o) => `
      <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 10 L ${o.waistWidth/2 + 12} ${h + 22} Q 0 ${h + 28} ${-o.waistWidth/2 - 12} ${h + 22} L ${-w/2} 10 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#f4a6b8" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -10 0 Q 0 10 10 0" fill="#fff" stroke="${S}" stroke-width="2.5"/>`,
  };
  // KRU: jaket pelaut + topi rajut
  const kru = (jaket, topi, kumis) => ({
    label: "Kru kapal", bodyWidth: 58, waistWidth: 52, bodyHeight: 66, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -10 C -44 -52, 44 -52, 44 -10 Z" fill="${topi}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="-45" y="-18" width="90" height="10" rx="3" fill="${topi}" stroke="${S}" stroke-width="3"/>
      ${kumis ? `<path d="M -2 12 Q -14 8 -22 16 Q -12 18 -2 16 Z M 2 12 Q 14 8 22 16 Q 12 18 2 16 Z" fill="#3a2a1e" stroke="${S}" stroke-width="1.6"/>` : ""}`,
    renderBody: (w, h, o) => mantel(w, h, o, jaket, `${kancing([16, 30, 44], 0, "#e8e0d0")}<rect x="${-o.waistWidth/2 - 2}" y="${h - 8}" width="${o.waistWidth + 4}" height="9" rx="2" fill="#2a1e16" stroke="${S}" stroke-width="2.5"/>`, 4),
  });
  E.OUTFITS.kru_mc_a = kru("#3a4a5a", "#8a2a2a", true);
  E.OUTFITS.kru_mc_b = kru("#5a4a3a", "#2a4a6a", false);
  // KRU DEI GRATIA: jas hujan kuning + topi sou'wester
  const kruDG = (kulit) => ({
    label: "Kru Dei Gratia", bodyWidth: 62, waistWidth: 58, bodyHeight: 68, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#1d1d1d", headFill: kulit || "#FFFFFF", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -40 -12 C -40 -50, 40 -50, 40 -12 Z" fill="#e0b020" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -54 -10 Q 0 -22 54 -10 Q 60 6 46 10 Q 0 -6 -46 10 Q -60 6 -54 -10 Z" fill="#e0b020" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#e0b020", `<path d="M 0 0 V ${h + 18}" stroke="${S}" stroke-width="2.5"/>${kancing([14, 30, 46], -5, "#3a3a3a")}`, 26),
  });
  E.OUTFITS.kru_dg_a = kruDG();
  E.OUTFITS.kru_dg_b = kruDG("#F1D9C4");
  // KAPTEN GILMAN PARKER: topi bowler, jas, kumis licik
  E.OUTFITS.parker = {
    label: "Kapten Gilman Parker", bodyWidth: 60, waistWidth: 54, bodyHeight: 70, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -54 -16 Q 0 -6 54 -16 Q 40 -8 0 -8 Q -40 -8 -54 -16 Z" fill="#1a1a1a" stroke="${S}" stroke-width="3"/>
      <path d="M -34 -16 C -36 -64, 36 -64, 34 -16 Z" fill="#1a1a1a" stroke="${S}" stroke-width="4"/>
      <rect x="-34" y="-24" width="68" height="6" fill="#5a1a1a"/>
      <path d="M -2 12 Q -18 6 -30 2 Q -20 16 -2 16 Z M 2 12 Q 18 6 30 2 Q 20 16 2 16 Z" fill="#1a1a1a" stroke="${S}" stroke-width="1.6"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#3a3530", `
      <path d="M -12 0 L 0 26 L 12 0 Z" fill="#f2efe6" stroke="${S}" stroke-width="2.5"/>
      <path d="M -5 4 L 5 4 L 2 22 L 0 26 L -2 22 Z" fill="#8a1a1a" stroke="${S}" stroke-width="1.5"/>
      <path d="M -12 0 L -2 34 M 12 0 L 2 34" stroke="${S}" stroke-width="2.5"/>
      ${kancing([40, 52], 0, "#1a1a1a")}
      <path d="M 10 44 Q 18 50 22 44" stroke="#d4a52a" stroke-width="2" fill="none"/>`, 22),
  };
  // PROPS: boneka Sophia & lentera
  if (E.PROPS) {
    E.PROPS.boneka = () => `<circle cx="0" cy="-14" r="8" fill="#f6e3d0" stroke="${S}" stroke-width="2.2"/><path d="M -8 -16 Q 0 -26 8 -16" stroke="#c9883a" stroke-width="4" fill="none"/><path d="M -9 -6 L 9 -6 L 12 14 L -12 14 Z" fill="#6a9ac8" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-3" cy="-14" r="1.4" fill="${S}"/><circle cx="3" cy="-14" r="1.4" fill="${S}"/>`;
    E.PROPS.lentera = () => `<path d="M -6 -30 Q 0 -38 6 -30" stroke="${S}" stroke-width="2.5" fill="none"/><rect x="-10" y="-30" width="20" height="5" rx="2" fill="#3a3a3a" stroke="${S}" stroke-width="2"/><rect x="-9" y="-25" width="18" height="22" rx="3" fill="#ffd060" stroke="${S}" stroke-width="2.5"/><path d="M 0 -20 Q 4 -14 0 -8 Q -4 -14 0 -20 Z" fill="#ff8a20"/><rect x="-10" y="-4" width="20" height="5" rx="2" fill="#3a3a3a" stroke="${S}" stroke-width="2"/>`;
    E.PROPS.tongkat_ukur = () => `<rect x="-3" y="-44" width="6" height="64" rx="2" fill="#c9a86a" stroke="${S}" stroke-width="2"/>${[-36, -26, -16, -6, 4, 14].map((y) => `<path d="M -3 ${y} h 4" stroke="${S}" stroke-width="1.6"/>`).join("")}`;
  }
})();
