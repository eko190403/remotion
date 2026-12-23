/* LAB "POHON DIKULITI": node lembar.js Lab.html LabPohon LEMBAR_ASET_PROPERTI.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PP = PropPohon, N = {};
  K.R.shadowMap.enabled = true; K.R.shadowMap.type = THREE.PCFSoftShadowMap;
  ["galih", "togar_juragan", "pak_harso"].forEach((n) => (N[n] = K.tk(n)));
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: new THREE.Color("#7a9a4a").convertSRGBToLinear(), roughness: 1 })); tanah.rotation.x = -P / 2; tanah.receiveShadow = true; scene.add(tanah);
  const BENDA = {}, bd = (n, o) => { BENDA[n] = o; scene.add(o); return o; }, KARTU = [];
  const kartu = (n, w, p, l, mm, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w, m: w === "malam" ? "malam" : "cerah", sisip: true, lebar: true, luncur: false, isi: w === "malam" ? 0.3 : 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { a && a(s, t); } });
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const taruh = (o, x, y, z, ry, rx, rz) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; };
  const meja = bd("meja", new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: new THREE.Color("#a87a4c").convertSRGBToLinear(), roughness: 0.8 }))); meja.receiveShadow = true;
  const palang = bd("palang", new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x5a3a20 }))); palang.rotation.z = P / 2;
  const Y = 1.0, mj = () => taruh(meja, 0, Y - 0.025, 0);
  const PH = {}; [["awal", {}], ["kerat", { kerat: 1, lebar: 0.012 }], ["lebar", { kerat: 1, lebar: 0.05, layu: 0.7 }], ["mati", { kerat: 1, lebar: 0.05, mati: 1, lumpur: 1 }], ["bunga", { kerat: 1, bunga: 1 }], ["buah", { kerat: 1, buah: 1 }]].forEach(([n, q], i) => { PH[n] = bd("p_" + n, PP.pohon({ seed: 9 + i * 3 })); PH[n].userData.set(q); });
  const PHk = bd("p_kerat_sebagian", PP.pohon({ seed: 9 })); PHk.userData.set({ kerat: 0.6, lebar: 0.012 });
  const d1 = bd("d1", PP.dompol({ seed: 1 })), d2 = bd("d2", PP.dompol({ seed: 2, kecil: true })), d3 = bd("d3", PP.dompol({ seed: 3, keriput: true, kecil: true })), d4 = bd("d4", PP.dompol({ seed: 4, kering: true }));
  const k1 = bd("k1", PP.kelengkeng({})), k2 = bd("k2", PP.kelengkeng({ kupas: 1 })), k3 = bd("k3", PP.kelengkeng({ kering: 1 })), k4 = bd("k4", PP.kelengkeng({ kering: 1, kupas: 1 }));
  const ps = bd("ps", PP.pisau()), al = bd("al", PP.alat()), kk = bd("kk", PP.kulitKupas()), em = bd("em", PP.emberLumpur()), tp = bd("tp", PP.tumpuk({ keriput: 1 })), jm = bd("jm", PP.jemuran({ kering: 1 }));
  const ka = bd("ka", PP.kantong()), gl = bd("gl", PP.gelas()), kr = bd("kr", PP.karung()), lp1 = bd("lp1", PP.lapak({ kecil: true })), lp2 = bd("lp2", PP.lapak({ mode: "kering", teks: "KELENGKENG KERING", sub: "70rb / kg" })), pj = PP.penjelas(); bd("pj", pj.grup);
  const tb = bd("tb", PropMangga.timbangan()), bk = bd("buku", PropHujan.buku({}));
  const sembunyi = () => { Object.values(BENDA).forEach((o) => (o.visible = false)); Object.values(N).forEach((k) => (k.root.visible = false)); };
  const SET = (a) => (s, t) => { sembunyi(); a(s, t); };
  const pohonK = (n, nama) => kartu(nama, "siang", [0, 2.5, 10.5], [0, 2.4, 0], 36, SET(() => taruh(PH[n], 0, 0, 0)));
  pohonK("awal", "A1 pohon kelengkeng: awal (sebelum dikerat)");
  pohonK("bunga", "A2 pohon: berbunga serempak (malai krem)");
  pohonK("buah", "A3 pohon: berbuah lebat");
  pohonK("lebar", "A4 pohon: irisan kelebaran → layu");
  pohonK("mati", "A5 pohon: mati (daun gugur, ditambal lumpur)");
  const kt = (ph, kam) => { ph.position.set(0, 0, 0); ph.rotation.set(0, 0, 0); ph.updateMatrixWorld(true); const p = ph.userData.titikKerat(0); return [[p.x + 0.15, p.y + 0.12, p.z + 0.65 * (kam || 1)], [p.x, p.y, p.z - 0.05]]; };
  { const [c, l] = kt(PH.kerat); kartu("A6 dekat: cincin kerat rapi (0,5 cm, alat)", "siang", c, l, 40, SET(() => taruh(PH.kerat, 0, 0, 0))); }
  { const [c, l] = kt(PHk); kartu("A6b dekat: kulit sedang dikupas (60%)", "siang", c, l, 40, SET(() => { taruh(PHk, 0, 0, 0); const p = PHk.userData.titikKerat(0.4); taruh(kk, p.x + 0.12, 0, p.z + 0.25, 0.4); })); }
  { const [c, l] = kt(PH.lebar); kartu("A7 dekat: irisan kelebaran (5 cm)", "siang", c, l, 40, SET(() => taruh(PH.lebar, 0, 0, 0))); }
  { const [c, l] = kt(PH.mati); kartu("A7b dekat: luka ditambal lumpur", "siang", c, l, 40, SET(() => taruh(PH.mati, 0, 0, 0))); }
  const dk = (ph) => { ph.position.set(0, 0, 0); ph.rotation.set(0, 0, 0); ph.updateMatrixWorld(true); const d = ph.userData.dompol.filter((x) => x.visible).sort((a, b) => b.getWorldPosition(new THREE.Vector3()).z - a.getWorldPosition(new THREE.Vector3()).z)[0], p = d.getWorldPosition(new THREE.Vector3()); return [[p.x + 0.3, p.y - 0.4, p.z + 1.2], [p.x, p.y - 0.12, p.z]]; };
  { const [c, l] = dk(PH.buah); kartu("A8 dekat: dompol kelengkeng di pohon", "siang", c, l, 40, SET(() => taruh(PH.buah, 0, 0, 0))); }
  kartu("A9 dompol: besar / kecil / keriput / kering", "siang", [0, 1.36, 0.95], [0, 1.4, 0], 40, SET(() => { taruh(palang, 0, 1.55, 0, 0, 0, P / 2); [d1, d2, d3, d4].forEach((d, i) => taruh(d, (i - 1.5) * 0.16, 1.55, 0)); }));
  kartu("A10 makro buah: utuh / kupas / kering / kering kupas", "siang", [0, 1.07, 0.3], [0, 1.012, 0], 40, SET(() => { mj(); [k1, k2, k3, k4].forEach((k, i) => taruh(k, (i - 1.5) * 0.04, Y + 0.027, 0)); }));
  kartu("A11 pisau + alat dua gergaji", "siang", [0, 1.35, 0.55], [0.02, 1.0, 0], 40, SET(() => { mj(); taruh(ps, -0.12, Y + 0.016, 0.08, 0.3); taruh(al, -0.05, Y + 0.02, -0.1, -0.2); }));
  kartu("A11b makro: celah dua mata gergaji", "siang", [0.4, 1.04, 0.012], [0.24, 1.018, 0], 45, SET(() => { mj(); taruh(al, 0, Y + 0.02, 0, 0); }));
  kartu("A12 ember lumpur + kulit kupasan", "siang", [0, 1.0, 1.2], [0, 0.15, 0], 40, SET(() => { taruh(em, -0.15, 0, 0); taruh(kk, 0.25, 0, 0.1, 0.6); }));
  kartu("A13 tumpukan buangan keriput (di batu)", "siang", [0, 1.1, 1.4], [0, 0.05, 0], 40, SET(() => taruh(tp, 0, 0, 0)));
  kartu("A14 jemuran kelengkeng kering", "siang", [0, 1.8, 2.0], [0, 0, 0], 40, SET(() => taruh(jm, 0, 0, 0)));
  kartu("A15 kemasan kering + gelas wedang", "siang", [0, 1.2, 0.6], [0, 1.08, 0], 40, SET(() => { mj(); taruh(ka, -0.08, Y, 0); taruh(gl, 0.1, Y, 0.04); }));
  kartu("A16 lapak segar (besar + kecil)", "siang", [0, 1.6, 4.0], [0, 1.0, 0], 38, SET((s, t) => { taruh(lp1, 0, 0, 0); diri(N.galih, 0.2, -0.7, 0, t, "senang"); }));
  kartu("A17 lapak kelengkeng kering", "siang", [0, 1.6, 4.0], [0, 1.0, 0], 38, SET((s, t) => { taruh(lp2, 0, 0, 0); taruh(kr, -1.2, 0, -0.2); diri(N.galih, 0.2, -0.7, 0, t, "senang"); }));
  kartu("A18 timbangan + dompol", "siang", [0, 1.32, 0.6], [0, 1.12, 0], 40, SET(() => { mj(); taruh(tb, 0, Y, 0); tb.userData.berat(1.0); taruh(d1, 0, Y + 0.25, 0.02, 0, P / 2 - 0.2); }));
  kartu("A19 penjelas: gula turun lewat kulit ke akar", "siang", [0, 1.3, 4.2], [0, 1.1, 0], 40, SET((s, t) => { taruh(pj.grup, 0, 0, 0); pj.set({ alir: t }); }));
  kartu("A20 penjelas: kulit putus, gula numpuk, berbunga", "siang", [0, 1.3, 4.2], [0, 1.1, 0], 40, SET((s, t) => { taruh(pj.grup, 0, 0, 0); pj.set({ potong: 1, alir: t, numpuk: 1, bunga: 1 }); }));
  kartu("A21 penjelas: irisan kelebaran, akar kelaparan", "siang", [0, 1.3, 4.2], [0, 1.1, 0], 40, SET((s, t) => { taruh(pj.grup, 0, 0, 0); pj.set({ potong: 1, alir: t, numpuk: 0.6, lapar: 1 }); }));
  kartu("A22 buku catatan", "siang", [0, 1.45, 0.45], [0, 1.0, 0], 40, SET(() => { mj(); const b = taruh(bk, 0, Y, 0); b.userData.tulis([{ t: "Laku 300 kg × Rp30.000" }, { t: "= Rp9.000.000" }, { t: "Modal Rp11.000.000" }, { t: "Rugi −Rp2.000.000", merah: true }], 99, 1, 1); }));
  kartu("C1 skala: Galih mengerat + Togar + Pak Harso", "siang", [0, 1.8, 9.0], [0, 1.5, 0], 34, SET((s, t) => { taruh(PH.kerat, 0, 0, -0.6); diri(N.galih, 0.45, -0.25, -P / 2 - 0.3, t, "datar"); diri(N.togar_juragan, 1.8, 1.2, -0.5, t, "senang"); diri(N.pak_harso, -1.6, 1.0, 0.4, t, "marah"); }));
  K.mulai({ nama: "LabPohon", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabPohon.SHOT = KARTU; window.LabPohon.R = K.R; window.LabPohon.K = K;
})();
