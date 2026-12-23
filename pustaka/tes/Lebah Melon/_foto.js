const { chromium } = require("playwright"), path=require("path"); const ts=process.argv.slice(2).map(Number);
(async()=>{const br=await chromium.launch({headless:false,args:["--use-gl=angle","--use-angle=d3d11","--ignore-gpu-blocklist"]});const pg=await br.newPage({viewport:{width:360,height:640}});
await pg.goto("file://"+path.join(process.cwd(),"Lebah_Melon.html"));await pg.waitForFunction(()=>window.LebahMelon,null,{timeout:60000});await pg.addStyleTag({content:"#ui,#player{display:none!important}"});
for(const t of ts){const info=await pg.evaluate((t)=>{window.LebahMelon.render(t);const k=window.LebahMelon.S?null:null;const kb=window.LebahMelon.SHOT&&null;const sc=window.LebahMelon.K?null:null;const o=[];return o;},t);await pg.screenshot({path:"_cek/f_"+t+".png"});}
await br.close();})();
