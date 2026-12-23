 // KOSTUM KARAKTER KUDIS (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan y=0..h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  const mantel = (w, h, o, warna, isi, panjang) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 6} ${h + (panjang || 20)} Q 0 ${h + (panjang || 20) + 5} ${-o.waistWidth/2 - 6} ${h + (panjang || 20)} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const kancing = (ys, x, warna) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="3" fill="${warna}" stroke="${S}" stroke-width="1.4"/>`).join("");
  const wig = (warna, besar) => `
    <path d="M -46 -2 C -50 -50, 50 -50, 46 -2 C 40 -24, -40 -24, -46 -2 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
    ${[-1, 1].map((s) => [0, 1, besar ? 2 : 1].map((k) => `<ellipse cx="${s * (48 + k * 2)}" cy="${-4 + k * 15}" rx="${besar ? 11 : 9}" ry="8" fill="${warna}" stroke="${S}" stroke-width="3"/>`).join("")).join("")}`;
  const kantung = `<path d="M -26 8 Q -16 14 -6 8 M 6 8 Q 16 14 26 8" stroke="#6a7a5a" stroke-width="3" fill="none" stroke-linecap="round"/>`;   // lingkar mata gelap

  // PELAUT SAKIT: kemeja lusuh bertambal, bandana, wajah pucat (headFill kehijauan) + lingkar mata
  const pelaut = (kemeja, bandana, celana, sakit) => ({
    label: "Pelaut", bodyWidth: 54, waistWidth: 46, bodyHeight: 64, legLength: 90, neck: 8, knee: [2, -2],
    shoe: "#3b2a1c", headFill: sakit ? "#E4EBD6" : "#FFFFFF", armOffset: { x: 4, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -6 C -44 -46, 44 -46, 44 -6 C 32 -20, -32 -20, -44 -6 Z" fill="${bandana}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 38 -16 L 54 -24 L 50 -6 Z" fill="${bandana}" stroke="${S}" stroke-width="2.5"/>
      ${sakit ? kantung : ""}`,
    renderBody: (w, h, o) => `
      <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2} ${h + 6} L ${-o.waistWidth/2} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${kemeja}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -6 0 L 0 14 L 6 0" fill="none" stroke="${S}" stroke-width="2.5"/>
      <rect x="8" y="30" width="12" height="10" fill="#b8a888" stroke="${S}" stroke-width="2"/>
      <rect x="${-o.waistWidth/2 - 1}" y="${h - 4}" width="${o.waistWidth + 2}" height="9" rx="2" fill="${celana}" stroke="${S}" stroke-width="2.5"/>`,
  });
  E.OUTFITS.pelaut_sakit_a = pelaut("#d8d0b8", "#7a2a2a", "#3a3a4a", true);
  E.OUTFITS.pelaut_sakit_b = pelaut("#a8b8c8", "#2a3a5a", "#4a3a2a", true);
  E.OUTFITS.pelaut_sakit_c = pelaut("#c8b898", "#3a5a3a", "#2a2a2a", true);
  E.OUTFITS.pelaut_sehat_a = pelaut("#d8d0b8", "#7a2a2a", "#3a3a4a", false);
  E.OUTFITS.pelaut_sehat_b = pelaut("#a8b8c8", "#2a3a5a", "#4a3a2a", false);

  // KOMODOR GEORGE ANSON: wig putih, topi tricorn, mantel biru tepi emas
  E.OUTFITS.anson = {
    label: "Komodor George Anson", bodyWidth: 62, waistWidth: 56, bodyHeight: 72, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => wig("#f2f0ea", false) + `
      <path d="M -56 -18 Q 0 -60 56 -18 L 44 -40 Q 0 -48 -44 -40 Z" fill="#141414" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -50 -22 Q 0 -54 50 -22" stroke="#d4a52a" stroke-width="3" fill="none"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#1d2e5a", `
      <path d="M -12 0 L 0 18 L 12 0" fill="#f6f4ee" stroke="${S}" stroke-width="2.5"/>
      <path d="M -10 0 V ${h + 20} M 10 0 V ${h + 20}" stroke="#d4a52a" stroke-width="3"/>
      ${kancing([22, 36, 50], -16, "#d4a52a")}${kancing([22, 36, 50], 16, "#d4a52a")}
      <rect x="-14" y="${h - 14}" width="28" height="12" fill="#f6f4ee" stroke="${S}" stroke-width="2"/>`, 26),
  };
  // JAMES LIND: dokter kapal muda, rambut diikat, jas gelap, dasi putih (cravat)
  E.OUTFITS.lind = {
    label: "James Lind", bodyWidth: 56, waistWidth: 50, bodyHeight: 68, legLength: 92, neck: 8, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 4, y: 1 },
    renderHairBack: () => `<path d="M -44 -6 C -48 -40, 48 -40, 44 -6 L 40 10 L -40 10 Z" fill="#6a4a2e" stroke="${S}" stroke-width="4"/>`,
    renderHeadGear: () => `
      <path d="M -45 -4 C -46 -46, 46 -46, 45 -4 C 36 -26, 16 -30, -2 -28 C -20 -30, -36 -24, -45 -4 Z" fill="#6a4a2e" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 40 8 Q 56 20 50 36" stroke="#141414" stroke-width="5" fill="none"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#2e2a28", `
      <path d="M -10 0 Q 0 8 10 0 L 6 20 Q 0 24 -6 20 Z" fill="#f6f4ee" stroke="${S}" stroke-width="2.5"/>
      <path d="M -14 0 L -4 40 M 14 0 L 4 40" stroke="${S}" stroke-width="2.5"/>
      ${kancing([44, 56], 0, "#8a7a5a")}`, 22),
  };
  // PEJABAT ANGKATAN LAUT (Admiralty): pria tua berwig besar, jubah merah tua
  E.OUTFITS.pejabat_admiralty = {
    label: "Pejabat Admiralty", bodyWidth: 66, waistWidth: 62, bodyHeight: 72, legLength: 84, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => wig("#e8e4da", true) + `<path d="M -22 22 Q -16 26 -10 22 M 10 22 Q 16 26 22 22" stroke="#8a8a8a" stroke-width="2" fill="none"/>`,
    renderBody: (w, h, o) => mantel(w, h, o, "#6a1a1e", `
      <path d="M -12 0 L 0 16 L 12 0" fill="#f6f4ee" stroke="${S}" stroke-width="2.5"/>
      <path d="M -18 4 Q 0 ${h} 18 4" stroke="#d4a52a" stroke-width="3" fill="none" stroke-dasharray="2 5" stroke-linecap="round"/>
      ${kancing([30, 44, 58], 0, "#d4a52a")}`, 24),
  };
  if (E.PROPS) {
    E.PROPS.laporan = () => `<rect x="-14" y="-22" width="28" height="36" rx="2" fill="#f2ead8" stroke="${S}" stroke-width="2.5" transform="rotate(-8)"/><path d="M -8 -12 h16 M -8 -4 h16 M -8 4 h12" stroke="#6a5a4a" stroke-width="2" transform="rotate(-8)"/><circle cx="6" cy="10" r="4" fill="#c01818" transform="rotate(-8)"/>`;
    E.PROPS.jeruk = () => `<circle cx="0" cy="-6" r="13" fill="#ff9a1a" stroke="${S}" stroke-width="2.6"/><path d="M 0 -19 Q 6 -26 12 -22 Q 6 -18 0 -19 Z" fill="#3a9a3a" stroke="${S}" stroke-width="1.8"/><circle cx="-4" cy="-10" r="3" fill="#ffd080"/>`;
  }
})();
