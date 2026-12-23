// ==========================================================================
// VFX AFTERGLOW 3D — paket efek visual khusus AFTERGLOW. Pasang setelah three.min.js (+ tokoh-afterglow3d.js untuk jahitanEmas).
// Semua deterministik dari waktu (aman seek/render). Warna HDR (>1) supaya ditangkap bloom Sinematik.
//   const P = VfxAfterglow.pita(induk, { warna:[r,g,b], lebar, durasi, n, fungsi:(tt)=>V3 })
//        P.update(t, titikV3, kamera)            jejak cahaya pita (lari / pukulan); 'fungsi' mengisi ulang riwayat saat seek
//   const K = VfxAfterglow.kejut(induk, { warna, jari, dur })   K.update(dt, pusat, kamera)   cincin kejut (cangkang bola + cincin lantai)
//   const G = VfxAfterglow.kaca(induk, { n })     G.ledak(pusat, arah, { lebar, tinggi, kuat, lantai })  G.update(dt)   pecahan kaca jendela
//   const U = VfxAfterglow.uap(induk, { warna, n })   U.update(t, asal, arah, kuat)   uap/kabut ungu menyembur dari pipa
//   const S = VfxAfterglow.percik(induk, { n })    S.ledak(pusat, arah, { kuat, sebar })  S.update(dt, kamera)   percikan dua warna (emas + ungu)
//   VfxAfterglow.jahitanEmas(sena, kuat)            pita reflektif & manset jaket Sena berpendar emas
//   const L = VfxAfterglow.lambang({ ukuran })     L.update(t, { gabung, nyala, denyut })  dua setengah sulaman menyatu jadi lambang utuh
//   const I = VfxAfterglow.inti(induk, { r })      I.update(t, { besar, kacau, denyut, ungu, kamera })  inti energi: plasma, membengkak, busur listrik
//   const H = VfxAfterglow.teks(kamera)            H.update(t, t0, "Bisa meledak.", { dur })   teks hantaman (HUD menempel kamera)
//   const B = VfxAfterglow.ledak(induk, { jenis:"ledakUngu", ukuran })  B.update(dt, pusat)   ledakan flipbook + kilatan + kepulan (tekstur unduhan)
//   const H = VfxAfterglow.hantam(induk, { ukuran })  H.update(dt, pusat, { warna, seed })     tebasan cahaya di titik pukulan
//   Tekstur unduhan CC0: muat ../tekstur-vfx.js SEBELUM file ini (tanpa itu efek tetap jalan dengan bulatan lembut).
//   Impact frame: EfekAksi.layar().impak(w, seed) dari efek-aksi3d.js (dipakai ulang).
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const EMAS = [3.2, 1.9, 0.45], UNGU = [1.5, 0.45, 3.4], PUTIH = [3.0, 2.9, 2.6];
  const teksturBulat = (() => { let tx = null; return () => { if (tx) return tx; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (tx = new T3.CanvasTexture(c)); }; })();
  // tekstur unduhan CC0 (../tekstur-vfx.js); tanpa file itu jatuh ke bulatan lembut
  const TV = window.TeksturVfx, tek = (n) => (TV ? TV.ambil(n) : teksturBulat());
  const sprA = (n, w, op) => new T3.Sprite(new T3.SpriteMaterial({ map: tek(n), color: new T3.Color(...w), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: op == null ? 1 : op }));
  const flipSpr = (nama, terang) => { if (!TV) return null; const tx = TV.salin(nama), F = TV.flip(nama), wr = /Ungu/.test(nama) ? [0.75, 0.45, 1.25] : /Emas/.test(nama) ? [1.1, 0.85, 0.55] : [1, 1, 1], sp = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: new T3.Color(terang * wr[0], terang * wr[1], terang * wr[2]), transparent: true, depthWrite: false, blending: T3.AdditiveBlending }));
    return { sp, frame: (u) => F.set(tx, u) }; };
  // material aditif umum untuk pita/percik: atribut a (0 kepala..1 ekor), sisi (-1..1), kuat
  const VS_PITA = `attribute float a; attribute float sisi; attribute vec3 warna; attribute float kuat; varying float vA; varying float vS; varying vec3 vW; varying float vK;
    void main(){ vA=a; vS=sisi; vW=warna; vK=kuat; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const FS_PITA = `varying float vA; varying float vS; varying vec3 vW; varying float vK;
    void main(){ float inti=1.-abs(vS); float tepi=smoothstep(0.,.6,inti); float teras=pow(inti,6.);
      float al=pow(1.-vA,1.6)*vK; vec3 c=vW*(0.35*tepi+1.6*teras)+vec3(1.)*teras*0.6*length(vW)*0.3; gl_FragColor=vec4(c*al,1.); }`;
  const matAditif = () => new T3.ShaderMaterial({ vertexShader: VS_PITA, fragmentShader: FS_PITA, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide });

  // ================= 1. PITA: jejak cahaya =================
  function pita(induk, o) {
    o = o || {}; const n = o.n || 48, dur = o.durasi || 0.35, lebar = o.lebar || 0.07, w = o.warna || EMAS;
    const pos = new Float32Array(n * 2 * 3), aA = new Float32Array(n * 2), sA = new Float32Array(n * 2), wA = new Float32Array(n * 2 * 3), kA = new Float32Array(n * 2), idx = [];
    for (let i = 0; i < n; i++) { aA[i * 2] = aA[i * 2 + 1] = i / (n - 1); sA[i * 2] = -1; sA[i * 2 + 1] = 1; for (let j = 0; j < 2; j++) { wA.set(w, (i * 2 + j) * 3); kA[i * 2 + j] = 1; } if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("a", new T3.BufferAttribute(aA, 1)); geo.setAttribute("sisi", new T3.BufferAttribute(sA, 1));
    geo.setAttribute("warna", new T3.BufferAttribute(wA, 3)); geo.setAttribute("kuat", new T3.BufferAttribute(kA, 1)); geo.setIndex(idx);
    const mesh = new T3.Mesh(geo, matAditif()); mesh.frustumCulled = false; mesh.renderOrder = 5; induk.add(mesh);
    let riwayat = [];
    const sampel = (tt) => { if (tt <= riwayat[0].t) return riwayat[0].p; for (let i = 1; i < riwayat.length; i++) if (tt <= riwayat[i].t) { const A = riwayat[i - 1], B = riwayat[i]; return A.p.clone().lerp(B.p, (tt - A.t) / Math.max(1e-6, B.t - A.t)); } return riwayat[riwayat.length - 1].p; };
    return { mesh,
      update(t, p, kamera, kuat) {
        const last = riwayat[riwayat.length - 1];
        if (!last || t < last.t - 1e-6 || t - last.t > 0.2) { riwayat = []; if (o.fungsi) for (let i = 12; i >= 1; i--) riwayat.push({ t: t - dur * i / 12, p: o.fungsi(t - dur * i / 12) }); }
        if (!riwayat.length || t > riwayat[riwayat.length - 1].t) riwayat.push({ t, p: p.clone() });
        while (riwayat.length > 2 && riwayat[1].t < t - dur - 0.05) riwayat.shift();
        const k0 = kuat == null ? 1 : kuat; mesh.visible = k0 > 0.001 && riwayat.length > 1; if (!mesh.visible) return;
        const cam = kamera.position, P = []; for (let i = 0; i < n; i++) P.push(sampel(t - dur * i / (n - 1)));
        const umur = Math.min(1, (t - riwayat[0].t) / dur);   // pita baru: belum sepanjang penuh
        for (let i = 0; i < n; i++) {
          const a = i / (n - 1), tg = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]); if (tg.lengthSq() < 1e-10) tg.set(0, 1, 0); tg.normalize();
          const ke = cam.clone().sub(P[i]).normalize(), sd = new V().crossVectors(tg, ke).normalize().multiplyScalar(lebar * (0.25 + 0.75 * Math.pow(1 - a, 0.7)));
          pos.set([P[i].x - sd.x, P[i].y - sd.y, P[i].z - sd.z], i * 6); pos.set([P[i].x + sd.x, P[i].y + sd.y, P[i].z + sd.z], i * 6 + 3);
          kA[i * 2] = kA[i * 2 + 1] = k0 * (a <= umur ? 1 : 0);
        }
        geo.attributes.position.needsUpdate = true; geo.attributes.kuat.needsUpdate = true;
      } };
  }

  // ================= 2. KEJUT: cincin shockwave =================
  function kejut(induk, o) {
    o = o || {}; const w = o.warna || UNGU, R = o.jari || 4, dur = o.dur || 0.9, g = new T3.Group(); g.name = "kejut"; induk.add(g);
    const mCang = new T3.ShaderMaterial({ uniforms: { uW: { value: new V(...w) }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uW; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(vN,vV)),5.); gl_FragColor=vec4(uW*f*uA*0.75,1.); }` });
    const cang = new T3.Mesh(new T3.SphereGeometry(1, 48, 24), mCang); g.add(cang);
    const mCin = new T3.ShaderMaterial({ uniforms: { uW: { value: new V(...w) }, uA: { value: 1 }, uR: { value: 0.5 } }, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
      vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uW; uniform float uA; uniform float uR; varying vec2 vP; float h(float n){return fract(sin(n)*43758.5);}
        void main(){ float r=length(vP), a=atan(vP.y,vP.x); float tebal=0.06+0.03*sin(a*9.)*sin(a*5.+2.); float b=exp(-pow((r-uR)/tebal,2.));
          float jejak=smoothstep(uR,0.,r)*0.18*smoothstep(0.,uR*0.6,r); gl_FragColor=vec4(uW*(b*0.8+jejak*0.6)*uA,1.); }` });
    const cin = new T3.Mesh(new T3.PlaneGeometry(2, 2), mCin); cin.rotation.x = -PI / 2; g.add(cin);
    const kilat = sprA("bintang9", w); g.add(kilat);
    const fb = flipSpr(o.flip || (w === EMAS ? "cincinEmas" : "cincinUngu"), 2.4); if (fb) g.add(fb.sp);
    const petir = ["petir1", "petir2", "percik1", "percik2"].map((n) => { const p = sprA(n, w.map((x) => x * 1.2)); g.add(p); return p; });
    return { grup: g,
      update(dt, pusat, lantaiY, skalaSpr) {
        const ks = skalaSpr == null ? 1 : skalaSpr; g.visible = dt >= 0 && dt <= dur; if (!g.visible) return; const u = dt / dur, e = 1 - Math.pow(1 - u, 3), fade = 1 - ss((u - 0.35) / 0.65);
        g.position.copy(pusat); cang.scale.setScalar(0.1 + R * 0.55 * e); mCang.uniforms.uA.value = fade * (1 - u * 0.4);
        const rc = 0.2 + R * e; cin.scale.setScalar(rc + 0.4); cin.position.y = (lantaiY == null ? pusat.y - 0.9 : lantaiY) - pusat.y + 0.02; mCin.uniforms.uR.value = rc / (rc + 0.4); mCin.uniforms.uA.value = fade;
        kilat.scale.setScalar((0.4 + 1.4 * (1 - u)) * ks); kilat.material.opacity = Math.pow(1 - u, 4); kilat.material.rotation = u * 0.8;
        if (fb) { fb.frame(Math.min(0.999, 0.12 + u * 0.95)); fb.sp.scale.setScalar(R * (0.45 + 0.6 * e) * ks); fb.sp.material.opacity = 1 - ss((u - 0.6) / 0.4); }
        const slot = Math.floor(dt * 18); petir.forEach((p, i) => { const on = u < 0.55 && acak(slot * 3.1 + i * 7.7) < 0.55; p.visible = on; if (!on) return; p.material.rotation = acak(slot + i * 13) * PI * 2;
          p.scale.setScalar(R * (0.35 + 0.5 * e) * (i < 2 ? 1.6 : 1) * ks); p.material.opacity = (1 - u / 0.55) * 0.9; });
      } };
  }

  // ================= 3. KACA: pecahan jendela =================
  function kaca(induk, o) {
    o = o || {}; const n = o.n || 180;
    const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute([-0.5, -0.4, 0, 0.55, -0.3, 0, -0.05, 0.6, 0, -0.5, -0.4, 0, -0.05, 0.6, 0, 0.55, -0.3, 0], 3)); geo.computeVertexNormals();
    const mat = new T3.MeshStandardMaterial({ color: lin("#bfe0f0"), roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.55, side: T3.DoubleSide, emissive: new T3.Color(0.08, 0.12, 0.16) });
    const mesh = new T3.InstancedMesh(geo, mat, n); mesh.frustumCulled = false; induk.add(mesh);
    // kilau: titik tajam yang berkedip saat pecahan berputar menghadap cahaya
    const kp = new Float32Array(n * 3), kc = new Float32Array(n * 3), kg = new T3.BufferGeometry(); kg.setAttribute("position", new T3.BufferAttribute(kp, 3)); kg.setAttribute("color", new T3.BufferAttribute(kc, 3));
    const kil = new T3.Points(kg, new T3.PointsMaterial({ size: 0.13, map: tek("bintang6"), vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); kil.frustumCulled = false; induk.add(kil);
    let P = [], lantai = 0; const M = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), sk = new V();
    return { mesh,
      ledak(pusat, arah, oo) { oo = oo || {}; const L = oo.lebar || 2.2, H = oo.tinggi || 1.6, kuat = oo.kuat || 1; lantai = oo.lantai == null ? pusat.y - 1.5 : oo.lantai;
        const d = arah.clone().normalize(), sm = new V().crossVectors(d, new V(0, 1, 0)).normalize(), up = new V().crossVectors(sm, d).normalize();
        P = []; for (let i = 0; i < n; i++) { const x = (acak(i * 1.3) - 0.5) * L, y = (acak(i * 2.7) - 0.5) * H, p0 = pusat.clone().addScaledVector(sm, x).addScaledVector(up, y);
          const rad = Math.hypot(x / L, y / H), sp = (2.5 + acak(i * 4.1) * 5) * kuat * (1.2 - rad * 0.6);
          const v = d.clone().multiplyScalar(sp).addScaledVector(sm, x * 2.2 * kuat).addScaledVector(up, y * 1.6 * kuat + 1.2);
          P.push({ p0, v, s: 0.03 + Math.pow(acak(i * 5.9), 2.5) * 0.16, w: new V(acak(i * 6.1) - 0.5, acak(i * 7.3) - 0.5, acak(i * 8.7) - 0.5).multiplyScalar(22), r0: new V(acak(i) * 6, acak(i * 3) * 6, acak(i * 9) * 6) }); } },
      update(dt) {
        mesh.visible = kil.visible = dt >= 0 && P.length > 0; if (!mesh.visible) return;
        P.forEach((s, i) => { let tt = dt, p = s.p0.clone().addScaledVector(s.v, tt).add(new V(0, -4.9 * tt * tt, 0)), diam = false;
          if (p.y < lantai + 0.005) { // tumbukan lantai: cari waktu jatuh, lalu diam rebah
            const a = -4.9, b = s.v.y, c = s.p0.y - lantai - 0.005, tj = (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a); tt = Math.max(0, tj); p = s.p0.clone().addScaledVector(s.v, tt).add(new V(0, -4.9 * tt * tt, 0)); p.y = lantai + 0.004; diam = true; }
          e.set(diam ? -PI / 2 : s.r0.x + s.w.x * tt, s.r0.y + s.w.y * tt, diam ? s.r0.z : s.r0.z + s.w.z * tt); q.setFromEuler(e); sk.setScalar(s.s); M.compose(p, q, sk); mesh.setMatrixAt(i, M);
          const kd = diam ? 0.15 : Math.pow(Math.max(0, Math.sin(s.w.x * tt * 0.7 + i)), 12) * 3 * Math.max(0, 1 - dt * 0.6); kp.set([p.x, p.y, p.z], i * 3); kc.set([kd, kd * 1.05, kd * 1.15], i * 3); });
        mesh.instanceMatrix.needsUpdate = true; kg.attributes.position.needsUpdate = true; kg.attributes.color.needsUpdate = true;
      } };
  }

  // ================= 4. UAP: kabut menyembur dari pipa =================
  function uap(induk, o) {
    o = o || {}; const n = o.n || 90, w = o.warna || [0.8, 0.3, 1.5], g = new T3.Group(); g.name = "uap"; induk.add(g); const S = [];
    for (let i = 0; i < n; i++) { const sp = sprA("asap" + (1 + (i % 8)), w, 0); g.add(sp); S.push(sp); }
    return { grup: g,
      update(t, asal, arah, kuat) {
        const k = kuat == null ? 1 : kuat; g.visible = k > 0.001; if (!g.visible) return; const d = arah.clone().normalize(), s1 = new V().crossVectors(d, Math.abs(d.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0)).normalize(), s2 = new V().crossVectors(d, s1);
        S.forEach((sp, i) => { const L = 1.1 + acak(i * 3.3) * 0.8, u = ((t / L) + acak(i * 1.9)) % 1, jauh = u * (1.4 + acak(i * 2.1)) * (0.6 + 0.4 * k);
          const gol = Math.sin(t * 2.3 + i) * 0.12 * u + Math.sin(t * 1.1 + i * 3) * 0.08 * u;
          sp.position.copy(asal).addScaledVector(d, jauh).addScaledVector(s1, (acak(i * 5.1) - 0.5) * jauh * 0.5 + gol).addScaledVector(s2, (acak(i * 6.7) - 0.5) * jauh * 0.5).add(new V(0, u * u * 0.4, 0));
          sp.scale.set(0.06 + u * 0.5, 0.05 + u * 0.32, 1); sp.material.rotation = acak(i) * 6 + u * 1.5; sp.material.opacity = (TV ? 0.2 : 0.11) * k * Math.sin(u * PI) * (0.7 + 0.3 * Math.sin(t * 7 + i)); });
      } };
  }

  // ================= 5. PERCIK: percikan dua warna =================
  function percik(induk, o) {
    o = o || {}; const n = o.n || 140;
    const pos = new Float32Array(n * 4 * 3), aA = new Float32Array(n * 4), sA = new Float32Array(n * 4), wA = new Float32Array(n * 4 * 3), kA = new Float32Array(n * 4), idx = [];
    for (let i = 0; i < n; i++) { const b = i * 4; [0, 0, 1, 1].forEach((v, j) => { aA[b + j] = v; sA[b + j] = j % 2 ? 1 : -1; }); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("a", new T3.BufferAttribute(aA, 1)); geo.setAttribute("sisi", new T3.BufferAttribute(sA, 1));
    geo.setAttribute("warna", new T3.BufferAttribute(wA, 3)); geo.setAttribute("kuat", new T3.BufferAttribute(kA, 1)); geo.setIndex(idx);
    const mesh = new T3.Mesh(geo, matAditif()); mesh.frustumCulled = false; mesh.renderOrder = 6; induk.add(mesh);
    const kil = sprA("bintang8", EMAS), sem = sprA("hangus2", EMAS); kil.renderOrder = sem.renderOrder = 7; induk.add(kil, sem); kil.visible = sem.visible = false;
    let P = [], pus = new V(), kp = 1;
    return { mesh,
      ledak(pusat, arah, oo) { oo = oo || {}; const d = arah.clone().normalize(), kuat = oo.kuat || 1, sebar = oo.sebar == null ? 0.9 : oo.sebar, warna = oo.warna || [EMAS, UNGU];
        const s1 = new V().crossVectors(d, Math.abs(d.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0)).normalize(), s2 = new V().crossVectors(d, s1);
        P = []; for (let i = 0; i < n; i++) { const a = acak(i * 3.7) * PI * 2, r = Math.pow(acak(i * 5.3), 0.6) * sebar, v = d.clone().addScaledVector(s1, Math.cos(a) * r).addScaledVector(s2, Math.sin(a) * r).normalize().multiplyScalar((2 + acak(i * 7.1) * 7) * kuat);
          P.push({ p0: pusat.clone(), v, hidup: 0.2 + acak(i * 9.3) * 0.5, w: warna[i % warna.length] }); }
        pus.copy(pusat); kp = kuat; kil.material.color.setRGB(...warna[0]); sem.material.color.setRGB(...warna[warna.length - 1]); },
      update(dt, kamera) {
        const fl = dt >= 0 && dt < 0.22 && P.length > 0; kil.visible = sem.visible = fl; if (fl) { const q = 1 - dt / 0.22; kil.position.copy(pus); sem.position.copy(pus);
          kil.scale.setScalar(0.5 * kp * (0.6 + q)); kil.material.opacity = q * q; sem.scale.setScalar(0.25 + 0.6 * kp * (1 - q * 0.5)); sem.material.opacity = q * 0.8; sem.material.rotation = acak(pus.x * 9 + pus.z) * 6; }
        mesh.visible = dt >= 0 && P.length > 0 && dt < 1.2; if (!mesh.visible) return; const cam = kamera.position;
        P.forEach((s, i) => { const at = (tt) => s.p0.clone().addScaledVector(s.v, tt).add(new V(0, -4.9 * tt * tt, 0)), u = dt / s.hidup, b = i * 4;
          const h = at(dt), e = at(Math.max(0, dt - 0.035)), tg = h.clone().sub(e); if (tg.lengthSq() < 1e-10) tg.set(0, 1, 0); const sd = new V().crossVectors(tg.normalize(), cam.clone().sub(h).normalize()).normalize().multiplyScalar(0.012);
          pos.set([h.x - sd.x, h.y - sd.y, h.z - sd.z, h.x + sd.x, h.y + sd.y, h.z + sd.z, e.x - sd.x, e.y - sd.y, e.z - sd.z, e.x + sd.x, e.y + sd.y, e.z + sd.z], b * 3);
          const k = u < 1 ? (1 - u) * (1 - u) : 0; for (let j = 0; j < 4; j++) { kA[b + j] = k; wA.set(s.w, (b + j) * 3); } });
        geo.attributes.position.needsUpdate = true; geo.attributes.kuat.needsUpdate = true; geo.attributes.warna.needsUpdate = true;
      } };
  }

  // ================= 6. JAHITAN EMAS: pita reflektif jaket Sena berpendar =================
  const _emasAsli = new WeakMap();
  function jahitanEmas(k, kuat) {
    let L = _emasAsli.get(k);
    if (!L) { L = []; const ref = lin("#e8b04a"); k.root.traverse((o) => { if (!o.isMesh || !o.material || !o.material.color || !o.material.emissive) return; const c = o.material.color;
        if (Math.abs(c.r - ref.r) + Math.abs(c.g - ref.g) + Math.abs(c.b - ref.b) < 0.08 && !L.some((x) => x.m === o.material)) L.push({ m: o.material, e: o.material.emissive.clone() }); }); _emasAsli.set(k, L); }
    if (!L.tek) { L.tek = []; const sudah = new Set(); k.root.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !m.map || !m.emissive || sudah.has(m) || !(m.map.image instanceof HTMLCanvasElement)) return; sudah.add(m);
        const src = m.map.image, c = document.createElement("canvas"); c.width = src.width; c.height = src.height; const x = c.getContext("2d"); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data; let hit = 0;
        for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], emas = r > 170 && g > 120 && g < 210 && b < 120 && r - b > 100; if (emas) hit++; a[i] = a[i + 1] = a[i + 2] = emas ? 255 : 0; }
        if (hit < 50) return; x.putImageData(d, 0, 0); const tx = new T3.CanvasTexture(c); tx.flipY = m.map.flipY; tx.wrapS = m.map.wrapS; tx.wrapT = m.map.wrapT; L.tek.push({ m, tx, e: m.emissive.clone(), em: m.emissiveMap }); }); }
    const n = cl(kuat || 0, 0, 1); L.forEach((x) => { x.m.emissive.setRGB(x.e.r + 2.4 * n, x.e.g + 1.35 * n, x.e.b + 0.3 * n); });
    L.tek.forEach((x) => { if (n > 0) { if (x.m.emissiveMap !== x.tx) { x.m.emissiveMap = x.tx; x.m.needsUpdate = true; } x.m.emissive.setRGB(2.6 * n, 1.5 * n, 0.35 * n); } else { if (x.m.emissiveMap !== x.em) { x.m.emissiveMap = x.em; x.m.needsUpdate = true; } x.m.emissive.copy(x.e); } });
    return L.length;
  }

  // ================= 7. LAMBANG: dua setengah sulaman menyatu =================
  function gambarSetengah(x, warna, cermin) {
    x.save(); if (cermin) x.scale(-1, 1); x.strokeStyle = warna; x.fillStyle = warna; x.lineCap = "round"; x.lineJoin = "round";
    x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 86, PI * 0.5, PI * 1.5); x.stroke();
    x.beginPath(); x.ellipse(-40, 6, 30, 38, 0, 0, PI * 2); x.fill();
    for (let i = 0; i < 4; i++) { x.lineWidth = 13; x.beginPath(); x.moveTo(-32, -22 + i * 16); x.lineTo(14, -44 + i * 22); x.stroke(); }
    x.lineWidth = 12; x.beginPath(); x.moveTo(-58, 30); x.lineTo(-30, 60); x.stroke();
    x.setLineDash([10, 9]); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 104, PI * 0.5, PI * 1.5); x.stroke(); x.restore();
  }
  function teksSetengah(warna, cermin) { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.translate(256, 256); x.scale(2, 2); x.shadowColor = warna; x.shadowBlur = 10; gambarSetengah(x, warna, cermin); x.shadowBlur = 0; return new T3.CanvasTexture(c); }
  function lambang(o) {
    o = o || {}; const U = o.ukuran || 0.3, g = new T3.Group(); g.name = "lambang";
    const mk = (tx, w) => new T3.Mesh(new T3.PlaneGeometry(U, U), new T3.MeshBasicMaterial({ map: tx, color: new T3.Color(...w), transparent: true, depthWrite: false, toneMapped: false, side: T3.DoubleSide }));
    const kiri = mk(teksSetengah("#ffc860", false), EMAS), kanan = mk(teksSetengah("#ffffff", true), PUTIH); g.add(kiri, kanan);
    const cahaya = new T3.Sprite(new T3.SpriteMaterial({ map: teksturBulat(), color: new T3.Color(3, 2.4, 1.6), transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); g.add(cahaya);
    const cincin = new T3.Mesh(new T3.RingGeometry(0.46, 0.5, 64), new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 1.4, 1.1), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide })); g.add(cincin);
    return { grup: g,
      update(t, oo) { oo = oo || {}; const gb = cl(oo.gabung || 0, 0, 1), ny = oo.nyala == null ? 1 : oo.nyala, dn = oo.denyut || 0, e = ss(gb);
        kiri.position.x = -U * 0.9 * (1 - e); kanan.position.x = U * 0.9 * (1 - e); kiri.rotation.z = -0.5 * (1 - e); kanan.rotation.z = 0.5 * (1 - e);
        const satu = ss((gb - 0.92) / 0.08), puls = 1 + dn * 0.25 * Math.max(0, Math.sin(t * PI * 2 * 1.2)), b = ny * (0.42 + 0.25 * satu) * puls;
        kiri.material.color.setRGB(EMAS[0] * b * (1 - satu * 0.3) + 0.6 * satu, EMAS[1] * b + 0.8 * satu, EMAS[2] * b + 0.9 * satu); kanan.material.color.setRGB(PUTIH[0] * b, PUTIH[1] * b, PUTIH[2] * b);
        cahaya.scale.setScalar(U * (0.9 + 0.8 * satu) * puls); cahaya.material.opacity = ny * (0.03 + 0.1 * satu);
        // cincin denyut saat menyatu
        const lc = oo.tSatu != null ? t - oo.tSatu : -1; cincin.visible = lc >= 0 && lc < 1.2; if (cincin.visible) { const s = U * (0.6 + lc * 3.2); cincin.scale.setScalar(s); cincin.material.opacity = Math.pow(1 - lc / 1.2, 2) * ny; }
      } };
  }

  // ================= 8. INTI: plasma membengkak + busur listrik =================
  function inti(induk, o) {
    o = o || {}; const R = o.r || 0.12, g = new T3.Group(); g.name = "inti vfx"; induk.add(g);
    const mat = new T3.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uU: { value: 0 }, uB: { value: 1 }, uP: { value: 1 } },
      vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uT, uK, uU, uB, uP; varying vec3 vP; varying vec3 vN; varying vec3 vV;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
        float nz(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*nz(p); p*=2.03; a*=.5; } return s; }
        void main(){ vec3 p=normalize(vP)*3.; float sp=0.6+uK*3.;
          float q=fbm(p+vec3(0.,uT*sp,uT*sp*.5)); float r=fbm(p*1.7+q*2.+vec3(uT*sp*.7));
          float fil=smoothstep(.45,.75,r); float fr=pow(1.-abs(dot(vN,vV)),2.);
          vec3 emas=vec3(2.6,1.45,.3), putih=vec3(2.3,2.35,2.5), ungu=vec3(1.6,.5,3.6);
          float sisi=smoothstep(-.12,.12,vP.x/length(vP)+(q-.5)*.35);   // separuh emas (+x), separuh putih (-x)
          vec3 pw=mix(vec3(.06,.05,.08)+vec3(.5,.35,.15)*fil*(1.-uP), putih, uP);   // uP=0: sisi putih KOSONG (gelap, retak api)
          vec3 c=mix(pw, emas, sisi);
          c=mix(c, ungu, uU*fil);
          c*= (0.18+0.32*fil+fr*0.55) * uB; gl_FragColor=vec4(c,1.); }` });
    const bola = new T3.Mesh(new T3.SphereGeometry(R, 48, 24), mat); g.add(bola);
    const halo = new T3.Sprite(new T3.SpriteMaterial({ map: teksturBulat(), color: new T3.Color(1.6, 1.3, 0.9), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: 0.2 })); g.add(halo);
    // busur listrik: pita patah-patah dari permukaan keluar
    const NB = 7, SEG = 10, busur = [];
    for (let b = 0; b < NB; b++) { const pos = new Float32Array(SEG * 2 * 3), aA = new Float32Array(SEG * 2), sA = new Float32Array(SEG * 2), wA = new Float32Array(SEG * 2 * 3), kA = new Float32Array(SEG * 2), idx = [];
      for (let i = 0; i < SEG; i++) { aA[i * 2] = aA[i * 2 + 1] = i / (SEG - 1); sA[i * 2] = -1; sA[i * 2 + 1] = 1; if (i < SEG - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("a", new T3.BufferAttribute(aA, 1)); geo.setAttribute("sisi", new T3.BufferAttribute(sA, 1));
      geo.setAttribute("warna", new T3.BufferAttribute(wA, 3)); geo.setAttribute("kuat", new T3.BufferAttribute(kA, 1)); geo.setIndex(idx);
      const m = new T3.Mesh(geo, matAditif()); m.frustumCulled = false; g.add(m); busur.push({ m, pos, kA, wA, geo }); }
    const lampu = new T3.PointLight(0xffe0a0, 1.5, 6, 2); g.add(lampu);
    const sambar = ["petir1", "petir2", "percik3", "percik4"].map((n) => { const p = sprA(n, [3, 2.6, 1.8]); g.add(p); return p; });
    return { grup: g, bola,
      update(t, oo) { oo = oo || {}; const bs = oo.besar || 0, ka = oo.kacau || 0, dn = oo.denyut == null ? 1 : oo.denyut, un = oo.ungu || 0, cam = oo.kamera;
        const detak = 1 + 0.06 * dn * Math.pow(Math.max(0, Math.sin(t * PI * 2 * 1.1)), 6) + ka * 0.08 * Math.sin(t * 37) * Math.sin(t * 23);
        const sk = (1 + bs * 1.2) * detak; bola.scale.setScalar(sk); bola.position.set(Math.sin(t * 41) * 0.004 * ka, Math.sin(t * 53) * 0.004 * ka, 0);
        mat.uniforms.uT.value = t; mat.uniforms.uK.value = ka; mat.uniforms.uU.value = un; mat.uniforms.uB.value = 0.9 + bs * 0.5 + ka * 0.3; mat.uniforms.uP.value = oo.putih == null ? 1 : oo.putih;
        halo.scale.setScalar(R * 5 * sk); halo.material.opacity = 0.12 + 0.12 * bs + 0.08 * ka;
        lampu.intensity = (0.6 + bs * 0.8 + ka * 0.6 * Math.abs(Math.sin(t * 31))) * (oo.lampu == null ? 1 : oo.lampu);
        const slot = Math.floor(t * 14), camL = cam ? g.worldToLocal(cam.position.clone()) : null;
        sambar.forEach((p, i) => { const on = ka > 0.15 && acak(slot * 5.3 + i * 17.1) < ka * 0.5; p.visible = on; if (!on) return; p.position.copy(bola.position); p.material.rotation = acak(slot * 2.9 + i) * PI * 2;
          p.scale.setScalar(R * sk * (i < 2 ? 5 : 3.2) * (0.7 + ka * 0.5)); p.material.color.setRGB(...(un > 0.3 && i % 2 ? UNGU : [3, 2.6, 1.8])); p.material.opacity = 0.55 + 0.45 * ka; });
        busur.forEach((B, b) => { const aktif = ka > 0.05 && acak(slot * 7.3 + b * 11.1) < 0.25 + ka * 0.6; B.m.visible = aktif && !!cam; if (!B.m.visible) return;
          const sd = slot * 13 + b * 7, th = acak(sd) * PI * 2, ph = Math.acos(2 * acak(sd + 1) - 1), dir = new V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
          const p0 = bola.position.clone().add(dir.clone().multiplyScalar(R * sk * 0.95)), pj = R * sk * (1.5 + acak(sd + 2) * 3) * (0.5 + ka);
          const w = un > 0.3 && b % 2 ? UNGU : [3, 2.7, 2]; const pts = [];
          for (let i = 0; i < SEG; i++) { const a = i / (SEG - 1), jit = new V(acak(sd + i * 3.1) - 0.5, acak(sd + i * 5.7) - 0.5, acak(sd + i * 7.9) - 0.5).multiplyScalar(pj * 0.35 * Math.sin(a * PI)); pts.push(p0.clone().addScaledVector(dir, pj * a).add(jit)); }
          for (let i = 0; i < SEG; i++) { const tg = pts[Math.min(SEG - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), s = new V().crossVectors(tg, camL.clone().sub(pts[i]).normalize()).normalize().multiplyScalar(0.006);
            B.pos.set([pts[i].x - s.x, pts[i].y - s.y, pts[i].z - s.z, pts[i].x + s.x, pts[i].y + s.y, pts[i].z + s.z], i * 6); B.kA[i * 2] = B.kA[i * 2 + 1] = 1; B.wA.set(w, i * 6); B.wA.set(w, i * 6 + 3); }
          B.geo.attributes.position.needsUpdate = B.geo.attributes.kuat.needsUpdate = B.geo.attributes.warna.needsUpdate = true; });
      } };
  }

  // ================= 9. TEKS HANTAMAN (HUD menempel kamera) =================
  function teks(kamera, o) {
    o = o || {}; const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d"), tx = new T3.CanvasTexture(c);
    const m = new T3.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    const pl = new T3.Mesh(new T3.PlaneGeometry(1, 0.25), m); pl.renderOrder = 999; pl.frustumCulled = false; kamera.add(pl); let isi = "";
    function gambar(s) { x.clearRect(0, 0, 1024, 256); x.textAlign = "center"; x.textBaseline = "middle"; const baris = s.split(String.fromCharCode(10)), nb = baris.length; let fs = nb > 1 ? 116 : 150; x.font = "900 " + fs + "px 'Arial Black', Impact, Arial"; const lw = Math.max(...baris.map((b) => x.measureText(b).width)); if (lw > 900) { fs = Math.floor(fs * 900 / lw); x.font = "900 " + fs + "px 'Arial Black', Impact, Arial"; }
      // geser warna (merah/biru) di belakang, isi putih, garis hitam tebal; mendukung 2 baris (baris baru)
      baris.forEach((b, i) => { const y = 132 + (i - (nb - 1) / 2) * fs * 1.05;
        x.lineJoin = "round"; x.lineWidth = 22 * fs / 150 + 6; x.strokeStyle = "rgba(0,0,0,.92)"; x.strokeText(b, 512, y);
        x.fillStyle = "rgba(255,60,90,.85)"; x.fillText(b, 512 - 7, y - 2); x.fillStyle = "rgba(70,170,255,.85)"; x.fillText(b, 512 + 7, y + 2);
        x.fillStyle = "#fff8e8"; x.fillText(b, 512, y); }); tx.needsUpdate = true; }
    return { mesh: pl,
      update(t, t0, s, oo) { oo = oo || {}; const dur = oo.dur || 1.6, u = t - t0; pl.visible = u >= 0 && u <= dur; if (!pl.visible) return; if (s !== isi) { gambar(s); isi = s; }
        const d = 1.0, lebarLayar = 2 * d * Math.tan((kamera.fov * PI / 180) / 2) * kamera.aspect, hantam = 1 + 1.4 * Math.pow(1 - ss(u / 0.12), 2);
        const gg = u < 0.3 ? (1 - u / 0.3) * 0.012 : 0; pl.position.set(Math.sin(u * 90) * gg, (oo.y == null ? 0.18 : oo.y) * d + Math.cos(u * 77) * gg, -d);
        pl.scale.setScalar(lebarLayar * 0.98 * hantam); m.opacity = Math.min(1, u / 0.04) * (1 - ss((u - dur + 0.25) / 0.25)); }
    };
  }

  // ================= 10. LEDAK: ledakan flipbook (render Blender) + kilatan + kepulan asap =================
  //   const B = VfxAfterglow.ledak(induk, { jenis: "ledakUngu"|"ledakEmas"|"kejutUngu"|"kejutEmas"|"datarUngu", ukuran, dur, warna })   B.update(dt, pusat)
  function ledak(induk, o) {
    o = o || {}; const U = o.ukuran || 2, dur = o.dur || 0.9, w = o.warna || (/Emas/.test(o.jenis || "") ? EMAS : UNGU), g = new T3.Group(); g.name = "ledak"; induk.add(g);
    const fb = flipSpr(o.jenis || "ledakUngu", o.terang || 2.2); if (fb) g.add(fb.sp);
    const kil = sprA("bintang8", w), inti = sprA("cahaya1", w); g.add(inti, kil);
    const kepul = [0, 1, 2, 3, 4].map((i) => { const p = sprA("kepul" + [0, 5, 10, 15, 20][i], w.map((x) => x * 0.35), 0); g.add(p); return p; });
    return { grup: g,
      update(dt, pusat) {
        g.visible = dt >= 0 && dt <= dur * 1.6; if (!g.visible) return; const u = dt / dur, e = 1 - Math.pow(1 - Math.min(1, u), 3); g.position.copy(pusat);
        if (fb) { fb.sp.visible = u < 1; fb.frame(Math.min(0.999, 0.08 + u * 0.92)); fb.sp.scale.setScalar(U * (0.8 + 0.5 * e)); fb.sp.material.opacity = 1 - ss((u - 0.75) / 0.25); }
        kil.scale.setScalar(U * (0.4 + 1.6 * Math.max(0, 1 - u * 4))); kil.material.opacity = Math.pow(Math.max(0, 1 - u * 3), 2); kil.material.rotation = u;
        inti.scale.setScalar(U * (0.5 + e)); inti.material.opacity = Math.pow(Math.max(0, 1 - u * 1.6), 2) * 0.8;
        kepul.forEach((p, i) => { const a = i / 5 * PI * 2 + 0.4, k = Math.min(1, dt / (dur * 1.6)); p.position.set(Math.cos(a) * U * 0.35 * (0.3 + k), Math.sin(a) * U * 0.2 * (0.3 + k) + k * U * 0.2, 0);
          p.scale.setScalar(U * (0.25 + 0.45 * k)); p.material.rotation = a + k; p.material.opacity = Math.sin(Math.min(1, k * 1.4) * PI) * 0.35; });
      } };
  }
  // ================= 11. HANTAM: tebasan cahaya + semburan bintang di titik pukulan (0.3 dtk) =================
  //   const H = VfxAfterglow.hantam(induk, { ukuran })   H.update(dt, pusat, { warna, seed })
  function hantam(induk, o) {
    o = o || {}; const U = o.ukuran || 0.8, g = new T3.Group(); g.name = "hantam"; induk.add(g);
    const tb = [1, 2, 3, 4].map((k) => { const p = sprA("tebas" + k, EMAS); g.add(p); return p; }), hg = sprA("hangus1", EMAS), bt = sprA("bintang7", PUTIH), gs = sprA("gores", EMAS); g.add(hg, gs, bt);
    return { grup: g,
      update(dt, pusat, oo) {
        oo = oo || {}; const D = 0.3; g.visible = dt >= 0 && dt <= D; if (!g.visible) return; const u = dt / D, sd = oo.seed || 0, w = oo.warna || EMAS, q = 1 - u; g.position.copy(pusat);
        const pilih = Math.floor(acak(sd * 3.3) * 4); tb.forEach((p, i) => { p.visible = i === pilih; if (!p.visible) return; p.material.color.setRGB(...w); p.material.rotation = acak(sd * 7.1) * PI * 2; p.scale.setScalar(U * (0.7 + 0.6 * ss(u * 2))); p.material.opacity = Math.pow(q, 1.5); });
        hg.material.color.setRGB(...w); hg.scale.setScalar(U * (0.4 + 0.9 * ss(u * 1.5))); hg.material.opacity = q * q * 0.9; hg.material.rotation = acak(sd * 5.5) * 6;
        gs.visible = acak(sd * 9.9) > 0.5; gs.material.color.setRGB(...w); gs.scale.setScalar(U * 0.9); gs.material.rotation = acak(sd * 2.2) * 6; gs.material.opacity = Math.max(0, 1 - u * 2.5);
        bt.scale.setScalar(U * (0.3 + 0.9 * Math.max(0, 1 - u * 3))); bt.material.opacity = Math.max(0, 1 - u * 3); bt.material.rotation = u * 2;
      } };
  }

  window.VfxAfterglow = { pita, kejut, kaca, uap, percik, jahitanEmas, lambang, inti, teks, ledak, hantam, EMAS, UNGU, PUTIH };
})();
