// ==========================================================================
// GAYA-KOMIK.JS — tampilan 3D komik (opsional). Pasang SETELAH three.min.js, sinematik.js, suasana3d.js dan SEBELUM adegan.
//   Cahaya cel 2 tingkat · bayangan tajam berwarna · garis tinta · langit lukisan · warna pekat. Tanpa skrip ini tampilan tetap seperti biasa.
//   window.KOMIK (sebelum memuat) dapat menimpa angka di K.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, C = T3.ShaderChunk;
  const K = window.KOMIK = Object.assign({ tinta: 0.95, tebal: 2.2, jauh: 70, klar: 0.28, sat: 1.1, kon: 1.0, suhu: 0.2, paparan: 0.8, redam: 2.0, raster: 11, rasterKuat: 0.3, dalam: 0.22, vig: 0.8, spek: 0.12, bayang: 4096, warnaBayang: [0.66, 0.74, 1.3] }, window.KOMIK || {});
  const ganti = (n, a, b) => { if (!C[n].includes(a)) { console.error("gaya-komik: pola tidak cocok di " + n); return; } C[n] = C[n].replace(a, b); };
  // cahaya langsung: gelap/terang tegas dengan tepi tipis
  ganti("lights_physical_pars_fragment", "vec3 irradiance = dotNL * directLight.color;", "float celNL = smoothstep( 0.04, 0.12, dotNL ) * mix( 0.72, 1.0, smoothstep( 0.35, 0.8, dotNL ) );\n\tvec3 irradiance = celNL * directLight.color;");
  // kilap plastik ditekan kecuali benda sangat mengilap (kacamata, logam)
  ganti("lights_physical_pars_fragment", "reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR )", "reflectedLight.directSpecular *= mix( 1.0, " + K.spek.toFixed(3) + ", smoothstep( 0.12, 0.3, material.specularRoughness ) );\n\treflectedLight.directDiffuse += ( 1.0 - clearcoatDHR )");
  // cahaya tak langsung diberi warna: bayangan jadi biru-ungu
  ganti("lights_physical_pars_fragment", "reflectedLight.indirectDiffuse += irradiance * BRDF", "reflectedLight.indirectDiffuse += irradiance * vec3( " + K.warnaBayang.map((x) => x.toFixed(2)).join(",") + " ) * BRDF");
  ganti("lights_physical_pars_fragment", "reflectedLight.indirectDiffuse += diffuse *", "reflectedLight.indirectDiffuse += vec3( " + K.warnaBayang.map((x) => x.toFixed(2)).join(",") + " ) * diffuse *");
  // raster titik cetak (halftone) hanya di bayangan: lantai = bayangan jatuh, tegak = sisi gelap. KOMIK.rasterKuat 0 = mati
  if (K.rasterKuat > 0) C.lights_fragment_end += `
#ifdef STANDARD
  { float eR = dot( reflectedLight.directDiffuse, vec3( .3, .6, .1 ) ) / max( dot( material.diffuseColor, vec3( .3, .6, .1 ) ), .002 );
    float datar = smoothstep( .6, .8, inverseTransformDirection( geometry.normal, viewMatrix ).y ), ambR = mix( .35, 2.2, datar ), gelapR = 1. - smoothstep( ambR * .6, ambR, eR );
    if ( gelapR > .04 ) { vec2 qR = mat2( .7071, -.7071, .7071, .7071 ) * gl_FragCoord.xy / ${(K.raster * Math.max(1, Math.min(devicePixelRatio || 1, 4) / 2)).toFixed(1)}; float rR = .4 * gelapR, dR = length( fract( qR ) - .5 ), titikR = ( 1. - smoothstep( rR - .1, rR + .1, dR ) ) * smoothstep( .04, .3, gelapR );
      reflectedLight.indirectDiffuse *= 1. - ${K.rasterKuat.toFixed(2)} * titikR; reflectedLight.directDiffuse *= 1. - ${K.rasterKuat.toFixed(2)} * titikR; } }
#endif`;
  // langit & sinar
  if (window.Suasana) {
    const PR = Suasana.PRESET;
    Object.assign(PR.pagi, { zenit: [0.05, 0.3, 0.95], horizon: [0.5, 0.8, 1.15], arah: [-0.62, 0.62, 0.5], sunW: [1, 0.95, 0.86], sunI: 3.3, hemi: [0.42, 0.55, 1.25], tanah: [0.42, 0.38, 0.6], hemiI: 0.55 });
    Object.assign(PR.senja, { zenit: [0.75, 0.2, 0.2], horizon: [1.6, 0.75, 0.2], arah: [0.75, 0.34, 0.5], hemi: [0.62, 0.45, 0.85], tanah: [0.42, 0.28, 0.45], hemiI: 0.6 });
    Object.assign(PR.malam, { zenit: [0.01, 0.03, 0.14], horizon: [0.06, 0.1, 0.34], sunI: 0.6, hemi: [0.16, 0.22, 0.6], hemiI: 0.42 });   /* 10 Des: 1,0/0,5 terlalu siang; lampu & jendela yang memberi terang */
    const asli = Suasana.buat;
    Suasana.buat = (scene, o) => {
      const W = asli(scene, o), m = W.sky.material;
      m.fragmentShader = m.fragmentShader.replace("void main(){", "float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,0.)),h(vec3(i+vec2(1.,0.),0.)),f.x),mix(h(vec3(i+vec2(0.,1.),0.)),h(vec3(i+1.,0.)),f.x),f.y);}" +
        "float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}void main(){")
        .replace("gl_FragColor=vec4(c,1.);", "if(d.y>.0){vec2 p=d.xz/(d.y+.22)*1.5;float n=fb(p+fb(p*1.7)*.7);float k=smoothstep(.5,.62,n)*smoothstep(.02,.16,d.y);float tr=smoothstep(.56,.72,n);vec3 aw=mix(mix(c,vec3(1.),.35*(1.-bintang*.9)),max(horizon,zenit)*1.05+sunW*.12*(1.-bintang*.7),tr);c=mix(c,aw,k*(1.-bintang*.6)*.85);}gl_FragColor=vec4(c,1.);");
      m.needsUpdate = true;
      W.sun.shadow.mapSize.set(K.bayang, K.bayang); W.sun.shadow.radius = 0.6; return W;
    };
  }
  const SA = window.Sinematik;
  const SB = (R, scene, cam, o) => {
    R.shadowMap.type = T3.PCFShadowMap;
    const S = SA(R, scene, cam, Object.assign({}, o, { tinta: K.tinta, tintaTebal: K.tebal, tintaJauh: K.jauh, klarifikasi: K.klar, redam: K.redam, dalam: K.dalam, dof: 0, mblur: 0, aberasi: 0, tintBayangan: new T3.Color(0.86, 0.92, 1.24), tintTerang: new T3.Color(1.02, 1.0, 0.98) }));
    const set = S.set; S.set = (p) => { p = Object.assign({}, p); if (p.saturasi != null) p.saturasi *= K.sat; if (p.kontras != null) p.kontras *= K.kon; if (p.vignette != null) p.vignette *= K.vig; if (p.suhu != null) p.suhu *= K.suhu; p.paparan = R.toneMappingExposure * K.paparan; return set(p); };
    return S;
  };
  window.Sinematik = Object.assign(SB, SA);
})();
