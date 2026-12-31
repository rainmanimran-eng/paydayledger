const {page,chromium}=require('./run');
const fs=require('fs');
const load=c=>{const s=fs.readFileSync(require('path').resolve(__dirname,`../app/src/main/assets/i18n/${c}.js`),'utf8');return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))};
(async()=>{const b=await chromium.launch();const out=[];
 const v1=JSON.stringify({months:{},settings:{currency:"QAR",saveTarget:20,budgets:{},goals:[{id:"g1",name:"Shop",target:3000,start:500,status:"active",type:"business",created:"2026-09-01",celebrated:[]}],recurring:[],custom:{expense:[],income:[]},onboarded:true}});
 // A) PRO OFF: no pro strings anywhere, in any language
 for(const lang of ['en','bn','ml','tl']){
  const L=load(lang);const proTexts=Object.entries(L).filter(([k])=>/^(pro_|pdf_|theme)/.test(k)).map(([,v])=>v.replace(/\{.*?\}/g,'').trim()).filter(x=>x.length>3);
  const p=await page(b,{lang,data:v1.replace('"onboarded":true','"onboarded":true')});
  let all='';for(const v of ['home','activity','stats','plan']){await p.click(`.nav [data-view=${v}]`);await p.waitForTimeout(80);all+=await p.evaluate(()=>document.body.innerText)}
  await p.click('[data-act=go][data-to=goals]');await p.click('[data-act=goal-new]');await p.waitForTimeout(80);all+=await p.evaluate(()=>document.body.innerText);await p.click('[data-act=close]');await p.click('[data-act=back]');
  const leaks=proTexts.filter(x=>all.includes(x));
  out.push(['PRO OFF '+lang+' leaks',leaks, 'billing calls?', await p.evaluate(()=>typeof window.__proCalled)]);
  if(lang==='en'){await p.screenshot({path:__dirname+'/out/p-off-plan.png',fullPage:true});}
  await p.context().close();
 }
 // B) PRO ON, not bought: Pro rows show, themes are gated, but more goals are free for everyone
 let p=await page(b,{lang:'en',pro:true,isPro:false,data:v1});
 await p.click('.nav [data-view=plan]');
 out.push(['pro on: rows',await p.evaluate(()=>document.body.innerText.match(/Payday Ledger Pro|PDF report|Colour theme/g))]);
 await p.click('[data-act=go][data-to=goals]');await p.click('[data-act=goal-new]');out.push(['second goal is free',await p.isVisible('.gtypes')]);
 await p.click('[data-act=close]');await p.click('[data-act=back]');
 await p.click('[data-act=palette][data-p=sea]');out.push(['theme gated',await p.isVisible('#sheet [data-act=pro-open]')]);
 await p.click('#sheet [data-act=pro-open]');out.push(['pro sheet',await p.textContent('#sheet')]);
 await p.screenshot({path:__dirname+'/out/p-on-sheet.png'});
 await p.click('[data-act=close]');
 await p.click('.fab');await p.fill('#f-amount','20');await p.click('[data-act=esave]');out.push(['expense ok sheet closed',await p.isHidden('#scrim')]);
 await p.context().close();
 // C) PRO ON + bought
 p=await page(b,{lang:'en',pro:true,isPro:true,data:v1});
 await p.click('.nav [data-view=plan]');await p.click('[data-act=palette][data-p=berry]');out.push(['palette',await p.evaluate(()=>document.documentElement.dataset.palette)]);
 await p.context().close();
 // D) backup page and events from the phone
 p=await page(b,{lang:'en',data:v1,bs:{last:1763600000000,kind:'share',hasPassword:true},copies:[{name:"weekly-1.json",time:1763500000000,kind:"weekly"},{name:"before-restore-1.json",time:1763400000000,kind:"before"}]});
 await p.click('.nav [data-view=plan]');await p.click('[data-act=go][data-to=backup]');await p.waitForTimeout(100);
 out.push(['backup page',(await p.evaluate(()=>document.getElementById('view').innerText)).replace(/\n/g,' | ').slice(0,600)]);
 await p.click('[data-act=bk-share]');out.push(['share called',await p.evaluate(()=>window.__shared)]);
 await p.click('[data-act=bk-restore]');out.push(['import called',await p.evaluate(()=>window.__import)]);
 await p.evaluate(()=>window.__native('file',JSON.stringify({state:'needPassword'})));out.push(['unlock sheet',await p.textContent('#sheet')]);
 await p.fill('#pwu','secret');await p.click('[data-act=unlock-go]');out.push(['unlock sent',await p.evaluate(()=>window.__unlock)]);
 await p.evaluate(()=>window.__native('file',JSON.stringify({state:'badPassword'})));out.push(['bad password',await p.textContent('#sheet')]);
 await p.evaluate(()=>window.__native('file',JSON.stringify({state:'importRead',summary:{entries:42,goals:2,savedAt:1763600000000}})));
 out.push(['import confirm',await p.textContent('#sheet')]);
 await p.evaluate(()=>window.__native('file',JSON.stringify({state:'error',code:'badfile'})));out.push(['err toast',await p.textContent('#toast')]);
 await p.click('[data-act=close]');await p.click('[data-act=tg-pw]');out.push(['turning lock off asks first',await p.textContent('#sheet')]);
 await p.screenshot({path:__dirname+'/out/p-backup.png',fullPage:true});
 out.push(['errs',p.errs]);
 // E) RTL smoke test (pretend Urdu): dir=rtl
 await p.evaluate(()=>{document.getElementById('scrim').hidden=true;document.documentElement.dir='rtl'});await p.click('.nav [data-view=home]');await p.screenshot({path:__dirname+'/out/p-rtl.png'});
 for(const o of out)console.log(JSON.stringify(o));await b.close()})();
