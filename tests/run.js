const {chromium:_ch,devices}=require('playwright');
// Use a locally installed Chrome when PW_CHROME is set (for machines that can't download Playwright's browser)
const chromium={launch:(o)=>_ch.launch(Object.assign({},o||{},process.env.PW_CHROME?{executablePath:process.env.PW_CHROME}:{}))};
const path=require('path');const ROOT='file://'+path.resolve(__dirname,'../app/src/main/assets/index.html');
const mock=(opts)=>`(function(){const o=${JSON.stringify(opts)};const store=window.__store={data:o.data||"",lang:o.lang||"",bs:o.bs||{last:0,hasPassword:false}};
window.Android={isDark:()=>!!o.dark,loadData:()=>store.data,saveData:(j)=>{store.data=j;return "ok"},getLang:()=>store.lang,setLang:(l)=>{store.lang=l},
proEnabled:()=>!!o.pro,isPro:()=>!!o.isPro,proPrice:()=>"QAR 9.99",listLocalCopies:()=>JSON.stringify(o.copies||[]),
backupStatus:()=>JSON.stringify(store.bs),setBackupPassword:(p)=>{store.bs.hasPassword=true;return "ok"},clearBackupPassword:()=>{store.bs.hasPassword=false},
setReminders:(j)=>{window.__rem=JSON.parse(j)},setWeekly:(b)=>{window.__weekly=b},appVersion:()=>"3.0",openStore(){window.__rate=1},
getPhoto:()=>"",deletePhoto:()=>{},pickPhoto:()=>{},shareCsv:()=>{window.__csv=1},exportBackup(){window.__exported=(window.__exported||0)+1},shareBackup(){window.__shared=(window.__shared||0)+1},importBackup(){window.__import=1},unlockImport(p){window.__unlock=p},applyImport(){}};
if(o.v1)localStorage.setItem("payday-ledger-qar-v1",o.v1);if(o.lang&&!o.fresh)localStorage.setItem("payday-ledger-welcomed","1");})();`;
async function page(b,opts,dev){const c=await b.newContext({...devices[dev||'Pixel 7']});await c.addInitScript(mock(opts||{}));const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});await p.goto(ROOT);await p.waitForTimeout(400);return p}
async function rawKeys(p){return p.evaluate(()=>{const tx=document.body.innerText;return (tx.match(/\b[a-z]+_[a-z0-9_]+\b/g)||[]).filter(x=>!/^(payday|pl_)/.test(x))})}
module.exports={page,rawKeys,chromium};
