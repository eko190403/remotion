// KOSTUM KARAKTER CHING SHIH (rig 3D seri Kapal Bajak Laut). Kepala = lingkaran r≈44 di (0,0); badan mulai y=0 s/d h.
(() => {
  const E = window.EjooverseCharacter; if (!E) return;
  const S = "#141414";
  // jubah panjang selutut (gaya Tiongkok, kerah silang)
  const jubah = (w, h, o, warna, isi, panjang) => `
    <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 8} ${h + (panjang || 26)} Q 0 ${h + (panjang || 26) + 6} ${-o.waistWidth/2 - 8} ${h + (panjang || 26)} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>${isi}`;
  const kerahSilang = (tepi) => `<path d="M -14 0 L 6 30 M 14 0 L -2 14" stroke="${tepi}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const sabuk = (w, h, o, warna) => `<rect x="${-o.waistWidth/2 - 2}" y="${h - 12}" width="${o.waistWidth + 4}" height="11" rx="2" fill="${warna}" stroke="${S}" stroke-width="2.6"/>`;
  const sanggul = (rambut, tusuk) => `
      <path d="M -45 -2 C -46 -38, -20 -50, 0 -50 C 22 -50, 46 -38, 45 -2 C 38 -22, 22 -30, 0 -30 C -20 -30, -38 -22, -45 -2 Z" fill="${rambut}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-58" rx="24" ry="16" fill="${rambut}" stroke="${S}" stroke-width="4"/>
      <path d="M -34 -64 L 36 -52" stroke="${tusuk}" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="-52" r="5" fill="${tusuk}" stroke="${S}" stroke-width="2"/>`;
  const rambutBelakang = (rambut) => () => `<path d="M -46 -4 C -50 -40, -24 -54, 0 -54 C 24 -54, 50 -40, 46 -4 L 44 18 L -44 18 Z" fill="${rambut}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>`;

  // SHI YANG / ZHENG YI SAO: sanggul, jubah gelap, selempang merah, tepi emas
  const shiYang = (rambut, jubahW, tepi, tusuk) => ({
    label: "Shi Yang (Zheng Yi Sao)", bodyWidth: 52, waistWidth: 44, bodyHeight: 66, legLength: 92, neck: 8, knee: [2, -2],
    shoe: "#1a1a1a", armOffset: { x: 4, y: 1 },
    renderHairBack: rambutBelakang(rambut),
    renderHeadGear: () => sanggul(rambut, tusuk),
    renderBody: (w, h, o) => jubah(w, h, o, jubahW, `
      ${kerahSilang(tepi)}
      <path d="M ${-w/2 + 6} 6 L ${w/2 - 6} ${h - 4}" stroke="#C0161A" stroke-width="9" stroke-linecap="round"/>
      <path d="M ${-w/2 + 6} 6 L ${w/2 - 6} ${h - 4}" stroke="#E8B53A" stroke-width="1.6" stroke-dasharray="4 5"/>
      ${sabuk(w, h, o, "#C0161A")}
      <path d="M ${-o.waistWidth/2 - 6} ${h + 22} Q 0 ${h + 30} ${o.waistWidth/2 + 6} ${h + 22}" stroke="${tepi}" stroke-width="3" fill="none"/>`, 30),
  });
  E.OUTFITS.shi_yang = shiYang("#15110f", "#1d2433", "#D4A52A", "#D4A52A");
  E.OUTFITS.shi_yang_tua = Object.assign(shiYang("#b9b6b0", "#5a1e22", "#E8C45A", "#7fbf9a"), {
    label: "Shi Yang tua",
    renderHeadGear: () => sanggul("#b9b6b0", "#7fbf9a") + `<path d="M -22 22 Q -16 26 -10 22 M 10 22 Q 16 26 22 22" stroke="#8a8a8a" stroke-width="2" fill="none"/>`,
  });

  // ZHENG YI: kekar, ikat kepala merah, janggut tipis, jubah cokelat terbuka
  E.OUTFITS.zheng_yi = {
    label: "Zheng Yi", bodyWidth: 70, waistWidth: 60, bodyHeight: 72, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -6 C -44 -38, -20 -48, 0 -48 C 22 -48, 44 -38, 44 -6 C 36 -20, 18 -26, 0 -26 C -18 -26, -36 -20, -44 -6 Z" fill="#15110f" stroke="${S}" stroke-width="4"/>
      <path d="M -45 -12 Q 0 -26 45 -12 L 43 -24 Q 0 -36 -43 -24 Z" fill="#C0161A" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 42 -18 L 60 -30 L 58 -8 Z M 42 -18 L 62 -14 L 50 2 Z" fill="#C0161A" stroke="${S}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -1 12 Q -12 6 -22 14 M 1 12 Q 12 6 22 14" stroke="#15110f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M -14 30 Q 0 46 14 30 Q 0 38 -14 30 Z" fill="#15110f" stroke="${S}" stroke-width="2"/>`,
    renderBody: (w, h, o) => jubah(w, h, o, "#6b3f22", `
      <path d="M -16 0 L 0 ${h - 10} L 16 0 Z" fill="#c98a5a" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -8 18 Q 0 22 8 18 M -6 30 Q 0 34 6 30" stroke="#8a5a3a" stroke-width="2.5" fill="none"/>
      ${sabuk(w, h, o, "#C0161A")}`, 18),
  };
  // ZHANG BAO: pemuda, ikat kepala biru, rompi hijau-toska, selempang merah
  E.OUTFITS.zhang_bao = {
    label: "Zhang Bao", bodyWidth: 58, waistWidth: 50, bodyHeight: 64, legLength: 94, neck: 8, knee: [2, -2],
    shoe: "#1d1d1d", armOffset: { x: 5, y: 1 },
    renderHeadGear: () => `
      <path d="M -44 -6 C -44 -38, -20 -48, 0 -48 C 22 -48, 44 -38, 44 -6 C 36 -20, 18 -26, 0 -26 C -18 -26, -36 -20, -44 -6 Z" fill="#15110f" stroke="${S}" stroke-width="4"/>
      <path d="M -45 -12 Q 0 -26 45 -12 L 43 -24 Q 0 -36 -43 -24 Z" fill="#2E5FA8" stroke="${S}" stroke-width="3"/>
      <path d="M -42 -18 L -60 -26 L -56 -6 Z" fill="#2E5FA8" stroke="${S}" stroke-width="2.5" stroke-linejoin="round"/>`,
    renderBody: (w, h, o) => jubah(w, h, o, "#EDE3CC", `
      <path d="M ${-w/2 + 4} 2 L -8 3 L -10 ${h + 4} L ${-o.waistWidth/2 + 1} ${h + 4} Z M ${w/2 - 4} 2 L 8 3 L 10 ${h + 4} L ${o.waistWidth/2 - 1} ${h + 4} Z" fill="#1F7A70" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>
      ${sabuk(w, h, o, "#C0161A")}`, 6),
  };
  // KAPTEN ARMADA (warna bendera berbeda): ikat kepala & selempang sesuai bendera, kumis
  const kapten = (warna, kumis) => ({
    label: "Kapten armada", bodyWidth: 64, waistWidth: 56, bodyHeight: 70, legLength: 88, neck: 6, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => `
      <path d="M -46 -4 C -48 -44, 48 -44, 46 -4 C 30 -24, -30 -24, -46 -4 Z" fill="${warna}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 30 -30 L 48 -40 L 44 -22 Z" fill="${warna}" stroke="${S}" stroke-width="2.5"/>
      ${kumis ? `<path d="M -2 12 Q -16 10 -24 26 Q -12 16 -2 16 Z M 2 12 Q 16 10 24 26 Q 12 16 2 16 Z" fill="#15110f" stroke="${S}" stroke-width="1.8"/>` : `<path d="M -20 -2 L -8 4" stroke="#7a2a2a" stroke-width="2.5"/>`}`,
    renderBody: (w, h, o) => jubah(w, h, o, "#3a3530", `
      ${kerahSilang("#8a7a60")}
      <path d="M ${w/2 - 6} 6 L ${-w/2 + 6} ${h - 4}" stroke="${warna}" stroke-width="8" stroke-linecap="round"/>
      ${sabuk(w, h, o, "#21130C")}`, 14),
  });
  E.OUTFITS.kapten_merah = kapten("#C0161A", true);
  E.OUTFITS.kapten_hitam = kapten("#2a2a2a", false);
  E.OUTFITS.kapten_biru = kapten("#2E5FA8", true);
  E.OUTFITS.kapten_kuning = kapten("#E0B020", false);

  // PEJABAT QING: topi kerucut berumbai merah + kenop, jubah biru tua dengan lambang persegi, kalung manik
  E.OUTFITS.pejabat_qing = {
    label: "Gubernur jenderal Qing", bodyWidth: 64, waistWidth: 58, bodyHeight: 72, legLength: 86, neck: 6, knee: [2, -2],
    shoe: "#141414", armOffset: { x: 6, y: 1 },
    renderHeadGear: () => `
      <path d="M -56 -10 Q 0 -78 56 -10 Q 0 -22 -56 -10 Z" fill="#2a2a2a" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -40 -24 Q 0 -66 40 -24 L 30 -18 Q 0 -54 -30 -18 Z" fill="#C0161A" stroke="${S}" stroke-width="2"/>
      <circle cx="0" cy="-58" r="8" fill="#C0161A" stroke="${S}" stroke-width="2.5"/><circle cx="-2" cy="-60" r="2.5" fill="#ff9a9a"/>
      <path d="M -2 13 Q -14 12 -20 30 M 2 13 Q 14 12 20 30" stroke="#15110f" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    renderBody: (w, h, o) => jubah(w, h, o, "#1d2a4a", `
      <rect x="-17" y="14" width="34" height="32" fill="#E8D9A8" stroke="${S}" stroke-width="2.5"/>
      <path d="M -10 36 Q -2 20 8 24 Q 4 30 10 34 Q 0 30 -10 36 Z" fill="#C0161A" stroke="${S}" stroke-width="1.5"/><circle cx="8" cy="22" r="2.5" fill="#1d2a4a"/>
      <path d="M -20 2 Q 0 ${h - 6} 20 2" stroke="#7a4a2a" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round" fill="none"/>
      ${sabuk(w, h, o, "#0f1830")}`, 30),
  };
  // ISTRI & ANAK BAJAK LAUT: baju samfu (jaket berkancing tali + celana), sanggul rendah
  const samfu = (baju, celana, rambut, anak) => ({
    label: anak ? "Anak bajak laut" : "Istri bajak laut", bodyWidth: anak ? 46 : 50, waistWidth: anak ? 40 : 44, bodyHeight: anak ? 52 : 62, legLength: anak ? 64 : 90, neck: 7, knee: [2, -2],
    shoe: "#2a1e16", armOffset: { x: 4, y: 1 }, alas: celana,
    renderHairBack: anak ? undefined : rambutBelakang(rambut),
    renderHeadGear: () => anak
      ? `<path d="M -44 -6 C -44 -38, -20 -48, 0 -48 C 22 -48, 44 -38, 44 -6 C 36 -20, 18 -26, 0 -26 C -18 -26, -36 -20, -44 -6 Z" fill="${rambut}" stroke="${S}" stroke-width="4"/><circle cx="0" cy="-50" r="9" fill="${rambut}" stroke="${S}" stroke-width="3"/>`
      : `<path d="M -45 -2 C -46 -38, -20 -50, 0 -50 C 22 -50, 46 -38, 45 -2 C 38 -22, 22 -30, 0 -30 C -20 -30, -38 -22, -45 -2 Z" fill="${rambut}" stroke="${S}" stroke-width="4"/><ellipse cx="-30" cy="-36" rx="14" ry="12" fill="${rambut}" stroke="${S}" stroke-width="3.5"/>`,
    renderBody: (w, h, o) => `
      <path d="M ${-w/2 + 5} 0 L ${w/2 - 5} 0 Q ${w/2} 4 ${w/2} 12 L ${o.waistWidth/2 + 4} ${h + 6} L ${-o.waistWidth/2 - 4} ${h + 6} L ${-w/2} 12 Q ${-w/2} 4 ${-w/2 + 5} 0 Z" fill="${baju}" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -8 0 Q 4 10 12 12 L 12 ${h + 4}" stroke="${S}" stroke-width="2.5" fill="none"/>
      ${[16, 28, 40].map((y) => `<path d="M 6 ${y} h 12" stroke="${S}" stroke-width="3" stroke-linecap="round"/>`).join("")}`,
  });
  E.OUTFITS.istri_a = samfu("#7fa8c9", "#2a3550", "#15110f");
  E.OUTFITS.istri_b = samfu("#c97f8f", "#3a2a2a", "#15110f");
  E.OUTFITS.istri_c = samfu("#9fbf8a", "#3a3a2a", "#2a1a14");
  E.OUTFITS.anak_a = samfu("#e0b050", "#3a3a2a", "#15110f", true);
  E.OUTFITS.anak_b = samfu("#e07a50", "#2a3550", "#15110f", true);
  // TAMU RUMAH JUDI
  // prop: ikat kepala merah milik Zheng Yi (dipegang Shi Yang saat berduka)
  if (E.PROPS) E.PROPS.ikat_merah = () => `<path d="M -16 -6 Q 0 -12 16 -6 L 14 6 Q 0 0 -14 6 Z" fill="#E53935" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/><path d="M 12 4 L 20 22 L 8 16 Z M -12 4 L -18 24 L -6 14 Z" fill="#E53935" stroke="#141414" stroke-width="2.2" stroke-linejoin="round"/>`;
  E.OUTFITS.tamu_judi = Object.assign(kapten("#7a5a2a", true), { label: "Tamu rumah judi" });
})();
