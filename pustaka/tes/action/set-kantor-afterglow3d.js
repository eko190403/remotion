// ==========================================================================
// SET KANTOR AFTERGLOW 3D — lantai atas gedung menara (0:39–0:52). Pasang setelah set-kota-afterglow3d.js.
//   const KN = SetKantor.buat(scene, KT)        // KT = hasil SetKota.buat (kantor menempel di fasad gedung menara)
//   KN.update(t, { kamera, kapsul: Vector3, cahaya: 0..1, retak: 0..1, getar: 0..1, ungu: 0..1, angkat: 0..1, dorong: 0..1, dalam: true })
//     kapsul : posisi inti kapsul (sumber cahaya emas + proyeksi jaring retakan ke dinding/langit-langit)
//     cahaya : kekuatan cahaya kapsul; retak: ketebalan/kejelasan jaring retakan; getar: guncang proyeksi tiap denyut tersendat
//     ungu   : pendar ungu merayap naik di luar jendela (Garda memanjat). angkat/dorong: pecahan kaca & kertas melayang lalu terdorong keluar jendela
//     dalam  : redupkan bulan/langit set kota (kamera di dalam ruangan)
//   KN.titik.{ masuk, kapsulLantai, sarungTangan, jendela, lubang }
// Ruangan: x -12..12, z -105..-87 (jendela di z=-87 menghadap jembatan), lantai y=29, plafon y=32.6.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, PI = Math.PI;
  const lin = (h) => new T3.Color(h).convertSRGBToLinear();
  const X0 = -12, X1 = 12, Z0 = -105, Z1 = -87, Y0 = 29, Y1 = 32.6;

  // permukaan ruangan: diterangi kapsul + proyeksi jaring retakan (voronoi 3D arah dari kapsul) + cahaya jendela
  const RUANG_V = "varying vec3 vW;varying vec3 vN;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}";
  const RUANG_F = `
    uniform vec3 uWarna, uKap, uKam; uniform float uKapI, uRetak, uGetar, uUngu, uBulan, uKilap, uPola, uT;
    varying vec3 vW; varying vec3 vN; varying vec2 vU;
    vec3 h33(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
    float tepiVoronoi(vec3 x){ vec3 p=floor(x), f=fract(x); float d1=8., d2=8.;
      for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec3 b=vec3(float(i),float(j),float(k)); vec3 r=b+h33(p+b)-f; float d=dot(r,r); if(d<d1){d2=d1;d1=d;} else if(d<d2){d2=d;} }
      return sqrt(d2)-sqrt(d1); }
    void main(){
      vec3 n=normalize(vN); vec3 L=uKap-vW; float d=length(L); vec3 l=L/d; float nd=max(dot(n,l),0.);
      float att=uKapI/(1.0+d*d*0.35);
      vec3 base=uWarna;
      // pola lantai (keramik) / plafon (panel) lewat uv
      if(uPola>0.5){ vec2 g=fract(vU*vec2(12.,9.)); base*=0.85+0.15*step(0.03,min(g.x,g.y)); }
      vec3 emas=vec3(1.0,0.66,0.28);
      vec3 c=base*(0.012+emas*nd*att*0.9);
      // jaring retakan: arah dari kapsul, sedikit bergetar
      vec3 dir=-l; dir+=uGetar*0.018*vec3(sin(uT*53.),sin(uT*41.+1.),cos(uT*47.));
      float e=tepiVoronoi(normalize(dir)*4.2+vec3(3.1,7.7,1.3));
      float e2=tepiVoronoi(normalize(dir)*11.0+vec3(9.,2.,5.));
      float garis=(1.0-smoothstep(0.0,0.035,e))+0.45*(1.0-smoothstep(0.0,0.03,e2));
      float sel=0.12*(1.0-smoothstep(0.0,0.5,e));     // isi sel sedikit terang: kesan cahaya terpecah
      c+=vec3(1.7,1.1,0.4)*(garis+sel)*uRetak*att*smoothstep(0.06,0.4,nd)*1.3;
      // kilap lantai basah: sorot kapsul
      vec3 v=normalize(uKam-vW); c+=emas*pow(max(dot(n,normalize(l+v)),0.),60.)*att*uKilap*2.0;
      // cahaya dingin kota dari jendela (z=-87), memudar ke dalam
      float jw=max(0.0,-87.0-vW.z); float masuk=exp(-jw*0.22);
      c+=base*vec3(0.18,0.24,0.42)*uBulan*masuk*(0.4+0.6*max(n.z,0.)+0.3*max(n.y,0.));
      // pendar ungu dari bawah jendela (Garda memanjat): menyapu plafon & dinding dekat jendela
      c+=vec3(0.55,0.15,1.0)*uUngu*exp(-jw*0.28)*(0.5+0.5*max(-n.y,0.)+0.4*max(n.z,0.))*(0.8+0.2*sin(uT*9.))*0.25;
      gl_FragColor=vec4(c,1.);
    }`;

  function acak(seed) { let s = seed || 5; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  function buat(scene, KT, opt) {
    opt = opt || {}; const rnd = acak(opt.seed || 23), G = new T3.Group(); G.name = "kantor afterglow"; scene.add(G);
    const SAMA = { uKap: { value: new V(0, Y0 + 0.1, -94) }, uKam: { value: new V() }, uKapI: { value: 1 }, uRetak: { value: 0 }, uGetar: { value: 0 }, uUngu: { value: 0 }, uBulan: { value: 1 }, uT: { value: 0 } };
    const matRuang = (warna, kilap, pola) => new T3.ShaderMaterial({ vertexShader: RUANG_V, fragmentShader: RUANG_F, side: T3.DoubleSide,
      uniforms: Object.assign({}, SAMA, { uWarna: { value: lin(warna) }, uKilap: { value: kilap || 0 }, uPola: { value: pola || 0 } }) });
    const W = X1 - X0, D = Z1 - Z0, H = Y1 - Y0, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;
    const bidang = (w, h, m, pos, rx, ry) => { const p = new T3.Mesh(new T3.PlaneGeometry(w, h), m); p.position.copy(pos); p.rotation.set(rx || 0, ry || 0, 0); p.receiveShadow = true; G.add(p); return p; };
    // cangkang ruangan
    bidang(W, D, matRuang("#55565e", 0.9, 1), new V(CX, Y0 + 0.005, CZ), -PI / 2);                 // lantai keramik mengkilap
    bidang(W, D, matRuang("#8a8c94", 0, 1), new V(CX, Y1, CZ), PI / 2);                             // plafon panel
    bidang(W, H, matRuang("#6e6a66"), new V(CX, Y0 + H / 2, Z0), 0);                               // dinding belakang
    bidang(D, H, matRuang("#6e6a66"), new V(X0, Y0 + H / 2, CZ), 0, PI / 2);                       // dinding kiri
    bidang(D, H, matRuang("#6e6a66"), new V(X1, Y0 + H / 2, CZ), 0, -PI / 2);                      // dinding kanan
    // dinding jendela: ambang bawah & atas di z = -87
    bidang(W, 0.5, matRuang("#4a4a50"), new V(CX, Y0 + 0.25, Z1 - 0.02), 0, PI);
    bidang(W, 0.3, matRuang("#4a4a50"), new V(CX, Y1 - 0.15, Z1 - 0.02), 0, PI);

    // ---------- lubang di fasad gedung (agar kantor terlihat dari luar) + kaca jendela ----------
    const U = KT.IM.material.uniforms;
    if (!U.uLubangA) {
      U.uLubangA = { value: new V(X0, Y0, Z1 - 0.5) }; U.uLubangB = { value: new V(X1, Y1, Z1 + 0.5) };
      KT.IM.material.fragmentShader = KT.IM.material.fragmentShader.replace("void main(){", "uniform vec3 uLubangA; uniform vec3 uLubangB;\n    void main(){\n      if(all(greaterThan(vW,uLubangA))&&all(lessThan(vW,uLubangB))) discard;");
      KT.IM.material.needsUpdate = true;
    }
    KT.kacaKantor.visible = false;
    const mKaca = new T3.MeshStandardMaterial({ color: lin("#a8d4ff"), roughness: 0.03, metalness: 0.4, transparent: true, opacity: 0.16, side: T3.DoubleSide, depthWrite: false });
    const mBingkai = new T3.MeshStandardMaterial({ color: lin("#24262c"), roughness: 0.35, metalness: 0.8 });
    const NP = 6, LP = W / NP, YK0 = Y0 + 0.5, YK1 = Y1 - 0.3, HK = YK1 - YK0;
    for (let i = 0; i <= NP; i++) { const b = new T3.Mesh(new T3.BoxGeometry(0.1, HK, 0.12), mBingkai); b.position.set(X0 + i * LP, YK0 + HK / 2, Z1); G.add(b); }
    for (const y of [YK0, YK1]) { const b = new T3.Mesh(new T3.BoxGeometry(W, 0.1, 0.14), mBingkai); b.position.set(CX, y, Z1); G.add(b); }
    // panel kaca utuh kecuali 2 panel tengah (tempat Sena menembus): sisa kaca bergerigi di tepinya
    for (let i = 0; i < NP; i++) {
      const x0 = X0 + i * LP, xc = x0 + LP / 2;
      if (i === 2 || i === 3) {
        const sisi = [[x0, YK0, 1, 0], [x0 + LP, YK0, -1, 0], [x0, YK1, 1, 1], [x0 + LP, YK1, -1, 1]];
        const s = new T3.Shape(); const geos = [];
        for (let k = 0; k < 9; k++) {   // gerigi sepanjang bingkai: segitiga runcing menjorok ke tengah
          const tepi = k % 3, f = rnd();
          let a, b, c;
          if (tepi === 0) { const y = YK0 + f * HK, hh = 0.25 + rnd() * 0.5; a = [x0, y]; b = [x0, y + hh]; c = [x0 + 0.2 + rnd() * 0.6, y + hh * rnd()]; }
          else if (tepi === 1) { const y = YK0 + f * HK, hh = 0.25 + rnd() * 0.5; a = [x0 + LP, y]; b = [x0 + LP, y + hh]; c = [x0 + LP - 0.2 - rnd() * 0.6, y + hh * rnd()]; }
          else { const x = x0 + f * (LP - 0.5), ww = 0.3 + rnd() * 0.4, atas = rnd() < 0.5; const y = atas ? YK1 : YK0; a = [x, y]; b = [x + ww, y]; c = [x + ww * rnd(), y + (atas ? -1 : 1) * (0.25 + rnd() * 0.7)]; }
          const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute([a[0], a[1], 0, b[0], b[1], 0, c[0], c[1], 0], 3)); g.computeVertexNormals(); geos.push(g);
          const m = new T3.Mesh(g, mKaca); m.position.z = Z1; G.add(m);
        }
      } else { const p = new T3.Mesh(new T3.PlaneGeometry(LP - 0.1, HK - 0.1), mKaca); p.position.set(xc, YK0 + HK / 2, Z1); G.add(p); }
    }

    // ---------- isi kantor ----------
    const mMeja = new T3.MeshStandardMaterial({ color: lin("#3b3530"), roughness: 0.55 });
    const mKaki = new T3.MeshStandardMaterial({ color: lin("#2a2b30"), roughness: 0.4, metalness: 0.7 });
    const mLayar = new T3.MeshStandardMaterial({ color: lin("#08090c"), roughness: 0.08, metalness: 0.5 });
    const mKain = new T3.MeshStandardMaterial({ color: lin("#2d3340"), roughness: 0.9 });
    const mSekat = new T3.MeshStandardMaterial({ color: lin("#4b5260"), roughness: 0.85 });
    const mLemari = new T3.MeshStandardMaterial({ color: lin("#5a5d64"), roughness: 0.45, metalness: 0.5 });
    const mKertas = new T3.MeshStandardMaterial({ color: lin("#d8d4c8"), roughness: 0.9, side: T3.DoubleSide });
    const kotak = (w, h, d, m, x, y, z, par, ry) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); if (ry) o.rotation.y = ry; o.castShadow = o.receiveShadow = true; (par || G).add(o); return o; };
    function meja(x, z, ry, berantakan) {
      const g = new T3.Group(); g.position.set(x, Y0, z); g.rotation.y = ry || 0; G.add(g);
      kotak(1.6, 0.04, 0.8, mMeja, 0, 0.72, 0, g);
      for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) kotak(0.05, 0.72, 0.05, mKaki, dx, 0, dz, g);
      const mon = new T3.Group(); mon.position.set(0, 0.76, -0.22); g.add(mon);
      if (berantakan) { mon.rotation.set(-1.3, 0.4, 0); mon.position.set(0.3, 0.78, 0.05); }
      kotak(0.62, 0.38, 0.03, mLayar, 0, 0.12, 0, mon); kotak(0.04, 0.14, 0.04, mKaki, 0, 0, 0.03, mon); kotak(0.22, 0.015, 0.16, mKaki, 0, 0, 0.03, mon);
      kotak(0.42, 0.02, 0.14, mKaki, -0.05, 0.76, 0.12, g);   // papan ketik
      // sekat bilik
      kotak(1.7, 1.25, 0.05, mSekat, 0, 0, -0.45, g);
      return g;
    }
    function kursi(x, z, ry, rebah) {
      const g = new T3.Group(); g.position.set(x, Y0, z); g.rotation.y = ry || 0; G.add(g);
      const atas = new T3.Group(); g.add(atas);
      kotak(0.5, 0.08, 0.48, mKain, 0, 0.44, 0, atas); kotak(0.48, 0.55, 0.06, mKain, 0, 0.52, 0.24, atas);
      kotak(0.05, 0.4, 0.05, mKaki, 0, 0.04, 0, atas);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const k = kotak(0.3, 0.03, 0.04, mKaki, Math.cos(a) * 0.15, 0.02, Math.sin(a) * 0.15, atas); k.rotation.y = -a; }
      if (rebah) { atas.rotation.x = PI / 2 - 0.05; atas.position.set(0, 0.25, -0.1); }
      return g;
    }
    // dua baris bilik di kiri & kanan lorong tengah (lorong x -2..2 dari jendela pecah ke dalam)
    for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) {
      const z = -91.5 - r * 4.2;
      for (let c = 0; c < 2; c++) {
        const x = sx * (4 + c * 3.4), dekat = r === 0;
        meja(x, z, 0, dekat && rnd() < 0.7); kursi(x + (rnd() - 0.5) * 0.3, z + 0.65, PI + (rnd() - 0.5) * 0.8, dekat && c === 0);
      }
    }
    // lemari arsip & tiang
    for (const z of [-99, -101]) kotak(0.5, 1.3, 0.62, mLemari, X1 - 0.4, Y0, z);
    for (const z of [-99, -101]) kotak(0.5, 1.3, 0.62, mLemari, X0 + 0.4, Y0, z);
    for (const [x, z] of [[-2.6, -96], [2.6, -96], [-2.6, -103], [2.6, -103]]) kotak(0.6, H, 0.6, mSekat, x, Y0, z);
    // dispenser air (LED merah cadangan) & papan tulis
    kotak(0.35, 1.05, 0.35, mLemari, X0 + 0.5, Y0, -95); const galon = new T3.Mesh(new T3.CylinderGeometry(0.15, 0.15, 0.4, 16), new T3.MeshStandardMaterial({ color: lin("#7fb8e6"), roughness: 0.05, transparent: true, opacity: 0.45 })); galon.position.set(X0 + 0.5, Y0 + 1.25, -95); G.add(galon);
    const led = new T3.Mesh(new T3.SphereGeometry(0.015, 8, 6), new T3.MeshBasicMaterial({ color: new T3.Color(3, 0.1, 0.05), toneMapped: false })); led.position.set(X0 + 0.69, Y0 + 0.85, -95); G.add(led);
    kotak(3.2, 1.2, 0.04, new T3.MeshStandardMaterial({ color: lin("#c9ccd0"), roughness: 0.2 }), 0, Y0 + 1.0, Z0 + 0.04);
    // lampu plafon (mati): panel
    for (let x = -8; x <= 8; x += 4) for (let z = -90; z >= -103; z -= 4.3) kotak(1.2, 0.03, 0.6, new T3.MeshStandardMaterial({ color: lin("#9a9ca2"), roughness: 0.3, emissive: lin("#05070a") }), x, Y1 - 0.04, z);
    // tanda KELUAR darurat (baterai cadangan: tetap menyala)
    const ck = document.createElement("canvas"); ck.width = 256; ck.height = 96; const cx = ck.getContext("2d"); cx.fillStyle = "#0c3a1c"; cx.fillRect(0, 0, 256, 96); cx.font = "900 54px Arial Black, Arial"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillStyle = "#7dffaa"; cx.fillText("KELUAR", 128, 50);
    const tk = new T3.CanvasTexture(ck); tk.encoding = T3.sRGBEncoding;
    const keluar = new T3.Mesh(new T3.PlaneGeometry(0.6, 0.22), new T3.MeshBasicMaterial({ map: tk, color: new T3.Color(1.8, 1.8, 1.8), toneMapped: false })); keluar.position.set(X1 - 0.02, Y1 - 0.45, -103.5); keluar.rotation.y = -PI / 2; G.add(keluar);
    const lampuKeluar = new T3.PointLight(new T3.Color(0.3, 1, 0.5), 0.6, 5, 2); lampuKeluar.position.set(X1 - 0.4, Y1 - 0.5, -103.5); G.add(lampuKeluar);

    // ---------- cahaya ----------
    const lampuKapsul = new T3.PointLight(new T3.Color(1, 0.68, 0.3), 0, 14, 2); lampuKapsul.castShadow = true; lampuKapsul.shadow.mapSize.set(1024, 1024); lampuKapsul.shadow.bias = -0.002; G.add(lampuKapsul);
    const lampuUngu = new T3.PointLight(new T3.Color(0.6, 0.2, 1), 0, 12, 2); lampuUngu.position.set(0, Y0 - 1.2, Z1 + 1.2); G.add(lampuUngu);
    const lampuKota = new T3.PointLight(new T3.Color(0.35, 0.45, 0.8), 1.2, 16, 1.6); lampuKota.position.set(0, Y0 + 2.4, Z1 + 3); G.add(lampuKota);

    // ---------- pecahan kaca & kertas (bisa melayang lalu terdorong keluar) ----------
    const NK = 220, NKr = 26;
    const geoTri = new T3.BufferGeometry(); geoTri.setAttribute("position", new T3.Float32BufferAttribute([-0.5, -0.4, 0, 0.5, -0.3, 0, 0.05, 0.6, 0], 3)); geoTri.computeVertexNormals();
    const mPecah = new T3.MeshStandardMaterial({ color: lin("#cfe8ff"), roughness: 0.04, metalness: 0.6, emissive: lin("#1a1408"), transparent: true, opacity: 0.75, side: T3.DoubleSide });
    const pecah = new T3.InstancedMesh(geoTri, mPecah, NK); pecah.name = "pecahan kaca"; pecah.frustumCulled = false; G.add(pecah);
    const kertas = new T3.InstancedMesh(new T3.PlaneGeometry(0.21, 0.297), mKertas, NKr); kertas.name = "kertas"; kertas.frustumCulled = false; kertas.castShadow = true; G.add(kertas);
    const BENDA = [];
    for (let i = 0; i < NK + NKr; i++) {
      const kr = i >= NK, a = rnd() * PI * 2, rr = Math.sqrt(rnd()) * (kr ? 4 : 3.2);
      const x = Math.cos(a) * rr * 1.2, z = -89.6 - Math.abs(Math.sin(a) * rr) - (kr ? 0.5 : 0);
      BENDA.push({ kr, dasar: new V(x, Y0 + 0.012, z), rot: new T3.Euler(-PI / 2 + (rnd() - 0.5) * 0.15, 0, rnd() * PI * 2), s: kr ? 1 : 0.03 + rnd() * 0.09,
        tinggi: 0.4 + rnd() * 2.3, fase: rnd() * PI * 2, putar: new V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(3), jeda: rnd() * 0.35, sebar: (rnd() - 0.5) * 2 });
    }
    const _m = new T3.Matrix4(), _q = new T3.Quaternion(), _e = new T3.Euler(), _p = new V(), _s = new V();
    const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function aturBenda(t, angkat, dorong) {
      BENDA.forEach((b, i) => {
        const ua = ss(b.jeda, b.jeda + 0.65, angkat), ud = ss(b.jeda * 0.5, 0.6 + b.jeda * 0.5, dorong);
        _p.copy(b.dasar); _p.y += ua * (b.tinggi + Math.sin(t * 1.7 + b.fase) * 0.06);
        // dorong: menyembur ke jendela (z=-87) lalu keluar, menyebar
        _p.z += ud * (Z1 + 9 - b.dasar.z); _p.x += ud * b.sebar * 4; _p.y += ud * (b.sebar * 1.2 + 0.6);
        _e.set(b.rot.x + ua * (b.putar.x * (0.6 + t * 0.15)), b.rot.y + ua * b.putar.y * t * 0.2, b.rot.z + ua * b.putar.z * (0.6 + t * 0.1) + ud * b.putar.z * 2);
        _q.setFromEuler(_e); _s.setScalar(b.kr ? 1 : b.s * 2.6);
        _m.compose(_p, _q, _s);
        if (b.kr) kertas.setMatrixAt(i - NK, _m); else pecah.setMatrixAt(i, _m);
      });
      pecah.instanceMatrix.needsUpdate = true; kertas.instanceMatrix.needsUpdate = true;
    }

    const titik = { masuk: new V(0, Y0, -89.6), kapsulLantai: new V(2.2, Y0 + 0.06, -93.2), sarungTangan: new V(-2.4, Y0 + 0.02, -91.8), jendela: new V(0, Y0 + 1.8, Z1), lubang: new V(0, Y0 + 1.8, Z1 + 0.3) };
    const SIMPAN = { hemi: KT.hemi.intensity, bulan: KT.bulan.intensity };

    function update(t, o) {
      o = o || {};
      const kap = o.kapsul || titik.kapsulLantai, cah = o.cahaya != null ? o.cahaya : 1;
      SAMA.uKap.value.copy(kap); SAMA.uKapI.value = cah * 2.2; SAMA.uRetak.value = o.retak || 0; SAMA.uGetar.value = o.getar || 0; SAMA.uUngu.value = o.ungu || 0; SAMA.uT.value = t;
      SAMA.uBulan.value = o.bulan != null ? o.bulan : 1;
      if (o.kamera) SAMA.uKam.value.copy(o.kamera.position);
      lampuKapsul.position.copy(kap).add(new V(0, 0.08, 0)); lampuKapsul.intensity = cah * 2.4;
      lampuUngu.intensity = (o.ungu || 0) * 9 * (0.85 + 0.15 * Math.sin(t * 9)); lampuUngu.position.y = Y0 - 2.5 + (o.ungu || 0) * 2.2;
      led.visible = Math.sin(t * 4) > -0.3;
      if (o.dalam) { KT.hemi.intensity = SIMPAN.hemi * 0.1; KT.bulan.intensity = SIMPAN.bulan * 0.05; } else { KT.hemi.intensity = SIMPAN.hemi; KT.bulan.intensity = SIMPAN.bulan; }
      aturBenda(t, o.angkat || 0, o.dorong || 0);
    }
    update(0, {});
    return { grup: G, update, titik, lampuKapsul, lampuUngu, pecah, kertas, ruang: { X0, X1, Z0, Z1, Y0, Y1 } };
  }
  window.SetKantor = { buat };
})();
