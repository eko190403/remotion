const { chromium } = require("playwright"), path=require("path");
(async()=>{const br=await chromium.launch({headless:true,args:["--use-gl=angle","--ignore-gpu-blocklist"]});const pg=await br.newPage({viewport:{width:270,height:480}});
const err=[];pg.on("pageerror",e=>err.push("pageerror "+e.message));pg.on("console",m=>{if(m.type()==="error"&&!/GL_INVALID|WebGL/.test(m.text()))err.push("c: "+m.text())});
await pg.goto("file://"+path.join(process.cwd(),"Lebah_Melon.html"));
try{await pg.waitForFunction(()=>window.LebahMelon,null,{timeout:60000});}catch(e){console.log(err.join("\n"));process.exit(1)}
const r=await pg.evaluate(()=>{const A=window.LebahMelon,out=[];A.SHOT.forEach((s,i)=>{for(const f of [0.1,0.5,0.95]){try{A.render(s.t0+s.d*f)}catch(e){out.push((i+1)+" "+s.n.slice(0,30)+" @"+f+": "+e.message);break}}});return out;});
console.log(r.join("\n")||"tanpa error aksi");console.log(err.slice(0,15).join("\n"));await br.close();})();
