/* MANGGA MUDA — adegan 9:16 (naskah v2.3, VO vo/vo_susun.wav 129,7 dtk, DAFTAR_ADEGAN.md v1: 62 adegan, PLAN_STILL.md v1).
   Set: set-mangga.js · properti: properti-mangga.js (+ PropHujan, PropLebah, PropSepatu) · gerak: GM (gerak-mangga.js = GerakSepatu + GerakHujan) + GL + GI + GA + Gerak.
   Cek: node lembar.js Mangga_Muda.html ManggaMuda _cek/s1.jpg 1 20 1 270 · (dari tes) node cek-kamera.js "Mangga Muda/Mangga_Muda.html" ManggaMuda 6 */
(() => {
  "use strict";
  const K = Kerangka.buat({ sinematik: { bloom: 0.22, ambang: 1.45, ao: 0, ghost: 0 } }), { v3, scene, T3, ss, cl, lerp } = K, P = Math.PI, PM = PropMangga, S = SetMangga.buat(K), T = S.T;
  const GM = GerakMangga.buat(K), GH = GM, GI = GerakIjo.buat(K, GH), GL = GerakLebah.buat(K, GH);
  const KATA = window.KATA_MANGGA, DUR = +(KATA[KATA.length - 1][2] + 0.45).toFixed(3);
  // ---------- tokoh ----------
  const N = {}, tk = (a, n, l) => { N[a] = K.tk(n); N[a].D.label = l; return N[a]; };
  const sk = tk("sekar", "sekar", "Sekar"), sks = tk("sekarK", "sekar_kasir", "Sekar"), bd_ = tk("bandi", "pak_bandi", "Pak Bandi"),
    ih = [tk("ibu0", "ibu_hamil_a", "Ibu hamil"), tk("ibu1", "ibu_hamil_b", "Ibu hamil"), tk("ibu2", "ibu_hamil_c", "Ibu hamil")],
    tkA = tk("tkA", "tengkulak_kota_a", "Tengkulak kota"), tkB = tk("tkB", "tengkulak_kota_b", "Tengkulak kota"), kry = tk("kry", "tukang_manjat", "Karyawan"),
    wg = [tk("warga0", "bu_retno", "Warga"), tk("warga1", "mbah_giman", "Warga")];
  const BANDI = bd_;
  // ---------- benda ----------
  const BENDA = [], bd = (n, o) => { o.name = n; scene.add(o); BENDA.push(o); return o; }, tetap = (n, o) => { o.name = n; scene.add(o); return o; }, B = {};
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(h).convertSRGBToLinear(), roughness: r == null ? 0.85 : r }, ex || {}));
  const mesh = (g, m, par, x, y, z) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  B.kr = bd("keranjangTumpah", PM.keranjang({ seed: 51 }));
  B.jatuh = Array.from({ length: 30 }, (_, i) => bd("manggaJatuh" + i, PM.buah({ ukuran: 0.32 + 0.08 * ((i * 37) % 10) / 10, matang: 0 })));
  const tuangMangga = (u) => {   // mangga muda benar-benar mengalir keluar dari bibir keranjang ke lubang (u = waktu GM.tumpah)
    const Kr = B.kr; Kr.updateMatrixWorld(true); Kr.userData.isi(1 - ss((u - 0.42) / 0.95)); const bibir = Kr.localToWorld(v3(0, 0.2, 0.24)), maju = Kr.localToWorld(v3(0, 0, 1)).sub(Kr.localToWorld(v3(0, 0, 0))).setY(0).normalize(), sp = v3(maju.z, 0, -maju.x);
    B.jatuh.forEach((m, j) => { const tj = 0.42 + j * 0.032, dt = u - tj, h = (j * 0.618) % 1, h2 = (j * 0.371) % 1; if (dt < 0) return;
      const p = bibir.clone().addScaledVector(sp, (h - 0.5) * 0.3).addScaledVector(maju, (0.55 + 0.4 * h2) * dt).add(v3(0, -0.25 * dt - 4.9 * dt * dt, 0)); if (p.y < 0.09) return;
      taruh(m, p.x, p.y, p.z, h * 6 + dt * 9, dt * 7 + h2 * 3, h2 * 5); }); }; B.krKosong = [0, 1, 2, 3, 4, 5].map((i) => { const k = bd("krKosong" + i, PM.keranjang({ seed: 60 + i })); k.userData.isi(0); return k; });
  B.krPentil = bd("keranjangPentil", PM.keranjang({ seed: 71 })); B.krKecil = bd("keranjangKecil", PM.keranjang({ seed: 72 })); B.krKecil.scale.setScalar(0.6); B.krKecil.userData.isi(0.3);
  B.krBesar = [0, 1, 2, 3].map((i) => bd("krBesar" + i, PM.keranjang({ seed: 80 + i, muda: false })));
  B.krUlat = bd("krUlat", PM.keranjang({ seed: 90, muda: false })); B.krUlat.traverse((m) => { if (m.isMesh && m.material && m.material.map && m.material.transparent) m.material.opacity = 1; });
  // tangga bambu sendiri: jarak anak tangga 0,366 m (bukan 0,32) -> kaki menapak anak tangga DAN wajah jatuh di sela anak tangga (wajah ±1,285 m di atas telapak)
  const RUNG0 = 0.343, RUNG = 0.366;
  B.tangga = bd("tangga", (() => { const g = new T3.Group(), bb = mat("#c8a860", 0.7), H = 2.9; for (const sx of [1, -1]) { mesh(new T3.CylinderGeometry(0.025, 0.028, H, 10), bb, g, sx * 0.2, H / 2, 0); for (let i = 1; i < 8; i++) mesh(new T3.TorusGeometry(0.028, 0.004, 4, 12), mat("#9a7a3a", 0.7), g, sx * 0.2, i * H / 8, 0).rotation.x = P / 2; }
    for (let y = RUNG0; y < H - 0.1; y += RUNG) mesh(new T3.CylinderGeometry(0.016, 0.016, 0.44, 8), bb, g, 0, y, 0).rotation.z = P / 2; return g; })());
  B.timb = bd("timbangan", PM.timbangan()); B.buahT = bd("buahTimbang", PM.buah({ ukuran: 1, matang: 0.45 })); B.buahK = bd("buahKecil", PM.buah({ ukuran: 0.55, matang: 0.4 }));
  B.ambilIH = [0, 2].map((i) => bd("ambilIH" + i, PM.buah({ ukuran: 0.42 })));
  B.raksasa = bd("raksasa", PM.buah({ ukuran: 1.25, matang: 0.5 })); B.pentilT = bd("pentilTangan", PM.buah({ ukuran: 0.42 }));
  B.uang = bd("uang", Properti.uang({ nominal: 50 })); B.uang2 = bd("uangTipis", Properti.uang({ nominal: 5 }));
  B.botol = bd("botol", PM.botol({ lalat: 0 })); B.botolP = bd("botolPenuh", PM.botol({ lalat: 1 })); B.botolDahan = [0, 1, 2, 3, 4, 5].map((i) => bd("botolDahan" + i, PM.botol({ lalat: 0.15 + 0.1 * i })));
  B.lalat = bd("lalat", PM.lalat()); B.lalatK = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bd("lalatK" + i, PM.lalat()));
  B.belah = bd("belahUlat", PM.belah({ ulat: 1 })); B.belah2 = bd("belahBersih", PM.belah({ ulat: 0 }));
  B.kaleng = bd("kaleng", PropLebah.kalengTabungan()); B.koin = bd("koin", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.012, 0.012, 0.003, 16), mat("#d8b04a", 0.3, { metalness: 0.8 }), g, 0, 0, 0); return g; })());
  B.talenan = bd("talenan", PropLebah.talenan()); B.pisau = bd("pisau", PropLebah.pisau());
  B.kupasan = bd("manggaKupas", PM.buah({ ukuran: 0.85, matang: 0 })); { const m = B.kupasan.userData.mesh; m.material = m.material.clone(); m.material.map = null; m.material.color.set("#d8b838"); m.material.roughness = 0.4; m.material.needsUpdate = true; }
  B.pisau.children.forEach((c, i) => { if (i > 0 && c.material) { c.material = c.material.clone(); c.material.metalness = 0.35; c.material.roughness = 0.3; c.material.color.set(i === 1 ? "#e6eaee" : "#ffffff"); } });   // bilah terang, tak gelap memantul
  B.toples = bd("toples", PM.toples()); const tutupToples = B.toples.children[B.toples.children.length - 1];
  B.tutupT = bd("tutupToples", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.095, 0.095, 0.035, 28), mat("#d8281e", 0.4), g, 0, 0.0175, 0); return g; })()); B.baskom = bd("baskom", PM.baskom()); B.cup = bd("cup", PM.cup({}));
  B.deretCup = bd("deretCup", (() => { const g = new T3.Group(); for (let i = 0; i < 10; i++) { const c = PM.cup({ seed: 100 + i }); c.position.set((i % 5) * 0.1 - 0.2, 0, Math.floor(i / 5) * 0.1); g.add(c); } return g; })());
  B.gunungCup = bd("gunungCup", (() => { const g = new T3.Group(), L = []; for (let y = 0; y < 9; y++) for (let x = -(9 - y); x <= 9 - y; x++) for (let z = -(5 - Math.floor(y / 2)); z <= 5 - Math.floor(y / 2); z++) L.push([x * 0.09, y * 0.1, z * 0.09]);
    const im = new T3.InstancedMesh(new T3.CylinderGeometry(0.042, 0.032, 0.1, 12), mat("#e86a2a", 0.4, { transparent: true, opacity: 0.92 }), L.length), D = new T3.Object3D(); L.forEach(([x, y, z], i) => { D.position.set(x, y + 0.05, z); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.castShadow = true; g.add(im);
    const tt = new T3.InstancedMesh(new T3.CylinderGeometry(0.044, 0.044, 0.006, 12), mat("#f4f2ea", 0.4), L.length); L.forEach(([x, y, z], i) => { D.position.set(x, y + 0.102, z); D.updateMatrix(); tt.setMatrixAt(i, D.matrix); }); g.add(tt); return g; })());
  B.telur = bd("telur", (() => { const g = new T3.Group(), m = mesh(new T3.SphereGeometry(0.03, 20, 14), mat("#f2e6d0", 0.5), g, 0, 0, 0); m.scale.set(1, 1.3, 1); return g; })());
  B.gerobak = bd("gerobak", (() => { const g = PropHujan.gerobakCool(); g.userData.cool.visible = false; const k = PM.keranjang({ seed: 95, muda: false }); k.position.set(0, 0.42, 0); g.add(k); g.userData.kr = k; return g; })());
  B.karung = bd("karung", (() => { const g = new T3.Group(), km = mat("#a8885a", 0.97); const m = mesh(new T3.CylinderGeometry(0.2, 0.25, 0.5, 14), km, g, 0, 0.25, 0); mesh(new T3.SphereGeometry(0.2, 14, 8, 0, P * 2, 0, P / 2), km, g, 0, 0.5, 0).scale.set(1, 0.4, 1);
    for (let i = 0; i < 5; i++) { const b = PM.buah({ ukuran: 0.8, matang: 0.4, bercak: 1 }); b.position.set(Math.cos(i * 1.3) * 0.1, 0.56, Math.sin(i * 1.3) * 0.1); b.rotation.set(1.2, i, 0.4); g.add(b); } return g; })());
  B.lapak18 = bd("lapak18", PM.lapak({ sub: "Rp18.000 / kg" }));
  B.mejaJalan = bd("mejaJalan", (() => { const g = new T3.Group(), kw = mat("#9a7448", 0.8); mesh(new T3.BoxGeometry(1.2, 0.05, 0.6), kw, g, 0, 0.72, 0); for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) mesh(new T3.BoxGeometry(0.05, 0.72, 0.05), kw, g, x, 0.36, z); return g; })());
  // teras rumah Sekar: meja + bangku + lampu (x 31,5, z 2)
  const TR = v3(31.2, 0, 3.4);
  B.teras = tetap("teras", (() => { const g = new T3.Group(), kw = mat("#8a6440", 0.8); mesh(new T3.BoxGeometry(1.1, 0.04, 0.62), kw, g, 0, 0.73, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) mesh(new T3.BoxGeometry(0.05, 0.73, 0.05), kw, g, x, 0.365, z);
    const bk = new T3.Group(); bk.position.z = -0.62; g.add(bk); g.userData.bangku = bk; mesh(new T3.BoxGeometry(1.2, 0.04, 0.3), kw, bk, 0, 0.42, 0); for (const x of [-0.55, 0.55]) mesh(new T3.BoxGeometry(0.05, 0.42, 0.25), kw, bk, x, 0.21, 0);
    mesh(new T3.PlaneGeometry(3.6, 3.0), mat("#b8a07a", 0.95), g, 0, 0.012, 0).rotation.x = -P / 2;
    const L = new T3.PointLight(new T3.Color("#ffd8a0"), 0, 7, 1.6); L.position.set(0.2, 2.3, 0.4); g.add(L); g.userData.lampu = L; const bh = mesh(new T3.SphereGeometry(0.05, 12, 10), new T3.MeshStandardMaterial({ color: 0xfff6dc, emissive: new T3.Color("#ffd89a"), emissiveIntensity: 0 }), g, 0.2, 2.35, 0.4); g.userData.bohlam = bh;
    mesh(new T3.CylinderGeometry(0.004, 0.004, 0.6, 6), mat("#222"), g, 0.2, 2.68, 0.4); return g; })());
  B.teras.position.copy(TR); const lampuTeras = (k) => { B.teras.userData.lampu.intensity = 3.2 * k; B.teras.userData.bohlam.material.emissiveIntensity = 2.5 * k; };
  B.tumpukKantong = bd("tumpukKantong", (() => { const g = new T3.Group(); for (let i = 0; i < 12; i++) { const k = PM.kantong(); k.position.set((i % 4) * 0.13 - 0.2, 0.02 + Math.floor(i / 4) * 0.03, 0); k.rotation.set(P / 2, 0, 0.2 * i); g.add(k); } return g; })());
  B.tumpukBotol = bd("tumpukBotol", (() => { const g = new T3.Group(); for (let i = 0; i < 9; i++) { const b = PM.botol({ lalat: 0 }); b.position.set((i % 3) * 0.1 - 0.1, 0, Math.floor(i / 3) * 0.1); b.scale.setScalar(0.9); g.add(b); } return g; })());
  // muka luar minimarket
  B.mukaToko = tetap("mukaToko", (() => { const g = new T3.Group(); g.position.set(300, 0, 0);
    const tx = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#d8322a"; x.fillRect(0, 0, 1024, 128); x.fillStyle = "#fff"; x.font = "900 80px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("SERBA ADA 24 JAM", 512, 66); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; })();
    const pp = mesh(new T3.BoxGeometry(14, 0.8, 0.1), new T3.MeshStandardMaterial({ map: tx, emissive: new T3.Color("#ffffff"), emissiveMap: tx, emissiveIntensity: 0.8 }), g, 0, 3.6, 4.1); pp.userData.tanpaTinta = true;
    mesh(new T3.BoxGeometry(14.4, 0.3, 0.3), mat("#eeeae0", 0.8), g, 0, 3.25, 4.1); mesh(new T3.PlaneGeometry(16, 6), mat("#8a8a8e", 0.9), g, 0, 0.01, 7).rotation.x = -P / 2; return g; })());
  B.hemi = bd("hemiToko", new T3.HemisphereLight(0xf0f6ff, 0x9a9488, 0.9));
  B.isi = bd("isiWajah", new T3.PointLight(new T3.Color("#fff2dc"), 5, 3, 1.2));   // lampu isi wajah di bawah tajuk (tak bercahaya bila tersembunyi)
  // buku catatan + pena
  const mejaRef = new T3.Object3D(); mejaRef.position.set(TR.x + 0.12, 0.75 - 0.55, TR.z - 0.2); scene.add(mejaRef);
  const buku = PropHujan.buku(); scene.add(buku); BENDA.push(buku); buku.name = "buku"; B.pulpen = bd("pulpen", new T3.Mesh(new T3.CylinderGeometry(0.004, 0.004, 0.13, 8).rotateX(P / 2), mat("#1f3f8a", 0.4)));
  const bukuDiMeja = () => { buku.visible = true; buku.position.set(TR.x, 0.751, TR.z - 0.12); buku.rotation.set(0, P, 0); };
  // ---------- bantu ----------
  const { cekam, jari } = GH, J = GerakJalan;
  const o = (x, z, a, y) => ({ asal: [x, z], arah: a || 0, naik: y || 0 });
  const diri = (k, x, z, a, t, ex, y) => GH.diri(k, x, z, a, t, ex, y), ada = (k, e) => GH.ada(k, e);
  const had = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const kp = (k) => k.posisi("kepala").add(v3(0, 0.08, 0));
  const taruh = (b, x, y, z, ry, rx, rz) => { b.visible = true; b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
  const tunjukSisi = (k, ke, w) => { k.root.updateMatrixWorld(true); const kiri = GM.aL(k, 1, 0, 0), sx = ke.clone().sub(k.root.position).dot(kiri) > 0 ? 1 : -1, s = sx > 0 ? "L" : "R", b = k.posisi("bahu" + s), d = GM.aL(k, 0.72 * sx, 0.66, 0.24).normalize();   // 23 Des: buah di belakang-atas -> tunjuk serong samping-atas, tangan tak menembus kepala
    GH.tg(k, s, b.clone().addScaledVector(d, GerakJalan.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  const tunjuk = (k, s, ke, w) => { k.root.updateMatrixWorld(true); const b = k.posisi("bahu" + s), d = ke.clone().sub(b).normalize(); GH.tg(k, s, b.clone().addScaledVector(d, GerakJalan.pjL(k) * 0.95), v3(0, -1, 0).add(d.clone().multiplyScalar(0.2)), d, w); k.tangan(s, "santai", "tunjuk", 1); };
  const cam = K.cam;
  const keWajah = (k, d0, d1, mm, off, dy) => (s, u) => { const h = kp(k).add(v3(0, dy || 0, 0)), a = K.hadap(k) + (off || 0), d = lerp(d0, d1, ss(u)); return { p: h.clone().add(v3(Math.sin(a) * d, 0.02, Math.cos(a) * d)), l: h, mm: mm || 45, gg: 0.08 }; };
  const orbit = (pusat, r, a0, a1, y0, y1, mm) => (s, u) => { const a = lerp(a0, a1, ss(u)), c = typeof pusat === "function" ? pusat() : pusat; return { p: v3(c.x + Math.sin(a) * r, lerp(y0, y1, ss(u)), c.z + Math.cos(a) * r), l: c.clone(), mm, gg: 0.05 }; };
  const bukuDekat = (h0, h1, mm) => (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(-0.06, 0, 0)); return { p: b.clone().add(v3(-0.04, lerp(h0, h1, ss(u)) + 0.04, -0.22)), l: b, mm: mm || 34, gg: 0.03 }; };
  const wPos = (o3) => { o3.updateMatrixWorld(true); return o3.getWorldPosition(v3(0, 0, 0)); };
  const pusatB = (o3) => new T3.Box3().setFromObject(o3).getCenter(v3(0, 0, 0));
  // ---------- teks ----------
  const SIM = (d) => [0, d || 9, "Simulasi, hasil bisa beda", "catatan"], HIT = (a, b, h) => [a, b, h, "hitung"], GMT = (a, b, h, w) => [a, b, `<span style="color:${w || "#ffd21a"}">${h}</span>`, "gm"], LB = (a, b, h) => [a, b, h, "lbl"], LBS = (a, b, h) => [0, b, `<div style="font:700 .5em 'Poppins','Segoe UI',Arial,sans-serif;opacity:.9;margin-bottom:.35em">Simulasi, hasil bisa beda</div>${h}`, "lbl"], JUDUL = (b) => [0, b, "MANGGA MUDA DIBUANG?!", "judul"];
  // ---------- buku ----------
  const BK = {
    rugi: [{ t: "Laku 800 kg" }, { t: "× Rp15.000" }, { t: "= Rp12.000.000" }, { t: "Modal Rp15.000.000" }, { t: "Rugi −Rp3.000.000", merah: true }],
    untung: [{ t: "Mangga 2.500 kg × Rp18.000" }, { t: "= Rp45.000.000" }, { t: "Asinan 3.000 × Rp5.000" }, { t: "= +Rp15.000.000" }, { t: "Biaya −Rp20.000.000" }, { t: "Rugi lalu −Rp3.000.000" }, { t: "MEGANG Rp37.000.000", merah: true }] };
  const tulisBuku = (b, n, q, ling, merah) => buku.userData.tulis(b, n, q, ling, merah);
  const diBuku = (k, t, s) => { bukuDiMeja(); ada(k, "serius"); GM.tulis(k, t, s, { meja: mejaRef, pulpen: B.pulpen, naik: 0.235, jarak: 0.39, buku, tegak: 1.3, jepit: 0.066 }); };
  // ---------- pohon utama: dompol terdekat kamera + tangga ----------
  // tangga dipasang DI BAWAH tajuk, Sekar menghadap KELUAR (ke buah di tepi tajuk) -> wajahnya terlihat dari kamera di luar pohon
  const dompolDepan = (ph, k) => { ph.updateMatrixWorld(true); return ph.userData.dompol.slice().sort((a, b) => wPos(b).z - wPos(a).z)[k || 0]; };
  const D0 = dompolDepan(S.utama, 0), D0p = D0.userData.titik ? D0.userData.titik() : pusatB(D0), buahD0 = () => D0p.clone();
  const arahLuar = (p, ph) => { const c = wPos(ph); return v3(p.x - c.x, 0, p.z - c.z).normalize(); };
  const luar = (p, ph, jauh, naik, samping) => { const r = arahLuar(p, ph), sp = v3(r.z, 0, -r.x); return p.clone().addScaledVector(r, jauh).addScaledVector(sp, samping || 0).add(v3(0, naik || 0, 0)); };
  const posTangga = (d, ph) => { const r = arahLuar(d, ph), sp = v3(r.z, 0, -r.x); return { pos: d.clone().addScaledVector(r, 0.15).addScaledVector(sp, 0.3).setY(0), ry: Math.atan2(-r.x, -r.z), yf: RUNG0 + RUNG * Math.max(0, Math.round((d.y - 1.15 - RUNG0) / RUNG)), r, sp }; };
  const tanggaDi = (d, ph) => { const q = posTangga(d, ph); taruh(B.tangga, q.pos.x, 0, q.pos.z, q.ry); B.tangga.updateMatrixWorld(true); return q; };
  const camLuar = (d, ph, j0, j1, n0, n1, s0, s1, mm, lt) => (s, u) => { const w = ss(u), p = d(); return { p: luar(p, ph, lerp(j0, j1, w), lerp(n0, n1, w), lerp(s0, s1, w)), l: p.clone().add(lt ? lt(w) : v3(0, 0, 0)), mm: mm || 32, gg: 0.04 }; };
  // ---------- keadaan kebun ----------
  const NOL = { jarang: 0, besar: 0, bungkus: 0, ulat: 0, matang: 0, jatuh: 0 };
  const KILAS = { jarang: 0, besar: 0.15 }, PENTIL = { jarang: 0 }, JARANG = { jarang: 1, besar: 0.2 }, BUNGKUS = { jarang: 1, besar: 0.35, bungkus: 1 }, SEBAGIAN = { jarang: 1, besar: 0.35, bungkus: 0.45 },
    ULAT = { jarang: 1, besar: 0.6, bungkus: 0.4, ulat: 0.6 }, BESAR = { jarang: 1, besar: 1, bungkus: 1 }, PANEN1 = { jarang: 1, besar: 1, bungkus: 0.35, ulat: 0.65, matang: 0.3 }, PANEN2 = { jarang: 1, besar: 1, bungkus: 1, matang: 0.3 };
  // ---------- shot ----------
  const Tm = [0.0, 1.6, 3.7, 6.0, 7.9, 9.2, 11.7, 14.3, 16.5, 18.1, 20.9, 22.9, 24.9, 26.6, 29.0, 31.1, 33.7, 36.4, 38.7, 40.6, 41.8, 43.3, 45.8, 47.5, 49.8, 51.1, 52.7, 54.9, 57.4, 59.9, 61.7, 64.5, 67.1, 70.0, 71.9, 73.5, 75.2, 77.4, 79.2, 80.4, 82.5, 84.5, 87.4, 89.7, 91.2, 93.1, 95.2, 96.7, 98.3, 100.5, 103.1, 105.6, 108.2, 110.1, 112.6, 114.4, 117.0, 118.3, 121.1, 124.0, 126.5, 128.3];
  const SHOT = [], X = (n, opt, a, c) => { const i = SHOT.length, d = (Tm[i + 1] || DUR) - Tm[i], sh = Object.assign({ t: Tm[i], n, w: "siang", m: "cerah", isi: 1.25, a, c }, opt);
    if (sh.teks) sh.teks = sh.teks.map((x) => [x[0], Math.min(x[1], d), x[2], x[3]]); SHOT.push(sh); };
  const LB_ = T.lubang, SK0 = [2.55, 5.25], aSK0 = had(2.55, 5.25, LB_.x, LB_.z);
  const krKosongBaris = () => B.krKosong.forEach((k, i) => taruh(k, 0.2 + i * 0.45, 0, 6.35 + (i % 2) * 0.06, 0.3 * i));
  const pikapBandiDi = (x, z, ry) => { S.pikapBandi.position.set(x, 0, z); S.pikapBandi.rotation.set(0, ry || 0, 0); };
  const BD0 = [5.6, 6.9], aBD0 = had(5.6, 6.9, SK0[0], SK0[1]);
  const potongDaun = () => { sk.root.updateMatrixWorld(true); S.utama.userData.potong(kp(sk).add(v3(0, 0.12, 0)), 0.45); };
  const camTangga = (d0, d1, a0, a1, dy) => (s, u) => { const w = ss(u), p = buahD0(), r = arahLuar(p, S.utama), sp = v3(r.z, 0, -r.x), F = kp(sk).add(v3(0, 0.1, 0)), d = lerp(d0, d1, w), a = lerp(a0, a1, w);   // kamera setinggi mata, a rad ke sisi buah: anak tangga jatuh di bawah dagu
    return { p: F.clone().addScaledVector(r, Math.cos(a) * d).addScaledVector(sp, -Math.sin(a) * d).add(v3(0, dy == null ? 0.04 : dy, 0)), l: F.clone().lerp(p, 0.4).add(v3(0, -0.04, 0)), mm: 30, gg: 0.04 }; };
  const petikDi = (k, t, s, n, e) => { const q = tanggaDi(D0p, S.utama); ada(k, e || "serius"); GM.petik(k, t, s, { tangga: B.tangga, tinggi: q.yf, ke: D0p.clone(), n }); return q; };

  // ===== DEMO 1: hook, ejekan, siasat penjarangan =====
  X("01 Sekar menumpahkan keranjang mangga muda ke lubang", { m: "hook", teks: [JUDUL(2.5)], subjek: () => sk }, (s, t) => { S.lubang.userData.isi(0.45 + 0.1 * ss(s / 1.4)); krKosongBaris(); ada(sk, "kalem"); 
      GM.tumpah(sk, t, s + 0.5, o(...SK0, aSK0, 0.22), { keranjang: B.kr, ke: LB_.clone().add(v3(0, 0.1, 0)) }); tuangMangga(s + 0.5); },
    cam([2.7, 0.5, 3.4], [2.78, 0.54, 3.56], [2.9, 1.08, 4.95], [2.85, 1.12, 5.0], 26, 28));
  X("02 Lima belas ribu ke lubang sampah", { m: "hook", teks: [JUDUL(0.9), GMT(0.5, 9, "15.000 MANGGA MUDA", "#ffffff")] }, (s, t) => { S.lubang.userData.isi(0.6); krKosongBaris(); ada(sk, "kalem");
      GM.tumpah(sk, t, 0.9 + s * 0.3, o(...SK0, aSK0, 0.22), { keranjang: B.kr }); tuangMangga(0.9 + s * 0.3); },
    cam([4.55, 1.05, 4.05], [5.3, 2.0, 2.9], [3.05, 0.95, 4.85], [2.7, 1.05, 5.3], 30, 34));
  X("03 Pak Bandi di pikap, ketawa (lewat bahu Sekar)", { subjek: () => BANDI }, (s, t) => { S.lubang.userData.isi(0.6); krKosongBaris(); pikapBandiDi(7.7, 8.5, 0); diri(sk, ...SK0, had(...SK0, ...BD0), t, "kalem", 0.22); sk.lihat(kp(BANDI));
      ada(BANDI, "girang"); GA.ngakak(BANDI, t, s, Object.assign(o(...BD0, aBD0), { tunjuk: LB_.clone().add(v3(0, 0.3, 0)) })); },
    cam([1.05, 1.62, 5.3], [1.2, 1.6, 5.45], [5.6, 1.15, 6.9], [5.6, 1.2, 6.9], 38, 42));
  X("04 Bandi: Belum mateng udah dibuang!", { subjek: () => BANDI, bicara: () => BANDI }, (s, t) => { S.lubang.userData.isi(0.6); krKosongBaris(); pikapBandiDi(7.7, 8.5, 0); diri(sk, ...SK0, aSK0, t, "kalem", 0.22);
      diri(BANDI, ...BD0, aBD0, t, "licik"); tunjuk(BANDI, "R", LB_.clone().add(v3(0.3 * Math.sin(s * 4), 0.4, 0)), ss(s / 0.3)); BANDI.lihat(kp(sk)); },
    keWajah(BANDI, 2.6, 2.0, 34, 0.35, -0.25));
  X("05 Bandi menirukan tikus, Sekar kalem", { subjek: () => BANDI, bicara: () => BANDI }, (s, t) => { S.lubang.userData.isi(0.6); krKosongBaris(); pikapBandiDi(7.7, 8.5, 0); ada(BANDI, "girang"); GM.tikus(BANDI, t, s, o(...BD0, aBD0));
      ada(sk, "kalem"); GM.angkatKeranjang(sk, t, o(1.85, 5.9, had(1.85, 5.9, 0, 9)), { keranjang: B.kr, turun: 0.55 }); B.kr.userData.isi(0); },
    keWajah(BANDI, 1.55, 1.35, 32, 0.15, -0.06));
  X("06 Kilas musim lalu: dompol kecil berdempet", { m: "kilas", set: KILAS }, (s, t) => { S.utama.userData.dompol.forEach((d) => d.userData.set({ jarang: 0, besar: 0.12 })); },
    camLuar(buahD0, S.utama, 0.48, 0.36, -0.06, -0.02, -0.18, -0.06, 32, (w) => v3(0, 0.04 * w, 0)));
  const M7 = v3(-5.4, 0, 9.3);
  X("07 Timbangan Pak Bandi: lima ribu sekilo", { m: "kilas", set: KILAS, teks: [LBS(0, 9, "Rp5.000/kg")], subjek: () => BANDI }, (s, t) => { pikapBandiDi(-7.4, 6.4, 0); taruh(B.mejaJalan, M7.x, 0, M7.z, 0); const tb = M7.clone().setY(0.745); taruh(B.timb, tb.x, tb.y, tb.z, 0);
      B.timb.userData.berat(0.18 + 0.04 * Math.sin(s * 7) * (1 - ss(s / 0.8))); [B.buahK, B.pentilT].forEach((b, i) => b.userData.baring(tb.x - 0.04 + 0.08 * i, tb.y + 0.245, tb.z, 0.6 * i));
      diri(BANDI, tb.x - 0.1, tb.z - 0.62, 0.3, t, "kalem"); BANDI.lihat(s < 0.45 ? tb : kp(sk)); if (s < 1.1) GH.geleng(BANDI, s, 1); else { ada(BANDI, "kalem"); GH.sodorUang(BANDI, t, s - 1.1, o(tb.x - 0.1, tb.z - 0.62, 0.55), { uang: B.uang2 }); }
      const sx = tb.x + 0.85, sz = tb.z + 0.15; diri(sk, sx, sz, had(sx, sz, tb.x - 0.1, tb.z - 0.62), t, "sedih"); sk.lihat(s < 1.1 ? tb : B.uang2.position); },
    cam([-4.95, 1.15, 10.75], [-5.15, 1.05, 10.35], [-5.4, 0.95, 9.25], [-5.4, 0.98, 9.1], 30, 32));
  X("08 Tapi Sekar punya cara: sandarkan tangga", { subjek: () => sk }, (s, t) => { const q = posTangga(D0p, S.utama), w = ss(s / 1.1); taruh(B.tangga, q.pos.x, 0, q.pos.z, q.ry, 0.45 * (1 - w)); B.tangga.updateMatrixWorld(true);
      const p = luar(D0p, S.utama, 0.85, 0, -0.25).setY(0); ada(sk, "senang"); diri(sk, p.x, p.z, Math.atan2(q.r.x, q.r.z) - 0.55, t, "senang");
      sk.root.updateMatrixWorld(true); GH.genggam(sk, "L", B.tangga.localToWorld(v3(-0.2, 1.15, 0)), v3(0, 1, 0), q.r.clone().negate(), 1); sk.lihat(s < 0.9 ? D0p : sk.posisi("kepala").addScaledVector(q.r, 2).add(v3(0, -0.1, 0)));
      const kk = luar(D0p, S.utama, 0.95, 0, 0.35).setY(0); taruh(B.krKecil, kk.x, 0, kk.z, 0); },
    camLuar(() => luar(D0p, S.utama, 0.85, -1.05, -0.25), S.utama, 2.3, 1.75, 0.15, 0.25, -0.55, -0.35, 32, (w) => v3(0, 0.1 * w, 0)));
  X("09 Mangganya segede telur", { set: PENTIL, teks: [LB(0.3, 9, "segede telur")] }, (s, t) => { const b = buahD0(), sp = posTangga(b, S.utama).sp; taruh(B.telur, b.x + sp.x * 0.085, b.y + 0.01, b.z + sp.z * 0.085, 0, 0, 0.3); D0.userData.set({ jarang: 0, besar: 0.3 }); },
    camLuar(buahD0, S.utama, 0.42, 0.36, 0.02, 0.02, 0.04, 0.04, 38, () => v3(0, 0, 0)));
  X("10 Disisain satu, sisanya dibuang", { set: PENTIL, subjek: () => sk }, (s, t) => { const b = D0p, j = ss(s / 2.2); D0.userData.set({ jarang: j, besar: 0.3 }); petikDi(sk, t, s, 1.6);
      const kk = luar(b, S.utama, 0.95, 0, 0.35).setY(0); taruh(B.krKecil, kk.x, 0, kk.z, 0); const f = (s * 1.6) % 1; if (f > 0.55) { const y = b.y - 9 * (f - 0.55) ** 2; taruh(B.pentilT, b.x + 0.05, Math.max(0.15, y), b.z + 0.12, s, s); } potongDaun(); },
    camTangga(1.25, 1.05, 0.34, 0.3));
  const PJ = T.penjelas;
  X("11 Penjelas: makanan pohon = sepiring nasi", { m: "penjelas", teks: [LB(0.3, 9, "sepiring nasi")] }, (s, t) => { S.penjelas.set({ n: 1, alir: 0, besar: 0 }); },
    cam([0, 3.6, 124.2], [0, 1.6, 122.0], [0, 0.4, 120.5], [0, 0.2, 120], 34, 32));
  X("12 Dibagi sepuluh: nggak ada yang kenyang", { m: "penjelas", teks: [LB(0.3, 9, "÷ 10")] }, (s, t) => { S.penjelas.set({ n: 10, alir: ss(s / 1.0), besar: 0 }); },
    cam([0, 1.4, 123.0], [0, 2.9, 124.0], [0, 0.3, 120], [0, 0.6, 120], 34, 36));
  X("13 Buat satu: kenyang banget", { m: "penjelas" }, (s, t) => { S.penjelas.set({ n: 1, alir: 1, besar: ss(s / 1.4) }); },
    orbit(() => PJ.clone().add(v3(0.6, 0.6, 0.6)), 2.8, 0.2, 0.9, 1.6, 1.3, 32));
  X("14 Buang yang kecil, jadi raksasa", { set: PENTIL, teks: [GMT(0.4, 9, "RAKSASA!", "#ffd21a")] }, (s, t) => { D0.userData.set({ jarang: 1, besar: ss(s / 2.0), bungkus: 0 }); },
    camLuar(buahD0, S.utama, 0.5, 0.55, -0.08, 0.03, -0.25, 0.25, 36, () => v3(0, -0.06, 0)));
  X("15 Ini namanya penjarangan buah", { set: JARANG, teks: [GMT(0.2, 9, "PENJARANGAN BUAH", "#ffffff")], subjek: () => sk }, (s, t) => { tanggaDi(D0p, S.utama); const p = luar(D0p, S.utama, 0.9, 0, -0.45).setY(0), r = arahLuar(D0p, S.utama);
      ada(sk, "senang"); diri(sk, p.x, p.z, Math.atan2(r.x, r.z) - 0.35, t, "senang"); tunjukSisi(sk, D0p.clone().add(v3(0, 0.2, 0)), ss(s / 0.4)); sk.lihat(s < 1.0 ? D0p : sk.posisi("kepala").addScaledVector(r, 2)); },
    camLuar(() => luar(D0p, S.utama, 0.9, -1.0, -0.45), S.utama, 2.2, 4.6, 0.3, 1.2, -0.4, -0.9, 32, (w) => v3(0, lerp(0.15, 0.9, w), 0)));
  X("16 Dibungkus kantong kertas, biar mulus", { set: JARANG, subjek: () => sk }, (s, t) => { const b = D0p, q = tanggaDi(b, S.utama), w = 0.12 + 0.88 * ss((s - 0.4) / 1.2); D0.userData.set({ jarang: 1, besar: 0.35, bungkus: w }); ada(sk, "serius");
      GM.bungkusTangga(sk, t, s, { tangga: B.tangga, tinggi: q.yf, ke: b.clone().add(v3(0, 0.02, 0)), kantong: D0.userData.kantong, buah: D0.userData.utama }); potongDaun(); },
    camTangga(1.0, 1.2, 0.3, 0.36));

  // ===== DEMO 2: hujan, lalat buah, perangkap botol =====
  const D1 = dompolDepan(S.utama, 1), D1p = D1.userData.titik ? D1.userData.titik() : pusatB(D1);
  const tanggaD = (d) => tanggaDi(d, S.utama);
  const lalatDi = (L, p, naik, sk_) => { L.visible = true; L.position.copy(p); L.quaternion.setFromUnitVectors(v3(0, 1, 0), (naik || v3(0, 1, 0)).clone().normalize()); L.scale.setScalar(sk_ || 1); };
  const HUJAN = { w: "hujan", m: "hujan", hujan: 0.7 };
  const cam17 = (u) => ({ p: v3(lerp(-2.6, 0.9, ss(u)), lerp(0.32, 0.42, u), 3.6), l: v3(lerp(-1.2, 0.2, ss(u)), 1.75, 1.2) });
  X("17 Musim hujan, lalat buah datang", Object.assign({ set: SEBAGIAN }, HUJAN), (s, t) => { const u = s / 2.7, c = cam17(u), f = c.l.clone().sub(c.p).normalize(), kn = v3(f.z, 0, -f.x).normalize();
      lalatDi(B.lalat, c.p.clone().addScaledVector(f, 0.32).addScaledVector(kn, -0.05 + 0.01 * Math.sin(s * 3)).add(v3(0, 0.012 + 0.008 * Math.sin(s * 5), 0)), v3(0, 1, 0), 4.5); B.lalat.rotation.y = Math.atan2(f.x, f.z) + P / 2; },
    (s, u) => Object.assign(cam17(u), { mm: 26, gg: 0.04 }));
  X("18 Empat puluh pohon dari atas, hujan", Object.assign({ set: SEBAGIAN, teks: [LB(0.3, 9, "40 pohon")] }, HUJAN), (s, t) => { const q = tanggaD(D0p); ada(sk, "lelah"); GM.bungkusTangga(sk, t, s, { tangga: B.tangga, tinggi: q.yf, ke: D0p.clone(), kantong: D0.userData.kantong, buah: D0.userData.utama, a3: 1 }); },
    cam([2.0, 7.0, 10.5], [3.0, 13.5, 15.5], [0, 1.2, 1.0], [-0.5, 0, -2.0], 30, 32));
  const ulatBuah = () => { const U = D0.userData.utama; U.updateMatrixWorld(true); const bx = new T3.Box3().setFromObject(U), c = bx.getCenter(v3(0, 0, 0)), r = arahLuar(c, S.utama), sz = bx.getSize(v3(0, 0, 0)); return { c, r, p: c.clone().addScaledVector(r, Math.min(sz.x, sz.z) * 0.5) }; };
  X("19 Yang belum kebungkus disuntik telur", Object.assign({}, HUJAN, { hujan: 0.4, set: ULAT }), (s, t) => { D0.userData.set({ jarang: 1, besar: 0.6, bungkus: 0, ulat: 0 }); const q = ulatBuah(), dt = Math.max(0, Math.sin(s * 6)) * 0.002;
      lalatDi(B.lalat, q.p.clone().addScaledVector(q.r, 0.004 - dt).add(v3(0, 0.005, 0)), q.r, 1.6); B.lalat.rotateY(0.5); B.lalat.rotateX(0.35); },
    (s, u) => { const q = ulatBuah(), sp = v3(q.r.z, 0, -q.r.x); return { p: q.p.clone().addScaledVector(q.r, lerp(0.12, 0.08, ss(u))).addScaledVector(sp, 0.035).add(v3(0, 0.03, 0)), l: q.p.clone(), mm: 44, gg: 0.02 }; });
  X("20 Dalamnya jadi ulat", { w: "mendung", m: "hujan", hujan: 0.3, teks: [LB(0.3, 9, "ulat")] }, (s, t) => { const p = v3(TR.x, 0.75, TR.z + 0.05); taruh(B.talenan, p.x, p.y, p.z, 0.2); taruh(B.belah, p.x, p.y + 0.021, p.z, 0.2); B.belah.userData.ulat(s); },
    (s, u) => { const p = v3(TR.x, 0.79, TR.z + 0.05); return { p: p.clone().add(v3(0.02, lerp(0.42, 0.2, ss(u)), lerp(0.22, 0.1, ss(u)))), l: p, mm: 40, gg: 0.02 }; });
  X("21 Manjat tiap sore, ngebungkusin yang ketinggalan", Object.assign({ set: SEBAGIAN }, HUJAN, { hujan: 0.35, m: "redup" }), (s, t) => { const q = tanggaD(D1p); ada(sk, "lelah"); GM.naik(sk, t, s, { tangga: B.tangga, dari: 0, ke: q.yf, dur: 2.0, rung: RUNG, jarak: 0.4 }); potongDaun(); },
    (s, u) => { const q = posTangga(D1p, S.utama), b = q.pos.clone().addScaledVector(q.r, -0.26), y = lerp(0, q.yf, ss(u)); return { p: b.clone().addScaledVector(q.sp, -1.25).addScaledVector(q.r, 1.7).add(v3(0, 1.0 + y, 0)), l: b.clone().add(v3(0, 1.0 + y, 0)), mm: 32, gg: 0.05 }; });
  X("22 Sampai kakinya gemeteran", Object.assign({ set: SEBAGIAN }, HUJAN, { hujan: 0.35, m: "sedih" }), (s, t) => { const q = tanggaD(D1p); ada(sk, "lelah"); GM.bungkusTangga(sk, t, s, { tangga: B.tangga, tinggi: q.yf, ke: D1p.clone(), kantong: D1.userData.kantong, buah: D1.userData.utama, a3: 1 });
      sk.root.position.x += 0.005 * Math.sin(t * 52); sk.root.position.z += 0.003 * Math.sin(t * 47); if (sk.J.pahaL) { sk.J.pahaL.rotation.z += 0.03 * Math.sin(t * 50); sk.J.pahaR.rotation.z -= 0.03 * Math.sin(t * 50); } potongDaun(); },
    (s, u) => { const q = posTangga(D1p, S.utama), b = q.pos.clone().addScaledVector(q.r, -0.26), w = ss(u); return { p: b.clone().addScaledVector(q.r, 1.3).addScaledVector(q.sp, -0.45).add(v3(0, lerp(q.yf + 1.3, q.yf + 0.35, w), 0)), l: b.clone().add(v3(0, lerp(q.yf + 1.22, q.yf + 0.3, w), 0)), mm: 34, gg: 0.05 }; });
  // teras: meja di TR, bangku di belakang meja (z −0.62)
  const MJ = v3(TR.x, 0.75, TR.z), SKt = [TR.x, TR.z - 0.47], bangkuMundur = () => (B.teras.userData.bangku.position.z = -1.05);
  X("23 Pikul tangga pulang, lihat botol bekas", { w: "mendung", m: "redup" }, (s, t) => { const a0 = had(29.0, 5.4, TR.x + 0.2, TR.z + 0.5); ada(sk, s < 1.5 ? "lelah" : "curiga"); GM.pikulTangga(sk, s * 0.9, { asal: [29.0, 5.4], arah: a0 }, { tangga: B.tangga });
      taruh(B.botol, MJ.x - 0.38, MJ.y, MJ.z + 0.16, 0); taruh(B.tumpukBotol, MJ.x - 0.12, MJ.y, MJ.z + 0.05, 0.3); if (s > 1.4) sk.lihat(B.botol.position); },
    cam([TR.x + 0.45, 1.05, TR.z - 1.1], [TR.x + 0.45, 1.05, TR.z - 1.05], [29.8, 1.0, 4.6], [30.6, 1.0, 3.6], 30, 32));
  const lubangBotol = B.botol.children.filter((c) => c.geometry && c.geometry.type === "TorusGeometry");
  X("24 Botol bekas dilubangi", { w: "mendung", m: "redup", subY: 9 }, (s, t) => { bangkuMundur(); ada(sk, "serius"); const bt = v3(MJ.x + 0.02, MJ.y, MJ.z - 0.2);
      const r = GM.lubangiBotol(sk, t, s, o(...SKt, 0), { dasar: bt, botol: B.botol, pisau: B.pisau }); lubangBotol.forEach((h) => (h.visible = r.kena && h.position.x < -0.04)); },
    (s, u) => { const b = v3(MJ.x + 0.02, MJ.y + 0.15, MJ.z - 0.2); return { p: b.clone().add(v3(lerp(-0.34, -0.28, ss(u)), lerp(0.36, 0.32, ss(u)), lerp(0.66, 0.58, ss(u)))), l: b.clone().add(v3(-0.03, 0.14, -0.16)), mm: 34, gg: 0.02 }; });
  B.kapas = bd("kapas", (() => { const g = new T3.Group(); for (let i = 0; i < 5; i++) mesh(new T3.SphereGeometry(0.014, 10, 8), mat("#fbfbf6", 0.95), g, (i % 3 - 1) * 0.008, 0.006 * (i % 2), ((i * 7) % 3 - 1) * 0.006); return g; })());
  B.vial = bd("vial", (() => { const g = new T3.Group(); mesh(new T3.CylinderGeometry(0.016, 0.016, 0.06, 14), mat("#7a3a8a", 0.25, { transparent: true, opacity: 0.85 }), g, 0, 0.03, 0); mesh(new T3.CylinderGeometry(0.006, 0.01, 0.02, 10), mat("#f0f0f0", 0.4), g, 0, 0.07, 0); return g; })());
  B.tetes = [0, 1, 2].map((i) => bd("tetes" + i, (() => { const g = new T3.Group(); mesh(new T3.SphereGeometry(0.0045, 10, 8), mat("#c878d8", 0.1, { transparent: true, opacity: 0.85 }), g, 0, 0, 0).scale.set(1, 1.4, 1); return g; })()));
  X("25 Dikasih kapas, ditetesin cairan bau bunga", { w: "mendung", m: "redup", teks: [LB(0.3, 9, "🌸 bau bunga")] }, (s, t) => { bangkuMundur(); const b = v3(MJ.x, MJ.y, MJ.z + 0.05); taruh(B.botol, b.x, b.y, b.z, 0); taruh(B.kapas, b.x, b.y + 0.02, b.z, 0);
      ada(sk, "serius"); diri(sk, ...SKt, 0, t, "serius"); sk.root.updateMatrixWorld(true); const hv = b.clone().add(v3(0.0, 0.42, 0)); GH.cekam(sk, "R", hv.clone().add(v3(0, 0.05, 0)), v3(0, -1, 0), v3(0, 0, 1), 0, 0.05); GH.jari(sk, "R", 0.6, 0.8, 0.4);
      taruh(B.vial, hv.x, hv.y - 0.04, hv.z, 0, P); B.tetes.forEach((d, i) => { const f = (s * 1.4 + i / 3) % 1; taruh(d, b.x, hv.y - 0.12 - f * 0.34, b.z, 0); d.visible = f < 0.92; }); sk.lihat(b); },
    (s, u) => { const b = v3(MJ.x, MJ.y + lerp(0.42, 0.2, ss(u)), MJ.z + 0.05); return { p: v3(MJ.x + 0.12, MJ.y + lerp(0.42, 0.5, ss(u)), MJ.z + lerp(0.8, 0.62, ss(u))), l: b, mm: 38, gg: 0.02 }; });
  const gantung = (d) => { const r = arahLuar(d, S.utama), sp = v3(r.z, 0, -r.x); return d.clone().addScaledVector(sp, -0.42).addScaledVector(r, 0.05).add(v3(0, -0.05, 0)); };
  B.tali = bd("tali", new T3.Mesh(new T3.CylinderGeometry(0.0035, 0.0035, 0.3, 6), mat("#6a5a3a", 0.9)));
  const pasangBotol = (Bt, p) => { taruh(Bt, p.x, p.y - 0.33, p.z, 0); taruh(B.tali, p.x, p.y - 0.15 + 0.13, p.z, 0); };
  X("26 Lalatnya masuk, nggak bisa keluar", { w: "mendung", m: "redup", set: SEBAGIAN }, (s, t) => { const g = gantung(D0p); pasangBotol(B.botol, g); B.botol.userData.lalat(0.1 + 0.25 * ss(s / 1.9)); B.botol.updateMatrixWorld(true);
      const lb = B.botol.localToWorld(v3(0.05, 0.2, 0)); B.lalatK.forEach((L, i) => { const f = (s * 0.7 + i / 8) % 1, a = i * 2.1 + f * 5, rr = 0.25 * (1 - f); const p = lb.clone().add(v3(Math.cos(a) * rr + 0.06 * (1 - f), Math.sin(a * 1.3) * rr * 0.4, Math.sin(a) * rr)); lalatDi(L, p, v3(0, 1, 0), 3.2); L.rotation.y = a; L.visible = f < 0.95; }); },
    (s, u) => { B.botol.updateMatrixWorld(true); const c = B.botol.localToWorld(v3(0, 0.18, 0)), r = arahLuar(c, S.utama); return { p: c.clone().addScaledVector(r, lerp(0.9, 0.45, ss(u))).add(v3(0.08, 0.04, 0)), l: c, mm: 36, gg: 0.03 }; });
  X("27 Sehari, botolnya penuh lalat!", { w: "pagi", m: "pagi", set: SEBAGIAN, subjek: () => sk }, (s, t) => { const p = luar(D0p, S.utama, 1.25, 0, -0.5).setY(0), r = arahLuar(D0p, S.utama); ada(sk, "girang");
      GL.acung(sk, t, s, o(p.x, p.z, Math.atan2(r.x, r.z) - 0.25), { benda: B.botolP }); B.botolP.rotation.set(0, 0, 0); B.botolP.position.y -= 0.16; B.botolP.userData.lalat(1); },
    (s, u) => { const p = luar(D0p, S.utama, 1.25, 0, -0.5).setY(0), r = arahLuar(D0p, S.utama), sp = v3(r.z, 0, -r.x), w = ss(u); return { p: p.clone().addScaledVector(r, 2.3).addScaledVector(sp, -0.5).add(v3(0, lerp(0.45, 1.55, w), 0)), l: p.clone().add(v3(0, lerp(1.35, 1.6, w), 0)), mm: 30, gg: 0.05 }; });
  X("28 Kantong + perangkap bikin tabungan habis", { w: "mendung", m: "redup" }, (s, t) => { bangkuMundur(); taruh(B.tumpukKantong, MJ.x - 0.36, MJ.y, MJ.z + 0.05, 0.2); taruh(B.tumpukBotol, MJ.x - 0.3, MJ.y, MJ.z - 0.15, 0); ada(sk, "sedih");
      GM.balikKaleng(sk, t, s, o(MJ.x + 0.3, MJ.z - 0.47, -0.1), { kaleng: B.kaleng }); B.kaleng.updateMatrixWorld(true); const m = B.kaleng.localToWorld(v3(0, 0.14, 0)), f = ss((s - 0.75) / 0.5);
      if (s > 0.75) { taruh(B.koin, m.x, lerp(m.y, MJ.y + 0.003, f * f), m.z + 0.02, 0, f * 9); } },
    cam([MJ.x + 0.55, 1.35, MJ.z + 1.85], [MJ.x + 0.45, 1.3, MJ.z + 1.6], [MJ.x + 0.05, 1.0, MJ.z - 0.15], [MJ.x + 0.1, 1.0, MJ.z - 0.15], 32, 34));

  // ===== DEMO 3: kasir malam, panen pertama, rugi =====
  const KS = T.kasir, TOKO = (k) => { S.lampuToko(k == null ? 1 : k); B.hemi.visible = true; };
  B.barang = bd("barangToko", (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.09, 0.06, 0.06), mat("#3a8ac8", 0.5), g, 0, 0.03, 0); mesh(new T3.BoxGeometry(0.092, 0.02, 0.062), mat("#f4f4f0", 0.5), g, 0, 0.035, 0); return g; })());
  X("29 Tiap malam Sekar jaga kasir", { w: "malam", m: "toko", subjek: () => sks }, (s, t) => { TOKO(); const u = s / 2.8; ada(sks, s < 1.3 ? "lelah" : "senang");
      GM.pindai(sks, t, s, o(KS.x, KS.z, 0), { barang: B.barang, dari: v3(KS.x + 0.3, 0.9, -0.38), ke: v3(KS.x - 0.05, 0.9, -0.38) }); if (s < 1.2 && sks.J.rahang) sks.J.rahang.rotation.x += 0.3 * Math.sin(P * cl(s / 1.1, 0, 1));
      diri(wg[0], KS.x + 0.8, 0.45, P + 0.45, t, "kalem"); wg[0].lihat(B.barang.position); },
    cam([KS.x - 1.3, 1.5, 4.8], [KS.x - 0.4, 1.4, 1.8], [KS.x, 1.2, -1.0], [KS.x + 0.1, 1.2, -0.9], 30, 34));
  X("30 Empat bulan sejak dibuang-buangin", { teks: [LB(0.2, 9, "4 bulan kemudian")], set: BUNGKUS, w2: "malam", wk: (s, u) => 0.5 - 0.5 * Math.cos(u * P * 6) }, (s, t) => { const u = cl(s / 2.4, 0, 1); S.atur({ jarang: 1, besar: lerp(0.35, 1, ss(u)), bungkus: 1 }); },
    cam([4.6, 1.5, 9.0], [4.6, 1.5, 9.0], [0, 1.9, 0], [0, 1.9, 0], 30, 30));
  const MP = v3(2.6, 0, 6.6);
  X("31 Panen! Satu mangga hampir setengah kilo", { set: PANEN2, teks: [LB(0.6, 9, "0,48 kg")], subjek: () => sk }, (s, t) => { taruh(B.mejaJalan, MP.x, 0, MP.z, 0); const tb = MP.clone().setY(0.745); taruh(B.timb, tb.x + 0.25, tb.y, tb.z, 0);
      B.krBesar.slice(0, 2).forEach((k, i) => taruh(k, MP.x - 0.9 - 0.5 * i, 0, MP.z + 0.3 * i, i)); const pr = B.timb.position.clone().add(v3(0, 0.25, 0)); ada(sk, s < 1.0 ? "senang" : "girang");
      if (s < 1.0) GL.acung(sk, t, s * 0.8, o(MP.x + 0.1, MP.z - 0.6, 0.15), { benda: B.buahT }); else GM.tata(sk, t, 0.9, o(MP.x + 0.1, MP.z - 0.6, 0.15), { benda: B.buahT, dari: pr, ke: pr });
      if (s >= 1.0) { B.buahT.userData.baring(pr.x, pr.y - 0.005, pr.z, 0.4); J.naik(sk, 0.09 * Math.abs(Math.sin((s - 1.0) * 6))); } else { B.buahT.rotation.set(0, 0, 0.3); }
      B.timb.userData.berat(s < 1.0 ? 0 : 0.48 * ss((s - 1.0) / 0.4)); },
    (s, u) => { const w = ss(u), tb = MP.clone().add(v3(0.25, 0.9, 0)); return { p: v3(MP.x + 0.55, lerp(0.95, 1.25, w), MP.z + lerp(1.2, 1.05, w)), l: v3(lerp(MP.x + 0.1, tb.x, w), lerp(1.55, 0.95, w), lerp(MP.z - 0.4, tb.z, w)), mm: 32, gg: 0.04 }; });
  X("32 Kebunnya menyala! Pak Bandi buang muka", { set: PANEN2, subjek: () => BANDI }, (s, t) => { B.krBesar.forEach((k, i) => taruh(k, -14 + i * 7, 0, 3.2, i)); pikapBandiDi(-6.4, 12.8, P / 2);
      ada(BANDI, "curiga"); diri(BANDI, -3.4, 11.7, 0.3, t, "curiga"); BANDI.lihat(v3(-6, 1.4, 14 + 2 * ss(s / 1.5))); },
    cam([5.0, 12.5, 16.0], [-2.0, 1.75, 14.0], [-3.0, 0.5, 2.0], [-3.4, 1.25, 11.7], 30, 34));
  const LP = T.lapak, MLP = v3(LP.x, 0.805, LP.z);
  X("33 Sekar gelar sendiri di pinggir jalan", { set: PANEN2, teks: [LB(0.3, 9, "Rp15.000/kg")], subjek: () => sk }, (s, t) => { taruh(B.gerobak, LP.x + 1.4, 0, LP.z - 0.2, -P / 2); B.gerobak.userData.kr.userData.isi(0);
      taruh(B.timb, MLP.x + 0.3, MLP.y, MLP.z + 0.05, 0); B.timb.userData.berat(0.35 + 0.02 * Math.sin(s * 8)); B.buahT.userData.baring(MLP.x + 0.3, MLP.y + 0.245, MLP.z + 0.05, 0.3);
      ada(sk, "senang"); diri(sk, LP.x - 0.2, LP.z - 0.6, 0, t, "senang"); tunjuk(sk, "R", B.timb.position.clone().add(v3(0, 0.2, 0)), 0.6); sk.lihat(kp(wg[0]));
      diri(wg[0], LP.x + 0.6, LP.z + 0.7, P - 0.35, t, "senang"); wg[0].lihat(B.timb.position); diri(wg[1], LP.x + 1.15, LP.z + 1.0, P + 0.7, t, "kalem"); wg[1].lihat(B.buahT.position); },
    cam([LP.x - 2.4, 1.6, LP.z + 4.2], [LP.x - 0.75, 1.45, LP.z + 1.9], [LP.x, 1.1, LP.z], [LP.x - 0.15, 1.15, LP.z - 0.4], 32, 34));
  X("34 Dua pertiga telanjur berulat, dibuang", { set: PANEN1, subjek: () => sk }, (s, t) => { taruh(B.talenan, MLP.x - 0.15, MLP.y, MLP.z, 0); ada(sk, "sedih");
      if (s < 1.0) GM.kupasIris(sk, t, s, o(LP.x - 0.15, LP.z - 0.55, 0), { meja: MLP.clone().add(v3(-0.15, 0.02, 0)), mangga: B.buahK, kupasan: B.buahT, pisau: B.pisau, tk: 0 }); else { diri(sk, LP.x - 0.15, LP.z - 0.55, 0, t, "sedih"); sk.lihat(MLP.clone().add(v3(-0.15, 0, 0.05)));
        taruh(B.belah, MLP.x - 0.2, MLP.y + 0.021, MLP.z + 0.02, 0.4); B.belah.userData.ulat(s); taruh(B.belah2, MLP.x - 0.08, MLP.y + 0.021, MLP.z + 0.04, -0.5); }
      taruh(B.krUlat, LP.x + 0.55, 0, LP.z + 0.75, 0.3); B.krUlat.traverse((m) => { if (m.isMesh && m.material && m.material.color && m.userData.bercak) m.material.color.set("#6a5a2a"); }); },
    (s, u) => { const w = ss(u); return { p: v3(LP.x + lerp(0.35, 0.8, w), lerp(1.45, 1.05, w), LP.z + lerp(1.25, 1.75, w)), l: v3(LP.x + lerp(-0.15, 0.5, w), lerp(1.4, 0.25, w), LP.z + lerp(-0.35, 0.75, w)), mm: 32, gg: 0.04 }; });
  X("35 Senja, gerobak kosong pulang", { w: "senja", m: "senja", set: PANEN1, subjek: () => sk }, (s, t) => { ada(sk, "sedih"); GH.dorongGerobak(sk, s * 0.85, { asal: [-4.5, 7.6], arah: P / 2 }, { gerobak: B.gerobak }); B.gerobak.userData.kr.userData.isi(0);
      taruh(B.karung, -5.0, 0, 6.6, 0.4); },
    (s, u) => { const x = -4.5 + 0.85 * 0.9 * s; return { p: v3(x - 3.3, 1.35, 8.9), l: v3(x + 0.6, 0.95, 7.6), mm: 30, gg: 0.05 }; });
  const SBH = () => { sk.root.updateMatrixWorld(true); return sk.posisi("bahuL"); };
  const MALAM = { w: "malam", m: "malam" };
  X("36 Begitu habis, dicatat: 800 kg", Object.assign({ teks: [LBS(0, 9, "800 kg")], subjek: () => sk }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.rugi, 1, ss(s / 1.6)); taruh(B.uang, MJ.x + 0.32, MJ.y + 0.002, MJ.z + 0.1, 0.4); },
    (s, u) => { const b = SBH(); buku.updateMatrixWorld(true); const c = buku.localToWorld(v3(0, 0, 0)); return { p: c.clone().add(v3(0.7, lerp(0.5, 0.46, u), lerp(0.75, 0.68, u))), l: c.clone().lerp(kp(sk), 0.66), mm: 32, gg: 0.04 }; });
  X("37 Laku 800 kilo × 15 ribu = 12 juta", Object.assign({ teks: [HIT(0.2, 9, "800 kg × Rp15.000<br><b>= Rp12.000.000</b>")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.rugi, 3, 0.3 + ss(s / 1.8)); },
    (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(0, 0, 0)); tanpaKepala(); return { p: b.clone().add(v3(0.02, lerp(0.4, 0.34, ss(u)), -0.1)), l: b, mm: 34, gg: 0.03 }; });
  X("38 Padahal modalnya 15 juta", Object.assign({ teks: [HIT(0.2, 9, "Modal <b>Rp15.000.000</b>")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s * 0.6); tulisBuku(BK.rugi, 4, ss(s / 1.1)); },
    (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(-0.04, 0, -0.07)); tanpaKepala(); return { p: b.clone().add(v3(-0.03, lerp(0.34, 0.24, ss(u)), lerp(-0.18, -0.12, ss(u)))), l: b, mm: 34, gg: 0.03 }; });
  X("39 Masih rugi tiga juta", Object.assign({ teks: [HIT(0.2, 9, "<i>−Rp3.000.000</i>")], subjek: () => sk }, MALAM, { m: "sedih" }), (s, t) => { lampuTeras(1); diBuku(sk, t, 0.2); tulisBuku(BK.rugi, 5, 1, 0, true); ada(sk, "sedih"); sk.lihat(kp(sk).add(v3(0, -0.6, 0.6))); },
    keWajah(sk, 1.6, 1.38, 40, 0.1, 0.12));

  // ===== DEMO 4: musim kedua, plot twist asinan =====
  const dompolArah = (ph, dir, k) => { ph.updateMatrixWorld(true); return ph.userData.dompol.slice().sort((a, b) => wPos(b).dot(dir) - wPos(a).dot(dir))[k || 0]; };
  const IH = ih, LA = v3(-9.2, 0, 9.4), MLA = v3(LA.x, 0.805, LA.z);
  const asinanDi = (x, z) => { S.lapakAsinan.visible = true; S.lapakAsinan.position.set(x, 0, z); };
  X("40 Musim berikutnya, nggak kapok", { set: PENTIL, subjek: () => sk }, (s, t) => { D0.userData.set({ jarang: ss(s / 1.8), besar: 0.3 }); petikDi(sk, t, s, 1.4, "senang"); ada(sk, "senang"); },
    (s, u) => { const c = D0p.clone(), r = arahLuar(c, S.utama), a = Math.atan2(r.x, r.z) + lerp(-0.5, 0.35, ss(u)); return { p: v3(c.x + Math.sin(a) * 2.3, 0.75, c.z + Math.cos(a) * 2.3), l: c.clone().add(v3(0, -0.2, 0)), mm: 30, gg: 0.05 }; });
  const M41 = v3(1.2, 0, 8.4), MT41 = v3(M41.x, 0.745, M41.z);
  const krMeja = () => { taruh(B.mejaJalan, M41.x, 0, M41.z, 0); taruh(B.krPentil, MT41.x, MT41.y, MT41.z, 0.3); B.krPentil.userData.isi(1); };
  X("41 Kabarnya nyebar, ibu-ibu hamil datang", { set: PENTIL, subjek: () => IH[0] }, (s, t) => { krMeja(); diri(sk, M41.x + 0.1, M41.z - 0.6, 0, t, "kalem"); sk.lihat(kp(IH[0]));
      const w = ss(s / 1.4); ada(IH[0], "curiga"); ada(IH[1], "curiga");
      if (s < 1.4) { Gerak.jalan(IH[0], s * 0.6, { asal: [M41.x - 2.0, M41.z + 0.7], arah: P / 2 }); Gerak.jalan(IH[1], s * 0.6, { asal: [M41.x - 2.5, M41.z + 1.1], arah: P / 2 }); }
      else { diri(IH[0], M41.x - 2.0 + 0.8, M41.z + 0.7, P / 2 + 0.3, t, "curiga"); diri(IH[1], M41.x - 2.5 + 0.8, M41.z + 1.1, P / 2 - 0.6, t, "curiga"); IH[1].lihat(kp(IH[0])); IH[0].lihat(B.krPentil.position); } },
    cam([M41.x - 0.3, 1.25, M41.z + 3.6], [M41.x - 0.1, 1.25, M41.z + 3.3], [M41.x - 0.9, 1.0, M41.z + 0.6], [M41.x - 0.7, 1.0, M41.z + 0.6], 28, 30));
  const IHpos = [[M41.x - 0.95, M41.z + 0.37], [M41.x + 0.0, M41.z + 0.78], [M41.x + 0.86, M41.z + 0.41]];
  X("42 Ngidam! Keranjangnya dirubungin", { set: PENTIL, teks: [GMT(0.3, 9, "NGIDAM!", "#ff7ac8")], subjek: () => IH[1] }, (s, t) => { krMeja(); IH.forEach((k, i) => { const [x, z] = IHpos[i]; ada(k, "girang");
      const dk = v3(x - MT41.x, 0, z - MT41.z).normalize(), u = cl(s - [0.05, 0.6, 0.3][i], 0, 1.05), bn = i === 1 ? B.pentilT : B.ambilIH[i / 2];
        bn.scale.setScalar(1.4); bn.rotation.set(0.3, i, 0.2); GM.ambil(k, t, u, o(x, z, had(x, z, MT41.x, MT41.z)), { ke: MT41.clone().addScaledVector(dk, 0.13).add(v3(0, 0.2, 0)), minY: MT41.y + 0.1, benda: bn, bungkuk: 0.55, dada: [-0.11, 0.15, 0.3] }); if (u > 0.8) k.lihat(bn.position); }); },
    (s, u) => ({ p: MT41.clone().add(v3(0.05, lerp(0.55, 0.7, ss(u)), lerp(-0.8, -1.05, ss(u)))), l: MT41.clone().add(v3(0, 0.35, 0.35)), mm: 30, gg: 0.04 }));
  X("43 Plot twist, mangga muda ternyata dicari", { set: PENTIL, teks: [GMT(0.6, 9, "PLOT TWIST", "#ffd21a")], subjek: () => sk }, (s, t) => { krMeja(); const [x, z] = IHpos[1]; ada(IH[1], "girang");
      GL.acung(IH[1], t, 0.9, o(x, z, had(x, z, MT41.x, MT41.z)), { benda: B.pentilT, dz: 0.3 }); B.pentilT.rotation.set(0.3, 0, 0.4); B.pentilT.scale.setScalar(1.6);
      [0, 2].forEach((i) => diri(IH[i], ...IHpos[i], had(...IHpos[i], MT41.x, MT41.z), t, "senang")); ada(sk, s < 1.1 ? "kaget" : "senang"); diri(sk, M41.x + 0.1, M41.z - 0.6, 0.15, t, s < 1.1 ? "kaget" : "senang"); sk.lihat(B.pentilT.position); },
    (s, u) => { const w = ss((u - 0.35) / 0.4), a = B.pentilT.position.clone(), b = kp(sk); return { p: a.clone().add(v3(0.12, -0.02, -0.4)).lerp(b.clone().add(v3(0.12, -0.05, 0.85)), w), l: a.clone().lerp(b.clone().add(v3(0, 0.1, 0)), w), mm: 38, gg: 0.04 }; });
  B.irisan = bd("irisan", (() => { const g = new T3.Group(); for (let i = 0; i < 6; i++) { const m = mesh(new T3.BoxGeometry(0.018, 0.008, 0.07), mat(i % 2 ? "#e8eab0" : "#dce69a", 0.5), g, -0.05 + i * 0.022, 0.004, 0); m.rotation.y = 0.1 * (i - 3); } return g; })());
  B.kulit = bd("kulit", (() => { const g = new T3.Group(); for (let i = 0; i < 4; i++) { const m = mesh(new T3.TorusGeometry(0.03, 0.006, 6, 12, P), mat("#5a9a2a", 0.6), g, 0.1 + 0.015 * i, 0.006, -0.05 + 0.03 * i); m.rotation.set(-P / 2, 0, i); } return g; })());
  X("44 Dia kupas, iris", { w: "siang", m: "cerah", subY: 9 }, (s, t) => { bangkuMundur(); const tl = v3(MJ.x, MJ.y, MJ.z - 0.12); taruh(B.talenan, tl.x, tl.y, tl.z, 0); ada(sk, "serius");
      taruh(B.irisan, tl.x - 0.02, tl.y + 0.021, tl.z + 0.06, 0.15); taruh(B.kulit, tl.x - 0.13, tl.y + 0.02, tl.z + 0.02, 0.3);
      GM.kupasIris(sk, t, s, o(...SKt, 0), { meja: tl.clone().add(v3(0, 0.02, 0)), mangga: B.buahT, kupasan: B.kupasan, pisau: B.pisau, kulit: B.kulit, irisan: B.irisan, tk: 0.75 }); },
    (s, u) => { const b = v3(MJ.x, MJ.y + 0.08, MJ.z - 0.12); return { p: b.clone().add(v3(lerp(-0.3, -0.24, ss(u)), lerp(0.5, 0.46, ss(u)), lerp(0.7, 0.62, ss(u)))), l: b.clone().add(v3(0, 0.17, -0.17)), mm: 34, gg: 0.03 }; });
  B.tabur = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bd("tabur" + i, (() => { const g = new T3.Group(); mesh(new T3.BoxGeometry(0.006, 0.006, 0.006), mat(["#ffffff", "#f6f6f6", "#d8281e", "#ffffff"][i % 4], 0.4), g, 0, 0, 0); return g; })()));
  X("45 Rendam air gula, garam, cabai", { w: "siang", m: "cerah", subY: 9, teks: [LB(0.3, 9, "gula · garam · cabai")], subjek: () => sk }, (s, t) => { bangkuMundur(); const p = MJ.clone().add(v3(0, 0, -0.08)); taruh(B.toples, p.x, p.y, p.z, 0); tutupToples.visible = false;
      taruh(B.tutupT, p.x - 0.2, p.y, p.z + 0.06, 0); ada(sk, "senang"); diri(sk, ...SKt, 0, t, "senang"); sk.root.updateMatrixWorld(true);
      const jp = p.clone().add(v3(0.01, 0.43, 0.0)), gs = Math.sin(s * 14); GH.cekam(sk, "R", jp, v3(0, -1, 0), v3(0.25, 0, 1), 0, 0.03); GH.jari(sk, "R", 0.75 + 0.08 * gs, 0.85, 0.75 - 0.15 * gs);   // menjumput, jempol menggosok
      B.tabur.forEach((d, i) => { const f = (s * 1.3 + i / 8) % 1; taruh(d, jp.x + 0.012 * Math.sin(i * 2.3), jp.y - 0.05 - f * 0.2, jp.z + 0.012 * Math.cos(i * 3.1), f * 6, f * 4); d.scale.setScalar(1.8); d.visible = f < 0.85; });
      sk.lihat(p.clone().add(v3(0, 0.3, 0))); },
    (s, u) => { const p = MJ.clone().add(v3(0, 0, -0.08)); return { p: p.clone().add(v3(lerp(0.72, 0.64, ss(u)), lerp(0.52, 0.5, ss(u)), lerp(0.5, 0.44, ss(u)))), l: p.clone().add(v3(-0.05, 0.3, -0.12)), mm: 32, gg: 0.02 }; });
  X("46 Asinan mangga muda, dijual pakai cup", { teks: [LB(0.3, 9, "Rp5.000 / cup")], subjek: () => sk }, (s, t) => { asinanDi(LA.x, LA.z); ada(sk, "senang"); const a = MLA.clone().add(v3(0.35, 0, 0.18));
      GM.tata(sk, t, (s % 1.1), o(LA.x + 0.3, LA.z - 0.6, 0), { benda: B.cup, dari: a.clone().add(v3(0, 0, -0.18)), ke: a }); taruh(B.deretCup, MLA.x + 0.35, MLA.y, MLA.z + 0.1, 0); },
    (s, u) => ({ p: MLA.clone().add(v3(lerp(-0.25, 0.55, ss(u)), 0.22, 0.55)), l: MLA.clone().add(v3(lerp(-0.1, 0.4, ss(u)), 0.06, 0.05)), mm: 34, gg: 0.03 }));
  const ANTRE = () => [IH[0], IH[1], IH[2], wg[0], wg[1]];
  X("47 Eh, malah auto diantre!", { subjek: () => BANDI }, (s, t) => { asinanDi(LA.x, LA.z); diri(sk, LA.x, LA.z - 0.6, 0, t, "girang"); sk.lihat(kp(IH[0]));
      ANTRE().forEach((k, i) => diri(k, LA.x + 0.2 + i * 0.62, LA.z + 0.8 + 0.08 * (i % 2), -P / 2 - 0.35 + 0.1 * (i % 2), t, i % 2 ? "senang" : "girang"));
      pikapBandiDi(-10.6 + s * 0.4, 12.8, P / 2); ada(BANDI, "bengong"); diri(BANDI, -8.6, 12.0, 2.2, t, "bengong"); BANDI.lihat(v3(LA.x, 1.2, LA.z + 0.8)); },
    cam([-3.4, 1.65, 14.8], [-2.6, 2.6, 17.4], [-7.2, 1.0, 10.8], [-7.0, 0.9, 11.0], 28, 28));
  X("48 Perangkap dipasang dari awal", { set: BUNGKUS }, (s, t) => { [2, 3, 4, 5, 6, 7].forEach((pi, i) => { const ph = S.pohon[pi], d = dompolArah(ph, v3(0, 0, 1), 1), p = d.userData.titik ? d.userData.titik() : pusatB(d);
      const r = arahLuar(p, ph), sp = v3(r.z, 0, -r.x), g = p.clone().addScaledVector(sp, -0.42).addScaledVector(r, 0.05); taruh(B.botolDahan[i], g.x, g.y - 0.38, g.z, 0); }); },
    (s, u) => ({ p: v3(lerp(-12, -2, ss(u)), 0.55, 3.1), l: v3(lerp(-10.5, -0.5, ss(u)), 1.75, 0.6), mm: 26, gg: 0.04 }));
  X("49 Panennya berlipat, ada yang bantu", { set: PANEN2 }, (s, t) => { GM.angkatKeranjang(kry, s * 0.7, { asal: [-1.0, 4.0], arah: 0.15, jalan: true }, { keranjang: B.krBesar[0], turun: 0.45 }); ada(kry, "serius");
      GM.angkatKeranjang(wg[1], s * 0.7, { asal: [2.1, 3.3], arah: -0.05, jalan: true }, { keranjang: B.krBesar[1], turun: 0.45 }); ada(wg[1], "serius"); const q = tanggaDi(D0p, S.utama); ada(sk, "senang"); GM.petik(sk, t, s, { tangga: B.tangga, tinggi: q.yf, ke: D0p.clone(), n: 1 });
      B.krBesar.slice(2).forEach((k, i) => taruh(k, -0.2 + i * 0.6, 0, 8.6, i)); },
    cam([6.0, 11.0, 13.5], [7.0, 13.5, 16.0], [0.2, 0.5, 3.6], [0.0, 0.3, 4.4], 30, 30));
  const P50 = v3(2.0, 0, 9.4);
  X("50 Tengkulak kota sampai rebutan", { set: PANEN2, subjek: () => sk }, (s, t) => { S.pikapKota.position.set(-1.8, 0, 12.8); S.pikapKota.rotation.set(0, P / 2, 0); taruh(B.krBesar[0], P50.x, 0, P50.z + 0.75, 0.2);
      diri(sk, P50.x, P50.z, 0, t, "girang"); sk.lihat(kp(tkA)); ada(tkA, "ngotot"); ada(tkB, "ngotot");
      diri(tkA, P50.x - 0.5, P50.z + 1.35, P - 0.5, t, "ngotot"); tunjuk(tkA, "R", B.krBesar[0].position.clone().add(v3(0, 0.2, 0)), 0.8 + 0.2 * Math.sin(s * 5)); tkA.lihat(kp(sk));
      diri(tkB, P50.x + 0.55, P50.z + 1.3, P + 0.5, t, "ngotot"); tunjuk(tkB, "L", kp(sk).add(v3(0, -0.4, 0)), 0.8 + 0.2 * Math.sin(s * 5 + 1)); tkB.lihat(kp(sk)); },
    cam([P50.x + 0.2, 1.5, P50.z + 5.6], [P50.x + 0.1, 1.4, P50.z + 3.3], [P50.x, 1.1, P50.z + 0.5], [P50.x, 1.15, P50.z + 0.3], 30, 32));
  X("51 Mangga raksasa, no debat!", { set: PANEN2, teks: [GMT(0.6, 9, "NO DEBAT!", "#ffd21a")], subjek: () => sk }, (s, t) => { taruh(B.lapak18, P50.x - 0.2, 0, P50.z - 1.0, 0); ada(sk, "girang");
      GL.acung(sk, t, s * 0.7, o(P50.x, P50.z, 0), { benda: B.raksasa, dx: -0.05, dz: 0.32 }); B.raksasa.rotation.set(0.2, 0, 0.3); B.raksasa.position.y -= 0.1; },
    (s, u) => { const w = ss(u), h = kp(sk); return { p: h.clone().add(v3(0.12, lerp(0.05, 0.08, w), lerp(1.5, 1.05, w))), l: h.clone().add(v3(-0.05, lerp(-0.1, 0.05, w), 0.2)), mm: 32, gg: 0.04 }; });

  // ===== DEMO 5: hitung untung, penutup =====
  const camBahu = (s, u) => { buku.updateMatrixWorld(true); const c = buku.localToWorld(v3(0, 0, 0)); return { p: c.clone().add(v3(-0.6, lerp(0.42, 0.38, u), lerp(0.62, 0.55, u))), l: c.clone().lerp(kp(sk), 0.45), mm: 32, gg: 0.04 }; };
  const tanpaKepala = () => { sk.J.kepala.visible = false; };
  const camBuku = (h0, h1, dz) => (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(0, 0, dz || 0)).add(v3(0.07, 0, 0)); tanpaKepala(); return { p: b.clone().add(v3(0.0, Math.min(0.3, lerp(h0, h1, ss(u)) - 0.06), -0.08)), l: b.clone().add(v3(0, 0, 0.01)), mm: 30, gg: 0.03 }; };   // sudut mata Sekar: kepalanya disembunyikan (kamera di posisi kepala)
  X("52 Pas musim selesai, buka buku lagi", Object.assign({ subjek: () => sk }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); ada(sk, "senang"); tulisBuku(BK.untung, 1, ss(s / 2.2) * 0.5); }, camBahu);
  X("53 Mangga gede laku 2,5 ton", Object.assign({ teks: [LBS(0, 9, "2.500 kg")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.untung, 1, 0.5 + ss(s / 1.6) * 0.5); }, camBuku(0.5, 0.42, -0.05));
  X("54 18 ribu sekilo: 45 juta!", Object.assign({ teks: [HIT(0.2, 9, "× Rp18.000<br><b>= Rp45.000.000</b>")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.untung, 2, ss(s / 1.4)); }, camBuku(0.42, 0.34, -0.05));
  B.rumputLubang = bd("rumputLubang", (() => { const g = new T3.Group(), n = 220, im = new T3.InstancedMesh(new T3.ConeGeometry(0.02, 0.16, 4).translate(0, 0.08, 0), mat("#4a9a3a", 0.8), n), D = new T3.Object3D();
    for (let i = 0; i < n; i++) { const a = i * 2.399, r = 0.95 * Math.sqrt(i / n); D.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); D.rotation.set(0.2 * Math.sin(i), i, 0.2 * Math.cos(i)); D.scale.setScalar(0.7 + 0.6 * ((i * 37) % 10) / 10); D.updateMatrix(); im.setMatrixAt(i, D.matrix); } g.add(im); return g; })());
  X("55 Terus mangga muda yang dulu dibuang?", { set: PANEN2 }, (s, t) => { S.lubang.userData.isi(0); taruh(B.rumputLubang, LB_.x, 0.02, LB_.z, 0); asinanDi(LB_.x + 1.9, LB_.z + 1.4); S.lapakAsinan.rotation.y = -0.4;
      diri(sk, LB_.x + 1.9, LB_.z + 0.8, -0.4, t, "senang"); sk.lihat(v3(LB_.x + 1.5, 1.2, LB_.z + 3)); IH.slice(0, 2).forEach((k, i) => diri(k, LB_.x + 1.6 + 0.6 * i, LB_.z + 2.3, P - 0.4, t, "senang")); },
    cam([LB_.x - 0.3, 0.6, LB_.z + 1.4], [LB_.x - 1.4, 2.6, LB_.z + 4.6], [LB_.x, 0.0, LB_.z], [LB_.x + 1.6, 0.9, LB_.z + 1.5], 28, 30));
  X("56 Jadi tiga ribu cup asinan", { m: "penjelas", teks: [HIT(0.2, 9, "3.000 × Rp5.000")] }, (s, t) => { S.penjelas.grup.visible = false; taruh(B.gunungCup, PJ.x, 0, PJ.z, 0.3); },
    cam([PJ.x + 0.3, 1.1, PJ.z + 1.2], [PJ.x + 0.6, 2.4, PJ.z + 4.0], [PJ.x, 0.5, PJ.z], [PJ.x, 0.45, PJ.z], 30, 32));
  X("57 Nambah lima belas juta!", Object.assign({ teks: [HIT(0.2, 9, "<u>+Rp15.000.000</u>")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.untung, 4, ss(s / 1.2)); }, camBuku(0.44, 0.34, -0.02));
  X("58 Dikurangi biaya, nutup rugi kemarin", Object.assign({ teks: [HIT(0.2, 9, "<i>−Rp20.000.000</i><br><i>−Rp3.000.000</i>")] }, MALAM), (s, t) => { lampuTeras(1); diBuku(sk, t, s); tulisBuku(BK.untung, 6, ss(s / 2.4)); },
    (s, u) => { buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(0, 0, lerp(0.02, -0.06, ss(u)))); tanpaKepala(); return { p: b.clone().add(v3(0.02, 0.36, -0.16)), l: b, mm: 34, gg: 0.03 }; });
  X("59 Masih megang 37 juta. Cuan bersih!", Object.assign({ teks: [HIT(0.2, 1.4, "<b>Rp37.000.000</b>"), HIT(1.4, 9, "<b>Rp37.000.000</b><br><span style=\"color:#6ee07a;font-size:1.35em\">CUAN BERSIH!</span>")], subjek: () => sk }, MALAM), (s, t) => { lampuTeras(1); tulisBuku(BK.untung, 7, 1, ss(s / 0.9), true);
      if (s < 1.2) diBuku(sk, t, s * 0.3); else { bukuDiMeja(); bangkuMundur(); ada(sk, "girang"); GH.kepal(sk, t, s - 1.2, o(mejaRef.position.x, TR.z - 0.47, 0), {}); } },
    (s, u) => { const w = ss((u - 0.38) / 0.3); buku.updateMatrixWorld(true); const b = buku.localToWorld(v3(0, 0, -0.08)), h = kp(sk); return { p: b.clone().add(v3(0.02, 0.3, -0.12)).lerp(h.clone().add(v3(0.15, 0.06, 1.4)), w), l: b.clone().lerp(h.clone().add(v3(0, 0.12, 0)), w), mm: 34, gg: 0.04 }; });
  const BDK = S.kebunBandi[2], DB = (() => { BDK.updateMatrixWorld(true); const dir = v3(1, 0, 0.3).normalize(); return BDK.userData.dompol.slice().sort((a, b) => wPos(b).dot(dir) - wPos(a).dot(dir)).slice(0, 6).sort((a, b) => wPos(a).y - wPos(b).y)[0]; })(), DBp = DB.userData.titik ? DB.userData.titik() : pusatB(DB);
  X("60 Musim depannya, Pak Bandi ikut ngejarangin", { set: BESAR, subjek: () => BANDI }, (s, t) => { S.aturBandi({ jarang: 0.4, besar: 0.25 }); DB.userData.set({ jarang: ss(s / 1.8), besar: 0.3 }); const q = tanggaDi(DBp, BDK); ada(BANDI, "curiga");
      GM.petik(BANDI, t, s, { tangga: B.tangga, tinggi: q.yf, ke: DBp.clone(), n: 1.4, jarak: 0.4 }); const h = kp(BANDI), r = arahLuar(DBp, BDK); taruh(B.isi, h.x + r.x * 0.75, h.y + 0.1, h.z + r.z * 0.75, 0); },
    (s, u) => { const r = arahLuar(DBp, BDK), sp = v3(r.z, 0, -r.x); const q = posTangga(DBp, BDK), fy = q.yf + 1.27; return { p: DBp.clone().addScaledVector(r, lerp(3.0, 2.5, ss(u))).addScaledVector(sp, 1.1).setY(fy), l: q.pos.clone().addScaledVector(r, -0.26).setY(fy - 0.15), mm: 32, gg: 0.05 }; });
  X("61 Mangga mudanya disetor ke Sekar", { set: PANEN2, subjek: () => BANDI }, (s, t) => { asinanDi(LA.x, LA.z); pikapBandiDi(-4.6, 12.6, P / 2); ada(BANDI, "malu"); B.krPentil.userData.isi(1);
      GM.angkatKeranjang(BANDI, s * 0.6, { asal: [-7.0, 11.4], arah: -P / 2 - 0.5, jalan: true }, { keranjang: B.krPentil, turun: 0.5 }); BANDI.lihat(kp(sk));
      diri(sk, LA.x + 0.1, LA.z - 0.6, 0.3, t, "senang"); sk.lihat(kp(BANDI)); },
    cam([-11.2, 1.5, 13.8], [-10.4, 1.45, 12.6], [-8.0, 1.05, 10.8], [-8.4, 1.05, 10.5], 30, 32));
  X("62 Belum mateng, udah laku!", { set: PANEN2, subjek: () => sk }, (s, t) => { asinanDi(LA.x, LA.z); pikapBandiDi(-4.4, 13.2, P / 2); const kr = v3(LA.x + 0.55, 0, LA.z + 0.7); taruh(B.krPentil, kr.x, 0, kr.z, 0.3); B.krPentil.userData.isi(1);
      ada(sk, "girang"); GI.tepuk(sk, t, s, o(LA.x + 0.95, LA.z + 0.5, -P / 2 + 0.45), { titik: kr.clone().add(v3(0, 0.22, 0)) }); sk.lihat(kr);
      ANTRE().forEach((k, i) => { ada(k, "girang"); Gerak.jalan(k, s * 0.9, { asal: [LA.x + 3.2 + i * 0.7, LA.z + 0.9 + 0.3 * (i % 2)], arah: -P / 2, gaya: "santai" }); });
      ada(BANDI, "bengong"); diri(BANDI, -6.6, 10.9, -P / 2 - 0.6, t, "bengong"); BANDI.lihat(kp(sk)); },
    cam([-8.2, 1.25, 13.2], [-8.4, 6.5, 16.5], [-8.6, 0.9, 9.9], [-8.2, 1.0, 5.0], 30, 30));

  // ===== EKOR (lipsinkron, gaya, mulai) =====
  if (SHOT.length < Tm.length) console.warn("SHOT baru " + SHOT.length + " dari " + Tm.length);
  const iA = 19, iZ = 26, BARIS = [];
  KATA.forEach((k, i) => { const siapa = i >= iA && i <= iZ ? "bandi" : "narator", q = BARIS[BARIS.length - 1]; if (q && q.siapa === siapa && q.no === k[3]) { q.t1 = k[2]; q.teks += " " + k[0]; } else BARIS.push({ no: k[3], t0: k[1], t1: k[2], teks: k[0], siapa }); });
  const LS = Lipsinkron.buat({ baris: BARIS, amplop: window.AMPLOP_MANGGA });
  SHOT.forEach((sh) => { const a0 = sh.a; sh.a = (s, t) => { K.waktu = t; a0(s, t);
    if (B.lalat.visible) B.lalat.userData.kepak(t); B.lalatK.forEach((l) => l.visible && l.userData.kepak(t + l.id));
    const v = LS.visem(t, "bandi"); if (BANDI.root.visible) { BANDI.st.visem = v; if (v) BANDI.J.kepala.rotation.x += v.energi * 0.05; } }; });
  const css = document.createElement("style"); css.textContent = ".ov.ov.ov.sub{background:none!important;box-shadow:none!important;font-family:'Poppins','Segoe UI','Trebuchet MS',Arial,sans-serif;font-weight:800;text-transform:none;letter-spacing:0;-webkit-text-stroke:0;text-shadow:0 .05em .14em rgba(0,0,0,.9),0 0 .3em rgba(0,0,0,.55)}"
    + ".ov.catatan{top:9.2%;font:700 min(3.6vw,2.05vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;opacity:.9;text-shadow:0 .05em .2em rgba(0,0,0,.95),0 0 .5em rgba(0,0,0,.7)}"
    + ".ov.hitung{top:13%;font:800 min(6.4vw,3.6vh)/1.22 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .16em rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.6)}.ov.hitung b{color:#ffd84a;font-size:1.25em}.ov.hitung i{color:#ff5a4a;font-style:normal;font-size:1.25em}.ov.hitung u{color:#6ee07a;text-decoration:none;font-size:1.25em}"
    + ".ov.gm{top:20%;font:italic 900 min(11vw,6.2vh) 'Arial Black',Impact,sans-serif;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:0 .08em 0 #101018,0 0 .5em rgba(255,255,255,.35)}"
    + ".ov.judul{top:14%;font:italic 900 min(10vw,5.6vh) 'Arial Black',Impact,sans-serif;color:#ffd21a;-webkit-text-stroke:.1em #101018;paint-order:stroke fill;transform:rotate(-3deg);text-shadow:0 .08em 0 #101018}"
    + ".ov.lbl{top:16%;font:800 min(7vw,4vh) 'Poppins','Segoe UI',Arial,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 .05em .18em rgba(0,0,0,.95)}";
  document.head.appendChild(css);
  K.mulai({ nama: "ManggaMuda", DUR, SHOT, KATA, EFEK: [], LUNCUR: 0, BENDA, pusatZ: true, SUB: { kata: 2, kapital: false }, kabut: [45, 220],
    GRADE: { hook: { sat: 1.14, kon: 1.08, suhu: 0.05, exp: 0.6, vig: 0.26 }, cerah: { sat: 1.08, kon: 1.07, suhu: 0.04, exp: 0.5, vig: 0.26 }, hangat: { sat: 1.1, kon: 1.06, suhu: 0.1, exp: 0.52, vig: 0.28 }, pagi: { sat: 1.1, kon: 1.05, suhu: 0.08, exp: 0.56, vig: 0.26 },
      hujan: { sat: 0.86, kon: 1.05, suhu: -0.05, exp: 0.66, vig: 0.34 }, redup: { sat: 0.84, kon: 1.08, suhu: -0.03, exp: 0.54, vig: 0.38 }, sedih: { sat: 0.75, kon: 1.06, suhu: -0.05, exp: 0.7, vig: 0.44 }, senja: { sat: 1.12, kon: 1.06, suhu: 0.14, exp: 0.62, vig: 0.3 },
      malam: { sat: 1.0, kon: 1.06, suhu: 0.06, exp: 0.62, vig: 0.34 }, toko: { sat: 1.02, kon: 1.05, suhu: -0.01, exp: 0.55, vig: 0.28 }, sorot: { sat: 1.18, kon: 1.08, suhu: 0.06, exp: 0.5, vig: 0.36 }, penjelas: { sat: 1.05, kon: 1.04, suhu: 0, exp: 0.55, vig: 0.22 }, kilas: { sat: 0.4, kon: 1.0, suhu: 0.12, exp: 0.6, vig: 0.5 } },
    KUNING: new Set(["LIMA", "BELAS", "RIBU", "MANGGA", "MUDANYA", "LUBANG", "SAMPAH.", "BANDI,", "KETAWA,", "TIKUS,", "KECIL-KECIL,", "CARA", "TELUR,", "SATU,", "SEPIRING", "NASI.", "SEPULUH", "RAKSASA!", "PENJARANGAN", "BUAH.", "KANTONG", "KERTAS,", "LALAT", "ULAT.", "GEMETERAN.", "PERANGKAP.", "BOTOL", "PENUH", "LALAT!", "TABUNGANNYA", "HABIS.", "KASIR,", "PANEN!", "SETENGAH", "KILO,", "MENYALA!", "BERULAT,", "DELAPAN", "RATUS", "DUA", "JUTA.", "RUGI", "TIGA", "KAPOK,", "HAMIL", "NGIDAM!", "PLOT", "TWIST,", "DICARI.", "ASINAN", "CUP.", "AUTO", "DIANTRE!", "BERLIPAT,", "REBUTAN,", "NO", "DEBAT!", "TON,", "EMPAT", "PULUH", "JUTA!", "CUP", "TUJUH", "CUAN", "BERSIH!", "LAKU!"]),
    reset(t, sh) { S.atur(Object.assign({}, NOL, (sh && sh.set) || BESAR)); S.utama.userData.potong(null); sk.J.kepala.visible = true; tutupToples.visible = true; lubangBotol.forEach((h) => (h.visible = true)); B.pisau.scale.setScalar(1); S.lubang.userData.isi(0.6); pikapBandiDi(-15, 12.8, 0); S.pikapKota.position.set(5, 0, 12.8); S.lampuToko(0); lampuTeras(0); B.teras.userData.bangku.position.z = -0.62; B.tangga.scale.set(1, 1, 1); B.hemi.visible = false; S.lapakAsinan.visible = false; S.lapakAsinan.position.set(LA.x, 0, LA.z); S.lapakAsinan.rotation.set(0, 0, 0); S.pikapKota.rotation.set(0, 0, 0); S.penjelas.grup.visible = true; B.pentilT.scale.setScalar(1);
      buku.visible = false; Object.values(N).forEach((k) => { k.st.kedipManual = null; k.st.bicara = 0; }); },
    setelahAksi() {}, awal: 0 });
  const MM = window.ManggaMuda; MM.SHOT = MM.SHOT || SHOT; MM.N = N; MM.R = K.R; MM.S = S; MM.DUR = DUR; MM.K = K; MM.B = B; MM.dbg = { D0, D0p, buahD0, posTangga, dompolDepan, wPos, pusatB, sk, buku, mejaRef };
})();
