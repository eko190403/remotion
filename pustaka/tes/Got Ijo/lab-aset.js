/* LAB ASET "GOT IJO": node ../"Air Hujan"/lembar.js tidak dipakai; pakai: node lembar.js LabAset.html LabIjo _cek/aset.jpg 1 99 1 360 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.2, ambang: 1.5, ao: 0 } }), { v3, scene } = K, P = Math.PI, PI = PropIjo, N = {};
  ["bimo", "pak_darmo", "pengepul"].forEach((n) => (N[n] = K.tk(n)));
  const BENDA = {}, bd = (n, o) => { BENDA[n] = o; scene.add(o); return o; }, KARTU = [];
  const L = Lele.buat(scene, { n: 120 });
  const kartu = (n, p, l, mm, a) => KARTU.push({ t: KARTU.length * 3, d: 3, n, w: "siang", m: "cerah", sisip: true, lebar: true, luncur: false, isi: 1.35, c: () => ({ p: v3(...p), l: v3(...l), mm, gg: 0 }), a: (s, t) => { lepas(); L.atur([]); a && a(s, t); L.update(t); } });
  const diri = (k, x, z, a, t, e) => { Gerak.diam(k, t, { asal: [x, z], arah: a || 0 }); k.root.visible = true; k.setEkspresiLangsung(e || "kalem"); k.tangan("L", "santai"); k.tangan("R", "santai"); };
  const taruh = (o, x, y, z, ry, rx, rz) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; };
  const X0 = 40, Z = 4;
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: new THREE.Color("#8fa860").convertSRGBToLinear(), roughness: 0.95 })); tanah.rotation.x = -P / 2; tanah.position.set(X0, 0, Z); tanah.receiveShadow = true; scene.add(tanah);
  const k1 = bd("k1", PI.kolamTerpal({})), k2 = bd("k2", PI.kolamTerpal({})), k3 = bd("k3", PI.kolamTerpal({}));
  const pen = bd("pen", PI.peneduh({})), tb = bd("tb", PI.timbangan()), wg = bd("wg", PI.wajanGoreng()), lap = bd("lap", PI.lapakCrispy({})), mt = bd("mt", Properti.motorMatic({ warna: "#c8202a" }));
  const sr = bd("sr", PI.serokAzolla({})), ta = bd("ta", PI.tumpukAzolla({})), el = bd("el", PI.emberLele({ n: 9 })), bs = bd("bs", PI.basket({})), bc = bd("bc", PI.bungkusCrispy()), lc = bd("lc", PI.leleCrispy({ s: 0.8 })), l1 = bd("l1", PI.lele({ s: 1.2 }));
  const gd = bd("gd", PI.godam()), pu = bd("pu", PI.puing({})), kr = bd("kr", PropLele.karung({ buka: true })), bk = bd("bk", PropHujan.buku()), ep = bd("ep", PropLele.emberPelet({ isi: 0.8 }));
  const meja = bd("meja", new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: new THREE.Color("#a87a4c").convertSRGBToLinear(), roughness: 0.8 }))); meja.receiveShadow = true;
  const pA = PI.penjelasAzolla(), pL = PI.penjelasLipat(); bd("pA", pA.grup); bd("pL", pL.grup);
  const lepas = () => { Object.values(BENDA).forEach((o) => (o.visible = false)); Object.values(N).forEach((k) => (k.root.visible = false)); };
  const lele = (kol, mode, n) => { const b = kol.userData.batas, y = kol.position.y + kol.userData.mukaAir(); return { mode, n, pusat: v3(kol.position.x, y, kol.position.z), r: 0.6, y, batas: [b[0] + kol.position.x, b[1] + kol.position.x, b[2] + kol.position.z, b[3] + kol.position.z], kuat: 1 }; };

  kartu("A1 kolam terpal: kosong / air+lele / azolla penuh", [X0, 2.9, Z + 5.2], [X0, 0.55, Z], 40, (s, t) => {
    taruh(k1, X0 - 2.35, 0, Z); k1.userData.air(0.05); k1.userData.azolla(0);
    taruh(k2, X0, 0, Z); k2.userData.air(0.8); k2.userData.azolla(0);
    taruh(k3, X0 + 2.5, 0, Z); k3.userData.air(0.8); k3.userData.azolla(1, 0, t); L.atur([lele(k2, "berebut", 24)]); });
  kartu("A2 azolla: 30% / 70% hijau / merah kepanasan", [X0, 2.7, Z + 4.6], [X0, 0.6, Z], 40, (s, t) => {
    taruh(k1, X0 - 2.5, 0, Z); k1.userData.air(0.8); k1.userData.azolla(0.3, 0, t); taruh(k2, X0, 0, Z); k2.userData.air(0.8); k2.userData.azolla(0.7, 0, t); taruh(k3, X0 + 2.5, 0, Z); k3.userData.air(0.8); k3.userData.azolla(0.8, 0.8, t); });
  kartu("A3 makro azolla di muka air", [X0 + 0.2, 1.15, Z + 0.55], [X0, 0.66, Z], 40, (s, t) => { taruh(k2, X0, 0, Z); k2.userData.air(0.8); k2.userData.azolla(0.85, 0, t); L.atur([lele(k2, "tenang", 10)]); });
  kartu("A4 peneduh spanduk di atas kolam", [X0 + 2.5, 2.6, Z + 4.6], [X0, 1.1, Z], 32, (s, t) => { taruh(k2, X0, 0, Z); k2.userData.air(0.8); k2.userData.azolla(1, 0.1, t); taruh(pen, X0, 0, Z); pen.userData.bentang(1); });
  kartu("A5 serok azolla, tumpukan, ember lele kecil, basket, karung + ember pelet", [X0 + 0.2, 1.5, Z + 2.6], [X0 + 0.2, 0.25, Z], 36, (s, t) => {
    taruh(sr, X0 - 1.3, 0.02, Z, 0, 0, -1.35); taruh(ta, X0 - 0.4, 0, Z + 0.3); taruh(el, X0 + 0.1, 0, Z + 0.2); taruh(bs, X0 + 0.8, 0, Z); taruh(kr, X0 + 1.6, 0, Z - 0.2); taruh(ep, X0 + 1.2, 0, Z + 0.5); });
  kartu("A6 timbangan dacin pengepul + pengepul", [X0 + 0.5, 1.6, Z + 4.0], [X0, 1.1, Z], 34, (s, t) => { taruh(tb, X0, 0, Z); diri(N.pengepul, X0 + 0.8, Z + 0.4, -0.6, t, "kalem"); });
  kartu("A7 wajan goreng lele + lele mentah + crispy", [X0, 1.35, Z + 1.3], [X0, 0.85, Z], 40, (s, t) => { taruh(meja, X0, 0.75, Z); taruh(wg, X0 - 0.25, 0.775, Z); wg.userData.goreng(t, 1); taruh(l1, X0 + 0.32, 0.8, Z + 0.12, 0.3); taruh(lc, X0 + 0.45, 0.79, Z - 0.15); taruh(bc, X0 + 0.15, 0.775, Z - 0.2); });
  kartu("A8 lapak lele crispy (depan sekolah)", [X0, 1.4, Z + 2.6], [X0, 0.8, Z], 36, (s, t) => { taruh(lap, X0, 0, Z); diri(N.bimo, X0, Z - 0.7, 0, t, "senang"); });
  kartu("A9 godam, puing garasi, motor matic", [X0 + 0.6, 1.7, Z + 4.2], [X0, 0.5, Z], 34, (s, t) => { taruh(pu, X0 - 1.0, 0, Z); taruh(gd, X0 - 0.2, 0.05, Z + 0.5, 0, 0, -1.4); taruh(mt, X0 + 1.4, 0, Z - 0.2, -0.4); });
  kartu("A10 buku catatan", [X0, 1.45, Z + 0.55], [X0, 0.78, Z], 40, (s, t) => { taruh(meja, X0, 0.75, Z); taruh(bk, X0, 0.775, Z); bk.userData.tulis([{ t: "Modal  Rp7.000.000" }, { t: "300 kg × Rp20.000" }, { t: "= Rp6.000.000" }, { t: "Rugi  −Rp1.000.000", merah: true }], 99, 1, 1); });
  kartu("A11 penjelas azolla: N2 → ganggang biru → protein", [X0, 1.35, Z + 4.4], [X0, 1.3, Z], 36, (s, t) => { taruh(pA.grup, X0, 0, Z); pA.set({ zoom: 1, nitrogen: 1, protein: 1 }, t); });
  kartu("A12 penjelas lipat dua: hari 0 / 3 / 6", [X0, 1.9, Z + 2.3], [X0, 0.05, Z], 30, (s, t) => { taruh(pL.grup, X0, 0, Z); pL.set({ hari: 6 }); });
  kartu("A13 makro: lele mentah, crispy, bungkus, ember lele", [X0, 1.45, Z + 0.85], [X0, 0.78, Z], 32, (s, t) => { taruh(meja, X0, 0.75, Z); taruh(l1, X0, 0.81, Z + 0.25, 0.1); taruh(lc, X0 + 0.02, 0.8, Z + 0.05, -0.1); taruh(bc, X0 + 0.2, 0.775, Z - 0.2); taruh(el, X0 - 0.2, 0.775, Z - 0.22); });
  kartu("C1 skala: Bimo + Pak Darmo + kolam", [X0, 1.9, Z + 5.5], [X0, 0.7, Z], 32, (s, t) => { taruh(k2, X0 + 0.8, 0, Z - 0.6); k2.userData.air(0.8); k2.userData.azolla(1, 0, t); diri(N.bimo, X0 - 0.8, Z + 0.5, 0.3, t, "senang"); diri(N.pak_darmo, X0 - 1.8, Z + 0.6, 0.5, t, "licik"); });
  K.mulai({ nama: "LabIjo", DUR: KARTU.length * 3, SHOT: KARTU, BENDA: Object.values(BENDA), KATA: [], pusatZ: true, SUB: { kata: 2 }, GRADE: { cerah: { sat: 1.08, kon: 1.06, suhu: 0.05, exp: 0.74, vig: 0.16 } }, reset() {} });
  window.LabIjo.SHOT = KARTU; window.LabIjo.K = K;
})();
