// KOSTUM KARAKTER VASA (rig 3D seri Kapal Bajak Laut): laksamana Klas Fleming, pejabat, pelaut. Kepala = lingkaran r≈44 di (0,0).
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const badan = (w, h, o, isi, warna) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2} ${h + 8} L ${-o.waistWidth/2} ${h + 8} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="#141414" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const ruff = (w) => `<path d="M ${-w/2 + 6} 2 Q 0 16 ${w/2 - 6} 2 Q 0 -6 ${-w/2 + 6} 2 Z" fill="#FAFAF5" stroke="#141414" stroke-width="2.5"/>
    ${[-18, -9, 0, 9, 18].map((x) => `<path d="M ${x} 1 Q ${x + 2} 7 ${x} 11" stroke="#8a8a80" stroke-width="1.5" fill="none"/>`).join("")}`;

  // Laksamana: mantel biru bertepi emas, selempang, topi lebar berbulu, kumis & janggut runcing
  E.OUTFITS.laksamana_vasa = {
    label: "Laksamana Klas Fleming", bodyWidth: 62, waistWidth: 56, bodyHeight: 72, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -60 -14 Q 0 -40 60 -14 Q 40 -8 0 -10 Q -40 -8 -60 -14 Z" fill="#1d1d1d" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -34 -16 Q 0 -60 34 -16 Z" fill="#1d1d1d" stroke="#141414" stroke-width="3"/>
      <path d="M 10 -30 Q 50 -70 62 -26 Q 40 -40 14 -24 Z" fill="#F4F2EA" stroke="#141414" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 18 -30 Q 42 -52 54 -30" stroke="#b8b0a0" stroke-width="2" fill="none"/>
      <path d="M -1 9 Q -10 4 -19 9 Q -13 13 -1 12 Z M 1 9 Q 10 4 19 9 Q 13 13 1 12 Z" fill="#6b4a2a" stroke="#141414" stroke-width="1.8"/>
      <path d="M -6 24 L 0 40 L 6 24 Z" fill="#6b4a2a" stroke="#141414" stroke-width="2" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      <path d="M -3 2 V ${h + 6} M 3 2 V ${h + 6}" stroke="#D4A52A" stroke-width="3"/>
      ${[14, 28, 42, 56].map((y) => `<circle cx="-8" cy="${y}" r="3" fill="#D4A52A" stroke="#141414" stroke-width="1.4"/>`).join("")}
      <path d="M ${-w/2 + 6} 8 L ${w/2 - 8} ${h - 6}" stroke="#B0302A" stroke-width="7" stroke-linecap="round"/>
      ${ruff(w)}`, "#23406e"),
  };
  // Pejabat istana: mantel hitam, kerah ruff putih, topi tinggi
  E.OUTFITS.pejabat_vasa = {
    label: "Pejabat (mantel hitam & kerah ruff)", bodyWidth: 60, waistWidth: 54, bodyHeight: 70, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#1d1d1d", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -46 -16 Q 0 -26 46 -16 Q 30 -10 0 -12 Q -30 -10 -46 -16 Z" fill="#1d1d1d" stroke="#141414" stroke-width="3"/>
      <path d="M -26 -18 L -22 -54 Q 0 -60 22 -54 L 26 -18 Z" fill="#1d1d1d" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-24" y="-26" width="48" height="6" fill="#7a5a2a"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      ${[16, 30, 44].map((y) => `<circle cx="0" cy="${y}" r="2.6" fill="#c9c2b0"/>`).join("")}
      ${ruff(w)}`, "#262626"),
  };
  // Pelaut: kemeja longgar + rompi + topi kain (2 warna)
  const pelaut = (kemeja, rompi, topi, kulit) => ({
    label: "Pelaut Vasa", bodyWidth: 58, waistWidth: 52, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#3b2a1c", headFill: kulit || "#F6E3D0", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `
      <path d="M -40 -20 Q -10 -54 38 -28 Q 46 -18 36 -14 Q 0 -22 -40 -14 Z" fill="${topi}" stroke="#141414" stroke-width="3.5" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      <path d="M ${-w/2 + 6} 2 L -9 3 L -12 ${h + 5} L ${-o.waistWidth/2 + 2} ${h + 5} Z M ${w/2 - 6} 2 L 9 3 L 12 ${h + 5} L ${o.waistWidth/2 - 2} ${h + 5} Z" fill="${rompi}" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -6 2 L 0 12 L 6 2" fill="none" stroke="#141414" stroke-width="2.5"/>
      <rect x="${-o.waistWidth/2 - 1}" y="${h - 6}" width="${o.waistWidth + 2}" height="9" rx="2" fill="#3a2a1c" stroke="#141414" stroke-width="2.5"/>`, kemeja),
  });
  E.OUTFITS.pelaut_vasa_a = pelaut("#EDE6D6", "#6b4a2a", "#9b2b2b");
  E.OUTFITS.pelaut_vasa_b = pelaut("#d9cdb0", "#33506e", "#33506e", "#E8C8A6");
})();
