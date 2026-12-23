/* SET LEMPAR KOIN — satu dunia, 4 lokasi (dipakai Lab_Set & adegan final). Pasang setelah set-kampung3d.js & suasana-waktu3d.js.
   SetKoin.buat(K) -> { T: titik-titik lokasi, lampuWarung[], lampuTeras, lampuDapur, update(t) }
   Lokasi (semua menghadap kamera di +Z kecuali disebut):
   - JALAN kampung malam: SetKampung.jalan di asal (jalan tanah sepanjang X di z 0, rumah di z -6,2), lampu tiang tiap 9 m di z -2,0.
   - WARUNG tenda: x 6, z 3,4 (seberang rumah), sisi terbuka menghadap -Z (jalan). Meja memanjang ke Z; Joni di x-0,55 menghadap +X, Sinta x+0,55 menghadap -X.
   - TERAS sore: rumah kampung dibenamkan 0,36 m di x -30, z -6 (lantai teras rata tanah, y 0). Joni & Dimas duduk berdampingan menghadap +Z.
   - RUMAH DALAM (meja makan, malam, lampu dapur putih dingin): SetKampung.rumahDalam di x 60. Joni duduk menghadap +Z.
   Ukuran kursi/meja untuk tokoh chibi: kursi 0,31, meja 0,55 (lihat memori pose-tangan-benar). */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, SK = SetKampung, SW = SuasanaWaktu, PR = Properti;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const box = (w, h, d, m, par, x, y, z) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const cyl = (rt, rb, h, m, par, x, y, z, seg) => { const o = new T3.Mesh(new T3.CylinderGeometry(rt, rb, h, seg || 14), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const kanvasTx = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  // gelas teh (kaca bening + teh cokelat), isi 0..1
  function gelasTeh(isi) {
    const g = new T3.Group();
    const kaca = new T3.Mesh(new T3.CylinderGeometry(0.036, 0.03, 0.11, 18, 1, true), new T3.MeshStandardMaterial({ color: lin("#dfeef2"), roughness: 0.05, transparent: true, opacity: 0.35, side: T3.DoubleSide })); kaca.position.y = 0.055; g.add(kaca);
    const teh = cyl(0.033, 0.028, 0.09 * (isi == null ? 0.85 : isi), mat("#9a4a1a", 0.2, { transparent: true, opacity: 0.88 }), g, 0, 0.045 * (isi == null ? 0.85 : isi) + 0.004, 0, 18);
    cyl(0.03, 0.03, 0.006, mat("#cfe0e4", 0.1), g, 0, 0.003, 0, 18); g.userData.teh = teh; return g;
  }
  // bangku kayu panjang (tinggi 0,31) untuk warung
  function bangku(panjang) {
    const g = new T3.Group(), k = mat("#7a5232", 0.75); box(panjang, 0.035, 0.26, k, g, 0, 0.31 - 0.018, 0);
    for (const x of [-panjang / 2 + 0.06, panjang / 2 - 0.06]) for (const z of [-0.09, 0.09]) box(0.035, 0.29, 0.035, k, g, x, 0.145, z);
    return g;
  }

  function buat(K) {
    const { scene, add, v3 } = K, T = {};
    // ================= JALAN KAMPUNG (malam) =================
    const J = SK.jalan(scene, v3(0, 0, 0), { bersih: [[-13, -0.5], [2, 9]] });   // jalur jalan Joni & area warung bebas pisang/kelapa di depan kamera
    T.jalan = { z: 0.6, lampuZ: -2.0 };
    const lampuJalan = [];
    for (let x = -13.5; x <= 18; x += 9) {
      const lt = PR.lampuTiang(); lt.position.set(x, 0, -2.0); scene.add(lt);
      lampuJalan.push(SW.lampu(scene, v3(x + 0.42, 2.33, -2.0), { warna: "#ffc46a", kuat: 2.4, jarak: 9, r: 0.06, haloUk: 1.4 }));
    }

    // ================= WARUNG TENDA (malam) =================
    const W = new T3.Group(); W.position.set(6, 0, 3.4); scene.add(W); W.name = "warung tenda"; W.updateMatrixWorld(true);   // three lama: localToWorld TIDAK memperbarui matriks sendiri
    const tiang = mat("#8a8a90", 0.4, { metalness: 0.6 }), terpalTx = kanvasTx(512, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f2efe6" : "#1f6fb8"; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } c.fillStyle = "rgba(0,0,0,.08)"; for (let i = 0; i < 300; i++) c.fillRect(rnd() * w, rnd() * h, 2, 2); });
    const terpal = new T3.MeshStandardMaterial({ map: terpalTx, roughness: 0.8, side: T3.DoubleSide });
    for (const [x, z, h] of [[-1.3, -1.15, 2.3], [1.3, -1.15, 2.3], [-1.3, 1.45, 2.05], [1.3, 1.45, 2.05]]) cyl(0.025, 0.025, h, tiang, W, x, h / 2, z, 8);
    { const atap = new T3.Mesh(new T3.PlaneGeometry(2.9, 2.85), terpal); atap.rotation.x = -P / 2 + 0.09; atap.position.set(0, 2.2, 0.15); atap.castShadow = atap.receiveShadow = true; W.add(atap); }
    { const tepi = kanvasTx(1024, 128, (c, w, h) => { c.fillStyle = "#c8281e"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff6d8"; c.font = "900 78px Impact, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("WARUNG MAS GINO • KOPI • TEH • MIE", w / 2, h / 2 + 4); });
      const sp = new T3.Mesh(new T3.PlaneGeometry(2.9, 0.34), new T3.MeshStandardMaterial({ map: tepi, roughness: 0.8, side: T3.DoubleSide })); sp.position.set(0, 2.08, -1.22); sp.rotation.y = P; W.add(sp); }   // dibaca dari jalan (-Z)
    // dinding terpal belakang & kiri (latar penjual), kanan terbuka setengah
    { const b = new T3.Mesh(new T3.PlaneGeometry(2.7, 2.0), terpal); b.position.set(0, 1.02, 1.47); b.rotation.y = P; W.add(b);
      const s = new T3.Mesh(new T3.PlaneGeometry(2.6, 2.0), terpal); s.position.set(-1.32, 1.05, 0.15); s.rotation.y = P / 2; W.add(s); }
    // meja panjang bertaplak kotak-kotak (memanjang ke Z), dua bangku
    const meja = PR.meja({ lebar: 0.7, dalam: 1.5, tinggi: 0.55, warna: "#7a5232" }); meja.position.set(0, 0, 0.05); W.add(meja); const MY = meja.userData.atas;
    { const tp = kanvasTx(256, 256, (c, w, h) => { c.fillStyle = "#f4f0e6"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(200,40,40,.75)"; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 16, h); c.fillRect(0, i * 32, w, 16); } }); tp.wrapS = tp.wrapT = T3.RepeatWrapping; tp.repeat.set(2, 4);
      const tl = new T3.Mesh(new T3.PlaneGeometry(0.76, 1.56), new T3.MeshStandardMaterial({ map: tp, roughness: 0.6 })); tl.rotation.x = -P / 2; tl.position.set(0, MY + 0.002, 0.05); tl.receiveShadow = true; W.add(tl); }
    const bJ = bangku(1.3); bJ.rotation.y = P / 2; bJ.position.set(-0.58, 0, 0.05); W.add(bJ);
    const bS = bangku(1.3); bS.rotation.y = P / 2; bS.position.set(0.58, 0, 0.05); W.add(bS);
    // di meja: 2 gelas teh, toples kerupuk, botol kecap, sendok garpu dalam gelas
    const gJ = gelasTeh(0.85); gJ.position.set(-0.17, MY, -0.05); W.add(gJ); const gS = gelasTeh(0.85); gS.position.set(0.17, MY, 0.08); W.add(gS);
    { const tpl = cyl(0.07, 0.07, 0.2, new T3.MeshStandardMaterial({ color: lin("#e8f4ff"), roughness: 0.05, transparent: true, opacity: 0.45 }), W, 0, MY + 0.1, 0.55, 18);
      for (let i = 0; i < 9; i++) { const kr = new T3.Mesh(new T3.SphereGeometry(0.03, 8, 6), mat("#f4d48a", 0.7)); kr.scale.y = 0.4; kr.position.set((rnd() - 0.5) * 0.08, MY + 0.03 + i * 0.018, 0.55 + (rnd() - 0.5) * 0.08); W.add(kr); }
      cyl(0.075, 0.075, 0.03, mat("#d83a2a", 0.5), W, 0, MY + 0.215, 0.55, 18);
      cyl(0.022, 0.026, 0.16, mat("#2a1a12", 0.3), W, 0.2, MY + 0.08, 0.5, 10); cyl(0.01, 0.012, 0.04, mat("#c8a020", 0.4), W, 0.2, MY + 0.18, 0.5, 8); }
    // gerobak di belakang-kiri; penjual berdiri di kanannya, badan utuh terlihat (bukan di balik gerobak): termos, panci, deretan gelas, rak mie
    const G = new T3.Group(); G.position.set(-0.6, 0, 1.17); W.add(G);
    box(1.0, 0.85, 0.5, mat("#5a7a8a", 0.6), G, 0, 0.425, 0); box(1.06, 0.04, 0.56, mat("#c8c8c8", 0.4, { metalness: 0.4 }), G, 0, 0.87, 0);
    cyl(0.09, 0.09, 0.32, mat("#d83a3a", 0.4), G, -0.33, 1.05, 0, 16); cyl(0.05, 0.05, 0.05, mat("#f2f2f2", 0.4), G, -0.33, 1.23, 0, 12);
    cyl(0.13, 0.12, 0.18, mat("#b8b8c0", 0.3, { metalness: 0.7 }), G, 0.02, 0.98, 0, 18);
    for (let i = 0; i < 3; i++) { const gl = gelasTeh(0); gl.position.set(0.22 + i * 0.1, 0.89, -0.08); G.add(gl); }
    { const rak = kanvasTx(256, 256, (c, w, h) => { const col = ["#e83a2a", "#f2c21a", "#2a9a4a", "#e86a1a"]; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { c.fillStyle = col[(r + k) % 4]; c.fillRect(k * 64 + 4, r * 64 + 4, 56, 56); c.fillStyle = "#fff"; c.fillRect(k * 64 + 12, r * 64 + 24, 40, 12); } });
      const rm = new T3.Mesh(new T3.PlaneGeometry(0.7, 0.7), new T3.MeshStandardMaterial({ map: rak, roughness: 0.7 })); rm.position.set(1.2, 1.5, 0.27); rm.rotation.y = P; G.add(rm); }
    // bohlam gantung (3) — kabel + lampu, bisa dimatikan satu-satu (lampuWarung[i].paksa(0))
    const lampuWarung = [];
    for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [0.1, 0.85]]) {
      cyl(0.004, 0.004, 0.3, mat("#111"), W, x, 2.03, z, 4);
      lampuWarung.push(SW.lampu(scene, W.localToWorld(v3(x, 1.86, z)), { warna: "#ffc878", kuat: 1.5, jarak: 5.5, r: 0.045, haloUk: 0.75 }));
    }
    W.updateMatrixWorld(true);
    T.warung = { grup: W, mejaY: MY, kursiJ: W.localToWorld(v3(-0.58, 0, 0.05)), kursiS: W.localToWorld(v3(0.58, 0, 0.05)), arahJ: P / 2, arahS: -P / 2, penjual: W.localToWorld(v3(0.14, 0, 1.12)), arahP: P,
      gelasJ: gJ, gelasS: gS, tengahMeja: W.localToWorld(v3(0, MY, 0.05)), depan: W.localToWorld(v3(0, 0, -1.6)) };

    // ================= TERAS (sore) =================
    const TR = new T3.Group(); TR.position.set(-30, -0.36, -6.0); scene.add(TR); TR.name = "teras"; TR.updateMatrixWorld(true);
    SK.rumahKampung(TR, 0, 0, 0, ["#9ad0ff", "#8ac0f0"], { atap: "#8a3a2a", kanopi: "#2aa86a", lebar: 5.4 });
    { const rk = TR.children[TR.children.length - 1]; rk.traverse((o) => { const g = o.geometry && o.geometry.parameters; if (!g) return; if ((g.depth === 1.6 && g.height === 0.06) || (g.height === 2.6 && g.radiusTop === 0.06)) o.visible = false; }); }   // tanpa kanopi & tiangnya: langit sore terang di atas kepala (HOOK.md H2)
    { const sg = new T3.Shape(); sg.moveTo(-3.2, 0); sg.lineTo(0, 1.5); sg.lineTo(3.2, 0); sg.lineTo(-3.2, 0);   // dinding segitiga (gevel) terang: loteng terbuka tampak gelap di atas frame hook
      const gv = new T3.Mesh(new T3.ShapeGeometry(sg), mat("#f2ead8", 0.85)); gv.position.set(0, 3.25, 2.27); TR.add(gv);
      for (let i = 1; i < 5; i++) box(6.4 - i * 1.25, 0.025, 0.01, mat("#d8ccb4", 0.85), TR, 0, 3.25 + i * 0.29, 2.28); }   // garis papan
    SK.rumahKampung(TR, -7.2, -1.2, 0.15, ["#ffe07a", "#f0d06a"], { atap: "#3a6a9a", kanopi: "#d8503a" });
    SK.rumahKampung(TR, 7.4, -0.8, -0.12, ["#f4c0e0", "#e4b0d0"], { atap: "#b8502a", kanopi: "#3a8ac8" });
    for (const [x, z, h] of [[-4.6, 1.8, 6], [4.8, 1.6, 5.4], [-10, 2.6, 6.4], [11, 3.2, 5.8]]) SK.kelapa(TR, x, z, h, 0.1);
    SK.pisang(TR, -4.4, 2.6); SK.pisang(TR, 4.6, 2.8); SK.semak(TR, -3.3, 3.0, 0.8); SK.semak(TR, 3.4, 3.1, 0.7);   // di samping teras, tidak di depan kamera
    // lantai teras diperlebar ke depan (semen) agar kursi + kamera muat: 5,4 × 2,4 m, rata tanah (y 0 dunia)
    box(5.4, 0.06, 4.2, mat("#a89a88", 0.9), TR, 0, 0.33, 3.65 + 2.1);
    const kD = PR.kursi({ tinggi: 0.31 }), kJ = PR.kursi({ tinggi: 0.31 });
    kD.position.set(-0.42, 0.36, 6.0); kD.rotation.y = 0.35; kJ.position.set(0.42, 0.36, 6.0); kJ.rotation.y = -0.35; TR.add(kD, kJ);
    // meja kecil + gelas kopi, sandal, pot
    { const mk = PR.meja({ lebar: 0.4, dalam: 0.4, tinggi: 0.4, warna: "#6a4a2a" }); mk.position.set(0, 0.36, 5.72); TR.add(mk); const gk = PR.gelasKopi ? PR.gelasKopi({}) : null; if (gk) { gk.position.set(0.05, 0.36 + 0.42, 5.72); gk.scale.setScalar(0.8); TR.add(gk); } }
    const lampuTeras = SW.lampu(scene, TR.localToWorld(v3(-0.3, 2.5, 2.42)), { warna: "#ffd28a", kuat: 1.8, jarak: 6, r: 0.05 })   // bohlam di dinding depan, di atas pintu;
    TR.updateMatrixWorld(true);
    T.teras = { kursiD: TR.localToWorld(v3(-0.42, 0.36, 6.0)), kursiJ: TR.localToWorld(v3(0.42, 0.36, 6.0)), arahD: 0.35, arahJ: -0.35, tengah: TR.localToWorld(v3(0, 0.36, 6.15)) };   // di luar kanopi: terang sore

    // ================= RUMAH DALAM (meja makan malam) =================
    SK.rumahDalam(scene, v3(60, 0, 0), {});
    const RD = new T3.Group(); RD.position.set(60.4, 0, -1.3); scene.add(RD); RD.name = "meja makan"; RD.updateMatrixWorld(true);
    const mM = PR.meja({ lebar: 1.0, dalam: 0.7, tinggi: 0.55, warna: "#8a5a32" }); RD.add(mM); const MMY = mM.userData.atas;
    const kM = PR.kursi({ tinggi: 0.31 }); kM.position.set(0, 0, -0.62); RD.add(kM);
    const kK = PR.kursi({ tinggi: 0.31 }); kK.position.set(0, 0, 0.62); kK.rotation.y = P; RD.add(kK);   // kursi kosong di seberang (sepi)
    // rice cooker, teko, toples di meja; tudung saji
    cyl(0.11, 0.11, 0.17, mat("#f2f2ee", 0.4), RD, -0.36, MMY + 0.085, -0.12, 18); cyl(0.1, 0.1, 0.035, mat("#d8d8d4", 0.4), RD, -0.36, MMY + 0.19, -0.12, 18);
    cyl(0.055, 0.07, 0.16, mat("#3a7ab8", 0.4), RD, 0.38, MMY + 0.08, -0.05, 14);
    const lampuDapur = SW.lampu(scene, RD.localToWorld(v3(0, 1.95, -0.1)), { warna: "#e8f0ff", kuat: 1.6, jarak: 5.5, r: 0.05, haloUk: 0.7 });
    cyl(0.004, 0.004, 0.9, mat("#111"), RD, 0, 2.45, -0.1, 4);
    RD.updateMatrixWorld(true);
    T.dapur = { kursiJ: RD.localToWorld(v3(0, 0, -0.62)), arahJ: 0, piring: RD.localToWorld(v3(0.02, MMY, -0.1)), hp: RD.localToWorld(v3(0.3, MMY, -0.22)), mejaY: MMY, grup: RD };

    return { T, lampuWarung, lampuTeras, lampuDapur, lampuJalan, update(t) { J.update(t); } };
  }
  window.SetKoin = { buat, gelasTeh, bangku };
})();
