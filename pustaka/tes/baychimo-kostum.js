// KOSTUM KARAKTER BAYCHIMO (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const parka = (w, h, o, warna, bulu, isi) => `<path d="M ${-w/2 + 2} 0 L ${w/2 - 2} 0 Q ${w/2 + 4} 6 ${w/2 + 2} 16 L ${o.waistWidth/2 + 8} ${h + 18} Q 0 ${h + 24} ${-o.waistWidth/2 - 8} ${h + 18} L ${-w/2 - 2} 16 Q ${-w/2 - 4} 6 ${-w/2 + 2} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M ${-o.waistWidth/2 - 8} ${h + 14} Q 0 ${h + 22} ${o.waistWidth/2 + 8} ${h + 14}" stroke="${bulu}" stroke-width="9" fill="none" stroke-linecap="round"/>${isi || ""}`;
  const tudung = (warna, bulu) => `<path d="M -54 6 C -60 -58, 60 -58, 54 6 C 46 -20, 30 -34, 0 -34 C -30 -34, -46 -20, -54 6 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M -50 4 C -52 -44, 52 -44, 50 4" stroke="${bulu}" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="3 5"/>`;
  const dasar = { bodyWidth: 64, waistWidth: 58, bodyHeight: 68, legLength: 86, neck: 4, knee: [2, -2], shoe: "#3a2a1c", armOffset: { x: 7, y: 2 } };
  // AWAK ARKTIK: parka tebal bertudung bulu
  const awak = (warna, bulu, kumis) => Object.assign({}, dasar, {
    label: "Awak Arktik",
    renderHeadGear: () => tudung(warna, bulu) + (kumis ? `<path d="M -2 12 Q -14 9 -22 15 Q -12 17 -2 16 Z M 2 12 Q 14 9 22 15 Q 12 17 2 16 Z" fill="#5a3a22" stroke="${S}" stroke-width="1.6"/>` : ""),
    renderBody: (w, h, o) => parka(w, h, o, warna, bulu, `<path d="M 0 2 V ${h + 16}" stroke="${S}" stroke-width="2.5"/><rect x="${-o.waistWidth/2 - 2}" y="${h - 8}" width="${o.waistWidth + 4}" height="8" rx="2" fill="#3a2a1c" stroke="${S}" stroke-width="2.5"/>`),
  });
  E.OUTFITS.awak_arktik_a = awak("#3a4a5a", "#e8e0d0", true);
  E.OUTFITS.awak_arktik_b = awak("#6a3a2a", "#d8ccb8", false);
  E.OUTFITS.awak_arktik_c = awak("#4a5a3a", "#efe8dc", true);
  // KAPTEN: topi bulu (ushanka) + mantel panjang
  E.OUTFITS.kapten_arktik = Object.assign({}, dasar, {
    label: "Kapten Baychimo",
    renderHeadGear: () => `<path d="M -48 -8 C -48 -50, 48 -50, 48 -8 Z" fill="#5a4030" stroke="${S}" stroke-width="4"/><path d="M -50 -12 Q 0 -24 50 -12 L 48 -4 Q 0 -14 -48 -4 Z" fill="#e0d4c0" stroke="${S}" stroke-width="3"/><path d="M -50 -8 L -54 26 Q -46 32 -40 24 L -40 -6 Z M 50 -8 L 54 26 Q 46 32 40 24 L 40 -6 Z" fill="#5a4030" stroke="${S}" stroke-width="3" stroke-linejoin="round"/><path d="M -40 8 Q -44 50 0 56 Q 44 50 40 8 Q 28 30 14 24 Q 0 32 -14 24 Q -28 30 -40 8 Z" fill="#7a6a5a" stroke="${S}" stroke-width="2.5"/>`,
    renderBody: (w, h, o) => parka(w, h, o, "#1d2840", "#e0d4c0", `${[16, 30, 44].map((y) => `<circle cx="0" cy="${y}" r="3.2" fill="#d4a52a" stroke="${S}" stroke-width="1.4"/>`).join("")}`),
  });
  // PEMBURU INUIT: parka kulit karibu dengan hiasan pita & tudung bulu
  E.OUTFITS.pemburu_inuit = Object.assign({}, dasar, {
    label: "Pemburu Inuit", headFill: "#EBC9A4",
    renderHeadGear: () => tudung("#a8805a", "#f2ece0"),
    renderBody: (w, h, o) => parka(w, h, o, "#a8805a", "#f2ece0", `<path d="M ${-w/2 + 4} 22 H ${w/2 - 4}" stroke="#6a3a22" stroke-width="5"/><path d="M ${-w/2 + 4} 28 H ${w/2 - 4}" stroke="#f2ece0" stroke-width="3" stroke-dasharray="4 4"/>${[-14, 0, 14].map((x) => `<path d="M ${x} ${h + 2} l -4 10 h 8 Z" fill="#6a3a22"/>`).join("")}`),
  });
  if (E.PROPS) E.PROPS.karung_bulu = () => `<ellipse cx="0" cy="-8" rx="20" ry="15" fill="#8a6a42" stroke="${S}" stroke-width="2.8"/><path d="M -14 -16 Q 0 -10 14 -16 M -16 -4 Q 0 2 16 -4" stroke="#5a4028" stroke-width="2.5" fill="none"/><path d="M -6 -22 L 0 -28 L 6 -22" stroke="${S}" stroke-width="2.5" fill="none"/>`;
})();
