const {page,rawKeys,chromium}=require('./run');
const fs=require('fs');
(async()=>{const b=await chromium.launch();
 for(const lang of ['en','bn','ml','tl']){
  for(const dev of ['Galaxy S5','Pixel 7']){ // 360px small phone + normal phone
   const p=await page(b,{lang},dev);const res={lang,dev,keys:[],overflow:[]};
   const screens=[['home',null],['activity',null],['stats',null],['plan',null]];
   for(const [v] of screens){
    await p.click(`.nav [data-view=${v}]`);await p.waitForTimeout(120);
    res.keys.push(...await rawKeys(p));
    res.overflow.push(...await p.evaluate((v)=>{const o=[];document.querySelectorAll('button,.label,.chip,.pill,h2,.seg button,.nav button span').forEach(el=>{if(el.offsetParent&&el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflow!=='visible'||el.scrollWidth>el.clientWidth+2&&el.closest('.nav'))o.push(v+':'+el.textContent.trim().slice(0,30)+' '+el.scrollWidth+'>'+el.clientWidth)});return o},v));
    if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-${v}.png`,fullPage:v!=='home'});
   }
   // open sheets: entry, setup, goal
   await p.click('.nav [data-view=home]');await p.click('[data-act=setup]');await p.waitForTimeout(150);
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-setup.png`});
   await p.fill('#s-sal','9000');await p.click('[data-act=setup-go]');await p.waitForTimeout(200);
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-goal.png`,fullPage:true});
   res.keys.push(...await rawKeys(p));
   await p.click('[data-act=gpick][data-type=house]');await p.fill('#g-target','40000');await p.click('[data-act=gspan][data-n="36"]');
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-goal-setup.png`,fullPage:true});
   await p.click('[data-act=goal-save]');await p.waitForTimeout(200);
   res.keys.push(...await rawKeys(p));
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-payday.png`});
   await p.click('[data-act=split-save]');await p.waitForTimeout(500);
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-backup-prompt.png`});
   res.keys.push(...await rawKeys(p));await p.click('#sheet [data-act=close]');await p.waitForTimeout(150);
   await p.click('.fab');await p.click('[data-act=ecat][data-cat=senthome]');res.keys.push(...await rawKeys(p));
   if(dev==='Galaxy S5')await p.screenshot({path:`${__dirname}/out/l-${lang}-entry.png`});
   res.overflow.push(...await p.evaluate(()=>{const o=[];document.querySelectorAll('#sheet button,#sheet label').forEach(el=>{if(el.scrollWidth>el.clientWidth+2)o.push('sheet:'+el.textContent.trim().slice(0,30))});return o}));
   res.errs=p.errs;console.log(JSON.stringify(res));await p.context().close();
  }}
 await b.close()})();
