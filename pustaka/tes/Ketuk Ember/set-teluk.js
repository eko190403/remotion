/* SET TELUK "KETUK EMBER" — kilas penjelasan (shot 30): ikan laut dilepas, dipanggil pulang lewat bunyi dari pelampung.
   Lokasi terpisah dari kampung: TL.aktif(true) menyembunyikan grup kampung (SetKolam.grup) & menampilkan teluk.
   const TL = SetTeluk.buat(K, S)  -> { grup, T:{pelampung, perahu, dek}, aktif(b), bunyi(t0), ikan (Lele), update(t) }
     bunyi(t0): mulai gelombang bunyi dari pelampung pada detik t0 (cincin di permukaan + denyut di bawah air). null = mati. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, SK = SetKampung;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const mat = (h, r, ex) => new T3.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r == null ? 0.85 : r }, ex || {}));
  const mk = (geo, m, par, x, y, z, bayang) => { const o = new T3.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; par.add(o); return o; };
  let sd = 113; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const kanvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

  // perahu nelayan kayu: lambung meruncing & melengkung naik di haluan/buritan, dek papan, rumah kemudi kecil, mesin tempel
  function perahu() {
    const g = new T3.Group(), L = 4.2, W = 1.3, H = 0.7;
    const geo = new T3.BoxGeometry(L, H, W, 32, 4, 8), p = geo.attributes.position;
    for (let v = 0; v < p.count; v++) { let x = p.getX(v), y = p.getY(v), z = p.getZ(v); const u = (2 * x) / L, lebar = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.55), naik = 0.32 * Math.pow(Math.abs(u), 2.2) * (u > 0 ? 1.3 : 0.7);
      const bawah = (0.5 - y / H); z *= lebar * (1 - 0.45 * bawah * bawah); y += naik + (y < 0 ? 0.12 * (1 - lebar) : 0); p.setXYZ(v, x, y, z); }
    geo.computeVertexNormals();
    const cat = kanvas(1024, 256, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6ac8"; c.fillRect(0, h * 0.28, w, h * 0.1); c.fillStyle = "#d8382a"; c.fillRect(0, h * 0.7, w, h * 0.3);
      c.fillStyle = "#e8b81a"; c.fillRect(0, h * 0.4, w, h * 0.04); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(90,70,50,${rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 20, 2 + rnd() * 6); } });
    const lambung = mk(geo, mat("#ffffff", 0.55, { map: cat }), g, 0, H / 2 - 0.25, 0);
    const papan = kanvas(512, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#b8885a" : "#a87a4e"; c.fillRect(0, i * 16, w, 16); c.fillStyle = "rgba(60,36,16,.5)"; c.fillRect(0, i * 16, w, 2); } });
    const dek = mk(new T3.BoxGeometry(L * 0.78, 0.04, W * 0.8), mat("#ffffff", 0.8, { map: papan }), g, -0.05, H - 0.27, 0);
    const kab = new T3.Group(); kab.position.set(-0.6, H - 0.25, 0); g.add(kab);
    mk(new T3.BoxGeometry(0.9, 0.85, 0.9), mat("#f4f2ea", 0.5), kab, 0, 0.43, 0); mk(new T3.BoxGeometry(1.05, 0.06, 1.05), mat("#2a6ac8", 0.5), kab, 0, 0.88, 0);
    for (const sz of [-1, 1]) mk(new T3.BoxGeometry(0.5, 0.3, 0.02), mat("#2a3a4a", 0.1), kab, 0.05, 0.55, sz * 0.455, false);
    mk(new T3.BoxGeometry(0.02, 0.3, 0.6), mat("#2a3a4a", 0.1), kab, 0.455, 0.55, 0, false);
    const ms = mk(new T3.SphereGeometry(0.15, 16, 12), mat("#e8e6e0", 0.35), g, -L / 2 + 0.02, H - 0.05, 0); ms.scale.set(1, 1.15, 0.8); mk(new T3.CylinderGeometry(0.025, 0.025, 0.5, 8), mat("#3a3a3e", 0.4), g, -L / 2 + 0.02, H - 0.35, 0);
    mk(new T3.CylinderGeometry(0.025, 0.025, 1.6, 8), mat("#8a6a44", 0.7), g, -0.6, H + 1.2, 0);
    const bd = mk(new T3.PlaneGeometry(0.45, 0.3), mat("#d8202a", 0.7, { side: T3.DoubleSide }), g, -0.38, H + 1.8, 0, false);
    for (let i = 0; i < 4; i++) mk(new T3.TorusGeometry(0.11, 0.035, 8, 16), mat("#f2a21a", 0.6), g, 0.55 + i * 0.32, H - 0.1, W * 0.39, false).rotation.y = 0.0;   // ban pelampung di lambung
    const jarring = mk(new T3.SphereGeometry(0.3, 12, 8), mat("#3a8a6a", 0.9), g, 1.0, H - 0.12, -0.15); jarring.scale.set(1.3, 0.5, 1);
    g.userData.dek = new V(0.5, H - 0.25, 0); g.userData.bendera = bd; return g;
  }

  // pelampung pengeras suara: pelampung oranye + tiang + panel surya + lampu, corong speaker tergantung di bawah air
  function pelampung() {
    const g = new T3.Group();
    const b = mk(new T3.SphereGeometry(0.42, 28, 18), mat("#f27a1a", 0.45), g, 0, 0.05, 0); b.scale.y = 0.62;
    mk(new T3.TorusGeometry(0.4, 0.035, 8, 32), mat("#f4f2ea", 0.5), g, 0, 0.1, 0).rotation.x = P / 2;
    mk(new T3.CylinderGeometry(0.035, 0.05, 1.0, 10), mat("#e8e6e0", 0.4, { metalness: 0.4 }), g, 0, 0.7, 0);
    const pn = mk(new T3.BoxGeometry(0.34, 0.02, 0.26), mat("#1a2a5a", 0.2, { metalness: 0.5 }), g, 0, 1.12, 0); pn.rotation.x = -0.35;
    const lampu = mk(new T3.SphereGeometry(0.06, 12, 8), new T3.MeshStandardMaterial({ color: lin("#ffd23a"), emissive: lin("#ffb81a"), emissiveIntensity: 0.6 }), g, 0, 1.24, 0);
    mk(new T3.CylinderGeometry(0.012, 0.012, 0.9, 6), mat("#2a2a2e", 0.5), g, 0, -0.55, 0).userData.tanpaTinta = true;
    const sp = mk(new T3.CylinderGeometry(0.16, 0.06, 0.26, 18, 1, true), mat("#e8e6e0", 0.35, { side: T3.DoubleSide, metalness: 0.3 }), g, 0, -1.08, 0); sp.rotation.x = P; sp.userData.tanpaTinta = true;
    mk(new T3.CylinderGeometry(0.07, 0.07, 0.12, 14), mat("#2a2a2e", 0.5), g, 0, -0.92, 0).userData.tanpaTinta = true;
    g.userData.lampu = lampu; return g;
  }

  function buat(K, S) {
    const { scene } = K, G = new T3.Group(); scene.add(G); G.visible = false; const T = {};
    // laut: muka air bening kehijauan (ikan di bawah tampak), dasar pasir & lamun dangkal di sekitar pelampung, makin jauh makin biru gelap
    const lautM = SetKolam.airMat("#16708e", 0.74, 60, { kasar: 0.05, kilap: 1, env: 0.95, ns: 0.45 }), laut = mk(new T3.PlaneGeometry(900, 900), lautM, G, 0, 0, 0, false); laut.rotation.x = -P / 2; laut.renderOrder = 2;
    const dasarTx = kanvas(1024, 1024, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "#a89a6a"); gr.addColorStop(0.14, "#7a8a68"); gr.addColorStop(0.35, "#2a5a62"); gr.addColorStop(1, "#0a2a3e"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const a = rnd() * P * 2, r = rnd() * w * 0.2; c.fillStyle = `rgba(${rnd() < 0.5 ? "60,110,60" : "240,230,200"},${0.1 + rnd() * 0.2})`; c.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 2 + rnd() * 5, 2 + rnd() * 5); } });
    const dasar = mk(new T3.PlaneGeometry(120, 120), new T3.MeshStandardMaterial({ map: dasarTx, roughness: 1 }), G, 0, -2.6, 0, false); dasar.rotation.x = -P / 2; dasar.userData.tanpaTinta = true; dasar.receiveShadow = false;
    // lamun (rumpun daun pita bergoyang)
    const lamun = []; const lm = new T3.MeshStandardMaterial({ color: lin("#3a8a4a"), roughness: 0.8, side: T3.DoubleSide });
    for (let i = 0; i < 0; i++) { const a = rnd() * P * 2, r = 2 + rnd() * 9, d = mk(new T3.PlaneGeometry(0.06, 0.5 + rnd() * 0.5, 1, 4), lm, G, Math.cos(a) * r, -2.4 + 0.3, Math.sin(a) * r, false); d.rotation.y = rnd() * P; d.userData.f = rnd() * 6; lamun.push(d); }
    // pulau & bukit di kejauhan + dermaga kecil di cakrawala
    const bukit = (x, z, s, w) => { const geo = SK.gumpal(1, rnd() * 9, 0.1, 28); geo.scale(s * 1.6, s * 0.55, s); SK.gradasi(geo, w[0], w[1], -s * 0.2, s * 0.55, 0.8); const m = mk(geo, new T3.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, fog: false }), G, x, -s * 0.12, z, false); return m; };
    bukit(-90, -260, 60, ["#7aaa6a", "#3e7a48"]); bukit(40, -300, 80, ["#8ab0a8", "#5a8a84"]); bukit(160, -240, 45, ["#7aa86a", "#3a7044"]); bukit(-220, -200, 70, ["#9ab8c4", "#7a9aac"]);
    for (let i = 0; i < 18; i++) { const x = -110 + i * 6 + rnd() * 3; const ph = SK.pohonRapi(G, x, -205 - rnd() * 6, 3 + rnd() * 3, 1.3 + rnd() * 0.5); ph.position.y = 0.3; }
    // perahu, pelampung
    const PR = perahu(); PR.position.set(3.4, 0, -1.6); PR.rotation.y = 0.5; G.add(PR);
    PR.traverse((o) => { if (o.isMesh) o.userData.tanpaTinta = false; });
    const PL = pelampung(); PL.position.set(-0.6, 0, -4.2); G.add(PL);
    T.pelampung = new V(-0.6, 0, -4.2); T.perahu = PR.position.clone(); PR.updateMatrixWorld(true); T.dek = PR.localToWorld(PR.userData.dek.clone());
    // gelombang bunyi: cincin di permukaan + kulit bola di bawah air
    const ringM = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: T3.DoubleSide });
    const RING = [0, 1, 2, 3].map(() => { const m = mk(new T3.RingGeometry(0.92, 1, 64), ringM.clone(), G, 0, 0.015, 0, false); m.rotation.x = -P / 2; m.visible = false; return m; });
    const denM = new T3.MeshBasicMaterial({ color: lin("#bff4ff"), transparent: true, opacity: 0.2, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending });
    const DENYUT = [0, 1, 2].map(() => { const m = mk(new T3.SphereGeometry(1, 32, 16, 0, P * 2, P / 2, P / 2), denM.clone(), G, 0, -1.05, 0, false); m.visible = false; return m; });
    // ikan laut (kakap merah muda), memakai modul lele dengan bentuk & warna lain
    const ikan = Lele.buat(scene, { n: 160, warna: ["#e8806a", "#f0907a", "#d8705a", "#f4a08a"], perut: "#fbe6d8", kumis: false, bentuk: { badan: [0.042, 0.075, 0.16], kepala: [0.04, 0.058, 0.055], ekor: [0.008, 0.11, 0.07] } });
    ikan.grup.visible = false;
    let tBunyi = null, aktif = false;
    return {
      grup: G, T, ikan, perahu: PR, pelampungObj: PL,
      aktif(b) { aktif = !!b; G.visible = aktif; ikan.grup.visible = aktif; if (S && S.grup) S.grup.visible = !aktif; },
      bunyi(t0) { tBunyi = t0; },
      update(t) {
        if (!aktif) return;
        lautM.userData.riak.offset.set(t * 0.02, t * 0.013);
        PR.position.y = Math.sin(t * 1.1) * 0.05 - 0.02; PR.rotation.z = Math.sin(t * 0.9) * 0.04; PR.rotation.x = Math.sin(t * 0.7 + 1) * 0.03; PR.userData.bendera.rotation.y = Math.sin(t * 4) * 0.3;
        PL.position.y = Math.sin(t * 1.6 + 2) * 0.045; PL.rotation.z = Math.sin(t * 1.3) * 0.08;
        lamun.forEach((d) => (d.rotation.z = Math.sin(t * 1.2 + d.userData.f) * 0.25));
        const on = tBunyi != null && t >= tBunyi;
        PL.userData.lampu.material.emissiveIntensity = on ? 0.6 + 1.8 * Math.max(0, Math.sin((t - tBunyi) * 6)) : 0.4;
        RING.forEach((m, i) => { if (!on) { m.visible = false; return; } const u = ((t - tBunyi) / 1.6 + i / RING.length) % 1; m.visible = true; m.position.set(PL.position.x, 0.015, PL.position.z); m.scale.setScalar(0.5 + u * 5); m.material.opacity = 0.55 * (1 - u); });
        DENYUT.forEach((m, i) => { if (!on) { m.visible = false; return; } const u = ((t - tBunyi) / 1.2 + i / DENYUT.length) % 1; m.visible = true; m.position.set(PL.position.x, -1.05, PL.position.z); m.scale.setScalar(0.3 + u * 6); m.material.opacity = 0.28 * (1 - u); });
        ikan.update(t);
      },
    };
  }
  window.SetTeluk = { buat, perahu, pelampung };
})();
