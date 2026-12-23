// KOSTUM PERAN (dipakai ulang): Joni sebagai penjaga hutan/ranger. Wajah & ukuran tetap Joni (PEDOMAN 11.3).
// Pasang setelah joni-kostum.js.
(() => {
  const E = window.EjooverseCharacter; if (!E || !E.OUTFITS.joni) return;
  const S = "#141414", J = E.OUTFITS.joni;
  const celana = (h, o, warna) => `<rect x="${-o.waistWidth/2 - 2}" y="${h - 8}" width="${o.waistWidth + 4}" height="20" rx="3" fill="${warna}" stroke="${S}" stroke-width="3"/>`;
  // topi ranger lebar (campaign hat): tepi datar lebar + mahkota berlekuk 4, pita cokelat
  const topiRanger = () => `<path d="M -74 -14 Q 0 2 74 -14 Q 70 -26 0 -24 Q -70 -26 -74 -14 Z" fill="#c9a868" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M -36 -20 L -30 -60 Q -15 -52 0 -64 Q 15 -52 30 -60 L 36 -20 Q 0 -14 -36 -20 Z" fill="#d4b578" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M -35 -24 Q 0 -18 35 -24 L 34 -31 Q 0 -25 -34 -31 Z" fill="#6a4424" stroke="${S}" stroke-width="2.5"/><path d="M 0 -60 L 0 -36" stroke="#a88a50" stroke-width="2.5"/>`;
  E.OUTFITS.joni_ranger = Object.assign({}, J, {
    label: "Joni (ranger)", shoe: "#4a3018",
    renderHeadGear: topiRanger,
    renderBody: (w, h, o) => `<path d="M ${-w/2 + 4} 2 Q ${-w/2} 6 ${-w/2} 14 L ${-o.waistWidth/2 - 2} ${h + 4} L ${o.waistWidth/2 + 2} ${h + 4} L ${w/2} 14 Q ${w/2} 6 ${w/2 - 4} 2 Z" fill="#c2a46a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M -12 0 L 0 14 L 12 0" fill="#C89068" stroke="${S}" stroke-width="3" stroke-linejoin="round"/><path d="M 0 14 L 0 ${h}" stroke="#8a7040" stroke-width="2.5"/>` +
      `<rect x="${-w/2 + 7}" y="18" width="14" height="13" rx="2" fill="#b29660" stroke="${S}" stroke-width="2.5"/><rect x="${w/2 - 21}" y="18" width="14" height="13" rx="2" fill="#b29660" stroke="${S}" stroke-width="2.5"/>` +
      `<path d="M ${-w/2 + 14} 21 l 2.6 5.4 l 5.8 .6 l -4.4 3.8 l 1.4 5.8 l -5.4 -3 l -5.4 3 l 1.4 -5.8 l -4.4 -3.8 l 5.8 -.6 z" fill="#f5c518" stroke="${S}" stroke-width="1.8" transform="translate(0,-6) scale(.8) translate(${(-w/2 + 14) * .25},4)"/>` +
      celana(h, o, "#3d5a32"),
  });
})();
