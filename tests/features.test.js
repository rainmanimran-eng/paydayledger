const {page,rawKeys,chromium}=require('./run');
(async()=>{const b=await chromium.launch();const out=[];
 // 1 first launch: welcome screen
 let p=await page(b,{});
 out.push(['welcome visible',await p.isVisible('#overlay.welcome')]);
 await p.click('[data-act=wl-lang][data-lang=en]');await p.evaluate(()=>{localStorage.setItem('payday-ledger-welcomed','1');document.getElementById('overlay').dataset.lock='';document.getElementById('overlay').hidden=true});
 out.push(['demo home keys',await rawKeys(p)]);
 for(const v of ['activity','stats','plan']){await p.click(`.nav [data-view=${v}]`);await p.waitForTimeout(150);out.push([v+' keys',await rawKeys(p)])}
 await p.click('.nav [data-view=stats]');await p.screenshot({path:__dirname+'/out/d-stats.png',fullPage:true});
 await p.click('.nav [data-view=home]');await p.screenshot({path:__dirname+'/out/d-home.png'});
 // setup flow
 await p.click('[data-act=setup]');await p.fill('#s-sal','12000');await p.click('[data-act=setup-go]');await p.waitForTimeout(300);
 out.push(['goal picker after setup',await p.isVisible('.gtypes')]);
 await p.click('[data-act=gpick][data-type=house]');await p.fill('#g-name','House in Sylhet');await p.fill('#g-target','50000');await p.fill('#g-start','5000');
 const d=new Date();d.setMonth(d.getMonth()+20);await p.fill('#g-date',d.toISOString().slice(0,10));
 await p.click('[data-act=goal-save]');await p.waitForTimeout(300);
 out.push(['payday sheet',await p.textContent('#sheet')]);
 const sug=await p.inputValue('[id^=sp-]');out.push(['suggest',sug]);
 await p.click('[data-act=split-save]');await p.waitForTimeout(500);
 out.push(['backup prompt',await p.isVisible('[data-act=bk-share]')]);await p.click('#sheet [data-act=close]');
 await p.screenshot({path:__dirname+'/out/s-home.png'});
 out.push(['home text',(await p.textContent('.goalsbox')).slice(0,300)]);
 // sent home yes
 await p.click('.fab');await p.click('[data-act=ecat][data-cat=senthome]');out.push(['sent ask',await p.isVisible('[data-act=sent-yes]')]);
 await p.fill('#f-amount','10000');await p.click('[data-act=sent-yes]');await p.click('[data-act=esave]');await p.waitForTimeout(600);
 out.push(['celebration',await p.isVisible('#overlay'), (await p.textContent('#overlay')).slice(0,200)]);
 await p.screenshot({path:__dirname+'/out/s-cel.png'});
 await p.click('[data-act=cel-close]');
 await p.click('.nav [data-view=stats]');await p.waitForTimeout(200);
 out.push(['whatif',await p.textContent('.whatif')]);
 await p.$eval('#wi',el=>{el.value=1000;el.dispatchEvent(new Event('input',{bubbles:true}))});
 out.push(['whatif out',await p.textContent('#wi-out')]);
 await p.screenshot({path:__dirname+'/out/s-stats.png',fullPage:true});
 out.push(['stats keys',await rawKeys(p)]);
 // more goals are free
 await p.click('.nav [data-view=plan]');await p.click('[data-act=go][data-to=goals]');await p.click('[data-act=goal-new]');out.push(['second goal picker',await p.isVisible('.gtypes')]);await p.click('[data-act=close]');await p.click('[data-act=back]');
 out.push(['plan keys',await rawKeys(p)]);
 out.push(['pro words visible',/Pro|purchase|price|buy/i.test(await p.evaluate(()=>document.body.innerText))]);
 await p.screenshot({path:__dirname+'/out/s-plan.png',fullPage:true});
 out.push(['stored v',JSON.parse(await p.evaluate(()=>window.__store.data)).v]);
 out.push(['errs',p.errs]);
 // 2 migration from v1
 const v1=JSON.stringify({months:{"2026-10":[{id:"a",type:"income",amount:9000,cat:"salary",note:"Salary",date:"2026-10-01"},{id:"b",type:"save",amount:2000,cat:"goal",goalId:"g1",note:"Pay yourself first",date:"2026-10-02"}]},settings:{currency:"QAR",saveTarget:20,budgets:{},goals:[{id:"g1",name:"Laptop",target:3000,start:500},{id:"g2",name:"Trip",target:5000,start:0}],recurring:[],custom:{expense:[],income:[]},onboarded:true}});
 p=await page(b,{v1,lang:"en"});
 const st=JSON.parse(await p.evaluate(()=>window.__store.data));
 out.push(['migrated',st.v,st.settings.goals.map(g=>g.name+':'+g.status+':'+JSON.stringify(g.celebrated)),st.months["2026-10"].map(e=>e.note+'/'+e.psf)]);
 out.push(['overlay after migrate',await p.isVisible('#overlay')]);out.push(['errs2',p.errs]);
 for(const o of out)console.log(JSON.stringify(o));await b.close()})();
