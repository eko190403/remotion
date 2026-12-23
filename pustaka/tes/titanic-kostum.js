// KOSTUM KARAKTER VIOLET JESSOP / TITANIC (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const gaun = (w, h, o, warna, isi, panjang) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2} ${h - 8} L ${o.waistWidth/2 + 16} ${h + (panjang || 56)} Q 0 ${h + (panjang || 56) + 6} ${-o.waistWidth/2 - 16} ${h + (panjang || 56)} L ${-o.waistWidth/2} ${h - 8} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const sanggul = (r) => `<path d="M -45 -2 C -46 -38, -20 -50, 0 -50 C 22 -50, 46 -38, 45 -2 C 38 -22, 22 -30, 0 -30 C -20 -30, -38 -22, -45 -2 Z" fill="${r}" stroke="${S}" stroke-width="4"/><ellipse cx="0" cy="-54" rx="20" ry="13" fill="${r}" stroke="${S}" stroke-width="3.5"/>`;
  const rambutBelakang = (r) => () => `<path d="M -46 -4 C -50 -40, -24 -54, 0 -54 C 24 -54, 50 -40, 46 -4 L 44 14 L -44 14 Z" fill="${r}" stroke="${S}" stroke-width="4"/>`;
  const base = { bodyWidth: 50, waistWidth: 40, bodyHeight: 64, legLength: 92, neck: 8, knee: [2, -2], shoe: "#1a1a1a", armOffset: { x: 4, y: 1 } };
  // VIOLET pramugari: gaun hitam, celemek putih, topi putih
  E.OUTFITS.violet_pramugari = Object.assign({}, base, {
    label: "Violet Jessop (pramugari)", renderHairBack: rambutBelakang("#3a2418"),
    renderHeadGear: () => sanggul("#3a2418") + `<path d="M -30 -40 Q 0 -54 30 -40 L 26 -30 Q 0 -40 -26 -30 Z" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/>`,
    renderBody: (w, h, o) => gaun(w, h, o, "#1e1e24", `<path d="M -14 4 L 14 4 L 16 ${h + 40} L -16 ${h + 40} Z" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/><path d="M -8 0 Q 0 8 8 0" fill="#fafaf5" stroke="${S}" stroke-width="2"/><path d="M -16 ${h - 6} H 16" stroke="${S}" stroke-width="2"/>`),
  });
  // VIOLET perawat: seragam putih, kerudung perawat palang merah
  E.OUTFITS.violet_perawat = Object.assign({}, base, {
    label: "Violet Jessop (perawat)", renderHairBack: () => `<path d="M -48 -10 C -50 -46, 50 -46, 48 -10 L 52 30 L -52 30 Z" fill="#fafaf5" stroke="${S}" stroke-width="4"/>`,
    renderHeadGear: () => `<path d="M -48 -8 C -48 -50, 48 -50, 48 -8 C 34 -22, -34 -22, -48 -8 Z" fill="#fafaf5" stroke="${S}" stroke-width="4"/><rect x="-6" y="-42" width="12" height="20" fill="#d01818"/><rect x="-10" y="-38" width="20" height="12" fill="#d01818"/><path d="M -24 -24 Q -14 -30 -6 -28" stroke="#3a2418" stroke-width="5" fill="none"/>`,
    renderBody: (w, h, o) => gaun(w, h, o, "#f6f6f2", `<rect x="-6" y="14" width="12" height="22" fill="#d01818"/><rect x="-11" y="19" width="22" height="12" fill="#d01818"/><path d="M -16 ${h - 6} H 16" stroke="#9aa0a8" stroke-width="3"/>`),
  });
  // VIOLET tua: rambut putih, kardigan, rok sederhana
  E.OUTFITS.violet_tua = Object.assign({}, base, {
    label: "Violet Jessop tua", renderHairBack: rambutBelakang("#d8d4cc"),
    renderHeadGear: () => sanggul("#d8d4cc") + `<path d="M -22 22 Q -16 26 -10 22 M 10 22 Q 16 26 22 22" stroke="#8a8a8a" stroke-width="2" fill="none"/>`,
    renderBody: (w, h, o) => gaun(w, h, o, "#5a6a8a", `<path d="M ${-w/2 + 3} 2 L -6 2 L -8 ${h} L ${-o.waistWidth/2} ${h} Z M ${w/2 - 3} 2 L 6 2 L 8 ${h} L ${o.waistWidth/2} ${h} Z" fill="#b87a5a" stroke="${S}" stroke-width="2.5"/>`, 50),
  });
  // PENUMPANG KELAS ATAS
  E.OUTFITS.penumpang_pria = {
    label: "Penumpang pria (jas malam)", bodyWidth: 60, waistWidth: 54, bodyHeight: 70, legLength: 88, neck: 6, knee: [2, -2], shoe: "#141414", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `<path d="M -44 -6 C -44 -44, 44 -44, 44 -6 C 32 -22, -10 -26, -44 -6 Z" fill="#3a2a1e" stroke="${S}" stroke-width="4"/><path d="M -2 14 Q -12 10 -20 16 M 2 14 Q 12 10 20 16" stroke="#3a2a1e" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 2} ${h + 8} L ${-o.waistWidth/2 - 2} ${h + 8} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#141418" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M -12 0 L 0 34 L 12 0 Z" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/><path d="M -7 3 L 0 7 L 7 3 L 7 9 L 0 6 L -7 9 Z" fill="#141414"/>`,
  };
  E.OUTFITS.penumpang_wanita = {
    label: "Penumpang wanita (gaun pesta)", bodyWidth: 50, waistWidth: 38, bodyHeight: 62, legLength: 92, neck: 9, knee: [2, -2], shoe: "#7a1a3a", armOffset: { x: 4, y: 1 },
    renderHairBack: rambutBelakang("#c9883a"),
    renderHeadGear: () => sanggul("#c9883a") + `<path d="M -40 -22 Q 0 -36 40 -22" stroke="#e8c040" stroke-width="5" fill="none"/><path d="M 24 -40 Q 46 -76 52 -40 Q 40 -48 28 -34 Z" fill="#f2f0ea" stroke="${S}" stroke-width="2.5"/>`,
    renderBody: (w, h, o) => gaun(w, h, o, "#7a1a4a", `<path d="M -16 2 Q 0 14 16 2" fill="none" stroke="#e8c040" stroke-width="3"/><circle cx="0" cy="10" r="3.5" fill="#bfe8ff" stroke="${S}" stroke-width="1.5"/>`, 60),
  };
  // AWAK KAPAL & PASIEN
  E.OUTFITS.awak_kapal = {
    label: "Awak kapal", bodyWidth: 56, waistWidth: 50, bodyHeight: 66, legLength: 90, neck: 8, knee: [2, -2], shoe: "#1a1a1a", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -44 -14 C -44 -50, 44 -50, 44 -14 Z" fill="#1d2840" stroke="${S}" stroke-width="4"/><path d="M -48 -14 Q 0 -6 50 -14 Q 40 -2 -46 -8 Z" fill="#111" stroke="${S}" stroke-width="3"/><rect x="-44" y="-22" width="88" height="6" fill="#fafaf5"/>`,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 2} ${h + 6} L ${-o.waistWidth/2 - 2} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#1d2840" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${[16, 30, 44].map((y) => `<circle cx="0" cy="${y}" r="3" fill="#d4a52a" stroke="${S}" stroke-width="1.4"/>`).join("")}`,
  };
  E.OUTFITS.pasien = {
    label: "Pasien (tentara terluka)", bodyWidth: 56, waistWidth: 50, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2], shoe: "#3a3a3a", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -46 -10 C -46 -44, 46 -44, 46 -10 C 30 -18, -30 -18, -46 -10 Z" fill="#f6f6f2" stroke="${S}" stroke-width="3.5"/><path d="M -46 -16 Q 0 -26 46 -16" stroke="#d8d0c0" stroke-width="3" fill="none"/>`,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 2} ${h + 6} L ${-o.waistWidth/2 - 2} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="#8aa0b8" stroke="${S}" stroke-width="4"/>${[10, 22, 34, 46].map((y) => `<path d="M ${-w/2 + 4} ${y} H ${w/2 - 4}" stroke="#6a8098" stroke-width="3"/>`).join("")}`,
  };
  if (E.PROPS) {
    E.PROPS.nampan = () => `<ellipse cx="0" cy="-4" rx="26" ry="7" fill="#d8d8dc" stroke="${S}" stroke-width="2.5"/><path d="M -12 -10 v -10 h 8 v 10 M 4 -10 v -14 l 4 -4 l 4 4 v 14" fill="#fafaf5" stroke="${S}" stroke-width="2"/><circle cx="-8" cy="-22" r="2" fill="#e8c040"/>`;
    E.PROPS.cangkir_obat = () => `<rect x="-7" y="-18" width="14" height="16" rx="2" fill="#fafaf5" stroke="${S}" stroke-width="2.5"/><path d="M 7 -14 q 6 2 0 8" stroke="${S}" stroke-width="2" fill="none"/>`;
  }
})();
