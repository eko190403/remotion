// ==========================================================================
// SUASANA3D.JS — langit + cahaya siap pakai dengan preset waktu (pustaka bersama). Pasang setelah three.min.js.
//   const W = Suasana.buat(scene)            -> { sky, hemi, sun, set(preset, pusat), ikutiKamera(camera), P }
//   W.set("pagi" | "siang" | "subuh" | "senja" | "senjaUngu" | "mendung" | "hujan" | "malam", pusatV3)  — ganti warna langit, matahari/bulan, hemi, kabut, bintang
//   W.campur(a, b, k, pusatV3) — transisi halus preset a -> b (k 0..1), mis. siang perlahan jadi senja di titik balik (10 Des 2026)
//   W.malam -> 0..1 tingkat gelap preset aktif (dipakai SuasanaWaktu untuk menyalakan lampu & jendela otomatis)
//   Panggil W.ikutiKamera(camera) tiap frame (langit mengelilingi kamera). Sinematik: S.envDariLangit(W.sky) setelah set().
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const c3 = (a) => new V(a[0], a[1], a[2]);
  const PRESET = {
    pagi:  { zenit: [0.2, 0.46, 0.92], horizon: [0.78, 0.9, 1.05], arah: [-0.6, 0.55, 0.45], sunW: [1.0, 0.92, 0.8], sunI: 3.0, hemi: [0.78, 0.85, 1.0], tanah: [0.55, 0.45, 0.35], hemiI: 0.6, bintang: 0, kabut: [0.72, 0.84, 0.96], cakram: 1, malam: 0 },
    siang: { zenit: [0.16, 0.4, 0.9], horizon: [0.74, 0.88, 1.06], arah: [-0.35, 0.88, 0.32], sunW: [1.0, 0.95, 0.86], sunI: 3.3, hemi: [0.8, 0.87, 1.0], tanah: [0.56, 0.47, 0.36], hemiI: 0.62, bintang: 0, kabut: [0.74, 0.85, 0.97], cakram: 1, malam: 0 },
    subuh: { zenit: [0.02, 0.06, 0.24], horizon: [0.7, 0.42, 0.36], arah: [-0.9, 0.07, 0.35], sunW: [1.0, 0.6, 0.42], sunI: 0.9, hemi: [0.3, 0.4, 0.78], tanah: [0.16, 0.16, 0.22], hemiI: 0.5, bintang: 0.6, kabut: [0.32, 0.3, 0.42], cakram: 0.6, malam: 0.6 },
    senja: { zenit: [0.95, 0.55, 0.32], horizon: [1.5, 0.8, 0.3], arah: [0.8, 0.14, 0.45], sunW: [1.0, 0.62, 0.3], sunI: 3.2, hemi: [1.0, 0.74, 0.55], tanah: [0.5, 0.38, 0.3], hemiI: 0.55, bintang: 0, kabut: [0.85, 0.6, 0.45], cakram: 1, malam: 0.2 },
    senjaUngu: { zenit: [0.26, 0.2, 0.52], horizon: [1.35, 0.6, 0.36], arah: [0.85, 0.09, 0.4], sunW: [1.0, 0.55, 0.32], sunI: 2.0, hemi: [0.72, 0.56, 0.78], tanah: [0.34, 0.25, 0.3], hemiI: 0.55, bintang: 0.15, kabut: [0.55, 0.4, 0.52], cakram: 1, malam: 0.45 },
    mendung: { zenit: [0.42, 0.47, 0.55], horizon: [0.62, 0.64, 0.67], arah: [-0.5, 0.6, 0.4], sunW: [0.85, 0.88, 0.95], sunI: 1.1, hemi: [0.62, 0.66, 0.74], tanah: [0.4, 0.38, 0.36], hemiI: 0.75, bintang: 0, kabut: [0.6, 0.62, 0.66], cakram: 0, malam: 0.1 },
    hujan: { zenit: [0.27, 0.31, 0.37], horizon: [0.44, 0.47, 0.52], arah: [-0.5, 0.7, 0.4], sunW: [0.75, 0.8, 0.9], sunI: 0.55, hemi: [0.52, 0.57, 0.65], tanah: [0.24, 0.24, 0.25], hemiI: 0.9, bintang: 0, kabut: [0.42, 0.45, 0.5], cakram: 0, malam: 0.3, kabutDekat: 12, kabutJauh: 85 },
    malam: { zenit: [0.01, 0.02, 0.06], horizon: [0.05, 0.07, 0.16], arah: [0.4, 0.6, -0.5], sunW: [0.5, 0.6, 1.0], sunI: 0.35, hemi: [0.15, 0.18, 0.32], tanah: [0.06, 0.05, 0.06], hemiI: 0.28, bintang: 1, kabut: [0.04, 0.05, 0.1], cakram: 0.25, malam: 1 }
  };
  function buat(scene, o) {
    o = o || {};
    const U = { zenit: { value: new V() }, horizon: { value: new V() }, arah: { value: new V() }, sunW: { value: new V() }, bintang: { value: 0 }, cakram: { value: 1 } };
    const sky = new T3.Mesh(new T3.SphereGeometry(o.jari || 400, 48, 24), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, fog: false, uniforms: U,
      vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform vec3 zenit,horizon,arah,sunW;uniform float bintang,cakram;varying vec3 d;" +
        "float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}" +
        "void main(){float y=max(d.y,0.);vec3 c=mix(horizon,zenit,pow(y,.42));c=mix(horizon*.8,c,smoothstep(-.03,.04,d.y));" +
        "float s=max(dot(d,normalize(arah)),0.);c+=sunW*(pow(s,600.)*6.*cakram+pow(s,8.)*.35);" +
        "if(bintang>0.){vec3 q=floor(d*260.);float b=step(.996,h(q))*smoothstep(.05,.4,d.y);c+=vec3(b)*bintang*(.6+.4*h(q+1.));}" +
        "gl_FragColor=vec4(c,1.);}" }));
    scene.add(sky);
    const hemi = new T3.HemisphereLight(0xffffff, 0x888888, 0.6); scene.add(hemi);
    const sun = new T3.DirectionalLight(0xffffff, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 40 }); scene.add(sun, sun.target);
    let P = null, malam = 0;
    const KUNCI = ["zenit", "horizon", "arah", "sunW", "hemi", "tanah", "kabut"], ANGKA = ["sunI", "hemiI", "bintang", "cakram", "malam", "kabutDekat", "kabutJauh"];
    function terapkan(Q, pusat) {
      P = Q; pusat = pusat || new V(); malam = Q.malam || 0;
      U.zenit.value.copy(c3(Q.zenit)); U.horizon.value.copy(c3(Q.horizon)); U.arah.value.copy(c3(Q.arah)).normalize(); U.sunW.value.copy(c3(Q.sunW)); U.bintang.value = Q.bintang; U.cakram.value = Q.cakram;
      sun.color.setRGB(...Q.sunW); sun.intensity = Q.sunI; hemi.color.setRGB(...Q.hemi); hemi.groundColor.setRGB(...Q.tanah); hemi.intensity = Q.hemiI;
      const a = c3(Q.arah).normalize(); a.y = Math.max(a.y, 0.18); sun.position.copy(pusat).addScaledVector(a.normalize(), 12); sun.target.position.copy(pusat); sun.target.updateMatrixWorld();
      const dk = Q.kabutDekat || 60, jh = Q.kabutJauh || 260;
      if (scene.fog) { scene.fog.color.setRGB(...Q.kabut).convertSRGBToLinear(); scene.fog.near = dk; scene.fog.far = jh; } else scene.fog = new T3.Fog(new T3.Color(...Q.kabut).convertSRGBToLinear(), dk, jh);
      return Q;
    }
    const set = (nama, pusat) => terapkan(PRESET[nama] || PRESET.pagi, pusat);
    // transisi halus a -> b; k 0..1 (smoothstep dipakai pemanggil bila perlu)
    function campur(a, b, k, pusat) {
      const A = PRESET[a] || PRESET.pagi, B = PRESET[b] || PRESET.pagi, Q = {};
      k = Math.min(1, Math.max(0, k));
      KUNCI.forEach((n) => { Q[n] = A[n].map((x, i) => x + (B[n][i] - x) * k); });
      ANGKA.forEach((n) => { const x = A[n] == null ? (n === "kabutDekat" ? 60 : n === "kabutJauh" ? 260 : 0) : A[n], y = B[n] == null ? (n === "kabutDekat" ? 60 : n === "kabutJauh" ? 260 : 0) : B[n]; Q[n] = x + (y - x) * k; });
      return terapkan(Q, pusat);
    }
    const ikutiKamera = (cam) => sky.position.copy(cam.position);
    set(o.preset || "pagi");
    return { sky, hemi, sun, set, campur, ikutiKamera, get P() { return P; }, get malam() { return malam; } };
  }
  window.Suasana = { buat, PRESET };
})();
