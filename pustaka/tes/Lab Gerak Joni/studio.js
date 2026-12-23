/* STUDIO LAB — panggung netral bersama untuk semua lab gerak (siklorama, lantai bergrid, 3 titik cahaya, Sinematik). */
window.StudioLab = function () {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI;
  const cv = document.getElementById("c");
  const R = new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  R.outputEncoding = T3.sRGBEncoding; R.toneMappingExposure = 1.0;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(40, 9 / 16, 0.05, 200);
  function ukur() { R.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener("resize", ukur); ukur();

  // ---- studio: siklorama hangat + lantai bergrid (grid = acuan cek kaki meluncur) ----
  const sky = new T3.Mesh(new T3.SphereGeometry(80, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 d;void main(){vec3 a=vec3(.78,.74,.70),b=vec3(.55,.6,.7);gl_FragColor=vec4(mix(a,b,smoothstep(0.,.7,d.y))*1.05,1.);}" }));
  scene.add(sky);
  const lc = document.createElement("canvas"); lc.width = lc.height = 1024; const x = lc.getContext("2d");
  const gr = x.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "#d9d2c8"); gr.addColorStop(1, "#bdb5aa"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = "rgba(90,80,70,.22)"; x.lineWidth = 2; for (let i = 0; i <= 1024; i += 51.2) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(1024, i); x.stroke(); }
  const lt = new T3.CanvasTexture(lc); lt.encoding = T3.sRGBEncoding; lt.anisotropy = 8;
  const lantai = new T3.Mesh(new T3.CircleGeometry(10, 64), new T3.MeshStandardMaterial({ map: lt, roughness: 0.9 })); lantai.rotation.x = -P / 2; lantai.receiveShadow = true; scene.add(lantai);
  // pencahayaan 3 titik: key hangat kiri-atas, rim dingin belakang, fill dari langit
  scene.add(new T3.HemisphereLight(new T3.Color(0.75, 0.8, 0.95), new T3.Color(0.5, 0.42, 0.35), 0.55));
  const key = new T3.DirectionalLight(new T3.Color(1, 0.9, 0.78), 2.4); key.position.set(2.5, 4.2, 3.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -0.5, near: 0.5, far: 12 }); scene.add(key);
  const rim = new T3.DirectionalLight(new T3.Color(0.7, 0.82, 1), 1.3); rim.position.set(-2.5, 3, -3.5); scene.add(rim);
  const fill = new T3.DirectionalLight(new T3.Color(1, 0.95, 0.9), 0.35); fill.position.set(-3, 1.5, 3); scene.add(fill);

  const S = Sinematik(R, scene, camera, { bloom: 0.2, ambang: 1.6, ghost: 0, dof: 1, ao: 1, aoRadius: 0.07, aoKuat: 0.8, mblur: 0, vignette: 0.22, grain: 0.02, kontras: 1.04, saturasi: 1.06 });
  S.envDariLangit(sky);
  return { R, scene, camera, S, key };
};
