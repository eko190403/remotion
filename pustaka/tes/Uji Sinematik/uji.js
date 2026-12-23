/* ==========================================================================
   UJI SINEMATIK — look-dev 9 detik (tanpa VO) untuk menilai kualitas sinematik baru (sinematik.js)
   Jalan kampung saat golden hour: sinar matahari menembus debu, lampu hias bokeh, warung warna-warni.
   Shot: 1 low-angle dolly mundur (28mm) -> 2 close-up 85mm rack focus -> 3 whip pan (motion blur)
         -> 4 Pak Darto kaget 50mm push-in -> 5 crane naik reveal (24mm).
   ========================================================================== */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, DUR = 9;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 0.9; R.physicallyCorrectLights = false;
  const scene = new T3.Scene(); scene.fog = new T3.Fog(new T3.Color(0.95, 0.62, 0.42), 60, 320);
  const camera = new T3.PerspectiveCamera(50, 9 / 16, 0.1, 3000);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  // ---------- langit golden hour (HDR: matahari > 1 -> bloom & god rays) ----------
  const sunDir = new V(0.22, 0.085, -1).normalize();
  const skyU = { sunDir: { value: sunDir } };
  const sky = new T3.Mesh(new T3.SphereGeometry(1500, 48, 24), new T3.ShaderMaterial({ uniforms: skyU, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 sunDir;varying vec3 d;void main(){float y=d.y;
      vec3 top=vec3(.16,.32,.72),mid=vec3(.95,.55,.42),hor=vec3(1.45,.78,.42);
      vec3 c=mix(hor,mid,smoothstep(0.,.12,y));c=mix(c,top,smoothstep(.1,.6,y));if(y<0.)c=mix(hor,vec3(.5,.32,.25),smoothstep(0.,-.2,y));
      float s=max(dot(d,sunDir),0.);c+=vec3(1.6,.9,.45)*pow(s,8.)*.9+vec3(2.,1.2,.6)*pow(s,64.)*1.5+vec3(40.,30.,18.)*smoothstep(.9994,.9997,s);
      gl_FragColor=vec4(c,1.);}` }));
  scene.add(sky);
  const hemi = new T3.HemisphereLight(new T3.Color(0.55, 0.62, 0.85), new T3.Color(0.55, 0.35, 0.22), 0.8); scene.add(hemi);
  const sun = new T3.DirectionalLight(new T3.Color(1.0, 0.68, 0.4), 3.1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 30, bottom: -30, near: 1, far: 400 });
  scene.add(sun, sun.target);
  const isi = new T3.DirectionalLight(new T3.Color(0.5, 0.6, 1.0), 0.35); isi.position.set(-20, 30, 40); scene.add(isi);   // pantulan langit dari arah kamera

  // ---------- tekstur prosedural ----------
  function kanvas(w, h, fn, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
  const noda = (c, w, h, n, warna, rmin, rmax, a) => { for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.3 + rnd() * 0.7); c.fillStyle = warna[i % warna.length]; c.beginPath(); c.arc(rnd() * w, rnd() * h, rmin + rnd() * (rmax - rmin), 0, P * 2); c.fill(); } c.globalAlpha = 1; };
  const aspalTx = kanvas(1024, 1024, (c, w, h) => { c.fillStyle = "#77706a"; c.fillRect(0, 0, w, h); noda(c, w, h, 9000, ["#4a4642", "#625c56", "#3e3a37", "#6e6760"], 0.6, 2.2, 0.8); noda(c, w, h, 40, ["#45413d", "#5e5852"], 20, 70, 0.25);
    c.strokeStyle = "rgba(30,28,26,.5)"; c.lineWidth = 1.5; for (let i = 0; i < 14; i++) { c.beginPath(); let x = rnd() * w, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, [2, 16]);
  const tanahTx = kanvas(512, 512, (c, w, h) => { c.fillStyle = "#9a7a58"; c.fillRect(0, 0, w, h); noda(c, w, h, 5000, ["#8a6a4a", "#a88a66", "#7a5e42", "#b49872"], 0.8, 3, 0.8); noda(c, w, h, 900, ["#6a8a3a", "#7a9a44", "#5a7a30"], 1, 4, 0.7); }, [6, 40]);
  const plesterTx = (dasar, gelap) => kanvas(512, 512, (c, w, h) => { c.fillStyle = dasar; c.fillRect(0, 0, w, h); noda(c, w, h, 2600, [gelap, "#ffffff"], 0.5, 2.5, 0.12); noda(c, w, h, 60, [gelap], 10, 50, 0.07);
    const g = c.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, "rgba(80,60,40,0)"); g.addColorStop(1, "rgba(80,60,40,.45)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }, [1, 1]);
  const gentengTx = kanvas(512, 512, (c, w, h) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) { const o = (y % 2) * 21; const v = 0.85 + rnd() * 0.3; c.fillStyle = `rgb(${190 * v | 0},${80 * v | 0},${48 * v | 0})`; c.fillRect(x * 43 + o - 21, y * 32, 41, 30); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x * 43 + o - 21, y * 32 + 26, 41, 4); } }, [3, 3]);
  const kayuTx = kanvas(256, 512, (c, w, h) => { c.fillStyle = "#7a4e2c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${40 + rnd() * 40},${20 + rnd() * 20},10,.35)`; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const x = rnd() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 8, h / 3, x - 8, h * 0.66, x + 4, h); c.stroke(); } });
  const garisTx = (a, b) => kanvas(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * 32, 0, 32, h); } }, [3, 1]);

  const std = (o) => new T3.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o));
  const mk = (g, m, x, y, z, par, bayang) => { const o = new T3.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = bayang !== false; o.receiveShadow = true; (par || scene).add(o); return o; };
  const grup = (par, x, y, z) => { const g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); (par || scene).add(g); return g; };
  const emisi = (r, g, b) => new T3.MeshBasicMaterial({ color: new T3.Color(r, g, b) });

  // ---------- tanah & jalan ----------
  mk(new T3.PlaneGeometry(60, 400), std({ map: tanahTx, roughness: 0.95 }), 0, 0, -120, scene, false).rotation.x = -P / 2;
  const jalan = mk(new T3.PlaneGeometry(7, 400), std({ map: aspalTx, roughness: 0.78, color: 0xffffff }), 0, 0.01, -120, scene, false); jalan.rotation.x = -P / 2;
  [-3.6, 3.6].forEach((x) => mk(new T3.BoxGeometry(0.35, 0.18, 400), std({ color: 0xbdb3a4, roughness: 0.9 }), x, 0.09, -120, scene, false));   // trotoar/kanstin
  // genangan kecil (pantulan langit)
  [[-1.2, -14, 1.6, 0.8], [1.6, -30, 2.2, 1.0], [-0.6, 4, 1.2, 0.6]].forEach(([x, z, sx, sz]) => { const g = mk(new T3.CircleGeometry(1, 32), std({ color: 0x3a3632, roughness: 0.04, metalness: 0.0, envMapIntensity: 1.6 }), x, 0.02, z, scene, false); g.rotation.x = -P / 2; g.scale.set(sx, sz, 1); });

  // ---------- rumah berderet ----------
  const WARNA = [["#f6d38a", "#b48a40"], ["#9fdcc6", "#4a8a74"], ["#f4b49a", "#a8644a"], ["#a9cdf0", "#4a74a0"], ["#f3e7c8", "#a89a70"], ["#f7a8b8", "#a85a6a"]];
  const plTx = WARNA.map(([a, b]) => plesterTx(a, b));
  const kaca = std({ color: 0x1a2a3a, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.4 });
  const jendelaNyala = emisi(2.4, 1.45, 0.62);
  const kusen = std({ color: 0xf4efe6, roughness: 0.6 });
  function atap(par, w, d, h, x, y, z) {
    const s = new T3.Shape(); s.moveTo(-w / 2 - 0.6, 0); s.lineTo(0, h); s.lineTo(w / 2 + 0.6, 0); s.lineTo(w / 2 + 0.6, -0.18); s.lineTo(0, h - 0.2); s.lineTo(-w / 2 - 0.6, -0.18);
    const g = new T3.ExtrudeGeometry(s, { depth: d + 1.2, bevelEnabled: false }); g.translate(0, 0, -(d + 1.2) / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.35, uv.getY(i) * 0.35);
    return mk(g, std({ map: gentengTx, roughness: 0.7 }), x, y, z, par);
  }
  function rumah(x, z, sisi, i) {
    const w = 6.5 + rnd() * 2, d = 7, h = 4.8 + rnd() * 1.4, g = grup(scene, x, 0, z); g.rotation.y = sisi > 0 ? -P / 2 : P / 2;   // depan rumah menghadap jalan
    const wi = i % WARNA.length;
    mk(new T3.BoxGeometry(w, h, d), std({ map: plTx[wi] }), 0, h / 2, 0, g);
    mk(new T3.BoxGeometry(w + 0.1, 0.5, d + 0.1), std({ color: WARNA[wi][1], roughness: 0.9 }), 0, 0.25, 0, g);   // pondasi
    const a = atap(g, w, d, 2.2 + rnd() * 0.6, 0, h, 0); a.rotation.y = P / 2;
    // pintu
    mk(new T3.BoxGeometry(1.25, 2.6, 0.12), std({ map: kayuTx, roughness: 0.55 }), -w * 0.18, 1.3 + 0.45, d / 2 + 0.03, g);
    mk(new T3.BoxGeometry(1.5, 2.85, 0.08), kusen, -w * 0.18, 1.42 + 0.45, d / 2 + 0.01, g);
    // jendela (sebagian menyala hangat)
    [w * 0.22].forEach((jx) => { mk(new T3.BoxGeometry(1.7, 1.5, 0.08), kusen, jx, 2.7, d / 2 + 0.01, g); const nyala = (i * 7 + 3) % 3 === 0; mk(new T3.BoxGeometry(1.45, 1.25, 0.06), nyala ? jendelaNyala : kaca, jx, 2.7, d / 2 + 0.04, g, false);
      mk(new T3.BoxGeometry(0.06, 1.25, 0.1), kusen, jx, 2.7, d / 2 + 0.07, g, false); mk(new T3.BoxGeometry(1.9, 0.12, 0.3), kusen, jx, 1.95, d / 2 + 0.12, g); });
    // teras: kanopi seng + tiang
    const kan = mk(new T3.BoxGeometry(w * 0.9, 0.08, 1.8), std({ color: [0x3a8ac8, 0x2aa86a, 0xd8503a][i % 3], roughness: 0.45, metalness: 0.3 }), 0, 3.85, d / 2 + 0.9, g); kan.rotation.x = 0.12;
    [-w * 0.42, w * 0.42].forEach((tx) => mk(new T3.CylinderGeometry(0.06, 0.06, 3.8, 8), std({ color: 0xe8e2d6, roughness: 0.5, metalness: 0.4 }), tx, 1.9, d / 2 + 1.7, g));
    // pot tanaman
    for (let k = 0; k < 2; k++) { const px = w * (0.05 + k * 0.12), pz = d / 2 + 0.6; mk(new T3.CylinderGeometry(0.28, 0.2, 0.5, 12), std({ color: 0xb8643a, roughness: 0.8 }), px, 0.25, pz, g);
      [[0, 0.75, 0, 0.42], [0.18, 0.95, 0.05, 0.3], [-0.15, 0.9, -0.05, 0.32]].forEach(([a2, b, c2, r]) => mk(new T3.IcosahedronGeometry(r, 1), std({ color: [0x3a8a3a, 0x4a9a3a, 0x2f7a34][k], roughness: 0.75, flatShading: true }), px + a2, b, pz + c2, g)); }
    return g;
  }
  for (let i = 0; i < 14; i++) { rumah(-9.8, 8 - i * 10.5, -1, i); rumah(9.8, 3 - i * 10.5, 1, i + 3); }

  // ---------- warung Pak Darto (kanan, dekat kamera) ----------
  const WR = grup(scene, 5.0, 0, -3.5); WR.rotation.y = -P / 2;
  mk(new T3.BoxGeometry(3.6, 1.1, 1.0), std({ map: kayuTx, roughness: 0.6 }), 0, 0.55, 0.6, WR);                 // meja depan
  mk(new T3.BoxGeometry(3.8, 0.08, 1.15), std({ color: 0xe8e0d0, roughness: 0.35 }), 0, 1.14, 0.6, WR);
  [-1.85, 1.85].forEach((x) => mk(new T3.BoxGeometry(0.14, 3.8, 0.14), std({ map: kayuTx }), x, 1.7, 1.15, WR));
  const tenda = mk(new T3.BoxGeometry(4.4, 0.06, 2.2), std({ map: garisTx("#e83a3a", "#f8f4ec"), roughness: 0.8, side: T3.DoubleSide }), 0, 3.85, 1.0, WR); tenda.rotation.x = 0.18;
  for (let k = 0; k < 9; k++) mk(new T3.ConeGeometry(0.24, 0.3, 3), std({ color: k % 2 ? 0xe83a3a : 0xf8f4ec, roughness: 0.8 }), -2.0 + k * 0.5, 3.5, 2.1, WR, false).rotation.x = P;
  // rak & produk warna-warni + renceng sachet bergantung
  for (let r = 0; r < 3; r++) { mk(new T3.BoxGeometry(3.3, 0.06, 0.6), std({ color: 0xd8c8a8 }), 0, 1.5 + r * 0.55, -0.3, WR);
    for (let k = 0; k < 10; k++) mk(new T3.BoxGeometry(0.22, 0.32 + rnd() * 0.12, 0.26), std({ color: new T3.Color().setHSL(rnd(), 0.75, 0.55), roughness: 0.4 }), -1.45 + k * 0.32, 1.72 + r * 0.55, -0.3, WR); }
  const renceng = [];
  for (const k of [0, 1, 5, 6]) { const s = grup(WR, -1.5 + k * 0.5, 3.6, 1.55); renceng.push(s); const hue = [0.0, 0.12, 0.33, 0.58, 0.8, 0.08, 0.5][k];
    for (let j = 0; j < 5; j++) mk(new T3.BoxGeometry(0.28, 0.26, 0.02), std({ color: new T3.Color().setHSL(hue, 0.85, 0.55), roughness: 0.25, metalness: 0.2 }), 0, -0.18 - j * 0.28, 0, s, false); }
  const lampuW = mk(new T3.SphereGeometry(0.13, 16, 12), emisi(9, 6.5, 3.2), -1.4, 3.45, 0.9, WR, false);
  const lampW = new T3.PointLight(new T3.Color(1, 0.72, 0.42), 1.6, 7, 2); lampuW.add(lampW);

  // ---------- tiang listrik + kabel melengkung + lampu hias melintang jalan ----------
  const kabelMat = std({ color: 0x151515, roughness: 0.6 });
  const tiang = []; for (let i = 0; i < 9; i++) { const z = 6 - i * 16; [-4.6, 4.6].forEach((x) => { mk(new T3.CylinderGeometry(0.12, 0.16, 8.5, 10), std({ color: 0x8a8478, roughness: 0.7 }), x, 4.25, z); mk(new T3.BoxGeometry(1.6, 0.1, 0.1), std({ color: 0x6a645a }), x, 7.9, z); }); tiang.push(z); }
  const lengkung = (a, b, sag, n) => { const pts = []; for (let i = 0; i <= n; i++) { const k = i / n; pts.push(new V().lerpVectors(a, b, k).add(new V(0, -sag * 4 * k * (1 - k), 0))); } return pts; };
  const kabel = (a, b, sag, r) => mk(new T3.TubeGeometry(new T3.CatmullRomCurve3(lengkung(a, b, sag, 20)), 40, r || 0.025, 5), kabelMat, 0, 0, 0, scene, false);
  for (let i = 0; i < tiang.length - 1; i++) [-4.6, 4.6].forEach((x) => [-0.6, 0.6].forEach((o) => kabel(new V(x + o, 7.9, tiang[i]), new V(x + o, 7.9, tiang[i + 1]), 0.7)));
  const WARNA_LAMPU = [[6, 1.2, 0.8], [6, 4.2, 1], [1.2, 5, 1.6], [1.2, 2.6, 6], [5, 1.4, 5]];
  for (let i = 0; i < 6; i++) { const z = -2 - i * 8, a = new V(-9.0, 5.6, z + 2), b = new V(9.0, 5.6, z - 2); kabel(a, b, 1.1, 0.012);
    lengkung(a, b, 1.1, 22).forEach((p, j) => { if (j === 0 || j === 22) return; const c = WARNA_LAMPU[(j + i) % 5]; mk(new T3.SphereGeometry(0.07, 10, 8), emisi(...c), p.x, p.y - 0.09, p.z, scene, false); }); }

  // ---------- latar jauh: pepohonan & bukit siluet (matahari tenggelam di baliknya) ----------
  for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 120, z = -160 - rnd() * 60, s = 3 + rnd() * 5; mk(new T3.IcosahedronGeometry(s, 1), std({ color: 0x2a4a2a, roughness: 1, flatShading: true }), x, s * 0.8, z, scene, false); }
  for (let i = 0; i < 18; i++) { const x = (rnd() - 0.5) * 70, z = -12 - i * 9; const kel = grup(scene, x < 0 ? -16 - rnd() * 6 : 16 + rnd() * 6, 0, z);
    mk(new T3.CylinderGeometry(0.18, 0.3, 9, 7), std({ color: 0x7a6a4a }), 0, 4.5, 0, kel); for (let k = 0; k < 7; k++) { const d = mk(new T3.ConeGeometry(0.5, 4, 4), std({ color: 0x3a8a3a, roughness: 0.8 }), 0, 9, 0, kel); d.rotation.set(0, k * 0.9, P / 2.3); d.position.add(new V(Math.cos(k * 0.9) * 1.6, -0.3, Math.sin(k * 0.9) * 1.6)); } }
  const awan = [[-60, 70, -500, 40], [40, 95, -560, 55], [120, 60, -520, 35], [-130, 85, -540, 45]].map(([x, y, z, s]) => { const g = grup(scene, x, y, z);
    [[0, 0, 1], [0.9, -0.15, 0.75], [-0.9, -0.1, 0.8], [0.3, 0.4, 0.7]].forEach(([a, b, r]) => { const m = mk(new T3.SphereGeometry(s * r, 16, 10), new T3.MeshBasicMaterial({ color: new T3.Color(1.5, 0.85, 0.75), fog: false }), a * s, b * s, 0, g, false); m.scale.y = 0.45; m.receiveShadow = false; }); return g; });

  // ---------- atmosfer ----------
  const debu = Sinematik.debu(scene, new V(0, 0, -6), [14, 7, 26], 500, 0xffcf90);

  // ---------- tokoh ----------
  const K3 = window.Karakter3D, SK = 1.35;
  const joni = K3({ outfit: "joni", scale: SK }), darto = K3({ outfit: "pak_darto", scale: SK });
  scene.add(joni.obj, darto.obj);
  [joni, darto].forEach((c) => c.obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }));
  const jz = (t) => -9.5 + Math.min(t, 4.4) * 0.95;   // Joni berjalan ke arah kamera, berhenti saat melihat warung
  const muka = (c) => { c.obj.updateMatrixWorld(true); return c.obj.localToWorld(new V(0, 2.95 / SK, 0)); };

  // ---------- sinematik ----------
  const S = Sinematik(R, scene, camera, { bloom: 0.28, ambang: 1.6, lutut: 0.5, ghost: 0.06, sinar: 1, sinarPos: sunDir.clone().multiplyScalar(1400), sinarKuat: 0.32, ao: 1, aoRadius: 0.6, kontras: 1.06, saturasi: 1.12, suhu: 0.03, vignette: 0.34, grain: 0.03, cocMaks: 20 });
  S.envDariLangit(sky);

  const fJ = (t) => camera.position.distanceTo(muka(joni)), fD = (t) => camera.position.distanceTo(muka(darto));
  const SHOT = [
    { t0: 0, t1: 2.4, dari: [[-0.2, 0.55, -3.6], [-0.6, 2.2, -9.5]], ke: [[-0.35, 0.75, -1.6], [-0.5, 2.5, -7.2]], mm: [24, 26], ease: "halus", genggam: 0.4, fokus: fJ, bukaan: 9 },
    { t0: 2.4, t1: 4.2, dari: [[1.9, 2.8, -1.4], [-0.5, 2.6, -7.3]], ke: [[1.6, 2.85, -0.9], [-0.5, 2.7, -6.0]], mm: 65, ease: "halus", genggam: 0.9, bukaan: 22,
      fokus: (t, k) => { const fj = fJ(t); return t < 2.95 ? 45 : fj + (45 - fj) * (1 - ss(2.95, 3.45, t)); } },
    { t0: 4.2, t1: 4.72, dari: [[-2.2, 3.1, -2.2], [-0.5, 2.6, -6.5]], ke: [[-2.0, 3.0, -2.3], [5.0, 2.5, -3.5]], mm: [35, 40], ease: "ekspo", genggam: 0.5, fokus: fD, bukaan: 12 },
    { t0: 4.72, t1: 6.1, dari: [[-0.4, 2.6, -1.4], [4.7, 2.6, -3.5]], ke: [[0.4, 2.7, -2.2], [4.7, 2.7, -3.5]], mm: [45, 55], ease: "keluar", genggam: 0.7, fokus: fD, bukaan: 16 },
    { t0: 6.1, t1: 9.0, dari: [[0.5, 1.6, 4.5], [0, 2.8, -12]], ke: [[3.0, 16, 13], [0, 1.5, -30]], mm: [28, 22], ease: "sinema", genggam: 0.25, fokus: (t) => camera.position.distanceTo(new V(0, 2, -6)), bukaan: 5 },
  ];

  function update(t) {
    t = cl(t, 0, DUR);
    // Joni berjalan lalu berhenti, menoleh ke warung
    const jalan = t < 4.4; joni.obj.position.set(-0.5, 0, jz(t)); joni.obj.rotation.y = -ss(3.6, 4.4, t) * 0.75;
    joni.set({ m: jalan ? "jalan" : "napas", e: t < 3.3 ? "santai" : t < 4.6 ? "curiga" : "kaget", p: t < 4.4 ? "idle" : "garuk_kepala" });
    // Pak Darto di balik warung: menghitung uang, lalu kaget melihat Joni
    darto.obj.position.set(4.7, 0, -3.5); darto.obj.rotation.y = -P / 2 + ss(4.6, 5.0, t) * 0.25;
    darto.set({ m: t > 4.9 && t < 5.3 ? "lompat" : "napas", e: t < 4.85 ? "santai" : t < 5.4 ? "syok" : "kaget", p: t < 4.85 ? "pegang_benda" : "angkat_tangan" });
    joni.update(t, 1 / 30); darto.update(t, 1 / 30);
    renceng.forEach((s, i) => { s.rotation.z = Math.sin(t * 1.6 + i) * 0.06; s.rotation.x = Math.sin(t * 1.1 + i * 2) * 0.05; });
    awan.forEach((a, i) => (a.position.x += 0));
    debu.material.uniforms.t.value = t;
    sun.position.copy(sunDir).multiplyScalar(120).add(new V(0, 0, -6)); sun.target.position.set(0, 0, -6);
    const sh = Sinematik.pasangShot(camera, SHOT, t, S);
    // kejutan kecil di shot 4: guncang saat Darto kaget
    if (t > 4.9 && t < 5.4) { const k = Math.exp(-(t - 4.9) * 9); camera.rotateZ(Math.sin(t * 70) * 0.02 * k); camera.translateY(Math.sin(t * 55) * 0.05 * k); }
    S.set({ kilat: 0 });
    return sh;
  }

  // ================= PEMUTAR (jam sendiri; rekam.js memanggil update(t)) =================
  const tombol = document.getElementById("play"), seek = document.getElementById("seek"), waktu = document.getElementById("time");
  let main = false, t0 = 0, tNow = 0;
  tombol.onclick = () => { main = !main; t0 = performance.now() / 1000 - tNow; tombol.textContent = main ? "❚❚ Jeda" : "▶ Putar"; };
  seek.oninput = () => { tNow = Number(seek.value); t0 = performance.now() / 1000 - tNow; };
  addEventListener("keydown", (e) => { if (e.key === "h" || e.key === "H") document.getElementById("ui").style.display = "none"; });
  let tLuar = null;
  function loop() {
    requestAnimationFrame(loop);
    if (tLuar != null) tNow = tLuar; else if (main) { tNow = performance.now() / 1000 - t0; if (tNow > DUR) { tNow = 0; t0 = performance.now() / 1000; } }
    update(tNow); S.render(tNow);
    if (!seek.matches(":active")) seek.value = tNow.toFixed(2);
    waktu.textContent = tNow.toFixed(1) + " dtk";
  }
  update(0); requestAnimationFrame(loop);
  window.UjiAnimation = Object.freeze({ durasi: DUR, update: (t) => { tLuar = t; update(t); }, render: (t) => { tLuar = t; update(t); S.render(t); }, S });
})();
