const { chromium } = require('@playwright/test');
const fs = require('node:fs/promises');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: {width: 1365, height: 900}, locale: 'et-EE' });
  page.on('console', msg => {if(msg.type()==='error') console.log('BROWSER ERROR:',msg.text().slice(0,250));});
  page.on('pageerror', err => console.log('PAGE ERROR:',err.message.slice(0,250)));
  async function report(label) {
    console.log('\n=== PAGE '+label+' ===');
    console.log('url', page.url(), 'title',await page.title());
    console.log('body', (await page.locator('body').innerText()).slice(0,2700).replace(/\n{3,}/g,'\n\n'));
    const selectors=['.logo-icon','.sb-results-total','.item-messagebox','.cart-products','.cartbtn-event.back','.cartbtn-event.forward','.order-qty','.order-total','.tbl-row','.icon-remove','.msg.msg-info','#top-search-text','#top-search-btn-wrap'];
    for(const s of selectors) console.log('selector',s,'count',await page.locator(s).count(),(await page.locator(s).first().allTextContents()).slice(0,1));
    const links=(await page.locator('a').evaluateAll(nodes=>nodes.map(x=>({text:(x.textContent||'').trim().slice(0,90),aria:x.getAttribute('aria-label'),title:x.getAttribute('title'),href:x.getAttribute('href')})).filter(x=>x.text||x.aria||x.title).slice(0,120)));
    console.log('links',JSON.stringify(links));
    const inputs=(await page.locator('input').evaluateAll(nodes=>nodes.map(x=>({id:x.id,name:x.name,placeholder:x.placeholder,type:x.type,value:x.value})).slice(0,55)));
    console.log('inputs',JSON.stringify(inputs));
    await fs.mkdir('diagnostic-results',{recursive:true});
    await page.screenshot({path:'diagnostic-results/'+label+'.png',fullPage:false}).catch(()=>{});
  }
  async function safely(label,fn) {try {await fn()}catch(err){console.log('STEP FAILED',label,err.message.slice(0,450))}}
  await safely('homepage',async()=>{
    await page.goto('https://www.kriso.ee/',{waitUntil:'domcontentloaded',timeout:45000});
    await report('home-before-consent');
    const consent=page.getByRole('button',{name:'Nõustun'});
    if(await consent.isVisible().catch(()=>false)) await consent.click({timeout:5000});
    await report('home');
  });
  const runSearch=async(term,label)=>{
    await safely('search-'+term,async()=>{
      const inp=page.locator('#top-search-text');
      await inp.fill(term,{timeout:12000});
      await page.locator('#top-search-btn-wrap').click({timeout:12000});
      await page.waitForLoadState('domcontentloaded',{timeout:15000}).catch(()=>{});
      await page.waitForTimeout(1400);
      await report(label);
    });
  };
  await runSearch('xqzwmfkj','no-results');
  await runSearch('tolkien','tolkien');
  await runSearch('9780307588371','isbn');
  await safely('music',async()=>{
    await page.goto('https://www.kriso.ee/cgi-bin/shop/musicsales.html',{waitUntil:'domcontentloaded',timeout:45000});
    await page.waitForTimeout(1200);
    await report('music');
    const kitarr=page.getByRole('link',{name:'Kitarr',exact:true});
    console.log('KITARR links',await kitarr.count());
    if(await kitarr.count()) {await kitarr.first().click({timeout:12000});await page.waitForTimeout(1000);await report('kitarr');}
  });
  await safely('cart',async()=>{
    await page.goto('https://www.kriso.ee/',{waitUntil:'domcontentloaded',timeout:45000});
    const inp=page.locator('#top-search-text');
    await inp.fill('harry potter',{timeout:12000});
    await page.locator('#top-search-btn-wrap').click({timeout:12000});
    await page.waitForTimeout(1200);
    console.log('ADD links',await page.getByRole('link',{name:'Lisa ostukorvi'}).count());
    if(await page.getByRole('link',{name:'Lisa ostukorvi'}).count()) {
      await page.getByRole('link',{name:'Lisa ostukorvi'}).first().click({timeout:12000});
      await page.waitForTimeout(700);
      await report('cart-first-add');
      if(await page.locator('.cartbtn-event.forward').isVisible().catch(()=>false)) {
        await page.locator('.cartbtn-event.forward').click({timeout:12000});
        await report('cart-view');
      }
    }
  });
  await browser.close();
})().catch(err=>{console.error(err);process.exit(1)});
