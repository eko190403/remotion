// KOSTUM KARAKTER SERI HOROR LAUT "SEBELUM SUBUH" (dipakai ulang di Part 2 & video horor berikutnya).
// Rig 3D seri Kapal Bajak Laut. Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const kaos = (w, h, o, warna, isi) => `<path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 2} ${h + 4} L ${-o.waistWidth/2 - 2} ${h + 4} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi || ""}`;
  // RAKA (19): kurus, kulit sawo matang, kaos oblong pudar, sarung dikalungkan di leher, celana pendek, kaki telanjang
  E.OUTFITS.raka = {
    label: "Raka", bodyWidth: 48, waistWidth: 42, bodyHeight: 62, legLength: 92, neck: 9, knee: [2, -2], shoe: "#8a5a3a", headFill: "#C89068", armOffset: { x: 3, y: 1 },
    renderHeadGear: () => `<path d="M -45 -4 C -46 -44, -18 -52, 4 -50 C 28 -50, 46 -38, 45 -4 C 40 -20, 26 -26, 12 -24 L 18 -36 L 4 -24 C -14 -26, -32 -22, -45 -4 Z" fill="#1a1210" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => kaos(w, h, o, "#8a9aa0", `<path d="M -10 0 Q 0 8 10 0" fill="none" stroke="${S}" stroke-width="2.5"/><path d="M ${-w/2 + 2} 2 Q 0 18 ${w/2 - 2} 2 L ${w/2 - 6} 10 Q 0 24 ${-w/2 + 6} 10 Z" fill="#7a2a2a" stroke="${S}" stroke-width="3"/><path d="M -18 6 L -14 30 M 14 6 L 10 28" stroke="#5a1a1a" stroke-width="5" stroke-linecap="round"/><path d="M -20 8 h40" stroke="#c9a040" stroke-width="2" stroke-dasharray="3 4"/><rect x="${-o.waistWidth/2 - 1}" y="${h - 6}" width="${o.waistWidth + 2}" height="16" rx="2" fill="#3a3a44" stroke="${S}" stroke-width="2.5"/>`),
  };
  // WAK DARMAN (60-an): peci hitam, janggut putih tipis, sarung kotak-kotak, badan sedikit bungkuk
  E.OUTFITS.wak_darman = {
    label: "Wak Darman", bodyWidth: 54, waistWidth: 48, bodyHeight: 64, legLength: 84, neck: 4, knee: [2, -2], shoe: "#5a3a22", headFill: "#B88058", armOffset: { x: 4, y: 3 },
    renderHeadGear: () => `<path d="M -36 -18 L -34 -46 Q 0 -54 34 -46 L 36 -18 Q 0 -24 -36 -18 Z" fill="#141414" stroke="${S}" stroke-width="3.5"/><path d="M -36 -24 Q 0 -30 36 -24" stroke="#3a3a3a" stroke-width="2"/><path d="M -22 22 Q -10 44 0 60 Q 10 44 22 22 Q 10 32 0 30 Q -10 32 -22 22 Z" fill="#e8e4da" stroke="${S}" stroke-width="2.4"/><path d="M -24 -4 Q -14 -10 -6 -6 M 24 -4 Q 14 -10 6 -6" stroke="#e8e4da" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => { let kotak = ""; for (let y = h - 4; y < h + 40; y += 8) kotak += `<path d="M ${-o.waistWidth/2 - 6} ${y} H ${o.waistWidth/2 + 6}" stroke="#2a4a3a" stroke-width="3" opacity=".8"/>`; for (let x = -o.waistWidth/2; x < o.waistWidth/2 + 6; x += 9) kotak += `<path d="M ${x} ${h - 8} V ${h + 40}" stroke="#2a4a3a" stroke-width="3" opacity=".8"/>`; return kaos(w, h, o, "#d8d0bc", `<path d="M -8 0 L 0 14 L 8 0" fill="none" stroke="${S}" stroke-width="2.5"/>`) + `<path d="M ${-o.waistWidth/2 - 4} ${h - 8} L ${o.waistWidth/2 + 4} ${h - 8} L ${o.waistWidth/2 + 9} ${h + 42} L ${-o.waistWidth/2 - 9} ${h + 42} Z" fill="#6a8a5a" stroke="${S}" stroke-width="3.5"/>${kotak}`; },
  };
  // BAPAK RAKA (40-an): topi caping, kemeja nelayan
  E.OUTFITS.bapak_raka = {
    label: "Bapak Raka", bodyWidth: 56, waistWidth: 50, bodyHeight: 66, legLength: 90, neck: 7, knee: [2, -2], shoe: "#8a5a3a", headFill: "#B88058", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -78 -16 Q 0 -86 78 -16 Q 0 -26 -78 -16 Z" fill="#e8c878" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><path d="M 0 -60 L -44 -22 M 0 -60 L -14 -20 M 0 -60 L 16 -20 M 0 -60 L 46 -22" stroke="#b8924a" stroke-width="2.4" fill="none"/><path d="M -2 14 Q -14 10 -22 16 M 2 14 Q 14 10 22 16" stroke="#1a1210" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => kaos(w, h, o, "#5a7a9a", `<path d="M -8 0 L 0 12 L 8 0" fill="none" stroke="${S}" stroke-width="2.5"/>${[16, 28, 40].map((y) => `<circle cx="0" cy="${y}" r="2.6" fill="#f2ead8"/>`).join("")}<rect x="${-o.waistWidth/2 - 1}" y="${h - 6}" width="${o.waistWidth + 2}" height="16" rx="2" fill="#4a3a2a" stroke="${S}" stroke-width="2.5"/>`),
  };
  // IBU RAKA (siluet tidur)
  E.OUTFITS.ibu_raka = {
    label: "Ibu Raka", bodyWidth: 50, waistWidth: 44, bodyHeight: 62, legLength: 88, neck: 8, knee: [2, -2], shoe: "#3a2a22", headFill: "#A87850", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `<path d="M -48 0 C -50 -50, 50 -50, 48 0 C 40 -24, -40 -24, -48 0 Z" fill="#3a2a3a" stroke="${S}" stroke-width="4"/>`,
    renderBody: (w, h, o) => kaos(w, h, o, "#5a3a4a", `<path d="M ${-o.waistWidth/2 - 4} ${h - 8} L ${o.waistWidth/2 + 4} ${h - 8} L ${o.waistWidth/2 + 9} ${h + 44} L ${-o.waistWidth/2 - 9} ${h + 44} Z" fill="#4a3a2a" stroke="${S}" stroke-width="3"/>`),
  };
  if (E.PROPS) {
    E.PROPS.buku_utang = () => `<rect x="-18" y="-22" width="36" height="26" rx="2" fill="#f2ead8" stroke="${S}" stroke-width="2.6"/><path d="M 0 -22 V 4" stroke="${S}" stroke-width="2"/><path d="M -14 -14 h10 M -14 -8 h10 M 4 -14 h10 M 4 -8 h8" stroke="#6a5a4a" stroke-width="2"/><text x="9" y="0" font-size="7" font-family="Arial" font-weight="900" fill="#c01818" text-anchor="middle">8 JT</text>`;
    E.PROPS.lentera_minyak = () => `<path d="M -6 -34 Q 0 -42 6 -34" stroke="${S}" stroke-width="2.5" fill="none"/><rect x="-10" y="-34" width="20" height="5" rx="2" fill="#3a3a3a" stroke="${S}" stroke-width="2"/><path d="M -9 -29 Q -13 -16 -9 -4 L 9 -4 Q 13 -16 9 -29 Z" fill="#ffc860" stroke="${S}" stroke-width="2.5"/><path d="M 0 -24 Q 5 -16 0 -9 Q -5 -16 0 -24 Z" fill="#ff8a20"/><rect x="-11" y="-5" width="22" height="6" rx="2" fill="#3a3a3a" stroke="${S}" stroke-width="2"/>`;
    E.PROPS.dayung = () => `<rect x="-2.5" y="-60" width="5" height="72" rx="2" fill="#8a6a42" stroke="${S}" stroke-width="2"/><path d="M -9 12 Q 0 34 9 12 Z" fill="#8a6a42" stroke="${S}" stroke-width="2.2"/>`;
  }
})();
