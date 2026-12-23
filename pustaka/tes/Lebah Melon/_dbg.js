const { chromium } = require("playwright"), path=require("path");
(async()=>{const br=await chromium.launch({headless:false,args:["--use-gl=angle","--use-angle=d3d11"]});const pg=await br.newPage({viewport:{width:360,height:640}});
pg.on("console",m=>{if(!/WebGL|clearcoat/.test(m.text()))console.log(m.text())});
await pg.goto("file://"+path.join(process.cwd(),"Lebah_Melon.html"));await pg.waitForFunction(()=>window.LebahMelon,null,{timeout:60000});
await pg.evaluate(()=>{const N=window.LebahMelon.N; console.log(Object.keys(N).join(",")); const k=N.wulanS||N[Object.keys(N)[1]]; const seen=new Map();
 k.root.traverse(m=>{ if(m.isMesh){const key=m.material.uuid; if(!seen.has(key)) seen.set(key,[m.material.type,m.material.color?m.material.color.getHexString():'',m.material.map?1:0,m.geometry.type,m.material.name||'',m.material.emissive?m.material.emissive.getHexString():'',m.onBeforeRender?1:0, (m.material.onBeforeCompile+'').length]); }});
 console.log(JSON.stringify([...seen.values()]));});
await br.close();})();
