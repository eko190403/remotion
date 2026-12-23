// KOSTUM KARAKTER BEROUW (rig 3D seri Kapal Bajak Laut): kapten Eropa, awak lokal, awak Eropa.
// Format sama dengan EjooverseCharacter.OUTFITS: SVG badan (renderBody) & penutup kepala (renderHeadGear). Kepala = lingkaran r≈44 di (0,0).
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const badan = (w, h, o, isi, warna) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2} ${h + 8} L ${-o.waistWidth/2} ${h + 8} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="#141414" stroke-width="4" stroke-linejoin="round"/>${isi}`;

  // Kapten kapal: jas putih berkancing emas, epolet, topi kapten putih bervisor hitam, kumis
  E.OUTFITS.kapten_berouw = {
    label: "Kapten Berouw (seragam putih)", bodyWidth: 62, waistWidth: 54, bodyHeight: 70, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#1d1d1d", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -42 -22 Q 0 -60 42 -22 L 40 -16 Q 0 -24 -40 -16 Z" fill="#F7F5EE" stroke="#141414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M -38 -20 Q 0 -27 38 -20 L 38 -14 Q 0 -21 -38 -14 Z" fill="#141414"/>
      <path d="M -40 -14 Q 0 -4 40 -14 Q 26 -5 0 -3 Q -26 -5 -40 -14 Z" fill="#141414"/>
      <circle cx="0" cy="-31" r="6.5" fill="#D4A52A" stroke="#141414" stroke-width="2"/>
      <path d="M 0 -35 V -27 M -3 -29 Q 0 -25 3 -29" stroke="#141414" stroke-width="1.6" fill="none"/>
      <path d="M -1 9 Q -10 3 -21 9 Q -15 14 -1 12 Z M 1 9 Q 10 3 21 9 Q 15 14 1 12 Z" fill="#4a3322" stroke="#141414" stroke-width="2" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      <path d="M -11 1 L 0 12 L 11 1" fill="none" stroke="#141414" stroke-width="3"/>
      <path d="M 0 12 V ${h + 6}" stroke="#141414" stroke-width="2"/>
      ${[16, 30, 44, 58].map((y) => `<circle cx="-7" cy="${y}" r="3.2" fill="#D4A52A" stroke="#141414" stroke-width="1.5"/><circle cx="7" cy="${y}" r="3.2" fill="#D4A52A" stroke="#141414" stroke-width="1.5"/>`).join("")}
      <rect x="${-w/2 + 1}" y="1" width="15" height="6" rx="2" fill="#D4A52A" stroke="#141414" stroke-width="2"/>
      <rect x="${w/2 - 16}" y="1" width="15" height="6" rx="2" fill="#D4A52A" stroke="#141414" stroke-width="2"/>`, "#F4F2EA"),
  };

  // Awak lokal: baju lurik cokelat lengan tergulung, sarung merah, ikat kepala batik
  E.OUTFITS.awak_lokal_berouw = {
    label: "Awak lokal (lurik & ikat kepala)", bodyWidth: 58, waistWidth: 52, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#3b2a1c", headFill: "#D9A877", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -20 Q 0 -40 44 -20 L 43 -9 Q 0 -27 -43 -9 Z" fill="#7a4a24" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -36 -18 L -28 -24 M -18 -22 L -10 -28 M 0 -24 L 8 -30 M 18 -22 L 26 -27 M 32 -19 L 38 -22" stroke="#e8c27a" stroke-width="2.5"/>
      <path d="M 40 -16 L 54 -6 L 44 -2 Z" fill="#7a4a24" stroke="#141414" stroke-width="2.5" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      ${[8, 16, 24, 32, 40].map((y) => `<path d="M ${-w/2 + 3} ${y} H ${w/2 - 3}" stroke="#8a6a3c" stroke-width="2.5"/>`).join("")}
      <path d="M -8 1 L 0 9 L 8 1" fill="none" stroke="#141414" stroke-width="2.5"/>
      <path d="M ${-o.waistWidth/2} ${h - 16} L ${o.waistWidth/2} ${h - 16} L ${o.waistWidth/2} ${h + 8} L ${-o.waistWidth/2} ${h + 8} Z" fill="#9b2b2b" stroke="#141414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M ${-o.waistWidth/2 + 6} ${h - 10} L ${o.waistWidth/2 - 6} ${h + 2} M ${-o.waistWidth/2 + 6} ${h + 2} L ${o.waistWidth/2 - 6} ${h - 10}" stroke="#e0b25a" stroke-width="2"/>`, "#C89B5C"),
  };

  // Awak Eropa: kaus garis biru-putih, baret biru
  E.OUTFITS.awak_eropa_berouw = {
    label: "Awak Eropa (kaus garis & baret)", bodyWidth: 60, waistWidth: 52, bodyHeight: 66, legLength: 88, neck: 8, knee: [2, -2],
    shoe: "#1d1d1d", headFill: "#F6E3D0", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -40 -22 Q -6 -52 40 -26 Q 36 -14 0 -16 Q -30 -14 -40 -22 Z" fill="#244C73" stroke="#141414" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="6" cy="-42" r="4.5" fill="#B03030" stroke="#141414" stroke-width="2"/>`,
    renderBody: (w, h, o) => badan(w, h, o, `
      ${[10, 22, 34, 46, 58].map((y) => `<path d="M ${-w/2 + 3} ${y} H ${w/2 - 3}" stroke="#244C73" stroke-width="7"/>`).join("")}
      <rect x="${-o.waistWidth/2 - 1}" y="${h - 4}" width="${o.waistWidth + 2}" height="10" rx="2" fill="#2b2b2b" stroke="#141414" stroke-width="3"/>`, "#F4F2EA"),
  };
})();
