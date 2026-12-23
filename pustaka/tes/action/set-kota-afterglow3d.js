// ==========================================================================
// SET KOTA AFTERGLOW 3D — kota neon malam berhujan untuk konten AFTERGLOW. Pasang setelah three.min.js.
//   const KT = SetKota.buat(scene, { seed })
//   KT.update(t, { kamera, padam:{pusat:[x,z], r}, nyala:{pusat:[x,z], r}, hujan:{tau, laju, warna:[r,g,b]}, kabel:0..1, soket:0..1, cahayaKota:0..1 })
//     padam.r  : jari-jari gelombang pemadaman (gedung di dalam r PADAM). nyala.r : jari-jari gelombang menyala lagi (di dalam r MENYALA).
//     hujan.tau: waktu cerita hujan (pakai EfekAksi.waktu untuk slow-mo/membeku); warna: tetes menyala (mis. ungu saat EMP lewat)
//     kabel    : 0..1 cahaya emas merambat dari soket menara ke klinik. soket: 0..1 kaca pelindung soket terbuka
//   KT.jembatan.patah(u)  0..1 jembatan kaca patah dua & jatuh;  KT.jembatan.atapPecah(true) atap kaca dekat ujung A berlubang (dijebol Sena)
//   KT.titik.{hook, pipa, jurangA, jurangB, jembatanA, jembatanB, menara, soket, klinik, jendelaKlinik, reklame}  (Vector3, titik penting)
//   KT.atap[] = { nama, x0, x1, z0, z1, y }  permukaan atap (untuk menapakkan tokoh)
// Koordinat: meter, jalur kejaran berjalan ke -Z menuju menara. Atap ±29-31 m.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();

  // ---------- shader fasad: jendela prosedural + pemadaman bergelombang + kabut ----------
  const FASAD_V = `
    attribute float aSeed; attribute float aNeon;
    varying vec3 vW; varying vec3 vN; varying float vSeed; varying vec2 vPusat; varying float vNeon; varying float vTinggi;
    void main(){
      mat4 m = modelMatrix * instanceMatrix;
      vec4 w = m * vec4(position, 1.0); vW = w.xyz;
      vN = normalize(mat3(m) * normal); vSeed = aSeed; vNeon = aNeon;
      vPusat = (m * vec4(0.0, 0.0, 0.0, 1.0)).xz; vTinggi = (m * vec4(0.0, 1.0, 0.0, 1.0)).y;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const FASAD_F = `
    uniform vec3 uKam; uniform vec3 uKabut; uniform float uKabutRapat;
    uniform vec2 uPadamP; uniform float uPadamR; uniform vec2 uNyalaP; uniform float uNyalaR; uniform float uTerang; uniform float uT;
    varying vec3 vW; varying vec3 vN; varying float vSeed; varying vec2 vPusat; varying float vNeon; varying float vTinggi;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 n = normalize(vN);
      // dasar fasad: biru-abu gelap, sisi atas sedikit terang (sisa cahaya langit), atap gelap
      vec3 dasar = mix(vec3(0.018, 0.02, 0.03), vec3(0.03, 0.032, 0.045), fract(vSeed * 7.13));
      float atap = step(0.6, n.y);
      float langit = 0.5 + 0.5 * n.y;
      vec3 col = dasar * (0.6 + 0.6 * langit);
      // lampu gedung: padam bila di dalam gelombang padam, menyala lagi bila di dalam gelombang nyala
      float dP = distance(vPusat, uPadamP), dN = distance(vPusat, uNyalaP);
      float tepiP = smoothstep(uPadamR - 4.0, uPadamR + 4.0, dP);                          // 1 = di luar (masih nyala)
      float tepiN = 1.0 - smoothstep(uNyalaR - 6.0, uNyalaR + 2.0, dN);                    // 1 = sudah menyala lagi
      float kedip = step(0.5, fract(sin(uT * 37.0 + vSeed * 91.0) * 43.7));
      float hidup = clamp(max(tepiP, tepiN), 0.0, 1.0);
      hidup *= mix(kedip, 1.0, step(0.98, hidup) + step(hidup, 0.02));                    // berkedip di garis gelombang
      if (atap < 0.5) {
        // koordinat fasad
        vec3 tg = normalize(vec3(-n.z, 0.0, n.x));
        vec2 fp = vec2(dot(vW.xz, tg.xz), vW.y);
        vec2 sel = vec2(3.2, 3.6), id = floor(fp / sel), f = fract(fp / sel);
        float jendela = step(0.18, f.x) * step(f.x, 0.82) * step(0.22, f.y) * step(f.y, 0.78) * step(4.0, vW.y);
        float r = h21(id + vSeed * 13.0);
        float lampu = step(0.52, r) * jendela;
        vec3 warm = vec3(1.0, 0.72, 0.42), dingin = vec3(0.55, 0.75, 1.0), neonU = vec3(0.75, 0.35, 1.0), neonT = vec3(0.2, 0.95, 0.9);
        float pilih = h21(id * 1.7 + 3.1);
        vec3 lc = pilih < 0.55 ? warm : (pilih < 0.85 ? dingin : (pilih < 0.93 ? neonU : neonT));
        float kuat = (0.35 + 0.9 * h21(id + 7.7)) * uTerang;
        col += lc * lampu * kuat * hidup;
        // jendela mati tetap memantulkan sedikit
        col += vec3(0.02, 0.025, 0.04) * jendela * (1.0 - lampu * hidup);
        // pita neon vertikal di sudut gedung tertentu
        float pita = vNeon * step(0.985, abs(fract(fp.x / 23.0) - 0.5) * 2.0) * step(6.0, vW.y);
        col += mix(neonU, neonT, fract(vSeed * 3.3)) * pita * 2.2 * hidup;
      } else { col = vec3(0.012, 0.013, 0.018); }
      // kabut
      float d = distance(vW, uKam), k = 1.0 - exp(-pow(d * uKabutRapat, 1.35));
      col = mix(col, uKabut, k);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const LANGIT_F = `
    uniform float uKota; varying vec3 vD;
    void main(){ float y = clamp(vD.y, -0.2, 1.0);
      vec3 atas = vec3(0.004, 0.006, 0.016), cakrawala = mix(vec3(0.02, 0.02, 0.035), vec3(0.12, 0.05, 0.16), uKota);
      vec3 c = mix(cakrawala, atas, smoothstep(-0.02, 0.45, y));
      gl_FragColor = vec4(c, 1.0); }`;

  function acakDari(seed) { let s = seed || 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  function teksKanvas(teks, warna, w, h, o) {
    o = o || {}; const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
    x.fillStyle = o.latar || "rgba(0,0,0,0)"; x.fillRect(0, 0, w, h);
    x.font = `900 ${o.ukuran || Math.round(h * 0.62)}px ${o.font || "Arial Black, Arial"}`; x.textAlign = "center"; x.textBaseline = "middle";
    x.shadowColor = warna; x.shadowBlur = h * 0.12; x.fillStyle = warna; x.fillText(teks, w / 2, h / 2 + (o.geser || 0));
    if (o.tepi) { x.shadowBlur = 0; x.lineWidth = Math.max(2, h * 0.03); x.strokeStyle = "rgba(255,255,255,.85)"; x.strokeText(teks, w / 2, h / 2 + (o.geser || 0)); }
    const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t;
  }

  function buat(scene, opt) {
    opt = opt || {}; const rnd = acakDari(opt.seed || 11), G = new T3.Group(); G.name = "kota afterglow"; scene.add(G);
    const KABUT = new T3.Color(0.02, 0.018, 0.04);
    scene.fog = null;

    // ---------- langit ----------
    const langit = new T3.Mesh(new T3.SphereGeometry(900, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, uniforms: { uKota: { value: 1 } },
      vertexShader: "varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: LANGIT_F }));
    langit.name = "langit"; G.add(langit);

    // ---------- gedung: daftar (latar + jalur) dalam satu InstancedMesh ----------
    const gedung = [];   // { x, z, w, d, h, seed, neon }
    const JALUR_X = [-14, 14], JALUR_Z = [-125, 25];
    // jalur atap utama (lebar ±10 m), gedung menara, klinik, gedung reklame
    const ATAP = [
      { nama: "hook", x0: -10, x1: 10, z0: -15, z1: 15, y: 30 },
      { nama: "pipa", x0: -9, x1: 9, z0: -42, z1: -18, y: 30.5 },
      { nama: "jurang", x0: -10, x1: 10, z0: -72, z1: -49, y: 29 },
      { nama: "menara", x0: -15, x1: 15, z0: -118, z1: -87, y: 33 }
    ];
    ATAP.forEach((a, i) => gedung.push({ x: (a.x0 + a.x1) / 2, z: (a.z0 + a.z1) / 2, w: a.x1 - a.x0, d: a.z1 - a.z0, h: a.y, seed: 0.1 + i * 0.13, neon: i === 1 ? 1 : 0 }));
    gedung.push({ x: -27, z: -8, w: 14, d: 14, h: 36, seed: 0.77, neon: 1, nama: "reklame" });
    gedung.push({ x: 46, z: -100, w: 22, d: 18, h: 18, seed: 0.33, neon: 0, nama: "klinik" });
    // latar: grid acak, hindari koridor jalur
    for (let gx = -420; gx <= 420; gx += 34) for (let gz = -520; gz <= 260; gz += 34) {
      const x = gx + (rnd() - 0.5) * 14, z = gz + (rnd() - 0.5) * 14;
      if (x > JALUR_X[0] - 16 && x < JALUR_X[1] + 16 && z > JALUR_Z[0] - 10 && z < JALUR_Z[1] + 8) continue;
      if (Math.abs(x - 46) < 22 && Math.abs(z + 100) < 20) continue;
      if (Math.abs(x + 27) < 18 && Math.abs(z + 8) < 18) continue;
      const jauh = Math.hypot(x, z + 100), dekatMenara = Math.max(0, 1 - jauh / 260);
      const h = 14 + rnd() * 40 + dekatMenara * rnd() * 90 + (rnd() < 0.08 ? 70 : 0);
      gedung.push({ x, z, w: 12 + rnd() * 18, d: 12 + rnd() * 18, h, seed: rnd(), neon: rnd() < 0.25 ? 1 : 0 });
    }
    const geoBox = new T3.BoxGeometry(1, 1, 1); geoBox.translate(0, 0.5, 0);
    const matFasad = new T3.ShaderMaterial({ vertexShader: FASAD_V, fragmentShader: FASAD_F,
      uniforms: { uKam: { value: new V() }, uKabut: { value: KABUT }, uKabutRapat: { value: 0.0042 }, uPadamP: { value: new T3.Vector2(0, 0) }, uPadamR: { value: -10 },
        uNyalaP: { value: new T3.Vector2(0, 0) }, uNyalaR: { value: -10 }, uTerang: { value: 2.2 }, uT: { value: 0 } } });
    const IM = new T3.InstancedMesh(geoBox, matFasad, gedung.length); IM.name = "gedung";
    const aSeed = new Float32Array(gedung.length), aNeon = new Float32Array(gedung.length), m4 = new T3.Matrix4();
    gedung.forEach((g, i) => { m4.compose(new V(g.x, 0, g.z), new T3.Quaternion(), new V(g.w, g.h, g.d)); IM.setMatrixAt(i, m4); aSeed[i] = g.seed; aNeon[i] = g.neon; });
    IM.geometry = geoBox.clone(); IM.geometry.setAttribute("aSeed", new T3.InstancedBufferAttribute(aSeed, 1)); IM.geometry.setAttribute("aNeon", new T3.InstancedBufferAttribute(aNeon, 1));
    IM.frustumCulled = false; G.add(IM);

    // ---------- JALANAN: aspal basah + lampu jalan + arus lampu mobil (ikut padam/menyala) ----------
    const matJalan = new T3.ShaderMaterial({ uniforms: { uKam: matFasad.uniforms.uKam, uKabut: { value: KABUT }, uPadamP: matFasad.uniforms.uPadamP, uPadamR: matFasad.uniforms.uPadamR, uNyalaP: matFasad.uniforms.uNyalaP, uNyalaR: matFasad.uniforms.uNyalaR, uT: matFasad.uniforms.uT },
      vertexShader: "varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `uniform vec3 uKam,uKabut;uniform vec2 uPadamP,uNyalaP;uniform float uPadamR,uNyalaR,uT;varying vec3 vW;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){ vec2 p=vW.xz; float hidup=max(smoothstep(uPadamR-6.,uPadamR+6.,distance(p,uPadamP)),1.-smoothstep(uNyalaR-8.,uNyalaR+2.,distance(p,uNyalaP)));
          vec3 c=vec3(0.012,0.012,0.02);
          vec2 g=mod(p+17.,34.)-17.; float jx=1.-smoothstep(2.0,5.5,abs(g.y)), jz=1.-smoothstep(2.0,5.5,abs(g.x));
          float jalan=max(jx,jz);
          vec2 q=mod(p,12.)-6.; float lamp=exp(-dot(q,q)*0.06)*jalan;
          c+=vec3(1.0,0.62,0.3)*lamp*0.9*hidup;
          float ax=fract(p.x/9.+uT*1.3*sign(g.y)+h(floor((p.y+17.)/34.)*vec2(1.,7.)));
          float az=fract(p.y/9.-uT*1.1*sign(g.x)+h(floor((p.x+17.)/34.)*vec2(3.,5.)));
          float mx=step(0.8,ax)*(1.-smoothstep(0.4,1.2,abs(abs(g.y)-1.4))), mz=step(0.8,az)*(1.-smoothstep(0.4,1.2,abs(abs(g.x)-1.4)));
          c+=(g.y>0.?vec3(2.2,0.25,0.15):vec3(1.8,1.7,1.5))*mx*jx*hidup*1.4+(g.x>0.?vec3(2.2,0.25,0.15):vec3(1.8,1.7,1.5))*mz*jz*hidup*1.4;
          c+=vec3(0.18,0.08,0.25)*jalan*0.25;
          float d=distance(vW,uKam),k=1.-exp(-pow(d*0.0042,1.35)); c=mix(c,uKabut*1.4,k*0.85);
          gl_FragColor=vec4(c,1.);}` });
    const jalan = new T3.Mesh(new T3.PlaneGeometry(1800, 1800), matJalan); jalan.rotation.x = -PI / 2; jalan.name = "jalanan"; G.add(jalan);

    // lampu suar merah di puncak gedung tinggi latar
    const suar = []; const mSuar = new T3.MeshBasicMaterial({ color: new T3.Color(3, 0.15, 0.1), toneMapped: false });
    gedung.forEach((g) => { if (g.h > 75 && rnd() < 0.6) { const s = new T3.Mesh(new T3.SphereGeometry(0.6, 8, 6), mSuar); s.position.set(g.x, g.h + 1, g.z); G.add(s); suar.push(s); } });

    // ---------- material atap jalur ----------
    const mAtap = new T3.MeshStandardMaterial({ color: lin("#2a2c33"), roughness: 0.32, metalness: 0.15 });   // basah: kilap
    const mBeton = new T3.MeshStandardMaterial({ color: lin("#3a3c44"), roughness: 0.75 });
    const mLogam = new T3.MeshStandardMaterial({ color: lin("#4a4e58"), roughness: 0.38, metalness: 0.75 });
    const mGelap = new T3.MeshStandardMaterial({ color: lin("#1a1b20"), roughness: 0.6, metalness: 0.3 });
    const kotak = (w, h, d, m, x, y, z, par) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };
    const silinder = (r, h, m, x, y, z, par, seg) => { const o = new T3.Mesh(new T3.CylinderGeometry(r, r, h, seg || 16), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };

    // neon (didaftar agar ikut padam/menyala menurut posisi)
    const NEON = [];
    function neonPapan(teks, warna, w, h, pos, rotY, o) {
      const tx = teksKanvas(teks, warna, 512, Math.round(512 * h / w), o);
      const m = new T3.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false, side: T3.DoubleSide });
      const p = new T3.Mesh(new T3.PlaneGeometry(w, h), m); p.position.copy(pos); p.rotation.y = rotY || 0; G.add(p);
      NEON.push({ m, pos: pos.clone(), kuat: (o && o.kuat) || 2.4 }); return p;
    }
    function neonBatang(warna, panjang, pos, arah) {
      const m = new T3.MeshBasicMaterial({ color: new T3.Color(warna), toneMapped: false });
      const b = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, panjang, 8), m); b.position.copy(pos); if (arah === "x") b.rotation.z = PI / 2; else if (arah === "z") b.rotation.x = PI / 2; G.add(b);
      NEON.push({ m, pos: pos.clone(), kuat: 2.6, dasar: new T3.Color(warna) }); return b;
    }
    const LAMPU_NEON = [];
    function lampuNeon(warna, pos, kuat, jarak) { const l = new T3.PointLight(new T3.Color(warna), kuat, jarak || 14, 2); l.position.copy(pos); G.add(l); LAMPU_NEON.push({ l, kuat, pos: pos.clone() }); return l; }

    // ---------- detail atap ----------
    function tepiAtap(a) {   // dinding pembatas (parapet) + lantai atap basah
      const w = a.x1 - a.x0, d = a.z1 - a.z0, cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2;
      const lantai = kotak(w, 0.12, d, mAtap, cx, a.y, cz); lantai.name = "atap " + a.nama;
      const t = 0.3, hp = 0.9;
      kotak(w, hp, t, mBeton, cx, a.y, a.z0 + t / 2); kotak(w, hp, t, mBeton, cx, a.y, a.z1 - t / 2);
      kotak(t, hp, d, mBeton, a.x0 + t / 2, a.y, cz); kotak(t, hp, d, mBeton, a.x1 - t / 2, a.y, cz);
      // genangan: cakram gelap mengkilap
      for (let i = 0; i < 4; i++) { const g = new T3.Mesh(new T3.CircleGeometry(0.8 + rnd() * 1.4, 24), new T3.MeshStandardMaterial({ color: lin("#1c2540"), roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.85 })); g.rotation.x = -PI / 2; g.position.set(a.x0 + 2 + rnd() * (w - 4), a.y + 0.125, a.z0 + 2 + rnd() * (d - 4)); g.scale.y = 0.6 + rnd() * 0.5; g.receiveShadow = true; G.add(g); }
    }
    function unitAC(x, y, z, rot) { const g = new T3.Group(); g.position.set(x, y, z); g.rotation.y = rot || 0; G.add(g); kotak(1.6, 1.1, 1.0, mLogam, 0, 0, 0, g); const kp = new T3.Mesh(new T3.CylinderGeometry(0.38, 0.38, 0.05, 20), mGelap); kp.rotation.x = PI / 2; kp.position.set(0.3, 0.6, 0.51); g.add(kp); return g; }
    function tangkiAir(x, y, z) { for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) silinder(0.08, 2.2, mLogam, x + dx, y, z + dz, null, 6); silinder(1.4, 2.6, mBeton, x, y + 2.2, z, null, 24); const tp = new T3.Mesh(new T3.ConeGeometry(1.45, 0.6, 24), mGelap); tp.position.set(x, y + 5.1, z); G.add(tp); }
    function rumahTangga(x, y, z, rot) { const g = new T3.Group(); g.position.set(x, y, z); g.rotation.y = rot || 0; G.add(g); kotak(3, 2.8, 3, mBeton, 0, 0, 0, g); kotak(1.0, 2.1, 0.08, mGelap, 0.6, 0, 1.52, g); const l = new T3.Mesh(new T3.BoxGeometry(0.5, 0.12, 0.12), new T3.MeshBasicMaterial({ color: new T3.Color(2.2, 1.6, 0.9), toneMapped: false })); l.position.set(0.6, 2.35, 1.6); g.add(l); const pl = new T3.PointLight(new T3.Color(1, 0.7, 0.4), 0, 12, 2); pl.position.set(0.6, 2.2, 2.2); g.add(pl); LAMPU_NEON.push({ l: pl, kuat: 3.5, pos: new V(x, y, z) }); NEON.push({ m: l.material, pos: new V(x, y, z), kuat: 1, dasar: new T3.Color(1, 0.72, 0.4) }); return g; }
    function antena(x, y, z, h) { silinder(0.05, h, mLogam, x, y, z, null, 6); for (let i = 1; i < 4; i++) { const b = kotak(0.9 - i * 0.2, 0.04, 0.04, mLogam, x, y + h * (i / 4), z); } }

    ATAP.forEach(tepiAtap);
    // cahaya pinggir neon menyapu tiap atap (agar permukaan atap terbaca)
    ATAP.forEach((a, i) => { lampuNeon(i % 2 ? "#ff3ec9" : "#38f0e0", new V(a.x0 - 3, a.y + 4, (a.z0 + a.z1) / 2), 18, 30); lampuNeon(i % 2 ? "#38f0e0" : "#b46bff", new V(a.x1 + 3, a.y + 5, a.z0 + 3), 14, 28); });
    // ATAP HOOK
    { const a = ATAP[0]; unitAC(-6, a.y + 0.12, 8); unitAC(-6, a.y + 0.12, 5.5); unitAC(6.5, a.y + 0.12, -9, PI / 2); rumahTangga(6, a.y + 0.12, 9); antena(-8, a.y + 0.12, -12, 5);
      neonPapan("RAMEN", "#ff4fa8", 4, 1.2, new V(a.x0 - 0.05, a.y - 3, 4), -PI / 2, { tepi: true }); lampuNeon("#ff4fa8", new V(a.x0 - 1.5, a.y - 2.5, 4), 4, 10);
      neonBatang("#38f0e0", 6, new V(a.x1 + 0.1, a.y - 6, -10), "y"); }
    // ATAP PIPA: deret pipa melintang setinggi 0.95 m (meluncur di bawahnya) + tangki air + neon
    { const a = ATAP[1];
      for (const dy of [0.95, 1.2]) { const p = new T3.Mesh(new T3.CylinderGeometry(0.13, 0.13, a.x1 - a.x0 - 0.6, 14), mLogam); p.rotation.z = PI / 2; p.position.set(0, a.y + 0.12 + dy, -30 - (dy - 0.95) * 1.2); p.castShadow = true; G.add(p); }
      for (const x of [-7, -2.5, 2.5, 7]) { kotak(0.12, 1.1, 0.12, mLogam, x, a.y + 0.12, -30); }
      tangkiAir(-5.5, a.y + 0.12, -38); unitAC(5.5, a.y + 0.12, -22); unitAC(5.5, a.y + 0.12, -24.5);
      neonPapan("HOTEL", "#7cf3ff", 5, 1.4, new V(a.x1 + 0.05, a.y - 4, -28), PI / 2, { tepi: true }); lampuNeon("#7cf3ff", new V(a.x1 + 1.5, a.y - 3.5, -28), 4, 10);
      neonBatang("#b46bff", 8, new V(a.x0 - 0.1, a.y - 7, -36), "y"); }
    // ATAP JURANG
    { const a = ATAP[2]; unitAC(-6.5, a.y + 0.12, -54); rumahTangga(-6, a.y + 0.12, -66, PI); antena(7.5, a.y + 0.12, -52, 7); tangkiAir(6, a.y + 0.12, -64);
      neonPapan("24 JAM", "#ffb43a", 4.5, 1.3, new V(a.x0 - 0.05, a.y - 3.5, -58), -PI / 2, { tepi: true }); lampuNeon("#ffb43a", new V(a.x0 - 1.5, a.y - 3, -58), 4, 10); }

    // ---------- JEMBATAN KACA (atap jurang z=-72 -> lantai atas gedung menara z=-87, y=29) ----------
    const mKaca = new T3.MeshStandardMaterial({ color: lin("#9fd8ff"), roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.18, side: T3.DoubleSide, depthWrite: false });
    const mRangka = new T3.MeshStandardMaterial({ color: lin("#2c2f37"), roughness: 0.35, metalness: 0.8 });
    const jemb = { A: new T3.Group(), B: new T3.Group() }; jemb.A.name = "jembatan A"; jemb.B.name = "jembatan B"; let atapA = null, bibirA = null;
    const JZ0 = -72, JZ1 = -87, JY = 29, JL = (JZ0 - JZ1) / 2;
    jemb.A.position.set(0, JY, JZ0); jemb.B.position.set(0, JY, JZ1); G.add(jemb.A, jemb.B);
    for (const [g, arah] of [[jemb.A, -1], [jemb.B, 1]]) {
      const zc = arah * JL / 2;
      kotak(3.2, 0.2, JL, mRangka, 0, -0.2, zc, g);
      const kaca = new T3.Mesh(new T3.BoxGeometry(3.0, 0.03, JL - 0.1), mKaca); kaca.position.set(0, 0.015, zc); g.add(kaca);
      for (const sx of [-1.55, 1.55]) { const dk = new T3.Mesh(new T3.PlaneGeometry(JL, 2.5), mKaca); dk.rotation.y = PI / 2; dk.position.set(sx, 1.25, zc); g.add(dk); kotak(0.08, 0.08, JL, mRangka, sx, 2.5, zc, g); kotak(0.08, 0.08, JL, mRangka, sx, 0, zc, g); }
      // atap: di jembatan A dibelah dua — potongan 3.5 m dari ujung (tempat Sena menjebol) bisa pecah
      if (arah < 0) { const p1 = new T3.Mesh(new T3.PlaneGeometry(3.1, 3.5), mKaca); p1.rotation.x = PI / 2; p1.position.set(0, 2.55, -1.75); g.add(p1); atapA = p1;
        const p2 = new T3.Mesh(new T3.PlaneGeometry(3.1, JL - 3.5), mKaca); p2.rotation.x = PI / 2; p2.position.set(0, 2.55, -3.5 - (JL - 3.5) / 2); g.add(p2);
        // bibir lubang: pecahan runcing yang tertinggal di rangka setelah dijebol
        const gb = new T3.BufferGeometry(), v = []; for (let i = 0; i < 9; i++) { const x0 = -1.5 + i * 0.34, h = 0.15 + ((i * 37) % 7) * 0.06; v.push(x0, 0, -3.5, x0 + 0.34, 0, -3.5, x0 + 0.17, 0, -3.5 + h); v.push(x0, 0, 0, x0 + 0.34, 0, 0, x0 + 0.17, 0, -h * 0.8); }
        gb.setAttribute("position", new T3.Float32BufferAttribute(v, 3)); gb.computeVertexNormals(); bibirA = new T3.Mesh(gb, mKaca); bibirA.position.y = 2.55; bibirA.visible = false; g.add(bibirA); }
      else { const at = new T3.Mesh(new T3.PlaneGeometry(3.1, JL), mKaca); at.rotation.x = PI / 2; at.position.set(0, 2.55, zc); g.add(at); }
      for (let i = 0; i <= 3; i++) { const z = arah * i * JL / 3; for (const sx of [-1.55, 1.55]) kotak(0.1, 2.55, 0.1, mRangka, sx, 0, z, g); kotak(3.2, 0.1, 0.1, mRangka, 0, 2.5, z, g); }
      // strip lampu biru di lantai jembatan
      const sl = new T3.Mesh(new T3.BoxGeometry(0.06, 0.03, JL), new T3.MeshBasicMaterial({ color: new T3.Color(0.4, 1.4, 2.4), toneMapped: false })); sl.position.set(-1.4, 0.05, zc); g.add(sl);
      NEON.push({ m: sl.material, pos: new V(0, JY, (JZ0 + JZ1) / 2), kuat: 1, dasar: new T3.Color(0.17, 0.58, 1) });
    }
    const jembatan = { atapPecah(b) { if (atapA) atapA.visible = !b; if (bibirA) bibirA.visible = !!b; }, patah(u) { const k = Math.max(0, Math.min(1, u)), j = k * k; jemb.A.rotation.x = -1.05 * j; jemb.B.rotation.x = 1.05 * j; jemb.A.position.y = JY - j * 1.5; jemb.B.position.y = JY - j * 1.5; } };

    // ---------- GEDUNG MENARA: jendela kaca besar di lantai atas (tempat Sena menembus), menara rangka + soket ----------
    const AM = ATAP[3];
    // panel kaca lantai atas menghadap jembatan (z = -87)
    const kacaKantor = new T3.Mesh(new T3.PlaneGeometry(14, 3.6), new T3.MeshStandardMaterial({ color: lin("#16202c"), roughness: 0.05, metalness: 0.7, transparent: true, opacity: 0.8 }));
    kacaKantor.position.set(0, JY + 1.8, AM.z1 + 0.02); kacaKantor.name = "kaca kantor"; G.add(kacaKantor);
    // menara rangka (lattice) di atap
    const menara = new T3.Group(); menara.name = "menara"; menara.position.set(4, AM.y + 0.12, -108); G.add(menara);
    const TM = 42;
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const kaki = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.18, TM, 6), mRangka); kaki.position.set(dx * 1.6, TM / 2, dz * 1.6); kaki.rotation.set(dz * 0.03, 0, -dx * 0.03); menara.add(kaki); }
    for (let y = 2; y < TM; y += 3) { const s = 1.6 - y * 0.024; for (const [ax, w, d] of [["x", s * 2, 0.06], ["z", 0.06, s * 2]]) for (const sg of [-1, 1]) { const b = new T3.Mesh(new T3.BoxGeometry(w, 0.06, d), mRangka); b.position.set(ax === "z" ? sg * s : 0, y, ax === "x" ? sg * s : 0); menara.add(b); } }
    const lampuMenara = new T3.Mesh(new T3.SphereGeometry(0.45, 12, 10), new T3.MeshBasicMaterial({ color: new T3.Color(4, 0.2, 0.12), toneMapped: false })); lampuMenara.position.y = TM + 0.6; menara.add(lampuMenara);
    const sinarMenara = new T3.PointLight(new T3.Color(1, 0.1, 0.05), 3, 30, 2); sinarMenara.position.y = TM + 0.6; menara.add(sinarMenara);
    // SOKET di kaki menara: alas, cincin emas, rumah inti, kubah kaca (naik saat dibuka)
    const soket = new T3.Group(); soket.name = "soket"; soket.position.set(-2, AM.y + 0.12, -104); G.add(soket);
    silinder(0.7, 0.9, mLogam, 0, 0, 0, soket, 24); silinder(0.5, 0.25, mGelap, 0, 0.9, 0, soket, 24);
    const cincinSoket = new T3.Mesh(new T3.TorusGeometry(0.52, 0.04, 8, 32), new T3.MeshBasicMaterial({ color: new T3.Color(1.6, 1.0, 0.3), toneMapped: false })); cincinSoket.rotation.x = PI / 2; cincinSoket.position.y = 1.16; soket.add(cincinSoket);
    const lubang = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 0.02, 16), new T3.MeshBasicMaterial({ color: 0x050505 })); lubang.position.y = 1.16; soket.add(lubang);
    const kubah = new T3.Mesh(new T3.SphereGeometry(0.45, 24, 12, 0, PI * 2, 0, PI / 2), mKaca); kubah.position.y = 1.15; kubah.name = "kubah soket"; soket.add(kubah);
    // KABEL soket -> tepi atap -> turun -> klinik (cahaya emas merambat)
    const titikKabel = [new V(-2, AM.y + 0.4, -104), new V(6, AM.y + 0.3, -100), new V(14.6, AM.y + 0.5, -98), new V(22, AM.y - 3, -99), new V(34, 18 + 4, -100), new V(38, 18 + 2.2, -100)];
    const kurva = new T3.CatmullRomCurve3(titikKabel);
    const matKabel = new T3.ShaderMaterial({ uniforms: { uMaju: { value: 0 }, uT: { value: 0 } },
      vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform float uMaju,uT;varying vec2 vU;void main(){vec3 gelap=vec3(0.02,0.02,0.025);float depan=smoothstep(uMaju,uMaju-0.04,vU.x);float denyut=0.7+0.3*sin(vU.x*60.0-uT*14.0);vec3 c=mix(gelap,vec3(3.2,2.1,0.6)*denyut,depan*step(0.001,uMaju));float kepala=exp(-pow((vU.x-uMaju)*60.0,2.0))*step(0.001,uMaju)*step(uMaju,0.999);c+=vec3(6.,4.5,1.8)*kepala;gl_FragColor=vec4(c,1.);}" });
    const kabel = new T3.Mesh(new T3.TubeGeometry(kurva, 160, 0.11, 8, false), matKabel); kabel.name = "kabel klinik"; G.add(kabel);

    // ---------- KLINIK HARAPAN: papan neon + jendela kamar adik ----------
    neonPapan("KLINIK HARAPAN", "#7dffb0", 10, 1.4, new V(46, 18 + 1.2, -90.95), 0, { tepi: true, kuat: 2.0 }); NEON[NEON.length - 1].klinik = true;
    const jendelaKlinik = new T3.Mesh(new T3.PlaneGeometry(2.4, 1.8), new T3.MeshBasicMaterial({ color: new T3.Color(1.4, 1.2, 0.85), toneMapped: false })); jendelaKlinik.position.set(38, 14, -90.95); jendelaKlinik.name = "jendela klinik"; G.add(jendelaKlinik);
    const salib = new T3.Mesh(new T3.PlaneGeometry(1.4, 1.4), new T3.MeshBasicMaterial({ map: teksKanvas("+", "#7dffb0", 256, 256, { ukuran: 240, geser: 10 }), transparent: true, toneMapped: false })); salib.position.set(55, 14, -90.95); G.add(salib);
    NEON.push({ m: salib.material, pos: new V(46, 18, -100), kuat: 2.0, klinik: true });

    // ---------- PAPAN REKLAME (pos Garda) di gedung reklame ----------
    const reklame = new T3.Group(); reklame.name = "reklame"; reklame.position.set(-27, 36, -8); reklame.rotation.y = PI * 0.22; G.add(reklame);
    for (const x of [-3.5, 3.5]) kotak(0.25, 4.5, 0.25, mRangka, x, 0, -0.4, reklame);
    kotak(9, 0.15, 1.4, mRangka, 0, 4.4, 0, reklame);   // jalan servis (Garda berdiri di sini)
    const layar = new T3.Mesh(new T3.PlaneGeometry(9.5, 4.2), new T3.ShaderMaterial({ uniforms: { uT: matFasad.uniforms.uT, uK: { value: 1 } }, toneMapped: false,
      vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform float uT,uK;varying vec2 vU;void main(){vec2 u=vU;float g=sin(u.x*6.+uT*0.8)*0.5+0.5;vec3 a=vec3(0.35,0.05,0.5),b=vec3(0.05,0.35,0.55);vec3 c=mix(a,b,g*u.y+0.2);c+=vec3(0.5,0.1,0.6)*pow(1.-abs(u.y-0.5)*2.,6.)*0.4;float scan=0.85+0.15*sin(u.y*300.);gl_FragColor=vec4(c*scan*uK,1.);}" })); layar.position.set(0, 7.0, -0.56); reklame.add(layar);
    const bingkai = new T3.Mesh(new T3.BoxGeometry(9.9, 4.6, 0.25), mRangka); bingkai.position.set(0, 7.0, -0.72); reklame.add(bingkai);
    const pinggirLayar = new T3.Mesh(new T3.PlaneGeometry(9.5, 4.2), new T3.MeshBasicMaterial({ map: teksKanvas("NEO//CITY", "#ff3ec9", 1024, 452, { ukuran: 150, tepi: true }), transparent: true, toneMapped: false })); pinggirLayar.position.set(0, 7.0, -0.53); reklame.add(pinggirLayar);
    NEON.push({ m: pinggirLayar.material, pos: new V(-27, 36, -8), kuat: 1.8 }); const layarM = layar.material;

    // ---------- HUJAN: garis-garis tetes mengikuti kamera ----------
    const NH = 5200, posH = new Float32Array(NH * 6), seedH = []; for (let i = 0; i < NH; i++) seedH.push([rnd(), rnd(), rnd(), 0.6 + rnd() * 0.6]);
    const geoH = new T3.BufferGeometry(); geoH.setAttribute("position", new T3.BufferAttribute(posH, 3));
    const matH = new T3.LineBasicMaterial({ color: new T3.Color(0.55, 0.6, 0.75), transparent: true, opacity: 0.38, toneMapped: false, depthWrite: false });
    const hujan = new T3.LineSegments(geoH, matH); hujan.frustumCulled = false; hujan.name = "hujan"; G.add(hujan);
    const KOTAK_H = [36, 30, 36];

    // ---------- cahaya dasar malam ----------
    const hemi = new T3.HemisphereLight(new T3.Color(0.25, 0.3, 0.5), new T3.Color(0.08, 0.05, 0.1), 0.7); G.add(hemi);
    const bulan = new T3.DirectionalLight(new T3.Color(0.55, 0.62, 0.9), 0.9); bulan.position.set(-60, 120, 40); bulan.castShadow = true; bulan.shadow.mapSize.set(2048, 2048);
    Object.assign(bulan.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 300 }); bulan.shadow.bias = -0.0004; G.add(bulan); G.add(bulan.target);

    const titik = {
      hook: new V(0, 30.12, 6), pipa: new V(0, 30.62, -30), jurangA: new V(0, 30.62, -41.5), jurangB: new V(0, 29.12, -50), jembatanA: new V(0, JY, JZ0), jembatanB: new V(0, JY, JZ1),
      menara: menara.position.clone(), soket: soket.position.clone().add(new V(0, 1.16, 0)), klinik: new V(46, 18, -100), jendelaKlinik: jendelaKlinik.position.clone(), reklame: new V(-27, 40.55, -8).add(new V(0, 0, 0))
    };

    // ---------- update ----------
    const KT_REK = new V(-27, 36, -8);
    const _pp = new T3.Vector2(), _np = new T3.Vector2();
    function update(t, o) {
      o = o || {}; const cam = o.kamera;
      const U = matFasad.uniforms; if (cam) U.uKam.value.copy(cam.position); U.uT.value = t;
      const pd = o.padam || { pusat: [0, 0], r: -10 }, ny = o.nyala || { pusat: [0, 0], r: -10 };
      U.uPadamP.value.set(pd.pusat[0], pd.pusat[1]); U.uPadamR.value = pd.r; U.uNyalaP.value.set(ny.pusat[0], ny.pusat[1]); U.uNyalaR.value = ny.r;
      const hidupDi = (p) => { const dP = Math.hypot(p.x - pd.pusat[0], p.z - pd.pusat[1]), dN = Math.hypot(p.x - ny.pusat[0], p.z - ny.pusat[1]); return Math.max(dP > pd.r ? 1 : 0, dN < ny.r ? 1 : 0); };
      const kk = o.klinik == null ? 1 : o.klinik; for (const n of NEON) { const h = n.klinik ? kk : hidupDi(n.pos), k = n.kuat * h; if (n.dasar) n.m.color.copy(n.dasar).multiplyScalar(k + 0.02); else n.m.color.setScalar(k + 0.02); }
      for (const L of LAMPU_NEON) L.l.intensity = L.kuat * hidupDi(L.pos);
      for (const s of suar) s.visible = hidupDi(s.position) > 0 && Math.sin(t * 3 + s.position.x) > -0.2;
      layarM.uniforms.uK.value = hidupDi(KT_REK) ? 1 : 0.02;
      lampuMenara.material.color.setRGB(4 * (0.55 + 0.45 * Math.sin(t * 2.4)), 0.2, 0.12);
      const ck = o.cahayaKota != null ? o.cahayaKota : 1; langit.material.uniforms.uKota.value = ck;
      // kabel & soket
      matKabel.uniforms.uMaju.value = o.kabel || 0; matKabel.uniforms.uT.value = t;
      kubah.position.y = 1.15 + (o.soket || 0) * 0.9; kubah.material.opacity = 0.18;
      jendelaKlinik.material.color.setRGB(1.4 * (o.klinik == null ? 1 : o.klinik), 1.2 * (o.klinik == null ? 1 : o.klinik), 0.85 * (o.klinik == null ? 1 : o.klinik));
      // hujan
      const hj = o.hujan || {}, tau = hj.tau != null ? hj.tau : t, laju = hj.laju != null ? hj.laju : 1, c = cam ? cam.position : new V();
      const pj = 0.55 * laju + 0.04;   // panjang garis ~ kecepatan (membeku -> titik)
      for (let i = 0; i < NH; i++) { const s = seedH[i]; const x = c.x + (s[0] - 0.5) * KOTAK_H[0], z = c.z + (s[2] - 0.5) * KOTAK_H[2];
        const y = c.y + (((s[1] * KOTAK_H[1] - tau * 14 * s[3]) % KOTAK_H[1] + KOTAK_H[1]) % KOTAK_H[1]) - KOTAK_H[1] * 0.5;
        const j = i * 6; posH[j] = x; posH[j + 1] = y; posH[j + 2] = z; posH[j + 3] = x + 0.03; posH[j + 4] = y - pj; posH[j + 5] = z; }
      geoH.attributes.position.needsUpdate = true;
      if (hj.warna) matH.color.setRGB(hj.warna[0], hj.warna[1], hj.warna[2]); else matH.color.setRGB(0.55, 0.6, 0.75);
      matH.opacity = hj.opasitas != null ? hj.opasitas : 0.38;
      if (cam) { bulan.position.set(cam.position.x - 60, cam.position.y + 90, cam.position.z + 40); bulan.target.position.set(cam.position.x, cam.position.y - 30, cam.position.z - 10); bulan.target.updateMatrixWorld(); }
    }
    update(0);
    return { grup: G, update, jembatan, titik, atap: ATAP, IM, soket, kabel, menara, reklame, kacaKantor, hemi, bulan, neonPapan, lampuNeon };
  }
  window.SetKota = { buat };
})();
