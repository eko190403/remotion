const { chromium } = require("playwright"), path=require("path");
(async()=>{const br=await chromium.launch({headless:false,args:["--use-gl=angle","--use-angle=d3d11"]});const pg=await br.newPage({viewport:{width:360,height:640}});
await pg.goto("file://"+path.join(process.cwd(),"Lebah_Melon.html"));await pg.waitForFunction(()=>window.LebahMelon,null,{timeout:60000});
const L=await pg.evaluate(()=>{const S=window.LebahMelon.SHOT||[];return S.map(s=>[+(s.t||0).toFixed(2),s.n]);});console.log(L.map(x=>x.join(" ")).join("\n"));await br.close();})();
