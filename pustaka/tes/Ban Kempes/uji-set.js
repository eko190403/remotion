/* UJI SET galian pasir "Ban Kempes": update(t) → sudut ke-floor(t).
   0 lebar pagi dari atas tebing · 1 CU ban baru + stiker + psss · 2 papan aturan pos galian · 3 parkir: truk Dia (kempes) & truk Pak Darmin (keras) berdampingan
   4 bengkel tambal ban di mulut galian · 5 malam hujan di kali · 6 pagi lembek: truk Pak Darmin amblas + lumpur · 7 lima truk amblas, truk Dia lewat
   8 tali tarik truk Dia → truk Pak Darmin · 9 sore: pompa baru di bak · 10 low-angle dari dasar kali ke tanjakan · 11 truk pamer 3/4 · 12 ban kempes vs ban keras */
(() => {
  const T3 = THREE, V = T3.Vector3, v3 = (x, y, z) => new V(x, y, z), P = Math.PI;
  const cv = document.getElementById("c"), R = new T3.WebGLRenderer({ canvas: cv, antialias: false }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputEncoding = T3.sRGBEncoding;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.03, 700); const ukur = () => { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener("resize", ukur); ukur();
  const W = Suasana.buat(scene); const S = Sinematik(R, scene, camera, { bloom: 0.4, ambang: 1.3, ghost: 0, dof: 0, ao: 1, aoRadius: 0.08, aoKuat: 0.8, mblur: 0, vignette: 0.22, grain: 0.02, aberasi: 0, kontras: 1.05, saturasi: 1.05 });
  const ISI = new T3.DirectionalLight(0xffffff, 0.5); scene.add(ISI, ISI.target);
  const G = SetKampung.galianPasir(scene, v3(0, 0, 0)), PR = Properti;
  const TR = [
    ["dia", { warna: "#4bb05a", warnaGelap: "#2e7a3a", bak: "#2a6ab8", tulisan: "SABAR ITU MAHAL", stiker: true }],
    ["darmin", { warna: "#d8342a", warnaGelap: "#9a1e18", bak: "#f2c230", velg: "#d8dce0", tulisan: "RAJA JALANAN" }],
    ["t2", { warna: "#f08a24", warnaGelap: "#b8601a", bak: "#3a9a5a", tulisan: "PULANG MALU" }],
    ["t3", { warna: "#3a8ad8", warnaGelap: "#22508a", bak: "#e8e0c8", tulisan: "DOA IBU" }],
    ["t4", { warna: "#f2d23a", warnaGelap: "#b89a1a", bak: "#c8281e", tulisan: "PELAN ASAL SAMPAI" }],
    ["t5", { warna: "#e8e4dc", warnaGelap: "#9a9690", bak: "#2a6ab8", tulisan: "NGEBUT BENJUT" }]
  ].reduce((o, [n, w]) => { const t = PR.trukPasir(w); t.name = n; scene.add(t); o[n] = t; return o; }, {});
  const tali = PR.taliTarik(); scene.add(tali);
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const dia = tk("sopir_kempes"), darmin = tk("pak_darmin"), tambal = tk("tukang_tambal");
  const berdiri = (k, t, x, z, arah) => { k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah }); k.root.position.y += G.tinggi(x, z); k.root.updateMatrixWorld(true); };
  const lw = (tr, x, y, z) => { tr.updateMatrixWorld(true); return tr.localToWorld(v3(x, y, z)); };
  const arahLokal = (tr, x, z) => lw(tr, x, 0, z).sub(lw(tr, 0, 0, 0)).normalize();

  // tiap sudut: menata adegan lalu mengembalikan [kamera, sasaran, mm, waktu]
  function tata(i, t) {
    [dia, darmin, tambal].forEach((k) => (k.root.visible = false));
    Object.values(TR).forEach((x) => { x.visible = false; const u = x.userData; u.setAmblas(0); u.muncrat(0); u.psss(1, 0); u.setKempes(0); u.setMuatan(0); u.setPompa(false); u.setPintu(0); u.setPutar(0); });
    tali.visible = false; G.setLembek(0); G.setHujan(0);
    const T = TR, tampil = (n, x, z, yaw, f) => { const tr = T[n]; tr.visible = true; G.taruh(tr, x, z, yaw); tr.updateMatrixWorld(true); if (f) f(tr.userData); tr.updateMatrixWorld(true); tr.userData.update(t); return tr; };
    const parkir = (kD) => { tampil("dia", -7, 13.0, P / 2, (u) => u.setKempes(kD || 0)); tampil("darmin", -7, 16.4, P / 2); };
    const amblasSemua = () => { G.setLembek(1); tampil("darmin", 3.5, 0.0, P, (u) => u.setAmblas(1, 0.7)); tampil("t2", 8.2, 1.4, P + 0.2, (u) => u.setAmblas(0.9, -0.6)); tampil("t3", -1.0, 1.8, P - 0.2, (u) => u.setAmblas(0.8, 0.5)); tampil("t4", 12.2, 3.0, P + 0.45, (u) => u.setAmblas(1, 0.8)); tampil("t5", -5.2, 3.3, P - 0.45, (u) => u.setAmblas(0.85, -0.7)); };
    switch (i) {
      case 0: parkir(); tampil("t2", 3.5, 7.0, P); tampil("t3", -2, -6, P - 0.3, (u) => u.setMuatan(1)); return [v3(4, 14, -27), v3(1, 1.5, 7), 24, "pagi"];
      case 1: { parkir(0.9); const tr = T.dia; tr.userData.psss(1, 1); tr.userData.update(t); const w = tr.userData.titik.roda(1), n = arahLokal(tr, -1, 0), f = arahLokal(tr, 0, 1);
        berdiri(dia, t, w.x + n.x * 0.7 - f.x * 0.9, w.z + n.z * 0.7 - f.z * 0.9, Math.atan2(-n.x, -n.z) + 0.6);
        return [w.clone().addScaledVector(n, 1.3).addScaledVector(f, 0.15).add(v3(0, 0.12, 0)), w.clone().add(v3(0, 0.02, 0)), 40, "pagi"]; }
      case 2: { parkir(); const pp = G.titik.papanAturan; return [v3(pp.x + 4.2, pp.y + 0.1, pp.z + 1.0), pp, 32, "pagi"]; }
      case 3: parkir(0.9); berdiri(dia, t, -3.0, 14.3, -P / 2 - 0.5); berdiri(darmin, t, -2.6, 15.6, -P / 2 - 1.2); return [v3(-0.6, 4.6, 19.2), v3(-5.2, 3.9, 14.6), 26, "pagi"];
      case 4: { tampil("dia", 4.2, 14.6, 0, (u) => u.setKempes(0.9)); const w = T.dia.userData.titik.roda(0); berdiri(tambal, t, w.x + 0.75, w.z + 0.2, -P / 2); berdiri(dia, t, w.x + 1.2, w.z - 1.6, -P * 0.25); return [v3(1.6, 4.8, 19.8), v3(7.2, 3.8, 14.0), 26, "pagi"]; }
      case 5: parkir(); G.setHujan(1); return [v3(1, 4.2, 6), v3(-1, 1.0, -10), 24, "malam"];
      case 6: G.setLembek(1); tampil("darmin", 3.5, 0.0, P, (u) => { u.setAmblas(1, 0.7); u.muncrat(1); u.setJalan(t * 3); }); return [v3(9.8, 1.4, 1.6), v3(3.5, 0.9, 0.6), 30, "pagi"];
      case 7: amblasSemua(); tampil("dia", 5.8, -2.6, P, (u) => { u.setKempes(0.9); u.setJalan(t * 2); }); return [v3(3.0, 2.4, -13), v3(3.0, 0.8, 1.5), 24, "pagi"];
      case 8: { amblasSemua(); const d = tampil("dia", 3.5, -8.0, P, (u) => u.setKempes(0.9)); tali.visible = true; tali.userData.set(lw(d, 0, 0.66, -3.25), lw(T.darmin, 0, 0.78, 3.34), 0.5); berdiri(dia, t, 2.0, -4.0, P * 0.35); berdiri(darmin, t, 1.6, -2.4, P * 0.8); return [v3(-3.5, 2.2, -6.5), v3(3.0, 0.9, -3.8), 26, "pagi"]; }
      case 9: { parkir(); const tr = T.dia; tr.userData.setPompa(true); return [lw(tr, 1.9, 4.2, -0.6), lw(tr, 0.4, 1.2, 1.1), 32, "senja"]; }
      case 10: tampil("dia", 3.5, 7.2, P); return [v3(6.2, 0.6, -3), v3(3.5, 2.2, 7), 22, "pagi"];
      case 11: tampil("dia", 0, -4, P / 2 + 0.5); return [v3(-1.5, 2.2, 4.5), v3(0, 1.3, -4.2), 26, "pagi"];
      case 12: tampil("dia", -3.6, -4, P / 2, (u) => u.setKempes(0.9)); tampil("darmin", 3.6, -4, P / 2); return [v3(0, 0.55, 6), v3(0, 0.55, -4), 40, "pagi"];
      case 14: tampil("dia", 0, -6, P / 2 + 0.3); berdiri(dia, t, -1.1, -1.5, 0.15); berdiri(darmin, t, 0, -1.3, 0); berdiri(tambal, t, 1.1, -1.5, -0.15); return [v3(0, 1.0, 2.6), v3(0, 0.8, -1.4), 34, "pagi"];
      default: tampil("dia", 0, -4, -0.6, (u) => u.setKempes(0.9)); return [v3(-3.8, 1.5, 1.2), v3(0, 0.9, -3.6), 32, "pagi"];
    }
  }
  function update(t) {
    const i = Math.max(0, Math.min(14, Math.floor(t))); const [p, l, mm, wkt] = tata(i, t);
    W.set(wkt, v3(0, 0, 4)); scene.environment = S.envDariLangit(W.sky);
    camera.position.copy(p); camera.lookAt(l); camera.fov = Sinematik.lensa(mm); camera.updateProjectionMatrix(); W.ikutiKamera(camera); G.update(t, camera);
    ISI.position.copy(p).add(v3(0, 0.6, 0)); ISI.target.position.copy(l); ISI.target.updateMatrixWorld(); ISI.intensity = wkt === "malam" ? 0.15 : 0.45;
    S.set({ saturasi: 1.05, kontras: 1.05, suhu: wkt === "malam" ? -0.05 : 0.04, vignette: 0.22, dof: 0, mblur: 0, aberasi: 0 }); S.render(t);
  }
  window.UjiSet = { update, render: update }; update(+(location.hash.slice(1) || 0) + 0.5);
})();
