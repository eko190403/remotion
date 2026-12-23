/* Lab gerak terpisah: tujuh kartu untuk menguji ancang-ancang, reaksi, gesture, tarikan, dan pose tahan. */
(() => {
  "use strict";
  const T3 = THREE, V = T3.Vector3, P = Math.PI, D = 4, NAMA = [
    "1 · Joni waspada, lalu menangkap petunjuk",
    "2 · Bisik kecil berubah jadi ramalan",
    "3 · Pak RT kaget saat payung jatuh",
    "4 · Hitung mundur dan tunjuk bukti",
    "5 · Remaja menarik kentongan",
    "6 · Joni tarik saklar, tubuh ikut tertarik",
    "7 · Poker face lalu ajak penonton"
  ];
  const { scene, camera, S, key } = StudioLab(); camera.near = 0.03;
  const tk = (n) => { const k = Rig3D.buat(n); scene.add(k.root); return k; };
  const joni = tk("joni"), rt = tk("pak_rt"), ijah = tk("mak_ijah"), teen = tk("warga_pemuda");
  const ALL = [joni, rt, ijah, teen], G = GerakRamalan, L = Sinematik.lensa;
  const mat = (hex) => new T3.MeshStandardMaterial({ color: new T3.Color(hex).convertSRGBToLinear(), roughness: 0.55 });
  const box = (w, h, d, x, y, z, m) => { const o = new T3.Mesh(new T3.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const pole = box(0.12, 2.4, 0.12, 1.2, 1.2, -0.7, mat("#674a31"));
  const umbrella = new T3.Group(); scene.add(umbrella); umbrella.position.set(1.2, 2.65, -0.7);
  const canopy = new T3.Mesh(new T3.SphereGeometry(0.68, 20, 12, 0, P*2, 0, P/2), mat("#b94236")); canopy.scale.y = 0.42; umbrella.add(canopy);
  const timer = box(0.9, 0.75, 0.2, 1.5, 1.1, -0.5, mat("#dfb659"));
  const fence = box(3.8, 1.2, 0.14, 0.2, 0.6, -1.0, mat("#765437"));
  const sticks = [-0.75, 0, 0.75].map((x) => box(0.1, 0.1, 1.25, x, 1.55, -0.7, mat("#805b39")));
  const panel = box(1.2, 1.6, 0.18, -1.65, 1.4, -0.9, mat("#39536a"));
  const lever = box(0.11, 0.65, 0.12, -1.65, 1.35, -0.72, mat("#c64437"));
  const marker = (x,y,z,color) => { const o = new T3.Mesh(new T3.SphereGeometry(0.09,12,8),new T3.MeshBasicMaterial({color}));o.position.set(x,y,z);scene.add(o);return o; };
  const clueUmbrella = marker(1.2,2.4,-0.5,0xffd21a), clueTimer = marker(1.5,1.55,-0.3,0xffd21a), clueFence = marker(0.8,1.7,-0.8,0xffd21a), clueLever = marker(-1.65,1.8,-0.55,0xffd21a);
  let cam = [0,1.5,5,0,1,0,30];
  const cameraAt = (p,l,mm) => { cam=[p[0],p[1],p[2],l[0],l[1],l[2],mm||30]; };
  function pose(t) {
    const i=Math.min(NAMA.length-1,Math.floor(t/D)),u=t-i*D, base=i*D;
    ALL.forEach((k)=>{k.root.visible=false;k.root.position.set(0,0,0);k.root.rotation.set(0,0,0);k.setEkspresiLangsung("kalem");k.lihat(null);k.st.mulutTambah=0;k.tangan("L","santai");k.tangan("R","santai");});
    [pole,umbrella,timer,fence,...sticks,panel,lever,clueUmbrella,clueTimer,clueFence,clueLever].forEach((o)=>o.visible=false);
    const show=(...ks)=>ks.forEach(k=>k.root.visible=true), target=(o)=>o.position.clone();
    if(i===0){
      show(joni,rt);umbrella.visible=clueUmbrella.visible=true;
      G.siaga(joni,t,u,{asal:[-0.7,0.2],arah:0,petunjuk:target(clueUmbrella)});
      G.kaget(rt,t,u,{asal:[0.8,0.8],arah:0.2,tunggu:0.65,target:joni.posisi("kepala")});
      cameraAt([-2.5,1.8,5],[0.2,1.15,-0.1],28);
    }else if(i===1){
      show(joni,rt);umbrella.visible=clueUmbrella.visible=true;
      G.meramal(joni,t,u,{asal:[-0.45,0.2],arah:0,petunjuk:target(clueUmbrella)});
      G.tahan(rt,t,u,{asal:[0.85,0.65],arah:0.2});
      cameraAt([-2.1,1.55,3.8],[0.15,1.2,-0.05],31);
    }else if(i===2){
      show(joni,rt);umbrella.visible=clueUmbrella.visible=true;
      G.tunjuk(joni,t,u,{asal:[-0.65,0.2],arah:0,target:target(clueUmbrella),s:"L"});
      const jatuh=ss((u-0.65)/0.55);umbrella.position.y=2.65-1.1*jatuh;umbrella.rotation.z=-0.85*jatuh;
      G.kaget(rt,t,u,{asal:[0.85,0.65],arah:0.2,tunggu:0.55,target:target(clueUmbrella)});
      cameraAt([-1.9,1.65,4.0],[0.35,1.4,-0.2],29);
    }else if(i===3){
      show(joni,ijah);timer.visible=clueTimer.visible=true;
      G.meramal(joni,t,u,{asal:[-0.65,0.2],arah:0,petunjuk:target(clueTimer)});
      G.siaga(ijah,t,u,{asal:[0.85,0.35],arah:P,petunjuk:target(clueTimer)});
      cameraAt([-2.2,1.45,3.7],[0.25,1.05,0],30);
    }else if(i===4){
      show(joni,teen);fence.visible=clueFence.visible=true;sticks.forEach(o=>o.visible=true);
      const fall=ss((u-0.7)/0.55);sticks.forEach((o,j)=>{o.rotation.x=fall*(j+1)*0.22;o.position.y=1.55-fall*(j+1)*0.12;});
      G.tunjuk(teen,t,u,{asal:[0.8,0.2],arah:P,target:target(clueFence),s:"L"});
      G.kaget(joni,t,u,{asal:[-0.8,0.15],arah:0,tunggu:0.4,target:target(clueFence)});
      cameraAt([-2.0,1.7,4.6],[0.15,1.15,-0.25],27);
    }else if(i===5){
      show(joni,rt);panel.visible=lever.visible=clueLever.visible=true;
      lever.rotation.z=0.15-0.9*ss((u-0.5)/0.42);
      G.tarik(joni,t,u,{asal:[-0.7,0.15],arah:0,target:target(clueLever),tanganKiri:true});
      G.kaget(rt,t,u,{asal:[0.8,0.65],arah:0.3,tunggu:0.8,target:target(clueLever)});
      cameraAt([-2.7,1.65,4.5],[-0.65,1.3,-0.4],29);
    }else{
      show(joni);G.tahan(joni,t,u,{asal:[0,0.2],arah:0});
      if(u>2.0)G.tunjuk(joni,t,u-2.0,{asal:[0,0.2],arah:0,target:new V(0,1.3,4),s:"R"});
      cameraAt([-1.0,1.5,3.4],[0,1.1,0.2],32);
    }
    return i;
  }
  const ss=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  function update(t){
    t=Math.max(0,Math.min(28-.001,t));const i=pose(t);ALL.forEach(k=>k.root.visible&&k.update(t,1/30));
    camera.position.set(cam[0],cam[1],cam[2]);camera.lookAt(cam[3],cam[4],cam[5]);camera.fov=L(cam[6]);camera.updateProjectionMatrix();
    key.target.position.set(cam[3],cam[4],cam[5]);key.target.updateMatrixWorld();key.position.set(cam[3]+2.5,cam[4]+3.0,cam[5]+3.2);
    S.set({saturasi:1.05,kontras:1.04,suhu:0.03,vignette:0.22});S.render(t);
    const title=document.getElementById("card");title.textContent=NAMA[i];
    const label=document.getElementById("time");if(label)label.textContent=t.toFixed(1)+" · "+NAMA[i];
  }
  let main=false,t0=0,tm=0;const seek=document.getElementById("seek"),btn=document.getElementById("play");seek.max=28;
  btn.onclick=()=>{main=!main;btn.textContent=main?"❚❚ Jeda":"▶ Putar lab";t0=performance.now()/1000-tm;};
  seek.oninput=()=>{tm=+seek.value;update(tm);t0=performance.now()/1000-tm;};
  (function loop(){requestAnimationFrame(loop);if(main){tm=(performance.now()/1000-t0)%28;seek.value=tm;update(tm);}})();
  window.LabGerakRamalan={update,render:update,DUR:28};update(0.4);
})();
