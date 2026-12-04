'use strict';
const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core');
const name='Keep in Touch – ديب مول';
const canonical='https://keep-in-touch-eg.web.app/keep-in-touch-deeb-mall/';
const target=process.argv[2]||'file:///'+path.join(__dirname,'index.html').replace(/\\/g,'/');
const expected={whatsapp:'https://wa.me/201223182569',facebook:'https://www.facebook.com/KEEPINTOUCH72/','whatsapp-group':'https://chat.whatsapp.com/HW6uR5zYOu4DMEjAQTkeuz',instagram:'https://www.instagram.com/walid12342800/',telegram:'https://web.telegram.org/a/#8928721071',tiktok:'https://vm.tiktok.com/ZS95BWc5p6XeR-bYPUt/',instapay:'https://ipn.eg/S/keepintouch/instapay/55Ad8a',location:'https://maps.app.goo.gl/rAeKvuHty3jz9MnZA'};
const widths=[280,320,344,360,375,390,393,402,412,414,428,430,480,667,768];
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
const results=[];
for(let i=0;i<widths.length;i+=5){const batch=await Promise.all(widths.slice(i,i+5).map(async width=>{
const p=await browser.newPage({viewport:{width,height:900},isMobile:true,hasTouch:true,acceptDownloads:true});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{const resp=await p.goto(target,{waitUntil:'domcontentloaded',timeout:20000});await p.locator('.cover img').evaluate(img=>img.decode());
const actual=await p.evaluate(()=>{const img=document.querySelector('.cover img'),r=img.getBoundingClientRect(),c=document.querySelector('.cover').getBoundingClientRect(),items=[...document.querySelectorAll('.tile')];return {title:document.querySelector('h1').innerText.replace(/\s+/g,' '),links:Object.fromEntries(items.map(el=>[el.dataset.id,el.getAttribute('href')])),tiles:items.length,within:items.every(el=>{const t=el.getBoundingClientRect();return t.left>=-1&&t.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1}),overflow:document.documentElement.scrollWidth>innerWidth+1,logo:img.naturalWidth===930&&img.naturalHeight===640&&r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1,recipient:document.querySelector('.payment-account strong').innerText,save:!!document.getElementById('save'),share:!!document.getElementById('share'),isolated:!['201552304431','01552304431','mohamed.mansour175505','KEEPINTOUCH72.2','mohamedelshabraw51','WRPARNSHWeSmmw7y8'].some(x=>document.documentElement.innerHTML.includes(x))}});
let vcard=true;if(width===390){const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#save').click()]);const v=fs.readFileSync(await download.path(),'utf8');vcard=v.includes('FN:'+name)&&v.includes('TEL;TYPE=CELL:+201223182569')&&v.includes('URL:'+canonical)&&v.includes('URL:https://maps.app.goo.gl/rAeKvuHty3jz9MnZA')&&!v.includes('201552304431');fs.mkdirSync(path.join(__dirname,'qa_screenshots'),{recursive:true});await p.screenshot({path:path.join(__dirname,'qa_screenshots','mall-390.png'),fullPage:true});}
const passed=actual.title===name&&actual.tiles===8&&Object.entries(expected).every(([k,v])=>actual.links[k]===v)&&actual.within&&!actual.overflow&&actual.logo&&actual.recipient==='keepintouch@instapay'&&actual.save&&actual.share&&actual.isolated&&vcard&&errors.length===0&&(!target.startsWith('https:')||resp.status()===200);
return {width,passed,vcard,actual,errors};}finally{await p.close();}
}));results.push(...batch);}
const report={target,passed:results.filter(x=>x.passed).length,total:results.length,failed:results.filter(x=>!x.passed)};
fs.writeFileSync(path.join(__dirname,'qa-mobile-results.json'),JSON.stringify({target,results},null,2));console.log(JSON.stringify(report));if(report.failed.length)process.exitCode=2;
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
