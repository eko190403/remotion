// ==========================================================================
// SINEMATIK.JS — pasca-proses & alat kamera sinematik (pustaka bersama, Three r12x)
// Pasang setelah three.min.js. Pakai:
//   const S = Sinematik(R, scene, camera, { bloom: 0.8, dof: 1, ao: 1, mblur: 1, sinar: 1 });
//   S.envDariLangit(skyMesh);           // pantulan/IBL dari langit -> semua MeshStandard lebih hidup
//   loop: S.set({ fokus: 6.5, bukaan: 14, ... }); S.render(t);   // ganti R.render(scene, camera)
// Lapisan: HDR MSAA -> AO layar -> motion blur kamera -> depth of field bokeh -> bloom + ghost lensa
//          -> sinar matahari (god rays) -> color grade + ACES + vignette + aberasi + grain.
// Semua deterministik dari t (aman untuk rekam.js / seek). Motion blur memakai matriks kamera frame sebelumnya.
// ==========================================================================
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3;
  const QUAD_V = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";

  function Sinematik(R, scene, camera, opt) {
    opt = opt || {};
    const P = Object.assign({
      bloom: 0.75, ambang: 1.0, lutut: 0.6, ghost: 0.18,          // bloom: kekuatan, ambang HDR, knee lembut, pantulan lensa
      dof: 1, fokus: 8, bukaan: 12, cocMaks: 18,                  // bukaan = CoC (px setengah resolusi) di jarak tak hingga
      ao: 1, aoRadius: 0.55, aoKuat: 1.1,
      mblur: 1, rana: 0.5,                                        // rana 0.5 = 180 derajat
      sinar: 0, sinarPos: new V(0, 50, -200), sinarWarna: new T3.Color(1.0, 0.82, 0.55), sinarKuat: 0.55, sinarPeluruhan: 0.965,
      paparan: null,                                              // null -> ikut R.toneMappingExposure
      kontras: 1.08, saturasi: 1.12, suhu: 0.04, tintBayangan: new T3.Color(0.92, 1.0, 1.06), tintTerang: new T3.Color(1.06, 1.0, 0.92),
      vignette: 0.32, aberasi: 0.0022, grain: 0.035, lift: 0.0, tinta: 0, tintaTebal: 1.6, tintaJauh: 60, klarifikasi: 0, redam: 0, dalam: 0, kilat: 0, warnaKilat: new T3.Color(1, 1, 1)
    }, opt);

    const quadCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new T3.Scene();
    const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
    const pass = (mat, target) => { quad.material = mat; R.setRenderTarget(target || null); R.render(quadScene, quadCam); };
    const sm = (frag, uni, def) => new T3.ShaderMaterial({ uniforms: uni, vertexShader: QUAD_V, fragmentShader: frag, depthTest: false, depthWrite: false, defines: def || {} });

    // ---------- render target ----------
    const HF = T3.HalfFloatType, rtOpt = { type: HF, format: T3.RGBAFormat, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
    let W = 0, H = 0, rtScene, rtDepth, rtAO, rtA, rtB, rtDof, rtRays, rtRays2, rtTinta, bl = [];
    function siapkan() {
      const s = R.getDrawingBufferSize(new T3.Vector2());
      if (s.x === W && s.y === H) return; W = s.x; H = s.y;
      [rtScene, rtDepth, rtAO, rtA, rtB, rtDof, rtRays, rtRays2, rtTinta, ...bl].forEach((r) => r && r.dispose());
      rtScene = T3.WebGLMultisampleRenderTarget ? new T3.WebGLMultisampleRenderTarget(W, H, { type: HF, format: T3.RGBAFormat }) : new T3.WebGLRenderTarget(W, H, { type: HF });
      if (rtScene.samples !== undefined) rtScene.samples = 4;
      rtTinta = null;
      const h2 = [Math.ceil(W / 2), Math.ceil(H / 2)];
      rtDepth = new T3.WebGLRenderTarget(h2[0], h2[1], { type: HF, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter });
      rtAO = new T3.WebGLRenderTarget(h2[0], h2[1], rtOpt);
      rtA = new T3.WebGLRenderTarget(W, H, rtOpt); rtB = new T3.WebGLRenderTarget(W, H, rtOpt);
      rtDof = new T3.WebGLRenderTarget(h2[0], h2[1], rtOpt);
      rtRays = new T3.WebGLRenderTarget(Math.ceil(W / 4), Math.ceil(H / 4), rtOpt); rtRays2 = rtRays.clone();
      bl = []; let w = h2[0], h = h2[1]; for (let i = 0; i < 6; i++) { bl.push(new T3.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), rtOpt)); w = Math.ceil(w / 2); h = Math.ceil(h / 2); }
    }

    // ---------- pass kedalaman (jarak linear ke kamera) ----------
    const depthMat = new T3.ShaderMaterial({
      side: T3.DoubleSide,
      vertexShader: "varying float vz;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nvz=-mvPosition.z;}",
      fragmentShader: "varying float vz;void main(){gl_FragColor=vec4(vz,0.,0.,1.);}"
    });
    const sembunyi = [];
    function renderDepth() {
      sembunyi.length = 0;
      scene.traverse((o) => { if (!o.visible) return; const m = o.material; if (o.isSprite || o.isPoints || o.isLine || o.userData.lapisDepan || o.userData.efekSuasana || (m && !Array.isArray(m) && (m.depthWrite === false || (m.transparent && !m.alphaTest && m.opacity < 0.95)))) { o.visible = false; sembunyi.push(o); } });
      const bg = scene.background, ov = scene.overrideMaterial, cc = R.getClearColor(new T3.Color()), ca = R.getClearAlpha();
      scene.background = null; scene.overrideMaterial = depthMat; R.setClearColor(new T3.Color(60000, 0, 0), 1);
      R.setRenderTarget(rtDepth); R.clear(); R.render(scene, camera);
      scene.overrideMaterial = ov; scene.background = bg; R.setClearColor(cc, ca);
      sembunyi.forEach((o) => (o.visible = true));
    }

    // ---------- pass tinta (normal pandang + jarak, resolusi penuh) untuk garis tepi gaya komik; hanya jalan bila P.tinta > 0 ----------
    const tintaMat = new T3.ShaderMaterial({ side: T3.DoubleSide,
      vertexShader: "varying vec3 vN;varying float vz;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nvN=normalMatrix*normal;vz=-mvPosition.z;}",
      fragmentShader: "varying vec3 vN;varying float vz;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n,vz);}" });
    let tintaKlip = null;
    function renderTinta() {
      if (!rtTinta) rtTinta = new T3.WebGLRenderTarget(W, H, { type: T3.FloatType, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter });
      const simpan = [];
      scene.traverse((o) => { const m = o.material; if (!m) return; const M = Array.isArray(m) ? m[0] : m;
        if (o.isSprite || o.isPoints || o.isLine || o.userData.garisTepi || o.userData.tanpaTinta || M.depthWrite === false || M.side === T3.BackSide || (M.transparent && !M.alphaTest && M.opacity < 0.95)) { simpan.push([o, o.layers.mask]); o.layers.mask = 0; } });
      const bg = scene.background, ov = scene.overrideMaterial, cc = R.getClearColor(new T3.Color()), ca = R.getClearAlpha();
      scene.background = null; scene.overrideMaterial = tintaMat; R.setClearColor(new T3.Color(0, 0, 0), 0);
      // objek berbidang klip (mis. tokoh mengintip di jendela): tinta dirender terpisah dgn bidang klip yang sama, agar garis bagian terpotong tak muncul
      const klipO = []; scene.traverse((o) => { if (!o.layers.mask || !o.material) return; const M = Array.isArray(o.material) ? o.material[0] : o.material; if (M.clippingPlanes && M.clippingPlanes.length) klipO.push([o, o.layers.mask, M.clippingPlanes]); });
      klipO.forEach(([o]) => (o.layers.mask = 0));
      R.setRenderTarget(rtTinta); R.clear(); R.render(scene, camera);
      if (klipO.length) {
        if (!tintaKlip) tintaKlip = new T3.ShaderMaterial({ side: T3.DoubleSide, clipping: true,
          vertexShader: "varying vec3 vN;varying float vz;\n#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\nvN=normalMatrix*normal;vz=-mvPosition.z;}",
          fragmentShader: "varying vec3 vN;varying float vz;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nvec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n,vz);}" });
        tintaKlip.clippingPlanes = klipO[0][2]; klipO.forEach(([o]) => o.layers.set(31)); const cm = camera.layers.mask, ac = R.autoClear; camera.layers.set(31); R.autoClear = false;
        scene.overrideMaterial = tintaKlip; R.render(scene, camera); R.autoClear = ac; camera.layers.mask = cm;
      }
      klipO.forEach(([o, l]) => (o.layers.mask = l));
      scene.overrideMaterial = ov; scene.background = bg; R.setClearColor(cc, ca);
      simpan.forEach(([o, l]) => (o.layers.mask = l));
    }

    // fungsi GLSL bersama: rekonstruksi posisi pandang dari kedalaman linear
    const VPOS = "uniform mat4 proj;vec3 vpos(vec2 uv,float d){vec2 n=uv*2.-1.;return vec3((n.x+proj[2][0])*d/proj[0][0],(n.y+proj[2][1])*d/proj[1][1],-d);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}";

    // ---------- AO layar ----------
    const aoMat = sm(VPOS + `
      uniform sampler2D tD;uniform vec2 res;uniform float rad,kuat;varying vec2 vUv;
      void main(){float d=texture2D(tD,vUv).r;if(d>5000.){gl_FragColor=vec4(1.);return;}
        vec3 p=vpos(vUv,d);vec2 px=1./res;
        vec3 pr=vpos(vUv+vec2(px.x,0.),texture2D(tD,vUv+vec2(px.x,0.)).r)-p,pl=p-vpos(vUv-vec2(px.x,0.),texture2D(tD,vUv-vec2(px.x,0.)).r);
        vec3 pu=vpos(vUv+vec2(0.,px.y),texture2D(tD,vUv+vec2(0.,px.y)).r)-p,pd=p-vpos(vUv-vec2(0.,px.y),texture2D(tD,vUv-vec2(0.,px.y)).r);
        vec3 n=normalize(cross(abs(pr.z)<abs(pl.z)?pr:pl,abs(pu.z)<abs(pd.z)?pu:pd));
        float rpx=min(rad*proj[1][1]*res.y*.5/d,70.),a=ign(gl_FragCoord.xy)*6.2832,o=0.;
        for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;float r=rpx*f;float an=a+float(i)*2.3999;vec2 su=vUv+vec2(cos(an),sin(an))*r*px;
          vec3 v=vpos(su,texture2D(tD,su).r)-p;float l=length(v);o+=max(dot(n,v/l)-.08,0.)*clamp(1.-l/(rad*2.2),0.,1.);}
        gl_FragColor=vec4(vec3(clamp(1.-kuat*o/14.*1.6,0.,1.)),1.);}`,
      { tD: { value: null }, res: { value: new T3.Vector2() }, rad: { value: 0.5 }, kuat: { value: 1 }, proj: { value: new T3.Matrix4() } });

    // ---------- pra: warna * AO (blur AO 3x3 sadar kedalaman) ----------
    const praMat = sm(`uniform sampler2D tC,tAO,tD;uniform vec2 res;uniform float pakaiAO;varying vec2 vUv;
      void main(){vec4 c=texture2D(tC,vUv);if(pakaiAO<.5){gl_FragColor=c;return;}float d0=texture2D(tD,vUv).r,s=0.,w=0.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 u=vUv+vec2(float(x),float(y))*1.5/res;float dw=1./(1.+abs(texture2D(tD,u).r-d0)*8./max(d0,.1));s+=texture2D(tAO,u).r*dw;w+=dw;}
        gl_FragColor=vec4(c.rgb*(s/w),1.);}`, { tC: { value: null }, tAO: { value: null }, tD: { value: null }, res: { value: new T3.Vector2() }, pakaiAO: { value: 1 } });

    // ---------- motion blur kamera ----------
    const mbMat = sm(VPOS + `uniform sampler2D tC,tD;uniform mat4 vpPrev,camW;uniform float rana;varying vec2 vUv;
      void main(){float d=min(texture2D(tD,vUv).r,4000.);vec4 w=camW*vec4(vpos(vUv,d),1.);vec4 pc=vpPrev*w;vec2 pu=pc.xy/pc.w*.5+.5;
        vec2 v=(vUv-pu)*rana;float l=length(v);if(l>.12)v*=.12/l;if(l<.0006){gl_FragColor=texture2D(tC,vUv);return;}
        vec3 s=vec3(0.);float j=ign(gl_FragCoord.xy)-.5;for(int i=0;i<12;i++){float f=(float(i)+j)/11.-.5;s+=texture2D(tC,vUv+v*f).rgb;}
        gl_FragColor=vec4(s/12.,1.);}`, { tC: { value: null }, tD: { value: null }, vpPrev: { value: new T3.Matrix4() }, camW: { value: new T3.Matrix4() }, rana: { value: 0.5 }, proj: { value: new T3.Matrix4() } });

    // ---------- DOF bokeh (gather setengah resolusi) ----------
    const COC = "float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}uniform float fokus,bukaan,cocMaks;float coc(float d){return clamp(bukaan*(1.-fokus/max(d,.01)),-cocMaks,cocMaks);}";
    const dofMat = sm(COC + `uniform sampler2D tC,tD;uniform vec2 res;varying vec2 vUv;
      void main(){float d0=texture2D(tD,vUv).r,c0=coc(d0);vec3 s=vec3(0.);float w=0.,near=0.;float a0=ign(gl_FragCoord.xy)*6.2832;
        for(int i=0;i<40;i++){float f=sqrt((float(i)+.5)/40.);float r=f*cocMaks;float an=a0+float(i)*2.3999;vec2 u=vUv+vec2(cos(an),sin(an))*r/res;
          float ds=texture2D(tD,u).r,cs=coc(ds);float cc=ds>d0?min(abs(cs),abs(c0)*1.4+1.):abs(cs);
          float wi=smoothstep(r-1.5,r+.5,cc);vec3 col=texture2D(tC,u).rgb;float lu=dot(col,vec3(.3,.6,.1));wi*=1.+min(lu,6.)*.12;   // sorot terang = bokeh lebih kuat
          s+=col*wi;w+=wi;if(cs<-1.&&abs(cs)>=r)near+=1.;}
        vec3 b=w>0.?s/w:texture2D(tC,vUv).rgb;gl_FragColor=vec4(b,max(abs(c0),near/40.*cocMaks*2.));}`,
      { tC: { value: null }, tD: { value: null }, res: { value: new T3.Vector2() }, fokus: { value: 8 }, bukaan: { value: 12 }, cocMaks: { value: 18 } });

    // ---------- bloom (dual kawase) ----------
    const terangMat = sm(`uniform sampler2D tC;uniform float ambang,lutut;varying vec2 vUv;
      void main(){vec3 c=texture2D(tC,vUv).rgb;float l=max(c.r,max(c.g,c.b));float k=clamp(l-ambang+lutut,0.,2.*lutut);k=k*k/(4.*lutut+1e-4);float m=max(k,l-ambang)/max(l,1e-4);gl_FragColor=vec4(min(c*m,vec3(40.)),1.);}`,
      { tC: { value: null }, ambang: { value: 1 }, lutut: { value: 0.5 } });
    const turunMat = sm(`uniform sampler2D tC;uniform vec2 px;varying vec2 vUv;void main(){vec3 s=texture2D(tC,vUv).rgb*4.;s+=texture2D(tC,vUv+px*vec2(-1.,-1.)).rgb+texture2D(tC,vUv+px*vec2(1.,-1.)).rgb+texture2D(tC,vUv+px*vec2(-1.,1.)).rgb+texture2D(tC,vUv+px*vec2(1.,1.)).rgb;gl_FragColor=vec4(s/8.,1.);}`, { tC: { value: null }, px: { value: new T3.Vector2() } });
    const naikMat = sm(`uniform sampler2D tC,tB;uniform vec2 px;varying vec2 vUv;void main(){vec3 s=vec3(0.);
      s+=texture2D(tC,vUv+px*vec2(-2.,0.)).rgb+texture2D(tC,vUv+px*vec2(2.,0.)).rgb+texture2D(tC,vUv+px*vec2(0.,-2.)).rgb+texture2D(tC,vUv+px*vec2(0.,2.)).rgb;
      s+=2.*(texture2D(tC,vUv+px*vec2(-1.,-1.)).rgb+texture2D(tC,vUv+px*vec2(1.,-1.)).rgb+texture2D(tC,vUv+px*vec2(-1.,1.)).rgb+texture2D(tC,vUv+px*vec2(1.,1.)).rgb);
      gl_FragColor=vec4(s/12.+texture2D(tB,vUv).rgb,1.);}`, { tC: { value: null }, tB: { value: null }, px: { value: new T3.Vector2() } });

    // ---------- god rays ----------
    const rayMaskMat = sm(`uniform sampler2D tC,tD;varying vec2 vUv;void main(){float d=texture2D(tD,vUv).r;vec3 c=texture2D(tC,vUv).rgb;float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(d>5000.?c*smoothstep(.6,2.5,l):vec3(0.),1.);}`, { tC: { value: null }, tD: { value: null } });
    const rayMat = sm(`uniform sampler2D tC;uniform vec2 pos;uniform float peluruhan,aspek;varying vec2 vUv;void main(){vec2 dv=(vUv-pos)/48.*.95;vec2 u=vUv;vec3 s=vec3(0.);float w=1.;
      for(int i=0;i<48;i++){u-=dv;s+=texture2D(tC,u).rgb*w;w*=peluruhan;}gl_FragColor=vec4(s/18.,1.);}`, { tC: { value: null }, pos: { value: new T3.Vector2() }, peluruhan: { value: 0.96 }, aspek: { value: 1 } });

    // ---------- komposit akhir ----------
    const akhirMat = sm(COC + `uniform sampler2D tB,tDof,tD,tBloom,tRays,tTinta;uniform float tinta,tintaTebal,tintaJauh,klar,redam,dalam;uniform vec2 res;uniform float pakaiDof,bloomK,ghostK,raysK,paparan,kontras,saturasi,suhu,vign,aber,grain,lift,waktu,kilat;
      uniform vec3 tintB,tintT,raysW,warnaKilat;varying vec2 vUv;
      vec3 dasar(vec2 u){vec3 s=texture2D(tB,u).rgb;if(pakaiDof<.5)return s;vec4 b=texture2D(tDof,u);float c=abs(coc(texture2D(tD,u).r));float k=smoothstep(.6,2.2,max(c,b.a*.5));return mix(s,b.rgb,k);}
      vec3 aces(vec3 x){x*=.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
      vec4 tn(vec2 u){vec4 q=texture2D(tTinta,u);q.a=q.a>.01?1./q.a:0.;return q;}
      float garis(vec2 u){vec2 o=tintaTebal*.5*(res.y/1920.)/res;vec4 m=tn(u),a=tn(u+vec2(o.x,o.y)),b=tn(u-vec2(o.x,o.y)),cc=tn(u+vec2(o.x,-o.y)),d=tn(u-vec2(o.x,-o.y));
        float i0=max(m.a,max(max(a.a,b.a),max(cc.a,d.a)));if(i0<=0.)return 0.;
        float ed=max(abs(2.*m.a-a.a-b.a),abs(2.*m.a-cc.a-d.a))/i0;
        float en=max(1.-dot(a.xyz,b.xyz),1.-dot(cc.xyz,d.xyz));
        float g=max(smoothstep(.012,.035,ed),smoothstep(.25,.6,en));
        return g*(1.-smoothstep(tintaJauh*.35,tintaJauh,1./i0));}
      void main(){vec2 c=vUv-.5;float r2=dot(c,c);vec2 ab=c*aber*(1.+r2*4.);
        vec3 col=vec3(dasar(vUv-ab).r,dasar(vUv).g,dasar(vUv+ab).b);
        if(klar>0.){float l0=log(dot(col,vec3(.3,.6,.1))+.02),s=0.;for(int i=0;i<10;i++){float f=float(i);float an=f*2.3999;vec2 o=vec2(cos(an),sin(an))*sqrt((f+.5)/10.)*26.*(res.y/1920.)/res;s+=log(dot(texture2D(tB,vUv+o).rgb,vec3(.3,.6,.1))+.02);}col*=exp(clamp(l0-s/10.,-.5,.5)*klar);}
        if(tinta>0.){vec2 q=.25/res;float g=(garis(vUv+q)+garis(vUv-q)+garis(vUv+vec2(q.x,-q.y))+garis(vUv+vec2(-q.x,q.y)))*.25;col=mix(col,vec3(.006,.005,.012),g*tinta);}
        vec3 bl=texture2D(tBloom,vUv).rgb;col+=bl*bloomK;
        vec2 gu=vec2(1.)-vUv;vec3 g=texture2D(tBloom,.5+(gu-.5)*.55).rgb*vec3(.9,.6,1.)+texture2D(tBloom,.5+(gu-.5)*1.6).rgb*vec3(.5,1.,.8);col+=g*ghostK*smoothstep(.75,.1,length(gu-.5));
        col+=texture2D(tRays,vUv).rgb*raysW*raysK;
        col*=paparan;col*=vec3(1.+suhu,1.,1.-suhu);
        col=aces(col);col=pow(col,vec3(1./2.2));
        float lu=dot(col,vec3(.2126,.7152,.0722));col*=mix(tintB,tintT,smoothstep(.15,.85,lu));
        col=(col-.5)*kontras+.5;col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,saturasi);col=col*(1.-lift)+lift;
        if(dalam>0.){float ld=dot(col,vec3(.2126,.7152,.0722));col*=1.-dalam*(1.-smoothstep(.0,.42,ld));}
        if(redam>0.){float m=max(dot(col,vec3(.2126,.7152,.0722)),1e-3),k=.76,x=max(m-k,0.),r=m>k?k+x/(1.+x*redam):m;col*=r/m;}
        col*=1.-vign*smoothstep(.12,.62,r2*1.6);
        float n=h(gl_FragCoord.xy+fract(waktu*7.13)*vec2(311.7,173.3))-.5;col+=n*grain*(1.2-lu);
        col=mix(col,warnaKilat,kilat);col+=(h(gl_FragCoord.xy*1.37)-.5)/255.;
        gl_FragColor=vec4(clamp(col,0.,1.),1.);}`,
      { tB: { value: null }, tDof: { value: null }, tD: { value: null }, tBloom: { value: null }, tRays: { value: null }, res: { value: new T3.Vector2() }, pakaiDof: { value: 1 },
        fokus: { value: 8 }, bukaan: { value: 12 }, cocMaks: { value: 18 }, bloomK: { value: 0.7 }, ghostK: { value: 0.2 }, raysK: { value: 0.5 }, raysW: { value: new T3.Color() },
        paparan: { value: 1 }, kontras: { value: 1 }, saturasi: { value: 1 }, suhu: { value: 0 }, tintB: { value: new T3.Color() }, tintT: { value: new T3.Color() },
        vign: { value: 0.3 }, aber: { value: 0.002 }, grain: { value: 0.03 }, lift: { value: 0 }, waktu: { value: 0 }, kilat: { value: 0 }, warnaKilat: { value: new T3.Color() }, tTinta: { value: null }, tinta: { value: 0 }, tintaTebal: { value: 1.6 }, tintaJauh: { value: 60 }, klar: { value: 0 }, redam: { value: 0 }, dalam: { value: 0 } });

    // ---------- matriks kamera frame sebelumnya (motion blur) ----------
    const vpCur = new T3.Matrix4(), vpPrev = new T3.Matrix4(); let tAkhir = null, adaPrev = false;
    const hitamRT = new T3.WebGLRenderTarget(1, 1, rtOpt);

    function render(t, keluar) {   // keluar: WebGLRenderTarget opsional (default layar)
      siapkan();
      camera.updateMatrixWorld(); const vpNow = new T3.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (t !== tAkhir) { const lompat = tAkhir == null || Math.abs(t - tAkhir) > 0.1 || t < tAkhir || P.potong; vpPrev.copy(lompat ? vpNow : vpCur); adaPrev = !lompat; tAkhir = t; }
      vpCur.copy(vpNow);
      const tm = R.toneMapping, ae = R.autoClear; R.toneMapping = T3.NoToneMapping;
      R.setRenderTarget(rtScene); R.clear(); R.render(scene, camera);
      R.toneMapping = tm;
      renderDepth(); if (P.tinta > 0) renderTinta();
      const pj = camera.projectionMatrix, h2 = new T3.Vector2(rtDepth.width, rtDepth.height);
      if (P.ao) { Object.assign(aoMat.uniforms, {}); aoMat.uniforms.tD.value = rtDepth.texture; aoMat.uniforms.res.value.copy(h2); aoMat.uniforms.rad.value = P.aoRadius; aoMat.uniforms.kuat.value = P.aoKuat * P.ao; aoMat.uniforms.proj.value.copy(pj); pass(aoMat, rtAO); }
      praMat.uniforms.tC.value = rtScene.texture; praMat.uniforms.tAO.value = rtAO.texture; praMat.uniforms.tD.value = rtDepth.texture; praMat.uniforms.res.value.set(W, H); praMat.uniforms.pakaiAO.value = P.ao ? 1 : 0; pass(praMat, rtA);
      let cur = rtA;
      if (P.mblur && adaPrev && P.rana > 0) { const u = mbMat.uniforms; u.tC.value = rtA.texture; u.tD.value = rtDepth.texture; u.vpPrev.value.copy(vpPrev); u.camW.value.copy(camera.matrixWorld); u.rana.value = P.rana * P.mblur; u.proj.value.copy(pj); pass(mbMat, rtB); cur = rtB; }
      const COCu = (u) => { u.fokus.value = P.fokus; u.bukaan.value = P.bukaan * P.dof; u.cocMaks.value = P.cocMaks; };
      if (P.dof) { const u = dofMat.uniforms; u.tC.value = cur.texture; u.tD.value = rtDepth.texture; u.res.value.copy(h2); COCu(u); pass(dofMat, rtDof); }
      // bloom
      terangMat.uniforms.tC.value = cur.texture; terangMat.uniforms.ambang.value = P.ambang; terangMat.uniforms.lutut.value = P.lutut; pass(terangMat, bl[0]);
      for (let i = 1; i < bl.length; i++) { turunMat.uniforms.tC.value = bl[i - 1].texture; turunMat.uniforms.px.value.set(1 / bl[i - 1].width, 1 / bl[i - 1].height); pass(turunMat, bl[i]); }
      for (let i = bl.length - 2; i >= 0; i--) { naikMat.uniforms.tC.value = bl[i + 1].texture; naikMat.uniforms.tB.value = bl[i].texture; naikMat.uniforms.px.value.set(0.5 / bl[i + 1].width, 0.5 / bl[i + 1].height); pass(naikMat, i ? bl[i] : rtA === cur ? rtB : rtA); if (!i) bl._hasil = rtA === cur ? rtB : rtA; }
      // god rays
      let raysK = 0;
      if (P.sinar) { const sp = P.sinarPos.clone().project(camera), dpn = P.sinarPos.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
        const kel = Math.max(Math.abs(sp.x), Math.abs(sp.y)); raysK = dpn ? P.sinarKuat * P.sinar * T3.MathUtils.clamp(1.6 - kel, 0, 1) : 0;
        if (raysK > 0.001) { rayMaskMat.uniforms.tC.value = cur.texture; rayMaskMat.uniforms.tD.value = rtDepth.texture; pass(rayMaskMat, rtRays2);
          rayMat.uniforms.tC.value = rtRays2.texture; rayMat.uniforms.pos.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); rayMat.uniforms.peluruhan.value = P.sinarPeluruhan; pass(rayMat, rtRays); } }
      const u = akhirMat.uniforms;
      u.tB.value = cur.texture; u.tDof.value = rtDof.texture; u.tD.value = rtDepth.texture; u.tBloom.value = bl._hasil.texture; u.tRays.value = raysK > 0.001 ? rtRays.texture : hitamRT.texture; u.res.value.set(W, H);
      u.pakaiDof.value = P.dof ? 1 : 0; COCu(u); u.bloomK.value = P.bloom; u.ghostK.value = P.ghost; u.raysK.value = raysK; u.raysW.value.copy(P.sinarWarna);
      u.paparan.value = P.paparan == null ? R.toneMappingExposure : P.paparan; u.kontras.value = P.kontras; u.saturasi.value = P.saturasi; u.suhu.value = P.suhu;
      u.tintB.value.copy(P.tintBayangan); u.tintT.value.copy(P.tintTerang); u.vign.value = P.vignette; u.aber.value = P.aberasi; u.grain.value = P.grain; u.lift.value = P.lift;
      u.waktu.value = t || 0; u.kilat.value = P.kilat; u.warnaKilat.value.copy(P.warnaKilat);
      u.tTinta.value = P.tinta > 0 ? rtTinta.texture : hitamRT.texture; u.tinta.value = P.tinta; u.tintaTebal.value = P.tintaTebal; u.tintaJauh.value = P.tintaJauh; u.klar.value = P.klarifikasi; u.redam.value = P.redam; u.dalam.value = P.dalam;
      pass(akhirMat, keluar || null); R.autoClear = ae;
    }

    function envDariLangit(langit, ukuran) {
      const pm = new T3.PMREMGenerator(R), sc = new T3.Scene(); const k = langit.clone(); k.material = langit.material; k.position.set(0, 0, 0); sc.add(k);   // langit dipusatkan: PMREM merender dari titik asal
      if (ukuran) sc.add(...ukuran);
      const rt = pm.fromScene(sc, 0.02); scene.environment = rt.texture; pm.dispose(); return rt.texture;
    }
    return { P, set: (o) => Object.assign(P, o), render, envDariLangit };
  }

  // ======================= ALAT KAMERA =======================
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ease = {
    linear: (x) => x,
    halus: (x) => x * x * (3 - 2 * x),
    keluar: (x) => 1 - Math.pow(1 - x, 3),
    masuk: (x) => x * x * x,
    ekspo: (x) => (x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2),
    sinema: (x) => { x = cl(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  };
  // lensa (mm) -> FOV vertikal untuk bingkai potret 9:16 (sensor full-frame diputar: 36 mm vertikal)
  const lensa = (mm) => (2 * Math.atan(18 / mm) * 180) / Math.PI;
  // kamera genggam: noise deterministik (jumlah sinus tak sebanding)
  function genggam(t, amp, cepat) {
    amp = amp == null ? 1 : amp; cepat = cepat || 1; const s = (a, b, c) => Math.sin(t * cepat * a + b) * 0.55 + Math.sin(t * cepat * c + b * 1.7) * 0.3 + Math.sin(t * cepat * (a + c) * 1.31 + b * 0.3) * 0.15;
    return { x: s(1.13, 0.4, 2.71) * 0.035 * amp, y: s(0.97, 2.1, 2.33) * 0.03 * amp, rx: s(1.41, 4.2, 3.07) * 0.006 * amp, ry: s(1.07, 1.3, 2.89) * 0.008 * amp, rz: s(0.83, 5.5, 1.97) * 0.005 * amp };
  }
  // daftar shot -> pasang kamera. shot: { t0, t1, dari:[p(x,y,z), l(x,y,z)], ke:[p,l], mm:[a,b], fokus:(fn|angka|"lihat"), bukaan, genggam, ease, roll:[a,b], orbit:{pusat,r,a0,a1,y} }
  function pasangShot(camera, shots, t, S) {
    let sh = shots[0]; for (const s of shots) if (t >= s.t0) sh = s;
    const k = (ease[sh.ease || "sinema"])(cl((t - sh.t0) / Math.max(0.001, sh.t1 - sh.t0), 0, 1));
    const lerpV = (a, b) => new V().fromArray(a).lerp(new V().fromArray(b || a), k);
    let pos, lihat;
    if (sh.orbit) { const o = sh.orbit, a = o.a0 + (o.a1 - o.a0) * k, r = o.r0 != null ? o.r0 + (o.r1 - o.r0) * k : o.r, y = o.y0 != null ? o.y0 + (o.y1 - o.y0) * k : o.y; const c = new V().fromArray(o.pusat); pos = new V(c.x + Math.sin(a) * r, y, c.z + Math.cos(a) * r); lihat = new V().fromArray(o.lihat || o.pusat); }
    else { pos = lerpV(sh.dari[0], sh.ke && sh.ke[0]); lihat = lerpV(sh.dari[1], sh.ke && sh.ke[1]); }
    if (sh.ikut) { const ofs = sh.ikut(t); if (ofs) { pos.add(ofs.p || new V()); lihat.add(ofs.l || ofs.p || new V()); } }
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(lihat);
    const g = genggam(t + (sh.t0 * 3.1), sh.genggam == null ? 0.6 : sh.genggam, sh.genggamCepat);
    camera.translateX(g.x); camera.translateY(g.y); camera.rotateX(g.rx); camera.rotateY(g.ry);
    const roll = sh.roll ? sh.roll[0] + ((sh.roll[1] == null ? sh.roll[0] : sh.roll[1]) - sh.roll[0]) * k : 0; camera.rotateZ(roll + g.rz);
    const mm = Array.isArray(sh.mm) ? sh.mm[0] + (sh.mm[1] - sh.mm[0]) * k : sh.mm || 35;
    camera.fov = lensa(mm); camera.updateProjectionMatrix();
    if (S) { S.P.potong = S.P._shot !== undefined && S.P._shot !== sh; S.P._shot = sh; }   // pergantian shot = cut -> motion blur dimatikan 1 frame
    if (S) { const f = typeof sh.fokus === "function" ? sh.fokus(t, k) : sh.fokus != null ? sh.fokus : pos.distanceTo(lihat); S.set({ fokus: f, bukaan: sh.bukaan != null ? sh.bukaan : S.P.bukaan }); }
    return { sh, k, pos, lihat };
  }

  // ======================= ATMOSFER =======================
  // debu melayang yang berkilau di sinar matahari (Points aditif, deterministik dari t)
  function debu(scene, pusat, ukuran, n, warna) {
    const g = new T3.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n); let sd = 7;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * ukuran[0]; a[i * 3 + 1] = r() * ukuran[1]; a[i * 3 + 2] = (r() - 0.5) * ukuran[2]; s[i] = r(); }
    g.setAttribute("position", new T3.BufferAttribute(a, 3)); g.setAttribute("acak", new T3.BufferAttribute(s, 1));
    const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending,
      uniforms: { t: { value: 0 }, warna: { value: new T3.Color(warna || 0xffd9a0) }, tinggi: { value: ukuran[1] }, skala: { value: 1 } },
      vertexShader: "attribute float acak;uniform float t,tinggi,skala;varying float vA;void main(){vec3 p=position;p.y=mod(p.y+t*(.05+acak*.12),tinggi);p.x+=sin(t*.7+acak*40.)*.25;p.z+=cos(t*.5+acak*23.)*.25;vec4 mv=modelViewMatrix*vec4(p,1.);float z=-mv.z;gl_PointSize=min(skala*(1.2+acak*2.)*90./z,5.);vA=(.35+.65*fract(acak*7.3))*(.6+.4*sin(t*2.+acak*60.))*smoothstep(1.5,4.,z);gl_Position=projectionMatrix*mv;}",
      fragmentShader: "uniform vec3 warna;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c);if(d>.25)discard;gl_FragColor=vec4(warna*vA*smoothstep(.25,0.,d)*1.6,1.);}" });
    const p = new T3.Points(g, m); p.position.copy(pusat); p.frustumCulled = false; scene.add(p); return p;
  }
  // berkas cahaya volumetrik palsu (kerucut aditif dengan pudar tepi & ujung)
  function berkas(par, dari, ke, rAtas, rBawah, warna, kuat) {
    const len = dari.distanceTo(ke), geo = new T3.CylinderGeometry(rAtas, rBawah, len, 32, 1, true); geo.translate(0, -len / 2, 0);
    const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
      uniforms: { warna: { value: new T3.Color(warna || 0xffe0b0) }, kuat: { value: kuat == null ? 0.35 : kuat }, t: { value: 0 } },
      vertexShader: "varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
      fragmentShader: "uniform vec3 warna;uniform float kuat,t;varying vec2 vU;varying vec3 vN,vV;void main(){float tepi=pow(abs(dot(vN,vV)),1.5);float uj=smoothstep(0.,.25,vU.y)*smoothstep(1.,.85,vU.y);float n=.85+.15*sin(vU.x*40.+t*.8)*sin(vU.x*17.-t*.5);gl_FragColor=vec4(warna*kuat*tepi*uj*n,1.);}" });
    const o = new T3.Mesh(geo, m); o.position.copy(dari); o.lookAt(ke); o.rotateX(-Math.PI / 2); par.add(o); return o;
  }

  Sinematik.ease = ease; Sinematik.lensa = lensa; Sinematik.genggam = genggam; Sinematik.pasangShot = pasangShot; Sinematik.debu = debu; Sinematik.berkas = berkas;
  window.Sinematik = Sinematik;
})();
