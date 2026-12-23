/* LAB "JANGAN RUSH": node lembar.js Lab.html LabRush _cek/aset.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PR = PropRush, S = SetRush.buat(K), N = {};
  ["raka", "pak_broto", "mang_ujo", "bu_yayuk", "wati", "pak_haji"].forEach((n) => (N[n] = K.tk(n)));
  const BENDA = {}, bd = (n, o) => { BENDA[n] = o; scene.add(o); return o; }, KARTU = [];
  const kartu = (n, w, p, l, mm, a, ex) => KARTU.push(Object.assign({ t: KARTU.length * 3, d: 3, n, w, m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { S.lampu(w === "malam" ? 1 : 0); S.atur({}); a && a(s, t); } }, ex || {}));
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const taruh = (o, x, y, z, ry, rx, rz) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); };
  // meja studio (hanya lab) di jalan z 4,6
  const meja = bd("mejaLab", new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: new THREE.Color("#a87a4c").convertSRGBToLinear(), roughness: 0.8 }))); meja.receiveShadow = true;
  const Y = 1.0, Z = 4.6, mj = () => taruh(meja, 0, Y - 0.025, Z);
  ["telur", "balut", "retak", "pecahRebus", "belah", "krat", "amplas", "emberPeram", "baskomAdonan", "garam", "senterGelas", "karung", "panciRebus", "pisau", "cobek", "wajanSaus", "ayam", "kotakAyam", "buku", "bukuTutup", "kalender", "bau", "barFarming"].forEach((n) => bd(n, PR[n]({})));
  const ter1 = bd("terawang1", PR.terawang(false)), ter2 = bd("terawang2", PR.terawang(true)), em2 = bd("emberBuka", PR.emberPeram()), bel2 = bd("belah2", PR.belah());
  const hp = [0, 1, 2].map((i) => bd("hp" + i, PR.hp({ layar: ["game", "kamera", "toko"][i] })));
  const lbl = ["PUSH RANK", "SKILL ISSUE", "NO DEBAT!"].map((t, i) => bd("lbl" + i, PR.labelGame(t, { lebar: 0.9, warna: ["#ffd21a", "#ff4a4a", "#2fe07a"][i] })));
  const sg2 = bd("senter2", PR.senterGelas()); const pj = S.penjelas;
  const JR = PR.JR;

  kartu("A1 telur: mulus, balut, retak, pecah, belah", "siang", [0, 1.3, 5.5], [0, 1.03, 4.6], 50, () => { mj(); taruh(BENDA.telur, -0.2, Y + JR, Z, 0.3, 0, P / 2); taruh(BENDA.balut, -0.1, Y + JR * 1.4, Z, 0, 0, P / 2); taruh(BENDA.retak, 0, Y + JR, Z, 0.5, 0, P / 2); taruh(BENDA.pecahRebus, 0.1, Y + JR, Z, -0.4, 0, P / 2); taruh(BENDA.belah, 0.21, Y + JR, Z, -0.5); });
  kartu("A2 belah makro (masir + minyak)", "siang", [0, 1.16, 4.95], [0.01, Y + JR, 4.6], 60, () => { mj(); taruh(BENDA.belah, -0.03, Y + JR, Z, 0.3); taruh(bel2, 0.05, Y + JR, Z + 0.02, -0.6); bel2.userData.minyak(0.3); });
  kartu("A3 terawang senter (mulus / retak)", "malam", [0, 1.2, 5.35], [0, 1.08, 4.6], 50, () => { mj(); const sg = BENDA.senterGelas; taruh(sg, -0.09, Y, Z); taruh(ter1, -0.09, Y + 0.12 + PR.TG * 0.42, Z, 0, 0.1); taruh(sg2, 0.09, Y, Z); taruh(ter2, 0.09, Y + 0.12 + PR.TG * 0.42, Z, 0.4, 0.1); });
  kartu("A4 krat, amplas, baskom, garam", "siang", [0.05, 1.7, 6.6], [0.05, 1.08, 4.6], 42, () => { mj(); taruh(BENDA.krat, -0.4, Y, Z, 0.2); taruh(BENDA.amplas, 0.0, Y, Z + 0.15, 0.5); taruh(BENDA.baskomAdonan, 0.22, Y, Z - 0.05); taruh(BENDA.garam, 0.52, Y, Z - 0.1, -0.3); });
  kartu("A5 ember peram tutup/buka + bau", "mendung", [0, 1.75, 6.6], [0, 1.15, 4.6], 40, (s, t) => { mj(); taruh(BENDA.emberPeram, -0.25, Y, Z); taruh(em2, 0.25, Y, Z); em2.userData.tutup(1); taruh(BENDA.bau, 0.25, Y + 0.3, Z + 0.02); BENDA.bau.userData.update(t, 1); });
  kartu("A6 panci, pisau, cobek, wajan saus", "siang", [0, 1.75, 6.6], [0, 1.08, 4.6], 42, (s, t) => { mj(); taruh(BENDA.panciRebus, -0.42, Y, Z); BENDA.panciRebus.userData.didih(t); taruh(BENDA.pisau, -0.1, Y + 0.008, Z + 0.2, 0.4); taruh(BENDA.cobek, 0.08, Y, Z); taruh(BENDA.wajanSaus, 0.45, Y, Z); });
  kartu("A7 ayam, kotak, buku tutup/buka", "siang", [0, 1.8, 6.5], [0, 1.03, 4.6], 44, () => { mj(); taruh(BENDA.ayam, -0.48, Y, Z + 0.1); taruh(BENDA.kotakAyam, -0.28, Y, Z + 0.05, 0.2); taruh(BENDA.bukuTutup, 0.02, Y, Z, 0.1); taruh(BENDA.buku, 0.4, Y, Z); BENDA.buku.userData.set(2, 4, 1, 1); });
  kartu("A8 buku hal 1 (rugi)", "malam", [0, 1.62, 4.98], [0, Y, 4.6], 45, () => { mj(); taruh(BENDA.buku, 0, Y, Z); BENDA.buku.userData.set(1, 2, 1, 1); });
  kartu("A9 HP gaming 3 layar", "siang", [0, 1.15, 5.45], [0, 1.08, 4.6], 50, () => { mj(); hp.forEach((h, i) => taruh(h, -0.11 + i * 0.11, Y + 0.085, Z, (i - 1) * 0.2, -0.15)); });
  kartu("A10 tulisan game + farming", "siang", [0, 1.6, 6.9], [0, 1.6, 3.2], 40, () => { taruh(lbl[0], -0.2, 2.25, 3.2); taruh(lbl[1], 0.2, 1.85, 3.2); taruh(lbl[2], -0.1, 1.45, 3.2); taruh(BENDA.barFarming, 0.1, 1.0, 3.2); BENDA.barFarming.userData.set(0.62); });
  kartu("A11 penjelas osmosis (proses)", "siang", [0, 1.6, 73.6], [0, 1.6, 70], 32, () => { pj.set({ pori: 1, garam: 0.6, air: 0.5, masir: 0.2 }); });
  kartu("A12 penjelas masir", "siang", [0, 1.6, 73.6], [0, 1.6, 70], 32, () => { pj.set({ pori: 0.3, garam: 1, air: 1, masir: 1 }); });

  kartu("S1 teras siang", "siang", [1.2, 1.6, 6.2], [0, 1.0, -1.2], 32, (s, t) => { S.atur({ krat: 6, ember: 4 }); diri(N.raka, 0.6, -0.1, 0, t); });
  kartu("S2 teras malam (bohlam)", "malam", [1.0, 1.55, 4.6], [0, 1.0, -1.2], 34, (s, t) => { S.atur({ krat: 3, ember: 8, emberBuka: 1 }); diri(N.raka, -0.9, 0.1, 0.3, t, "sedih"); });
  kartu("S3 konter HP", "siang", [-12.2, 1.5, 4.2], [-11, 1.2, -0.6], 34, (s, t) => { diri(N.mang_ujo, -11.1, -1.0, 0, t, "senang"); diri(N.raka, -10.3, 0.75, P + 0.4, t); });
  kartu("S4 warung kopi (Broto) dari teras", "siang", [2.5, 1.7, 0.0], [-1.2, 1.1, 7.0], 30, (s, t) => { diri(N.pak_broto, -1.2, 6.95, P, t, "licik"); diri(N.raka, 2.25, 1.8, -0.5, t); });
  kartu("S5 warung jaga malam", "malam", [11.3, 1.55, 4.8], [11, 1.15, -0.4], 34, (s, t) => { diri(N.raka, 11, -0.05, 0, t); diri(N.bu_yayuk, 10.0, 1.6, -0.5, t); });
  kartu("S6 lapak pasar", "siang", [34.4, 1.6, 8.4], [34, 1.2, 1.4], 30, (s, t) => { diri(N.raka, 34, 1.85, 0, t, "senang"); diri(N.wati, 33.3, 3.6, P, t); diri(N.pak_haji, 34.9, 3.7, P + 0.3, t); });
  kartu("S7 jalan + gerobak", "pagi", [3.0, 1.4, 9.2], [5.5, 1.0, 4.6], 32, (s, t) => { S.atur({ gerobak: true }); diri(N.raka, 4.9, 4.6, P / 2, t); });
  kartu("S8 udara teras", "siang", [2, 9, 9], [0, 0, -1], 28, (s, t) => { S.atur({ krat: 6, ember: 8 }); diri(N.raka, 0.6, -0.1, 0, t); });
  kartu("C1 pemeran", "siang", [0, 1.35, 7.4], [0, 0.95, 3.6], 34, (s, t) => { diri(N.raka, -0.5, 3.6, 0.15, t, "senang"); diri(N.pak_broto, 0.5, 3.6, -0.15, t, "licik"); });
  K.mulai({ nama: "LabRush", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabRush.SHOT = KARTU; window.LabRush.R = K.R; window.LabRush.K = K;
})();
