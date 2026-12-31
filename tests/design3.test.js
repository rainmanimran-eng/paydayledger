/* Version 3 screens: welcome, goals, payday split, categories, settings, backup, about. Writes screenshots to tests/out/v3-*.png */
const {page,rawKeys,chromium}=require('./run');
const shot=(p,n,full)=>p.screenshot({path:__dirname+'/out/v3-'+n+'.png',fullPage:!!full});
(async()=>{const b=await chromium.launch();const out=[];const ok=(n,v)=>out.push([n,v]);
 let p=await page(b,{});
 ok('welcome visible',await p.isVisible('#overlay.welcome'));await shot(p,'welcome');
 await p.click('[data-act=wl-lang][data-lang=bn]');await p.waitForTimeout(100);await shot(p,'welcome-bn');
 await p.click('[data-act=wl-lang][data-lang=en]');
 await p.click('[data-act=wl-start]');await p.waitForTimeout(200);ok('setup sheet',await p.isVisible('#s-sal'));
 await p.fill('#s-sal','3500');await p.click('[data-act=setup-go]');await p.waitForTimeout(300);
 ok('goal picker',await p.isVisible('.gtypes'));await shot(p,'goal-pick');
 await p.click('[data-act=gpick][data-type=house]');ok('name prefilled',await p.inputValue('#g-name'));
 await p.fill('#g-target','40000');await p.click('[data-act=gspan][data-n="60"]');await p.waitForTimeout(100);
 ok('result',await p.textContent('#g-result'));await shot(p,'goal-setup');
 await p.click('[data-act=goal-save]');await p.waitForTimeout(300);
 ok('split sheet',await p.isVisible('.splist'));ok('split text',(await p.textContent('#sheet')).slice(0,200));await shot(p,'split-1');
 await p.click('[data-act=split-save]');await p.waitForTimeout(500);
 ok('backup prompt',await p.isVisible('[data-act=bk-share]'));await shot(p,'backup-prompt');
 await p.click('#sheet [data-act=bk-save]');ok('exported',await p.evaluate(()=>window.__exported));
 await p.evaluate(()=>window.__native('file','{"state":"exported"}'));await p.waitForTimeout(200);
 // second goal
 await p.click('.nav [data-view=home]');await shot(p,'home');
 await p.click('.goalsbox [data-act=go]');await p.waitForTimeout(150);await p.click('[data-act=goal-new]');
 await p.waitForTimeout(150);await p.click('[data-act=gpick][data-type=home]');await p.fill('#g-target','8000');await p.fill('#g-start','4960');await p.click('[data-act=goal-save]');await p.waitForTimeout(200);
 await p.waitForTimeout(200);ok('goals page',await p.isVisible('.gsum'));await shot(p,'goals',true);
 await p.click('[data-act=split-open]');await p.waitForTimeout(150);await p.click('[data-act=sp-even]');ok('split status',await p.textContent('#sp-status'));await shot(p,'split-2');
 await p.click('[data-act=sp-plus] >> nth=0');ok('after plus',await p.textContent('#sp-status'));
 await p.click('[data-act=split-save]');await p.waitForTimeout(200);
 await p.click('.glist [data-act=goal-open] >> nth=0');await p.waitForTimeout(200);ok('goal detail',await p.isVisible('.ghead'));await shot(p,'goal-detail',true);
 await p.click('[data-act=takeout-open]');await p.fill('#to-amt','100');await p.click('[data-act=takeout-save]');await p.waitForTimeout(200);
 ok('history after take out',(await p.textContent('.card .rows')).slice(0,160));
 await p.click('[data-act=back]');await p.click('[data-act=back]');
 // expense with a custom category
 await p.click('.fab');await p.waitForTimeout(150);ok('cat grid',await p.$$eval('.catgrid .ct',x=>x.length));await shot(p,'entry');
 await p.click('[data-act=cat-new-entry]');await p.fill('#c-name','Gym');await p.click('[data-act=cicon][data-ic=gym]');await p.click('[data-act=ctint][data-tint=teal]');await shot(p,'custom-cat');
 await p.click('[data-act=cat-save]');await p.waitForTimeout(150);ok('custom selected',await p.$eval('.ct[aria-pressed=true] span',e=>e.textContent));
 await p.fill('#f-amount','120');await p.click('[data-act=esave]');await p.waitForTimeout(200);
 await shot(p,'home-2',true);
 // settings
 await p.click('.nav [data-view=plan]');await p.waitForTimeout(150);await shot(p,'settings',true);
 await p.click('[data-act=payday-open]');await p.click('[data-act=pd-day][data-n="28"]');await shot(p,'payday');await p.click('[data-act=pd-save]');ok('reminders sent',await p.evaluate(()=>window.__rem));
 await p.click('[data-act=go][data-to=backup]');await p.waitForTimeout(150);await shot(p,'backup',true);
 await p.click('[data-act=tg-pw]');await p.fill('#pw1','abcd');await p.fill('#pw2','abcd');await shot(p,'password');await p.click('[data-act=pw-save]');await p.waitForTimeout(150);
 ok('pw on',await p.getAttribute('[data-act=tg-pw]','aria-checked'));
 await p.click('[data-act=back]');await p.click('[data-act=go][data-to=about]');await p.waitForTimeout(150);await shot(p,'about',true);
 await p.click('[data-act=back]');
 for(const v of ['activity','stats','plan','home']){await p.click(`.nav [data-view=${v}]`);await p.waitForTimeout(150);ok(v+' raw keys',await rawKeys(p))}
 await p.click('.nav [data-view=stats]');await shot(p,'stats',true);
 ok('pro words',/\bPro\b|purchase|price|buy/i.test(await p.evaluate(()=>document.body.innerText)));
 const st=JSON.parse(await p.evaluate(()=>window.__store.data));require('fs').writeFileSync('/tmp/st.json',JSON.stringify(st));ok('stored v',st.v);ok('goals',st.settings.goals.map(g=>g.type+':'+g.status));ok('split',st.settings.split);
 ok('errs',p.errs);
 // languages at a small width
 for(const l of ['bn','ml','tl']){const q=await page(b,{lang:l,data:JSON.stringify(st)},'Galaxy S8');await q.waitForTimeout(400);if(await q.isVisible('.overlay.celebrate')){ok(l+' celebration',(await q.textContent('#overlay')).slice(0,120));await q.click('[data-act=cel-close]')}ok(l+' home keys',await rawKeys(q));await shot(q,'home-'+l,true);
   await q.click('.nav [data-view=plan]');await q.waitForTimeout(150);ok(l+' settings keys',await rawKeys(q));await shot(q,'settings-'+l,true);
   await q.click('.nav [data-view=home]');await q.click('.goalsbox [data-act=go]');await q.click('[data-act=goal-new]');await q.waitForTimeout(150);await shot(q,'goal-pick-'+l);
   ok(l+' errs',q.errs)}
 // dark mode
 const d=await page(b,{lang:'en',data:JSON.stringify(st),dark:true});await d.evaluate(()=>{document.documentElement.dataset.theme="dark"});await d.click('.nav [data-view=home]');await shot(d,'home-dark',true);ok('dark errs',d.errs);
 // migration from version 2 data
 const v2=JSON.stringify({v:2,months:{"2026-10":[{id:"a",type:"income",amount:9000,cat:"salary",note:"",date:"2026-10-01"},{id:"b",type:"save",amount:2000,cat:"goal",goalId:"g1",psf:true,note:"",date:"2026-10-02"}]},settings:{currency:"QAR",saveTarget:20,budgets:{},goals:[{id:"g1",name:"Laptop",type:"other",target:3000,start:500,status:"active",created:"2026-10-01",celebrated:[]},{id:"g2",name:"Trip",type:"wedding",target:5000,start:0,status:"paused",created:"2026-10-01",celebrated:[]}],recurring:[],custom:{expense:[{id:"x-1",name:"Pets",kind:"want"}],income:[]},onboarded:true}});
 const m=await page(b,{data:v2,lang:'en'});const ms=JSON.parse(await m.evaluate(()=>{window.__pl.save();return window.__store.data}));
 ok('migrated',[ms.v,ms.settings.payday,ms.settings.goals.length,ms.months["2026-10"].length,ms.settings.custom.expense[0]]);ok('welcome hidden for existing',!(await m.isVisible('#overlay.welcome')));ok('mig errs',m.errs);
 await m.waitForTimeout(400);if(await m.isVisible('.overlay.celebrate')){ok('mig celebration',(await m.textContent('#overlay')).slice(0,100));await shot(m,'celebrate');await m.click('[data-act=cel-close]')}await m.click('.nav [data-view=plan]');await shot(m,'migrated-settings',true);
 for(const o of out)console.log(JSON.stringify(o));await b.close()})();
