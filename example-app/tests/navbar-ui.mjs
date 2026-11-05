import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const read=p=>readFile(new URL(p,import.meta.url),'utf8');
 const css=(await Promise.all(['main.css','site-theme.css','site-chrome.css','responsive.css','home-hero.css'].map(name=>read('../public/'+name)))).join('\n');
 const markup=(await read('../resources/views/home.blade.php')).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<link[^>]*>/g,'');
 for(const width of [375,768,1024,1366]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.setContent(markup.replace('</head>','<style>'+css+'</style></head>'));
  await page.addScriptTag({content:await read('../resources/js/navbar.js')});
  await page.addScriptTag({content:await read('../public/hero-slideshow.js')});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width<=1100) {
   await page.getByRole('button',{name:'Menu',exact:true}).click();
   assert.equal(await page.locator('.navbar-links').isVisible(),true);
   await page.keyboard.press('Escape');
   assert.equal(await page.locator('.navbar-links').isVisible(),false);
  } else {
   const boxes=await page.locator('.navbar-links li, .navbar-brand').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right};}));
   const logo=boxes.pop();for(const box of boxes)assert.ok(box.right<=logo.left || box.left>=logo.right,'Logo does not overlap links');
  }
  assert.equal(await page.locator('#home-quote-title').textContent(),'Patience is aposition too.');
  assert.equal(await page.locator('.hero-slides, .hero-controls').count(),0);
  assert.ok(await page.locator('.home-quote-link').isVisible());
  await page.evaluate(()=>scrollTo(0,350));await page.waitForTimeout(100);
  assert.equal(await page.locator('.navbar').evaluate(el=>el.classList.contains('navbar-scrolled')),true);
  console.log('PASS: navbar, static quote, and layout at '+width+'px');
  await page.close();
 }
} finally {await browser.close();}
