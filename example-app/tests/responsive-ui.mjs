import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFile, mkdir} from 'node:fs/promises';
await mkdir(new URL('../responsive-previews/',import.meta.url),{recursive:true});
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const page=await browser.newPage();
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8123')&&route.request().resourceType()!=='script'&&(!process.env.RESPONSIVE_NO_MEDIA||route.request().resourceType()!=='image')?route.continue():route.abort());
 for(const width of (process.env.RESPONSIVE_WIDTHS || '320,375,390,768,820,1024,1366').split(',').map(Number)) {
  await page.setViewportSize({width,height:900});
  for(const path of ['/home','/about-us','/learn-to-trade','/learntrading','/contact-us','/login','/profile','/community','/register','/forgot-password','/reset-password','/learn-to-trade/courses','/learntrading/market-structure','/members/11111111-1111-4111-8111-111111111111']) {
   await page.goto('http://127.0.0.1:8123'+path,{waitUntil:'domcontentloaded'});
   assert.equal((await page.locator('body').count()),1);
   assert.equal(new URL(page.url()).pathname,path,'Check the intended page rather than a redirect');
   if(!await page.locator('.navbar-toggle').count())await page.addScriptTag({content:await readFile(new URL('../resources/js/navbar.js',import.meta.url),'utf8')});
   if(width<=1100){
    const toggle=page.getByRole('button',{name:'Menu',exact:true});
    await toggle.click({timeout:5000}).catch(error=>{throw new Error(`${width}px ${path}: ${error.message}`);});
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('.navbar-links').isVisible(),true);
    const logo=await page.locator('.navbar-brand').boundingBox(),button=await toggle.boundingBox();
    assert.ok(logo.x+logo.width<=button.x,'Logo and menu must not overlap');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.navbar-links').isVisible(),false);
   }
   await page.evaluate(()=>{
    for(const selector of ['#profile-content','[data-member-content]','[data-member-about]','[data-member-stats]']) {const el=document.querySelector(selector);if(el)el.hidden=false;}
    for(const [selector,value] of Object.entries({'#profile-heading':'Alex Morgan','#profile-handle':'@alexmorgan','#profile-email':'alex.morgan@example.com','#member-profile-title':'Alex Morgan','[data-member-handle]':'@alexmorgan','[data-member-bio]':'Learning about trading and sharing ideas with the community.'})){const el=document.querySelector(selector);if(el)el.textContent=value;}
    const avatar=document.querySelector('#avatar-picker');if(avatar)avatar.hidden=false;
    const posts=document.querySelector('[data-activity-posts]');if(posts)posts.innerHTML='<article class="community-post"><header class="community-post-header">Example member</header><p>'+('Long content '.repeat(25))+'</p></article>';
   });
   const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+2 && getComputedStyle(el).position!=='absolute' && !el.closest('.course-library-track')).slice(0,5).map(el=>el.className)}));
   assert.ok(overflow.scroll<=width+2,`${width} ${path}: ${JSON.stringify(overflow)}`);
   if(!process.env.RESPONSIVE_NO_MEDIA&&width===390&&['/home','/about-us','/profile','/community','/learn-to-trade/courses'].includes(path))await page.screenshot({path:fileURLToPath(new URL('../responsive-previews/'+path.slice(1).replaceAll('/','-')+'-phone.png',import.meta.url)),fullPage:true});
   for(const dialog of await page.locator('dialog').all()){
    await dialog.evaluate(el=>el.showModal());
    const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1,'Dialog fits viewport');
    await page.keyboard.press('Escape');
   }
   if(path==='/learn-to-trade')assert.equal(await page.locator('.course-library-track').evaluate(el=>el.scrollWidth>el.clientWidth),true);
  }
  console.log('PASS: all 14 page layouts at '+width+'px');
 }
 await page.setViewportSize({width:844,height:390});
 await page.goto('http://127.0.0.1:8123/home',{waitUntil:'domcontentloaded'});
 await page.addScriptTag({content:await readFile(new URL('../resources/js/navbar.js',import.meta.url),'utf8')});
 await page.getByRole('button',{name:'Menu',exact:true}).click();
 const menu=await page.locator('.navbar-links').boundingBox();
 assert.ok(menu.y+menu.height<=390,'Landscape menu fits the available height');
 console.log('PASS: landscape phone menu');
} finally {await browser.close();}
