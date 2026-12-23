// ==========================================================================
// KILAS BALIK AFTERGLOW 3D — gardu tua + Garda muda + anak (lengan biru) + filter lukisan. Pasang setelah tokoh-afterglow3d.js & sinematik.js.
//   const KB = KilasAfterglow.buat(scene)               -> { grup, inti, update(t, {intiBesar, intiKacau, putih}), titik, jasHangus }
//   const anak = KilasAfterglow.anak()                  -> rig anak: varian Nala, baju biru tua, rambut pendek, TANPA benang merah
//   KilasAfterglow.pasangJas(garda)                     -> ekor jas panjang di punggung Garda (ujungnya digenggam anak)
//   const PL = KilasAfterglow.pelukis(R)                -> S.render(t, PL.target()); PL.render(t, { putih: 0..1, kuas: px })
// Gardu: lantai y=0, inti di atas tiang (0, 0.95, 0). Soket putih menghadap +X (Garda), soket emas KOSONG menghadap -X.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();

  function teksturBata() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
    x.fillStyle = "#5a3a2a"; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let k = 0; k < 9; k++) {
      const off = r % 2 ? 28 : 0, bx = k * 57 - off, by = r * 32; const g = 70 + Math.random() * 40;
      x.fillStyle = `rgb(${g + 60},${g + 20},${g - 10})`; x.fillRect(bx + 2, by + 2, 53, 28);
      if (Math.random() < 0.25) { x.fillStyle = "rgba(20,10,5,.35)"; x.fillRect(bx + 2, by + 2, 53, 28); }
    }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(30,20,10,${Math.random() * 0.25})`; x.beginPath(); x.arc(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 60, 0, PI * 2); x.fill(); }
    const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.encoding = T3.sRGBEncoding; return t;
  }

  function buat(scene) {
    const G = new T3.Group(); G.name = "gardu kilas balik"; scene.add(G);
    const tb = teksturBata(); tb.repeat.set(3, 1.6);
    const mBata = new T3.MeshStandardMaterial({ map: tb, roughness: 0.9 });
    const mLantai = new T3.MeshStandardMaterial({ color: lin("#6a5e52"), roughness: 0.85 });
    const mLogam = new T3.MeshStandardMaterial({ color: lin("#5f5a50"), roughness: 0.5, metalness: 0.6 });
    const mCat = new T3.MeshStandardMaterial({ color: lin("#7c8a6a"), roughness: 0.7, metalness: 0.2 });
    const kotak = (w, h, d, m, x, y, z, par) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };
    const tabung = (r1, r2, h, m, x, y, z, seg) => { const o = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, seg || 20), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    // ruangan 7 x 6 x 3.4
    const lt = new T3.Mesh(new T3.PlaneGeometry(7, 6), mLantai); lt.rotation.x = -PI / 2; lt.receiveShadow = true; G.add(lt);
    for (const [w, x, z, ry] of [[7, 0, -3, 0], [6, -3.5, 0, PI / 2], [6, 3.5, 0, -PI / 2]]) { const d = new T3.Mesh(new T3.PlaneGeometry(w, 3.4), mBata); d.position.set(x, 1.7, z); d.rotation.y = ry; d.receiveShadow = true; G.add(d); }
    const atap = new T3.Mesh(new T3.PlaneGeometry(7, 6), new T3.MeshStandardMaterial({ color: lin("#3a3029"), roughness: 0.9 })); atap.rotation.x = PI / 2; atap.position.y = 3.4; G.add(atap);
    // lemari panel listrik tua di dinding belakang + tanda bahaya
    for (const x of [-2.4, -1.5, 1.6, 2.5]) { kotak(0.8, 2.0, 0.5, mCat, x, 0, -2.7); kotak(0.6, 0.02, 0.02, mLogam, x, 1.5, -2.44); kotak(0.04, 0.3, 0.04, mLogam, x + 0.28, 0.9, -2.44); }
    const cb = document.createElement("canvas"); cb.width = 256; cb.height = 256; const xb = cb.getContext("2d"); xb.fillStyle = "#e8c23a"; xb.beginPath(); xb.moveTo(128, 20); xb.lineTo(236, 220); xb.lineTo(20, 220); xb.closePath(); xb.fill(); xb.fillStyle = "#1a1a1a"; xb.font = "900 140px Arial"; xb.textAlign = "center"; xb.fillText("!", 128, 200);
    const tbz = new T3.CanvasTexture(cb); tbz.encoding = T3.sRGBEncoding;
    const tanda = new T3.Mesh(new T3.PlaneGeometry(0.4, 0.4), new T3.MeshStandardMaterial({ map: tbz, transparent: true, roughness: 0.6 })); tanda.position.set(-1.95, 1.4, -2.98); G.add(tanda);
    // kabel menjuntai dari langit-langit
    for (let i = 0; i < 6; i++) { const x0 = -2.5 + i, kurva = new T3.CatmullRomCurve3([new V(x0, 3.4, -2.6), new V(x0 * 0.6 + 0.3, 2.6 - (i % 3) * 0.2, -1.4), new V(x0 * 0.2, 3.4, -0.3)]); const k = new T3.Mesh(new T3.TubeGeometry(kurva, 30, 0.025, 6), new T3.MeshStandardMaterial({ color: lin("#1c1814"), roughness: 0.7 })); G.add(k); }
    // lampu bohlam tunggal
    const kabelLampu = tabung(0.006, 0.006, 0.9, mLogam, 1.6, 2.5, 1.0, 6);
    const bohlam = new T3.Mesh(new T3.SphereGeometry(0.06, 16, 12), new T3.MeshBasicMaterial({ color: new T3.Color(3, 2.2, 1.2), toneMapped: false })); bohlam.position.set(1.6, 2.45, 1.0); G.add(bohlam);
    const lampu = new T3.PointLight(new T3.Color(1, 0.72, 0.42), 1.4, 9, 2); lampu.position.copy(bohlam.position); lampu.castShadow = true; lampu.shadow.mapSize.set(1024, 1024); lampu.shadow.bias = -0.002; G.add(lampu);
    G.add(new T3.HemisphereLight(new T3.Color(0.55, 0.45, 0.35), new T3.Color(0.15, 0.1, 0.08), 0.35));

    // TIANG INTI: alas + kolom + dua soket berhadapan (putih ke +X, emas KOSONG ke -X) + inti
    tabung(0.32, 0.38, 0.12, mLogam, 0, 0, 0, 24); tabung(0.12, 0.16, 0.7, mLogam, 0, 0.12, 0, 16);
    const cincin = (warna, x, kuat) => { const g = new T3.Group(); g.position.set(x, 0.95, 0); g.rotation.z = PI / 2; G.add(g);
      const r = new T3.Mesh(new T3.TorusGeometry(0.11, 0.022, 10, 28), new T3.MeshStandardMaterial({ color: lin(warna), roughness: 0.3, metalness: 0.8, emissive: lin(warna), emissiveIntensity: kuat })); g.add(r);
      const lengan = new T3.Mesh(new T3.CylinderGeometry(0.03, 0.03, 0.12, 10), mLogam); lengan.position.y = x > 0 ? -0.07 : 0.07; g.add(lengan); return r; };
    const soketPutih = cincin("#e8eef5", 0.17, 0.6), soketEmas = cincin("#b88a2a", -0.17, 0.0);
    const intiM = new T3.MeshBasicMaterial({ color: new T3.Color(2.4, 2.35, 2.2), toneMapped: false });
    const inti = new T3.Mesh(new T3.SphereGeometry(0.075, 24, 18), intiM); inti.position.set(0, 0.95, 0); G.add(inti);
    const halo = new T3.Mesh(new T3.SphereGeometry(0.095, 24, 18), new T3.MeshBasicMaterial({ color: new T3.Color(1.2, 1.2, 1.15), transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false })); halo.position.copy(inti.position); G.add(halo);
    const sinarInti = new T3.PointLight(new T3.Color(0.95, 0.97, 1), 3, 6, 2); sinarInti.position.copy(inti.position); G.add(sinarInti);

    // JAS HANGUS (lukisan 3): potongan ujung jas di lantai, tepi membara
    const jasHangus = new T3.Group(); jasHangus.name = "jas hangus"; jasHangus.position.set(0.9, 0.005, 0.9); G.add(jasHangus);
    const asapJH = [], baraJH = [];
    { const W = 0.62, D = 0.46, NX = 48, NZ = 36, pos = [], col = [], idx = [], tepi = [];
      const sobek = (u) => D * (0.74 + Math.sin(u * 21) * 0.07 + Math.sin(u * 47 + 1) * 0.045 + Math.sin(u * 9) * 0.06);   // tepi atas sobek terbakar
      const cK = lin("#6e5440"), cH = lin("#3a2a1e"), cG = lin("#0d0907");
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const u = i / NX, v = j / NZ, x = (u - 0.5) * W, zl = v * sobek(u), z = -zl;
        // lipatan kain memanjang (jas jatuh terlipat) + kerut kecil + tepi terbakar menggulung ke atas
        const lip = Math.pow(Math.max(0, Math.sin(u * 6.2 + 0.6 + v * 0.8)), 1.6) * 0.045 * (1 - 0.4 * v);
        const y = 0.008 + lip + Math.sin(u * 23 + v * 7) * 0.004 + Math.pow(v, 6) * 0.03;
        pos.push(x, y, z);
        const hang = Math.pow(v, 3.0), noda = 0.5 + 0.5 * Math.sin(u * 31 + v * 13) * Math.sin(u * 11 - v * 17);
        const c = cK.clone().lerp(cH, Math.min(1, hang * 1.6 + noda * 0.15 * v)).lerp(cG, Math.max(0, hang * 1.3 - 0.3));
        if (lip > 0.03) c.multiplyScalar(1.15);   // punggung lipatan lebih terang
        col.push(c.r, c.g, c.b);
        if (j === NZ) tepi.push(new V(x, y + 0.003, z));
      }
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a2 = j * (NX + 1) + i, b2 = a2 + 1, c2 = a2 + NX + 1, d2 = c2 + 1; idx.push(a2, c2, b2, b2, c2, d2); }
      const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T3.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const kain = new T3.Mesh(geo, new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T3.DoubleSide })); kain.castShadow = kain.receiveShadow = true; jasHangus.add(kain);
      // bara: butir kecil menyala tak beraturan di sepanjang sobekan (bukan garis utuh)
      const bG = new T3.SphereGeometry(1, 8, 6);
      for (let k = 0; k < tepi.length; k++) { if ((k * 7) % 3 === 0) continue; const q = tepi[k], r = 0.0016 + ((k * 13) % 7) * 0.0005;
        const m = new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 0.55, 0.12), toneMapped: false }); const b = new T3.Mesh(bG, m); b.scale.set(r * 1.8, r, r); b.position.copy(q); jasHangus.add(b); baraJH.push({ m, f: k * 1.7 }); }
      const nyala = new T3.PointLight(0xff7a2a, 0.35, 0.6, 2); nyala.position.set(0, 0.08, -D * 0.72); jasHangus.add(nyala); baraJH.lampu = nyala;
      // kancing kuningan + lis jahitan di tepi bawah (tepi utuh) — penanda "ini jas"
      for (let i = 0; i < 3; i++) { const k = new T3.Mesh(new T3.CylinderGeometry(0.017, 0.017, 0.007, 16), new T3.MeshStandardMaterial({ color: lin("#9a7a3a"), roughness: 0.35, metalness: 0.8 })); k.position.set(0.21, 0.03 + (i === 1 ? 0.012 : 0), -0.06 - i * 0.09); jasHangus.add(k); }
      const lis = new T3.Mesh(new T3.BoxGeometry(W, 0.006, 0.02), new T3.MeshStandardMaterial({ color: lin("#4a3626"), roughness: 0.9 })); lis.position.set(0, 0.014, -0.012); jasHangus.add(lis);
      jasHangus.rotation.y = 0.5;
      // gumpalan abu di sekitar (pipih, kecil, abu-abu)
      for (let i = 0; i < 22; i++) { const a3 = Math.random() * PI * 2, r3 = 0.32 + Math.random() * 0.35; const ab = new T3.Mesh(new T3.SphereGeometry(0.006 + Math.random() * 0.012, 7, 5), new T3.MeshStandardMaterial({ color: lin(i % 3 ? "#3a3532" : "#6a625c"), roughness: 1 })); ab.scale.y = 0.25; ab.position.set(Math.cos(a3) * r3, 0.004, Math.sin(a3) * r3 - 0.25); jasHangus.add(ab); }
      // asap tipis naik dari sobekan
      const cv = document.createElement("canvas"); cv.width = cv.height = 64; const cx = cv.getContext("2d"), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
      const tx = new T3.CanvasTexture(cv);
      for (let i = 0; i < 14; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: 0x9a9088, transparent: true, depthWrite: false, opacity: 0 })); const q = tepi[(i * 7) % tepi.length]; sp.userData = { x: q.x, z: q.z, f: i / 14 }; jasHangus.add(sp); asapJH.push(sp); }
    }
    jasHangus.visible = false;
    // abu melayang
    const NA = 260, geoA = new T3.BufferGeometry(), posA = new Float32Array(NA * 3), sA = []; for (let i = 0; i < NA; i++) sA.push([Math.random() * 6 - 3, Math.random() * 3, Math.random() * 5 - 2.5, Math.random()]);
    geoA.setAttribute("position", new T3.BufferAttribute(posA, 3));
    const abu = new T3.Points(geoA, new T3.PointsMaterial({ color: new T3.Color(1.4, 1.1, 0.8), size: 0.018, transparent: true, opacity: 0.7, depthWrite: false })); G.add(abu);

    function update(t, o) {
      o = o || {}; const besar = o.intiBesar || 0, kacau = o.intiKacau || 0;
      const den = 1 + Math.sin(t * (2 + kacau * 14)) * (0.04 + kacau * 0.18) + Math.sin(t * 23) * kacau * 0.08;
      const s = (1 + besar * 0.9) * den; inti.scale.setScalar(s); halo.scale.setScalar(s * (1.05 + kacau * 0.3)); halo.material.opacity = 0.16 + besar * 0.14;
      sinarInti.intensity = 3 * (1 + besar * 2.5) * den; intiM.color.setRGB(2.4 + besar * 1.6, 2.35 + besar * 1.4, 2.2 + besar * 1.1);
      jasHangus.visible = !!o.jasHangus;
      if (o.jasHangus) { for (const b of baraJH) b.m.color.setRGB(1.4 + 1.0 * (0.5 + 0.5 * Math.sin(t * 5 + b.f)), 0.4, 0.1); baraJH.lampu.intensity = 0.3 + 0.08 * Math.sin(t * 7);
        for (const sp of asapJH) { const u = (t * 0.25 + sp.userData.f) % 1; sp.position.set(sp.userData.x + Math.sin(u * 6 + sp.userData.f * 9) * 0.04, 0.02 + u * 0.55, sp.userData.z - u * 0.05); const sc = 0.05 + u * 0.18; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.22 * Math.sin(u * Math.PI); } }
      for (let i = 0; i < NA; i++) { const a = sA[i]; posA[i * 3] = a[0] + Math.sin(t * 0.3 + a[3] * 9) * 0.2; posA[i * 3 + 1] = ((a[1] + t * (0.05 + a[3] * 0.08)) % 3); posA[i * 3 + 2] = a[2] + Math.cos(t * 0.25 + a[3] * 7) * 0.2; }
      geoA.attributes.position.needsUpdate = true;
    }
    update(0);
    return { grup: G, inti, update, soketPutih, soketEmas, lampu, sinarInti, jasHangus, titik: { inti: inti.position.clone(), soketPutih: new V(0.17, 0.95, 0), soketEmas: new V(-0.17, 0.95, 0) } };
  }

  // anak Garda: varian Nala — baju biru tua (lengan biru), rambut pendek tanpa kuncir, TANPA benang merah
  function anak() {
    const k = Afterglow.buat("nala"); k.afterglow.nama = "anak";
    const bm = k.root.getObjectByName("benangMerah"); if (bm) bm.visible = false;
    const biru = lin("#1f45b0"), biruGelap = lin("#17358a"), dari = [lin("#9cc8e0"), lin("#78a8c4")];
    const dekat = (c, d) => Math.abs(c.r - d.r) + Math.abs(c.g - d.g) + Math.abs(c.b - d.b) < 0.06;
    k.root.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.color) return;
      const m = o.material;
      if (dekat(m.color, dari[0])) { o.material = m.clone(); o.material.color.copy(biru); }
      else if (dekat(m.color, dari[1])) { o.material = m.clone(); o.material.color.copy(biruGelap); }
      else if (m.map && o.parent && /^(perut|dada|pinggul)$/.test(o.parent.name)) { o.material = m.clone(); o.material.color.setRGB(0.012, 0.06, 0.43); }
    });
    // kuncir (bola kecil berskala 0.07 x 0.11) disembunyikan
    k.J.tengkorak.traverse((o) => { if (o.isMesh && Math.abs(o.scale.x - 0.07) < 0.001 && Math.abs(o.scale.y - 0.11) < 0.001) o.visible = false; });
    return k;
  }

  // ekor jas Garda (setengah silinder di punggung, dari pinggang ke betis)
  function pasangJas(k) {
    if (k.root.getObjectByName("ekorJas")) return k.root.getObjectByName("ekorJas");
    const g = new T3.Group(); g.name = "ekorJas"; k.J.pinggul.add(g);
    const m = new T3.MeshStandardMaterial({ color: lin("#5c4634"), roughness: 0.85, side: T3.DoubleSide });
    const geo = new T3.CylinderGeometry(0.2, 0.27, 0.5, 24, 8, true, PI * 0.5 + 0.25, PI - 0.5);   // separuh belakang
    const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1 + Math.sin(y * 9 + pa.getZ(i) * 6) * 0.02)); } geo.computeVertexNormals();
    const jas = new T3.Mesh(geo, m); jas.position.y = -0.27; jas.castShadow = true; g.add(jas);
    g.userData.ujung = (s, naik) => { const a = PI * 0.5 + 0.25 + (PI - 0.5) * (0.5 + (s || 0) * 0.45), y = -0.2 + (naik || 0), r = 0.265 - (naik || 0) * 0.14; return jas.localToWorld(new V(Math.sin(a) * r, y, Math.cos(a) * r)); };
    g.userData.tegakkan = () => { k.root.updateMatrixWorld(true); const pw = new T3.Quaternion(); k.J.pinggul.getWorldQuaternion(pw); const rw = new T3.Quaternion(); k.root.getWorldQuaternion(rw); g.quaternion.copy(pw.invert().multiply(rw)); g.updateMatrixWorld(true); };   // titik di ujung bawah jas (s: -1 kiri .. 1 kanan)
    return g;
  }

  // ---------- filter lukisan: Kuwahara (sapuan kuas) + tinta tepi + palet hangat pudar + kertas ----------
  const PELUKIS_F = `
    uniform sampler2D tC; uniform vec2 res; uniform float uT, uPutih, uKuas;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float nz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec2 px = 1.0 / res; vec3 m[4]; vec3 s[4];
      for (int k = 0; k < 4; k++) { m[k] = vec3(0.); s[k] = vec3(0.); }
      const int R = 5; float n = float((R + 1) * (R + 1));
      // goyang kecil arah kuas agar sapuan tidak seragam
      vec2 go = (vec2(nz(vUv * 40.0), nz(vUv * 40.0 + 7.0)) - 0.5) * 2.0 * px * uKuas * 0.4;
      for (int j = 0; j <= R; j++) for (int i = 0; i <= R; i++) {
        vec2 o = vec2(float(i), float(j)) * px * uKuas / float(R) * 1.0;
        vec3 c0 = texture2D(tC, vUv + go + vec2(-o.x, -o.y)).rgb; m[0] += c0; s[0] += c0 * c0;
        vec3 c1 = texture2D(tC, vUv + go + vec2( o.x, -o.y)).rgb; m[1] += c1; s[1] += c1 * c1;
        vec3 c2 = texture2D(tC, vUv + go + vec2(-o.x,  o.y)).rgb; m[2] += c2; s[2] += c2 * c2;
        vec3 c3 = texture2D(tC, vUv + go + vec2( o.x,  o.y)).rgb; m[3] += c3; s[3] += c3 * c3;
      }
      float best = 1e9; vec3 col = vec3(0.);
      for (int k = 0; k < 4; k++) { vec3 mu = m[k] / n; vec3 va = abs(s[k] / n - mu * mu); float v = va.r + va.g + va.b; if (v < best) { best = v; col = mu; } }
      // tinta tepi tipis (sobel luminans)
      float l = dot(col, vec3(.299,.587,.114));
      float gx = dot(texture2D(tC, vUv + vec2(px.x*2.,0.)).rgb - texture2D(tC, vUv - vec2(px.x*2.,0.)).rgb, vec3(.33));
      float gy = dot(texture2D(tC, vUv + vec2(0.,px.y*2.)).rgb - texture2D(tC, vUv - vec2(0.,px.y*2.)).rgb, vec3(.33));
      float tepi = smoothstep(0.08, 0.3, length(vec2(gx, gy)));
      col *= 1.0 - tepi * 0.35;
      // palet kenangan: pudar, hangat, hitam terangkat
      col = mix(col, vec3(l), 0.32);
      col *= vec3(1.10, 0.96, 0.78);
      col = 0.07 + col * 0.9;
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.25);
      // kertas: serat + noda air di tepi
      float serat = nz(vUv * res * 0.18) * 0.5 + nz(vUv * res * 0.05) * 0.5;
      col *= 0.93 + 0.1 * serat;
      vec2 q = vUv - 0.5; float vig = smoothstep(0.85, 0.25, length(q * vec2(0.9, 1.1)) + nz(vUv * 6.0) * 0.12);
      col = mix(vec3(0.86, 0.78, 0.64) * 0.75, col, 0.35 + 0.65 * vig);
      // layar memutih
      col = mix(col, vec3(1.0, 0.97, 0.9), uPutih);
      gl_FragColor = vec4(col, 1.0);
    }`;
  function pelukis(R) {
    const sz = new T3.Vector2(); let rt = null;
    const mat = new T3.ShaderMaterial({ uniforms: { tC: { value: null }, res: { value: new T3.Vector2() }, uT: { value: 0 }, uPutih: { value: 0 }, uKuas: { value: 7 } },
      vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: PELUKIS_F, depthTest: false, depthWrite: false });
    const sc = new T3.Scene(), cam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T3.Mesh(new T3.PlaneGeometry(2, 2), mat); q.frustumCulled = false; sc.add(q);
    // target(): berikan ke S.render(t, PL.target()) agar hasil Sinematik masuk ke tekstur, lalu PL.render() melukisnya ke layar
    function target() {
      R.getDrawingBufferSize(sz);
      if (!rt || rt.width !== sz.x || rt.height !== sz.y) { if (rt) rt.dispose(); rt = new T3.WebGLRenderTarget(sz.x, sz.y, { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false }); }
      return rt;
    }
    function render(t, o) {
      o = o || {}; target();
      const U = mat.uniforms; U.tC.value = rt.texture; U.res.value.copy(sz); U.uT.value = t; U.uPutih.value = o.putih || 0; U.uKuas.value = (o.kuas || 7) * (sz.x / 1080);
      R.setRenderTarget(null); R.render(sc, cam);
    }
    return { render, target, mat };
  }

  window.KilasAfterglow = { buat, anak, pasangJas, pelukis };
})();
