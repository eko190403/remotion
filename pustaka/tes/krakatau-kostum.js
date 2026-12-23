// KOSTUM KARAKTER "SUARA PALING KERAS" (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const badan = (w, h, o, warna, isi, panjang) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 3} ${h + (panjang || 8)} L ${-o.waistWidth/2 - 3} ${h + (panjang || 8)} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const kancing = (ys, x, warna) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="3" fill="${warna}" stroke="${S}" stroke-width="1.4"/>`).join("");
  // PETUGAS PULAU RODRIGUES: seragam kolonial putih + helm gabus (pith helmet), kumis
  E.OUTFITS.petugas_rodrigues = {
    label: "Petugas Pulau Rodrigues", bodyWidth: 60, waistWidth: 52, bodyHeight: 70, legLength: 90, neck: 6, knee: [2, -2], shoe: "#3a2a1c", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `<path d="M -58 -12 Q 0 -2 58 -12 Q 46 -4 0 -4 Q -46 -4 -58 -12 Z" fill="#f2efe4" stroke="${S}" stroke-width="3"/><path d="M -40 -12 C -42 -62, 42 -62, 40 -12 Z" fill="#f2efe4" stroke="${S}" stroke-width="4"/><path d="M -40 -20 Q 0 -28 40 -20" stroke="#b8a880" stroke-width="5" fill="none"/><circle cx="0" cy="-54" r="4" fill="#d4a52a" stroke="${S}" stroke-width="1.5"/><path d="M -2 12 Q -14 8 -24 16 Q -12 18 -2 16 Z M 2 12 Q 14 8 24 16 Q 12 18 2 16 Z" fill="#5a3a22" stroke="${S}" stroke-width="1.6"/>`,
    renderBody: (w, h, o) => badan(w, h, o, "#f2efe4", `<path d="M -10 0 L 0 8 L 10 0" fill="none" stroke="${S}" stroke-width="2.5"/>${kancing([16, 30, 44, 58], 0, "#d4a52a")}<rect x="${-o.waistWidth/2 - 2}" y="${h - 8}" width="${o.waistWidth + 4}" height="9" rx="2" fill="#5a3a22" stroke="${S}" stroke-width="2.5"/><rect x="${-w/2 + 6}" y="18" width="12" height="9" rx="2" fill="#e8e2d0" stroke="${S}" stroke-width="2"/><rect x="${w/2 - 18}" y="18" width="12" height="9" rx="2" fill="#e8e2d0" stroke="${S}" stroke-width="2"/>`),
  };
  // PELAUT 1883 (baju sederhana)
  const pelaut = (baju, topi, kumis) => ({
    label: "Pelaut 1883", bodyWidth: 56, waistWidth: 50, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2], shoe: "#2a1e16", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -44 -10 C -44 -50, 44 -50, 44 -10 Z" fill="${topi}" stroke="${S}" stroke-width="4"/><rect x="-46" y="-16" width="92" height="9" rx="3" fill="${topi}" stroke="${S}" stroke-width="3"/>${kumis ? `<path d="M -2 12 Q -14 9 -22 15 Q -12 17 -2 16 Z M 2 12 Q 14 9 22 15 Q 12 17 2 16 Z" fill="#3a2a1e" stroke="${S}" stroke-width="1.6"/>` : ""}`,
    renderBody: (w, h, o) => badan(w, h, o, baju, `<path d="M -7 0 L 0 12 L 7 0" fill="none" stroke="${S}" stroke-width="2.5"/>${[14, 26, 38, 50].map((y) => `<path d="M ${-w/2 + 4} ${y} H ${w/2 - 4}" stroke="rgba(20,20,40,.35)" stroke-width="4"/>`).join("")}<rect x="${-o.waistWidth/2 - 1}" y="${h - 6}" width="${o.waistWidth + 2}" height="8" rx="2" fill="#2a1e16" stroke="${S}" stroke-width="2.5"/>`),
  });
  E.OUTFITS.pelaut_1883_a = pelaut("#e8e0cc", "#2a3a5a", true);
  E.OUTFITS.pelaut_1883_b = pelaut("#a8b8c8", "#7a2a2a", false);
  if (E.PROPS) E.PROPS.teropong = () => `<g transform="rotate(-70)"><rect x="-6" y="-34" width="12" height="40" rx="3" fill="#b08a3a" stroke="${S}" stroke-width="2.6"/><rect x="-8" y="-42" width="16" height="10" rx="3" fill="#8a6a2a" stroke="${S}" stroke-width="2.4"/><rect x="-5" y="4" width="10" height="8" rx="2" fill="#3a2a1c" stroke="${S}" stroke-width="2"/></g>`;
})();
