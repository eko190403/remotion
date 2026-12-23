/* LAB ASET Lelang Uang (detik = kartu): 0 motor sisi · 1 motor serong + asap · 2 properti kecil · 3 timbangan · 4 papan tawaran · 5 balai lelang lebar · 6 insert uang+palu · 7 arah warga · 8 judi/bingkai · 9 papan raksasa */
(() => {
  const T3 = THREE, V = T3.Vector3, P = Math.PI, cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700), ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene), S = Sinematik(R, scene, camera, { bloom: 0.25, ambang: 1.4, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.22, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.12 });
  const add = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; }, X = 500;
  const lt = new T3.Mesh(new T3.PlaneGeometry(60, 8), new T3.MeshStandardMaterial({ color: new T3.Color("#d8cbb8").convertSRGBToLinear(), roughness: 0.9 })); lt.rotation.x = -P / 2; lt.receiveShadow = true; add(lt, X + 15, 0, 0);
  const dd = new T3.Mesh(new T3.PlaneGeometry(60, 6), new T3.MeshStandardMaterial({ color: new T3.Color("#bcd8d4").convertSRGBToLinear(), roughness: 0.9 })); dd.receiveShadow = true; add(dd, X + 15, 3, -1.6);
  const motor = add(Properti.motorRongsok(), X, 0, 0), as = Properti.asap(scene);
  const X2 = X + 6; add(Properti.alasPalu(), X2 - 0.3, 0, 0.1); const pl = add(Properti.paluLelang(), X2 - 0.3, 0.02, 0.35); pl.rotation.z = -0.4;
  add(Properti.uangPajang(), X2 + 0.1, 0, 0.1); add(Properti.kunciInggris(), X2 + 0.42, 0, 0.2); add(Properti.tumpukanNota(6), X2 + 0.1, 0, 0.5);
  const X3 = X + 10, tb = add(Properti.timbangan(), X3, 0, 0); tb.userData.taruh("L", Properti.balokRugi("RUGI\n85.000", { w: 0.44, h: 0.4 })); tb.userData.taruh("R", Properti.balokRugi("RUGI\n5.000", { w: 0.26, h: 0.2, d: 0.16, warna: "#2a8a4a" })); tb.userData.miring(0.28);
  const X4 = X + 15, p1 = add(Properti.papanTawaran(), X4, 0, 0); const p2 = add(Properti.papanTawaran({ kaki: 1.95 }), X4, 0, -0.1);
  const X8 = X + 20, hs = add(Properti.hpSlot(), X8 - 0.14, 0.16, 0.2); hs.scale.setScalar(2); hs.userData.set({ putar: 0.37, kalah: true }); add(Properti.bingkaiRetak(), X8 + 0.24, 0, 0.1, -0.2);
  const X9 = X + 28, pr = add(Properti.papanTawaran({ lebar: 4.2, tinggi: 3.1, kaki: 0.3 }), X9, 0, 0); pr.userData.set({ judul: "TERJUAL!", angka: "300.000", merah: true, nama: "UANG 100 RIBU" });
  const L = SetLelang.buat(scene, new V(0, 0, 0)); L.papan.userData.set({ angka: "95.000", nama: "PAK DARTO" });
  const buat = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; }, joni = buat("joni"), T = ["pak_darto", "mak_ijah", "ujang", "mbah_sumi", "warga_pemuda", "warga_ibu_biru", "warga_caping", "warga_sarung", "warga_ibu_ungu", "warga_topi", "warga_kakek", "pak_rt"].map(buat);
  const POS = [[0.75, 2.9], [-0.75, 2.9], [-1.8, 3.3], [1.8, 3.3], [-0.1, 3.8], [1.0, 4.0], [-1.2, 4.1], [2.4, 4.3], [-2.4, 4.4], [0.3, 4.9], [-0.7, 5.0], [1.5, 5.1]];
  const KARTU = [["motor sisi", [X + 0.1, 0.75, 3.2], [X - 0.05, 0.6, 0], 32], ["motor serong", [X + 1.5, 0.85, 1.9], [X - 0.1, 0.55, 0], 26], ["kecil", [X2, 0.75, 1.6], [X2, 0.1, 0.2], 34], ["timbangan", [X3, 1.0, 3.3], [X3, 0.85, 0], 32], ["papan", [X4, 1.6, 4], [X4, 1.8, 0], 30], ["balai lebar", [0, 1.7, 7.4], [0, 1.2, 0], 22], ["panggung", [0, 1.35, 4.6], [0, 1.15, 0.3], 24], ["warga", [0.4, 2.1, -0.9], [0, 1.0, 4], 20], ["judi", [X8, 0.3, 1.3], [X8 + 0.03, 0.17, 0], 34], ["raksasa", [X9, 1.1, 5.2], [X9, 1.75, 0], 24]];
  let cur = -1;
  function update(t) {
    const i = Math.max(0, Math.min(9, Math.floor(t))), C = KARTU[i]; if (i !== cur) { cur = i; W.set("pagi", new V(C[2][0] > 100 ? C[2][0] : 0, 0, 0)); S.envDariLangit(W.sky); R.toneMappingExposure = 1; }
    const nyala = i === 1 ? 1 : 0; motor.userData.hidup(t, nyala); as.update(t, motor.localToWorld(motor.userData.titik.knalpot.clone()), nyala);
    p1.userData.set({ angka: "95.000", nama: "PAK DARTO" }); p2.userData.set({ angka: "105.000", nama: "MAK IJAH", merah: true });
    Gerak.diam(joni, t, { asal: [0, 0.25], arah: 0 }); joni.setEkspresiLangsung("senang"); T.forEach((k, j) => { Gerak.diam(k, t + j, { asal: i === 6 ? [POS[j][0], POS[j][1] + 20] : POS[j], arah: P - POS[j][0] * 0.15 }); k.setEkspresiLangsung(["senang", "kaget", "kalem"][j % 3]); });
    [joni, ...T].forEach((k) => k.update(t, 1 / 30)); L.update(t);
    camera.position.fromArray(C[1]); camera.lookAt(new V().fromArray(C[2])); camera.fov = Sinematik.lensa(C[3]); camera.updateProjectionMatrix(); W.ikutiKamera(camera); S.set({ dof: 0, mblur: 0 }); S.render(t);
  }
  window.LabAset = { update, render: update }; update(0);
})();
